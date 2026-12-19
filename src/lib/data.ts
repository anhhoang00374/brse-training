import { useEffect, useState } from 'react';
import curriculumJson from '../../content/curriculum.json';
import type { Curriculum, Lesson, PlanLesson } from './types';

export const curriculum = curriculumJson as Curriculum;
export const allLessons: PlanLesson[] = curriculum.phases.flatMap((p) => p.lessons);

// Mỗi bài là một chunk riêng, chỉ tải khi mở bài.
const loaders = import.meta.glob<{ default: Lesson }>('../../content/lessons/*.json');
const byId = new Map<string, () => Promise<{ default: Lesson }>>();
for (const [file, loader] of Object.entries(loaders)) {
  const id = file.match(/([^/]+)\.json$/)?.[1];
  if (id) byId.set(id, loader);
}

/** Các bài đã có nội dung. */
export const builtIds = new Set(byId.keys());
export const builtLessons = allLessons.filter((l) => builtIds.has(l.id));

const cache = new Map<string, Promise<Lesson>>();
export function loadLesson(id: string): Promise<Lesson> {
  let hit = cache.get(id);
  if (!hit) {
    const loader = byId.get(id);
    hit = loader ? loader().then((m) => m.default) : Promise.reject(new Error(`Bài ${id} chưa có nội dung`));
    cache.set(id, hit);
  }
  return hit;
}

export function useLessons(ids: string[]): { lessons: Lesson[]; loading: boolean; error: string | null } {
  const key = ids.join(',');
  const [state, setState] = useState<{ key: string; lessons: Lesson[]; error: string | null } | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all(ids.map(loadLesson))
      .then((lessons) => alive && setState({ key, lessons, error: null }))
      .catch((e: Error) => alive && setState({ key, lessons: [], error: e.message }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const ready = state?.key === key;
  return { lessons: ready ? state.lessons : [], loading: !ready, error: ready ? state.error : null };
}

export function phaseOf(lessonId: string) {
  return curriculum.phases.find((p) => p.lessons.some((l) => l.id === lessonId));
}

export const docUrl = (lessonId: string) => `${import.meta.env.BASE_URL}tai-lieu/${lessonId}.docx`;
