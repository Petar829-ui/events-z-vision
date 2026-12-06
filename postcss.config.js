import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import tailwindConfig from './tailwind.config.js'; // <-- ⭐ РЪЧНО ЗАРЕЖДАМЕ КОНФИГА

export default {
  plugins: [
    tailwindcss(tailwindConfig), // <-- ⭐ ПОДАВАМЕ КОНФИГА ДИРЕКТНО
    autoprefixer,
  ],
};