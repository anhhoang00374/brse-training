// Cú pháp furigana dùng trong toàn bộ dữ liệu bài học (web app và script xuất Word dùng chung):
//   漢字[かんじ]        -> chuỗi kanji liền nhau + cách đọc trong ngoặc vuông
//   {3月|さんがつ}      -> chỉ định rõ phần gốc khi gốc không chỉ gồm kanji (số, chữ Latin...)

const KANJI = '\\u3005-\\u3007\\u30F6\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF';
const TOKEN = new RegExp(`\\{([^|{}]+)\\|([^|{}]+)\\}|([${KANJI}]+)\\[([^\\]]+)\\]`, 'g');
const KANJI_CHAR = new RegExp(`[${KANJI}]`, 'g');

/**
 * @param {string} text
 * @returns {{ base: string, rt?: string }[]} các đoạn; đoạn có rt là đoạn có furigana
 */
export function parseJp(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push({ base: text.slice(last, m.index) });
    out.push({ base: m[1] ?? m[3], rt: m[2] ?? m[4] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ base: text.slice(last) });
  return out;
}

/** Bỏ furigana, trả về câu tiếng Nhật thuần (dùng cho đọc TTS, tìm kiếm). @param {string} text */
export function plainJp(text) {
  return parseJp(text)
    .map((s) => s.base)
    .join('');
}

/** Trả về cách đọc toàn kana của câu. @param {string} text */
export function kanaJp(text) {
  return parseJp(text)
    .map((s) => s.rt ?? s.base)
    .join('');
}

/** Các chữ kanji chưa được gắn furigana (dùng để kiểm tra dữ liệu). @param {string} text @returns {string[]} */
export function uncoveredKanji(text) {
  const rest = parseJp(text)
    .filter((s) => !s.rt)
    .map((s) => s.base)
    .join('');
  return rest.match(KANJI_CHAR) ?? [];
}
