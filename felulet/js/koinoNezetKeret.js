// felulet/js/koinoNezetKeret.js

// Felelősség: ⭐⭐ EGY FELTÖLTÖTT NÉZET FUTTATÁSA A LAPON (D126 — a D123 PR4-e; NZ4–NZ6) — koinos többlet, a prototípusban nincs ilyen:
//   · A KERET (NZ5 (A)): a pakli helyén, egész lapon, felirattal (*„👁️ <cím> — feltöltött nézet: olvas, nem ír”*) és bezárással;
//     egy `<iframe sandbox="allow-scripts">` — semmi más engedély, `allow-same-origin` sem —, a tartalma `srcdoc`, amit a program
//     állít össze (a nézet CSP-je, az őr, a kliens és a kód — `js/felulet/nezetFelulet.js`). A keret semmit nem tölt be: a kódot a
//     lap kéri a programtól. A negyedik réteg a lap saját CSP-je (`frame-src 'none'` — a kapu fejléce). ⭐ A 92. mérés: a négy
//     réteggel a mért 30 kijutási út zárva, a sandbox egymagában kevés.
//   · A BESZÉD (NZ4 (A) — a nézet-felület 1): csak a SAJÁT keretünk üzenetére felelünk (`e.source`), csak a kimondott kérdésekre. A
//     `koino`, `en`, `entitasok`, `szoveg` kérdést a program válaszolja (`/api/nezet/kerdes` — és csak a bekapcsolt nézetét); a
//     `fajl`-t a lap (a bájtok a lenyomatukkal — a nézet `blob:`-ot csinál belőle, mert a CSP csak ezt engedi); a `megnyit`-ot is a
//     lap (NZ6 (A): a kártya a pakliban nyílik meg — a cselekvés a lap saját ablakában marad, a te kezeddel —, és egy gomb visz
//     vissza a nézethez). Ha egy csere újat hozott, a lap szól (`valtozas`).
//   · ⛔ Egyszerre legfeljebb néhány kérdés lehet úton — egy elszabadult nézet ne terhelje a programot.
//   · ⭐⭐ D137 ② (Csaba, 2026-12-12: „igen, így képzeltem el”): a nézet MODUL — a kód lenyomata, a készülék könyvtárában (egy kártyáról
//     bekapcsolt kód másolata, vagy egy saját fájl): a keret a modult kéri, a kérdései a modul nevén mennek.
//   · ⭐⭐ D137 ③ (D137 9.): a modul NYILATKOZATA szerint — a lap a nyilatkozat változatát beszéli vele (ha ismeri — `LAP_FELULETEI`), és
//     csak a kimondott kérdéseire felel (a programé is csak azokra: `/api/nezet/kerdes`).
//   · ⭐⭐ D135 ③b (Csaba, 2026-12-11: „A pakli helyére, sorban”): a pakli helye KÖZÖS — egy BEÉPÍTETT nézet (ma a síkidom) is itt
//     áll, nem ablakként (`LapNezetKeret`). Egyszerre egy nézet: ha egy másik nyílik, az előző bezárul (a takarításával). Az ablakok
//     (Keresés, Struktúra…) így a nézet FÖLÖTT nyílnak, nem cserélik ki (a lap ablakai egy dobozba rajzolnak — az előző a helyén
//     elveszett, a takarítása nélkül). A doboz a pakli helyétől az alsó sávig ér, és követi a méretüket.
//
// Használja: `koinoNezet.js` (a „👁️ Nézetek…” ablak és a kártya gombja), a `SikidomModal.js` (a keret), az `alsoSav.js` (a vissza/előre
// a paklira lép), az `index.html` (a tér és a koino-váltás előtt bezár).

import { apiGet, apiPost } from './utils/apiHelper.js';
import { aktivEntitasMentese } from './utils/authHelper.js';

/** A nézet-felület legújabb változata, amit ez a lap beszél (a program is ezt mondja — `/api/nezet/keret` `felulet`). */
export const NEZET_FELULET = 1;
/** ⭐⭐ D137 ③: a változatok, amiket ez a lap beszél (egy régi modul a régit kapja — a program a nyilatkozata szerint adja). */
export const LAP_FELULETEI = Object.freeze([1]);
const UTON_KORLAT = 4;                       // egyszerre ennyi kérdés lehet úton
const FAJL_KORLAT = 4 * 1024 * 1024;         // egy `fajl` válasz legfeljebb ennyi bájt
const LENYOMAT = /^[A-Za-z0-9_-]{43}$/;

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * A pakli helyén futó nézet (egyszerre egy): egy modul a könyvtárból — `{ tipus: 'modul', modul, kartya, cim, felulet, kerdesek, doboz,
 * keret, uton, rejtve }` (a `kartya` null, ha saját fájl) — vagy egy beépített — `{ tipus: 'beepitett', nezet, cim, doboz, bezaraskor,
 * rejtve }`.
 */
let futo = null;
let visszaGomb = null;

// ===================================
// A FUTTATÁS — a pakli helyén
// ===================================

/**
 * Egy bekapcsolt modul megnyitása a pakli helyén. Ha a program nem adja a keretet (nincs a könyvtárban, nincs bekapcsolva ebben a
 * koinoban, a fájlja hiányzik), a hibát dobja — a hívó mondja ki.
 * @param {{modul: string}} b
 */
export async function nezetFuttatasa({ modul }) {
  console.log('nezetFuttatasa - KEZDÉS', { modul });
  const k = await apiGet('nezet/keret?modul=' + encodeURIComponent(modul));
  if (!LAP_FELULETEI.includes(k.felulet)) {
    throw new Error('Ezt a nézetet a program a(z) ' + k.felulet + '. nézet-felülettel adja, a lap a(z) ' + LAP_FELULETEI.join(', ')
      + '.-et beszéli.');
  }
  nezetBezarasa({ frissit: false });
  const pakli = document.getElementById('pakli');
  const doboz = document.createElement('section');
  doboz.className = 'koino-nezet-futas';
  const fajta = k.kartya ? 'feltöltött nézet' : 'saját nézet';
  doboz.dataset.modul = k.modul;
  doboz.setAttribute('aria-label', fajta + ': ' + (k.cim ?? ''));
  doboz.innerHTML = '<div class="koino-nezet-futas__sav"><span class="koino-nezet-futas__felirat" title="A nézet egy modul a könyvtáradból ('
    + (k.kartya ? 'egy kártyáról' : 'egy saját fájlból') + '): a koino közös képét látja, írni nem tud, és kifelé nem szólhat. A rajza nem '
    + 'bizonyíték — a döntés a lap saját kártyáin van.">👁️ ' + html(k.cim) + ' — ' + fajta + ': olvas, nem ír</span><button type="button" '
    + 'class="koino-nezet-futas__bezar" data-muvelet="bezar">✕ Bezárás</button></div>';
  const keret = document.createElement('iframe');
  keret.className = 'koino-nezet-futas__keret';
  // ⛔ CSAK `allow-scripts`: a nézet eredete így „null” — a lap tárát, sütijét, DOM-ját nem éri el, a kapu (Origin-őr) nem szolgálja ki.
  keret.setAttribute('sandbox', 'allow-scripts');
  keret.setAttribute('referrerpolicy', 'no-referrer');
  keret.setAttribute('title', fajta + ': ' + (k.cim ?? ''));
  keret.srcdoc = k.srcdoc;
  doboz.appendChild(keret);
  doboz.querySelector('[data-muvelet="bezar"]').addEventListener('click', () => nezetBezarasa());
  if (pakli?.parentNode) pakli.parentNode.insertBefore(doboz, pakli.nextSibling);
  else document.body.appendChild(doboz);
  lapElrejtese(true);
  // ⭐ D137 ③: a nyilatkozat változata és kérdései (a lap csak ezekre felel)
  futo = { tipus: 'modul', modul: k.modul, kartya: k.kartya ?? null, cim: k.cim, felulet: k.felulet,
    kerdesek: Array.isArray(k.kerdesek) ? k.kerdesek : [], doboz, keret, uton: 0, rejtve: false };
  meretezes();
  console.log('nezetFuttatasa - VÉGE', { modul: k.modul, bajt: k.kod?.bajt ?? null });
  return futo;
}

/**
 * A nézet bezárása (a pakli visszajön, és frissül — a nézet alatt a csere hozhatott újat). Egy beépített nézet takarítása (a figyelői,
 * az időzítői) is itt fut. ⚠️ `frissit: false`, ha utána úgyis egy ugrás jön (két egyidejű pakli-betöltés közül a lassabb nyerne).
 */
export function nezetBezarasa({ frissit = true } = {}) {
  if (!futo) return;
  const f = futo;
  futo = null;
  console.log('nezetBezarasa', { tipus: f.tipus, nezet: f.nezet ?? f.modul, frissit });
  f.doboz.remove();
  visszaGombEltavolitasa();
  lapElrejtese(false);
  try {
    f.bezaraskor?.();
  } catch (hiba) {
    console.error('nezetBezarasa - a takarítás hibája', hiba);
  }
  if (frissit) window.aktivPakli?.frissites?.();
}

/** Fut-e most egy nézet (és melyik). */
export function futoNezet() {
  return futo ? { tipus: futo.tipus, modul: futo.modul ?? null, kartya: futo.kartya ?? null, nezet: futo.nezet ?? null, cim: futo.cim,
    rejtve: futo.rejtve } : null;
}

/**
 * ⭐⭐ D135 ③b: a pakli kerül elő (egy kártyára lépnek — a menüből, a vissza/előre gombbal). Egy feltöltött nézet félreáll (a gombbal
 * vissza — NZ6), egy beépített bezárul (a síkidom a vissza/előre történetben él: a Vissza oda hoz vissza, ahonnan elléptél).
 */
export function lapraValtas() {
  if (!futo || futo.rejtve) return;
  if (futo.tipus === 'modul') nezetElrejtese();
  else nezetBezarasa({ frissit: false });
}

// ===================================
// ⭐⭐ D135 ③b: EGY BEÉPÍTETT NÉZET KERETE — a pakli helyén, nem ablakként
// ===================================

/**
 * A beépített nézet (ma a síkidom) kerete — a `Modal` helyett, ugyanazzal a felülettel (`init`, `megnyitas`, `bezaras`), hogy az
 * örökölt nézet-osztály alig változzon. A fejléce nincs (Csaba, 2026-08-17: a síkidom fejléce csak helyet vett el a vászontól): a ✕
 * a nézet fölött lebeg, jobbra fent, és a paklira visz vissza.
 */
export class LapNezetKeret {
  /**
   * @param {{nezet: string, cim: string, tartalom: string|Node, onBezaras?: Function, onMeretValtozas?: Function}} b
   */
  constructor({ nezet, cim, tartalom, onBezaras = null, onMeretValtozas = null }) {
    this.nezet = nezet;
    this.cim = cim;
    this.tartalom = tartalom;
    this.onBezaras = onBezaras;
    this.onMeretValtozas = onMeretValtozas;
    this.doboz = null;
    this.figyelo = null;
  }

  /** A doboz a pakli után (még rejtve) — az előző nézet ELŐBB bezárul: az elemeik azonosítói (pl. `#sikidom-vaszon`) kétszer lennének a lapon. */
  async init() {
    console.log('LapNezetKeret.init - KEZDÉS', { nezet: this.nezet });
    nezetBezarasa({ frissit: false });
    const doboz = document.createElement('section');
    doboz.className = 'koino-nezet-futas koino-nezet-futas--beepitett';
    doboz.dataset.nezet = this.nezet;
    doboz.setAttribute('aria-label', this.cim ?? this.nezet);
    doboz.hidden = true;
    const bezar = document.createElement('button');
    bezar.type = 'button';
    bezar.className = 'koino-nezet-futas__bezar koino-nezet-futas__bezar--lebego';
    bezar.dataset.muvelet = 'bezar';
    bezar.textContent = '✕';
    bezar.title = 'Bezárás — vissza a paklihoz';
    bezar.setAttribute('aria-label', 'Bezárás — vissza a paklihoz');
    bezar.addEventListener('click', () => { if (futo?.doboz === doboz) nezetBezarasa(); });
    const belso = document.createElement('div');
    belso.className = 'koino-nezet-futas__tartalom';
    if (typeof this.tartalom === 'string') belso.innerHTML = this.tartalom;
    else if (this.tartalom) belso.appendChild(this.tartalom);
    doboz.append(belso, bezar);
    const pakli = document.getElementById('pakli');
    if (pakli?.parentNode) pakli.parentNode.insertBefore(doboz, pakli.nextSibling);
    else document.body.appendChild(doboz);
    this.doboz = doboz;
    // A tartalom mérete (az ablak, az alsó sáv, a belépő sávja változik) — a vászonnak újra kell mérnie magát.
    if (typeof ResizeObserver === 'function' && this.onMeretValtozas) {
      this.figyelo = new ResizeObserver(() => { if (futo?.doboz === doboz) this.onMeretValtozas(); });
      this.figyelo.observe(belso);
    }
    console.log('LapNezetKeret.init - VÉGE');
  }

  /** Megjelenik a pakli helyén (a pakli rejtve), és ő lesz a futó nézet. */
  megnyitas() {
    if (!this.doboz?.isConnected) return;
    if (futo && futo.doboz !== this.doboz) nezetBezarasa({ frissit: false });
    console.log('LapNezetKeret.megnyitas', { nezet: this.nezet });
    this.doboz.hidden = false;
    lapElrejtese(true);
    futo = { tipus: 'beepitett', nezet: this.nezet, cim: this.cim, doboz: this.doboz, rejtve: false,
      bezaraskor: () => { this.figyelo?.disconnect(); this.figyelo = null; this.onBezaras?.(); } };
    window.scrollTo(0, 0);
    meretezes();
  }

  /** A nézet saját bezárása (pl. a dupla koppintás — utána úgyis egy ugrás jön: a pakli nem töltődik újra). */
  bezaras() {
    if (futo?.doboz === this.doboz) nezetBezarasa({ frissit: false });
    else this.doboz?.remove();
  }
}

// ===================================
// A MÉRET — a pakli helyétől az alsó sávig
// ===================================

/** A futó nézet doboza a helyétől az alsó sáv tetejéig ér (az alsó sáv lebeg, a lap tetején a belépő sávja állhat). */
function meretezes() {
  const d = futo?.doboz;
  if (!d || d.hidden) return;
  const alsoSav = document.querySelector('.also-sav');
  const alja = alsoSav ? alsoSav.getBoundingClientRect().top : window.innerHeight;
  const teteje = d.getBoundingClientRect().top;
  const ures = futo.tipus === 'modul' ? 8 : 0;
  d.style.height = Math.max(200, Math.floor(alja - teteje - ures)) + 'px';
}

// ⚠️ A lap-szintű figyelők csak böngészőben: a próbák Node-ban is betöltik a síkidom moduljait (a `SikidomModal.js` ezt a fájlt importálja).
const BONGESZO = typeof window !== 'undefined' && typeof document !== 'undefined' && typeof window.addEventListener === 'function';
if (BONGESZO) window.addEventListener('resize', meretezes);
if (BONGESZO && typeof ResizeObserver === 'function') {
  // az alsó sáv (a feliratai tördelődnek) és a belépő sávja (eltűnik, amikor taggá válsz) magassága a lap élete alatt változik
  const figyelo = new ResizeObserver(() => meretezes());
  const figyeles = () => {
    for (const e of [document.querySelector('.also-sav'), document.getElementById('belepes-sav')]) if (e) figyelo.observe(e);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', figyeles);
  else figyeles();
}

/** A pakli (és a hozzá tartozó lap-elemek) elrejtése a nézet idejére — vagy vissza. */
function lapElrejtese(rejt) {
  // ⭐⭐ D135 ③b: ha a tér látszik, amikor egy nézet nyílik, a nézet a koino helyére lép (a tér listája alatt jelenne meg; a síkidom ablak
  // korában elfedte): a tér félreáll, és a nézet bezárása után a pakli jön elő. ⭐⭐ D138 ④: a váltást a lap végzi (`index.html` —
  // `lathatosag`: a ☰ is a fő menüre vált) — ezért ELŐBB, mint a pakli elrejtése (a váltás a paklit megmutatná).
  const ter = document.getElementById('ter');
  if (rejt && ter && !ter.hidden) document.dispatchEvent(new CustomEvent('koino:terElhagyasa'));
  const pakli = document.getElementById('pakli');
  if (pakli) pakli.hidden = rejt;
  const tovabb = document.getElementById('tovabb');
  if (tovabb && rejt) tovabb.hidden = true;
  // ⚠️ A testvér-jelző kacsacsőrei a lap aljára (`body`) kerülnek, és a pakli újrakérdezése vissza is teszi őket — a nézet fölött
  // ne lebegjenek: amíg a nézet látszik, a lap jele (`koino-nezet-fut`) rejti őket (és a pakli állapot-sorát).
  document.body.classList.toggle('koino-nezet-fut', rejt);
}

// ===================================
// ⭐ A „MEGNYIT” (NZ6 (A)) — a kártya a pakliban, és vissza a nézethez
// ===================================

async function kartyaMegnyitasa(azonosito) {
  if (!futo) return;
  console.log('nezet - kártya megnyitása', { azonosito });
  nezetElrejtese();
  aktivEntitasMentese(azonosito, 'Gondolat');
  await window.aktivPakli?.init?.(azonosito, 'Gondolat');
  document.dispatchEvent(new CustomEvent('koino:aktivEntitasValtozas', { detail: { entitasId: azonosito } }));
}

/** A nézet félre (a keret él tovább), a pakli elő, és egy gomb vissza a nézethez. */
function nezetElrejtese() {
  if (!futo || futo.rejtve || futo.tipus !== 'modul') return;
  futo.rejtve = true;
  futo.doboz.hidden = true;
  lapElrejtese(false);
  visszaGombEltavolitasa();
  visszaGomb = document.createElement('button');
  visszaGomb.type = 'button';
  visszaGomb.className = 'koino-nezet-vissza';
  visszaGomb.textContent = '👁️ Vissza a nézethez: ' + (futo.cim ?? '');
  visszaGomb.addEventListener('click', () => {
    if (!futo) return;
    futo.rejtve = false;
    futo.doboz.hidden = false;
    lapElrejtese(true);
    visszaGombEltavolitasa();
    meretezes();
  });
  document.body.appendChild(visszaGomb);
}

function visszaGombEltavolitasa() {
  visszaGomb?.remove();
  visszaGomb = null;
}

// ===================================
// ⭐ A BESZÉD — a nézet-felület (postMessage), ⭐ D137 ③ a modul nyilatkozatának változatán
// ===================================

function kuld(f, uzenet, atad = []) {
  try { f.keret.contentWindow?.postMessage({ koinoNezet: f.felulet, ...uzenet }, '*', atad); } catch { /* a keret közben bezárult */ }
}

if (BONGESZO) window.addEventListener('message', async (e) => {
  const f = futo;
  // ⛔ Csak a saját keretünk üzenete (az eredete „null” — a sandbox), és csak a nézet-felület alakja.
  if (!f || f.tipus !== 'modul' || e.source !== f.keret.contentWindow) return;
  const u = e.data;
  if (!u || typeof u !== 'object' || u.koinoNezet !== f.felulet || !Number.isSafeInteger(u.id) || typeof u.kerdes !== 'string') return;
  // ⭐⭐ D137 ③: csak a nyilatkozatban kimondott kérdésre (a bekapcsolás ablaka ezt mondta el)
  if (!f.kerdesek.includes(u.kerdes)) {
    kuld(f, { id: u.id, hiba: 'Ezt a kérdést a nézet nem mondta ki a nyilatkozatában: ' + u.kerdes.slice(0, 40) + ' (a kimondottak: '
      + (f.kerdesek.join(', ') || 'egy sem') + ').' });
    return;
  }
  if (f.uton >= UTON_KORLAT) {
    kuld(f, { id: u.id, hiba: 'Túl sok kérdés egyszerre (legfeljebb ' + UTON_KORLAT + ') — várd meg a válaszokat.' });
    return;
  }
  f.uton++;
  try {
    if (u.kerdes === 'fajl') {
      const l = u.adat?.lenyomat;
      if (typeof l !== 'string' || !LENYOMAT.test(l)) throw new Error('A `fajl` kérdéshez egy fájl lenyomata kell.');
      const v = await fetch('/api/fajl/' + encodeURIComponent(l));
      if (!v.ok) throw new Error(v.status === 404 ? 'Ez a fájl még nincs meg ezen a készüléken.' : 'A fájl most nem olvasható (' + v.status + ').');
      const bajtok = await v.arrayBuffer();
      if (bajtok.byteLength > FAJL_KORLAT) throw new Error('A fájl túl nagy egy nézetnek (' + bajtok.byteLength + ' bájt).');
      kuld(f, { id: u.id, valasz: { lenyomat: l, meret: bajtok.byteLength, bajtok } }, [bajtok]);
    } else if (u.kerdes === 'megnyit') {
      const az = u.adat?.azonosito;
      if (typeof az !== 'string' || !LENYOMAT.test(az)) throw new Error('A `megnyit` kérdéshez egy entitás azonosítója kell.');
      kuld(f, { id: u.id, valasz: { megnyitva: true } });
      await kartyaMegnyitasa(az);
    } else {
      const v = await apiPost('nezet/kerdes', { modul: f.modul, kerdes: u.kerdes, adat: u.adat ?? null });
      kuld(f, { id: u.id, valasz: v.valasz ?? null });
    }
  } catch (hiba) {
    kuld(f, { id: u.id, hiba: hiba.message ?? String(hiba) });
  } finally {
    f.uton--;
  }
});

// ⭐ Ha a menüből (Keresés, Struktúra…) egy kártyára lépnek, a pakli kerül elő: egy feltöltött nézet félreáll (a gombbal vissza), egy
// beépített bezárul (D135 ③b).
if (BONGESZO) document.addEventListener('koino:aktivEntitasValtozas', () => lapraValtas());

// ⭐ Ha egy csere újat hozott (az alsó sáv jelzése), a nézet is megtudja.
if (BONGESZO) document.addEventListener('koino:csereUjat', () => {
  if (futo?.tipus === 'modul') kuld(futo, { esemeny: 'valtozas', adat: { ido: Date.now() } });
});
