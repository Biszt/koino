// felulet/js/koinoBekapcsolodas.js

// Felelősség: ⭐⭐ A BEKAPCSOLÓDÁS A FELÜLETEN (D118 ⑥) — koinos többlet, a prototípusban nincs ilyen: a GYERMEK koinó-kártyájának ☰
// „🌿 Bekapcsolódom ide…” pontja ezt az ablakot nyitja (D138 ③, ④ — előtte a fő menü „🌿 Bekapcsolódás…”-a). A mostani koino ismert gyermekei (ezen a készüléken), mindegyiknél: bekapcsolódhatok-e (ha nem,
// miért — a program mondja ki), a gyermek kerete, a hozott pontjaim; ha nem férnek a kerethez (KZ3), az elhagyandók
// kiválasztása; és a megerősítés után a bekapcsolódás (egy esemény a gyermekben — itt semmi nem íródik: megmaradsz, D127).
//
// ⭐ A lap csak rajzol (7. szabály): az előkészítést és a bekapcsolódást a program végzi (`koino.js` `bekapcsolodasElonezete`,
// `bekapcsolodasVegrehajtasa` — ugyanaz, mint a `bekapcsolodas` parancsé), a lap a kapu útvonalán kérdez (`GET` / `POST /api/bekapcsolodas`).
// ⚠️ A hatókör kimondva: csak a készüléken ismert gyermekek látszanak (a gyermek születését a csere vagy egy fájl hozza).
//
// Használja: `terNezet.js`.

import Modal from './components/modals/Modal.js';
import { apiGet, apiPost } from './utils/apiHelper.js';

const MODAL_KONTENER = 'modal-kontener';

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rovid = (az) => String(az ?? '').slice(0, 8) + '…';

/**
 * A bekapcsolódás ablaka.
 * @param {{terMegnyitasa?: Function|null, gyermek?: string|null}} [b] - a sikeres bekapcsolódás után a tér nyitható (ott a
 *   családfa); ⭐⭐ D138 ③: a `gyermek` — a koinó-kártya ☰-jából („🌿 Bekapcsolódom ide…”, a GYERMEK kártyáján): csak az ő sora látszik
 */
export async function bekapcsolodasMegnyitasa({ terMegnyitasa = null, gyermek = null } = {}) {
  console.log('bekapcsolodasMegnyitasa - KEZDÉS', { gyermek });
  const tartalom = document.createElement('div');
  tartalom.className = 'koino-bekapcsolodas';
  const modal = new Modal(MODAL_KONTENER, {
    cim: '🌿 Bekapcsolódás egy gyermek-koinoba',
    meret: 'alap',
    tartalom,
    gombok: [{ felirat: 'Bezárás', tipus: 'masodlagos', akcio: () => modal.bezaras() }]
  });

  let elonezet = null;
  let megerosites = null;          // a gyermek, akinél a megerősítés látszik
  let folyamatban = false;
  let siker = null;                // a sikeres bekapcsolódás válasza
  const elhagyott = new Map();     // gyermek → Set(entitás) — amit a gyermekbe NEM hozok (KZ3)

  const elhagyottja = (g) => elhagyott.get(g.azonosito) ?? new Set();
  const osszeg = (g) => g.pontok.filter((p) => !elhagyottja(g).has(p.azonosito)).reduce((s, p) => s + p.pont, 0);

  // ----- EGY GYERMEK SORA -----
  const gyermekSora = (g) => {
    const nev = g.nev ? html(g.nev) : '<em>nem ismert a neve</em>';
    let resz = '<div class="koino-bekapcsolodas-sor' + (g.lehet ? '' : ' koino-bekapcsolodas-sor--nem') + '" data-gyermek="'
      + html(g.azonosito) + '">'
      + '<div class="koino-bekapcsolodas-sor__cim">' + nev + ' <span class="koino-bekapcsolodas-sor__az">' + html(rovid(g.azonosito)) + '</span></div>';
    if (!g.lehet) {
      // ⚠️ Az ok a programé (az előkészítés kimondott oka) — a lap nem talál ki semmit.
      return resz + '<div class="koino-bekapcsolodas-sor__allas">Nem bekapcsolódhatsz ide: ' + html(g.ok ?? '?') + '</div></div>';
    }
    const ossz = osszeg(g);
    const nemFer = ossz > g.keret;
    resz += '<div class="koino-bekapcsolodas-sor__allas">A kerete: <strong>' + g.keret + '</strong> tudatpont · a hozott pontjaid: <strong>'
      + ossz + '</strong>' + (nemFer ? ' — <span class="koino-bekapcsolodas-sor__hiba">nem fér: hagyj el legalább ' + (ossz - g.keret)
      + ' pontnyit</span>' : '') + (g.lancPont !== null
        ? ' · a lánc-pontod: a ' + g.lancPont + '. eseményed (a gyermek születése előtti utolsó)'
        // ⭐⭐ D132 (KV1 (A)): a szülő minden tagja bekapcsolódhat — aki a gyermek születése után lépett be, annak elölről indul
        : ' · a gyermek születése után léptél ide — a gyermekben a láncod elölről indul') + '</div>';
    if (g.pontok.length) {
      resz += '<ul class="koino-bekapcsolodas-sor__pontok">' + g.pontok.map((p) => '<li><label>'
        + '<input type="checkbox" data-gyermek="' + html(g.azonosito) + '" data-az="' + html(p.azonosito) + '"'
        + (elhagyottja(g).has(p.azonosito) ? ' checked' : '') + (folyamatban ? ' disabled' : '') + '> elhagyom · '
        + (p.cim ? html(p.cim) : '<em>' + html(rovid(p.azonosito)) + '</em>') + ' — ' + p.pont + ' pont</label></li>').join('')
        + '</ul>';
    } else {
      resz += '<p class="koino-megjegyzes">A gyermek születése előtti entitásokon most nincs pontod — súlyt nem hozol, a tagságodat igen.</p>';
    }
    // ⭐⭐ D132 (KV8 (A)): ha a gyermek olyan profil-mezőt kér, amit ez a koino nem, a tagsághoz ott egy tag tanúsítása kell — előre kimondva
    if ((g.hianyzoMezok ?? []).length) {
      resz += '<p class="koino-bekapcsolodas-sor__figyelem">A gyermek profilt kér (' + html(g.hianyzoMezok.join(', ')) + '), amit ez a '
        + 'koino nem — a bekapcsolódás után a tagságodhoz egy gyermekbeli tagnak tanúsítania kell: add meg ott a profilodat, és kérj '
        + 'tőle meghívót (a meghívód a bekapcsolódásodra szól).</p>';
    }
    if (megerosites === g.azonosito) {
      resz += '<p class="koino-bekapcsolodas-sor__figyelem">Biztos? A bekapcsolódás a gyermekben aláírt esemény — '
        + 'nem vonható vissza. A gyermekbe a MOSTANI pontjaid jönnek, a gyermek születése előtti entitásokra (az elhagyottak nélkül), és a tagságod; '
        + 'a születése utáni tevékenységed itt marad. Ebben a koinoban a pontjaid megmaradnak — a két koinoban külön kereted van.</p>'
        + '<div class="koino-bekapcsolodas-sor__gombok">'
        + '<button type="button" class="koino-bekapcsolodas-sor__gomb" data-muvelet="megse"' + (folyamatban ? ' disabled' : '') + '>Mégse</button>'
        + '<button type="button" class="koino-bekapcsolodas-sor__gomb koino-bekapcsolodas-sor__gomb--fo" data-muvelet="bekapcsolodom"'
        + (folyamatban || nemFer ? ' disabled' : '') + '>' + (folyamatban ? 'Bekapcsolódom…' : 'Igen, bekapcsolódom') + '</button></div>';
    } else {
      resz += '<div class="koino-bekapcsolodas-sor__gombok"><button type="button" class="koino-bekapcsolodas-sor__gomb koino-bekapcsolodas-sor__gomb--fo"'
        + ' data-muvelet="megerosites"' + (nemFer || folyamatban ? ' disabled' : '') + '>Bekapcsolódom ide…</button></div>';
    }
    return resz + '</div>';
  };

  // ----- AZ ABLAK TARTALMA -----
  const rajzol = () => {
    if (siker) {
      tartalom.innerHTML = '<p class="koino-bekapcsolodas__siker">✅ Bekapcsolódtál: <strong>' + html(siker.nev ?? rovid(siker.gyermek))
        + '</strong>.</p><p class="koino-bekapcsolodas__leiras">' + (siker.lancPont !== null ? 'A lánc-pontod: a ' + siker.lancPont
          + '. eseményed' : 'A gyermekben a láncod elölről indult') + ' · a hozott pontjaid: '
        + siker.hozottOsszeg + ' (' + siker.hozott + ' entitáson' + (siker.elhagyva ? ', elhagyva ' + siker.elhagyva : '')
        + ') · a gyermekbe vitt múlt: ' + siker.vitt + ' új esemény. A többi készülék a következő cserén tudja meg.</p>'
        + ((siker.hianyzoMezok ?? []).length ? '<p class="koino-bekapcsolodas-sor__figyelem">A gyermek profilt kér ('
          + html(siker.hianyzoMezok.join(', ')) + ') — a tagságodhoz egy gyermekbeli tagnak tanúsítania kell: add meg ott a profilodat, '
          + 'és kérj tőle meghívót.</p>' : '')
        + (terMegnyitasa ? '<div class="koino-bekapcsolodas-sor__gombok"><button type="button" class="koino-bekapcsolodas-sor__gomb '
          + 'koino-bekapcsolodas-sor__gomb--fo" data-muvelet="ter">A tér megnyitása</button></div>' : '');
      return;
    }
    const gyermekek = (elonezet?.gyermekek ?? []).filter((g) => !gyermek || g.azonosito === gyermek);
    // ⭐ (D129 13. — Csaba, 2026-12-06: csak az ⓘ magyaráz): a bevezető kikerült — az ablak címénél az ⓘ mondja el
    tartalom.innerHTML = (elonezet?.megjegyzes ? '<p class="koino-megjegyzes">' + html(elonezet.megjegyzes) + '</p>' : '')
      + (gyermekek.length ? gyermekek.map(gyermekSora).join('')
        // ⭐ (D129 13. (B) — Csaba, 2026-12-06: a tipp az ⓘ-ben): honnan jön egy gyermek, az ablak ⓘ-je mondja
        : '<p class="koino-megjegyzes">Ennek a koinonak nincs ismert gyermeke ezen a készüléken.</p>');
  };

  const betolt = async () => {
    elonezet = await apiGet('bekapcsolodas');
    rajzol();
  };

  // ----- AZ ELHAGYÁS (KZ3) -----
  tartalom.addEventListener('change', (e) => {
    const jelolo = e.target.closest('input[type="checkbox"][data-az]');
    if (!jelolo) return;
    const g = jelolo.dataset.gyermek;
    if (!elhagyott.has(g)) elhagyott.set(g, new Set());
    if (jelolo.checked) elhagyott.get(g).add(jelolo.dataset.az);
    else elhagyott.get(g).delete(jelolo.dataset.az);
    rajzol();
  });

  // ----- A GOMBOK -----
  tartalom.addEventListener('click', async (e) => {
    const gomb = e.target.closest('button[data-muvelet]');
    if (!gomb || gomb.disabled) return;
    const muvelet = gomb.dataset.muvelet;
    if (muvelet === 'ter') {
      modal.bezaras();
      await terMegnyitasa?.();
      return;
    }
    const sor = gomb.closest('[data-gyermek]');
    if (!sor) return;
    const g = (elonezet?.gyermekek ?? []).find((x) => x.azonosito === sor.dataset.gyermek);
    if (!g) return;
    if (muvelet === 'megerosites') { megerosites = g.azonosito; rajzol(); return; }
    if (muvelet === 'megse') { megerosites = null; rajzol(); return; }
    if (muvelet === 'bekapcsolodom') {
      folyamatban = true;
      rajzol();
      try {
        siker = await apiPost('bekapcsolodas', { gyermek: g.azonosito, elhagy: [...elhagyottja(g)] });
      } catch (hiba) {
        modal.hibaBeallitasa(hiba.message ?? 'A bekapcsolódás nem sikerült.');
        folyamatban = false;
        megerosites = null;
        await betolt().catch(() => rajzol());
        return;
      }
      folyamatban = false;
      rajzol();
    }
  });

  await modal.init();
  modal.megnyitas();
  try {
    await betolt();
  } catch (hiba) {
    tartalom.innerHTML = '<p class="koino-megjegyzes">A bekapcsolódás előnézete most nem kérdezhető le: ' + html(hiba.message) + '</p>';
  }
  console.log('bekapcsolodasMegnyitasa - VÉGE', { gyermekek: elonezet?.gyermekek?.length ?? 0 });
  return modal;
}
