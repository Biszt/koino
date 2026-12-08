// felulet/js/koinoAltalanos.js

// Felelősség: ⭐⭐ D134 (②c, K4 (A) — Csaba, 2026-12-07: „k1-4.: elfogadom a javaslataidat”): AZ ÁLTALÁNOS JAVASLAT LÉTREHOZÁSA A
// LAPON — a gondolat kártyájának menüjéből („📢 Általános javaslat létrehozása”). Az álláspont (a címe), az indoklás, a kezdő
// tudatpont; megerősítés után `POST /api/altalanos` (a program ugyanazt teszi, mint az `altalanos` parancs).
//
// ===== MIÉRT KÜLÖN ABLAK =====
//
// A szerkesztési javaslat ablaka (az örökölt `JavaslatModal`) a gondolat MEGVÁLTOZTATÁSÁRÓL szól (módosítás, áthelyezés, törlés,
// egyesítés). Az általános javaslat a közösség ÁLLÁSPONTJA — nem hajtódik végre semmi, saját gépezete van (D134: a kör a gondolat
// tulajdonosai, saját küszöbök, rögzített szavazási idő, utána élő állás). Egy ablak = egy dolog.
//
// ⭐ (D129 13.) Magyarázó szöveg nincs az ablakban — a címnél és a mezőknél az ⓘ mondja el (`koinoMagyarazat.js`).
//
// Használja: felulet/js/components/kartya/GondolatKartya.js (a menüpont).

import Modal from './components/modals/Modal.js';
import { apiPost } from './utils/apiHelper.js';

const MODAL_KONTENER = 'modal-kontener';
const CIM_KORLAT = 200;
const ALAP_PONT = 10;

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Megnyitja az általános javaslat ablakát egy gondolat alá.
 * @param {Object} b
 * @param {string} b.helyId - a gondolat azonosítója (a hely)
 * @param {string} [b.helyCim] - a gondolat címe (csak a kiírásnak)
 * @param {Function} [b.onSiker] - a sikeres beküldés után (a pakli újratöltése)
 * @returns {Promise<Modal>}
 */
export async function altalanosJavaslatMegnyitasa({ helyId, helyCim = null, onSiker = null } = {}) {
  console.log('altalanosJavaslatMegnyitasa - KEZDÉS', { helyId });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-altalanos';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '📢 Általános javaslat',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });

  // ===== AZ ÁLLAPOT =====
  const ertekek = { allaspont: '', indoklas: '', pont: ALAP_PONT };
  let megerosites = false;
  let folyamatban = false;
  let siker = null;

  // ===== A RAJZ =====
  const rajzol = () => {
    if (siker) {
      tartalom.innerHTML = '<p class="koino-altalanos__siker">✅ Az általános javaslat beadva: <strong>' + html(siker.cim)
        + '</strong> — a kártyája a gondolat alatt van, a tulajdonosai szavazhatnak rá.</p>';
      return;
    }
    const ki = folyamatban || megerosites ? ' disabled' : '';
    tartalom.innerHTML = (helyCim ? '<p class="koino-altalanos__hely">A gondolat: <strong>' + html(helyCim) + '</strong></p>' : '')
      + '<label class="koino-altalanos__mezo">Az álláspont <input type="text" data-mezo="allaspont" maxlength="' + CIM_KORLAT
      + '" value="' + html(ertekek.allaspont) + '"' + ki + '></label>'
      + '<label class="koino-altalanos__mezo">Indoklás <textarea data-mezo="indoklas" rows="4"' + ki + '>' + html(ertekek.indoklas)
      + '</textarea></label>'
      + '<label class="koino-altalanos__mezo">Tudatpont a javaslatra <input type="number" data-mezo="pont" min="1" value="'
      + html(ertekek.pont) + '"' + ki + '></label>'
      + (megerosites
        ? '<p class="koino-altalanos__figyelem">Biztos? A javaslat aláírt esemény — nem vonható vissza.</p>'
          + '<div class="koino-altalanos__gombok"><button type="button" class="koino-altalanos__gomb" data-muvelet="megse"'
          + (folyamatban ? ' disabled' : '') + '>Mégse</button><button type="button" class="koino-altalanos__gomb koino-altalanos__gomb--fo" '
          + 'data-muvelet="bekuldom"' + (folyamatban ? ' disabled' : '') + '>' + (folyamatban ? 'Beküldöm…' : 'Igen, beküldöm') + '</button></div>'
        : '<div class="koino-altalanos__gombok"><button type="button" class="koino-altalanos__gomb koino-altalanos__gomb--fo" '
          + 'data-muvelet="megerosites"' + (ertekek.allaspont.trim() ? '' : ' disabled') + '>Beküldöm…</button></div>');
  };
  const gombAllapot = () => {
    const g = tartalom.querySelector('button[data-muvelet="megerosites"]');
    if (g) g.disabled = !ertekek.allaspont.trim();
  };

  // ===== AZ ESEMÉNYEK =====
  tartalom.addEventListener('input', (e) => {
    const m = e.target.dataset?.mezo;
    if (m === 'allaspont') ertekek.allaspont = e.target.value;
    else if (m === 'indoklas') ertekek.indoklas = e.target.value;
    else if (m === 'pont') ertekek.pont = Number.parseInt(e.target.value, 10);
    gombAllapot();
  });
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    const m = gomb.dataset.muvelet;
    if (m === 'megerosites') { megerosites = true; rajzol(); return; }
    if (m === 'megse') { megerosites = false; rajzol(); return; }
    if (m !== 'bekuldom') return;
    folyamatban = true;
    rajzol();
    try {
      siker = await apiPost('altalanos', {
        helyId,
        allaspont: ertekek.allaspont.trim(),
        indoklas: ertekek.indoklas.trim() || null,
        kezdoTudatpont: Number.isInteger(ertekek.pont) && ertekek.pont > 0 ? ertekek.pont : ALAP_PONT
      });
    } catch (hiba) {
      modal.hibaBeallitasa(hiba.message ?? 'Az általános javaslat nem ment be.');
      folyamatban = false;
      megerosites = false;
      rajzol();
      return;
    }
    folyamatban = false;
    rajzol();
    console.log('altalanosJavaslatMegnyitasa - beküldve', { javaslat: siker?.javaslat?._id });
    if (typeof onSiker === 'function') onSiker(siker);
  });

  await modal.init();
  modal.megnyitas();
  rajzol();
  console.log('altalanosJavaslatMegnyitasa - VÉGE');
  return modal;
}
