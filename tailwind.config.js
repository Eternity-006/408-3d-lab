/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Inter"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          '"PingFang SC"',
          '"HarmonyOS Sans SC"',
          '"Microsoft YaHei UI"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', '"SF Mono"', '"Cascadia Code"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      colors: {
        // Subject-aware accent, driven by CSS variable --accent-rgb (set in App.tsx)
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        cyber: {
          bg: '#f5f6f8',
          panel: '#ffffff',
          card: '#f8fafc',
          border: '#e2e8f0',
          addr: '#2563eb',
          data: '#059669',
          ctrl: '#d97706',
          alert: '#e11d48',
          cache: '#7c3aed',
        },
      },
      boxShadow: {
        hairline: '0 0 0 1px rgba(15, 23, 42, 0.06)',
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px -4px rgba(15, 23, 42, 0.08)',
        lift: '0 2px 4px rgba(15, 23, 42, 0.04), 0 14px 36px -10px rgba(15, 23, 42, 0.18)',
        float: '0 1px 1px rgba(15, 23, 42, 0.03), 0 8px 24px -6px rgba(15, 23, 42, 0.14), 0 24px 56px -18px rgba(15, 23, 42, 0.18)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.4, 0.64, 1)',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.975)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        veil: {
          '0%': { opacity: '0.85' },
          '100%': { opacity: '0' },
        },
        sheen: {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '60%, 100%': { transform: 'translateX(220%) skewX(-18deg)' },
        },
        splashBar: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        breathe: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.18)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-up': 'fadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'scale-in': 'scaleIn 0.38s cubic-bezier(0.16, 1, 0.3, 1) both',
        'overlay-in': 'fadeIn 0.25s ease-out both',
        veil: 'veil 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        sheen: 'sheen 4.2s ease-in-out infinite',
        'splash-bar': 'splashBar 1s cubic-bezier(0.65, 0, 0.35, 1) both',
        breathe: 'breathe 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
