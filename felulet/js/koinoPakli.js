// felulet/js/koinoPakli.js

// Felelősség: az átvett `Pakli.js` a koinoban — és CSAK az, amit a prototípus nem tudhatott (D100, a ház).
//
// ===== ⭐ MIÉRT ALOSZTÁLY =====
//
// A `components/Pakli.js` a prototípusból **bájtra változatlanul** jött át (H3/A), mint a kártyák az 5.3-ban: a
// láncos-szomszédos nézet (tövek, a kiválasztott, a bogár, a szomszédok a kacsacsőrökkel), a lapos rendezés, a
// húzás, a görgetés — mind az övé. Az útvonalai a lapon fordulnak a program útvonalaira (`kartyaAdat.js`,
// `apiHelper.js`). Amit a koino TÖBBET mond, mint a prototípus szervere, az ide kerül, a meglévő metódusok KÖRÉ
// (előtte/utána), nem beléjük:
//
//   1. ⭐ **A BETÖLTÉS (H1/A):** a szigorú (b) alatt a készülék nem tud mindent; amit a pakli nem ismer, azt a program
//      függő kérelemként beírja, és az ŐRJÁRAT hozza el. A lap addig „betöltés…”-t mutat, és csendben újrakérdez
//      (egyre ritkábban); ha a válasz változott, újrarajzol — villogás nélkül, a kiválasztás helyén maradva.
//   2. ⭐ **A FORRÁS (H2/A):** a nem tartott ág össz-pontja jelölve (ellenőrizve · bemondás · részleges · ismeretlen),
//      a nem tartott kártya kerete szaggatott — a kártyák bájtra a prototípuséi, a jelölés a kirajzolás UTÁN kerül rájuk.
//   3. ⭐ **A LAPOS NÉZET LAPOZÁSA (9. szabály):** a program egy oldalnyit ad, nem az egész paklit — a „További
//      kártyák” a kurzorral kéri a következőt, és a lista végére fűzi.
//   4. ⭐ **A FELDERÍTETLEN RÉSZ (D116):** a kártyán az ágbeliek (▾) és a szomszédok (↔) ismert száma, és mellettük
//      halványan, ami még nincs meg (a tartója szerint — „+N”); ha a kiválasztottnak van nem ismert szomszédja, a szomszéd-jelző
//      mellett „+N szomszéd” — a számok a programtól (`koinoFelderitetlen.js`).
//
// ⚠️ A lap itt sem számol: minden szám és jel a programtól jön; ez a fájl csak megmutatja és újrakérdez.
//
// Használja: `index.html`.

import Pakli from './components/Pakli.js';
import { apiGet } from './utils/apiHelper.js';
import { eemberMentese, aktivEntitasMentese, aktivEntitasLekerese } from './utils/authHelper.js';
import { oldalAdatta, LAPOS_OLDAL } from './kartyaAdat.js';
import { kartyaSzamokJelolese, szomszedHianyJelzo, szomszedHianyEltavolitasa } from './koinoFelderitetlen.js';
import { torzsMeretJelolese } from './koinoTorzs.js';   // ⭐ D120: a törzs mérete a kártyán
import { JEL_OSZTALY as MAGYARAZAT_JEL } from './koinoMagyarazat.js';   // az állapot-sor ⓘ-je (az átíráskor marad)

// ===================================
// A CSENDES ÚJRAKÉRDEZÉS ÜTEME
// ===================================
//
// Az őrjárat körönként dolgozik (percek), tehát a lapnak nem kell sűrűn kérdeznie: az első néhány másodperc a gyors
// válasznak (ha az őrjárat épp most köröz), utána egyre ritkábban — egy nyitva felejtett lap se terhelje a programot.
const UJRAKERDEZES_KEZDO = 4000;
const UJRAKERDEZES_MAX = 60000;
const UJRAKERDEZES_SZORZO = 1.5;

// A pakli-válaszok feljegyzése (entitásonként) — korlátos, mert a lap sokáig nyitva lehet.
const FELJEGYZES_KORLAT = 64;

// ⭐⭐ D138 ③: a tér látszik-e (a pakli helyén — `index.html` `mutat`): akkor a pakli a háttérben dolgozik, de a lapra nem ír
const terLathato = () => document.getElementById('ter')?.hidden === false;

// ===================================
// ⭐ H2: AZ ÖSSZ-PONT FORRÁSÁNAK JELE
// ===================================
//
// ⚠️ A hiány látszik, de nem vád (D19): jel és magyarázat, nem piros figyelmeztetés. A „számolt” (a saját tudásomból,
// teljesen) nem kap jelet — az a természetes eset.
const FORRAS_JELE = {
  ellenorzott: { jel: '✓', magyarazat: 'ellenőrizve: a tartója mondta be, és a szúrópróba igazolta' },
  bemondas: { jel: '≈', magyarazat: 'bemondás: a tartója mondta, még nem ellenőriztük' },
  reszleges: { jel: '+?', magyarazat: 'részleges: a részfa egy részének pontjait még nem ismerem' },
  ismeretlen: { jel: '?', magyarazat: 'a pontjai még nem jöttek meg' }
};

export class KoinoPakli extends Pakli {

  /**
   * @param {string} kontenerAzon - a pakli konténerének azonosítója
   * @param {string} modalKontenerAzon - a modálok közös konténere
   * @param {Object} [elemek] - { allapotElem, tovabbGomb, azonossagElem }
   */
  constructor(kontenerAzon, modalKontenerAzon, elemek = {}) {
    // ⭐ A kiválasztás-váltást a prototípusban a FoOldal mentette; itt a pakli maga (helyi kényelem, nem esemény).
    super(null, kontenerAzon, modalKontenerAzon, (entitasId, entitasTipus) => aktivEntitasMentese(entitasId, entitasTipus));
    console.log('KoinoPakli.constructor - KEZDÉS');

    this.elemek = elemek;
    this.feljegyzesek = new Map();     // entitás ('' = a gyökér-hívás) → a legutóbbi pakli-válasz jelzése
    this.utolsoLapos = null;           // a lapos nézet legutóbbi oldala (kurzor, összes)
    this.ujrakerdezesIdozito = null;
    this.ujrakerdezesKoz = UJRAKERDEZES_KEZDO;
    this.ujrakerdezesFut = false;      // egy csendes újrakérdezés úton van (a saját válasza ne indítsa újra az ütemet)
    this.megjelenitettKulcs = null;    // melyik entitás fa-szelete van kirajzolva
    this.kertEntitas = null;           // amit az utolsó `init` kért (ha a program még nem ismeri, ezt várjuk)
    this.initKulcs = null;             // amire az utolsó `init` megérkezett (ha a néző azóta elmozdult, nem várunk tovább)

    // A `Pakli.js` nem tárolja, amit a fordítás nem fér el (betöltés, hiányzók, kurzor) — az `apiHelper.js` jelzi.
    document.addEventListener('koino:pakliValasz', (e) => this._valaszFeljegyzese(e.detail));

    console.log('KoinoPakli.constructor - VÉGE');
  }

  // ===================================
  // INDULÁS ÉS ÚJRAINDULÁS
  // ===================================

  /** Első betöltés: ki vagyok, aztán a mentett kártya (vagy a legerősebb gyökér) fa-szelete. */
  async indulas() {
    console.log('KoinoPakli.indulas - KEZDÉS');
    try {
      const en = await apiGet('en');
      eemberMentese(en);
      if (this.elemek.azonossagElem) this.elemek.azonossagElem.textContent = en.rovid ?? '';
    } catch (hiba) {
      // ⚠️ Ha ez elhasal, a jelszó a gyanús — mondjuk meg, ne csak üres lapot adjunk.
      this._allapot('Nem érem el a programot: ' + hiba.message + ' — azt a címet nyisd meg, amit a program kiírt.', 'nem');
      return;
    }
    const mentett = aktivEntitasLekerese();
    await this.init(mentett.entitasId, mentett.entitasTipus);
    console.log('KoinoPakli.indulas - VÉGE');
  }

  /**
   * Minden betöltés ide fut be (a `Pakli.js` és a kártyák is ezt hívják) — az újrakérdezés innen indul újra.
   * ⚠️ Ha a mentett kártya nincs meg, és a koino üres, a `Pakli.js` hamisat ad (a FoOldal dolga volt újrapróbálni
   * a gyökértől): itt tesszük meg.
   */
  async init(entitasId = null, entitasTipus = null) {
    console.log('KoinoPakli.init - KEZDÉS', { entitasId });
    this._ujrakerdezesLeallitasa();
    this.ujrakerdezesKoz = UJRAKERDEZES_KEZDO;
    this.kertEntitas = entitasId ? { entitasId, entitasTipus } : null;

    let rendben = await super.init(entitasId, entitasTipus);
    if (rendben === false && entitasId && this.rendezesMod === 'hierarchikus') {
      rendben = await super.init();
    }
    this.initKulcs = this.allapot.kivalasztottEntitasId;
    this._allapotSor();
    this._tovabbGombFrissitese();
    console.log('KoinoPakli.init - VÉGE', { rendben, kivalasztott: this.initKulcs });
    return rendben;
  }

  /**
   * ⭐ UGRÁS EGY KÁRTYÁRA — a kiválasztott lesz (mentve), és a pakli oda épül, LAPOS rendezésből is: akkor hierarchikusra
   * vált (mint a Vissza visszajátszása — `alsoSav.js` `_allapotAlkalmazasa`). Hívja: a fő menü navigálása (`foMenu.js` — a
   * keresés, a struktúra, a síkidom találata) és a kártyák menüje (lent, `kartyaPeldanyositasa`).
   * ⛔ A nagy ⓘ-bővítés (D) lelete (2026-12-05): lapos rendezésben az ugrás eddig elakadt — a `Pakli.js` `init`-je lapos
   * módban a célt figyelmen kívül hagyja, és a lista maradt (a prototípusban is így volt).
   */
  async ugrasKartyara(entitasId, entitasTipus) {
    console.log('KoinoPakli.ugrasKartyara - KEZDÉS', { entitasId, entitasTipus, mod: this.rendezesMod });
    aktivEntitasMentese(entitasId, entitasTipus);
    if (this.rendezesMod !== 'hierarchikus') await this.rendezesBeallitasa('hierarchikus', this.rendezesIrany, null);
    else await this.init(entitasId, entitasTipus);
    console.log('KoinoPakli.ugrasKartyara - VÉGE', { kivalasztott: this.allapot.kivalasztottEntitasId });
  }

  /**
   * ⭐ A kártyák újratöltője: ha a kártya CÉLT ad (azonosító és típus — a menüjéből az ág értesítései, tudatpontjai,
   * keresése, struktúrája, síkidomja: mind ugrás), lapos rendezésben is ugrik. ⛔ A `Pakli.js` minden kártyának a saját
   * központi újratöltőjét adja (a megadottat nem használja), ami a célt egy `init`-nek adja — és az lapos módban a célt
   * figyelmen kívül hagyja. Ezért a KÉSZ kártyán cseréljük (a kártya hívásakor olvassa: `this.onUjratoltes`); cél nélkül
   * (pl. egy ablak bezárása után) marad a megszokott újratöltés.
   */
  kartyaPeldanyositasa(...ervek) {
    const kartya = super.kartyaPeldanyositasa(...ervek);
    const eredeti = kartya?.onUjratoltes;
    if (typeof eredeti === 'function') {
      kartya.onUjratoltes = (entitasId, entitasTipus) => (entitasId && entitasTipus && this.rendezesMod !== 'hierarchikus'
        ? this.ugrasKartyara(entitasId, entitasTipus) : eredeti(entitasId, entitasTipus));
    }
    return kartya;
  }

  /** A „Frissítés” gomb: elfelejtjük a fa-szeleteket, és a mostani kártyától újra. */
  async frissites() {
    this.allapot.paklikEsSzomszedok = {};
    const most = this.aktualisEntitas() ?? aktivEntitasLekerese();
    if (this.rendezesMod === 'hierarchikus') await this.init(most?.entitasId ?? null, most?.entitasTipus ?? null);
    else await this.init();
  }

  /**
   * Koino-váltás (a tér): a fa-szeletek és a mentett kártya a RÉGI koinoé — egy idegen azonosítóra a program
   * kérelmet írna be. Tiszta lappal, a legerősebb gyökértől.
   */
  async ujKoino() {
    console.log('KoinoPakli.ujKoino - KEZDÉS');
    this.allapot.paklikEsSzomszedok = {};
    this.feljegyzesek.clear();
    aktivEntitasMentese(null, null);
    await this.init();
    console.log('KoinoPakli.ujKoino - VÉGE');
  }

  /**
   * ⭐ AZ ALSÓ SÁV (Csaba, 2026-10-15): egy csere új eseményt hozott — csendben újra, a kiválasztás helyén (mint a H1
   * újrakérdezése: villogás nélkül, csak ha a fa-szelet tényleg változott). A többi fa-szelet gyorsítótára elavult: azt
   * elfelejtjük (a következő lépés frissen kéri). Ha a kiválasztott eltűnt (pl. egy egyezményről mindenki levette a
   * pontját — D14), a tövére lépünk, ha az sincs, a legerősebb gyökérre.
   * ⚠️ Betöltés és szomszédváltás közben nem nyúlunk hozzá (a hívó később újra próbálja).
   * @returns {Promise<boolean>} megtörtént-e (false: most nem lehetett)
   */
  async kulsoValtozas() {
    console.log('KoinoPakli.kulsoValtozas - KEZDÉS', { mod: this.rendezesMod });
    if (this.szomszedBetoltesAlatt || this.allapot.betoltesFolyamatban) return false;
    if (this.rendezesMod !== 'hierarchikus') {
      await this._laposUjrakerdezes();
      return true;
    }
    const kulcs = this.allapot.kivalasztottEntitasId ?? null;
    if (!kulcs) {
      await this.init();
      return true;
    }
    const kartya = this.kartyaPeldanyok[this.kivalasztottIndex]?.entitas;
    const tipus = kartya?.entitasId?.toString() === kulcs ? kartya.entitasTipus : null;
    const tove = kartya?.entitasId?.toString() === kulcs ? kartya.toveId ?? null : null;
    const elotte = this._szeletLenyomata(kulcs);
    const megtartott = this.allapot.paklikEsSzomszedok[kulcs];
    this.allapot.paklikEsSzomszedok = megtartott ? { [kulcs]: megtartott } : {};
    await this.pakliLekerese(kulcs, tipus, true);
    if (this.feljegyzesek.get(kulcs)?.nemTalalt) {
      // Eltűnt: a töve (ha a program azt sem ismeri, az `init` a gyökértől indul). A `Pakli.js` csak típussal együtt
      // kérdez entitásra — a tő a kirajzolt láncban áll (a tövek közt), onnan a típusa.
      const toveTipus = (megtartott?.pakli ?? []).find((e) => e.entitasId === tove)?.entitasTipus ?? 'Gondolat';
      if (tove) aktivEntitasMentese(tove, toveTipus);
      else aktivEntitasMentese(null, null);
      const rendben = tove ? await this.init(tove, toveTipus) : await this.init();
      console.log('KoinoPakli.kulsoValtozas - VÉGE (a kiválasztott eltűnt)', { tove, rendben });
      return true;
    }
    if (this._szeletLenyomata(kulcs) === elotte) {
      this.szomszedJelzoFrissitese();
      this._allapotSor();
      console.log('KoinoPakli.kulsoValtozas - VÉGE (nem változott)');
      return true;
    }
    // Változott: újra, a kiválasztás helyén. Ha a néző a kirajzolt láncon belül egy másik kártyát nyitott ki, annak a
    // láncát rajzoljuk (mint egy újratöltés ugyanott).
    const pakli = this.allapot.paklikEsSzomszedok[kulcs]?.pakli ?? [];
    const hol = pakli.findIndex((e) => e.entitasId === kulcs);
    this.kivalasztottIndex = hol >= 0 ? hol : 0;
    await this.kivalasztottSzovegFrissitese();
    await this.paklitRendel();
    console.log('KoinoPakli.kulsoValtozas - VÉGE (újrarajzolva)');
    return true;
  }

  // ===================================
  // A KIRAJZOLÁS UTÁN: jelölés, állapot-sor, újrakérdezés
  // ===================================

  async paklitRendel() {
    await super.paklitRendel();
    this.megjelenitettKulcs = this.allapot.kivalasztottEntitasId;
    this._forrasJelolese();
    this._allapotSor();
    this._ujrakerdezesUtemezese();
  }

  uresAllapotMegjelenites() {
    super.uresAllapotMegjelenites();
    szomszedHianyEltavolitasa();
    this.megjelenitettKulcs = null;
    this._allapotSor();
    // ⭐ Az üres koino is lehet „még nem jött meg” (egy friss tag a szigorú (b) alatt) — várjunk rá.
    this._ujrakerdezesUtemezese();
  }

  async lapositottRendel() {
    this._ujrakerdezesLeallitasa();
    szomszedHianyEltavolitasa();
    await super.lapositottRendel();
    this.megjelenitettKulcs = null;
    this._allapotSor();
    this._tovabbGombFrissitese();
    this._laposUjrakerdezesUtemezese();
  }

  // ===================================
  // ⭐ D102: A LAPOS NÉZET CSENDES ÚJRAKÉRDEZÉSE — amíg a bejáró kérései úton vannak
  // ===================================
  //
  // Az ágazati pont szerint csökkenő sor biztos előtagját a bejáró kéri ki (a tartó maga jár be — J1); amíg van mit várni
  // (`betoltes`), a lap csendben újrakérdez (ugyanazzal az ütemmel, mint a fa-szeletnél), és csak akkor rajzol újra, ha az
  // első oldal változott — a „További kártyák”-kal hozzáfűzött oldalak addig maradnak.

  _laposUjrakerdezesUtemezese() {
    clearTimeout(this.laposIdozito);
    if (this.rendezesMod === 'hierarchikus' || !this.utolsoLapos?.betoltes) { this.laposVarakozas = UJRAKERDEZES_KEZDO; return; }
    const varj = this.laposVarakozas ?? UJRAKERDEZES_KEZDO;
    this.laposVarakozas = Math.min(UJRAKERDEZES_MAX, Math.round(varj * UJRAKERDEZES_SZORZO));
    this.laposIdozito = setTimeout(() => this._laposUjrakerdezes(), varj);
  }

  async _laposUjrakerdezes() {
    if (this.rendezesMod === 'hierarchikus') return;
    const lenyomat = (l) => JSON.stringify((l ?? []).map((e) => [e.entitasId, e.hierarchikusOsszesPont]));
    const elotte = lenyomat(this.lapositottLista.slice(0, LAPOS_OLDAL));
    const biztosElotte = this.utolsoLapos?.biztos ?? null;
    try {
      await this.rendezettLekerese();
      if (lenyomat(this.lapositottLista) !== elotte || (this.utolsoLapos?.biztos ?? null) !== biztosElotte) {
        await this.lapositottRendel();
        return;
      }
    } catch (hiba) {
      console.warn('KoinoPakli._laposUjrakerdezes - nem sikerült', { hiba: hiba.message });
    }
    this._allapotSor();
    this._laposUjrakerdezesUtemezese();
  }

  // ===================================
  // ⭐ A LAPOS NÉZET LAPOZÁSA (9. szabály)
  // ===================================

  /** A következő oldal a kurzorral — a lista végére fűzve, a `Pakli.js` saját kártya-példányosításával. */
  async tovabbiKartyak() {
    console.log('KoinoPakli.tovabbiKartyak - KEZDÉS');
    const kurzor = this.utolsoLapos?.kovetkezoKurzor;
    if (!kurzor || this.rendezesMod === 'hierarchikus') return;

    let oldal;
    try {
      const kereses = new URLSearchParams({ rendezes: this.rendezesMod, irany: this.rendezesIrany,
        darab: String(LAPOS_OLDAL), kurzor });
      // ⭐ D101: az ág-szűrt rendezés (a kártya menüjéből) a további oldalakon is az ágon marad.
      if (this.rendezesAgazatId) kereses.set('agazat', this.rendezesAgazatId);
      oldal = await apiGet('pakli?' + kereses.toString());
    } catch (hiba) {
      this._allapot('Nem sikerült lekérni a további kártyákat: ' + hiba.message, 'nem');
      return;
    }
    this.utolsoLapos = { ...this.utolsoLapos, kovetkezoKurzor: oldal.kovetkezoKurzor ?? null,
      osszes: oldal.osszes ?? this.utolsoLapos.osszes, ujdonsag: oldal.ujdonsag === true, ujEsemenyek: oldal.ujEsemenyek ?? 0,
      koinoMegjegyzes: oldal.koinoMegjegyzes ?? this.utolsoLapos.koinoMegjegyzes ?? null };

    const csomagolo = document.getElementById('pakli-wrapper');
    for (const entitas of oldalAdatta(oldal.kartyak)) {
      const index = this.lapositottLista.length;
      this.lapositottLista.push(entitas);
      // Ugyanaz a hívási rend és ugyanazok a visszahívások, mint a `Pakli.lapositottRendel`-ben.
      const kartya = this.kartyaPeldanyositasa(entitas, false, () => this.lapositottKartyaKivalasztasa(index),
        this.modalKontenerAzonosito, () => this.init(), () => this.lapositottCsakCssValt(index));
      const dom = await kartya.init();
      this.kartyaPeldanyok[index] = kartya;
      this.kartyadomElemek[index] = dom ?? null;
      if (dom && csomagolo) {
        csomagolo.appendChild(dom);
        if (typeof kartya.cimBetumeretHozzaigazitasa === 'function') kartya.cimBetumeretHozzaigazitasa();
      }
    }
    this._allapotSor();
    this._tovabbGombFrissitese();
    console.log('KoinoPakli.tovabbiKartyak - VÉGE', { kartyak: this.lapositottLista.length });
  }

  // ===================================
  // ⭐ H1: A CSENDES ÚJRAKÉRDEZÉS
  // ===================================

  /** Az `apiHelper.js` jelzése egy pakli-válaszról. */
  _valaszFeljegyzese(jel) {
    if (!jel) return;
    if (jel.fajta === 'lapos') {
      this.utolsoLapos = jel;
      return;
    }
    if (jel.fajta !== 'hierarchia') return;
    const tegyuk = (kulcs, ertek) => {
      this.feljegyzesek.delete(kulcs);
      this.feljegyzesek.set(kulcs, ertek);
      while (this.feljegyzesek.size > FELJEGYZES_KORLAT) this.feljegyzesek.delete(this.feljegyzesek.keys().next().value);
    };
    tegyuk(jel.kivalasztott ?? '', jel);
    // A kért entitás, ha a program (még) nem ismeri: a legerősebb gyökeret kaptuk helyette — ezt is megjegyezzük.
    if (jel.kert && jel.kert !== jel.kivalasztott) tegyuk(jel.kert, { ...jel, nemTalalt: true });
    // ⭐ A láncon belül kinyitott kártya fa-szelete a háttérben jön (a `Pakli.kartyaKivalasztasa`): ha annak hiányzik
    // valamije (a szövege, a hajtásai), és az újrakérdezés már leállt, újraindul.
    // (A rendes betöltés — `init`, szomszédváltás — alatt nem: ott a kirajzolás ütemez.)
    // ⛔ (Csaba, 2026-11-21: „5 másodpercenként, rángatozik egyet a felület”): a csendes újrakérdezés SAJÁT válasza alatt sem — az
    // időzítő akkor épp üres (lefutott), és ez a jelzés a kezdő 4 mp-re állította vissza az ütemet: a várakozás sosem nőtt, a lap
    // örökké 6 mp-enként kérdezett (mérve a lapon). Az újrakérdezés maga ütemez tovább, a növekvő közzel.
    if (jel.betoltes && !this.ujrakerdezesIdozito && !this.ujrakerdezesFut && this.rendezesMod === 'hierarchikus'
      && !this.allapot.betoltesFolyamatban && (jel.kivalasztott ?? '') === (this.allapot.kivalasztottEntitasId ?? '')) {
      this.ujrakerdezesKoz = UJRAKERDEZES_KEZDO;
      this._ujrakerdezesUtemezese();
    }
  }

  /** Mire várunk most: a kért, de még nem ismert entitásra (ha a néző azóta nem mozdult), vagy a kiválasztottra. */
  _varakozas() {
    const kert = this.kertEntitas?.entitasId ?? null;
    const kivalasztott = this.allapot.kivalasztottEntitasId ?? null;
    if (kert && kert !== kivalasztott && kivalasztott === this.initKulcs && this.feljegyzesek.get(kert)?.nemTalalt) {
      return { fajta: 'kert', kulcs: kert, feljegyzes: this.feljegyzesek.get(kert) };
    }
    return { fajta: 'kivalasztott', kulcs: kivalasztott, feljegyzes: this.feljegyzesek.get(kivalasztott ?? '') };
  }

  _ujrakerdezesUtemezese() {
    this._ujrakerdezesLeallitasa();
    if (this.rendezesMod !== 'hierarchikus') return;
    const v = this._varakozas();
    if (!v.feljegyzes?.betoltes) return;
    this.ujrakerdezesIdozito = setTimeout(() => { this._ujrakerdezes(); }, this.ujrakerdezesKoz);
    console.log('KoinoPakli._ujrakerdezesUtemezese', { mire: v.fajta, kulcs: v.kulcs, mp: this.ujrakerdezesKoz / 1000 });
    this.ujrakerdezesKoz = Math.min(UJRAKERDEZES_MAX, Math.round(this.ujrakerdezesKoz * UJRAKERDEZES_SZORZO));
  }

  _ujrakerdezesLeallitasa() {
    if (this.ujrakerdezesIdozito) clearTimeout(this.ujrakerdezesIdozito);
    this.ujrakerdezesIdozito = null;
  }

  /**
   * Egy csendes újrakérdezés: a fa-szelet a gyorsítótárba (a kiválasztáshoz nem nyúl — `csakCache`), és ha más lett,
   * újrarajzolunk; a szöveget, ha hiányzott, újra elkérjük.
   */
  async _ujrakerdezes() {
    this.ujrakerdezesIdozito = null;
    if (this.rendezesMod !== 'hierarchikus') return;
    if (this.szomszedBetoltesAlatt) { this._ujrakerdezesUtemezese(); return; }
    const v = this._varakozas();
    console.log('KoinoPakli._ujrakerdezes - KEZDÉS', { mire: v.fajta, kulcs: v.kulcs });

    this.ujrakerdezesFut = true;
    try {
      // ----- A kért entitás: ha már megvan, betöltjük (ez a néző kérése volt) -----
      if (v.fajta === 'kert') {
        await this.pakliLekerese(v.kulcs, this.kertEntitas.entitasTipus, true);
        if (this.feljegyzesek.get(v.kulcs)?.kivalasztott === v.kulcs || !this.feljegyzesek.get(v.kulcs)?.nemTalalt) {
          await this.init(v.kulcs, this.kertEntitas.entitasTipus);
          return;
        }
        this._allapotSor();
        this._ujrakerdezesUtemezese();
        return;
      }

      // ----- Az üres koino: ha közben megjött valami, a gyökértől -----
      if (!v.kulcs) {
        await this.pakliLekerese(null, null, true);
        if (this.feljegyzesek.get('')?.kivalasztott) { await this.init(); return; }
        this._allapotSor();
        this._ujrakerdezesUtemezese();
        return;
      }

      // ----- A kiválasztott fa-szelete -----
      const szovegHianyzott = (v.feljegyzes?.hianyzik ?? []).some((h) => h.fajta === 'torzs' && h.kulcs === v.kulcs);
      const elotte = this._szeletLenyomata(v.kulcs);
      const tipus = this.kartyaPeldanyok[this.kivalasztottIndex]?.entitas?.entitasTipus ?? null;
      await this.pakliLekerese(v.kulcs, tipus, true);
      const valtozott = this._szeletLenyomata(v.kulcs) !== elotte;

      if (valtozott && v.kulcs === this.megjelenitettKulcs && this.allapot.kivalasztottEntitasId === v.kulcs) {
        // A kirajzolt fa-szelet változott: újra, a kiválasztás helyén (a `paklitRendel` újra ütemez).
        const pakli = this.allapot.paklikEsSzomszedok[v.kulcs]?.pakli ?? [];
        const hol = pakli.findIndex((e) => e.entitasId === v.kulcs);
        this.kivalasztottIndex = hol >= 0 ? hol : 0;
        await this.kivalasztottSzovegFrissitese();
        await this.paklitRendel();
        console.log('KoinoPakli._ujrakerdezes - VÉGE (újrarajzolva)');
        return;
      }

      // A néző a kirajzolt láncon belül egy másik kártyát nyitott ki: annak csak a szövegét és a jelzőjét frissítjük.
      if (szovegHianyzott) {
        const kartya = this.kartyaPeldanyok[this.kivalasztottIndex];
        if (kartya?.entitas?.entitasId === v.kulcs) {
          const szoveg = await this._entitasSzovegBetoltese(kartya.entitas);
          if (szoveg && kartya === this.kartyaPeldanyok[this.kivalasztottIndex]) kartya.bodyFrissitese(szoveg);
        }
      }
      this.szomszedJelzoFrissitese();
      this._allapotSor();
      this._ujrakerdezesUtemezese();
      console.log('KoinoPakli._ujrakerdezes - VÉGE', { valtozott });
    } catch (hiba) {
      console.warn('KoinoPakli._ujrakerdezes - nem sikerült', { hiba: hiba.message });
      this._ujrakerdezesUtemezese();
    } finally {
      this.ujrakerdezesFut = false;
    }
  }

  /** Egy fa-szelet lenyomata (azonosítók, számok, jelek) — ebből látszik, hogy az újrakérdezés hozott-e valamit. */
  _szeletLenyomata(kulcs) {
    const adat = this.allapot.paklikEsSzomszedok[kulcs];
    if (!adat) return '';
    const elem = (e) => [e.entitasId, e.adatok?.cim, e.hierarchikusOsszesPont, e.entitasSajatTudatpont,
      e.koinoForras?.osszPontForras, e.koinoForras?.tartom, JSON.stringify(e.koinoSzamok ?? null)];
    return JSON.stringify([(adat.pakli ?? []).map(elem), (adat.szomszedok ?? []).map(elem)]);
  }

  // ===================================
  // ⭐ H2: A FORRÁS JELÖLÉSE A KÁRTYÁN
  // ===================================

  /**
   * ⭐ D116: a szomszéd-jelző mellé a nem ismert szomszédok száma (a kiválasztott fa-szeletének válaszából — `szomszedHiany`).
   * A `SzomszedJelzo` bájtra a prototípusé; a többlet a frissítése UTÁN jön.
   */
  szomszedJelzoFrissitese() {
    // ⭐⭐ D138 ③: amíg a tér látszik, a háttérben dolgozó pakli nem rak ki jelet (a „+? szomszéd” a tér fölött lebegett) — a
    // kacsacsőröket sem (azok is a lap aljára kerülnek, nem a pakliba)
    if (terLathato()) {
      this.szomszedJelzo?.eltavolitas?.();
      szomszedHianyEltavolitasa();
      return;
    }
    super.szomszedJelzoFrissitese();
    const kulcs = this.allapot.kivalasztottEntitasId ?? null;
    const kartya = this.kartyaPeldanyok[this.kivalasztottIndex]?.entitas;
    if (this.rendezesMod !== 'hierarchikus' || !kulcs || kartya?.entitasId?.toString() !== kulcs) {
      szomszedHianyEltavolitasa();
      return;
    }
    szomszedHianyJelzo(this.feljegyzesek.get(kulcs)?.szomszedHiany ?? null);
  }

  /** A kirajzolt kártyák ágazati pontja mellé a forrás jele; a nem tartott kártya kerete szaggatott. */
  _forrasJelolese() {
    this.kartyaPeldanyok.forEach((kartya, i) => {
      const dom = this.kartyadomElemek[i];
      // ⭐ D116: az ágbeliek és a szomszédok száma, és ami még nincs meg (a forrás-jeltől függetlenül — a tartott kártya
      // alatt is lehet még nem ismert)
      if (dom) kartyaSzamokJelolese(dom, kartya?.entitas?.koinoSzamok ?? null);
      if (dom) torzsMeretJelolese(dom, kartya?.entitas?.koinoTorzsMeret ?? null);   // ⭐ D120
      const forras = kartya?.entitas?.koinoForras;
      if (!dom || !forras) return;
      dom.classList.toggle('pakli-kartya--nem-tartott', !forras.tartom);
      // A saját pont és a hozzájárulók: ha a pontjait sem láttuk (csak a létrejöttét), a 0 „nem tudom” — jel áll helyette.
      if (forras.pontokIsmeretlenek) {
        for (const cimke of ['Hozzájárulók száma', 'Entitás saját tudatpontja']) {
          const e = dom.querySelector('.pakli-kartya__ikon-sor--tudatpont .pakli-kartya__ikon-elem[aria-label="' + cimke + '"]');
          if (!e) continue;
          // Csak a SZÁMOT cseréljük (az ikon — a levél-rajz is — marad): az utolsó szöveg-csomópont a szám.
          const szam = [...e.childNodes].reverse().find((n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.textContent));
          if (szam) szam.textContent = szam.textContent.replace(/[\d\s.,]+$/, ' ');
          const jelElem = document.createElement('span');
          jelElem.className = 'pakli-kartya__forras pakli-kartya__forras--ismeretlen';
          jelElem.textContent = FORRAS_JELE.ismeretlen.jel;
          e.appendChild(jelElem);
          const felirat = cimke + ' — ' + FORRAS_JELE.ismeretlen.magyarazat;
          e.setAttribute('aria-label', felirat);
          e.title = felirat;
        }
      }
      const jel = FORRAS_JELE[forras.osszPontForras];
      // A prototípus kártyája az ágazati pontot a tudatpont-sorban, ezzel a felirattal írja ki (`Kartya.js`).
      const elem = dom.querySelector('.pakli-kartya__ikon-sor--tudatpont .pakli-kartya__ikon-elem[aria-label^="Ágazati"]');
      // ⭐ D112 ⑤: a felderítés pillanatképe — „📷 pillanatkép, N napja” (nem frissül; a követés eszköze a tudatpont).
      // ⚠️ Külön osztály (nem `pakli-kartya__forras`): a lenti forrás-jel épp azt keresi, hogy van-e már jel.
      if (forras.rogzitve && elem && !elem.querySelector('.pakli-kartya__rogzitett')) {
        const nap = Math.floor((Date.now() - forras.rogzitve) / (24 * 3600 * 1000));
        const kep = document.createElement('span');
        kep.className = 'pakli-kartya__rogzitett';
        kep.textContent = '📷';
        kep.title = 'Pillanatkép (felderítés), ' + (nap <= 0 ? 'ma' : nap + ' napja')
          + ' — nem frissül; amit követni akarsz, arra tegyél tudatpontot';
        elem.appendChild(kep);
      }
      if (!jel || !elem || elem.querySelector('.pakli-kartya__forras')) return;
      // Az „ismeretlen” 0-ja nem nulla, hanem „nem tudom” — a szám helyett a jel áll.
      if (forras.osszPontForras === 'ismeretlen') elem.textContent = '🌿🌟 ';
      else elem.append(' ');
      const jelElem = document.createElement('span');
      jelElem.className = 'pakli-kartya__forras pakli-kartya__forras--' + forras.osszPontForras;
      jelElem.textContent = jel.jel;
      elem.appendChild(jelElem);
      const felirat = elem.getAttribute('aria-label') + ' — ' + jel.magyarazat;
      elem.setAttribute('aria-label', felirat);
      elem.title = felirat;
    });
  }

  // ===================================
  // AZ ÁLLAPOT-SOR ÉS A „TOVÁBBI KÁRTYÁK”
  // ===================================

  _allapotSor() {
    if (this.rendezesMod !== 'hierarchikus') {
      if (!this.utolsoLapos) return;
      let szoveg = this.lapositottLista.length + ' / ' + this.utolsoLapos.osszes + ' kártya';
      // ⭐ Amit a lapozás kezdete óta kaptunk, azt megmondjuk — nem keverjük bele némán.
      if (this.utolsoLapos.ujdonsag) szoveg += ' · ⚠️ ' + this.utolsoLapos.ujEsemenyek + ' új esemény érkezett a lapozás kezdete óta';
      // ⭐ D101: a lista határa (M2) és az ág-szűrés tudás-határa — a program mondja ki, a lap csak kiírja.
      if (this.utolsoLapos.koinoMegjegyzes) szoveg += ' · ' + this.utolsoLapos.koinoMegjegyzes;
      this._allapot(szoveg);
      return;
    }
    const v = this._varakozas();
    const f = this.feljegyzesek.get(this.megjelenitettKulcs ?? '') ?? v.feljegyzes;
    let szoveg = this.megjelenitettKulcs && f
      ? f.pakli + ' kártya a láncban · ' + f.szomszedok + ' szomszéd'
      : 'Ebben a koinoban még nem ismerek gondolatot';
    if (v.fajta === 'kert') szoveg += ' · a keresett gondolat még nincs meg nálam';
    // ⭐ Ha van kitől kérni, az őrjárat elhozza; ha nincs (se társ, se ismert tartó), a kérelem csak a címjegyzékben
    // kopogtat — ezt mondjuk ki, nem egy soha meg nem érkező „betöltést”.
    if (v.feljegyzes?.betoltes) {
      szoveg += v.feljegyzes.kitolKerni > 0 ? ' · ⏳ betöltés: a hiányzó részeket az őrjárat hozza el'
        : ' · 🔎 a hiányzó részek tartóit még keresem (nincs ismert társ, aki tartaná őket)'
          // ⭐⭐ D121 (⑤): egy friss készüléken (se gondolat, se társ) a meghívó útja
          + (this.megjelenitettKulcs ? '' : ' — meghívót kaptál? Fő menü → „🌐 A tér” → „🔗 Csatlakozás egy koinohoz…”');
    }
    this._allapot(szoveg, v.feljegyzes?.betoltes ? 'betoltes' : '');
  }

  _tovabbGombFrissitese() {
    if (!this.elemek.tovabbGomb) return;
    this.elemek.tovabbGomb.hidden = !(this.rendezesMod !== 'hierarchikus' && this.utolsoLapos?.kovetkezoKurzor);
  }

  /**
   * Az állapot-sor szövege. ⛔ (Csaba, 2026-11-21: „5 másodpercenként, rángatozik egyet a felület, amikor a pakli tetején vagyok”):
   * a `textContent` a sor elejéről az ⓘ-t is levette (a magyarázat-réteg jele — `koinoMagyarazat.js`), a figyelő 30 ms múlva tette
   * vissza, és a sor addig elugrott — minden csendes újrakérdezéskor, akkor is, ha a szöveg ugyanaz maradt. Ezért: ha semmi nem
   * változott, nem nyúlunk hozzá; ha igen, csak a szöveget cseréljük, a jel a helyén marad.
   */
  _allapot(szoveg, osztaly = '') {
    const elem = this.elemek.allapotElem;
    // ⭐⭐ D138 ③: a tér ugyanezt a sort használja — amíg ő látszik, a háttérben újrakérdező pakli nem írja át (a tér „2 koino” sorát
    // az „5 kártya a láncban” váltotta fel); a pakli a visszatéréskor úgyis újrarajzol
    if (!elem || terLathato()) return;
    const ujOsztaly = 'allapot ' + osztaly;
    const jelek = [...elem.children].filter((c) => c.classList.contains(MAGYARAZAT_JEL));
    const mostani = [...elem.childNodes].filter((n) => !jelek.includes(n)).map((n) => n.textContent).join('');
    if (mostani === szoveg && elem.className === ujOsztaly) return;
    // a jelet egy pillanatra sem vesszük le (a `replaceChildren` le- és visszatenné): csak a szöveg-részek cserélődnek
    if (mostani !== szoveg) {
      for (const n of [...elem.childNodes]) if (!jelek.includes(n)) n.remove();
      elem.append(szoveg);
    }
    elem.className = ujOsztaly;
  }
}

export default KoinoPakli;
