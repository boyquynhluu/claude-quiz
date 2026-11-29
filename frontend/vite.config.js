import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  // Chunk dữ liệu đề (~580 KB, ~145 KB gzip) được tải lười và cache lâu dài: không cần cảnh báo
  build: { chunkSizeWarningLimit: 700 },
});
