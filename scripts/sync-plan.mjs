// Cập nhật phần lộ trình và tiến độ trong PLAN.md từ content/curriculum.json và các file bài học đã có.
// Dùng: node scripts/sync-plan.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = path.join(ROOT, 'PLAN.md');
const START = '<!-- ROADMAP:START -->';
const END = '<!-- ROADMAP:END -->';

const curriculum = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'curriculum.json'), 'utf8'));
const lessonDir = path.join(ROOT, 'content', 'lessons');
const built = new Map();
for (const f of fs.readdirSync(lessonDir).filter((f) => f.endsWith('.json'))) {
  const lesson = JSON.parse(fs.readFileSync(path.join(lessonDir, f), 'utf8'));
  built.set(lesson.id, lesson.updatedAt);
}

const TRACK_LABEL = { code: 'Lập trình', tool: 'Công cụ', soft: 'Kỹ năng mềm', domain: 'Nghiệp vụ' };
const all = curriculum.phases.flatMap((p) => p.lessons);
const next = all.find((l) => !built.has(l.id));
const lines = [];

lines.push(`**Đã dựng ${built.size}/${all.length} bài.** ${next ? `Bài tiếp theo cần dựng: **${next.id} — ${next.title}**.` : 'Toàn bộ lộ trình đã dựng xong.'}`);
lines.push('');
lines.push('Ô đã tích là bài đã có dữ liệu, tài liệu Word và đã deploy. Tiến độ học của người học nằm trong web app (trang Tiến độ).');
lines.push('');
const byTrack = Object.entries(TRACK_LABEL).map(([key, label]) => `${label}: ${all.filter((l) => l.track === key).length} bài`);
lines.push(`Bài có nhãn là bài bổ sung ngoài phần cốt lõi của BrSE. ${byTrack.join(', ')}; còn lại ${all.filter((l) => !l.track).length} bài cốt lõi (quy trình, tài liệu, giao tiếp).`);

for (const phase of curriculum.phases) {
  const done = phase.lessons.filter((l) => built.has(l.id)).length;
  lines.push('');
  lines.push(`### ${phase.id.replace('P', 'Phần ')}: ${phase.title} (${done}/${phase.lessons.length})`);
  lines.push('');
  lines.push(`Mục tiêu: ${phase.goal}`);
  lines.push('');
  for (const l of phase.lessons) {
    const mark = built.has(l.id) ? 'x' : ' ';
    const date = built.has(l.id) ? ` _(dựng ${built.get(l.id)})_` : '';
    const track = l.track ? ` \`${TRACK_LABEL[l.track]}\`` : '';
    lines.push(`- [${mark}] **${l.id} ${l.title}**${track}${l.checkpoint ? ' `checkpoint`' : ''}${date}`);
    lines.push(`  - Kỹ thuật: ${l.tech}`);
    lines.push(`  - Tiếng Nhật: ${l.jp}`);
  }
}

const plan = fs.readFileSync(PLAN, 'utf8');
const a = plan.indexOf(START);
const b = plan.indexOf(END);
if (a < 0 || b < 0 || b < a) {
  console.error(`PLAN.md thiếu cặp đánh dấu ${START} … ${END}`);
  process.exit(1);
}
const updated = `${plan.slice(0, a + START.length)}\n${lines.join('\n')}\n${plan.slice(b)}`;
if (updated !== plan) fs.writeFileSync(PLAN, updated);
console.log(`✓ PLAN.md: ${built.size}/${all.length} bài đã dựng${next ? `, tiếp theo ${next.id}` : ''}.`);
