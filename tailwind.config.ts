import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        maroon: '#4A1420',
        gold: '#C9A227',
        cream: '#F5EBD7',
        base: '#12080B',
        surface: '#1B0B10',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'var(--font-tamil)', 'system-ui', 'sans-serif'],
        tamil: ['var(--font-tamil)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
