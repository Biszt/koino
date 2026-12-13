// felulet/js/koinoNezet.js

// Felelősség: ⭐⭐ A KÖZÖSSÉG FELTÖLTÖTT NÉZETEI A LAPON (D126 — a D123 PR4-e) — koinos többlet, a prototípusban nincs ilyen:
//   · A KÁRTYA: a nézet-kártyát a lap a gondolat-kártyával rajzolja (a `kartyaAdat.js` fordít), és itt kap a fejlécébe egy „🧩 nézet”
//     jelet, a törzsébe egy „🧩 Kód” fület — a kód (a HTML) olvashatóan, ki tette fel, és az állása ezen a készüléken (be / ki / a
//     kódja azóta változott), a bekapcsolás és a megnyitás gombjával. A pont a közösség jelzése (NZ1);
//   · A BEKAPCSOLÁS (NZ1–NZ3): előtte egy ablak mondja ki, ki tette fel, hány pont van rajta, mit lát a nézet és mit nem, és hogy a
//     rajza nem bizonyíték. A bekapcsolás a te készülékedé, koinonként, a kód lenyomatához kötve (ha egy egyezmény új kódot hoz, a
//     nézet kikapcsol, és a lap megmondja);
//   · A FŐ MENÜ: „🧩 Nézetek…” (a koino nézet-kártyái pont szerint, a bekapcsoltak elöl — a megnyitás a pakli helyén, NZ5) és
//     „🧩 Új nézet…” (egy HTML-fájl, egy cím, egy leírás és a pont — D14: pont nélkül nincs).
//   · ⭐⭐ D137 ③ (D137 9.): A NYILATKOZAT — a bekapcsolás előtt az ablak a nézet nyilatkozatából mondja meg, mit fog kérdezni (a fájl
//     kiválasztása után a program olvassa ki: `/api/nezet/nyilatkozat`); nyilatkozat nélkül a fájl nem vehető fel. „📄 Hogyan írj
//     nézetet?”: a nézet-felület leírása és a minta nézet (egy AI-nak is bemásolható).
//
// ⭐ A lap csak rajzol (7. szabály): a feltöltést, a kártyát, a pontot és a bekapcsolást a program végzi (`koino.js` — ugyanaz, mint a
// `nezet` parancsé); a nézet futtatása a `koinoNezetKeret.js`-é. A prototípus kártyája bájtra változatlan: a koinos rész a metódusai
// KÖRÉ kerül, a modul betöltésekor (mint a `koinoVerzio.js`-ben).
//
// Használja: `index.html` (egyszer betölti), `foMenu.js` (a két menüpont).

import GondolatKartya from './components/kartya/GondolatKartya.js';
import KartyaFulsav from './components/kartya/KartyaFulsav.js';
import Modal from './components/modals/Modal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';
import { aktivEntitasMentese } from './utils/authHelper.js';
import { nezetFuttatasa, nezetBezarasa, futoNezet } from './koinoNezetKeret.js';

const MODAL_KONTENER = 'modal-kontener';
const FAJL_KORLAT = 2 * 1024 * 1024;   // a program fájl-tárának határa (`FAJL_KORLAT`) — a lap előre szól

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rovid = (az) => String(az ?? '').slice(0, 12) + '…';
const kb = (bajt) => (bajt / 1024).toLocaleString('hu-HU', { maximumFractionDigits: 1 }) + ' KB';

// ⭐⭐ D137 ②: egy kártya állása — a kártya MOSTANI kódja a könyvtáradban van és itt bekapcsolt (be), egy korábbi kódja fut itt (újabb
// van a kártyán — a régi nálad változatlanul fut), vagy ki
const ALLAS = {
  be: '<span class="koino-nezet__allas koino-nezet__allas--be">🧩 bekapcsolva ebben a koinoban (a kód a könyvtáradban)</span>',
  ki: '<span class="koino-nezet__allas">kikapcsolva</span>',
  ujabb: '<span class="koino-nezet__allas koino-nezet__allas--valtozott">⚠ a kártyán újabb kód van — nálad a korábbi fut; az újat külön '
    + 'kapcsolhatod be</span>'
};

/**
 * ⭐⭐ D137 ③: mit kérdez a nézet — a nyilatkozata szerint (a bekapcsolás és a felvétel ablaka ugyanígy mondja).
 * @param {{felulet: number, kerdesek: Array<string>}} ny
 * @param {Object} szoveg - a kérdések szövege (`NEZET_KERDES_SZOVEGE` — a programtól)
 */
const kerdesekHtml = (ny, szoveg) => '<div class="koino-nezet__kerdesek" data-resz="kerdesek"><strong>Mit kérdez</strong> (a nyilatkozata '
  + 'szerint — mást nem kérdezhet; a nézet-felület ' + html(ny.felulet) + '. változata):' + (ny.kerdesek.length
    ? '<ul class="koino-nezet__kimondas">' + ny.kerdesek.map((k) => '<li>' + html(szoveg?.[k] ?? k) + ' <code>' + html(k) + '</code></li>')
      .join('') + '</ul>'
    : ' semmit.') + '</div>';

/** ⭐⭐ D137 ③: egy hibás (vagy hiányzó) nyilatkozat — a fájl így nem nézet. */
const nyilatkozatHibaHtml = (hiba) => '<p class="koino-megjegyzes koino-nezet__nyilatkozat-hiba" data-resz="nyilatkozat-hiba">⛔ '
  + html(hiba).replace(/\n/g, '<br>') + '</p>';

// ===================================
// A KÁRTYA — a fejléc jele és a „🧩 Kód” fül (a gondolat-kártya metódusai KÖRÉ)
// ===================================

const eredetiFejlec = GondolatKartya.prototype._fejlecFeltoltese;
GondolatKartya.prototype._fejlecFeltoltese = function (cimSav, masodikSor, ...tobbi) {
  const ertek = eredetiFejlec.call(this, cimSav, masodikSor, ...tobbi);
  if (this.entitas?.koinoNezet && masodikSor) {
    const jel = document.createElement('span');
    jel.className = 'koino-nezet-jel';
    jel.textContent = '🧩 nézet';
    jel.title = 'A közösség egy feltöltött nézete — a kódja a „🧩 Kód” fülön olvasható; a saját készülékeden kapcsolod be.';
    masodikSor.insertBefore(jel, masodikSor.firstChild);
  }
  return ertek;
};

const eredetiTorzs = GondolatKartya.prototype._bodyFeltoltese;
GondolatKartya.prototype._bodyFeltoltese = function (body, ...tobbi) {
  const ertek = eredetiTorzs.call(this, body, ...tobbi);
  if (!this.entitas?.koinoNezet || !body) return ertek;
  console.log('koinoNezet - a „Kód” fül', { entitasId: this.entitas?.entitasId });
  let fulek = [];
  let kontener = null;
  if (this.kartyaFulsav) {
    fulek = [...this.kartyaFulsav.fulek];
    kontener = this.kartyaFulsav.kontener;
    this.kartyaFulsav.destroy();
  }
  if (!kontener) {
    kontener = document.createElement('div');
    body.appendChild(kontener);
  }
  // A kártya szövege itt a nézet LEÍRÁSA (és a kód fájl-blokkja — letölthető, mint egy csatolmány).
  fulek = fulek.map((f) => (f.id === 'gondolat' ? { ...f, felirat: 'Leírás' } : f));
  const kod = document.createElement('div');
  kod.className = 'koino-nezet';
  kod.innerHTML = '<p class="koino-nezet__leiras">A nézet a „🧩 Kód” fülre kattintva töltődik be.</p>';
  fulek.push({ id: 'nezetkod', felirat: '🧩 Kód', tartalomElem: kod });
  kodFulFigyelese(kod, this.entitas.entitasId);
  this.kartyaFulsav = new KartyaFulsav(kontener, {
    fulek,
    onFulValtas: (id) => {
      if (id === 'nezetkod') kodFulBetoltese(kod, this.entitas.entitasId);
      this._kibovitesUjraertekeles?.();
    }
  });
  return ertek;
};

/** A „🧩 Kód” fül tartalma: ki tette fel, a pont, a kód (a HTML olvashatóan), az állás és a gombok. */
async function kodFulBetoltese(elem, kartya) {
  console.log('koinoNezet.kodFulBetoltese - KEZDÉS', { kartya });
  elem.innerHTML = '<p class="koino-nezet__leiras">A nézetet kérem a programtól…</p>';
  let n;
  try {
    n = await apiGet('nezet?kartya=' + encodeURIComponent(kartya));
  } catch (hiba) {
    elem.innerHTML = '<p class="koino-megjegyzes">A nézet most nem kérdezhető le: ' + html(hiba.message) + '</p>';
    return;
  }
  let s = '<p class="koino-nezet__allas-sor">' + (ALLAS[n.allas] ?? '') + '</p>'
    + '<p class="koino-nezet__leiras">Feltette: <code title="' + html(n.szerzo) + '">' + html(rovid(n.szerzo)) + '</code> · '
    + n.pont + ' tudatpont rajta (' + n.hozzajarulok + ' e-embertől)</p>';
  if (!n.kod) {
    elem.innerHTML = s + '<p class="koino-megjegyzes">Ennek a kártyának a szövegében nincs csatolt fájl — nincs kódja.</p>';
    return;
  }
  s += '<p class="koino-nezet__leiras">A kódja: <strong>' + html(n.kod.nev) + '</strong>' + (n.kod.bajt != null ? ' · ' + kb(n.kod.bajt) : '')
    + ' · <code title="' + html(n.kod.lenyomat) + '">' + html(rovid(n.kod.lenyomat)) + '</code></p>';
  // ⭐⭐ D137 ③: a kód nyilatkozata (ha a kód megvan) — egy hibás nyilatkozatú kód nem kapcsolható be
  if (n.nyilatkozat) s += kerdesekHtml(n.nyilatkozat, n.kerdesSzoveg);
  else if (n.nyilatkozatHiba) s += nyilatkozatHibaHtml(n.nyilatkozatHiba);
  const gombok = [];
  if (!n.megvan) {
    gombok.push('<button type="button" class="koino-nezet__gomb" data-muvelet="ker">⬇ Kérem a kódot</button>');
  } else if (n.allas === 'be') {
    gombok.push('<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="megnyit" data-modul="'
      + html(n.kod.lenyomat) + '">▶ Megnyitás</button>');
    gombok.push('<button type="button" class="koino-nezet__gomb" data-muvelet="ki">Kikapcsolás</button>');
  } else {
    if (!n.nyilatkozatHiba) {
      gombok.push('<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="be">'
        + (n.allas === 'ujabb' ? '🧩 Az új kód bekapcsolása…' : '🧩 Bekapcsolom ezen a készüléken…') + '</button>');
    }
    // ⭐⭐ D137 ②: a korábbi kód nálad változatlanul fut — megnyitható és kikapcsolható
    if (n.allas === 'ujabb' && n.modulok?.length) {
      gombok.push('<button type="button" class="koino-nezet__gomb" data-muvelet="megnyit" data-modul="' + html(n.modulok[0])
        + '">▶ A korábbi megnyitása</button>');
      gombok.push('<button type="button" class="koino-nezet__gomb" data-muvelet="ki">Kikapcsolás</button>');
    }
  }
  s += '<div class="koino-nezet__gombok">' + gombok.join('') + '</div>';
  if (!n.megvan) {
    s += '<p class="koino-megjegyzes">A kód még nincs meg ezen a készüléken.</p>';   // (honnan jön — a gomb ⓘ-je; D129 13. (B) — Csaba, 2026-12-06: a tipp az ⓘ-ben)
    elem.innerHTML = s;
    return;
  }
  s += '<details class="koino-nezet__kod"><summary>A kód (HTML) — olvasható, nem fut</summary><pre class="koino-nezet__szoveg">'
    + 'betöltés…</pre></details>';
  elem.innerHTML = s;
  try {
    const valasz = await fetch('/api/fajl/' + encodeURIComponent(n.kod.lenyomat));
    if (!valasz.ok) throw new Error('a kód most nem olvasható (' + valasz.status + ')');
    elem.querySelector('.koino-nezet__szoveg').textContent = await valasz.text();
  } catch (hiba) {
    elem.querySelector('.koino-nezet__szoveg').textContent = hiba.message;
  }
  console.log('koinoNezet.kodFulBetoltese - VÉGE', { allas: n.allas, megvan: n.megvan });
}

/** A „🧩 Kód” fül gombjai (a fül tartalma újrarajzolódik — a figyelő a fül elemén, egyszer). */
function kodFulFigyelese(elem, kartya) {
  elem.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    e.stopPropagation();   // a kártya a koppintást is figyeli (kiválasztás)
    const m = gomb.dataset.muvelet;
    if (m === 'be') { nezetBekapcsolasMegnyitasa({ kartya, utana: () => kodFulBetoltese(elem, kartya) }); return; }
    if (m === 'megnyit') { await nezetMegnyitasa(gomb.dataset.modul); return; }
    gomb.disabled = true;
    try {
      if (m === 'ki') await kikapcsolas({ kartya });
      if (m === 'ker') await apiPost('torzs', { entitas: kartya });
    } catch (hiba) {
      alert(hiba.message);
    }
    kodFulBetoltese(elem, kartya);
  });
}

/**
 * Egy bekapcsolt modul megnyitása (⭐⭐ D137 ②: a könyvtárból) — ha nem megy, kimondjuk (a modál-konténerben). `ablakokat: false`: a
 * nyitott ablak marad (a nézet alatta nyílik).
 */
async function nezetMegnyitasa(modul, { ablakokat = true } = {}) {
  try {
    if (ablakokat) ablakokBezarasa();
    await nezetFuttatasa({ modul });
  } catch (hiba) {
    const p = document.createElement('p');
    p.className = 'koino-megjegyzes';
    p.textContent = 'A nézet most nem nyitható meg: ' + hiba.message;
    const m = new Modal(MODAL_KONTENER, { cim: '🧩 Nézet', meret: 'alap', tartalom: p,
      gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => m.bezaras() }] });
    await m.init();
    m.megnyitas();
  }
}

// ===================================
// A BEKAPCSOLÁS — előtte kimondva (NZ1–NZ3)
// ===================================

/**
 * ⭐⭐ D137 ②: egy kikapcsolás (egy kártyáé vagy egy modulé) — ha épp az a nézet fut a pakli helyén, az is bezárul.
 * @param {{kartya?: string, modul?: string}} b
 */
async function kikapcsolas(b) {
  const v = await apiPost('nezet/ki', b);
  const f = futoNezet();
  if (f?.modul && (v.modulok ?? []).includes(f.modul)) nezetBezarasa();
  return v;
}

/**
 * A bekapcsolás ablaka: ki tette fel, a pont, mit lát a nézet és mit nem, a hamis rajz — és „Igen, bekapcsolom”. A program a lap
 * kimondott lenyomatával kapcsol be (ha közben más kód jött, nem). ⭐⭐ D137 ②: a kód másolata a könyvtáradba kerül.
 * @param {{kartya: string, utana?: Function}} b
 */
export async function nezetBekapcsolasMegnyitasa({ kartya, utana = null }) {
  console.log('nezetBekapcsolasMegnyitasa - KEZDÉS', { kartya });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-nezet-ablak';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🧩 Nézet bekapcsolása ezen a készüléken',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  await modal.init();
  modal.megnyitas();
  let n;
  try {
    n = await apiGet('nezet?kartya=' + encodeURIComponent(kartya));
  } catch (hiba) {
    tartalom.innerHTML = '<p class="koino-megjegyzes">A nézet most nem kérdezhető le: ' + html(hiba.message) + '</p>';
    return modal;
  }
  const rajzol = (folyamatban = false, kesz = false) => {
    if (kesz) {
      tartalom.innerHTML = '<p class="koino-nezet__siker">✅ A kód a könyvtáradba került, és bekapcsolva ebben a koinoban.</p>'
        + '<div class="koino-nezet__gombok"><button type="button" '
        + 'class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="megnyit">▶ Megnyitás most</button></div>';
      return;
    }
    tartalom.innerHTML = '<p class="koino-nezet__leiras"><strong>„' + html(n.cim) + '”</strong> — a közösség egy feltöltött nézete.</p>'
      + '<p class="koino-nezet__leiras">Feltette: <code title="' + html(n.szerzo) + '">' + html(rovid(n.szerzo)) + '</code> · ' + n.pont
      + ' tudatpont rajta (' + n.hozzajarulok + ' e-embertől) · a kódja: ' + html(n.kod?.nev ?? '—')
      + (n.kod?.bajt != null ? ', ' + kb(n.kod.bajt) : '') + '</p>'
      // ⭐⭐ D137 ③: mit kérdez — a kód nyilatkozatából (pontosan, mást nem kérdezhet)
      + (n.nyilatkozat ? kerdesekHtml(n.nyilatkozat, n.kerdesSzoveg) : n.nyilatkozatHiba ? nyilatkozatHibaHtml(n.nyilatkozatHiba) : '')
      + '<ul class="koino-nezet__kimondas"><li><strong>Mit nem:</strong> ' + html(n.kimondas?.nemLatja) + '.</li></ul>'
      + '<p class="koino-nezet__figyelem">⚠ ' + html(n.kimondas?.hamisRajz) + '</p>'
      + (n.megvan ? '' : '<p class="koino-megjegyzes">A kód még nincs meg ezen a készüléken — előbb kérd el (a „🧩 Kód” fül).</p>')
      + '<div class="koino-nezet__gombok"><button type="button" class="koino-nezet__gomb" data-muvelet="megse">Mégse</button>'
      + '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="bekapcsol"'
      + (folyamatban || !n.megvan || !n.kod || !n.nyilatkozat ? ' disabled' : '') + '>' + (folyamatban ? 'Bekapcsolom…' : 'Igen, bekapcsolom')
      + '</button></div>';
  };
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    const m = gomb.dataset.muvelet;
    if (m === 'megse') { modal.bezaras(); return; }
    if (m === 'megnyit') { modal.bezaras(); await nezetMegnyitasa(n.kod.lenyomat); return; }
    if (m !== 'bekapcsol') return;
    rajzol(true);
    try {
      await apiPost('nezet/be', { kartya, lenyomat: n.kod.lenyomat });
    } catch (hiba) {
      modal.hibaBeallitasa(hiba.message ?? 'A nézet nem kapcsolható be.');
      rajzol(false);
      return;
    }
    rajzol(false, true);
    utana?.();
  });
  rajzol();
  console.log('nezetBekapcsolasMegnyitasa - VÉGE', { allas: n.allas });
  return modal;
}

// ===================================
// A FŐ MENÜ — „🧩 Nézetek…” (⭐⭐ D135: MINDEN nézet egy helyen, egyenrangúan)
// ===================================
//
// Csaba (2026-12-07): „nem vólna fő nézet, hanem csak alap értelmezett(ami jelenleg a pakli). az összes nézetet egy nézetek
// menüpontba rakjuk, ahól azok a nézetek vannak, amik a koino születésekkor már megvóltak(sikidom, pakli, világtérkép …), és azok
// amiket letőltött valamelyik, nézet kártyáról.” Az ablak két csoportja: a PROGRAMMAL JÖTTEK (a program adja a listát —
// `BEEPITETT_NEZETEK`; ami még készül, látszik, de nem nyitható) és a KÁRTYÁRÓL bekapcsolhatók (D126). Mindegyik megnyitható; az
// ALAPÉRTELMEZETT (koinonként ezen a készüléken — a lap induláskor és koino-váltáskor azt nyitja meg) ⭐ D137 5. (Csaba, 2026-12-12:
// „Igen, csak azok”) óta csak a programmal jöttek közül való — egy kártyáról jött nézet csak akkor nyílik meg, ha az e-ember megnyitja.

// A beépített nézetek megnyitói — a lap adja (`index.html`: a síkidom a fő menüé — D135 ③b óta a pakli helyén; a pakli a lap maga).
let beepitettNyitok = {};

/** ⭐ D135: a beépített nézetek megnyitói (a lap egyszer beállítja — pl. `{ sikidom: () => … }`). */
export function beepitettNezetekBeallitasa(nyitok) {
  beepitettNyitok = { ...beepitettNyitok, ...nyitok };
}

// A nyitott ablakok bezárása (a pakli elé — a verem tetejéről lefelé, korlátosan).
function ablakokBezarasa() {
  for (let i = 0; i < 8 && Modal.vanNyitottModal(); i++) {
    if (!Modal.legfelsoModalBezarasa()) break;
  }
}

/**
 * ⭐ D135: egy nézet megnyitása a nevéről — a pakli (a futó nézet bezárul), egy beépített (a megnyitója), vagy egy bekapcsolt
 * nézet-kártya. ⭐ D135 ③b: mind a pakli helyén áll (egyszerre egy) — az ablakok ezért nem ütköznek vele; `ablakokat: false`: a nyitott
 * ablak (pl. az első megnyitás kérdése) a helyén marad, és a nézet alatta nyílik.
 * @param {string} nezet
 * @param {{ablakokat?: boolean}} [b]
 */
export async function nezetMegnyitasaNevrol(nezet, { ablakokat = true } = {}) {
  console.log('nezetMegnyitasaNevrol - KEZDÉS', { nezet, ablakokat });
  if (nezet === 'pakli') {
    nezetBezarasa();
    if (ablakokat) ablakokBezarasa();
  } else if (beepitettNyitok[nezet]) {
    if (ablakokat) ablakokBezarasa();
    await beepitettNyitok[nezet]();
  } else {
    await nezetMegnyitasa(nezet, { ablakokat });
  }
  console.log('nezetMegnyitasaNevrol - VÉGE');
}

/**
 * ⭐⭐ D135 (3.): AZ ALAPÉRTELMEZETT NÉZET megnyitása — a lap induláskor és koino-váltáskor hívja. A pakli az alap (ott nincs teendő).
 * ⭐ D135 ③b: a nézet a pakli helyén nyílik, egy nyitott ablak (pl. az első megnyitás kérdése) fölötte marad — nem zárjuk be.
 * ⭐ D137 5.: csak egy KÉSZ beépített nyílik magától (a program sem ad mást — ha mégis, a pakli marad).
 */
export async function alapNezetMegnyitasa() {
  let v;
  try { v = await apiGet('nezetek'); } catch { return null; }
  const alap = v?.alap ?? 'pakli';
  console.log('alapNezetMegnyitasa', { alap });
  if (alap === 'pakli') return alap;
  if (!(v.beepitett ?? []).some((n) => n.azonosito === alap && n.kesz)) return 'pakli';
  await nezetMegnyitasaNevrol(alap, { ablakokat: false });
  return alap;
}

const ALAP_JEL = '<span class="koino-nezet__allas koino-nezet__allas--be">☆ alapértelmezett</span>';

/** ⭐⭐ D137 ②: honnan jött egy modul (a könyvtár sorában). */
const forrasSzovege = (m) => (m.forras?.fajta === 'fajl' ? 'saját fájl' : 'kártyáról' + (m.itteni ? ' (ebben a koinoban)' : ' (másik koinoban)'));

/**
 * Minden nézet egy helyen: a programmal jöttek, ⭐⭐ D137 ② a KÖNYVTÁRAD (a készüléken — bármelyik koinoban bekapcsolható modulok: egy
 * kártyáról bekapcsolt kód másolata, vagy egy saját fájl), és a koino nézet-kártyái (a polc) — megnyitás, alapértelmezett (csak a
 * programmal jötteknél — D137 5.), be- és kikapcsolás, törlés a könyvtárból, saját nézet fájlból.
 */
export async function nezetekMegnyitasa() {
  console.log('nezetekMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-nezet-ablak';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🧩 Nézetek',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  await modal.init();
  modal.megnyitas();
  let torlendo = null;   // a törlés két lépésben: előbb a „🗑 Törlés…”, aztán ugyanott a „🗑 Igen, törlöm”
  const alapGomb = (nezet, alap) => (nezet === alap ? ''
    : '<button type="button" class="koino-nezet__gomb" data-muvelet="alap" data-nezet="' + html(nezet) + '">☆ Alapértelmezett</button>');
  const betolt = async () => {
    tartalom.innerHTML = '<p class="koino-nezet__leiras">A nézeteket kérem a programtól…</p>';
    let v;
    try {
      v = await apiGet('nezetek');
    } catch (hiba) {
      tartalom.innerHTML = '<p class="koino-megjegyzes">A nézetek most nem kérdezhetők le: ' + html(hiba.message) + '</p>';
      return;
    }
    const alap = v.alap ?? 'pakli';
    const beepitett = v.beepitett ?? [];
    const konyvtar = v.konyvtar ?? [];
    const lista = v.kartyak ?? [];
    // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető kikerült — az ablak címénél az ⓘ mondja el
    // ----- a programmal jöttek (D135 1.–2.) -----
    let h = '<h4 class="koino-nezet__alcim">A programmal jöttek</h4><ul class="koino-nezet__lista">'
      + beepitett.map((n) => '<li class="koino-nezet__elem" data-nezet="' + html(n.azonosito) + '"><div><strong>' + html(n.ikon + ' ' + n.cim)
        + '</strong>' + (n.kesz ? '' : ' · <em>készül</em>') + (n.azonosito === alap ? '<br>' + ALAP_JEL : '') + '</div>'
        + '<div class="koino-nezet__gombok">'
        + (n.kesz ? '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="megnyit" data-nezet="'
          + html(n.azonosito) + '">▶ Megnyitás</button>' + alapGomb(n.azonosito, alap) : '')
        + '</div></li>').join('') + '</ul>';
    // ----- ⭐⭐ D137 ②: a könyvtárad (a készüléken) -----
    h += '<h4 class="koino-nezet__alcim" data-csoport="konyvtar">A könyvtáradban</h4>' + (konyvtar.length ? '<ul class="koino-nezet__lista">'
      + konyvtar.map((m) => '<li class="koino-nezet__elem" data-modul="' + html(m.modul) + '"><div><strong>📦 ' + html(m.cim) + '</strong> · '
        + html(forrasSzovege(m)) + ' · ' + kb(m.bajt) + '<br>' + (m.be ? '<span class="koino-nezet__allas koino-nezet__allas--be">🧩 bekapcsolva '
        + 'ebben a koinoban</span>' : '<span class="koino-nezet__allas">itt kikapcsolva</span>')
        + (m.koinokban > (m.be ? 1 : 0) ? ' <span class="koino-nezet__allas">(' + m.koinokban + ' koinoban bekapcsolva)</span>' : '') + '</div>'
        + '<div class="koino-nezet__gombok">'
        + (m.be ? '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="megnyit" data-modul="' + html(m.modul)
          + '">▶ Megnyitás</button><button type="button" class="koino-nezet__gomb" data-muvelet="modul-ki" data-modul="' + html(m.modul)
          + '">Kikapcsolás</button>'
          : '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="modul-be" data-modul="' + html(m.modul)
          + '">Bekapcsolás itt</button>')
        + (torlendo === m.modul
          ? '<button type="button" class="koino-nezet__gomb" data-muvelet="torol-igen" data-modul="' + html(m.modul) + '">🗑 Igen, törlöm</button>'
          : '<button type="button" class="koino-nezet__gomb" data-muvelet="torol" data-modul="' + html(m.modul) + '">🗑 Törlés…</button>')
        + '</div></li>').join('') + '</ul>'
      : '<p class="koino-megjegyzes">A könyvtárad még üres.</p>');
    // ----- a koino polca: a nézet-kártyák (D126) -----
    h += '<h4 class="koino-nezet__alcim">Kártyáról</h4>' + (lista.length ? '<ul class="koino-nezet__lista">' + lista.map((n) => '<li class="koino-nezet__elem"><div><strong>🧩 '
        + html(n.cim) + '</strong> · ' + n.pont + ' pont' + (n.kod ? ' · ' + html(n.kod.nev) : ' · nincs kódja')
        + (n.kod && !n.megvan ? ' · <em>a kód még nincs meg</em>' : '') + '<br>' + (ALLAS[n.allas] ?? '') + '</div>'
        + '<div class="koino-nezet__gombok">'
        + (n.allas === 'be' ? '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="megnyit" data-modul="'
          + html(n.kod.lenyomat) + '">▶ Megnyitás</button>' : '')
        + (n.allas !== 'be' && n.kod ? '<button type="button" class="koino-nezet__gomb" data-muvelet="be" data-kartya="' + html(n.azonosito)
          + '">' + (n.allas === 'ujabb' ? 'Az új kód…' : 'Bekapcsolás…') + '</button>' : '')
        + (n.allas !== 'ki' ? '<button type="button" class="koino-nezet__gomb" data-muvelet="ki" data-kartya="' + html(n.azonosito)
          + '">Kikapcsolás</button>' : '')
        + '<button type="button" class="koino-nezet__gomb" data-muvelet="kartya" data-kartya="' + html(n.azonosito) + '">A kártya</button>'
        + '</div></li>').join('') + '</ul>'
        : '<p class="koino-megjegyzes">Ebben a koinoban még nincs nézet-kártya.</p>')
      + '<div class="koino-nezet__gombok"><button type="button" class="koino-nezet__gomb" data-muvelet="uj">＋ Új nézet…</button>'
      + '<button type="button" class="koino-nezet__gomb" data-muvelet="sajat">＋ Saját nézet fájlból…</button>'
      + '<button type="button" class="koino-nezet__gomb" data-muvelet="leiras">📄 Hogyan írj nézetet?</button></div>';
    tartalom.innerHTML = h;
  };
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    const m = gomb.dataset.muvelet;
    const kartya = gomb.dataset.kartya;
    const modul = gomb.dataset.modul;
    if (m === 'uj') { modal.bezaras(); await ujNezetMegnyitasa(); return; }
    if (m === 'sajat') { modal.bezaras(); await sajatNezetMegnyitasa(); return; }
    if (m === 'leiras') { await nezetLeirasMegnyitasa(); return; }   // a Nézetek ablak alatta marad
    if (m === 'megnyit') { modal.bezaras(); await nezetMegnyitasaNevrol(gomb.dataset.nezet ?? modul); return; }
    if (m === 'be') { modal.bezaras(); await nezetBekapcsolasMegnyitasa({ kartya }); return; }
    if (m === 'kartya') {
      modal.bezaras();
      aktivEntitasMentese(kartya, 'Gondolat');
      await window.aktivPakli?.init?.(kartya, 'Gondolat');
      return;
    }
    if (m === 'torol') { torlendo = modul; await betolt(); return; }
    gomb.disabled = true;
    try {
      if (m === 'alap') await apiPost('nezet/alap', { nezet: gomb.dataset.nezet });
      else if (m === 'ki') await kikapcsolas({ kartya });
      else if (m === 'modul-ki') await kikapcsolas({ modul });
      else if (m === 'modul-be') await apiPost('nezet/be', { modul });
      else if (m === 'torol-igen') {
        await apiPost('nezet/torol', { modul });
        if (futoNezet()?.modul === modul) nezetBezarasa();
        torlendo = null;
      }
    } catch (hiba) {
      modal.hibaBeallitasa(hiba.message);
    }
    await betolt();
  });
  await betolt();
  console.log('nezetekMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// ⭐⭐ D137 ② — „＋ Saját nézet fájlból…” (a könyvtárba, kártya nélkül)
// ===================================

/**
 * ⭐⭐ D137 ③: egy kiválasztott fájl NYILATKOZATA — a program olvassa ki (`/api/nezet/nyilatkozat` — semmit nem ír); hiba esetén a
 * hiba szövege (a fájl így nem nézet).
 * @param {File} fajl
 * @returns {Promise<{nyilatkozat: Object, kerdesSzoveg: Object}|{hiba: string}>}
 */
async function fajlNyilatkozata(fajl) {
  try {
    return await apiPost('nezet/nyilatkozat', { adat: await base64be(fajl) });
  } catch (hiba) {
    return { hiba: hiba.message ?? String(hiba) };
  }
}

/** A „📄 Hogyan írj nézetet?” gomb (a Nézetek ablakban és a két fájl-ablakban). */
const LEIRAS_GOMB = '<button type="button" class="koino-nezet__gomb" data-muvelet="leiras">📄 Hogyan írj nézetet?</button>';

/**
 * A saját (akár AI-val írt) nézet: egy HTML-fájl és egy név — ⭐ D137 ③ a fájl kiválasztása után az ablak a nyilatkozatából mondja
 * meg, mit fog kérdezni (és a nevet is onnan ajánlja); kimondva, hogy senki nem nézte át, mit nem lát, és hogy a rajza nem bizonyíték. A
 * program a könyvtárba veszi, és ebben a koinoban bekapcsolja (`/api/nezet/sajat`); a koinoba semmi nem kerül.
 */
export async function sajatNezetMegnyitasa() {
  console.log('sajatNezetMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-nezet-ablak koino-nezet-sajat';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🧩 Saját nézet fájlból',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  const ertekek = { fajl: null, cim: '', cimKezzel: false };
  let ny = null;            // a fájl nyilatkozata (vagy a hibája) — a program olvassa ki
  let olvasom = false;
  let kimondas = null;
  let folyamatban = false;
  let siker = null;
  const rajzol = () => {
    if (siker) {
      tartalom.innerHTML = '<p class="koino-nezet__siker">✅ <strong>' + html(siker.cim) + '</strong> a könyvtáradban, és bekapcsolva ebben '
        + 'a koinoban.</p><div class="koino-nezet__gombok"><button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" '
        + 'data-muvelet="megnyit" data-modul="' + html(siker.modul) + '">▶ Megnyitás most</button></div>';
      return;
    }
    const ki = folyamatban ? ' disabled' : '';
    tartalom.innerHTML = '<label class="koino-nezet__mezo">A HTML-fájl <input type="file" data-mezo="sajat-fajl" accept=".html,.htm,text/html"'
      + ki + '></label>'
      + (ertekek.fajl ? '<p class="koino-nezet__leiras">' + html(ertekek.fajl.name) + ' · ' + kb(ertekek.fajl.size) + '</p>' : '')
      + (olvasom ? '<p class="koino-nezet__leiras">A nyilatkozatát olvasom…</p>' : '')
      + (ny?.hiba ? nyilatkozatHibaHtml(ny.hiba) : '')
      + '<label class="koino-nezet__mezo">A nézet neve <input type="text" data-mezo="sajat-cim" maxlength="200" value="' + html(ertekek.cim)
      + '"' + ki + '></label>'
      + (ny?.nyilatkozat ? kerdesekHtml(ny.nyilatkozat, ny.kerdesSzoveg) : '')
      + (kimondas ? '<ul class="koino-nezet__kimondas"><li><strong>Mit nem:</strong> ' + html(kimondas.nemLatja) + '.</li></ul>'
        + '<p class="koino-nezet__figyelem">⚠ Senki nem nézte át (a programmal együtt sem). ' + html(kimondas.hamisRajz) + '</p>' : '')
      + '<div class="koino-nezet__gombok">' + LEIRAS_GOMB + '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" '
      + 'data-muvelet="felvesz"' + (ertekek.fajl && ny?.nyilatkozat && !folyamatban ? '' : ' disabled') + '>'
      + (folyamatban ? 'Felveszem…' : 'Felveszem és bekapcsolom') + '</button></div>';
  };
  tartalom.addEventListener('input', (e) => {
    if (e.target.dataset?.mezo === 'sajat-cim') {
      ertekek.cim = e.target.value;
      ertekek.cimKezzel = true;
    }
  });
  tartalom.addEventListener('change', async (e) => {
    if (e.target.dataset?.mezo !== 'sajat-fajl') return;
    const f = e.target.files?.[0] ?? null;
    if (f && f.size > FAJL_KORLAT) {
      modal.hibaBeallitasa('A fájl túl nagy (' + kb(f.size) + ') — egy nézet legfeljebb ' + kb(FAJL_KORLAT) + '.');
      return;
    }
    ertekek.fajl = f;
    ny = null;
    olvasom = !!f;
    rajzol();
    if (!f) return;
    const v = await fajlNyilatkozata(f);
    if (ertekek.fajl !== f) return;   // közben másik fájlt választottak
    ny = v;
    olvasom = false;
    if (v.nyilatkozat && !ertekek.cimKezzel) ertekek.cim = v.nyilatkozat.nev;
    rajzol();
  });
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    const m = gomb.dataset.muvelet;
    if (m === 'leiras') { await nezetLeirasMegnyitasa(); return; }
    if (m === 'megnyit') { modal.bezaras(); await nezetMegnyitasa(gomb.dataset.modul); return; }
    if (m !== 'felvesz') return;
    folyamatban = true;
    rajzol();
    try {
      const v = await apiPost('nezet/sajat', { cim: ertekek.cim.trim() || null, nev: ertekek.fajl.name, adat: await base64be(ertekek.fajl) });
      siker = v.modul;
    } catch (hiba) {
      modal.hibaBeallitasa(hiba.message ?? 'A nézet nem került a könyvtárba.');
    }
    folyamatban = false;
    rajzol();
  });
  await modal.init();
  modal.megnyitas();
  rajzol();
  try { kimondas = (await apiGet('nezetek')).kimondas ?? null; } catch { /* a kimondás nélkül is felvehető — a gomb ⓘ-je elmondja */ }
  if (!siker) rajzol();
  console.log('sajatNezetMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// ⭐⭐ D137 ③ — „📄 Hogyan írj nézetet?” (a nézet-felület leírása és a minta nézet)
// ===================================

/**
 * A nézet-felület leírása (a program mappájából — `/api/nezet/leiras`), a végén a minta nézet: egy AI-nak bemásolható szöveg. A gombok:
 * „📋 Másolás” (az egész) és „💾 A minta mentése” (a minta nézet fájlként — a „＋ Saját nézet fájlból…” ezt veszi fel).
 */
export async function nezetLeirasMegnyitasa() {
  console.log('nezetLeirasMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-nezet-ablak koino-nezet-leiras';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '📄 Hogyan írj nézetet?',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  await modal.init();
  modal.megnyitas();
  tartalom.innerHTML = '<p class="koino-nezet__leiras">A leírást kérem a programtól…</p>';
  let l;
  try {
    l = await apiGet('nezet/leiras');
  } catch (hiba) {
    tartalom.innerHTML = '<p class="koino-megjegyzes">A leírás most nem kérdezhető le: ' + html(hiba.message) + '</p>';
    return modal;
  }
  tartalom.innerHTML = '<div class="koino-nezet__gombok"><button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" '
    + 'data-muvelet="masol">📋 Másolás</button><button type="button" class="koino-nezet__gomb" data-muvelet="minta">💾 A minta mentése'
    + '</button></div><pre class="koino-nezet__szoveg koino-nezet__leiras-szoveg" data-resz="leiras"></pre>';
  tartalom.querySelector('[data-resz="leiras"]').textContent = l.szoveg;
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb) return;
    if (gomb.dataset.muvelet === 'masol') {
      try {
        await navigator.clipboard.writeText(l.szoveg);
        gomb.textContent = '✔ Kimásolva';
      } catch (hiba) {
        modal.hibaBeallitasa('A vágólap most nem írható (' + (hiba.message ?? hiba) + ') — jelöld ki a szöveget, és másold kézzel.');
      }
    } else if (gomb.dataset.muvelet === 'minta') {
      // a minta fájlként (a lap saját eredetén — a böngésző letöltésként kezeli)
      const cim = URL.createObjectURL(new Blob([l.minta + '\n'], { type: 'text/html' }));
      const a = document.createElement('a');
      a.href = cim;
      a.download = l.mintaNev || 'mintaNezet.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(cim), 60000);
      gomb.textContent = '✔ Mentve: ' + a.download;
    }
  });
  console.log('nezetLeirasMegnyitasa - VÉGE', { hossz: l.szoveg.length });
  return modal;
}

// ===================================
// A FŐ MENÜ — „🧩 Új nézet…” (a feltöltés)
// ===================================

/** Egy fájl bájtjai base64-ben (a kapu JSON-t fogad — mint a `/api/feltoltes/fajl`). */
function base64be(fajl) {
  return new Promise((kesz, baj) => {
    const r = new FileReader();
    r.onload = () => kesz(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => baj(new Error('A fájl nem olvasható.'));
    r.readAsDataURL(fajl);
  });
}

/** Az új nézet ablaka: egy HTML-fájl, a cím, a leírás, a pont — és a megerősítés után a kártya. */
export async function ujNezetMegnyitasa() {
  console.log('ujNezetMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-nezet-ablak';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🧩 Új nézet (a közösségnek)',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  const ertekek = { fajl: null, cim: '', cimKezzel: false, leiras: '', pont: 10 };
  let ny = null;            // ⭐ D137 ③: a fájl nyilatkozata (vagy a hibája)
  let olvasom = false;
  let megerosites = false;
  let folyamatban = false;
  let siker = null;
  const rajzol = () => {
    if (siker) {
      tartalom.innerHTML = '<p class="koino-nezet__siker">✅ A nézet feltöltve: <strong>' + html(siker.cim) + '</strong> — a kártyája a '
        + 'pakliban van (' + siker.pont + ' tudatpontod rajta), a többiek a cserével kapják.</p><p class="koino-nezet__leiras">Ezen a '
        + 'készüléken is külön kell bekapcsolnod (a kártya „🧩 Kód” füle, vagy a „🧩 Nézetek…”).</p><div class="koino-nezet__gombok">'
        + '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" data-muvelet="bekapcsol">🧩 Bekapcsolom…</button></div>';
      return;
    }
    const ki = folyamatban || megerosites ? ' disabled' : '';
    // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető kikerült — az ablak címénél az ⓘ mondja el
    tartalom.innerHTML = '<label class="koino-nezet__mezo">A HTML-fájl <input type="file" data-mezo="fajl" accept=".html,.htm,text/html"' + ki + '></label>'
      + (ertekek.fajl ? '<p class="koino-nezet__leiras">' + html(ertekek.fajl.name) + ' · ' + kb(ertekek.fajl.size) + '</p>' : '')
      + (olvasom ? '<p class="koino-nezet__leiras">A nyilatkozatát olvasom…</p>' : '')
      + (ny?.hiba ? nyilatkozatHibaHtml(ny.hiba) : '')
      + (ny?.nyilatkozat ? kerdesekHtml(ny.nyilatkozat, ny.kerdesSzoveg) : '')
      + '<label class="koino-nezet__mezo">A nézet neve (a kártya címe) <input type="text" data-mezo="cim" maxlength="200" value="'
      + html(ertekek.cim) + '"' + ki + '></label>'
      + '<label class="koino-nezet__mezo">Leírás (mit mutat?) <textarea data-mezo="leiras" rows="3"' + ki + '>' + html(ertekek.leiras)
      + '</textarea></label>'
      + '<label class="koino-nezet__mezo">Tudatpont a kártyára <input type="number" data-mezo="pont" min="1" value="' + ertekek.pont
      + '"' + ki + '></label>'
      + (megerosites
        ? '<p class="koino-nezet__figyelem">Biztos? A kártya aláírt esemény — nem vonható vissza. A pontot tevők a kódot is tárolják.</p>'
          + '<div class="koino-nezet__gombok"><button type="button" class="koino-nezet__gomb" data-muvelet="megse"'
          + (folyamatban ? ' disabled' : '') + '>Mégse</button><button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" '
          + 'data-muvelet="feltoltom"' + (folyamatban ? ' disabled' : '') + '>' + (folyamatban ? 'Feltöltöm…' : 'Igen, feltöltöm')
          + '</button></div>'
        : '<div class="koino-nezet__gombok">' + LEIRAS_GOMB + '<button type="button" class="koino-nezet__gomb koino-nezet__gomb--fo" '
          + 'data-muvelet="megerosites"' + (ertekek.fajl && ny?.nyilatkozat ? '' : ' disabled') + '>Feltöltöm…</button></div>');
  };
  tartalom.addEventListener('input', (e) => {
    const m = e.target.dataset?.mezo;
    if (m === 'cim') { ertekek.cim = e.target.value; ertekek.cimKezzel = true; }
    else if (m === 'leiras') ertekek.leiras = e.target.value;
    else if (m === 'pont') ertekek.pont = Number.parseInt(e.target.value, 10);
  });
  tartalom.addEventListener('change', async (e) => {
    if (e.target.dataset?.mezo !== 'fajl') return;
    const f = e.target.files?.[0] ?? null;
    if (f && f.size > FAJL_KORLAT) {
      modal.hibaBeallitasa('A fájl túl nagy (' + kb(f.size) + ') — egy nézet legfeljebb ' + kb(FAJL_KORLAT) + '.');
      return;
    }
    ertekek.fajl = f;
    ny = null;
    olvasom = !!f;
    rajzol();
    if (!f) return;
    // ⭐ D137 ③: a nyilatkozat (a cím alapból a nyilatkozat neve)
    const v = await fajlNyilatkozata(f);
    if (ertekek.fajl !== f) return;
    ny = v;
    olvasom = false;
    if (v.nyilatkozat && !ertekek.cimKezzel) ertekek.cim = v.nyilatkozat.nev;
    rajzol();
  });
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    const m = gomb.dataset.muvelet;
    if (m === 'bekapcsol') { modal.bezaras(); await nezetBekapcsolasMegnyitasa({ kartya: siker.kartya }); return; }
    if (m === 'leiras') { await nezetLeirasMegnyitasa(); return; }
    if (m === 'megerosites') { megerosites = true; rajzol(); return; }
    if (m === 'megse') { megerosites = false; rajzol(); return; }
    if (m !== 'feltoltom') return;
    folyamatban = true;
    rajzol();
    try {
      siker = await apiPost('nezet', { cim: ertekek.cim.trim() || null, leiras: ertekek.leiras.trim() || null,
        pont: Number.isInteger(ertekek.pont) && ertekek.pont > 0 ? ertekek.pont : 10, nev: ertekek.fajl.name,
        adat: await base64be(ertekek.fajl) });
    } catch (hiba) {
      modal.hibaBeallitasa(hiba.message ?? 'A nézet nem töltődött fel.');
      folyamatban = false;
      megerosites = false;
      rajzol();
      return;
    }
    folyamatban = false;
    rajzol();
    window.aktivPakli?.kulsoValtozas?.();   // az új kártya a pakliban (csendben, a kiválasztás helyén)
  });
  await modal.init();
  modal.megnyitas();
  rajzol();
  console.log('ujNezetMegnyitasa - VÉGE');
  return modal;
}
