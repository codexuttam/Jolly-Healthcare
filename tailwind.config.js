/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0C1221',
          900: '#10182A',
          850: '#151F34',
          800: '#19263D',
          700: '#22314B',
        },
        ink: {
          primary: '#F7F9FC',
          secondary: '#A8B5C9',
          muted: '#74849E',
        },
        brand: {
          blue: '#35BDF2',
          cyan: '#48C9E8',
          violet: '#A16CF2',
          magenta: '#DB4DDB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 30px rgba(4, 10, 24, 0.45)',
        elevated: '0 16px 48px rgba(4, 10, 24, 0.6)',
        glow: '0 0 24px rgba(53, 189, 242, 0.22)',
      },
    },
  },
  plugins: [],
};
