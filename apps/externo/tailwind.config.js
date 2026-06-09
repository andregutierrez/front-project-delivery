/** @type {import('tailwindcss').Config} */
export default {
  presets: [require('@andregutierrez/core-tokens/preset')],
  content: [
    './index.html',
    './src/**/*.{vue,ts,tsx}',
    './node_modules/@andregutierrez/core-ui/dist/**/*.{js,mjs}',
  ],
  theme: { extend: {} },
  plugins: [],
}
