# A koino nézet-felülete — 1. változat

<!-- js/felulet/nezetFeluletLeirasa.md — ⭐⭐ D137 ③ (D137 9.): a nézet-felület leírása; a lap („🧩 Nézetek” → „📄 Hogyan írj
nézetet?”) és a `node koino.js nezet leiras` parancs adja, a minta nézettel (`mintaNezet.html`) a végén. A próba (`nezetProba.js`)
nézi, hogy minden kérdést és minden mezőt megnevez. -->

Ez a leírás egy **koino nézet** megírásához kell. Bemásolhatod egy AI-nak is, például így: *„Írj nekem erre a felületre egy naptár
nézetet, ami a kártyákat a létrehozásuk napja szerint mutatja.”*

A **koino** egy közösségi tér: a tagjai (az e-emberek) gondolatokat írnak, és tudatpontokkal jelzik, mi fontos nekik. A gondolatokból
javaslatok, a javaslatokból egyezmények lesznek. A program a koino **közös képét** a készüléken tartja. Egy **nézet** ezt a képet
rajzolja meg a maga módján: fában, térképen, naptárban vagy listában.

## Mi egy nézet?

- **Egyetlen HTML-fájl**, UTF-8 kódolással, legfeljebb 2 MB. A szkript és a stílus is benne van; külső fájlt nem tölthet be.
- A **legelején a nyilatkozat** áll (lent). Nyilatkozat nélkül a fájl nem nézet: a program nem veszi fel.
- A lapon fut, a pakli helyén, egy **zárt keretben**. Olvas, de nem ír: pontot, javaslatot vagy szavazatot nem tesz. Ha valamit tenni
  kell, a nézet megkérheti a lapot, hogy nyisson meg egy kártyát (`megnyit`), és ott az e-ember cselekszik.
- A rajza **nem bizonyíték**. A nézet mutat; a döntés a pakli valódi kártyáin születik.

## A nyilatkozat — a fájl legelején

```html
<!-- koino-nezet
{
  "nev": "Naptár",
  "felulet": 1,
  "kerdesek": ["koino", "entitasok", "megnyit"]
}
-->
<!doctype html>
…
```

- Egy HTML-megjegyzés, a `koino-nezet` jellel. A fájl **legelején** áll: csak üres hely lehet előtte, a `<!doctype html>` is utána jön.
- A megjegyzésben egy JSON-objektum van, **pontosan ezzel a három mezővel**:
  - `nev`: a nézet neve (legfeljebb 200 karakter). A lap ezt ajánlja a nézet nevének.
  - `felulet`: a nézet-felület változata, amire a nézet íródott. Ma ez **1**.
  - `kerdesek`: a kérdések, amiket a nézet feltesz (lent). Lehet üres lista is.
- A program szigorú. Hibát ad egy ismeretlen mezőre, egy ismeretlen kérdésre, egy kétszer felsorolt kérdésre vagy egy hibás JSON-ra.
- A bekapcsolás előtt a lap **pontosan ezt mondja el** az e-embernek: mit fog kérdezni a nézet. **Mást a nézet nem kérdezhet**; a
  ki nem mondott kérdésre hibát kap.
- A program a nyilatkozat változatát adja a nézet mellé. Egy régebbi változatra írt nézet így egy újabb program alatt is működik.

## A keret — mit nem tehet a nézet

- **Nem szól kifelé.** Nincs `fetch`, `XMLHttpRequest`, WebSocket, WebRTC, űrlap-küldés, új ablak és belső keret. Külső címről kép,
  betű, szkript vagy stílus sem tölthető be. A nézet csak a saját szkriptjét és stílusát futtatja (inline `<script>` és `<style>`).
- **Képet** csak `data:` vagy `blob:` címről mutathat. Egy csatolt fájlt a `fajl` kérdéssel kérhet el: a válasz bájtjaiból
  `URL.createObjectURL(new Blob([valasz.bajtok]))` lesz.
- **Nincs tára.** A keret eredete „null”, ezért a `localStorage`, az `IndexedDB` és a sütik nem érhetők el. Ami a nézet bezárása után
  is kellene, az elvész; az adatot minden megnyitáskor újra kérdezze.
- A lap jelszavát és az e-ember kulcsát nem kapja meg.

## A `koinoNezet` objektum

A program a nézet kódja **elé** egy kis klienst tesz. A nézet ezt a `window.koinoNezet` objektumon éri el:

- `koinoNezet.valtozat`: a felület változata (ma 1).
- `koinoNezet.kerdez(kerdes, adat)`: egy kérdés. Egy ígéretet (Promise) ad vissza a válasszal. Hibánál az ígéret egy `Error`-ral
  bukik, a szövege megmondja, mi a baj.
- `koinoNezet.figyel('valtozas', fv)`: a lap szól, ha a csere újat hozott (`{ ido }`). Ilyenkor érdemes újra kérdezni.
- Egyszerre legfeljebb **4 kérdés** lehet úton. Az ötödiket a lap elutasítja, ezért a nézet várja meg a válaszokat.
- Egy kérdés adata is **szigorú**: egy ismeretlen mező hiba. Így egy újabb nézet egy régebbi programon nem kap csendben mást, mint
  amit kért.

## A hiányzó adat

A készülék nem mindig ismeri a koino egészét. Ha egy kérdéshez valami hiányzik, a **program** elkéri a társaktól. Ugyanazt kéri,
amit egy beépített nézet kérne ugyanerre: a `gyerekek` a síkidom útján, az `entitasok` a pakli útján. A nézet maga soha nem éri el
a hálózatot.

- A válasz `betoltes` mezője igaz, ha a program most elkért valamit.
- Ha megjött, a lap a `valtozas` eseménnyel szól. Ilyenkor a nézet kérdezzen újra.

## A kérdések (1. változat)

### `koino` — a koino neve és szabályai

- Adat: nincs.
- Válasz: `{ azonosito, nev, szabalyok, felulet, nezet: { kartya, modul, cim } }`.
  - `azonosito`: a koino neve, a születésének lenyomata.
  - `nev`: a koino olvasható neve.
  - `szabalyok`: a koino szabályai, név szerinti egész számokkal (pl. a tudatpont-keret és a küszöbök). Új szabály is megjelenhet benne.
  - `felulet`: a változat.
  - `nezet`: maga a nézet. A `kartya` a nézet-kártya, ha egy kártyáról jött (különben `null`). A `modul` a kód lenyomata, a `cim` a
    neve a könyvtárban.

### `en` — ki vagyok

- Adat: nincs.
- Válasz: `{ kulcs }`, az e-ember nyilvános kulcsa. A kártyák `szerzo` mezője ugyanilyen kulcs. Így látszik, melyiket írta ő.

### `entitasok` — a koino kártyái, lapozva és szűrve

- Adat (minden mező elhagyható):
  - `darab`: hányat kér egyszerre (1–100, alapból 100).
  - `rendezes`: a sorrend: `hierarchikus` (a fa sorrendje, a szülő a gyermekei előtt; ez az alap), `ido`, `sajatPont` vagy
    `agazatiPont`.
  - `irany`: `novekvo` vagy `csokkeno`. A `hierarchikus` alapból növekvő, a többi csökkenő.
  - `kurzor`: a következő oldal, az előző válasz `kovetkezo` mezőjéből. A szűrők a lapozás alatt maradjanak ugyanazok.
  - A szűrők (mind együtt teljesüljenek; egy listán belül elég az egyik):
    - `ag`: egy kártya azonosítója. Csak ennek az ágnak a kártyái: maga és minden leszármazottja.
    - `tipus`: típus-nevek listája, pl. `["Gondolat", "Egyezmeny"]`.
    - `gondolatTipus`: gondolattípus-azonosítók listája.
    - `kategoria`: kategória-azonosítók listája. Elég, ha a kártya az egyikben benne van.
    - `minPont`: csak azok, amelyek ágazati pontja legalább ennyi.
  - Egy lista legfeljebb 32 elem.
- Válasz: `{ entitasok: [ … ], kovetkezo, osszes, betoltes }`.
  - Ha a `kovetkezo` `null`, nincs több oldal.
  - Az `osszes` a szűrőn átmenő ismert kártyák száma.
  - A `betoltes` igaz, ha a program most elkért valamit (lent: a hiányzó adat). Ilyen például egy felmenő, ami nélkül az `ag` szűrő nem
    dönthető el.
- Egy entitás mezői:
  - `azonosito`: a kártya azonosítója (43 jel).
  - `tipus`: pl. `Gondolat`, `Javaslat`, `Egyezmeny`, `Nezet`.
  - `cim`: a kártya címe.
  - `szulo`: a szülő kártya azonosítója a fában (`null`: legfelső szint).
  - `gondolatTipus`: `{ azonosito, nev }` vagy `null`.
  - `kategoriak`: `[{ azonosito, nev }]`.
  - `osszesPont`: a rajta lévő összes tudatpont.
  - `agazatiPont`: az ága tudatpontja: a sajátja és az alatta lévő kártyáké együtt.
  - `hozzajarulok`: hány e-ember tett rá pontot.
  - `sajatPont`: amennyit az e-ember tett rá.
  - `szerzo`: aki írta (kulcs).
  - `letrehozva`: mikor született (ezredmásodperc, mint a `Date.now()`), vagy `null`.
  - `vanSzoveg`: van-e szövege (a `szoveg` kérdés adja).
  - `javaslat`: ha a kártya javaslat vagy egyezmény, a döntés állása, különben `null`:
    - `fajta`: `szerkesztesi` vagy `altalanos`;
    - `muvelet`: a szerkesztési javaslat művelete;
    - `statusz`: pl. `folyamatban` vagy `elfogadva`;
    - `erintett` és `erintettek`: az érintett kártya, illetve `[{ entitas, muvelet }]`;
    - `dontesiIdo`, `lezarasIdeje`: ezredmásodperc;
    - `tamogatottsagEzrelek`, `ellenzoiEzrelek`, `tartozkodoiEzrelek`, `reszveteliEzrelek`: ezrelékben (egész szám — 1000 = 100%);
    - `egyezmeny`: igaz, ha elfogadták.
- ⚠️ A közös kép nagy lehet. A nézet csak annyit lapozzon, amennyit mutat; ne kérje el egyszerre az egészet.

### `gyerekek` — egy kártya gyerekei, a pontjuk szerint

Ez a síkidom kérdése: ugyanígy, ugyanazzal az adatgyűjtéssel kérdezi a koinot.

- Adat (minden mező elhagyható):
  - `szulo`: a kártya azonosítója. Ha `null` vagy hiányzik, a legfelső szint.
  - `minPont`: csak azok a gyerekek, amelyek ágazati pontja legalább ennyi.
  - `darab`: hányat kér egyszerre (1–100, alapból 100).
  - `kurzor`: a folytatás, az előző válasz `kovetkezo` mezőjéből.
- Válasz: `{ szulo, gyerekek: [ … ], osszesGyerekPont, kovetkezo, teljes, ismert, betoltes }`.
  - A `gyerekek` elemei ugyanolyanok, mint az `entitasok` elemei, az ágazati pontjuk szerint csökkenő sorrendben.
  - Az `osszesGyerekPont` az összes gyerek ágazati pontja együtt. A még nem ismert gyerekeké is benne van, ha a program tudja.
  - Ha a `kovetkezo` `null`, nincs több gyerek a küszöb fölött.
  - A `teljes` igaz, ha a készülék a szülő minden gyerekét ismeri.
  - Az `ismert` a már ismert gyerekek száma.
  - A `betoltes` igaz, ha a program most kérte el a hiányzókat.
- Egy fa vagy egy térkép-szerű nézet így lefelé haladhat: a legfelső szint, aztán egy kártya gyerekei, és így tovább.

### `szoveg` — egy kártya szövege

- Adat: `{ azonosito }`.
- Válasz: `{ azonosito, szoveg, hianyzik }`. A `szoveg` vagy sima szöveg, vagy blokkok listája. Minden blokknak van `tipus`-a:
  - `szoveg`: a `tartalom` HTML;
  - `kep` és `fajl`: az `url` `/api/fajl/<lenyomat>` alakú, a fájlt a `fajl` kérdéssel, a lenyomatával kéred el.
  A `hianyzik` igaz, ha a szöveg még nem érkezett meg erre a készülékre.

### `fajl` — egy csatolt fájl bájtjai

- Adat: `{ lenyomat }`, a fájl 43 jeles lenyomata.
- Válasz: `{ lenyomat, meret, bajtok }`. A `bajtok` egy `ArrayBuffer`, legfeljebb 4 MB. Ha a fájl még nincs meg a készüléken, hibát ad.

### `megnyit` — egy kártya a pakliban

- Adat: `{ azonosito }`.
- Válasz: `{ megnyitva: true }`. A lap a kártyát a pakliban nyitja meg, a nézet félreáll. A „🧩 Vissza a nézethez” gomb hozza vissza,
  és a nézet közben fut tovább.

## Tanácsok

- Kipróbálni így lehet: a lapon a „🧩 Nézetek” ablakban a „＋ Saját nézet fájlból…”. A nézet a készülék könyvtárába kerül, és ebben a
  koinoban bekapcsol. A koinoba semmi nem kerül.
- Ha a közösséggel is megosztanád: „＋ Új nézet…”. Ez egy nézet-kártya, rajta a pontoddal.
- A kérdést mindig `try`/`catch`-csel vagy `.catch`-csel kezeld. Egy hiányzó fájl vagy egy még meg nem érkezett szöveg nem hiba a
  nézetben: mondja ki, és rajzoljon tovább.
- Az egyik koino nagy, a másik kicsi. A nézet csak annyit kérjen, amennyit egyszerre mutat (lapozva, korlátosan).
