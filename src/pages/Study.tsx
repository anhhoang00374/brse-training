import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cx, Empty, Icon, Jp, ProgressBar, SpeakButton } from '../components/ui';
import { builtLessons, useLessons } from '../lib/data';
import { setMark, useAppState, type Mark } from '../lib/store';
import type { Lesson } from '../lib/types';

type Kind = 'vocab' | 'phrases';
type Filter = 'todo' | 'all' | 'known';
type Mode = 'jp-vi' | 'vi-jp' | 'quiz';

interface Card {
  id: string;
  lessonId: string;
  jp: string; // mặt tiếng Nhật (có thể có furigana)
  reading?: string;
  vi: string;
  detail?: { jp: string; vi: string };
  note?: string;
}

function toCards(lessons: Lesson[], kind: Kind): Card[] {
  return lessons.flatMap((l) =>
    kind === 'vocab'
      ? l.jp.vocab.map((v) => ({ id: v.id, lessonId: l.id, jp: v.word, reading: v.reading, vi: v.meaning, detail: { jp: v.example, vi: v.exampleVi }, note: v.note }))
      : l.jp.phrases.map((p) => ({ id: p.id, lessonId: l.id, jp: p.jp, vi: p.vi, note: p.note })),
  );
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
  const selected = useMemo(() => {
    const ids = (params.get('bai') ?? fallback ?? '').split(',').filter((id) => builtLessons.some((l) => l.id === id));
    return ids;
  }, [params, fallback]);
  const kind: Kind = params.get('loai') === 'phrases' ? 'phrases' : 'vocab';
  const [filter, setFilter] = useState<Filter>('todo');
  const [mode, setMode] = useState<Mode>('jp-vi');
  const [deck, setDeck] = useState<Card[] | null>(null);

  const { lessons, loading } = useLessons(selected);
  const cards = useMemo(() => toCards(lessons, kind), [lessons, kind]);
  const counts = {
    all: cards.length,
    known: cards.filter((c) => state.marks[c.id] === 'known').length,
    todo: cards.filter((c) => state.marks[c.id] !== 'known').length,
  };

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
    const pool = cards.filter((c) => (filter === 'all' ? true : filter === 'known' ? state.marks[c.id] === 'known' : state.marks[c.id] !== 'known'));
    setDeck(shuffled(pool));
  };

  if (builtLessons.length === 0) return <Empty title="Chưa có bài học nào">Hãy dựng bài đầu tiên trước.</Empty>;

  if (deck) return <Session deck={deck} all={cards} mode={mode} kind={kind} onExit={() => setDeck(null)} />;

  return (
    <>
      <div className="lesson-head">
        <p className="eyebrow">Học tiếng Nhật</p>
        <h1>Ôn từ vựng và mẫu câu</h1>
        <p className="lead">Chọn bài, chọn nội dung và cách học. Kết quả “đã thuộc / chưa thuộc” được lưu lại và dùng chung với trang bài học.</p>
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
          <fieldset>
            <legend>Nội dung</legend>
            <div className="chips">
              <button type="button" className={cx('chip', kind === 'vocab' && 'on')} aria-pressed={kind === 'vocab'} onClick={() => setParam('loai', 'vocab')}>
                Từ vựng
              </button>
              <button type="button" className={cx('chip', kind === 'phrases' && 'on')} aria-pressed={kind === 'phrases'} onClick={() => setParam('loai', 'phrases')}>
                Mẫu câu
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Phạm vi</legend>
            <div className="chips">
              {(
                [
                  ['todo', `Chưa thuộc ${counts.todo}`],
                  ['known', `Đã thuộc ${counts.known}`],
                  ['all', `Tất cả ${counts.all}`],
                ] as const
              ).map(([key, label]) => (
                <button key={key} type="button" className={cx('chip', filter === key && 'on')} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Cách học</legend>
            <div className="chips">
              {(
                [
                  ['jp-vi', 'Thẻ: Nhật → Việt'],
                  ['vi-jp', 'Thẻ: Việt → Nhật'],
                  ['quiz', 'Trắc nghiệm'],
                ] as const
              ).map(([key, label]) => (
                <button key={key} type="button" className={cx('chip', mode === key && 'on')} aria-pressed={mode === key} onClick={() => setMode(key)}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="row">
          <button type="button" className="btn primary" onClick={start} disabled={loading || counts[filter] === 0}>
            <Icon name="play" /> Bắt đầu học {counts[filter]} {kind === 'vocab' ? 'từ' : 'câu'}
          </button>
          {!loading && selected.length > 0 && counts[filter] === 0 && <span className="muted small">Không có mục nào trong phạm vi này.</span>}
          {selected.length === 0 && <span className="muted small">Chọn ít nhất một bài.</span>}
        </div>
      </section>
    </>
  );
}

function Session({ deck, all, mode, kind, onExit }: { deck: Card[]; all: Card[]; mode: Mode; kind: Kind; onExit: () => void }) {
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
                {card.note && <div className="note">{card.note}</div>}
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
