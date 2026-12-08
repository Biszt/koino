# Az általános javaslat saját gépezete — átvizsgálás (D134 ②)

*Az építő ág átvizsgálása, 2026-12-07 — kód előtt. A D-számok mellett a döntés címe áll.*

> **Állapot:** 🔍 átvizsgálva · ✅ K1–K4 (A) (Csaba, 2026-12-07: *„k1-4.: elfogadom a javaslataidat.”*) · ✅ K5–K6 (Csaba
> felvetése: a koinon pontja csak ha a szavazók a koino létszámának legalább 51%-a; a létszám az ET-8-ból — addig nincs koinon-pont —
> 6/b.) · ✅ ②a–②d megépítve (2026-12-08 — a fejlesztési terv D134-e) · ⏸️ a lapot Csaba nézi meg.
>
> Csaba (2026-12-07), a D134 (a két szavazás külön) ① (az ET-2/6 — a tartózkodás) után: *„mennyünk tovább.”*

## 1. Mit kell tudnia (a D134 és az ET-1 döntései)

- **A kör:** a szülő gondolat (a „hely”) pont-tulajdonosai (ET-1/3); **a javaslatra nem kell pont** (D134 6.).
- **A szavazat:** támogat · ellenez · tartózkodik, **nyílt** (a titkos a ④-ben); különválás nincs; az elfogadás az ET-2/6 szerint.
- **A lezárás:** **rögzített szavazási idő**, bizonyossági mutató nélkül — a végén, vagy korábban, ha a körben mindenki szavazott
  (D134 9.).
- **Utána élő állás** (ET-1/2): a szavazatok változhatnak, a lap a mostani állást mutatja (támogat · ellenez · néma); az elfogadás
  TÉNY marad; ha a mostani a küszöb alá esik, csak a számok látszanak, címke nélkül (ET-1/6); egy adott napra az állás
  újraszámolható (ET-1/6).
- **A csatlakozás és a tiltakozás = szavazat** a meglévő egyezményre (ET-1/4); **nincs külön ütközés-jelölés** — az ütközést egy
  gondolat mondja ki (ET-1/5).
- **A küszöbök:** gondolatonként külön készlet — elfogadás, részvétel, szavazási idő —, a tulajdonosok érték javaslatainak
  mediánja; egy érték javaslat mindkét készletre mondhat értéket (D134 11–12.). **Az alapértékek: 51%, 10%, 7 nap** (D134 13.).

## 2. A mai út a kódban (megnézve)

- **A létrehozás — csak a parancssorban:** `altalanos <álláspont> <hely> [indoklás]` → egy `Javaslat` esemény `fajta: 'altalanos'`-szal,
  egyetlen érintettel: `{ entitas: <hely>, muvelet: 'Allaspont', valtozas: { cim } }`, és a létrehozó 100 kezdő pontjával a
  javaslaton (`koino.js` `KEZDO_PONT` — a D14 miatt: pont nélkül nincs entitás). ⚠️ **A lap általános javaslatot NEM tud
  létrehozni** — csak megmutatja (📢, „Általános javaslat / egyezmény” — `javaslatMegnevezes.js`).
- **A döntés — a szerkesztésivel KÖZÖS gépezet** (`javaslatSzamitas.js`): a kör és a küszöbök a helytől; a szavazathoz pont kell a
  helyen ÉS a javaslaton (D85/2); a lezárás a bizonyossági mutató szerint; a határidő utáni szavazat nem számít
  (`kesoiSzavazatok`). A `fajta` csak a döntés UTÁN számít: az általánosnál semmi nem hajtódik végre.
- **A hatály — külön esemény:** `Allasfoglalas` (`csatlakozik` · `tiltakozik` · `utkozik` + a `masik` egyezmény), emberenként az
  utolsó (`szabalyok.js` `ALLASOK`, `muveletek.js`, a `javaslatSzamitas.js` `hatalyok`-ja). ⚠️ **Csak a parancssorban** (`allas`) —
  a lapon nincs.
- ⭐ **A koinon (D130 — a közös tények őrzése) TEHERHORDÓ része:** a koinon pontot tesz minden elfogadott általános egyezményre (KO1
  (A) — `ketReteg.js` `koinonosEgyezmenyek`; a D14 előtt, hogy a pontjukat levevők után se felejtődjön el), és az egyezménynek van
  egy **tömör, ellenőrizhető alakja** (`koinonCsomag.js` `tomorAlakEllenorzese`): a részek lezárási összegzése (D95/1 — a nagy
  szelet összegzése: a végső számok, a küszöbök, a lezárás ideje, három fa és szúrópróba) és az állásfoglalások.
- **A múlt** (D118 ③): a lezárt döntések rögzítve; az általános egyezmény hatálya a jelenből számolódik.

## 3. A célalak — mi változik

1. **Az általános saját úton számolódik** (`javaslatSzamitas.js`): a kör a hely **aktív** tulajdonosai ∪ a szavazók (mint ma a
   nevező — K2); a szavazati jog a helyen tett pontból (a javaslaton nem kell); a küszöbök az általános készletből; a lezárás:
   `javaslat ideje + szavazási idő`, vagy amikor a kör minden tagja szavazott; az elfogadás az ET-2/6 szerint (`allasSzamokbol`
   számai — a bizonyossági mutató itt nem dönt).
2. **Az élő állás:** a lezárás UTÁNI szavazatok is beszámítanak a MOSTANI állásba (K1); az egyezmény pillanatképe (a tény: a
   születéskori számok) változatlan.
3. **Az `Allasfoglalas` megszűnik** (esemény, szabály, számítás, a parancssor `allas`-a); a csatlakozás és a tiltakozás szavazat.
4. **Az érték javaslat** három új mezőt kap (az általános elfogadás, részvétel, szavazási idő — másodpercben, a lap napokban
   mutatja), a koino születése az alapértékeiket (51, 10, 7 nap), a kapu a határaikat.
5. **Az összegzés és a koinon:** a lezárási összegzés (D95/1) és a tömör alak (D130) az általánosnál az új lezárást ellenőrzi; a tömör
   alakból az állásfoglalások kimaradnak; a koinon pontja marad (K3).
6. **A lap:** az általános javaslat létrehozása (K4), a kártyán a szavazási idő és utána az élő állás (támogat · ellenez · néma), a
   küszöbök ablaka két csoporttal; a szavazás a meglévő „Szavazás” fülön.
7. **A parancssor:** az `altalanos` marad, az `allas` megszűnik, a küszöb-parancs az új mezőket is ismeri.

⚠️ **MAG-VÁLTOZÁS** (a számítás, a szabály-réteg, az esemény alakja) — új teszt koino-család.

## 4. Ami a ②-ben NINCS

- **A titkos szavazás** (a 🔒 választás, a titkosítás, az *m* és a „naponta egyszer”) — a ③ átvizsgálás és a ④ építés. *(A mező a
  ④-gyel kerül az eseménybe: a ④ úgyis mag-változás, egy korábbi mező semmit nem spórolna.)*
- **A kassza kifizetési javaslata** — a pénz tervezésekor.

## 5. A határok, kimondva

- **Az élő állás a nagy szeletben:** aki a hely szeletét csak összegezve tartja (D95/1), az a lezáráskori összegzést látja; a
  mostani álláshoz egy friss összegzés kellene. A ②-ben a lap a készülék ismeretéből mutatja a mostani állást, és kimondja, ha az
  összegzésből van. *(A friss összegzés a skálázás dolga — később, ha mérés mutatja, hogy kell.)*
- **„Mindenki szavazott”:** a kör az aktív tulajdonosokból áll — ha valaki a szavazási idő alatt új tulajdonos lesz, a kör nő, és a
  korai zárás elmarad, amíg ő sem szavaz. A lezárt döntést egy később jövő nem nyitja újra (mint ma).

## 6. A kérdések (⏸️ Csabáé)

- **K1 — Ki szavazhat az elfogadás után (az élő állásban)?** (A) ⭐ a hely mostani tulajdonosai bármikor — az új tulajdonos is, és
  bárki megváltoztathatja a szavazatát; (B) csak aki a lezárásig szavazott, az változtathat.
- **K2 — Kik a „kör” (a részvétel nevezője és a némák)?** (A) ⭐ a hely **aktív** tulajdonosai ∪ a szavazók — mint ma a
  szerkesztésinél: a passzív figyelő szavazhat, de nem számít a némák közé, és nem akadályozza a korai zárást; (B) minden
  tulajdonos, a passzív is.
- **K3 — A koinon pontja, ha az élő állás a küszöb alá esik:** (A) ⭐ marad — az elfogadás tény (ET-1/6: csak a számok látszanak);
  (B) a koinon leveszi, ha a mostani állás tartósan a küszöb alatt van.
- **K4 — A lap a ②-ben:** (A) ⭐ igen — „📢 Általános javaslat…” a gondolat kártyájának menüjében, a kártyán a szavazási idő és az
  élő állás; (B) a ②-ben csak a számítás és a parancssor, a lap később.

✅ **K1–K4 (A)** (Csaba, 2026-12-07: *„k1-4.: elfogadom a javaslataidat.”*).

## 6/b. Csaba felvetése: a koinon pontja csak széles részvételnél (K5, K6)

Csaba (2026-12-07), a „a koinon pontot tesz rá, hogy akkor se vesszen el, ha mindenki leveszi róla a pontját” mondatra: *„arra
gondóltam, hogy csak akkor rakjon rá pontot, ha a részvétel, nagyobb, mint az adott koino, teljes létszáma. mivel a teljes
létszámot érinti, hogy ha új entitást kell közössen tárólni. ha nem így lenne, néhány rossz akaró, el tudná árasztani, álltalános
egyezményekkel, a koino-t.”*

**A veszély valódi** (a kódból): ma MINDEN elfogadott általános egyezmény koinon-pontot kap, örökre (D130 KO1 (A) — Csaba eredeti
ötlete: *„azok kapnak, 1 tudatpontot a koinon-tól is, ezáltal biztosítva a létét”*). A koinon pontja nem a tudatpont-keretből jön —
egy egyedül álló e-ember a saját gondolata alatt (a kör: ő maga) egyedül elfogadtathat egy általános javaslatot, és azt a koino
`r` (= 20) készüléke örökre őrzi. A tudatpont-keret (10 000) minden más entitásnál fékez — a koinon pontja megkerüli.

**A nehézség (megnézve):** a koinon pontja az ÁLLAPOT része (a D14 elfelejtése előtt kerül rá — `ketReteg.js` `haromFazis`), tehát
minden készüléknek UGYANAZT kell számolnia (D17). A koino teljes létszámát viszont egyetlen készülék sem tudja pontosan: a program
csak az „ismert tagokat” látja (`cimjegyzek.js` `koinonMelysege` — azt alulbecsülni lehet, és készülékenként más), ezért a
darabolásra jó (ki mit őriz), az állapotra nem.

- **K5 — Mennyi a „teljes létszámhoz” mért részvétel?** A mondat szó szerint („a részvétel nagyobb, mint a teljes létszám”) nem
  teljesülhet — egy arányra gondolsz: a szavazók száma érje el a koino teljes létszámának *X*%-át. Mennyi az *X*? (Születési szabály
  lenne, mint a `koinonPeldany`.)
- **K6 — Honnan tudja a program a teljes létszámot?** (A) ⭐ az **ET-8 (a köteg-gyökér és a konszenzus)** koino-szintű számaiból —
  ott a koino-szintű számokat (a létező pénz, a 2. lépcsősök száma) naponta egy véletlen kis kör írja alá; a létszám is egy ezek közül
  lenne. Addig az elfogadott általános egyezmény **nem kap koinon-pontot** — úgy él, mint egy gondolat: amíg a tulajdonosai tartják
  (a D14 szerint). Ez nem ideiglenes megoldás: a végleges szabály, aminek a számát az ET-8 hozza. (B) addig is egy abszolút szám a
  születésben (legalább *N* szavazó) — egyszerűbb, de nem nő a koinoval, és az ET-8-cal úgyis le kellene cserélni.

*A következménye (A)-nál:* a D27 „a tény örök” mondata csak a széles részvételű általános egyezményre igaz; a kis körű addig él, amíg
valaki pontot tart rajta. A kézikönyv koinon-pontja (D129, KO5 (B)) ettől független — az a koino születésével jön, nem szavazással.

✅ **K5, K6 eldöntve** (Csaba, 2026-12-07): *„az adott koino létszám, legalább 51%-ra gondolok.”* — *„k6: (A), de magyarázd el
bővebben.”*
- **K5:** egy elfogadott általános egyezmény akkor kap koinon-pontot, ha a **támogatói** (az igennel szavazók) **legalább a koino
  létszámának 51%-a** — a koino többsége támogatja. *(Csaba javítása, 2026-12-07: „inkább az 51% a támogatotságra vonatkozzon” — az
  első leírásban a szavazók álltak.)* Az arány a koino születési szabálya (alapból 51%, mint a `koinonPeldany`).
  *Kimondott következmény:* szavazni csak a hely tulajdonosai tudnak (K2), tehát ez a koino felénél több tulajdonost kíván a helyen — egy
  nagy koinoban gyakorlatilag csak a legfelső, mindenkit érintő gondolatok alatt teljesülhet. Épp ez a cél: közös tárhelyet csak az
  egész közösség részvétele nyithat.
- **K6 (A):** a létszám az **ET-8 (a köteg-gyökér és a konszenzus)** koino-szintű számai közé kerül: a napi véletlen kör (2. lépcsősök a
  DHT-ról, a régiók napi változásából számolva — `terv_konszenzus.md` 5.1) a létező pénz és a 2. lépcsősök száma mellett a **tagok
  számát** is aláírja; a döntés a lezárásakor érvényes (a legutóbb aláírt) számmal számol — így minden készülék ugyanazt kapja.
  **Addig az elfogadott általános egyezmény nem kap koinon-pontot** (a ②-ben a mai koinon-pont kikerül), a tulajdonosai pontjain él.
  ⏸️ Az ET-8 építésekor eldöntendő: a kis koino (ahol nincs elég 2. lépcsős a körhöz) létszáma.

## 7. A lépések (ha a kérdések eldőltek)

- **②a a számítás** (mag): az általános saját útja (kör, jog, küszöbök, lezárás, élő állás), az érték javaslat új mezői és a
  születés alapértékei, az `Allasfoglalas` ki — a próbák (a döntés, a lezárás két útja, az élő állás, a régi út rontással).
- **②b az összegzés és a koinon:** a lezárási összegzés és a tömör alak az új lezárással; ⭐ (K6) az általános egyezmény koinon-pontja
  kikerül (`ketReteg.js` `koinonosEgyezmenyek`) — a tömör alakra a koinonnak így nincs szüksége, amíg az ET-8 a létszámot nem hozza
  (eldöntendő az építéskor: a tömör alak marad-e a következő lépésnek) — a próbák (a becsületes és a hamis összegzés, és hogy a kis
  körű egyezmény a pontok levétele után elfelejtődik).
- **②c a lap és a parancssor:** a létrehozás, a kártya, a küszöbök ablaka; `altalanos`, az `allas` ki — böngészős próba.
- **②d a kézikönyv (ⓘ)**, a teljes sor, a dokumentumok.

### 7/b. Az építés terve, a kódhoz igazítva (2026-12-07 — Csaba: „igen, kezdheted”)

**②a1 — a küszöbök és a számítás** (`koinoSzabalyok.js`, `javaslatSzamitas.js`):
- `ALAP_SZABALYOK.alapKuszobok` += `altalanosElfogadasiKuszob: 51`, `altalanosReszveteliKuszob: 10`, `szavazasiIdo: 604800` (mp); a
  `KUSZOB_HATAROK` a határaikkal. A `KUSZOB_NEVEK` ebből jön, így az érték javaslat, a medián (`kuszobokItt`, az állapot
  `kuszobok`-ja) és a születés (`teljesSzabalyok`) magától viszi. A kézikönyv-entitás küszöbe az alappal egészül ki
  (`{ ...alapKuszobok, ...kezikonyv.kuszobok }` — a kézikönyv állandói nem változnak).
- `allasSzamokbol` a fajta szerint: az általánosnál az általános küszöbök, `dontesiIdo = szavazasiIdo`, `lezarasIdeje = ido +
  szavazasiIdo`, és `mindenkiSzavazott` (a nevező minden tagja szavazott). A bizonyossági mutató csak kijelzés.
- `reszekSzamitasa` az általánosnál: a jog a helyen tett pontból (a javaslaton nem kell); a korai zárás: ha minden rész
  `mindenkiSzavazott`, a lezárás az az esemény ideje; a lezárás utáni szavazat nem „késői”; ⭐ az **élő állás**: a lezáráskori
  pillanatkép UTÁN a maradék események a `most`-ig (`eloIg`) feldolgozva → `eloReszek` (a néma = nevező − szavazók).
- `javaslatokSzamitasa`: az egyezmény `hataly` mezője helyett `eloAllas` (támogat · ellenez · tartózkodik · néma, a nevező, az
  arányok, és hogy most teljesülne-e a küszöb — címke nélkül a lapon); a múlt (D118 ③) általános egyezményénél is, ha a javaslat
  eseménye a bemenetben van.

**②a2 — az `Allasfoglalas` kivezetése:** a szabály (`TAGSAG_KELL`, `ALLASOK`, az alak), a bejelentés (`esemeny.js` — a KOINON
kulcsa csak a `KoinonOsszegzes`-é), a művelet (`muveletek.js`), a parancs (`allas`) és a hatály kiírása (→ az élő állás);
`muveletek.js` `szavazas`: az általánosnál nem tesz pontot a javaslatra, a bizonyíték csak a hely kulcsa.

**②b — a koinon és az összegzés:**
- **K5–K6:** `ketReteg.js` `koinonosEgyezmenyek` a K5 szabályával: csak az elfogadott általános, amelynek támogatói ≥ a koino
  létszámának `koinonTamogatas` %-a (születési szabály, alapból 51 — `HATAROK`); a létszám bemenet — **ma `null`** (az ET-8 hozza),
  így ma egy sem. A szabály próbája a függvényt adott létszámmal hívja; a tömör alak gépezete (a `KoinonOsszegzes`, a
  `tomorAlakEllenorzese`) megmarad, de az őrjárat csak a koinonra kerülőkre írja.
- A lezárási összegzés az általánosnál a korai zárást is ellenőrzi (ha `lezaras` < határidő, a szavazók = a nevező); a tömör alakból
  az állásfoglalások kikerülnek.

## Napló

- **2026-12-07** — átvizsgálva (a kódból: a mai út a 2. szakaszban); ⏸️ K1–K4 Csabánál.
- **2026-12-07** — ✅ K1–K4 (A). Csaba felvetése: a koinon pontja csak széles részvételnél (az elárasztás ellen) — ⏸️ K5–K6 (6/b.).
- **2026-12-07** — ✅ K5 (a szavazók ≥ a koino létszámának 51%-a), K6 (A) (a létszám az ET-8 napi körének számai közül; addig nincs
  koinon-pont az általános egyezményen). Csaba kérdése: miért nem tudja egy készülék a létszámot — a válasz: senki nem tartja az egész
  névsort (9. szabály: minden belépés a saját szeletében él; az alsó sáv a készülék ismert szerzőit számolja), és egy közös pillanat is
  kell (a hír lassan terjed) — ezért aláírt napi szám.
- **2026-12-08** — ✅ ②a–②b megépítve (a számítás, az `Allasfoglalas` kivezetése, a koinon K5–K6 szabálya, a lezárási összegzés korai
  zárása; `js/allapot/koinoLetszam.js` — ma null, próbában a `KOINO_PROBA_LETSZAM`). Az építés lelete: a döntést csak az összegzésből
  ismerő készülék az élő állást nem látja — „nem ismert”, nem nulla (D19). A teljes sor mind zöld (1669 + 2 ismert). ⏭️ ②c, ②d.
- **2026-12-08** — ✅ ②c–②d megépítve (a lap: a menüpont és az ablak, a kártya élő állása és szavazás füle, a küszöb-ablak két
  csoporttal; a kézikönyv). Leletek: a gondolat mediánja egy külön négyes listából számolt (most egy forrásból), és a kártya adatai
  felülírták az egyezmény mezőjét. MAG `Y6w6HqDJVSpR-…`.
