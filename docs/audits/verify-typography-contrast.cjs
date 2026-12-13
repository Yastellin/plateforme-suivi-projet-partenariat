// Contraste sRGB de la palette réellement installée dans Tailwind v4.
// Les valeurs OKLCH de theme.css sont converties en sRGB linéaire (D65).
const fs = require('node:fs');
const path = require('node:path');
const theme = fs.readFileSync(path.join(__dirname, '../../frontend/node_modules/tailwindcss/theme.css'), 'utf8');
const tokens = fs.readFileSync(path.join(__dirname, '../../frontend/src/styles/design-tokens-uf.css'), 'utf8');
function color(name) {
  if (name === 'white') return [1, 1, 1];
  const match = theme.match(new RegExp(`--color-${name}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+)\\)`));
  if (!match) throw new Error(`Couleur Tailwind introuvable : ${name}`);
  const L = Number(match[1]) / 100, C = Number(match[2]), h = Number(match[3]) * Math.PI / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621*l - 3.3077115913*m + 0.2309699292*s, -1.2684380046*l + 2.6097574011*m - 0.3413193965*s, -0.0041960863*l - 0.7034186147*m + 1.707614701*s].map((v) => Math.max(0, Math.min(1, v)));
}
function hexColor(hex) {
  return hex.match(/[a-f\d]{2}/gi).map((v) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}
const luminance = ([r,g,b]) => .2126*r + .7152*g + .0722*b;
function contrast(a,b) { const x=luminance(a), y=luminance(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
const themes = { light: tokens.split('.dark {')[0], dark: tokens.split('.dark {')[1] };
const checks = [];
for (const [mode, css] of Object.entries(themes)) {
  const foregrounds = mode === 'light' ? ['gray-900','gray-600','gray-500'] : ['white','gray-100','gray-400'];
  for (const token of ['surface', 'page-bg']) {
    const background = css.match(new RegExp(`--color-${token}: (#[a-f\\d]{6})`, 'i'))[1];
    for (const foreground of foregrounds) checks.push({ mode, foreground, background, ratio: contrast(color(foreground), hexColor(background)) });
  }
}
if (require.main === module) {
  for (const row of checks) console.log(`${row.mode} ${row.foreground} / ${row.background} : ${row.ratio.toFixed(2)}:1`);
  if (checks.some((row) => row.ratio < 4.5)) process.exitCode = 1;
}
module.exports = { checks };
