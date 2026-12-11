/** Reelay palette: Midnight Blue + Electric Blue */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#111827',      // primary background
        panel: '#1E293B',   // secondary background
        accent: '#2563EB',  // primary accent
        sky: '#60A5FA',     // secondary accent
        muted: '#94A3B8',   // secondary text
        line: '#334155',    // borders
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        rise: { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: { rise: 'rise .25s ease-out both' },
    },
  },
  plugins: [],
};
