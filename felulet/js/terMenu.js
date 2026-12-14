// felulet/js/terMenu.js

// Felelősség: ⭐⭐ D138 ④ — A TÉR MENÜJE (☰): a KÉSZÜLÉK pontjai. Koinos többlet: a prototípusban nem volt tér (egyetlen központi szerver
// volt, a „koino” mint fogalom nem létezett).
//
// Csaba (2026-12-13): *„minden opciónak, hamburger menüben kéne lennie”* — és a D138 1. pontja: egy pont egy helyen, négy szint, mindegyiknek
// a saját ☰-ja. A tér a KÉSZÜLÉK szintje: ami nem egy koinóé (nem kell hozzá koino), az itt áll —
//   · ↕️ Rendezés a téren… — a koinó-kártyák sorrendje (a régi felső sáv két választója egy kis ablakban);
//   · 🌱 Új koino…, 🔗 Csatlakozás egy koinohoz…, 🤝 Társak…;
//   · 🧬 A program ezen a készüléken…, ⭐⭐ D139 🔄 A program frissítése… (a GitHubról — csak a megnyitáskor kérdez), 🗑 A program
//     törlése erről a készülékről… (a törlés ablaka az „egész program” választással nyílik).
// A koinón belüli pontok (pl. „Új gondolat”) itt nem állnak — nem lenne világos, melyik koinóra; egy koino EGÉSZÉNEK pontjai a koinó-kártya
// ☰-jában vannak (`terNezet.js`).
//
// ===== ⭐ A HELYZET SZERINT: KÉT MENÜ, UGYANOTT =====
//
// Az alsó sáv bal szélén ugyanott áll a ☰: ha a tér látszik, ez (`#ter-menu-kontener`), egyébként a fő menü (`#hamburger-menu-kontener`
// — `foMenu.js`). Hogy melyik látszik, azt a lap dönti el (`index.html` — `lathatosag`). Az örökölt `HamburgerMenu` változatlan: két
// példánya él, mindkettő a saját tartójában.
//
// Használja: `index.html`.

import HamburgerMenu from './components/HamburgerMenu.js';
import Modal from './components/modals/Modal.js';
import { csatlakozasMegnyitasa, tarsakMegnyitasa, ujKoinoMegnyitasa } from './koinoCsatlakozas.js';
import { telepitesMegnyitasa } from './koinoTelepites.js';
import { frissitesMegnyitasa } from './koinoFrissites.js';   // ⭐⭐ D139: a program frissítése a GitHubról
import { eltavolitasMegnyitasa } from './koinoEltavolitas.js';

const MODAL_KONTENER = 'modal-kontener';

// ⛔ LÉTSZÁM SZERINT SZÁNDÉKOSAN NINCS: az a D18/2-ben elvetett hamisítható toplista alakja. A program sem fogadja el (`ter.js`:
// RENDEZESEK).
const RENDEZESEK = [
  ['letrehozva', '🕒 Létrehozás ideje'],
  ['eloszorLattam', '👁 Amikor először láttam'],
  ['nev', '🔤 Név']
];
const IRANYOK = [['csokkeno', 'csökkenő'], ['novekvo', 'növekvő']];

export class TerMenu {

  /**
   * @param {string} kontenerAzon - a menü tartója az alsó sávban (`ter-menu-kontener`)
   * @param {Object} terNezet - a tér (`TerNezet`) — a rendezése és a belépés az övé
   */
  constructor(kontenerAzon, terNezet) {
    console.log('TerMenu.constructor - KEZDÉS', { kontenerAzon });
    this.kontenerAzon = kontenerAzon;
    this.terNezet = terNezet;
    this.hamburgerMenu = null;
    console.log('TerMenu.constructor - VÉGE');
  }

  async init() {
    console.log('TerMenu.init - KEZDÉS');
    this.hamburgerMenu = new HamburgerMenu(this.kontenerAzon, this._hamburgerOpciokEpitese());
    await this.hamburgerMenu.init();
    console.log('TerMenu.init - VÉGE');
  }

  // =====================================
  // A PONTOK — három csoport: a tér maga · a koinók (új, csatlakozás, társak) · a program ezen a készüléken (⭐ D139: a frissítése is)
  // =====================================
  _hamburgerOpciokEpitese() {
    const frissit = () => this.terNezet.betoltes();
    return [
      // — 1) a tér —
      { ikon: '↕️', felirat: 'Rendezés a téren…', akcio: () => this.rendezesMegnyitasa() },
      // — 2) a koinók — ⭐⭐ D132 (③b — KV4 (A)): egy FÜGGETLEN koino (új család, üres múlt); a születés után a tér belépése (mint egy
      // kártyára koppintás). ⭐⭐ D119 (⑥): a csatlakozás és a társak (eddig a tér felső sávján).
      { ikon: '🌱', felirat: 'Új koino…', elvalaszto: true, akcio: () => ujKoinoMegnyitasa({ belepes: (k) => this.terNezet._belepes(k) }) },
      { ikon: '🔗', felirat: 'Csatlakozás egy koinohoz…', akcio: () => csatlakozasMegnyitasa({ utana: frissit }) },
      { ikon: '🤝', felirat: 'Társak…', akcio: () => tarsakMegnyitasa({ utana: frissit }) },
      // — 3) a program ezen a készüléken — ⭐⭐ D125 (TK5): a kódja, az utolsó telepítés, a visszaút; ⭐⭐ D136 (②): a törlés (az egész
      // program a kezdő választás — egy koino törlése a kártyája ☰-jából, előre kiválasztva)
      { ikon: '🧬', felirat: 'A program ezen a készüléken…', elvalaszto: true, akcio: () => telepitesMegnyitasa() },
      // ⭐⭐ D139 (Csaba, 2026-12-14: „kéne a frissítésre is egy menüpont.”): a GitHubról — csak a megnyitáskor kérdez (FR2)
      { ikon: '🔄', felirat: 'A program frissítése…', akcio: () => frissitesMegnyitasa() },
      { ikon: '🗑', felirat: 'A program törlése erről a készülékről…', akcio: () => eltavolitasMegnyitasa() }
    ];
  }

  // =====================================
  // ↕️ RENDEZÉS A TÉREN — a koinó-kártyák sorrendje (a régi felső sáv két választója)
  // =====================================
  async rendezesMegnyitasa() {
    console.log('TerMenu.rendezesMegnyitasa - KEZDÉS', { rendezes: this.terNezet.rendezes, irany: this.terNezet.irany });
    const valaszto = (nev, lista, ertek) => '<select name="' + nev + '">'
      + lista.map(([e, f]) => '<option value="' + e + '"' + (e === ertek ? ' selected' : '') + '>' + f + '</option>').join('') + '</select>';
    const tartalom = document.createElement('div');
    tartalom.className = 'koino-ter-rendezes';
    tartalom.innerHTML = '<label class="koino-ter-rendezes__mezo">Mi szerint ' + valaszto('rendezes', RENDEZESEK, this.terNezet.rendezes) + '</label>'
      + '<label class="koino-ter-rendezes__mezo">Milyen irányban ' + valaszto('irany', IRANYOK, this.terNezet.irany) + '</label>';
    const modal = new Modal(MODAL_KONTENER, {
      cim: '↕️ Rendezés a téren',
      meret: 'szuk',
      tartalom,
      gombok: [
        { felirat: 'Mégse', tipus: 'masodlagos', akcio: () => modal.bezaras() },
        {
          felirat: 'Alkalmazás',
          tipus: 'elsodleges',
          akcio: async () => {
            this.terNezet.rendezes = tartalom.querySelector('select[name="rendezes"]').value;
            this.terNezet.irany = tartalom.querySelector('select[name="irany"]').value;
            modal.bezaras();
            await this.terNezet.betoltes();
          }
        }
      ]
    });
    await modal.init();
    modal.megnyitas();
    console.log('TerMenu.rendezesMegnyitasa - VÉGE');
    return modal;
  }
}

export default TerMenu;
