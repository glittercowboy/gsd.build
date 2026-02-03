/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Background colors
        'bg-deep': '#13141c',
        'bg-primary': '#1a1b26',
        'bg-elevated': '#1f2335',
        'bg-surface': '#24283b',
        // Border colors
        border: '#2f3549',
        'border-strong': '#3b4261',
        // Text colors
        'text-muted': '#565f89',
        'text-secondary': '#787c99',
        'text-primary': '#c0caf5',
        'text-bright': '#e0e4f5',
        // Accent colors
        accent: '#7dcfff',
        'accent-hover': '#a9dcff',
        'accent-muted': 'rgba(125, 207, 255, 0.15)',
        // Semantic colors
        success: '#9ece6a',
        warning: '#e0af68',
        error: '#f7768e',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'sans-serif',
        ],
        mono: [
          'SF Mono',
          'Fira Code',
          'JetBrains Mono',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
      },
      fontSize: {
        display: ['48px', { lineHeight: '1.1', fontWeight: '600' }],
        h1: ['32px', { lineHeight: '1.2', fontWeight: '600' }],
        h2: ['24px', { lineHeight: '1.25', fontWeight: '600' }],
        h3: ['20px', { lineHeight: '1.3', fontWeight: '500' }],
        h4: ['16px', { lineHeight: '1.4', fontWeight: '500' }],
        body: ['15px', { lineHeight: '1.6', fontWeight: '400' }],
        'body-small': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['12px', { lineHeight: '1.4', fontWeight: '400' }],
        code: ['14px', { lineHeight: '1.5', fontWeight: '400' }],
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '48px',
        '4xl': '64px',
        '5xl': '96px',
      },
      borderRadius: {
        DEFAULT: '4px',
      },
      transitionDuration: {
        micro: '150ms',
        ui: '200ms',
        page: '300ms',
      },
      maxWidth: {
        content: '1200px',
        prose: '680px',
        form: '480px',
        narrow: '560px',
      },
    },
  },
  plugins: [],
}
