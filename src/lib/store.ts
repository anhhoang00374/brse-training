// Tiến độ học lưu trong localStorage của trình duyệt. Xuất/nhập file ở trang Tiến độ để chuyển sang máy khác.
import { useSyncExternalStore } from 'react';

const KEY = 'brse-training:v1';

export type Mark = 'known' | 'unknown';
export const SECTIONS = ['tech', 'tips', 'vocab', 'grammar', 'phrases', 'dialogues', 'situations', 'practice'] as const;
export type Section = (typeof SECTIONS)[number];

export interface AppState {
  version: 1;
  /** Trạng thái thuộc/chưa thuộc của từ vựng, mẫu câu, hội thoại, tình huống và mail, theo id. */
  marks: Record<string, Mark>;
  /** Bài tập kỹ thuật đã làm xong, theo id. */
  exercises: Record<string, boolean>;
  /** Bài làm người học tự gõ cho bài tập kỹ thuật và câu luyện viết, theo id. */
  answers: Record<string, string>;
  /** Kết quả gần nhất của từng câu luyện tập, theo id. */
  practice: Record<string, 'right' | 'wrong'>;
  /** Phần đã học xong của từng bài: khóa dạng "B01:vocab", giá trị là ngày hoàn thành. */
  sections: Record<string, string>;
  settings: { furigana: boolean; translation: boolean; rate: number };
  lastLesson?: string;
}

const defaults: AppState = {
  version: 1,
  marks: {},
  exercises: {},
  answers: {},
  practice: {},
  sections: {},
  settings: { furigana: true, translation: true, rate: 0.9 },
};

function normalize(raw: unknown): AppState {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Partial<AppState>;
  return { ...defaults, ...data, version: 1, settings: { ...defaults.settings, ...data.settings } };
}

function read(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch {
    // dữ liệu hỏng hoặc trình duyệt chặn localStorage: dùng trạng thái trống
  }
  return defaults;
}

let state = read();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // hết dung lượng hoặc bị chặn: vẫn giữ trạng thái trong phiên hiện tại
  }
}

export function update(mutate: (draft: AppState) => void) {
  const next = structuredClone(state);
  mutate(next);
  state = next;
  persist();
  emit();
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = read();
    emit();
  }
});

export function useAppState(): AppState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export const today = () => new Date().toISOString().slice(0, 10);

export function setMark(id: string, mark: Mark | null) {
  update((s) => {
    if (mark) s.marks[id] = mark;
    else delete s.marks[id];
  });
}

export function toggleSection(lessonId: string, section: Section) {
  update((s) => {
    const key = `${lessonId}:${section}`;
    if (s.sections[key]) delete s.sections[key];
    else s.sections[key] = today();
  });
}

export const sectionsDone = (s: AppState, lessonId: string) => SECTIONS.filter((sec) => s.sections[`${lessonId}:${sec}`]).length;
export const lessonDone = (s: AppState, lessonId: string) => sectionsDone(s, lessonId) === SECTIONS.length;

export function exportState(): string {
  return JSON.stringify({ app: 'brse-training', exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importState(json: string) {
  const parsed = JSON.parse(json);
  if (parsed?.app !== 'brse-training' || !parsed.state) throw new Error('File không phải bản sao lưu của BrSE Training.');
  state = normalize(parsed.state);
  persist();
  emit();
}

export function resetState() {
  state = { ...defaults, settings: state.settings };
  persist();
  emit();
}
