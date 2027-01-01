import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#F5F1E5',
        paper: '#FFFFFF',
        ink: '#000000',
        softblack: '#444A46',
        stone: '#E0DCD7',
        terracotta: '#C36036',
        'terracotta-dark': '#A84F2A',
        line: 'rgba(0, 0, 0, 0.1)',
        'line-light': 'rgba(255, 255, 255, 0.12)',
      },
      maxWidth: {
        editorial: '1440px',
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: ['light'],
  },
};
