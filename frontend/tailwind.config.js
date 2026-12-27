/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        torch: {
          50: '#fff5f2',
          100: '#ffe6de',
          500: '#ee4c2c',
          600: '#d93d1f',
          700: '#b83016',
        },
        mlflow: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0194e2',
          600: '#0284c7',
          700: '#0369a1',
        },
      },
    },
  },
  plugins: [],
};
