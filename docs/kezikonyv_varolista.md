# A kézikönyv várólistája — a változások ⓘ-szövegei

*A szabály: CLAUDE.md, Munkafolyamat — „A KÉZIKÖNYV A VÁLTOZÁSSAL EGYÜTT” (Csaba, 2026-12-03). Egy változás, ami egy ⓘ
magyarázatát érinti, két úton jut a kézikönyvbe: **(a)** amíg a teszt koino kell, és Claude tag benne — a koinon belül szerkesztési
javaslattal az érintett bejegyzésekre; **(b)** ha Csaba az újrakezdés mellett dönt — a program alap-tartalmával
(`js/kezikonyv/alapTartalom.json`). Ami a programhoz kötött (egy ÚJ ⓘ helye és neve), az mindkét úton a programmal megy.*

Ez a lista a még át nem vezetett szövegeket tartja: a mostanit, az újat, és hogy melyik úton hol tart. Minden állítás a kódból
ellenőrizve (2026-12-03, a `3e32dfe` utáni állapot).

## ⚠️ Az (a) út időzítése

A két teszt koino (a fejlesztési `kjX136…` és a terep-koino `FUdyM5…`) tagjai a terep hetén a RÖGZÍTETT programot futtatják
(`koino-terep`, a `dc51a00` állapot — a D131 és a D132 előtt; a telefon is ezt). Ebben a programban a D132 újdonságai nincsenek
(„🌱 Új koino…”, „🛠 A saját változatod”, „📦 Programfrissítés…”, a lap indította őrjárat): ha a szöveg most kerülne a koinoba, olyan
gombokat magyarázna, amik a tagok lapján nincsenek. ⏭️ Csaba döntése: az (a) javaslatok akkor menjenek fel, amikor a koino tagjai
egy D132-es programra váltanak (a terep hete után), vagy már most.

Egy kézikönyv-bejegyzésre javaslatot csak az tehet, aki tudatpontot rendelt hozzá (a koinon 1 passzív pontja nem az övé); a
döntés legalább 3 nap (MA8 (B)). Egy gyermek koino a szülő kézikönyvét a születéséig örökli — a szülőben UTÁNA elfogadott módosítás
a gyermekbe nem jut át: mindkét teszt koinoban külön javaslat kell, ha mindkettőben látszania kell.

## ✅ Már a programban (mindkét úton a programmal megy)

- **`kezikonyv/fejlec/ter-sav/uj-koino` — „🌱 Új koino…”** (ÚJ bejegyzés; a tér sávjának ⓘ-jében a részek közt, és a „🌱 Új koino”
  ablak címénél) — 2026-12-03.
- ⭐ **A lenti kilenc bejegyzés — a (b) úton, 2026-12-03** (Csaba: „töbszőr teszt koino-t kell futtatnunk … ha majd lefutott, akkor
  törőljük, és megyünk tovább a legfrissebb teszt koino-val” → egy ÚJ teszt koino indul a legfrissebb programmal — ez újrakezdés: a
  szövegek a programba kerültek, az új koino már ezekkel születik). A két régi teszt koinoba (a fejlesztési és a terep) NEM megy
  javaslat: a terep hete után töröljük őket. ⏭️ Az új teszt koino a nagy ⓘ-bővítés (lent) UTÁN indul (Csaba, 12-03); onnantól a
  változások az (a) úton mennek (Claude tag lesz benne).
- ⭐⭐ **D133 (a gondolat besorolása szerkesztési javaslattal) — 2026-12-05, a (b) úton, a programban:** két ÚJ bejegyzés
  (`kezikonyv/ablak/javaslat/modositas/tipus`, `…/kategoriak` — az ⓘ helyük a programmal megy), és két átírt: a
  `kezikonyv/ablak/javaslat/modositas` (eddig: „A gondolat típusa és kategóriái szerkesztési javaslattal ma nem változtathatók.”) és a
  `kezikonyv/kartya/fulek` (a két fül a besorolást is mutatja). A D133 MAG-VÁLTOZÁS: a 2026-12-05-i teszt koino a régi maggal
  született — az új program egy koino-verzióval (gyermek) vagy egy új teszt koinoval jut a tagokhoz; mindkét úton a program szövegével
  (a bejegyzéseket a közösség nem módosította — MA5 (A)). (a) javaslat ezért nem kell.
  ⭐⭐ **A D133 8. pontja (Csaba: „Csak gondolat” — a kategória nem egyesíthető), ugyanígy a (b) úton:** öt átírt bejegyzés —
  `kezikonyv/ablak/javaslat/egyesites` („Két vagy több gondolatból egy lesz…”, „Csak gondolat egyesíthető: kategória, gondolattípus
  és a kézikönyv bejegyzései nem.”), `…/egyesites/tipus`, `…/nev`, `…/szulo` (a „kategóriánál:” részek nélkül) és `…/forrasok`
  („és mindegyik gondolat legyen.”).
- ⭐⭐ **D129 13. (Csaba, 2026-12-06: csak az ⓘ magyaráz) — a (b) úton, a programban:** a lapról kikerült régi magyarázó
  szövegek tartalma nyolc bejegyzésbe került (`kezikonyv/menu/sikidom`, `kezikonyv/menu/struktura` — a mozdulatok;
  `kezikonyv/fejlec/ter-sav/csatlakozas/meghivo` — a kártyáról jövő csatlakozás és a zárt gyermek; `kezikonyv/fejlec/ter-sav/tarsak`
  — az induló címek; `kezikonyv/menu/felderitesek`; `kezikonyv/menu/program`; `kezikonyv/ablak/telepites`; `kezikonyv/menu/uj-nezet`).
  Az új teszt koino (teszt-2) még nem született meg — a program szövegével születik.
- ⭐ **A telepítő sorok ikonja (Csaba, 2026-12-06: „a linuxos ikon, nem konzisztens a windowsos ikonnal”) — a (b) úton:** a
  telefon sorát a 📋 helyett a 📱 jelöli (a Windowsét a 💻) — a meghívó sorában és a Készülékeim párosításában; négy bejegyzés:
  `kezikonyv/menu/meghivoim`, `…/uj-meghivo`, `…/masolas` (a címe „📱 Másolás telefonra”) és `kezikonyv/ablak/keszulekeim/felvetel`.
  A teszt-2 koino ezek ELŐTT született (12-06), de a bejegyzéseket a közösség nem módosította: a frissített programmal a program
  szövegére váltanak (MA5 (A)) — (a) javaslat nem kell.
- ⭐ **D129 13. (B) — a tippek is az ⓘ-be (Csaba, 2026-12-06) — a (b) úton:** négy bejegyzés — `kezikonyv/fejlec/belepes` (átírva),
  `kezikonyv/kartya/kod`, `kezikonyv/ablak/telepites/kod-elhozasa`, `kezikonyv/menu/bekapcsolodas`. A teszt-2-ben a közösség nem
  módosította őket (MA5 (A)) — (a) javaslat nem kell.
- **`kezikonyv/menu/meghivoim/uj-meghivo` — „✉️ Új meghívó létrehozása”** — 2026-12-05 (a koino nélküli készülék két hézaga,
  Csaba: „Igen, javítsd”): a „Meghívni csak tag tud.” mondat kiegészült — *„ha ebben a koinoban még nem vagy (ellenőrzött) tag —
  vagy a készüléken még nincs koino —, az ablak ezt a tetején előre kimondja, és az űrlap addig nem használható.”* A (b) úton, a
  programban. Az új teszt koino (2026-12-05 este, az `1f9de8d` programmal született) a RÉGI szöveget mutatja, amíg a tagjai a
  régi programot futtatják — és a régi program így is viselkedik (csak a gomb után szól). Az (a) javaslat ezért NEM kell: a
  bejegyzést a közösség nem módosította, így a programfrissítéssel magától az újat mutatja (MA5 (A)).
- ⭐⭐ **D136 (a koino a készüléken) — 2026-12-11, a (b) úton, a programban:** hat ÚJ bejegyzés a törlés ablakához (D136 ②) —
  `kezikonyv/menu/eltavolitas` (a menüpont és az ablak címe), és a gyermekei: `…/egesz` (az egész program köre), `…/koino` (egy koino
  köre), `…/csomag` (a Node.js — a Termuxban a csomagok — csak bejelölve), `…/nyugta` (a csere-kulcs nyugtázása), `…/torles` (a
  „🗑 Törlés…” és a megerősítő „🗑 Igen, törlöm”); az ⓘ helyük a programmal megy (`koinoMagyarazat.js`). És négy átírt mondat a telepítő
  sorokról (D136 ④ — a sor előbb megmutatja, mi kerül a készülékre, és csak igennel telepít): `kezikonyv/menu/meghivoim`,
  `…/masolas`, `…/windows`, `kezikonyv/ablak/keszulekeim/felvetel`. Az (a) javaslat nem kell: az új bejegyzések a programmal jönnek,
  a négy átírtat pedig — ha a közösség nem módosította őket — a frissített program magától mutatja (MA5 (A)). ⚠️ A Windows
  engedély-ablaka és a Termux-kérdés (D136 ④) nem a lap része (a telepítés előtt fut, amikor még nincs lap): a szövegük a saját
  forrásukban van (`js/telepites/engedelySzoveg.json`), nem a kézikönyvben.
- ⭐⭐ **D135 (a nézetek egy helyen) — 2026-12-11, a (b) úton, a programban:** a síkidom és a világtérkép bejegyzése a nézetek alá
  költözött (`kezikonyv/menu/sikidom` és gyermekei → `kezikonyv/menu/nezetek/sikidom…`; `kezikonyv/menu/vilagterkep` →
  `…/nezetek/vilagterkep` — „készül”); két ÚJ: `…/nezetek/pakli`, `…/nezetek/alapertelmezett`; átírva: `kezikonyv/menu/nezetek` (minden
  nézet egy helyen, két csoportban), `…/megnyitas`, `kezikonyv/kartya/menu/sikidom` és `…/vilagterkep` (a fő menü helyett a „🧩
  Nézetek” ablak). Az (a) javaslat nem kell: a 2026-12-16-i teljes újrakezdés az új programmal indul.
- ⭐⭐ **D135 ③b (a síkidom a pakli helyén) — 2026-12-12, a (b) úton, a programban:** átírva a `kezikonyv/menu/nezetek/megnyitas`
  (minden nézet a pakli helyén, egyszerre egy; a menü és az alsó sáv közben is használható, egy ablak a nézet fölött nyílik; a
  kártyára lépés után a síkidomhoz a Vissza, egy kártyáról jött nézethez egy gomb hoz vissza) — az „(egyelőre) egész képernyős
  ablak” kikerült.
- ⭐⭐ **D137 ① (alapértelmezett csak a programmal jött nézet) — 2026-12-13, a (b) úton, a programban:** átírva a
  `kezikonyv/menu/nezetek` (az alapértelmezett a programmal jöttek közül) és a `kezikonyv/menu/nezetek/alapertelmezett` (egy kártyáról
  jött nézet nem lehet az — senki nem nézte át a programmal együtt; a régi „csak bekapcsolva” mondat kikerült).
- ⭐⭐ **D137 ② (a nézetek könyvtára) — 2026-12-13, a (b) úton, a programban:** hét ÚJ bejegyzés — `kezikonyv/menu/nezetek/konyvtar`,
  `…/konyvtar/bekapcsolas`, `…/konyvtar/torles`, `…/sajat`, `…/sajat/fajl`, `…/sajat/nev`, `…/sajat/felvesz`; átírva:
  `kezikonyv/menu/nezetek` (három csoport), `…/megnyitas`, `…/bekapcsolas` (a kód másolata a könyvtárba; a kártya újabb kódja nálad
  nem kapcsol ki semmit), `…/kikapcsolas` (a könyvtárban marad), `kezikonyv/menu/uj-nezet` és `…/feltoltom` (aki bekapcsolja, annál a
  másolat fut — új változathoz új kártya).
- ⭐⭐ **D137 ③ (a nyilatkozat a fájl elején, a leírás és a minta) — 2026-12-13, a (b) úton, a programban:** négy ÚJ bejegyzés —
  `kezikonyv/menu/nezetek/nyilatkozat` (mit kérdez — a nyilatkozat; mást nem kérdezhet, a változat), `…/leiras` („📄 Hogyan írj
  nézetet?” — egy AI-nak bemásolható), `…/leiras/masolas`, `…/leiras/minta`; átírva: `kezikonyv/menu/nezetek` (a bekapcsolás ablaka a
  kérdéseket mondja; a saját nézet útja), `…/bekapcsolas` (mit kérdez), `…/sajat` (a fájl nyilatkozata; nélküle nem nézet), `…/sajat/fajl`
  (a legelején a nyilatkozat), `…/sajat/nev` és `kezikonyv/menu/uj-nezet/nev` (alapból a nyilatkozat neve), `kezikonyv/menu/uj-nezet/fajl`
  (nyilatkozat nélkül nem tölthető fel).
- ⭐⭐ **D137 ④ (a kérdések a beépített nézetekből) — 2026-12-13, a (b) úton, a programban:** átírva
  `kezikonyv/menu/nezetek/nyilatkozat` (a kérdések között a kártyák szűrve és egy kártya gyerekei; ha egy kérdéséhez valami hiányzik, a
  program kéri el — ugyanazt, amit egy beépített nézet).
- ⭐⭐ **D138 ② (a kártya fejlécének 📅 dátuma) — 2026-12-14, a (b) úton, a programban:** átírva `kezikonyv/kartya/tipus-sor` („A második
  sor”: gondolatnál a sor végén 📅 a dátum, kategóriánál és gondolattípusnál a 📄 mellett; a dátum az utolsó tartalmi módosítás napja —
  ha nem volt, a létrehozásé —, a színe a szülőjéhez méri: piros, ha a szülője azóta változott; zöld, ha utána; színtelen, ha egyidősek,
  nincs szülője, vagy a készülék nem ismeri; az áthelyezés és az egyesítés nem módosítás). Új ⓘ nem kell (a kártyának egy ⓘ-je van).
- ⭐⭐ **D138 ③ (a koinó-kártya) — 2026-12-14, a (b) úton, a programban:** hét ÚJ bejegyzés — `kezikonyv/menu/ter/kartya` (a koinó-kártya:
  a fejléc, a két sor jel, a törzsben a leírás, rákoppintva belépsz), `…/szamok` (👥 ❓ 🚪 🧾), `…/sor` (📅, az őrjárat jele, az állás),
  `…/menu` (a ☰ pontjai — a szürkék oka), `…/reszletek` (az ablak), `…/reszletek/csalad` (a családfa) és `…/orjarat` (az ablak); átírva
  `kezikonyv/menu/ter` (minden kártyának saját ☰-ja; ha már ott vagy, a pakli kerül elő). A ☰ pontjainál, ahol a fő menüben is ugyanaz
  az ablak nyílik (a koino-verzió, a bekapcsolódás, a felderítések, a törlés), a bejegyzés is ugyanaz — a szövegüket a ④ igazítja.
- ⭐⭐ **D138 ④ (a menük szétválasztása) — 2026-12-14, a (b) úton, a programban — ÁTNEVEZÉSSEL (a 12-16-i újrakezdés miatt):** a tér
  saját ágat kapott, a négy szint szerint — `kezikonyv/ter` (eddig `kezikonyv/menu/ter`), `kezikonyv/ter/menu` (ÚJ: a tér ☰-ja), alatta
  `…/rendezes` („↕️ Rendezés a téren…”), `…/uj-koino…`, `…/csatlakozas…`, `…/tarsak…` (eddig `kezikonyv/fejlec/ter-sav/…`), `…/program…`
  és `…/eltavolitas…` (eddig `kezikonyv/menu/…`); `kezikonyv/ter/kartya…` (eddig `kezikonyv/menu/ter/kartya…`), a ☰ pontjai a
  `kezikonyv/ter/kartya/menu/` alatt: `…/reszletek…`, `…/orjarat` (eddig a kártya alatt), `…/koino-verzio…`, `…/bekapcsolodas…`,
  `…/felderitesek…`, `…/felderites-egesz` (eddig `kezikonyv/menu/…`). Megszűnt: `kezikonyv/fejlec/ter-sav`, `…/vissza`, `…/frissites`.
  Átírva (a mai helyet mondják): a gyökér, `kezikonyv/menu`, `kezikonyv/ter`, `…/rendezes`, `…/csatlakozas/meghivo` (és: a szülő minden
  tagja bekapcsolódhat — KV1 (A)), `…/uj-koino`, `…/bekapcsolodas` (címe: „🌿 Bekapcsolódom ide…”), `…/koino-verzio` (címe: „🧬 Új
  gyermek-koino (koino-verzió)…”), `…/eltavolitas` (címe: az ablaké), `kezikonyv/fejlec`, `…/fejlec/allapot` (a téren mit mond),
  `kezikonyv/ablak/telepites`, `…/ablak/felderites`, `…/felderites/inditas`, `kezikonyv/also-sav/ismeretlen`, `…/also-sav/tortenet` (a tér
  is lépés), `kezikonyv/kartya/menu/felderites`. 310 bejegyzés. ⚠️ Az (a) úton (egy futó teszt koinóban) ez nem vihető át: a nevek a
  bejegyzések azonosítói — csak az újrakezdéssel.

- ⭐⭐ **D138 ⑤ (a két rövidítés) — 2026-12-14, a (b) úton, a programban:** két ÚJ bejegyzés az alsó sáv részei közt —
  `kezikonyv/also-sav/koino` („A koino neve ▾”: a sáv elején a lap koinójának neve, rákoppintva a koino menüje — ugyanaz, mint a téren a
  kártyájáé; a „neved” előtt) és `kezikonyv/also-sav/felderites` („📷 A futó felderítés”: csak amíg fut; a százalék a program becslése,
  „(törzs)”, több futónál a számuk; rákoppintva a Felderítések ablak; a csere után). Átírva: `kezikonyv/also-sav` (a sáv részei közt a
  koino neve és a futó felderítés), `kezikonyv/menu` és `kezikonyv/ter/kartya/menu` (a koino menüje az alsó sávból is nyílik),
  `kezikonyv/ter/kartya/menu/felderitesek` (a sáv jele). A sáv menüjének pontjain ugyanazok az ⓘ-k, mint a kártya menüjén (egy pont
  egy helyen — ugyanaz a menü). 312 bejegyzés.

- ⭐ **D137 11. (a Nézetek ablakban csak a begyűjtöttek) — 2026-12-14, a (b) úton, a programban:** a „🧩 Nézetek” ablakból kikerült a
  „Kártyáról” rész (a koino nézet-kártyái — a polc). Kivéve: `kezikonyv/menu/nezetek/kartya` („A kártya” gombja megszűnt). Átírva:
  `kezikonyv/menu/nezetek` (két csoport: a programmal jöttek és a könyvtárad; a nézet-kártyák a pakliban, a „🧩 Kód” fülükön kapcsolod
  be őket) és `…/nezetek/konyvtar` (az újabb kódot a kártya „🧩 Kód” füle jelzi; csak a begyűjtöttek állnak itt). 311 bejegyzés.

- ⭐⭐ **D139 (a program frissítése a lapról) — 2026-12-14, a (b) úton, a programban:** négy ÚJ bejegyzés a tér menüjében —
  `kezikonyv/ter/menu/frissites` („🔄 A program frissítése…”: a GitHubról, csak ha megnyitod; ugyanaz-e, rétegenként mi változik; a csere
  és a visszaút; a kártyák programja a kártyán), `…/frissites/frissitem` („🔄 Frissítem”: csak az települ, amit az ablak mutatott; más
  maggal csak a jelölővel), `…/frissites/mag` („⚠ A számítás magja változik”: mi a mag, melyik koinóban futnál más számítással, az új
  koino-verzió útja) és `…/frissites/ujra` („↻ Újra megnézem”). Átírva: `kezikonyv/ter/menu` (a hetedik pont) és `…/ter/menu/program`
  (a GitHubról a „🔄 A program frissítése…” frissít). 315 bejegyzés.

- ⭐⭐ **D140 (a Részletes adatok bővítése) — 2026-12-14, a (b) úton, a programban:** három átírt bejegyzés —
  `kezikonyv/kartya/menu/reszletes-adatok` (minden új sor: a szülő és a gyerekek, a szerkesztők a becenevükkel, a kézikönyv szerkesztője
  a program, a szereped, a két küszöb-csoport; a javaslatnál a fajta, a lezárás, az érintettek címe és változása, részenként a küszöbök;
  az általános egyezmény élő állása; a különleges kártyák szakasza; „A készülékeden”), `kezikonyv/ablak/hozzajarulok` (a becenév, a
  koino 1 pontja a kézikönyvön) és `kezikonyv/ablak/eloszlas` (csak a tulajdonosoké, mindenkitől a legutóbbi; a kézikönyv alapja).
  315 bejegyzés (új nincs).

- ⭐⭐ **D142 (a kipróbálás apróságai) — 2026-12-15, a (b) úton, a programban:** a nézetek bejegyzéseinek jele 🧩 → 👁️ (12 helyen —
  `kezikonyv/menu/nezetek` és alpontjai, `…/uj-nezet`, `kezikonyv/kartya/menu/sikidom`, `…/vilagterkep`; a gondolattípusé marad),
  `kezikonyv/also-sav/csere` (az őrjárat ötpercenként, minden készüléken egy ütemben) és `kezikonyv/ter/menu/eltavolitas/egesz` (a
  kezdőképernyő „koino” gombja is törlődik). 315 bejegyzés (új nincs).

- 🌳 **D143 (a fa-nyelv) — 2026-12-17, a (b) úton, a programban:** 119 csere 71 bejegyzésben — szülő → tő, gyerek → hajtás, testvér →
  szomszéd (hajtás), felmenők → a tövei, leszármazott → az ága; gyermek-koino → koino-sarj, szülő koino → a sarj töve, család(fa) → erdő.
  Új fogalom: `kezikonyv/fogalom/to-es-hajtas` („tő és hajtás”); a `kezikonyv/fogalom/gyermek-koino` címe „koino-sarj és erdő”.
  ⭐ Javítva: `kezikonyv/menu/rendezes/hierarchikus` fordítva írta a paklit (a gyökér legalul áll). 316 bejegyzés.
- 🌳 **D143 ② — 2026-12-17, a (b) úton, a programban:** a „születés” → „létrejötte” (a koino, a sarj, az azonosság létrejötte —
  „a létrejöttébe kerül”, „mikor jött létre”), „örökölt” → „átvett” (a „Vissza az átvettre” gomb is), „öröklődik” → „átszáll”, és
  a bejegyzések nevei: `kezikonyv/fogalom/gyermek-koino` → `kezikonyv/fogalom/koino-sarj`, `…/tudatpont-modositas/felmenok` →
  `…/tovek`, `…/ertesitesi-beallitasok/uj-gyerek` → `…/uj-hajtas`, `…/vissza-az-orokoltre` → `…/vissza-az-atvettre`,
  `…/reszletek/csalad` → `…/reszletek/erdo`, `…/athelyezes/szulo` és `…/egyesites/szulo` → `…/tove`, `…/csomag/uj-szulo` →
  `…/uj-tove`. Az újrakezdéssel jön (új mag — a régi koinókba nem kell átvezetni).

## ✅ A meglévő bejegyzések — a D132 (a koino-verziók) és a 12-02-i javítások után (a programban, (b) út, 12-03)

### 1. `kezikonyv/menu/ter` — 🌐 A tér — a koinoim

*Miért:* a tér sávján új gomb („🌱 Új koino…”, ③b); a kártyán az őrjárat állása (③a); a lap az utoljára választott koinoban nyílik
meg (12-02).

> A tér a koinoid FÖLÖTT áll: itt látod mindegyik koinot, amit ez a készülék ismer, kártyákon, a nevükkel és a legfontosabb
> számaikkal. Egy koino kártyájára kattintva abba a koinoba lépsz, és a pakli azt mutatja. A lap megjegyzi, hol jártál utoljára: egy
> újraindulás után is ott nyílik meg.
>
> A tér sávján rendezheted a koinoidat, létrehozhatsz egy új, független koinot („🌱 Új koino…”), csatlakozhatsz egy meglévőhöz (egy
> meghívóval vagy a nevével), és felvehetsz egy társat. A kártyán az is látszik, fut-e a koino őrjárata — ha nem, a felület magától
> elindítja.

### 2. `kezikonyv/menu/bekapcsolodas` — 🌿 Bekapcsolódás…

*Miért:* KV1 (A) — a szülő bármelyik tagja bekapcsolódhat; KV2 (A) — a mostani pontok; KV8 (A) — a gyermek kötelező adatai.

> Egy koinoból GYERMEK koino születhet: egy új változat, más szabályokkal (például más tudatpont-kerettel) vagy más programmal. Itt
> kapcsolódhatsz be egy olyan gyermekbe, amit a készüléked ismer — a szülő bármelyik tagja bekapcsolódhat, akkor is, ha a gyermek
> születése után lett tag.
>
> A bekapcsolódással a szülőbeli múltad a gyermekben is a tiéd, és a MOSTANI pontjaidat (a gyermek születése előtti gondolatokon)
> magaddal viszed — amennyi a gyermek keretébe fér; ha nem fér mind, kiválaszthatod, mit hagysz el. Ha a gyermek olyan adatokat kér
> (például a teljes nevet), amiket a szülő nem kért, a bekapcsolódás után egy gyermekbeli tag tanúsítása (meghívása) kell ahhoz, hogy
> tag legyél. A szülőben közben megmaradsz: a két koino párhuzamosan él, és mindkettőben részt vehetsz.

### 3. `kezikonyv/menu/koino-verzio` — 🧬 Új koino-verzió (gyermek)…

*Miért:* ④ — a saját változat kipróbálása; KV7 (A) — azonos maggal programfrissítés, gyermek nélkül.

> Itt hozhatsz létre egy gyermek koinot: a nevét, a leírását, a szabályait (alapból a szülőéi), és hogy mennyi tudatpontot teszel
> rá. A gyermek zárt, mint minden koino: a tartalmát csak a tagjai kapják meg. A gyermek a koino-verzió kártyájával születik a
> szülőben, és a kártya „Kód” fülén bárki megnézheti a teljes programot, amivel futni fog.
>
> A kód a te készülékeden FUTÓ program: aki egy új programverziót javasol, azt előbb kipróbálja („🧬 A program ezen a készüléken…” →
> „🛠 A saját változatod”), és a kipróbált programból hozza létre a gyermeket. Ha a számítás magja ugyanaz, a változat gyermek nélkül,
> ebben a koinoban is megosztható („📦 Programfrissítés…”). Aki csatlakozik, a kártya „Kód” fülének „⬇ Telepítés erre a
> készülékre…” gombjával ugyanezt a programot telepítheti; ha más programmal fut, a lap ezt kimondja, de nem tiltja.

### 4. `kezikonyv/menu/program` — 🧬 A program ezen a készüléken…

*Miért:* ④ (KV6 (A), KV7 (A)) — a saját változat, a kipróbálás, a gyors próbák, a programfrissítés; a ↻ Újranézem (12-02).

> Itt látod, melyik program fut a készülékeden: a lenyomatát és a magjáét (a számítás magja — ezzel vethető össze egy koino-verzió
> kártya kódja: ha a mag más, ugyanabból a koinoból más számítás jönne ki), és ha volt, az utolsó telepítés eredményét. Ha egy
> kártyáról új programot telepítettél, innen visszatérhetsz az előzőre („↩ Vissza az előző programra”).
>
> 🛠 A saját változatod: ha a programon változtatnál (akár egy AI segítségével), a program lemásolja magát a fejlesztéshez — az
> adataid nélkül —, és megadja a mondatot, amiből az AI tudja, hol dolgozzon. A „▶ Kipróbálás” rétegenként mutatja, mi változott a
> futó programhoz képest; egy újabb változtatás után a „↻ Újranézem” újra megnézi. Előtte lefuttathatod a gyors próbákat (ha a mag
> más, alapból futnak; ha buknak, a csere csak egy kifejezett „Mégis kipróbálom”-ra indul). A „▶ Kipróbálom…” után a változatod a futó helyén indul, az eredeti megmarad
> — ha a változat 30 másodperc alatt nem felel, az eredeti fut újra —, és a „↩ Vissza az eredeti programra” visszahoz.
>
> 📦 Programfrissítés: ha a futó programod más, mint a koino születésének programja, de a számítás magja ugyanaz, egy kártyán
> megoszthatod ebben a koinoban, gyermek nélkül — a többiek a kártyáról telepítik, és a koinoban maradnak.

### 5. `kezikonyv/fejlec/ter-sav/csatlakozas` — 🔗 Csatlakozás egy koinohoz…

*Miért:* ①c (A) — a gyermek meghívója a szülő tagjának bekapcsolódás.

> Egy koinohoz csatlakozol: beillesztheted a meghívódat (a telepítő sort is, egészében), vagy a koino nevét, ha már ismered.
> Meghívóval a program a meghívód készülékét társnak veszi és belép; a meghívód gépe a következő cserénél magától meghív — addig a
> lap kiírja, hol tart. Ha a meghívó egy olyan koino GYERMEKÉÉ, aminek már tagja vagy, a lap megkérdezi, és belépés helyett
> bekapcsolódsz: a szülőbeli múltad és a pontjaid jönnek (ha a gyermek születése még nincs a készülékeden, az első csere után
> magától).

### 6. `kezikonyv/fogalom/orjarat` — őrjárat

*Miért:* ③a (KV5) — a felület indítja a hiányzó őrjáratokat.

> A program háttér-köre (alapból ötpercenként): felkeresi a társakat és cserél velük, elkéri a hiányzó részeket, végzi a
> felderítéseket, és számolja az értesítéseket — akkor is, ha a lap zárva van, amíg a koino fut. A felület a hiányzó őrjáratokat
> magától elindítja (koino-családonként egyet), és amit ő indított, az vele együtt áll le.

### 7. `kezikonyv/also-sav/csere` — 🔄 A csere (az utolsó bekezdése)

*Miért:* ③a (KV5) — a felület indítja; a 12-02-i javítás — egy leállt őrjárat helyett fél percen belül.

> Az ŐRJÁRAT a program háttérben futó része, ami rendszeresen (néhány percenként — a telefonon indítva percenként) megkeresi a
> társaidat, és cserél velük. Ha nem fut, a készüléked magától nem cserél — a felület ilyenkor magától elindítja (az indulása után
> fél perccel, és utána percenként ránéz); ha mégsem fut, a felirat megmondja, mivel indíthatod. Ha egy csere újat hoz, a lap
> magától frissül; rákoppintva most is frissítheted.

*(Az első két bekezdés változatlan.)*

### 8. `kezikonyv/ablak/telepites` — ⬇ Telepítés a kártyáról (az első mondata)

*Miért:* KV7 (A) — a programfrissítés-kártyáról is telepíthető.

> Egy koino-verzió vagy programfrissítés kártya „Kód” fülének „⬇ Telepítés erre a készülékre…” gombja nyitja. …

*(A többi változatlan.)*

### 9. `kezikonyv/fogalom/gyermek-koino` — gyermek-koino

*Miért:* KV1 (A), KV2 (A).

> Egy koinoból születő új koino (koino-verzió): más szabályokkal vagy más programmal. A szülő tagjai — a gyermek születése után
> felvettek is — bekapcsolódhatnak, és a mostani pontjaikat — amennyi a gyermek keretébe fér — magukkal vihetik; a szülőben közben
> megmaradnak.

## ✅ Csaba kérése (2026-12-03) — KÉSZ: a nagy ⓘ-bővítés (2026-12-05, [`magyarazat_bovites.md`](magyarazat_bovites.md); 276 bejegyzés, a lefedettség-próba)

*„láttam hogy a különböző modalok opciói, nincsenek külön külön magyarázva, hanem csak egy összesített, modal magyarázat van.
szeretném, ha minden opció mellett lenne i betü, az összes modalt bele értve, ahól több opció is van. még ne kezd el.”*

Ma egy ablaknak egy ⓘ-je van (a címénél — D129 ④c); kivétel a szerkesztési javaslat ablaka (a művelet-gombok feliratánál is). A
kérés: minden ablakban, ahol több választás van (gomb, jelölő, mező-csoport), minden választás mellé saját ⓘ. ⏭️ Az első lépés, ha
Csaba indítja: a felmérés — minden ablak és a választásai egy listán, és hogy melyik bejegyzés új, melyik egy meglévő része.
