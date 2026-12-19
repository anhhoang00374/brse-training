import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base tương đối + HashRouter: chạy được ở bất kỳ đường dẫn nào (GitHub Pages, máy cá nhân).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
});
