// frontend/js/components/modals/ReszletekModal.js

// ===== IMPORTOK =====
import Modal from './Modal.js';
import { apiGet } from '../../utils/apiHelper.js';
import { tokenLekerese } from '../../utils/authHelper.js';
import HozzajarulokModal from './HozzajarulokModal.js';
import ErtekEloszlasModal from './ErtekEloszlasModal.js';
import { masodpercFelirat } from '../../utils/idoFormazo.js';

// Entitástípus → API útvonal a /reszletek végponthoz.
// A backend mind az öt típusnak biztosít részletek-végpontot.
const UTVONAL_TIPUSHOZ = {
  Gondolat:      'gondolat',
  Kategoria:     'kategoria',
  GondolatTipus: 'gondolatTipus',
  Javaslat:      'javaslat',
  Egyezmeny:     'egyezmeny'
};

// Enum → emberi felirat térképek a Javaslat / Egyezmény nézethez.
// A backend nyers enum-értékeket ad (pl. 'Modositas'); itt olvashatóra fordítjuk.
const JAVASLAT_TIPUS_FELIRAT = {
  Torles:     'Törlés',
  Modositas:  'Módosítás',
  Egyesites:  'Egyesítés',
  Athelyezes: 'Áthelyezés',
  Csomag:     'Csomag',
  // ⭐ koino (D27): az általános javaslat művelete (a prototípusban nincs) — különben a nyers „Allaspont” állna
  Allaspont:  'Álláspont'
};

const STATUSZ_FELIRAT = {
  Aktiv:     'Aktív',
  Elfogadva: 'Elfogadva',
  Elvetve:   'Elvetve',
  Hiba:      'Hiba'
};

// A saját szavazat típusa (a Szavazat modellben: 'Tamogat' / 'Ellenez' / 'Tartozkodik').
const SZAVAZAT_FELIRAT = {
  Tamogat:     'Támogatod',
  Ellenez:     'Ellenzed',
  Tartozkodik: 'Tartózkodsz'
};

// Az érintett entitások típus-feliratai.
const ENTITAS_TIPUS_FELIRAT = {
  Gondolat:      'Gondolat',
  Kategoria:     'Kategória',
  GondolatTipus: 'Gondolattípus'
};

// ===== RÉSZLETEK MODAL OSZTÁLY =====
// Felelősség: egy entitás részletes (csak olvasható) adatainak megjelenítése.
//  1. Megnyitáskor lekéri az entitás `/reszletek` adatait a backendről.
//  2. Entitástípusonként „címke: érték" sorokban jeleníti meg.
// Használják: a kártyák „Részletes adatok" menüpontja.
// ⭐⭐ D140 (Csaba, 2026-12-14: „jelenleg, még a szerkesztőt sem írja ki.” → „Mind a hárommal”): minden típus bővült —
//   ① a szerkesztők a becenevükkel (a kézikönyvnél a program), a tő, a hajtások, a szereped, a kézikönyv szövegének forrása, az
//      általános javaslat küszöbei; a javaslatnál a fajtája, a lezárás és a határai, az érintettek címe és változása, részenként a
//      küszöbök, a tudatpontjai; az általános egyezménynél az élő állás; a két al-ablak (a hozzájárulók, egy küszöb eloszlása) működik;
//   ② „A készülékeden”: a kártya nálad (őrzöd / átmenetileg / nincs nálad), a mérete, az utolsó esemény rajta;
//   ③ a koino-verzió, a programfrissítés és a nézet-kártya saját szakasza (a „Kód” fül összefoglalója).
// ⭐ A lap csak rajzol: minden szám és szöveg a programtól jön (`pakli.js` `entitasReszletei`, `koino.js`); a program saját mezői
//   a `data.koino` alatt (a `kartyaAdat.js` fordítása nélkül).
class ReszletekModal {

  // ===== KONSTRUKTOR =====
  // @param {string} kontenerAzonosito - a modal konténer div ID-ja
  // @param {Object} beallitasok
  // @param {Object} beallitasok.entitas - a kártya entitása (entitasId, entitasTipus, adatok, entitasSajatTudatpont, hierarchikusOsszesPont)
  // @param {string} beallitasok.token   - JWT token (opcionális, különben a tárolt)
  // @param {Function} beallitasok.onEntitasKivalasztas - szöveg entitás-hivatkozás koppintásakor (entitasId, entitasTipus)
  constructor(kontenerAzonosito, beallitasok = {}) {
    console.log('ReszletekModal.constructor - KEZDÉS', {
      kontenerAzonosito,
      entitasId:    beallitasok?.entitas?.entitasId,
      entitasTipus: beallitasok?.entitas?.entitasTipus
    });

    this.kontenerAzonosito     = kontenerAzonosito;
    this.token                 = beallitasok.token ?? tokenLekerese();
    this.entitas               = beallitasok.entitas ?? null;
    this.onEntitasKivalasztas  = beallitasok.onEntitasKivalasztas ?? null;

    this.entitasId    = this.entitas?.entitasId    ?? null;
    this.entitasTipus = this.entitas?.entitasTipus ?? null;

    this.modal = null;

    console.log('ReszletekModal.constructor - VÉGE', {
      entitasId: this.entitasId, entitasTipus: this.entitasTipus
    });
  }

  // ===== INICIALIZÁLÁS =====
  async init() {
    console.log('ReszletekModal.init - KEZDÉS');

    const tartalomHtml = await this._templateBetoltese();
    if (!tartalomHtml) return;

    this.modal = new Modal(this.kontenerAzonosito, {
      cim:      'Részletes adatok',
      tartalom: tartalomHtml,
      meret:    'alap',
      gombok: [
        {
          felirat:   'Bezárás',
          tipus:     'masodlagos',
          azonosito: 'reszletek-modal-bezar-gomb',
          akcio:     () => this.modal.bezaras()
        }
      ],
      onBezaras: () => {
        console.log('ReszletekModal - modal bezárva');
      }
    });

    await this.modal.init();

    console.log('ReszletekModal.init - VÉGE');
  }

  // ===== TEMPLATE BETÖLTÉSE =====
  async _templateBetoltese() {
    console.log('ReszletekModal._templateBetoltese - KEZDÉS');
    try {
      const valasz = await fetch('./html/components/modals/reszletekModal.html');
      if (!valasz.ok) {
        console.error('ReszletekModal._templateBetoltese - HIBA: template nem található', {
          statusz: valasz.status
        });
        return null;
      }
      const htmlSzoveg = await valasz.text();
      console.log('ReszletekModal._templateBetoltese - VÉGE: sikeres betöltés');
      return htmlSzoveg;
    } catch (hiba) {
      console.error('ReszletekModal._templateBetoltese - VÉGE: kivétel', hiba.message);
      return null;
    }
  }

  // ===== MEGNYITÁS =====
  // Megnyitja a modalt, majd betölti és megjeleníti a részleteket.
  async megnyitas() {
    console.log('ReszletekModal.megnyitas - KEZDÉS');

    this.modal?.megnyitas();
    await this._adatokBetoltese();

    console.log('ReszletekModal.megnyitas - VÉGE');
  }

  // ===== BEZÁRÁS =====
  bezaras() {
    console.log('ReszletekModal.bezaras - KEZDÉS');
    this.modal?.bezaras();
    console.log('ReszletekModal.bezaras - VÉGE');
  }

  // ===== ADATOK BETÖLTÉSE =====
  // Lekéri az entitás /reszletek adatait, majd átadja a rendernek.
  async _adatokBetoltese() {
    console.log('ReszletekModal._adatokBetoltese - KEZDÉS', {
      entitasId: this.entitasId, entitasTipus: this.entitasTipus
    });

    const utvonalTo = UTVONAL_TIPUSHOZ[this.entitasTipus];
    if (!utvonalTo || !this.entitasId) {
      this.modal.hibaBeallitasa('Ismeretlen entitástípus – a részletek nem tölthetők be.');
      return;
    }

    this.modal.betoltesBeallitasa(true);

    try {
      const valasz = await apiGet(`${utvonalTo}/${this.entitasId}/reszletek`, this.token);

      // A küszöb-medián értékeket az érték-rendszer által támogatott mindhárom
      // típusnál lekérjük (nem kritikus: ha nincs adat vagy hibázik, a küszöb
      // szakasz egyszerűen kimarad – pl. ha az entitáshoz még nincs hisztogram).
      let ertekAdatok = null;
      if (['Gondolat', 'Kategoria', 'GondolatTipus'].includes(this.entitasTipus)) {
        try {
          const ertekValasz = await apiGet(`ertekJavaslat/reszletek/${this.entitasTipus}/${this.entitasId}`, this.token);
          ertekAdatok = ertekValasz?.aktualisErtekek ?? null;
        } catch (ertekHiba) {
          console.warn('ReszletekModal - a küszöbértékek nem tölthetők', ertekHiba.message);
        }
      }

      this.modal.betoltesBeallitasa(false);
      this._render(valasz?.data ?? null, ertekAdatok);

      console.log('ReszletekModal._adatokBetoltese - VÉGE: sikeres');
    } catch (hiba) {
      console.error('ReszletekModal._adatokBetoltese - HIBA', hiba.message);
      this.modal.hibaBeallitasa(hiba.message ?? 'A részletek betöltése sikertelen.');
    }
  }

  // ===== RENDERELÉS =====
  // A típusnak megfelelő nézetet építi fel a listakonténerbe.
  _render(data, ertekAdatok = null) {
    console.log('ReszletekModal._render - KEZDÉS', { entitasTipus: this.entitasTipus });

    const lista = document.getElementById('reszletek-modal-lista');
    if (!lista) return;
    lista.innerHTML = '';
    // ⭐⭐ D140: a program saját mezői (a „koino” alatt — a fordítás nélkül) a közös szakaszoknak
    this._koinoAdat = data?.koino ?? {};

    if (!data) {
      this._hamarosanSor(lista, 'Nem érkezett adat a részletekhez.');
      return;
    }

    // A Gondolat, Kategória és Gondolattípus típusok teljesek;
    // a Javaslat és Egyezmény nézet fokozatosan bővül.
    if (this.entitasTipus === 'Gondolat') {
      this._renderGondolat(lista, data, ertekAdatok);
    } else if (this.entitasTipus === 'Kategoria') {
      this._renderKategoria(lista, data, ertekAdatok);
    } else if (this.entitasTipus === 'GondolatTipus') {
      this._renderGondolatTipus(lista, data, ertekAdatok);
    } else if (this.entitasTipus === 'Javaslat') {
      this._renderJavaslat(lista, data);
    } else if (this.entitasTipus === 'Egyezmeny') {
      this._renderEgyezmeny(lista, data);
    } else {
      this._hamarosanSor(lista, 'Ehhez a típushoz a részletes nézet hamarosan elérhető.');
    }

    console.log('ReszletekModal._render - VÉGE');
  }

  // ===== GONDOLAT RÉSZLETEI =====
  // A backend válasza: { gondolat, tudatpont }.
  // A típus/kategória NEVEKET a kártya adataiból vesszük (a /reszletek nyers ID-kat ad).
  _renderGondolat(lista, data, ertekAdatok = null) {
    const gondolat  = data.gondolat  ?? {};
    const tudatpont = data.tudatpont ?? {};
    const adatok    = this.entitas?.adatok ?? {};
    const k         = data.koino     ?? {};   // ⭐⭐ D140: a program saját mezői (a fordítás nélkül)

    // --- ALAPADATOK ---
    this._sor(lista, 'Cím',            adatok.cim ?? gondolat.cim ?? '—');
    this._sor(lista, 'Gondolattípus',  this._tipusFelirat(adatok));
    this._sor(lista, 'Kategóriák',     this._kategoriakFelirat(adatok));
    this._toveSorok(lista, k);
    this._szerkesztokSor(lista,        gondolat.szerkesztok);
    this._letrehozasSorok(lista, gondolat, k);
    this._kezikonyvSor(lista, k);

    // --- TUDATPONT ---
    this._szakaszCim(lista, 'Tudatpont');
    this._sor(lista, 'Saját pontod',        this._szam(tudatpont.eemberHozzajarulas));
    this._szerepSor(lista, tudatpont, k);
    this._sor(lista, 'Összes (entitáson)',  this._szam(tudatpont.osszesPont));
    // Hozzájárulók: a részletek gomb megnyitja a hozzájárulók listáját
    this._sorGombbal(
      lista,
      'Hozzájárulók',
      this._szam(tudatpont.hozzajarulokSzama),
      'részletek',
      () => this._hozzajarulokReszletek()
    );
    this._sor(lista, 'Hierarchikus összes', this._szam(this.entitas?.hierarchikusOsszesPont));

    // --- KÜSZÖBÉRTÉKEK (MEDIÁN) ---
    this._kuszobSzakasz(lista, ertekAdatok);

    // --- ⭐⭐ D140 (③): A KÜLÖNLEGES KÁRTYÁK (koino-verzió, programfrissítés, nézet) SAJÁT SZAKASZA ---
    this._kulonlegesSzakasz(lista);

    // --- ⭐⭐ D140 (②): A KÉSZÜLÉKEDEN ---
    this._keszulekSzakasz(lista);

    // --- AZONOSÍTÓ ---
    this._szakaszCim(lista, 'Azonosító');
    this._sor(lista, 'Entitás ID', this.entitasId ?? '—', 'reszletek-modal__ertek--halvany');
  }

  // ===== KATEGÓRIA RÉSZLETEI =====
  // A backend válasza: { kategoria, tudatpont }.
  _renderKategoria(lista, data, ertekAdatok = null) {
    const kategoria = data.kategoria ?? {};
    const tudatpont = data.tudatpont ?? {};
    this._renderNevesEntitas(lista, kategoria, tudatpont, 'Kategória', ertekAdatok, data.koino ?? {});
  }

  // ===== GONDOLATTÍPUS RÉSZLETEI =====
  // A backend válasza: { gondolatTipus, tudatpont }.
  _renderGondolatTipus(lista, data, ertekAdatok = null) {
    const gondolatTipus = data.gondolatTipus ?? {};
    const tudatpont     = data.tudatpont     ?? {};
    this._renderNevesEntitas(lista, gondolatTipus, tudatpont, 'Gondolattípus', ertekAdatok, data.koino ?? {});
  }

  // ===== KÖZÖS: NÉVVEL RENDELKEZŐ EGYSZERŰ ENTITÁS =====
  // A Kategória és a Gondolattípus szerkezete azonos (név, ikon, leírás,
  // létrehozó, dátum, tudatpont), ezért közös metódus rendereli mindkettőt.
  // @param {Object} entitasObj   - a backend kategoria / gondolatTipus objektuma
  // @param {Object} tudatpont    - { eemberHozzajarulas, osszesPont, hozzajarulokSzama }
  // @param {string} tipusFelirat - emberi típusnév a „Típus" sorba
  _renderNevesEntitas(lista, entitasObj, tudatpont, tipusFelirat, ertekAdatok = null, k = {}) {
    // A nevet elsődlegesen a kártya adataiból vesszük (a /reszletek is adja).
    const adatok = this.entitas?.adatok ?? {};

    // --- ALAPADATOK ---
    this._sor(lista, 'Név',        adatok.nev ?? entitasObj.nev ?? '—');
    this._sor(lista, 'Típus',      tipusFelirat);
    this._toveSorok(lista, k);
    this._szerkesztokSor(lista,    entitasObj.szerkesztok);
    this._letrehozasSorok(lista, entitasObj, k);

    // --- TUDATPONT ---
    this._szakaszCim(lista, 'Tudatpont');
    this._sor(lista, 'Saját pontod',       this._szam(tudatpont.eemberHozzajarulas));
    this._szerepSor(lista, tudatpont, k);
    this._sor(lista, 'Összes (entitáson)', this._szam(tudatpont.osszesPont));
    this._sorGombbal(
      lista,
      'Hozzájárulók',
      this._szam(tudatpont.hozzajarulokSzama),
      'részletek',
      () => this._hozzajarulokReszletek()
    );
    this._sor(lista, 'Hierarchikus összes', this._szam(this.entitas?.hierarchikusOsszesPont));

    // --- KÜSZÖBÉRTÉKEK (MEDIÁN) ---
    this._kuszobSzakasz(lista, ertekAdatok);

    // --- ⭐⭐ D140 (②): A KÉSZÜLÉKEDEN ---
    this._keszulekSzakasz(lista);

    // --- AZONOSÍTÓ ---
    this._szakaszCim(lista, 'Azonosító');
    this._sor(lista, 'Entitás ID', this.entitasId ?? '—', 'reszletek-modal__ertek--halvany');
  }

  // ===== JAVASLAT RÉSZLETEI =====
  // A backend válasza: { javaslat, eeEmberSzavazat, szavazasiJogosultsag }.
  _renderJavaslat(lista, data) {
    const javaslat      = data.javaslat        ?? {};
    const sajatSzavazat = data.eeEmberSzavazat ?? null;
    const kj            = data.koino?.javaslat ?? {};   // ⭐⭐ D140: a program saját mezői (a döntés)

    // --- ALAPADATOK ---
    this._fajtaSor(lista, kj);
    this._sor(lista, 'Művelet', JAVASLAT_TIPUS_FELIRAT[javaslat.javaslatTipus] ?? javaslat.javaslatTipus ?? '—');
    this._sor(lista, 'Státusz',         STATUSZ_FELIRAT[javaslat.statusz] ?? javaslat.statusz ?? '—');
    this._sor(lista, 'Létrehozó',       javaslat.letrehozo?.eemberNev ?? '—');
    this._sor(lista, 'Létrehozva',      this._datumFelirat(javaslat.letrehozva));
    this._lezarasSorok(lista, kj);

    // --- ÉRINTETT ENTITÁSOK ---
    this._erintettEntitasokSzakasz(lista, javaslat.erintettEntitasok);

    // --- SZAVAZÁS ÁLLÁSA ---
    this._szakaszCim(lista, 'Szavazás állása');
    this._sor(lista, 'Támogatók',            this._szam(javaslat.javaslatTamogatoinakSzama));
    this._sor(lista, 'Ellenzők',             this._szam(javaslat.javaslatEllenzoinekSzama));
    this._sor(lista, 'Tartózkodók',          this._szam(javaslat.javaslatTartozkodoinakSzama));
    this._korSor(lista, kj);
    this._sor(lista, 'Részvételi arány',     this._szazalek(javaslat.reszveteliArany));
    this._sor(lista, 'Támogatottsági arány', this._szazalek(javaslat.tamogatotsagiArany));
    this._sor(lista, 'Bizonyossági mutató',  this._szazalek(javaslat.bizonyossagiMutato));
    this._sor(lista, 'Döntési idő',          masodpercFelirat(javaslat.dontesiIdo));
    this._kesoiSor(lista, kj);

    // --- ⭐⭐ D140: RÉSZENKÉNT A KÜSZÖBÖK ---
    this._reszekSzakasz(lista, kj);

    // --- ⭐⭐ D140: A JAVASLAT TUDATPONTJAI (a javaslat is entitás — eddig csak az egyezménynél látszott) ---
    this._tudatpontSorok(lista, data.tudatpont ?? {}, data.koino ?? {});

    // --- SAJÁT RÉSZVÉTEL ---
    this._szakaszCim(lista, 'Saját részvételed');
    this._sor(lista, 'Szavazatod',  SZAVAZAT_FELIRAT[sajatSzavazat?.szavazatTipus] ?? 'Még nem szavaztál');

    // Az indoklás (rich text) szándékosan NEM jelenik meg itt: a kártya
    // body-jában úgyis látszik, és összetett gondolat is lehet.

    // --- ⭐⭐ D140 (②): A KÉSZÜLÉKEDEN ---
    this._keszulekSzakasz(lista);

    // --- AZONOSÍTÓ ---
    this._szakaszCim(lista, 'Azonosító');
    this._sor(lista, 'Entitás ID', this.entitasId ?? '—', 'reszletek-modal__ertek--halvany');
  }

  // ===== EGYEZMÉNY RÉSZLETEI =====
  // A backend válasza: { egyezmeny, tudatpontok }.
  // Az egyezmény a szavazási adatokat VÉGREHAJTÁSKORI pillanatképként tárolja.
  _renderEgyezmeny(lista, data) {
    const egyezmeny = data.egyezmeny   ?? {};
    const tudatpont = data.tudatpontok ?? {};
    const kj        = data.koino?.javaslat ?? {};   // ⭐⭐ D140: a program saját mezői (a döntés)
    const altalanos = kj.fajta === 'altalanos';

    // --- ALAPADATOK ---
    this._fajtaSor(lista, kj, true);
    this._sor(lista, 'Művelet', JAVASLAT_TIPUS_FELIRAT[egyezmeny.javaslatTipus] ?? egyezmeny.javaslatTipus ?? '—');
    this._sor(lista, 'Létrehozó',       egyezmeny.letrehozo?.eemberNev ?? '—');
    // az általános egyezmény nem hajt végre semmit — létrejön (D27)
    this._sor(lista, altalanos ? 'Létrejött' : 'Végrehajtva', this._datumFelirat(egyezmeny.vegrehajtva));

    // --- ÉRINTETT ENTITÁSOK ---
    this._erintettEntitasokSzakasz(lista, egyezmeny.erintettEntitasok);

    // --- SZAVAZÁS (A LEZÁRÁSKORI PILLANATKÉP) ---
    this._szakaszCim(lista, 'Szavazás (a lezáráskor)');
    this._sor(lista, 'Támogatók',            this._szam(egyezmeny.tamogatokSzama));
    this._sor(lista, 'Ellenzők',             this._szam(egyezmeny.ellenzokSzama));
    this._sor(lista, 'Tartózkodók',          this._szam(egyezmeny.tartozkodokSzama));
    this._korSor(lista, kj);
    this._sor(lista, 'Részvételi arány',     this._szazalek(egyezmeny.reszveteliArany));
    this._sor(lista, 'Támogatottsági arány', this._szazalek(egyezmeny.tamogatotsagiArany));
    this._sor(lista, 'Bizonyossági mutató',  this._szazalek(egyezmeny.bizonyossagiMutato));
    this._kesoiSor(lista, kj);

    // --- ⭐⭐ D140: RÉSZENKÉNT A KÜSZÖBÖK (a lezáráskor) ---
    this._reszekSzakasz(lista, kj);

    // --- ⭐⭐ D140 (D134 10.): AZ ÁLTALÁNOS EGYEZMÉNY ÉLŐ ÁLLÁSA (a lezárás utáni szavazatokkal) ---
    if (altalanos) this._eloAllasSzakasz(lista, kj.egyezmeny);

    // --- TUDATPONT (AKTUÁLIS) ---
    this._tudatpontSorok(lista, tudatpont, data.koino ?? {});

    // Az indoklás (rich text) szándékosan NEM jelenik meg itt: a kártya
    // body-jában úgyis látszik, és összetett gondolat is lehet.

    // --- ⭐⭐ D140 (②): A KÉSZÜLÉKEDEN ---
    this._keszulekSzakasz(lista);

    // --- AZONOSÍTÓ ---
    this._szakaszCim(lista, 'Azonosító');
    this._sor(lista, 'Entitás ID', this.entitasId ?? '—', 'reszletek-modal__ertek--halvany');
  }

  // ===== ⭐⭐ D140 (③): A KÜLÖNLEGES KÁRTYÁK SZAKASZA =====
  // A koino-verzió (🧬 — D119) és a programfrissítés (📦 — D132 KV7) kártya a kódját hordozza, a nézet-kártya (🧩 — D126, D137) egy
  // nézet kódját: a szakasz a „Kód” fül adatát foglalja össze — ugyanazon az úton (`/api/kod`, `/api/nezet`), egy kéréssel, a
  // megnyitáskor. A szakasz előbb a helyét foglalja el (a sorrend marad), és amikor a válasz megjön, kitölti.
  _kulonlegesSzakasz(lista) {
    const kv    = this.entitas?.koinoVerzio ?? null;
    const nezet = this.entitas?.koinoNezet === true;
    if (!kv && !nezet) return;
    const rovid = (az) => (az ? String(az).slice(0, 12) + '…' : '—');
    const hely = document.createElement('div');
    hely.className = 'reszletek-modal__kulonleges';
    lista.appendChild(hely);
    this._szakaszCim(hely, kv ? (kv.frissites ? '📦 A programfrissítés' : '🧬 A koino-verzió') : '👁️ A nézet');
    const varakozas = document.createElement('p');
    varakozas.className   = 'reszletek-modal__hamarosan';
    varakozas.textContent = 'A kártya kódját kérem a programtól…';
    hely.appendChild(varakozas);

    const kitolt = (fn) => { varakozas.remove(); fn(); };
    if (kv) {
      apiGet('kod?kartya=' + encodeURIComponent(this.entitasId), this.token).then((a) => kitolt(() => {
        if (!kv.frissites) this._sor(hely, 'A koino-sarj', rovid(kv.sarj), 'reszletek-modal__ertek--halvany');
        this._sor(hely, 'A kód neve', rovid(a?.kod?.lenyomat), 'reszletek-modal__ertek--halvany');
        const fajlok = Array.isArray(a?.jegyzek) ? a.jegyzek : null;
        if (fajlok) {
          const osszes = fajlok.reduce((s, f) => s + (f[2] ?? 0), 0);
          this._sor(hely, 'A kód', `${fajlok.length} fájl, ${this._meretFelirat(osszes)} — nálad megvan: ${a.megvan}/${fajlok.length}`);
        }
        if (a?.mag?.kartyae?.lenyomat) this._sor(hely, 'A számítás magja', rovid(a.mag.kartyae.lenyomat), 'reszletek-modal__ertek--halvany');
        this._sor(hely, 'Ezen a készüléken', a?.egyezik ? '✓ ez a program fut'
          : (a?.mag?.egyezik === true ? 'a számítás (a mag) ugyanez, a program többi része más'
            : (a?.mag?.egyezik === false ? '⚠ más számítás fut (más mag)' : 'más program fut')));
      })).catch((hiba) => kitolt(() => this._sor(hely, 'A kód', 'most nem kérdezhető le: ' + hiba.message,
        'reszletek-modal__ertek--megjegyzes')));
    } else {
      const ALLAS = { be: 'bekapcsolva ebben a koinoban (a kód a könyvtáradban)', ki: 'kikapcsolva',
        ujabb: '⚠ a kártyán újabb kód van — nálad a korábbi fut' };
      apiGet('nezet?kartya=' + encodeURIComponent(this.entitasId), this.token).then((n) => kitolt(() => {
        if (!n?.kod) { this._sor(hely, 'A kódja', 'nincs — a szövegében nincs csatolt fájl', 'reszletek-modal__ertek--megjegyzes'); return; }
        this._sor(hely, 'A kódja', (n.kod.nev ?? '—') + (Number.isFinite(n.kod.bajt) ? ' · ' + this._meretFelirat(n.kod.bajt) : ''));
        this._sor(hely, 'A kód neve', rovid(n.kod.lenyomat), 'reszletek-modal__ertek--halvany');
        if (n.nyilatkozat?.nev) this._sor(hely, 'A nézet neve (a nyilatkozata szerint)', n.nyilatkozat.nev);
        this._sor(hely, 'Ezen a készüléken', !n.megvan ? 'a kód még nincs nálad' : (ALLAS[n.allas] ?? n.allas ?? '—'));
      })).catch((hiba) => kitolt(() => this._sor(hely, 'A kódja', 'most nem kérdezhető le: ' + hiba.message,
        'reszletek-modal__ertek--megjegyzes')));
    }
  }

  // ===== ⭐⭐ D140 (②): A KÉSZÜLÉKEDEN — a P2P-hez tartozó adatok =====
  // A kártya a készüléken (a program mondja — `koino.js`: a vállalásod, a kiszolgálásod, az átmeneti tár), a mérete (a szöveg és a
  // fájljai — D120; különben a bemondott mérete), és az utolsó esemény rajta (a kép eseményeiből: pont, szavazat, érték javaslat;
  // ha nincs ilyen, a létrehozás vagy a módosítás).
  _keszulekSzakasz(lista) {
    const k = this._koinoAdat ?? {};
    this._szakaszCim(lista, 'A készülékeden');
    const TARTAS = {
      vallalt:  'te őrzöd — a vállalásod része',
      mindent:  'te őrzöd — mindent kiszolgálsz',
      atmeneti: 'átmenetileg nálad — ha sokáig nem nézed meg, a készülék helyet csinál vele',
      nem:      'nincs nálad — a részleteit a tartójától kérjük'
    };
    if (k.tartas && TARTAS[k.tartas]) this._sor(lista, 'A kártya', TARTAS[k.tartas]);
    const bajt = Number.isFinite(k.torzsMeret) ? k.torzsMeret : (Number.isFinite(k.meret) && k.meret > 0 ? k.meret : null);
    // a kézikönyv szövegét a program hozza (amíg a közösség nem módosítja, nincs saját darabja)
    this._sor(lista, 'Mérete', bajt === null ? (k.kezikonyv ? 'a program része (a kézikönyv szövege)' : '—')
      : this._meretFelirat(bajt) + (Number.isFinite(k.torzsMeret) ? ' (a szövege és a fájljai)' : ''));
    const ESEMENY = {
      TudatpontRendezes: 'tudatpont', Szavazat: 'szavazat', ErtekJavaslat: 'küszöb érték javaslat',
      GondolatLetrehozas: 'létrehozás', Javaslat: 'létrehozás',
      LezarasiOsszegzes: 'lezárási összegzés', KoinonOsszegzes: 'a koinon összegzése'
    };
    const u = k.utolsoEsemeny;
    const tobbi = [k.letrehozva, k.modositva, k.koinoLetrejotteEsemenye].filter(Number.isFinite);
    const ido = Math.max(Number.isFinite(u?.ido) ? u.ido : -1, ...tobbi, -1);
    const mi = Number.isFinite(u?.ido) && u.ido >= ido ? (ESEMENY[u.tipus] ?? u.tipus)
      : (ido === k.modositva ? 'módosítás' : 'létrehozás');
    this._sor(lista, 'Utolsó esemény rajta', ido < 0 ? '—' : this._datumFelirat(ido) + ' (' + mi + ')');
  }

  // Bájt → olvasható méret
  _meretFelirat(bajt) {
    if (bajt < 1024) return bajt.toLocaleString('hu-HU') + ' bájt';
    if (bajt < 1024 * 1024) return (bajt / 1024).toLocaleString('hu-HU', { maximumFractionDigits: 1 }) + ' KB';
    return (bajt / 1024 / 1024).toLocaleString('hu-HU', { maximumFractionDigits: 1 }) + ' MB';
  }

  // ===== ⭐⭐ D140: A JAVASLAT FAJTÁJA (a „javaslat” és az „egyezmény” soha nem áll magában) =====
  _fajtaSor(lista, kj, egyezmeny = false) {
    if (!kj?.fajta) return;
    const altalanos = kj.fajta === 'altalanos';
    this._sor(lista, 'Fajta', (altalanos ? 'általános ' : 'szerkesztési ') + (egyezmeny ? 'egyezmény' : 'javaslat'));
  }

  // ===== ⭐⭐ D140: A LEZÁRÁS — mikor zárul (zárult), és a határai =====
  // A szerkesztési javaslat a legrövidebb és a leghosszabb döntési idő között zárul — a bizonyosság szerint (D4); az általános a
  // szavazási idő végén, korábban, ha a körben mindenki szavazott (D134 9.). A program számolja, a lap csak kiírja.
  _lezarasSorok(lista, kj) {
    if (!Number.isFinite(kj?.lezarasIdeje)) return;
    const nyitott   = kj.statusz === 'folyamatban';
    const altalanos = kj.fajta === 'altalanos';
    this._sor(lista, nyitott ? 'Lezárul' : 'Lezárult', this._datumFelirat(kj.lezarasIdeje)
      + (nyitott && !altalanos ? ' (a mostani bizonyosság szerint)' : ''));
    if (!nyitott) return;
    if (!altalanos && Number.isFinite(kj.legkorabban) && Number.isFinite(kj.legkesobben)) {
      this._sor(lista, 'A lezárás határai',
        'legkorábban ' + this._datumFelirat(kj.legkorabban) + ' · legkésőbb ' + this._datumFelirat(kj.legkesobben));
    } else if (altalanos && Number.isFinite(kj.legkesobben)) {
      this._sor(lista, 'A lezárás határa',
        'a szavazási idő végén (' + this._datumFelirat(kj.legkesobben) + ') — korábban, ha a körben mindenki szavazott');
    }
  }

  // ===== ⭐⭐ D140: A SZAVAZÓI KÖR — hányan szavaztak a körből (a nevező: az aktív tulajdonosok és a szavazók) =====
  _korSor(lista, kj) {
    if (!Number.isFinite(kj?.nevezo)) return;
    this._sor(lista, 'Szavazott a körből', `${this._szam(kj.szavazok)} / ${this._szam(kj.nevezo)} e-ember`);
  }

  // ===== ⭐⭐ D140: A KÉSŐI SZAVAZATOK (a lezárás után jöttek — nem számítanak; D19: kimondjuk, nem bíráskodunk) =====
  _kesoiSor(lista, kj) {
    if (!(kj?.kesoiSzavazatok > 0)) return;
    this._sor(lista, 'Késői szavazatok', `${this._szam(kj.kesoiSzavazatok)} (a lezárás után jöttek — nem számítanak)`);
  }

  // ===== ⭐⭐ D140: RÉSZENKÉNT A KÜSZÖBÖK =====
  // Érintettenként egy rész, a SAJÁT küszöbeivel (a javaslat fajtájáé — D134): a döntéshez minden résznek teljesítenie kell —
  // ebből látszik, melyik rész buktatja el az egészet. Egy érintettnél egy rész, cím nélkül.
  _reszekSzakasz(lista, kj) {
    const reszek = Array.isArray(kj?.reszekReszletei) ? kj.reszekReszletei : [];
    if (!reszek.length) return;
    const tobb = reszek.length > 1;
    this._szakaszCim(lista, tobb ? 'Részenként (mindegyiknek teljesítenie kell a saját küszöbeit)' : 'A küszöbök');
    reszek.forEach((r, i) => {
      if (tobb) {
        this._sor(lista, `${i + 1}. rész`, (r.cim ? `„${r.cim}”` : 'a készülékeden nem ismert') + ' — '
          + (JAVASLAT_TIPUS_FELIRAT[r.muvelet] ?? r.muvelet ?? '—'));
      }
      if (r.ismert === false) {
        this._sor(lista, 'Az állása', 'nem ismert — a szavazói körét a készüléked még nem látja', 'reszletek-modal__ertek--megjegyzes');
        return;
      }
      this._sor(lista, 'Támogatottság', this._kuszobFelirat(r.tamogatottsagEzrelek, r.elfogadasiKuszob, r.tamogatottsagTeljesul));
      this._sor(lista, 'Részvétel', this._kuszobFelirat(r.reszveteliEzrelek, r.reszveteliKuszob, r.reszvetelTeljesul)
        + ` (${this._szam(r.szavazok)} / ${this._szam(r.nevezo)})`);
      if (tobb) this._sor(lista, 'A rész lezárása', this._datumFelirat(r.lezarasIdeje));
    });
  }

  // Egy arány a küszöbével: „60% — a küszöb 51% ✓ teljesül”. Az arány ezrelékben jön (a koino egész ezrelékben számol).
  _kuszobFelirat(ezrelek, kuszob, teljesul) {
    const most  = Number.isFinite(ezrelek) ? `${(ezrelek / 10).toLocaleString('hu-HU')}%` : '—';
    const hatar = Number.isFinite(kuszob) ? ` — a küszöb ${kuszob}%` : '';
    const jel   = teljesul === true ? ' ✓ teljesül' : (teljesul === false ? ' ✗ nem teljesül' : '');
    return most + hatar + jel;
  }

  // ===== ⭐⭐ D140 (D134 10.): AZ ÁLTALÁNOS EGYEZMÉNY ÉLŐ ÁLLÁSA =====
  // A lezárás után is lehet csatlakozni (támogatni) és tiltakozni (ellenezni): ez a mostani állás. Ha a küszöb alá esik, csak a
  // számok mutatják — semmi nem következik belőle magától (D27/6, D19).
  _eloAllasSzakasz(lista, eg) {
    this._szakaszCim(lista, 'Élő állás (most — a lezárás után is lehet szavazni)');
    if (!eg?.eloAllas || eg.eloAllasIsmert === false) {
      this._sor(lista, 'Most', 'nem ismert — a döntést a készüléked csak az ellenőrzött összegzéséből ismeri',
        'reszletek-modal__ertek--megjegyzes');
      return;
    }
    const a = eg.eloAllas;
    this._sor(lista, 'Támogatók',               this._szam(a.tamogatok));
    this._sor(lista, 'Ellenzők',                this._szam(a.ellenzok));
    this._sor(lista, 'Tartózkodók',             this._szam(a.tartozkodok));
    this._sor(lista, 'Nem szavaztak (a körből)', this._szam(a.nemak));
    this._sor(lista, 'Támogatottsági arány',    Number.isFinite(a.tamogatottsagEzrelek) ? `${a.tamogatottsagEzrelek / 10}%` : '—');
    this._sor(lista, 'Részvételi arány',        Number.isFinite(a.reszveteliEzrelek) ? `${a.reszveteliEzrelek / 10}%` : '—');
    this._sor(lista, 'Most teljesülne a küszöb', a.kuszobTeljesul ? 'igen'
      : 'nem — ezt csak a számok mondják, magától semmi nem következik belőle');
  }

  // ===== ⭐⭐ D140: A TUDATPONT-SZAKASZ (a javaslatnál és az egyezménynél közös) =====
  _tudatpontSorok(lista, tudatpont, k) {
    this._szakaszCim(lista, 'Tudatpont');
    this._sor(lista, 'Saját pontod',       this._szam(tudatpont.eemberHozzajarulas));
    this._szerepSor(lista, tudatpont, k);
    this._sor(lista, 'Összes (entitáson)', this._szam(tudatpont.osszesPont));
    this._sorGombbal(
      lista,
      'Hozzájárulók',
      this._szam(tudatpont.hozzajarulokSzama),
      'részletek',
      () => this._hozzajarulokReszletek()
    );
    this._sor(lista, 'Hierarchikus összes', this._szam(this.entitas?.hierarchikusOsszesPont));
  }

  // ===== ⭐⭐ D140: A TŐ ÉS AZ ISMERT HAJTÁSOK =====
  // A tő címe gomb: koppintva a pakli odaugrik (a kártya `onEntitasKivalasztas`-a), és az ablak bezárul. Ha a tő a készüléken
  // még nem ismert, kimondjuk (D19); ha nincs töve, a kártya a fa legfelső szintjén áll. A hajtások: amennyit a készülék ismer.
  _toveSorok(lista, k) {
    const sz = k?.tove ?? null;
    if (!sz) {
      this._sor(lista, 'Töve', '— (a fa legfelső szintjén áll)');
    } else if (!sz.cim) {
      this._sor(lista, 'Töve', 'a készülékeden még nem ismert', 'reszletek-modal__ertek--megjegyzes');
    } else {
      this._sorHivatkozassal(lista, 'Töve', sz.cim, () => {
        this.bezaras();
        this.onEntitasKivalasztas?.(sz.azonosito, sz.tipus);
      });
    }
    this._sor(lista, 'Hajtásai (ismert)', this._szam(k?.hajtasokSzama));
  }

  // ===== ⭐⭐ D140 (RA1): A LÉTREHOZÁS ÉS A MÓDOSÍTÁS =====
  // A kézikönyv-bejegyzésnek nincs saját létrejötte — a koinoval együtt jött (a koino létrejöttének idejével).
  _letrehozasSorok(lista, entitasObj, k) {
    const koinoval = !entitasObj?.letrehozva && !!k?.kezikonyv;
    this._sor(lista, 'Létrehozva', koinoval
      ? 'a koinoval együtt' + (k.koinoLetrejotteEsemenye ? ' — ' + this._datumFelirat(k.koinoLetrejotteEsemenye) : '')
      : this._datumFelirat(entitasObj?.letrehozva));
    // Itt (és CSAK itt) jelezzük a különbséget: a kártyán csak egy dátum van.
    this._sor(lista, 'Módosítva', this._datumFelirat(entitasObj?.modositva ?? entitasObj?.letrehozva ?? k?.koinoLetrejotteEsemenye));
  }

  // ===== ⭐⭐ D140 (RA1): A KÉZIKÖNYV SZÖVEGÉNEK FORRÁSA =====
  _kezikonyvSor(lista, k) {
    const kk = k?.kezikonyv;
    if (!kk) return;
    this._sor(lista, 'A szöveg', kk.forras === 'kozosseg'
      ? 'a közösség módosította (szerkesztési egyezménnyel)'
      : (kk.ismert ? 'a program szövege (a koino kézikönyve)'
        : 'a programod nem ismeri ezt a bejegyzést — egy másik programváltozatból való'));
  }

  // ===== ⭐⭐ D140: A SAJÁT SZEREPED (ha van pontod rajta) =====
  _szerepSor(lista, tudatpont, k) {
    if (!((tudatpont?.eemberHozzajarulas ?? 0) > 0) || !k?.sajatSzerep) return;
    this._sor(lista, 'Szereped', k.sajatSzerep === 'aktiv'
      ? 'aktív — beleszámítasz a részvételbe'
      : 'passzív — figyelsz, a részvételbe nem számítasz');
  }

  // ===== SEGÉD: SOR, AMINEK AZ ÉRTÉKE HIVATKOZÁS (⭐⭐ D140) =====
  _sorHivatkozassal(lista, cimke, ertek, onKlikk) {
    const sor = document.createElement('div');
    sor.className = 'reszletek-modal__sor';
    const cimkeElem = document.createElement('span');
    cimkeElem.className   = 'reszletek-modal__cimke';
    cimkeElem.textContent = cimke;
    const gomb = document.createElement('button');
    gomb.type        = 'button';
    gomb.className   = 'reszletek-modal__ertek reszletek-modal__hivatkozas';
    gomb.textContent = ertek;
    gomb.addEventListener('click', onKlikk);
    sor.appendChild(cimkeElem);
    sor.appendChild(gomb);
    lista.appendChild(sor);
  }

  // ===== SEGÉD: ÉRINTETT ENTITÁSOK SZAKASZ =====
  // A Javaslat és az Egyezmény is tárol egy `erintettEntitasok` tömböt:
  // [{ entitasId, entitasTipus, muvelet }]. Típus + művelet párként listázzuk.
  _erintettEntitasokSzakasz(lista, erintettEntitasok) {
    this._szakaszCim(lista, 'Érintett entitások');

    const elemek = Array.isArray(erintettEntitasok) ? erintettEntitasok : [];
    if (elemek.length === 0) {
      this._sor(lista, '—', 'nincs adat');
      return;
    }

    elemek.forEach((elem, index) => {
      const tipus   = ENTITAS_TIPUS_FELIRAT[elem.entitasTipus] ?? elem.entitasTipus ?? '—';
      const muvelet = JAVASLAT_TIPUS_FELIRAT[elem.muvelet]     ?? elem.muvelet      ?? '—';
      // ⭐⭐ D140: a címe (ha a készülék ismeri) és a változása röviden — eddig csak a típus és a művelet állt itt
      const cim = elem.cim ? `„${elem.cim}”` : 'a készülékeden nem ismert';
      this._sor(lista, `${index + 1}. ${tipus}`, `${cim} — ${muvelet}${elem.leiras ? ': ' + elem.leiras : ''}`);
    });
  }

  // ===== SEGÉD: EGY SOR (címke + érték) =====
  _sor(lista, cimke, ertek, ertekExtraOsztaly = null) {
    const sor = document.createElement('div');
    sor.className = 'reszletek-modal__sor';

    const cimkeElem = document.createElement('span');
    cimkeElem.className   = 'reszletek-modal__cimke';
    cimkeElem.textContent = cimke;

    const ertekElem = document.createElement('span');
    ertekElem.className   = 'reszletek-modal__ertek';
    if (ertekExtraOsztaly) ertekElem.classList.add(ertekExtraOsztaly);
    ertekElem.textContent = ertek;

    sor.appendChild(cimkeElem);
    sor.appendChild(ertekElem);
    lista.appendChild(sor);
  }

  // ===== SEGÉD: SZERKESZTŐK SORA (több név, színezve) =====
  // Egy entitásnak (gondolat / kategória / gondolattípus) több szerkesztője lehet.
  // A neveket egymás ALÁ írjuk:
  //   - a LEGFELSŐ (0.) az utolsó szerkesztő → mindig ZÖLD,
  //   - az alatta lévők színe a szerint, hogy az UTOLJÁRA elfogadott módosításnál
  //     hogyan szavaztak: Tamogatja=zöld, Ellenzi=piros, egyéb (tartózkodott / nem
  //     szavazott)=fekete.
  // @param {Array} szerkesztok - [{ eemberId: { eemberNev }, allapot, eredeti }]
  _szerkesztokSor(lista, szerkesztok) {
    const elemek = Array.isArray(szerkesztok) ? szerkesztok : [];

    // Egy szerkesztőnél „Szerkesztő", többnél „Szerkesztők".
    const cimke = elemek.length > 1 ? 'Szerkesztők' : 'Szerkesztő';

    const sor = document.createElement('div');
    sor.className = 'reszletek-modal__sor reszletek-modal__sor--szerkesztok';

    const cimkeElem = document.createElement('span');
    cimkeElem.className   = 'reszletek-modal__cimke';
    cimkeElem.textContent = cimke;

    const ertekElem = document.createElement('span');
    ertekElem.className = 'reszletek-modal__ertek reszletek-modal__szerkesztok';

    if (elemek.length === 0) {
      // Nincs szerkesztő (pl. régi, migráció előtti entitás)
      ertekElem.textContent = '—';
    } else {
      // Minden szerkesztő egy külön, színezett név-sorba kerül
      elemek.forEach((sz, index) => {
        const nevElem = document.createElement('span');
        nevElem.className = 'reszletek-modal__szerkeszto ' + this._szerkesztoSzinOsztaly(sz, index);
        nevElem.textContent = sz?.eemberId?.eemberNev ?? '—'; // null eemberId = törölt e-ember
        ertekElem.appendChild(nevElem);
      });
    }

    sor.appendChild(cimkeElem);
    sor.appendChild(ertekElem);
    lista.appendChild(sor);
  }

  // ===== SEGÉD: EGY SZERKESZTŐ NEVÉNEK SZÍN-OSZTÁLYA =====
  // A 0. (legfelső) elem mindig zöld — ő az utolsó szerkesztő.
  // A többinél az `allapot` dönt.
  _szerkesztoSzinOsztaly(sz, index) {
    if (index === 0) return 'reszletek-modal__szerkeszto--tamogatja'; // az utolsó szerkesztő: zöld
    switch (sz?.allapot) {
      case 'Tamogatja': return 'reszletek-modal__szerkeszto--tamogatja'; // zöld
      case 'Ellenzi':   return 'reszletek-modal__szerkeszto--ellenzi';   // piros
      default:          return 'reszletek-modal__szerkeszto--semleges';  // Tartozkodik / NemSzavazott: fekete
    }
  }

  // ===== SEGÉD: SOR RÉSZLETEK GOMBBAL =====
  // Mint a _sor, de az érték mellé egy kis „részletek" gombot is tesz,
  // ami megnyit egy hozzá tartozó al-modalt (pl. hozzájárulók listája).
  _sorGombbal(lista, cimke, ertek, gombFelirat, onGombKlikk) {
    const sor = document.createElement('div');
    sor.className = 'reszletek-modal__sor';

    const cimkeElem = document.createElement('span');
    cimkeElem.className   = 'reszletek-modal__cimke';
    cimkeElem.textContent = cimke;

    // Jobb oldali csoport: érték + gomb egymás mellett
    const csoport = document.createElement('span');
    csoport.className = 'reszletek-modal__ertek-csoport';

    const ertekElem = document.createElement('span');
    ertekElem.className   = 'reszletek-modal__ertek';
    ertekElem.textContent = ertek;

    const gomb = document.createElement('button');
    gomb.type        = 'button';
    gomb.className    = 'reszletek-modal__reszletek-gomb';
    gomb.textContent  = gombFelirat;
    gomb.addEventListener('click', onGombKlikk);

    csoport.appendChild(ertekElem);
    csoport.appendChild(gomb);
    sor.appendChild(cimkeElem);
    sor.appendChild(csoport);
    lista.appendChild(sor);
  }

  // ===== HOZZÁJÁRULÓK RÉSZLETEI =====
  // Megnyitja a Hozzájárulók al-modalt erre az entitásra (a Részletek modal felett).
  async _hozzajarulokReszletek() {
    console.log('ReszletekModal._hozzajarulokReszletek - KEZDÉS', {
      entitasId: this.entitasId, entitasTipus: this.entitasTipus
    });

    const hozzajarulokModal = new HozzajarulokModal({
      entitas: this.entitas,
      token:   this.token
    });
    await hozzajarulokModal.init();
    await hozzajarulokModal.megnyitas();

    console.log('ReszletekModal._hozzajarulokReszletek - VÉGE');
  }

  // ===== KÜSZÖBÉRTÉK SZAKASZ (MEDIÁN) =====
  // A négy küszöb aktuális (medián) értéke; mindegyik mellett „részletek" gomb,
  // ami az érték-javaslatok eloszlását nyitja meg. Közös a Gondolat, Kategória
  // és Gondolattípus nézethez. Ha nincs ertekAdatok (pl. nincs hisztogram), kimarad.
  _kuszobSzakasz(lista, ertekAdatok) {
    if (!ertekAdatok) return;

    // ⭐⭐ D140: két csoport — a szerkesztési javaslat négy küszöbe, és (D134) az általános javaslat három küszöbe
    this._szakaszCim(lista, 'Küszöbértékek — szerkesztési javaslat (medián)');
    this._sorGombbal(
      lista, 'Min. döntési idő',
      masodpercFelirat(ertekAdatok.aktualMinimumDontesiIdo), 'részletek',
      () => this._ertekEloszlas('minimumDontesiIdo', 'Min. döntési idő', 'ido')
    );
    this._sorGombbal(
      lista, 'Max. döntési idő',
      masodpercFelirat(ertekAdatok.aktualMaximumDontesiIdo), 'részletek',
      () => this._ertekEloszlas('maximumDontesiIdo', 'Max. döntési idő', 'ido')
    );
    this._sorGombbal(
      lista, 'Min. részvételi arány',
      this._szazalek(ertekAdatok.reszveteliAranyKuszob), 'részletek',
      () => this._ertekEloszlas('reszveteliAranyKuszob', 'Min. részvételi arány', 'szazalek')
    );
    this._sorGombbal(
      lista, 'Min. támogatottsági arány',
      this._szazalek(ertekAdatok.javaslatElfogadasiKuszob), 'részletek',
      () => this._ertekEloszlas('javaslatElfogadasiKuszob', 'Min. támogatottsági arány', 'szazalek')
    );

    this._szakaszCim(lista, 'Küszöbértékek — általános javaslat (medián)');
    this._sorGombbal(
      lista, 'Min. támogatottsági arány',
      this._szazalek(ertekAdatok.altalanosElfogadasiKuszob), 'részletek',
      () => this._ertekEloszlas('altalanosElfogadasiKuszob', 'Általános javaslat: min. támogatottsági arány', 'szazalek')
    );
    this._sorGombbal(
      lista, 'Min. részvételi arány',
      this._szazalek(ertekAdatok.altalanosReszveteliKuszob), 'részletek',
      () => this._ertekEloszlas('altalanosReszveteliKuszob', 'Általános javaslat: min. részvételi arány', 'szazalek')
    );
    this._sorGombbal(
      lista, 'Szavazási idő',
      masodpercFelirat(ertekAdatok.szavazasiIdo), 'részletek',
      () => this._ertekEloszlas('szavazasiIdo', 'Általános javaslat: szavazási idő', 'ido')
    );
  }

  // ===== EGY KÜSZÖB ÉRTÉK-ELOSZLÁSA =====
  // Megnyitja az eloszlás al-modalt a megadott küszöbre (a Részletek modal felett).
  // @param {string} mezo     - a küszöb mezőneve (pl. 'minimumDontesiIdo')
  // @param {string} cimke    - emberi felirat a fejlécbe
  // @param {string} formatum - 'ido' | 'szazalek' | 'szam'
  async _ertekEloszlas(mezo, cimke, formatum) {
    console.log('ReszletekModal._ertekEloszlas - KEZDÉS', { mezo, formatum });

    const eloszlasModal = new ErtekEloszlasModal({
      entitasId:    this.entitasId,
      entitasTipus: this.entitasTipus,
      mezo,
      cimke,
      formatum,
      token: this.token
    });
    await eloszlasModal.init();
    await eloszlasModal.megnyitas();

    console.log('ReszletekModal._ertekEloszlas - VÉGE');
  }

  // ===== SEGÉD: SZAKASZCÍM =====
  _szakaszCim(lista, szoveg) {
    const cim = document.createElement('div');
    cim.className   = 'reszletek-modal__szakasz-cim';
    cim.textContent = szoveg;
    lista.appendChild(cim);
  }

  // ===== SEGÉD: HAMAROSAN / ÜRES ÜZENET =====
  _hamarosanSor(lista, szoveg) {
    const p = document.createElement('p');
    p.className   = 'reszletek-modal__hamarosan';
    p.textContent = szoveg;
    lista.appendChild(p);
  }

  // ===== SEGÉD: TÍPUS FELIRAT =====
  _tipusFelirat(adatok) {
    const tipus = adatok?.gondolatTipus;
    if (!tipus || !tipus.nev) return '—';
    return tipus.ikon ? `${tipus.ikon} ${tipus.nev}` : tipus.nev;
  }

  // ===== SEGÉD: KATEGÓRIÁK FELIRAT =====
  _kategoriakFelirat(adatok) {
    const kategoriak = adatok?.kategoriak ?? [];
    if (kategoriak.length === 0) return '—';
    return kategoriak
      .map(k => (k.ikon ? `${k.ikon} ${k.nev ?? ''}` : (k.nev ?? '')).trim())
      .filter(Boolean)
      .join(', ');
  }

  // ===== SEGÉD: DÁTUM FELIRAT =====
  _datumFelirat(datum) {
    if (!datum) return '—';
    const d = new Date(datum);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString('hu-HU');
  }

  // ===== SEGÉD: SZÁM FORMÁZÁS =====
  _szam(ertek) {
    return (ertek ?? 0).toLocaleString('hu-HU');
  }

  // ===== SEGÉD: SZÁZALÉK FORMÁZÁS =====
  _szazalek(ertek) {
    if (ertek === undefined || ertek === null) return '—';
    return `${ertek}%`;
  }
}

// ===== EXPORTÁLÁS =====
export default ReszletekModal;
