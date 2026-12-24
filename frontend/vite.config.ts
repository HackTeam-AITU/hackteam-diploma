import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // The session cookie needs the API on the same origin as the pages.
    proxy: { '/api': 'http://localhost:8080' },
  },
});
