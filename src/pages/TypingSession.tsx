// Bài tập gõ đáp án: xem nghĩa tiếng Việt, gõ từ hoặc câu tiếng Nhật, kiểm tra từng câu hoặc kiểm tra tất cả.
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Counterpart, ModeBadge, SimilarList } from '../components/content';
import { cx, Icon, Jp, SpeakButton } from '../components/ui';
import { matchesJp, matchesWord } from '../lib/answer';
import { setMark } from '../lib/store';
import type { Mode, Similar } from '../lib/types';

export interface TypingItem {
  id: string;
  lessonId: string;
  jp: string; // đáp án: từ (không furigana) hoặc câu (có furigana)
  reading?: string; // chỉ từ vựng mới có
  vi: string;
  note?: string;
  mode?: Mode;
  counterpart?: string;
  similar?: Similar[];
}

/** right: đúng; synonym: gõ một từ đồng nghĩa của bài (vẫn tính là đúng); wrong: sai; blank: bỏ trống khi kiểm tra tất cả. */
type Result = 'right' | 'synonym' | 'wrong' | 'blank';
const isRight = (r?: Result) => r === 'right' || r === 'synonym';

function judge(item: TypingItem, input: string): Result {
  if (!input.trim()) return 'blank';
  if (item.reading ? matchesWord(item.jp, item.reading, input) : matchesJp(item.jp, input)) return 'right';
  if (item.similar?.some((s) => matchesJp(s.jp, input))) return 'synonym';
  return 'wrong';
}

export default function TypingSession({ items, kind, onExit }: { items: TypingItem[]; kind: 'vocab' | 'phrases'; onExit: () => void }) {
  const [list, setList] = useState(items);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const unit = kind === 'vocab' ? 'từ' : 'câu';

  const stats = useMemo(() => {
    const checked = list.filter((i) => results[i.id]).length;
    const right = list.filter((i) => isRight(results[i.id])).length;
    const blank = list.filter((i) => results[i.id] === 'blank').length;
    return { checked, right, blank, wrong: checked - right - blank };
  }, [list, results]);

  // Lưu kết quả một câu. Câu bỏ trống không đổi trạng thái thuộc / chưa thuộc đã lưu.
  const record = (item: TypingItem, result: Result) => {
    if (result !== 'blank') setMark(item.id, isRight(result) ? 'known' : 'unknown');
    return result;
  };

  const checkOne = (item: TypingItem) => {
    const result = record(item, judge(item, answers[item.id] ?? ''));
    setResults((r) => ({ ...r, [item.id]: result }));
  };

  const checkAll = () => {
    const next = { ...results };
    for (const item of list) if (!next[item.id]) next[item.id] = record(item, judge(item, answers[item.id] ?? ''));
    setResults(next);
  };

  const accept = (item: TypingItem) => {
    setMark(item.id, 'known');
    setResults((r) => ({ ...r, [item.id]: 'right' }));
  };

  const change = (id: string, value: string) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    // Sửa câu trả lời thì bỏ kết quả cũ để kiểm tra lại.
    setResults((r) => {
      if (!r[id]) return r;
      const rest = { ...r };
      delete rest[id];
      return rest;
    });
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>, item: TypingItem, index: number) => {
    // Enter đang dùng để chốt chữ trong bộ gõ tiếng Nhật thì không tính là nộp câu trả lời.
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    checkOne(item);
    const nextItem = list[index + 1];
    if (nextItem) inputs.current[nextItem.id]?.focus();
  };

  const restart = (subset: TypingItem[]) => {
    setList(subset);
    setAnswers({});
    setResults({});
    window.scrollTo(0, 0);
  };

  const done = stats.checked === list.length;
  const wrongItems = list.filter((i) => results[i.id] && !isRight(results[i.id]));

  return (
    <div className="session wide typing">
      <div className="toolbar">
        <button type="button" className="btn ghost" onClick={onExit}>
          <Icon name="back" /> Thoát
        </button>
        <span className="muted">
          Gõ đáp án · {list.length} {unit}
        </span>
      </div>
      <p className="muted small">
        Đọc nghĩa tiếng Việt rồi gõ {kind === 'vocab' ? 'từ' : 'câu'} tiếng Nhật. Gõ bằng kanji hay kana đều được; dấu câu và khoảng trắng không tính. Nhấn Enter để kiểm
        tra câu đang gõ và chuyển sang câu sau.
      </p>

      <ol className="typing-list">
        {list.map((item, i) => {
          const result = results[item.id];
          return (
            <li key={item.id} className={cx('typing-item', result && (isRight(result) ? 'right' : 'wrong'))}>
              <div className="typing-q">
                <span className="typing-no">{i + 1}</span>
                <span className="typing-prompt">{item.vi}</span>
                <span className="muted small">{item.lessonId}</span>
              </div>
              <div className="typing-row">
                <input
                  ref={(el) => void (inputs.current[item.id] = el)}
                  type="text"
                  lang="ja"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder={kind === 'vocab' ? 'Gõ từ tiếng Nhật' : 'Gõ câu tiếng Nhật'}
                  aria-label={`Câu ${i + 1}: ${item.vi}`}
                  value={answers[item.id] ?? ''}
                  onChange={(e) => change(item.id, e.target.value)}
                  onKeyDown={(e) => onKey(e, item, i)}
                />
                <button type="button" className="btn ghost" onClick={() => checkOne(item)} disabled={Boolean(result) && result !== 'blank'}>
                  Kiểm tra
                </button>
              </div>
              {result && (
                <div className="typing-result" role="status">
                  <strong className="typing-verdict">
                    {result === 'right' && 'Đúng'}
                    {result === 'synonym' && 'Đúng (bạn gõ một từ đồng nghĩa; từ của bài ở dưới)'}
                    {result === 'wrong' && 'Chưa đúng'}
                    {result === 'blank' && 'Chưa trả lời'}
                  </strong>
                  <div className="row tight">
                    <span className="muted small">Đáp án</span>
                    <Jp text={item.jp} />
                    {item.reading && (
                      <span className="reading" lang="ja">
                        {item.reading}
                      </span>
                    )}
                    <SpeakButton text={item.jp} />
                    <ModeBadge mode={item.mode} />
                  </div>
                  <Counterpart mode={item.mode} text={item.counterpart} />
                  {item.note && <div className="note">{item.note}</div>}
                  <SimilarList items={item.similar} />
                  {result === 'wrong' && (
                    <button type="button" className="btn ghost small" onClick={() => accept(item)}>
                      Câu của tôi cũng đúng, tính là đúng
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="typing-bar">
        <span>
          Đã kiểm tra <b>{stats.checked}</b> / {list.length} · Đúng <b>{stats.right}</b> · Chưa đúng <b>{stats.wrong}</b>
          {stats.blank > 0 && (
            <>
              {' '}
              · Bỏ trống <b>{stats.blank}</b>
            </>
          )}
        </span>
        <div className="row tight">
          {done && wrongItems.length > 0 && (
            <button type="button" className="btn primary" onClick={() => restart(wrongItems)}>
              Làm lại {wrongItems.length} câu chưa đúng hoặc bỏ trống
            </button>
          )}
          <button type="button" className={cx('btn', done ? 'ghost' : 'primary')} onClick={checkAll} disabled={done}>
            Kiểm tra tất cả
          </button>
          <button type="button" className="btn ghost" onClick={() => restart(list)} disabled={stats.checked === 0 && Object.keys(answers).length === 0}>
            Làm lại từ đầu
          </button>
        </div>
      </div>
    </div>
  );
}
