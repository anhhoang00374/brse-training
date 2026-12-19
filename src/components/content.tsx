// Các khối nội dung tiếng Nhật dùng chung cho trang bài học và trang Học tiếng Nhật.
import { useEffect, useState } from 'react';
import { plainJp } from '../../shared/furigana.js';
import { update, useAppState } from '../lib/store';
import { speak, stopSpeaking, ttsSupported } from '../lib/tts';
import type { Dialogue, Mail, Mode, Similar, Situation, Tip } from '../lib/types';
import { cx, Icon, Jp, SpeakButton } from './ui';

const MODE_LABEL: Record<Mode, string> = { spoken: 'Chỉ dùng khi nói', written: 'Chỉ dùng khi viết' };

/** Nhãn cho từ hoặc cách nói chỉ dùng khi nói hoặc chỉ dùng khi viết. Không có nhãn nghĩa là dùng được cả hai. */
export function ModeBadge({ mode }: { mode?: Mode }) {
  if (!mode) return null;
  return <span className={cx('mode-badge', mode)}>{MODE_LABEL[mode]}</span>;
}

/** Cách nói tương ứng ở phía còn lại: mục chỉ dùng khi nói thì hiện cách viết, mục chỉ dùng khi viết thì hiện cách nói. */
export function Counterpart({ mode, text }: { mode?: Mode; text?: string }) {
  if (!mode || !text) return null;
  return (
    <div className="counterpart">
      <span className="counterpart-label">{mode === 'spoken' ? 'Khi viết' : 'Khi nói'}</span>
      <Jp text={text} />
      {mode === 'written' && <SpeakButton text={text} label="Nghe cách nói" />}
    </div>
  );
}

/** Dòng chú giải nhãn, đặt ở đầu các danh sách tiếng Nhật. */
export function ModeLegend() {
  return (
    <p className="mode-legend muted small">
      <ModeBadge mode="spoken" /> <ModeBadge mode="written" /> Từ và câu không có nhãn thì dùng được cả khi nói lẫn khi viết. Mục có nhãn luôn kèm cách diễn đạt ở phía còn lại.
    </p>
  );
}

/**
 * Danh sách cách nói đồng nghĩa của một từ hoặc một mẫu ngữ pháp.
 * Mục không có ghi chú là thay thế được hoàn toàn; có ghi chú là khác về mức độ lịch sự.
 */
export function SimilarList({ items, label = 'Cách nói đồng nghĩa' }: { items?: Similar[]; label?: string }) {
  if (!items?.length) return null;
  return (
    <div className="similar">
      <span className="similar-label">{label}</span>
      <ul>
        {items.map((s) => (
          <li key={s.jp}>
            <Jp text={s.jp} />
            <ModeBadge mode={s.mode} />
            {s.note && <span className="similar-note">{s.note}</span>}
            <Counterpart mode={s.mode} text={s.counterpart} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const TIP_KIND: Record<Tip['kind'], string> = { do: 'Nên làm', caution: 'Cẩn thận', mistake: 'Sai lầm hay gặp' };

/** Một mục kinh nghiệm, lưu ý cho BrSE. */
export function TipCard({ tip }: { tip: Tip }) {
  return (
    <section className={cx('card tip', tip.kind)}>
      <span className="tip-kind">{TIP_KIND[tip.kind]}</span>
      <h3>{tip.title}</h3>
      <p>{tip.body}</p>
      {tip.say && (
        <div className="tip-say">
          <span className="similar-label">Câu nên dùng</span>
          <div className="row tight">
            <Jp text={tip.say.jp} />
            <SpeakButton text={tip.say.jp} />
            <ModeBadge mode={tip.say.mode} />
          </div>
          <div className="vi">{tip.say.vi}</div>
          <Counterpart mode={tip.say.mode} text={tip.say.counterpart} />
        </div>
      )}
    </section>
  );
}

/** Một hội thoại: chế độ đọc và nghe, hoặc nhập vai (lời người đối diện tự đọc, dừng ở lượt của người học). */
export function DialogueView({ dialogue, startMode = 'read' }: { dialogue: Dialogue; startMode?: 'read' | 'role' }) {
  const { settings } = useAppState();
  const lines = dialogue.lines;
  const [mode, setMode] = useState<'read' | 'role'>(startMode);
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

/** Ô để người học tự gõ câu trả lời, tự lưu theo id. */
function OwnAnswer({ id, label, rows }: { id: string; label: string; rows: number }) {
  const value = useAppState().answers[id] ?? '';
  return (
    <label className="field">
      <span>{label}</span>
      <textarea lang="ja" rows={rows} value={value} onChange={(e) => update((s) => void (s.answers[id] = e.target.value))} placeholder="Tự làm trước khi xem mẫu…" />
    </label>
  );
}

/** Tình huống xử lý: người học tự trả lời trước, sau đó mới mở cách xử lý và câu mẫu. */
export function SituationCard({ situation, index }: { situation: Situation; index?: number }) {
  const [show, setShow] = useState(false);
  return (
    <section className="card situation-card">
      <h3>
        {index ? `Tình huống ${index}: ` : ''}
        {situation.title}
      </h3>
      <p className="situation">
        <b>Bối cảnh.</b> <Jp text={situation.context} className="inline" />
      </p>
      <OwnAnswer id={situation.id} label="Bạn sẽ nói gì? Nói to bằng tiếng Nhật, rồi gõ lại (tự lưu)" rows={3} />
      {!show ? (
        <button type="button" className="btn primary" onClick={() => setShow(true)}>
          <Icon name="eye" /> Xem cách xử lý và câu mẫu
        </button>
      ) : (
        <>
          <div className="callout">
            <strong>Cách xử lý</strong>
            <ol>
              {situation.approach.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </div>
          <div className="callout answer">
            <strong>Câu trả lời mẫu</strong>
            {situation.model.map((m) => (
              <div className="model-line" key={m.jp}>
                <div className="row tight">
                  <Jp text={m.jp} />
                  <SpeakButton text={m.jp} />
                </div>
                <div className="vi">{m.vi}</div>
              </div>
            ))}
          </div>
          {situation.avoid && situation.avoid.length > 0 && (
            <div className="callout wrong">
              <strong>Nên tránh</strong>
              {situation.avoid.map((a) => (
                <div className="model-line" key={a.jp}>
                  <Jp text={a.jp} />
                  <div className="vi">{a.why}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** Mẫu mail: người học tự viết trước, sau đó mở mail mẫu có furigana, bản dịch và ghi chú. */
export function MailCard({ mail, index }: { mail: Mail; index?: number }) {
  const { settings } = useAppState();
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = [`件名：${plainJp(mail.subject)}`, '', ...mail.body.map((l) => plainJp(l.jp))].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="card mail-card">
      <h3>
        {index ? `Mail ${index}: ` : ''}
        <span lang="ja">{mail.title}</span>
      </h3>
      <p className="situation">
        <b>Bối cảnh.</b> {mail.situation}
      </p>
      <OwnAnswer id={mail.id} label="Tự viết mail của bạn trước (tự lưu)" rows={7} />
      {!show ? (
        <button type="button" className="btn primary" onClick={() => setShow(true)}>
          <Icon name="eye" /> Xem mail mẫu
        </button>
      ) : (
        <>
          <div className="mail">
            <div className="mail-subject">
              <span className="mail-label" lang="ja">
                件名
              </span>
              <div>
                <Jp text={mail.subject} />
                {settings.translation && <div className="vi">{mail.subjectVi}</div>}
              </div>
            </div>
            <div className="mail-body">
              {mail.body.map((line) => (
                <div className="mail-line" key={line.jp}>
                  <div className="row tight">
                    <Jp text={line.jp} />
                    <SpeakButton text={line.jp} />
                  </div>
                  {settings.translation && <div className="vi">{line.vi}</div>}
                </div>
              ))}
            </div>
          </div>
          <div className="row">
            <label className="check">
              <input type="checkbox" checked={settings.translation} onChange={(e) => update((s) => void (s.settings.translation = e.target.checked))} />
              Hiện bản dịch
            </label>
            <button type="button" className="btn ghost" onClick={copy}>
              {copied ? 'Đã sao chép' : 'Sao chép mail (không furigana)'}
            </button>
          </div>
          {mail.writtenOnly && mail.writtenOnly.length > 0 && (
            <div className="written-only">
              <strong>Cách nói chỉ dùng khi viết trong mail này</strong>
              <ul>
                {mail.writtenOnly.map((w) => (
                  <li key={w.jp}>
                    <Jp text={w.jp} />
                    <Counterpart mode="written" text={w.spoken} />
                    {w.note && <div className="similar-note">{w.note}</div>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="callout">
            <strong>Điểm cần chú ý</strong>
            <ul>
              {mail.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
