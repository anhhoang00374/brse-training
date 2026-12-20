// So khớp đáp án tiếng Nhật do người học gõ với đáp án của bài.
// Chấp nhận gõ bằng kanji, bằng kana, hoặc lẫn cả hai; bỏ qua dấu câu, khoảng trắng, chữ hoa/thường,
// và không phân biệt hiragana với katakana.
import { parseJp } from '../../shared/furigana.js';

const PUNCT = /[\s\u3000、。，．,.!！?？・「」『』【】（）()〜~…:：;；／/]/g;

/** Chuẩn hóa một chuỗi trước khi so sánh. */
export function normalizeJp(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(PUNCT, '');
}

/**
 * Câu gõ vào có khớp với câu mẫu (viết theo cú pháp furigana) hay không.
 * Mỗi đoạn có furigana được phép gõ bằng kanji hoặc bằng cách đọc, nên gõ lẫn kanji và kana vẫn tính là đúng.
 */
export function matchesJp(model: string, input: string): boolean {
  const typed = normalizeJp(input);
  if (!typed) return false;
  let positions = new Set([0]);
  for (const seg of parseJp(model)) {
    const options = [...new Set([seg.base, seg.rt ?? seg.base].map(normalizeJp))];
    const next = new Set<number>();
    for (const pos of positions)
      for (const opt of options) {
        if (opt === '') next.add(pos);
        else if (typed.startsWith(opt, pos)) next.add(pos + opt.length);
      }
    if (next.size === 0) return false;
    positions = next;
  }
  return positions.has(typed.length);
}

/** Từ vựng: đúng khi khớp với cách viết hoặc với một trong các cách đọc (cách nhau bằng ／). */
export function matchesWord(word: string, reading: string, input: string): boolean {
  const typed = normalizeJp(input);
  if (!typed) return false;
  return [word, ...reading.split(/[／/]/)].some((candidate) => normalizeJp(candidate) === typed);
}
