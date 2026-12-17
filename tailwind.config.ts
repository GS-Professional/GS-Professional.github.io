import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: { surface: '#0b0c12', ink: '#f0efe9', amber: '#ff935c' } } },
  plugins: [],
} satisfies Config;
