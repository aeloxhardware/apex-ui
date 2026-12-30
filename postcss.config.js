import autoprefixer from 'autoprefixer';
import tailwindcss from 'tailwindcss';
import postcssApexCursors from './scripts/cursors/postcssApexCursors.mjs';

export default {
  plugins: [tailwindcss(), postcssApexCursors(), autoprefixer()],
};
