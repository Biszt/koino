// felulet/js/koinoEltavolitas.js

// Felelősség: ⭐⭐ D136 (②) — „🗑 A KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL” A LAPON — koinos többlet, a prototípusban nincs ilyen (ott
// nem volt mit a készülékről törölni). Csaba (2026-12-10): „legyen olyan menüpont, ahól törőlni lehet a koino-t teljessen az
// eszközről, úgy hogy mindent letöről amit fel rakott”:
//   · A KÖR (TE1 (B)): az egész program (minden koinoval, az adattal), vagy egy koino;
//   · A TERV: mi törlődik (mappánként a fájlok száma és mérete), és mi marad (amit a koinoba írtál, a tagságod, a többi készüléked);
//   · A CSOMAGOK (TE3): a Node.js (Termuxon a `nodejs`, `git`, `procps`) csak ha bejelölöd — alapból marad (más program is
//     használhatja); a jelölő mellett, hogy a koino tette-e fel;
//   · A CSERE-KULCS (TE2 (A)): ha ezen a készüléken van az azonosság kulcsa, a törlés gombja a nyugtázásig nem nyomható;
//   · A MEGERŐSÍTÉS: kétszeri kattintás — a második indít. A program leáll; a lap ezután nem kap választ (előre kimondva).
//
// ⭐ A lap csak rajzol (7. szabály): a tervet és a törlést a program végzi (`koino.js` `/api/eltavolitas` — ugyanaz, mint az
// `eltavolitas` parancsé; `js/telepites/eltavolitas.js`). Használja: `foMenu.js`.

import Modal from './components/modals/Modal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';

const MODAL_KONTENER = 'modal-kontener';

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Egy méret emberi alakban (mint a program `meretSzovege`-je). */
function meretSzovege(bajt) {
  if (bajt < 1024) return bajt + ' bájt';
  if (bajt < 1024 * 1024) return (bajt / 1024).toFixed(1).replace('.', ',') + ' KB';
  return (bajt / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
}

/** A terv: mi törlődik, a csomagok jelölői, mi marad, és (ha kell) a csere-kulcs nyugtázása. */
function tervHtml(t, valasz) {
  if (!t.lehet) return '<p class="koino-eltavolitas__figyelem">⚠ ' + html(t.ok) + '</p>';
  let h = '<h4>Törlődik <span class="koino-eltavolitas__meret">(' + t.osszes.fajl + ' fájl, ' + meretSzovege(t.osszes.bajt)
    + ')</span></h4><ul class="koino-eltavolitas__lista">'
    + t.torlendo.map((x) => '<li>' + html(x.leiras) + ': <code>' + html(x.ut) + '</code>'
      + (x.mi === 'mappa' ? ' <span class="koino-eltavolitas__meret">(' + x.fajl + ' fájl, ' + meretSzovege(x.bajt) + ')</span>' : '')
      + '</li>').join('');
  if (t.termuxSor) h += '<li>' + html(t.termuxSor.leiras) + ': <code>' + html(t.termuxSor.ut) + '</code></li>';
  if (t.bejegyzes) h += '<li>' + html(t.bejegyzes.leiras) + '</li>';   // ⭐ D136 (③)
  if (t.kor === 'koino' && t.becenevek?.length) h += '<li>a becenevei ezen a készüléken: ' + html(t.becenevek.join(', ')) + '</li>';
  h += '</ul>';
  if (t.csomagok.length) {
    h += '<h4>Csak ha bejelölöd</h4><ul class="koino-eltavolitas__lista koino-eltavolitas__csomagok">'
      + t.csomagok.map((c) => '<li><label><input type="checkbox" data-csomag="' + html(c.nev) + '"'
        + (valasz.csomagok.includes(c.nev) ? ' checked' : '') + '> a ' + html(c.felirat) + ' <span class="koino-eltavolitas__meret">('
        + html(c.eredetSzoveg) + ')</span></label></li>').join('') + '</ul>';
  }
  h += '<h4>Megmarad</h4><ul class="koino-eltavolitas__lista">' + t.megmarad.map((m) => '<li>' + html(m) + '</li>').join('') + '</ul>';
  if (t.nyugtaKell) {
    h += '<div class="koino-eltavolitas__csere">' + t.csereKulcsSorai.map((s) => '<p>' + html(s.trim()) + '</p>').join('')
      + '<label class="koino-eltavolitas__nyugta"><input type="checkbox" data-nyugta' + (valasz.nyugta ? ' checked' : '') + '> Nyugtázom: a '
      + 'csere-kulcsom el van mentve (vagy tudom, hogy a segítőim állíthatnak helyre).</label></div>';
  }
  return h;
}

/**
 * ⭐⭐ A TÖRLÉS ABLAKA.
 * @param {{koino?: string|null}} [b] - ⭐⭐ D138 ③: a koinó-kártya ☰-jából EZ a koino, előre kiválasztva (nélküle: az egész program)
 */
export async function eltavolitasMegnyitasa({ koino: elore = null } = {}) {
  console.log('eltavolitasMegnyitasa - KEZDÉS', { elore });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-eltavolitas';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🗑 A koino törlése erről a készülékről',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });
  let koinok = [];
  let kor = elore ? 'koino' : 'egesz';
  let koino = elore ?? '';
  let terv = null;
  let hiba = '';
  let megerosites = false;
  let kesz = null;     // a program válasza az indításra (a mondata)
  const valasz = { csomagok: [], nyugta: false };

  const rajzol = () => {
    if (kesz) {
      tartalom.innerHTML = '<p class="koino-eltavolitas__siker">✓ ' + html(kesz.mondat) + '</p>'
        + '<p class="koino-eltavolitas__megjegyzes">' + (kesz.kor === 'koino'
          ? 'A koino újraindul — a lapja egy új fülön nyílik meg' + (kesz.rendszer === 'termux' ? ' (a Termuxban: koino lap)' : '') + '. Ez a fül bezárható.'
          : 'Ez a fül ezután nem kap választ — bezárható.') + '</p>';
      return;
    }
    const koinoValaszto = '<select data-koino' + (kor === 'koino' ? '' : ' disabled') + '><option value="">— válassz —</option>'
      + koinok.map((k) => '<option value="' + html(k.azonosito) + '"' + (k.azonosito === koino ? ' selected' : '') + '>'
        + html(k.nev ?? k.azonosito.slice(0, 8) + '…') + '</option>').join('') + '</select>';
    let h = '<div class="koino-eltavolitas__kor">'
      + '<label><input type="radio" name="kor" value="egesz"' + (kor === 'egesz' ? ' checked' : '') + '> Az egész program (minden koinoval)</label>'
      + '<label><input type="radio" name="kor" value="koino"' + (kor === 'koino' ? ' checked' : '') + '> Egy koino: ' + koinoValaszto + '</label>'
      + '</div>';
    if (hiba) h += '<p class="koino-eltavolitas__figyelem">⚠ ' + html(hiba) + '</p>';
    if (kor === 'koino' && !koino) {
      tartalom.innerHTML = h;
      return;
    }
    if (!terv) {
      tartalom.innerHTML = h + '<p class="koino-eltavolitas__megjegyzes">⏳ A terv készül…</p>';
      return;
    }
    h += tervHtml(terv, valasz);
    if (terv.lehet) {
      const nyomhato = !terv.nyugtaKell || valasz.nyugta;
      h += megerosites
        ? '<p class="koino-eltavolitas__figyelem">Biztos? A koino leáll, és a törlés nem vonható vissza.</p>'
          + '<div class="koino-eltavolitas__gombok"><button type="button" class="koino-eltavolitas__gomb" data-muvelet="megse">Mégse</button>'
          + '<button type="button" class="koino-eltavolitas__gomb koino-eltavolitas__gomb--veszely" data-muvelet="torles">🗑 Igen, törlöm</button></div>'
        : '<div class="koino-eltavolitas__gombok"><button type="button" class="koino-eltavolitas__gomb koino-eltavolitas__gomb--veszely" '
          + 'data-muvelet="megerosites"' + (nyomhato ? '' : ' disabled') + '>🗑 Törlés…</button></div>';
    }
    tartalom.innerHTML = h;
  };

  const tervKerese = async () => {
    terv = null;
    hiba = '';
    megerosites = false;
    valasz.csomagok = [];
    valasz.nyugta = false;
    rajzol();
    if (kor === 'koino' && !koino) return;
    try {
      terv = await apiGet('eltavolitas' + (kor === 'koino' ? '?koino=' + encodeURIComponent(koino) : ''));
    } catch (e) {
      hiba = e.message;
      terv = null;
    }
    rajzol();
  };

  tartalom.addEventListener('change', (e) => {
    const c = e.target;
    if (c.name === 'kor') {
      kor = c.value;
      tervKerese();
    } else if (c.dataset.koino !== undefined) {
      koino = c.value;
      tervKerese();
    } else if (c.dataset.csomag) {
      valasz.csomagok = c.checked ? [...new Set([...valasz.csomagok, c.dataset.csomag])] : valasz.csomagok.filter((x) => x !== c.dataset.csomag);
    } else if (c.dataset.nyugta !== undefined) {
      valasz.nyugta = c.checked;
      megerosites = false;
      rajzol();
    }
  });

  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb) return;
    const m = gomb.dataset.muvelet;
    if (m === 'megerosites') { megerosites = true; rajzol(); return; }
    if (m === 'megse') { megerosites = false; rajzol(); return; }
    if (m !== 'torles') return;
    gomb.disabled = true;
    try {
      kesz = await apiPost('eltavolitas', { ...(kor === 'koino' ? { koino } : {}), nyugta: valasz.nyugta, csomagok: valasz.csomagok });
    } catch (err) {
      hiba = err.message;
      megerosites = false;
    }
    rajzol();
  });

  rajzol();
  await modal.init?.();
  modal.megnyitas();
  try {
    koinok = (await apiGet('ter'))?.kartyak ?? [];   // a tér kártyái: a készüléken lévő koinok
  } catch { koinok = []; }
  await tervKerese();
  console.log('eltavolitasMegnyitasa - VÉGE');
}
