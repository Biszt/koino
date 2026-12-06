# A nagy ⓘ-bővítés — minden ablak minden választása mellé ⓘ

*Csaba (2026-12-03): „láttam hogy a különböző modalok opciói, nincsenek külön külön magyarázva, hanem csak egy összesített, modal
magyarázat van. szeretném, ha minden opció mellett lenne i betü, az összes modalt bele értve, ahól több opció is van.” — majd: „Igen,
kezdd” (a felméréssel). A magyarázat-réteg alapja: [`magyarazat_reteg.md`](magyarazat_reteg.md) (D129). Ez a dokumentum a bővítés
felmérése és terve; az építés naplója a végén.*

## 1. Mi van ma

Egy ablaknak egy ⓘ-je van: a címénél (D129 ④c), és a buborék az egész ablakot magyarázza. Kivételek, ahol már választásonként van:
- a **szerkesztési javaslat** ablaka — a művelet-gombok (törlés, módosítás, áthelyezés, egyesítés, csomag) feliratánál (④c 2b);
- a **📱 Készülékeim** — az azonosság, a készülék sora, a határ, a kizárás, az új készülék, a papír (③);
- a **tér sávja** — egy ⓘ, a részei a buborékból (vissza, rendezés, frissítés, csatlakozás, új koino, társak);
- közös bejegyzések, minden ablakban ugyanaz: a szöveg-szerkesztő, a küszöbértékek, a kezdő tudatpont.

## 2. A felmérés — ablakonként a választások

*Statikus felmérés a kódból (2026-12-03, `8fc9768`): a gombok, jelölők, választók és mezők. A „Mégse”, „Bezárás”, „Rendben” és a
megerősítő „Igen…” gombokat nem számoltam (lásd a 3. pont 1. kérdését). Ahol a választások adatból épülnek (pl. a rendezés módjai, az
értesítés eseménytípusai), a szám a mai kódé. „kb.” = a pontos lista az építéskor, a kód olvasásával dől el.*

### A) A koino ablakai (a koino saját fájljai — ezek a legújabbak, a D132 is itt) — kb. 60

1. **🧬 A program ezen a készüléken** — ↩ vissza az előző/eredeti programra · 📦 programfrissítés… (a címe, a leírása, a tudatpont rá,
   📦 feltöltöm) · 📋 másolat a fejlesztéshez / új másolat · az AI-nak szóló mondat másolása · ↻ újranézem · ☐ előtte a gyors
   próbák · ▶ kipróbálom… — kb. 11
2. **⬇ Telepítés a kártyáról** — ⬇ telepítem erre a készülékre · a hiányzó fájlok elkérése · ↩ vissza — kb. 3
3. **🔗 Csatlakozás egy koinohoz** — a meghívó (vagy a koino neve) · a becenév · csatlakozom · (gyermek meghívójánál) igen,
   bekapcsolódom · 📝 az adataim… · 🤝 társak… · a parancs másolása — kb. 7
4. **🌱 Új koino** — a neve · a leírása · a becenév · ☐ a teljes név és a település kérése · 🌱 létrehozom — 5
5. **🤝 Társak** — a társ levétele · a címe · a portja · a neve · felveszem — 5
6. **🌿 Bekapcsolódás** — bekapcsolódom ide… · ☐ elhagyom (pontonként) · igen, bekapcsolódom · a tér megnyitása — 4
7. **🧬 Új koino-verzió** — a gyermek neve · a leírása · a tudatpont a kártyára · a 9 szabály (a tudatpont-keret, a kategóriák egy
   gondolaton, a tanúsítás a 2. lépcsőhöz, a felhatalmazás, a koinon őrzői darabonként, az elfogadási és a részvételi küszöb, a
   legrövidebb és a leghosszabb döntési idő) · létrehozom — 13
8. **A koino-verzió és a programfrissítés kártyája** — a „Leírás” és a „🧬 Kód” fül · ⬇ telepítés erre a készülékre — 3
9. **🧩 A nézetek** (a koino nézetei, egy nézet kártyája, a bekapcsolás, az új nézet) — ▶ megnyitás · bekapcsolás… · kikapcsolás ·
   ⬇ kérem a kódot · a kártya · ＋ új nézet… · a HTML-fájl · a nézet neve · a leírása · a tudatpont a kártyára · feltöltöm — kb. 11
10. **📷 Felderítés és Felderítések** — hány csomópont · legfeljebb hány szint · ☐ a szöveg és a fájlok is · legfeljebb hány MB ·
    a felderítés indítása · újra · törlés — 7

### B) A fiókod ablakai — kb. 30

11. **🔔 Értesítési beállítások** — a 7 eseménytípus (új szerkesztési vagy általános javaslat, elfogadva, elvetve, szavazási
    határidő, tudatpont-változás, új gyerek entitás, küszöbváltozás) · ☐ csak ahol tudatpontom van · ☐ a készülékem is jelezzen ·
    a gyakoriság (óránként, 6 óránként, naponta, hetente) · vissza az örököltre — kb. 13
12. **🔔 Értesítések** — mind olvasottnak · egy értesítés törlése · továbbiak — 3
13. **✉️ Meghívóim** — a meghívott teljes neve · ☐ a nyilatkozat · ✉️ új meghívó · a 📋 Termux- és a 💻 Windows-sor másolása ·
    egy meghívó törlése — kb. 6
14. **🌟 Tudatpontok** — a fülek (gondolat, kategória, gondolattípus, szerkesztési vagy általános javaslat és egyezmény) · ✏️ a pont
    átírása — 6
15. **📝 Az adataid / ⚙️ eember beállítások** — a mezők (a teljes név, a település, a becenév — a koino kötelező mezői) · mentés — kb. 4

### C) A létrehozás és a döntés ablakai (örököltek) — kb. 20

16. **✏️ Új gondolat** — a cím · a gondolattípus · a kategóriák (legfeljebb 3) — 3 (a szöveg, a küszöbök, a kezdő pont: közös ⓘ)
17. **🏷️ Új kategória / 🧩 új gondolattípus** — a neve · 🌿 az ikon — 2 + 2
18. **Szerkesztési javaslat** — az indoklás (a műveletek már megvannak) — 1
19. **Küszöb érték javaslat** — az elfogadási küszöb · a részvételi küszöb · a legrövidebb · a leghosszabb döntési idő — 4 (ma egy
    közös bejegyzés — ha külön-külön kell, a közös a „Részei” fölé kerül)
20. **Tudatpont módosítás** — a pont · felmenők kitöltése 1-1 ponttal — 2
21. **Részvételi szerep / részvételi beállítások** — a választható szerepek (rádiógombok) — kb. 4
22. **Részletes adatok** — a hozzájárulók · egy küszöb eloszlása (az al-ablakok saját ⓘ-jükkel) — 2

### D) A nézetek ablakai — kb. 15

23. **🔍 Keresés** — a keresett szöveg · ☐ gondolat · ☐ kategória · ☐ gondolattípus — 4
24. **↕ Rendezés** — hierarchikus · időrend · saját tudatpont · ágazati tudatpont · növekvő/csökkenő · alkalmaz — 6
25. **🗺️ Struktúra / Síkidom** — nagyítás · kicsinyítés · az egész a képernyőn · (Síkidom) a pakli nézet — 3 + 4

**Összesen kb. 125 új bejegyzés** (ma 117 van). A szövegeket — mint a D129 ④-nél — a kódból kell ellenőrizni, választásonként.

## 3. Döntési kérdések (Csabáé)

1. **Mi számít „opciónak”?** (A) minden választás, ami mást csinál (a gombok, a jelölők, a rádiógombok, a választólisták) — a mezők
   NEM; (B) ⭐ az (A), és a mezők is (név, becenév, port, határ, szabályok — ezeknél gyakran épp a mező jelentése a kérdés); (C) minden,
   a „Mégse”, „Bezárás”, „Rendben” és a megerősítő „Igen…” is. *Ajánlás: (B)* — egy szabály, amit egy próba is számon kérhet (minden
   választásnál és mezőnél ⓘ, a felsorolt általános gombok kivételével), és a mezők (pl. a 9 szabály) magyarázata a legértékesebb.
2. **Egy választás, két lépés** (pl. „▶ Kipróbálom…” → „Igen, kipróbálom”): *ajánlás:* egy ⓘ a választás első gombjánál; a
   megerősítő lépés nem kap külön (ugyanazt mondaná).
3. **A sorrend:** *ajánlás:* A) a koino ablakai (a legújabbak — a D132 is), B) a fiókod, C) a létrehozás és a döntés, D) a nézetek;
   csoportonként a kézikönyv próbái, böngészős végigjárás és commit; a végén a teljes sor, és egy új próba: a valódi lapon minden
   megnyitott ablakban minden választás mellett van ⓘ (a kivételek listájával).
4. **A neve és a helye:** egy választás bejegyzése az ablak bejegyzésének gyermeke (pl. `kezikonyv/menu/program/kiprobalas`) — így az
   ablak buborékában a „Részei” között is ott van. Az ⓘ a választás felirata mellett áll (mint a javaslat ablakában), és a
   megnyomása a választást nem indítja el.

## 4. A kézikönyv két útja

A bővítés a programmal megy (új bejegyzések és helyek — a protokoll ⚠️ pontja); az új teszt koino ezzel születik (Csaba: a teszt
koino a bővítés UTÁN indul).

## 5. Napló

- **2026-12-03** — a felmérés (ez a dokumentum); a döntési kérdések Csabánál.
- **2026-12-03** — Csaba: „Elfogadom” — mind a négy ajánlás: (B) a választások ÉS a mezők; két lépésnél az első gombon; a sorrend
  A → B → C → D; a nevek az ablak bejegyzésének gyermekei.
- **2026-12-03** — ✅ **A1: a program ablaka** — 12 bejegyzés (a visszaút; a programfrissítés és az űrlapja három mezője; a saját
  változat, a másolat, az új másolat, az AI-nak szóló mondat, a ↻, a gyors próbák, a kipróbálás). Új elhelyezés: `szovegutan` (egy
  mezőt magába foglaló címkében a felirat és a mező közé). ⛔ **Lelet (a próba fogta meg):** a „📋 Másolat” után az ablak nem kérte le
  újra az előnézetet — a „▶ Kipróbálás” rész (a ↻-val) csak újranyitás után látszott; javítva (`koinoTelepites.js` — a teljes állapot
  újra). Próba: `telepitesProba.js` +1 (a valódi lapon, az ablak négy állapotában; az ⓘ a saját buborékát nyitja, a gombot nem nyomja
  meg) — 3 rontás mind bukik. A kézikönyv 129 bejegyzés.
- **2026-12-03** — ✅ **A2–A6: a telepítés, a csatlakozás, az új koino, a társak, a bekapcsolódás** — 19 új bejegyzés (a telepítés
  és a kód elhozása; a meghívó, a becenév, a csatlakozom; az őrjárat kézi indítása — a tér kártyáján is; az új koino öt része; a
  társak öt része; a bekapcsolódás kerete, az „elhagyom” és a bekapcsolódom), és a meglévők újra (az „adataim” → az eember
  beállítások; a „társak…” → a társak; „a tér megnyitása” → a tér — egy dolog egy helyen). ⭐ Két szabály a helyekhez: (1) ahol egy
  mező két ablakban is van („becenev”, „nev”), az ablak dönti el a bejegyzést (`.modal-panel:has(…)`); (2) egy LISTA soraiban csak
  az első sor kap ⓘ-t (a „Levétel”, az „elhagyom”). Próba: `telepitesProba.js` +1 (a csatlakozás, az új koino és a társak a
  valódi lapon — a jel NEVÉT is nézi, hogy ne a másik ablaké legyen; a társ az ablakon át kerül fel); 1 rontás bukik. ⚠️ A
  bekapcsolódás és a kártyás telepítés ablakát most csak a fájl-szintű próba nézi (gyermek-koino és koino-verzió kártya kell
  hozzájuk) — a bővítés végi próba a valódi lapon. A kézikönyv 148 bejegyzés.
- **2026-12-03** — ✅ **A7–A8: az új koino-verzió és a kártyája** — 17 új bejegyzés: a gyermek neve, leírása, a kártyára tett
  pont, a szabályok (a csoport címénél és mind a kilenc: a tudatpont-keret, a kategória-korlát, a tanúsítás a 2. lépcsőhöz, a
  felhatalmazás, a koinon őrzői, a két küszöb, a két döntési idő — a mai alapértékkel és a kapu határaival, `koinoSzabalyok.js`;
  a tanúsítás és a felhatalmazás jelentése az `identitas.js`-ből), a létrehozás; a kártya „🧬 Kód” füle (az állás, egy fájl — a
  lista első során —, a telepítés; a kód elhozása a meglévő bejegyzésre). A próba (A3–A5, A7) az új koino-verzió ablakát is nézi —
  1 újabb rontás bukik. ⚠️ A „🧬 Kód” fület (koino-verzió kártya kell hozzá) most a fájl-szintű próba nézi. A kézikönyv 165 bejegyzés.
- **2026-12-04** — ✅ **A9–A10: a nézetek és a felderítés** — 19 új bejegyzés (a nézet megnyitása, bekapcsolása, kikapcsolása, a
  kód elkérése, a kód olvasható alakja, a kártya; az új nézet négy mezője és a feltöltés; a felderítés négy mezője — az alapérték és
  a határ a `felderites.js`-ből — és az indítás a láblécben; a felderítések állása, az újra és a törlés). ⭐ Kivétel a lista-szabály
  alól: a „🧩 A koino nézetei” listájában MINDEN sor gombja kap ⓘ-t, mert a gombok soronként mások (az állásuk szerint) — az első sor
  szabálya egy gombot ⓘ nélkül hagyhatna. Próba: a böngészős próba (A3–A5, A7, A9–A10) az új nézet, a nézetek és a felderítés
  ablakát is nézi (a felderítést az ablakon át indítja, hogy legyen sor) — +1 rontás bukik. ⚠️ A nézet-kártya „🧩 Kód” fülét és a
  bekapcsolás ablakát (nézet-kártya kell hozzá) a fájl-szintű próba nézi.
- **2026-12-04** — ✅ **AZ A CSOPORT KÉSZ** (a koino ablakai): 67 új bejegyzés (117 → 184); a felület 172/172, a kézikönyv 14/14, a
  telepítés 17/17 (benne a három böngészős próba). ⏭️ B) a fiókod ablakai.
- **2026-12-04** — ✅ **B: a fiókod ablakai** — 37 új bejegyzés: az értesítési beállítások (a hét esemény, a tudatpont-változás két
  küszöb-sora — a „saját” a kártya közvetlen pontja, az „összes” az ágazati; ⚠️ a kódból: az értesítést mindig a kártya saját
  pontjainak változása indítja, az „összes” küszöb csak a nagyságát dönti el —, a „csak ahol tudatpontom van”, a készülék
  értesítése, az összefoglaló, a gyakoriság (a négy gyorsválasztó gomb ugyanebben), az azonnal, a mentés, a vissza az örököltre); az
  értesítések (egy értesítés, a törlés, a mind olvasottnak, a továbbiak — a lista első során); a meghívóim (a név, a nyilatkozat, az
  új meghívó, az állás, a 📋, a 💻, a visszavonás — a gombok az első AKTÍV soron: `:nth-child(1 of …:has(…))`); a tudatpontok (a
  szabad pont, egy sor, a további tudatpontok; a ✏️ a tudatpont módosítás ablakának bejegyzésére); az adataid (az öt mező, a
  mentés, a „Most kihagyom”). A felmérés „fülek”-je a tudatpontok ablakában nincs (a kód: egy lista). ⛔ **Lelet (mérés, valódi
  egérkattintással):** egy LETILTOTT gombban ülő ⓘ-re a böngésző a kattintást elnyeli — az A csoport három gombja épp akkor nem
  magyarázott, amikor kellett volna (az új koino-verzió „Létrehozom…” és az új nézet „Feltöltöm…” amíg üres a név, a „Bekapcsolódom
  ide…” ha nem fér a keretbe): az ⓘ-jük a gomb UTÁN áll (`utana`), ahogy az „Új meghívó”-é és a 📋/💻/🗑️-é is (a 📋 másoláskor a
  saját szövegét átírja — a benne ülő ⓘ szöveggé válna). Az oszlopos helyeken (a profil-mezők, a meghívó létrehozása) egy stílus
  teszi az ⓘ-t a mező/gomb mellé. Próba: `telepitesProba.js` +1 (a B öt ablaka a valódi lapon; az értesítések és a tudatpontok
  sorait a modál saját rajzolója adja; a meghívó az ablakon át jön létre; a letiltott „Új meghívó” melletti ⓘ-re valódi kattintás);
  a böngészős próbák mind nézik, hogy ⓘ ne üljön letiltott elemben — 5 rontás mind bukik. ⚠️ A „További tudatpontok” (100 fölött
  van) a fájl-szintű próbán. A kézikönyv 221 bejegyzés. ⏭️ C) a létrehozás és a döntés ablakai.
- **2026-12-04** — ✅ **C1: az új gondolat, kategória és gondolattípus, és a küszöb-mezők** — 14 új bejegyzés: az új gondolat címe,
  típusa, kategóriái és a létrehozás; a kategória és a gondolattípus neve, ikonja és a létrehozás; a négy küszöb-mező a közös
  „⚖️ A küszöbértékek” gyermekeként (mind a négy ablakban — az érték javaslatéban is — ugyanaz; a határok a `kuszobErtekMezok.js`
  ellenőrzéséből, a támogatottság és a részvétel számolása a `javaslatSzamitas.js`-ből: a tartózkodó szavazó, de nem támogat; a
  részvétel nevezője az aktív tulajdonosok és a szavazók uniója). A címke nélküli mezők dobozában egy stílus teszi az ⓘ-t a mező
  mellé (a kategóriánál és a gondolattípusnál kell — az új gondolatnál a mező amúgy sem teljes szélességű). ⚠️ A felmérés a
  szerkesztési javaslatnál csak az indoklást számolta — a 2. lépés típusonkénti űrlapjain (módosítás, áthelyezés, egyesítés,
  csomag) is vannak mezők: a C2 ezeké. Próba: `telepitesProba.js` +1 (C) — 2 rontás bukik. A kézikönyv 235 bejegyzés.
- **2026-12-04** — ✅ **C3: a döntés ablakai** — 8 új bejegyzés: a küszöb érték javaslat (a jelenlegi medián — a kódból: csak a
  kártyán tudatpontot tartók érték javaslata számít, mindenkié a legutóbbi, páros darabszámnál a kisebbik középső — és a mentés; a
  négy mező a C1 közös bejegyzéseit kapja); a tudatpont módosítás (a pont, a felmenők — a szakasz címénél, mert a gomb letiltódhat
  és a szövegét átírja —, a mentés); a részvételi szerep (a passzív és az aktív mindkét ablakban, az első pontnál felugró
  választóban is; a mentés); a részletes adatok „részletek” gombjai az al-ablakok meglévő bejegyzéseit kapják, a sor felirata
  mellett (a küszöb-sorok közül csak az elsőn). A RÉSZLETES ADATOK régi próbája a sor feliratát most az ⓘ nélkül olvassa. Próba: a
  (C) böngészős próba egy valódi gondolatra nyitja a négy ablakot — +2 rontás bukik. A kézikönyv 243 bejegyzés.
- **2026-12-04** — ⏸️ **C2 (a szerkesztési javaslat ablaka) — Csaba döntésére vár.** A mezők felmérése közben négy hézag a kódban
  (a felület kitölteti, a program a beküldéskor eldobja — `koino.js` a `/api/javaslat` fordítása):
  1. a **módosítás** „Gondolat típusa” és „Kategóriák (max. 3)” mezője — a végrehajtás (`szerkesztesiVegrehajtas.js`
     `modositas`) csak a címet és a szöveget ismeri: a típus és a kategóriák szerkesztési javaslattal ma nem változtathatók;
  2. egy **kategória vagy gondolattípus módosításánál** az „Új szöveg” (a leírás — a lap `szovegMezo`-ként küldi, a fordító csak a
     `szoveg`-et olvassa; a végrehajtás értené);
  3. az **egyesítés** „Az új entitás szülő gondolata” — a fordító nem adja át (a végrehajtás értené: `valtozas.szulo`); üresen a
     legközelebbi közös ős (ez működik). Az „új entitás” a koinoban nem új: a több tudatpont-tulajdonosú forrás viszi tovább az
     azonosítót (Csaba, 2026-09-08), a többi beleolvad;
  4. a **szerkesztési egyezmény tárhelye** — szándékosan nincs (D17: az egyezmény azonosítója a javaslaté) — a felület mégis kéri,
     a csomagnál kötelezőként.
  ➕ Egy pontatlan örökölt mondat: a szerepválasztó szerint „ha szavazol, érték javaslatot adsz vagy javaslatot teszel, … aktívvá
  válsz” — a koinoban a szavazó csak abba a döntésbe számít bele (a nevező az aktívak és a szavazók uniója), a szerepe nem billen,
  az érték javaslat pedig nem érinti (`javaslatSzamitas.js`).
- **2026-12-04** — Csaba: „Ajánlott út” — a 2. és a 3. a programban, a 4. le a felületről, az 1. külön döntés (addig a két mező
  sincs), a szerep mondata javítva; utána a C2 ⓘ-i.
- **2026-12-04** — ✅ **C2: a szerkesztési javaslat ablaka** — 16 új bejegyzés: a módosítás címe és szövege; az áthelyezés új
  szülője; az egyesítés típusa, neve, szülője, a források listája és a „+ Forrás” (a források mezőit a lista címe magyarázza — a
  mezők nem kapnak); a csomag első tételének entitása, művelete, új címe, új szülője, a tétel eltávolítása, és a „+ Művelet”; az
  indoklás és a beküldés. A meglévők a kódhoz igazítva: a módosítás (a típus és a kategóriák ma nem változtathatók), az egyesítés
  (csak a cím jön a javaslatból, a szöveg a megmaradóé; a hely a megadott szülő, különben a közös ős), a részvételi beállítások (a
  szavazás nem vált szerepet). A négy hézag:
  1. a módosítás **típus- és kategória-mezője** nem épül (`JavaslatModal.js` — a metódusok megmaradtak, a döntés után onnan
     kell bekötni őket, és a fordítót);
  2. a kategória és a gondolattípus **új leírása** átjut (`koino.js` — a fordító a `szovegMezo`-t is olvassa);
  3. az **egyesítés szülője** átjut — ⛔ **Lelet (mérés):** a végrehajtás a kimondott helyet VAKON fogadta el; egy forrás
     leszármazottja szülőnek KÖRT csinált a fában (a próbával mérve: `kör: true`). Most a végrehajtás az elfogadáskori fán
     ellenőrzi (`egyesitesHelyenekHibaja` — nem létező, maga is forrás, egy forrás leszármazottja): rossz helynél az egyesítés
     megtörténik, de a közös ős alá, és a `kihagyottak` megmondja, miért; a beküldés ugyanezzel már előre elutasít (400). ⚠️ Ez
     a SZÁMÍTÁS változása — de csak a kimondott szülőjű egyesítést érinti, amilyen eddig egy koinoban sem jöhetett létre (a lap
     nem adta át, a parancssor nem ad);
  4. a **tárhely** lekerült (a mező, a csomag kötelező ellenőrzése, a rakomány) — D17.
  ⛔ **Második lelet (a C böngészős próbája):** a csomag első tétele (a kártya maga) a kereső-mezőben „✗ Nem található entitás”
  lett — az örökölt mező az előre kitöltött azonosítót a `GET /api/gondolat/<azonosító>` (kategoria, gondolatTipus) végponton
  ellenőrzi, és ilyen a koinoban nem volt: a csomag a kártyával nem volt beküldhető. Pótolva (`koino.js`, csak olvas, a
  prototípus válasz-alakjában). Próba: `egyezmenyProba.js` +1 (a kimondott hely öt esete; 2 rontás bukik), `parancssorProba.js`
  +1 (a leírás, a szülő, a rossz hely 400-a a lapról; 3 rontás bukik), a (C) böngészős próba a szerkesztési javaslat ablakával
  (típusonként a jelek, a második tétel jel nélkül, a hiányzó mezők, a csomag tárhely nélkül átmegy, a szerep mondata; 4 rontás
  bukik). A kézikönyv 259 bejegyzés. ⏭️ **Nyitva Csabának:** (a) a típus és a kategóriák változtatása szerkesztési javaslattal
  (külön D); (b) ⚠️ ha egy MÁSIK készülékedről szavazol, amelyiknek nincs pontja a kártyán, a program 1 pontot tesz rá **aktívként**
  (`muveletek.js` `keszulekPontjaHaAzonossagome`), és az azonosság szerepe ettől aktív lesz (D128: aktív, ha bármely lánca az) — a
  passzív így a szavazással mégis átbillen; valószínűleg nem szándékos; (c) a kód szerint az oldalakra (fülekre) bontott szöveg
  (a szerkesztő „oldal-navigációja”) a létrehozáskor és a módosításkor elveszhet: a lap objektumként küldi, a fordító csak tömböt
  fogad — mérni kell.
- **2026-12-05** — Csaba: „Igen, D jön”. ✅ **D: a nézetek ablakai** — 17 új bejegyzés: a keresés (a keresett szöveg — a cím
  vagy a név, a kis- és nagybetű mindegy, az ékezet számít, fajtánként legfeljebb 20, az erősebb ág elöl —, a három pipa, egy
  találat — a lista első során); a rendezés (a négy mód — ⚠️ a kódból: a „Saját tudatpont” a KÁRTYÁÉ, a rá közvetlenül tett összes
  pont, nem a tiéd; csak az ágazati pont szerinti csökkenő sor ellenőrizhető a hálózaton is, a többi abból rendez, amit a készülék
  ismer —, a „Sorrend” EGY ⓘ-vel a csoport címénél (két ellentétes választás — mint a gyakoriság gyorsválasztói), az „Alkalmaz”); a
  struktúra és a síkidom három vezérlő gombja (az ⓘ a gomb sarkában — az oszlopuk nem nyúlik). A felmérés „(Síkidom) a pakli nézet”
  pontja nincs: a síkidom kártya-panelje (a „Pakli nézet” menüponttal) ma nem nyílik meg — a pakli a dupla koppintással jön. Két
  lelet:
  1. ⛔ **Lapos rendezésből nem ugrott a pakli** (mérve, a prototípusban is így volt): ha a pakli időrendben vagy tudatpont szerint
     állt, a keresés találata, a struktúra csomópontja, a síkidom dupla koppintása — a fő menüből és a kártya menüjéből is — csak
     a lapos listát töltötte újra (a `Pakli.js` `init`-je lapos módban a célt figyelmen kívül hagyja; a kártyák újratöltője a
     célt neki adja). A kézikönyv mindenhol az ugrást ígérte, és a Vissza visszajátszása is hierarchikusra vált. Javítva
     (`koinoPakli.js` `ugrasKartyara` — a fő menü útja, `foMenu.js`, és a kártyák újratöltője a kész kártyán cserélve —, az
     örökölt fájlhoz nem nyúlva): céllal ugrás, hierarchikusra váltva; cél nélkül (egy ablak bezárása után) marad a lista.
  2. A síkidom **súgó-sora** szerint „koppintás a síkidomra: adatlap” — a kód szerint az egy koppintás ráközelít, a dupla a
     paklira ugrik; a sor javítva (`sikidomModal.html`).
  Próba: `telepitesProba.js` +1 (D) — a négy ablak a valódi menüből; a mező mellett és a sort kitöltve; az ⓘ a pipát, a rádiót és
  a nagyítást nem indítja el; lapos rendezésből a keresés és a kártya újratöltője ugrik, cél nélkül a lista marad; a súgó. 7
  rontás mind bukik (az első futásokban egy ingatagság: a második keresés a bezárt ablak mezőjébe írhatott — a próba a LÁTHATÓ
  ablakot várja). A kézikönyv 276 bejegyzés. ⏭️ A bővítés vége: a teljes sor, a fájl-szintű próbán nézett ablakok próbája a valódi
  lapon, a CLAUDE.md állapota.
- **2026-12-05** — Csaba: „Igen, zárjuk le”. ✅ **A bővítés vége — a felmérés 3. pontjának próbája:**
  1. **A lefedettség a valódi lapon** (`telepitesProba.js` `fedetlenek`): mind a hat böngészős próba minden megnyitott
     ablakában megkeresi azt a látható gombot, mezőt, választót, amely mellett nincs ⓘ. Fedett, ha az ⓘ benne ül, utána áll, a
     címkéjében, a `legend`-jében, a dobozában, a csoportja címénél (osztálya szerint cím-szerű elem — egy mező saját `label`-je
     nem), vagy ha a társa (az idő mértékegysége az értékéé) fedett; a listák nem első sorában az első sor megfelelője dönt; a
     szöveg-szerkesztő egészében (egy közös ⓘ). Kivétel az általános gomb, és két szándékos: a programfrissítés „📦 Feltöltöm”-je
     (két lépés — a 2. kérdés), és a változás rétegeinek lenyitói. A szabály első futása 9 + 63 + 16 „fedetlent” jelzett — mind a
     szabály hiánya volt (a sor maga a gomb, a szerkesztő, a mértékegység, a kereső-mező címkéje feljebb); valódi hiányt nem.
  2. **A csak fájl-szinten nézett ablakok a valódi lapon** (új próba — valódi koino-verzió és nézet kártyával; ahol egy állapot
     egy próba-koinoban nem áll elő, a program valódi válaszát módosítja a lapon): a koino-verzió kártya „🧬 Kód” füle (a telepítés
     gombja, a kód elhozása), a telepítés a kártyáról (a „⬇ Telepítem…”, a kód elhozása), a bekapcsolódás (a keret, az „elhagyom”,
     a „Bekapcsolódom ide…”, a megerősítés), a nézet kártyájának „🧩 Kód” füle (kikapcsolva, bekapcsolva, a kód nélkül), a nézet
     bekapcsolása, a nézetek listája, a „További tudatpontok”.
  ⛔ **Lelet (mérve):** ha a kód már KÉRVE van, a „📦 A kód elhozása” gomb letiltódik („⏳ a kód kérve…”), és az ⓘ-je benne ült —
  a kattintását a böngésző elnyelte volna (a B lelete). Javítva: az ⓘ a gomb mögött (`utana` — a kártya „Kód” fülén és a telepítés
  ablakában). Rontás: a régi hely bukik; egy hely elhagyása bukik; ⭐ a kezdő tudatpont ⓘ-jének elhagyása — amit egyik próba sem
  sorol fel név szerint — a lefedettségen bukik (három ablakban).
  3. **A teljes sor** (2026-12-05, 64 perc, a terep mellett): 1642 próbából 1639 zöld + 2 ismert hiba (a D124 két „valódi régi
     program” próbája) + 1 bukó: a magyarázat „5 másodpercenként rángatozik” böngészős próbája (`ritkul` hamis) — az ismerten
     terhelés-érzékeny (CLAUDE.md, az állapot-sor); magában háromból háromszor zöld. A program 417 fájl / 9247,2 KB. ✅ **A nagy
     ⓘ-bővítés kész** → ⏭️ az új teszt koino.
- **2026-12-05** — a C2-ben nyitva hagyott **(b) javítva** (Csaba: „Igen, javítsd”): a másik készülék 1 pontja az azonosság meglévő
  szerepével megy — a passzív figyelő a másik készülékéről szavazva sem lesz tartósan aktív (a D128 — a kulcs: több készülék és a
  helyreállítás — 12. pontjánál leírva). Mérve: a régi úton egy idegen későbbi javaslatának nevezője 2 lett (a passzív azonosság is
  benne), most 1. Az ⓘ-szövegeken nem kell változtatni (a „Részvételi beállítások” passzív szerepe most erre az útra is igaz). Nyitva
  marad: (a) a típus és a kategória változtatása (külön döntés — a mag része), (c) az oldalakra bontott szöveg (mérni).
- **2026-12-05** — a C2-ben nyitva hagyott **(a) megépítve: D133** (a gondolat besorolása szerkesztési javaslattal — Csaba: „lehessen,
  módosítani, és csináljuk most”). A módosítás típus- és kategória-mezője újra épül (ⓘ-vel: `kezikonyv/ablak/javaslat/modositas/tipus`,
  `…/kategoriak`); a kézikönyv 278 bejegyzés. Nyitva marad: (c) az oldalakra bontott szöveg (mérni).
- **2026-12-06** — ⭐⭐ **Csak az ⓘ magyaráz** (D129 13. — Csaba: *„duplikáltnak gondolom azt az útmutatást, ahól az i betük
  melett, a régi magyarázó szöveg is ott van. szóval azt szeretném, hogy ha csak i betüs magyarázó szövegek lennének
  mindenhól.”*). A szabály: ami azt magyarázza, MI EZ és HOGYAN MŰKÖDIK, az megy (az ⓘ mondja el); ami a MOSTANI állapotról szól,
  az marad (az állapot, a hiba, az üres lista, az eredmény és az utána következő teendő, a helyzethez kötött tipp, a
  visszavonhatatlan lépés előtti egy mondatos figyelmeztetés). Ami kikerült:
  1. **a régi ablakok:** a küszöb érték javaslat bevezetője, az új gondolat/kategória/gondolattípus küszöb-magyarázata és a négy
     küszöb-mező súgója, az értesítési beállítások bevezetője és minden sorának magyarázata (az ütem két leírásával; a forrás-sor csak
     az állapotot mondja), a szerkesztési javaslat öt művelet-gombjának alsó sora és a csomag magyarázata, a síkidom és a struktúra
     súgó-sora (a sor üres marad — az ⓘ és a program megjegyzése helye), a szavazás „bármikor megváltoztathatod”-ja, a két szerep
     leírása (mindkét ablakban), a meghívó ablakának tájékoztató sávja;
  2. **a koino ablakai:** a csatlakozás bevezetője, a kártyáról jövő csatlakozás és a becenév magyarázata (a bekapcsolódás kérdése
     a helyzetet és a figyelmeztetést tartja), az új koino bevezetője és az őrjárat mondata, a társak bevezetője, a bekapcsolódás
     bevezetője, a meghívó magyarázó sora, az adataid magyarázata (az első megnyitás köszöntése marad), a felderítés bevezetője és a
     felderítések lábjegyzete, a programfrissítés és a saját változat bevezetője (a programablak többi szövege állapot és
     figyelmeztetés), a nézetek listájának, az új nézetnek és a bekapcsolás eredményének magyarázata, a koino-verzió bevezetője és
     a zártság mondata.
  A kézikönyvbe került, ami csak a régi szövegben állt (a (b) úton — `kezikonyv_varolista.md`): a síkidom és a struktúra
  mozdulatai, a kártyáról jövő csatlakozás és a zárt gyermek (`…/csatlakozas/meghivo`), az induló címek (`…/tarsak`), a felderítés
  az őrjárattal (`kezikonyv/menu/felderitesek`), az előző program hiánya (`kezikonyv/menu/program`), a pont nem engedély és a
  fájlok helye (`kezikonyv/ablak/telepites`), a nézet kártyája és futása (`kezikonyv/menu/uj-nezet`). Új ⓘ-hely nem kellett: minden
  érintett ablak címénél már volt. Az érték javaslat ablakában a bevezetőhöz kötött küszöb-ⓘ megszűnt (a cím és a négy mező ⓘ-je
  marad). Próba: `kezikonyvProba.js` +1 („CSAK AZ ⓘ MAGYARÁZ” — 31 régi szöveg-darab nincs a felületen, 8 átvitt mondat a
  kézikönyvben; rontás: egy régi szöveg vissza → bukik, egy átvitt mondat ki → bukik); a böngészős próba a síkidom súgó-sorában
  csak az ⓘ-t, a szerepválasztónál üres leírást vár; a kapu-próba eltérés-listáján a `kuszobErtekMezok.js`. ⏸️ Nem nyúltunk a
  `title` buborékokhoz (egérrel rámutatva jelennek meg, telefonon nem).
- **2026-12-06** — ⭐ **(B) a tippek is az ⓘ-be** (Csaba a három út közül: *„(B) Tipp az ⓘ-be”* — (A) maradjon, (C) a
  figyelmeztetések is). Kikerült: a belépő sávjának két 💡 tippje (mikor talál rád a meghívód, mi a teendő, ha sokáig áll; a meghívó
  lejárata — állapot — marad) és az őrjárat-tipp, a meghívás várakozásának feltétele és frissülése, a felvett készülék és a kezelő
  magyarázata, a „kód a kártya vállalóitól jön” (a nézetnél és a koino-verziónál), a telepítés „mind kell / a csere hozza” része, a
  bekapcsolódás elavult tippje (a parancs helyett ma a menü), a csatlakozás sikerének zárt-gyermek magyarázata. A kézikönyvbe:
  `kezikonyv/fejlec/belepes` (átírva: a sáv már nem mondja ki — az ⓘ mondja), `kezikonyv/kartya/kod`, `…/telepites/kod-elhozasa`,
  `kezikonyv/menu/bekapcsolodas`. Marad a lapon: a figyelmeztetések (pl. „nem vonható vissza”, „Biztos? … felülírja”, „A kód a
  kulcsaiddal fut”) és a teendők (pl. a párosítás sora, „ha az ellenőrző kód nem egyezik, zárd ki”, „kérd el (lent)”, az üres tér és
  az üres készülék útja). A „CSAK AZ ⓘ MAGYARÁZ” próba +12 régi darab, +6 átvitt mondat (2 rontás bukik); a felület próbái zöldek.
