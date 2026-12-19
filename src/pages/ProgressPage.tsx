import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cx, Icon, ProgressBar } from '../components/ui';
import { allLessons, builtLessons, curriculum, useLessons } from '../lib/data';
import { exportState, importState, lessonDone, resetState, SECTIONS, today, update, useAppState } from '../lib/store';

const SECTION_LABEL: Record<(typeof SECTIONS)[number], string> = {
  tech: 'Kỹ thuật',
  tips: 'Kinh nghiệm',
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  phrases: 'Mẫu câu',
  dialogues: 'Hội thoại',
  situations: 'Tình huống, mail',
  practice: 'Luyện tập',
};

export default function ProgressPage() {
  const state = useAppState();
  const { lessons, loading } = useLessons(builtLessons.map((l) => l.id));
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const done = allLessons.filter((l) => lessonDone(state, l.id)).length;
  const vocabTotal = lessons.reduce((n, l) => n + l.jp.vocab.length, 0);
  const vocabKnown = lessons.reduce((n, l) => n + l.jp.vocab.filter((v) => state.marks[v.id] === 'known').length, 0);
  const phraseTotal = lessons.reduce((n, l) => n + l.jp.phrases.length, 0);
  const phraseKnown = lessons.reduce((n, l) => n + l.jp.phrases.filter((p) => state.marks[p.id] === 'known').length, 0);
  const exTotal = lessons.reduce((n, l) => n + l.tech.exercises.length, 0);
  const exDone = lessons.reduce((n, l) => n + l.tech.exercises.filter((e) => state.exercises[e.id]).length, 0);

  const download = () => {
    const blob = new Blob([exportState()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `brse-training-tien-do-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMessage({ kind: 'ok', text: 'Đã tải file sao lưu về máy.' });
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      importState(await file.text());
      setMessage({ kind: 'ok', text: 'Đã khôi phục tiến độ từ file sao lưu.' });
    } catch (e) {
      setMessage({ kind: 'error', text: `Không nhập được file: ${(e as Error).message}` });
    }
    if (fileInput.current) fileInput.current.value = '';
  };

  const reset = () => {
    if (!window.confirm('Xóa toàn bộ tiến độ học trên trình duyệt này? Nên tải file sao lưu trước. Không thể hoàn tác.')) return;
    resetState();
    setMessage({ kind: 'ok', text: 'Đã xóa tiến độ trên trình duyệt này.' });
  };

  const stats = [
    { label: 'Bài đã học xong', value: done, max: allLessons.length },
    { label: 'Từ vựng đã thuộc', value: vocabKnown, max: vocabTotal },
    { label: 'Mẫu câu đã thuộc', value: phraseKnown, max: phraseTotal },
    { label: 'Bài tập kỹ thuật đã làm', value: exDone, max: exTotal },
  ];

  return (
    <>
      <div className="lesson-head">
        <p className="eyebrow">Tiến độ</p>
        <h1>Bạn đang ở đâu trên lộ trình</h1>
        <p className="lead">{curriculum.pace}</p>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <section className="card stat-card" key={s.label}>
            <span className="stat-label">{s.label}</span>
            <span className="stat-num">
              {loading && s.max === 0 ? '…' : s.value}
              <small>/{s.max}</small>
            </span>
            <ProgressBar value={s.value} max={s.max} label={s.label} />
          </section>
        ))}
      </div>

      <section className="card">
        <h2>Theo từng bài</h2>
        {lessons.length === 0 && <p className="muted">{loading ? 'Đang tải…' : 'Chưa có bài nào.'}</p>}
        <div className="table-scroll">
          <table className="progress-table">
            <thead>
              <tr>
                <th>Bài</th>
                {SECTIONS.map((s) => (
                  <th key={s}>{SECTION_LABEL[s]}</th>
                ))}
                <th>Từ đã thuộc</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((l) => {
                const known = l.jp.vocab.filter((v) => state.marks[v.id] === 'known').length;
                return (
                  <tr key={l.id}>
                    <th scope="row">
                      <Link to={`/bai/${l.id}`}>
                        {l.id} {l.title}
                      </Link>
                    </th>
                    {SECTIONS.map((s) => {
                      const date = state.sections[`${l.id}:${s}`];
                      return (
                        <td key={s} className={cx('cell', date && 'done')} title={date ? `Hoàn thành ${date}` : 'Chưa xong'}>
                          {date ? <Icon name="check" size={16} /> : <span className="muted">–</span>}
                        </td>
                      );
                    })}
                    <td>
                      {known}/{l.jp.vocab.length}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Cài đặt và sao lưu</h2>
        <label className="field inline">
          <span>Tốc độ giọng đọc: {state.settings.rate.toFixed(2)}×</span>
          <input
            type="range"
            min={0.6}
            max={1.2}
            step={0.05}
            value={state.settings.rate}
            onChange={(e) => update((s) => void (s.settings.rate = Number(e.target.value)))}
          />
        </label>
        <p className="muted">
          Tiến độ được lưu trên trình duyệt của thiết bị này. Muốn học trên máy khác hoặc phòng khi xóa dữ liệu trình duyệt, hãy tải file sao lưu rồi nhập ở máy kia.
        </p>
        <div className="row">
          <button type="button" className="btn primary" onClick={download}>
            <Icon name="download" /> Tải file sao lưu
          </button>
          <button type="button" className="btn ghost" onClick={() => fileInput.current?.click()}>
            Nhập file sao lưu
          </button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <button type="button" className="btn danger" onClick={reset}>
            Xóa tiến độ
          </button>
        </div>
        {message && (
          <p className={cx('notice', message.kind)} role="status">
            {message.text}
          </p>
        )}
      </section>
    </>
  );
}
