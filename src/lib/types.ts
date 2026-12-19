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

export interface Vocab {
  id: string;
  word: string;
  reading: string;
  type: string;
  meaning: string;
  example: string;
  exampleVi: string;
  note?: string;
}

export interface Grammar {
  id: string;
  pattern: string;
  meaning: string;
  usage: string;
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
    practice: Practice[];
  };
}
