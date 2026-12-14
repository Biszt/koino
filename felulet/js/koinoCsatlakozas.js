// felulet/js/koinoCsatlakozas.js

// Felelősség: ⭐⭐ D119 (⑥) — A TÉR KÉT ABLAKA (koinos többlet, a prototípusban nincs ilyen): „🔗 Csatlakozás egy koinohoz…”
// (a koino neve — beillesztve, vagy a tér kártyájáról, ha egy koino-verzió kártyáról ismert gyermek —, és egy nem kötelező
// becenév) és „🤝 Társak…” (az induló címek: a felvétel és a levétel). Eddig mindkettő csak parancs volt (`csatlakoz`, `tars`) —
// a kézi próba 2. lelete (Csaba, 2. (A)).
//
// ⭐⭐ D121 (⑤), D122: a csatlakozás ablaka a MEGHÍVÓT is elfogadja (`koino-meghivo:2:…` — a körülötte lévő szöveggel, a telepítő
// sorral is): akkor a program a csatlakozáson túl a meghívó készülékét társnak veszi és belép, a meghívó gépe pedig a következő
// cserénél magától meghív; a lap vár (`koinoMeghivas.js` `varakozasHtml` — magától frissül), és felkínálja az adatok megadását.
//
// ⭐ A lap csak rajzol (7. szabály): a csatlakozást és a társakat a program végzi (`koino.js` `koinoCsatlakozas`, `tarsFelvetele`,
// `tarsLevetele` — ugyanaz, mint a parancsoké), a lap a kapu útvonalain kérdez (`/api/csatlakozas`, `/api/tarsak`). ⚠️ Ami a
// lapon nem megy, azt kimondjuk: egy koinonak, aminek a családjához nem fut őrjárat, a parancsot kiírjuk (CS5 (A): két külön
// indítás marad), a belépés és a meghívás ma még parancs.
//
// Használja: `index.html` (a tér sávja), `terNezet.js` (a kártyáról ismert gyermek „Csatlakozom…” gombja).

import Modal from './components/modals/Modal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';
import { varakozasHtml, profilUrlapMegnyitasa, meghivoimMegnyitasa } from './koinoMeghivas.js';

const MODAL_KONTENER = 'modal-kontener';
const LENYOMAT = /^[A-Za-z0-9_-]{43}$/;
const MEGHIVO_ELOTAG = 'koino-meghivo:';
const VARAKOZAS_MS = 5000;
// ⚠️ D118/3 (4.6): a gyermekben az a tag, aki a szülőben tag volt ÉS bekapcsolódott, vagy akit a gyermekben meghívtak — a csatlakozás
// egyik sem: egy ZÁRT gyermek a tartalmát csak tagnak adja ki.

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rovid = (az) => String(az ?? '').slice(0, 8) + '…';

/**
 * ⭐ Egy parancs a másoló gombjával — a koino őrjáratát a lap nem indítja (CS5 (A)), de a parancsot nem kell begépelni.
 * @returns {string} HTML
 */
export function parancsHtml(parancs) {
  return '<div class="koino-parancs"><code class="koino-parancs__szoveg">' + html(parancs) + '</code>'
    + '<button type="button" class="koino-parancs__masol" data-masol="' + html(parancs) + '" title="A parancs a vágólapra">Másolás</button></div>';
}

/** A másoló gombok — egy konténerre (a kattintás felbuborékol). */
export function masoloGombok(kontener) {
  kontener.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-masol]');
    if (!gomb) return;
    try {
      await navigator.clipboard.writeText(gomb.dataset.masol);
      gomb.textContent = 'Másolva ✓';
    } catch {
      // ⚠️ A vágólap nem mindenütt érhető el — akkor a szöveg kijelölve marad, kézzel másolható.
      const kod = gomb.parentElement?.querySelector('code');
      if (kod) window.getSelection()?.selectAllChildren(kod);
      gomb.textContent = 'Jelöld ki és másold';
    }
    setTimeout(() => { gomb.textContent = 'Másolás'; }, 2500);
  });
}

/** Az őrjárat állása egy szövegben (a csatlakozás eredményéhez és a tér kártyájához). @returns {string} HTML */
export function orjaratHtml(o) {
  if (!o) return '';
  if (o.fut && o.csaladbol) {
    return '<p class="koino-orjarat koino-orjarat--fut">↻ A családja őrjárata fut (' + html(o.port) + '-es port) — a következő körében '
      + 'felveszi, és onnan magától cserél.</p>';
  }
  if (o.fut) return '<p class="koino-orjarat koino-orjarat--fut">↻ Az őrjárata fut (' + html(o.port) + '-es port) — magától cserél.</p>';
  // ⭐⭐ D132 (③a — KV5): a felület maga indítja (egy percen belül) — külön ablak nem kell
  if (o.feluletInditja) {
    return '<p class="koino-orjarat koino-orjarat--fut">⏳ Az őrjáratát a felület magától elindítja (legfeljebb egy percen belül) — '
      + 'külön ablak nem kell.</p>';
  }
  return '<p class="koino-orjarat koino-orjarat--nem">⚠ Ennek a koinonak nem fut őrjárata ezen a készüléken — magától nem cserél. '
    + 'Egy külön ablakban (terminálban) indítsd el:</p>' + (o.parancs ? parancsHtml(o.parancs) : '');
}

// ===================================
// 🔗 CSATLAKOZÁS EGY KOINOHOZ
// ===================================

/**
 * A csatlakozás ablaka.
 * @param {{koino?: string, nev?: string|null, utana?: Function|null, uresKeszulek?: boolean}} [b] - a `koino` előre
 *   kitöltve (a tér kártyájáról ismert gyermek); az `utana` a sikeres csatlakozás után (a tér frissítése); ⭐ (2026-12-05) az
 *   `uresKeszulek` az első megnyitásé (a készülék még egy koinot sem ismer): az ablak az új koino útját is mondja — aki maga indít
 *   egyet, annak nincs meghívója (az új teszt koino előtt mérve: az ablak csak a meghívót kérte)
 */
export async function csatlakozasMegnyitasa({ koino = '', nev = null, utana = null, uresKeszulek = false } = {}) {
  console.log('csatlakozasMegnyitasa - KEZDÉS', { koino: rovid(koino), uresKeszulek });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-csatlakozas';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🔗 Csatlakozás egy koinohoz',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });

  let elonezet = { sajatBecenev: 'sajat', szabad: false };
  let siker = null;
  let folyamatban = false;
  const kartyarol = LENYOMAT.test(koino);

  let tagsag = null;           // ⭐ D121: a meghívó elfogadása után — a várakozás (a kód, és hogy tag lettem-e)
  let ora = null;
  let kerdes = null;           // ⭐⭐ D132 (①c (A)): a szülő tagja — a bekapcsolódás kérdése (a meghívóval, a becenévvel)

  const rajzol = () => {
    // ⭐ (2026-12-10 — Csaba: „azt sem szeretném, hogy ha ugyan azt az eszközt használná, több e-ember is, akkor azzok szabotálják
    // egymást”): ezen a készüléken ebben a koinoban már belépett valaki egy MÁSIK meghívóval — „te voltál?” (a szöveget a program adja)
    if (kerdes?.kerdes === 'ugyanaz') {
      tartalom.innerHTML = kerdes.elutasitva
        ? '<p class="koino-csatlakozas__leiras">Rendben — semmit nem írtam felül. Egy másik e-emberhez saját készülék (vagy külön '
          + 'Windows-fiók) kell: ott futtasd a meghívód telepítő sorát.</p>'
          + '<div class="koino-csatlakozas__gombok"><button type="button" class="koino-csatlakozas__gomb" data-muvelet="kerdes-vissza">'
          + 'Vissza</button></div>'
        : '<p class="koino-csatlakozas__leiras">⚠ ' + html(kerdes.szoveg ?? '') + '</p>'
          + '<div class="koino-csatlakozas__gombok">'
          + '<button type="button" class="koino-csatlakozas__gomb" data-muvelet="ugyanaz-nem"' + (folyamatban ? ' disabled' : '')
          + '>Nem, nem én voltam</button>'
          + '<button type="button" class="koino-csatlakozas__gomb koino-csatlakozas__gomb--fo" data-muvelet="ugyanaz-igen"'
          + (folyamatban ? ' disabled' : '') + '>' + (folyamatban ? 'Csatlakozom…' : 'Igen, én voltam') + '</button></div>';
      return;
    }
    if (kerdes) {
      // ⭐⭐ D132 (①c (A) — Csaba: „bekapcsolódjon”): a meghívó egy olyan koino gyermekéé, aminek tagja vagyok — belépés helyett
      // bekapcsolódás; előbb kimondva és megkérdezve (aláírt esemény, nem vonható vissza)
      // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a helyzet és a figyelmeztetés marad — hogy mi jön át és mi marad, az ablak címénél az ⓘ mondja el
      tartalom.innerHTML = '<p class="koino-csatlakozas__leiras">🌿 Ez a koino a(z) <strong>' + html(kerdes.szuloNev ?? rovid(kerdes.szulo))
        + '</strong> gyermeke, aminek tagja vagy: belépés helyett <strong>bekapcsolódsz</strong>.</p>'
        + '<p class="koino-csatlakozas__leiras">A bekapcsolódás aláírt esemény — nem vonható vissza.</p>'
        + '<div class="koino-csatlakozas__gombok">'
        + '<button type="button" class="koino-csatlakozas__gomb" data-muvelet="bekapcsolodas-megse"' + (folyamatban ? ' disabled' : '')
        + '>Mégse</button>'
        + '<button type="button" class="koino-csatlakozas__gomb koino-csatlakozas__gomb--fo" data-muvelet="bekapcsolodas-igen"'
        + (folyamatban ? ' disabled' : '') + '>' + (folyamatban ? 'Bekapcsolódom…' : 'Igen, bekapcsolódom') + '</button></div>';
      return;
    }
    if (siker?.meghivo) {
      // ⭐⭐ D122: a meghívóval — a társ és a belépés megvan; a várakozás (a meghívó gépe magától meghív), és az adataim
      // ⭐⭐ D132 (①c (A)): a szülő tagja bekapcsolódott (vagy a bekapcsolódása a gyermek születésére vár)
      const bk = siker.bekapcsolodas ?? null;
      tartalom.innerHTML = '<p class="koino-csatlakozas__siker">✅ Csatlakoztál és ' + (bk ? (bk.halasztva ? 'a bekapcsolódásod a koino '
        + 'születésére vár (az első csere hozza, utána magától bekapcsolódsz)' : 'bekapcsolódtál — a szülőbeli múltad és a pontjaid jöttek')
        : 'beléptél') + (siker.nev ? ': <strong>' + html(siker.nev) + '</strong>' : '') + '.</p>'
        // ⭐ D132: a halasztott bekapcsolódásnál a horgony csak a születés után lesz — addig a „még nincs belépésed” félrevinne
        + (bk?.halasztva && !tagsag?.horgony ? '' : varakozasHtml(tagsag ?? { horgony: siker.horgony, tag: false }))
        + orjaratHtml(tagsag?.orjarat ?? siker.orjarat)
        + '<div class="koino-csatlakozas__gombok"><button type="button" class="koino-csatlakozas__gomb" data-muvelet="adatok">'
        + '📝 Az adataim (név, település…)</button></div>';
      return;
    }
    if (siker) {
      const kovetkezo = [];
      if (siker.ujraindit) {
        // ⭐ FL1: a felület minden belépett koinoban teljesen dolgozik — újraindítani csak az őrjáratot kell (ha fut egy régi)
        kovetkezo.push('A „' + html(siker.becenev) + '” becenév mostantól ezé a koinoé: a sima <code>node koino.js orjarat</code> '
          + '(és a felület következő indítása) ezt nyitja — <strong>ha fut egy régi őrjárat, indítsd újra</strong>. A felületet nem kell: '
          + 'lépj be a téren a koinoba.');
      }
      if (!siker.ismert) {
        kovetkezo.push('A születése még nincs a készüléken: egy társ hozza, akinél megvan — vedd fel a meghívód címét a '
          + '<button type="button" class="koino-csatlakozas__link" data-muvelet="tarsak">🤝 Társak…</button> ablakban.');
      }
      // ⭐ (D129 13. (B) — Csaba, 2026-12-06: a tipp az ⓘ-ben): a zárt gyermek magyarázata (a csatlakozástól még nem leszel tag) a meghívó-mező ⓘ-jében
      if (!siker.kartyarol) {
        // a kártyáról ismert gyermekben a tagság a szülőből öröklődik (D118/3) — ott nincs mit tenni
        kovetkezo.push('Ha még nem vagy tag: a belépés ma még parancs (<code>node koino.js belep</code>) — a kiírt horgonyodat '
          + 'add meg annak, aki meghív.');
      }
      tartalom.innerHTML = '<p class="koino-csatlakozas__siker">✅ Csatlakoztál: <strong>' + html(siker.nev ?? rovid(siker.koino))
        + '</strong>' + (siker.becenev ? ' (becenév ezen a készüléken: ' + html(siker.becenev) + ')' : '') + '.</p>'
        + (siker.kartyarol ? '<p class="koino-csatlakozas__leiras">A születése a koino-verzió kártyájáról megvan.</p>' : '')
        + orjaratHtml(siker.orjarat)
        + '<ul class="koino-csatlakozas__lepesek">' + kovetkezo.map((s) => '<li>' + s + '</li>').join('') + '</ul>';
      return;
    }
    // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető, a kártyáról jövő csatlakozás és a becenév magyarázata a mezők ⓘ-jében; az üres készülék
    // teendője (az új koino útja) marad — az a mostani állapotról szól
    tartalom.innerHTML = (uresKeszulek && !kartyarol ? '<p class="koino-csatlakozas__leiras koino-csatlakozas__uj-koino">🌱 <strong>Te indítasz egy új '
        + 'koinot?</strong> Ahhoz nem kell meghívó: zárd be ezt az ablakot, és a téren a menüben (☰) válaszd az „🌱 Új koino…”-t.</p>' : '')
      + '<label class="koino-csatlakozas__mezo">A meghívó — vagy a koino neve'
      + '<input type="text" name="koino" spellcheck="false" autocomplete="off" maxlength="4000" value="' + html(koino) + '"'
      + (kartyarol ? ' readonly' : '') + ' placeholder="koino-meghivo:2:… — vagy 43 jel"></label>'
      + (kartyarol && nev ? '<p class="koino-csatlakozas__leiras">A koino-verzió kártyájáról: <strong>' + html(nev) + '</strong>.</p>' : '')
      + '<label class="koino-csatlakozas__mezo">Becenév ezen a készüléken (nem kötelező)'
      + '<input type="text" name="becenev" spellcheck="false" autocomplete="off" maxlength="32" value="'
      + html(!kartyarol && elonezet.szabad ? elonezet.sajatBecenev : '') + '" placeholder="pl. kert"></label>'
      + '<div class="koino-csatlakozas__gombok"><button type="button" class="koino-csatlakozas__gomb koino-csatlakozas__gomb--fo" '
      + 'data-muvelet="csatlakozom"' + (folyamatban ? ' disabled' : '') + '>' + (folyamatban ? 'Csatlakozom…' : 'Csatlakozom') + '</button></div>';
  };

  masoloGombok(tartalom);
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    if (gomb.dataset.muvelet === 'adatok') {
      clearInterval(ora);
      modal.bezaras();
      await profilUrlapMegnyitasa({ elso: false });
      return;
    }
    if (gomb.dataset.muvelet === 'tarsak') {
      modal.bezaras();
      await tarsakMegnyitasa({ utana });
      return;
    }
    if (gomb.dataset.muvelet === 'bekapcsolodas-megse' || gomb.dataset.muvelet === 'kerdes-vissza') {
      kerdes = null;
      rajzol();
      return;
    }
    if (gomb.dataset.muvelet === 'ugyanaz-nem') {
      kerdes = { ...kerdes, elutasitva: true };
      rajzol();
      return;
    }
    // ⭐ a válaszok gyűlnek (a „te voltál?” után jöhet a bekapcsolódás kérdése is — a második hívás mindkettőt viszi)
    const valasz = gomb.dataset.muvelet === 'bekapcsolodas-igen' ? 'bekapcsolodas' : gomb.dataset.muvelet === 'ugyanaz-igen' ? 'ugyanaz' : null;
    const igen = valasz !== null;
    if (gomb.dataset.muvelet !== 'csatlakozom' && !igen) return;
    const valaszok = igen ? { ...(kerdes.valaszok ?? {}), [valasz]: true } : {};
    const k = igen ? kerdes.meghivo : (tartalom.querySelector('input[name="koino"]')?.value.trim() ?? '');
    const becenev = igen ? kerdes.becenev : (tartalom.querySelector('input[name="becenev"]')?.value.trim() || null);
    // ⭐⭐ D121 (MH4), D122: a meghívó — a program csatlakozik, társat vesz fel, belép; a lap utána vár (a meghívó gépe magától meghív)
    if (k.includes(MEGHIVO_ELOTAG)) {
      folyamatban = true;
      rajzol();
      try {
        siker = await apiPost('csatlakozas', { meghivo: k, becenev, ...valaszok });
      } catch (hiba) {
        folyamatban = false;
        rajzol();
        modal.hibaBeallitasa(hiba.message ?? 'A meghívó elfogadása nem sikerült.');
        return;
      }
      folyamatban = false;
      // ⭐⭐ D132 (①c (A)): a szülő tagja — a kérdés (még semmi nem íródott); az igennel ugyanez a meghívó megy újra
      if (siker?.kerdes === 'bekapcsolodas' || siker?.kerdes === 'ugyanaz') {
        kerdes = { ...siker, meghivo: k, becenev, valaszok };
        siker = null;
        rajzol();
        return;
      }
      kerdes = null;
      rajzol();
      await utana?.();
      // a várakozás magától frissül (a meghívás a cserével jön — a lap már az új koinoban van)
      ora = setInterval(async () => {
        if (!document.body.contains(tartalom)) { clearInterval(ora); return; }
        try { tagsag = await apiGet('tagsagom'); } catch { return; }
        rajzol();
        if (tagsag?.tag) clearInterval(ora);
      }, VARAKOZAS_MS);
      return;
    }
    if (!LENYOMAT.test(k)) {
      modal.hibaBeallitasa('Ez se meghívó (koino-meghivo:2:…), se egy koino neve (pontosan 43 jel) — ellenőrizd a beillesztést.');
      return;
    }
    folyamatban = true;
    rajzol();
    try {
      siker = await apiPost('csatlakozas', { koino: k, becenev });
    } catch (hiba) {
      folyamatban = false;
      rajzol();
      modal.hibaBeallitasa(hiba.message ?? 'A csatlakozás nem sikerült.');
      return;
    }
    folyamatban = false;
    rajzol();
    await utana?.();
  });

  await modal.init();
  rajzol();
  modal.megnyitas();
  try { elonezet = await apiGet('csatlakozas'); } catch { /* az alap marad */ }
  // ⭐⭐ D138 (6. — csak a változás rajzol): az előnézet csak a becenév mezőjét érinti — ha az űrlap látszik, csak azt töltjük ki (ha még
  // üres); a teljes újraírás levette volna az ⓘ-ket (a figyelő 30 ms múlva rakja vissza — a próba lelete: a mérés ebbe a résbe esett), és
  // a közben beírt szöveget is törölte volna. Ha nem az űrlap látszik (egy másik állapot), a régi út.
  const becenevMezo = tartalom.querySelector('input[name="becenev"]');
  if (becenevMezo && !becenevMezo.readOnly) {
    if (!becenevMezo.value && !kartyarol && elonezet.szabad) becenevMezo.value = elonezet.sajatBecenev;
  } else if (!siker && !folyamatban) rajzol();
  console.log('csatlakozasMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// 🌱 ÚJ KOINO (FÜGGETLEN) — ⭐⭐ D132 (③b — KV4 (A))
// ===================================

/**
 * ⭐ D132 (③ — a becenév): a koino nevéből egy becenév — ékezet nélkül, kisbetűvel, kötőjellel („Kertbarát kör” → `kertbarat-kor`);
 * az ablakban átírható.
 * @param {string} nev
 * @returns {string}
 */
export function becenevJavaslat(nev) {
  return String(nev ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
}

/**
 * A „🌱 Új koino…” ablaka (a tér sávjáról) — egy FÜGGETLEN koino: új család, üres múlttal; csak a létrehozója a tagja, a többieket
 * meghívóval hívja be. A születés után a lap belép, és felkínálja a meghívást.
 * @param {{belepes?: Function|null}} [b] - a belépés (a tér `_belepes`-e) — a születés után
 */
export async function ujKoinoMegnyitasa({ belepes = null } = {}) {
  console.log('ujKoinoMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-csatlakozas';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🌱 Új koino',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  let folyamatban = false;
  let becenevAtirva = false;
  // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető és az őrjárat mondata kikerült — az ablak címénél és a mezőknél az ⓘ mondja el
  tartalom.innerHTML = '<label class="koino-csatlakozas__mezo">A koino neve<input type="text" name="nev" maxlength="200" autocomplete="off" '
    + 'placeholder="pl. Kertbarát kör"></label>'
    + '<label class="koino-csatlakozas__mezo">Leírás (nem kötelező)<input type="text" name="leiras" maxlength="1000" autocomplete="off"></label>'
    + '<label class="koino-csatlakozas__mezo">Becenév ezen a készüléken<input type="text" name="becenev" maxlength="32" '
    + 'spellcheck="false" autocomplete="off" placeholder="a névből"></label>'
    + '<label class="koino-csatlakozas__leiras"><input type="checkbox" name="profil"> A belépőktől kérem a <strong>teljes nevet</strong> '
    + 'és a <strong>települést</strong> (később nem változtatható).</label>'
    + '<div class="koino-csatlakozas__gombok"><button type="button" class="koino-csatlakozas__gomb koino-csatlakozas__gomb--fo" '
    + 'data-muvelet="letrehoz">🌱 Létrehozom</button></div>';
  const mezo = (n) => tartalom.querySelector('[name="' + n + '"]');
  mezo('nev').addEventListener('input', () => { if (!becenevAtirva) mezo('becenev').value = becenevJavaslat(mezo('nev').value); });
  mezo('becenev').addEventListener('input', () => { becenevAtirva = true; });
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet="letrehoz"]');
    if (!gomb || folyamatban) return;
    const nev = mezo('nev').value.trim();
    const becenev = mezo('becenev').value.trim() || becenevJavaslat(nev);
    if (!nev) { modal.hibaBeallitasa('A koino neve kötelező.'); return; }
    folyamatban = true;
    gomb.disabled = true;
    gomb.textContent = 'Létrehozom…';
    let siker = null;
    try {
      siker = await apiPost('ujkoino', { nev, leiras: mezo('leiras').value.trim() || null, becenev, profil: mezo('profil').checked });
    } catch (hiba) {
      folyamatban = false;
      gomb.disabled = false;
      gomb.textContent = '🌱 Létrehozom';
      modal.hibaBeallitasa(hiba.message ?? 'A koino létrehozása nem sikerült.');
      return;
    }
    modal.bezaras();
    // ⭐ KV4 (A): a lap a koinoba lép, és felkínálja a meghívást
    if (belepes) await belepes(siker.koino);
    await meghivoimMegnyitasa();
  });
  await modal.init();
  modal.megnyitas();
  console.log('ujKoinoMegnyitasa - VÉGE');
  return modal;
}

// ===================================
// 🤝 A TÁRSAK
// ===================================

/**
 * A társak ablaka: az induló címek (a sikerük helyi megfigyelésével), a felvétel és a levétel.
 * @param {{utana?: Function|null}} [b]
 */
export async function tarsakMegnyitasa({ utana = null } = {}) {
  console.log('tarsakMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-csatlakozas';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🤝 Társak — kikkel cserél ez a készülék',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });

  let adat = { tarsak: [], alapPort: 7373 };
  let uzenet = null;

  const tarsSora = (t) => '<li class="koino-tars"><span class="koino-tars__cim">' + html(t.hoszt) + ' ' + html(t.port)
    + (t.nev ? ' <em>„' + html(t.nev) + '”</em>' : '') + '</span><span class="koino-tars__allas">'
    + (t.utoljara ? 'utoljára felelt: ' + html(new Date(t.utoljara).toLocaleString('hu-HU')) : 'még nem felelt')
    + (t.sikertelen ? ' · ' + html(t.sikertelen) + '× nem felelt' : '') + '</span>'
    + '<button type="button" class="koino-csatlakozas__gomb" data-muvelet="levesz" data-hoszt="' + html(t.hoszt) + '" data-port="'
    + html(t.port) + '">Levétel</button></li>';

  const rajzol = () => {
    // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető kikerült — az ablak címénél az ⓘ mondja el
    tartalom.innerHTML = (uzenet ? '<p class="koino-csatlakozas__uzenet">' + uzenet + '</p>' : '')
      + (adat.tarsak.length ? '<ul class="koino-tarsak">' + adat.tarsak.map(tarsSora).join('') + '</ul>'
        : '<p class="koino-megjegyzes">Még nincs induló cím.</p>')
      + '<div class="koino-csatlakozas__sor">'
      + '<label class="koino-csatlakozas__mezo koino-csatlakozas__mezo--szeles">Cím<input type="text" name="hoszt" spellcheck="false" '
      + 'autocomplete="off" maxlength="255" placeholder="pl. 192.168.1.124"></label>'
      + '<label class="koino-csatlakozas__mezo koino-csatlakozas__mezo--port">Port<input type="number" name="port" min="1" max="65535" '
      + 'value="' + html(adat.alapPort) + '"></label>'
      + '<label class="koino-csatlakozas__mezo">Név (nem kötelező)<input type="text" name="nev" maxlength="64" placeholder="pl. Anna '
      + 'telefonja"></label></div>'
      + '<div class="koino-csatlakozas__gombok"><button type="button" class="koino-csatlakozas__gomb koino-csatlakozas__gomb--fo" '
      + 'data-muvelet="felvesz">Felveszem</button></div>';
  };

  const betolt = async () => { adat = await apiGet('tarsak'); rajzol(); };

  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    try {
      if (gomb.dataset.muvelet === 'levesz') {
        await apiPost('tarsak/torol', { hoszt: gomb.dataset.hoszt, port: Number(gomb.dataset.port) });
        uzenet = 'Levéve: ' + html(gomb.dataset.hoszt) + ' ' + html(gomb.dataset.port) + '.';
      } else if (gomb.dataset.muvelet === 'felvesz') {
        const hoszt = tartalom.querySelector('input[name="hoszt"]')?.value.trim() ?? '';
        const port = tartalom.querySelector('input[name="port"]')?.value.trim() ?? '';
        const nev = tartalom.querySelector('input[name="nev"]')?.value.trim() || null;
        const v = await apiPost('tarsak', { hoszt, port: port === '' ? null : Number(port), nev });
        uzenet = 'Felvéve: ' + html(v.felveve.hoszt) + ' ' + html(v.felveve.port) + ' — a futó őrjárat a következő körében már hívja.'
          + (v.sajat ? ' <strong>⚠ Ez a saját címed</strong>: a készülék így önmagát hívogatja (ha két példány fut egy gépen külön '
            + 'adat-mappával, ez rendben van — akkor a port különbözteti meg őket).' : '');
      } else return;
    } catch (hiba) {
      modal.hibaBeallitasa(hiba.message ?? 'Nem sikerült.');
      return;
    }
    await betolt().catch(() => rajzol());
    await utana?.();
  });

  await modal.init();
  modal.megnyitas();
  try {
    await betolt();
  } catch (hiba) {
    tartalom.innerHTML = '<p class="koino-megjegyzes">A társak most nem kérdezhetők le: ' + html(hiba.message) + '</p>';
  }
  console.log('tarsakMegnyitasa - VÉGE', { tarsak: adat.tarsak.length });
  return modal;
}
