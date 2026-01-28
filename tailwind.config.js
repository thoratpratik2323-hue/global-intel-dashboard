/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'ui-black': '#050505',
                'ui-dark': '#0a0a0a',
                'ui-panel': '#111111',
                'ui-border': '#333333',
                'brand-primary': '#00ff9d', // Cyber Green
                'brand-secondary': '#00b8ff', // Cyber Blue
                'brand-alert': '#ff3838', // Red
            },
            fontFamily: {
                mono: ['"JetBrains Mono"', 'monospace'],
            },
            animation: {
                'scanline': 'scanline 2s linear infinite',
                'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                scanline: {
                    '0%': { transform: 'translateY(-100%)' },
                    '100%': { transform: 'translateY(100vh)' },
                }
            }
        },
    },
    plugins: [],
}
