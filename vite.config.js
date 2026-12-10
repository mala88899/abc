import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react(), tailwindcss()],
  server: { allowedHosts: ['a7679b6b251c8191b237230a43332364--3000--preview.chatgpt.site'] },
  preview: { allowedHosts: ['a7679b6b251c8191b237230a43332364--3000--preview.chatgpt.site'] },
}));
