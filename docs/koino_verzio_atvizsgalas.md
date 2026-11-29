# A koino-verziók átvizsgálása — a bekapcsolódás, a független új koino és a programváltozat a lapon

*Készült: 2026-11-29 (éjjel, Csaba kérésére: „az összes megbeszélt munkát végezd el, amiknél én nem kellek”). A kiindulás a ⑤b terep
előtti beszélgetés (2026-11-28/29) és a [D131](fejlesztesi_terv_fazis2.md) (minden koino zárt) végén felírt nyitott tételek. Kód
nélkül: amit a kódból megnéztem, azt a fájl és a függvény nevével mondom. **A döntések Csabáéi** — a kérdések KV-jellel (KV1–KV7).*

## 1. Miből jött

Csaba a terep lépéseinek átbeszélésekor (a „🧬 Új koino-verzió” űrlapja) több dolgot kérdezett meg, és ezekből négy tétel maradt
nyitva:
- *„ha az elágazás, a koino születéséhez, van kötve, akkor, egy e-ember esetén, aki két héttel a gyermek születése után lép be, akkor
  azok az entitások, amikre tudatpontot tett, abban a két hétben, azok nem másolja át? Az elágazást, e-emberek belépésekkor kéne
  kezelni, e-emberenként.”*
- *„mi értelme van meghíváshoz kötni, a gyermek születése utáni, szülőbe lépőket?”* — és a D25 (a belépő tér, a koinok családfája)
  kivételéről: *„ez már egy elavúlt elképzelés, amikor még szavazásossan képzeltem el, a koino fejlődését.”*
- *„zárt/független attól, amit lemásól koino-hoz, szerintem egy külön opció kéne, mert ahoz nem is kell tudatpont, meg semmi, csak
  elindít egy újat, amibe azt hív meg, akit akar.”*
- *„ezeket a lépéseket, nem tudnánk, felhasználó barátabbá tenni. mindjuk hogy ha pisti nem programozó, hanem ai segítségével, végezte
  el a fejlesztést, amit meg akar osztani/mutatni?”*

A terep közben két újabb lelet is ide tartozik: a bekapcsolódó tag a többi készüléken nem számít a tagszámba (4. pont), és egy
független család őrjárata külön indítást kíván (5. pont).

## 2. A bekapcsolódás (D118 — a költözés alakja, D127 — a bekapcsolódás: a két koino párhuzamos)

**Ma (a kódból):**
- A gyermekbe az kapcsolódhat be meghívó nélkül, aki a gyermek születésekor (a vágáskor) tag volt a szülőben. A kapu ezt a gyermek
  tagsági bizonyítékán nézi: ha a bizonyíték egy eseménye a vágás utáni, elveti (`js/allapot/koinoLanc.js` — „a vágáskori tagság számít
  — D118/3”). ⚠️ **Ez a fájl a számítás magjának része** (a mag 26 fájlja közül egy): ha ez változik, a mag is.
- A bekapcsolódó a láncát a születés előtti utolsó eseményéig hozza (`koino.js` `bekapcsolodasElokeszitese` — a lánc-pont a vágás
  előtti utolsó esemény), és a pontjait abban az állapotban (a „hozott kiosztás” — D118/6).
- Ami a szülőben a születés után történt (új pont, új szavazat, új entitás), az a gyermekbe nem jön át.

**Miért volt így:** a D25 kivétele („születéskor örökölhet, utána soha”) Csaba akkori példájából jött: egy koino szétválik, mert nem
mindenki fogadott el egy verziófrissítést. Akkor a gyermek egy szakítás eredménye volt, és a szülő későbbi felvétele nem dönthetett a
gyermek tagságáról (a „tanúsítás-gyár” rés). A D127 óta viszont a bekapcsolódó a szülőben is megmarad, a két koino párhuzamos — egy
koino-verzió ugyanannak a közösségnek egy változata, nem szakítás.

**KV1 — a szülő KÉSŐBBI tagjai (a gyermek születése után felvettek) bekapcsolódhassanak-e meghívó nélkül?**
- (A) **igen, mindig** — a gyermek a szülő minden tagját elfogadja, akkor is, ha a születés után léptek be;
- (B) ⭐ **igen, hacsak a gyermek születése meg nem tiltja** — egy új szabály a születésben (az űrlapon egy jelölő, alapból igen); egy
  gyermek, amely épp a felvételben szigorúbb (pl. több tanúsítást vagy profil-mezőt kér), kikapcsolhatja;
- (C) marad a mai (csak a vágáskori tagok; a többieknek meghívó kell).

*Az ára (A) és (B) esetén:* a gyermek kapuja a szülő születés utáni tagsági bizonyítékát is elfogadja (a szülő meghívási láncát a vágás
után is) — **mag-változás**. A meglévő koinok ettől „más számítást” mutatnak (a D127-nél is így volt: „új koino-családdal indulunk”).
Ezért a KV1-et és a KV2-t érdemes EGY mag-változásban megépíteni, az „első koino” előtt.

*Claude ajánlása: (B).* A születés szabályai közé illik (mint a többi szabály), és a gyermek akkor sem veszíti el a saját felvételét, ha
épp azért született.

**KV2 — a KÉSŐN bekapcsolódó mit hoz?**
- (A) ⭐ **a pontjait a belépés pillanatának állapotában**, a születés előtti entitásokon; a szavazatok és az új entitások a születésig;
- (B) marad a mai (minden a születésig);
- (C) minden a belépésig — a szavazatok és a születés után létrejött entitások is.

*Miért nem a (C):* (1) egy születés utáni szavazat egy olyan döntésbe érkezne, amelyet a gyermek közben lezárhatott — egy kész
egyezményt írna át (az egyezmény számítás, D17 — egy utólag érkező szavazat nem mozdíthatja); (2) egy születés utáni entitás
története (a létrehozása, a szerkesztései, a döntések róla) a szülő tagjainak döntéseiből áll, és a szerzője a gyermekben nem tag
lehet — Csaba észrevétele szerint. *Miért az (A):* a tudatpont prioritás, bármikor átrendezhető — a belépéskori állapot az e-ember
mostani akarata (a D118 elve: „a jelenlét személyes”). *Az ára:* a bekapcsolódás eseménye a hozott kiosztást a belépéskor veszi fel —
a mag része (a súly számítása) → ugyanabban a mag-változásban, mint a KV1.

**Megnézve (nem kérdés) — a szerző neve a gyermekben:** a lap ma sehol nem mutat szerző-nevet: egy e-embert a kulcsa rövid alakja jelöl
(`felulet/js/kartyaAdat.js` `eemberFelirata` — D6: személyes adat nem megy a láncra), a szülőben és a gyermekben ugyanígy. Ezért ma
nincs „név nélküli szerző”. ⚠️ Ha a lap egyszer nevet mutat (a profilból — D93/5), egy születés előtti entitás szerzőjének profilja a
gyermekben valószínűleg csak akkor lesz meg, ha ő maga bekapcsolódott, vagy valaki tartja az azonosság-szeletét — azt akkor kell
megnézni.

**KV3 — a tagszám-lelet (a ⑤b próba-futásából): a bekapcsolódó tag a többi készüléken nem számít a koinon mélységébe.**

A lelet: a bekapcsolódó horgonya (a `Bekapcsolodas` esemény) a többi készüléken az ÁTMENETI tárba kerül (kísérőként jön), a mélység
tagszáma (`koino.js` `koinonMelysegem`) viszont csak a fő tárat számolja. A próba-futásban három tagból mindenki kettőt látott; a
Terepben is (a laptop és a telefon „2 ismert tag”-ot mond). A meghívott tag (`Belepes`) a meghívónál a fő tárba kerül.
- *Mit okoz:* alulbecslés — a ③c szerint a biztonságos irány (sekélyebb mélység, nagyobb kosár: teher, nem adatvesztés). De egy nagy,
  bekapcsolódással született gyermekben (egy koino-verzió tipikus esete: mindenki bekapcsolódik) minden készülék a tagoknak csak egy
  kis részét látná, és a készülékek más-más mélységet számolnának (a csere a szomszéd mélységet egyezteti — ④c4 —, de a kosarak így
  egyenetlenek).
- (A) **egy kis, tartós „ismert tagok” jegyzék** — minden ellenőrzött horgony-szerző, bárhonnan (a fő tárból, az átmeneti tárból, a
  kísérőkből), csak nő; a mélység ebből;
- (B) ⭐ **marad, és a ⑤c-ben mérjük** (egy 99. méréshez hasonló modellel: egy N tagú, bekapcsolódással született gyermek — hány tagot lát
  egy készülék, mekkora a kosár-teher eltérése); a döntés a mérés után;
- (C) a bekapcsolódó tagsági csomagja mindenkinek (a fő tárba) — több forgalom.

*Claude ajánlása: (B)* — a ④ pótlása az egyenetlen kosarakat úgyis kiegyenlíti; előbb mérni, mennyit számít (a „mérj, ne saccolj”).

⚠️ **Kiegészítés (2026-11-29 hajnal, a D131 megépítéséből):** ugyanez az ok a KAPUNÁL is előjön. Egy `alapitok`-ban
felsorolt alapító belépése (`Belepes`) a harmadik félnél az átmeneti tárba kerül (a harmadik fél az alapító azonosság-szeletét nem
tartja), a kapu tagság-ítélete (`tarsKapuja`) pedig a fő tárat nézi — így a harmadik fél az alapítót nem engedi be tagként (a D82
csere-próbájában mérve, a D131-ben, amikor minden koino zárt). A MEGHÍVOTT tagnál ez nem látszott: a ④c1 próbájában a vendég (Q)
bejutott a tartóhoz (P), akinél a belépése csak az átmeneti tárban volt — vélhetően a tagsági csomagjával (D95/2, a `KELL` → `TAGSAG`
kör), de ez nincs kibontva. Az alapítónál ez az út nincs meg — a kódból (`muveletek.js` `tagsagiCsomagKiadasa`): a 0. szintű tag
nem ad ki csomagot („alapító — a láncom maga a koino létrehozása”). Ez a LÉTREHOZÓRA igaz (az ő eseménye a születés, azt mindenki
tartja), a felsorolt TÁRS-alapítóra nem: az ő horgonya a `Belepes`-e, és ha az a harmadik félnél nincs a fő tárban, nincs mivel
bizonyítania (a bekapcsolódónál ugyanezt a D118 (④a) már pótolta: ő a `Bekapcsolodas`-át mutatja fel — `sajatTagsagiCsomagja`).
- *Mit okoz ma:* **semmit — a hézag rejtett.** A mai program sehol nem ad meg társ-alapítót (a `koino` parancs és a lap a születést
  üres `alapitok` listával írja — `koino.js` `koinoLetrehozasa(…, undefined, …)`; a gyermekbe bekapcsolódással lehet belépni), csak a
  próbák. Ha egyszer lesz társ-alapítás, a harmadik fél egy valódi társ-alapítót idegennek látna (a zárt koino korlátozott útja), amíg
  a belépése nem kerül a fő tárába.
- *A javítás alakja, ha kell:* a bekapcsolódó mintájára a társ-alapító a `Belepes`-ét mutatja fel (a kapu a születés `alapitok`
  listájával ellenőrzi). ⏸️ Most nem építettem meg (a mai programban nincs út hozzá) — Csaba döntése, kell-e előre.

## 3. A független új koino a lapon

**Ma (a kódból):** független új koinot (új családot, múlt nélkül) csak a parancs indít (`node koino.js koino "<név>"`); a lapon csak a
„🧬 Új koino-verzió (gyermek)…” van. Egy független családnak a CS4 (A) szerint (`csaladi_orjarat_atvizsgalas.md` — családonként egy
őrjárat) saját őrjárat kell, másik porton, és a CS5 (A) szerint (két külön indítás marad) a lap csak kiírja az indító parancsot. A ⑤b
első terve pont ezen bonyolódott el (második ablak, más portok, a telefon ébren tartásának csapdája).

**KV4 — a „🌱 Új koino (független)…” menüpont:**
- (A) ⭐ **a tér sávján** („🔗 Csatlakozás egy koinohoz…” mellett): név, leírás, a szabályok (mind az alap) — zárt (D131) —, tudatpont és
  kártya nélkül; a születés után a lap a koinoba lép, és felkínálja a „✉️ Meghívóim”-at;
- (B) a fő menü „Létrehozás” csoportjában.

**KV5 — az őrjárata:** (A) marad a CS5 (A): a lap kiírja az indító parancsot (másoló gombbal) · (B) ⭐ **a CS4 (B) / CS5 (B) újra**: egy
folyamat a készülék minden családjának (családonként külön porttal), vagy a felület indítja a hiányzó őrjáratokat — egy indítás a
telefonon is. *Az ára:* a családi őrjárat átvizsgálásának egy döntése megfordul; a terep tapasztalata (a második őrjárat, a port, az
ébren tartás) a (B) mellett szól. *Claude ajánlása: a KV4 (A) a KV5 (B)-vel együtt* — e nélkül a független koino a nem programozó
e-embernek ugyanaz a csapda, amibe a terep első terve futott.

## 4. A saját programváltozat a lapon (a terv nyitott javaslata — a D131 után)

**Ma:** a koino-verzió kódja a FUTÓ program (`koino.js` mappája; git esetén csak a követett fájlok — `js/tar/kodCsomag.js`
`programFajljai`); a változat megosztásához a programot újra kell indítani az új mappából. A javaslat (a tervben) három lépés a
„🧬 A program ezen a készüléken…” ablakban, a D125 (telepítés a kártyáról) csere-gépezetére építve: **„📋 Másolat a fejlesztéshez” →
„▶ Kipróbálom” (előnézet rétegenként, visszaút) → „🧬 Új koino-verzió”**.

**KV6 — a programváltozat útja:**
- (A) ⭐ **a három lépés** (a másolatot a program készíti — nem kell git, a `git add` csapdája megszűnik; az AI-nak egy beilleszthető
  mondat az útvonallal);
- (B) csak a „▶ Kipróbálom” (egy megadott mappából; a másolatot az e-ember csinálja);
- (C) marad a kézi út.

*Ehhez két részkérdés:* (1) **a kipróbálás előtt egy rövid próba-válogatás** fusson-e (a teljes sor ~53 perc — egy néhány perces
válogatás: a mag, a csere, a lap alapjai; kimondja, hány zöld) — *Claude ajánlása: igen, nem kötelezően (a „kihagyom” gombbal)*; (2) **a
másolat helye**: a program választja (a program mappája mellett, rögzített néven) — *ajánlás* — vagy az e-ember adja meg.

**KV7 — a csak felületi változás (a mag ugyanaz):** ma a program terjesztésének útja a koino-verzió kártya, tehát egy csak a
felületében más programhoz is gyermek születik (a 2026-11-08-i terepi próba „B” programja így ment).
- (A) ⭐ **„programfrissítés” kártya, gyermek nélkül** — a szülőben egy kártya a kóddal és a „a számítás magja ugyanaz” jellel; a többiek
  a kártyáról telepítenek (D125), és a koinoban maradnak;
- (B) marad: koino-verzió — a gyermek mellékesen születik, senkinek nem kell bekapcsolódnia, a telepítés elég;
- (C) a D126 (a közösség feltöltött nézetei) útja bővül.

*Claude ajánlása: (A)* — a gyermek egy koino, saját tagsággal és kosarakkal; ha a számítás ugyanaz, felesleges teher, és összekeveri a
két dolgot (új szabályok — új koino; új felület — ugyanaz a koino).

## 5. A sorrend (ajánlás)

1. A KV1 és a KV2 egy mag-változásban (az „első koino” előtt — utána egy mag-változás minden meglévő koinonak új családot jelent).
2. A KV4 + KV5 (a független koino a lapon — a nem programozó e-ember első lépése).
3. A KV6 + KV7 (a programváltozat).
4. A KV3 a ⑤c mérése után.

## 6. Napló

- **2026-11-29** — az átvizsgálás (kód nélkül; Csaba alszik — a kérdések reggelre). Megnézve: a szerző neve (a lap nem mutat nevet —
  D6), a vágáskori tagság helye (a magban — `koinoLanc.js`), a tagszám-lelet oka (az átmeneti tár). ⏭️ KV1–KV7 Csabánál.
