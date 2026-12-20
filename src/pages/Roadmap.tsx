import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cx, Icon, ProgressBar } from '../components/ui';
import { allLessons, builtIds, builtLessons, curriculum } from '../lib/data';
import { lessonDone, SECTIONS, sectionsDone, useAppState, type AppState } from '../lib/store';
import type { PlanLesson, Track } from '../lib/types';

const TRACK_LABEL: Record<Track, string> = { code: 'Lập trình', tool: 'Công cụ', soft: 'Kỹ năng mềm', domain: 'Nghiệp vụ' };

function status(state: AppState, lesson: PlanLesson) {
  if (!builtIds.has(lesson.id)) return { key: 'locked', label: 'Chưa mở' } as const;
  const n = sectionsDone(state, lesson.id);
  if (n === SECTIONS.length) return { key: 'done', label: 'Hoàn thành' } as const;
  if (n > 0) return { key: 'doing', label: `Đang học ${n}/${SECTIONS.length}` } as const;
  return { key: 'ready', label: 'Sẵn sàng học' } as const;
}

export default function Roadmap() {
  const state = useAppState();
  const doneCount = allLessons.filter((l) => lessonDone(state, l.id)).length;
  const current = builtLessons.find((l) => !lessonDone(state, l.id));
  const currentPhase = curriculum.phases.find((p) => p.lessons.some((l) => l.id === (current?.id ?? state.lastLesson)));
  const [open, setOpen] = useState<Set<string>>(() => new Set([currentPhase?.id ?? curriculum.phases[0].id]));

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Lộ trình</p>
          <h1>{curriculum.title}</h1>
          <p className="lead">{curriculum.target}</p>
          <p className="muted">{curriculum.pace}</p>
        </div>
        <div className="hero-card">
          <div className="stat-row">
            <div className="stat">
              <span className="stat-num">
                {doneCount}
                <small>/{allLessons.length}</small>
              </span>
              <span className="stat-label">bài đã học xong</span>
            </div>
            <div className="stat">
              <span className="stat-num">{builtLessons.length}</span>
              <span className="stat-label">bài đã có nội dung</span>
            </div>
          </div>
          <ProgressBar value={doneCount} max={allLessons.length} label="Tiến độ toàn lộ trình" />
          {current ? (
            <Link to={`/bai/${current.id}`} className="btn primary block">
              {sectionsDone(state, current.id) > 0 ? 'Học tiếp' : 'Bắt đầu'} {current.id}: {current.title} <Icon name="next" />
            </Link>
          ) : (
            <p className="muted small">Bạn đã học hết các bài hiện có. Yêu cầu dựng bài tiếp theo để học tiếp.</p>
          )}
        </div>
      </section>

      <div className="phase-list">
        {curriculum.phases.map((phase, index) => {
          const done = phase.lessons.filter((l) => lessonDone(state, l.id)).length;
          const isOpen = open.has(phase.id);
          return (
            <section key={phase.id} className={cx('phase', isOpen && 'open')}>
              <button type="button" className="phase-head" aria-expanded={isOpen} onClick={() => toggle(phase.id)}>
                <span className="phase-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="phase-title">
                  <strong>{phase.title}</strong>
                  <span className="muted">{phase.goal}</span>
                </span>
                <span className="phase-meta">
                  <span className="phase-count">
                    {done}/{phase.lessons.length}
                  </span>
                  <ProgressBar value={done} max={phase.lessons.length} label={`Tiến độ phần ${index + 1}`} />
                </span>
                <span className="phase-chevron" aria-hidden="true">
                  <Icon name="next" />
                </span>
              </button>
              {isOpen && (
                <ol className="lesson-list">
                  {phase.lessons.map((lesson) => {
                    const st = status(state, lesson);
                    const body = (
                      <>
                        <span className="lesson-id">{lesson.id}</span>
                        <span className="lesson-main">
                          <span className="lesson-title">
                            {lesson.title}
                            {lesson.track && <span className={cx('tag', 'track', lesson.track)}>{TRACK_LABEL[lesson.track]}</span>}
                            {lesson.checkpoint && <span className="tag">Checkpoint</span>}
                          </span>
                          <span className="lesson-line">
                            <b>Kỹ thuật</b> {lesson.tech}
                          </span>
                          <span className="lesson-line">
                            <b>Tiếng Nhật</b> {lesson.jp}
                          </span>
                        </span>
                        <span className={cx('pill', st.key)}>{st.label}</span>
                      </>
                    );
                    return (
                      <li key={lesson.id}>
                        {st.key === 'locked' ? (
                          <div className="lesson-row locked">{body}</div>
                        ) : (
                          <Link to={`/bai/${lesson.id}`} className="lesson-row">
                            {body}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
