// felulet/js/koinoKartya.js

// Felelősség: ⭐⭐ D138 ③ A KOINÓ-KÁRTYA — a tér egy koinója a pakli kártyáinak alakjában, és a két saját ablaka.
//
// Csaba (2026-12-13): *„nem tetszik, hogy a fő tér stílusa elüt a többi nézettől. minden opciónak, hamburger menüben kéne lennie, és a
// koino-knak is kártyáknak kéne lenniük, saját hamburger ikonnal, fejléccel body-val”*. Eddig a tér egyszerű dobozokat rajzolt (a lap
// egyetlen nem örökölt kártya-stílusával); most a koino is KÁRTYA — az örökölt `Kartya`-ból származtatva, ahogy a gondolat-kártya is
// (a prototípus kártyája bájtra változatlan, a sablonja és a stílusa ugyanaz):
//   · a FEJLÉC: a koino neve, alatta balra a ☰, jobbra két sor jel — az első a számok (tag · nem ellenőrizhető · belépő · esemény), a
//     második a létrehozás napja, az őrjárat jele (fut-e — ez fontos: ha nem fut, a készülék magától nem cserél) és az állás;
//   · a TÖRZS: a koino leírása, ha van (mint a gondolatnál a szöveg — itt mindig látszik, nem csak kiválasztva);
//   · RÁKATTINTVA BELÉPSZ (a belépés nem bejelentkezés: csak annyi, melyik koinót mutatja a lap) — a ☰-ból jövő kattintás nem;
//   · a ☰ pontjait a tér adja (`terNezet.js` — a koino egészére vonatkozók, D138 2. és 3.).
// A két ablak: „ℹ️ Részletek…” (a számok, az idők, a családfa — a régi doboz tartalma) és „🛰 Az őrjárat…” (az állása; ha nem fut, a
// parancs a másoló gombbal).
//
// ⚠️ A lap itt sem számol: minden szám és jel a programtól jön (`GET /api/ter` — `js/allapot/ter.js`); ami hiányzik, azt kimondjuk (D19).
//
// Használja: `terNezet.js`.

import Kartya from './components/kartya/Kartya.js';
import Modal from './components/modals/Modal.js';
import { orjaratHtml, masoloGombok, csatlakozasMegnyitasa } from './koinoCsatlakozas.js';

const MODAL_KONTENER = 'modal-kontener';
const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const datumSzoveg = (ido) => new Date(ido).toLocaleDateString('hu-HU');
const idoSzoveg = (ido) => new Date(ido).toLocaleString('hu-HU');

// ===================================
// A KÁRTYA
// ===================================

export class KoinoKartya extends Kartya {

  /**
   * @param {Object} koino - a tér egy kártyája (`GET /api/ter` — `kartyak[]`)
   * @param {{aktiv: boolean, belepes: Function, menuOpciok: Function}} b - itt vagyunk-e; a belépés (a kártyára kattintva); a ☰
   *   pontjai (a tér adja)
   */
  constructor(koino, { aktiv = false, belepes = null, menuOpciok = null } = {}) {
    // Az örökölt kártya „entitást” vár: az azonosítójából lesz a ☰ tartójának egyedi neve — a koinóé előtaggal, hogy egy gondolat-
    // kártyáéval ne ütközhessen. A kiválasztás-visszahívás üres: a kattintást a kártya maga figyeli (lent), mert a ☰-ból jövőt ki
    // kell hagynia (az örökölt kártya ezt nem tudja — a pakliban a ☰ nyitása úgyis kiválaszt).
    super({ entitasId: 'koino-' + koino.azonosito, entitasTipus: 'Koino', adatok: { cim: koino.nev ?? '' } }, false, null,
      () => (typeof menuOpciok === 'function' ? menuOpciok(koino) : []), null);
    console.log('KoinoKartya.constructor - KEZDÉS', { koino: koino.azonosito, aktiv });
    this.koino = koino;
    this.aktiv = aktiv;
    this.belepes = belepes;
    console.log('KoinoKartya.constructor - VÉGE');
  }

  async init() {
    console.log('KoinoKartya.init - KEZDÉS', { koino: this.koino.azonosito });
    const elem = await super.init();
    if (!elem) return null;
    elem.classList.add('koino-ter-kartya');
    if (this.aktiv) elem.classList.add('koino-ter-kartya--aktiv');
    elem.dataset.koino = this.koino.azonosito;
    elem.setAttribute('aria-label', 'Koino: ' + (this.koino.nev ?? 'nem ismerem a születését'));
    // ----- A TÖRZS: a leírás (mindig, ha van) -----
    if (this.koino.leiras && this.bodyElem) {
      this.bodyElem.removeAttribute('hidden');
      this._bodyFeltoltese(this.bodyElem);
    }
    // ----- A KATTINTÁS: belépés — de a ☰ (a gombja, a panelje, a háttere) kattintása nem -----
    elem.addEventListener('click', (e) => {
      if (e.target.closest('.pakli-kartya__hamburger-kontener')) return;
      if (typeof this.belepes === 'function') this.belepes();
    });
    console.log('KoinoKartya.init - VÉGE', { koino: this.koino.azonosito });
    return elem;
  }

  // ----- A SZÁMOK (az ikon-terület 1. sora — a pakli kártyáinál a tudatpontok helye) -----
  _kozosTudatpontSorFeltoltese(ikonSav) {
    const k = this.koino;
    const sor = document.createElement('div');
    sor.className = 'pakli-kartya__ikon-sor koino-ter-kartya__szamok';
    sor.appendChild(this._ikonElem('👥', k.tagok, 'Tagok'));
    if (k.nemEllenorizhetok > 0) sor.appendChild(this._ikonElem('❓', k.nemEllenorizhetok, 'Nem ellenőrizhető'));
    sor.appendChild(this._ikonElem('🚪', k.belepok, 'Belépők'));
    sor.appendChild(this._ikonElem('🧾', k.esemenyek, 'Események ezen a készüléken'));
    ikonSav.appendChild(sor);
  }

  // ----- A NÉV ÉS A MÁSODIK SOR: a létrehozás, az őrjárat, az állás -----
  _fejlecFeltoltese(cimSav, masodikSor) {
    console.log('KoinoKartya._fejlecFeltoltese - KEZDÉS', { koino: this.koino.azonosito });
    const k = this.koino;
    // ⚠️ A NÉV HIÁNYOZHAT (D19): ha a koino eseményeit fájlból hoztam be, a gondolatait ismerhetem, a születését nem — nem találunk ki.
    const nev = document.createElement('span');
    nev.className = 'koino-ter-kartya__nev' + (k.nev ? '' : ' koino-ter-kartya__nev--ismeretlen');
    nev.textContent = k.nev ?? 'Nem ismerem a születését';
    cimSav.appendChild(nev);

    masodikSor.classList.add('koino-ter-kartya__jelek');
    // a létrehozás napja (a szerző órája — a pontos időt a Részletek mondja)
    if (k.letrehozva) {
      const d = document.createElement('span');
      d.className = 'pakli-kartya__datum koino-ter-kartya__datum';
      d.textContent = '📅 ' + datumSzoveg(k.letrehozva);
      d.title = 'Létrehozva: ' + datumSzoveg(k.letrehozva);
      masodikSor.appendChild(d);
    }
    // az őrjárat jele
    if (k.orjarat) {
      const o = document.createElement('span');
      const fut = !!k.orjarat.fut;
      o.className = 'koino-ter-kartya__orjarat koino-ter-kartya__orjarat--' + (fut ? 'fut' : k.orjarat.feluletInditja ? 'indul' : 'nem');
      o.textContent = fut ? '↻ cserél' : k.orjarat.feluletInditja ? '⏳ indul' : '⚠ nem cserél';
      o.title = fut ? 'Az őrjárata fut' : k.orjarat.feluletInditja ? 'Az őrjáratát a felület elindítja' : 'Nem fut őrjárata ezen a készüléken';
      masodikSor.appendChild(o);
    }
    // az állás: itt vagy / tag vagy / miért nem
    const a = document.createElement('span');
    a.className = 'koino-ter-kartya__allas';
    a.textContent = this.aktiv ? '📍 itt vagy' : k.enTagVagyok ? '✔ tag vagy' : '· ' + (k.miert ?? '');
    masodikSor.appendChild(a);
    console.log('KoinoKartya._fejlecFeltoltese - VÉGE');
  }

  // ----- A TÖRZS: a leírás -----
  _bodyFeltoltese(body) {
    body.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'koino-ter-kartya__leiras';
    p.textContent = this.koino.leiras ?? '';
    body.appendChild(p);
  }
}

// ===================================
// ℹ️ A RÉSZLETEK — a számok, az idők, a családfa
// ===================================

/**
 * Egy koino részletei (a ☰ „ℹ️ Részletek…” pontja).
 * @param {Object} koino - a tér kártyája
 * @param {{aktiv?: string|null, belepes?: Function, utana?: Function}} [b] - melyik koinoban vagyunk; a belépés egy családtagba; a
 *   csatlakozás után (a tér frissítése)
 */
export async function koinoReszleteiMegnyitasa(koino, { aktiv = null, belepes = null, utana = null } = {}) {
  console.log('koinoReszleteiMegnyitasa - KEZDÉS', { koino: koino.azonosito });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-ter-reszletek';
  const modal = new Modal(MODAL_KONTENER, {
    cim: 'ℹ️ Részletek — ' + (koino.nev ?? 'egy koino'),   // az ⓘ az elejéről ismeri fel (`koinoMagyarazat.js`)
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });

  // ----- A SZÁMOK — a létszám SÚLYA: tag · nem ellenőrizhető · belépő (a különbségük maga a súly), és az események -----
  const szam = (n, cimke) => '<li><strong>' + html(String(n ?? 0)) + '</strong> ' + html(cimke) + '</li>';
  let h = '<ul class="koino-ter-reszletek__szamok">' + szam(koino.tagok, 'tag') + szam(koino.nemEllenorizhetok, 'nem ellenőrizhető')
    + szam(koino.belepok, 'belépő') + szam(koino.esemenyek, 'esemény ezen a készüléken') + '</ul>';
  // ----- AZ IDŐ — a létrehozás a szerző ÁLLÍTÁSA; az „először láttam” a saját megfigyelésem -----
  h += '<p class="koino-ter-reszletek__ido">' + (koino.letrehozva
    ? 'Létrehozva: ' + html(idoSzoveg(koino.letrehozva)) + ' (a szerző órája)' : 'A létrehozás idejét nem ismerem')
    + (koino.eloszorLattam ? ' · először láttam: ' + html(idoSzoveg(koino.eloszorLattam)) : '') + '</p>';
  h += '<p class="koino-ter-reszletek__allas">' + (koino.azonosito === aktiv ? '📍 Itt vagy. ' : '')
    + html(koino.enTagVagyok ? '✔ Tag vagy.' : '· ' + (koino.miert ?? '')) + '</p>';

  // ----- ⭐⭐ D118 (⑥): A CSALÁDFA — a szülő, a gyermekek, a bekapcsolódásaim (a régi doboz `_csalad`-ja) -----
  const nevGomb = (k) => {
    if (k.ismert) {
      const itt = k.azonosito === aktiv;
      return '<button type="button" class="koino-ter-reszletek__csalad-nev" data-belepes="' + html(k.azonosito) + '"'
        + (itt ? ' disabled title="itt vagy"' : ' title="Belépek ide"') + '>' + html(k.nev ?? 'nem ismerem a születését') + '</button>';
    }
    // ⚠️ A hiány megnevezve, nem kitalálva (D19)
    return '<span class="koino-ter-reszletek__csalad-nev koino-ter-reszletek__csalad-nev--ismeretlen">'
      + html(k.kartyarol ? (k.nev ?? k.azonosito.slice(0, 8) + '…') + ' (a koino-verzió kártyájáról — a tára még nincs ezen a készüléken)'
        : 'ezen a készüléken nem ismert (' + k.azonosito.slice(0, 8) + '…)') + '</span>'
      + (k.kartyarol ? ' <button type="button" class="koino-ter-reszletek__csatlakozom" data-csatlakozom="' + html(k.azonosito) + '"'
        + ' data-nev="' + html(k.nev ?? '') + '">Csatlakozom…</button>' : '');
  };
  const sorok = [];
  if (koino.szulo) sorok.push('↑ a szülője: ' + nevGomb({ azonosito: koino.szulo, nev: koino.szuloNev, ismert: koino.szuloIsmert }));
  if (koino.gyermekek?.length) {
    sorok.push('↓ a gyermekei: ' + koino.gyermekek.map((g) => nevGomb({ ...g, ismert: !g.kartyarol })).join(', '));
  }
  if (koino.enBekapcsolodtam) sorok.push('🌿 ide bekapcsolódtál (a szülőben is megmaradtál)');
  for (const gy of koino.bekapcsolodtam ?? []) {
    const g = koino.gyermekek?.find((x) => x.azonosito === gy);
    sorok.push('🌿 innen ide is bekapcsolódtál: ' + html(g?.nev ?? gy.slice(0, 8) + '…'));
  }
  if (sorok.length) h += '<div class="koino-ter-reszletek__csalad">' + sorok.map((s) => '<p class="koino-ter-reszletek__csalad-sor">' + s + '</p>').join('') + '</div>';
  tartalom.innerHTML = h;

  tartalom.addEventListener('click', async (e) => {
    const be = e.target.closest('button[data-belepes]');
    if (be && typeof belepes === 'function') {
      modal.bezaras();
      await belepes(be.dataset.belepes);
      return;
    }
    const cs = e.target.closest('button[data-csatlakozom]');
    if (cs) {
      // ⭐ D119 (⑥): egy kattintás — a születése a kártyából a tárába, és a családod őrjárata felveszi (gépelés nélkül)
      modal.bezaras();
      await csatlakozasMegnyitasa({ koino: cs.dataset.csatlakozom, nev: cs.dataset.nev || null, utana });
    }
  });
  await modal.init();
  modal.megnyitas();
  console.log('koinoReszleteiMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// 🛰 AZ ŐRJÁRAT — fut-e, és ha nem, a parancs
// ===================================

/**
 * Egy koino őrjárata (a ☰ „🛰 Az őrjárat…” pontja) — ⭐ D119 (⑥), CS5 (A): a lap nem indítja, de kimondja, és a parancs másolható.
 * @param {Object} koino - a tér kártyája
 */
export async function koinoOrjarataMegnyitasa(koino) {
  console.log('koinoOrjarataMegnyitasa - KEZDÉS', { koino: koino.azonosito });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-ter-orjarat';
  tartalom.innerHTML = koino.orjarat ? orjaratHtml(koino.orjarat)
    : '<p class="koino-megjegyzes">Az őrjárat állását most nem tudom.</p>';
  masoloGombok(tartalom);
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🛰 Az őrjárat — ' + (koino.nev ?? 'egy koino'),   // az ⓘ az elejéről ismeri fel
    meret: 'szuk',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  await modal.init();
  modal.megnyitas();
  console.log('koinoOrjarataMegnyitasa - VÉGE');
  return modal;
}
