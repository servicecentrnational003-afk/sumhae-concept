// Keeps only the glyphs the page uses
import subset from 'subset-font'; import fs from 'fs';
const p = fs.readFileSync('node_modules/pretendard/dist/public/variable/PretendardVariable.ttf'); const latin = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => i + 32)) + '₩’“”–×°é';
fs.writeFileSync('fonts/pretendard.woff2', await subset(p, latin + '숨해바다제주도프리다이빙', { targetFormat: 'woff2' }));
fs.copyFileSync('node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-italic.woff2', 'fonts/anybody-italic.woff2');
fs.writeFileSync('fonts/LICENSE.txt', 'Anybody (Tyler Finck) and Pretendard (Kil Hyung-jin) are used under the SIL Open Font License 1.1, https://openfontlicense.org\n');
