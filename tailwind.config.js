/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        alpine: {
          bg: '#F0F7FC',
          sidebar: '#E1F0FA',
          primary: '#328BCB',
          primaryHover: '#2675B0',
          dark: '#17466B',
          light: '#D9EEFC',
          soft: '#EAF5FC',
          border: '#DCEAF4',
          ink: '#263746',
          muted: '#52657A',
          subtle: '#718397',
          nightBg: '#0B1220',
          nightCard: '#111C2E',
          nightBorder: '#1E2F4A',
        },
        status: {
          success: '#249B76',
          warning: '#E6A23C',
          danger: '#E45C62',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 70, 107, 0.05), 0 6px 18px -6px rgba(23, 70, 107, 0.06)',
        'card-hover': '0 12px 28px -8px rgba(23, 70, 107, 0.14), 0 2px 8px rgba(50, 139, 203, 0.08)',
        modal: '0 24px 54px -12px rgba(11, 18, 32, 0.35)',
        'btn-primary': 'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 2px 6px rgba(23, 70, 107, 0.22)',
      },
    },
  },
  plugins: [],
};
