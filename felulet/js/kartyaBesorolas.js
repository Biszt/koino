// felulet/js/kartyaBesorolas.js

// Felelősség: ⭐⭐ D133 (Csaba, 2026-12-05: „lehessen, módosítani, és csináljuk most”) — A BESOROLÁS SORA a szerkesztési javaslat
// „Módosított gondolat” és a szerkesztési egyezmény „Lecserélt gondolat” fülén: ha a módosítás a gondolat típusát vagy kategóriáit is
// változtatja, a fül a (javasolt, ill. a régi) teljes besorolást is kiírja — különben a szavazó nem látná, mire mond igent.
// A nevekkel a program jön (`pakli.js` `besorolasNevekkel` — `{ tipus, kategoriak }`); a lap csak rajzol (7. szabály).
//
// Használja: `components/kartya/JavaslatKartya.js`, `components/kartya/EgyezmenyKartya.js`.

/**
 * A besorolás egy sorban: „🏷 Típus: … · Kategóriák: …”.
 * @param {{tipus: string|null, kategoriak: Array<string>}} besorolas
 * @returns {HTMLElement}
 */
export function besorolasSorElem(besorolas) {
  console.log('besorolasSorElem - KEZDÉS', { tipus: besorolas?.tipus ?? null, kategoriak: besorolas?.kategoriak?.length ?? 0 });
  const sor = document.createElement('p');
  sor.className = 'kartya-besorolas';
  const kategoriak = Array.isArray(besorolas?.kategoriak) ? besorolas.kategoriak : [];
  sor.textContent = '🏷 Típus: ' + (besorolas?.tipus ?? 'nincs') + ' · Kategóriák: ' + (kategoriak.length ? kategoriak.join(', ') : 'nincs');
  console.log('besorolasSorElem - VÉGE');
  return sor;
}
