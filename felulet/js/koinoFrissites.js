// felulet/js/koinoFrissites.js

// Felelősség: ⭐⭐ D139 (a program frissítése a lapról, 2026-12-14) — „🔄 A PROGRAM FRISSÍTÉSE…” — koinos többlet, a prototípusban
// nincs ilyen. Csaba: „kéne a frissítésre is egy menüpont.” — az „e-ember jogosultság szerint admin” alapelv (`docs/felulet_terv.md`)
// első alkalmazása: azt, hogy mikor frissül a program a készüléken, a tag dönti el, a lapról.
//   · FR1 (A): a forrás a GitHub (a telepítő sorokéval egy tár); amit egy kártya kínál, az a kártyáról érhető el (nem itt);
//   · FR2 (A) (Csaba: „Csak ha megnyitom”): a GitHubot az ablak MEGNYITÁSA kérdezi (`/api/frissites`) — a lap magától soha;
//   · AZ ELŐNÉZET: ugyanaz-e, mint a futó (akkor: a legfrissebb fut); ha nem, rétegenként mi változik (a mag, a felület, a többi);
//   · FR3 (A) (Csaba: „Igen, figyelmeztetéssel”): ha a frissítés a számítás MAGJÁT is változtatja, pirosan kimondja, és megnevezi,
//     melyik koinodban futnál más számítással — a „🔄 Frissítem” csak a külön jelölővel nyomható;
//   · A CSERE: ugyanaz, mint a kártyáról (D125 — `koinoTelepites.js` `csereKuldese`): a futó leáll, az új egy ÚJ fülön nyílik meg; a
//     régi a `-regi`-ben — a visszaút a „🧬 A program ezen a készüléken” ablakában.
//
// ⭐ A lap csak rajzol (7. szabály): a letöltést, az összevetést és a cserét a program végzi (`koino.js` `frissitesElonezete`,
// `frissites` — ugyanaz, mint a `telepit frissites` parancsé). Használja: `terMenu.js` (a tér ☰-ja).

import Modal from './components/modals/Modal.js';
import { apiGet } from './utils/apiHelper.js';
import { retegHtml, csereAllasHtml, csereKuldese } from './koinoTelepites.js';

const MODAL_KONTENER = 'modal-kontener';

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rovid = (az) => String(az ?? '').slice(0, 12) + '…';

// ===================================
// AZ ELŐNÉZET
// ===================================

/**
 * Az előnézet HTML-je (a program `frissitesElonezete`-jéből).
 * @param {Object} el
 * @param {boolean} magJelolve - a mag-figyelmeztetés jelölője be van-e jelölve
 */
function elonezetHtml(el, magJelolve) {
  const forras = '<p class="koino-telepites__megjegyzes koino-frissites__forras">A forrás: <code>' + html(el.forras) + '</code>'
    + (el.commit ? ' · <code title="' + html(el.commit) + '">' + html(el.commit.slice(0, 7)) + '</code>' : '') + '</p>';
  if (el.ugyanaz) {
    return '<p class="koino-kod__egyezik koino-frissites__legfrissebb">✓ A legfrissebb program fut ezen a készüléken — nincs mit '
      + 'frissíteni.</p>' + forras + ujraGomb();
  }
  let h = '<p class="koino-telepites__leiras">A GitHubon újabb program van, mint ami ezen a készüléken fut.</p>' + forras
    + '<p class="koino-telepites__leiras">Az új: <code title="' + html(el.kod?.lenyomat) + '">' + html(rovid(el.kod?.lenyomat))
    + '</code> · a futó: <code title="' + html(el.sajat?.lenyomat) + '">' + html(rovid(el.sajat?.lenyomat)) + '</code></p>';
  const magMas = el.mag?.egyezik !== true;
  h += '<ul class="koino-telepites__retegek">'
    + retegHtml(magMas ? '⚠ A számítás magja (más!)' : 'A számítás magja', el.retegek?.mag ?? [], magMas)
    + retegHtml('A felület', el.retegek?.felulet ?? []) + retegHtml('A többi (a protokoll, a helyi viselkedés)', el.retegek?.tobbi ?? [])
    + '</ul><p class="koino-telepites__megjegyzes">' + (el.retegek?.ugyanaz ?? 0) + ' fájl változatlan.</p>';
  // ⭐ FR3 (A): a mag változása — kimondva, nem tiltva; a megerősítés külön jelölő
  if (magMas) {
    h += '<div class="koino-frissites__mag"><p class="koino-kod__mas"><strong>⚠ A frissítés a számítás MAGJÁT is változtatja.</strong>'
      + (el.mag?.hiba ? ' (Az új mag nem olvasható: ' + html(el.mag.hiba) + '.)' : '') + '</p>'
      + (el.mas?.length
        ? '<p class="koino-kod__mas">Ezekben a koinoidban más számítással futnál, mint amivel létrejöttek — ott a többiek mást láthatnak: '
          + el.mas.map((x) => '<strong>' + html(x.nev ?? rovid(x.koino)) + '</strong>').join(', ') + '</p>'
        : '')
      + '<label class="koino-frissites__jelolo"><input type="checkbox" data-mezo="mag"' + (magJelolve ? ' checked' : '')
      + '> Értem: a számítás magja változik — így is frissítem.</label></div>';
  }
  if (!el.hely?.lehet) {
    return h + '<p class="koino-megjegyzes">A csere ezen a készüléken nem megy: ' + html(el.hely?.ok) + '</p>' + ujraGomb();
  }
  h += '<div class="koino-telepites__gombok">' + ujraGomb(true)
    + '<button type="button" class="koino-telepites__gomb koino-telepites__gomb--fo" data-muvelet="frissitem"'
    + (magMas && !magJelolve ? ' disabled' : '') + '>🔄 Frissítem</button></div>';
  return h;
}

/** A „↻ Újra megnézem” gomb (egy új letöltés). */
function ujraGomb(belul = false) {
  const g = '<button type="button" class="koino-telepites__gomb" data-muvelet="ujra">↻ Újra megnézem</button>';
  return belul ? g : '<div class="koino-telepites__gombok">' + g + '</div>';
}

// ===================================
// AZ ABLAK
// ===================================

/**
 * ⭐⭐ A FRISSÍTÉS ABLAKA — megnyitáskor kérdezi a GitHubot (FR2), az előnézet, a mag-jelölő (FR3), és a csere.
 */
export async function frissitesMegnyitasa() {
  console.log('frissitesMegnyitasa - KEZDÉS');
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-telepites koino-frissites';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🔄 A program frissítése',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  let el = null;
  let hiba = null;
  let magJelolve = false;
  let folyamat = null;   // null | 'kuld' | 'leallt' | 'ujraindult' | 'nem-indult' | 'nem-allt-le'
  let csereMondat = '';

  const rajzol = () => {
    if (folyamat) { tartalom.innerHTML = csereAllasHtml(folyamat, csereMondat, el?.hely?.platform ?? null); return; }
    if (hiba) {
      tartalom.innerHTML = '<p class="koino-megjegyzes koino-frissites__hiba">' + html(hiba) + '</p>' + ujraGomb();
      return;
    }
    if (!el) {
      tartalom.innerHTML = '<p class="koino-telepites__allas koino-frissites__kerdez">⏳ A GitHubot kérdezem — a program letölti a '
        + 'legfrissebb változatot, és összeveti a futóval…</p>';
      return;
    }
    tartalom.innerHTML = elonezetHtml(el, magJelolve);
  };

  const betolt = async () => {
    el = null;
    hiba = null;
    magJelolve = false;
    rajzol();
    try {
      el = await apiGet('frissites');
    } catch (h) {
      hiba = h.message ?? 'A GitHub most nem kérdezhető.';
    }
    rajzol();
  };

  tartalom.addEventListener('change', (e) => {
    if (e.target.matches?.('input[data-mezo="mag"]')) {
      magJelolve = e.target.checked;
      const gomb = tartalom.querySelector('button[data-muvelet="frissitem"]');
      if (gomb) gomb.disabled = !magJelolve;
    }
  });
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    e.stopPropagation();
    if (gomb.dataset.muvelet === 'ujra') { await betolt(); return; }
    if (gomb.dataset.muvelet === 'frissitem') {
      try {
        await csereKuldese('frissites', { kod: el?.kod?.lenyomat ?? null, mag: magJelolve },
          { allapot: (a) => { folyamat = a; rajzol(); }, mondat: (m) => { csereMondat = m; } });
      } catch (h) {
        folyamat = null;
        modal.hibaBeallitasa(h.message ?? 'A frissítés nem indult el.');
        rajzol();
      }
    }
  });

  await modal.init();
  modal.megnyitas();
  await betolt();
  console.log('frissitesMegnyitasa - VÉGE', { ugyanaz: el?.ugyanaz ?? null, hiba });
  return modal;
}
