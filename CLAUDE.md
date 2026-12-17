# CLAUDE.md

Ez a fájl a Claude Code-nak ad útmutatót a koino (P2P) kódbázisához.

## A projekt

**Kollektív Intelligencia Online (koino)** — közösségi tér, amit a közösség irányít. A regisztrálók **e-emberek** (nem „felhasználók"): egyszerre tulajdonosok, fejlesztők, moderátorok és felelősök. A platform lényege a közösségi döntéshozatal: gondolatokból szerkesztési és általános javaslatok, azokból szerkesztési és általános egyezmények születnek, központi szereplő nélkül.

## ⚠️ KÉT TÁR, KÉT PROGRAM (2026-11-06 óta)

| Tár | Mi ez | Állapot |
|---|---|---|
| **ez a tár** — `C:\koino`, [github.com/Biszt/koino](https://github.com/Biszt/koino) | **A P2P koino** (Fázis 2): a készüléken fut, aláírt eseményekkel, szerver nélkül. ⭐ A **program a tár gyökere** (`koino.js`, `js/`, `felulet/`, `meres/`, `termux/`, `windows/`); a `docs/` és ez a fájl a fejlesztésé, a programhoz (a kód-csomaghoz — D119) nem tartoznak | 🚧 **itt folyik a fejlesztés** |
| `C:\koino_1.1`, [github.com/Biszt/koino_1.1](https://github.com/Biszt/koino_1.1) | **A PROTOTÍPUS** — központi szerveres koino (Fázis 1, `backend/` + `frontend/`), ez fut a koino.hu-n | ⏸️ **befagyasztva** — **NE nyúlj hozzá:** az éles deploy annak a tárnak a gyökeréből épít. ⚠️ Átmenetileg ott van a P2P program régi másolata is (`koino/`, fagyasztva, költöztető telepítővel — a régi meghívó-sorok miatt) |

**A szétválás (Csaba, 2026-11-06):** *„most már nem szeretném, hogy a koino_1.1 (központi szerveres) mappájába legyen a koino (p2p). a
p2p koino-nak külön kéne lennie.”* → *„tiszta lappal szeretnék indúlni”* — ez a tár a régi történet nélkül indult (a 2026-08-26 –
2026-11-06 közötti commitok a `koino_1.1`-ben olvashatók; a `docs/claude_naplo.md` és a `docs/alappillerek.md` a miérteket hozza).
A prototípusból a felület bájtra örökölt (5.3) — a `meres/kapuProba.js` a szomszéd tár `frontend/`-jével veti össze (vagy a
`KOINO_PROTOTIPUS` mappájával; ha nincs a gépen, kimarad).

**A D22 (P2P az első kiadástól) oka:** a központi szerveres koino mindig is csak lépcsőfok volt — a cél kezdettől az egyenrangú, skálázható P2P. ⛔ *Helyreigazítás (Csaba, 2026-11-08):* nem a „kis családi közösségek” mondata az ok — *„nem ez az oka. ez a mondat, akkor született, amikor a skálázhatóság prioritásáról beszéltük, hogy nincs külön családi méretre szabott működés, ami nem skálázható. A központi szerveres koino, mindig is csak lépcsőfok volt. az egyenrangú skálázható p2p volt a cél.”* A régi koino a prototípus, ami tanított; az új a **készüléken** kezdődik, örökölve belőle a domain-logikát és a felületet.

## ⏭️ HOL TARTUNK — ELŐSZÖR EZT OLVASD (2026-10-15)

### ▶️ SESSION-VÁLTÁS (2026-10-15) — A KÖVETKEZŐ SESSION INNEN INDUL

⭐⭐ **2026-11-06: a P2P koino SAJÁT TÁRBA költözött** (fent: *Két tár, két program*) — tiszta lappal. A telepítő sorok az új
címre és mappára mutatnak (`~/koino`, `%USERPROFILE%\koino`; a régi helyről futó koinot a telepítő leállítja), az adat
(`~/koino-adat`) marad. Az alábbi napló a régi tárban készült: a `koino_1.1`, a `koino/…` útvonalak és a commit-azonosítók oda
mutatnak. ✅ A valódi GitHubról kipróbálva (ideiglenes otthonokban): az új két sor (friss telepítés és frissítés) és a RÉGI két
sor is — azok a régi tár fagyasztott telepítőjén át ide költöznek. A régi windowsos sor letöltését (`koino_1.1-uj`) az új
telepítő eltakarítja (a meghívó-próba a régi sor hívási láncával méri). ⚠️ A Termux-telepítő leállító része (`pkill`) csak a
telefonon próbálható.

🔍 **D123 ③ — PR6, a protokoll nyelvváltozata: ÁTVIZSGÁLVA** (Csaba: *„csinálhatod, a pr6-ot”*;
[`protokoll_valtozat_atvizsgalas.md`](docs/protokoll_valtozat_atvizsgalas.md), **90. mérés** — `protokollMeres.js`: a mai program az
ismeretlen MEZŐT átlépi, az ismeretlen ÜZENETRE megáll, és a hiba csak az ő oldalán kap nevet; a jel +10 bájt). A protokoll négy
rétege: kopogás (türelmes) · szállítás (az ismeretlen csomag némán elvész) · párbeszéd (41 üzenet) · kiírt alakok — és a **közös
számítások** (szelet-halmaz, lenyomat, DHT-téma), amelyek változására nincs hibaüzenet. ✅ **D124** (Csaba: *„minden javaslatodat
elfogadom, mehetünk tovább.”* — PV1–PV6 mind (A)): új szám csak törésnél · a régi a szélén fordítva, a régi számítások egy
jegyzékben · ≥ 6 hónap, a törések gyűjtve · nincs közös → mindkét fél kimondva áll meg · a kiírt alakok mindkét alakban · a próba a
VALÓDI régi program ellen. ✅ **① a jel és az egyezés** (elágazás 241): `js/csere/nyelvValtozat.js`; `ny: [legrégebbi, legújabb]`
minden munka első üzenetében (NYITAS, KERELEM, FAJLKEREK, VALASZ; a randevú kiszolgálójánál az első válaszban), a mai nyelv az 1-es
(a jel nélküli régi program is) — a D124 maga nem törés; `meres/nyelvProba.js` (`nyelv` csoport, a `csere`-ben is): a csere, a
kérelem négy útja, és a git-ből elővett régi program (`520aefa`). ⛔ A próba lelete: a megnevezett hiba előtt a kimenő sort ki kell
üríteni (`tarsNyelvenekEllenorzese`). ✅ **② a kopogás jele** (elágazás 242): `sz: [legrégebbi, legújabb]` minden kopogás-üzenetben
(`KOPOG`, `HALLAK`, `FOGLALT` — a kapu `kuld`-jában), a mai szállítás az 1-es; közös nélkül se munka, se visszakopogás, de a `HALLAK` a
jelünkkel megy — mindkét kapu kimondja (`NINCS-KOZOS-SZALLITAS`), a kör bukása megnevezett (`nincsKozos`); a próba a valódi régi
kapuval is. ✅ **③ az emlékezet és a kimondás** (elágazás 243): `js/csere/nyelvEmlekezet.js` + `<adat>/nyelvek.json`; a kör
eredménye a nyelv hiányát is mondja (`nincsKozos`, a réteggel); 3 egymás utáni kör után 6 óra szünet (nem egy, hamisítható
csomagra), bármelyik lement munka törli (a frissített társ bekopogása is); kimondva az őrjárat naplójában, a lap alsó sávjában
(`/api/csere-allapot` → `nyelvek`) és a `koino` parancsban; a parancssor-próba két valódi „2-es” készülékkel (`KOINO_SZALLITAS`,
`KOINO_NYELV` — csak próbának). ✅ **④ a fordító-szél, a kézfogás-választó és a régi lépések dátuma** (elágazás 244):
`js/csere/forditoSzel.js` — a régi nyelvek és szállítások jegyzéke (ma üresen, lépésenként a dátummal), a legrégebbi beszélt
változat ebből (a külön szám kikerült); a szél a vonal ÜZENETSORÁBAN (a közös nyelv után a kimenő a régi alakra, a bejövő az újra —
az első üzenetek érintetlenek), a közös számítás a közös nyelvé (`sor.szamitas`); a kézfogás a kapu feljegyzéséből a közös
szállítással fog kezet; a ⑦ dátuma: akivel a régin beszélünk, azt a lap és a `koino` parancs 30 nappal előbb kimondja (`nyelvek.json`
`regin`). ⛔ Az építés lelete: a kézi `pajzsfuro` saját kopogása a ②-ből kimaradt — most az is viszi a jelet. A próba egy KITALÁLT
2-essel (`KOINO_PROBANYELV`, `KOINO_PROBASZALLITAS` — a lépés dátuma napokban; csak próbának), a valódi régi programmal és három
valódi folyamattal. ✅ **⑤ a kiírt alakok** (elágazás 245): `js/csere/kiirtAlak.js` — alakonként a legújabb szám (a tábla, a
meghívó rekesze, a DHT-témák, a kiáltás 1-es, a meghívó 2-es) és a régi alakok jegyzéke (ma üresen, a dátummal — a dátum egy helyen:
`valtozatDatum.js`); a mai alakok BÁJTRA a régiek (a ⑤ nem törés); a 2-estől a szám a HELYBEN (a só, a téma címkéje, a kiáltás
rejtett jele és `v`-je, a meghívó előtagja — egy rekeszbe egy érték fér); az átmenet alatt minden élő alakba írunk és mindegyikben
nézünk (a DHT-témák minden hívása a `temakBejelentese` / `temakKeresese` segéden); a meghívót csak a legújabb alakban írjuk, a régit
a dátumig olvassuk; a `koino` parancs kimondja („A kiírt alakok: …”). ⛔ Az építés lelete: a meghívó-olvasó minden más számú
meghívóra a „régi alakú — kérj újat”-ot mondta, egy újabbra is — most az iránnyal; a más alakú kiáltást a mai olvasó megnevezi (a régi
„másik koinonak” vette). A próba egy kitalált következővel (`KOINO_PROBAALAK` — csak próbának), a régi program ellen, a kiáltás
valódi foglalatokon, a tábla és a témák három valódi folyamattal, a rekesz az M8 útján mindkét irányban. ✅ **A D124 építése kész.**
✅ **D123 ④ — PR5, telepítés a kártyáról: D125, MEGÉPÜLT** (Csaba: *„mindet elfogadom, mehetünk tovább.”* — TK1–TK5 (A);
[`kartya_telepites_atvizsgalas.md`](docs/kartya_telepites_atvizsgalas.md), elágazás 246–247; a 91. mérés lelete — a git nélküli
bejárás a telepítőket kihagyta — javítva). A kártya kódja a `-uj`-ba (előbb minden fájl ellenőrizve, a kiírt mappa a kártya kódját
kell nevezze — `js/tar/programTelepites.js`); a cserét a FUTÓ program saját szkriptje végzi (`windows/csere.ps1`, `termux/csere.sh` —
nem a kártyáé: egy régebbi kártya nem tudna cserélni): leállít, a régi a `-regi`-be (a telefonon a `.git` vele), az új a helyére,
indít, és ha 30 mp alatt nem felel, visszafordít; az eredmény az adat-mappa `telepites.json`-ja. A parancs: `telepit [<kártya>
[kiir|igen] | vissza]`; a lap: a „🧬 Kód” fül „⬇ Telepítés erre a készülékre…” (az előnézet: a szerző, a pont, a rétegek, a mag
koinonként, a figyelmeztetés), a fő menü „🧬 A program ezen a készüléken…” (a visszaút), és az eredmény a betöltéskor. ⛔ Mérve: a
leválasztott PowerShell konzol nélkül azonnal kilép (`Start-Process` indítja); a base64url név kötőjellel is kezdődhet (környezetben
megy); a lap kulcsa indításonként új — a régi fül a régi kulcsával figyel. `meres/telepitesProba.js` (8, a `parancssor` csoportban),
16 rontás. ✅ **A terepi próba** (2026-11-08, közös wifin): a telefon a laptop kártyájáról telepített (`pkill`, a mappák, a háttérben
indulás — a lapján „koino (B)”), és a visszaút is lement. ⛔ A lelete: a háttérben induló program Androidon nem nyit új fület, a régi
fül a régi jelszóval nem jut tovább → ✅ `koino lap` (Csaba: *„legyen a (B)”*) és a Termuxban a kiírt címek koppintásra megnyílnak (a
telepítő bekapcsolja: `terminal-onclick-url-open`); elágazás 251. ⭐ 2026-12-06 (Csaba): a telepítő sor után a lap NEM nyílik meg
magától — kiírva, koppintásra / Ctrl + kattintásra (ahol a cím nem kattintható, ott megnyílik); a `koino` parancs és az ikon megnyitja.
⭐ 2026-12-06 a koino IKONJA (Csaba: „a D” — a közös metszet): egy forrásból (`js/ikon/koinoIkon.js`, kiírás: `node meres/ikonIras.js`)
a lap füle (`felulet/koino.svg`) és a windowsos parancsikon (`windows/koino.ico` — kis méretek BMP-ben, mert a .NET a PNG-set nem olvassa).
⭐ 2026-12-06 a párosító kód egy már azonossággal bíró készüléken: az indító rákérdez — igennél a régi adat-mappát átnevezi, nem törli.
✅ **D123 ⑤ — PR4, a közösség feltöltött nézetei: D126, MEGÉPÜLT** — előbb ÁTVIZSGÁLVA ([`nezetek_atvizsgalas.md`](docs/nezetek_atvizsgalas.md), **92. mérés** —
`meres/nezetMeres.js`): a nézet-kártya a mag nélkül megy (a mai kapu egy új típust beenged, a kép megőrzi, egy új MEZŐT eldob — a
kód a kártya szövegében egy csatolt HTML-fájl, azt a mai szállítás viszi); a böngésző négy réteggel szigetel (`sandbox="allow-scripts"`
srcdoc, a nézet CSP-je, a lap `frame-src 'none'`-ja, egy őr a WebRTC ellen — a Chrome a `webrtc 'block'`-ot nem ismeri) — a mért 30 út
zárva, a sandbox egymagában kevés. ⛔ A mérés lelete: a Claude alkalmazás beépített böngészője a sandbox-keret kéréseit a saját
szűrőjével állítja meg (`ERR_BLOCKED_BY_CLIENT`) — böngészős elszigetelést fej nélküli Chrome-mal kell mérni (`--headless=new
--user-data-dir=<üres>`), és mindig kontrollal. ✅ **D126, MEGÉPÜLT** (Csaba: *„mindet elfogadom, mehetünk tovább”* — NZ1–NZ6 (A);
elágazás 249, az átvizsgálás 8. szakasza): a nézet egy `Nezet` típusú kártya, a kódja a szövegében csatolt HTML-fájl (a szöveg ELSŐ
fájl-blokkja — `js/allapot/nezetKartya.js`); a bekapcsolás a te készülékedé, koinonként és a kód lenyomatához kötve
(`<adat>/nezetek.json` — egy szerkesztési egyezmény új kódja kikapcsolja: `valtozott`); a nézet a pakli helyén fut egy `sandbox="allow-scripts"`
keretben, a tartalma (a CSP, az őr, a kliens, a kód) a programé (`js/felulet/nezetFelulet.js`), a lap CSP-je `frame-src 'none'` (a
kapu minden válaszán); a nézet-felület 1: `koinoNezet.kerdez('koino'|'en'|'entitasok'|'szoveg'|'fajl'|'megnyit')` és
`figyel('valtozas')`. A parancs: `nezet [uj <fájl> "<cím>" [pont=N] [leiras=…] | kod|be [igen]|ki <kártya>]`; a lap: a 🧩 jel, a
„🧩 Kód” fül, a bekapcsolás ablaka (mit lát, mit nem, a hamis rajz), a fő menü „🧩 Nézetek…” és „🧩 Új nézet…”, a „megnyit” után
„🧩 Vissza a nézethez” (`felulet/js/koinoNezet.js`, `koinoNezetKeret.js`). `meres/nezetProba.js` (7, a `parancssor` csoportban) —
benne a valódi lapon, fej nélküli Chrome-mal, CDP-vel (csomag nélkül, a Node WebSocketjével) mért elszigetelés, kontrollal; 18 rontás.
⛔ Az építés lelete: a Chrome a sandbox-keretet KÜLÖN FOLYAMATBA teszi (a próba a keret saját munkamenetén éri el —
`Target.setAutoAttach`); egy második, engedékeny CSP (`default-src *`) a `data:`/`blob:` képet is tiltja (a böngésző metszi a kettőt).
✅ **A terepi próba** (2026-11-08, közös wifin — a telefon Brave böngészője): a nézetből semmi nem jutott a laptop figyelőjébe, a
kontroll (egy közönséges lapról ugyanaz) igen. ✅ **A D123 sorrendje (PR1–3 → PR7 → PR6 → PR5 → PR4) végigment.**
✅ **D127 — a bekapcsolódás: a szülőben megmaradsz, a két koino párhuzamos** (Csaba, 2026-11-08: *„én azt hittem, hogy a kőltözés,
másol, nem áthelyez … A kőltözés szó nem is jó rá.”* — KÖ1–KÖ4; elágazás 250): a „költözés” helyett mindenhol „bekapcsolódás”, a
magban is (`Bekapcsolodas`; a szülőbeli `Kikoltozes` megszűnt — ott semmi nem íródik); a program már így számolt, csak a szó volt rossz
(lent: *„költözés” → „bekapcsolódás”*). Egy próba őrzi: a bekapcsolódó a szülőben a teljes súlyával megmarad, és tovább ír. ⛔ A mag
változott — új koino-családdal indulunk. ⏸️ A pénz és a koinok kapcsolata: a tervező ágé.
🔍 **ET-3 — a kulcs: több készülék és a helyreállítás: ÁTVIZSGÁLVA** (a tervező ág terve: [`terv_kulcs.md`](docs/terv_kulcs.md); Csaba,
2026-11-13: *„kezdjük az et-3-al, de még a kódírás elött nézzük át a tervet, részletessen.”*; [`kulcs_atvizsgalas.md`](docs/kulcs_atvizsgalas.md),
**93. mérés** — `meres/kulcsMeres.js`, elágazás 252): a terv iránya jó; ⛔ a keret és a csalás bizonyítéka ma EGY láncra épül — a közös
keret (ET-3/3 (A)) a D42 (a bemondott összeg) lényegét, az „egyetlen eseményből eldől”-t venné el (mérve: a mai gépezet egy becsületes
két-készülékest hazugnak lát), a készülékenként osztott megtartja; a készülék felvétele koinok fölött kell érvényes legyen (tanúsítvány,
+57 B eseményenként); a szerző marad az azonosság, a lánc a (szerző, készülék) páré; a darabolt hálózati mentés nem mag (később), és a
WebCrypto X25519 csonkol (saját létra kell). A tervező ág válasza (8. szakasz): a KU3–KU6-ban (A); két kiegészítés — a keret magától
átfolyik a készülékek között (⛔ határ nélkül egy ellopott készülék a többi összes szabad pontját magához húzza — 93. (g); ⭐ egy
fogadó-oldali határ az adó készülék szabályaként), és a kizárásban fel nem sorolt koinoban a kizárt készülék semmit nem számít; a
helyesbítése igaz (a tábla és a rekesz már ma sem a személyes kulccsal ír — a hálózati rész két helyre szűkül). ✅ **Eldöntve: D128 —
a kulcs: több készülék és a helyreállítás** (Csaba, 2026-11-13: *„rendben, minden javaslatodat elfogadom. mehetünk tovább.”* — KU1–KU7
mind ⭐; 9.5 — az azonosság utolsó állítása: *„legyen az idő”*). 🚧 **Az építés: ① a mag** (✅ **①a** — a készülék és a
tanúsítványa: a szerző az azonosság, a lánc a készüléké — `lancKulcsa`; a lánc első eseménye hozza a tanúsítványt, a kapu csak
tanúsítottat enged be; a láncán kívül utazó esemény a **kísérő burokkal** (`kiseroTanusitvany` — aláíratlan, a kapu leveszi), a csomagok
`tanusitvanyok` mezőjével, a készülék **tanúsítvány-jegyzékével** (`<adat>/tanusitvanyok.jsonl`) és a **várakozó sorral**; ⏭️ ①b a második
készülék, ①c a keret, ①d a kizárás) → ② a csere-kulcs → ③ a hálózat → ④ a lap → ⑤ a terep. Részletek: `kulcs_atvizsgalas.md` 9.7.
✅ **A D128 megépült, a terep (⑤, 2026-11-17) is lezajlott** — a laptop és Csaba telefonja egy e-ember két készüléke; a keret átért
(a leletek: `kulcs_atvizsgalas.md` 9.15; ⏸️ nyitott: a legutóbbi profil két készüléknél; a terep 3. lépése — a telefon tudatpontot
oszt — még hátravan).
📘 **D129 — a magyarázat-réteg: ELDÖNTVE** (Csaba, 2026-11-19 — MA1–MA8; [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md)
D129): ⓘ jel szinte mindenhol, buborékkal; a tartalma a **kézikönyv** — RENDSZER-ENTITÁSOK (a program alap-tartalma, esemény nélkül,
az azonosító a koinoból és a névből), a pakliban struktúrában, **egy új koino első témái**; a közösség szerkesztési javaslattal módosítja (csak
módosítás és áthelyezés a kézikönyvön belül, óvatosabb alap-küszöbbel — legalább 3 nap); a D14 alól kivétel, mindenki tartja.
✅ **① a mag** (a rendszer-entitás: `js/esemeny/rendszerEntitas.js`; a születés `kezikonyv` szabálya, a kapu `adat.rendszer`, a
bejelentés a kézikönyv gyökeréhez, a D14 kivétele, a ≥ 3 napos küszöb, a vállalás — [`magyarazat_reteg.md`](docs/magyarazat_reteg.md)) →
✅ **② a szerkesztési javaslatok** (törlés, egyesítés tilos, áthelyezés csak a kézikönyvön belül; a nevek minden döntés-eseményen; az alap-tartalom
`js/kezikonyv/`; a `kezikonyv` parancs és a program által megírt szerkesztési javaslat — MA5 (A)) →
✅ **③ a felület** (a kézikönyv a pakliban, a struktúrában, a síkidomban; az ⓘ réteg `felulet/js/koinoMagyarazat.js` — a kirajzolás után,
az örökölt fájlok érintetlenül; a buborék; az első helyek: az alsó sáv és a „📱 Készülékeim”) →
✅ **a koinon** (Csaba: „hozzunk létre, egy koinon-t … minden entitást, 1 tudatpontal hozza létre”): a kézikönyv-entitásokon 1 passzív
pont a koinoné — a D14 kivétel nélkül igaz; a kézikönyv kártyáira ugyanaz a sorrend, mint bármelyikre (Csaba) →
✅ ④ a szövegek → ✅ ⑤ a próba — **a D129 kész**. ✅ **A nagy ⓘ-bővítés** (2026-12-05, [`magyarazat_bovites.md`](docs/magyarazat_bovites.md)): minden ablak minden választása és mezője mellett ⓘ (276 bejegyzés, az ablak bejegyzésének gyermekei); a valódi lapon a lefedettség-próba őrzi (`telepitesProba.js` `fedetlenek` — az általános gombok és két szándékos kivétel listájával). ⭐⭐ **D129 13. — csak az ⓘ magyaráz** (Csaba, 2026-12-06: *„azt szeretném, hogy ha csak i betüs magyarázó szövegek lennének mindenhól”*): a lap régi magyarázó szövegei (bevezetők, súgók, leírások) kikerültek, a csak bennük álló tartalom a kézikönyvbe; a lapon az állapot, a hiba, az üres lista, az eredmény és a teendő és a visszavonhatatlan lépés figyelmeztetése marad; ⭐ **(B)** (Csaba: *„(B) Tipp az ⓘ-be”*) a helyzethez kötött tippek is az ⓘ-be kerültek (`kezikonyvProba.js` „CSAK AZ ⓘ MAGYARÁZ”). 🚧 **D130 — a koinon: a közös tények őrzése** (az általános egyezmények darabokra
osztott, replikált őrzése — [`koinon_atvizsgalas.md`](docs/koinon_atvizsgalas.md); KO1–KO10 eldöntve): ✅ ① a koinon pontja az
elfogadott általános egyezményen · ✅ ② a tömör alak · ✅ ③a–③e a `KoinonOsszegzes`, a darab a cserében, a tartó döntése, a kézikönyv a
darabokban · ✅ **③f a példányszám a születésben** (2026-11-26: `koinonPeldany`, alapból 20, a gyermek örökli) → 🔍 ④ a fenntartó kör (a
darab hirdetése, a tartóinak megszámlálása és a válasz, ha kevés — a terve a 10. szakaszban; ⛔ lelet: az ismert tagok becslése az elment
tagokat is számolja; ✅ KO11 (A), KO12 (A); ⛔ a 96. mérés: a DHT-n látott hirdetők a számláló elérhetőségét mérik, nem a tartókét;
⭐ a KO13 helyett **Csaba elképzelése**: mindig T tartó ONLINE kosaranként, ha kevesebb, egy új készülék lesz tartó, aki visszajön, marad,
az új teher a legkevesebbet őrzőhöz, a kézikönyvet mindenki tartja (KO5 vissza (A)-ra — ⛔ 11-28: visszavonva, a KO5 (B) marad); ✅ a 97. mérés: működik, 10 jelölt közül a
legkevesebbet őrző — mindenki közül torlódik; ✅ KO14 (A) T = 20, KO15 (A) 10 jelölt; ⭐ a ④c átvizsgálása és a 98. mérés: a pótló
sorsolással, ⛔ a kötések nem jó jelölt-forrás, ⭐ a DHT-minta igen, a DHT késése a látott számot növeli; ✅ KO16 (A) a jelöltek a
DHT-ről, KO17 (A) a látott cél 25; ✅ **④a a kosár a DHT-n** (2026-11-26: a tartó hirdeti, a kérő a darab és a szülője témáján keres); ✅ **④b a látott tartók** (címenként egyszer, a saját címem nélkül, a cél alatt a szülő-kosárral); ✅ **④c1 a segítő szerepek** (2026-11-27: a helyi jegyzék, a `koinon segit/lead`, a nyitó jel `knk`); ✅ **④c2 a felkérés** (a jelölt maga is megnézi a hiányt, óránként egy szerep, a keret); ✅ **④c3 a pótlás** (a sorsolás 1/n, a DHT-minta legfeljebb 10 jelöltje a terhével, a legkevesebbet őrző kapja a felkérést); ⭐ **a 99. mérés** (a mélység változása: a „mindent megtart” nem skálázódik, a kettéválás utáni gödör láthatóság — a nagyszülő témáján is keresve eltűnik); ✅ KO18 (C) átadja, KO19 (A) a nagyszülő; ✅ **④c4 a mélység változása** (a másik fél örökölt szerep — csak ahol van eseményem —, 12 ellenőrzés után átadja; a kérő és a számláló a nagyszülőn is keres); ✅ **④d1 a teljes kör** valódi őrjáratokkal (egy új felkérés előre hozza a címjegyzék-kört, a segítő csak adattal hirdet, üres kosarat nem pótol); ✅ **④d2 a hamisítások** (a hamis hirdető, a hamis felkérő, a megtelt jelölt — kód-változás nélkül); ✅ **④d3 a kopogtató-vihar** (a minta párja csak 3 közvetlen kör után, ha kevés jelölt felelt)
→ ✅ a teljes próbasor (1598/1598 + 2 ismert): a ④ KÉSZ); ✅ a KO5 (B) marad (Csaba, 11-28: a kézikönyv a kosarakban, mint az általános egyezmények — a „mindenkinél” lépés kimarad) → ⭐ a ⑤ terep előkészítése (`koinon_atvizsgalas.md` 14.: ⑤a a műszerek — fent-napló, számlálás- és pótlás-napló, `terep kivisz`, `meres/terepElemzes.js` —, ⑤b a terep, ⑤c az elemzés; a fejlesztési koinoban r = 20, ott a ④ nem dolgozik) → ✅ KO20 (A) új terep-koino `koinonPeldany=1`, KO21 (A) a laptop és a telefon mobilneten, egy hétig → ✅ **⑤a a műszerek** (2026-11-28: a fent-szakaszok, a számlálás és a pótlás naplója lenyomatolt címekkel — `terep [be|ki|kivisz]`, `meres/terepElemzes.js`) → ✅ a ⑤b lépései: [`docs/terep_koinon.md`](docs/terep_koinon.md) (2026-11-28, átírva — Csaba: „a fejlesztési koinot nem tudjuk mutáltatni?”: a terep a **fejlesztési koino gyermeke, a menükből** — 1 őrző, 60/60 mp; én bekapcsolódom, a telefon meghívóval, `terep` becenévvel; a teljes út próba-mappában lefuttatva; ⛔ lelet, javítva: a tömör alak kiadója nem a születés küszöbeivel ellenőrzött — `koinonEllenorzesKuszobei`; ⏸️ nyitva: a bekapcsolódó tag a többieknél az átmeneti tárban, a mélység tagszáma nem számolja) → 🚧 **⑤b a terep FUT** (2026-11-29 ~01:36-tól egy hétig — a Terep `FUdyM5_H…` a menüből; a műszerek a laptopon, a telefonon és Claude tagságában; ⛔ KO21 módosítva: a telefonon nincs mobilnet → közös wifin — Csaba: *„majd ki lessz mondva, hogy élesbe nem tudtunk mindent letesztelni”*: teljesen az elérhetőség és a pótlás, részben a DHT késése és a kopogás, élesben nem a sok tartós, több hálózatos eset) → ✅ **a terep lezárva** (2026-12-06, Csaba: *„Lezárjuk most”* — a kivitel mindhárom tagságban, a laptop leállítva) → ✅ **⑤c az elemzés: a 100. mérés** (`meres/eredmenyek.md`; `koinon_atvizsgalas.md` 15.): ⛔ a fenntartó kör számlálásának két hibája — az egy címen (egy NAT mögött) lévő tartók láthatatlanok (`koinonLatottCimek` IP szerint, a saját külső címet kihagyja), és a DHT zaja beszámít (a számlálások 42–43%-ában egy soha vissza nem térő idegen cím) —; a KO17 nem mérhető (a ráhagyás 1,25 marad); a kiesés ritka és hosszú; a kopogtató út terhe elhanyagolható; a 97–99. újrafuttatása a javítás utánra → ✅ **KO22 (A)** (Csaba, 2026-12-06: csak a kérdésre felelő tartó számít, készülék szerint — a kötéseimet is kérdezem, így az egy NAT mögötti tartó is felel) → ✅ **megépítve** (2026-12-06, `koinon_atvizsgalas.md` 15.: `cimjegyzek.js` `koinonMegerositettSzamlalas` / `kerdezendoCimek`, a kérdés `szamlalas` jellel — `fuggoKerelmek.js` —, a válasz a `szamlalasValaszFeljegyzese`-be, a jegyzék `koinon-megerositesek.json`; az átmenetben — az első kérdés után fél óráig — a régi szám is; a mag nem változott; +3 próba, 9 rontás) → ✅ **a 101. mérés** (2026-12-06 — a 97–99. újra a terep alakjával: a „mindig” gép blokkosan kiesve; a megállapítások állnak, a régi minta a cél alatti órákra pesszimista volt — 12,8 → 1,0% —; 65%-nál több tartó és ~1,5× teher; a legnagyobb egyéni teher ≤ ~184 MB a 256 MB-os keret alatt) → ✅ **a ⑤c lezárva**.
🔍 **Új átvizsgálás (2026-11-29): [`docs/koino_verzio_atvizsgalas.md`](docs/koino_verzio_atvizsgalas.md)** — KV1–KV7 (a szülő későbbi tagjai, a későn bekapcsolódó pontjai, a tagszám-lelet, a független új koino a lapon és az őrjárata, a programváltozat, a csak felületi változás) → ✅ **D132** (2026-11-30, Csaba: *„rendben,
elfogadom a javaslataidat, mehetünk tovább”*): KV1 (A) a szülő minden tagja bekapcsolódhat (a születés után felvettek is) · KV8 (A, új
— Csaba elve: „a csatlakozásnál, mindenkinek”) a gyermek kötelező profil-mezői a bekapcsolódáskor is · KV2 (A) a mostani pontok
(pontrendezéssel) · KV3 (B) mérni · KV4 (A) 🌱 a tér sávján · KV5 a felület indítja az őrjáratokat (CS5 (B), a CS4 marad) · KV6 (A)
másolat → kipróbálom → új koino-verzió · KV7 (A) programfrissítés-kártya gyermek nélkül · a D6 marad. 🚧 Az építés: ✅ **①a KV1**
(2026-11-30: a mag a tagsági bizonyítékot időfeltétel nélkül nézi, a lánc-pont nélküli bekapcsolódás az 1. sorszámon; a program és a
lap; +4 próba, 5 rontás) → ✅ **①b KV8 a magban** (a bekapcsolódás a szülő profil-mezőit viszi — `szuloProfil`; ha a gyermek többet
kér, egy tag meghívása tanúsítja; ⛔ a `tagE` gyűjtése a bekapcsolódónál a születést nem hozta — javítva; +4 próba, 6 rontás) → ✅ **①c**
(Csaba: a meghívó a bekapcsolódás előtt — *„(A) bekapcsolódjon”*: a meghívó a szülőt is megnevezi, a beillesztés a szülő tagjának
bekapcsolódik — a lapon kérdés után, ha a születés még nincs meg, az őrjárat köre; az előnézet kimondja, ha tanúsítás kell; +4 próba,
6 rontás) → ✅ **a teljes sor: 1618/1618 + 2 ismert** (az ① vége, 61 perc) → ✅ **② KV2, mag-változás nélkül** (a mostani pontok a
születés előtti entitásokra — ahol eltér, a bekapcsolódás elhagyja, a program pontrendezéssel hozza; +1 próba, 4 rontás) → ✅ **③**
(Csaba: a négy ajánlás — a felület magától indítja a hiányzó őrjáratokat, vele áll le, kipróbált porton; „🌱 Új koino…” a tér sávján,
a profil-kérés jelölőjével, a névből javasolt becenévvel; ⚠️ a próbák felülete `KOINO_ORJARAT_INDITAS=ki`; +2 próba, 4 rontás) → ✅ **④**
(Csaba: a négy ajánlás — a fejlesztési másolat (`telepit masolat`, nem írja felül csendben), a gyors próbák (`mind.js gyors`), a
kipróbálás (`telepit kiprobal` — az eredeti megmarad a `-regi`-ben, a próba a `-probalt`-ba; a `.git` a telefonon a nem-próbával), a
programfrissítés-kártya gyermek nélkül (`programfrissites` — csak azonos maggal, a mag nem változott); +6 próba, 11 rontás) → ✅ **a teljes sor: 1627/1628 + 2 ismert** (a ④ vége, 2026-12-01 hajnal, 64 perc; a bukó a D111 tartó-tipp próbája — időzítési, egymagában 3/3 zöld, az útjához a D132 nem nyúlt) → ✅ **a ④ kézi próbája** (2026-12-02, Csaba a próbamásolatban): működik; négy lelet javítva (Csaba: „Igen, mindet”, „Igen, javítsd”) — az őrjárat a `pid`-jét is beírja az életjelbe (egy kipróbálás után ~12 percig nem indult új), a próba-sáv azonos maggal a programfrissítést mondja, a „nincs mit kipróbálni” mellett a teendő és egy „↻ Újranézem”, és a lap újraindulás után az utoljára választott koinoban nyílik meg (`felulet-koino.json`; a visszaállás után az üres „sajat”-ba esett — a kifejezett `KOINO_AZONOSITO` nyer); +4 próba (az egyik a valódi lapon, fej nélküli Chrome-mal), 9 rontás — `koino_verzio_atvizsgalas.md` 7. ⭐ A ⑤b közbeni lelet: **a DHT-zaj** a kosár látott számában (`koinon_atvizsgalas.md` 14. vége).
🔒 **D131 — minden koino zárt** (Csaba, 2026-11-28: *„hadjuk el a nyitottat.”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D131): a nyílt koino lehetősége megszűnik (a `nyilt` szó, az űrlap jelölője, a kapu nyílt útja), a D118/5 tárgytalan; ✅ **megépítve** (2026-11-29 hajnal — a terep a laptop rögzített másolatából fut, nem érinti): a `nyilt` szó D131-hibát ad, a születés mindig zárt (a művelet is), a kapu nyílt ága kivéve (a régi `zart: false` születés is zárt), a lap jelölője és a kézikönyv szövege; a mag nem változott; a próbák a `TAGOSITO` jelzővel (a vendég a valódi úton lesz tag); ⭐ a csere javítása: a kérelem kapuja is megkapja a tábla-kulcsot (D109 KK3 — különben egy társ két keretet kapott); ⚠️ rejtett hézag: egy TÁRS-alapító a harmadik félnél nem bizonyít (csomagot nem ad ki, a belépése az átmeneti tárban) — a mai program társ-alapítót nem ad meg (KV3 kiegészítés). ✅ a teljes sor 1606/1606 + 2 ismert (60 perc). Nyitva, a terep után átvizsgálással: a D25 kivétele elavult (Csaba) — a szülő későbbi tagjai bekapcsolódhassanak-e; a későn bekapcsolódó a belépéskori pontjait hozza-e; a független új koino a lapon. ⏸️ **Nyitott javaslat** (2026-11-29, Csaba: „Igen, írd fel” — a D131 után a tervben): a saját programváltozat a lapon — „📋 Másolat a fejlesztéshez → ▶ Kipróbálom → 🧬 Új koino-verzió” a D125 csere-gépezetén (egy nem programozó is, AI-jal); a terep után, átvizsgálással.

🏷 **D133 — a gondolat besorolása szerkesztési javaslattal** (Csaba, 2026-12-05: *„lehessen, módosítani, és csináljuk most.”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D133): a módosítás a típust és a kategóriákat is (csak gondolatnál, 0–3 kategória, csak az eltérő; az elfogadáskor érvényes-e — ha nem, a módosítás egésze elmarad, kimondva; a különváló a régi, elvetettnél a támogató a javasolt besorolást viszi; a két kártya-fül mutatja; `besorol` parancs) — ✅ megépítve (⛔ leletek: a kártya `id` nélkül adta a besorolást → egy puszta címjavítás kivette volna; a C2 a lenyílók betöltését is kivette; a böngészős próba első változata vakon ment át). ⭐⭐ **A második kör** (Csaba kérdése: mi lesz a gondolatokkal, ha a kategóriájuk módosul — a név és az ikon az azonosítón át él, a törölt kategória a gondolatban marad, de nem látszik): ⛔ az EGYESÍTÉS a besorolást ellenőrzés nélkül írta át (`kategoriak: 5` az egész számítást eldöntötte) → javítva; ⛔ a fordító a halott azonosítót is számolta (egy címjavítás besorolás-változásnak látszott) → javítva; ⭐⭐ **8.: csak gondolat egyesíthető** (Csaba: *„Csak gondolat”* — a beolvadó kategória gondolatai nem kerültek át; `szabalyok.js` `egyesithetoTipus`, a lap nem kínálja). ⚠️ **MAG-VÁLTOZÁS** (a mag `JXvNUFMX3G3H…` → `fWFy4QcPODS-…`) — a 2026-12-05-i teszt koino a régi maggal született; Csaba: **új teszt koino** (a `C:\Users\Csabika\koino-teszt-2` másolatból).
🏷 **D134 — a két szavazás külön** (Csaba, 2026-12-07: *„a szerkesztési, és az általános szavazási, mechanizmust, sőt még a küszöb érték rendszert külön kell választani.”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D134; ✅ ① az ET-2/6 megépítve 12-07; ✅ ②a–②b — az általános saját gépezete és a koinon — megépítve 12-08 (lent); ✅ ②c–②d — a lap és a kézikönyv — megépítve 12-08; ⏸️ a lapot Csaba nézi meg): a szerkesztési szavazás NYÍLT, a mai gépezet + az ET-2/6 (a tartózkodás csak a részvételbe — ✅ `allasSzamokbol`: `igen × 100 ≥ küszöb × (igen + nem)`, az egyértelműség `|igen − nem| / (igen + nem)`; a kártya ✔️ ❌ az állást foglalók között; ⚠️ MAG-VÁLTOZÁS `fWFy4QcPODS-…` → `OCbKOyVBCvO9-…` — új teszt koino kell); az általános SAJÁT gépezet — a kör a szülő gondolat tulajdonosai (a javaslatra nem kell pont), a létrehozó dönti el, titkos vagy nyílt (a létrehozáskor rögzül, 🔒/👁), rögzített szavazási idő bizonyossági mutató nélkül (titkosnál az összeg egyszer nyílik), utána élő állás (titkosnál naponta, ≥ *m* változásnál); gondolatonként KÉT küszöb-készlet; ✅ az általános alapértékei (Csaba: *„Igen, mind”*): elfogadás 51%, részvétel 10%, szavazási idő 7 nap; az *m* = 5 és a „naponta egyszer” a születésben rögzül, érték javaslattal NEM állítható (a titkot védik). Az ET-2 átnézésének két lelete, amit így megold: a különválás elárulná a titkos szavazatot, és a kötegek összebeszéléssel kijátszhatók. ⏸️ Nyitva: a kassza kifizetési javaslata (a pénz tervezésekor); a titkos szavazás kriptográfiája (átvizsgálás, mérésekkel). Sorrend-javaslat: ET-2/6 → az általános gépezet nyíltan → az átvizsgálás → a titkos általános. ✅ **②a–②b (12-08, [`altalanos_gepezet_atvizsgalas.md`](docs/altalanos_gepezet_atvizsgalas.md); Csaba: K1–K6):** az általános a saját küszöbeivel (51/10/7 nap), a kör a hely tulajdonosai (a javaslatra nem kell pont), rögzített szavazási idő vagy korai zárás, ha mindenki szavazott; az egyezmény `eloAllas`-a (a lezárás után is szavazhatsz; ha a döntés csak az összegzésből ismert, „nem ismert”, nem nulla); az `Allasfoglalas` MEGSZŰNT (az `allast` parancs megmondja, hogy szavazni kell); ⭐ a koinonra csak az kerül, amelyet a koino létszámának ≥ 51%-a TÁMOGAT (K5, `koinonTamogatas`) — a létszám az ET-8-ból jön, ma ismeretlen (`js/allapot/koinoLetszam.js`: null; ⚠️ próbában `KOINO_PROBA_LETSZAM` — a `parancssorProba.js` 1-re állítja), így ma EGY SEM. ⚠️ MAG `OCbKOyVBCvO9-…` → `4GDS7j0ZDrm4-…`. ✅ **②c–②d (12-08):** a gondolat kártyáján „📢 Általános javaslat létrehozása” → saját ablak (`koinoAltalanos.js`) → `/api/altalanos`; az egyezmény kártyáján „most: 👍 · 👎 · 🤷 · 🤐” és „Szavazás” fül (különválás nélkül); a küszöb-ablak két csoporttal (az általános három száma — a fordító „mind vagy egyik sem”); ⓘ 8 új + 7 átírt. Leletek: a gondolat mediánja egy külön négyes listából számolt (`allapotSzamitas.js` — most a koino alap-küszöbeinek kulcsaiból), a kártya adatai felülírták az egyezmény mezőjét. ⚠️ MAG → `Y6w6HqDJVSpR-…`.
🏷 **D135 — a nézetek: nincs fő nézet, csak alapértelmezett** (Csaba, 2026-12-07 — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D135; ✅ ①–③ megépítve 2026-12-11 — a „🧩 Nézetek” ablak a programmal jöttekkel, az alapértelmezett koinonként (`nezet alap`); ✅ ③b 2026-12-12: a síkidom a pakli helyén, nem ablak (egy menüből nyíló ablak fölötte nyílik, nem cseréli ki); ⏸️ ④ a nézet kódja vándorlással — a D137 után összezsugorodott): minden nézet EGY „🧩 Nézetek” menüpontban, egyenrangúan — a programmal jöttek (pakli, síkidom, ⭐ VILÁGTÉRKÉP) és a nézet-kártyáról bekapcsoltak (a síkidom fő menüs pontja ebbe olvad); a beépítettek a szabad réteg (programfrissítéssel új koino nélkül is bővülhet); az alap a pakli, készülékenként választható; ⭐ a nézet kódja VÁNDORLÁSSAL változik (új változat = új nézet-kártya), nem szavazással; a keresés és a struktúra szerszám marad. ⏸️ **A világtérkép** (Csaba: az első szélesebb körben terjesztett koino ELŐTT) külön tervezés: a gondolat földrajzi helye (ma nincs; az ET-9 „Hely” gondolattípusa a fában), a rajz a programban (külső térkép-szerver nélkül, saját rajzoló), beépített vagy nézet-kártya.
🏷 **D136 — a koino a készüléken: csak engedéllyel fel, és felhasználóbarát módon le** (Csaba, 2026-12-10 — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D136; ✅ KÉSZ, 2026-12-11): törlés a lapról és parancsból, az egész program vagy koinonként (TE1 (B)); a csere-kulcs nyugtázása kötelező (TE2 (A) — ha minden elveszett, a D128 17. pont segítői állítják helyre, napok alatt); a Node.js-t SOHA nem törli magától, mindig megkérdezi (TE3 módosítva); a telepítés előtt engedély-ablak (a fájlok, a verzió, a hely-, hálózat-használat — csak igennel), Windowson valódi ablak (TE4 (A)), frissítéskor csak a változás (TE5 (B)), a Windows „Alkalmazások” listájában is (TE6 (A)). Az építés sorrendje ①–⑤ a szakasz végén. ✅ **① a telepítés feljegyzése KÉSZ** (`telepites` parancs, `koino-adat/telepitesi-feljegyzes.json` — ⛔ a ② elején átnevezve: a `telepites.json` a D125 cseréjének eredménye, a csere felülírta volna). ✅ **② a törlés KÉSZ** (a lapon „🗑 A koino törlése erről a készülékről…”, parancs: `eltavolitas`; `js/telepites/eltavolitas.js`, a törlő szkript `windows/eltavolitas.ps1` / `termux/eltavolitas.sh` az átmeneti mappából; a tűzfal két Node.js-engedélye a Node.js-szel megy). ✅ **③ az „Alkalmazások” bejegyzés KÉSZ** (`windows/alkalmazas.ps1` — a telepítő hívja; az Eltávolítás gombja: `windows/eltavolito.ps1`, ugyanaz a törlés egy ablakban; a bejegyzés csak hibátlan törlés után kerül ki). ✅ **④ az engedély KÉSZ** (a szöveg EGY forrásból: `js/telepites/engedelySzoveg.json`; Windowson a letöltött új telepítő a csere ELŐTT ablakot mutat — `windows/engedely.ps1`: a szöveg, a fájl-fa, két gomb, az Enter/Esc a „Mégse” —; Termuxon a terminálban kérdez — `koino.js telepites engedely`; frissítéskor csak a változás; nemmel nem marad semmi, frissítésnél a mostani indul; ⚠️ Termuxon a sor a csomagokat és a programot a kérdés ELŐTT teszi fel — kimondva; `KOINO_ENGEDELY=igen|nem|megadva`). ✅ **⑤ a kézikönyv KÉSZ** (hat új bejegyzés a törlés ablakához — `kezikonyv/menu/eltavolitas` és gyermekei, az ⓘ helyük; négy átírt mondat a telepítő sorokról; a (b) úton — [`kezikonyv_varolista.md`](docs/kezikonyv_varolista.md)). ⚠️ Élőben még nem próbálva: a valódi letöltés az engedély-ablakkal, a Termux, a Gépház „Alkalmazások” listája.
🏷 **D137 — a nézet mint modul: a nézetek könyvtára a készüléken** (Csaba, 2026-12-12: *„én most már a nézetekre egyfajta modul szerüen gondolok, amit szabadon szerezhet be bárki, akár a koino-n keresztűl, vagy máshogy”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D137; ✅ ① 2026-12-13: alapértelmezett csak a programmal jött nézet — és a lelet: egy kártya bekapcsolása a koino alapját a paklira állította, javítva; ✅ ② 2026-12-13: a nézetek könyvtára a készüléken — a kártyáról bekapcsolt kód másolata és a saját fájl, bármelyik koinoban; ✅ ③ 2026-12-13: a nyilatkozat a fájl elején (név, felület-változat, kérdések — nélküle nem nézet, és csak a kimondott kérdésre van válasz), a nézet-felület leírása és a minta nézet („📄 Hogyan írj nézetet?”, `nezet leiras` — egy AI-nak bemásolható); ✅ ④ 2026-12-13: a kérdések a beépített nézetekből — a síkidomé (`gyerekek`, ugyanazzal a gyűjtéssel) és a pakli szűrői (`entitasok`: ág, típus, gondolattípus, kategória, pontküszöb), a hiányzót a program kéri el, a kérdés-adat szigorú; ⏸️ ⑤ a világtérkép; ✅ 11. 2026-12-14 (Csaba: *„csak azok legyenek a nézet menüpontban, az alapokon kívűl, amiket, úgy mond begyűjtött a kártyákról”*): a „🧩 Nézetek” ablakban csak a programmal jöttek és a könyvtár — a koino nézet-kártyái a pakliban, a „🧩 Kód” fülükön kapcsolod be őket): a nézetről nincs szavazás (a készüléken fut, csak olvas); a nézetek a készülék KÖNYVTÁRÁBAN élnek — a programmal jöttek, a kártyáról bekapcsolt kód MÁSOLATA, és a saját (akár AI-val írt) fájl —, koinonként bekapcsolhatók, bármelyik koinoban; a kártya polc (a pont az ajánlás jele); a pakli az alap (cselekedni csak a valódi kártyán — NZ6), a síkidom a pakli helyén marad; ⭐ alapértelmezett CSAK a programmal jött nézet lehet (*„Igen, csak azok”*); a világtérkép beépített; ⭐ a kérelmek és a felderítés a nézet igényeihez igazodnak (a világtérképnél terület szerint); a modul soha nem kap hálózatot. ⭐ A nézet-felület nyilvános szerződés (D137 8.): az 1-es változat a 12-16-i újrakezdéssel lesz nyilvános — utána új kérdés jöhet, egy meglévő nem változik (ha mégis: új változat).
🏷 **D138 — a felület egysége: minden opció hamburger menüben, és a koino is kártya** (Csaba, 2026-12-13: *„nem tetszik, hogy a fő tér stílusa elüt a többi nézettől. minden opciónak, hamburger menüben kéne lennie, és a koino-knak is kártyáknak kéne lenniük”* — és: *„igen egy helyen, és a többi javaslatodat is elfogadom.”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D138; ✅ ① 2026-12-14: a „📷 Felderítések” ablak csak a változást rajzolja — a pislantás megszűnt (a futó felderítés sora a helyén frissül, az ⓘ-k maradnak); ✅ ② 2026-12-14: a kártya fejlécének 📅 dátuma (az utolsó tartalmi módosítás, ha nincs, a létrehozás; a szülőhöz mért szín — (A): az áthelyezés és az egyesítés nem számít; a kézikönyv bejegyzéseinek nincs születése, így dátuma sem); ✅ ③ 2026-12-14: a koinó-kártya — az örökölt kártyából, saját ☰-jal (a koino egészének pontjai, a lap koinójához kötöttek szürkék), a törzsben a leírás, rákattintva belépsz, két ablak (Részletek a családfával, Az őrjárat); a tér csak a változott kártyát rajzolja újra; a nyitott ☰ a többi kártya fölött; a pakli a tér alatt nem ír a lapra; ✅ ④ 2026-12-14: a menük szétválasztása — a tér felső sávja megszűnt, a ☰ a helyzet szerint (a téren a készülék pontjai — `felulet/js/terMenu.js`: rendezés egy kis ablakban, új koino, csatlakozás, társak, a program, a program törlése), a fő menüben a koinón belüliek (elöl a 🌐 A tér), a tér a vissza/előre történetben (egy másik koinóba lépve a vissza a térre visz); a kézikönyvben a tér saját ága (`kezikonyv/ter/…` — ÁTNEVEZÉSSEL, a 12-16-i újrakezdés miatt; 310 bejegyzés); a próba lelete: a nem futó őrjárat javasolt portja a tér sorrendjétől függött (`koinokOrjaratai`) — javítva; ✅ ⑤ 2026-12-14: a két rövidítés — az alsó sáv elején a lap koinójának neve (`felulet/js/koinoSavMenu.js`), rákattintva a koino ☰-ja: UGYANAZ a menü, mint a téren a kártyájáé (a pontjai a tér `_menuOpciok`-jából, az ⓘ-i is ugyanazok); amíg egy felderítés fut, a sáv kiírja („📷 felderítés: 45%” — a program becslése: `felderites.js` `futoFelderitesek`, a `/api/csere-allapot`-ban), rákattintva a Felderítések ablak; a kézikönyvben két új rész (`kezikonyv/also-sav/koino`, `…/felderites` — 312 bejegyzés); utána: a testvér-jelző nem lebeg a nyitott ☰ fölött (`koinoKartya.css`); ✅ **a D138 KÉSZ**): egy pont egy helyen, négy szint a saját ☰-jával — a KÉSZÜLÉK (a tér ☰-ja: rendezés, új koino, csatlakozás, társak, a program, a program törlése), egy KOINO egészében (a koinó-kártya ☰-ja: részletek a családfával, új gyermek-koino, bekapcsolódás a gyermek kártyáján, az őrjárat, a felderítések, a törlés a készülékről), a koinón BELÜL (a fő menü + 🌐 A tér), egy ENTITÁS (a kártya ☰-ja); a tér felső sávja megszűnik, a tér az alsó sávval él; a koinó-kártya az örökölt `Kartya`-ból (fejléc + ☰, a számok és az őrjárat jele, a törzsben a leírás; rákattintva belépsz); az alsó sávban a koino neve (→ a koino ☰-ja) és a futó felderítés; ⭐ csak a változás rajzol — a „📷 Felderítések” ablak 5 mp-es teljes cseréje vitte el és tette vissza az ⓘ-ket (a szerdai pislantás); ⭐ a kártya fejlécének 📅 dátuma a prototípusból (piros, ha a szülő azóta változott; zöld, ha utána; ✅ (A): csak a tartalmi módosítás számít). A mag nem változik.
🏷 **D139 — a program frissítése a lapról: a GitHubról, csak ha te nyitod meg** (Csaba, 2026-12-14: *„kéne a frissítésre is egy menüpont.”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D139; ✅ megépítve 2026-12-14 este): az „e-ember jogosultság szerint admin” alapelv (`docs/felulet_terv.md`) első alkalmazása. FR1 (A) a forrás a GitHub (a telepítő sorokéval egy tár — amit egy kártya kínál, az a kártyáról érhető el); FR2 (A) csak a menüpont megnyitásakor kérdez (*„Csak ha megnyitom”*); FR3 (A) ha a frissítés a számítás MAGJÁT is változtatja, kimondva, nem tiltva (*„Igen, figyelmeztetéssel”*): a piros doboz a koinók nevével, a jelölő nélkül a „🔄 Frissítem” letiltva. A tér ☰-jában „🔄 A program frissítése…” (`felulet/js/koinoFrissites.js`), a program `frissitesElonezete`/`frissites` (`koino.js`, `/api/frissites`, `telepit frissites [igen [mag]]`), a letöltés és a bontás új függőség nélkül (`js/telepites/frissitesForrasa.js` — a `.tar.gz` a `zlib`-bel, a tar saját olvasóval, védett utakkal); a csere a D125-é (a visszaút a 🧬 ablakban). ⛔ Lelet: a telefon cseréje után a git-index a régi program fájljait sorolta — a `termux/csere.sh` most igazítja.

🏷 **D140 — a Részletes adatok bővítése** (Csaba, 2026-12-14: *„jelenleg, még a szerkesztőt sem írja ki.”* → *„Mind a hárommal”* —
[`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D140; ✅ megépítve 2026-12-14 éjjel): ① a szerkesztők a profil BECENEVÉVEL
(RA2 — `js/allapot/eemberNeve.js`; a darab nélkül a kulcs), a kézikönyvé a program (RA1 — „a koinoval együtt”), a szülő (hivatkozás) és
az ismert gyerekek, a szerep, az általános javaslat három küszöbe; a javaslatnál a fajta, a lezárás és a határai, az érintettek címe és
változása, részenként a küszöbök, a tudatpontjai; az általános egyezmény élő állása; a két al-ablak (a hozzájárulók lapozva, egy küszöb
eloszlása — RA3) eddig „nincs ilyen végpont” volt; ② „A készülékeden” (őrzöd / átmenetileg / nincs nálad; a méret; az utolsó esemény);
③ a koino-verzió, a programfrissítés és a nézet-kártya saját szakasza. RA4: a tartók számát nem írjuk ki (minden megnyitás DHT-keresés
lenne). ⛔ Lelet: a kézikönyv-bejegyzés küszöbét az ablak a koino általános alapjával mutatta (1 mp a 3 nap helyett).

🏷 **D141 — a beléptetés elakadása: a kérelem-ütközés és a gyors követés** (Csaba, 2026-12-15: *„már majden fél órája próbálják a
kapcsolódást, és a beléptetést … tudunk ezen valahogy gyórsítani?”* → *„Igen, mindkettőt”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md)
D141; ✅ megépítve 2026-12-15 hajnal): a körök az órához igazodnak, így a meghívó és a belépő minden körben egyszerre kért egymástól, és az
ütközés döntése (a két kérelem szövege) mindig ugyanazt hozta — a telefon kiszolgálhatatlan „fejlecek” kérelme mindig megelőzte a laptop
„szelet” kérelmét (a belépés elkérését): végtelen várakozás, nem lassúság. KÜ1: minden kérelem új véletlen sorsot visz (az üzenet végén —
`vonal.js` `kerelemSorsa`, `utkozesDontese`); két sorsos kérelemnél a sors dönt, a régi programú társnál a régi szabály. KÜ2: a gyors
követés (`koino.js` `kovetesKerese`) — ütközés után, a belépő belépésének kérésekor, a meghíváskor és a rekesz találatakor pár másodperc
múlva újra kopog (társanként ötperces ablakonként legfeljebb 3-szor); a régi programú társ mellett is feloldja (aki az imént kért, két
percig nem kér újra); a kézi kérés (`kerelem`, `hozd`, `kereso`, `koinon felker`) ütközés után azonnal újra kér (`keziKeresKopogasa`). Mérve: a követés nélkül a beragadó ütközés 56 mp alatt sem oldódott fel, vele 4 mp alatt.

🏷 **D142 — a kipróbálás apróságai** (Csaba, 2026-12-15: *„a i betü, és a gomb, egybe esik … a létrehozás gombot nézd.”* —
[`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D142; ✅ megépítve 2026-12-15 délután): ① az ⓘ nem kerül akciógombba (a gomb
UTÁN áll — `koinoMagyarazat.js` `akciogombja`; kivétel a menü- és listasorok, a csempék, a vezérlő-gombok sarka), és a mezőktől legalább 10
képpontra (telefonon és laptopon — próba); ② a nézet jele 👁️ (a gondolattípusé 🧩 marad); ③ az őrjárat köre mindenhol 5 perc (a két indító
alapja); ④ a telefon kezdőképernyő-gombja a Termux:Widget-tel (`~/.shortcuts/koino` — a lapot nyitja, vagy elindít; a törlés csak a miénket
viszi; ⚠️ a telefonon még nem próbáltuk). A struktúra szerszám marad (D135 5.); a piros szám a Termux ikonján (a kezdőképernyőn múlik).

🌳 **D143 — a fa-nyelv** (Csaba, 2026-12-15: *„a szülő gyermek kifejezés, a fa struktúrában, nem tetszik … maradnak a fa, erdő
hasonlatoknál?”* → *„Igen, ezekkel”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D143; ✅ megépítve 2026-12-17): a
látható szövegben a gondolatok fáján **tő** (szülő), **hajtás** (gyerek), **szomszéd hajtás / szomszéd** (testvér), **a tövei** (felmenők),
**az ága** (leszármazottak); a koinókon **koino-sarj** (gyermek koino), **a sarj töve** (szülő koino), **erdő** (család, családfa). ✅ **②
(Csaba, 2026-12-17: *„ezeket is át kell nevezni. a következetesség, érthetőség, fontosabb, mint az hogy ne keljen új koino-t kezdeni.
még bőven a fejlesztési fázisban vagyunk.”* → a névjegyzékre: *„Igen, kezdd”*):** a belső nevek, a mag mezői és üzenetei, a protokoll
üzenetei és a megjegyzések is — egy gépi menet, 255 fájl, ≈9900 csere; **új mag-név** `AfDe6Qne…`. A „születés” → **„létrejötte”** (semleges
szó; ahol a fa-szó erőltetett, semleges áll). A névjegyzéken túl: ős → tő, árva → tő nélküli (másutt gazdátlan), örökös → átvevő,
öröklődik → átszáll, nemzedék → szint (a szállításé: változat), a DHT szülő-kosara → tágabb kosár. ⛔ Egyetlen maradék: a tábla
só-címkéje (`'|csalad|'` — rögzített protokoll-bájt, D124 ⑤). Próbák: 1723-ból 1719 zöld (+2 ismert); a 2 `magyarazat` lap-próba a commit előtti változaton is bukik. ⏭️ Az újrakezdés a push után.

📡 **D144 — a meghívás és a routerfajták** (Csaba, 2026-12-17: *„az egyik meghívás nem sikerűlt. 4 óra felé.”* → *„Igen, tervezd
meg”* → *„koncentráljunk a routerfajtákra”*; RF1–RF3: *„mindet elfogadom”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md)
D144; 📝 terv): a laptop a barátok wifije (94.21.217.191) felé egyszer sem nyitott rést — Lea csak mobilnetről jutott be, Éva nem. A
routerfajták térképe (kiosztás: cél-független / cél-függő; szűrés: mindenkit / cím-függő / cím+port-függő; ráadások: kapukérés,
szolgáltatói NAT, IPv6, UDP) és hogy ma mi nyílik. ⭐ A laptop routere RFC 5780-as tükrökkel mérve a legbarátságosabb („full cone”) —
⛔ ezért a „szigorú NAT” egyedül nem magyarázza: a barátok kopogása a laptophoz egyszer sem jutott el (a napló minden bekopogót kiír). Az
ok a terepen mérendő. Lépések: ① a hálózat mérése (+ kopogás-próba), ② kimondás (RF1 (A) 3 kör), ③ kapukérés (RF3 (A) alapból) /
IPv6-os kapu / port-találgatás / továbbító (külön D). ① és ② a D143 ② után.

✉️ **Az elfogyott meghívó kimondva** (2026-12-10 — a terep lelete: Csaba Lea meghívóját Évának is elküldte; *„a programnak kéne kezelnie, az ilyen eseteket is”* — [`fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md) D122 kiegészítés): ha egy már nem élő meghívót más mutat be, a kapu elutasítása megmondja neki (`KESZ`/`CIMEK` + `meghivo: 'elfogyott'`), a belépő sávja és a `tagsag` kimondja („kérj SAJÁT meghívót”); a meghívónál a felhasznált meghívó `masokProbaltak`-ja (őrjárat-sor, `meghivok`, „✉️ Meghívóim”). Utána (12-10): a kopogtatás leáll, ha a meghívó elfogyott; **egy készülék, egy e-ember egy koinoban** — más meghívó csak „Te voltál?” igen után, tagnál nem használódik fel (kimondva). A számítás magja változatlan.
**Az állapot:** **1717 önpróba** (79 próba-fájl; ✅ **a legutóbbi teljes soron 1714 + 2 ismert hiba + 1 bukó** — 2026-12-14 délután, a D138 után (~65 perc, üres gépen: Csaba koinói Csaba kérésére leállítva, egy nappal a tervezett előtt); a bukó a D102 bejáró-próbája volt (`parancssorProba.js`): a lekérdezése csak az első 20 kártyát kérte, és a kézikönyv növekedésével (a bejegyzései a koino 1 pontjával állnak — D129) a C1 kicsúszott belőle — a program jó, a próba a lap legnagyobb oldalát kéri (100), magában zöld; előtte **1671 + 2 ismert hiba + 1 bukó** — a D124 két „valódi régi program” próbája, más család; a bukó a D129 MA9 (B) próba ELVÁRÁSA volt (a koino alap-küszöbei most hetet adnak — javítva, magában zöld) — 2026-12-08 hajnal, a D134 ②c–②d (a lap) után (65 perc, üres gépen: a koinók a sor idejére leállítva); előtte 2026-12-08 éjjel, a D134 ②a–②b után mind zöld 1669 + 2 ismert; előtte 2026-12-07 este, a D134 ① (az ET-2/6) után mind zöld 1668 + 2 ismert; előtte 2026-12-07 délután mind zöld 1665 + 2 ismert, a 12-06/07-i javítások után (a lap csak kattintásra nyílik, a koino ikonja, a párosítás rákérdez, az indítók a más becenevű koinót látják, a 🌟 a készüléké, a határ a felvételkor, a lap a készülék koinojában nyílik — 10b6541; 66 perc, üres gépen: Csaba koinoja és az enyém a sor idejére leállítva); előtte 2026-12-06 délután, a KO22 (A) — a megerősített tartók — után mind zöld 1656 + 2 ismert (65 perc, a teszt-2 folyamatai mellett; a D129 13. és a 📱/💻 ikonok is benne); előtte 2026-12-06 hajnal, a D133 második köre után mind zöld 1652 + 2 ismert (65 perc); előtte 2026-12-05 este, a D133 után mind zöld 1649 + 2 ismert (63 perc); előtte 2026-12-05, a nagy ⓘ-bővítés zárása után 1639 + 2 ismert **+ 1 szeszélyes bukó** (64 perc, a terep mellett): a magyarázat „5 másodpercenként rángatozik” böngészős próbája (`ritkul` hamis — az ismerten terhelés-érzékeny, lent), magában 3/3 zöld; előtte 2026-12-03 hajnal mind zöld 1631 + 2 ismert, a ④ kézi próbájának négy javítása után (64 perc, a terep és Csaba próbamásolata mellett); előtte 2026-12-02 este mind zöld 1627 + 2 ismert, a kézi bejelentés és a ④d1 hézagának javítása után (62 perc, üres gépen); az előző, 2026-12-01 hajnali soron (a D132 ④ után, a terep és Csaba próbamásolata — 7705, őrjárata a 7377-en — mellett) ⚠️ a bukó a parancssor „D111: a megtalált gondolat tartója” próbája volt — a kopogtatott szelet 60 mp alatt nem jött meg (a tartó a kérőt látta); egymagában háromból háromszor zöld, a korábbi három teljes soron is; a D132 az útjához nem nyúlt (a kör két új lépése egy fájl-olvasás és egy bejárás) → időzítési; ⭐ közbeni lelet: **a kézi `kerelem szelet` és `kereso felajanl` az őrjárat első köre előtt a 7373-at jelenti be** a kopogtató témákon (`kapuPortja()` — `kapu.json` nélkül az alapport), és a laptopon ott a terep őrjárata felel („MÁSIK koinoé”) — a próba szereplője így a terepet is megszólítja; ✅ **javítva** (Csaba: „Igen, javítsd”): a kézi parancs `kapu.json` nélkül nem jelentkezik, kimondja (`feljegyzettKapuPort`; +1 próba, 3 rontás — a régi út „1 témán jelentkeztem a DHT-n, a 7373-es porttal”); ⛔ **2026-12-02, a laptop újraindulása után** (a terep folyamatai leálltak — üres gépen): a D130 ④d1 „teljes kör” próbája négyből négyszer bukott a „hirdeti” ponton, a régi kódon is — **a ④d1 hézaga** (a kör KÖZBEN lett segítő kosár nem került a váróba, így a hirdetése 20 percet várt; a terhelt gépen két körre esett szét — `koinon_atvizsgalas.md` 13.), ✅ javítva (`cimjegyzekKor` a kör végén), 3/3 zöld, 1 rontás; a magyarázat „RÉSZLETES ADATOK” böngészős próbája most zöld, de ⛔ **egymagában is szeszélyes, a D132 előtti kódon is** (5bfb5ba: ötből kétszer bukott) — ⏭️ a próba szeszélye kibontandó; ⚠️ terhelés alatt ismerten szeszélyes a magyarázat „5 másodpercenként rángatozik” böngészős próbája (2026-12-03: a felület-csoportban egy ~20 perces időszakban 3× bukott, utána UGYANAZON a kódon 8× zöld — a HEAD-en, a két változtatással külön-külön és együtt is; magában 3/3 zöld), a ⑦b NAT-próba, a csere „CSOMAGVESZTÉS (30%)”, „lezárás 5×” és a D109 (KK4) „keret maradékáig” — magukban zöldek) · 445 fájl / 10082,8 KB (⚠️ CR nélkül mérve —
lásd a 6. szabályt) · 0 npm-csomag · a 10b6541-ig minden fent a GitHubon — push csak Csaba kérésére. ✅ **A telefon friss** (Csaba 2026-10-23-án a felderítés kézi
próbájához és a három javításhoz frissítette — *„működik”*); a parancs lent, *„Ami nyitva maradt"*. A laptopon a próbához három
fa: „Felderítés-próba” (60 gondolat), „Nagy felderítés-próba” és „Harmadik felderítés-próba” (400–400 gondolat, ≤ 8 szint, ≤ 8
testvér) — a scratchpad `felderites_fa.mjs`-ével.

⛔⛔ **SESSION-NYITÁSKOR („nézd át a koino mappát") NE FUTTASS PRÓBÁT** (Csaba, 2026-10-01) — az
átnézés OLVASÁS: a munkakönyvtár, az utolsó commitok, a dokumentáció, a kód. Lásd *A munka módja*.

**Ami ebben a sessionben (2026-10-11 → 10-15) megépült** — az előző blokk szó szerint a [napló](docs/claude_naplo.md)
tetején; a döntések (D101–D104) a [fázis-2 tervben](docs/fejlesztesi_terv_fazis2.md), az elágazások (105–153) az
[alappillérek](docs/alappillerek.md) 5. szakaszában, a mérés (74.) az [eredményekben](meres/eredmenyek.md):
- ✅ **A MARADÉK MODÁLOK — D101 ①–⑥ (5.8) — helyőrző modál már nincs** ([`modalok_atvizsgalas.md`](docs/modalok_atvizsgalas.md)):
  ① az I. csoport (Tudatpontok, kategória/gondolattípus a lapról, Rendezés ág-szűrve, a fő menü — `agHelyzete`,
  `koinoModalok.js`) · ② a bejáró (74. mérés → **D102**: a tartó maga jár be, gyerekszám, a fejléc folytatása; J3: a
  kérelem-sorozat; `biztosElotag`) · ③ a Struktúra · ④ a Síkidom · ⑤ a Keresés helyi alja · ⑥ az értesítés-réteg (a
  postafiók a készüléken). Közben javítva: a küszöb két prototípus-alakja (109.), az össz-pont a nem tartott entitásnál
  (133.), egy importkör a lapon (134.), a csak küldő út a bejelentési helyeken (143.).
- ✅ **D103 — a levél helyett a készülék saját értesítése** (Windows, Mac, Linux, Termux; `KOINO_ERTESITO`; az őrjárat is
  számol — zárt lapnál is jelez).
- ✅ **A telefon + laptop kézi próbája (2026-10-14)** — a telefonon egy második teszt-e-ember (`~/koino-proba`), a laptop
  meghívta. Csaba: *„egész jól működik, ügyes vagy.”* Két kérés és egy lelet lett belőle:
  - ✅ **Az alsó sáv** (148–152.): a fő menü és az infók a prototípus helyén, a lap alján; a csere ideje („🔄 2 perce +3 ·
    ⏭ 0:42” — `csere.json`), és ha egy csere újat hozott, a lap magától frissül. Lelet: a fő menü értesítés-számlálója a
    ⑥ óta 0 volt.
  - ✅ **D104 — a kifutás** (153.): a pont levétele után a készülék még 24 óráig tartja a szeletet — különben a telefon
    lemaradt a laptop későbbi levételéről, és a szerkesztési egyezmény nála életben maradt (a bekötés-próba rontása pontosan ezt hozza
    vissza).
- ⚠️ **A laptop kézi próba-adata** az előző session scratchpadjában (a Temp mappában megmarad):
  `C:\Users\Csabika\AppData\Local\Temp\claude\C--koino-1-1\fd30c1b1-39c4-43a6-a24d-e73684414a0f\scratchpad\bongeszo-adat4`
  („mindent” beállítás; a telefon a `192.168.1.124:7374`-en). Indítás PowerShellben, két ablakban:
  `$env:KOINO_ADAT = '<a mappa>'; node koino.js orjarat 1 7373` és `…; node koino.js felulet 7499` (a felület
  minden indításkor új jelszót ír ki). ⚠️ A teljes próbasor előtt mindkettőt le kell állítani.

#### ⏭️⏭️ A KÖVETKEZŐ SESSION — Csaba választ (a sorrend az övé)

1. ⭐ **⑦ a kereső-réteg** (a D101 utolsó lépése, külön pillér) — 🔍 **ÁTVIZSGÁLVA**
   ([`kereso_reteg_atvizsgalas.md`](docs/kereso_reteg_atvizsgalas.md)): ⭐ a kereső-réteg ugyanaz a mozdulat, mint a
   gyökér-darab (D95/4), csak a kulcs a cím egy SZAVÁNAK lenyomata; a bejegyzés maga a létrehozó esemény (aláírt, a címmel —
   számított, hamisíthatatlan); a darabot a saját tartói tartják és hirdetik (+1 DHT-téma), a szerző a csak küldő úton
   ajánlja fel, a kérdező több tartót kérdez és egyesít. ⛔ Az átnézés (2026-10-15) a 7. szakaszba hozta a K7-et (a
   gyakori szavak) és a K8-at (a 16 bites darab-szám). ✅ **D105 (Csaba: „minden javaslatodat elfogadom … ezt leszámítva”,
   2026-10-15) — a K1–K7 eldőlt** (az átvizsgálás 8. szakasza, elágazás 154.): K1 hash a DHT-n · **K2 (C) minden szó két
   kulcs alatt — az egész szó és az első négy betűje** (a magyar toldalékol: a „park” így találja a „parkban”-t) · K3 két
   ellenőrzött TAG tulajdonos, és nem tag szerző születése egyáltalán nem kerül az indexbe · K4 felajánlás kopogtatással ·
   K5 30 nap, néhány „soros” megújítóval · K6 előbb a 75. mérés · K7 a túl nagy fiók a gondolat lenyomata szerint osztódik,
   a több szavas kérdés a legritkább szóhoz megy. ✅ **D106 (Csaba: „A (C)-t választom”) — a „végtelen” mércéje** (lent, a
   9. szabálynál: *a koino saját határa — a drága helyen kimondott kivétel*), és vele a **K8 KÉSZ**: a gyökér-darab száma
   legfeljebb 144 bit (BigInt; 16-ig bájtra a régi kulcs; elágazás 155.). ✅ **A 75. mérés** (2026-10-16, `keresoMeres.js`):
   a D105 alakja kiállja — a K7 nélkül a gyakori szó fiókja (a címek ~5%-a) egymillió gondolatnál ~31 MB egy készüléken,
   vele ~1,4 MB a legtöbbet tartónál (~0,5 átlagosan), és nem nő a koinoval; a K2 (C) a tőre keresve 91–96%-ban hoz legalább
   10 találatot (az egész szó 47–72%); paraméterek: B = 256, a tartó tagság-gyorsítótára 4096, az első kitöltés (~8,4 MB) a
   háttérben. ✅ **② a szó és az index-darab** (2026-10-16, Csaba: „rendben, mehetünk tovább”): `keresoReteg.js` — a szavak
   (NFC, kisbetű, ékezet-összevonás nélkül), a kulcsok (`e:` egész szó, `p:` az első négy jel; ≤ 32 / cím), a szűrő
   (`cimIllik`), a bejegyzés, az osztódás (K7), a régiók (`k` jel, a gyökértől független helyen); a darab-számítás közös a
   gyökérrel (`cimjegyzek.js`); elágazás 156. ⏭️ **③ a tartás és a hirdetés.** ✅ **K9 — a MÓDOSÍTOTT CÍM** (Csaba: „legyen az (A)”;
   elágazás 157.): a bejegyzés a születés + a címet adó szerkesztési javaslat, a felajánló a tulajdonos, az elfogadást a kérdező ellenőrzi. 🔍 **A ③–④ átvizsgálva** (az
   átvizsgálás 11. szakasza): ⏸️ **Csabánál L1–L4** — L1 külön kereső-tár (puha állapot, ugyanazon a kapun) · L2 a régió
   tartói a cserében egyeztetnek (a gyökér-darab mintája, NYITÁS-jel) · L3 aláírt megújítás (hogy a lejárt bejegyzés ne
   jöjjön vissza a rajból) · L4 a felajánlás a kérelem gépén (`FELAJANLAS`). ✅ **D107** (Csaba: „Az L1–L4 javaslataidat elfogadom, mehet a ③.”): mind (A).
   ✅ **D108** (Csaba, 2026-10-17: „1. igen 2. igen 3. (A)”) — Csaba ötlete, a **FELDERÍTÉS** (egy beállítható ág egyszeri
   pillanatképe: mélység, szélesség, fejléc/törzs, MB-keret; nem frissül, értesítést nem ad — a tudatpont marad a követés
   eszköze), és a **KISZOLGÁLÁSI KERET** (a valódi védelem a kiszolgálónál: közös és társankénti időkeret, elsőbbség, a keret
   fölött „később”). ⭐ **A sorrend (A): előbb a kiszolgálási keret** (átvizsgálás + mérés) **→ a kereső-réteg ③–⑦ → a
   felderítés.** 🔍 **A kiszolgálási keret ÁTVIZSGÁLVA** ([`kiszolgalasi_keret_atvizsgalas.md`](docs/kiszolgalasi_keret_atvizsgalas.md),
   76. mérés — `kiszolgalasMeres.js`): ⭐ a válaszok kicsik és korlátosak (fejlécek ~35–45 KB, egy szelet ~1,6 KB), kivéve a
   törzset (≤ 128 MB / kérés) és a nagy szeletet (≤ 2,1 MB); ⛔ de a SZÁMÍTÁS a tárral nő — minden fejléc-kérelem a teljes
   állapotot újraszámolja (gyorsítótár nélkül), egy „mindent” tartónál 125 000 eseménynél ~1,1 s CPU kérésenként. ✅
   **D109 (Csaba: „minden javaslatodat elfogadom”) — KK1–KK6 mind (A):** KK1 a kép gyorsítótárban (a keret előfeltétele) · KK2 két mérce: bájt és kérésszám, csúszó óra ·
   KK3 a társ: a személy / a tábla-kulcs a kérelemben / a cím · KK4 minden, amit másnak teszek, a kötéseimmel folytatott
   cserét kivéve · KK5 alap: 20 MB + 600 kérés / óra (társ ≤ ¼, idegenek ≤ ½), „mindent”: 100 MB + 3000 · KK6 a „később”:
   `KESZ` + `kesobb` (kompatibilis), a cserénél `KESOBB`. 🚧 **Az építés:** ✅ ① a kép gyorsítótára (a kiszolgáló képe ≤ 60 mp, a fejléc-válasz lusta összefésüléssel — egy kérés
   0,5–0,7 ms a tár méretétől függetlenül; elágazás 161) → ✅ **a KÉRELEM útja a kereten** (②–④ a kérelemre: a könyvelés —
   `kiszolgalasiKeret.js` —, a tábla-kulcs a kérelemben, az ítélet és a könyvelés a kiszolgálónál, `KESZ` + `kesobb`, a
   részleges törzs; elágazás 162) → ✅ **a CSERE a kereten, a kérő, a beállítás — a D109 MEGÉPÜLT** (a nyitás után `KESOBB`,
   a maradék bájtig küldés; a kötés a keretben a RENDSZERES társ — a három legrendszeresebb, ≥ 3 találkozás, ≥ 1 óra; a társ
   kulcsa egy helyen — `keretTarsa`; a kapu `tag`-je csak ellenőrzött tagságnál; a ki nem szolgált kérelem nem csere; a kérő
   a „később”-t mondót kihagyja; `kiszolgalas keret <MB> <kérés>`, az elmúlt óra a `keret.json`-ből; elágazás 163–165 — két
   hibát a bekötés-próba mért meg). ✅ **A kereső-réteg ③ KÉSZ** ([12. szakasz](docs/kereso_reteg_atvizsgalas.md) — az
   építés alakja: a BEJEGYZÉS az egység, nem az esemény): ✅ **③a a kereső-tár** (`keresoTar.js` — a csomag a kapun,
   fiókonként a frissebb, korlátos; a kézi út: `kereso felajanl` / `behoz` / `kivisz`; elágazás 166) → ✅ **③b a régió a
   cserében** (a NYITÁS `kd` jele, a legsekélyebb közös eltérő régió, `BEJEGYZES`, a fogadó helye és kapuja; elágazás 167) →
   ✅ **③c a hirdetés és a raj** (a régió témája, a régió-társak a DHT-ról a kör céljai közé, a régió a rajban; elágazás
   168). ✅ **D110 — a K10 (A2)** (Csaba, 2026-10-18: „rendben. elfogadom a javaslatodat” → „(A2) Medián”): a gyökér-darab és
   a kereső-régió mélysége legalább a friss társak bemondott mélységének alsó mediánja − 1 (≥ 2 társ, csak mélyebbre, egy nap
   után elévül; a K10 (A) „csak amíg kevés” feltétele elmaradt — egy hosszan offline készüléket beragasztott volna);
   `melysegTanulas.js`, elágazás 169. 🚧 **A ④** ([13. szakasz](docs/kereso_reteg_atvizsgalas.md)): ✅ **④a az aláírt
   megújítás és a lejárat** (`keresoMegujitas.js` — a tulajdonos személyes aláírása, a gondolat minden fiók-bejegyzésére
   egy; a lejárat bárkinél ugyanaz, a lejárt nem kerül be és nem megy tovább; a soros 20. / 25. nap; elágazás 170) → ✅ **④b a
   tagság** (csak ellenőrzött tag-szerzők az indexben; a függő nem megy tovább, a korlát tizedéig, előbb esik ki; a csere
   tagsági köre és a kézi út kísérői hozzák a tagságot; elágazás 171) → ✅ **④c a felajánlás** (a kérelem `felajanlas` fajtája,
   a tartó kimondja az osztódást; a felajánló régiónként, közvetlenül / automatikusan az őrjáratban / fájlban; elágazás 172) —
   **a ④ kész** → ✅ **⑤ a kérdés** (`kereses.js`: a leghosszabb szótól, a szóeleje-fiók, az osztódottból minta; a kérelem
   `kereses` fajtája; a kérdező maga ellenőriz — a tagságot is —, a találat az átmeneti tárba; `kereso keres "<kérdés>"`;
   elágazás 173; a ⑥ halványulás a ④a-val kész) → ✅ **⑦ a Keresés ablaka a hálózati találatokkal** (a felület a háttérben
   kérdez, a találat az átmeneti tárból a helyi listában; a NAT mögötti tartóhoz a kérdés függő kérelem — az őrjárat viszi,
   a lap figyel; elágazás 174) — **a kereső-réteg megépült**. ⏸️ **K11 Csabánál** ([16. szakasz](docs/kereso_reteg_atvizsgalas.md)):
   a megtalált gondolat TARTÓI → ✅ **D111** (Csaba: „(A) Tartó-tipp”): a kereső tartó a felajánló KÉSZÜLÉKÉT (a kérelem
   ellenőrzött tábla-kulcsát) a gondolat mellé jegyzi, a találat ≤ 2 tippet ad (cím nélkül), a kérdező függő kérelme a tipp
   készülékének kopogtató témáján jelentkezik (elágazás 175). 🔍 **A FELDERÍTÉS ÁTVIZSGÁLVA**
   ([`felderites_atvizsgalas.md`](docs/felderites_atvizsgalas.md), **77. mérés** — `bejaroMeres.js --felderites`): a felderítés
   egy háttérben futó, rögzített Struktúra; egy friss készüléken a mai menettel K = 200 fejléce 2,5–4,3 óra, a törzse még
   ~1–1,5 óra (~145 különböző készülék), „mindent” tartóval percek; ⛔ lelet: a fájl-tár nem korlátos (a nem vállalt törzs
   örökre marad — a lapnál is); ⛔ a 74. mérés javítva (a G és a H kettőzött csomópontokat számolt — a G oldala 38–40 perc a
   29–34 helyett; a D102 döntései állnak). ✅ **D112** (Csaba: F1–F6 mind (A)): összesen K legjobb-először · előbb a
   fájl-tár kerete, aztán a rögzítés az átmeneti tárban · K = 200, csak fejléc, 20 MB, 4 kérés/kör · a kártya menüjéből +
   a fő menü listája. 🚧 **Az építés:** ✅ ① **a fájl-tár kerete** (a nem vállalt törzs átmeneti: ≤ 50 MB, a legrégebben
   érintett megy; `fajlTarTakaritasa`, `tomorit`; elágazás 176) → ✅ ② **a rögzítés** (az átmeneti tárban, saját kerettel;
   a bemondott össz-pontok is megmaradnak; elágazás 177) → ✅ ③ **a jegyzék és az ütemező** (`felderites.js`, az őrjárat
   `felderitesKor`-e, háttér-kérések, `felderites` parancs; elágazás 178) → ✅ ④ **a törzs-fázis** (a fejlécek után a
   szöveg-darab és a fájlok, rögzítve, a fájl-tárban védve; elágazás 179) → ✅ ⑤ **a felület** (a kártya menüjében „📷
   Felderítés…”, a fő menüben a „Felderítések” ablak, a kártyán „📷”; böngészőben végigjárva — két lelet javítva; elágazás
   180) — ⭐ **A FELDERÍTÉS (D108/D112) MEGÉPÜLT.** ✅ **D113** (Csaba, 2026-10-19: „(A) 256”) — a D106 másik
   következménye, **a tagsági lánc korlátja 64 → 256**: a 78. mérés szerint a korlát a LEGMÉLYEBB tagnál dönt, nem az
   átlagnál (a „~10^29–10^30” az átlag volt) — véletlen meghívónál a legmélyebb tag a 64-et ~1,3·10^11 tagnál elérte volna,
   a 256-ot a koino saját határáig sem éri el; a tagsági kísérők egy szerzőé egészben, ≤ 1024 esemény / 4 MB (elágazás 182).
   ⏭️ **Csaba (2026-10-19): a következők — a UDP-s több forrás, a kopogás saját üteme.** 🔍 **A UDP-s több forrás
   ÁTVIZSGÁLVA** ([`udp_tobb_forras_atvizsgalas.md`](docs/udp_tobb_forras_atvizsgalas.md), **79. mérés**): ⛔ a mai élő úton
   két egyidejű munka ugyanarra a fájlra minden szeletet kétszer hoz (×1,0 a közös munka ×1,6-ja helyett), és a lezárásért
   versenyez. ✅ **D114** (Csaba: T2 „(B) Aktívan, korlátosan”) — **a UDP-s több forrás MEGÉPÜLT**: a közös munka-jegyzék
   lenyomatonként (a randevú és a kérelem törzse; itt áll a „3 egyidejű átvitel”), a befejezetlen fájlok további tartói a kör
   céljai közé (≤ 2 / kör, ≤ 3 / fájl), a rossz szelet tanulsága és a türelem a forrásokból a UDP-n, a birtoklás jegyzete a
   tábla-aláíróval, korlátosan (elágazás 183); ⛔ közben javítva: a fájl-randevú a kiszolgálási kereten (eddig csak a csere
   könyvelődött — D109 KK4; elágazás 184). ✅ **D115 — a kopogás saját üteme** (a 41. mérés (a)-ja; **80. mérés**,
   `korUtemMeres.js`): a tábla, a címjegyzék és a házimunka HÁTTÉR-munka (egyszerre egy, a kör nem várja meg), és a
   fordulón legfeljebb 3 mp-cel túlcsúszott kör után a következő azonnal indul — 8 fordulóból 0 kimaradt (előtte 1, mindig az
   induló körben, amikor az új címét írja a táblára; elágazás 185). ✅ **D116 — a felderítetlen rész** (Csaba, 2026-10-22, a
   felderítés kézi próbája előtt: „(B) Gyerekszám + össz-darab”; **81. mérés**, `darabMeres.js`): a részfa-fa három összeget visz
   ([pont, darab, gyerek]), a fejléc az alatta lévők számát is hozza (a gyökér köti, a szúrópróba a darab és a gyerek szerint is
   vesz mintát — a mély kérés +9–12%), és a felület egy segédből mondja ki, mi maradt felderítetlen (a kártyán „▾+N”, a
   testvér-jelző alatt, a Struktúrában, a Síkidomban, a Felderítések ablakában — böngészőben végigjárva egy ideiglenes „alap”
   készülékkel, 2026-10-23); közben javítva: a minták születése nem kerül a tárba (elágazás 186–187). ⛔ **Csaba lelete
   (2026-10-23):** a telefon „felderítés nélkül” az egész koinot (475) áthozta — a lapos (ágazati) lista bejárója a TELJES sor
   biztosságáig kért és percenként újrakérdezett; javítva: a bejáró csak addig kér, amit a nézet mutat (az oldal vége, a
   Struktúra kerete, a felderítés K-ja — elágazás 188). ✅ **D117** (Csaba: „(B) Az első 200-at”): a Struktúra magától csak az
   első 200-ig kér (mint egy alapbeállítású felderítés), a többit a „+N” jelek mutatják és a felderítés hozza (elágazás 189).
   ✅ Csaba próbája után (2026-10-23): a kártyán MINDIG a leszármazottak (▾) és a testvérek (↔) ismert száma, a hiány halványan
   mellette; az alsó sáv a kérelemmel jött tudás után is frissül (a csere-állapot `tudas` változata — elágazás 190). ✅ És
   (2026-10-23): az alsó sáv semmit nem takar (a valódi magassága — telefonon több sorba törik), a Tudatpontok lista
   lapozva („További”), az alsó sávon a még nem ismert entitások („🔭 N”) — elágazás 191. Csaba kérdésére: az össz-pont a TÉNYLEGES (a tartó bemondása), nem a helyben ismertek összege; a
   teljes szerkezet minden készüléken a 9. szabályba ütközne. ⏸️ Az IPv6 Csabánál (a kérdése:
   „miért kell?” — a válasz: nem kell, egy második út a két mobilnet közé, aminek az értéke a terepen derülne ki).
   ⭐⭐ **A KÖVETKEZŐ PILLÉR: A KÖLTÖZÉS** (Csaba, 2026-10-23: *„akkor legyen a kőltözés, de mielött elkezdjük beszéljük át,
   alapossan”*) — 🔍 **ÁTVIZSGÁLVA** ([`koltozes_atvizsgalas.md`](docs/koltozes_atvizsgalas.md)): a forráskód-kormányzás 4.
   lépcsője (a D9 önfrissítése helyett), és a D66 óta a súlypontja. ✅ **D118** (Csaba, 2026-10-24: *„mind a hatot
   elfogadom”*): **a múlt közös, a jelenlét személyes** — az új koino a szülőjére épül (a szülő múltja a vágásig, átírás
   nélkül, az entitások a régi nevükön), súlyt csak a költöző hoz (egy beköltözés-aláírással), a lezárt döntés múlt, a
   nyitott a költözőkkel folytatódik, a tagság és a 2. lépcső a vágáskor öröklődik, a zártság is; **a szabályok a koino
   születésében, a koino neve a születés lenyomata**; a költözés két esemény (ki- és beköltözés — a kiköltözés a pénz
   kivezetésének helye). ⛔ **LELET (mérve, 2026-10-24):** a koino neve ma szabad szöveg, és egy kívülálló EGYETLEN azonos
   nevű `KoinoLetrehozas`-szal (a cserén is) az alapító — és így minden tag — döntéseit „nem ellenőrizhetővé” tette (az
   állapot az utolsó, a tagság az első születést veszi; élő koino ma nincs) — a D118/2 zárja. ⏸️ **Csabánál KZ1–KZ5** (a
   paraméterek besorolása · ki hozhat létre gyermeket · ha a hozott pontok nem férnek · a hibajavítás, ami eredményt
   változtat · a protokoll-törés). ✅ **KZ1–KZ5** (Csaba: *„miden javaslatodat elfogadom, kezdheted az elsővel”*) — mind az
   ajánlás szerint. ✅ **①a a koino neve a születés lenyomata** (2026-10-24, elágazás 193): az új alakú születés koino-mezője
   üres, minden más esemény a születés azonosítóját viszi; a kód koino-hasonlításai egy segédet hívnak (`esemenyKoinoja`), a
   születést EGY szabály választja (`koinoSzuleteseListabol`); a kapu elveti a lenyomat-nevet mondó születést; a
   `KOINO_AZONOSITO` helyi becenév (`becenevek.json`), a mappa a koino neve; `koino` (új alakban; argumentum nélkül a név),
   `csatlakoz <név>` (a belépés ELŐTT — a belépés a koino nevére szól), a `behoz` egyértelmű fájlnál csatlakozik. ✅ **①b a
   szabályok a születésben** (2026-10-24, elágazás 194): a keret, a kategória-korlát, a tanúsítás-szám, a felhatalmazás
   alapértéke és a küszöbök alapértékei a születés `szabalyok` mezőjében (`koinoSzabalyok.js` — a kapu csak ismert kulcsot,
   a határon belüli egészet enged; a keret ≤ a mai 10 000); ⭐ a program az új születésbe MINDET kiírja (+206 B), és ⛔ az
   `ALAP_SZABALYOK` SOHA nem változik (csak a régi alakú és a még meg nem érkezett születésé — különben a régi koino két
   programon kettéhasad: a 15. mérés megismételve); a számítás mindenütt a koino számával (a mérés egy helyet talált, ahol
   még nem: a keret második vizsgálata); `koino "<név>" … tudatpontKeret=500 elfogadasiKuszob=66`. ⛔ A meghívó-szám NEM
   szabály — a modell része, rögzítve 1 (Csaba: *„igen, maradjon 1 egyenlőre”*). ✅ **②a a gyermek születése** (2026-10-24,
   elágazás 195 — `koinoLanc.js`; az építési alak az átvizsgálás 8. szakaszában): a születés `szulo` + `szuloTagsag` (a
   létrehozó tagsági lánca a szülőben, a szülő születése NÉLKÜL — különben egymásba ágyazva minden őst hozná); a kapu a
   szülő születésével együtt ellenőriz (KZ2, zárt szülőnek csak zárt gyermeke), a születések lánca a gyökértől utazik (a
   születés-szelet, a kézi út; a fájl koinoja a lánc legfiatalabbja); `koino "<név>" … szulo=<szülő>` — a szülő szabályait
   és zártságát örökli, és ⭐ a születés a létrehozó szülőbeli LÁNCÁT folytatja (egy új 1-es sorszám elágazásnak látszana).
   ✅ **②b a kapu koino-szabálya** (elágazás 196): az ős vágás előtti eseményei a gyermek tárában és cseréjében — a
   létrehozóé a lánc-pont, mindenki másé az óra szerint; EGY segéd (`koinohozTartozik`) a `beolvasztas`-ban és a szelet
   halmazában. ⚠️ A számítás a múltat még NEM veszi figyelembe; az átmeneti tár, a lánc-ellenőrzés, az észlelő a név
   szerint szűr (az ⑤). ✅ **KZ6** (Csaba: *„elfogadom a javaslataidat, mehetünk tovább”*): a nem költöző nyitott szerkesztési vagy általános javaslata
   nem folytatódik. ✅ **③ a két réteg a számításban** (elágazás 197 — `ketReteg.js` `koinoKepe`: a parancssor, a pakli és a
   művelet ugyanazt hívja): a múlt nemzedékenként, az ős szabályaival, a vágáskor — a lezárt döntések rögzítve
   (`rogzitettek`); a jelenben a szerkezet mindenkié, a súly csak a költözőké, a lánc-pontjukig, nemzedékenként
   (`jelenbenSzamit`); ⭐ a létrehozó a születésével költözik. 83. mérés: a gyermek első képe ~1,6× a szülő nélküliének, a
   gyorsítótárral kisebb. ✅ **④a a ki- és a beköltözés eseménye** (elágazás 198; az alak az átvizsgálás 10. szakaszában):
   `Kikoltozes` a szülőben, `Bekoltozes` a gyermekben (a szülőbeli láncot a vágás előtti utolsó esemény után folytatja, a
   vágáskori tagsági bizonyítékkal; `elhagy` — KZ3 (A)); a kapu a koino és a szülő születésével ellenőriz (a csomagban utazót
   is — különben egy hamis beköltözés ingyen tagságot adna); a beköltözés tagsági horgony (D118/3); a kép a beköltözésekből
   tudja, ki költözött. ✅ **④b a `koltozes` parancs** (elágazás 199; 82. mérés: a beköltözés ~1 KB tagsági lépésenként, a
   születés-lánc ~0,8 KB nemzedékenként): `koltozes <gyermek> [elhagy=<az>,…] [fájl]` — a kiköltözés a szülőben, az első
   kitöltés (a láncom a lánc-pontig és a hozott szeleteim múltja), a beköltözés a gyermekben, a kézi út; ⭐ a létrehozó is
   (a `koino … szulo=` a hozott múltját is viszi). Két készüléken mérve: a csere után a másik készülék a beköltöző súlyával
   számol. ✅ **④c a 2. lépcső öröklése** (elágazás 200): a beköltözött és a létrehozó tanúsíthat-e / 2. lépcsős-e kérdése a
   szülőben folytatódik (a szülőbeli horgonyára, a szülő szabályaival, a vágáskori állapot); ⛔ a gyermek születése nem
   alapító kör (4.2 — eddig a létrehozó a születéssel tanúsíthatott és 2. lépcsős lett). ✅ **⑤a a vállalás, a kereső-réteg
   és az átmeneti tár a hozott entitásokra** (elágazás 201): a beköltöző tartja a hozott gondolatait (eddig „nem tartod”), a
   hozott gondolat kereső-bejegyzése a gyermekben elfogadott (eddig „más koino eseménye”), az átmeneti tár megtartja az ős
   eseményét. ✅ **⑤b a szerző LÁNCA a koinoban** (elágazás 202 — `koinoLanc.js` `lancbanVan` / `lancNezete`, egy szabály a
   lánc-végnek — `esemenyTar.js` `ujSajatHelye`, a művelet és az író —, a lánc-gyökérnek, a koino képének és a
   lánc-ellenőrzésnek): három mért lelet zárult — a költöző gyermekbeli eseményének nem volt lánc-gyökere; a hazug bemondása
   csak jelzés volt (a jelenből kizárt esemény hézagnak látszott — most ismert sorszám); ⛔⛔ a nem költöző gyermekbeli
   gondolata eltűnt, amikor a szülőbeli múltja megérkezett (most a láncon kívüli ős-esemény külön lánc-ág, és a gyermekbeli
   lánca 1-ről indul); a `koltozes` a kiköltözés ELŐTT elutasítja, aki a gyermekben már nem költözőként él. ✅ **⑥ a
   felület** (elágazás 203): a tér kártyáján a családfa (↑ a szülő, ↓ a gyermekek, a költözéseim — ⛔ lelet: a tér a
   beköltözést nem vette horgonynak), a fő menüben a „🧳 Költözés…” ablak (a gyermekek, a kerete, a hozott pontok, az
   elhagyás KZ3-ra élő összeggel, megerősítés); a parancs és a lap ugyanazt hívja (`koltozesVegrehajtasa`, `GET`/`POST
   /api/koltozes`); böngészőben végigjárva. ⭐⭐ **A KÖLTÖZÉS (D118) MEGÉPÜLT.** ✅ **Csaba kézi próbája (2026-10-25,
   laptop + telefon — az átvizsgálás 13. szakasza):** a telefon a lapján költözött egy zárt, 120-as keretű gyermekbe
   (elhagyással), és a laptop gyermek-képe a súlyával számol — ⚠️ négy lelet: (1) két úton (helyi + a router nyilvános
   címe) két csere ugyanazzal a társsal, összeakadt üzenetek · (2) a gyermek nem fedezhető fel (a nevét be kell gépelni;
   csatlakozás / társ / kézi csere csak parancs) · (3) ⛔⛔ egy készülék két koinoja: a két őrjárat a társat keresi, a
   másik koino portján megáll — a gyermek magától nem cserél · (4) a zárt gyermekbe költözés utáni első csere félig visz (a
   kapu a csere elején ítél a tagságról) — ✅ javítva (a költöző a TAGSAG körben a beköltözését mutatja fel). ✅ Csaba
   döntése: a 2.-re (A)+(B) (a lap tudja a csatlakozást és a társ felvételét; a szülő cseréje hozza a gyermekek hírét), a
   3.-ra (B) egy őrjárat a közös ősből származó koinoknak (a független koinok külön maradnak — köztük a „MÁSIK koino”
   megállást a gyors javítás zárja). ✅ Az 1. helyben mérve (nem jön elő — a terepen mérendő; a javítás iránya a családi őrjáratban). ✅ **D119**
   (Csaba — [`csaladi_orjarat_atvizsgalas.md`](docs/csaladi_orjarat_atvizsgalas.md)): **a családi őrjárat** (CS1 a közös
   gyökér · CS2 (A) egy társsal egy munka, a közös koinok sorban · CS4 (A) családonként egy őrjárat · CS5 (A) két külön
   indítás) és ⭐ **a koino-verzió kártya** (CS3 — Csaba ötlete: minden gyermek a szülőben egy koino-verzió entitással születik
   — a `kormanyzas.md` 2. szintje —, a feltöltő a fő menü űrlapjával hozza létre, pontot rendel hozzá, a „Kód” fülén a teljes
   program, a gyermek születése a kód lenyomatát is megnevezi, a lap kimondja, ha a készülék más verziót futtat). Az
   építési sor (az átvizsgálás 9. szakasza): ① a koino-verzió kártya → ② a koino-példány → ③ a családi csere → ④ a kör a
   családra + egy munka társanként → ⑤ a független családok → ⑥ a lap (csatlakozás, társ) → ⑦ terepi próba. ✅ A 84. mérés
   (a kód-csomag: 331 fájl / 6,4 MB, a jegyzék 28,5 KB) és ✅ **az ①a** (az átvizsgálás 10. szakasza, elágazás 205): a
   kód-csomag (`kodCsomag.js` — a futó program fájljai sorvég nélkül, tartalom-címzetten; a jegyzék lenyomata a kód neve), a
   gyermek születésének `program`-ja, a koino-verzió kártya a szülőben (a gyermek aláírt születését magába ágyazza — a kapu
   a szülő születésével ellenőrzi; előbb a születés, aztán a kártya), a `koinoverzio` parancs (a `koino … szulo=` is ezt
   hívja; a szabad pontot előre nézi), a `koino` kimondja a programot és a más verziót, és a „Költözés…” a gyermeket a
   kártyából is látja — a költözés a tárát a kártyából nyitja meg (csak a költözés, nem minden kártya). ✅ **D119/A** (Csaba,
   a teljes sor lelete után: *„(A) Nem költözik”*): a kártyára tett pont a szülő ügye — a program a beköltözés és (új) a
   gyermek születésének `elhagy`-ába írja (KZ3 alakban, aláírva), és az elhagyott, de látott pont tudás (a D14 ítél — nincs
   szellem a gyermekben; elágazás 206). ✅ **Az ①b** (az átvizsgálás 11. szakasza, elágazás 207): a kód a fájl-igényben (a
   jegyzék, utána a fájljai — a kártya vállalása a kódjára is vállalás), a törzs-kérelem a teljes kóddal, ⛔ az elvárás-őr (a
   kérő egy hosszú törzsből csak a saját tudása szerint várt fájlokat hozza); a kapun `/api/koinoverzio` (GET/POST), `/api/kod`,
   `/api/program`, a tér a kártyákról; a lap: `felulet/js/koinoVerzio.js` (a kártya a gondolat-kártyával + „🧬 koino-verzió”
   jel + „Leírás” / „🧬 Kód” fül, a fő menüben „🧬 Új koino-verzió (gyermek)…”, az alsó sávon „⚠ más programverzió”);
   böngészőben végigjárva. ⭐ **Az ① KÉSZ.** ✅ **A ② a koino-példány** (az átvizsgálás 12. szakasza, elágazás 208): a
   `koino.js` koino-szintű része egy gyárban (`koinoPeldany(KOINO)` — a törzse NINCS behúzva, gépies átalakítás), a parancsok
   a fő példány 132 nevén futnak, a tárak egyszeri nyitása (`koinoTaraEgyszer`) készülék-szintű. ✅ **A ③ a családi csere**
   (2026-10-26 — az átvizsgálás 13. szakasza, elágazás 209–211, **85. mérés**): a `NYITAS` `cs` jele a család többi koinoja, a
   két fél ugyanazt a közös listát számolja, a közös koinok ugyanabban a munkában mennek le (koinonként új kézfogás —
   `UTOLAGOS_KEZFOGAS_IDO`), a „MÁSIK koino”-ra nyitott csere is a családot cseréli, a más koinonak szóló kérelem a példányához
   kerül (`atadas`); a postaláda és az őrjárat a családot nyitja meg (`csaladMegnyitasa`, `csaladMunkaKeszito`). Közben: a
   randevú vége kimondva (`FAJLVEGE` — a kiszolgáló nem várja ki a 10–20 mp-es tétlenségi órát), és ⛔ két rejtett szállítási
   hiba (az üzenetsor az első `await` előtt; a nyitott kapcsolat csak a `k`-t vivő, bájtra azonos ismétlést nyugtázza). A 85.
   mérés: a „nincs újdonság” családi csere koinonként ~2,2 KB / ~200 ms. A mérés lelete (a nem vállaló a kártyák teljes kódját
   — 6,5 MB — elhozta) → ✅ **D120 a törzs-határ** (Csaba ötlete és döntése, 2026-10-29: *„elemenként. amihez tudatpontot
   rendelt az természetessen tárólja teljessen.”* — [`torzs_hatar_atvizsgalas.md`](docs/torzs_hatar_atvizsgalas.md), elágazás
   212–213, **86. mérés**): böngészés közben a nem vállalt entitás törzséből elemenként csak a határ (1 MB, helyi) alatti jön
   magától — a szöveg mindig, a kártya kód-csomagja egy elem; a hivatkozás a törzs méretét is mondja (`torzs`); a letöltő az
   első szeletnél megáll; a nagyobbat a lap a helyén kérhetőként mutatja (a kártyán „📦 méret”, a nagy kép és a kód helyén
   gomb), a `torzs` parancs és a `/api/torzs` kéri, a következő csere hozza; a nem vállaló a kódból csak a jegyzéket hozza
   (29,5 KB). Közben javítva: a letöltő korai kilépése kimondja a `KESZ`-t (különben a következő fájlok a tétlenségi óráig
   vártak). ✅ **④ a kör a családra** (2026-10-29 — az átvizsgálás 14. szakasza, elágazás 214–216): a kör céljai a család minden
   példányából (a raj, a fájl-források, a függő kérelmek, a továbbítások, a kopogtatók — `korCeljaim`), egy társnak egy munka,
   minden példány a saját munka-állapotával (`csaladAllapota`); a háztartás koinonként (`orjaratHazimunkaja`); a kiszolgálási
   keret és a „később” a családban egy — ⛔ mért hiba: a közös keret határát eleinte a kérdező családtag beállítása szabta meg (a
   gyermek kiinduló kerete felülírta volna a szülő szűk keretét), most a fő koinoé (`csaladFo`); a D99 a közös koinok mindegyikére
   (`csaladCsereKihagyhato`); a munka előtti külön kérelem-választás fölösleges volt (a rontás mérte), kivéve. ✅ **⑤ a független
   családok** (2026-10-30 → 10-31 — az átvizsgálás 15. szakasza, elágazás 217–219): ✅ ⑤a a másik család kapuja nem elérés (a
   családi munka kimondja — `masutt` —, a kapu nem veszi elértnek, és a társ következő címét hívja); ⛔ ⑤b mérve: két egyszerre
   induló folyamat (a két család postaládája egy friss készüléken) két tábla-kulcsot írt — a készülék két társnak látszott; a
   létrehozás most kizárólagos (`irHaNincs`); ✅ **D119/B — az ⑤c** (Csaba, 2026-10-31: *„elfogadom a javaslatodat, mehetünk
   tovább.”*): **a kötés-jegyzék családonként külön** (`kotesek/<a család gyökere>.json` — a közös 3/5-ös jegyzékben két család
   3 + 3 társa egymást szorította ki, senki nem lett rendszeres; külön fájl, mert a két őrjárat egyszerre írna), és **a tábla
   rekesze is a családé** (a só része); a régi közös `kotesek.json` az első író családé (`kotesek-regi.json`), a friss és az
   induló címek készülék-szintűek maradtak (a terepen mérendő). ✅ **⑥ a lap** (2026-10-31 — az átvizsgálás 16. szakasza, elágazás
   220): ⛔ mérve, a futó őrjárat a családját csak induláskor nyitotta meg (a lapról született gyermek, egy költözés vagy egy
   csatlakozás után a gyermek újraindításig nem cserélt) — most körönként újranyitja (`csaladUjKoinoi`; a postaláda percenként),
   és a köre a család minden koinojának feljegyzésébe kerül; a tér (a lap és a `ter`) koinonként mondja, fut-e az őrjárata, és ha
   nem, a család EGY indító parancsát (CS4 (A) — `koinokOrjaratai`, `orjaratInditoParancsa`; a lapon másoló gombbal); a tér sávján
   „🔗 Csatlakozás egy koinohoz…” és „🤝 Társak…” (`felulet/js/koinoCsatlakozas.js`), a kártyáról ismert gyermeknél
   „Csatlakozom…” — a parancs és a lap ugyanazt hívja (`koinoCsatlakozas`, `tarsFelvetele`, `tarsLevetele`; `csatlakoz <név>
   becenev=<b>` a lap alakja). ⚠️ A D118/3 (4.6) kimondva: a csatlakozott nem költöző a gyermekben nem tag (a zárt gyermek tartalmát
   nem kapja — mérve), a lap a költözésre mutat. ✅ **D119/C — a felület kötése** (az FL1; Csaba, 2026-10-31: *„rendben, elfogadom
   a javaslatodat, mehetünk tovább”* — a (B); az átvizsgálás 17. szakasza, elágazás 221): a felület kezelője a belépett koino
   PÉLDÁNYÁVAL fut (`koinoPeldanyEgyszer` — a fő, a család és a felület ugyanazt kapja), így minden koinoban teljesen dolgozik
   (elkéri a hiányzót — a koino családjának őrjárata hozza —, felderít, költöztet); ⛔ mérve: eddig egy másik koinoban a lap semmit
   nem kért el, és a nem látott pontú gondolatot el is felejtette (a nézet tartott szeletek nélkül). ✅ **A ⑦ a terepi próba** (2026-11-01, laptop + telefon egy wifin — az átvizsgálás 18.
   szakasza; a frissítés után mindkét irány: a gondolat és a pontja a gyermekben átér): ✅ a telefon a LAPJÁN csatlakozott, a laptop a lapjáról hozta létre a gyermeket (a futó családi őrjárat
   újraindítás nélkül felvette), a telefon a lapján költözött, és a laptop gyermek-képe a telefon súlyával számol; a telefon
   címváltását (.124 → .144) a kötés követte; a 10-25-i 1. lelet (két úton két csere) nem jött elő. ⛔ Két lelet, javítva
   (elágazás 222–223): **az ÜTKÖZÉS** (egy munkában mindkét fél a másiktól kért, és mindkettő a tétlenségi óráig várt — fél órán
   át; most a kisebbik kérelem megy elöl, a másik kérő kiszolgálja — `vonal.js` `kerelemUtkozes`) és **a kérelem célja nem
   követte a címváltást** (most a kötés szerint is illik — `fuggoKerelmek.js` `kotesIlleszto`; a kötések a célok közt). ⭐ Csaba a ⑦ után: a D30 marad, a Termux marad —
   **egy bemásolt sor** elég (`termux/`, elágazás 224). 🔍 **A meghívás a lapon ÁTVIZSGÁLVA**
   ([`meghivas_atvizsgalas.md`](docs/meghivas_atvizsgalas.md)): két ember, két gomb, egy összevetett kód — a meghívó szöveg
   (a koino neve, a meghívó címei és tábla-aláírója), a belépő beilleszti (csatlakozás, társ, belépés magától), a meghívó lapján
   „👋 Belépők” egy 6 jeles ellenőrző kóddal; ✅ **D121** (Csaba: *„minden javaslatodat, elfogadom, mehetünk tovább.”* — MH1–MH6
   mind (A)). ✅ **Az építés:** ① a meghívó szöveg és az ellenőrző kód (`js/csere/meghivo.js`; elágazás 225) → ② a belépő útja és a
   meghívó oldala — a program és a lap végpontjai (`meghivoElfogadasa`, `belepokJegyzeke` — a zárt kapu feljegyzéséből, ≤ 256;
   `meghivasVegrehajtasa` a kóddal is; `csatlakoz <meghívó>`, `meghivo`, `belepok`, `meghiv <kód>`; elágazás 226) → ③ a
   jelentkezés két hálózat között (cél nélküli kérelem a meghívó készülékének kopogtatójával) → ④ az értesítés az új belépőről →
   ⑤ a lap (böngészőben végigjárva; elágazás 228) → ✅ ⑥ terep (2026-11-02, Csaba: a telefonon MINDENT törölt — a Node-ot is —, és egy bemásolt sorral
   telepített; a laptop új koinojába („Meghívás próba”) a lapon csatlakozott, a laptop a lapon meghívta: tag lett). ⛔ Két lap-lelet,
   javítva (elágazás 229): a tér nem frissült magától (a csatlakozás pillanatának képe maradt — „nem fut őrjárata”, „nem ismerem a
   születését”) → 15 mp-enként, amíg látszik; és a javasolt őrjárat-parancs a telefonon `node koino.js …` volt → az indító
   mellett (`KOINO_INDITO`) `koino orjarat …`. ⏸️ Hiány: gyökér-koino a lapról nem hozható létre (csak `koino "<név>"`).
   ✅ **D122 — a meghívó kulcs** (Csaba, 2026-11-03: *„nem tetszik, hogy a meghívott kéri a meghívót”* → *„minden javaslatodat
   elfogadom … nézzen ki úgy mint a prototipusban van”*; a fázis-2 terv D122, az átvizsgálás 8., elágazás 230): a meghívó egy
   TITKOT hordoz, a belépő az első cserében bizonyítja (HMAC — a kapu személy-körében), és a meghívó gépe MAGÁTÓL meghív (a
   nyilatkozattal); EGY üzenet (a telepítő sor a meghívóval — `indit.sh` elfogadja), egy hónap, egyszer, visszavonható; a kódos út
   és a „Belépők” megszűnt; a lap a prototípus „Meghívóim” ablaka (bájtra) és egy profil-űrlap (a regisztrációé — az első
   megnyitáskor); a meghívás a meghívott saját profilját tanúsítja. ✅ Böngészőben végigjárva (2026-11-03 — három lelet javítva, a
   8. szakasz végén): a listában a rövid kód (a 📋 az egész sort másolja); ⛔ a bizonyíték csak a cserében utazott, és a belépő
   lapjának függő kérelmei minden munkát kérelemmé tettek → most a kérelem `KELL` → `TAGSAG` körében is (két hálózat között a
   jelentkezés — MH6 — is kérelem; elágazás 231); a profil szövege tagnak. ✅ Terepen (2026-11-04): friss telefon, egy sor, tag lett;
   az alsó sávon a becenév (ha van) a kulcs helyett. ✅ A sor a már telepített programot is frissíti (D123 ② — PR7). ✅ **A
   meghívó WINDOWSOS sora** (2026-11-04 — Csaba lelete: anyukája laptopján a Termux-sor a parancssorban az első szónál, a `yes`-nél
   megállt; elágazás 232): a 📋 mellett 💻 — ugyanaz a meghívó egy `powershell … -Command "…"` sor végén, ami a PowerShellben és a cmd-ben
   is fut (a GitHub zip-je, a Node a `winget`-tel; `windows/` — `telepit.ps1`, `indit.ps1`, `koino.cmd`; az asztalon „koino”
   ikon; [`telepites_windows.md`](docs/telepites_windows.md)); ⏭️ anyukája gépén kipróbálni. 🔍 **Terep két hálózat között (2026-11-04 este — az
   átvizsgálás 9. szakasza, elágazás 233):** a mobilneten lévő telefon és az otthoni laptop között a rés az ELSŐ próbára megnyílt, amikor
   a laptop a telefon DHT-n bejelentett címére kopogott (kézzel megadva) — a meghívás és a csere utána ment (Csaba: *„sikerűlt 🙂
   átmentek a gondolatok.”*); ⛔ magától a laptop nem találta meg a címet: a témáin a DHT szinte csak ZAJT ad (bármilyen témára
   ugyanazok a címek — véletlen témákon mérve; a ⑦ 1. lelete). ⏸️ **Csabánál:** (A) gyakoribb keresés, amíg él egy meghívó · (B) a
   zaj kiszűrése · (C) marad — ajánlás (A)+(B); ⚠️ és az ütközés útján jött bizonyíték után kimarad a belépő útja (`kerelemAtvetele`). ✅ Csaba: az irányt
   elfogadta, előbb a terv → 🔍 [`belepo_megtalalasa_atvizsgalas.md`](docs/belepo_megtalalasa_atvizsgalas.md): M1 megbízhatóbb keresés (ismétlés,
   egyesítés, ellenőrző keresés) · M2 gyakrabban, amíg él a meghívó · M3 a zaj szűrése (kudarc-számláló + ellenpróba-rekesz) · M4 a
   jelentkezés nem jár le, amíg a meghívó él · M5 az ütközés útja · M6 igaz felirat · ⭐ M7 a belépő lapja kimondja, hogy keresi az első
   kapcsolatot, és a próbálkozásokat (Csaba kérése); ✅ Csaba: „rendben elfogadom” (B2 (b), B3 (c), B4 (a)); ✅ B5 (a)+(b); ⛔⭐ **a 87. mérés helyi része**
   (`dhtTalalatMeres.js`): a BEP 5 cetli témánként vagy mindig megvan, vagy soha (75%, a második kliens nem segít), és HAMISÍT (a mi
   portunkon idegen IP-k is visszajöttek); a BEP 44 (aláírt — a tábla útja) 100% → ajánlás **M8: a meghívó rekesze BEP 44-en** (a
   meghívó titkából számolt kulcspár, titkosított cím); ✅ **B6 (a)** (Csaba: *„elfogadom a javaslataidat, mehetünk tovább.”*): a BEP 44
   a fő út, a BEP 5 marad mellette; a 87. két készülékes része a terepi próbával (Csabának nincs mobilnetes készüléke). 🚧 **Az építés**
   (a terv 8. szakasza): ✅ M5 (az ütközés útja — `belepoUtjaFuttatasa`) · ✅ M6 (igaz felirat) · ✅ **M7 a belépő sávja** (2026-11-05 —
   a csere-állapot `belepes` része: elfogadva → bejelentkezett → kopog → kapcsolat → tag, `csereAllapot.js`; a lap tetején
   `felulet/js/koinoBelepes.js`; a tagsággal a belépő készüléke is értesít; elágazás 234) → ✅ **M8 a meghívó rekesze (BEP 44)**
   (2026-11-05 — `js/csere/meghivoRekesz.js`: a kulcspár, a só és az AES-kulcs a meghívó titkából; a belépő a címjegyzék-körében ír,
   amíg a meghívója él és nem tag; a meghívó a háztartásában keres, ✅ **M2** ütemben — 2 / 5 / 10 perc —, a talált címekre kopog; ✅
   B5 (a): a „Meghívóim” és a `meghivok` „jelentkezett — kopogok rá: N próbálkozás”; a hamis DHT `bep5Elvesz` kapcsolója; elágazás
   235) → ✅ **M3 (a)** (a kopogtatók kudarc-számlálója: 3 néma kör után 6 óráig nem hívjuk, a rekesz címe kivétel —
   `js/csere/kopogtatoSzuro.js`) → ✅ **M4** (a belépő BEP 5 jelentkezése a meghívó lejáratáig él — a kérelem `meddig`-je —, a
   tagsággal lezárul; elágazás 236) → ✅ **terep** (2026-11-05 — Schubert Zoltán (Csaba barátja) mobilneten: a meghívó sorát bemásolta, a telefonja 17:30-kor a rekeszbe írt, a laptop (otthoni wifi) 17:32:20-kor megtalálta (az M2 kétperces üteme), a rés 17:33:00-kor az első próbára nyílt, 17:33:07-kor a laptop magától meghívta (D122) — cím beírása nélkül; 50 percen át percenként csere, a gondolata átért; ⛔ lelet, javítva: a hirdetőtábláról olvasott
   cím találkozásnak számított — két egy napja leállt telefon bejegyzését a laptop kétpercenként „élőnek” vette (`tablaCimFeljegyzese`,
   elágazás 237); ⚠️ nyitott: a laptop őrjárata egyszer 35 percre megállt — [a terv 9. szakasza](docs/belepo_megtalalasa_atvizsgalas.md)). ⭐⭐ **Utána (Csaba, 2026-11-05): a PROGRAM RÉTEGEI
   szerinti verziók** — *„a megjelenítési módozatok közül, amiket a közösség »feltölt«, szabadon lehet használni, költözés nélkül …
   ami meglévő számításokat is módosítja, az már költözést igényel”* — ez a D118 négy változás-fajtája (`koltozes_atvizsgalas.md`
   4.1, KZ1, KZ4); a hiány: a program ma EGY csomag (a gyermek születése a teljes program lenyomatát nevezi meg — ezért „más
   programverzió” egy felületi eltérésre is; rétegezve csak a számítás magját), a feltöltött nézet a kulcsoddal fut (engedély-réteg:
   alapból csak olvas), és a KZ5 (a protokoll-törés) még nyitott. Közben kimondva: a kártya ma nem telepít (nincs „telepítés a
   kártyáról”), és a Windowsos telepítő sor a meglévő programot nem frissíti (✅ D123 ②). 🔍 **ÁTVIZSGÁLVA** (2026-11-05, Csaba alvása alatt, kód
   nélkül — [`program_retegek_atvizsgalas.md`](docs/program_retegek_atvizsgalas.md)): a mag (a koino képe + a kapu import-zárványa)
   17 fájl / 383 KB (~5,5%), 10-25 óta 27 commitból 2 érintette; ⏸️ **PR1–PR7 Csabánál** (a születés a magot nevezze meg · a mag
   számítva · a lap két szinten szól · olvasó nézetek elsőként · telepítés a kártyáról a régi mellé · verziózott protokoll · a sor
   frissítsen is). ✅ **D123** (Csaba, 2026-11-06: *„Mindet elfogadom”* — a hálózati tesztekből egyelőre elég; a sorrend PR1–3 → PR7 →
   PR6 → PR5 → PR4): ✅ **① a mag** (PR1–PR3; elágazás 238, **89. mérés** — `magMeres.js`: a mag 10-24 óta 36 commitból 4-ben
   változott, mind kóddal, csak kommentet érintő egy sem): a mag a koino képének és a kapunak az import-zárványa (`kodCsomag.js`
   `magJegyzeke` — 17 fájl, 405 KB), minden új születés megnevezi (`mag` — a gyökéré is), és a `koino`, a `/api/program`, az alsó
   sáv és a kártya „Kód” füle két szinten szól („⚠ más számítás” / „ℹ más felület”; a mag fájljai „⚙ mag” jellel); a PR2 őre: a
   magba beadott függvények egy kimondott listán · ✅ **② PR7 — a telepítő sor a már telepített programot is frissíti** (elágazás 239):
   a Termux-sor `git fetch` + `reset --hard` (hálózat nélkül kimondja, és a meglévő indul), a windowsos a zip-et a régi MELLÉ
   (`koino-uj`), és az ÚJ `telepit.ps1` cserél — a régi mappából futó koinot előbb leállítja (mérve: amíg egy folyamat a mappában
   áll, az nem nevezhető át), a régi `koino-regi`, git-tárat nem cserél; a `telepit.sh` a futó régit `pkill`-lel állítja le · ⏭️
   **③ PR6** (verziózott protokoll) → ④ PR5 → ⑤ PR4.
   🔍 **És a koino többi BEP 5 útja** ([`bep5_utak_atvizsgalas.md`](docs/bep5_utak_atvizsgalas.md)): leltár (a
   gyökér-darab, a szeletek, a kopogtatók, a kereső-réteg, a belépő), miért nem költözik egy az egyben a BEP 44-re (egy író — egy
   érték), a tartó postaládája BEP 44-en, 88. mérés ajánlás; ⏸️ **BP1–BP4 Csabánál**. ⚠️ a koino többi BEP 5 útja (a címjegyzék, D91) ugyanettől
   szenved — külön átvizsgálás. A laptop
   terep-adata: a scratchpad `terep4` („Meghívókulcs-próba”, őrjárat 7373, felület 7499). ⛔ LELET (mérve): nyílt koinoban az „alap”
   meghívóhoz a belépés nem ér át (a szigorú (b) közös halmazában nincs) → ✅ **MH7 (A)** (Csaba, 2026-11-02): a nyílt kapu is elkéri
   az ismeretlen társ személyét, a tag a nem tag társ hiányzó belépését függő kérelemmel hozza (`belepoSzeleteKerese`; elágazás 227). ⏸️ Tíz
   további lelet Csabával átbeszélendő (a 18. szakasz végén — köztük ⭐ Csaba kérése: **a meghívás felhasználóbarát útja, Termux
   nélkül**). A laptop próba-adata: ennek a sessionnek a scratchpadja, `terep` (a szülő 9Faee…, a gyermek v_NOAEUb…;
   `$env:KOINO_ADAT = '<scratchpad>	erep'; node koino.js orjarat 1 7373` és `… felulet 7499`); a telefonon
   `~/koino-terep2` (becenév „Csabika”, őrjárat 7373). ⚠️ A teljes próbasor előtt a laptop folyamatait le kell
   állítani. ✅ Gyermeket a lapról is lehet létrehozni (a fő menü „🧬 Új koino-verzió (gyermek)…” — D119 ①b). ⚠️ A D94 szúrópróba a szülőbeli
   bemondásokat követi — a nagy zárványú költöző a gyermekben „nem ellenőrizhető”, amíg azok nincsenek meg. ⚠️ A laptop–telefon próba-koinoja (`sajat`, régi alak) nem folytatható — a
   következő kézi próbához új koino kell (`koino "<név>"`, a telefonon `csatlakoz <név>`). Elágazás 192–196.
2. ⏸️ **A terep 🅱️ (két mobilnetes telefon)** — Csaba (2026-10-19): *„ezt hagyjuk ki”*; előtte a telefon frissítése (lent).
3. **Az „UTÁNA” lista** (lent).

✅ **A D101 ④ Síkidom bekötés-próbájának szeszélye — az oka megvan (2026-10-24):** a próba azt várta, hogy B ismeri az R1 saját
pontját („a gyökér-darabbal”), pedig azt a gyökér-kérelem SZÚRÓPRÓBÁJA hozza, súlyozott véletlennel (fele eséllyel A pontja,
fele eséllyel a gyerek-ág) — ~6%-ban egyik minta sem az, és a nem ismert saját pont helye 1 (60 − 1 = 59 a várt 30 helyett; a
teljes sor kimenete fájlban volt). A program jól számol; a próba most B tudásából várja a számot (és kiírja, melyik eset volt —
8 futásból egyszer „nem ismert”, zöld). ⚠️ A 2026-10-13-i bukás (lent) más alakú volt: a beállító lépés nem kapott választ.

⏸️ **Kisebb nyitottak (2026-11-05, a terep):** ⚠️ a laptop régi őrjárata (`terep4`, a tábla-javítás előtti kód) 18:40:26-kor egy
tábla-találat kiírása után MEGÁLLT, és 19:15-ig semmit nem csinált (nem kopogott, fájlt nem írt; a gép nem aludt — a Windows
eseménynaplója szerint; a Ctrl+C azonnal leállította) — az oka ismeretlen; az új folyamat mellett a scratchpad `orjaratFigyelo.ps1`
percenként jegyzi a processzoridőt és a `csere.json` írását (pörög vagy blokkolva áll — a következő megállás dönti el; az új
folyamatnál három órán át nem jött elő) · ⭐ este a hirdetőtábla visszahozta az első barát (11-04) telefonját egy MÁSIK hálózatról
(mobilnet → otthoni router): a laptop 34 perccel a kiírása után a táblán találta meg, a rés az első próbára nyílt, és percenként
cserélnek ([a belépő terve, 9. szakasz](docs/belepo_megtalalasa_atvizsgalas.md)) · ⚠️ az FL1
parancssor-próba a csoport terhelése alatt egyszer bukott: a kártya össz-pontja `bemondas` maradt (a szám jó, 110 — a minta-ellenőrzés
a várakozás végéig nem ért be); magában 3/3 zöld.

⏸️ **Kisebb nyitottak (2026-10-24):** ⚠️ a D91/3 címjegyzék-próba a teljes sor terhelése alatt egyszer bukott: „rés nyílt, de a csere
a résen elbukott: A másik fél nem válaszol (10000 ms)” — ugyanaz a 10 mp-es tétlenségi óra, mint a lenti csere-próbáknál
(megnevezte magát); magában 3/3 zöld. MÉRENDŐ, nem hangolandó.

⏸️ **Kisebb nyitottak (2026-10-19):** ⚠️ a ⑦b próbájában a felület a teljes sor terhelése alatt egyszer nem írt ki semmit 15 mp alatt (magában zöld) — a `feluletet` segéd hibája most megnevezi magát (stderr, kilépési kód, eltelt idő). ✅ A ⑦b MÁSIK bukás-alakjának oka megvan és javítva (elágazás 181): az első próbálkozás egy épp újrainduló tartónál elbukott, és a régi szabály szerint a tartó a kérelem lejáratáig (2 óra) nem kapott újra esélyt — a „már próbáltuk” jel most 2 percre szól.

⏸️ **Kisebb nyitottak (2026-10-15):** telefon-szélességen az alsó sáv a prototípus stílusa szerint több sorba törik
(~5 sor, a képernyő negyede) — ✅ 2026-10-23 óta nem takar semmit (a lap a valódi magasságával számol); ha a mérete zavar, a
koinos többletben összecsukható · a „⏳ csere most” a kör csere-részét
mutatja (a kopogás után már a következő ablakot), a súgó a részleteket.

⏸️ **Kisebb nyitottak (a 2026-10-11 → 10-15-i sessionből):** ⚠️ (2026-10-13) a ④ Síkidom bekötés-próbája a teljes sor terhelése alatt egyszer
bukott: a BEÁLLÍTÓ lépés (az egy szintű gyökér-kérelem a frissen indított `figyel`-nek) nem kapott választ, és a próba a mért
viselkedésen bukott, az ok kimondása nélkül (magában 3/3 zöld) — a beállító lépés (`gyokerFejlecek`, a D102 próbájában is)
most legfeljebb kétszer újrapróbál, és ha így sem, a bukás megnevezi (rossz porton mérve) · ⚠️ (2026-10-13) a `csereProba`
„CSOMAGVESZTÉS MELLETT IS ÁTMEGY (30%)” próbája a teljes sor terhelése alatt egyszer bukott („a másik fél nem válaszol (10000 ms)”
— a tétlenségi óra); magában 5/5 zöld — ugyanaz a jelenség, mint a lenti lezárás-próbáé: a 10 mp-es óra terhelés alatt;
MÉRENDŐ (mi hallgat el 10 mp-ig 30% veszteség mellett?), nem hangolandó · ⚠️ (2026-10-11) a `csereProba` „a lezárás NEM dobhatja el az utolsó darabot (5×)” próbája a
teljes sor terhelése alatt egyszer bukott (a 10 mp-es tétlenségi óra — „a másik fél nem válaszol”); magában 5/5, a `csere`
témakör egészében 363/363 zöld; 2026-11-06-án harmadszor (a D124 ② teljes során, 1402/1403 — magában 3 × 108/108, a következő teljes soron 1403/1403) — a bukásnak meg kell neveznie az okát, mielőtt bárki az időzítéséhez nyúl · ⚠️ (2026-11-07, a D124 ④ teljes során) a parancssor „D92/1: a KOPOGTATÁS végig” próbája a terhelés alatt egyszer bukott (a tartó meglátta a kérőt, de a kérő munkája csere lett, nem a kérelem — magában 3/3 zöld; az első ilyen bukása) — az időzítéséhez nem nyúltunk; ugyanazon a soron a `keresotar` „megújítás (L3)” próbája a PRÓBA hibáján (191 próbálkozás ~1/192 eséllyel nem talált nagyobb azonosítót → null) — ~2000-re tágítva, és ha mégsem, megnevezi magát · egy egyszeri téves „0 új esemény” kiírás a telefonon (helyben nem jön
elő) · a D71 őrjárat-próba egyszer bukott a teljes sor terhelése alatt (magában 3/3 zöld, a következő teljes soron
is) · a `koinoPakli.js` csendes újrakérdezését csak böngészőben mértük (node alatt nem futtatható; a program oldalát a
D100 parancssor-próbája méri, egy végig futó felülettel) · a lap a még meg nem érkezett szöveget üresen mutatja
(a kiszolgáló kimondja: `szovegHianyzik`; a ház a törzset már elkéri, de a „még nem jött meg” felirat hiányzik).

#### ⏭️ UTÁNA — a sorrend Csabáé (változatlanul nyitva)

1. ⭐ **A 🅱️ változat (két mobil):** dönt a kimondott feltevésről (két cél-függő NAT).
2. ✅ **A UDP-s több forrás** (D68 / 6. → D114) · 3. ⏸️ **IPv6** (kettős kapu — Csabánál) · 4. ✅ **A kopogás saját üteme** (41., 45. → D115).

#### ⏸️ Ami nyitva maradt (terep és próbák)

- ⏸️ **A TELEFON FRISSÍTÉSE A TEREPI TESZTELÉSKOR** (Csaba, 2026-10-09: *„ezt majd akkor frissítjük, ha már készen áll a program, a terepi teszteléshez.”* — a fejlesztés közbeni protokoll-törések miatt NEM kell emlékeztetni; a telefon a tiszta törés óta nem cserél a laptoppal, egy frissítéssel minden megy). ⏸️ **A két mobil NAT
  közötti rés** még nincs mérve (lásd a feltevést fent). A telefon frissítése:
  `cd ~/koino && git fetch --depth 1 origin main && git reset --hard origin/main && node meres/mind.js > ~/probak.txt 2>&1; tail -3 ~/probak.txt`
  ⚠️ *Előtte a Termuxban `termux-wake-lock` — alvás közben a próbák lelassulnak.*
- ⏸️ **Négy időzítés-érzékeny próba** egyszer-egyszer bukott a telefonokon (2026-09-26-án a
  telefonon kétszer is minden zöld volt): meg kell nevezniük a bukásuk okát, mielőtt bárki
  hozzányúl az időzítésükhöz.
- ⏸️ **Robusztusság (mérendő):** a bekopogóra EGYETLEN visszakopogás megy; ha az vagy a rá jövő
  HALLAK elvész, a kör *„rés nyílt, de a csere elbukott”* lesz (a következő menet pótolja).
- ⏸️ **A sikerszámlálás javítása** (a UDP-sikereket a TCP-kör felülírta) magától jött a TCP-kör
  kivételével; külön próbája nincs.
- ⏸️ **A D72 A-ból maradt (a D lépés része):** a `hozd` csak az eseményeket hozza, a szöveg-darabot
  nem (a következő randevú hozza) · a felület a még meg nem érkezett szöveget üresen mutatja (a
  kiszolgáló kimondja: `szovegHianyzik`, a lap még nem írja ki).
- ⚠️ **A telefon + laptop teszt-koinoja (`sajat`) régi alakú eseményeket hordoz** (a 09-06-i
  átnevezés és a D42 előttről) — a két terepi gondolat ezért nem számít (esemény nem írható át);
  az új pont-események a javítás óta már igen.

#### ⛔ A munka módja (Csabával)

- **Ne kérj engedélyt** — commit, push, a következő lépés: csináld, és számolj be (lásd lent:
  *„ENGEDÉLY ELŐRE"*). A D-szintű döntés Csabáé, azt **döntési kérdésként** tedd fel.
- **Magyarázatnál folyó szöveg, ne táblázat** (Csaba kérése).
- ⭐ **Egy D-szám mellé mindig a döntés CÍME is** (Csaba, 2026-11-08 — mindkét ágra): nem „a D118 szerint”, hanem „a D118 (a
  költözés alakja) szerint” — a szám egymagában semmit nem mond.
- **Fájlonként add hozzá**, ne `git add -A` (más session munkája is állhat a könyvtárban).
- **Commit-üzenet fájlból:** PowerShellben a `-m` idézőjelei eltörnek — az üzenet egy fájlba,
  és `git commit -F`. ⚠️ **Ne a `.git/` alá** (Csaba, 2026-09-26): azt az app érzékeny helynek
  veszi, és engedélyt kér rá — *„ne kérj engedélyt semmire"*. A session ideiglenes mappája
  (scratchpad) jó. **Abszolút útvonalak** (a .NET más
  munkakönyvtárból dolgozik: egyszer egy üres `koino/CLAUDE.md` lett belőle).
- ⛔⛔ **A PRÓBÁK RENDJE (Csaba, 2026-10-01):** session-nyitáskor („nézd át") **NEM futtatunk próbát**;
  fejlesztés közben **témakörönként** (`node meres/mind.js <csoport>` — lásd *Futtatás → Önpróbák*); **a teljes sor** csak
  ha KÖZÖS réteg változott (az esemény alakja, a kapu, a tár, a szabály-réteg), vagy egy lépés
  lezárásakor, commit előtt. *(Miért kell mégis a teljes: a D81 alakváltása egyszerre három csoport
  próbáit törte el.)*
- **A teljes próbasor kimenete fájlba** (`node meres/mind.js > …txt 2>&1`): egy
  szeszélyes bukás csak így nézhető meg utólag.

#### ⛔ Tartós elvek (Csabától — a naplóból ide emelve)

- ⭐ **ENGEDÉLY ELŐRE (Csaba, 2026-09-25):** *„ne kérj engedélyt semmire. mindenre engedélyt adok
  előre."* — commit, push, a következő lépés: **kérdezés nélkül**. A válasz végén ne legyen
  „mehet?" / „pusholhatom?". *(A D-szintű tervezési döntések továbbra is Csabáéi — azokat
  döntési kérdésként kell elé tenni, nem engedélykérésként.)*
- ⭐⭐ **AZ ALAPPILLÉR ELVE (Csaba, 2026-09-27):** *„csináljunk meg minden alap pillért, amire épül
  valami. […] a fejlesztés iránya tele lesz elágazással, ezért jól kell dokumentálni, hogy miről
  ágaztunk le, és miért. szóval akkor a merkle-fát se halogassuk, ha már építenénk rá."* ⭐ Vagyis: amire
  egy következő lépés épül, azt NEM halasztjuk „majd később"-re (a 9. szabály testvére); és minden
  elágazás bekerül a [`docs/alappillerek.md`](docs/alappillerek.md) 5. szakaszába (mikor, miről, mire,
  miért, hol a részlet).
- ⛔⛔ **A SORREND ELVE (Csaba, 2026-09-15) — egy friss session ösztönösen ez ellen fog
  javasolni:** *„nem kell, hogy minél hamarabb használható legyen. Az a lényeg, hogy a
  **megfelelő sorrendben** fejlesszünk, nem az, hogy minél hamarabb lássak valamit."*
  ⭐ Vagyis **ne** ajánlj „gyors győzelmet" vagy demózható funkciót azzal, hogy *ettől lesz
  hamarabb használható*. A sorrendet a **függőségek és a szerkezet** döntsék el (9. szabály: a
  szerkezetet nem lehet utólag beletenni), és a választás Csabáé.
- ⛔⛔ **A PRÓBA MÓDSZERE:** egy zöld próba önmagában nem bizonyíték — **kapcsold KI, amit mérni
  akar (rontás-próba), és ha nem bukik, A PRÓBA a hibás.** Minden ágra külön. Amit csak
  modul-próba mér, arról nem tudjuk, hogy a program használja-e (4. szabály-hiány: *a réteg
  kész, az éles út nem hívja* — ez a napló leggyakoribb lelete), ezért a bekötést
  **parancssor-próba** méri, ami VISELKEDÉST néz (a másik készülék lemezét), nem feliratot.
  Egy szeszélyes próba vagy a próba, vagy a program hibáját takarja — **mérni kell, nem zöldre
  hangolni**, és a bukásnak meg kell neveznie magát.
  ⚠️ **Ami hosszan fut (a felület, az őrjárat), azt hosszan futó folyamattal kell mérni** (D100, elágazás 101): egy
  minden kérdéshez újraindított folyamat mindent frissen lát, és elrejti, amit közben egy MÁSIK folyamat írt — a ház
  bekötés-próbája így nem vette észre, hogy a futó felület nem látja az őrjárat hozta választ.
- ⛔ **Előbb a mérés, aztán az építés** — a mérések jegyzőkönyve:
  [`meres/eredmenyek.md`](meres/eredmenyek.md) (számozott, 1–90.; a 88. a BEP 5 mérésnek fenntartva).

#### ⏸️ Régebbi nyitott döntések (mind Csabáé — részletek a naplóban)

- **A véletlen séta** — a társakat még nem kérjük el egymástól (35. mérés: nagy méretnél ez
  tartja egyben a hálót).
- **Olcsóbb tábla-kulcs** (ujjlenyomat + teljes kulcs csak az első találkozáskor): ~190
  bájt/kör, de protokoll-bonyolítás — ma nem kell.
- **A „kurbli":** az első találkozás kézi marad (`tars <cím>`, helyi felfedezés, pajzsfúrás).
- **A fájl-bájtok kézi útja** (`fajlKivisz`/`fajlBehoz`) — a `kivisz`/`behoz` csak eseményt visz.
- **`FAJL_KORLAT`** (ma 2 MB, kiindulás; nem állapot-befolyásoló állandó, D66).
- **A maradék modálok** (5.8) — [`docs/szakasz5_terv.md`](docs/szakasz5_terv.md) „ITT TARTUNK".
- **A hívás ötlete** (2026-09-13) — [`docs/jegyzetek.md`](docs/jegyzetek.md).
- **Kérdezzen-e a szabály-réteg tagságot?** Ha igen, a válasz nem lehet „kidobom": P2P-n a
  *„nem tag"* és a *„még nem láttam a bizonyítékát"* ugyanaz (`nemEllenorizhetok`, D19).

#### 📚 Hol van a többi

- **A munka története** (2026-09-06 – 2026-09-25: mérések, átnézések, javítások, döntések
  indoklása): [`docs/claude_naplo.md`](docs/claude_naplo.md) — a CLAUDE.md 2026-09-25-i
  karcsúsításakor került oda, **szó szerint**. Ha egy döntés *miértje* kell, ott keresd.
- ⭐ **Az alappillérek és az elágazások naplója:** [`docs/alappillerek.md`](docs/alappillerek.md) — mi áll,
  mi hiányzik (függőségi sorrendben), és miről ágaztunk le, miért. **Új elágazásnál ide is írj.**
- **Induláskor, ha a nagy kép kell:** [`docs/utiterv.md`](docs/utiterv.md) (mit építünk, milyen
  sorrendben, és miért) → [`docs/fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md)
  („HOL TARTUNK" + a D1–D124 döntések) → a szakasz-tervek (`docs/szakasz1_terv.md` …
  `szakasz5_terv.md`). A gépezet ábrákon: [`docs/gepezet.md`](docs/gepezet.md).
- ⭐ **A program folyamatábrái — a tervezéshez** (2026-11-04, Csaba kérésére):
  [`docs/folyamatabra.md`](docs/folyamatabra.md) — nyolc mermaid-ábra: a nagy kép, egy esemény útja, az őrjárat
  köre, egy csere, a társkeresés, az e-ember útja, a koino családja, és **hol tartunk** (kész · nyitott · még nincs).
  ⚠️ Ha egy pillér vagy egy nyitott ág változik, az ábrát is javítsd.
- ⭐ **A tervező ág — a terv a munka előtt** (2026-11-08, Csaba: *„miközben dolgozól a másik ágon, én fork-ot hajtottam végre, azért,
  hogy itt program írás nélkűl tudjunk előre haladni a koino tervezésével”*): [`docs/tervezo_ag.md`](docs/tervezo_ag.md) — egy külön
  session tervez, kód nélkül. ⛔ A tervező csak a saját fájljaiba ír (`docs/tervezo_ag.md`, `docs/terv_<téma>.md`), és csak azokat
  commitolja (`git commit -- <fájl>`); a közös dokumentumok (ez a fájl, a fejlesztési terv, az alappillérek, a folyamatábra…) az
  építő sessionéi. ⛔ A `docs/tervezo_ag.md`-t az építő session NE szerkessze. A tervező döntései **ET1, ET2…** jelet kapnak; az
  építő az átvételkor ad nekik D-számot (pl. „D130 (ET4)”).
- ⚠️ **Új session-váltáskor** a fenti „SESSION-VÁLTÁS" blokkot **cseréld le**, ne fölé írj
  újat — a régit (ha kell) a napló tetejére tedd. *Így maradt 233 KB-os ez a fájl.*

## 🪪 Az identitás szerkezete és a zsákutcák (Szakasz 4 — lezárva)

⭐⭐⭐ **A SZERKEZET, EGY MONDATBAN (D56):** *az 1. lépcső olcsó, mert a kapu úgysem véd; a 2. lépcső drága, mert ott a zsákmány; és a védelem egyikben sem a kapu, hanem hogy a rossz tanúsító elveszíti a szerepét.*

- **1. lépcső — a tagság:** **egy meghívó**, és minden mehet (gondolat, tudatpont, szerkesztési vagy általános javaslat, szavazat).
- **2. lépcső — a pénztárca:** **három tanúsítás** felhatalmazott tanúsítótól. Ez a **D11** megvalósulása: *a pénz csak bizonyított identitás után.*
- **A felhatalmazás (D57/b, D60):** 2. lépcsősök adják, **emberenként egyet**; a küszöb `N` **kimondott szám** — a 2. lépcsősök érték javaslatainak mediánja —, nem mért rangsor. ⭐ **Megbízás, nem pontszám:** a felületen *„27-en bízták rá a tanúsítást"*, soha nem *„becsületesség: 27"*.
- **Az ellenőrzés a gyökérig megy (D59):** mérve **olcsó** — 17,7 → 30,1 → 40,7 ős 1500 / 6000 / 20 000 főnél, vagyis **logaritmikus** (kettőzésenként ≈ +6). A `D` mélység-korlát **elhagyható biztonsági szelep**, nem szükség.
- **A jelzés: „MÉG NEM ÉRTÜNK ÖSSZE"** — tény, szimmetrikus, és **önjavító** (ha bemutatkoznak, eltűnik; hamis azonosságnál nem).

⛔⛔ **AMIT A 2026-09-06-I MÉRÉSEK MEGDÖNTÖTTEK — ezeket NE hozd vissza** ([`meres/eredmenyek.md`](meres/eredmenyek.md) 11–12.): **a belépési szám NEM védelem, hanem árcédula** — a fal pontosan ott van, ahol a megtévesztettek száma eléri a kért meghívó-számot (4-nél 0 hamis, 5-nél 880) · **a jogosítási küszöb ELREJTI a szigetet** (100%/0% helyett 91%/16%), mert minden hamisat egy valódi emberhez kényszerít — *egy teljesítendő küszöb egyben hitelesítő pecsét* · ⛔ **és a SÉTA a leggyengébb láncszem, nem a legerősebb**: sok megtévesztettnél 43–74% / 31–61%. **A D50 tenger-gondolata áll, de NEM ő a védelem.**

⭐⭐ **A VÉDELEM A KONTRASZT:** *„hány olyan embert tanúsítottál/ismersz, akinek nincs önálló élete a közösségben?"* — a becsületes alapvonal **0,3**, a megvett tanúsítóé több száz. **100% / 9–25%, mind a hét támadó-változat és mindhárom arány ellen.** ⭐ És olcsó: nem kell hozzá séta, se élő kapcsolat.

⭐⭐⭐ **ÉS A TÖRVÉNY, ami az egészet lezárja:** a visszacsatolással (a közösség visszavonja a megbízást) a kár **880 → 120**, és **kár = a támadó üteme × az ébredés ideje** — 40 · 120 · 240 · 440 a 0/2/5/10 körös késésnél. **Lineáris, nem exponenciális: a hurok mindig bezárul.** ⭐ Ezért a gépi segítség értéke **az ÉSZREVÉTELBEN** van, nem a döntésben.

⚠️ **Zsákutcák, amiket ne javasolj újra** (mind megmérve): a Duniter-féle távolság-szabály (globális szám) · az „ingyenes elismerés" (D48) · **a gazdaság önmagában nem véd** · a horgony-kör (880 hamis horgony) · ⛔ a *„kevés kapcsolata van, tehát gyanús"* jelzés (31/41/45% téves) · ⛔ **és a `k` tanúsítás + keret vonala** (D44, D51–D53) — **tárgytalan**, a meghívás váltotta ki.

A tervezési döntések (**D1–D124**; a D48 elvetve, a D64 is, a D44/D51/D53 tárgytalan) a fázis-2 tervben állnak. A milliárdos lépték szerkezete: [`docs/skalazas_terv.md`](docs/skalazas_terv.md) (2026-08-31 — tervjavaslat, kilenc döntést igénylő ponttal). **Az irány két réteg:** a **DAG** a hitelességé és offline is működik · a **kereső-réteg** a megtalálhatóságé, hálózatot kíván, és **elhagyható**. ⭐ *Ami DÖNT valamiről, az soha ne kívánjon élő lekérdezést; csak a MEGTALÁLÁS kívánhat.*

## 🛠️ NYOLC SZABÁLY, ami MINDEN új kódra érvényes (D30–D32, 2026-08-28)

A koino nem támaszkodhat arra, hogy egy platform-tulajdonos (Google, Apple, böngésző-gyártó) megengedi a működését. Az indoklás és a teljes fenyegetés-elemzés: [`docs/platform_fuggetlenseg.md`](docs/platform_fuggetlenseg.md). **Ezek ellenőrizhető szabályok — kódolás közben tartsd be őket:**

1. **A szállítás cserélhető marad.** A csere-logika (`js/csere/csere.js`) SOHA ne importáljon hálózati kódot; új szállítás a `vonal.js` MELLÉ kerül, ne bele a logikába.
2. **Semmi ne múljon egyetlen címen vagy szolgáltatáson.** Nincs beégetett koino.hu, jelzőpont, STUN, továbbító. Ha ilyen kell, legyen cserélhető és elhagyható.
3. **A bizalom sose a csatornából jöjjön.** Eseményt soha nem fogadunk el azért, mert „megbízható helyről jött" — egyetlen kapu van: `esemenyMentese`.
4. **Legyen mindig kézi út.** Minden automatikus cseréhez tartozzon fájlba mentés / fájlból olvasás. **Ha egy funkció csak online tud működni, az fojtópont.**
5. **Ne épüljön folyamatos kapcsolatra.** ⚠️ *Csaba helyreigazítása (2026-08-29): a döntés NEM feltétlenül napokban mér — lehet órákban is, a tudatpont-változás még sűrűbben. **A lassúságra tehát nem szabad védelemként hivatkozni.*** A szabály viszont áll: ami **másodperces élő kapcsolatot** kívánna (mindkét fél egyszerre online), az visszahozza a törékenységet — ezért postaláda kell, nem élő továbbító (D34).
6. ⭐ **Nulla függőség — és a méret ott számít, ahol UTAZIK.** *(Szétválasztva 2026-09-06, Csaba döntése: „**az adat-csomagnak** kell kicsinek lennie. A telepítendő programnak nem kell kicsinek lennie.")*

   - ⛔ **KEMÉNY: nulla függőség.** Ma **0 npm-csomag**, és ez nem alkudható. Minden új függőség egy újabb fojtópont — valaki más dönthet arról, fut-e a koino. A kriptográfia is ezért a beépített WebCryptóból jön.
   - ⛔ **KEMÉNY: az ADAT-csomag kicsi marad.** Ez a valódi szűk keresztmetszet: a programot egyszer töltöd le, az adat **minden nap utazik** — a telefonodon, a mért hálózaton, a lassú vonalon. A mai mércék: egy esemény **~400 bájt** · egy „nincs újdonság" csere a résen **1,2–1,7 KB** (43. mérés, terepen — TCP-n 334 bájt volt; ⚠️ D89/1 óta titkosítva +~0,4 KB: kézfogás, csomagonként ~18 B, az aláírás — 57. mérés; D95/4 óta a gyökér-darab jele +76–100 B) · a **D21** szerint ~**1 KB/fő** a saját lap (az újjáépítés magja). ⚠️ **Új eseménymezőnél, új protokoll-üzenetnél EZT kell megnézni**, nem a mappa méretét.
   - 🟡 **LÁGY: a program mérete.** Ma **364 fájl, 7129,4 KB** — ⚠️ *ebből a `felulet/` 146 fájl / 1603,8 KB (2026-10-22), ami 2026-09-06-án érkezett: **örökölt, változatlan** kártya-kód és CSS a prototípusból (5.3).* Nem korlát, de érték: ekkora program **elfér egy üzenetben, és bárki újraírhatja** — ez a fojtópont-védelem másik fele. A felülettel (Szakasz 5) nőni fog, és **ez rendben van**; a szám itt attól hasznos, hogy tudjuk, hol tartunk.

   ⚠️⚠️ **A PROGRAM-MÉRET MÉRCÉJE: a FÁJLOK BÁJTJAINAK ÖSSZEGE, nem a lemezfoglalás.** A `du -sk koino` **920 KB**-ot mond ugyanerre a mappára, mert lemezblokkokat számol (39 fájl × félig üres utolsó blokk). A kettő nem hiba, hanem két különböző kérdés — de csak az egyik az, ami „elfér egy üzenetben". A mérés:
   ```bash
   git ls-files -z -- . ':!docs' ':!CLAUDE.md' ':!LICENSE' ':!.gitignore' | xargs -0 cat | tr -d '\r' | wc -c | awk '{printf "%.1f KB\n", $1/1024}'
   ```
   ⛔ **SORVÉG NÉLKÜL (2026-09-27 este, átnézés):** a Windows-munkakönyvtár a git `autocrlf`-je miatt
   CRLF-et tart, de VEGYESEN (amit egy eszköz újraírt, az LF lett) — a nyers bájtösszeg így attól
   függött, mivel szerkesztettünk: ugyanarra a tartalomra 3361,9 (LF) · 3395,4 (a dokumentált,
   vegyes) · 3436,4 KB (csupa CRLF). ⭐ A mérce a TARTALOM: ahogy a git tárolja és a telefon (Linux)
   kicsekkolja — LF-fel. *(A korábbi számok a régi `find … -printf '%s'` méréssel vegyes
   munkakönyvtárat mértek; a 2026-09-27 esti számtól kezdve CR nélkül.)* Ellenőrzés a commit után:
   `git ls-tree -r -l HEAD | awk -F'\t' '$2 !~ /^(docs\/|CLAUDE\.md$|LICENSE$|\.gitignore$)/ {split($1, a, " "); n++; s += a[4]} END {printf "%d fajl, %.1f KB\n", n, s/1024}'`
   *(2026-11-06 óta a program a tár gyökere — a `docs/`, a `CLAUDE.md`, a `LICENSE` és a `.gitignore` nem a program: a kód-csomag
   sem viszi őket, `kodCsomag.js` `programE`.)*
7. **A böngésző csak kliens lehet, sose előfeltétel** (a D29 pontosítása).
8. **Ne tervezz jogi védelemre.** Ha egy érv így kezdődik: „ezt úgyis megtiltja a szabályozás" — az érv nem érvényes.

## ⛔ ÉS EGY KILENCEDIK, AMI A TÖBBI FÖLÖTT ÁLL (Csaba, 2026-08-31)

> **A skálázhatóság szempontjából az első verziónak IS késznek kell lennie.**

⚠️ **A D13 („nem kell az első verziónak tökéletesnek lennie") NEM vonatkozik erre.** A D13 a *funkciókra* és a *paraméterekre* igaz — a **szerkezetet** viszont nem lehet utólag beletenni. A D22 ezt már kimondta: *„az első kiadás is milliárdra képes program, csak kevesebb emberrel"*, a D21 pedig: *„a szeletelés nem »később, ha a méret kikényszeríti«, hanem az első naptól a tervben van"*. **A lefelé skálázás olcsó, a felfelé nem.**

⭐ **A különbségtétel, amitől betartható:** a **SZERKEZET és az ILLESZTÉS** az első naptól milliárdos; **a megvalósítás mögötte lehet egyszerű**.

🔍 **Ellenőrizhető alak — ezt kérdezd minden új darabnál:** *„Ez mit csinál egymilliárd e-embernél?"* Ha a válasz **„akkor majd kicseréljük"**, a darab **nincs kész**.

⚠️ *Ez a szabály azért került ide, mert Claude 2026-08-31-én pont ezt javasolta („indulj a maival, cseréld később"), és Csaba elutasította. Egy friss session ugyanezt fogja javasolni.* Az első, amit a szabály elkap: a tár-illesztő **`betolt()`** művelete az ÖSSZES eseményt adja vissza — vagyis **nem a fájlformátum a hiba, hanem az illesztés**; gyorsítótárral is csak a rossz kérdés lesz gyorsabb. Részletek: [`docs/skalazas_terv.md`](docs/skalazas_terv.md) 0. szakasz.

⭐⭐ **ÉS A VÉGTELEN (Csaba, 2026-09-26):** *„az nagyon fontos, hogy úgy tervezzünk meg mindent, hogy végtelenig lehessen skálázni."*

🔍 **A „végtelen" ellenőrizhető alakja — élesebb, mint a milliárd:** *egy készülék terhe (amit tárol, amit naponta küld, ahány cserét csinál, amennyit számol) **ne a koino méretétől függjön**, hanem attól, amivel ő maga foglalkozik — a tudatpontjaitól, a kötéseitől, a saját szeletétől.* Ahol elkerülhetetlen (az identitás-ellenőrzés, a DHT keresése), legfeljebb **logaritmikusan** nőhet.

⚠️ *Ez a mondat azért került ide, mert Claude még aznap a D71 (iii)-ra azt javasolta, hogy „a V2 most megépül" — pedig a V2 az EGÉSZ koino egyetlen lenyomatára épült volna, ami nagy koinoban soha nem egyezik, tehát ott semmit nem spórolt volna. Ugyanaz a minta, mint 08-31-én: „működik most, és majd kicseréljük alatta".* ⭐ Ami ma a próbát kiállja: a kötés-háló (K korlátos), a kötés címei (≤3), a kapu jegyzéke (időben és darabra korlátos), a DHT-tábla (log N). ⛔ Ami nem: az egyetlen `esemenyek.jsonl` és a „mindenki mindent tárol" (skálázási terv **S3**), a koino-szintű lenyomat és a szerzőnkénti ÁLLÁS (**S4**).

⭐⭐⭐ **A MÉRCE: A KOINO SAJÁT HATÁRA (D106, Csaba, 2026-10-15 — *„az (A) a szabály, a drága helyen kimondott (B)-kivétel"*).** Kétféle korlát van. A **teher-korlát** egy készülék munkáját fogja meg (K = 3 kötés, 8 raj-tartó, 20 MB átmeneti tár, a bizonyítékok hossza) — ez a végtelen ESZKÖZE. A **méret-korlát** egy szám, ami a koinoval nőne, de rögzített szélességű — erre szól a szabály: **egy méret-korlát se legyen szűkebb, mint a koino saját határa** — az azonosító-tér (egy entitás neve a 256 bites lenyomata; ~2^128 entitás fölött két név véletlenül egybeeshet, ennél többet a koino semmilyen formában nem tud megkülönböztetni). Ahol ez drága, ott **kimondott kivétel** áll, a koino szabályaiból levezetett felső mérettel (az e-ember élő, külön ember → ≤ az emberiség, ~10^10; élő entitás csak ponttal → ≤ e-ember × 10 000) és a tartalékkal — **itt, egy helyen**. ⛔ A „gyakorlatilag végtelen" nem érv (az IPv4 32 bitje is az volt): egy szám és egy indoklás kell. 🔍 **Minden rögzített számnál a kérdés: a koino saját határa előtt áll-e meg?**
- ✅ **A gyökér-darab száma** (D106): 16 bit helyett a mélységhez kellő bit, legfeljebb 144 (`cimjegyzek.js` `GYOKER_MAX_MELYSEG`, BigInt; 16-ig bájtra a régi kulcs).
- ⚠️ **KIVÉTEL — a kanonikus alak „biztonságos egész" határa** (2^53 ≈ 9·10^15: `kanonikusAlak.js`, az összegző fa összegei, az össz-pont bemondása): egy ág össz-pontja (≤ e-ember × 10 000) **~900 milliárd e-emberig pontos — az emberiség ~87-szereséig**. A nagy egészek a kanonikus alakban formátum-szintű munka lennének. ⚠️ *A × 10 000 a tudatpont-keret: D118/2 (①b) óta a koino születése mondja, ezért a kapu legfeljebb a mai 10 000-et engedi (`koinoSzabalyok.js` — nagyobb kerethez a kivételt újra kell számolni).*
- ✅ **A tagsági lánc mélység-korlátja** (D113): 64 → 256 (`MELYSEG_KORLAT`, a 2. lépcső szúrópróbájának útja is). ⛔ A tanulság: a korlátot a LEGMÉLYEBB tagra kell mérni, nem az átlagra — a 64-et az átlaggal számolva „~10^29–10^30 tagnál” érte volna el a lánc, a legmélyebb tag viszont (véletlen meghívónál a fa magassága ~e·ln n) már ~1,3·10^11-nél; a 256-ot a koino saját határáig (2^128: ~234) sem (78. mérés).

## Domain-fogalmak (kötelező terminológia)

- **e-ember** — regisztrált tag; mindig így hivatkozunk rá, sosem „felhasználó"-ként.
- **tudatpont** — mindenkinek ugyanannyi van; nem elkölthető, csak szétosztható és bármikor átrendezhető. Prioritást fejez ki, NEM szavazaterőt (szavazásnál mindenki egyenlő).
- **gondolat** — a platform alapegysége; **kategóriák** és **gondolattípusok** (kérdés, válasz, témakör, ismeret, feladat...) rendszerezik.
- **szerkesztési javaslat** (a prototípusban „javaslat”) — entitástípus: módosítás, áthelyezés, törlés, egyesítés vagy csomag kezdeményezése egy gondolatra. Csak az tehet szerkesztési javaslatot, aki tudatpontot rendelt a gondolathoz. Mellette az **általános javaslat** (D27): a közösség álláspontja, nem entitás-változtatás.
- **érték javaslat** — KÜLÖN fogalom, nem keverendő a szerkesztési és az általános javaslattal (entitástípusok)! Mindig „érték javaslat"-ként hivatkozunk rá.
- **szerkesztési egyezmény** (a prototípusban „egyezmény”) — az elfogadott szerkesztési javaslat eredménye (D27), és **nem esemény, hanem SZÁMÍTÁS eredménye** (D17) — senki nem „mondja ki". Az **általános egyezmény** viszont **élő**: csatlakozni, tiltakozni, ütközést jelölni lehet hozzá.
- **küszöbértékek** — gondolatonként meghatározzák, mekkora támogatottság és részvételi arány kell az elfogadáshoz; minimum/maximum döntési idővel együtt.
- **bizonyossági mutató** — minél egyértelműbb az eredmény és magasabb a részvétel, annál hamarabb zárul a döntés (a min/max döntési idő között).
- **pakli** — kártyák (entitások) listázott megjelenítése a frontenden.
- 🌳 **a fa-nyelv** (D143, Csaba 2026-12-15 — ⛔ család-szó NEM áll a látható szövegben): a gondolatok fáján **tő** (amiből kinőtt —
  nem „szülő”), **hajtás** (nem „gyerek”), **szomszéd hajtás**, röviden **szomszéd** (nem „testvér” — a „társ” foglalt: a készülékek),
  **a tövei** a gyökérig (nem „felmenők”, „ősök”), **az ága** (nem „leszármazottak”); a koinókon **koino-sarj** (nem „gyermek-koino”),
  **a sarj töve** (nem „szülő koino”), **erdő** (nem „család”, „családfa”). A pakli is fának áll: a gyökér legalul. ⭐ (D143 ②,
  2026-12-17) a program belsejében is: az azonosítók, a mag mezői és üzenetei, a megjegyzések — a következetesség előbbre való, mint a
  meglévő koinók folytathatósága (a fejlesztési fázisban).
- **bekapcsolódás** (D127, 2026-11-08 — a régi neve „költözés”) — egy e-ember belép egy koino-sarjba (a közös múltú
  leágazásba), és ott is jelen lesz a vágáskori súlyával — a sarj tövében közben MEGMARAD, a teljes súlyával, és tovább dolgozhat. A két
  koino párhuzamos valóság: bármelyikben (vagy mindkettőben) aktív lehet, és a tér vált köztük. A mag változása is így megy: egy új
  számítású koino (új erdő), amibe az e-emberek bekapcsolódnak.

### ⛔⛔ A „javaslat" és az „egyezmény" SOHA NEM ÁLL MAGÁBAN (Csaba, 2026-09-07 és 2026-11-20)

> *„Az egyezményt, és a javaslat szót önmagában, ne használjuk sehól. mindig vagy szerkesztési javaslat/egyezmény, vagy általános javaslat/egyezmény.”* — Csaba, 2026-11-20

⛔ **A szövegben** (felület, kézikönyv, parancssor-kiírás, dokumentáció, komment) a szó mindig jelzővel áll: **szerkesztési** vagy **általános**; ha mindkettőre igaz: „szerkesztési és általános javaslat” (egyes számban „szerkesztési vagy általános”). A műveletet zárójel mondja: „szerkesztési javaslat (módosítás)”. Az **érték javaslat** külön fogalom, marad. A köznapi értelmű „javaslat” (egy ajánlás — pl. Claude-é egy átvizsgálásban) helyett **„ajánlás”**. Csaba szó szerinti idézetei és a kód azonosítói változatlanok.

A 2026-09-07-i előzmény (a gyűjtőnév — a kód neveire ma is ez áll):

> *„Csak előszóval használjuk a javaslat és egyezmény szót, mert több mindenre is fogjuk használni. Amiről most beszélünk, az a **szerkesztésiJavaslat / szerkesztésiEgyezmény**."*

⭐ **A puszta szó a FELSŐ szint (a kódban)** — alá tartozik a **szerkesztési** (entitás-változtatás) és az **általános** (a közösség álláspontja, D27), és jönni fog több is. Amikor egy konkrét fajtáról beszélünk — kódban, kommentben, doksiban, felületen —, **oda kell írni a jelzőt**.

Mit jelent ez a gyakorlatban:

- ✅ **A kódban marad gyűjtőnév** (mert tényleg mindkét fajtára vonatkozik): a `Javaslat` **esemény-típus** (⛔ átnevezni tilos — minden meglévő tárat érvénytelenítene, és a `fajta` mező amúgy is megmondja, melyikről van szó), a `js/allapot/javaslatSzamitas.js` (mindkét fajtát számolja), a `Szavazat` esemény, a kártya `javaslat` mezője.
- ⭐ **Jelzőt kap** minden, ami CSAK az egyik fajtáé: `js/allapot/szerkesztesiVegrehajtas.js` · `szerkesztesiEgyezmenyekAlkalmazasa()` · `allapot.szerkesztesiAlkalmazasok` / `szerkesztesiKihagyasok` · a parancssor „SZERKESZTÉSI JAVASLATOK / EGYEZMÉNYEK" fejlécei.
- ⚠️ Új kódnál ez a kérdés: *„ez mindkét fajtára igaz?"* Ha nem, a név mondja meg, melyikről szól.

### ⚠️ „költözés” → „bekapcsolódás” (2026-11-08, D127)

Csaba: *„én azt hittem, hogy a kőltözés, másol, nem áthelyez … mint egy párhuzamos valóság, amik között az e-ember váltogatni tud,
és akár mind kettőben, is aktív lehet. A kőltözés szó nem is jó rá.”* — és a program már így számolt (a szülőben a súly megmaradt);
csak a szó volt rossz. ⭐ **Mindenhol átnevezve, a magban is** (Csaba: *„ne maradjon ott sem. még bátran variálhatjuk a magot is.
akárhányszór indulhatunk teljessen új koino családdal.”*): az esemény `Bekapcsolodas` (a `Bekoltozes` helyett), a szülőbeli
`Kikoltozes` megszűnt (KÖ4 (A) — a szülőben semmi nem íródik), a parancs `bekapcsolodas`, a lap „🌿 Bekapcsolódás…”, a próba
`bekapcsolodasProba.js`. ⚠️ Ami SZÁNDÉKOSAN maradt: a történeti dokumentumok (a D118 — „a költözés alakja” —, a
`koltozes_atvizsgalas.md`, a 82. mérés leírása, a fenti napló) a régi szóval; Csaba szó szerinti idézetei (pl. *„(A) Nem költözik”*,
a D123 *„… az már költözést igényel”*); és a más értelmű „költözés” (a telepítő mappa-költözése, a tár költözése). ⛔ A mag változott
→ a régi próba-koinok „más számítást” mutatnak: új koino-családdal kell indulni.

### ⚠️ „tartalom" → „gondolat" (2026-09-06) — és ami SZÁNDÉKOSAN nem változott

A fogalom átnevezése **mindenhol** megtörtént: a P2P koinoban (`GondolatLetrehozas` esemény), a
prototípus kódjában, az API-útvonalakon (`/api/gondolat`, `/api/gondolatTipus`), a Mongo-modellekben
(`Gondolat`, `GondolatTipus`, `GondolatErtekHisztogram` → `gondolats`, `gondolattipus`,
`gondolatertekhisztograms`), a tárolt típus-értékekben (`entitasTipus: 'Gondolat'`) és a
dokumentációban.

⭐ **A FELÜLETEN sehol nem jelenik meg a „tartalom" szó** — se felirat, se üzenet, se e-mail-sablon; amit az e-ember lát, az mindenhol **gondolat**. *(Ellenőrizve 2026-09-06.)*

⛔ **Öt helyen viszont a régi szó maradt a kód belsejében, mert ott NEM a domain-fogalmat jelenti. ✅ Csaba megnézte és úgy döntött (2026-09-06), hogy maradjanak — ezeket ne írd át:**

1. **A „tartalmaz" ige** (`tartalmazza`, `tartalmazó`) és a **„tartalék"** — más szavak.
2. **A doboz belseje a felületen:** a `Modal` `{ cim, tartalom }` beállítása, a `.modal-tartalom` /
   `#fooldal-tartalom` / `kartya-fulsav__tartalom` osztályok, a `tartalomHtml`, `tartalomDiv`,
   `tartalomElem`, `fejlecTartalom`, `tartalomFrissitese`. Ezek bármilyen modal törzsét jelentik,
   nem a gondolatot. *(A `Modal.js`-ben egyetlen domain-jelentésű „tartalom" sincs.)*
3. **A szerkesztő blokk-mezője:** `blokk.tartalom` — *a blokk szövege*. ⭐ Ez **tárolt adat** is
   (`szoveg[].tartalom` minden gondolatban), és a `SzovegSzerkeszto.get/setTartalom()` ugyanez.
4. **Az esemény lenyomatolt része** a P2P koinoban: `TARTALOM_MEZOK`, `tartalomResz` — ez MINDEN
   esemény „tartalma", nem csak a gondolatoké.
5. **A `kanonikusProba.js` regressziós horgonya** — ⚠️ **befagyasztott bemenet**: ha átírod, a
   lenyomat elszakad a 2026-08-27-i mérésétől, és a próba értelmét veszti. *(Az átnevezéskor kétszer
   is elbukott — helyesen.)*

⏸️ **És egy nyitott kérdés:** a **D3 „tartalmi réteg"** (adatosztály: tudatpont-replikált, elveszhet)
maradt a régi néven, mert nem csak gondolatokat tartalmaz — nevek és személyes adatok is ott élnek.
A „tartalmi módosítás" (a módosítás fajtája, szemben az áthelyezéssel) szintén maradt.

## Futtatás

### A program (Fázis 2)

```bash
node koino.js              # az állapot: gondolatok, szerkesztési és általános javaslatok és egyezmények
node koino.js koino "név" [leírás] [nyilt] [profil=nev,telepules]  # ⭐ koino létrehozása — alapból ZÁRT (D89/2; a betartatás az E-vel)
                                 # (profil=: a kötelező profil-mezők — a meghívás csak a profil lenyomatával érvényes, D93/5)
                                 # ⭐⭐ D118/2: a koino NEVE a létrejötte lenyomata (43 jel); a `KOINO_AZONOSITO` csak helyi
                                 # becenév (alapból `sajat`, a `becenevek.json` jegyzi); argumentum nélkül kiírja a nevet
                                 # ⭐ D118/2 (①b): a koino SZABÁLYAI `kulcs=egész` alakban (tudatpontKeret, kategoriaKorlat,
                                 # tanusitasKell, felhatalmazasKell, koinonPeldany, elfogadasiKuszob, reszveteliKuszob,
                                 # minimumDontesiIdo, maximumDontesiIdo) — a létrejöttébe MIND bekerül, a meg nem adott a mai értékkel
                                 # (⭐⭐ D130 ③f: koinonPeldany = a koinon egy darabjának tartói, alapból 20)
                                 # ⭐⭐ D118 (②a): tove=<a tő neve vagy becenéve> — a SARJ létrejötte (KZ2: a tő
                                 # tagja hozhatja létre); a tő szabályait (a meg nem adottakat) és zártságát átveszi
node koino.js koinoverzio "<név>" [leírás] [nyilt] [szabályok…] [pont=N] [becenev=<b>]  # ⭐⭐ D119 (①a): a SARJ a
                                 # mostani koinoban egy KOINO-VERZIÓ kártyával: a futó program kód-csomagja a kártyára (a tő
                                 # fájl-tárába), a sarj létrejötte a kód nevével, a kártya és a pont rá (a feltöltő bekapcsolódik — a tőben megmarad);
                                 # a `koino … tove=` ugyanez. A `koino` (argumentum nélkül) kimondja, ha a készüléken MÁS verzió fut
node koino.js bekapcsolodas <a sarj neve vagy becenéve> [elhagy=<az>,…] [fájl]  # ⭐⭐ D127: a BEKAPCSOLÓDÁS egy sarjba
                                 # (a tő a mostani koino — itt megmaradsz, itt semmi nem íródik): a láncom és a hozott szeleteim
                                 # múltja a sarjba, a bekapcsolódás ott (a vágáskori tagság kell; a hozott pontok a sarj
                                 # keretébe — KZ3); fájlba is
node koino.js meghivo "<a meghívott teljes neve>" kijelentem  # ⭐⭐ D122: a MEGHÍVÓ KIÁLLÍTÁSA (a nyilatkozattal) — két sort ad, a
                                 # végükön ugyanaz a meghívó: a Termuxét és (232.) a Windowsét (a PowerShellbe vagy a cmd-be) — egy
                                 # hónap, egyszer használható; `meghivo visszavon <az>`, `meghivok`
node koino.js csatlakoz <meghívó>          # ⭐⭐ D122: a meghívóval — csatlakozás, a meghívó társnak, belépés; a meghívó gépe a
                                 # következő cserénél MAGÁTÓL meghív (a belépő a kapu személy-körében bizonyítja, hogy nála a titok)
node koino.js meghiv <horgony>              # a kézi meghívás (a 4. szabály kézi útja)
node koino.js csatlakoz <a koino neve> [becenev=<b>] [felulir]  # ⭐ D118/2: a becenév mostantól ennek a koinonak a neve — a létrejöttét
                                 # és a többit a csere (vagy a `behoz`) hozza; utána `belep`. A `behoz` egy egyértelműen
                                 # egy koinoé fájlnál magától is csatlakozik, ha a becenév még nem jegyzett
                                 # ⭐ D119 (⑥): `becenev=<b>` — a lap alakja („🔗 Csatlakozás egy koinohoz…”): a mostani becenév
                                 # marad, az új koino a megadottat kapja; egy koino-verzió kártyáról ismert sarj létrejötte a
                                 # kártyából a tárába kerül — az erdő futó őrjárata a következő körében felveszi
node koino.js allapot 3    # mi lesz 3 nap múlva (a döntési idő napokban mérhető)
node koino.js mentes <fájl>                   # a kulcs kimentése (ez te vagy)
node koino.js telepites [feljegyez rendszer=windows|termux [node=koino|elotte] [ikon=<út>]]  # ⭐⭐ D136 (①): mit tett fel a
                                 # koino a készülékre (koino-adat/telepitesi-feljegyzes.json; a telepítők hívják — a kulcs létrejötte előtt)
node koino.js telepites engedely [lista] | elutasitas | csomagok   # ⭐⭐ D136 (④): a Termux engedély-kérdése (a telepit.sh
                                 # hívja): a kép és a kód (0 nincs kérdés, 10 a teljes kép, 11 a változás); a „nem” (törlés / vissza-
                                 # állítás — csak a ~/koino-ban); a koino sora tette csomagok
node koino.js eltavolitas [koino <becenév>] [igen] [nyugtazom] [csomag=<név>]  # ⭐⭐ D136 (②): a koino törlése erről a
                                 # készülékről — az egész program, vagy egy koino; `igen` nélkül csak a terv (terminálban rákérdez);
                                 # a csere-kulcs nyugtázása, ha ez a kezelő; a Node.js / a Termux-csomagok csak `csomag=`-val
node koino.js visszatolt <fájl> [felulir]     # ⭐ …ÉS A VISSZAHOZÁSA (2026-09-15)
                                 # ⛔ A kulcs-biztosítás ELŐTT fut — különben a próbálkozás
                                 # pillanatában ÚJ azonosság létrejönne (mérve). A `felulir`
                                 # kimondott engedély: meglévő kulcsot némán nem dobunk el.
node koino.js torol <azonosító> [indoklás]     # ⭐ SZERKESZTÉSI javaslat (törlés) (5.5, 2026-09-07)
node koino.js athelyez <mit> <hova|gyoker>    # ⭐ SZERKESZTÉSI javaslat (áthelyezés)
node koino.js egyesit <az1>,<az2> <új cím>    # ⭐ SZERKESZTÉSI javaslat (egyesítés) (az ELSŐ nyeli be a többit)
node koino.js szavaz <javaslat> ellenez kulonag  # ⭐ KÜLÖNVÁLÁSI igény: ha ellened megy, viszem a régit
node koino.js belep [alapítás]                # ⭐ A SAJÁT azonosság-szeletem (D56)
                                 # A kiírt horgonyt add meg annak, aki behív.
node koino.js meghiv <horgony>                # ⭐ 1. LÉPCSŐ: tagság
node koino.js felhatalmaz <horgony>           # ⭐ rábízom a tanúsítást (D60)
node koino.js tanusit <horgony>               # ⭐ 2. LÉPCSŐ: pénztárca (D11)
node koino.js bemutatkoz <horgony>            # ⭐ találkoztunk (D62 — csak kölcsönösen)
node koino.js visszavon <horgony>             # ⭐ a felhatalmazás visszavétele (csak ELŐRE hat)
node koino.js lattam                          # ⭐ buli-elismerés (D61)
node koino.js altalanos "Az álláspont" <hely> [indoklás]  # ⭐ ÁLTALÁNOS javaslat (D27)
                                 # (a hely KÖTELEZŐ: az határozza meg a hatókört — D27/4)
node koino.js allast <egyezmény> csatlakozik  # ⭐ ÁLLÁSFOGLALÁS általános egyezményről (D27)
node koino.js ertek <az> 51 0 86400 604800    # ⭐ ÉRTÉK JAVASLAT (küszöbök) — eddig CSAK a felületről ment
node koino.js felszabadit [buli]              # ⭐ a törölt gondolatokra tett pontod visszavétele
                                 # (magától is megy: az őrjárat minden körében, megülepedés után)
node koino.js hozd <azonosító> [cím] [port]   # ⭐ BÖNGÉSZŐ-LEKÉRÉS: EGY entitás elhozása
                                 # (a rendes csere mindent hoz; ez válogat — a szelet-címjegyzékből
                                 #  vagy a társ-listából keres, és megjegyzi, kinél volt meg)
node koino.js cimjegyzek [hirdet [port] | keres <az> | gyoker [darab] | hirdetes <n>]
                                 # ⭐⭐ D91/3: A CÍMJEGYZÉK A DHT-N — mit hirdetek (a gyökér-darabom; szeletet csak
                                 # a `hirdetes <n>` beállítással), és ki tartja, amit keresek (vakított téma)
node koino.js kerelem fejlecek <az|gyoker> [cím] [port] [n] [mely]  # ⭐⭐ D92: a KÉRELEM — a fejlécek össz-pont szerint
                                 # (D102: `mely` — a tartó maga jár be legjobb-először, a hajtásszámmal), mintákkal ellenőrizve → az átmeneti tárba
node koino.js kerelem torzs <az> [cím] [port]  # …és a törzs (szöveg-darab, fájlok) — csak a vállalótól (D84/1)
node koino.js kerelem fejlecek <az|gyoker>    # ⭐⭐ D92/1: CÍM NÉLKÜL a kérelem FÜGGŐ lesz — a tartóit a G adja,
                                 # a kopogtató témáikon jelentkezünk, és az őrjárat a következő buliban kéri
node koino.js kerelem szelet <az>             # …egy szelet függő kérelemként (továbbadható — D92/1 (c))
node koino.js kerelem                         # …a függő és a kész kérelmek
node koino.js ter [rendezés] [irány]        # ⭐ A BELÉPŐ TÉR (5.6): a koinok, amiket ismerek (D119 ⑥: és fut-e az
                                 # őrjáratuk — ha nem, az erdő indító parancsa; a lapon ugyanez, és a „🤝 Társak…” a `tars`)
node koino.js fajlok                        # ⭐ MELY KÉPEK/FÁJLOK HIÁNYOZNAK a készülékről
node koino.js torzs [<entitás> [<lenyomat>|kod]]  # ⭐⭐ D120: a TÖRZS-HATÁR — mi nem jön magától (a határ fölötti elemek
                                 # a méretükkel: nagy kép, a kártya kód-csomagja), és a kérésük (a következő csere hozza el)
node koino.js tabla                         # ⭐⭐⭐ A HIRDETŐTÁBLA (2026-09-20): a kötéseim
node koino.js tabla kiir [cím] [port]       #   …az új címem a társaim rekeszébe (titkosítva)
node koino.js tabla olvas                   #   …és hol vannak ŐK most (a néma kötések)
                                 # ⛔ A tábla-kulcs NEM az azonosságod (D6) — külön kulcs.
node koino.js felulet [port]  # ⭐ A FELÜLET (5.1): helyi kapu a 127.0.0.1-en, a böngészőnek.
                                 # Kiír egy címet, benne az indításkor generált jelszóval.
                                 # ⚠️ NE keverd a `kapu` paranccsal — az a ROUTERT kéri meg.
node koino.js kivisz <fájl> [mind|sajat|<azonosító>]  # ⭐ A KÉZI ÚT: események fájlba
node koino.js behoz <fájl>                    # ⭐ …és fájlból — HÁLÓZAT NÉLKÜL (4. szabály)
node koino.js vallalas                         # ⭐ B/1–B/2: mit tartok — a vállalásom (tartós) és az átmeneti tár (eldobható)
node koino.js profil nev="Kovács Anna" telepules=Pécs  # ⭐ D93/5: a Profil (a darab sózva a fájl-tárba, az esemény csak a lenyomat)
node koino.js tagsag                          # ⭐ D93: tag vagyok-e (a láncom mélysége) + a tagsági csomag kiadása; D94: ha 2. lépcsős, a tanúsítások bemondása
node koino.js jelzes [horgony]                # ⭐ D93/6: a kontraszt-jelzés kérésre — kiket tanúsított, van-e önálló életük (a szeletekből;
                                 # a hiányzó szeletekhez a `hozd`-ot mondja). ⛔ SZÁM, nem ítélet
                                 # ⛔ D93/1: a NEM TAG pontja, szerkesztési vagy általános javaslata, szavazata NEM számít (függőben, nem vád) —
                                 # a `pont` és a `szavaz` ezt kimondja; a meghívás után ugyanaz az esemény számít
node koino.js felderites [<ág|gyoker> [K] [mélység] [torzs] [MB] | torol <az>]  # ⭐ D112: a FELDERÍTÉS — egy ág egyszeri
                                 # pillanatképe a háttérben (az őrjárat viszi), rögzítve; argumentum nélkül a lista és az állás
node koino.js tomorit [proba]                 # ⭐ D75/1, D73: a tár tömörítése — ami kiesett a vállalásomból, az átmeneti tárba
                                 # (+ D112 ①: a fájl-tár kerete — a nem vállalt törzs a 50 MB fölött kiesik, a legrégebben érintett előbb)
                                 # (csak az író; az őrjárat naponta egyszer magától; a `proba` csak számol)
node koino.js kiszolgalas [mindent|alap]      # ⭐ D83/2, D95/1: a „mindent” készülék a nagy szeleteket is egészében tartja
                                 # (az önkéntes teljes tartó: a többinek összegzi őket); az alap 1000 esemény fölött összegez
node koino.js kiszolgalas keret <MB> <kérés> | keret alap  # ⭐ D109 (⑤): a kiszolgálási keret óránként (a kiinduló
                                 # szám helyett) — a parancs az elmúlt órát is kiírja (a futó kiszolgáló `keret.json`-jéből)
node koino.js kereso [felajanl <fájl> | behoz <fájl> | kivisz <fájl>]  # ⭐ D107 L1 (a kereső-réteg ③): a kereső-tár — a
                                 # régióim és a bejegyzéseim; a kézi út: a gondolataim bejegyzései fájlba, és fájlból ugyanazon a kapun
node koino.js kereso felajanl [<cím> <port>]  # ⭐ D107 L4 (④c): a felajánlás — közvetlenül egy tartónak, vagy (cím nélkül)
                                 # a DHT-n keresi a régióim tartóit, és függő kérelmeket vesz fel (az őrjárat magától is, ~20 percenként)
node koino.js kereso keres "<kérdés>" [<cím> <port>]  # ⭐ a kereső-réteg ⑤: a kérdés a hálózaton — a tartónál (vagy cím
                                 # nélkül a DHT-n talált tartóknál); a találat ellenőrizve az átmeneti tárba
node koino.js osszegzes                       # ⭐ D95/1: a lezárási összegzések kiadása (nagy szelet teljes tartójaként —
                                 # az őrjárat magától is) és a kapott, mintákkal ellenőrzöttek
node koino.js csomag [javaslat]               # ⭐ D85 T3 (B): a lezárt, több érintettes döntés csomagja a töredékekbe
                                 # (az őrjárat a saját szerkesztési vagy általános javaslataimra magától kiadja; ismételhető)
node koino.js ellenoriz                       # ⭐ D82: a tár MINDEN eseménye körül bizonyítható ellentmondás (+ D98: a lánc-ellenőrzés állása)
                                 # → bejelentés a vádolt azonosság-szeletébe (a csere és a `behoz` után magától is)
                                 # A fájl alakja a táré: a másolt esemenyek.jsonl is behozható.
                                 # ⛔ A kapu UGYANAZ: az átírt esemény itt is elbukik.
node meres/mind.js         # a 1406 önpróba
node meres/mind.js fa      # ⭐ egy témakör (csoport): alap · allapot · felulet · csere · fajl · fa · parancssor
KOINO_PROBA="részlet" node meres/mind.js parancssor  # ⭐ csak a nevükben ezt tartalmazó próbák (kimondja magát)
node meres/skalaMeres.js   # SKÁLA-MÉRÉS (nem önpróba: számokat ad, nem igen/nem-et)
node meres/szeletTarMeres.js [darab]  # ⭐ A TÁR ALAKJA (49.): szelet-fájlok vs egy adatfájl + mutató,
                                 # és a valódi tár megnyitása (D73) — alapból 100 000 esemény, ~6 perc
node meres/tartomanyMeres.js [darab]  # ⭐ A TARTOMÁNY-EGYEZTETÉS ÁRA (50.): 1 eltérés 100 000 közt → bájt
                                 # (egy halmazként és két szinten: szeletek, aztán az eltérő szelet)
node meres/csereMeres.js [darab]  # ⭐ A SZELETENKÉNTI CSERE A VONALON (51.): 1 eltérés és „nincs újdonság" bájtban
node meres/osszegzoFaMeres.js [n]  # ⭐ AZ ÖSSZEGZŐ MERKLE-FA ÁRA (52., D78): bizonyíték bájtban, idők, a teljes lista
node meres/esemenyMeretMeres.js    # ⭐ AZ ESEMÉNY MÉRETE A BIZONYÍTÉKKAL (53., D81; 54., D85/2; 56., D85 T3): gondolat, pont-esemény, szavazat, szerkesztési javaslat bájtban
node meres/dontesiCsomagMeres.js [N ...]  # ⭐ A DÖNTÉSI CSOMAG MÉRETE (55., D85 T3): ~2,5–3 KB résztvevőnként; 1000-ig egy esemény
node meres/titkositasMeres.js [darab]  # ⭐ A CSERE TITKOSÍTÁSÁNAK ÁRA (57., D89/1): nyíltan vs titkosítva — nincs újdonság +406 B, fájl +3,7%
node meres/zartKapuMeres.js       # ⭐ A ZÁRT KOINO KAPUJA A DRÓTON (64., D93/3): ismert társnál +0 B; első találkozáskor +0,5 KB, csomaggal ~1,1 KB/lépés
node meres/lepcsoMeres.js [N] [F0]  # ⭐ A 2. LÉPCSŐ BIZONYÍTÉKA (65., D93/4): a teljes zárvány közel lineáris; a szúrópróba logaritmikus
node meres/szigoruMeres.js [p] [küszöb]  # ⭐ EGY KÉSZÜLÉK TERHE A SZIGORÚ (b) ALATT (66.): teljes vállalással ~√N, két fokúval konstans
node meres/osszegzesMeres.js [k]  # ⭐ A LEZÁRÁSI ÖSSZEGZÉS ÁRA (67., D95/1): ~60–70 KB döntésenként, logaritmikus
node meres/rajKorMeres.js [N] [S] [V]  # ⭐ A RAJ A KÖRBEN (69., szimuláció): csak kötéssel 0,3% ér körbe; „változott előre” R = 2: medián 1, 99% 9 kör
node meres/tarsEmlekezetMeres.js [n ...]  # ⭐ A TÁRSANKÉNTI EMLÉKEZET (70.): emlékezet nélkül és vele — a változott közös szeleteknél
                                 # az első szint a nyílt forgalom 25–62%-a; az F-fel elmarad (`uzenetMeres` műszer; KOINO_BONTAS=1)
node meres/lancKorMeres.js [n ...]  # ⭐ A LÁNC-KÖR ÁRA (71., D98/2–4): kérdezett eseményenként ~0,6–0,8 KB, logaritmikusan; a szerző a
                                 # részfa-gyorsítótárral 9–42 ms (nélküle 5000 eseménynél 1,9 s)
node meres/bekapcsolodasMeres.js  # ⭐ A BEKAPCSOLÓDÁS ÁRA (82., D118 ④ — D127 óta egy esemény): ~1 KB tagsági lépésenként (13 lépés
                                 # 13,8 KB), a létrejöttek lánca ~0,8 KB szintenként — mind egyszeri
node meres/kodCsomagMeres.js [régi-commit]  # ⭐ A KÓD-CSOMAG (84., D119): a teljes program a koino-verzió kártyán —
                                 # 331 fájl / 6,4 MB (egyben tömörítve 1,9 MB), a jegyzék 28,5 KB; egy új verzió ~1–2,5 MB
node meres/magMeres.js [kezdő-commit]  # ⭐ A SZÁMÍTÁS MAGJÁNAK STABILITÁSA (89., D123): a mag (a kép és a kapu import-zárványa)
                                 # commitonként a git-ből — 10-24 óta 36 commitból 4 változtatta, mind kóddal (komment csak: 0)
node meres/kulcsMeres.js [a–g]  # ⭐ A KULCS (93., ET-3): a mai elágazás (két készülék egy kulccsal), a bemondott összeg két láncon,
                                 # az esemény mérete a készülék-mezővel, a láncok összefésülése, a kriptográfia (X25519 csonkol), az őrzők,
                                 # (g) a keret átfolyása (egy ellopott készülék határ nélkül / határral)
node meres/erdoCsereMeres.js [k ...]  # ⭐ AZ ERDŐBELI CSERE ÁRA (85., D119 ③; 86., D120): két készülék, k koinos erdő —
                                 # a „nincs újdonság” csere koinonként ~2,2 KB / ~200 ms (lineáris), a nyitás `cs` jele koinonként
                                 # +46 B; a nem vállaló a kártyák kódjából csak a jegyzéket hozza (29,5 KB — a D120 előtt 6,5 MB)
node meres/ketRetegMeres.js [N ...]  # ⭐ A KÉT RÉTEG ÁRA (83., D118 ③): a sarj első képe ~1,6× a tő nélküliének, a múlt
                                 # gyorsítótárával kisebb; a szintekkel enyhén nő (minden szint a tövek szerkezetét újraolvassa)
node meres/darabMeres.js [gondolatok ...]  # ⭐ AZ ÖSSZ-DARAB A VONALON (81., D116): a fejléc-kérdések bájtjai (KOINO_KOD=<régi
                                 # koino/js> a régi kóddal, KOINO_MINTA=kd,kg,td,tg a minta-számok) — a mély kérés +9–12%
node meres/korUtemMeres.js [perc] [port] [--friss]  # ⭐ A KOPOGÁS ÜTEME (80., D115): egy valódi őrjárat a valódi DHT-n — hány
                                 # percforduló marad ki (előtte 8-ból 1, az induló kör tábla-írása miatt; utána 0)
node meres/bejaroMeres.js [N ...]  # ⭐ A LEGJOBB-ELŐSZÖR BEJÁRÓ ÁRA (74., D101/M1, szimuláció): egy friss készüléken egy oldal a mai
                                 # menettel 80–114 perc (a NAT-os késés × a szintek), ha a tartó maga jár be ~40 perc (javítva 2026-10-18), „mindent” tartóval 1 kör
node meres/bejaroMeres.js --felderites [N ...]  # ⭐ A FELDERÍTÉS ÁRA (77., D108/1): a legjobb-először első K fejléce és a K törzse —
                                 # K = 200: 2,5–4,3 óra + ~1–1,5 óra a törzs (~145 készülék); „mindent” tartóval percek
node meres/kiszolgalasMeres.js [gondolatok ...]  # ⭐ MENNYIBE KERÜL EGY KÉRÉS KISZOLGÁLÁSA (76., D108): a válaszok kicsik, a
                                 # törzs ≤ 128 MB; az állapot kérésenként újraszámolva a tárral nő (125 000 eseménynél ~1,1 s)
node meres/keresoMeres.js [N ...] [--prozai] [--B=256] [--T=512]  # ⭐ A KERESŐ-RÉTEG ÁRA (75., D105, szimuláció): a gyakori
                                 # szó fiókja osztódás nélkül a koinoval nő (1M gondolatnál ~31 MB), vele ~1,4 MB; a (C) kulcs 91–96% találat
node meres/reszvetelMeres.js [n ...]  # ⭐ A „NINCS ÚJDONSÁG” CSERE A SZIGORÚ (b) ALATT (68.): saját halmazzal 6–300 KB, csak a közössel 702 B;
                                 # D97/1 (közös halmaz): első találkozás 2,9–28,3 KB, utána 1,3 KB
node meres/dhtTarsMeres.js [témák] [percek]  # ⭐ A BEP 5 A VALÓDI DHT-N (58., D91): bejelentés ~9 KB, keresés ~3 KB, a háló 30–60 perc alatt felejt
node meres/rajMeres.js [N] [körök] [szabályok]  # ⭐ A RAJ KIALAKULÁSA (59., D91, szimuláció): L = 8, fele friss / fele véletlen → ~99,5% egyben
node meres/kerelemMeres.js [kérelmek]  # ⭐ A KÉRELEM ÚTJA (60., a D átvizsgálása, szimuláció): az elárasztás nagy koinoban ~semmit nem ad, a kopogtatás (randevú + lyukfúrás) 20% → 76%
node meres/osszPontMeres.js             # ⭐ AZ ÖSSZ-PONT BIZONYÍTÉKA (62., D92/5): egy minta 0,5–2,6 KB, a fejléc k = 8-cal 5–21 KB, a lebukás 1 − (1 − f)^k
node meres/tagsagMeres.js               # ⭐ A TAGSÁGI LÁNC (63., az E átvizsgálása): természetesen logaritmikus (1M tagnál ~13 lépés, ~16 KB), lánc-szerűen lineáris
node meres/lancFarokMeres.js            # ⭐ A TAGSÁGI LÁNC FARKA (78., D113): a LEGMÉLYEBB tag (~e·ln n) — a 64-et ~1,3·10^11 tagnál elérte volna,
                                 # a 256-ot a koino saját határáig (2^128) sem; a farok a pontos eloszlásból, a kivetítés tételekből
node meres/felszabaditasMeres.js  # ⭐ A MEGÜLEPEDÉS: hány buli kell? (13. mérés)
node meres/kuszobMeres.js  # ⭐ AZ ALAPÉRTÉK SÚLYA: számít-e a hallgató tulajdonos? (14.)
node meres/verzioMeres.js ir|olvas  # ⛔ A PROGRAM-VERZIÓ mint az állapot bemenete (15.)
node meres/resSebessegMeres.js    # ⭐ A FÁJL-ÁTVITEL SEBESSÉGE az átfúrt résen (16.)
                                 # ⭐⭐ 2026-09-14 óta: VESZTESÉG · ingadozás · lassú vonal
                                 # (a D67 alapvonala) — magvas véletlen, hogy összevethető legyen
                                 # ⭐⭐⭐ 2026-09-15 óta: TÖBB FORRÁSBÓL EGY FÁJL (29. mérés) —
                                 # KÉT sor egymás után: a forrás feltöltése ÉS a mi letöltésünk
                                 # (közös). A haszon a kettő arányától függ: ×2,7 … ×1,0
node meres/buliMeres.js    # ⭐⭐⭐ MENNYIT ÉR AZ ÖSSZEHANGOLT ABLAK? (30.) ÉS
                                 # HÁNY FRISS CÍM KELL? (34. — a válasz: nem a szám, hanem
                                 # a HORGONYOK aránya; K=0 és K=10 között nincs különbség)
                                 # Az igazítás ÉS az ismétlés együtt ×30 — külön alig.
                                 # A mai állapot MÉRETTEL romlik (8,9 → 70,3 perc), az új nem.
node meres/dhtMeres.js [kor 5 5]  # ⭐⭐⭐ A DHT MINT HIRDETŐTÁBLA (36.) — a VALÓDI BitTorrent DHT-n
                                 # KOINO_DHT_BELEPOK=nincs · KOINO_DHT_UJKULCS=1 · tesz / keres <kulcs>
                                 # KOINO_TUKOR=cím:port — a tükör (STUN) cseréje (2026-09-24, 40.)
node meres/kotesMeres.js   # ⭐⭐⭐ A KÖTÉS-HÁLÓ (35.): 3 kötés/készülék, hálózatváltás —
                                 # mentés nélkül egy nap alatt szétesik, hirdetőtáblával ~1%
                                 # leszakadva; és a méhsejt vs véletlen (lépésszám)
node meres/udpLekepezesMeres.js   # ⭐⭐ TÚLÉLI-E a bemondott UDP-cím a buli-közt? (31.)
                                 # EGY készülék elég; a MOBIL adattal futtatva a döntő
node meres/meghivasMeres.js       # ⭐ A MEGHÍVÁSOS BELÉPÉS: védelem ÉS ár, hat változatban
                                 # (MELEGIT=1 · MEGTEVESZTETT=8 · MEGHIVO_KORLAT=10 · KOROK=60)
node meres/iranyokMeres.js [N K csúszás futás]  # ⭐⭐⭐ EGY CSERE ABLAKONKÉNT (47.): lassít-e? — és
                                 # a továbbadás (V3): a hír percek helyett másodpercek alatt
node meres/negyszeresCsereMeres.js 15 ketto  # ⭐⭐ A NÉGYSZERES CSERE (45.): címek × irányok
                                 # (csúszás mp · ketto|egy · ablak perc · ablakok) — 1·2·2·4 csere/ablak;
                                 # a D71 (ii) óta (46.) két címen is 1, csúszással 2
node meres/ebredesProba.js fut    # ÉBREDÉS-PRÓBA egy hálózaton: engedi-e az OS az ébredést
node meres/ebredesProba.js res <cím> <port>   # …és KÉT hálózat között: összeér-e a rés
                                        # (a fal órájához igazított ablakokban — ez a „buli"); utána: olvas
```

⭐ **A valódi üzemmód: `node koino.js orjarat [perc] [port]`** — a készülék **magától dolgozik**: nyitva tartja a kaput (postaláda) ÉS időnként végigmegy a társ-listán. *Csaba vette észre, hogy eddig minden csere kézi indítású volt, pedig a D33 terve erre épül.* Egy „nincs újdonság" csere a résen **1,2–1,7 KB** (43. mérés; TCP-n 334 bájt volt). ⚠️ Két készülék között ma körönként akár **négy** is lemegy (két cím × két irány, 43. mérés; a 45. mérés szétszedte: a két tényező független, és terepen egy címen is két csere megy percenként) — egyperces körrel ez társanként ~8 MB/nap, ötperccel ~1,6 MB. ⭐ A címek tényezőjét a D71 (ii) megszüntette (46. mérés: két címen is 1 csere/ablak); az irányokét a (iii) döntés felezné. ⚠️ Ez NEM sérti az 5. szabályt: a kör végén minden elenged, a készülék alszik a következőig.

📱 **Telefonra telepítés (Termux + Node):** [`docs/telepites_telefon.md`](docs/telepites_telefon.md) — ⭐ **2026-11-01 óta EGY bemásolt sor** (a „legegyszerűbb út”: `pkg` + `git clone` + `termux/telepit.sh` — az Ed25519 vizsgája, a `koino` parancs a Termux PATH-ján, és az indítás; utána minden indításhoz `koino`, a program parancsai `koino <parancs>`-ként; `termux/indit.sh` — a két folyamat, a lap a böngészőben, az őrjárat csak a csatlakozás után, Ctrl+C mindkettőt leállítja; Csaba: a D30 marad, a Termux marad, saját alkalmazás nincs; ⭐ D123 ② óta a sor a már telepített programot is frissíti — `git fetch` +
`reset --hard`, a futó régi koinot a `telepit.sh` leállítja) · a Szakasz 2 / 4. lépéséhez. 💻 **Windowsra (2026-11-04, elágazás 232):**
[`docs/telepites_windows.md`](docs/telepites_windows.md) — a meghívó 💻 sora (a PowerShellbe vagy a cmd-be): a GitHub zip-je (⭐ D123 ②: a régi
MELLÉ, `koino-uj` — az új `telepit.ps1` a futó régit leállítja, és cserél; a régi `koino-regi`), a Node a
`winget`-tel, `windows/telepit.ps1` → `indit.ps1` (a két folyamat egy konzolban, Ctrl+C vagy az ablak bezárása leállítja), az
adat `%USERPROFILE%\koino-adat`, a további indítás az asztali „koino” ikon, a parancsok `koino\windows\koino.cmd <parancs>`. `git clone --depth 1` a nyilvános tárból. A program **önmagában futtatható**: 364 fájl, 7129,4 KB (egyben tömörítve ~1,9 MB — 84. mérés), nulla függőség — *ugyanaz a szám, mint a 6. szabálynál; ha az egyik változik, mindkettőt vezesd át.* ⚠️ A mércét a 6. szabály mondja meg: **bájtok összege, nem `du`**.

**Két készülék egy gépen** (Szakasz 2 / 1. lépés — a `KOINO_ADAT` két külön „készüléket" ad, saját kulccsal):

```bash
KOINO_ADAT=./adat-A node koino.js figyel 7373
```

⭐ D118/2 óta a B-nek előbb meg kell mondani, melyik koinohoz csatlakozik (a nevét az A-n a `koino` parancs írja ki):

```bash
KOINO_ADAT=./adat-B node koino.js csatlakoz <az A koinojának neve>
```

```bash
KOINO_ADAT=./adat-B node koino.js csere 127.0.0.1 7373
```

**Több társ** (Szakasz 2 / A. lépés): a `tars` paranccsal felvett címekre a `csere` érv nélkül is elmegy — és **egy elérhetetlen társ nem dönti el a kört**:

```bash
node koino.js tars 127.0.0.1 7373 "A készülék" && node koino.js csere
```

⭐ **A `figyel` = POSTALÁDA** (D34, C. lépés; 2026-09-26 óta az állandó UDP-kapun): aki fogadni tud, az átveszi mások eseményeit, eltárolja, és a következő beszélgetésnél továbbadja. **Nem élő továbbító** — nem kell egyszerre online tartania két felet (ez a TURN drágasága). Mérve: Anna és Béla egyike sem nyitott kaput, csak Cilihez szóltak ki — mégis mindkettő mindent megtudott. ⚠️ **Egy `figyel` = EGY koino** (a `KOINO_AZONOSITO` indításkor dől el). Aki két koinonak is tagja, két `figyel`-t futtat, két porton. A protokoll a `LENYOMAT`-ban megmondja, melyik koinoról beszél, és **eltérésnél a csere azonnal, tisztán véget ér** (1 kör, ~334 bájt) — mérve, mert korábban nem így volt.

⚠️ **A KOINO NEM BÖNGÉSZŐBEN FUT (D29, 2026-08-28).** Csaba döntése: *„hagyjuk is el a böngészős részt, mert csak bezavar. A tiszta P2P kapcsolatra koncentráljunk."* Indok: a böngésző korlátai nem a koino korlátai — egy lap nem tud portot nyitni, nem fogad kapcsolatot, elrejti a saját címeit, és bezáráskor eltűnik; a P2P-hez emlegetett infrastruktúra (jelzőpont, STUN, továbbító) jórészt EBBŐL következik. A böngésző később lehet egy kliens, de nem ő szabja meg, mire képes a koino.

- **Nincs telepítendő függőség** — a kriptográfia a Node beépített WebCryptójából jön (Ed25519 natívan). Az adat a `koino-adat/` mappában él, **hozzáfűzhető** fájlban (soronként egy aláírt esemény); máshová a `KOINO_ADAT` változóval tehető.
- **Önpróbák:** `node meres/mind.js` — 1395 próba 64 fájlban (egy próba kaphat **ismert hiba** jelet: a javításig bukik, de a sort nem pirosítja be — ha átmegy, az bukás; ma egy sincs); a kilépési kód 1, ha bármi bukott. ⭐ **Témakörönként (2026-10-01):** `node meres/mind.js <csoport> [<csoport> …]` — **alap** (kanonikus, kulcs, esemény, tár, író, átmeneti, keresőtár, keresőmegújítás) · **allapot** (állapot, javaslat, szabály, egyezmény, döntési csomag, össz-pont, felszabadítás, identitás, tagság, értesítés, felderítés, koinolánc, kétréteg, bekapcsolódás, koinoverzió) · **felulet** (kapu, pakli, tér, csereállapot) · **csere** (csere, fájlcsere, társak, tartomány, titkosítás, udpkapu, kötés, tábla, dht, címjegyzék, kérelem, összegzőtartás, tagságkísérő, gyökérdarab, kereső, közöshalmaz, részvétel, társemlékezet, vizsga, kiszolgálásikeret, keresőrégió, mélységtanulás, felajánlás, keresés, meghívó) · **fajl** (fájl, fájligény, fájlkérelem, fájlátvitel, szövegdarab) · **fa** (összegzőfa, láncgyökér, ellentmondás, észlelő, láncellenőrzés) · **parancssor**. Egy próba-fájl a nevével (`mind.js eszlelo`), és ha a neve csoport is: `mind.js csak csere`. A szűrő **pontosan** illeszkedik (a régi részszó-szűrő a `tar`-ra a `tarsak`-ot is indította), és a részleges futás az összegzésben kimondja magát (`Csak: fa — 4 próba-fájl a 40-ből`). ⭐ **Egy próba a nevéből (2026-10-05):** `KOINO_PROBA=<részlet>` — csak az a próba fut, amelynek a nevében benne van (a hosszú parancssor-csoportból egyet); a fejléc és az összegzés kimondja (`Szűrve: …`). ⛔ **A besorolás-őr:** minden próba-fájl pontosan egy csoportban van, és a `meres/` minden `*Proba.js` fájlja be van kötve (kivétel a `NEM_ONPROBA` listán: az `ebredesProba.js` mérés) — ha nem, a `mind.js` semmit nem futtat (kilépési kód 2), és megnevezi, mi hiányzik. *Új próba-fájlnál tehát a `CSOPORTOK`-ba is be kell írni.* Nincs teszt-könyvtár. A koino részletes naplója alapból néma, `KOINO_NAPLO=1`-gyel kapcsolható be.
- ⚠️ A `koino.js` **fejlesztői eszköz**, nem a koino felülete — a valódi felület a prototípus pakli-nézetét veszi át (lásd [`docs/felulet_terv.md`](docs/felulet_terv.md)).

## Architektúra

### 🚧 A program — P2P, a készüléken fut

Nincs szerver és nincs adatbázis-kiszolgáló: **minden művelet egy aláírt esemény**, az állapot pedig ezekből **számítódik** (D17). Terv: [`docs/szakasz1_terv.md`](docs/szakasz1_terv.md).

- `js/kulcs/kulcsTar.js` — a kulcspár (Ed25519, natív WebCrypto): létrehozás, tárolás, mentés, visszatöltés. **A kulcs a személyazonosság** (D15) — nincs jelszó, nincs bejelentkezés. ⛔⛔ **A visszatöltés az EGYETLEN művelet, ami eldob valamit** (mindenütt máshol hozzáfűzünk), ezért kimondott `felulir` kell hozzá — és az őr a **rétegben** van, nem a parancsban: *ha a hívóra bíznánk, az egyik út megtenné, a másik elfelejtené.* ⭐ **És a név a kulcsból jön, nem a fájl szavából:** a leírás `azonosito` mezője kényelem, a valódi azonosító a nyilvános kulcsból **számítható** — ha a kettő eltér, a fájlt átírták (*egy második, hazudható forrás ugyanarról nem érték*).
- `js/esemeny/kanonikusAlak.js` — ⚠️ **a legveszélyesebb részlet**: ugyanaz az adat MINDIG ugyanazokat a bájtokat adja. Szabályok: rendezett mezőnevek · **csak egész szám** · NFC-normalizált szöveg. Ha ez elromlik, két gép sosem ért egyet.
- `js/esemeny/esemeny.js` — aláírás és ellenőrzés; az esemény **neve a gondolatának lenyomata** (mint a gitben). ⛔ **D77 (2026-09-27):** az `entitas` és a `GondolatLetrehozas` `tove`-ja csak azonosító alakú (`AZONOSITO_MINTA`) vagy null — mert a csere szelet-kulcsként mondja ki őket a vonalon. ⭐ **D85/1, /3 (2026-10-03): `bejelentesHelyei`** — hova jelentjük be az eseményt a saját szeletén kívül: a létrejöttét a tőnél, a `Javaslat`-ot (ami a saját szeletében él) minden érintettjénél, a lánc-gyökeres `Szavazat`-ot (ami a szerkesztési vagy általános javaslatéban él) a bizonyítéka kulcsainál (legfeljebb 64). ⭐⭐ **D118/2 (2026-10-24): a koino NEVE a létrejötte lenyomata** — az új alakú `KoinoLetrehozas` koino-mezője üres, minden más esemény a létrejötte azonosítóját viszi; `esemenyKoinoja` (melyik koinoé egy esemény — a kód minden koino-hasonlítása ezt hívja), `koinoLetrejotteE` / `koinoLetrejotteListabol` (a koino létrejötte EGY szabállyal: lenyomat-nevű koinonál csak az az esemény, amelyiknek az azonosítója maga a név); a kapu (`alakiHiba`) elveti a lenyomat-nevet mondó létrejöttét és az üres koino-nevű nem-létrejöttét. ⛔ A lelet: a szabad név mellett egy kívülálló egyetlen azonos nevű létrejöttével az alapító (és minden tag) döntéseit „nem ellenőrizhetővé” tette. ⚠️ A régi alak (szabad név) csak a próbák és a régi adat kedvéért él.
- `js/esemeny/koinoSzabalyok.js` — ⭐⭐ **A KOINO SZABÁLYAI A LÉTREJÖTTÉBEN** (D118/2 ①b, 2026-10-24): `ALAP_SZABALYOK` (a tudatpont-keret, a kategória-korlát, a tanúsítás-szám, a felhatalmazás alapértéke, a küszöbök alapértékei — ⛔ SOHA nem változik: csak a régi alakú és a még meg nem érkezett létrejötté), a határok és a kapu ellenőrzése (`szabalyokAlakiHibaja` — csak ismert kulcs, határon belüli egész; a keret ≤ 10 000, a D106 kivétele miatt), `koinoSzabalyai` (a létrejöttéből, a hiányzót a mai értékkel), `teljesSzabalyok` (az új létrejöttébe MIND — +206 B). A számítás minden helyen ebből: a szabály-réteg, a döntés, a lezárási összegzés, az identitás-nézet (a tárból: a koino neve a létrejötte azonosítója), a lánc-gyökér (a gyorsítótár a kerethez kötött), a lánc-ellenőrzés, az ellentmondás, az észlelő, a vállalás, a művelet (`koinomSzabalyai`), a pakli. ⛔ A meghívó-szám nem szabály (a modell része, 1). A 15. mérés megismételve: a régi alakú koino a program-állandóval hasad, az új nem.
- `js/esemeny/szovegDarab.js` — ⭐⭐ **A GONDOLAT SZÖVEGE KÜLÖN DARAB** (D72, 2026-09-26): az esemény a szöveg helyett a **hivatkozását** hordozza (`{ lenyomat, bajt }` — a kanonikus alak lenyomata, és ez a neve a fájl-tárban is), a szöveg pedig úgy jön a résen, mint egy kép. ⭐ A számítás a hivatkozást viszi az állapotba, tehát **minden gép ugyanazt az ujjlenyomatot számolja, akár lehozta a szöveget, akár nem**; a megjelenítés oldja fel, és ami még nincs meg, azt kimondja (D19). A régi (szöveget hordozó) események érvényesek maradnak. ⭐ A randevú egy megérkezett szöveg-darab képeit **ugyanabban a randevúban** elkéri (`ujKerhetok`), a kézi út (`kivisz`/`behoz`) a darabot is viszi, és a hamisat nem veszi be.
- `js/esemeny/halmaz.js` — ⭐ **AZ AZONOSÍTÓ-HALMAZ** (D73–D74, 2026-09-27): a rendezés és a halmaz-lenyomat **egyetlen helyen** — a tár `szeletLenyomata()`-ja és a tartomány-egyeztetés ugyanezt használja, így a teljes tartomány lenyomata mindig a szeleté (próba őrzi). ⭐ A lenyomat **hash, nem összeg** (D74). ⚠️ *(Átnézés, 2026-09-27 este:)* a csere a C 7–8. pontja óta **nem** a tár `szeletLenyomata()`-ját veti össze, hanem a `szeletEgyeztetes.js` halmazát (+ a hajtások létrejötte, − az alakilag hibás) — a kettő csak hajtás nélküli szeletnél egyezik, és a táré mögött ma nincs éles hívó. ⏸️ Hogy a szelet összegzése hol éljen, azt az **A** (az összegző Merkle-fa) alakja dönti el.
- `js/allapot/dontesiCsomag.js` — ⭐⭐ **A DÖNTÉSI CSOMAG** (D85 T3, a (B) — Csaba, 2026-10-03): egy több érintettes szerkesztési javaslat (egyesítés, csomag) döntéséhez a G1 tartóinak a G2-es rész bemenete is kell (az ÉS és a közös lezárás). A lezárás után egy aláírt `DontesiCsomag` hozza el a döntés bemenetének másolatait (`dontesBemenete`: a szerkesztési javaslat, a szavazatai a lezárásig, a többi érintett létrehozása, pont- és küszöb-eseményei — a felülírt régiek nélkül) — ⭐ a rész TÖREDÉKÉNEK szeletébe, és CSAK azt, ami a cél szeletéből hiányzik (`celbolHianyzik`; az 55. mérés erősítése miatt nem a gondolat szeletébe). A kapu a tartalmát is ellenőrzi (`dontesiCsomagEllenorzese`: minden belső esemény ugyanazon a próbán, csak a döntés bemenete; egy hamis az egészet elveti), a számítás a BEMENETÉBE bontja, nem a tárba (`csomagokKibontasa` — különben a G1-tartó a G2 szeletének egy darabját hirdetné). ⛔ A teljességéért senki nem kezeskedik (a (b) ezért nem cél) — egy teljesebb csomag pótolja, a számítás az unión fut. ⚠️ Ami a részvételhez kötött (a döntés ISMERETE és a töredék-részvétel), az a B/1-ben és a B/3-ban jön.
- `js/allapot/koinoLanc.js` — ⭐⭐ **A SARJ LÉTREJÖTTE ÉS A LÉTREJÖTTEK LÁNCA** (D118 ②a, 2026-10-24): a sarj létrejötte (`sarjLetrejotteE` — új alakú, `tove`-t mond) a létrehozó tagsági bizonyítékát hozza a tőben (`toveTagsag` = `{ horgony, lanc }`, a tő létrejötte nélkül — `toveTagsagaEpitese`); a kapu (`esemenyMentese`) a tő létrejöttével együtt ellenőriz (`sarjLetrejotteEllenorzese`: hiteles, a tőé, a horgony a létrehozóé, tagságot ad — KZ2; zárt tőnek csak zárt sarja — D118/5; a hiányzó tő nem végleges elutasítás). `letrejotteLanc` (a `tove` mutatókon a gyökérig, a tárból és a kapottakból; szint-korlát nincs — D106): a `beolvasztas` ezen veszi be a tő-létrejötteket (a gyökértől, előre), a `vonal.js` létrejötte-szelete és a `kivisz` a teljes láncot viszi. ⭐⭐ **②b a koino-szabály** (`koinoNezete`, `koinohozTartozik`): egy esemény a koino táráé, ha a koinoé, a láncon van, vagy egy tő eseménye a vágása előtt — a létrehozóé a lánc-pont (a sorszám a sarj létrejöttéé alatt), mindenki másé az óra szerint; a `beolvasztas` és a szelet halmaza (`egyeztetettEsemenyek`) ugyanezt hívja. ⭐ ③: `jelenbenSzamit` (a jelen réteg: a szerkezet mindenkié, a súly csak a költözőké, szintenként), `lancKoltozoi` (a létrehozó a létrejöttével; ④a: a beköltözésekből, a lánc-ponttal és az elhagyott entitásokkal — KZ3). ⭐⭐ ⑤b: `lancbanVan` és `lancNezete` — a szerző LÁNCA a koinoban (a költözőé a hozott előtaggal; a nem költöző tőbeli múltja nem a sarjbeli lánca, az ott 1-ről indul; a létrejötte nélkül a koino saját eseményei), egy szabály a lánc-végnek (`esemenyTar.js` `ujSajatHelye` — a művelet és az író), a lánc-gyökérnek, a művelet összegének, a vállalásnak és a lánc-ellenőrzésnek; a koino képe szintenként a lánc-ágat és a láncon ismert, de a jelenből kizárt sorszámokat adja a szabály-rétegnek. ⭐⭐ ④a: `bekoltozesEllenorzese` (a koino és a tő létrejöttével, a lánc-pont alakja, a VÁGÁSKORI tagsági bizonyíték — `toveTagsagaEllenorzese`, a létrejöttével egy szabály), `bekoltozesekEllenorzese` (a tagsági csomagban utazóké — a kapu és a társ tagsági ítélete hívja).
- ⭐⭐ **A KÖLTÖZÉS A FELÜLETEN (D118 ⑥, 2026-10-25)** — `koino.js` `koltozesElokeszitese` (semmit nem ír — a parancs, az
  előnézet és a végrehajtás ugyanezt hívja), `koltozesVegrehajtasa` (a kiköltözés, az első kitöltés, a beköltözés, a kézi
  út), `koltozesElonezete` (a saját koino ismert sarjai a készüléken: költözhetek-e és miért nem, a kerete, a hozott
  pontjaim), a kapun `GET`/`POST /api/koltozes` (csak a saját — indításkori — koinoból), `koinoTaraEgyszer` (a többi koino
  tára folyamatonként egyszer); `js/allapot/ter.js` (a beköltözés is horgony — `HORGONY_TIPUSOK`; a kártyán `tove`,
  `toveNev`, `toveIsmert`, `sarjak`, `enBekoltoztem`, `kikoltoztem`); a lap: `felulet/js/terNezet.js` (az erdő a
  kártyán), `felulet/js/koinoKoltozes.js` (a „🧳 Költözés…” ablak — `foMenu.js`), `css/components/koinoKoltozes.css`.
- `js/allapot/ketReteg.js` — ⭐⭐ **A KOINO KÉPE KÉT RÉTEGBEN** (D118 ③, 2026-10-24): `koinoKepe` — a három fázis (állapot, döntések, végrehajtás) EGY helyen (a parancssor `kepetKeszit`-je, a pakli és a művelet hívja); tőre épülő koinonál a múlt szintenként, a tő szabályaival, a vágás pillanatára (rekurzívan; a múlt képe gyorsítótárban, a bemenete lenyomata szerint), és a lezárt döntései rögzítve (`javaslatokSzamitasa` `rogzitettek`); a jelen bemenete `koinoLanc.js` `jelenbenSzamit` szerint (a szerkezet mindenkié, a súly csak a költözőké — `lancKoltozoi`: a létrehozó a létrejöttével). Tő nélküli koinonál a kép ugyanaz, mint eddig (próba: az ujjlenyomat bájtra). A bemenet `esemenyTar.js` `koinoBemenete` (a koino-szabály szerint). 83. mérés.
- `js/tar/kodCsomag.js` — ⭐⭐ **A KÓD-CSOMAG** (D119 ①a, 2026-10-25): a futó program teljes kódja tartalom-címzetten — a jegyzék `{ fajta: 'koino-kod-1', fajlok: [[út, lenyomat, bájt], …] }` (a `koino/` mappától, rendezve) egy darab, a lenyomata a KÓD NEVE; a fájlok a fájl-tárban (`kodCsomagTarolasa`). ⛔ Sorvég nélkül (a szöveges fájlokban — a 6. szabály mércéje: különben a Windows-munkakönyvtár és a telefon két nevet adna ugyanannak). A program fájljai a git követettjei (`programFajljai`; git nélkül a bejárt mappa az adat-mappák nélkül); a kívülről jött jegyzék csak egy alakban (`kodJegyzekAlakja`, `kodJegyzekOlvasasa`); a futó programé folyamatonként egyszer (`sajatKodCsomag`). ⭐ **A KOINO-VERZIÓ** (`esemeny.js` `KOINO_VERZIO`, `koinoVerzioE`): egy legfelső szintű `GondolatLetrehozas` a tőben (`tipus: 'KoinoVerzio'`, a cím a sarj neve, `sarj`, `letrejotte` — a sarj ALÁÍRT létrejötte beágyazva —, `kod` = a létrejötte `program`-ja; a feltöltő a létrehozó); a kapu a beágyazott létrejöttét a tő létrejöttével ellenőrzi (`koinoLanc.js` `koinoVerzioEllenorzese`); a képben `koinoVerzio: { sarj, kod }`; a művelet `muveletek.js` `koinoVerzioLetrehozasa`, a parancs `koino.js` `koinoVerzioKeszitese` (a szabad pont előre — `szabadTudatpontjaim`), a sarj a kártyából (`sarjKartyai`, `sarjMegnyitasa` — a tárát csak a költözés nyitja meg), a verzió (`programVerzioja`). 84. mérés. ⭐⭐ **①b (a vonal és a lap):** a kód a fájl-igényben (`fajlIgeny.js` `kodFajljai` — a jegyzék igény, utána a fájljai; a hívó `kodOlvas`-a), a törzs-kérelem a kártyánál a teljes kóddal (`kerelem.js` `TORZS_KOD_KORLAT`), ⛔ az elvárás-őr a kérőnél (`vonal.js` `torzsElvart` — `koino.js` `torzsElvartja`: egy hosszú törzsből csak a várt fájlok; elvárás nélkül a régi 64); a kapun `/api/koinoverzio` (`koinoVerzioElonezete`, POST: `koinoVerzioKeszitese`), `/api/kod`, `/api/program`, a tér a kártyákról (`terKartyaSarjai` → `ter.js` `kartyaSarjak`); a lap `felulet/js/koinoVerzio.js` (a gondolat-kártya köré: jel, „Leírás” / „🧬 Kód” fül; az űrlap; a `kartyaAdat.js` a `KoinoVerzio`-t gondolatként adja), `felulet/js/alsoSav.js` (`#info-program`), `css/components/koinoVerzio.css`. ⭐⭐ **D123 (PR1–PR3, 2026-11-06): A SZÁMÍTÁS MAGJA** —
  `kodCsomag.js` `MAG_BELEPOK` (`ketReteg.js`, `esemenyTar.js`) → `magZarvany` (a statikus importok és újrakivitelek a nyers szövegből; a
  dinamikus import és a hiányzó fájl kimondva) → `magJegyzeke` (`koino-mag-1`: a fájlok sorvég nélkül + a beépített modulok; a lenyomata
  a MAG NEVE), `magAKodban`, `sajatMag`; minden új létrejötte megnevezi (`adat.mag` — a kapu csak új alakban, hivatkozásként); a sarjon a
  `program` (a teljes kód) tájékoztat, a KÖTÉS a magé; `koino.js` `programVerzioja` (`szint`: `mag` | `program` | null), `kodJegyzekMagja`
  (a kártya kódjának magja — a gyár előtt); a lap két szinten („⚠ más számítás” / „ℹ más felület”, a „Kód” fülön „⚙ mag”); ⛔ a PR2
  őre: a magba beadott függvények egy kimondott listán (`koinoVerzioProba.js` `KIMONDOTT_BEADOTT`). 89. mérés.
- `js/allapot/tagsag.js` — ⭐⭐ **A TAGSÁG TISZTA SZÁMÍTÁSA** (D56, D59, D93, 2026-10-03): egy esemény-halmazból, SZINKRON, EGY HELYEN — a szabály-réteg, a tagsági csomag kapu-ellenőrzése és az `identitas.js` tár-alapú `tagE`-je (ami csak összegyűjti a lánc eseményeit, `tagsagiEsemenyekGyujtese`) ugyanezt hívja. Alapító (a létrehozó, vagy a megnevezett és az `alapitas`-ra hivatkozó) · tag: érvényes meghívás egy tagtól (neki szól, nem önmagáé, a meghívó horgonya a meghívás szerzőjéé; D93/5: ha a koino profil-mezőket vár, a meghívás megnevezi a profil lenyomatát és a profil megvan) · ⭐ a LEGRÖVIDEBB lánc számít, legfeljebb `MELYSEG_KORLAT` = 256 (D113 — a 78. mérés: a legmélyebb tag a koino saját határáig sem éri el; 63. mérés: a „végtelen” őre). A hiány „nem ellenőrizhető” (D19), a kör nem szül tagságot. ⭐ **A TAGSÁGI CSOMAG** (`TagsagiCsomag`, D93/2): a tag a saját azonosság-szeletébe teszi a legrövidebb lánca eseményeinek másolatát (`tagsagiLanc`); a kapu ellenőrzi (`tagsagiCsomagEllenorzese`), az index a tartalmát is beolvassa — a tövek szeletei nélkül is tagság. A `Profil` (D93/5, `muveletek.js` `profilMegadasa`): a darab (a mezők + egy véletlen só) a fájl-tárban, az esemény csak a lenyomatát hordozza.
- `js/allapot/osszPont.js` — ⭐⭐ **AZ ÖSSZ-PONT A SZELETELT VILÁGBAN** (D76/2, D92/5, 2026-10-03): össz-pont(X) = a szerzők pontja X-en + a hajtások össz-pontja — FELFELÉ ÖSSZEGZŐDIK (`osszPontokSzamitasa`: amelyik hajtást tartjuk, azét számoljuk, amelyiket nem, annak a BEMONDOTT össz-pontját vesszük; ami se ez, se az, az 0, és a `bizonytalan` kimondja; iteratív, körbiztos — ⛔ D101 ④: a `tartott` kérdéssel a nem tartott entitásnál akkor is a bemondás számít, ha a saját pontjait ismerjük; elágazás 133). A tartó X részfájáról állapot-fát tart (`reszfaLevelei`: 'p:' + szerző → a nyertes aláírt pont-esemény — az állapot `pontEsemenyek` főkönyvéből —, 'g:' + hajtás → az össz-pontja; a `reszfaKarbantarto` a különbséget vezeti rá, korlátosan), a kérdező a gyökér bemondása UTÁN mintát kér (`mintaHelyek`, kriptográfiai véletlen), és ellenőriz (`fejlecEllenorzese`: a levél tartománya fedi a helyet, és az aláírt pont-esemény ugyanazt mondja). ⚠️ Kimondott határai: a hajtás-levél bemondás (ott ellenőrizhető, ahová a nézet lép), a szerkesztési egyezmény által ÁTVITT pontnak nincs saját eseménye (`atvitt` — nem ellenőrizhető, nem csalás), és a frissesség törekvés (a „legnagyobb ellenőrzött válasz”). 62. mérés. ⭐⭐ **D116 (2026-10-22): az ÖSSZ-DARAB** — a részfa-fa
  három összeget visz (`RESZFA_HOSSZ`: [pont, darab, hajtás] — a szerzői levél [pont, 0, 0], a hajtás-levél [össz-pont, 1 + alatta,
  1]); az `osszPontokSzamitasa` az alattát is összegzi (`alatta`, `alattaBizonytalan` — a bemondott ágé a bemondásból), az
  `ismertAlattaSzamitasa` a helyben ismert ágbelieket; a szúrópróba a darab és a hajtás szerint is (`mintaHelyekOsszegre` —
  a hely egy pár; az eltalált hajtás létrejötte kell: `letrejottek`, `tovetAdo`). A kérelem a tételekben és a kérdezettnél `ad`/`adb`
  (a gyökér köti), a pakli egy segédből mondja ki, mi maradt felderítetlen (`pakli.js` `felderitetlenTudas` — a kártyák `hiany`-ja,
  a `szomszedHiany`, a sorok `koinoHiany`-ja, a felderítés `agOsszes`-e), a felület egy szöveggel (`felulet/js/koinoFelderitetlen.js`).
  ⛔ A minták létrejötte nem kerül a tárba (bizonyíték, nem tudás). 81. mérés.
- `js/allapot/lezarasiOsszegzes.js` — ⭐⭐ **A LEZÁRÁSI ÖSSZEGZÉS** (D95/1 (a)–(b), 2026-10-05): egy NAGY szeletű érintett döntése a nyers események nélkül — a teljes tartó a lezárás pillanatképéből építi (`lezarasiOsszegzesEpitese`: a végső számok, a küszöbök, a lezárás, a különválók, és három fa: a beszámított szavazatok `'v:' + szerző`, a lezáráskori aktív tulajdonosok `'n:' + szerző`, az érték javaslatok küszöbönként érték szerint rendezve — a medián helye mindig a minták közt), az összegző tartó MAGA sorsol mintát (`lezarasiMintaHelyek`) és ellenőriz (`lezarasiOsszegzesEllenorzese`: a számokból UGYANAZZAL a képlettel az állás és a határidő, a minták aláírása, időpontja, jogosultsága, tagsága — a nem ellenőrizhető tagság nem hiba). ⭐ Az elhallgatott szavazatot a szavazó veszi észre (`kimaradtSzavazat`: a saját aláírt szavazata + a fa hiány-bizonyítéka). Esemény: `LezarasiOsszegzes` (a szerkesztési vagy általános javaslat szeletébe, az érintetthez bejelentve). A döntés-számítás (`javaslatokSzamitasa`, `osszegzesek`) az összegezve tartott szelet részét az ellenőrzött összegzésből számolja, a többi rész a közös lezáráshoz igazodik. 67. mérés.
- ⭐⭐ **A CSAK KÜLDŐ ÚT (D95/3, 2026-10-05)** — `osszegzoTartas.js` (`sajatKuldo`, `kuldoFogado`): ahol saját eseményem van, de a szeletet nem egyeztetem halmazként (nem vállalom, vagy csak összegezve tartom), ott csak a sajátjaimat ajánlom fel (`kul` a CIMEK-ben), onnan semmit nem kérek. ⛔ D101 ⑥ óta a saját szeletük mellett a BEJELENTÉSI HELYEIKEN is (`koino.js` `kuldoKulcsai` — `bejelentesHelyei`, a gyökér kivételével): különben egy nem tartott gondolat alá írt hajtás a tő tartójához soha nem ért el (elágazás 143). A fogadó (aki egészében tartja) a hiányzókat kéri és a meglévőket visszamondja (`megvan`); amit egy tartó átvett vagy tudott, az KÉZBESÍTETT (`kezbesites.json`, `fajlTar.js` `kezbesitesTarolo`) — többé nem utazik. Csak a 14 napnál frissebb (`KULDES_ELETTARTAM`). A zárt koino nem tagjának is, de csak a megengedett szeletekben (a meghívása így jut el hozzá). A `vallalas` kimondja, hány vár kézbesítésre.
- `js/allapot/ketFok.js` + `js/allapot/osszegzoTartas.js` — ⭐⭐ **A KÉT FOKÚ VÁLLALÁS** (D95/1, D95/3, 2026-10-05): a vállalt szelet KICSI → egészében (a csere halmazként egyezteti), NAGY (`KETFOK_KUSZOB` = 1000 esemény fölött, vissza `KETFOK_VISSZA` = 800 alatt; helyi mennyiség) → összegezve; az azonosság-szelet és a koino létrejötte mindig teljes, a „mindent” beállítás (D83/2, `kiszolgalas.json`) mindent teljesen tart. A szerepek a cserében: az ÖSSZEGZŐ (`osszegzoKerdo` — megnevezi a szeleteit a legutóbb ellenőrzött gyökérrel, mintát sorsol, ellenőriz, tárol: `osszegzesek.json`, `fajlTar.js` `osszegzesTarolo`), a TELJES tartó (`teljesTarto` — az új gyökér a D92/5 részfa-fájából és az azóta lezárt döntések összegzései; lezárási mintát csak olyanra, amit maga is bájtra ugyanígy számol), a KÜLDŐ és a FOGADÓ (`sajatKuldo`, `kuldoFogado` — a saját eseményeim a nem egyeztetett szeletből). A vonal (`osz`/`kul` a CIMEK-ben és a CIM-pótlásban; `OSSZEGZESEK` → `OSSZEGZESMINTAKEREK` → `OSSZEGZESMINTAK`) semmit nem tud a koinoról; a `koino.js` köti be (`ketFokBeallitasai`, `ellenorzottOsszegzesek`, `lezarasiOsszegzesekKiadasa` az őrjáratban). Az össz-pont az összegezve tartott szeletnél a tárolt gyökérből (`osszegzett` bemondás, `osszPont.js`). ⚠️ A nagy szelet már meglévő eseményei a tartós tárban maradnak — a tömörítés a bekapcsolással jön.
- `js/allapot/tagsagKisero.js` — ⭐⭐ **A TAGSÁGI KÍSÉRŐK** (D95/2, 2026-10-05): a döntésben csak az ellenőrzött tag számít (D93/1), a szerzők azonosság-szeletét viszont a szigorú (b) alatt nem tartom — ezért a csere végén akinek a tagságát nem tudom, annak a csomagját kérem. A tagság forrása a tár (`szerzoTagsagaTarbol`: a szerző saját eseményei a mutatóból — a horgonya, a csomagja —, a láncának bejárása, és a MI koino-létrejöttünk elöl). A KÉRDEZŐ (`tagsagKerdo`): az újonnan kapott döntési események szerzői és a FÜGGŐK jegyzéke (`tagsagfuggo.json`, `fajlTar.js` `tagsagFuggoTarolo` — 256 szerző, 6 óra, 30 kérdezés), legfeljebb 32 egy cserében; a fogadás csak a kért szerzők csomagját és a lánc-típusú eseményeket veszi át, ugyanazon a kapun; a `tagE` a B1 mintáinak szerzőit is innen dönti el. A VÁLASZOLÓ (`tagsagiKiserok`): a legutóbbi csomag, vagy ha nincs, a tagsági lánc (amennyit ő bizonyítani tud), egy eseményt egyszer, egy szerzőét egészben vagy sehogy, legfeljebb 1024-et és 4 MB-ot (D113). A vonal (`TAGSAGKEREK` → `TAGSAGCSOMAGOK`, a 6. lépés; egyező szeleteknél is, ha a nyitás `tk` jelet hoz) semmit nem tud a tagságról. A kézi út párja: a `kivisz <entitás>` a kísérőket is viszi.
- `js/allapot/vallalas.js` — ⭐⭐ **A VÁLLALÁS** (B/1 — D75, D86, D90, 2026-10-03): mely szeleteket tartom TARTÓSAN — számított, a SAJÁT láncomból (a terhe a saját tevékenységemmel nő): a pozitív pontú szeleteim (ugyanazzal az ítélettel, mint a szabály-réteg — `pontEsemenyMerlege`; D85 óta a szerkesztési vagy általános javaslat és a töredék is), az azonosság-szeletem (`Belepes`, az alapítónál a `KoinoLetrehozas`), és a koino létrejötte (D90/2). ⛔ A gyökér nem vállalás (D90/1 — a G dolga). Erre épül: a két tár (a `hozd` a nem vállaltat az átmenetibe teszi), a „nem tartod” jelzés, később a G és a B/3. ⭐ **D104 (2026-10-15): a KIFUTÁS** — a pont levétele után még `KIFUTAS` (24 óra, a saját eseményem `ido`-ja szerint) vállalt marad a szelet (`kifuto`), hogy a többiek későbbi változásait (pl. az utolsó pont levételét) is megkapjam; a próbák `KOINO_KIFUTAS`-sal állíthatják.
- `js/allapot/eszlelo.js` — ⭐⭐ **AZ ÉSZLELŐ** (D82 sorrend ①): a megadott (jellemzően most beérkezett) események szomszédságában — ugyanaz a sorszám (elágazás), az előző és a következő (folytonosság), maga a pont-esemény (bemondás) — bizonyítható ellentmondást keres, és CSAK a kapun is átmenő leletet adja. Célzott tár-kérdések: a terhe a beérkezett eseményekkel arányos, nem a koinoval. A bejelentés a művelet-rétegé (`ellentmondasokBejelentese`: a vádolt azonosság-szeletébe, ismétlés nélkül); a `koino.js` a csere, a `behoz` és az `ellenoriz` parancs után hívja.
- `js/allapot/ellentmondas.js` — ⭐⭐ **AZ ELLENTMONDÁS BIZONYÍTÉKA** (D79, D80): az `Ellentmondas` esemény tartalma — a vádolt SAJÁT, egymásnak ellentmondó aláírt állításai (bemondás · folytonosság · negatív levél), a lánc-gyökerük előképe és egy logaritmikus bizonyíték. `ellentmondasEllenorzese` levezeti a vádpontot; a **kapu** (`esemenyMentese`) hívja, a **szabály-réteg** a vádponttól kihagyja a vádolt pont-eseményeit, a bejelentés (`ellentmondasBejelentese`) a vádolt azonosság-szeletébe teszi. ⛔⛔ Becsületes láncra nem állítható össze vád: ugyanaz az ítélet (`pontEsemenyMerlege`), mint a szerző saját gyökerénél, és ⚠️ az előkép SZÁMAIT (darab, összeg) sehol nem használja bizonyítás nélkül — csak a lenyomat kötött.
- `js/allapot/lancGyoker.js` — ⭐⭐ **A SZERZŐ LÁNC-GYÖKERE** (D78, D81, az A pillér 2. lépése): minden új saját esemény `lancGyoker`-e = `{ naplo: napló(1..k-1), kiosztas: kiosztás(k-1) }` — az ESEMÉNY ELŐTTI két gyökér MAGA (D81: a bizonyíték az eseménnyel utazik), a pont-esemény pedig az `adat.bizonyitek`-ben az entitása régi értékének bizonyítékát is hozza (`lancUjEsemenyhez`); a kapu ezt ellenőrzi (`pontEsemenyOnbizonyitasa`), a szabály-réteg pedig ebből ítél (`onbizonyitas`) — hézagos láncnál is. A kiosztást ugyanaz az ítélet állítja elő (`pontEsemenyMerlege`), mint a szabály-réteget. A gyorsítótár (memória + `lanc.json`) az utolsó lefedett esemény azonosítójához kötött (az `elozo`-lánc az egészet elköti) és ellenőrző-lenyomattal védett; ha nem illik, a láncból épül újra. ⛔ Ha a saját lánc nem ép (hézag, elágazás, szakadás), a gyökér null. `lancAllapotaLancbol`: a teljes állapot (a kiosztás FÁJA is) — ebből állítja elő a szerző a bizonyítékot (③).
- `js/esemeny/osszegzoFa.js` — ⭐⭐⭐ **AZ ÖSSZEGZŐ MERKLE-FA** (D78, 2026-09-27; az alappillérek A-ja): egy csomópont (`{ l, d, o }` — a lenyomat a darabot és az összegeket is fedi; a levél, a belső csomópont és az üres fa más előtaggal), két elrendezés: a **napló-fa** (RFC 6962 alak; a szerző a folytatáshoz csak a csúcsokat tartja) és az **állapot-fa** (a helyet a kulcs lenyomatának bitjei szabják meg, egyelemű részfa maga a levél — sorrend-független, törlés után is kanonikus). Bizonyíték a jelenlétre ÉS a hiányra, és ⭐ **a változás a bizonyítékból** (a régi gyökér + a kulcs bizonyítéka → az új gyökér, a fa nélkül). ⛔ A kívülről jött bizonyíték alakját, méretét és kanonikus voltát is ellenőrzi (a csaló fát is elutasítja). ⚠️ **A határa:** a rejtett negatív levelet csak a teljes lista mutatja meg (`allapotGyokereListabol`). ⭐ **D92/5 (2026-10-03): a SÚLYOZOTT MINTAVÉTEL** — `allapotSulyozottKeresese` (melyik levélre esik az r-edik egység) és `allapotSulyozottEllenorzese` (a levél tartománya a bizonyíték bal szomszédainak összegéből; negatív összeg az úton: elutasítás) — az össz-pont szúrópróbája: a felfújt gyökér hamis leveleire k mintából 1 − (1 − f)^k eséllyel esik minta (62. mérés). Hálózatot nem importál.
- `js/tar/fajlTar.js` — a tár: **hozzáfűzhető fájl** (`esemenyek.jsonl`), soronként egy esemény. Nincs adatbázis-motor és nincs séma-migráció; „módosít" és „töröl" nincs, mert a modell szerint nem is létezhet. ⭐ **És `frissit()`-et** (2026-09-26, 43. mérés): egy készüléken több folyamat ír ugyanabba a fájlba (őrjárat, második ablak, felület), a mutató viszont megnyitáskor épül — ez olvassa be a fájl új végét. ⭐⭐ **D73 (2026-09-27): a MUTATÓ az esemény teste NÉLKÜL** (eseményenként a sor helye, azonosító, szerző, sorszám, szelet) — ebből felel a tár minden kérdése, és ebből a `szeletek()` és a `szeletLenyomata()` (a C erre épít); a **pillanatképe** (`mutato.json`) a megnyitást gyorsítja, a **testek kérésre** jönnek. ⛔ A pillanatkép tiszta gyorsítótár: ha nem illik a fájlhoz, a mutató a fájlból épül újra, és a testek beolvasásakor minden mezőt ellenőrzünk. *(A szeletenkénti fájlokat a 49. mérés vetette el — Windowson a teljes betöltés 19,6 s lett volna.)*
- `js/allapot/felderites.js` — ⭐⭐ **A FELDERÍTÉS** (D108/1, D112 — tiszta számítások): egy ág egyszeri PILLANATKÉPE — a beállítás (`felderitesBeallitasa`: K = 200 ≤ 2000, mélység ≤ 64, csak fejléc vagy a törzs is, 20 MB ≤ 500, 4 kérés / kör ≤ 16; egyszerre ≤ 8 fut, együtt ≤ 1 GB), a jegyzék (`<koino>/felderitesek.json` — a `koino.js` írja; ugyanarra az ágra az újrafelderítés a régi helyére lép), a lépés (`felderitesLepese`: kész, ha az első K biztos — vagy a kisebb ág teljes —, keret a méretnél, elakadt két óra haladás nélkül, különben a beállított számú kérés), az elévülés (30 nap). A végrehajtó: `koino.js` `felderitesKor` az őrjárat minden körében — a Struktúra sorrendje az ágban (`pakli.js` `felderitesAllasa`, `maxMelyseg`), a látható csomópontok RÖGZÍTÉSE az átmeneti tárban (`atmenetiTar.js` `rogzites` — a böngészés kerete csak a nem rögzítettekre számol, a rögzítettekre külön, `ROGZITETT_KORLAT` = 1 GB; a bemondott össz-pontjaik is megmaradnak — `korlatosBemondasok`), a hiányzó HÁTTÉR-kérésként (`fuggoKerelmek.js` `hatter` — egy társnál a lap kérései előbb mennek; ≤ 48 függő, hogy a lapnak maradjon hely); a `felderites` parancs. Nem frissül, értesítést nem ad — a követés eszköze a tudatpont.
- ⭐⭐ **A FÁJL-TÁR KERETE (D112 ①, 2026-10-18)** — `fajlTar.js` `fajlBlobTarolo` (`allapot`: a kész fájlok mérettel és az utolsó érintés idejével; `erintes`; `torol`) + `fajlTakaritasTerve` (tiszta: a védett és a friss — `FAJL_FRISS` = 24 óra — marad, a nem vállalt együtt ≤ `FAJL_ATMENETI_KORLAT` = 50 MB, fölötte a legrégebben érintett megy) + `koino.js` `fajlTarTakaritasa` (a védett: a vállalt entitások törzse — `fajlIgenyek` a tágabb `vallaltE`-vel: a pont, a saját létrehozás, a vállalás —, és a profil-darabok; a „mindent” készülék mindent tart; ritkítva — `FAJL_TAKARITAS_KOZ` = 10 perc — az őrjáratban és a törzs-kérelem után, a `tomorit [proba]` kényszeríti; a felület a megmutatott fájlt megérinti; a próbák: `KOINO_FAJL_ATMENETI`, `KOINO_FAJL_FRISS`). ⭐ A tartalom-címzés miatt a kiesett fájl bármikor újra elhozható.
- `js/tar/atmenetiTar.js` — ⭐⭐ **AZ ÁTMENETI TÁR** (B/2, D75, 2026-10-03): amit csak LÁTTAM (a `hozd`, később a D kérelmének válasza) — **eldobható**: ha kell a hely (`ATMENETI_KORLAT`, 20 MB, állítható), a LEGRÉGEBBEN MEGNÉZETT szelet megy (SK11); a „megnézett” helyi feljegyzés (a `hozd` és a felületen megnyitott kártya), nem esemény. ⭐ Ugyanazt a három tár-műveletet adja, mint a tartós (`esemeny`, `sorszamSzerint`, `hozzafuz`), tehát az `esemenyMentese` VÁLTOZATLANUL ír bele — ugyanaz a kapu. Szeletenként egy fájl (`<koino>/atmeneti/<kulcs>.jsonl` — az eldobás egy fájl törlése; korlátos, ezért a 49. mérés ellenérve itt nem áll). ⭐ D100: a `frissit` beolvassa, amit MÁS folyamat írt bele vagy dobott ki belőle (az őrjárat hozza a kérelem válaszát, a futó felület mutatja) — a `valtozat` jel-fájl dönti el, kell-e végignézni; a két tár nézete (`ketTarNezet`) és a `ketTarBemenete` hívja. `ketTarBemenete` / `ketTarNezet`: a számítás és a felület a két tárból olvas (a `csakAtmeneti` a D14 kivételéhez). ⭐ **Az előléptetés** (`koino.js`): ami az átmenetiben van, de már vállalom, a tartós tárba kerül (minden parancs indulásakor és az őrjárat körében). ⚠️ A csere még a MAI módon fut (a tartósba) — a szigorú (b) a B/3.
- `js/tar/iro.js` — ⭐⭐ **AZ ÍRÓ** (D70, 2026-09-26): koinonként és készülékenként EGY folyamat fűz a tárhoz. **A csatorna maga a zár** (Windowson cső, máshol fájl-foglalat az ideiglenes mappában — ott az író minden hozzáfűzés előtt ellenőrzi, hogy még ő hallgat-e). Aki nem író, a kész, aláírt eseményt átadja; az író SENKI helyett nem ír alá, ugyanazon a kapun enged be mindent (3. szabály), és SORBAN dolgozik: a saját új esemény csak a lánc végére kerülhet („ELAVULT"), a hálózatról jött idegen elágazás bizonyítékként megmarad (D19). ⛔ A csatorna nem tartja életben a folyamatot (a kézi parancs kilép).
- `js/tar/esemenyTar.js` — a lánc kezelése; a tárolót **kívülről kapja** (első paraméter), így a szabályok egy példányban élnek. **Ellenőrizetlen esemény nem kerül a tárba**, és eseményt **soha nem módosítunk/törlünk**.
- `js/allapot/szabalyok.js` — **a szabály-réteg**: egy helyen dönti el, mely események **számítanak** (tudatpont-keret, javaslat-jogosultság). *Amit a számítás nem ellenőriz, az nem szabály, csak illemtan* — a felület a másik gépen nem véd semmitől. A szabálysértő eseményt **nem törli**, csak kihagyja és felsorolja (D19). ⭐⭐ **D93/1 (2026-10-04): a döntésben csak a TAG számít** — a pont, a szerkesztési vagy általános javaslat, a szavazat, az érték javaslat és az állásfoglalás (`TAGSAG_KELL`) csak akkor, ha a szerző tagsága a bemenetből bizonyítható (`tagsag.js`); különben a kulcs ingyen van, és egy támadó annyi pont-keretet és szavazatot gyártana, ahány kulcsot. A nem tag eseménye `tagsagFuggoben` (az okával — nem vád: P2P-n a „nem tag” és a „még nem láttam a meghívását” ugyanaz), és a bizonyíték megérkezésekor számít.
- `js/allapot/allapotSzamitas.js` — események → entitások. ⭐ B/2 (D75/4): a D14 csak a tartós tárra vonatkozik — ami csak az átmenetiből ismert, és egyetlen pont-eseményét sem láttuk, az nem tűnik el, hanem `pontokIsmeretlenek` jelzéssel marad (`beallitas.csakAtmeneti`). „E-emberenként az utolsó nyer", ezért **nem kell globális sorrend**. A 0 tudatpontos entitás **nem létezik** (D14). ⚠️ A bemenetet **egy helyen rendezi** (`rendezettBemenet`: szerző + sorszám + azonosító), mert az ÉRTÉKEK sorrend-függetlenek voltak, a **FELSOROLÁSOK nem** — a csere után a két gép ugyanazokat az entitásokat más sorrendben mutatta. Nem az idő szerint rendez: az `ido` a szerző órája.
- `js/allapot/osszehasonlitas.js` — **„ugyanazt látjuk-e?"**: az állapot ujjlenyomata egyetlen 43 karakteres szövegben (entitások, szerkesztési és általános javaslatok és egyezmények, jelzések), és az `elteresek`, ami megmondja, **melyik szakaszban** térnek el. Az `ujjlenyomat` parancs ezt írja ki. ⚠️ Időfüggő — csak azonos pillanatra hasonlítható.
- `js/allapot/javaslatSzamitas.js` — a döntéshozatal; **a szerkesztési vagy általános egyezmény itt jön létre számításként**. ⭐ **D85 T3 (2026-10-03): a döntés ISMERETE** — egy rész csak akkor ismert, ha az érintettjének legalább egy pont-eseménye a bemenetben van (a tárból vagy egy döntési csomagból); ha nem, a státusz `nemIsmert` (nem hajtódik végre, nincs különválás), és a részek `ismert` / `valahaTeljesult` mezője megmondja, mit tudunk. A jel tartalmi, nem a vállalásból jön — a D17 áll. Az összehasonlítások **egész aritmetikával** (kereszt-szorzás), hogy kerekítés soha ne dönthessen el szavazást. ⚠️ **A lezárás időrendben**: a határidő után érkezett esemény (szavazat, tudatpont-rendezés, érték javaslat) már nem számít bele — különben a lezárt döntés visszafordulna.
- `js/allapot/szerkesztesiVegrehajtas.js` — ⭐ **A HARMADIK FÁZIS** (2026-09-06): az elfogadott **szerkesztési** egyezmények rávezetése az entitásokra. A **D8** gyakorlati alakja: a szerkesztési egyezmény a TÉNY, az entitás mai alakja a HATÁLY. ⚠️ Az **általános** egyezményből soha nem következik entitás-változás (D27). A sorrend a **lejárat** szerint dől el (holtversenynél az azonosító), sosem a térkép bejárása szerint — különben két gép mást mutatna. Amit nem tud végrehajtani, azt **felsorolja** (`kihagyottak`), nem hallgatja el (D19).
- `js/allapot/pakli.js` — ⛔⛔ **EGY OLDALNYI KÁRTYA, soha nem az egész** (5.2): `darab` felülről korlátos, kulcs-alapú kurzor, a lista nem hordoz szövegeket. ⭐ A **horgony** (első N esemény + a pillanat) tartja együtt a lapozást; a közben érkezettet az `ujdonsag` bejelenti. *Helyi feljegyzés, nem esemény.*
- `js/felulet/kapu.js` — a **helyi kapu** a böngészőnek (5.1). ⛔ **Semmit nem tud a koinoról** — ettől marad a böngésző cserélhető rajzoló (7. szabály). Öt őr: hurok-cím · jelszó · Origin · Host · útvonal.
- ⭐⭐ **A HÁZ — a felület paklija (D100, 2026-10-10)** — `felulet/js/components/Pakli.js` (+ `SzomszedJelzo.js`, `utils/szomszedRendezes.js`, `css/components/szomszedJelzo.css`): a prototípus láncos-szomszédos nézete **bájtra változatlanul** (tövek, a kiválasztott, a bogár, a szomszédok ‹ N / N › kacsacsőrökkel, húzás, lapos rendezés). ⭐ **A lap fordít:** a `Pakli.js` a prototípus útvonalait kérdezi, a `kartyaAdat.js` `prototipusUtvonala` megmondja, hova menjen (`/api/pakli/hierarchikus` — `pakli.js` `pakliHierarchia`; `/api/pakli`), és a választ a prototípus alakjába fordítja; az `apiHelper.js` `apiGet`-je kérdezi meg, a pakli válaszát a lap horgonyává teszi, és a `koino:pakliValasz` eseménnyel adja tovább, amit a `Pakli.js` nem tárol. `felulet/js/koinoPakli.js` (alosztály, a meglévő metódusok KÖRÉ): a csendes újrakérdezés (H1 — a függő kérelmeket az őrjárat hozza; 4 → 60 mp, a kiválasztás helyén újrarajzol; ha nincs kitől kérni, „keresem”, nem „betöltés”), a forrás jele (H2 — ✓ ≈ +? ?, a nem tartott kártya szaggatott keretű, a nem látott pontok „?”), a lapos nézet lapozása (kurzorral). A program oldala: `koino.js` `/api/pakli/hierarchikus` + `lapHianyzoinakElkerese` (lekérésenként ≤ 4 függő kérelem, a 10 percen belül elhozottat nem kéri újra).
- ⭐⭐ **A MARADÉK MODÁLOK (D101, 2026-10-11)** — `felulet/js/components/modals/` (`TudatpontokModal`, `KategoriaModal`, `GondolatTipusModal`, `RendezesModal` + sablon, CSS — **bájtra a prototípuséi**) + `felulet/js/foMenu.js` (a prototípus `foOldal.js`-ének MENÜJE, a fejléc elején) + `felulet/js/koinoModalok.js` (a koinos többlet a prototípus-metódus KÖRÉ — `koruleIr` —, mert a modálokat az átvett kártyák példányosítják: a program `koinoMegjegyzes`-e, a tudás határa, a modál listája alá). A program oldala: `pakli.js` `agHelyzete` (**„X ága alatt van-e?” egy helyen** — a tő-láncon, ≤ 64; a hiányzó tő „nem eldönthető”), `sajatHozzarendelesek` (a Tudatpontok — a saját láncból), `pakliOldal` `agazat` (a Rendezés ág-szűrve); a kapun `/api/tudatpont/aktiv-hozzarendelesek`, `/api/eember/sajat-adatok`, `POST /api/kategoria` és `/api/gondolatTipus`. ⚠️ A lap fordít: a `FormData`-t JSON-ra (`apiHelper.js` `formDataJsonna` — a kapu csak JSON-t fogad, a fájl a feltöltésen át lenyomat-cím lesz). ⛔ **A küszöb KÉT alakja** (`pakli.js` `KUSZOB_NEVEK_KINT`): a medián az időket `aktualMinimumDontesiIdo`, egy e-ember érték javaslata (amit a modálok küldenek) `minimumDontesiIdo` néven — a `kuszobokBefele` a javaslat-alakot fordítja (elágazás 109). ⭐ **③ a Struktúra** (`StrukturaModal` + `utils/faElrendezes.js`, bájtra): `pakli.js` `strukturaDarabszam` / `strukturaLap` — a fa a bejáró sorrendjéből (`biztosElotag`), egy keretig (`STRUKTURA_KERET` = 5000, lapok `STRUKTURA_LAP` = 2000, a kurzor a horgonyt viszi), a prototípus sor-alakjában; a kapun `/api/struktura/darabszam` és `/api/struktura`, a `kapu.js` a jelszót `Authorization: Bearer`-ből is elfogadja (a modál nyers `fetch`-e); a `koruleIr` ígéret-tudó (elágazás 122–126). ⭐ **④ a Síkidom** (`SikidomModal`, `SikidomKartyaPanel` + `utils/sikidom*.js`, `debugFogantyu.js`, bájtra): `pakli.js` `sikidomHajtasok` / `sikidomTolanc` (egy szint a bejáró sorrendjéből, küszöb és kurzor, ≤ 300; a hajtás-tudás egy helyen: `hajtasTudas` — a bejáróval közös), a kapun `/api/sikidom/hajtasok` és `/api/sikidom/tolanc` (a kép mindig friss); a lap csendes újrakérdezése a `koinoModalok.js`-ben (a `betoltes` jel a `koino:megjegyzes` eseménnyel); ⛔ az `index.html` a kártya-gyárat importálja előre (az átvett importkör); a `kartyaAdat.js` a teljes kiválasztottat adja (elágazás 127–135). ⭐ **⑤ a Keresés helyi alja** (`KeresesModal`, bájtra): `pakli.js` `keresesHelyben` (a két tárból, a cím-viselők, típusonként `KERESES_ALAP` = 10 / `KERESES_MAX` = 50, a legerősebb elöl, ág-szűrve az `agHelyzete`-vel), a kapun `/api/kereses` (`agEntitasId`, `limit`; ⭐ a kereső-réteg ⑦ óta a háttérben a hálózaton is — `koino.js` `halozatiKereses`, a találat az átmeneti tárból a helyi listában, a `keresesMegjegyzes` kimondja az állását; a lap a `betoltes` jelre újrakérdez — `koinoModalok.js`); elágazás 136–138, 174. ⭐ **⑥ az értesítés-réteg** (`ErtesitesekModal`, `ErtesitesiBeallitasModal`, bájtra): `js/allapot/ertesites.js` (a postafiók két pillanatkép különbségéből — `pillanatkep`, `ertesitesekSzamitasa`; a beállítások átszállása — `ervenyesBeallitas`; korlátok: 500 tétel / 30 nap / 1000 beállítás), `pakli.js` `ertesitesiKep`, `fajlTar.js` `ertesitesTarolo`, a kapun `/api/ertesitesek…` és `/api/ertesitesi-beallitasok…` (`koino.js` `postafiokFrissitese` — a felület számol, a műveletek sorban), a kártyák `olvasatlanErtesitesek`-e a pakli válaszain; elágazás 139–143. ⭐ **D103 a készülék saját értesítése:** `ertesites.js` `keszulekErtesitesei` (mit jelezzen: azonnal ≤ 5 + „és még N”, vagy összefoglaló N óránként), `js/felulet/eszkozErtesites.js` (a platform eszköze, npm nélkül; a szöveg sosem a parancsban; `KOINO_ERTESITO` cserélhető), a postafiókot az őrjárat is számolja percenként legfeljebb egyszer (`orjaratErtesitesei`), a folyamatok közt zár (`ertesitesTarolo` `zar`); elágazás 144–147.
- ⭐ **AZ ALSÓ SÁV (2026-10-15)** — `felulet/index.html` (a prototípus `foOldalForm.html`-jének sávja: `#hamburger-menu-kontener`, `#tortenet-vissza-gomb` / `#tortenet-elore-gomb`, az `info-*` elemek, és a koinos `#info-csere`), `felulet/css/components/foOldal.css` és `felulet/js/components/FoOldalTortenetKezelo.js` (**bájtra a prototípuséi**), `felulet/js/alsoSav.js` (a prototípus `foOldal.js`-ének alsó sáv része: a vissza/előre történet a `koino:aktivEntitasValtozas` / `koino:rendezesValtozas` / `koino:nezetNyitas` jelzésekből — az `authHelper.js` `aktivEntitasMentese` küldi, mint a prototípusé —, az infók, és a csere). A program oldala: `pakli.js` `helyiStatisztika` (a kártyák száma típusonként és az e-emberek a lap képéből — `/api/platform/statisztika`); `js/csere/csereAllapot.js` + `fajlTar.js` `csereAllapotTarolo` (`<koino>/csere.json`: az őrjárat a kör elején, a csere-rész végén és a kör végén írja, a `resMunka` a sikeres csere után; „nem fut”, ha két ablak + 2 perc óta nem frissült) — `/api/csere-allapot`. A lap 10 mp-enként kérdez (rejtett lapnál nem), és ha az `utolsoUj` lépett, `KoinoPakli.kulsoValtozas` (a kiválasztott fa-szelete csendben; eltűnt kiválasztott → a töve), az infók és a menü számlálója (`foMenu.js` `_ertesitesBadgeFrissitese`) frissül. A fő menü a tér pontját is adja (`terMegnyitasa`) és a nézet-modálokat újranyitja (`_nezetModalNyitasa`); elágazás 148–152. ⭐⭐ **D138 ④ (2026-12-14): a ☰ a helyzet szerint** — a téren ugyanott a tér menüje (`#ter-menu-kontener`, `felulet/js/terMenu.js` — a készülék pontjai; `index.html` `lathatosag` vált), és a tér a történet egy lépése (`alsoSav.js` `terRogzitese`, `ujKoinoTortenet`, a visszajátszásban `pakliElore`; egy a tér fölött nyíló nézet: `koino:terElhagyasa`). ⭐⭐ **D138 ⑤ (2026-12-14): a két rövidítés** — a sáv elején a lap koinójának neve (`#info-koino`, `felulet/js/koinoSavMenu.js`: a koino ☰-ja a `#koino-sav-menu-kontener`-ben — a pontjai a tér `_menuOpciok`-jából, `TerNezet.aktivKoino`), és a futó felderítés (`#info-felderites` — `alsoSav.js` `_felderitesKiirasa`, a `/api/csere-allapot` `felderitesek` részéből; a lapról indított felderítés `koino:felderitesValtozas`-sal jelez). ⭐⭐ **M7 (2026-11-05): a BELÉPŐ SÁVJA** — a `csere.json` `belepes` része (`csereAllapot.js` `belepesKezdete`, `belepesJelentkezese`, `belepesKopogasa`, `belepesKapcsolata`, `belepesTagsaga`, `belepesKepe`): a meghívó elfogadása, az őrjárat címjegyzék-köre és köre, a munka és a háztartás jegyzi (`koino.js` `belepesKapcsolatFeljegyzese`, `kerelemKapcsolata` — a kérelem útján a meghívó címéről —, `belepesJelentkezesFeljegyzese`, `belepesKovetese` — a tagság és a belépő értesítése); a lap tetején `felulet/js/koinoBelepes.js` (az alsó sáv kérdéséből, a `koino:csereAllapot` jelzéssel); elágazás 234.
- `js/allapot/identitas.js` — ⭐ **KI TAG?** — és ez **számítás, nem esemény** (D17). A 9/c terv 4.1–4.3 lépése — **három kérdés, ugyanazzal a vázzal** (TAG ← meghívás · TANÚSÍTHAT ← felhatalmazás · 2. LÉPCSŐS ← tanúsítás): az **alapító** a gyökér (a `KoinoLetrehozas` szerzője), mindenki más a **saját `Belepes` horgonyával** és **egy** érvényes meghívással tag. ⭐⭐ A meghívás a **meghívott szeletébe** kerül (ettől korlátos a „hányan hívtak be?"), és **magával hozza a meghívó horgonyát** (`adat.sajatBelepes`) — így a lánc bejárása tiszta mutató-követés, keresés nélkül. A **gyorsítótár nem kényelem, hanem a lényeg**: nélküle 3^mélység, vele a tő-halmaz (mérve: 17,7 → 40,7 tő 1500 → 20 000 főnél). ⚠️ A hiányzó esemény **nem vád**, hanem „nem ellenőrizhető" (D19), és a **kör** nem szül tagságot. ⭐⭐ **D118 (④c): az ÁTVETT állapot** — a sarjban a beköltözött (a horgonya a beköltözése) és a létrehozó (a sarj létrejötte) tanúsíthat-e / 2. lépcsős-e kérdése a tőben folytatódik (`atvetelForrasa`, a tő szabályaival — `toveNezete`; a szúrópróba sétája is); ⛔ a sarj létrejötte nem alapító kör (4.2).
- ⭐⭐ **A 2. LÉPCSŐ SZÚRÓPRÓBÁVAL (D94, 2026-10-04)** — `identitas.js`: a `lepcso2E` keretet nyit (`LEPCSO_KERET` = 1000 esemény-olvasás); ha a teljes ellenőrzés belefér, az dönt (pontos), ha nem, a `lepcso2Szuroproba`: a helyi rész teljesen (a bemondott tanúsítások és a tanúsítók bemondott felhatalmazásai, D61-gyel), és `SZUROPROBA_SETAK` = 8 véletlen út az alapító körig (az ELLENŐRZŐ választ, kriptográfiai véletlennel; az út az alapító tanúsítónál vagy egy már igazolt 2. lépcsősnél ér célba; kör és 64-nél mélyebb út: nem ellenőrizhető). ⛔ Az út CSAK aláírt bemondásokat követ: a 2. lépcsős `LepcsoBemondas`-át (a saját szeletében; `muveletek.js`: `lepcsoBemondasKiadasa` — csak az érvényes tanúsítások; az őrjárat és a `tagsag` parancs adja ki) és a tanúsító felhatalmazás-bemondását (D47; a tanúsítás csak ellenőrzött 2. lépcsős felhatalmazót mond be) — és minden bemondott tételt megkövetel (a szeletbe szórt hamis állítás így nem buktatja el a becsületest, és a csaló nem hígíthat). A közös helyi szabály: `allitasHelyben`, `tanusitoFelhatalmazoi`. 65. mérés.
- `js/allapot/jelzesek.js` — ⭐⭐⭐ **A VALÓDI VÉDELEM: a kontraszt-jelzés** (9/c 4.4). *„Hány olyan embert tanúsítottál, akinek nincs önálló élete a közösségben?"* — a becsületes alapvonal **0,3**, a megvett tanúsítóé több száz; mérve **100% / 9–25%** minden támadó ellen. ⭐ Nem a NAGY SZÁM kell hozzá, hanem a **kontraszt** — ezért a 18 ugyanolyan feltűnő, mint a 293. ⛔ **Ez a fájl SOHA nem ítél és nem dönt:** csak számokat ad, nincs benne „gyanús" mező, és a **döntés-réteg nem importálja** (ellenőrizhető szabály, nem ígéret). A visszavonás emberi út (D46). ⭐⭐ **D93/6 (E6, 2026-10-04): a SZELETEKBŐL** — „kiről állított?” a szerző azonosság-szeletéből (az identitás-állítás oda is bejelentődik — `esemeny.js`: `AZONOSSAG_ALLITASOK`, `bejelentesHelyei`), nem a láncából; a tanúsítottak önálló élete az ő szeleteikből (+ `aktivitas`: legalább hány eseménye van); ami nincs meg, azt megnevezi (`hianyzoSzeletek`). A `jelzes` parancs kérésre.
- ⭐⭐ **A VISSZAVONÁS (4.5), és a szép megkülönböztetés benne:** a **felhatalmazás az enyém** — én adtam, én veszem vissza, egyoldalúan („az utolsó nyer", mint a tudatpontnál); a **tanúsítás állítás a múltról**, azt nem lehet visszavonni (D46). ⭐ És Csaba döntése (b): a visszavonás **csak előre hat** — aki elveszíti a megbízást, többet nem tanúsíthat, de a **már kiadott tanúsításai érvényben maradnak** (D47), különben néhány ember összebeszélve becsületes emberek tömegétől venné el a pénztárcát. Ehhez a tanúsítás **bemondja**, mire támaszkodott (D42-minta). ⭐⭐ **És a szigorítás, amit Csaba kérdése hozott ki (D61):** a tanúsítás **lehorgonyoz a saját szeletébe** — elköti, meddig látta a rólam szóló eseményeket. Ha a visszavonás ezen **belülre** esik, a tanúsító **bizonyíthatóan tudott róla**, és a tanúsítás **nem számít** (kemény szabály, mert a saját aláírásából következik). ⚠️ Aki a visszavonás **előtti** pontra horgonyzott, azt **nem büntetjük** — az a normális eset egy P2P hálózaton. ⭐⭐⭐ **És a rést a BULI-ELISMERÉS zárja be (D61):** a `Lattam` esemény aláírja, **meddig látok** a saját szeletemben — és mivel **a saját láncomban van sorrend** (a `sorszam`, amit csak én írhatok), minden KÉSŐBBI eseményem bizonyíthatóan azután keletkezett. ⭐ **Globális óra nélkül.** Így a „szándékosan régi horgony" trükk sem működik: horgony nélkül is elkapjuk azt, aki egyszer már elismerte, hogy látja a visszavonást. ⚠️ Aki SOHA nem ismeri el, hogy lát, az nem szeg szabályt — de **kilóg a ritmusból**, és ezt a jelzés mutatja (`elismeresek`).
- `js/muveletek.js` — a **tizenhat** művelet; mindegyik: lánc vége → aláírt esemény → mentés. ⭐ A `meghivas`, a `felhatalmazas` és a `tanusitas` **ugyanaz az alak** (`allitokRola`): az esemény a MÁSIK szeletébe kerül, és **hozza a saját horgonyomat** — ettől lesz az ellenőrzés keresés nélküli mutató-követés.
- `js/csere/csere.js` — **a régi csere-logika, hálózat nélkül** (Szakasz 2): `ALLAS` (szerzőnként legnagyobb sorszám + hézagok + elágazások + a lánc ujjlenyomata) → `KEREK` → `ESEMENY`. ⚠️ **2026-09-27 óta a párbeszéd NEM ezt használja** (a csere szeletenként megy — `szeletEgyeztetes.js`, `tartomany.js`); innen a **`beolvasztas`** éles (a hálózatról és a kézi útról jött események kapuja — **a hálózat nem kap engedékenyebb kaput**), az ÁLLÁS a próbák mércéje (`allasokEgyeznek`). ⏸️ Kivehető, ha a próbák más mércére állnak.
- `js/csere/szeletEgyeztetes.js` — ⭐⭐ **MIT EGYEZTETÜNK SZELETENKÉNT** (a C 7–8. pontja, 2026-09-27): egy szelet halmaza = az alakilag érvényes eseményei (a 40. mérés tanulsága) + a hozzá **bejelentett** események (a hajtásai létrejötte — a legfelső szintűeké a gyökérben, `GYOKER_KULCS` —, és D85 óta a szerkesztési vagy általános javaslatai és a szavazataik: `bejelentesHelyei`; a szelet-kérés, a `hozd` túloldala is ezt a halmazt küldi, és az egy entitásos `kivisz` is ezt viszi); a „szelet:lenyomat” párok gyorsítótárral (a tár `szeletValtozata` szerint); a lista-feldolgozó leletéből a három szelet-lista (mindkettőnél eltér · csak nálam · csak nála); és a fogadó szűrője (`szeletbeTartozik`: csak közös vagy általunk várt szeletből veszünk át). ⛔ **A ki nem mondható szelet-kulcs** (átnézés, 2026-09-27 este — mérve): egy kapun átjutott, nem 43 jeles `entitas` vagy létrejötte-`tove` a társsal folytatott MINDEN cserét megakasztotta (`HIBAS-EGYEZTETES`). ⭐ **D77 óta a kapu nem engedi be**, a vonal kulcs-mintája ugyanaz a konstans (`ervenyesKulcs = azonositoAlaku`), és egy régebbi programmal tárolt ilyet a 40. mérés elve tart távol (alakilag hibás → üres halmaz → nem hirdetjük).
- `js/csere/tartomany.js` — ⭐⭐ **A TARTOMÁNY-EGYEZTETÉS** (S4, D74, 2026-09-27; a C lépés 6. pontja): két azonosító-halmaz különbsége úgy, hogy a forgalom az **eltérések számától** függjön, ne a halmaz méretétől — *„ebben a tartományban ez a lenyomatom; a tiéd?”*, és ahol eltér, 16 részre osztva tovább, ahol kevés maradt, a lista. ⭐ Mérve (50.): lásd az `eredmenyek.md`-t. ⚠️ **Hálózatot nem importál** (1. szabály), a beérkező üzenetet ellenőrzi (alak, határok, méret — `HIBAS-EGYEZTETES`), és ⭐ **2026-09-27 óta a párbeszéd ezen fut** (a C 8. pontja, két szinten).
- `js/csere/vonal.js` — **a párbeszéd** — ⭐⭐ **2026-09-27 óta szeletenként** (NYITAS → SZELETEK → ELTERO → RESZVETEL → TARTOMANYOK → ESEMENY/KEREK/KESZ; a szeletelési terv 4.5; ⛔ tiszta törés a régi `LENYOMAT`-tal — `REGI-PROTOKOLL`; az alábbi leírás a korábbi menetből való, a lényege áll): soronként egy JSON-üzenet egy foglalat-szerű kapcsolaton (2026-09-26 óta csak a UDP-résen — D69/2: nincs TCP a készülékek között) (ugyanaz az alak, mint a táré). Szimmetrikus — egyetlen `parbeszed` fut mindkét oldalon —, és **a csendes körnél áll meg** (se nem adtunk, se nem kaptunk). Semmit nem tud a koinoról. ⭐ **A kör egy 43 karakteres `LENYOMAT`-tal kezdődik** (D35, B. lépés): ha a két fél tudása egyezik, a részletes `ALLAS` el sem indul — mérve **334 bájt a 16 158 helyett**. ⚠️ A csendes kör feltétele emellett is megmarad: a lenyomat az egyetértést fogja meg, a csendes kör a hibás/rosszindulatú felet. ⭐⭐ **AZ ÜTKÖZÉS** (a ⑦ terepi lelete, 2026-11-01 — `kerelemUtkozes`): ha a kérő a válasz helyett a társ `KERELEM`-ét kapja (egy munkában mindketten kérnek), a két fél ugyanúgy dönt a két üzenetből — a kisebbik (JSON-alak) megy elöl, a nagyobbik kérő ugyanazon a kapcsolaton kiszolgálja (a hívó `utkozesben`-je — a `koino.js` `utkozesKiszolgaloja`: a kérelem koinojának példányával), és a sajátja `utkozes` jellel tér vissza (a következő munkában megy); kiszolgáló nélkül `KESZ`. Előtte mindkét fél a tétlenségi óráig várt.
- `js/csere/titkositas.js` — ⭐⭐ **A CSERE TITKOSÍTÁSA** (D89/1, a ② — 2026-10-03): a kézfogás és a csomagok kriptográfiája, hálózat nélkül (beépített `node:crypto`, szinkron). **A kézfogás két lépés, mindkét oldal egyszerre:** (1) egy 33 bájtos bináris csomag az EGYSZERI X25519 kulccsal (a közös titokból HKDF-fel a két irány kulcsa — a munka végén elvész, tehát egy később ellopott kulcs sem nyitja ki a rögzített múltat); (2) a hitelesítés már titkosítva, a `CIMEK`-ben: a tábla-kulcs aláírója aláírja a kézfogás ÁTIRATÁT (`kezfogasAlairasa`) — ettől a tábla-kulcs nem bemondás, és közbeékelődő nem adhatja ki magát a társnak. **A csomag:** `[jel][számláló][AES-256-GCM rejtjel][címke]`, minden csomag (a nyugta is); a hamis/sérült/más kulcsú csomag NULL, nem kivétel. ⚠️ Ami látszik: hogy két cím beszél, mikor, mennyit, és a kopogás. Az első találkozásnál a kulcsot elfogadjuk és a kötés megjegyzi (mint az SSH); a személyhez kötés az E-vel jön. ⛔ Az 57. mérés döntött a formáról: a külön, JSON-os kézfogás 692 B lett volna munkánként. ⭐⭐ **D93/3 (2026-10-04): a SZEMÉLY** — zárt koinoban, ha a kapu a társat nem ismeri, a társ a SZEMÉLYES kulcsával (az azonosságával) is aláírja az átiratot a koinoval együtt (`szemelyesKezfogasAlairasa`, más előtaggal, mint a tábla-kulcsé), és megnevezi a horgonyát.
- `js/csere/udpVonal.js` — **a csere UDP-n** (D37–D39, E. lépés; 2026-09-26 óta az EGYETLEN szállítás): egy foglalatnak látszó utánzat, ami alatta UDP-t használ, így a `parbeszed` **változatlanul** fut az átfúrt résen (1. szabály gyakorlati haszna). Amit a UDP nem ad meg, azt itt pótoljuk: sorszám + nyugta + újraküldés. ⭐⭐ **D89/1 (2026-10-03): csak VÉDETT résen** — minden munka-függvény (`csereUdpResen`, `szeletUdpResen`, `fajlRandevu`, `fajlUdpResen`) kezet fog, ha nyers foglalatot kap (`kezfogasUdpResen` → `vedettHalo`: a foglalat egy társra szóló, titkosító nézete, a `udpKapcsolat` számára ugyanaz a felület); a munkán belül a hívó (`erdoMunkaKeszito`) EGYSZER fog kezet (D119 ③ óta koinonként: az erdő többi közös koinojához új kézfogás, `UTOLAGOS_KEZFOGAS_IDO`), és a védett rést adja tovább. Nyílt csere nincs (az őr a rétegben). ⭐ D119 ③: a fájl-randevú kérője a végén `FAJLVEGE`-t mond egy CSAK KÜLDŐ kapcsolaton (`csakKuld` — nyugtára vár, adatot nem fogad), a kiszolgáló azonnal zár; ⛔ a NYITOTT kapcsolat is csak a `k`-t vivő, bájtra azonos ismétlést nyugtázza a sorszáma alatt (mérve: a még nyitott előző kapcsolat a következő első darabját elnyelte). ⚠️ **És két őr, ami először hiányzott** (2026-08-30): a `kiurites()` — a lezárás előtt meg kell várni, hogy az utolsó darabot nyugtázzák, különben eldobjuk (a `parbeszed` az utolsó `LENYOMAT`-ra már nem vár) —, és a **tétlenségi óra**, hogy a néma társ ne ragaszthasson be. E kettő nélkül a csere **végtelenül várt**; rontás-próba őrzi mindkettőt.
- `js/csere/udpKapu.js` — ⭐ **az állandó UDP-kapu** (D69/3, 2026-09-25; a D69/2 óta az EGYETLEN kapu; D89/1 óta a titkosított csomag is ADAT — a JSON-olvasás előtt felismeri): egy foglalat a teljes futásra — bármikor felel a kopogásra, a bekopogóra visszakopog, társanként egyszerre egy munka (`FOGLALT`), a jegyzéke időben ÉS darabra korlátos. A munkát kívülről kapja (`erdoMunkaKeszito` a `koino.js`-ben — az őrjárat, a `figyel` és a kézi parancsok közös gépezete). ⭐⭐ **D71 (2026-09-26): a kör a TÁRSAT keresi, nem a címét.** A kötésből jött cél a várt társ tábla-aláíróját is hordozza, a munka visszaadja, kivel dolgozott — és az azonos IP-jű, más portú válasz (a mobil NAT portváltása) csak FELTEVÉS, amit a munka végén a tábla-kulcs erősít meg (egy IP-n több kötésnél is ez választ). Ha nem az jött, akit vártunk, a cél „nem felelt", és a kör hívja tovább (44. mérés: különben egy azonos IP-jű idegen tette sikeressé a néma kötést); pontos címen a más aláíró „más felelt". Várt társ nélkül (friss és induló cím) a régi, azonnali hozzárendelés marad. ⭐ D119 ⑤a (2026-10-30): ha a munka kimondja, hogy a társ EZEN a címén nem ott van, ahol keressük (`eredmeny.masutt` — egy másik, független erdő kapuja ugyanazon a készüléken), a cél nem számít elértnek, és a csoport következő címe jön.
- `js/csere/pajzsfuro.js` — **a lyukfúrás** (D37, E. lépés): mindkét fél kifelé kopog egy **rögzített helyi portról**, és a két rés a közepén találkozik — fogadóképes fél nélkül. A `mindketIrany` a mérce: nem elég kapni, a MI csomagunknak is át kell jutnia. ⚠️ A `kulsoCim` (STUN) **segédeszköz és paraméter** (2. szabály): a szerver cserélhető, ha nem válaszol a koino ugyanúgy működik, és **semmilyen bizalom nem jár vele** — egy portszámot mond, nem igazságot. Hosszú távon a saját tükrünk váltja ki (`vonal.js`, `latlak`).
- `js/csere/kapunyitas.js` — **megkérjük a routert**, hogy engedje be a kapcsolatot (NAT-PMP, PCP, UPnP — mind a három megmérve). ⚠️ **Segédeszköz, nem előfeltétel** (2. szabály): ha a router nemet mond, a koino ugyanúgy működik, csak ő kezdeményez kifelé. A fejlesztő routere mind a hármat elutasította — ezért fordult a terv a D33 felé.
- `js/csere/helyiFelfedezes.js` — **a helyi felfedezés** (Szakasz 2 / F. lépés; ⭐ D89/7 óta a koino azonosítója nem hangzik el a wifin, csak a REJTETT JELE — `koinoRejtettJele`, a futás jelével lenyomatolva; aki tudja az azonosítót, felismeri): azonos wifin lévő készülékek megtalálják egymást, **cím beírása nélkül**. Két szerep: aki keres, **kiált** (`helyiFelfedezes`), aki dolgozik (`orjarat`/`figyel`), az **felel** (`felfedezoValaszolo`) — magától senki nem kiabál. ⚠️ **Kényelem, nem előfeltétel** (2. és 4. szabály): ha a wifi tiltja a kliensek közti forgalmat, a kézi `tars` út marad. Bizalom nem jár vele (3. szabály): a cím a **foglalatból** jön, nem az üzenetből, és sosem lesz esemény. ⚠️ Két dolog mérésből jött: **ismételve kell kiáltani** (egyszeri kiáltásnál a később induló nem hall semmit), és a válasz **a csoportnak is** megy (egy gépen több példány osztozik a rögzített felfedező porton).
- `js/csere/tablaKulcs.js` — ⭐⭐ **A TÁBLA-KULCS** (2026-09-20): a készülék neve a hirdetőtáblán és a kötések azonosítója. ⛔⛔ **SOHA nem az azonosságod** (D6): a `kulcs.json` azt mondja meg, KI vagy, ez azt, hogy HOL érhető el ez a KÉSZÜLÉK. Két kulcspár: **Ed25519** (a rekesz neve, ez írja alá a bejegyzést — BEP 44) és **X25519** (ebből lesz a társankénti közös titok). ⭐⭐ **A titok SOHA nem utazik:** mindkét fél a saját titkos kulcsából és a másik nyilvánosából SZÁMÍTJA ki — *így a hirdetőtáblán is működik, ahol nincs kézfogás.* ⭐ D89/1 óta a tábla-kulcs a CSERÉBEN is hitelesít: az aláírója aláírja a kézfogás átiratát (`titkositas.js`), és (D93/3 óta a `NYITAS`-ban) titkosítva utazik. ⛔ D119 ⑤b (2026-10-30, mérve): a létrehozás KIZÁRÓLAGOS (`fajlTar.js` `tablaKulcsTarolo` `irHaNincs` — `wx`; `koino.js` `tablaKulcsBiztositasa`: aki később ért oda, a másikét olvassa vissza; a próbák a verseny ablakát `KOINO_TABLA_KESLELTETES`-sel tágítják) — két egyszerre induló folyamat különben két kulcsot írt, és a készülék két társnak látszott.
- `js/csere/kotesek.js` — ⭐⭐ **A KÖTÉS-HÁLÓ könyvelése** (Csaba ötlete, 2026-09-18): kivel tartok rendszeres kapcsolatot. ⛔ **A kötést a tábla-kulcs azonosítja, nem a cím** — *mert épp a cím az, ami elromlik.* ⭐ Ezért őrzi a társ utolsó ismert címét akkor is, ha a névtelen jegyzékből elévült: egy kopogás ~60 bájt, *olcsóbb megpróbálni, mint elfelejteni valakit, akivel tegnap beszéltünk.* K=3, legfeljebb 5 (9. szabály). ⚠️ Helyi megfigyelés, sosem terjed (3. szabály). ⭐⭐ **D71 (ii): egy kötés legfeljebb 3 címet jegyez meg** (ahol elértük — a legrégebbi esik ki), és a `kopogasCeljai` ezeket **egy csoportként** adja a kapunak (ugyanaz az `alairo`), **rang szerint**: a gépen belüli, a helyi háló, a link-local, végül a nyilvános — *a rang a címből jön, így a két fél ugyanazt az utat választja*. A kapu a csoportot sorban hívja, és amint a társat az egyiken elérte, a többit kihagyja (45. mérés: otthon két út, két csere). ⭐⭐ D119/B (⑤c, 2026-10-31): a jegyzék az ERDŐÉ — `fajlTar.js` `kotesTarolo(hely, erdo)` → `kotesek/<a erdő gyökere>.json` (erdőnként K = 3 / 5; `koino.js` `erdomKulcsa`, `kotesTaram`); a régi, készülék-szintű `kotesek.json` csak kiinduló állapot, az első írás után `kotesek-regi.json`. ⛔ A terep lelete (2026-11-05,
  elágazás 237): a hirdetőtábláról olvasott cím NEM találkozás — `tablaCimFeljegyzese` (a cím a kötés címei közé, az `utoljara`, a
  `talalkozasok`, az `eloszor` marad; új kötést nem szül); eddig egy rég leállt telefon régi bejegyzése a kötését kétpercenként
  „élővé” tette (a 72. mérés üteme elmaradt, a halott kötés nem esett ki).
- `js/csere/tabla.js` — ⭐⭐⭐ **A HIRDETŐTÁBLA** (2026-09-20): „leszakadtam, itt az új címem" — **társanként külön rekesz**, a tartalom titkosítva, a bejegyzés aláírva. ⭐⭐ **A rekesz „sója" a két NYILVÁNOS kulcsból számítódik**, a DHT-beli cél pedig a kulcs és a só lenyomata — *egy kívülálló tehát nem tudja kiszámolni, hol keresse: nem azért nem olvassa el, mert megtiltjuk, hanem mert nem találja meg.* ⚠️ Hálózatot nem nyit (1. szabály): bejegyzést KÉSZÍT és OLVAS; hogy mi viszi a táblára, az a hívó dolga (ma a `dht.js`). ⭐ D119/B (⑤c): a rekesz az ERDŐÉ — az erdő gyökere a só része (`rekeszSoKulcsokbol(…, erdo)`), különben két független erdő őrjárata egymás címét írta felül.
- ⭐⭐ **A GYÖKÉR DARABJAI (D95/4, 2026-10-06)** — `cimjegyzek.js` (`gyokerDarabKulcsa`/`gyokerDarabBol`: a felismerhető darab-kulcs a vonalon — ⭐ D106: a darab-szám a mélységhez kellő bit, legfeljebb 144 (`GYOKER_MAX_MELYSEG`, `gyokerLenyomata`, BigInt; 16-ig bájtra a régi kulcs); `gyokerMelysegBecslese`: a mélység a SAJÁT darabból — a darabomban ismert létrejöttek × 2^mélység maximuma; `gyokerDarabKulcsai`: a darabjaim a mélységem ±1 szintjén) + `szeletEgyeztetes.js` (a darab halmaza: a gyökérhez bejelentett létrejöttek közül a darabba esők; a fogadó szűrője) + `vonal.js` (a NYITÁS `gyd` jele: `m:l1:l2:l3`, 11 jeles lenyomatok; a társ a tábla-aláíróból számolja a darabjaimat; csak a legsekélyebb közös eltérő darab egyeztetődik, a nyitó lenyomatba nem kerül; a teljes gyökér ilyenkor nem cserélődik egészében) + `koino.js` (`gyokerMelysegem` — egy forrás a cserének és a DHT-hirdetésnek; `kuldoKulcsai`: a saját legfelső szintű létrejötte a darab-kulcsa alatt a csak küldő úton). A próbák a darab célméretét a környezetből kicsinyíthetik (`KOINO_GYOKER_DARAB_CEL`). ⭐ D105: a darab-számítás KÖZÖS a kereső-réteggel (`darabLenyomata`, `lenyomatDarabja`, `darabKulcsa`/`darabKulcsBol` — `g` a gyökér, `k` a kereső-régió —, `melysegBecslese`, `darabMelysege`, `keszulekDarabjai`, `keszulekDarabKulcsai`); a gyökér függvényei vékony burkolók.
- `js/csere/keresoReteg.js` — ⭐⭐ **A KERESŐ-RÉTEG TISZTA SZÁMÍTÁSAI** (D105 — a D101 ⑦ ② lépése, 2026-10-16; hálózat nélkül): a cím szavai (`szavak`: NFC, kisbetű, a betűk, jelek és számjegyek egybefüggő sora — ékezet-összevonás és szótár nincs, 5.1), a kulcsok (K2 (C) — `szoKulcsai`/`cimKulcsai`: `e:` az egész szó a 3 és ≥ 5 jelesnél, `p:` az első négy jel a ≥ 4 jelesnél; egy cím legfeljebb `CIM_KULCS_KORLAT` = 32), a kérdés (`kerdesFiokjai`) és a szűrő (`cimIllik`: minden kérdés-szó egy cím-szó ELEJE — a „park” a „parkban”-ra illik), a bejegyzés (`bejegyzesKulcsai`: csak a címet viselő `GondolatLetrehozas`), ⭐ az osztódás (K7 — `osztodasMelysege` a `KERESO_FIOK_CEL` = 256 fölött, a gondolat darabja a saját lenyomatából: `fiokDarabja`, egymásba ágyazva; `fiokHelye`, `bejegyzesHelye`), a régiók (a gyökér-darab alakja `k` jellel: `keresoRegioKulcsa`/`keresoRegioBol`; a készülék a gyökér-darabjától független helyen: `keszulekKeresoHelye`, `sajatKeresoRegioi`, `keresoRegioKulcsai` ±1; `keresoMelysegBecslese` — cél `KERESO_REGIO_CEL` = 512; `keresoRegioTemaja` — vakított). A 75. mérés ezt az alakot mérte. A felajánlás (④c), a kérdés (⑤) és a halványulás (④a) a saját moduljaikban (`felajanlas.js`, `kereses.js`, `keresoMegujitas.js`).
- `js/csere/meghivo.js` — ⭐⭐ **A MEGHÍVÓ SZÖVEGE ÉS AZ ELLENŐRZŐ KÓD** (D121 ①, 2026-11-01 — a meghívás a lapon): `koino-meghivo:1:<base64url(JSON)>` — a koino neve, a meghívó készülékének tábla-aláírója (a kopogtatáshoz, MH6), a címei (≤ 8), egy megnevezés; titok nincs benne (MH2 (A)). `meghivoKeszitese` (a rossz címet és az ismétlést kihagyja), `meghivoOlvasasa` (mint a kapu: alak, hossz, a nevek és a címek — a hibásból semmi, kimondott okkal; a körülötte lévő szöveg nem zavar, a tördelt sor is olvasható), `meghivoE`, `ellenorzoKod` (MH3 (A): 6 jel a belépés horgonyának lenyomatából, Crockford-ábécé, „XXX-XXX” — mindkét lap ugyanazt számolja; a meghívó csak azt hívja meg, akinek a kódját élőben hallotta). Hálózatot nem importál. ⭐ **A telepítő sorok (D122, 232.):** `TELEPITO_SOR`
  (Termux) és `WINDOWS_TELEPITO_SOR` (`powershell … -Command "<letöltés + windows/telepit.ps1>"`, a meghívó a záró idézőjel UTÁN — a
  PowerShellben és a cmd-ben is egy argumentum), `telepitoSorMeghivoval` / `windowsTelepitoSorMeghivoval`, `meghivoSzovegbol` (a tárolt
  sorból a meghívó — a windowsos sor a régi feljegyzéseknél is), ⛔ `windowsSorHibaja` (a -Command szövegében nincs `$`, `` ` ``, `%`,
  `!` és belső idézőjel — amit egy héj kibontana). A `windows/` (`telepit.ps1`, `indit.ps1` — UTF-8 BOM-mal, a Windows
  PowerShell 5.1 miatt —, `koino.cmd`) a `termux/` párja.
- `js/csere/meghivoRekesz.js` — ⭐⭐ **A MEGHÍVÓ REKESZE** (M8, 2026-11-05 — a belépő megtalálása; a 87. mérés: a BEP 5 cetli elvész és hamisítódik, a BEP 44 megtalálható): a meghívó titkából mindkét fél ugyanazt számolja — az Ed25519 kulcspárt (a rekesz neve), a sót (a helye) és az AES-kulcsot (`meghivoRekesze`); a belépő bejegyzése (`rekeszBejegyzes`: ≤ 4 cím és a tábla-aláíró, titkosítva — a DHT-figyelők a címét sem látják), a kibontás (`rekeszBejegyzesbol`), az M2 üteme (`rekeszKeresesKoze`: 2 / 5 / 10 perc). A program: `koino.js` `belepoRekeszKiirasa` (a címjegyzék-körben), `meghivoRekeszekKore` / `meghivoRekeszekKeresese` (a háztartásban, a háttérben; a próbák `KOINO_REKESZ_KOZ`), a `meghivok.json` `rekesz` feljegyzése → a „Meghívóim” (`koinoMeghivas.js` `belepesAllasa`) és a `meghivok` parancs. ⚠️ Aki a meghívót ismeri, a rekeszt is írhatja — a meghívást a kapu bizonyítéka dönti el. Hálózatot nem importál.
- `js/csere/kopogtatoSzuro.js` — ⭐⭐ **A KOPOGTATÓK KUDARC-SZÁMLÁLÓJA** (M3 (a), 2026-11-05 — a 87. mérés: a BEP 5 témákon a DHT szinte csak zajt ad): `kopogtatoFelvetele` (a tiltott, nem rekeszből jött címet nem veszi fel; a DHT-ról újra jött cím a számlálóját megtartja; a rekesz címe — `REKESZ_FORRAS` — feloldja a tiltást), `kopogtatoEredmenyek` (a kör első menetének eredményei: a siker nulláz, 3 egymás utáni kudarc után 6 órára tiltott; a tiltások jegyzéke ≤ 1024), `tiltottE`. A program a címjegyzék-kör kopogtatóit és régió-társait ezen át veszi fel, és a kör után az erdő minden példányára könyvel (`koino.js`, a munka-állapot `kopogtatoTiltott`-ja). Hálózatot nem importál.
- `js/csere/melysegTanulas.js` — ⭐⭐ **A TANULT MÉLYSÉG** (D110 — a K10 (A2), 2026-10-18): a gyökér-darab (`g`) és a kereső-régió (`k`) mélysége legalább a FRISS társak bemondott mélységének ALSÓ mediánja − 1 (`tanultMelyseg`: ≥ `TANULT_TARS_MIN` = 2 különböző társ, `TANULT_ELETTARTAM` = 1 nap), CSAK MÉLYEBBRE (`ervenyesMelyseg`) — egy új vagy hosszan offline készülék így a nagy koino mély tartóival is közös kulcsot talál. A bemondás a NYITÁS `gyd`/`kd` jeléből (a `vonal.js` `tarsMelysegei` — csak hitelesített tábla-kulccsal), a jegyzék `<koino>/melysegek.json` (`fajlTar.js` `melysegTarolo`; fajtánként ≤ 64 társ); a `koino.js` a csere után jegyzi (`tarsMelysegeiFeljegyzese`), és a `gyokerMelysegem` (`gyokerMelysegTanulva`) és a `keresoRegioim` alkalmazza; a próbák a régió célméretét kicsinyíthetik (`KOINO_KERESO_REGIO_CEL`). ⛔ A K10 (A) „csak amíg a saját darab kevés” feltétele elmaradt (egy offline készüléket beragasztott volna); a hazug társ ellen a medián véd. Hálózatot nem importál.
- `js/csere/kereses.js` — ⭐⭐ **A KÉRDÉS TISZTA SZÁMÍTÁSAI** (a kereső-réteg ⑤, 2026-10-18 — K2 (C), K3, K7, K9): a terv (`kerdesTerve` — a kérdés szavai a leghosszabbtól, a ≥ 4 jelesnél a szóeleje-fiók, a háromjelesnél az egész szó), a hely (`kerdesHelye`), az osztódott fiók mintája (`osztottMinta`, `OSZTOTT_MINTA` = 2), a tartó válasza (`helyTalalatai` — a TELJES kérdésre illők, a legfrissebbek elöl, ≤ `KERESES_TALALAT_KORLAT` = 50) és a kérdező ellenőrzése (`talalatokEllenorzese` — alak, tartalom, hely, szűrő, gondolatonként egyszer, a cím forrása: `letrejotte` | `javaslat`). A bekötés: a kérelem `kereses` fajtája (`kerelem.js`, `vonal.js` `KERESESVALASZ`), a `koino.js` kiszolgálója (a hely indexelt bejegyzései — `keresoTar.js` `helyBejegyzesei` —, a kísérők, a méret, az osztódás) és kérdezője (`kereses`: helyről helyre, közvetlenül vagy a DHT-n a régió témáján; `keresesValaszFeldolgozasa`: a kísérők a kapun, a szerzők tagsága a saját tudásomból — a nem ellenőrizhető kimarad —, a csomag az ÁTMENETI tárba; K9: a valódi címmel is szűr; ⭐ D111: a találat tartó-tippjei — a felajánló készülék tábla-aláírója, cím nélkül — a kérdezőnél `tartotippek.json`, és a gondolatra szóló függő kérelem a tipp készülékének kopogtató témáján jelentkezik — `fuggoKerelemFelvetele`); a próbák a tartó kísérőit visszatarthatják (`KOINO_KERESES_KISEROK=0`). ⭐ **A ⑦ (a felület):** a `/api/kereses` a háttérben kérdez (`halozatiKereses` — kérdésenként egyszerre egy, két percig él), a találat az átmeneti tárból a helyi listában jelenik meg, a `betoltes` jelre a lap újrakérdez (`koinoModalok.js` — 2 → 30 mp, ~17 percig); ⑦b: ha a DHT-n talált tartók közül egy sem felel, a kérdés FÜGGŐ KÉRELEM (`keresesFuggoFelvetele`; `fuggoKerelmek.js` `ker` — a kérdés a kérelem része), az őrjárat munkája futtatja, a megjegyzés kimondja (`keresesFuggoAllasa`). Hálózatot nem importál.
- `js/csere/felajanlas.js` — ⭐⭐ **A FELAJÁNLÁS TISZTA SZÁMÍTÁSAI** (D107 L4 — a kereső-réteg ④c, 2026-10-18): a tulajdonos a gondolatai bejegyzéseit RÉGIÓNKÉNT csoportosítja (`regioCsoportok` — a kimondott osztódások szerinti mélységgel: `felajanlasHelye`, `osztodasokFeljegyzese`, a lánc s → s' követhető; a régió a felajánló mélységén — D110), nyilvántartja a felajánlottakat (`felajanlandok`, `felajanlottakFeljegyzese`), és a megújítást újrahasznosítja, amíg érvényes a mai csomagra és nem esedékes (`megujitasUjrahasznalhato` — különben minden kör új aláírás, új azonosító, újra-felajánlás); a jegyzék (`felajanlasok.json` — a `koino.js` írja) korlátos. A bekötés: a kérelem `felajanlas` fajtája (`kerelem.js`: a kulcs egy kereső-régió vagy a gyökér, ≤ 64 bejegyzés + ≤ 512 kísérő, nem adható tovább — `TOVABBADHATO_FAJTAK`; a válasz `felajanlasValaszAlakja`: felvett, függő, megvolt, elutasított, és az OSZTÓDOTT fiókok), a `vonal.js` két oldala (`FELAJANLASVALASZ`), a `koino.js` kiszolgálója (a kísérők a kapun, a bejegyzések a kereső-tár kapuján, csak ami a régióimba esik; az osztódás a hely nálam lévő, indexelt méretéből — `keresoTar.js` `helyMerete`, a próbák `KOINO_KERESO_FIOK_CEL`), és a felajánló három útja (`kereso felajanl <cím> <port>` — közvetlenül; `kereso felajanl` és az őrjárat címjegyzék-köre — `felajanlasKor`: a régió témájának hirdetői a függő kérelem céljai, a kopogtató a téma párja, `cimjegyzek.js` `kereso` pár; `kereso felajanl <fájl>`). Hálózatot nem importál.
- `js/tar/keresoMegujitas.js` — ⭐⭐ **A KERESŐ-BEJEGYZÉS ALÁÍRT MEGÚJÍTÁSA ÉS A LEJÁRAT** (D107 L3, K5 — a kereső-réteg ④a, 2026-10-18; a ⑥ magja): a megújítás nem esemény (`m = { szerzo, ido, alairas }`) — a tulajdonos SZEMÉLYES kulcsával aláírja a koinot, a gondolatot és a csomag eseményeit az idővel (a fiók és az osztódás nélkül: egy aláírás a gondolat minden fiók-bejegyzésére — `megujitasKeszitese`); az ellenőrzés (`megujitasEllenorzese`): az aláíró a csomag tulajdonosa (`csomagTulajdonosai`), nem jövőbeli (`JOVO_TURES` = 1 nap), és az aláírás erre a csomagra szól; a lejárat a bejegyzésből (`bejegyzesIdeje` + `MEGUJITAS_ELETTARTAM` = 30 nap — `bejegyzesLejarata`, `lejartE`), bárkinél ugyanaz; a soros (`sorosRend`, `megujitaniKell`): a gondolat és a tulajdonos lenyomatának sorrendjében az első a 20., a második a 25. napon újít (`SOROS_NAPOK`). Hálózatot nem importál.
- `js/tar/keresoTar.js` — ⭐⭐ **A KERESŐ-TÁR** (D107 L1 (A) — a kereső-réteg ③a, 2026-10-17): a régióm BEJEGYZÉSEI — puha állapot, a koino állapotába NEM számít (a csomagok pont-eseményei más gondolatokról szólnak). A bejegyzés egy gondolat egy fiókban: `{ k, s, g, esemenyek, m }` (a fiók kulcsa, az osztódás, a gondolat, a csomag — a létrejötte, a címadó szerkesztési javaslat (K9), legalább két tulajdonos pont-eseménye (K3) —, a megújítás: a ④-ig null); az azonosítója a tartalmának lenyomata (`bejegyzesAzonositoja`), a tartalom ellenőrzése `bejegyzesTartalma` (a fiók kulcsa a cím kulcsa, pozitív pontok, különböző szerzők, idegen esemény nincs), a befogadás `bejegyzesBefogadasa` (a csomag minden eseménye az `esemenyMentese`-n, a kereső-tár három műveletével — 3. szabály); fiókonként a FRISSEBB marad (két tartó a különbség után ugyanazt tartja); `<koino>/kereso/bejegyzesek.jsonl`, korlátos (`KERESO_KORLAT` = 16 MB — a legrégebben érkezett megy), `tomorites`, `frissit` (más folyamat írása), a régió halmaza `regioHalmaza` (⭐ ④a: a LEJÁRT nélkül — a megújítás ellenőrzése és a lejárat a `bejegyzesTartalma`-ban, a frissesség a megújítás ideje, a tömörítés a lejártat mindig eldobja; ⭐ ④b: a FÜGGŐ nélkül — a tagság-ellenőrzőt a hívó adja (`beallitas.tagE`), a bejegyzés csak akkor az indexben, ha minden szerzője (`bejegyzesSzerzoi`) ellenőrzött tag; a függők a korlát `FUGGO_HANYAD`-od részéig, előbb esnek ki, a `fuggokFrissitese` emel; az újraírás generáció-jelet ír, amit a `frissit` néz). Az építő `bejegyzesekEpitese` (a cím minden kulcsa alatt, a két legtöbb pontú tulajdonossal; a megújítást a hívó adja — a `koino.js` `sajatBejegyzesek` a személyes kulcsommal, ha a csomag tulajdonosa vagyok; az őrjárat óránként tömörít — `keresoTarTomoritese`). ⭐ **A régió a cserében (③b — D107 L2):** a `vonal.js` a gyökér-darab mintájára — a NYITÁS `kd` jele (`m:l1:l2:l3`; a társ a tábla-aláíróból számolja a régióim kulcsait — `keresoRegioKulcsai`), a legsekélyebb közös eltérő régió az eltérők közé, a halmaz a bejegyzés-azonosítókon, az átadás `BEJEGYZES` üzenettel (a keret maradékáig), a fogadó a helyet MAGA számolja és csak a közös régióba esőt veszi fel, a kapun (`bejegyzesBefogadasa`); a `koino.js` `resMunka` adja (`keresoTar`, `keresoMelyseg`). ⭐ **A hirdetés és a raj (③c):** a régió témája (`keresoRegioTemaja`) a `sajatHirdetendoTemak`-ban, a címjegyzék-kör a régió többi hirdetőjét (≤ `REGIO_TARS_KORLAT` = 4) a kör céljai közé veszi, a raj a régió kulcsát vállalja és jegyzi, a változott régiót a raj kör viszi körbe. ⭐ **D111 (K11): a TARTÓ-TIPPEK** — gondolatonként a felajánló készülékek tábla-aláírója (`tippek`, `tippFeljegyzese`; ≤ 4, 30 nap, `tippek.json` — külön, mert a bejegyzés azonosítója a tartalmáé; a felajánlás kiszolgálója a kérelem ellenőrzött tábla-kulcsából jegyzi, a `BEJEGYZES` az idejével viszi, a kézi út `{ tipp }` sorokkal).
- ⭐⭐ **A RÉSZVÉTEL A VÁLLALÁSBÓL — a szigorú (b) (D97, 2026-10-08)** — `koino.js` `reszvetelHalmazom`: az „alap” készülék csak a vállalt szeleteiben vesz részt (a pozitív pontúak, az azonosság-szelet; a koino létrejöttének szelete csak az alapítónál — D96; az összegzett nagy szelet nem; a töredék-részvétel D85 T3), a tár eseményszáma szerint gyorsítótárazva; a „mindent” beállítás (D83/2) „minden” (a mai mód). A vonalon: a koino létrejötte eseményként (`KOINO_LETREJOTTE_KULCS` — a halmaza egyedül a `KoinoLetrehozas`, mindenki részt vesz benne); a zárt kapu korlátozott útja a megengedett szeleteket a vállalástól függetlenül egyezteti. A `vallalas` kimondja a részvételt.
- ⭐⭐ **A TÖRZS-HATÁR (D120, 2026-10-29 — Csaba ötlete és döntése)** — `fajlIgeny.js` (`TORZS_HATAR` = 1 MB, helyi — a próbák
  `KOINO_TORZS_HATAR`; a `fajlIgenyek` `hatar`/`nagyok`/`kertek` beállítással a nem vállalt elemet korláttal kéri, az ismerten
  nagyot kérhetőként adja — `kerhetok` —, a kártya kód-csomagja egy elem (`KOD_ELEM`, `kodCsomagMerete`), a szöveg-darab mindig;
  `torzsElemJegyzek`, `nagyokFeljegyzese`, `elemKerese`) + `szovegDarab.js` (a hivatkozás `torzs`-a — `hivatkozasTorzse`; a
  művelet számolja — `muveletek.js` `torzsesHivatkozas`; a kód-csomagé `kodCsomag.js`) + `vonal.js` (`fajlHozatala`: az első
  szelet `teljes`-énél megáll — `tulNagy` —, és kimondja a `KESZ`-t; a törzs-kérelem `torzsSzabaly`-a) + `udpVonal.js`
  (`fajlRandevu` `fajlKorlat`, `tulNagyok`) + `fajlTar.js` `torzsElemTarolo` (`<koino>/torzselemek.json`) + `koino.js`
  (`torzsHatarBeallitasa`, `tulNagyokFeljegyzese`, `torzsSzabalya`, `torzsKerhetoi`, `torzsElemKerese`, a `torzs` parancs,
  `GET`/`POST /api/torzs`) + a lap: `pakli.js` `torzsMeret`, `felulet/js/koinoTorzs.js` (a méret a kártyán, a nagy kép helyén a
  kérés gombja, a kártya „Kód” fülén a kód kérése), `css/components/koinoTorzs.css`. Amire pontot tettem, és a „mindent”
  készülék: határ nélkül. 86. mérés.
- ⭐⭐ **A TÖRZS KORLÁTJA, A KÉRELEM AZ ÁTMENETIBŐL, A TÖMÖRÍTÉS (a bekapcsolás, 2026-10-09)** — a fájl-randevú a törzset (szöveg-darab, fájlok) alapból csak a vállalt entitásaimra adja ki (`fajlIgeny.js` `vallaltLenyomatok`; „mindent” módban mindent); a szelet-kérelmet a két tárból szolgálom ki, a szerzők tagsági kísérőivel (a nem tagnak nem); a tartós tár tömörítése (`fajlTar.js` `ujrairas` + `generacio.json` — a többi folyamat ebből építi újra a mutatóját; `iro.js` `tomorites` — csak az író; `koino.js` `tomoritesSzabalya`): ami kiesett a vállalásomból, az átmeneti tárba kerül (D75/1), a saját eseményeim maradnak (D86/2).
- `js/allapot/lancEllenorzes.js` — ⭐⭐ **A LÁNC-ELLENŐRZÉS A CSERÉBEN** (az A hátralévői — D98/2–4, 2026-10-09): a szigorú (b) alatt egy szerző teljes láncát csak ő tartja, a kettős lánc két ága külön tartókhoz kerülhet. A KÉRDEZŐ (`lancKerdesek`) szerzőnként a nálam lévő legújabb lánc-gyökeres eseményt veszi fejnek: a fej az övé-e (`f`), a többi nálam lévő eseménye benne van-e a fej napló-gyökerében (≤ 8; új fejnél a régi ellenőrzött fej elöl), a régi gyökér a mostaninak előtagja-e (`r` — `osszegzoFa.js` `naploKovetkezetesseg…`, RFC 9162), és 5%-kal (D79) a teljes kiosztás-lista (`k`). A SZERZŐ OLDALA (`lancKiszolgalo`): a kérdezett fej láncából (`elozo` visszafelé) vagy a szerző egyetlen láncából felel — ahol mást talál, ott a SAJÁT eseményét adja; a részfa-gyorsítótárral logaritmikusan (D98/4). A válasz feldolgozása (`lancValaszokFeldolgozasa`) a meglévő bizonyítékokat adja (elágazás, negatív levél — ellenőrizve), a hallgatás FÜGGŐBEN marad (nem vád). A vonal: `LANCKEREK` (`en`: a saját szerzői kulcs) → `LANCVALASZ`, a szelet-csere végén, minden cserében, ami nem ért véget a nyitásnál (⛔ szimmetrikus feltétel — az eltérő szeletek száma a zárt koino korlátozott útján a két félnél eltér, azon a csere megakadt); a tároló `lancellenorzes.json` (`fajlTar.js` `lancEllenorzesTarolo`); az `ellenoriz` kiírja az állását. 71. mérés.
- `js/csere/tarsEmlekezet.js` — ⭐⭐ **A TÁRSANKÉNTI EMLÉKEZET** (az F — D98/1, 2026-10-09): a csere végén a társ tábla-aláírója alatt a tárom állása (`fajlTar.js` `allas`: a mutató hossza + a tömörítés generációja) és a maradék (ahol valamelyik fél kimaradt) — `emlekezet.json` (`emlekezetTarolo`, ≤ 64 társ). A következő cserén, ha a nyitó lenyomatok eltérnek: VALTOZOTT (mi változott NÁLAM azóta — `valtozottKulcsok`: a tár vége óta hozzáfűzött események szeletei és bejelentési helyei a mutatóból, test nélkül; null, ha nincs feljegyzés) → VALTOZOTTPAROK (a U-n KÍVÜLI párok lenyomata + a U párjai) → ⭐ ha a két kívüli lenyomat egyezik, a U osztályozható (`uOsztalyozasa` — az első szint és az ELTERO elmarad); ha nem, a rendes első szint fut (a lista nem kíván bizalmat). 70. mérés: egy változás 6,5 → 3,8 KB 1000 szeletnél, 8,0 → 3,8 KB 5000-nél — nem függ a szeletek számától. Hálózatot nem importál.
- `js/csere/rajKor.js` — ⭐⭐ **A RAJ A KÖRBEN** (D97/2, 2026-10-09): a szigorú (b) alatt az őrjárat körönként `RAJ_KOR_TARSAK` = 2 raj-társat is felkeres (a raj-jegyzékből): előbb a VÁLTOZOTT szeleteim tartóit (`valtozottFeljegyzese` — a csere után kapott és a saját új eseményeim szeletei; a tartók sorban, változásonként egyszer), aztán a FORGATÁST (a vállalt szeleteimen körben, a tartók sorban — `rajKorCeljai`). 69. mérés: medián 1, 99%-ban 9 kör alatt minden tartóhoz; az átfedés szerinti választás szétesett. A `koino.js` `rajKorCeljaim` köti be (a „mindent” módban nincs). Hálózatot nem importál.
- `js/csere/kozosHalmaz.js` — ⭐⭐ **A KÖZÖS HALMAZ** (D97/1, 2026-10-08): a szigorú (b) alatt két készülék mást vállal — a nyitó lenyomat ezért a KÖZÖS halmazon fut (68. mérés: különben a „nincs újdonság” 6–300 KB). A részvételi halmaz rövid ujjlenyomatokként (`ujjlenyomat`: 6 bájt) egyszer megy, a társ megjegyzi (a tábla-aláírója alatt — `fajlTar.js` `halmazTarolo`, `halmazok.json`); utána a változatok (`valtozat`, 11 jel) és ha kell, csak a változás (`naploFrissitese`, `valtozasBol`, `halmazUzenet`; a fogadó ellenőriz — `halmazAlkalmazasa`); a metszet szűrője `kozosSzuro`. A vonal: a NYITÁS `pv`, a CÍMEK `kz` (k/s/x : ismert : a közös lenyomat eleje), HALMAZ, KOZOS; a „minden” részvétel (null) a régi menet. A zárt koino nem tagja nem kapja meg a halmazt. Hálózatot nem importál.
- `js/csere/cimjegyzek.js` — ⭐⭐ **A CÍMJEGYZÉK (G)** (D84/2, D90, D91, 2026-10-03): a hash-elhelyezés tiszta számításai — a VAKÍTOTT téma (`cimjegyzekTema`: a koino azonosítójával sózott 20 bájtos lenyomat, a BEP 5 `info_hash`-e — kívülálló nem tudja kiszámolni) és a gyökér-darab (`gyokerDarabja`, `sajatGyokerDarabjai`). ⭐ A D91 szerint a „mi kinél van” fő útja a FA és a RAJ (a raj-jegyzék a `tarsak.js`-ben, a csere `RESZVETEL`-je viszi), a hash-elhelyezés csak a gyökér darabjaira és a közvetlen keresésre kell. ⚠️ Az 58. mérés: a DHT a hirdetést 30–60 perc alatt elfelejti — egy téma ~0,65 MB/nap. ⭐⭐ **D91/3 (2026-10-03): mit hirdet egy készülék** (`hirdetendoTemak`): a saját gyökér-darabját mindig (a mélység a legfelső szintű gondolatok számából: `gyokerMelysege`, ~256/darab, kettőzésenként +1), a vállalt szeleteiből csak a készülékenkénti beállítás szerint (`cimjegyzek.json`, alapból 0, legfeljebb 50); az őrjárat ~20 percenként a HÁTTÉRBEN hirdet (`HIRDETES_KOZ`), a `hozd` a DHT-n keres, ha a raj nem ismer tartót.
- `js/csere/kerelem.js` — ⭐⭐ **A KÉRELEM — a nézet-független alapkérdések** (D76, D84/1, D92/4–6, 2026-10-03): *szelet* (X eseményei), *fejlécek* (X alatt a legjobb n össz-pont szerint — ⭐ D102: MÉLYEN (`m`) a tartó MAGA jár be legjobb-először, amit tud — egy csomópont hajtásait akkor, ha a szeletét tartja —, egyetlen csökkenő listában, minden tétel a tövével (`sz`) és ha tartja, a hajtásszámával (`gy`); a FOLYTATÁS `utan`-nal; a `GYOKER_KULCS` hajtásai a legfelső szintűek), *törzs* (X szöveg-darabja és fájljai — csak a vállalótól). ⭐ **A menet a vonalon** (`vonal.js`): `KERELEM` → (szelet: `ESEMENY` × N) · (fejlécek: `FEJLECEK` → a kérő a gyökerek UTÁN `MINTAKEREK` → `MINTAK`) · (törzs: `TORZS` → a fájlok egymás után ugyanazon a kapcsolaton — `fajlHozatala` `nyitvaHagy`); a tartó a kívülről kapott `kerelemKiszolgalo`-t hívja (a `koino.js` `kerelemKiszolgaloja`: a két tárból, folyamatonként megmaradó részfa-karbantartóval), és amit nem szolgál ki, arra is `KESZ`-t mond; a kérő a `kerelemKapcsolaton` / `kerelemUdpResen` (védett résen). A `SZELETKEREK` helyett a szelet is `KERELEM` (tiszta törés — a telefon úgyis frissül). A bemondott össz-pontok helyi gyorsítótára: `<koino>/osszpontok.json`. A fejléc = a létrehozó esemény + az össz-pont + a részfa-fa gyökere (ha a tartó tartja; ha nem, a bemondott össz-pont, `forras`); a töredék létrehozója a szerkesztési javaslat, a tövét ugyanaz a forrás mondja, mint az állapotot (`javaslatEntitasai`); a felkerült hajtást (a tövét a D14 elfelejtette) kimondja (`felkerult`). ⭐ D109 (KK1): a fejléc-válasz képe (`fejlecKepe` — az össz-pontok, a hajtás-jegyzék, a lustán rendezett hajtáslisták) a kiszolgálónál gyorsítótárban (`koino.js` `kiszolgaloKepe` — a tár állása, az átmeneti tár `valtozas`-a, a vállalás, a bemondások, ≤ 60 mp), és a bejárás LUSTA ÖSSZEFÉSÜLÉSSEL (csomópontonként csak a következő legjobb hajtás a kupacban) — egy kérés ára a lista hossza, nem a tár. A kérdező a kiválasztott ágat k = 8, a legfelső 3 szomszédot k = 4 mintával ellenőrzi (`mintaKeres`, `fejlecekEllenorzese` — tételenként, egy hamis tétel nem dönti el a többit). Hálózatot nem importál; a menet a `vonal.js`-é.
- ⭐⭐ **A TÖBB FORRÁS A UDP-N (D114, 2026-10-19)** — `fajlAtvitel.js` `kozosMunkaJegyzek` (lenyomatonként egy munkamegosztás a
  folyamatban — a randevú, `udpVonal.js` `fajlRandevu` `kozosMunka`, és a kérelem törzse rajta; az első ág nyitja, az utolsó
  zárja; itt áll a „3 egyidejű átvitel” — `belep` → null; a próbálkozás adói — `adott`/`adok`) + `aktivForrasok` (a befejezetlen
  fájlok — `fajlTar.js` `reszlegesLenyomatok` — további, címmel ismert, nem romlott tartói a kör céljai közé: ≤ 2 / kör, ≤ 3 /
  fájl; `koino.js` `aktivFajlForrasCeljai`, a D99 kihagyása rájuk nem vonatkozik) + a randevú forrás-tudása (`koino.js`
  `fajlForrasTudas`: a romlottan jött forrás kerülése — 29/c —, a türelem a tartók számából — D68/2 —, a megjött fájl jegyzete
  törlődik) + a birtoklás jegyzete (`fajlKerelem.js`: a tábla-aláíróval és a címmel, a `romlott` megmarad, korlátosan —
  `birtoklasTakaritasa`; az írás sorban). 79. mérés: közös munka nélkül két egyidejű munka minden szeletet kétszer hozott.
- `js/csere/kiszolgalasiKeret.js` — ⭐⭐ **A KISZOLGÁLÁSI KERET KÖNYVELÉSE** (D108, D109 — KK2–KK5, 2026-10-17): mennyit dolgozott a készülék MÁSOKNAK az utóbbi órában — a kimenő bájt és a kérésszám percenkénti vödrökben, csúszó órában, folyamatonként a memóriában (`keretFeljegyzes`, `keretItelete`, `keretAllasa`); a társ (`tarsKulcsa`): a személy / a tábla-kulcs / a cím IP-je; az osztály (`tarsOsztalya`): a KÖTÉS csak könyvelődik (a saját cserém — D108), egy társ ≤ ¼, az idegenek együtt ≤ ½; a maradék bájt a részleges törzshöz; korlátos jegyzék (512 társ). A határ (KK5): alap 20 MB + 600 kérés, „mindent” 100 MB + 3000 óránként (`KERET_ALAP`, `KERET_MINDENT`; a próbák `KOINO_KERET`). A bekötés: `koino.js` `kiszolgalasiKeretKapcsolo` (a vonalnak — `beallitas.kiszolgalasiKeret`), a `vonal.js` KERELEM-ága kérésenként kérdez és könyvel (a kapcsolat kiküldött bájtjai), a keret fölött `KESZ` + `kesobb` (KK6, kompatibilis), a túl nagy törzsből a beférő fájlok (`TORZS` + `kesobb`); ⭐ D114 óta a fájl-randevú is (fájlonként az ítélet, a keret fölött
`FAJLNINCS` + `kesobb`, a kiküldött bájtok könyvelve — elágazás 184); a kérő a kérelemben a tábla-kulcsát is hozza (`tabla` + `aa` — `udpVonal.js` `kerelemTablaja`, `azonossagBeallitasa`). ⭐ A csere is a kereten (③–④): a `vonal.js` a nyitás után kérdez (a keret fölött `KESOBB {mp}` és tiszta vég — `kesobbMondtam`; a kérő `varj`-ja `kod: 'KESOBB'`), ha enged, az átadás a maradék bájtig küld (`keretMiattKimaradt` — a többit a következő csere hozza), a `koino.js` a sikeres csere kiküldött bájtjait könyveli; a kérő a „később”-t mondót a kör és a függő kérelem elől addig elteszi (`kesobbTarsak`). ⛔ A kötés a keretben a RENDSZERES társ (`keretKotesE`: a három legrendszeresebb közül, ≥ 3 találkozás, az első ≥ 1 órája — a próbák `KOINO_KERET_KOTES_KOR`); a társ kulcsa egy helyen (`koino.js` `keretTarsa`: zárt koinoban a személy, különben a tábla-kulcs); a `tag` a kapu kimondott jele (`tarsKapuja` — csak ellenőrzött tagságnál; `tagsagItelete`), nem a `szabad`-ja; a ki nem szolgált kérelem nem csere (`kerelem: true`). A beállítás (⑤): `kiszolgalas keret` (`kiszolgalas.json`), az állás a `<koino>/keret.json`-ben (`keretAllasIrasa`). Hálózatot nem importál.
- `js/csere/fuggoKerelmek.js` — ⭐⭐ **A FÜGGŐ KÉRELMEK** (D92/1, 2026-10-03): a cím nélküli kérés nyilvántartása (`<koino>/kerelmek.json`, helyi): kinél próbálom (a célok — a raj tartói készülék-azonosítóval, a DHT hirdetői, az induló címek), hol jelentkeztem (a kopogtató témák), mikor, hányszor; a kész kérelmek rövid naplója. Korlátos (16 függő, kérelmenként 12 cél), két óra után lejár — kimondva (`lejart`, `kiszorult`). ⭐ **A KOPOGTATÁS** (`cimjegyzek.js`: `keszulekKopogtatoTemaja`, `temaKopogtatoja`, `figyelendoKopogtatok`): a kérő a BEP 5-tel bejelenti a futó kapuja címét (`kapu.json`; ⛔ a kézi parancs CSAK a feljegyzett porttal — `feljegyzettKapuPort`, nélküle nem jelentkezik, 2026-12-01) a tartó készülék-témáján, vagy — ha csak a DHT címét ismeri — egy HIRDETETT téma (gyökér-darab, szelet) párján; az őrjárat címjegyzék-köre (`cimjegyzekKor`: hirdetés + ránézés + a függők újra-bejelentése, egy DHT-munkamenetben, ~20 percenként, új függőnél azonnal) a kopogtatókat 30 percig a kör céljai közé veszi; a kérő munkája a csere helyett a kérelmet futtatja (`fuggoKerelemMunkaja`), ha a társ a célja, vagy ismeretlen bekopogó, miközben kopogtat. ⭐ A ⑦ óta (2026-11-01 — a terepen a telefon címváltása után két órán át a régi címre szólt) a kötéseim is célok (a mostani címükkel és a tábla-aláírójukkal), és a választáskor a társ a KÖTÉSE szerint is illik (`kotesIlleszto`, `koino.js` `tarsKotese` — a pontos cím után, az azonos IP előtt). ⛔ Önmagunkat nem kérdezzük (a saját gyökér-darabunkat mi is hirdetjük). ⭐⭐ **A TOVÁBBADÁS** (D92/1 (c), D92/2–3, D87 — `koino.js`): a függő kérelem azonosítóval és UGRAS_MAX = 3 számlálóval megy (`kerelem.js`: `tovabbiUgras` — a Freenet mintája: aki a maximumot kapja, fele eséllyel csökkenti); aki nem tudja kiszolgálni, de vállalja, `ATVESZEM`-et mond (a kiszolgáló `atvesz`: nincs kétszeres továbbadás, korlátos), a saját munkáiban továbbadja (a szeletet TÁR NÉLKÜL, a törzset a memóriabeli fájl-tárba — `memoriaBlobTarolo`), és a választ annak viszi vissza, akitől kapta (`VALASZ` → `valaszFogadasa`) — ⛔ K2: csak a memóriában, 15 percig. A továbbadott fejlécnél nincs szúrópróba (az interaktív): a létrehozó események aláírása ellenőrizhető, az össz-pont bemondás. ⚠️ D87: a tartó a kérelmet a továbbítótól kapja, a kérdező címe nincs benne (a terjedő címjegyzék attól még továbbadhatja a címét — de az nem árulja el, hogy kért valamit).
- `js/csere/dht.js` — **a tábla mai megvalósítása**: függőség nélküli BitTorrent-DHT kliens (BEP 5 + 44; ⭐ D91 óta a BEP 5 „ki tartja” is: `bejelent` / `tarsakKeresese`, a port kifejezetten megadva, a hirdetők listája korlátos; és forgalom-számláló). ⚠️ **Segédeszköz, nem előfeltétel** (2. szabály): ha nem elérhető, a koino megy tovább, csak a leszakadt társ visszatalálása lassul. ⭐ A **belépő csak kurbli**: a készülék a saját emlékezetéből indul, és a csere **át is ad** néhány megismert gépet a társaknak (Csaba döntése, 2026-09-20).
- ⭐⭐ **A RAJ (D91, 2026-10-03)** — `tarsak.js`: a szelet-címjegyzék (`szeletcimek.json`) a „kitől kaptam” és a raj: szeletenként legfeljebb 8 tartó (tábla-aláíró + utolsó cím, név nélkül), a FELE a legfrissebb, a többi VÉLETLEN (59. mérés: különben a nagy rajok szétesnek); `rajTippekBeolvasztasa` / `rajAjanlat`. A csere `RESZVETEL`-je viszi, ha van eltérő szelet: melyiket VÁLLALOM (a megnézettet és a gyökeret soha), és néhány ismert tartójukat (`vonal.js`: `rajAlakja` — az ellenséges üzenetet is szűri); a `koino.js` a csere után a társat tartónak jegyzi (a hitelesített tábla-aláírójával).
- `js/csere/tarsak.js` — **a társ-lista** (D33, Szakasz 2 / A. lépés) — 2026-09-26 óta az **induló címek** (`indulocimek.json`, tiszta lap): a `csere` és az őrjárat nem egyetlen címre megy, hanem a listára — a kapun, egyszerre. ⭐ **Egy társ bukása nem hiba, hanem a normális működés** — a kör megy tovább, és a bukás csak feljegyződik. Hálózatot **nem importál**: a kopogás a kapué, ez csak könyvel (`kopogasMegfigyelesei`, 1. szabály), ezért hálózat nélkül önpróbázható. A `utoljara`/`sikertelen` mező **helyi megfigyelés** — sosem terjed, és semmit nem dönt el a koinoban.
- ⭐⭐ **A ZÁRT KOINO KAPUJA (D93/3, az E3 — 2026-10-04)** — `vonal.js` + `koino.js` (`tarsKapuja`): a zárt koino tartalmát a készülék csak (ellenőrzött) tagnak adja. A tábla-kulcs a `NYITAS`-ban jön; a kapu ebből (a tábla-kulcshoz megjegyzett személyből — `azonossagok.json`, helyi, legfeljebb 256) dönt, és ha nem ismeri a társat, a `CIMEK`-ben kér (`kell`); a bizonyítás egy `TAGSAG` körben jön (a személyes aláírás az átiratra + a horgony + a tagsági csomag), a kérelemnél `KELL` → `TAGSAG`. A nem tag csak a koino létrejöttét, a saját és a mi azonosság-szeletünket kapja — fájlt, idegen címet, DHT-gépet nem (a társ által bemondott szelet-kulcsokat is szűrjük). Nyílt koinoban, és ahol a koino létrejötte nem ismert, nincs kapu. ⛔ A kapu hibája zárva hagy. A hétköznapi (ismert társú) csere nem drágul (64. mérés).
- `koino.js` — a **parancssori arc**: ezzel játszható végig kézzel a teljes kör (fejlesztői eszköz, lásd fentebb). ⭐⭐ D119 (②,
  2026-10-25): a koino-szintű része (a tár, az átmeneti és a kereső-tár, a környezet, a gyorsítótárak, a csere munkája, a
  kiszolgálás) egy GYÁRBAN — `koinoPeldany(KOINO)`, a törzse nincs behúzva; a parancsok a fő példány nevein futnak (a gyár
  előtt a készülék-szint: a kulcs, `koinoTaraNyitasa`, `koinoTaraEgyszer`) — az erdőbeli őrjárat (③–④) ebből nyit több példányt.
  ⭐⭐ D119 (③, 2026-10-26): az ERDŐBELI CSERE — `erdoMegnyitasa` (a közös gyökerű koinok példányként, ≤ 16; a hosszan futó
  folyamat az írójuk is), `erdoMunkaKeszito` (a kapu munkája: a fő példány cseréje a nyitásban az erdővel — `erdoTobbiKoinoja`
  —, aztán a társsal közös többi koino sorban, koinonként új kézfogással; `erdoEredmenye`), `kerelemAtadasa` → a példány
  `kerelemAtvetele` (a más koinonak szóló kérelem / válasz). A `vonal.js` oldala: a `NYITAS` `cs` jele (`ERDO_KORLAT` = 64),
  `erdoNyitasbol`, a `parbeszed` `sor` / `elsoUzenet` / `atadas` beállítása, és ⛔ az üzenetsor az első `await` ELŐTT.
  ⭐⭐ D119 (④, 2026-10-29): a KÖR AZ ERDŐRE — a készülék-szintű közös állapot a gyár előtt (`kesobbTarsak`, a kiszolgálási
  keret — a határa és a `keret.json` a fő koinoé: `erdoFo`; `erdoKozosTarssal` a D99-hez — `erdoCsereKihagyhato`), a
  példányok munka-állapota (`erdoAllapota`), és három példány-függvény: `fuggoKerelemValasztasa` (a munka eleje), `korCeljaim`
  (a raj, a fájl-források, a függő kérelmek, a továbbítások, a kopogtatók — az őrjárat az erdő minden példányából gyűjti),
  `orjaratHazimunkaja` (a háztartás — az őrjárat koinonként sorban futtatja).
  ⭐⭐ D119 (⑥, 2026-10-31): A LAP ÉS A FUTÓ ŐRJÁRAT — az őrjárat körönként újranyitja az erdőt (`erdoUjKoinoi`; a postaláda
  percenként), a köre az erdő minden koinojának feljegyzésébe kerül (`erdoKorFeljegyzese`); koinonként, fut-e az őrjárata, és ha
  nem, az erdő egy indító parancsa (`koinokOrjaratai`, `orjaratInditoParancsa`); a csatlakozás (`koinoCsatlakozas` — a példányban:
  a kártyáról ismert sarj létrejötte a tárába) és a társak (`tarsFelvetele`, `tarsLevetele`) — a parancs és a lap közös útja; a
  kapun `GET`/`POST /api/csatlakozas`, `GET`/`POST /api/tarsak`, `POST /api/tarsak/torol`, a tér kártyáin `orjarat`; a lap:
  `felulet/js/koinoCsatlakozas.js` (a két ablak, az őrjárat állása a másoló gombbal), `css/components/koinoCsatlakozas.css`.
  ⭐⭐ D119/C (az FL1, 2026-10-31): A FELÜLET A BELÉPETT KOINO PÉLDÁNYÁVAL — a példány folyamatonként egyszer (`koinoPeldanyEgyszer`:
  a fő, a `erdoMegnyitasa` és a felület ugyanazt kapja); a `felulet` `aktivAllapot`-ja a belépett koino példányát és a saját
  pakli-nézetét (a tartott szeleteivel, az összegzéseivel) adja, a kezelő a koino-szintű neveket a példányból veszi (a
  végpontok kódja változatlan — a „csak a saját koinodban” őrök kiestek); a tér a felület minden megnyitott koinojának kártyáiról
  ismert sarjait mutatja (`feluletPeldanyai`).
- `meres/probaFuttato.js` + `meres/mind.js` — az önpróbák közös váza és belépője.

## Kódolási konvenciók

1. **Minden név magyarul, camelCase-ben** (fájlok, változók, függvények, CSS-osztályok). Osztályfájlok PascalCase-zel (pl. `IdEllenorzoMezo.js`).
2. **Minden fájl első sora** komment az elérési úttal, pl. `// frontend/js/main.js`.
3. **Bőséges magyar kommentek**: a fájl/osztály tetején felelősség-leírás („Felelősség: ...", „Használják: ..."), a logikai blokkok előtt `// ===== SZAKASZ =====` fejlécek.
4. **Naplózás**: a metódusok elején és végén `console.log` a releváns értékekkel (pl. `'Metodus - KEZDÉS'`, `'Metodus - VÉGE'`).
5. **Moduláris, clean code** a frontenden is: egy komponens = egy JS-fájl + egy CSS-fájl.
6. A fejlesztő most tanul programozni: **apró, alapos lépésekben** haladjunk, a változtatásokat érthetően magyarázzuk el magyarul.

## Munkafolyamat

- Commit-üzenetek magyarul, a `main` branchre dolgozunk.
- **A program:** módosítás után `node meres/mind.js` — minden próbának zöldnek kell lennie. Új próbánál **rontás-próba** is: kapcsold ki, amit mér, és nézd meg, hogy bukik-e. Ami parancsból érhető el, azt a `meres/parancssorProba.js` méri (viselkedést, nem feliratot).
- ⭐⭐ **A KÉZIKÖNYV A VÁLTOZÁSSAL EGYÜTT (Csaba, 2026-12-03):** *„ez legyen benne a fejlesztési protokollba, hogy változáskor a
  kézikönyvet is módosítani kell. két úton. az egyik, ha meg vagy hívva és kell nekünk a teszt koino, akkor a koino-n belül tegyél
  módosítási javaslatot, az érintett i-kre, ha újrakezdés mellett döntök, akkor meg a programmal együtt frissítjük a szöveget.”*
  Minden változásnál, ami egy ⓘ magyarázatát érinti (más viselkedés, új vagy megszűnt felületi elem — a szöveg a kódhoz igazodjon,
  D129), a lépés része a kézikönyv átvezetése is:
  - **(a) amíg a teszt koino kell, és Claude tag benne:** a koinon BELÜL szerkesztési javaslat az érintett kézikönyv-bejegyzésekre
    (a koino szabálya szerint döntenek róla — a kézikönyvé legalább 3 nap, MA8 (B)). Így minden tag látja, akármelyik programmal
    fut (a telefon csak terepkor frissül).
  - **(b) ha Csaba az újrakezdés mellett dönt:** a program alap-tartalma (`js/kezikonyv/alapTartalom.json`) a programmal együtt
    frissül (a nem módosított bejegyzést az új program magától hozza — MA5 (A)).
  ⚠️ Ami a programhoz kötött, az mindkét úton a programmal megy: egy ÚJ ⓘ helye (`felulet/js/koinoMagyarazat.js`) és a neve az
  alap-tartalomban (a `magyarazatProba.js` megköveteli, hogy minden kirakott név ott legyen).
  📋 **A még át nem vezetett szövegek:** [`docs/kezikonyv_varolista.md`](docs/kezikonyv_varolista.md) — bejegyzésenként a mostani
  és az új szöveg, és hogy melyik úton hol tart (2026-12-03: a D132 kilenc bejegyzése a (b) úton a programban — egy ÚJ teszt koino indul a legfrissebb
  programmal, a nagy ⓘ-bővítés után — ✅ a bővítés 2026-12-05-én kész; az első új teszt koino (`aspCM6ET…`, 12-05 este) a D133
  mag-változása miatt leállt (Csaba, 12-06: *„nem kell egyik sem”*); 🚧 **a teszt-2 koino 2026-12-06-án indult** (`gdpT5vx6…`): a
  program rögzített másolatából (`C:\Users\Csabika\koino-teszt-2` — `git clone` a `C:\koino`-ból, `core.autocrlf=false`, frissítése
  `git pull --ff-only`; a mag `fWFy4QcPODS-…`). Csaba felülete (az őrjáratát a felület indítja, a 7441-től): `$env:KOINO_ADAT =
  "$HOME\koino-adat-teszt-2"; $env:KOINO_ORJARAT_PORT = '7441'; cd $HOME\koino-teszt-2; node koino.js felulet 7440`; Claude:
  `KOINO_ADAT=$HOME\koino-adat-claude-teszt-2`, `orjarat 1 7443` (tag 2026-12-06 délután). ⏹️ **2026-12-06 este a teszt-2 is
  leállt** (Csaba: *„kezdjük akkor elölről”* → „Teljesen új”): minden régi adat- és program-mappa a
  `C:\Users\Csabika\koino-archiv-2026-12-06`-ban (áthelyezve, nem törölve); Csaba a **telepítő sorral** kezd, ahogy egy új e-ember
  (`%USERPROFILE%\koino`, `koino-adat`, az asztali ikon), a lapon új koinot alapít, a telefont párosítja, és meghív. ⚠️ Az indítás egy **saját**
  PowerShell-ablakból (vagy a WMI-n át) — a Claude app hajtásaként indított ablakot az app újraindulása bezárja
  ([`terep_koinon.md`](docs/terep_koinon.md), a harmadik szünet); a régi teszt koinok adatát a terep hete után töröljük).

## Zárójeles jegyzetek konvenciója

A fejlesztő a munka közben felmerülő mellékes ötleteit, kéréseit **zárójelben** írja le — `[ ... ]` (szögletes) vagy `{ ... }` (kapcsos) formában is. Ezeket **nem szabad azonnal megvalósítani**, de elveszíteni sem. A helyes kezelés:

1. A jegyzetet **szó szerint felvezetni a [`docs/jegyzetek.md`](docs/jegyzetek.md) naplóba** (dátummal, felülre, 🆕 jellel).
2. Röviden visszaigazolni, hogy fel lett jegyezve, majd **folytatni az aktuális feladatot**.
3. Ha a jegyzet a folyó munkát közvetlenül érinti, előbb rákérdezni.
4. Ha valódi feladattá válik, átvezetni a [`docs/fejlesztesi_terv_fazis2.md`](docs/fejlesztesi_terv_fazis2.md)-be, és a naplóban ✅-re állítani.
