// felulet/js/koinoTelepites.js

// Felelősség: ⭐⭐ D125 (D123 PR5) — A TELEPÍTÉS A KÁRTYÁRÓL A LAPON — koinos többlet, a prototípusban nincs ilyen:
//   · AZ ELŐNÉZET (TK2–TK4): egy koino-verzió kártya „Kód” fülének „⬇ Telepítés erre a készülékre…” gombja nyitja — ki tette fel,
//     hány pont van rajta, megvan-e minden fájlja (ha nem, a kód kérése — TK4), rétegenként mi változik a futó programhoz képest,
//     ⚠️ melyik koinoidban futnál más számítással (TK3 — kimondva, nem tiltva), és a figyelmeztetés: a kód a kulcsaiddal fut;
//   · A TELEPÍTÉS (TK1): a program kiírja a kártya kódját a régi mellé, és elindítja a cserét — a futó program leáll, az új egy
//     ÚJ lapon nyílik meg (a lap kulcsa indításonként új: ez a fül utána csak figyel — a kezdőlapot kérdezi, ami kulcs nélkül is
//     válaszol —, és kimondja, ha a program újraindult);
//   · A VISSZAÚT (TK5): „↩ Vissza az előző programra” — az előnézetben és a tér ☰ „🧬 A program ezen a készüléken…” ablakában (D138 ④);
//   · AZ EREDMÉNY: a lap betöltésekor, ha a program az imént cserélődött (vagy a nem induló újat visszafordította), egyszer kimondja
//     (a csere szkriptje írja: `/api/telepites` → `utolso`).
//
// ⭐ A lap csak rajzol (7. szabály): a kiírást, a cserét és a visszautat a program végzi (`koino.js` — ugyanaz, mint a `telepit`
// parancsé). Használja: `koinoVerzio.js` (a „Kód” fül gombja, és a betöltéskori kimondás), `foMenu.js` (a program ablaka).

import Modal from './components/modals/Modal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';
import { kodKereseGomb } from './koinoTorzs.js';   // ⭐ D120 / TK4: a hiányzó kód kérése
import { parancsHtml, masoloGombok } from './koinoCsatlakozas.js';   // ⭐ D132 (④a): a másolható mondat

const MODAL_KONTENER = 'modal-kontener';
const LATOTT_KULCS = 'koino-telepites-latott';   // a már kimondott eredmény ideje (ugyanazt csak egyszer mondjuk ki)
const EREDMENY_FRISS = 15 * 60 * 1000;            // ennél régebbi eredményt a betöltés nem mond ki

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rovid = (az) => String(az ?? '').slice(0, 12) + '…';
const MI = { uj: '+ új', eltunt: '− eltűnt', mas: '~ más' };

/** Egy réteg változásai: a darabszám és (lenyitva) a fájlok. */
export function retegHtml(nev, lista, figyelem = false) {
  if (!lista.length) return '<li class="koino-telepites__reteg">' + html(nev) + ': nem változik</li>';
  return '<li class="koino-telepites__reteg' + (figyelem ? ' koino-telepites__reteg--figyelem' : '') + '"><details><summary>'
    + html(nev) + ': ' + lista.length + ' fájl változik</summary><ul class="koino-telepites__fajlok">'
    + lista.map((x) => '<li><code>' + html(x.ut) + '</code> <span class="koino-telepites__mi">' + html(MI[x.mi] ?? x.mi) + '</span></li>').join('')
    + '</ul></details></li>';
}

/**
 * Vár, amíg a program újraindul — a lap RÉGI kulcsával kérdez: ha a régi program fut, felel (200); ha leállt, nincs kapcsolat; ha
 * az ÚJ fut, a régi kulcsot nem fogadja el (401/403 — a kulcs indításonként új). ⭐ Így az újraindulás akkor is látszik, ha a leállást
 * nem láttuk (gyorsabb volt, mint egy kérdés).
 */
export async function ujrainditasFigyelese(jelez) {
  const kulcs = new URLSearchParams(location.search).get('kulcs') ?? '';
  let leallt = false;
  for (let i = 0; i < 120; i++) {
    await new Promise((kesz) => setTimeout(kesz, 1000));
    let allapot = 0;
    try { allapot = (await fetch('/api/telepites', { cache: 'no-store', headers: { 'X-Koino-Kulcs': kulcs } })).status; } catch { allapot = 0; }
    if (allapot === 0 && !leallt) { leallt = true; jelez('leallt'); }
    if (allapot === 401 || allapot === 403) { jelez('ujraindult'); return true; }
  }
  jelez(leallt ? 'nem-indult' : 'nem-allt-le');
  return false;
}

/**
 * ⭐ A CSERE ÁLLÁSA (a kártyáról telepítés, a kipróbálás, a visszaút és — ⭐ D139 — a GitHubról frissítés közös szövege): a program
 * válasza és hol tart a csere.
 * @param {string} folyamat - 'kuld' | 'leallt' | 'ujraindult' | 'nem-indult' | 'nem-allt-le'
 * @param {string} csereMondat - a program válasza
 * @param {string|null} platform - 'termux' esetén a „koino lap” tippje is
 */
export function csereAllasHtml(folyamat, csereMondat, platform) {
  const allas = {
    kuld: 'A csere indul…',
    leallt: '⏳ A program leállt, a mappák helyet cserélnek, és az új indul — a lapja egy ÚJ fülön nyílik meg.',
    ujraindult: '✓ A program újraindult. A lapja egy új fülön nyílt meg (ott olvasod az eredményt — ha az új 30 mp alatt nem felelt '
      + 'volna, a régi fut újra). Ez a fül bezárható.'
      // ⭐ (a PR5 terepi próbájának lelete, 2026-11-08): a telefonon a háttérben induló program nem tud új fület nyitni
      + (platform === 'termux' ? ' Ha a telefonon nem nyílt meg új fül: a Termuxban írd be: koino lap' : ''),
    'nem-indult': '⚠ A program leállt, de két perc alatt nem indult újra. Indítsd el kézzel (az asztali „koino” ikon, vagy a Termuxban: '
      + 'koino) — az eredmény a koino-adat mappa telepites.json fájljában.',
    'nem-allt-le': '⚠ A program nem állt le — a csere talán el sem indult. Nézd meg a koino-adat mappa telepites.log fájlját.'
  }[folyamat];
  return '<p class="koino-telepites__leiras">' + html(csereMondat) + '</p><p class="koino-telepites__allas">' + html(allas) + '</p>';
}

/**
 * ⭐ A CSERE KÜLDÉSE ÉS KÖVETÉSE (közös — ⭐ D139: a frissítés ablaka is): a kérés, a program válasza, és az újraindulás figyelése. Ha
 * a program a válasza előtt leállt (a kérés nem bukik el, csak függ — mérve, a böngészőben), 15 mp után figyelni kezd. Egy valódi
 * hibát (a program nemet mondott) továbbdob — a hívó mondja ki.
 * @param {string} ut - az API útja (pl. 'telepites')
 * @param {Object} test
 * @param {{allapot: Function, mondat: Function}} jelez - az állás (`csereAllasHtml` szerint) és a program válasza
 */
export async function csereKuldese(ut, test, { allapot, mondat }) {
  console.log('csereKuldese - KEZDÉS', { ut });
  allapot('kuld');
  try {
    const hatarido = new Promise((_, baj) => setTimeout(() => baj(new TypeError('nincs válasz 15 mp alatt')), 15000));
    mondat((await Promise.race([apiPost(ut, test), hatarido])).mondat ?? '');
  } catch (hiba) {
    // ⚠️ ha a válasz a kapcsolat megszakadása miatt veszett el (a program a válasza előtt leállt), a csere valószínűleg elindult
    if (!(hiba instanceof TypeError)) throw hiba;
    mondat('A program a válasza előtt leállt — a csere valószínűleg elindult.');
  }
  await ujrainditasFigyelese(allapot);
  console.log('csereKuldese - VÉGE');
}

/**
 * ⭐⭐ A TELEPÍTÉS ABLAKA — egy kártyára (az előnézet és a telepítés), vagy kártya nélkül (a program ezen a készüléken, a visszaút).
 * @param {{kartya?: string|null}} [b]
 */
export async function telepitesMegnyitasa({ kartya = null } = {}) {
  console.log('telepitesMegnyitasa - KEZDÉS', { kartya });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-telepites';
  const modal = new Modal(MODAL_KONTENER, {
    cim: kartya ? '⬇ Telepítés a kártyáról' : '🧬 A program ezen a készüléken',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  let el = null;          // az előnézet (kártyával) vagy az állapot
  let megerosites = false;
  let folyamat = null;    // null | 'kuld' | 'leallt' | 'ujraindult' | 'nem-indult' | 'nem-allt-le'
  let csereMondat = '';
  let ujMasolat = false;  // ⭐ D132 (④ (A)): a meglévő fejlesztési másolat felülírásának megerősítése
  let kiprobalasMegerosites = false;   // ⭐ D132 (④c): a kipróbálás megerősítése
  let probaKell = null;                // ⭐ D132 (④c): a gyors próbák jelölője (null: az alap — a mag változásakor be)
  let probaFigyelo = null;             // a futó gyors próbák figyelése
  let frissitesUrlap = false;          // ⭐ D132 (④d): a programfrissítés űrlapja nyitva

  // ⭐⭐ D132 (④d — KV7 (A)): „📦 PROGRAMFRISSÍTÉS” — ha a futó program magja a koinoéval egyezik, de a program más
  const frissitesHtml = (v) => {
    // ⚠️ egy független koino születése a programot nem nevezi meg (az \`egyezik\` null) — ott is felkínáljuk (csak a mag számít)
    if (!v || v.magEgyezik !== true || v.egyezik === true) return '';
    let h = '<h3 class="koino-telepites__alcim">📦 Programfrissítés</h3><p class="koino-telepites__leiras">A futó program más, mint a '
      + 'koino születésének programja, de a számítás magja ugyanaz.</p>';   // (a teendő az ⓘ-ben — D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz)
    if (!frissitesUrlap) {
      return h + '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb" data-muvelet="frissites-urlap">'
        + '📦 Programfrissítés…</button></div>';
    }
    return h + '<label class="koino-csatlakozas__mezo">A címe<input type="text" name="frissitesCim" maxlength="200" autocomplete="off" '
      + 'placeholder="pl. Nagyobb betűk a telefonon"></label>'
      + '<label class="koino-csatlakozas__mezo">Leírás (nem kötelező)<input type="text" name="frissitesLeiras" maxlength="1000" autocomplete="off"></label>'
      + '<label class="koino-csatlakozas__mezo">Tudatpont rá<input type="number" name="frissitesPont" min="1" value="100"></label>'
      + '<p class="koino-telepites__figyelem">A kártya aláírt esemény — a teljes program kódjával; a pontod rajta marad (átrendezhető).</p>'
      + '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb" data-muvelet="frissites-megse">Mégse</button>'
      + '<button type="button" class="koino-telepites__gomb koino-telepites__gomb--fo" data-muvelet="frissites">📦 Feltöltöm</button></div>';
  };

  // ⭐⭐ D132 (④c): a gyors próbák állása ennél a változatnál
  const probaHtml = (p) => {
    if (!p) return '';
    if (p.allapot === 'fut') return '<p class="koino-telepites__allas">⏳ A gyors próbák futnak a másolatban…</p>';
    if (p.allapot === 'zold') return '<p class="koino-kod__egyezik">✓ A gyors próbák: ' + p.sikeres + '/' + p.osszes + ' zöld.</p>';
    return '<p class="koino-kod__mas">⚠ A gyors próbák: ' + p.sikeres + '/' + p.osszes + ' zöld — a bukottak:</p><ul class="koino-telepites__fajlok">'
      + (p.bukottak ?? []).map((b) => '<li>' + html(b) + '</li>').join('') + '</ul>';
  };

  // ⭐⭐ D132 (④a — KV6 (A)): „🛠 A SAJÁT VÁLTOZATOD” — a fejlesztési másolat (és — ④c — a kipróbálás)
  const fejlesztesHtml = (f) => {
    if (!f) return '';
    let h = '<h3 class="koino-telepites__alcim">🛠 A saját változatod</h3>';
    if (!f.van) {
      // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető kikerült — a cím és a gomb ⓘ-je mondja el
      return h + '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb koino-telepites__gomb--fo" '
        + 'data-muvelet="masolat">📋 Másolat a fejlesztéshez</button></div>';
    }
    h += '<p class="koino-telepites__leiras">A fejlesztési másolat: <code>' + html(f.hova) + '</code></p>'
      + '<p class="koino-telepites__leiras">Másold be az AI-nak:</p>' + parancsHtml(f.mondat);
    h += ujMasolat
      ? '<p class="koino-telepites__figyelem">Biztos? Az új másolat a meglévőt felülírja — a benne lévő változtatásaid elvesznek.</p>'
        + '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb" data-muvelet="masolat-megse">Mégse'
        + '</button><button type="button" class="koino-telepites__gomb" data-muvelet="masolat-uj">Igen, új másolat</button></div>'
      : '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb" data-muvelet="masolat-megerosites">'
        + '📋 Új másolat…</button></div>';
    // ⭐⭐ D132 (④c — KV6 (A) 2. lépése): ▶ a kipróbálás — az előnézet, a gyors próbák, a megerősítés
    const e = f.elonezet;
    if (!e) return h;
    h += '<h4 class="koino-telepites__alcim">▶ Kipróbálás</h4>';
    // ⭐ (2026-12-02 — a ④ kézi próbájának lelete): mi a teendő, és az ablak az előnézetet csak megnyitáskor kérte — ↻ újra
    const ujranez = '<button type="button" class="koino-telepites__gomb" data-muvelet="ujranez">↻ Újranézem</button>';
    if (e.ugyanaz) {
      return h + '<p class="koino-telepites__megjegyzes">A másolat még ugyanaz, mint a futó program — nincs mit kipróbálni. Változtass a '
        + 'másolatban (a fenti mappában — magad, vagy add oda a fenti mondatot egy AI-nak), aztán nézd meg újra:</p>'
        + '<div class="koino-telepites__gombok">' + ujranez + '</div>';
    }
    const magMas = !e.mag.egyezik;
    h += '<p class="koino-telepites__leiras">Ami változik a futó programhoz képest:</p><ul class="koino-telepites__retegek">'
      + retegHtml(magMas ? '⚠ A számítás magja (más!)' : 'A számítás magja', e.retegek.mag, magMas)
      + retegHtml('A felület', e.retegek.felulet) + retegHtml('A többi (a protokoll, a helyi viselkedés)', e.retegek.tobbi) + '</ul>';
    if (e.mag.hiba) h += '<p class="koino-kod__mas">⚠ A másolat magja nem olvasható: ' + html(e.mag.hiba) + '</p>';
    else if (magMas) {
      h += '<p class="koino-telepites__figyelem">⚠ A számítás magja más — ez új számítás: megosztani csak új koino-verzióként lehet '
        + '(„🧬 Új koino-verzió”), és amíg ez fut, a mostani koinoidban más számítással futnál.</p>';
    }
    h += probaHtml(f.proba);
    const bejelolve = probaKell ?? magMas;
    h += '<label class="koino-telepites__leiras"><input type="checkbox" data-mezo="proba"' + (bejelolve ? ' checked' : '') + '> Előtte a gyors próbák</label>';
    if (!e.hely.lehet) return h + '<p class="koino-megjegyzes">A csere ezen a készüléken nem megy: ' + html(e.hely.ok) + '</p>';
    if (f.proba?.allapot === 'fut') return h;
    const bukott = f.proba?.allapot === 'bukott';
    h += kiprobalasMegerosites
      ? '<p class="koino-telepites__figyelem">Biztos? A futó program leáll, a változatod indul — az eredeti megmarad (' + html(e.hely.regi)
        + '), a visszaút oda visz. Ha a változat 30 mp alatt nem felel, a régi kerül vissza. A kód a kulcsaiddal fut.</p>'
        + '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb" data-muvelet="kiprobal-megse">Mégse</button>'
        + '<button type="button" class="koino-telepites__gomb koino-telepites__gomb--fo" data-muvelet="kiprobal">'
        + (bukott ? 'Mégis kipróbálom' : 'Igen, kipróbálom') + '</button></div>'
      : '<div class="koino-telepites__gombok">' + ujranez + '<button type="button" class="koino-telepites__gomb koino-telepites__gomb--fo" '
        + 'data-muvelet="kiprobal-elso">▶ Kipróbálom…</button></div>';
    return h;
  };

  const programHtml = (a) => '<p class="koino-telepites__leiras">A futó program: <code title="' + html(a.sajat?.lenyomat) + '">'
    + html(rovid(a.sajat?.lenyomat)) + '</code>' + (a.mag ? ' · a magja: <code title="' + html(a.mag.lenyomat ?? a.mag?.sajat?.lenyomat)
    + '">' + html(rovid(a.mag.lenyomat ?? a.mag?.sajat?.lenyomat)) + '</code>' : '') + '</p>'
    + (a.utolso?.mondat ? '<p class="koino-telepites__leiras">Az utolsó telepítés: ' + html(a.utolso.mondat) + '</p>' : '');

  const rajzol = () => {
    if (folyamat) {
      tartalom.innerHTML = csereAllasHtml(folyamat, csereMondat, el?.hely?.platform ?? null);
      return;
    }
    if (!el) return;
    const hely = el.hely ?? {};
    // ⭐⭐ D132 (④ (A)): ha a futó program egy kipróbált változat, a visszaút az EREDETIRE visz
    const futoProba = !!el.fejlesztes?.futoProba;
    const vissza = el.regiVan && hely.lehet
      ? '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb" data-muvelet="vissza">↩ Vissza az '
        + (futoProba ? 'eredeti' : 'előző') + ' programra</button></div><p class="koino-telepites__megjegyzes">' + (futoProba ? 'Az eredeti' : 'Az előző')
        + ' program: ' + html(hely.regi) + (futoProba ? ' (a próbák között megmarad).' : ' (a következő cseréig megmarad).') + '</p>'
      : '';
    // ⭐ (2026-12-02 — a ④ kézi próbájának lelete): a megosztás útja a maggal együtt — azonos maggal a programfrissítés (KV7 (A),
    // gyermek nélkül — a ④d óta), más maggal az új koino-verzió; a sáv korábban csak az utóbbit mondta
    const v = el.verzio;
    const megosztas = v?.magEgyezik === true && v.egyezik === true
      ? 'ez ugyanaz, mint a koino születésének programja — nincs mit megosztani'
      : v?.magEgyezik === true
        ? 'a számítás magja ugyanaz, ezért ebben a koinoban, gyermek nélkül — lent a „📦 Programfrissítés…”'
        : v?.magEgyezik === false
          ? 'a számítás magja más, ezért új koino-verzióként — a téren, a koino kártyájának ☰-jában: „🧬 Új gyermek-koino (koino-verzió)…” (a '
            + 'kártyára ez a program kerül)'
          : 'azonos maggal lent a „📦 Programfrissítés…”, más maggal a téren, a koino kártyájának ☰-jában: „🧬 Új gyermek-koino '
            + '(koino-verzió)…”';
    const probaFut = futoProba && !kartya
      ? '<p class="koino-telepites__figyelem">🧪 Most egy KIPRÓBÁLT változat fut (a fejlesztési másolatból). Ha megosztanád: '
        + megosztas + '. Vissza az eredetire: lent.</p>'
      : '';
    if (!kartya) {
      tartalom.innerHTML = programHtml(el) + probaFut + (hely.lehet ? '' : '<p class="koino-megjegyzes">A csere ezen a készüléken nem megy: '
        + html(hely.ok) + '</p>') + (vissza || '<p class="koino-telepites__megjegyzes">Előző program nincs.</p>') + frissitesHtml(el.verzio) + fejlesztesHtml(el.fejlesztes);
      return;
    }
    const k = el.kartya;
    let h = '<p class="koino-telepites__leiras">A kártya: <strong>' + html(k.cim) + '</strong> — feltöltötte <code title="'
      + html(k.szerzo) + '">' + html(rovid(k.szerzo)) + '</code>, ' + k.pont + ' tudatpont rajta.</p>';
    if (el.ugyanaz) {
      tartalom.innerHTML = h + '<p class="koino-kod__egyezik">✓ Ezen a készüléken már ez a program fut — nincs mit telepíteni.</p>' + vissza;
      return;
    }
    h += '<p class="koino-telepites__leiras">A kód: <code title="' + html(el.kod?.lenyomat) + '">' + html(rovid(el.kod?.lenyomat))
      + '</code> · a futó: <code title="' + html(el.sajat?.lenyomat) + '">' + html(rovid(el.sajat?.lenyomat)) + '</code></p>';
    // ⭐ TK4: a fájlok
    h += el.osszes === null
      ? '<p class="koino-megjegyzes">A kód jegyzéke még nincs meg ezen a készüléken — kérd el (lent).</p>'
      : el.teljes ? '<p class="koino-telepites__leiras">A fájljai: mind megvan (' + el.osszes + ').</p>'
        // ⭐ (D129 13. (B) — Csaba, 2026-12-06: a tipp az ⓘ-ben): hogy minden fájlja kell, és a csere hozza el, a gomb ⓘ-je mondja
        : '<p class="koino-megjegyzes">A fájljai: ' + el.megvan + '/' + el.osszes + ' van meg — kérd el (lent).</p>';
    if (!el.teljes) h += '<div class="koino-telepites__keres"></div>';
    // ⭐ TK2: a rétegek
    if (el.retegek) {
      h += '<ul class="koino-telepites__retegek">'
        + retegHtml(el.mag?.egyezik === false ? '⚠ A számítás magja (más!)' : 'A számítás magja', el.retegek.mag, el.mag?.egyezik === false)
        + retegHtml('A felület', el.retegek.felulet) + retegHtml('A többi (a protokoll, a helyi viselkedés)', el.retegek.tobbi)
        + '</ul><p class="koino-telepites__megjegyzes">' + el.retegek.ugyanaz + ' fájl változatlan.</p>';
    }
    // ⭐ TK3: a más mag koinonként
    if (el.mas?.length) {
      h += '<p class="koino-kod__mas">⚠ Ezekben a koinoidban MÁS SZÁMÍTÁSSAL futnál (más maggal születtek — ott a koino képe eltérhet a '
        + 'többiekétől; ha ott maradsz, a régit futtasd): ' + el.mas.map((x) => '<strong>' + html(x.nev ?? rovid(x.koino)) + '</strong>').join(', ')
        + '</p>';
    }
    h += '<p class="koino-telepites__figyelem">' + html(el.figyelmeztetes) + '</p>';
    if (!hely.lehet) {
      h += '<p class="koino-megjegyzes">A csere ezen a készüléken nem megy: ' + html(hely.ok) + '</p>';
    } else if (el.teljes) {
      h += megerosites
        ? '<p class="koino-telepites__figyelem">Biztos? A futó program leáll, a kártya programja indul (a régi a ' + html(hely.regi)
          + ' mappában marad — a visszaút). Ha az új 30 mp alatt nem felel, a régi kerül vissza.</p><div class="koino-telepites__gombok">'
          + '<button type="button" class="koino-telepites__gomb" data-muvelet="megse">Mégse</button><button type="button" class="'
          + 'koino-telepites__gomb koino-telepites__gomb--fo" data-muvelet="telepitem">Igen, telepítem</button></div>'
        : '<div class="koino-telepites__gombok"><button type="button" class="koino-telepites__gomb koino-telepites__gomb--fo" '
          + 'data-muvelet="megerosites">⬇ Telepítem erre a készülékre…</button></div>';
    }
    tartalom.innerHTML = h + vissza;
    if (!el.teljes) {
      kodKereseGomb(k.azonosito).then((g) => { if (g) tartalom.querySelector('.koino-telepites__keres')?.appendChild(g); });
    }
  };

  const csere = async (ut, test) => {
    try {
      await csereKuldese(ut, test, { allapot: (a) => { folyamat = a; rajzol(); }, mondat: (m) => { csereMondat = m; } });
    } catch (hiba) {
      folyamat = null;
      megerosites = false;
      modal.hibaBeallitasa(hiba.message ?? 'A csere nem indult el.');
      rajzol();
    }
  };

  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    e.stopPropagation();
    const muvelet = gomb.dataset.muvelet;
    if (muvelet === 'megerosites') { megerosites = true; rajzol(); return; }
    // ⭐⭐ D132 (④a): a fejlesztési másolat (a meglévőt csak megerősítéssel írja felül — ④ (A))
    if (muvelet === 'masolat-megerosites') { ujMasolat = true; rajzol(); return; }
    if (muvelet === 'masolat-megse') { ujMasolat = false; rajzol(); return; }
    // ⭐⭐ D132 (④d): a programfrissítés feltöltése
    if (muvelet === 'frissites-urlap') { frissitesUrlap = true; rajzol(); return; }
    if (muvelet === 'frissites-megse') { frissitesUrlap = false; rajzol(); return; }
    if (muvelet === 'frissites') {
      const cim = tartalom.querySelector('input[name="frissitesCim"]')?.value.trim() ?? '';
      const leiras = tartalom.querySelector('input[name="frissitesLeiras"]')?.value.trim() || null;
      const pont = Number.parseInt(tartalom.querySelector('input[name="frissitesPont"]')?.value ?? '', 10);
      if (!cim) { modal.hibaBeallitasa('A programfrissítés címe kötelező.'); return; }
      gomb.disabled = true;
      gomb.textContent = 'Feltöltöm…';
      try {
        await apiPost('programfrissites', { cim, leiras, pont: Number.isSafeInteger(pont) ? pont : 100 });
        frissitesUrlap = false;
        tartalom.insertAdjacentHTML('afterbegin', '<p class="koino-kod__egyezik">✓ A programfrissítés kártyán — a pakliban látod („📦 '
          + 'programfrissítés”); a többiek a „🧬 Kód” fülről telepítik.</p>');
      } catch (hiba) {
        modal.hibaBeallitasa(hiba.message ?? 'A programfrissítés nem készült el.');
        gomb.disabled = false;
        gomb.textContent = '📦 Feltöltöm';
      }
      return;
    }
    // ⭐⭐ D132 (④c): a kipróbálás — előbb (ha a jelölő be van kapcsolva) a gyors próbák, aztán a megerősítés, aztán a csere
    if (muvelet === 'kiprobal-megse') { kiprobalasMegerosites = false; rajzol(); return; }
    if (muvelet === 'kiprobal') { await csere('program/kiprobal', { mindenkepp: el?.fejlesztes?.proba?.allapot === 'bukott' }); return; }
    if (muvelet === 'kiprobal-elso') {
      const jelolo = tartalom.querySelector('input[data-mezo="proba"]');
      probaKell = jelolo ? jelolo.checked : probaKell;
      const p = el?.fejlesztes?.proba;
      if (probaKell && !(p && (p.allapot === 'zold' || p.allapot === 'bukott'))) {
        try {
          await apiPost('program/proba', {});
        } catch (hiba) {
          modal.hibaBeallitasa(hiba.message ?? 'A gyors próbák nem indultak el.');
          return;
        }
        el = { ...el, fejlesztes: { ...el.fejlesztes, proba: { allapot: 'fut' } } };
        rajzol();
        clearInterval(probaFigyelo);
        probaFigyelo = setInterval(async () => {
          if (!document.body.contains(tartalom)) { clearInterval(probaFigyelo); return; }
          let uj = null;
          try { uj = await apiGet('telepites'); } catch { return; }
          if (uj?.fejlesztes?.proba?.allapot === 'fut') return;
          clearInterval(probaFigyelo);
          el = uj;
          kiprobalasMegerosites = true;
          rajzol();
        }, 2000);
        return;
      }
      kiprobalasMegerosites = true;
      rajzol();
      return;
    }
    // ⭐ (2026-12-02): ↻ a másolat előnézete újra — egy változtatás után nem kell bezárni és újranyitni az ablakot
    if (muvelet === 'ujranez') {
      console.log('telepitesMegnyitasa - ÚJRANÉZÉS - KEZDÉS');
      gomb.disabled = true;
      gomb.textContent = 'Nézem…';
      try {
        el = await apiGet('telepites');
      } catch (hiba) {
        modal.hibaBeallitasa(hiba.message ?? 'Az előnézet most nem kérdezhető le.');
      }
      kiprobalasMegerosites = false;
      rajzol();
      console.log('telepitesMegnyitasa - ÚJRANÉZÉS - VÉGE', { ugyanaz: el?.fejlesztes?.elonezet?.ugyanaz ?? null });
      return;
    }
    if (muvelet === 'masolat' || muvelet === 'masolat-uj') {
      gomb.disabled = true;
      gomb.textContent = 'Másolom…';
      try {
        const m = await apiPost('program/masolat', { uj: muvelet === 'masolat-uj' });
        // ⭐ (2026-12-03 — a nagy ⓘ-bővítés próbájának lelete): a TELJES állapot újra, az előnézettel — eddig csak a másolat helye
        // jött vissza, és a „▶ Kipróbálás” rész (a ↻-val) csak az ablak újranyitása után látszott
        try { el = await apiGet('telepites'); } catch { el = { ...el, fejlesztes: { hova: m.hova, van: m.van, mondat: m.mondat } }; }
      } catch (hiba) {
        modal.hibaBeallitasa(hiba.message ?? 'A másolat nem készült el.');
      }
      ujMasolat = false;
      rajzol();
      return;
    }
    if (muvelet === 'megse') { megerosites = false; rajzol(); return; }
    if (muvelet === 'telepitem') await csere('telepites', { kartya });
    if (muvelet === 'vissza') await csere('telepites/vissza', {});
  });

  masoloGombok(tartalom);   // ⭐ D132 (④a): az AI-nak szóló mondat másoló gombja
  await modal.init();
  modal.megnyitas();
  try {
    el = await apiGet('telepites' + (kartya ? '?kartya=' + encodeURIComponent(kartya) : ''));
    rajzol();
  } catch (hiba) {
    tartalom.innerHTML = '<p class="koino-megjegyzes">Az előnézet most nem kérdezhető le: ' + html(hiba.message) + '</p>';
  }
  console.log('telepitesMegnyitasa - VÉGE', { ugyanaz: el?.ugyanaz ?? null, teljes: el?.teljes ?? null });
  return modal;
}

/**
 * ⭐ AZ EREDMÉNY A BETÖLTÉSKOR: ha a program az imént cserélődött (vagy visszafordult), egyszer kimondja — ugyanazt az eredményt
 * ugyanabban a böngészőben csak egyszer (a `localStorage` jegyzi — ha nincs, minden betöltéskor, amíg friss).
 */
export async function telepitesEredmenyenekKimondasa() {
  let a;
  try { a = await apiGet('telepites'); } catch { return; }
  const u = a?.utolso;
  if (!u || !u.mikor || !['kesz', 'visszafordult', 'bukott'].includes(u.allapot) || Date.now() - u.mikor > EREDMENY_FRISS) return;
  let latott = null;
  try { latott = localStorage.getItem(LATOTT_KULCS); } catch { /* privát ablak */ }
  if (latott === String(u.mikor)) return;
  try { localStorage.setItem(LATOTT_KULCS, String(u.mikor)); } catch { /* privát ablak */ }
  console.log('telepitesEredmenyenekKimondasa', { allapot: u.allapot });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-telepites';
  tartalom.innerHTML = '<p class="' + (u.allapot === 'kesz' ? 'koino-kod__egyezik' : 'koino-kod__mas') + '">' + html(u.mondat) + '</p>'
    + (a.regiVan && a.hely?.lehet ? '<p class="koino-telepites__megjegyzes">Ha mégsem ezt akarod: a téren, a menüben (☰) „🧬 A '
      + 'program ezen a készüléken…” ablakában visszaállhatsz az előzőre.</p>' : '');
  const modal = new Modal(MODAL_KONTENER, {
    cim: u.allapot === 'kesz' ? (u.vissza ? '↩ Visszaálltál' : '⬇ Telepítve') : '⚠ A telepítés',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Rendben', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  await modal.init();
  modal.megnyitas();
}
