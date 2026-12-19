import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cx, Empty, Icon, Jp, Markdown, MarkButtons, SectionDone, SpeakButton } from '../components/ui';
import { allLessons, builtIds, docUrl, phaseOf, useLessons } from '../lib/data';
import { update, useAppState, type Section } from '../lib/store';
import { speak, stopSpeaking, ttsSupported } from '../lib/tts';
import type { Dialogue, Exercise, Lesson, Practice } from '../lib/types';

const TABS: { key: string; label: string; section?: Section }[] = [
  { key: 'tong-quan', label: 'Tổng quan' },
  { key: 'ky-thuat', label: 'Kỹ thuật', section: 'tech' },
  { key: 'tu-vung', label: 'Từ vựng', section: 'vocab' },
  { key: 'ngu-phap', label: 'Ngữ pháp', section: 'grammar' },
  { key: 'mau-cau', label: 'Mẫu câu', section: 'phrases' },
  { key: 'hoi-thoai', label: 'Hội thoại', section: 'dialogues' },
  { key: 'luyen-tap', label: 'Luyện tập', section: 'practice' },
];

export default function LessonPage() {
  const { id = '', tab = 'tong-quan' } = useParams();
  const state = useAppState();
  const plan = allLessons.find((l) => l.id === id);
  const built = builtIds.has(id);
  const { lessons, loading, error } = useLessons(built ? [id] : []);
  const lesson = lessons[0];

  useEffect(() => {
    if (built && state.lastLesson !== id) update((s) => void (s.lastLesson = id));
  }, [built, id, state.lastLesson]);

  if (!plan) return <Empty title="Không tìm thấy bài học">Mã bài “{id}” không có trong lộ trình.</Empty>;
  if (!built)
    return (
      <Empty title={`${plan.id}: ${plan.title}`}>
        Bài này chưa được dựng. Mở một phiên làm việc mới và yêu cầu “đọc PLAN.md rồi dựng bài tiếp theo”.
      </Empty>
    );
  if (error) return <Empty title="Không tải được bài học">{error}</Empty>;
  if (loading || !lesson) return <p className="muted">Đang tải bài học…</p>;

  const phase = phaseOf(id);
  const index = allLessons.findIndex((l) => l.id === id);
  const prev = allLessons[index - 1];
  const next = allLessons[index + 1];
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];

  return (
    <>
      <div className="lesson-head">
        <Link to="/" className="crumb">
          <Icon name="back" size={16} /> {phase?.title}
        </Link>
        <h1>
          <span className="lesson-id big">{lesson.id}</span> {lesson.title}
        </h1>
        <p className="lead">{lesson.summary}</p>
        <div className="head-actions">
          <span className="muted small">Thời lượng ước tính: {lesson.studyHours} giờ · Cập nhật {lesson.updatedAt}</span>
          <a className="btn ghost" href={docUrl(lesson.id)} download>
            <Icon name="download" /> Tải tài liệu Word để in
          </a>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Các phần của bài học">
        {TABS.map((t) => {
          const done = t.section && state.sections[`${id}:${t.section}`];
          return (
            <Link key={t.key} to={`/bai/${id}/${t.key}`} role="tab" aria-selected={t.key === active.key} className={cx('tab', t.key === active.key && 'active')}>
              {t.label}
              {done && (
                <span className="tab-done" aria-label="đã học xong">
                  <Icon name="check" size={14} />
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="tab-body" key={active.key}>
        {active.key === 'tong-quan' && <Overview lesson={lesson} />}
        {active.key === 'ky-thuat' && <TechTab lesson={lesson} />}
        {active.key === 'tu-vung' && <VocabTab lesson={lesson} />}
        {active.key === 'ngu-phap' && <GrammarTab lesson={lesson} />}
        {active.key === 'mau-cau' && <PhraseTab lesson={lesson} />}
        {active.key === 'hoi-thoai' && <DialogueTab lesson={lesson} />}
        {active.key === 'luyen-tap' && <PracticeTab lesson={lesson} />}
      </div>

      <nav className="pager" aria-label="Bài trước và bài sau">
        {prev && builtIds.has(prev.id) ? (
          <Link to={`/bai/${prev.id}`} className="btn ghost">
            <Icon name="back" /> {prev.id}: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && builtIds.has(next.id) ? (
          <Link to={`/bai/${next.id}`} className="btn ghost">
            {next.id}: {next.title} <Icon name="next" />
          </Link>
        ) : (
          next && <span className="muted small">Bài tiếp theo ({next.id}) chưa được dựng</span>
        )}
      </nav>
    </>
  );
}

function Overview({ lesson }: { lesson: Lesson }) {
  const state = useAppState();
  const steps = [
    { tab: 'ky-thuat', section: 'tech', title: 'Kỹ thuật', detail: `${lesson.tech.title}. Đọc lý thuyết rồi làm ${lesson.tech.exercises.length} bài tập thực hành.` },
    { tab: 'tu-vung', section: 'vocab', title: 'Từ vựng', detail: `${lesson.jp.vocab.length} từ dùng trong chủ đề này. Học bằng danh sách, sau đó luyện flashcard.` },
    { tab: 'ngu-phap', section: 'grammar', title: 'Ngữ pháp', detail: `${lesson.jp.grammar.length} mẫu diễn đạt cần dùng thành thạo.` },
    { tab: 'mau-cau', section: 'phrases', title: 'Mẫu câu', detail: `${lesson.jp.phrases.length} câu nói sẵn, đọc to theo giọng đọc.` },
    { tab: 'hoi-thoai', section: 'dialogues', title: 'Hội thoại', detail: `${lesson.jp.dialogues.length} tình huống với khách. Nghe, đọc theo, rồi nhập vai.` },
    { tab: 'luyen-tap', section: 'practice', title: 'Luyện tập', detail: `${lesson.jp.practice.length} câu ôn, gồm trắc nghiệm và nói/viết câu.` },
  ] as const;
  return (
    <div className="grid-2">
      <section className="card">
        <h2>Học xong bài này bạn làm được</h2>
        <ul className="check-list">
          {lesson.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Trình tự học</h2>
        <ol className="steps">
          {steps.map((s) => {
            const done = Boolean(state.sections[`${lesson.id}:${s.section}`]);
            return (
              <li key={s.tab} className={cx(done && 'done')}>
                <Link to={`/bai/${lesson.id}/${s.tab}`}>
                  <strong>{s.title}</strong>
                  <span className="muted">{s.detail}</span>
                </Link>
                {done && <Icon name="check" />}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function TechTab({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <h2 className="tab-title">{lesson.tech.title}</h2>
      {lesson.tech.sections.map((s) => (
        <section className="card" key={s.heading}>
          <h3>{s.heading}</h3>
          <Markdown>{s.body}</Markdown>
        </section>
      ))}
      <section className="card accent">
        <h3>Cần nhớ</h3>
        <ul className="key-points">
          {lesson.tech.keyPoints.map((k) => (
            <li key={k}>
              <Markdown>{k}</Markdown>
            </li>
          ))}
        </ul>
      </section>

      <h2 className="tab-title">Bài tập thực hành</h2>
      {lesson.tech.exercises.map((ex, i) => (
        <ExerciseCard key={ex.id} exercise={ex} index={i + 1} />
      ))}

      <section className="sources">
        <h3>Nguồn tham khảo</h3>
        <ul>
          {lesson.tech.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <SectionDone lessonId={lesson.id} section="tech">
        Làm xong các bài tập và tự giải thích lại được phần “Cần nhớ” thì đánh dấu hoàn thành.
      </SectionDone>
    </>
  );
}

function ExerciseCard({ exercise, index }: { exercise: Exercise; index: number }) {
  const state = useAppState();
  const [hint, setHint] = useState(false);
  const [answer, setAnswer] = useState(false);
  const done = Boolean(state.exercises[exercise.id]);
  return (
    <section className={cx('card exercise', done && 'done')}>
      <header className="exercise-head">
        <h3>
          Bài tập {index}: {exercise.title}
        </h3>
        <label className="check">
          <input type="checkbox" checked={done} onChange={(e) => update((s) => void (s.exercises[exercise.id] = e.target.checked))} />
          Đã làm xong
        </label>
      </header>
      <Markdown>{exercise.task}</Markdown>
      <label className="field">
        <span>Bài làm của bạn (tự lưu trên trình duyệt này)</span>
        <textarea
          rows={5}
          value={state.answers[exercise.id] ?? ''}
          onChange={(e) => update((s) => void (s.answers[exercise.id] = e.target.value))}
          placeholder="Viết câu trả lời ở đây trước khi xem đáp án mẫu…"
        />
      </label>
      <div className="row">
        {exercise.hint && (
          <button type="button" className="btn ghost" aria-expanded={hint} onClick={() => setHint(!hint)}>
            {hint ? 'Ẩn gợi ý' : 'Gợi ý'}
          </button>
        )}
        <button type="button" className="btn ghost" aria-expanded={answer} onClick={() => setAnswer(!answer)}>
          {answer ? 'Ẩn đáp án mẫu' : 'Xem đáp án mẫu'}
        </button>
      </div>
      {hint && exercise.hint && (
        <div className="callout">
          <Markdown>{exercise.hint}</Markdown>
        </div>
      )}
      {answer && (
        <div className="callout answer">
          <Markdown>{exercise.answer}</Markdown>
        </div>
      )}
    </section>
  );
}

function VocabTab({ lesson }: { lesson: Lesson }) {
  const { marks } = useAppState();
  const [filter, setFilter] = useState<'all' | 'todo' | 'known'>('all');
  const vocab = lesson.jp.vocab;
  const known = vocab.filter((v) => marks[v.id] === 'known').length;
  const list = vocab.filter((v) => (filter === 'all' ? true : filter === 'known' ? marks[v.id] === 'known' : marks[v.id] !== 'known'));
  return (
    <>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Lọc từ vựng">
          {(
            [
              ['all', `Tất cả ${vocab.length}`],
              ['todo', `Chưa thuộc ${vocab.length - known}`],
              ['known', `Đã thuộc ${known}`],
            ] as const
          ).map(([key, label]) => (
            <button key={key} type="button" className={cx('chip', filter === key && 'on')} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label}
            </button>
          ))}
        </div>
        <Link to={`/hoc?bai=${lesson.id}`} className="btn primary">
          Luyện flashcard bài này
        </Link>
      </div>
      {list.length === 0 && <Empty title="Không có từ nào trong nhóm này" />}
      <ul className="vocab-list">
        {list.map((v, i) => (
          <li key={v.id} className={cx('vocab', marks[v.id])}>
            <div className="vocab-word">
              <span className="vocab-no">{filter === 'all' ? i + 1 : ''}</span>
              <div>
                <div className="word" lang="ja">
                  {v.word}
                </div>
                <div className="reading" lang="ja">
                  {v.reading}
                </div>
              </div>
              <SpeakButton text={v.word} label={`Nghe từ ${v.word}`} />
            </div>
            <div className="vocab-meaning">
              <div className="meaning">{v.meaning}</div>
              <div className="muted small" lang="ja">
                {v.type}
              </div>
              {v.note && <div className="note">{v.note}</div>}
            </div>
            <div className="vocab-example">
              <div className="row tight">
                <Jp text={v.example} />
                <SpeakButton text={v.example} label="Nghe câu ví dụ" />
              </div>
              <div className="vi">{v.exampleVi}</div>
            </div>
            <MarkButtons id={v.id} compact />
          </li>
        ))}
      </ul>
      <SectionDone lessonId={lesson.id} section="vocab">
        Khi đã đánh dấu “Đã thuộc” phần lớn các từ và đọc được câu ví dụ không cần furigana thì đánh dấu hoàn thành.
      </SectionDone>
    </>
  );
}

function GrammarTab({ lesson }: { lesson: Lesson }) {
  return (
    <>
      {lesson.jp.grammar.map((g, i) => (
        <section className="card" key={g.id}>
          <h3 className="pattern">
            <span className="pattern-no">{i + 1}</span>
            <Jp text={g.pattern} />
          </h3>
          <p>
            <b>Ý nghĩa.</b> {g.meaning}
          </p>
          <p>
            <b>Cách dùng.</b> {g.usage}
          </p>
          <ul className="examples">
            {g.examples.map((ex) => (
              <li key={ex.jp}>
                <div className="row tight">
                  <Jp text={ex.jp} />
                  <SpeakButton text={ex.jp} />
                </div>
                <div className="vi">{ex.vi}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <SectionDone lessonId={lesson.id} section="grammar">
        Tự đặt được một câu của riêng bạn cho mỗi mẫu thì đánh dấu hoàn thành.
      </SectionDone>
    </>
  );
}

function PhraseTab({ lesson }: { lesson: Lesson }) {
  const groups = [...new Set(lesson.jp.phrases.map((p) => p.group))];
  return (
    <>
      <div className="toolbar">
        <p className="muted">Nghe, đọc to theo, rồi che phần tiếng Nhật và tự nói lại từ nghĩa tiếng Việt.</p>
        <Link to={`/hoc?bai=${lesson.id}&loai=phrases`} className="btn primary">
          Luyện flashcard mẫu câu
        </Link>
      </div>
      {groups.map((group) => (
        <section className="card" key={group}>
          <h3>{group}</h3>
          <ul className="phrase-list">
            {lesson.jp.phrases
              .filter((p) => p.group === group)
              .map((p) => (
                <li key={p.id}>
                  <div className="phrase-main">
                    <div className="row tight">
                      <Jp text={p.jp} />
                      <SpeakButton text={p.jp} />
                    </div>
                    <div className="vi">{p.vi}</div>
                    {p.note && <div className="note">{p.note}</div>}
                  </div>
                  <MarkButtons id={p.id} compact />
                </li>
              ))}
          </ul>
        </section>
      ))}
      <SectionDone lessonId={lesson.id} section="phrases">
        Nói được các câu này trôi chảy mà không nhìn thì đánh dấu hoàn thành.
      </SectionDone>
    </>
  );
}

function DialogueTab({ lesson }: { lesson: Lesson }) {
  const [current, setCurrent] = useState(0);
  const dialogues = lesson.jp.dialogues;
  return (
    <>
      <div className="chips" role="tablist" aria-label="Chọn hội thoại">
        {dialogues.map((d, i) => (
          <button key={d.id} type="button" role="tab" aria-selected={i === current} className={cx('chip', i === current && 'on')} onClick={() => setCurrent(i)}>
            <span lang="ja">
              会話{i + 1}：{d.title}
            </span>
          </button>
        ))}
      </div>
      <DialogueView key={dialogues[current].id} dialogue={dialogues[current]} />
      <SectionDone lessonId={lesson.id} section="dialogues">
        Nhập vai trọn vẹn được cả {dialogues.length} hội thoại mà không cần xem câu mẫu thì đánh dấu hoàn thành.
      </SectionDone>
    </>
  );
}

function DialogueView({ dialogue }: { dialogue: Dialogue }) {
  const { settings } = useAppState();
  const lines = dialogue.lines;
  const [mode, setMode] = useState<'read' | 'role'>('read');
  const [shown, setShown] = useState(0); // chế độ nhập vai: số lượt lời đã hiện
  const [playing, setPlaying] = useState<number | null>(null);
  const nameOf = (key: string) => {
    const role = dialogue.roles.find((r) => r.key === key);
    return role?.short ?? role?.name ?? key;
  };

  useEffect(() => stopSpeaking, []);

  const stop = () => {
    stopSpeaking();
    setPlaying(null);
  };

  const playAll = (from = 0) => {
    if (from >= lines.length) return setPlaying(null);
    setPlaying(from);
    speak(lines[from].jp, settings.rate, (ok) => (ok ? playAll(from + 1) : setPlaying(null)));
  };

  // Nhập vai: tự hiện và đọc lời của người đối diện, dừng lại khi tới lượt của người học.
  // silent = không đọc nữa (người học vừa bấm nghe câu khác hoặc bấm dừng), chỉ hiện lời cho tới lượt kế tiếp.
  const runFrom = (i: number, silent = false) => {
    if (i >= lines.length || lines[i].role === dialogue.you) {
      setShown(i);
      setPlaying(null);
      return;
    }
    setShown(i + 1);
    if (silent || !ttsSupported) return runFrom(i + 1, silent);
    setPlaying(i);
    speak(lines[i].jp, settings.rate, (ok) => runFrom(i + 1, !ok));
  };

  const switchMode = (next: 'read' | 'role') => {
    stop();
    setMode(next);
    setShown(0);
  };

  const visible = mode === 'read' ? lines.length : shown;
  const yourTurn = mode === 'role' && shown < lines.length && lines[shown].role === dialogue.you && playing === null;
  const notStarted = mode === 'role' && shown === 0 && playing === null && lines[0].role !== dialogue.you;
  const finished = mode === 'role' && shown >= lines.length;

  return (
    <section className="card dialogue">
      <h3 lang="ja">{dialogue.title}</h3>
      <p className="situation">
        <b>Tình huống.</b> {dialogue.situation}
      </p>
      <p className="roles">
        {dialogue.roles.map((r) => (
          <span key={r.key} className={cx('role-tag', r.key === dialogue.you && 'you')} lang="ja">
            {r.name}
            {r.key === dialogue.you && <span lang="vi"> · vai của bạn</span>}
          </span>
        ))}
      </p>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Chế độ học hội thoại">
          <button type="button" className={cx('chip', mode === 'read' && 'on')} aria-pressed={mode === 'read'} onClick={() => switchMode('read')}>
            Đọc và nghe
          </button>
          <button type="button" className={cx('chip', mode === 'role' && 'on')} aria-pressed={mode === 'role'} onClick={() => switchMode('role')}>
            Nhập vai
          </button>
        </div>
        <div className="row">
          <label className="check">
            <input type="checkbox" checked={settings.translation} onChange={(e) => update((s) => void (s.settings.translation = e.target.checked))} />
            Hiện bản dịch
          </label>
          {mode === 'read' &&
            ttsSupported &&
            (playing === null ? (
              <button type="button" className="btn ghost" onClick={() => playAll(0)}>
                <Icon name="play" /> Nghe cả hội thoại
              </button>
            ) : (
              <button type="button" className="btn ghost" onClick={stop}>
                <Icon name="stop" /> Dừng
              </button>
            ))}
        </div>
      </div>

      {mode === 'role' && (
        <p className="muted small">
          Lời của người đối diện tự hiện ra và được đọc lên. Tới lượt bạn, hãy nói to câu của mình dựa trên gợi ý tiếng Việt, rồi mới xem câu mẫu.
        </p>
      )}

      <ol className="lines">
        {lines.slice(0, visible).map((line, i) => (
          <li key={i} className={cx('line', line.role === dialogue.you && 'you', playing === i && 'playing')}>
            <span className="speaker" lang="ja">
              {nameOf(line.role)}
            </span>
            <div className="bubble">
              <div className="row tight">
                <Jp text={line.jp} />
                <SpeakButton text={line.jp} />
              </div>
              {settings.translation && <div className="vi">{line.vi}</div>}
            </div>
          </li>
        ))}
      </ol>

      {notStarted && (
        <button type="button" className="btn primary" onClick={() => runFrom(0)}>
          <Icon name="play" /> Bắt đầu nhập vai
        </button>
      )}
      {yourTurn && (
        <div className="your-turn">
          <strong>Lượt của bạn ({nameOf(dialogue.you)})</strong>
          <p>Hãy nói bằng tiếng Nhật: “{lines[shown].vi}”</p>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              setShown(shown + 1);
              setPlaying(shown);
              if (!ttsSupported) return runFrom(shown + 1);
              speak(lines[shown].jp, settings.rate, (ok) => runFrom(shown + 1, !ok));
            }}
          >
            <Icon name="eye" /> Xem và nghe câu mẫu
          </button>
        </div>
      )}
      {finished && (
        <div className="your-turn">
          <strong>Hết hội thoại.</strong>
          <p>Lặp lại cho tới khi bạn nói được các câu của mình mà không cần xem câu mẫu.</p>
          <button type="button" className="btn ghost" onClick={() => switchMode('role')}>
            Nhập vai lại từ đầu
          </button>
        </div>
      )}

      {dialogue.notes && dialogue.notes.length > 0 && (mode === 'read' || finished) && (
        <div className="callout">
          <strong>Điểm cần chú ý</strong>
          <ul>
            {dialogue.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function PracticeTab({ lesson }: { lesson: Lesson }) {
  const state = useAppState();
  const questions = lesson.jp.practice;
  const [round, setRound] = useState(0);
  const right = questions.filter((q) => state.practice[q.id] === 'right').length;
  const answered = questions.filter((q) => state.practice[q.id]).length;

  const reset = () => {
    update((s) => {
      for (const q of questions) delete s.practice[q.id];
    });
    setRound(round + 1);
  };

  return (
    <>
      <div className="toolbar">
        <p className="score">
          Đúng <b>{right}</b> / {questions.length} câu <span className="muted">(đã làm {answered})</span>
        </p>
        <button type="button" className="btn ghost" onClick={reset} disabled={answered === 0}>
          Làm lại từ đầu
        </button>
      </div>
      <ol className="questions" key={round}>
        {questions.map((q, i) => (
          <li key={q.id}>{q.type === 'choice' ? <ChoiceQuestion q={q} index={i + 1} /> : <WriteQuestion q={q} index={i + 1} />}</li>
        ))}
      </ol>
      <SectionDone lessonId={lesson.id} section="practice">
        Đạt từ 80% số câu trở lên thì đánh dấu hoàn thành. Câu sai nên làm lại vào hôm sau.
      </SectionDone>
    </>
  );
}

function ChoiceQuestion({ q, index }: { q: Extract<Practice, { type: 'choice' }>; index: number }) {
  const last = useAppState().practice[q.id];
  const [picked, setPicked] = useState<number | null>(null);
  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    update((s) => void (s.practice[q.id] = i === q.answer ? 'right' : 'wrong'));
  };
  return (
    <section className="card question">
      <p className="q-text">
        <span className="q-no">{index}</span>
        <Jp text={q.question} />
        {picked === null && last && <span className={cx('pill', last === 'right' ? 'done' : 'wrong')}>Lần trước: {last === 'right' ? 'đúng' : 'sai'}</span>}
      </p>
      <div className="options">
        {q.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            className={cx('option', picked !== null && i === q.answer && 'correct', picked === i && i !== q.answer && 'incorrect')}
            disabled={picked !== null}
            onClick={() => pick(i)}
          >
            <span className="opt-key">{'ABCDE'[i]}</span>
            <Jp text={opt} />
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className={cx('callout', picked === q.answer ? 'answer' : 'wrong')}>
          <strong>{picked === q.answer ? 'Đúng.' : 'Chưa đúng.'}</strong> {q.explain}
        </div>
      )}
    </section>
  );
}

function WriteQuestion({ q, index }: { q: Extract<Practice, { type: 'write' }>; index: number }) {
  const state = useAppState();
  const [show, setShow] = useState(false);
  const result = state.practice[q.id];
  return (
    <section className="card question">
      <p className="q-text">
        <span className="q-no">{index}</span>
        <span>
          <b>Nói to rồi viết bằng tiếng Nhật.</b> {q.prompt}
        </span>
      </p>
      <label className="field">
        <span className="sr-only">Câu trả lời của bạn</span>
        <textarea
          lang="ja"
          rows={2}
          value={state.answers[q.id] ?? ''}
          onChange={(e) => update((s) => void (s.answers[q.id] = e.target.value))}
          placeholder="Gõ câu tiếng Nhật của bạn…"
        />
      </label>
      {!show ? (
        <button type="button" className="btn ghost" onClick={() => setShow(true)}>
          <Icon name="eye" /> Xem câu mẫu
        </button>
      ) : (
        <div className="callout answer">
          <div className="row tight">
            <Jp text={q.answer} />
            <SpeakButton text={q.answer} />
          </div>
          {q.explain && <p className="muted small">{q.explain}</p>}
          <div className="row">
            <span className="small">So với câu mẫu, bạn tự chấm:</span>
            <button type="button" className={cx('mark-btn known', result === 'right' && 'on')} onClick={() => update((s) => void (s.practice[q.id] = 'right'))}>
              Đúng ý
            </button>
            <button type="button" className={cx('mark-btn unknown', result === 'wrong' && 'on')} onClick={() => update((s) => void (s.practice[q.id] = 'wrong'))}>
              Chưa được
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
