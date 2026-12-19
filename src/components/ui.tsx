import { Fragment, useMemo, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseJp } from '../../shared/furigana.js';
import { setMark, toggleSection, useAppState, type Mark, type Section } from '../lib/store';
import { speak, ttsSupported } from '../lib/tts';

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** Câu tiếng Nhật có furigana (cú pháp 漢字[かんじ]). Ẩn/hiện furigana bằng nút trên thanh đầu trang. */
export function Jp({ text, className }: { text: string; className?: string }) {
  const segs = useMemo(() => parseJp(text), [text]);
  return (
    <span lang="ja" className={cx('jp', className)}>
      {segs.map((s, i) =>
        s.rt ? (
          <ruby key={i}>
            {s.base}
            <rt>{s.rt}</rt>
          </ruby>
        ) : (
          <Fragment key={i}>{s.base}</Fragment>
        ),
      )}
    </span>
  );
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: (props) => (
            <div className="table-scroll">
              <table {...props} />
            </div>
          ),
          a: (props) => <a {...props} target="_blank" rel="noreferrer" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

const ICONS = {
  speaker: 'M4 9v6h4l5 4V5L8 9H4zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5zM14.5 4.3v2.1a6 6 0 0 1 0 11.2v2.1a8 8 0 0 0 0-15.4z',
  check: 'M9.2 16.6 4.9 12.3l-1.5 1.5 5.8 5.8L21 7.8l-1.5-1.5z',
  play: 'M7 5v14l12-7z',
  stop: 'M6 6h12v12H6z',
  download: 'M11 4h2v8l3-3 1.4 1.4L12 15.8l-5.4-5.4L8 9l3 3V4zM5 18h14v2H5z',
  back: 'M14.7 6.3 13.3 4.9 6.2 12l7.1 7.1 1.4-1.4L9 12z',
  next: 'M9.3 6.3l1.4-1.4L17.8 12l-7.1 7.1-1.4-1.4L15 12z',
  eye: 'M12 5c-5 0-9 4.5-10 7 1 2.500 5 7 10 7s9-4.500 10-7c-1-2.500-5-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  shuffle: 'M17 4l4 4-4 4V9h-2.600l-2 2.700-1.300-1.700L13.400 7H17V4zM3 7h4.600l7 10H17v-3l4 4-4 4v-3h-3.400l-7-10H3V7zm0 10h3.600l1.900-2.600 1.300 1.700L7.600 19H3v-2z',
} as const;

export function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} fill="currentColor" />
    </svg>
  );
}

export function SpeakButton({ text, label = 'Nghe' }: { text: string; label?: string }) {
  const { settings } = useAppState();
  if (!ttsSupported) return null;
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} onClick={() => speak(text, settings.rate)}>
      <Icon name="speaker" />
    </button>
  );
}

/** Hai nút Chưa thuộc / Đã thuộc cho một từ hoặc mẫu câu. Bấm lại nút đang chọn để bỏ đánh dấu. */
export function MarkButtons({ id, compact }: { id: string; compact?: boolean }) {
  const mark = useAppState().marks[id];
  const btn = (value: Mark, label: string) => (
    <button
      type="button"
      className={cx('mark-btn', value, mark === value && 'on')}
      aria-pressed={mark === value}
      onClick={() => setMark(id, mark === value ? null : value)}
    >
      {label}
    </button>
  );
  return (
    <div className={cx('mark-group', compact && 'compact')}>
      {btn('unknown', 'Chưa thuộc')}
      {btn('known', 'Đã thuộc')}
    </div>
  );
}

export function SectionDone({ lessonId, section, children }: { lessonId: string; section: Section; children?: ReactNode }) {
  const done = Boolean(useAppState().sections[`${lessonId}:${section}`]);
  return (
    <div className={cx('section-done', done && 'on')}>
      <div className="section-done-text">{done ? 'Bạn đã đánh dấu học xong phần này.' : (children ?? 'Học xong phần này thì đánh dấu để theo dõi tiến độ.')}</div>
      <button type="button" className={cx('btn', done ? 'ghost' : 'primary')} onClick={() => toggleSection(lessonId, section)}>
        {done ? 'Bỏ đánh dấu' : (
          <>
            <Icon name="check" /> Đã học xong phần này
          </>
        )}
      </button>
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <div className="bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}
