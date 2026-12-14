// felulet/js/koinoFelderites.js

// Felelősség: ⭐⭐ A FELDERÍTÉS A FELÜLETEN (D108/1, D112 ⑤ — F5 (A)) — koinos többlet, a prototípusban nincs ilyen:
//   · a kártya menüjében egy „📷 Felderítés…” pont (a kártya bővítési pontján — `extraMenuOpciok` —, a prototípus kártyája
//     bájtra változatlan), ami a beállító ablakot nyitja: hány csomópont (K), milyen mélyen, a törzzsel-e, hány MB-ig;
//   · a fő menüben a „📷 Felderítések” ablak: a felderítések állása (fut / kész / megállt / elakadt), újrafelderítés, törlés —
//     amíg nyitva van, öt másodpercenként újrakérdez — ⭐ D138 ①: de csak a változást rajzolja (lent, a „pislantás”). ⭐⭐ D138 ④ óta a
//     két pont a koinó-kártya ☰-jában áll (a téren, és ⑤ óta az alsó sáv koino-nevéből is); ⑤: amíg egy felderítés fut, az alsó sáv
//     kiírja (`alsoSav.js` — a kattintása ezt az ablakot nyitja); az indítás és az „Újra”/„Törlés” után jelzünk neki
//     (`koino:felderitesValtozas`), hogy ne a következő kérdésig várjon.
//
// ⭐ A lap csak rajzol (7. szabály): a felderítést a program végzi (az őrjárat — `koino.js` `felderitesKor`), a beállítások
// határait is a program szabja (`felderites.js`); a lap a kapu útvonalain kérdez (`/api/felderitesek`, `/api/felderites`,
// `/api/felderites/torol`). ⚠️ A pillanatkép nem frissül és értesítést nem ad — ezt az ablak ki is mondja: a követés eszköze
// a tudatpont.
//
// Használja: `index.html` (egyszer betölti — a kártya bővítése a modul betöltésekor történik), `terNezet.js` (a koinó-kártya ☰-ja),
// `alsoSav.js` (a sáv felderítés-jele).

import Kartya from './components/kartya/Kartya.js';
import Modal from './components/modals/Modal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';

const MODAL_KONTENER = 'modal-kontener';
const ALLAPOT_NEVE = { fut: 'fut', kesz: 'kész', keret: 'megállt (elérte a méretét)', elakadt: 'elakadt', megallitva: 'megállítva' };

// A méret: 1 MB alatt KB-ban (különben egy kis pillanatkép „0 MB”-nak látszana — a böngészős próba mutatta).
const meretSzoveg = (bajt) => (bajt < 1024 * 1024
  ? (bajt / 1024).toLocaleString('hu-HU', { maximumFractionDigits: 1 }) + ' KB'
  : (bajt / (1024 * 1024)).toLocaleString('hu-HU', { maximumFractionDigits: 1 }) + ' MB');
const napja = (ido) => {
  const nap = Math.floor((Date.now() - ido) / (24 * 3600 * 1000));
  return nap <= 0 ? 'ma' : nap + ' napja';
};
const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ===================================
// A KÁRTYA MENÜJE — „📷 Felderítés…” (a kártya bővítési pontján)
// ===================================
//
// A prototípus kártyája az `init()`-ben olvassa az `extraMenuOpciok`-at (a nézetek így adnak pontot a menühöz — a Síkidom is
// így teszi); itt minden kártya kapja, amelyiknek van modál-konténere (az ismeretlen alap-kártyának nincs).
const eredetiInit = Kartya.prototype.init;
Kartya.prototype.init = function (...ervek) {
  const az = this.entitas?.entitasId ?? this.entitas?._id ?? null;
  if (this.modalKontenerAzon && typeof az === 'string' && /^[A-Za-z0-9_-]{43}$/.test(az)
    && !(this.extraMenuOpciok ?? []).some((o) => o?.koinoFelderites)) {
    this.extraMenuOpciok = [...(this.extraMenuOpciok ?? []), {
      ikon: '📷',
      felirat: 'Felderítés…',
      koinoFelderites: true,
      akcio: () => felderitesInditasa({ ag: az, cim: this.entitas?.adatok?.cim ?? this.entitas?.adatok?.nev ?? '' })
    }];
  }
  return eredetiInit.apply(this, ervek);
};

// ===================================
// A BEÁLLÍTÓ ABLAK — egy ág felderítésének indítása
// ===================================

/**
 * A felderítés beállítása és indítása egy ágra (a kártya menüjéből; `ag: 'gyoker'` az egész koino).
 * @param {{ag: string, cim?: string}} b
 */
export async function felderitesInditasa({ ag, cim = '' }) {
  console.log('felderitesInditasa - KEZDÉS', { ag });
  let beall = { alap: { k: 200, mb: 20 }, hatar: { k: 2000, melyseg: 64, mb: 500 } };
  try { beall = await apiGet('felderitesek') ?? beall; } catch { /* az alapértékekkel */ }
  const alap = beall.alap ?? { k: 200, mb: 20 };
  const hatar = beall.hatar ?? { k: 2000, melyseg: 64, mb: 500 };
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-felderites';
  tartalom.innerHTML = `
    <p class="koino-felderites__cim">📷 ${ag === 'gyoker' ? 'Az egész koino' : html(cim || 'Ez az ág')}</p>
    <label class="koino-felderites__mezo">Hány csomópont (a legfontosabbak)
      <input type="number" id="koino-felderites-k" min="1" max="${hatar.k}" value="${alap.k}"></label>
    <label class="koino-felderites__mezo">Legfeljebb hány szint mélyen
      <input type="number" id="koino-felderites-melyseg" min="0" max="${hatar.melyseg}" placeholder="nincs korlát"></label>
    <label class="koino-felderites__mezo koino-felderites__mezo--jelolo">
      <input type="checkbox" id="koino-felderites-torzs"> a szöveg és a fájlok is (a törzs — több adat, lassabb)</label>
    <label class="koino-felderites__mezo">Legfeljebb ennyi MB
      <input type="number" id="koino-felderites-mb" min="1" max="${hatar.mb}" value="${alap.mb}"></label>`;
  const modal = new Modal(MODAL_KONTENER, {
    cim: 'Felderítés',
    meret: 'szuk',
    tartalom,
    gombok: [
      { felirat: 'Mégse', tipus: 'masodlagos', akcio: () => modal.bezaras() },
      {
        felirat: 'Felderítés indítása',
        tipus: 'elsodleges',
        azonosito: 'koino-felderites-indit',
        akcio: async () => {
          const szam = (id) => { const v = parseInt(document.getElementById(id)?.value, 10); return Number.isInteger(v) ? v : undefined; };
          modal.hibaTisztitasa();
          modal.betoltesBeallitasa(true);
          try {
            await apiPost('felderites', { ag, k: szam('koino-felderites-k'), melyseg: szam('koino-felderites-melyseg'),
              torzs: document.getElementById('koino-felderites-torzs')?.checked === true, mb: szam('koino-felderites-mb') });
            // ⭐⭐ D138 ⑤: az alsó sáv jele azonnal (nem a következő 10 másodperces kérdéskor — `alsoSav.js`)
            document.dispatchEvent(new CustomEvent('koino:felderitesValtozas'));
            modal.betoltesBeallitasa(false);
            modal.bezaras();
            await felderitesekMegnyitasa();
          } catch (hiba) {
            modal.betoltesBeallitasa(false);
            modal.hibaBeallitasa(hiba.message ?? 'A felderítés nem indult el.');
          }
        }
      }
    ]
  });
  await modal.init();
  modal.megnyitas();
  console.log('felderitesInditasa - VÉGE');
  return modal;
}

// ===================================
// A FELDERÍTÉSEK ABLAKA — az állás, újra, törlés (a fő menüből)
// ===================================

/**
 * Egy sor VÁLTOZÓ részei (a gombok soha nem változnak): az állapota (a keret színe), a címe és az állás szövege.
 * @returns {{allapot: string, cim: string, allas: string}} — a `cim` és az `allas` kész HTML
 */
function sorReszei(f) {
  const cim = f.ag === 'gyoker' ? 'Az egész koino' : (f.agCim ? html(f.agCim) : html(f.ag.slice(0, 12)) + '…');
  const fazis = f.allapot === 'fut' && f.torzs ? (f.fazis === 'torzs'
    ? ' — a törzs: ' + (f.torzsHianyzik ?? '?') + ' csomópontnak hiányzik' : ' — a fejlécek') : '';
  // ⭐ D116: az ág teljes mérete a tartója szerint (a program jegyzi — `felderitesAllasa`); ha nem tudjuk, nem írjuk ki.
  const osszes = Number.isSafeInteger(f.agOsszes)
    ? ' · az ágban ' + (f.agOsszesLegalabb ? 'legalább ' : '') + f.agOsszes.toLocaleString('hu-HU') + ' entitás' : '';
  return {
    allapot: html(f.allapot),
    cim: '📷 ' + cim,
    allas: `${html(ALLAPOT_NEVE[f.allapot] ?? f.allapot)}${html(fazis)} ·
        ${f.latszik}/${f.k} csomópont${html(osszes)} · ${meretSzoveg(f.bajt)} / ${f.mb} MB · ${f.kerelmek} kérés · ${napja(f.kezdet)}
        ${f.ok ? '<br><span class="koino-felderites-sor__ok">' + html(f.ok) + '</span>' : ''}`
  };
}

// ⭐⭐ D138 ①: az állás szövege egy SAJÁT részben (`__allas-szoveg`) áll, és a frissítés csak azt írja át — az állás ⓘ-je (a
// `koinoMagyarazat.js` az állás VÉGÉRE teszi) ezen kívül, utána áll, így a helyén marad.
function felderitesSora(f) {
  const r = sorReszei(f);
  return `
    <div class="koino-felderites-sor koino-felderites-sor--${r.allapot}" data-az="${html(f.az)}">
      <div class="koino-felderites-sor__cim">${r.cim}</div>
      <div class="koino-felderites-sor__allas"><span class="koino-felderites-sor__allas-szoveg">${r.allas}</span></div>
      <div class="koino-felderites-sor__gombok">
        <button type="button" class="koino-felderites-sor__gomb" data-muvelet="ujra">Újra</button>
        <button type="button" class="koino-felderites-sor__gomb koino-felderites-sor__gomb--torol" data-muvelet="torol">Törlés</button>
      </div>
    </div>`;
}

/**
 * A felderítések ablaka — amíg nyitva van, öt másodpercenként újrakérdez, de CSAK A VÁLTOZÁST rajzolja (D138 ①).
 *
 * ⛔ (Csaba, 2026-12-13: a szerdai „pislantás” kb. 5 másodpercenként — *„szerintem ez lessz”*): eddig minden kérdés az egész
 * tartalmat kicserélte (`innerHTML`). Az első sor három ⓘ-je (az állás, az „Újra”, a „Törlés”) ilyenkor eltűnt, és az ⓘ figyelője
 * (`MutationObserver` — `koinoMagyarazat.js`) 30 ms múlva rakta vissza: a böngésző közben nélkülük rajzolt, a sor szövege odébb
 * ugrott és vissza. Most:
 *   · ha semmi nem változott, semmi nem íródik;
 *   · ha ugyanazok a sorok, ugyanabban a sorrendben (egy futó felderítés: csak a számai nőnek), a sor a HELYÉN frissül — az
 *     állapota (a keret színe), a címe és az állás szövege, és csak az, ami változott; a gombok és az ⓘ-k maradnak;
 *   · újraépítés csak akkor, ha sor jött, ment, vagy a sorrend változott (egy kattintás után — ritka), vagy egy üzenet jön/megy.
 */
export async function felderitesekMegnyitasa() {
  console.log('felderitesekMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-felderitesek';
  let ora = null;
  const modal = new Modal(MODAL_KONTENER, {
    cim: '📷 Felderítések',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }],
    onBezaras: () => { clearTimeout(ora); }
  });
  let lista = [];
  let kirajzolt = null;                // mi áll most az ablakban: 'sorok:' + az azonosítók sorrendben, vagy 'uzenet:' + a szöveg
  const kiirtReszek = new Map();       // az → a sor legutóbb kiírt részei (`sorReszei`)

  /** Egy üzenet az ablakban (nincs felderítés, vagy a kérdés nem sikerült) — ha már ez áll ott, semmi. */
  const uzenetKiirasa = (h) => {
    if (kirajzolt === 'uzenet:' + h) return;
    tartalom.innerHTML = h;
    kirajzolt = 'uzenet:' + h;
    kiirtReszek.clear();
    console.log('felderitesekMegnyitasa.uzenetKiirasa - kiírva');
  };

  /** A sorok: ugyanazok a sorok → a helyükön, csak a változás; különben újraépítés. */
  const sorokKiirasa = () => {
    const kulcs = 'sorok:' + lista.map((f) => f.az).join('|');
    if (kulcs !== kirajzolt) {
      tartalom.innerHTML = lista.map(felderitesSora).join('');
      kirajzolt = kulcs;
      kiirtReszek.clear();
      for (const f of lista) kiirtReszek.set(f.az, sorReszei(f));
      console.log('felderitesekMegnyitasa.sorokKiirasa - újraépítve', { sorok: lista.length });
      return;
    }
    const sorElemek = [...tartalom.querySelectorAll('.koino-felderites-sor')];
    let frissitve = 0;
    for (const f of lista) {
      const elem = sorElemek.find((s) => s.dataset.az === f.az);
      const regi = kiirtReszek.get(f.az);
      const uj = sorReszei(f);
      if (!elem || !regi) continue;
      if (regi.allapot === uj.allapot && regi.cim === uj.cim && regi.allas === uj.allas) continue;
      if (regi.allapot !== uj.allapot) {
        elem.classList.remove('koino-felderites-sor--' + regi.allapot);
        elem.classList.add('koino-felderites-sor--' + uj.allapot);
      }
      const cimElem = elem.querySelector('.koino-felderites-sor__cim');
      if (regi.cim !== uj.cim && cimElem) cimElem.innerHTML = uj.cim;
      const allasElem = elem.querySelector('.koino-felderites-sor__allas-szoveg');
      if (regi.allas !== uj.allas && allasElem) allasElem.innerHTML = uj.allas;
      kiirtReszek.set(f.az, uj);
      frissitve++;
    }
    if (frissitve) console.log('felderitesekMegnyitasa.sorokKiirasa - a helyükön frissítve', { frissitve });
  };

  const rajzol = async () => {
    try {
      const v = await apiGet('felderitesek');
      lista = v?.felderitesek ?? [];
      if (lista.length) sorokKiirasa();
      else uzenetKiirasa('<p class="koino-megjegyzes">Még nincs felderítés. Egy kártya menüjéből („📷 Felderítés…”) indíthatsz egyet.</p>');
    } catch (hiba) {
      uzenetKiirasa('<p class="koino-megjegyzes">A felderítések most nem kérdezhetők le: ' + html(hiba.message) + '</p>');
    }
    // ⚠️ Egy kattintás alatti kérdés és az ütemezett egyszerre is futhat: a másikét töröljük, hogy ne két lánc kérdezzen.
    clearTimeout(ora);
    if (modal.nyitottE) ora = setTimeout(rajzol, 5000);
  };
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    const sor = e.target.closest('[data-az]');
    if (!gomb || !sor) return;
    const f = lista.find((x) => x.az === sor.dataset.az);
    if (!f) return;
    try {
      if (gomb.dataset.muvelet === 'torol') await apiPost('felderites/torol', { az: f.az });
      else await apiPost('felderites', { ag: f.ag, k: f.k, melyseg: f.melyseg ?? undefined, torzs: f.torzs, mb: f.mb });
      document.dispatchEvent(new CustomEvent('koino:felderitesValtozas'));   // ⭐⭐ D138 ⑤: az alsó sáv jele
      clearTimeout(ora);
      await rajzol();
    } catch (hiba) { modal.hibaBeallitasa(hiba.message ?? 'Nem sikerült.'); }
  });
  await modal.init();
  modal.megnyitas();
  await rajzol();
  console.log('felderitesekMegnyitasa - VÉGE');
  return modal;
}
