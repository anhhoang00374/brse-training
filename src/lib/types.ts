// Cấu trúc dữ liệu của lộ trình và bài học. Mọi bài trong content/lessons/*.json phải theo đúng các kiểu này
// (scripts/validate.mjs kiểm tra lại khi build).

/**
 * Loại bài. Bỏ trống là bài cốt lõi của BrSE (quy trình, tài liệu, giao tiếp).
 * code: thực hành lập trình; tool: công cụ, phần mềm; soft: kỹ năng mềm; domain: kiến thức nghiệp vụ.
 */
export type Track = 'code' | 'tool' | 'soft' | 'domain';

export interface PlanLesson {
  id: string;
  title: string;
  track?: Track;
  tech: string;
  jp: string;
  checkpoint?: boolean;
}

export interface Phase {
  id: string;
  title: string;
  goal: string;
  lessons: PlanLesson[];
}

export interface Curriculum {
  title: string;
  target: string;
  pace: string;
  phases: Phase[];
}

export interface Exercise {
  id: string;
  title: string;
  task: string;
  hint?: string;
  answer: string;
}

/**
 * Phạm vi dùng của một từ hoặc một cách nói. Bỏ trống nghĩa là dùng được cả khi nói lẫn khi viết.
 * 'spoken': chỉ dùng khi nói (họp, điện thoại, nói chuyện trực tiếp). 'written': chỉ dùng khi viết (mail, tài liệu, chat).
 */
export type Mode = 'spoken' | 'written';

/**
 * Cách nói đồng nghĩa: thay được cho từ hoặc mẫu gốc trong cùng câu.
 * note chỉ ghi khi hai cách nói khác nhau về mức độ lịch sự, trang trọng; bỏ trống nghĩa là thay thế được hoàn toàn.
 * Từ khác nghĩa, rộng hoặc hẹp hơn, hay chỉ cùng chủ đề thì không đưa vào đây.
 */
export interface Similar {
  jp: string;
  note?: string;
  mode?: Mode;
  /** Bắt buộc khi có mode: cách nói tương ứng ở phía còn lại (có mode 'spoken' thì đây là cách viết, và ngược lại). */
  counterpart?: string;
}

/** Kinh nghiệm và lưu ý cho BrSE: nên làm gì, cẩn thận chỗ nào, sai lầm nào hay gặp. */
export interface Tip {
  id: string;
  kind: 'do' | 'caution' | 'mistake';
  title: string;
  body: string;
  /** Câu tiếng Nhật nên dùng trong hoàn cảnh đó (nếu có). */
  say?: { jp: string; vi: string; mode?: Mode; counterpart?: string };
}

export interface Vocab {
  id: string;
  word: string;
  reading: string;
  type: string;
  meaning: string;
  example: string;
  exampleVi: string;
  note?: string;
  mode?: Mode;
  counterpart?: string;
  similar?: Similar[];
}

export interface Grammar {
  id: string;
  pattern: string;
  meaning: string;
  usage: string;
  mode?: Mode;
  counterpart?: string;
  similar?: Similar[];
  examples: { jp: string; vi: string }[];
}

export interface Phrase {
  id: string;
  group: string;
  jp: string;
  vi: string;
  note?: string;
  mode?: Mode;
  counterpart?: string;
}

export interface Dialogue {
  id: string;
  title: string;
  situation: string;
  roles: { key: string; name: string; short?: string }[];
  you: string;
  lines: { role: string; jp: string; vi: string }[];
  notes?: string[];
}

/** Tình huống xử lý: bối cảnh, cách xử lý đúng của BrSE, câu trả lời mẫu và câu nên tránh. */
export interface Situation {
  id: string;
  title: string;
  context: string;
  approach: string[];
  model: { jp: string; vi: string }[];
  avoid?: { jp: string; why: string }[];
}

/** Mẫu mail công việc: mỗi phần tử của body là một dòng hoặc một đoạn. */
export interface Mail {
  id: string;
  title: string;
  situation: string;
  subject: string;
  subjectVi: string;
  body: { jp: string; vi: string }[];
  /** Các cách nói trong mail chỉ dùng khi viết, kèm cách nói tương ứng khi nói. */
  writtenOnly?: { jp: string; spoken: string; note?: string }[];
  points: string[];
}

export type Practice =
  | { id: string; type: 'choice'; question: string; options: string[]; answer: number; explain: string }
  | { id: string; type: 'write'; prompt: string; answer: string; explain?: string };

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  updatedAt: string;
  studyHours: number;
  objectives: string[];
  tech: {
    title: string;
    sections: { heading: string; body: string }[];
    keyPoints: string[];
    exercises: Exercise[];
    sources: { title: string; url: string }[];
  };
  tips: Tip[];
  jp: {
    title: string;
    vocab: Vocab[];
    grammar: Grammar[];
    phrases: Phrase[];
    dialogues: Dialogue[];
    situations: Situation[];
    mails: Mail[];
    practice: Practice[];
  };
}
