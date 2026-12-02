/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: '#F4F5F6',
        pure: '#FFFFFF',
        silver: {
          soft: '#E8EAED',
          platinum: '#D5D8DD',
          chrome: '#AEB4BC',
        },
        graphite: {
          DEFAULT: '#252A32',
          deep: '#171B22',
          secondary: '#656D78',
          muted: '#9299A3',
        },
        crimson: {
          deep: '#A80F20',
          DEFAULT: '#B51226',
          light: '#D52C40',
          soft: '#F8E9EB',
        },
        line: {
          primary: '#DDE0E4',
          secondary: '#C8CDD3',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        panel: '0 2px 14px rgba(23, 27, 34, 0.04)',
        'panel-hover': '0 12px 28px rgba(23, 27, 34, 0.075)',
        modal: '0 24px 60px rgba(23, 27, 34, 0.14)',
      },
    },
  },
  plugins: [],
};
