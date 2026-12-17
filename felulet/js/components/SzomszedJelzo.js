// frontend/js/components/SzomszedJelzo.js

// ===== SZOMSZÉD-JELZŐ KACSACSŐRÖK =====
// Felelősség: a kiválasztott kártya két szélén lebegő ‹ N és N › jelzők
// megjelenítése — N = hány szomszéd entitás van az adott irányban.
// A gombok KATTINTHATÓK: koppintásra szomszédváltás történik (így a
// szomszédváltás mobilon is elérhető, nem csak vízszintes görgetéssel).
// Használja: Pakli.js (szomszedJelzoFrissitese) — a számokat a Pakli adja át,
// a közös szomszedRendezes.js segédből számolva.
class SzomszedJelzo {

// ----- KONSTRUKTOR -----
// @param {Function} onLepes - callback a szomszédváltáshoz. Irányok:
//   'elozo' / 'kovetkezo' (egy lépés), 'legelso' / 'legutolso' (a sor széléig ugrás)
constructor(onLepes) {
  console.log('SzomszedJelzo.constructor - KEZDÉS');
  this.onLepes = onLepes;
  // Minden kihelyezett gomb egy tömbben — az eltávolítás egyszerű és teljes.
  this.gombok = [];
  console.log('SzomszedJelzo.constructor - VÉGE');
}

// ----- MEGJELENÍTÉS -----
// A korábbi gombokat eltávolítja, majd a hordozó kártyára illeszti az újakat.
// Oldalanként két gomb: egy LÉPÉS-gomb (‹ N / N ›) és egy UGRÁS-gomb (|‹ / ›|,
// a sor legelejére / legvégére). Csak abba az irányba teszünk gombot, amerre
// VAN szomszéd (0-nál egyik sem jelenik meg).
// @param {HTMLElement} hordozoElem - a kiválasztott kártya külső DOM eleme
//   (position: relative — a gombok ehhez képest pozicionálódnak)
// @param {number} elozoSzam - szomszédok száma az 'elozo' irányban (bal)
// @param {number} kovetkezoSzam - szomszédok száma a 'kovetkezo' irányban (jobb)
megjelenites(hordozoElem, elozoSzam, kovetkezoSzam) {
  console.log('SzomszedJelzo.megjelenites - KEZDÉS', { elozoSzam, kovetkezoSzam });

  this.eltavolitas();
  if (!hordozoElem) {
    console.warn('SzomszedJelzo.megjelenites - VÉGE: nincs hordozó elem');
    return;
  }

  // BAL oldal: lépés az előző szomszédra + ugrás a legelső szomszédra
  if (elozoSzam > 0) {
    this._gombKihelyezese(this._gombLetrehozasa('elozo', elozoSzam));
    this._gombKihelyezese(this._ugrasGombLetrehozasa('legelso'));
  }
  // JOBB oldal: lépés a következő szomszédra + ugrás a legutolsó szomszédra
  if (kovetkezoSzam > 0) {
    this._gombKihelyezese(this._gombLetrehozasa('kovetkezo', kovetkezoSzam));
    this._gombKihelyezese(this._ugrasGombLetrehozasa('legutolso'));
  }

  console.log('SzomszedJelzo.megjelenites - VÉGE', { gombok: this.gombok.length });
}

// ----- EGY GOMB KIHELYEZÉSE -----
// A gombok FIXen a KÉPERNYŐHÖZ (monitorhoz) igazodnak: függőlegesen a képernyő
// közepén, vízszintesen a képernyő bal/jobb szélénél — mindezt a CSS adja
// (position: fixed). Ezért a body-ra tesszük őket, így egy transzformált tő
// (pl. a kártya-váltás animációja) NEM mozdítja el őket — szomszédváltáskor is
// pontosan egy helyben maradnak (Csaba kérése, 2026-08-03).
_gombKihelyezese(gomb) {
  document.body.appendChild(gomb);
  this.gombok.push(gomb);
}

// ----- UGRÁS-GOMB LÉTREHOZÁSA -----
// A sor szélére ugró gomb (nincs rajta szám, csak a jel). Ugyanaz az áttetsző
// stílus, mint a lépés-gomboké (a --ugras módosító csak a függőleges pozíciót adja).
// @param {string} irany - 'legelso' (bal, |‹) vagy 'legutolso' (jobb, ›|)
// @returns {HTMLElement} a kész gomb
_ugrasGombLetrehozasa(irany) {
  const legelso = irany === 'legelso';

  const gomb = document.createElement('button');
  gomb.type = 'button';
  gomb.className = `szomszed-jelzo szomszed-jelzo--ugras szomszed-jelzo--${legelso ? 'bal' : 'jobb'}`;
  gomb.setAttribute('aria-label', legelso ? 'Ugrás a legelső szomszédra' : 'Ugrás a legutolsó szomszédra');

  const jel = document.createElement('span');
  jel.className = 'szomszed-jelzo__nyil';
  jel.setAttribute('aria-hidden', 'true');
  jel.textContent = legelso ? '|‹' : '›|';
  gomb.appendChild(jel);

  gomb.addEventListener('click', (esemeny) => {
    esemeny.stopPropagation(); // ne váltson kártya-kiválasztást
    console.log('SzomszedJelzo - ugrás gomb kattintás', { irany });
    if (typeof this.onLepes === 'function') this.onLepes(irany);
  });

  return gomb;
}

// ----- GOMB LÉTREHOZÁSA -----
// Egyetlen kacsacsőr-gomb DOM elemét építi fel.
// @param {string} irany - 'elozo' (bal) vagy 'kovetkezo' (jobb)
// @param {number} szam - a szomszédok száma az adott irányban
// @returns {HTMLElement} a kész gomb
_gombLetrehozasa(irany, szam) {
  const balE = irany === 'elozo';

  const gomb = document.createElement('button');
  gomb.type = 'button';
  gomb.className = `szomszed-jelzo szomszed-jelzo--${balE ? 'bal' : 'jobb'}`;
  gomb.setAttribute(
    'aria-label',
    balE ? `Előző szomszéd (${szam} van ebben az irányban)`
         : `Következő szomszéd (${szam} van ebben az irányban)`
  );

  const nyil = document.createElement('span');
  nyil.className = 'szomszed-jelzo__nyil';
  nyil.setAttribute('aria-hidden', 'true');
  nyil.textContent = balE ? '‹' : '›';

  const szamElem = document.createElement('span');
  szamElem.className = 'szomszed-jelzo__szam';
  szamElem.textContent = szam;

  // Bal: ‹ szám — Jobb: szám ›
  if (balE) {
    gomb.appendChild(nyil);
    gomb.appendChild(szamElem);
  } else {
    gomb.appendChild(szamElem);
    gomb.appendChild(nyil);
  }

  // stopPropagation: a kattintás NE jusson el a kártyáig (az kártya-kiválasztást
  // indítana) — a gomb kizárólag szomszédváltást végez.
  gomb.addEventListener('click', (esemeny) => {
    esemeny.stopPropagation();
    console.log('SzomszedJelzo - gomb kattintás', { irany });
    if (typeof this.onLepes === 'function') {
      this.onLepes(irany);
    }
  });

  return gomb;
}

// ----- ELTÁVOLÍTÁS -----
// Az összes kihelyezett gombot leszedi a DOM-ról és üríti a nyilvántartást.
eltavolitas() {
  this.gombok.forEach(gomb => gomb.remove());
  this.gombok = [];
}

}

// --- EXPORTÁLÁS ---
export default SzomszedJelzo;
