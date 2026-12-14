// felulet/js/koinoMeghivas.js

// Felelősség: ⭐⭐ D121, D122 — A MEGHÍVÁS A LAPON (koinos többlet a prototípus „Meghívóim” ablaka KÖRÉ): „egy bemásolás, és a
// következő csere után bent vagy”.
//   · „✉️ Meghívóim” — a prototípus `MeghivoModal`-ja BÁJTRA VÁLTOZATLANUL (a meghívott teljes neve + a nyilatkozat → „Új meghívó
//     létrehozása”; a saját meghívók listája: a 📱 a meghívottnak küldendő EGY sort másolja — a telepítő sort a meghívóval, a
//     Termuxba —, a 💻 ugyanezt Windowsra (a PowerShellbe vagy a parancssorba — elágazás 232), a 🗑️ visszavon). A program a prototípus útvonalain felel (`/api/meghivo/sajat`, `/api/meghivo`, `/api/meghivo/:id/visszavonas`,
//     `/api/meghivo/kotelezo`). A koinos többlet: a nyilatkozat szövege („Kijelentem…” — a koinoban a „tanúsítás” a 2. lépcső
//     neve), a lejárt meghívó felirata, és a 📱 az egész sort másolja (a listában a rövid kód látszik, mint a
//     prototípusban — a program `kod`-ja a meghívó azonosítójából, a `szoveg` az egész sor). ⭐ (2026-12-05) Ha a meghívás most
//     nem lehetséges — a készülék még egy koinot sem ismer, vagy ebben a koinoban nem vagyok (ellenőrzött) tag —, az ablak ezt
//     ELŐRE kimondja (az űrlap tetején), és az űrlapot letiltja (eddig csak a gomb megnyomása után, koino nélkül is „ebben a koinoban”).
//   · a PROFIL-ŰRLAP (a regisztrációs űrlap kinézetével): teljes név (a meghívóból előtöltve, átírható), becenév, ország, régió,
//     település — nem kötelező (ha a koino nem várja); az első megnyitáskor magától, utána a fő menü „eember beállítások” pontja.
//   · a belépő VÁRAKOZÁSA (`varakozasHtml` — a csatlakozás ablaka mutatja): a meghívó gépe a következő cserénél magától meghív.
//   · az ELSŐ MEGNYITÁS (`elsoMegnyitas`): ha a készülék még egy koinot sem ismer, a csatlakozás ablaka („Meghívtak? illeszd be”);
//     ha belépett, de még nincs profilja (és nem hagyta ki), a profil-űrlap.
//
// ⭐ A lap csak rajzol (7. szabály): a meghívót, a meghívást és a profilt a program végzi (`koino.js` `meghivoKiadasa`,
// `kiadottMeghivok`, `meghivoVisszavonasa`, `profilomAllapota`, `profilMegadasa` — ugyanaz, mint a parancsoké).
//
// Használja: `foMenu.js`, `koinoCsatlakozas.js`, `index.html`.

import Modal from './components/modals/Modal.js';
import MeghivoModal from './components/modals/MeghivoModal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';

const MODAL_KONTENER = 'modal-kontener';
const KIHAGYVA = 'koino-profil-kihagyva:';

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ===================================
// ✉️ MEGHÍVÓIM — a prototípus ablaka, a koinos többlet köré írva
// ===================================

/** A prototípus-metódus köré ír (a visszatérési értékét is átalakíthatja); kétszeri becsomagolás ellen őrzött. */
function koruleIr(metodus, fn) {
  const eredeti = MeghivoModal.prototype[metodus];
  if (typeof eredeti !== 'function' || eredeti.koinoKorulirva) return;
  const uj = function (...ervek) {
    const ertek = eredeti.apply(this, ervek);
    return ertek && typeof ertek.then === 'function' ? ertek.then((x) => fn.call(this, x, ...ervek)) : fn.call(this, ertek, ...ervek);
  };
  uj.koinoKorulirva = true;
  MeghivoModal.prototype[metodus] = uj;
}

// a nyilatkozat szövege (a sablon bájtra a prototípusé — a szövegét itt cseréljük); ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz) a prototípus
// tájékoztató sávja („A regisztráció meghívásos…”) üres — a meghívó magyarázata az ablak címénél az ⓘ; és ha a meghívás most nem
// lehetséges (nincs koino, vagy nem vagyok tag), az előre kimondva, az űrlap letiltva
koruleIr('init', async function (ertek) {
  const tanusitas = document.getElementById('meghivo-tanusitas');
  const span = tanusitas?.parentElement?.querySelector('span');
  if (span) {
    span.innerHTML = 'Kijelentem, hogy a meghívott <strong>valódi személy</strong>, és tudomásom szerint <strong>még nem '
      + 'csatlakozott</strong> ehhez a koinohoz.';
  }
  const info = document.getElementById('meghivo-info');
  if (info) info.textContent = '';
  const letrehozas = document.querySelector('.meghivo-modal__letrehozas');
  const akadaly = await meghivasAkadalya();
  if (akadaly && letrehozas && !letrehozas.querySelector('.koino-meghivo-akadaly')) {
    const p = document.createElement('p');
    p.className = 'koino-meghivo-akadaly';
    p.setAttribute('role', 'status');
    p.textContent = '⚠ ' + akadaly;
    letrehozas.prepend(p);
    // ⚠️ csak a három vezérlő — az ⓘ jelek (a MutationObserver rakja ki őket) nyithatók maradnak
    for (const id of ['meghivo-nev', 'meghivo-tanusitas', 'meghivo-uj-gomb']) {
      const el = document.getElementById(id);
      if (el) el.disabled = true;
    }
  }
  console.log('MeghivoModal.init (koinos többlet) - VÉGE', { akadaly: !!akadaly });
  return ertek;
});

/**
 * ⭐ (2026-12-05 — az új teszt koino előtt, Csaba képernyőképe): MIÉRT NEM LEHET MOST MEGHÍVNI — a program csak tagtól fogad el
 * meghívót (`koino.js` `meghivoKiadasa`: „Meghívni csak tag tud — te még nem vagy (ellenőrzött) tag ebben a koinoban”). Eddig ezt az
 * ablak csak az „Új meghívó létrehozása” megnyomása után mondta, és egy koino nélküli készüléken is „ebben a koinoban”-t írt — mintha
 * lenne koino. Most előre: a készülék nem ismer koinot (a tér üres — mint az `elsoMegnyitas`-nál), vagy ebben a koinoban nem vagyok
 * tag (a `profil` válasza — ugyanaz a `tagE`, amit a meghívó kiadása néz).
 * @returns {Promise<string|null>} a figyelmeztetés szövege; null, ha tag vagyok (vagy a kérdés nem sikerült — akkor a program mondja ki)
 */
async function meghivasAkadalya() {
  console.log('meghivasAkadalya - KEZDÉS');
  let ter = null;
  try { ter = await apiGet('ter'); } catch { return null; }
  if (!(ter?.kartyak ?? []).length) {
    return 'Ezen a készüléken még nincs koino — meghívni egy koino tagja tud. Indíts egyet a téren, a menüben (☰ — „🌱 Új koino…”), '
      + 'vagy ha meghívtak, csatlakozz („🔗 Csatlakozás egy koinohoz…”, ugyanott).';
  }
  let profil = null;
  try { profil = await apiGet('profil'); } catch { return null; }
  if (profil?.tag !== false) return null;
  console.log('meghivasAkadalya - VÉGE', { belepve: !!profil.belepve });
  return 'Ebben a koinoban még nem vagy (ellenőrzött) tag — meghívni csak tag tud.' + (profil.belepve
    ? ' A meghívód gépe a következő cserénél magától meghív.' : '');   // (a feltétele — az ő gépén is fusson — az ⓘ-ben; D129 13. (B) — Csaba, 2026-12-06: a tipp az ⓘ-ben)
}

// a 📱 a meghívottnak küldendő EGÉSZ sort másolja (a listában a rövid kód látszik, mint a prototípusban), mellette a 💻 a windowsosat
// ⭐ (Csaba, 2026-12-06: „a linuxos ikon, nem konzisztens a windowsos ikonnal”): a két ikon a KÉSZÜLÉKET mondja — 📱 a telefon
// (Termux), 💻 a Windowsos gép (a prototípus másoló 📋-ja helyett; operációsrendszer-ikon a karakterkészletben nincs)
// (a prototípus másolója a gomb szövegét visszaállítja, így egy második gomb ugyanazzal az osztállyal is jól jár), és a lejárt
// meghívó felirata (a prototípusban nincs lejárat)
koruleIr('_elemHtml', function (h, meghivo) {
  if (typeof h !== 'string') return h;
  let ki = h;
  if (meghivo?.szoveg) {
    ki = ki.replace('class="meghivo-modal__masol" data-kod="' + meghivo.kod + '" title="Kód másolása">📋</button>',
      'class="meghivo-modal__masol" data-kod="' + html(meghivo.szoveg) + '" title="A meghívó másolása telefonra — a Termuxba (egy sor: '
      + 'küldd el a meghívottnak)">📱</button>'
      + (meghivo.windowsSzoveg ? '<button type="button" class="meghivo-modal__masol" data-kod="' + html(meghivo.windowsSzoveg)
        + '" title="A meghívó másolása Windowsra — a PowerShellbe vagy a parancssorba (egy sor: küldd el a meghívottnak)">💻</button>'
        : ''));
  }
  if (meghivo?.statusz === 'Lejart') {
    ki = ki.replace('meghivo-modal__statusz--aktiv">Lejart', 'meghivo-modal__statusz--visszavont">Lejárt');
  }
  // ⭐ M8 / B5 (a): a belépés állása — jelentkezett-e a belépő a meghívó rekeszében (és hány kopogás azóta), vagy igazolta-e már
  // (a prototípus felirata az igazoltra is „Felhasznált”)
  const allas = belepesAllasa(meghivo?.koinoBelepes);
  if (allas) ki = ki.replace('<span class="meghivo-modal__akciok">', allas + '<span class="meghivo-modal__akciok">');
  return ki;
});

/** ⭐ M8 / B5 (a): a meghívó sorának koinos többlete — a belépés állása (null, ha nincs mit mondani). */
function belepesAllasa(b) {
  if (!b) return null;
  // ⭐ (2026-12-10 — Csaba: Éva Lea meghívóját kapta): egy MÁSIK belépő is ezzel a (már nem élő) meghívóval próbálkozott — eddig néma volt
  if (b.masokProbaltak) {
    return '<span class="koino-meghivo-allas koino-meghivo-allas--var">⚠ ' + Number(b.masokProbaltak) + ' másik belépő is ezzel a '
      + 'meghívóval próbálkozott — küldj neki SAJÁT meghívót</span>';
  }
  if (b.allapot === 'igazolt') {
    return '<span class="koino-meghivo-allas">✔ igazolta a meghívót — befogadom (a belépése még úton van)</span>';
  }
  if (b.allapot !== 'aktiv') return null;
  if (!Number.isFinite(b.jelentkezett)) {
    return '<span class="koino-meghivo-allas koino-meghivo-allas--var">még nem jelentkezett</span>';
  }
  const ora = new Date(b.jelentkezett).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
  return '<span class="koino-meghivo-allas">📡 jelentkezett (' + html(ora) + ') — kopogok rá: ' + Number(b.kopogas ?? 0)
    + ' próbálkozás</span>';
}

/** A „Meghívóim” ablak — a prototípusé. */
export async function meghivoimMegnyitasa() {
  console.log('meghivoimMegnyitasa - KEZDÉS');
  const modal = new MeghivoModal(MODAL_KONTENER);
  await modal.init();
  await modal.megnyitas();
  console.log('meghivoimMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// 📝 A PROFIL-ŰRLAP (a regisztrációs űrlap kinézetével)
// ===================================

const PROFIL_MEZOK = [
  { kulcs: 'nev', cimke: 'Teljes név', autocomplete: 'name' },
  { kulcs: 'becenev', cimke: 'Becenév', autocomplete: 'nickname' },
  { kulcs: 'orszag', cimke: 'Ország', autocomplete: 'country-name' },
  { kulcs: 'regio', cimke: 'Régió / Megye', autocomplete: 'address-level1' },
  { kulcs: 'telepules', cimke: 'Település', autocomplete: 'address-level2' }
];

/**
 * A profil-űrlap: a meglévő profilom (ha van), különben az előtöltés (a meghívó által beírt név); a koino kötelező mezői
 * csillaggal. Az első megnyitáskor „Most kihagyom” is (a lap ezt koinonként megjegyzi).
 * @param {{elso?: boolean, koino?: string|null}} [b]
 */
export async function profilUrlapMegnyitasa({ elso = false, koino = null } = {}) {
  console.log('profilUrlapMegnyitasa - KEZDÉS', { elso });
  let allapot;
  try { allapot = await apiGet('profil'); } catch { allapot = null; }
  if (!allapot?.belepve) return null;
  const ertekek = { ...(allapot.mezok ?? {}) };
  if (!ertekek.nev && allapot.elotoltes?.nev) ertekek.nev = allapot.elotoltes.nev;
  const kotelezo = new Set(allapot.kotelezo ?? []);

  const tartalom = document.createElement('div');
  // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): az első megnyitás köszöntése marad; hogy mire jó és kötelező-e, az ablak címénél az ⓘ mondja el
  tartalom.innerHTML = (elso ? '<p class="koino-profil__leiras">Üdv a koinoban!</p>' : '')
    + '<div class="regisztracio-form__altalanos-hiba" role="alert"></div>'
    + '<form class="regisztracio-form koino-profil" novalidate>'
    + PROFIL_MEZOK.map((m) => '<div class="form-mezo"><input class="form-mezo__bemenet" type="text" name="' + m.kulcs + '" '
      + 'placeholder="' + html(m.cimke + (kotelezo.has(m.kulcs) ? ' *' : '')) + '" aria-label="' + html(m.cimke) + '" autocomplete="'
      + m.autocomplete + '" maxlength="120" value="' + html(ertekek[m.kulcs] ?? '') + '"></div>').join('')
    + (kotelezo.size ? '<p class="koino-profil__leiras">* a koino ezeket kéri.</p>' : '')
    + '<button type="submit" class="btn-regisztracio">Mentés</button></form>';

  const modal = new Modal(MODAL_KONTENER, {
    cim: elso ? '📝 Az adataid' : '⚙️ eember beállítások — az adataid',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: elso ? 'Most kihagyom' : 'Bezárás', tipus: 'masodlagos', akcio: () => {
      if (elso && koino) { try { localStorage.setItem(KIHAGYVA + koino, '1'); } catch { /* a tároló nem elérhető */ } }
      modal.bezaras();
    } }]
  });
  const hiba = tartalom.querySelector('.regisztracio-form__altalanos-hiba');
  tartalom.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const mezok = {};
    for (const m of PROFIL_MEZOK) mezok[m.kulcs] = tartalom.querySelector('input[name="' + m.kulcs + '"]')?.value.trim() ?? '';
    const gomb = tartalom.querySelector('button[type="submit"]');
    gomb.disabled = true;
    hiba.textContent = '';
    try {
      await apiPost('profil', { mezok });
      // az alsó sáv a becenevet mutatja — a mentés után azonnal frissüljön (`alsoSav.js`)
      document.dispatchEvent(new CustomEvent('koino:profilValtozas'));
      modal.bezaras();
    } catch (h) {
      hiba.textContent = h.message ?? 'A mentés nem sikerült.';
      gomb.disabled = false;
    }
  });
  await modal.init();
  modal.megnyitas();
  console.log('profilUrlapMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// ⏳ A BELÉPŐ VÁRAKOZÁSA és AZ ELSŐ MEGNYITÁS
// ===================================

/** ⭐ D122: a belépő várakozása — a meghívó gépe a következő cserénél magától meghív. @returns {string} HTML */
export function varakozasHtml(t) {
  if (!t?.horgony) return '<p class="koino-meghivas__leiras">Még nincs belépésed ebben a koinoban.</p>';
  if (t.tag) return '<p class="koino-meghivas__tag">✅ Tag vagy ebben a koinoban — a meghívásod megérkezett.</p>';
  // ⭐ (D129 13. (B) — Csaba, 2026-12-06: a tipp az ⓘ-ben): a feltétel (az ő gépén is fusson) és a frissülés az ⓘ-ben
  return '<p class="koino-meghivas__leiras">⏳ A meghívód gépe a következő cserénél magától meghív.</p>';
}

/**
 * ⭐⭐ D122: AZ ELSŐ MEGNYITÁS — ha a készülék még egy koinot sem ismer: a csatlakozás ablaka („Meghívtak? illeszd be”); ha a
 * mostani koinoba beléptem, de még nincs profilom, és nem hagytam ki: a profil-űrlap. ⭐⭐ D128 (⑤ — a terep lelete): csak a kezelő
 * készülékemen (`kezelo`) — egy felvett készülék nem tudhatja biztosan, hogy a kezelőn van-e már profilom (a csere később hozza);
 * ott a menüből adható meg.
 * @param {{csatlakozas: Function}} b - a csatlakozás ablakának megnyitója (a `koinoCsatlakozas.js`-ből — körkörös import nélkül)
 */
export async function elsoMegnyitas({ csatlakozas }) {
  try {
    const ter = await apiGet('ter');
    // ⭐ (2026-12-05): az üres készülék — a csatlakozás ablaka az új koino útját is mondja (aki maga indít, annak nincs meghívója)
    if (!(ter?.kartyak ?? []).length) { await csatlakozas({ uresKeszulek: true }); return; }
    const en = await apiGet('en');
    const allapot = await apiGet('profil');
    let kihagyva = false;
    try { kihagyva = localStorage.getItem(KIHAGYVA + en?.koino) === '1'; } catch { /* a tároló nem elérhető */ }
    if (allapot?.belepve && allapot.kezelo && allapot.mezok === null && !kihagyva) await profilUrlapMegnyitasa({ elso: true, koino: en?.koino });
  } catch (hiba) {
    console.warn('elsoMegnyitas - nem sikerült', { ok: hiba.message });
  }
}
