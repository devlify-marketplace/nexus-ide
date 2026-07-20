const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.resolve(__dirname, './src/renderer/**/*.{html,js,ts,jsx,tsx}'),
    path.resolve(__dirname, '../../packages/ui/src/**/*.{js,ts,jsx,tsx}'),
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: {
            app: 'var(--nexus-background-app, #0f141c)',
            sidebar: 'var(--nexus-background-sidebar, #151b26)',
            active: 'var(--nexus-background-active, #1e2530)',
            terminal: 'var(--nexus-background-terminal, #0a0e14)',
          },
          border: 'var(--nexus-border-color, #1e293b)',
          text: {
            normal: 'var(--nexus-foreground-normal, #abb2bf)',
            bright: 'var(--nexus-foreground-bright, #ffffff)',
            muted: 'var(--nexus-foreground-muted, #5c6370)',
          },
          accent: 'var(--nexus-accent, #61afef)',
        }
      }
    },
  },
  plugins: [],
}
