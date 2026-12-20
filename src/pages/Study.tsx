import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Counterpart, DialogueView, MailCard, ModeBadge, SimilarList, SituationCard } from '../components/content';
import { cx, Empty, Icon, Jp, ProgressBar, SpeakButton } from '../components/ui';
import { builtLessons, useLessons } from '../lib/data';
import { setMark, useAppState, type Mark } from '../lib/store';
import type { Dialogue, Lesson, Mail, Mode as UseMode, Similar, Situation } from '../lib/types';
import TypingSession from './TypingSession';

const KINDS = [
  { key: 'vocab', label: 'Từ vựng', unit: 'từ', cards: true },
  { key: 'phrases', label: 'Mẫu câu', unit: 'câu', cards: true },
  { key: 'dialogues', label: 'Hội thoại', unit: 'hội thoại', cards: false },
  { key: 'situations', label: 'Tình huống xử lý', unit: 'tình huống', cards: false },
  { key: 'mails', label: 'Viết mail', unit: 'mail', cards: false },
] as const;
type Kind = (typeof KINDS)[number]['key'];
type Filter = 'todo' | 'all' | 'known';
type Mode = 'jp-vi' | 'vi-jp' | 'quiz' | 'type';

interface Card {
  id: string;
  lessonId: string;
  jp: string; // mặt tiếng Nhật (có thể có furigana)
  reading?: string;
  vi: string;
  detail?: { jp: string; vi: string };
  note?: string;
  mode?: UseMode; // chỉ dùng khi nói hoặc chỉ dùng khi viết
  counterpart?: string;
  similar?: Similar[];
}

/** Một mục ôn tập dạng bài (không phải thẻ): hội thoại, tình huống hoặc mail. */
type Scenario =
  | { id: string; lessonId: string; kind: 'dialogues'; data: Dialogue }
  | { id: string; lessonId: string; kind: 'situations'; data: Situation }
  | { id: string; lessonId: string; kind: 'mails'; data: Mail };

function toCards(lessons: Lesson[], kind: Kind): Card[] {
  if (kind === 'vocab')
    return lessons.flatMap((l) =>
      l.jp.vocab.map((v) => ({ id: v.id, lessonId: l.id, jp: v.word, reading: v.reading, vi: v.meaning, detail: { jp: v.example, vi: v.exampleVi }, note: v.note, mode: v.mode, counterpart: v.counterpart, similar: v.similar })),
    );
  if (kind === 'phrases') return lessons.flatMap((l) => l.jp.phrases.map((p) => ({ id: p.id, lessonId: l.id, jp: p.jp, vi: p.vi, note: p.note, mode: p.mode, counterpart: p.counterpart })));
  return [];
}

function toScenarios(lessons: Lesson[], kind: Kind): Scenario[] {
  if (kind === 'dialogues') return lessons.flatMap((l) => l.jp.dialogues.map((d) => ({ id: d.id, lessonId: l.id, kind, data: d })));
  if (kind === 'situations') return lessons.flatMap((l) => l.jp.situations.map((d) => ({ id: d.id, lessonId: l.id, kind, data: d })));
  if (kind === 'mails') return lessons.flatMap((l) => l.jp.mails.map((d) => ({ id: d.id, lessonId: l.id, kind, data: d })));
  return [];
}

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function Study() {
  const state = useAppState();
  const [params, setParams] = useSearchParams();
  const fallback = state.lastLesson && builtLessons.some((l) => l.id === state.lastLesson) ? state.lastLesson : builtLessons[0]?.id;
  const selected = useMemo(
    () => (params.get('bai') ?? fallback ?? '').split(',').filter((id) => builtLessons.some((l) => l.id === id)),
    [params, fallback],
  );
  const kindInfo = KINDS.find((k) => k.key === params.get('loai')) ?? KINDS[0];
  const kind = kindInfo.key;
  const [filter, setFilter] = useState<Filter>('todo');
  const [mode, setMode] = useState<Mode>('jp-vi');
  const [deck, setDeck] = useState<Card[] | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[] | null>(null);

  const { lessons, loading } = useLessons(selected);
  const cards = useMemo(() => toCards(lessons, kind), [lessons, kind]);
  const items = useMemo(() => toScenarios(lessons, kind), [lessons, kind]);
  const pool: { id: string }[] = kindInfo.cards ? cards : items;
  const inFilter = (id: string, f: Filter) => (f === 'all' ? true : f === 'known' ? state.marks[id] === 'known' : state.marks[id] !== 'known');
  const counts = {
    all: pool.length,
    known: pool.filter((c) => inFilter(c.id, 'known')).length,
    todo: pool.filter((c) => inFilter(c.id, 'todo')).length,
  };
  const labels = kindInfo.cards ? { todo: 'Chưa thuộc', known: 'Đã thuộc' } : { todo: 'Cần luyện', known: 'Đã vững' };

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  };
  const toggleLesson = (id: string) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    setParam('bai', builtLessons.filter((l) => next.includes(l.id)).map((l) => l.id).join(','));
  };

  const start = () => {
    if (kindInfo.cards) setDeck(shuffled(cards.filter((c) => inFilter(c.id, filter))));
    else setScenarios(items.filter((c) => inFilter(c.id, filter)));
  };

  if (builtLessons.length === 0) return <Empty title="Chưa có bài học nào">Hãy dựng bài đầu tiên trước.</Empty>;

  if (deck && mode === 'type' && (kind === 'vocab' || kind === 'phrases')) return <TypingSession items={deck} kind={kind} onExit={() => setDeck(null)} />;
  if (deck && (kind === 'vocab' || kind === 'phrases')) return <Session deck={deck} all={cards} mode={mode} kind={kind} onExit={() => setDeck(null)} />;
  if (scenarios) return <ScenarioSession items={scenarios} unit={kindInfo.unit} onExit={() => setScenarios(null)} />;

  return (
    <>
      <div className="lesson-head">
        <p className="eyebrow">Học tiếng Nhật</p>
        <h1>Ôn tập tiếng Nhật theo bài</h1>
        <p className="lead">
          Chọn bài, chọn nội dung muốn ôn: thẻ và bài tập gõ đáp án cho từ vựng và mẫu câu, nhập vai hội thoại, xử lý tình huống, hoặc viết mail. Kết quả đánh dấu được lưu lại và dùng chung với
          trang bài học.
        </p>
      </div>

      <section className="card">
        <h2>1. Chọn bài</h2>
        <div className="chips">
          {builtLessons.map((l) => (
            <button key={l.id} type="button" className={cx('chip', selected.includes(l.id) && 'on')} aria-pressed={selected.includes(l.id)} onClick={() => toggleLesson(l.id)}>
              {l.id} {l.title}
            </button>
          ))}
        </div>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => setParam('bai', builtLessons.map((l) => l.id).join(','))}>
            Chọn tất cả
          </button>
          <button type="button" className="btn ghost" onClick={() => setParam('bai', '')} disabled={selected.length === 0}>
            Bỏ chọn
          </button>
        </div>
      </section>

      <section className="card">
        <h2>2. Nội dung và cách học</h2>
        <div className="option-grid">
          <fieldset className="wide">
            <legend>Nội dung</legend>
            <div className="chips">
              {KINDS.map((k) => (
                <button key={k.key} type="button" className={cx('chip', kind === k.key && 'on')} aria-pressed={kind === k.key} onClick={() => setParam('loai', k.key)}>
                  {k.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Phạm vi</legend>
            <div className="chips">
              {(
                [
                  ['todo', `${labels.todo} ${counts.todo}`],
                  ['known', `${labels.known} ${counts.known}`],
                  ['all', `Tất cả ${counts.all}`],
                ] as const
              ).map(([key, label]) => (
                <button key={key} type="button" className={cx('chip', filter === key && 'on')} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {kindInfo.cards && (
            <fieldset>
              <legend>Cách học</legend>
              <div className="chips">
                {(
                  [
                    ['jp-vi', 'Thẻ: Nhật → Việt'],
                    ['vi-jp', 'Thẻ: Việt → Nhật'],
                    ['quiz', 'Trắc nghiệm'],
                    ['type', 'Gõ đáp án'],
                  ] as const
                ).map(([key, label]) => (
                  <button key={key} type="button" className={cx('chip', mode === key && 'on')} aria-pressed={mode === key} onClick={() => setMode(key)}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>
        {kindInfo.cards && mode === 'type' && (
          <p className="muted small">
            Gõ đáp án: xem nghĩa tiếng Việt, gõ {kind === 'vocab' ? 'từ' : 'câu'} tiếng Nhật. Mỗi câu có nút kiểm tra riêng, cuối trang có nút kiểm tra tất cả. Câu đúng được
            đánh dấu đã thuộc, câu sai đánh dấu chưa thuộc.
          </p>
        )}
        {kind === 'dialogues' && <p className="muted small">Mỗi hội thoại mở ở chế độ nhập vai: lời của khách tự đọc lên, tới lượt bạn thì dừng chờ bạn nói.</p>}
        {kind === 'situations' && <p className="muted small">Mỗi tình huống: đọc bối cảnh, tự nói câu trả lời, rồi mở cách xử lý và câu mẫu để so sánh.</p>}
        {kind === 'mails' && <p className="muted small">Mỗi mail: đọc bối cảnh, tự viết, rồi mở mail mẫu để so sánh cấu trúc và cách diễn đạt.</p>}
        <div className="row">
          <button type="button" className="btn primary" onClick={start} disabled={loading || counts[filter] === 0}>
            <Icon name="play" /> Bắt đầu {counts[filter]} {kindInfo.unit}
          </button>
          {!loading && selected.length > 0 && counts[filter] === 0 && <span className="muted small">Không có mục nào trong phạm vi này.</span>}
          {selected.length === 0 && <span className="muted small">Chọn ít nhất một bài.</span>}
        </div>
      </section>
    </>
  );
}

/** Lượt ôn dạng bài: lần lượt từng hội thoại, tình huống hoặc mail, tự chấm sau mỗi mục. */
function ScenarioSession({ items, unit, onExit }: { items: Scenario[]; unit: string; onExit: () => void }) {
  const [pos, setPos] = useState(0);
  const [result, setResult] = useState({ known: 0, unknown: 0 });
  const item = items[pos];

  const grade = (mark: Mark) => {
    setMark(item.id, mark);
    setResult((r) => ({ ...r, [mark]: r[mark] + 1 }));
    setPos(pos + 1);
    window.scrollTo(0, 0);
  };

  if (!item)
    return (
      <section className="card center">
        <h1>Xong lượt ôn</h1>
        <p className="lead">
          Đã vững <b>{result.known}</b> / {items.length} {unit}. Còn <b>{result.unknown}</b> mục cần luyện lại.
        </p>
        <div className="row center">
          <button type="button" className="btn primary" onClick={onExit}>
            Chọn nội dung khác
          </button>
        </div>
      </section>
    );

  return (
    <div className="session wide">
      <div className="toolbar">
        <button type="button" className="btn ghost" onClick={onExit}>
          <Icon name="back" /> Thoát
        </button>
        <span className="muted">
          {pos + 1} / {items.length} · {item.lessonId}
        </span>
      </div>
      <ProgressBar value={pos} max={items.length} label="Tiến độ lượt ôn" />
      <div className="scenario" key={item.id}>
        {item.kind === 'dialogues' && <DialogueView dialogue={item.data} startMode="role" />}
        {item.kind === 'situations' && <SituationCard situation={item.data} />}
        {item.kind === 'mails' && <MailCard mail={item.data} />}
      </div>
      <p className="muted small">Làm xong mục này, tự chấm để sang mục tiếp theo:</p>
      <div className="grade-row">
        <button type="button" className="btn grade unknown" onClick={() => grade('unknown')}>
          Cần luyện lại
        </button>
        <button type="button" className="btn grade known" onClick={() => grade('known')}>
          Đã vững
        </button>
      </div>
    </div>
  );
}

function Session({ deck, all, mode, kind, onExit }: { deck: Card[]; all: Card[]; mode: Mode; kind: 'vocab' | 'phrases'; onExit: () => void }) {
  const [queue, setQueue] = useState(deck);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [result, setResult] = useState({ known: 0, unknown: 0 });
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const card = queue[pos];

  const grade = useCallback(
    (mark: Mark) => {
      if (!card) return;
      setMark(card.id, mark);
      setResult((r) => ({ ...r, [mark]: r[mark] + 1 }));
      if (mark === 'unknown') setMissed((m) => [...m, card.id]);
      setFlipped(false);
      setPicked(null);
      setPos((p) => p + 1);
    },
    [card],
  );

  // Trắc nghiệm: 4 lựa chọn nghĩa, lấy nhiễu từ các thẻ khác trong các bài đã chọn.
  const options = useMemo(() => {
    if (mode !== 'quiz' || !card) return [];
    const others = shuffled(all.filter((c) => c.id !== card.id && c.vi !== card.vi)).slice(0, 3);
    return shuffled([card, ...others]);
  }, [mode, card, all]);

  useEffect(() => {
    if (mode === 'quiz') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName) && e.key === ' ') return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && (e.key === 'ArrowLeft' || e.key === '1')) grade('unknown');
      else if (flipped && (e.key === 'ArrowRight' || e.key === '2')) grade('known');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, flipped, grade]);

  if (!card) {
    const total = result.known + result.unknown;
    return (
      <section className="card center">
        <h1>Xong lượt học</h1>
        <p className="lead">
          Đã thuộc <b>{result.known}</b> / {total} {kind === 'vocab' ? 'từ' : 'câu'}. Còn <b>{result.unknown}</b> mục cần ôn lại.
        </p>
        <div className="row center">
          {result.unknown > 0 && (
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                // Ôn lại ngay những thẻ vừa đánh dấu chưa thuộc trong lượt này.
                setQueue(shuffled(queue.filter((c) => missed.includes(c.id))));
                setMissed([]);
                setPos(0);
                setResult({ known: 0, unknown: 0 });
              }}
            >
              Ôn lại {result.unknown} mục chưa thuộc
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onExit}>
            Chọn nội dung khác
          </button>
        </div>
      </section>
    );
  }

  const frontJp = mode !== 'vi-jp';
  return (
    <div className="session">
      <div className="toolbar">
        <button type="button" className="btn ghost" onClick={onExit}>
          <Icon name="back" /> Thoát
        </button>
        <span className="muted">
          {pos + 1} / {queue.length} · {card.lessonId}
        </span>
      </div>
      <ProgressBar value={pos} max={queue.length} label="Tiến độ lượt học" />

      {mode === 'quiz' ? (
        <section className="flash quiz">
          <div className="flash-front">
            <Jp text={card.jp} className={kind === 'vocab' ? 'flash-word' : 'flash-phrase'} />
            <SpeakButton text={card.jp} />
          </div>
          <div className="options">
            {options.map((opt, i) => (
              <button
                key={opt.id}
                type="button"
                className={cx('option', picked !== null && opt.id === card.id && 'correct', picked === opt.id && opt.id !== card.id && 'incorrect')}
                disabled={picked !== null}
                onClick={() => setPicked(opt.id)}
              >
                <span className="opt-key">{'ABCD'[i]}</span>
                {opt.vi}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className="flash-back">
              {card.reading && (
                <div className="reading" lang="ja">
                  {card.reading}
                </div>
              )}
              {card.detail && (
                <div>
                  <Jp text={card.detail.jp} />
                  <div className="vi">{card.detail.vi}</div>
                </div>
              )}
              <button type="button" className="btn primary" autoFocus onClick={() => grade(picked === card.id ? 'known' : 'unknown')}>
                Tiếp <Icon name="next" />
              </button>
            </div>
          )}
        </section>
      ) : (
        <>
          <section className={cx('flash', flipped && 'flipped')} onClick={() => setFlipped(!flipped)} role="button" tabIndex={0} aria-label="Lật thẻ">
            <div className="flash-front">
              {frontJp ? <Jp text={card.jp} className={kind === 'vocab' ? 'flash-word' : 'flash-phrase'} /> : <span className="flash-vi">{card.vi}</span>}
              {frontJp && (
                <span onClick={(e) => e.stopPropagation()}>
                  <SpeakButton text={card.jp} />
                </span>
              )}
            </div>
            {flipped ? (
              <div className="flash-back">
                {!frontJp && (
                  <div className="row tight center" onClick={(e) => e.stopPropagation()}>
                    <Jp text={card.jp} className={kind === 'vocab' ? 'flash-word' : 'flash-phrase'} />
                    <SpeakButton text={card.jp} />
                  </div>
                )}
                {card.reading && (
                  <div className="reading" lang="ja">
                    {card.reading}
                  </div>
                )}
                {frontJp && <div className="flash-vi">{card.vi}</div>}
                {card.detail && (
                  <div className="flash-example" onClick={(e) => e.stopPropagation()}>
                    <div className="row tight center">
                      <Jp text={card.detail.jp} />
                      <SpeakButton text={card.detail.jp} />
                    </div>
                    <div className="vi">{card.detail.vi}</div>
                  </div>
                )}
                {card.mode && (
                  <div onClick={(e) => e.stopPropagation()}>
                    <ModeBadge mode={card.mode} />
                    <Counterpart mode={card.mode} text={card.counterpart} />
                  </div>
                )}
                {card.note && <div className="note">{card.note}</div>}
                <div className="flash-similar" onClick={(e) => e.stopPropagation()}>
                  <SimilarList items={card.similar} />
                </div>
              </div>
            ) : (
              <p className="muted small">Tự trả lời trong đầu rồi bấm vào thẻ (hoặc phím Space) để lật.</p>
            )}
          </section>
          <div className="grade-row">
            <button type="button" className="btn grade unknown" disabled={!flipped} onClick={() => grade('unknown')}>
              Chưa thuộc <kbd>←</kbd>
            </button>
            <button type="button" className="btn grade known" disabled={!flipped} onClick={() => grade('known')}>
              Đã thuộc <kbd>→</kbd>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
