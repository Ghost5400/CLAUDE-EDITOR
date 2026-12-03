import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/800.css';
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource/playfair-display/900-italic.css';
import {continueRender, delayRender} from 'remotion';
const h = delayRender('fonts');
Promise.all(['800 80px "Montserrat"', '900 80px "Montserrat"', '500 40px "JetBrains Mono"', '800 40px "JetBrains Mono"',
  '70px "DM Serif Display"', '900 100px "Playfair Display"', 'italic 900 100px "Playfair Display"'].map(f => document.fonts.load(f)))
  .then(() => continueRender(h)).catch(() => continueRender(h));
