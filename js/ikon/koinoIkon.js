// js/ikon/koinoIkon.js

// Felelősség: A KOINO IKONJA — EGY FORRÁSBÓL (Csaba, 2026-12-06: „nekem a D tetszik” — a „közös metszet”: három egymásba érő kör
// a lap zöldjén, a közepük a legvilágosabb, ahol a gondolatok találkoznak; a „koinón” = közös). Ebből készül a lap fülének ikonja
// (`felulet/koino.svg`) és a windowsos asztali parancsikoné (`windows/koino.ico`). A két fájlt a `meres/ikonIras.js` írja; a
// `meres/telepitesProba.js` őrzi, hogy a tárban lévők ezzel egyezzenek (a két kép így nem csúszhat el egymástól).
// Használják: meres/ikonIras.js, meres/telepitesProba.js.
//
// ⭐ Külső könyvtár nélkül: a raszter a lekerekített négyzet és a három kör képletéből készül (pixelenként 8×8 mintával — az
// élsimítás), a PNG a Node `zlib`-jével, az ICO a kis méretekhez BMP-kből, a 256-oshoz egy PNG-ből. Tiszta függvények, naplózás
// nélkül.

import { deflateSync, inflateSync } from 'node:zlib';

// ===== AZ ALAK (egy 64×64-es rácson) =====

/** Az ikon alakja: a lekerekített négyzet a lap zöldjével, rajta három átlátszó krémszínű kör (a lap színei). */
export const IKON = Object.freeze({
  meret: 64,
  sarok: 14,
  hatter: '#2d5a27', // a lap --color-primary-je
  kor: '#f7f3ec', // a lap --color-surface-e
  korAtlatszosag: 0.32,
  korok: Object.freeze([Object.freeze([32, 24, 14]), Object.freeze([24, 38, 14]), Object.freeze([40, 38, 14])])
});

/** A windowsos ikon méretei (a 256-os a „nagy ikonok” nézethez, a 16-os a tálcához). */
export const ICO_MERETEK = Object.freeze([16, 24, 32, 48, 64, 256]);

// ===== AZ SVG — a lap fülének ikonja =====

/** A `felulet/koino.svg` tartalma. */
export function svgSzovege() {
  const korok = IKON.korok.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join('');
  return '<!-- felulet/koino.svg — a koino ikonja: a js/ikon/koinoIkon.js-ből (node meres/ikonIras.js), kézzel ne szerkeszd -->\n'
    + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + IKON.meret + ' ' + IKON.meret + '">'
    + '<rect width="' + IKON.meret + '" height="' + IKON.meret + '" rx="' + IKON.sarok + '" fill="' + IKON.hatter + '"/>'
    + '<g fill="' + IKON.kor + '" fill-opacity="' + IKON.korAtlatszosag + '">' + korok + '</g></svg>\n';
}

// ===== A RASZTER — RGBA pixelek egy adott méretben =====

const szinErtekei = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Benne van-e egy pont (a 64-es rácson) a lekerekített négyzetben. */
function negyzetben(x, y) {
  const m = IKON.meret;
  const s = IKON.sarok;
  if (x < 0 || y < 0 || x > m || y > m) return false;
  const kx = Math.min(Math.max(x, s), m - s);
  const ky = Math.min(Math.max(y, s), m - s);
  return (x - kx) ** 2 + (y - ky) ** 2 <= s * s;
}

/**
 * Az ikon pixelei egy `meret`×`meret`-es képen (RGBA, soronként). A négyzeten kívül átlátszó; a körök a zöldre rétegződnek
 * (minden kör a sajátja átlátszóságával — ahol több fedi egymást, ott világosabb).
 * @param {number} meret
 * @param {number} [minta] - a minták száma pixelenként egy irányban
 * @returns {Uint8Array}
 */
export function raszter(meret, minta = 8) {
  const [hr, hg, hb] = szinErtekei(IKON.hatter);
  const [cr, cg, cb] = szinErtekei(IKON.kor);
  const a = IKON.korAtlatszosag;
  const lepes = IKON.meret / meret;
  const ki = new Uint8Array(meret * meret * 4);
  for (let py = 0; py < meret; py++) {
    for (let px = 0; px < meret; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let fedett = 0;
      for (let sy = 0; sy < minta; sy++) {
        for (let sx = 0; sx < minta; sx++) {
          const x = (px + (sx + 0.5) / minta) * lepes;
          const y = (py + (sy + 0.5) / minta) * lepes;
          if (!negyzetben(x, y)) continue;
          let pr = hr;
          let pg = hg;
          let pb = hb;
          for (const [kx, ky, kr] of IKON.korok) {
            if ((x - kx) ** 2 + (y - ky) ** 2 <= kr * kr) {
              pr = pr * (1 - a) + cr * a;
              pg = pg * (1 - a) + cg * a;
              pb = pb * (1 - a) + cb * a;
            }
          }
          r += pr;
          g += pg;
          b += pb;
          fedett++;
        }
      }
      const i = (py * meret + px) * 4;
      if (fedett) {
        ki[i] = Math.round(r / fedett);
        ki[i + 1] = Math.round(g / fedett);
        ki[i + 2] = Math.round(b / fedett);
        ki[i + 3] = Math.round((fedett / (minta * minta)) * 255);
      }
    }
  }
  return ki;
}

// ===== A PNG =====

const CRC_TABLA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bajtok) {
  let c = 0xffffffff;
  for (const x of bajtok) c = CRC_TABLA[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Egy PNG-darab (hossz, típus, adat, CRC). */
function pngDarab(tipus, adat) {
  const hossz = Buffer.alloc(4);
  hossz.writeUInt32BE(adat.length);
  const tipusAdat = Buffer.concat([Buffer.from(tipus, 'latin1'), adat]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(tipusAdat));
  return Buffer.concat([hossz, tipusAdat, crc]);
}

const PNG_JEL = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Az ikon egy PNG-ben (RGBA, 8 bit, szűrő nélküli sorok). */
export function pngKeszitese(meret) {
  const kep = raszter(meret);
  const sorHossz = meret * 4 + 1;
  const sorok = Buffer.alloc(meret * sorHossz);
  for (let y = 0; y < meret; y++) {
    sorok[y * sorHossz] = 0; // a sor szűrője: nincs
    sorok.set(kep.subarray(y * meret * 4, (y + 1) * meret * 4), y * sorHossz + 1);
  }
  const fej = Buffer.alloc(13);
  fej.writeUInt32BE(meret, 0);
  fej.writeUInt32BE(meret, 4);
  fej[8] = 8; // bitmélység
  fej[9] = 6; // RGBA
  return Buffer.concat([PNG_JEL, pngDarab('IHDR', fej), pngDarab('IDAT', deflateSync(sorok, { level: 9 })),
    pngDarab('IEND', Buffer.alloc(0))]);
}

/** Egy (szűrő nélküli soros) PNG pixelei — a próbának; más PNG-re `null`. */
function pngPixelei(png) {
  if (!PNG_JEL.equals(png.subarray(0, 8))) return null;
  let p = 8;
  let meret = 0;
  const idat = [];
  while (p + 8 <= png.length) {
    const n = png.readUInt32BE(p);
    const tipus = png.toString('latin1', p + 4, p + 8);
    const adat = png.subarray(p + 8, p + 8 + n);
    if (tipus === 'IHDR') meret = adat.readUInt32BE(0);
    if (tipus === 'IDAT') idat.push(adat);
    p += 12 + n;
  }
  const nyers = inflateSync(Buffer.concat(idat));
  const sorHossz = meret * 4 + 1;
  if (!meret || nyers.length !== meret * sorHossz) return null;
  const ki = new Uint8Array(meret * meret * 4);
  for (let y = 0; y < meret; y++) {
    if (nyers[y * sorHossz] !== 0) return null;
    ki.set(nyers.subarray(y * sorHossz + 1, (y + 1) * sorHossz), y * meret * 4);
  }
  return { meret, pixelek: ki };
}

// ===== A BMP (az ICO kis méreteihez) =====

/**
 * Az ikon egy ICO-beli BMP-ként (fejléc + alulról felfelé BGRA sorok + az 1 bites ÉS-maszk). ⚠️ Mérve (2026-12-06): a Windows
 * Intézője a PNG-s kis méreteket is mutatja, de a .NET képkezelője nem olvassa be őket („A kért tartomány túlnyúlik a tömb végén”)
 * — a szokásos, mindenhol működő alak: a 256 alatti méretek BMP-ben, a 256-os PNG-ben.
 */
function bmpKeszitese(meret) {
  const kep = raszter(meret);
  const maszkSor = Math.ceil(meret / 32) * 4;
  const fej = Buffer.alloc(40);
  fej.writeUInt32LE(40, 0);
  fej.writeInt32LE(meret, 4);
  fej.writeInt32LE(meret * 2, 8); // a kép és a maszk együtt
  fej.writeUInt16LE(1, 12);
  fej.writeUInt16LE(32, 14);
  fej.writeUInt32LE(meret * meret * 4 + maszkSor * meret, 20);
  const pixelek = Buffer.alloc(meret * meret * 4);
  const maszk = Buffer.alloc(maszkSor * meret);
  for (let y = 0; y < meret; y++) {
    const sor = meret - 1 - y; // alulról felfelé
    for (let x = 0; x < meret; x++) {
      const i = (y * meret + x) * 4;
      const j = (sor * meret + x) * 4;
      pixelek[j] = kep[i + 2];
      pixelek[j + 1] = kep[i + 1];
      pixelek[j + 2] = kep[i];
      pixelek[j + 3] = kep[i + 3];
      if (kep[i + 3] === 0) maszk[sor * maszkSor + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return Buffer.concat([fej, pixelek, maszk]);
}

/** Egy ICO-beli BMP pixelei (RGBA, felülről lefelé) — a próbának; más alakra `null`. */
function bmpPixelei(bmp) {
  if (bmp.length < 40 || bmp.readUInt32LE(0) !== 40 || bmp.readUInt16LE(14) !== 32) return null;
  const meret = bmp.readInt32LE(4);
  if (bmp.readInt32LE(8) !== meret * 2 || bmp.length < 40 + meret * meret * 4) return null;
  const ki = new Uint8Array(meret * meret * 4);
  for (let y = 0; y < meret; y++) {
    for (let x = 0; x < meret; x++) {
      const j = 40 + ((meret - 1 - y) * meret + x) * 4;
      const i = (y * meret + x) * 4;
      ki[i] = bmp[j + 2];
      ki[i + 1] = bmp[j + 1];
      ki[i + 2] = bmp[j];
      ki[i + 3] = bmp[j + 3];
    }
  }
  return { meret, pixelek: ki };
}

// ===== AZ ICO — a windowsos parancsikoné =====

/** A `windows/koino.ico` tartalma: a 256 alatti méretek BMP-ben, a 256-os PNG-ben. */
export function icoKeszitese(meretek = ICO_MERETEK) {
  const kepek = meretek.map((m) => (m >= 256 ? pngKeszitese(m) : bmpKeszitese(m)));
  const fej = Buffer.alloc(6);
  fej.writeUInt16LE(1, 2); // típus: ikon
  fej.writeUInt16LE(kepek.length, 4);
  let hely = 6 + 16 * kepek.length;
  const bejegyzesek = kepek.map((png, i) => {
    const b = Buffer.alloc(16);
    const m = meretek[i];
    b[0] = m >= 256 ? 0 : m; // a 256 a 0
    b[1] = m >= 256 ? 0 : m;
    b.writeUInt16LE(1, 4); // síkok
    b.writeUInt16LE(32, 6); // bit/pixel
    b.writeUInt32LE(png.length, 8);
    b.writeUInt32LE(hely, 12);
    hely += png.length;
    return b;
  });
  return Buffer.concat([fej, ...bejegyzesek, ...kepek]);
}

/**
 * Egy ICO képei (a próbának — a tárban lévő fájlt a pixelek szerint vetjük össze, nem bájtra: a 256-os PNG `zlib`-tömörítése
 * Node-változatonként eltérhet). Nem ICO-ra `null`.
 * @returns {Array<{meret:number, pixelek:Uint8Array}>|null}
 */
export function icoKepei(ico) {
  const b = Buffer.from(ico);
  if (b.length < 6 || b.readUInt16LE(0) !== 0 || b.readUInt16LE(2) !== 1) return null;
  const db = b.readUInt16LE(4);
  const ki = [];
  for (let i = 0; i < db; i++) {
    const e = 6 + 16 * i;
    const resz = b.subarray(b.readUInt32LE(e + 12), b.readUInt32LE(e + 12) + b.readUInt32LE(e + 8));
    const kep = PNG_JEL.equals(resz.subarray(0, 8)) ? pngPixelei(resz) : bmpPixelei(resz);
    if (!kep || kep.meret !== (b[e] || 256)) return null;
    ki.push(kep);
  }
  return ki;
}
