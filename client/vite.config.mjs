import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const api = 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: { '/graphql': api, '/api': api },
  },
  build: {
    // The server serves the site from client/build.
    outDir: 'build',
    emptyOutDir: true,
  },
});
