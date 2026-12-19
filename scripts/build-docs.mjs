// Xuất tài liệu Word (A4, để in) cho từng bài học từ content/lessons/*.json
// Tài liệu in chỉ gồm phần tiếng Nhật để học thuộc: từ vựng, ngữ pháp, mẫu câu, hội thoại.
// Phần kỹ thuật, bài tập ôn, tình huống và mail học trên web app.
// Dùng: node scripts/build-docs.mjs          -> xuất tất cả các bài
//       node scripts/build-docs.mjs B01 B02  -> chỉ xuất các bài chỉ định
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImportedXmlComponent,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { parseJp } from '../shared/furigana.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LESSON_DIR = path.join(ROOT, 'content', 'lessons');
const OUT_DIR = path.join(ROOT, 'public', 'tai-lieu');

// Chữ Latin và tiếng Việt dùng Arial; chữ Nhật dùng BIZ UDGothic (có sẵn trên Windows 10/11, nét rõ khi in).
const FONT = { ascii: 'Arial', hAnsi: 'Arial', cs: 'Arial', eastAsia: 'BIZ UDGothic' };
const JP_FONT = FONT;
const PAGE_W = 11906;
const MARGIN = 1080;
const CONTENT_W = PAGE_W - MARGIN * 2; // 9746
const C = { ink: '1F2933', muted: '5F6B7A', accent: '1D4E89', line: 'B8C2CC', head: 'E6EEF7', mode: 'A1401A' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function text(value, opts = {}) {
  return new TextRun({ text: String(value), font: FONT, size: 21, color: C.ink, ...opts });
}

// Một run có furigana (w:ruby). docx-js không có API cho ruby nên chèn XML thô.
function rubyRun(base, rt, { size = 22, bold = false, color = C.ink, font = JP_FONT } = {}) {
  const rtSize = Math.max(10, Math.round(size * 0.5));
  const fonts = `<w:rFonts w:ascii="${font.ascii}" w:hAnsi="${font.hAnsi}" w:cs="${font.cs}" w:eastAsia="${font.eastAsia}"/>`;
  const rPr = `<w:rPr>${fonts}${bold ? '<w:b/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr>`;
  const rtPr = `<w:rPr>${fonts}<w:color w:val="${C.muted}"/><w:sz w:val="${rtSize}"/></w:rPr>`;
  const xml =
    `<w:r>${rPr}<w:ruby><w:rubyPr><w:rubyAlign w:val="center"/><w:hps w:val="${rtSize}"/>` +
    `<w:hpsRaise w:val="${size - 2}"/><w:hpsBaseText w:val="${size}"/><w:lid w:val="ja-JP"/></w:rubyPr>` +
    `<w:rt><w:r>${rtPr}<w:t>${esc(rt)}</w:t></w:r></w:rt>` +
    `<w:rubyBase><w:r>${rPr}<w:t>${esc(base)}</w:t></w:r></w:rubyBase></w:ruby></w:r>`;
  return ImportedXmlComponent.fromXmlString(xml).root[0];
}

/** Chuyển câu tiếng Nhật có cú pháp furigana thành danh sách run. */
function jpRuns(value, opts = {}) {
  const o = { size: 22, font: JP_FONT, ...opts };
  return parseJp(value).map((seg) => (seg.rt ? rubyRun(seg.base, seg.rt, o) : text(seg.base, o)));
}

/** Câu hỏi trộn tiếng Việt và tiếng Nhật: giữ phông Latin là Arial để dấu tiếng Việt hiển thị đúng. */
const mixedRuns = (value, opts = {}) => jpRuns(value, { font: FONT, ...opts });

/** Văn bản tiếng Việt có **đậm** và `code` đơn giản. */
function viRuns(value, opts = {}) {
  return String(value)
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('**')) return text(part.slice(2, -2), { ...opts, bold: true });
      if (part.startsWith('`')) return text(part.slice(1, -1), { ...opts, font: { ...FONT, ascii: 'Consolas', hAnsi: 'Consolas' } });
      return text(part, opts);
    });
}

const para = (children, opts = {}) =>
  new Paragraph({ children: Array.isArray(children) ? children : [children], spacing: { after: 80 }, ...opts });

const h1 = (label) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: label, font: FONT, size: 28, bold: true, color: C.accent })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.accent, space: 4 } },
  });

const h2 = (children) =>
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: Array.isArray(children) ? children : [children] });

const bullet = (children) =>
  new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children, spacing: { after: 60 } });

const border = { style: BorderStyle.SINGLE, size: 4, color: C.line };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(children, width, opts = {}) {
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    children: Array.isArray(children) ? children : [children],
    ...opts,
  });
}

function headRow(labels, widths) {
  return new TableRow({
    tableHeader: true,
    children: labels.map((label, i) =>
      cell(para(text(label, { bold: true, size: 19, color: C.accent }), { spacing: { after: 0 } }), widths[i], {
        shading: { fill: C.head, type: ShadingType.CLEAR, color: 'auto' },
      }),
    ),
  });
}

function table(widths, rows) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: widths, rows });
}

const gap = (after = 120) => new Paragraph({ children: [], spacing: { after } });

const MODE_LABEL = { spoken: 'chỉ nói', written: 'chỉ viết' };

/** Nhãn [chỉ nói] / [chỉ viết]; không có mode thì không in gì (dùng được cả khi nói lẫn khi viết). */
function modeRuns(mode, size = 16) {
  return mode ? [text(` [${MODE_LABEL[mode]}]`, { size, bold: true, color: C.mode })] : [];
}

/** "khi viết: …" hoặc "khi nói: …": cách diễn đạt ở phía còn lại của một mục có nhãn. */
function counterpartRuns(item, size = 17) {
  if (!item?.mode || !item.counterpart) return [];
  return [text(item.mode === 'spoken' ? 'Khi viết: ' : 'Khi nói: ', { size: size - 1, bold: true, color: C.mode }), ...jpRuns(item.counterpart, { size })];
}
const counterpartPara = (item, opts = {}, size = 19) => (item?.mode && item.counterpart ? [para(counterpartRuns(item, size), { spacing: { before: 40, after: 0 }, ...opts })] : []);

/** Các dòng "cách nói đồng nghĩa": từ/mẫu tiếng Nhật in đậm; ghi chú (nếu có) nêu khác biệt về mức độ lịch sự. */
function similarParas(list, { before = 60, indent = 0, size = 19 } = {}) {
  if (!list?.length) return [];
  return list.map((s, i) =>
    para(
      [
        text('≈ ', { size, color: C.accent, bold: true }),
        ...jpRuns(s.jp, { size, bold: true }),
        ...modeRuns(s.mode, size - 3),
        ...(s.mode && s.counterpart ? [text('　', { size }), ...counterpartRuns(s, size - 1)] : []),
        ...(s.note ? [text('　', { size }), ...viRuns(s.note, { size: size - 2, color: C.muted })] : []),
      ],
      { spacing: { before: i === 0 ? before : 0, after: 20 }, indent: { left: indent } },
    ),
  );
}

const legend = () =>
  para(
    [
      text('Ký hiệu: ', { size: 17, bold: true, color: C.muted }),
      text('≈ ', { size: 17, bold: true, color: C.accent }),
      text('cách nói đồng nghĩa, thay thế được (ghi chú đi kèm là khác biệt về mức độ lịch sự).  ', { size: 17, color: C.muted }),
      text('[chỉ nói]', { size: 17, bold: true, color: C.mode }),
      text(' / ', { size: 17, color: C.muted }),
      text('[chỉ viết]', { size: 17, bold: true, color: C.mode }),
      text(': chỉ dùng khi nói hoặc chỉ dùng khi viết, kèm cách diễn đạt ở phía còn lại; không ghi gì là dùng được cả hai.', { size: 17, color: C.muted }),
    ],
    { spacing: { after: 100 } },
  );

function vocabSection(lesson) {
  const widths = [520, 2300, 2500, 4426];
  const rows = lesson.jp.vocab.map((v, i) =>
    new TableRow({
      cantSplit: true,
      children: [
        cell(para(text(i + 1, { size: 18, color: C.muted }), { alignment: AlignmentType.CENTER }), widths[0]),
        cell(
          [
            para(text(v.word, { bold: true, size: 24, font: JP_FONT }), { spacing: { after: 20 } }),
            para([text(v.reading, { size: 18, color: C.muted, font: JP_FONT }), ...modeRuns(v.mode)], { spacing: { after: 0 } }),
            ...counterpartPara(v),
          ],
          widths[1],
        ),
        cell(
          [
            para(viRuns(v.meaning, { size: 20 }), { spacing: { after: 20 } }),
            para(text(v.type, { size: 16, color: C.muted, italics: true }), { spacing: { after: 0 } }),
            ...(v.note ? [para(viRuns(v.note, { size: 17, color: C.muted }), { spacing: { before: 40, after: 0 } })] : []),
          ],
          widths[2],
        ),
        cell(
          [
            para(jpRuns(v.example, { size: 22 }), { spacing: { after: 30 } }),
            para(text(v.exampleVi, { size: 18, color: C.muted, italics: true }), { spacing: { after: 0 } }),
            ...similarParas(v.similar, { before: 80 }),
          ],
          widths[3],
        ),
      ],
    }),
  );
  return [
    h1(`1. 語彙 — Từ vựng (${lesson.jp.vocab.length} từ)`),
    table(widths, [headRow(['#', '言葉 / 読み方', 'Nghĩa', '例文 — Câu ví dụ'], widths), ...rows]),
  ];
}

function grammarSection(lesson) {
  const out = [h1('2. 文法 — Ngữ pháp và cách diễn đạt')];
  lesson.jp.grammar.forEach((g, i) => {
    out.push(h2([text(`${i + 1}. `, { bold: true, size: 24, color: C.accent }), ...jpRuns(g.pattern, { bold: true, size: 24, color: C.accent }), ...modeRuns(g.mode, 18)]));
    out.push(...counterpartPara(g, { spacing: { before: 0, after: 80 } }, 21));
    out.push(para([text('Ý nghĩa: ', { bold: true }), ...viRuns(g.meaning)]));
    out.push(para([text('Cách dùng: ', { bold: true }), ...viRuns(g.usage)]));
    if (g.similar?.length) {
      out.push(para(text('Cách nói thay thế được', { bold: true }), { spacing: { after: 20 } }));
      out.push(...similarParas(g.similar, { before: 0, indent: 360, size: 21 }));
      out.push(para(text('Ví dụ', { bold: true }), { spacing: { before: 80, after: 20 } }));
    }
    for (const ex of g.examples) {
      out.push(para(jpRuns(ex.jp, { size: 23 }), { indent: { left: 360 }, spacing: { after: 20 } }));
      out.push(para(text(ex.vi, { size: 19, color: C.muted, italics: true }), { indent: { left: 360 }, spacing: { after: 100 } }));
    }
  });
  return out;
}

function phraseSection(lesson) {
  const widths = [5400, 4346];
  const out = [h1('3. フレーズ — Mẫu câu hay dùng')];
  const groups = [...new Set(lesson.jp.phrases.map((p) => p.group))];
  for (const group of groups) {
    out.push(h2(text(group, { bold: true, size: 23, color: C.ink })));
    out.push(
      table(
        widths,
        lesson.jp.phrases
          .filter((p) => p.group === group)
          .map(
            (p) =>
              new TableRow({
                cantSplit: true,
                children: [
                  cell([para([...jpRuns(p.jp, { size: 22 }), ...modeRuns(p.mode)], { spacing: { after: 0 } }), ...counterpartPara(p, {}, 20)], widths[0]),
                  cell(
                    [
                      para(text(p.vi, { size: 19 }), { spacing: { after: 0 } }),
                      ...(p.note ? [para(viRuns(p.note, { size: 17, color: C.muted, italics: true }), { spacing: { before: 40, after: 0 } })] : []),
                    ],
                    widths[1],
                  ),
                ],
              }),
          ),
      ),
    );
    out.push(gap(80));
  }
  return out;
}

function dialogueSection(lesson) {
  const widths = [1500, 8246];
  const out = [h1('4. 会話 — Hội thoại theo tình huống')];
  lesson.jp.dialogues.forEach((d, i) => {
    out.push(h2(text(`会話 ${i + 1}：${d.title}`, { bold: true, size: 24, color: C.accent })));
    out.push(
      para([text('Tình huống: ', { bold: true, size: 20 }), ...viRuns(d.situation, { size: 20 })], {
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: C.accent, space: 8 } },
        indent: { left: 160 },
        spacing: { after: 80 },
      }),
    );
    out.push(
      para(
        [
          text('Vai: ', { bold: true, size: 19 }),
          text(d.roles.map((r) => `${r.name}${r.key === d.you ? ' ← vai của bạn' : ''}`).join('　／　'), { size: 19 }),
        ],
        { spacing: { after: 100 } },
      ),
    );
    const nameOf = Object.fromEntries(d.roles.map((r) => [r.key, r.short ?? r.name]));
    out.push(
      table(
        widths,
        d.lines.map(
          (line) =>
            new TableRow({
              cantSplit: true,
              children: [
                cell(para(text(nameOf[line.role], { bold: true, size: 19, color: line.role === d.you ? C.accent : C.ink }), { spacing: { after: 0 } }), widths[0], {
                  shading: line.role === d.you ? { fill: C.head, type: ShadingType.CLEAR, color: 'auto' } : undefined,
                }),
                cell(
                  [
                    para(jpRuns(line.jp, { size: 24 }), { spacing: { after: 30 } }),
                    para(text(line.vi, { size: 18, color: C.muted, italics: true }), { spacing: { after: 0 } }),
                  ],
                  widths[1],
                ),
              ],
            }),
        ),
      ),
    );
    if (d.notes?.length) {
      out.push(para(text('Điểm cần chú ý', { bold: true, size: 20 }), { spacing: { before: 120, after: 60 } }));
      for (const note of d.notes) out.push(bullet(viRuns(note, { size: 20 })));
    }
    out.push(gap(160));
  });
  return out;
}

function buildDoc(lesson) {
  const children = [
    para(text(`BrSE Training　·　Bài ${lesson.id}`, { size: 18, color: C.muted, bold: true }), { spacing: { after: 40 } }),
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: lesson.title, font: FONT, size: 36, bold: true, color: C.ink })],
    }),
    para(viRuns(lesson.summary, { size: 20, color: C.muted }), { spacing: { after: 140 } }),
    para(text('Học xong bài này bạn làm được', { bold: true, size: 21 }), { spacing: { after: 60 } }),
    ...lesson.objectives.map((o) => bullet(viRuns(o, { size: 20 }))),
    gap(60),
    legend(),
    ...vocabSection(lesson),
    gap(),
    ...grammarSection(lesson),
    ...phraseSection(lesson),
    ...dialogueSection(lesson),
  ];

  return new Document({
    creator: 'BrSE Training',
    title: `${lesson.id} ${lesson.title}`,
    styles: {
      default: {
        document: { run: { font: FONT, size: 21 } },
        title: { run: { font: FONT, size: 36, bold: true }, paragraph: { spacing: { before: 0, after: 100 }, keepNext: true } },
        heading1: { run: { font: FONT, size: 28, bold: true }, paragraph: { spacing: { before: 320, after: 160 }, keepNext: true } },
        heading2: { run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true } },
      },
    },
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 240 } } } }],
        },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  text(`${lesson.id}　${lesson.title}　·　`, { size: 16, color: C.muted }),
                  new TextRun({ children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: C.muted }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
}

const wanted = process.argv.slice(2).map((s) => s.toUpperCase());
const files = fs
  .readdirSync(LESSON_DIR)
  .filter((f) => f.endsWith('.json'))
  .filter((f) => wanted.length === 0 || wanted.includes(path.basename(f, '.json')))
  .sort();

if (files.length === 0) {
  console.error('Không tìm thấy bài nào để xuất.');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const file of files) {
  const lesson = JSON.parse(fs.readFileSync(path.join(LESSON_DIR, file), 'utf8'));
  const buffer = await Packer.toBuffer(buildDoc(lesson));
  const out = path.join(OUT_DIR, `${lesson.id}.docx`);
  fs.writeFileSync(out, buffer);
  console.log(`✓ ${path.relative(ROOT, out)}  (${Math.round(buffer.length / 1024)} KB)`);
}
