// meres/ikonIras.js

// Felelősség: A KOINO IKONJÁNAK KIÍRÁSA — a `js/ikon/koinoIkon.js` egy forrásából a lap fülének ikonja (`felulet/koino.svg`) és a
// windowsos parancsikoné (`windows/koino.ico`). Ha az ikon alakja változik, ezt kell lefuttatni; a `telepitesProba` szól, ha a tárban
// lévő fájlok eltérnek a forrástól.
//
// Futtatás: `node meres/ikonIras.js` (nem próba: két fájlt ír).

import { writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgSzovege, icoKeszitese, ICO_MERETEK } from '../js/ikon/koinoIkon.js';

const GYOKER = join(dirname(fileURLToPath(import.meta.url)), '..');

const svg = svgSzovege();
const ico = icoKeszitese();
await writeFile(join(GYOKER, 'felulet', 'koino.svg'), svg);
await writeFile(join(GYOKER, 'windows', 'koino.ico'), ico);
console.log('✓ felulet/koino.svg (' + svg.length + ' bájt)');
console.log('✓ windows/koino.ico (' + ico.length + ' bájt; méretek: ' + ICO_MERETEK.join(', ') + ')');
