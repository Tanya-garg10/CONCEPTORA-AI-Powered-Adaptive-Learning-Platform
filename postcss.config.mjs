// Empty PostCSS config: Tailwind v4 is handled by @tailwindcss/vite.
// This file prevents PostCSS from discovering a stray config in a parent
// directory (e.g. C:\postcss.config.mjs), which breaks module resolution.
export default {
  plugins: {},
};
