import { useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { cx } from './components/ui';
import { update, useAppState } from './lib/store';
import { stopSpeaking } from './lib/tts';
import LessonPage from './pages/LessonPage';
import ProgressPage from './pages/ProgressPage';
import Roadmap from './pages/Roadmap';
import Study from './pages/Study';

export default function App() {
  const { settings } = useAppState();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('no-furigana', !settings.furigana);
  }, [settings.furigana]);

  // Đổi trang thì dừng đọc và đưa về đầu trang (trừ khi chỉ đổi tab trong cùng một bài).
  const pageKey = location.pathname.split('/').slice(0, 3).join('/');
  useEffect(() => {
    stopSpeaking();
    window.scrollTo(0, 0);
  }, [pageKey]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              橋
            </span>
            <span>BrSE Training</span>
          </Link>
          <nav className="nav" aria-label="Điều hướng chính">
            <NavLink to="/" end className={({ isActive }) => cx('nav-link', (isActive || location.pathname.startsWith('/bai/')) && 'active')}>
              Lộ trình
            </NavLink>
            <NavLink to="/hoc" className={({ isActive }) => cx('nav-link', isActive && 'active')}>
              Học tiếng Nhật
            </NavLink>
            <NavLink to="/tien-do" className={({ isActive }) => cx('nav-link', isActive && 'active')}>
              Tiến độ
            </NavLink>
          </nav>
          <button
            type="button"
            className={cx('toggle', settings.furigana && 'on')}
            aria-pressed={settings.furigana}
            title="Bật/tắt cách đọc phía trên chữ Hán"
            onClick={() => update((s) => void (s.settings.furigana = !s.settings.furigana))}
          >
            <span lang="ja">ふりがな</span>
          </button>
        </div>
      </header>
      <main className="page">
        <Routes>
          <Route path="/" element={<Roadmap />} />
          <Route path="/bai/:id/:tab?" element={<LessonPage />} />
          <Route path="/hoc" element={<Study />} />
          <Route path="/tien-do" element={<ProgressPage />} />
          <Route path="*" element={<Roadmap />} />
        </Routes>
      </main>
    </>
  );
}
