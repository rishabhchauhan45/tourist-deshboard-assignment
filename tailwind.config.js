/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bento: {
          canvas: '#F3F5FA',
          canvasAlt: '#EEF2F8',
          card: '#FFFFFF',
          border: '#E6ECF5',
          primary: '#3B5BDB',
          primaryHover: '#2F4BC4',
          accent: '#2563EB',
          soft: '#EEF2FF',
          ink: '#0F172A',
          muted: '#52627A',
          nightBg: '#0B1220',
          nightCard: '#121B2E',
          nightBorder: '#1E2B45',
        },
        status: {
          success: '#16A34A',
          warning: '#D97706',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 16px 36px -12px rgba(59, 91, 219, 0.14), 0 4px 12px -4px rgba(15, 23, 42, 0.06)',
        modal: '0 24px 54px -12px rgba(15, 23, 42, 0.28)',
      },
    },
  },
  plugins: [],
};
