import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: { 'import.meta.env.LOG_LEVEL': JSON.stringify(process.env.LOG_LEVEL ?? 'info') },
  server: {
    host: '127.0.0.1',
    port: 5183,
    strictPort: true,
  },
});
