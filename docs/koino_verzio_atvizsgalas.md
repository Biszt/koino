# A koino-verziók átvizsgálása — a bekapcsolódás, a független új koino és a programváltozat a lapon

*Készült: 2026-11-29 (éjjel, Csaba kérésére: „az összes megbeszélt munkát végezd el, amiknél én nem kellek”). A kiindulás a ⑤b terep
előtti beszélgetés (2026-11-28/29) és a [D131](fejlesztesi_terv_fazis2.md) (minden koino zárt) végén felírt nyitott tételek. Kód
nélkül: amit a kódból megnéztem, azt a fájl és a függvény nevével mondom. **A döntések Csabáéi** — a kérdések KV-jellel (KV1–KV7; a KV8 2026-11-30). ✅ **Eldöntve: D132 (2026-11-30) — a 6. pont.***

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

⛔ **Javítva (2026-11-30) — az érv nem állt meg.** Csaba: *„ez az érvelésed, a gyermek születése elötti tagoknál is gond lehet. ez azzal
nincs kivédve, hogy a születés utániak nem léphetnek be. ha egy gyermek koino-nak szigorubb a tagfelvétele, mint a szülőjé, akkor azt a
csatlakozásnál, kell megtennie, mindenkinek, függetlenűl attól, hogy a szülő koino-ba mikor regisztrált.”* A kódból: az időhatár semmit
nem véd (minden vágáskori tag bekapcsolódhat — egy rosszhiszemű is —, és bent bárkit meghívhat közvetlenül a gyermekbe), csak a
jóhiszemű későket zárja ki. → **KV1 (A)**, és az elv: a KV8.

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

⛔ **Pontosítva (2026-11-30):**
- *Az ára:* valószínűleg NEM mag-változás. A mag a bekapcsolódó hozott pontjait a lánc-pontjáig számolja, és minden későbbi, a
  gyermekben írt pontrendezés felülírja őket (`koinoLanc.js` `jelenbenSzamit` — a `TudatpontRendezes` entitásonként a legutóbbi
  értéket adja). A bekapcsolódás után a program tehát közönséges pontrendezéssel állíthatja be a mostani kiosztást — mintha az
  e-ember kézzel tenné (a következménye is ugyanaz: ahol a gyermekben más nem tart pontot, az entitás ott eltűnik). Próbával mérendő.
- *A (C) elleni (2) érv* („a szerzője a gyermekben nem tag lehet”) ebben a formában nem áll: a vágás előtti tartalom a be nem
  kapcsolódóké is a gyermekhez tartozik (a közös múlt — `koinohozTartozik`). A különbség az írás ideje: a vágás előtt a KÖZÖS koinoba
  írt, a vágás után már csak a szülőbe, amikor a gyermek külön létezett. Az (1) érv (az utólagos szavazat egy lezárt döntést írna
  át) és a foltosság (mindenki más pillanatból hozná a magáét) áll.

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
- ⭐ **Megnézve (2026-11-30):** a csomag ELFOGADÁSA már ismeri a társ-alapítót (`tagsag.js` `tagsagiCsomagEllenorzese` →
  `horgonyTagsaga` — az alapító ága: a `Belepes` `alapitas`-a és a születés `alapitok` listája; a csomag lánca a születést is viheti).
  A hiány a KIADÁS oldalán van (`muveletek.js` `tagsagiCsomagKiadasa` a 0. szinten nem ad ki csomagot) — az nem része a magnak, tehát
  a javítás nem mag-változás, és nem kell az „első koino” előtt.

**KV8 (2026-11-30, új — Csaba elvéből) — a gyermek felvételi szabálya a bekapcsolódáskor.**

A lelet (a kódból): egy koino a születésekor **kötelező profil-mezőket** kérhet (`KoinoLetrehozas.profil` — D93/5: ilyen koinoban egy
meghívás csak akkor érvényes, ha a meghívó tanúsítja a meghívott profilját); gyermek is születhet ilyen kéréssel
(`koino.js` `koinoVerzioKeszitese` … `profil`). A bekapcsolódó viszont **ellenőrzés nélkül tag** (`tagsag.js` `horgonyTagsaga`: a
`Bekapcsolodas` horgony 0. szintű tag). Vagyis ha a szülő nem kér profilt, a gyermek viszont nevet és települést kér, a szülő bármelyik
tagja név nélkül bekapcsolódhat — MA is, a vágás előtti tagoknál is. Ez az „első koinot” is érinti (ott a teljes név és a település
kötelező): ha egy mostani teszt koino gyermekeként születne, a teszt koino tagjai név nélkül átléphetnének.
- (A) ⭐ **a bekapcsolódó is csak a gyermek kötelező mezőivel tag, tanúsítva** — ha a szülő legalább ugyanazokat a mezőket kérte, a
  szülőbeli tanúsítás (a meghívása a profil lenyomatával — a tagsági bizonyítékban utazik) átjön; ha nem, a gyermek egy tagja
  tanúsítja (mint a meghívásnál);
- (B) a bekapcsolódó maga adja meg a mezőit, tanúsítás nélkül;
- (C) marad a mai.

*Claude ajánlása: (A)* — Csaba elve (a gyermek felvételi szabálya mindenkire, a csatlakozáskor); a (B) gyengébb a meghívás útjánál
(ott tanúsítani kell), így a bekapcsolódás kiskapu maradna. *Az ára:* mag-változás (`tagsag.js`) → a KV1-gyel együtt.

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

## 6. ✅ A döntések — D132 (Csaba, 2026-11-30)

*Csaba: „rendben, elfogadom a javaslataidat, mehetünk tovább”* — a beszélgetésben javított ajánlásokkal
([`fejlesztesi_terv_fazis2.md`](fejlesztesi_terv_fazis2.md) D132):
- **KV1 (A)** — a szülő minden tagja bekapcsolódhat, a gyermek születése után felvettek is (meghívó nélkül); akinek a születés előtt
  nincs eseménye a szülőben, annak a gyermekbeli lánca az elejéről indul.
- **KV8 (A)** — a gyermek kötelező profil-mezői a bekapcsolódáskor is, mindenkire (a szülőbeli tanúsítás átjön, ha a szülő legalább
  ugyanazt kérte; különben egy gyermekbeli tag tanúsítja).
- **KV2 (A)** — a mostani pontok a születés előtti entitásokra (a program pontrendezéssel, valószínűleg mag-változás nélkül).
- **KV3 (B)** — a tagszám a ⑤c-ben mérve; a társ-alapító most nem (nem mag-változás).
- **KV4 (A)** — „🌱 Új koino (független)…” a tér sávján.
- **KV5** — a CS5 (B): a felület indítja a hiányzó őrjáratokat; a CS4 (A) marad.
- **KV6 (A)** — másolat → kipróbálom → új koino-verzió; a próba-válogatás a mag változásakor alapból fut, különben alapból kimarad;
  a másolat helyét a program választja.
- **KV7 (A)** — „programfrissítés” kártya, gyermek nélkül (más magú kódot nem fogad el).
- **A D6 marad** (személyes adat soha a láncra) — Csaba kérdésére: a kivétele kevés munkát spórolna (a darab, a só, a törlés megépült
  — D88), az ára végleges (a láncra írt név nem vehető vissza, a törlés joga teljesíthetetlen).
- **A szóhasználat:** a lapon és a kézikönyvben „a gyermek születése” — a „vágás” a program belső szava.

**Az építési sor:** ① a mag-változás — ①a KV1 (a mag, a program, a próba) · ①b KV8 a magban · ①c KV8 a programban és a lapon (a
tanúsítás útja) → ② KV2 → ③ KV4 + KV5 → ④ KV6 + KV7 → a teljes sor. A KV3 a ⑤c után.

## 7. Napló

- **2026-11-29** — az átvizsgálás (kód nélkül; Csaba alszik — a kérdések reggelre). Megnézve: a szerző neve (a lap nem mutat nevet —
  D6), a vágáskori tagság helye (a magban — `koinoLanc.js`), a tagszám-lelet oka (az átmeneti tár). ⏭️ KV1–KV7 Csabánál.
- **2026-11-30** — az átbeszélés Csabával (a KV-k kifejtve, példákkal). Három javítás a kódból: (1) a KV1 (B) érve nem állt meg
  (Csaba) → (A); (2) a „szigorúbb felvétel ma nincs” állításom téves volt — a kötelező profil-mezőket a bekapcsolódás nem nézi → KV8;
  (3) a KV2 (A) valószínűleg mag-változás nélkül megy, és a (C) elleni (2) érv pontosítva. Megnézve: a társ-alapító csomagját a mag
  már elfogadja (a hiány a kiadásé — nem mag). Csaba kérdéseire: a gyermek pontosan mit örököl (a két réteg: a múlt a szülő
  szabályaival, a jelenben a szerkezet mindenkié, a súly csak a bekapcsolódóké), kell-e a vágás (egy elválási pillanat kell; a KV1 és a
  KV2 után csak a közös múlt határa marad), és a D6 (marad). ✅ **D132** — mind elfogadva.
- **2026-11-30 — ①a KV1 megépítve** (a mag-változás első része): a mag (`koinoLanc.js` — a tagsági bizonyítéknak nincs
  időfeltétele, a `szuloTagsagaEllenorzese` `vagas` paramétere kivéve; a bekapcsolódás `lanc: null`-lal az 1. sorszámon, előző nélkül
  is jó; `esemeny.js` — az alakja a `null`-t engedi; `tagsag.js`, `identitas.js`, `esemenyTar.js` — a szövegek); a program
  (`koino.js` `bekapcsolodasElokeszitese` — a két régi hiba kivéve, a lánc-pont nélküli út; a végrehajtás, az előnézet, a parancs
  kiírása, a lap útja); a lap (`koinoBekapcsolodas.js` — „a gyermek születése után léptél ide — a gyermekben a láncod elölről indul”).
  A próbák: `bekapcsolodasProba.js` (+3: a vágás után meghívott tag bekapcsolódik; a vágás után belépett lánc-pont nélkül — tag, a
  szülőbeli múltja nem jön, a gyermekben tehet pontot; a lánc-pont nélküli csak a lánc eleje és csak taggal), `parancssorProba.js`
  (+1: a paranccsal, a cserén a másik is tagnak ismeri). Rontások: az időfeltétel vissza (3 bukik), az alak a `null`-t nem engedi (2),
  a sorszám-feltétel ki (1), a program régi hibája vissza (1), a hamis lánc-pont (1). ⭐ Mellékleletek (⏭️ megnézendők): (1) a kapu a
  bekapcsolódás lánc-pontjának IDEJÉT nem nézi — egy vágás utáni lánc-pontot is átenged (a rontás mérte; a program mindig a vágás
  előttit nevezi meg; a D132 előtt is így volt); (2) ⚠️ **feltevés, mérendő:** a döntés a lezárásig visszajátssza a szeletet
  (`lezarasiOsszegzes.js` — a későn érkező, a határidő előtti szavazat számít), és a gyermekben a szavazat a TAG-é (a bekapcsolódó a
  bekapcsolódásától az) — így egy vágás előtti tag KÉSŐI bekapcsolódásakor a vágás előtti szavazata a gyermekben egy közben lezárt
  döntést is átfordíthat (a D118 óta, nem a D132-től). Ha igaz, a KV2 (C) elleni (1) érv sem csak a vágás utáni szavazatra áll.
- **2026-11-30 — ①b KV8 a magban:** a bekapcsolódás új mezője a `szuloProfil` (a szülő kötelező profil-mezői — `esemeny.js` alak:
  legfeljebb 8 kisbetűs név); a kapu (`koinoLanc.js`) a szülő születésével nézi, hogy nem mond többet (az hazugság volna — tanúsítás
  nélkül fedné a gyermek kérését; kevesebbet szabad); a tagság (`tagsag.js` `szuloProfilFedi`): ha a gyermek profilt kér, és a szülő
  mezői nem fedik, a bekapcsolódó úgy lesz tag, mint egy belépő — egy tag meghívásával a bekapcsolódás szeletébe, a profiljával (1.
  szint); az ok kimondva („bekapcsolódott, de a koino profilt kér, amit a szülő nem — egy tag tanúsítása (meghívása) kell”). A program
  a bekapcsolódásba beírja a szülő mezőit. ⛔ **Lelet a rontásból** (`identitas.js` `tagsagiEsemenyekGyujtese`): a `tagE` (a `tagsag`
  parancs, az automatikus meghívás) a bekapcsolódó horgonyánál a koino születését nem gyűjtötte (a lánc a 0. szinten megáll) — a
  profil-kérést nem látta, és a még nem tanúsított bekapcsolódót tagnak mondta; most hozza. A próbák: `bekapcsolodasProba.js` +3
  (a tanúsítás útja — a mag és a `tagE` is; a fedés és a „többet kér”; a hazug mezők), `parancssorProba.js` +1 (profilos szülőből
  profilos gyermekbe: a tanúsítás átjön); hat rontás, mind bukik. Megnézve: a laptop koinoi közül egy sem kér profilt — a mostaniakat
  nem érinti. ⚠️ Kimondva: a gyermek LÉTREHOZÓJA a születésével tag, profil-tanúsítás nélkül (mint minden koino létrehozója — a
  rekurzió alapesete). ⏭️ ①c: a tanúsítás útja a programban és a lapon (a kódból: a `meghivasVegrehajtasa` bármely horgonyra ír —
  mérendő; a lapon a D122 meghívója a bekapcsolódónál a belépést kihagyja), és az előnézet előre mondja, ha tanúsítás kell.
- **2026-11-30 — ①c a tanúsítás útja és a meghívó a bekapcsolódás előtt** (Csaba a kérdésre: *„(A) bekapcsolódjon”*):
  - **①c1:** a bekapcsolódás előnézete, a parancs és a lap előre kimondja, ha a gyermek olyan profil-mezőt kér, amit a szülő nem
    (`hianyzoProfilMezok`); mérve (futó őrjáratokkal): bekapcsolódás → a profil a gyermekben → egy tag D122-meghívója → a beillesztés a
    MEGLÉVŐ bekapcsolódásra szól (`belepesHaNincs` — kód-változás nélkül), és a csere után a meghívó gépe magától meghívja: tag.
  - **①c2:** a meghívó a gyermek SZÜLŐJÉT is megnevezi (`meghivo.js` — új, nem kötelező `sz` mező; a régi olvasó átlépi); a
    beillesztés (`meghivoElfogadasa`), ha a szülő tagja vagyok és a gyermekben még nincs horgonyom, belépés helyett bekapcsolódik: a lap
    előbb kimondja és megkérdezi (az első hívás semmit nem ír — `kerdes: 'bekapcsolodas'`), a parancs kimondja és megteszi; ha a
    gyermek születése még nincs a készüléken, belépés nélkül vár (`meghivom.json` `bekapcsolodas`), és az őrjárat köre bekapcsolódik,
    amint az első csere a születést elhozta (`halasztottBekapcsolodas`; ha nem megy — pl. KZ3 —, kimondja, és nem próbálja újra); a
    `tagsag` parancs a várakozást is kimondja.
  - A próbák: `parancssorProba.js` +4 (①c1 az őrjáratokkal; a beillesztés bekapcsolódik és a pontja jön; a halasztott út az
    őrjáratokkal; a lap kérdez, az igennel bekapcsolódik); hat rontás, mind bukik. Futtatva: `meghivo` (17), a parancssor meghívás-,
    bekapcsolódás- és KV8-próbái.
- **2026-11-30 — az ① vége: a teljes sor 1618/1618 + 2 ismert** (16:09–17:10, a terep folyamatai mellett).
- **2026-11-30 — ② KV2 megépítve, MAG-VÁLTOZÁS NÉLKÜL** (ahogy a pontosítás sejtette): a bekapcsolódó a MOSTANI pontjait hozza, a
  gyermek születése előtti entitásokra (`koino.js` `bekapcsolodoKiosztasa`: a láncom végéig az utolsó pontom entitásonként; egy entitás
  akkor jogos, ha a születéskori pontom rajta volt, vagy a létrehozása a gyermekhez tartozik — a gyermek koino-szabálya, a nagyszülőé
  is). A mag a lánc-pontig számol; ahol a mostani pont ettől eltér, azt az entitást a bekapcsolódás elhagyja (KZ3 — a születéskori ott
  nem számít), és a program utána a gyermekben közönséges pontrendezéssel állítja be a mostanit (csak növel az alaphoz képest, így a
  köztes összeg sem lépi át a végsőt, ami a keretbe fér — a KZ3 próbája most a mostani összegre szól). A szavazataim és a gondolataim a
  születésig jönnek. A lánc-pont nélküli (a születés után belépett) ugyanígy hozza a mostani pontjait. A létrehozó útja nem változott
  (nála a két pillanat egy) — a közös rész (`elsoKitoltes`) kiemelve. A lap és a parancs: „a MOSTANI pontjaid jönnek, a gyermek
  születése előtti entitásokra”. A próba: `parancssorProba.js` +1 (B: születés után átrendez, új gondolat; C: a születés után belép);
  négy rontás, mind bukik.
- **2026-11-30 — ③ megépítve** (Csaba a négy részletre: *„rendben, elfogadom a javaslataidat, mehetünk tovább”*):
  - **③a — a felület indítja a hiányzó őrjáratokat (KV5, CS5 (B)):** a felület egy várakozás után (30 mp — a telefonos és a
    windowsos indító a fő őrjáratot a felület UTÁN indítja), aztán percenként és egy új koino vagy csatlakozás után (15 mp múlva) megnézi
    az életjeleket (`koinokOrjaratai`), és minden családnak, amelyiknek nincs futó őrjárata, elindít egyet a saját gyermekeként
    (`orjarat-<becenév>.log` naplóval); a portot KIPRÓBÁLJA (⛔ a laptopon a terep őrjáratai egy másik adat-mappából a 7373-on és a
    7375-ön futnak — a `koinokOrjaratai` csak a saját mappát látja); amit indított, az vele együtt áll le (a felület PID-jét az őrjárat
    3 mp-enként figyeli; ⭐ a rontás mérte, hogy Windowson a Node (libuv) a gyermeket egy job objectbe teszi, amit a szülő halálakor az
    OS zár le — ott a figyelés nélkül is leállna; a telefonon (Linux) nincs ilyen, ott a figyelés teszi), és ha a családjának egy MÁSIK
    porton is fut őrjárata, a sajátját leállítja. A lap: „⏳ Az őrjáratát a felület magától elindítja — külön ablak nem kell.” ⚠️ A
    próbák felülete alapból nem indít (`KOINO_ORJARAT_INDITAS=ki` — egy váratlan őrjárat a próbát zavarná); a két ③-próba bekapcsolja.
  - **③b — „🌱 Új koino…” a tér sávján (KV4 (A)):** a lap útja (`/api/ujkoino`): a név, a leírás, a becenév (a lap a névből
    javasolja — ékezet nélkül, kötőjellel —, átírható; a foglalt és a rossz alakú elutasítva), és a jelölő: a belépőktől a teljes nevet
    és a települést kéri (`profil: ['nev','telepules']`); a születés ugyanaz, mint a `koino "<név>"` parancsé (zárt, szülő nélkül, az
    alapszabályokkal); a lap utána belép (`ter/valt`), és megnyitja a „✉️ Meghívóim”-at; az őrjáratát a felület indítja.
  - A próbák: `parancssorProba.js` +2 (③a: a hiányzót indítja, a futóét nem, kemény leállításnál is leáll — és a PID-figyelés
    közvetlenül, egy álszülővel; ③b: a lapról a független koino, a profil-kéréssel, a becenév-ellenőrzéssel, a tagsággal és az
    őrjárattal); négy rontás, mind bukik (kettő elsőre zöld maradt — más út hozta: a Windows job object és az első időzített nézés —, a
    próbák ehhez igazítva). ⏸️ A lap ablakát (a gombot, az űrlapot, a belépést) böngészőben nem jártam végig — Csabánál.
- **2026-12-01 — ④ (Csaba a négy részletre: *„Mindet elfogadom”*):**
  - **④a — a fejlesztési másolat (KV6 (A) 1. lépése):** a program a futó kódját (a kód-csomag: minden programfájl, a próbák is —
    `meres/`; a `docs/`, a `.claude/`, a git és az adat nem) a saját mappája mellé írja (`<program>-fejlesztes`), ellenőrizve (a kiírt
    mappa ugyanazt a kód-nevet adja — `kodKiirasa`); a meglévőt NEM írja felül csendben, csak az `uj` szóra / a lap megerősítése után
    (④ (A)); a mondat az AI-nak (hol dolgozzon, mi a mag, milyen fájlok kerülnek a programba, a próbák). A parancs: `telepit masolat
    [uj]`; a lap: a „🧬 A program ezen a készüléken” ablak „🛠 A saját változatod” szakasza (a mondat másoló gombbal). A próba:
    `telepitesProba.js` +1 (egy ideiglenes program-másolaton — a fejlesztési másolat így nem a valódi program mellé kerül); egy rontás.
  - **④b — a gyors válogatás:** `node meres/mind.js gyors` — a mag és a lánc 20 próbafájlja, hálózat nélkül (mérve: 457 próba, 24 mp a
    laptopon); nem csoport (a besorolás próbánként egy csoportot enged), a nevei ellenőrizve.
  - **④c — a kipróbálás (KV6 (A) 2. lépése):** az előnézet (a fejlesztési másolat a futóhoz képest rétegenként — mint a D125 TK2 —, a
    mag más-e: ha igen, kimondja, hogy új számítás, csak új koino-verzióként osztható meg); a gyors próbák a MÁSOLATBAN (a változat
    kódját próbálja; az eredmény: hány zöld, a bukottak — `proba-valogatas.json`); a kipróbálás: a másolat a `-uj`-ba (ellenőrizve), egy
    JELÖLŐVEL (`.koino-proba`), és a D125 cseréje. ⭐ **④ (A) a szkriptekben** (`termux/csere.sh`, `windows/csere.ps1`): ha a helyén
    egy próba van, egy új csere nem a `-regi`-be teszi (ott az EREDETI marad), hanem a `-probalt`-ba; a visszaút egy próbáról az
    eredetire visz (a próba félre); ⛔ **a lelet a tervezésből:** a telefonon a csere a `.git`-et a helyére kerülő programmal viszi —
    egy próbánál ez azt jelentené, hogy a futó próba a régi git-index szerint csomagolja a kódját (az AI új fájljai kimaradnának a
    kártyáról: a `git add` csapdája újra) → a `.git` mindig a legújabb NEM-próba programmal megy. ⛔ Ha a gyors próbák ennél a
    változatnál buktak, a kipróbálás csak kifejezett kérésre (`mindenkepp` / „Mégis kipróbálom”). A parancs: `telepit proba`, `telepit
    kiprobal [igen] [mindenkepp] [proba=be|ki]` (a gyors próbák a mag változásakor alapból); a lap: „▶ Kipróbálás” a „🛠 A saját
    változatod” szakaszban (a jelölő alapból be, ha a mag más; a futó próba kimondva, a visszaút „↩ Vissza az eredeti programra”). A
    próbák: `telepitesProba.js` +3 (a telefon szkriptje kis próba-programokkal: két próba, a visszaút, egy kártya egy próba fölé — a
    `.git`-tel; Windowson a valódi programmal: másolat → kipróbál → második próba → vissza; a gyors próbák: a hibátlan zöld, az elrontott
    mag-fájllal a kipróbálás nem cserél); hat rontás, mind bukik. ⛔ Két lelet a próbákból (javítva): a hívó próbaszűrője
    (`KOINO_PROBA`) a másolat gyors próbáira öröklődött (0 próba); és a `mind.js` fájlonkénti összesítő sorai közül az elsőt olvasta, nem
    a végsőt.
  - **④d — a programfrissítés-kártya (KV7 (A)), MAG-VÁLTOZÁS NÉLKÜL:** egy legfelső szintű gondolat a saját típusával
    (`tipus: 'ProgramFrissites'` — a koino-verzió és a nézet-kártya mintájára, `muveletek.js` `programFrissitesLetrehozasa`), a futó
    program kód-csomagjának hivatkozásával; a feltöltés (`programFrissitesFeltoltese`) csak ha a futó program MAGJA a koinoéval egyezik
    (más magú kód új számítás — az csak koino-verzió lehet), a pont rá (④ (A): mint a koino-verzió kártyánál). ⭐ **A mag nem ismeri a
    kódot:** a program a kép kiszámolása UTÁN (a két helyen — `kepetKeszit`, `pakli.js`) a kártyára a koino-verzió ALAKJÁBAN teszi rá
    (`js/allapot/programFrissites.js`: `koinoVerzio: { gyermek: null, kod, frissites: true }`) — így a kód elkérése, a lap „🧬 Kód” füle
    és a telepítés (D125) változatlanul megy; ami gyermeket vár, a `gyermek`-et nézi. A telepítés előnézete kimondja, ha egy
    programfrissítés-kártya más magú kódot hozna (`frissitesMasMag`), és akkor a parancs és a lap nem telepít. A parancs:
    `programfrissites "<cím>" [leírás] [pont=N]`; a lap: „📦 Programfrissítés…” a „🧬 A program ezen a készüléken” ablakban (ha a mag
    ugyanaz, a program más), a kártyán „📦 programfrissítés” jel. ⚠️ Kimondva: egy FÜGGETLEN koino születése a programot nem nevezi meg
    (csak a magot) — ott az „ugyanazt töltöd fel” nem ellenőrizhető (ártalmatlan); gyermek koinoban igen. A próba: `telepitesProba.js`
    +1 (B felülete más → kártyán, gyermek nélkül; C magja más → nem tölthet fel; A a kártyáról kiírja); két rontás, mind bukik. ⛔ Lelet:
    a feltöltő függvény a példányé — a fő példány és a felület kezelőjének kibontásába is fel kell venni.
- **2026-12-02 — a ④ KÉZI PRÓBÁJA (Csaba, a próbamásolatban — `C:\Users\Csabika\koino-d132-proba`):** a másolat, a kipróbálás (a
  változat a futó helyén, az eredeti a `koino-regi`-ben — a lemezen is ellenőrizve) és a „📦 Programfrissítés…” felkínálása működött.
  Három lelet — Csaba: „Igen, mindet”: (1) **a kipróbálás után az őrjárat ~12 percig nem indult újra** — a felület indította őrjárat a
  régi felülettel együtt leállt, de az életjele (két kör + 2 perc) frissnek látszott; javítva: az őrjárat a `pid`-jét is beírja
  (`csereAllapot.js` `korKezdete`/`korVege`, az alak megőrzi), a kép a hívó `el` vizsgálójával (`koino.js` `folyamatEl` —
  `process.kill(pid, 0)`) a halott pid-et nem futónak mondja (pid nélkül — régi program — a régi időablak); bármelyik felület-újraindítás
  után ugyanígy segít; (2) **a próba-sáv csak az új koino-verziót ajánlotta** — azonos maggal a megosztás útja a programfrissítés (KV7
  (A)); javítva: a sáv a mag szerint mondja; (3) **a „nincs mit kipróbálni”** nem mondta a teendőt, és az ablak az előnézetet csak
  megnyitáskor kérte; javítva: a teendő (változtass a másolatban, magad vagy egy AI-jal) és egy „↻ Újranézem” gomb (a „▶ Kipróbálom…”
  mellett is). Próbák: `csereAllapotProba.js` +1 (3 rontás), `parancssorProba.js` +1 (a valódi felület: halott pid mellett indít, élő
  mellett nem — 2 rontás), `telepitesProba.js` +1 (a valódi lap fej nélküli Chrome-mal — a sáv, a teendő, a ↻ bezárás nélkül; 2
  rontás). ⚠️ A lap-próbán egy friss e-embernek előbb az „📝 Az adataid” ablak nyílik — a próba azt bezárja (különben kitakarja).
  ⭐ Egy gyanú, méréssel elvetve: a `.koino-proba` jelölő NEM kerül a kód-csomagba (a bejárás csak a kód-kiterjesztésű fájlokat veszi
  — `kodCsomag.js` `KODNAK_VALO`); a kipróbált változat és a másolat kódja ugyanaz (417 fájl).
  ⭐ A negyedik lelet (a „↩ Vissza” után — Csaba: „Igen, javítsd”): **a lap az üres „sajat”-ban nyílt meg** („👥 0”, „még nem ismerek
  gondolatot”). A lap választása (`ter/valt`, a meghívó elfogadása) csak a felület folyamatában élt (`aktivKoino`), induláskor a
  becenév koinoja nyílt meg — a lapról létrehozott koino viszont a saját becenevét kapja; így MINDEN újraindulás (kipróbálás,
  telepítés, visszaállás, leállítás) után. Javítva: a választás egy helyi feljegyzésbe kerül (`<adat>/felulet-koino.json` — nem
  esemény), és induláskor a lap ott nyílik meg, ha a koino még megvan (kimondja); a kifejezetten megadott becenév (`KOINO_AZONOSITO` —
  az indítók maguktól nem adják) nyer. `parancssorProba.js` +1 (két koino; váltás → újraindulás → ott; a kifejezett becenév nyer —
  2 rontás).
