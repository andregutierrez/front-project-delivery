/** @type {import('tailwindcss').Config} */
export default {
  presets: [require('@andregutierrez/core-tokens/preset')],
  content: [
    './index.html',
    './src/**/*.{vue,ts,tsx}',
    '../../packages/ui/src/**/*.{vue,ts}',
  ],
  theme: { extend: {} },
  plugins: [],
}
