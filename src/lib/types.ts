// Cấu trúc dữ liệu của lộ trình và bài học. Mọi bài trong content/lessons/*.json phải theo đúng các kiểu này
// (scripts/validate.mjs kiểm tra lại khi build).

export interface PlanLesson {
  id: string;
  title: string;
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

/** Cách nói trùng nghĩa hoặc gần nghĩa, kèm khác biệt về sắc thái và hoàn cảnh dùng. */
export interface Similar {
  jp: string;
  note: string;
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
  similar?: Similar[];
}

export interface Grammar {
  id: string;
  pattern: string;
  meaning: string;
  usage: string;
  similar?: Similar[];
  examples: { jp: string; vi: string }[];
}

export interface Phrase {
  id: string;
  group: string;
  jp: string;
  vi: string;
  note?: string;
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
