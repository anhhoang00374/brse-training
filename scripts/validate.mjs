// Kiểm tra dữ liệu lộ trình và bài học trước khi build/deploy.
// Dùng: node scripts/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { uncoveredKanji } from '../shared/furigana.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LESSON_DIR = path.join(ROOT, 'content', 'lessons');
const curriculum = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'curriculum.json'), 'utf8'));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// Ngưỡng tối thiểu cho một bài thường (bài checkpoint thiên về thực hành nên ngưỡng thấp hơn).
const MIN = {
  normal: { vocab: 35, grammar: 4, phrases: 15, dialogues: 2, situations: 3, mails: 1, practice: 15, exercises: 3, sections: 3, tips: 5 },
  checkpoint: { vocab: 15, grammar: 0, phrases: 10, dialogues: 3, situations: 3, mails: 1, practice: 15, exercises: 3, sections: 1, tips: 3 },
};
// Từ đồng nghĩa không đặt ngưỡng bắt buộc: ép số lượng sẽ dẫn tới việc nhét từ không thật sự đồng nghĩa.
// Bài thường có ít hơn số này thì chỉ nhắc soát lại xem có bỏ sót không.
const VOCAB_SIMILAR_HINT = 8;
const MODES = new Set(['spoken', 'written']);
const TRACKS = new Set(['code', 'tool', 'soft', 'domain']);
const TIP_KINDS = new Set(['do', 'caution', 'mistake']);
// Ghi chú kiểu này cho thấy mục đó không phải từ đồng nghĩa (khác nghĩa, rộng hoặc hẹp hơn): phải bỏ khỏi similar.
const NOT_SYNONYM = /không đồng nghĩa|khác nghĩa|hẹp hơn|rộng hơn|đối nghĩa|trái nghĩa|dễ nhầm/i;

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const KANA_ONLY = /^[\u3040-\u309F\u30A0-\u30FFー・\s／/（）()A-Za-z0-9〜~]+$/;

// 1. Lộ trình
const planIds = new Map();
for (const phase of curriculum.phases) {
  if (!isStr(phase.id) || !isStr(phase.title) || !isStr(phase.goal)) err(`curriculum ${phase.id}`, 'thiếu id/title/goal');
  for (const l of phase.lessons) {
    if (planIds.has(l.id)) err('curriculum', `trùng mã bài ${l.id}`);
    planIds.set(l.id, l);
    for (const k of ['id', 'title', 'tech', 'jp']) if (!isStr(l[k])) err(`curriculum ${l.id}`, `thiếu ${k}`);
    if (!/^B\d{2,3}$/.test(l.id)) err(`curriculum ${l.id}`, 'mã bài phải có dạng B00 hoặc B000');
    if (l.track !== undefined && !TRACKS.has(l.track)) err(`curriculum ${l.id}`, `track phải là code, tool, soft hoặc domain (bỏ trống cho bài cốt lõi), đang là "${l.track}"`);
  }
}

// 2. Từng bài học
function checkJp(where, value) {
  if (!isStr(value)) return err(where, 'thiếu câu tiếng Nhật');
  const missing = uncoveredKanji(value);
  if (missing.length) err(where, `kanji chưa có furigana: ${[...new Set(missing)].join(' ')}  →  ${value}`);
  if (/\[[^\]]*[\u4E00-\u9FFF][^\]]*\]/.test(value)) err(where, `furigana chứa kanji  →  ${value}`);
}

// mode: chỉ ghi khi từ hoặc cách nói chỉ dùng khi nói ('spoken') hoặc chỉ dùng khi viết ('written').
// Đã có mode thì bắt buộc có counterpart: cách nói tương ứng ở phía còn lại (người học cần biết chuyển sang nói hoặc viết thì nói thế nào).
function checkMode(where, item) {
  const { mode, counterpart } = item ?? {};
  if (mode !== undefined && !MODES.has(mode)) err(where, `mode phải là "spoken" hoặc "written" (bỏ trống nếu dùng được cả hai), đang là "${mode}"`);
  if (mode !== undefined && counterpart === undefined)
    err(where, `có mode "${mode}" thì phải có counterpart: ${mode === 'spoken' ? 'khi viết' : 'khi nói'} thì diễn đạt thế nào`);
  if (mode === undefined && counterpart !== undefined) err(where, 'có counterpart nhưng thiếu mode');
  if (counterpart !== undefined) checkJp(`${where} counterpart`, counterpart);
}

// Cách nói đồng nghĩa: phải thay được cho từ hoặc mẫu gốc. note không bắt buộc, chỉ ghi khác biệt về mức độ lịch sự.
function checkSimilar(where, list) {
  if (list === undefined) return 0;
  if (!Array.isArray(list)) return err(where, 'similar phải là mảng'), 0;
  for (const s of list) {
    checkJp(`${where} similar`, s.jp);
    checkMode(`${where} similar "${s.jp}"`, s);
    if (s.note !== undefined && !isStr(s.note)) err(where, `similar "${s.jp}": note rỗng, bỏ hẳn khóa note nếu thay thế được hoàn toàn`);
    if (isStr(s.note) && NOT_SYNONYM.test(s.note))
      err(where, `similar "${s.jp}" không phải từ đồng nghĩa ("${s.note}"). Chỉ giữ cách nói thay thế được hoặc chỉ khác mức độ lịch sự`);
  }
  return list.length;
}

function checkIds(where, items, prefix) {
  const seen = new Set();
  for (const item of items) {
    if (!isStr(item.id)) err(where, 'có mục thiếu id');
    else if (!item.id.startsWith(prefix)) err(where, `id ${item.id} phải bắt đầu bằng ${prefix}`);
    else if (seen.has(item.id)) err(where, `trùng id ${item.id}`);
    seen.add(item.id);
  }
}

// Xếp theo thứ tự trong lộ trình (không xếp theo tên file, vì B100 sẽ đứng trước B11).
const planOrder = [...planIds.keys()];
const orderOf = (f) => {
  const i = planOrder.indexOf(path.basename(f, '.json'));
  return i < 0 ? Number.MAX_SAFE_INTEGER : i;
};
const files = fs.existsSync(LESSON_DIR)
  ? fs
      .readdirSync(LESSON_DIR)
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b))
  : [];
const taught = new Map(); // từ -> mã bài đầu tiên dạy từ đó
for (const file of files) {
  const id = path.basename(file, '.json');
  let lesson;
  try {
    lesson = JSON.parse(fs.readFileSync(path.join(LESSON_DIR, file), 'utf8'));
  } catch (e) {
    err(file, `JSON lỗi cú pháp: ${e.message}`);
    continue;
  }
  const plan = planIds.get(id);
  if (!plan) err(file, 'mã bài không có trong curriculum.json');
  if (lesson.id !== id) err(file, `id trong file (${lesson.id}) khác tên file`);
  if (plan && lesson.title !== plan.title) err(file, `title khác với curriculum.json ("${plan.title}")`);
  for (const k of ['title', 'summary', 'updatedAt']) if (!isStr(lesson[k])) err(id, `thiếu ${k}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lesson.updatedAt ?? '')) err(id, 'updatedAt phải có dạng YYYY-MM-DD');
  if (typeof lesson.studyHours !== 'number') err(id, 'thiếu studyHours (số giờ học ước tính)');
  if (!Array.isArray(lesson.objectives) || lesson.objectives.length < 3) err(id, 'cần ít nhất 3 objectives');

  const min = plan?.checkpoint ? MIN.checkpoint : MIN.normal;
  const tech = lesson.tech ?? {};
  const jp = lesson.jp ?? {};
  const count = (name, list, need) => {
    if (!Array.isArray(list)) return err(id, `thiếu ${name}`);
    if (list.length < need) err(id, `${name}: có ${list.length}, cần ít nhất ${need}`);
  };

  // Kỹ thuật
  if (!isStr(tech.title)) err(id, 'thiếu tech.title');
  count('tech.sections', tech.sections, min.sections);
  count('tech.keyPoints', tech.keyPoints, 4);
  count('tech.exercises', tech.exercises, min.exercises);
  count('tech.sources', tech.sources, 1);
  for (const s of tech.sections ?? []) if (!isStr(s.heading) || !isStr(s.body)) err(id, 'tech.sections: thiếu heading/body');
  checkIds(`${id} tech.exercises`, tech.exercises ?? [], `${id}-E`);
  for (const ex of tech.exercises ?? []) for (const k of ['title', 'task', 'answer']) if (!isStr(ex[k])) err(ex.id ?? id, `bài tập thiếu ${k}`);
  for (const s of tech.sources ?? []) if (!isStr(s.title) || !/^https?:\/\//.test(s.url ?? '')) err(id, 'tech.sources: cần title và url hợp lệ');

  // Kinh nghiệm và lưu ý cho BrSE
  count('tips', lesson.tips, min.tips);
  checkIds(`${id} tips`, lesson.tips ?? [], `${id}-T`);
  for (const tip of lesson.tips ?? []) {
    for (const k of ['title', 'body']) if (!isStr(tip[k])) err(tip.id, `kinh nghiệm thiếu ${k}`);
    if (!TIP_KINDS.has(tip.kind)) err(tip.id, `kind phải là do, caution hoặc mistake, đang là "${tip.kind}"`);
    if (tip.say !== undefined) {
      checkJp(`${tip.id} say`, tip.say.jp);
      if (!isStr(tip.say.vi)) err(tip.id, 'say thiếu bản dịch');
      checkMode(`${tip.id} say`, tip.say);
    }
  }
  if (Array.isArray(lesson.tips) && lesson.tips.length && !lesson.tips.some((x) => x.kind !== 'do'))
    err(id, 'tips cần ít nhất một mục "caution" hoặc "mistake": người học cần biết chỗ nào dễ vấp');

  // Tiếng Nhật
  if (!isStr(jp.title)) err(id, 'thiếu jp.title');
  count('jp.vocab', jp.vocab, min.vocab);
  count('jp.grammar', jp.grammar, min.grammar);
  count('jp.phrases', jp.phrases, min.phrases);
  count('jp.dialogues', jp.dialogues, min.dialogues);
  count('jp.situations', jp.situations, min.situations);
  count('jp.mails', jp.mails, min.mails);
  count('jp.practice', jp.practice, min.practice);

  checkIds(`${id} vocab`, jp.vocab ?? [], `${id}-V`);
  const words = new Set();
  let vocabWithSimilar = 0;
  for (const v of jp.vocab ?? []) {
    for (const k of ['word', 'reading', 'type', 'meaning', 'example', 'exampleVi']) if (!isStr(v[k])) err(v.id, `từ vựng thiếu ${k}`);
    if (isStr(v.word) && /[[\]{}|]/.test(v.word)) err(v.id, 'word không được chứa cú pháp furigana');
    if (isStr(v.reading) && !KANA_ONLY.test(v.reading)) err(v.id, `reading phải là kana: ${v.reading}`);
    if (words.has(v.word)) err(v.id, `trùng từ ${v.word}`);
    words.add(v.word);
    if (!plan?.checkpoint) {
      if (taught.has(v.word)) warn(v.id, `từ ${v.word} đã dạy ở ${taught.get(v.word)}; chỉ giữ nếu bài này dạy nghĩa hoặc cách dùng mới`);
      else taught.set(v.word, id);
    }
    checkJp(`${v.id} example`, v.example);
    checkMode(v.id, v);
    if (checkSimilar(v.id, v.similar) > 0) vocabWithSimilar++;
  }
  if (!plan?.checkpoint && vocabWithSimilar < VOCAB_SIMILAR_HINT)
    warn(id, `mới có ${vocabWithSimilar} từ có similar. Soát lại xem có bỏ sót từ đồng nghĩa thật không (không thêm từ khác nghĩa cho đủ số)`);

  checkIds(`${id} grammar`, jp.grammar ?? [], `${id}-G`);
  for (const g of jp.grammar ?? []) {
    for (const k of ['pattern', 'meaning', 'usage']) if (!isStr(g[k])) err(g.id, `ngữ pháp thiếu ${k}`);
    checkJp(`${g.id} pattern`, g.pattern);
    checkMode(g.id, g);
    if (checkSimilar(g.id, g.similar) === 0) warn(g.id, 'mẫu ngữ pháp chưa có similar: soát lại xem có cách nói thay thế được hoặc khác mức độ lịch sự không');
    if (!Array.isArray(g.examples) || g.examples.length < 2) err(g.id, 'cần ít nhất 2 ví dụ');
    for (const ex of g.examples ?? []) {
      checkJp(`${g.id} example`, ex.jp);
      if (!isStr(ex.vi)) err(g.id, 'ví dụ thiếu bản dịch');
    }
  }

  checkIds(`${id} phrases`, jp.phrases ?? [], `${id}-P`);
  for (const p of jp.phrases ?? []) {
    for (const k of ['group', 'vi']) if (!isStr(p[k])) err(p.id, `mẫu câu thiếu ${k}`);
    checkJp(p.id, p.jp);
    checkMode(p.id, p);
  }

  checkIds(`${id} dialogues`, jp.dialogues ?? [], `${id}-D`);
  for (const d of jp.dialogues ?? []) {
    for (const k of ['title', 'situation', 'you']) if (!isStr(d[k])) err(d.id, `hội thoại thiếu ${k}`);
    const keys = new Set((d.roles ?? []).map((r) => r.key));
    if (keys.size < 2) err(d.id, 'cần ít nhất 2 vai');
    if (!keys.has(d.you)) err(d.id, `vai của người học (${d.you}) không có trong roles`);
    if (!Array.isArray(d.lines) || d.lines.length < 8) err(d.id, `hội thoại cần ít nhất 8 lượt lời (có ${d.lines?.length ?? 0})`);
    const yours = (d.lines ?? []).filter((l) => l.role === d.you).length;
    if (yours < 3) err(d.id, 'vai của người học cần ít nhất 3 lượt lời');
    (d.lines ?? []).forEach((line, i) => {
      if (!keys.has(line.role)) err(d.id, `lượt ${i + 1}: vai ${line.role} không tồn tại`);
      checkJp(`${d.id} lượt ${i + 1}`, line.jp);
      if (!isStr(line.vi)) err(d.id, `lượt ${i + 1}: thiếu bản dịch`);
    });
    if (!Array.isArray(d.notes) || d.notes.length < 2) warn(d.id, 'nên có ít nhất 2 ghi chú phân tích hội thoại');
  }

  checkIds(`${id} situations`, jp.situations ?? [], `${id}-S`);
  for (const st of jp.situations ?? []) {
    for (const k of ['title', 'context']) if (!isStr(st[k])) err(st.id, `tình huống thiếu ${k}`);
    if (!Array.isArray(st.approach) || st.approach.length < 2) err(st.id, 'cần ít nhất 2 bước xử lý (approach)');
    if (!Array.isArray(st.model) || st.model.length < 1) err(st.id, 'cần ít nhất 1 câu trả lời mẫu (model)');
    for (const m of st.model ?? []) {
      checkJp(`${st.id} model`, m.jp);
      if (!isStr(m.vi)) err(st.id, 'câu mẫu thiếu bản dịch');
    }
    if (!Array.isArray(st.avoid) || st.avoid.length < 1) err(st.id, 'cần ít nhất 1 câu nên tránh (avoid) kèm lý do');
    for (const a of st.avoid ?? []) {
      checkJp(`${st.id} avoid`, a.jp);
      if (!isStr(a.why)) err(st.id, 'câu nên tránh thiếu lý do (why)');
    }
  }

  checkIds(`${id} mails`, jp.mails ?? [], `${id}-M`);
  for (const mail of jp.mails ?? []) {
    for (const k of ['title', 'situation', 'subjectVi']) if (!isStr(mail[k])) err(mail.id, `mail thiếu ${k}`);
    checkJp(`${mail.id} subject`, mail.subject);
    if (!Array.isArray(mail.body) || mail.body.length < 5) err(mail.id, `thân mail cần ít nhất 5 dòng (có ${mail.body?.length ?? 0})`);
    (mail.body ?? []).forEach((line, i) => {
      checkJp(`${mail.id} dòng ${i + 1}`, line.jp);
      if (!isStr(line.vi)) err(mail.id, `dòng ${i + 1}: thiếu bản dịch`);
    });
    if (mail.writtenOnly !== undefined && !Array.isArray(mail.writtenOnly)) err(mail.id, 'writtenOnly phải là mảng');
    for (const w of Array.isArray(mail.writtenOnly) ? mail.writtenOnly : []) {
      checkJp(`${mail.id} writtenOnly`, w.jp);
      checkJp(`${mail.id} writtenOnly spoken`, w.spoken);
    }
    if (!mail.writtenOnly?.length) warn(mail.id, 'mail chưa có writtenOnly: soát lại các cách nói chỉ dùng khi viết trong mail và ghi kèm cách nói tương ứng khi nói');
    if (!Array.isArray(mail.points) || mail.points.length < 2) err(mail.id, 'cần ít nhất 2 ghi chú (points) về cấu trúc và cách diễn đạt');
  }

  checkIds(`${id} practice`, jp.practice ?? [], `${id}-Q`);
  let writes = 0;
  for (const q of jp.practice ?? []) {
    if (q.type === 'choice') {
      if (!isStr(q.question)) err(q.id, 'thiếu question');
      if (!Array.isArray(q.options) || q.options.length < 3) err(q.id, 'cần ít nhất 3 lựa chọn');
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) err(q.id, 'answer phải là chỉ số hợp lệ của options');
      if (!isStr(q.explain)) err(q.id, 'câu trắc nghiệm cần explain');
    } else if (q.type === 'write') {
      writes++;
      if (!isStr(q.prompt)) err(q.id, 'thiếu prompt');
      checkJp(`${q.id} answer`, q.answer);
    } else {
      err(q.id ?? id, `type không hợp lệ: ${q.type}`);
    }
  }
  if (writes < 5) err(id, `cần ít nhất 5 câu luyện nói/viết (type "write"), hiện có ${writes}`);
}

// 3. Thứ tự dựng bài: không bỏ cách
const built = new Set(files.map((f) => path.basename(f, '.json')));
const order = [...planIds.keys()];
const firstMissing = order.findIndex((id) => !built.has(id));
if (firstMissing >= 0) {
  const skipped = order.slice(firstMissing).filter((id) => built.has(id));
  if (skipped.length) warn('curriculum', `đã dựng ${skipped.join(', ')} trong khi ${order[firstMissing]} chưa có`);
}

for (const w of warnings) console.log(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`\nCó ${errors.length} lỗi. Sửa xong rồi chạy lại.`);
  process.exit(1);
}
console.log(`✓ Dữ liệu hợp lệ: ${built.size}/${order.length} bài đã dựng${firstMissing >= 0 ? `, bài tiếp theo là ${order[firstMissing]}` : ''}.`);
