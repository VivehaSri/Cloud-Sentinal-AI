/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#070B16',
        navy: {
          950: '#070B16',
          900: '#0B1220',
          800: '#111B2E',
          700: '#17243A',
          600: '#1F304D',
        },
        accent: {
          blue: '#4285FF',
          cyan: '#20DDF0',
          violet: '#9575FF',
          green: '#20D6A0',
          warning: '#FFB547',
          critical: '#FF526B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'glow-blue': '0 0 24px -4px rgba(66, 133, 255, 0.35)',
        'glow-cyan': '0 0 24px -4px rgba(32, 221, 240, 0.32)',
        'glow-violet': '0 0 24px -4px rgba(149, 117, 255, 0.32)',
        'glow-critical': '0 0 24px -4px rgba(255, 82, 107, 0.38)',
        'glow-green': '0 0 20px -4px rgba(32, 214, 160, 0.28)',
      },
      animation: {
        'pulse-slow': 'pulse 3.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan-line': 'scanLine 3.2s linear infinite',
        'shimmer': 'shimmer 1.8s infinite linear',
        'flow-dash': 'flowDash 22s linear infinite',
      },
      keyframes: {
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        flowDash: {
          '0%': { strokeDashoffset: '240' },
          '100%': { strokeDashoffset: '0' },
        },
      },
    },
  },
  plugins: [],
};
