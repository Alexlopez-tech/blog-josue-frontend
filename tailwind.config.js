/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        abyss: '#030712',
        night: '#0B132B',
        cobalt: '#2563EB',
        sky: '#38BDF8',
        neon: '#00F0FF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 32px -6px rgba(0,240,255,0.35)',
        'glow-lg': '0 0 56px -10px rgba(56,189,248,0.5)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        scan: { '0%': { backgroundPosition: '0 0' }, '100%': { backgroundPosition: '0 56px' } },
        fadeUp: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        blink: { '0%,49%': { opacity: 1 }, '50%,100%': { opacity: 0 } },
        ping2: { '75%,100%': { transform: 'scale(2.2)', opacity: 0 } },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        scan: 'scan 4s linear infinite',
        fadeUp: 'fadeUp .6s cubic-bezier(.2,.8,.2,1) both',
        blink: 'blink 1s steps(1) infinite',
        ping2: 'ping2 1.8s cubic-bezier(0,0,.2,1) infinite',
      },
    },
  },
  plugins: [],
}
