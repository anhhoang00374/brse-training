// Liệt kê từ vựng đã dạy ở các bài, để bài mới không dạy lặp.
// Dùng: node scripts/list-vocab.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'lessons');
let total = 0;
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const lesson = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const words = lesson.jp.vocab.map((v) => v.word);
  total += words.length;
  console.log(`${lesson.id} ${lesson.title} (${words.length} từ)`);
  console.log(`  ${words.join('、')}`);
  console.log(`  Ngữ pháp: ${lesson.jp.grammar.map((g) => g.pattern.replace(/\[[^\]]*\]/g, '')).join(' ｜ ')}`);
}
console.log(`\nTổng cộng ${total} từ.`);
