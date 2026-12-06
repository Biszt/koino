# A koinon — a közös tények őrzése (D130 — átvizsgálás, kód előtt)

*Csaba (2026-11-19): „hozzunk létre, egy koinon-t ami maga a program azon tárhelye, amit darabokban, replikálva, őriz meg, és neki,
mondjuk végtelen tudatpontja lenne, és minden entitást, 1 tudatpontal hozza létre. és itt, most eszembe jutott az, hogy az általános
egyezmények, mikor megszületnek, akkor azok kapnak, 1 tudatpontot a koinon-tól is, ezáltal biztosítva a létét.” — „rendben. jöhet az
1-es, aztán mehetsz tovább a 2-essel.”*

Az 1. lépés megépült (D129): a kézikönyv minden bejegyzése 1 passzív koinon-pontot kap (`js/esemeny/rendszerEntitas.js` `KOINON`), és
mivel kicsi, mindenki tartja. Ez a dokumentum a 2. lépés: **a koinon az általános egyezményekhez, a darabokra osztott, replikált
őrzéssel.** A görög koinón a közösséget, a közös ügyet jelenti — innen a „koino” is.

## 1. A mai helyzet (a kódból)

- **Az általános egyezmény egy entitás** (D27): az általános javaslat entitása, amely elfogadva általános egyezmény lett. A pontjai: a javaslattevő kezdő
  pontja (100) és a szavazók 1-1 pontja az általános javaslaton (D85/2).
- ⛔ **Ha mindenki leveszi róla a pontját, a D14 elfelejti** (`allapotSzamitas.js` — a 0 pontú entitás kiesik). A tárolás is a
  pontokhoz kötött (a szigorú (b) — D97): a szeletét az tartja, akinek pontja van rajta, a levétel után még 24 óráig (a kifutás —
  D104). Utána az események a hálózatból is eltűnhetnek.
- ⛔ **Ez ellentmond a D27-nek:** *„A TÉNY örök (ez az egyezmény akkor, ott, érvényesen megszületett), a HATÁLY viszont él: hányan
  állnak mögötte MOST.”* (`muveletek.js`, az állásfoglalás kommentje). A hatály élő — de ma maga a tény is elveszhet.

**Ami már megvan, és amire építeni lehet:**
- **a koinon** (D129): passzív, számított pont — nem e-ember, nem szavaz, a részvétel nevezőjébe nem számít, senki nem írja alá;
- **a lezárási összegzés** (D95/1, `lezarasiOsszegzes.js`): egy lezárt döntés tömör, mintavétellel ellenőrizhető bizonyítéka — a
  végső számok, a küszöbök, a lezárás ideje és három fa gyökere (a szavazatoké, a nevezőé, az érték javaslatoké); a nyers szavazatok
  nélkül is ellenőrizhető;
- **a gyökér-darabok** (D95/4, `cimjegyzek.js`): a készülék a kulcsa szerinti darabot vállalja, a mélysége ±1 szintjén is — ⚠️ de ott
  a darabok számát az ELEMEK száma adja, nem a készülékeké: egy darabnak nem garantált tartója;
- **a skálázási terv 5.2** (Csaba korábbi mondata: *„nem egy eszközön kell rajta lennie, hanem elosztva, mindig a kellő mennyiségűre
  replikálva”*): a példányszám közösségi paraméter, és kell egy fenntartó kör, ami észreveszi, ha egy darab tartói megfogytak.

## 2. Az ajánlás

1. **A koinon pontja:** egy általános javaslat a LEZÁRÁSA pillanatától, ha elfogadták, 1 passzív koinon-pontot kap — ugyanúgy, mint a
   kézikönyv: számított (a döntésből), minden készülék ugyanúgy kiszámolja, és örökre. A D14 így rá is kivétel nélkül igaz.
2. **Az őrzés — a koinon darabjai:** egy általános egyezmény az azonosítója szerint egy darabba esik. Minden készülék a kulcsa szerinti darabot
   vállalja egy olyan mélységen, hogy minden darabnak ~`r` tartója legyen (a készülékek számából becsülve), és a szomszéd szintet is
   (átfedés — ha egy darab tartói megfogynak, a durvább szint tartói még őrzik). Egy készülék terhe így ~`egyezmények × r / készülékek`
   — a koino növekedésével nem nő egy készülékre.
3. **Mit őriznek:** az általános egyezmény tényét és a hatályát — az általános javaslatot, a döntés tömör bizonyítékát (a lezárási összegzést), és az
   állásfoglalásokat (csatlakozik / tiltakozik / ütközik — e-emberenként az utolsó, tehát a tagok számával korlátos). A nyers szavazatok
   nem kellenek (a lezárási összegzés bizonyít helyettük); kis döntésnél a teljes esemény-készlet is lehet.
4. **A fenntartó kör:** az őrjárat ritkán (órás ütemben) megnézi, hány tartója van a darabjainak; ha kevés, a szomszéd szint
   tartóitól átveszi. Ez az 5.2 „külön munkája” — eddig sehol nem épült meg.

## 3. A kérdések (Csabáé)

- **KO1 — mi kap koinon-pontot?** (A) csak az elfogadott általános egyezmény ⭐ — a szerkesztési egyezmény hatása a gondolaton él (a
  gondolat a saját pontjaival marad meg), az elvetett általános javaslat nem általános egyezmény; (B) minden lezárt általános javaslat (az elvetett is — „a nem is
  tény”).
- **KO2 — ki őrzi?** (A) a koinon darabjai, a készülékek kulcsa szerint, ~`r` tartóval és a szomszéd szint átfedésével ⭐; (B) mindenki
  mindet (egyszerű, de egymillió általános egyezménynél nem fér el egy telefonon); (C) csak a „hely” tartói (akik az általános egyezmény feletti gondolaton
  pontot tartanak) — nem garantált, ha ők is elmennek.
- **KO3 — mit őriznek?** (A) a tényt és a hatályt tömören: az általános javaslat, a lezárási összegzés, az állásfoglalások ⭐; (B) a döntés minden
  eseményét (a szavazatokkal együtt — nagy döntésnél százezres).
- **KO4 — mennyi a példányszám (`r`)?** A skálázási terv szerint közösségi paraméter (D13/c — a koino születésében, mint a többi
  szabály), az alapértéke mérésből: ha egy készülék az idő 30%-ában elérhető, 10 példánynál 97% az esély, hogy legalább egy válaszol,
  20-nál 99,9%. ⭐ Ajánlás: alapból 20, a koino születése mondja ki.
- **KO5 — a kézikönyv?** Most mindenki tartja (kicsi). (A) maradjon így ⭐ — ha egyszer nagy lesz, ugyanide költözhet; (B) már most a
  koinon darabjaiba.

## 4. Amit az építés előtt mérni kell („mérj, ne saccolj”)

1. Egy általános egyezmény tömör alakjának mérete (az általános javaslat + a lezárási összegzés + az állásfoglalások) — kicsi és nagy döntésnél.
2. A darab-mélység becslése a készülékek számából: honnan tudja egy készülék, hány készülék van (a tagság, a címjegyzék, a raj)? Egy
   szimuláció: a becslés hibája mellett hány darab marad `r`-nél kevesebb tartóval.
3. A fenntartó kör terhe: hány üzenet/óra egy készülékre, egymillió tagnál.

## 5. A 95. mérés és az építés terve

**A mérés** (`meres/eredmenyek.md` 95.): a tömör alak 20–26 KB (a teljes döntés 1000 szavazónál 2,3 MB); a darabok tartói átfedés NÉLKÜL
is 13–31 a legrosszabb esetben (r = 20, kétszeres–négyszeres becslési hibával), átfedéssel a teher 3–6-szoros. Két lelet:
- ⛔ **a minta helyei a tömör alak saját lenyomatából** (az általános javaslat és a fák gyökerei — semmi szabadon választható mező): különben egy
  később érkező tartó a nyers szavazatok nélkül nem ellenőrizhetné; így az építő sem sorsolhat újra kedvezőbb helyeket;
- ⚠️ **a készülékszám becslése az ismert tagokból**: azt alá lehet becsülni (az csak terhet hoz), túl nem — a túlbecslés a veszélyes oldal.

**KO6 — az átfedés** (a KO2 (A) része volt: „a szomszéd szint átfedésével”): (A) ⭐ elhagyjuk — a mérés szerint nélküle is minden
darabnak 13+ tartója marad, az átfedés pedig háromszoros terhet hoz; (B) marad (a legrosszabb darab 47+ tartó, 4–6-szoros teher).

**Az építés:**
1. **A koinon-pont az általános egyezményen** (a mag): az elfogadott általános egyezmény a lezárásától 1 passzív koinon-pontot kap. ⚠️ A sorrend
   csapdája: a D14 az első fázisban fut, a döntés a másodikban — a 0 pontú általános egyezményt az első fázis már elfelejtené. A harmadik fázis
   (a végrehajtás) ezért a születéséből visszaveszi.
2. **A tömör alak**: a lezárási összegzés a saját lenyomatából kijelölt mintával (`lezarasiOsszegzes.js`), és a koinon-csomag (az
   általános javaslat, az összegzés, a minta, az állásfoglalások).
3. **A koinon darabjai**: a mélység az ismert tagokból (`floor(log2(tagok / r))`, r a születésből — KO4), a készülék a kulcsa szerinti
   darabot vállalja (`vallalas.js`), a csere a darab szeletét egyezteti (mint a gyökér-darabét); a kézikönyv is ide költözik (KO5 (B)).
4. **A fenntartó kör**: a darab hirdetése és a tartóinak megszámlálása a címjegyzéken, órás ütemben.
5. **A terep.**

## 7. A ③ terve — a koinon darabjai (2026-11-20, kód előtt)

**Ami megvan, és amire épül (a kódból):** a darabolás eszköze (`cimjegyzek.js` `keszulekDarabjai(so, aláíró, bitek)` — a készülék
tábla-aláírójából, egy CÉLHOZ kötött sóval; a gyökér és a kereső-réteg már így oszt), a darab mint SZELET a vonalon (`szeletEgyeztetes.js`
— a gyökér-darab felismerhető kulcsa; a halmaza egy eseménylista), a tömör alak (②) és az ellenőrzött lezárási összegzés útja a
döntésbe (D95/1 — `osszegzesek`). ⭐ A kapu az ismeretlen ESEMÉNYTÍPUST nem tiltja (csak a mezők alakját nézi): egy új típust a régi
program átenged és tárol, csak nem érti — nem törés.

**A terv:**
1. **A darab:** `keszulekDarabjai('koinon', aláíró, bitek)`, `bitek = floor(log2(ismert tagok / r))` (r a születésből — KO4; a régi
   születésben nincs: 20). Egy általános egyezmény a javaslata azonosítója szerint esik egy darabba (ugyanaz a lenyomat, mint a gyökér-darabé).
   ⚠️ *Az építéskor pontosítva (③c):* ugyanaz a számítás, a koinon SAJÁT sójával (a készüléké és az általános egyezményé is) — így a koinon
   tartói nem ugyanazok, mint a gyökér-darabé; és a cserében a két mélység közül a mélyebbik darab a közös (a napló).
2. **Mi van benne:** az elfogadott általános egyezmény tömör alakjának eseményei — az általános javaslat, a döntés tömör alakja (lásd KO7), az
   állásfoglalások, a minták eseményei. A darab a vonalon SZELETKÉNT megy (a gyökér-darab mintájára — felismerhető kulcs).
   ⚠️ *Az építéskor pontosítva (③c, a napló 2026-11-20):* az általános javaslat és a minták eseményei a `KoinonOsszegzes`-be BEÁGYAZVA utaznak,
   így a darab két fajtát hord: a `KoinonOsszegzes`-t és az állásfoglalásokat.
3. **A tartó döntése:** az ellenőrzött tömör alak a meglévő úton (D95/1 `osszegzesek`) adja a döntést — így a darab tartója a teljes
   szelet nélkül is tudja: elfogadva → a koinon pontja (①) → az általános egyezmény él.
4. **A kézikönyv** (KO5 (B)): a bejegyzései a darabokba, az azonosítójuk szerint (a „mindenki tartja” helyett).

**A kérdések (Csabáé):**
- **KO7 — hogyan utazik a döntés tömör alakja** (az összegzés nem esemény)? (A) ⭐ egy új ALÁÍRT eseményben (`KoinonOsszegzes`: a
  tömör alak a hivatkozott események nélkül) — a meglévő csere-úton, a régi program átengedi (nem törés); bárki ellenőrzi (a minták
  önállók — ②), tehát az aláíró nem kap bizalmat, csak a nevét adja; (B) egy új üzenet a cserében — protokoll-törés (D124: új
  nyelvváltozat, a régiekkel nem beszél).
- **KO8 — ki írja meg?** (A) ⭐ bárki, aki a döntés teljes bemenetét tartja, és még nem lát érvényeset (a lezárás után — az őrjárat);
  ha több is készül, a tartó egyet tart meg (a legkisebb azonosítójút) — a tartalmuk úgyis ugyanaz; (B) csak a javaslattevő — ha ő
  eltűnik, sosem készül el.
- **KO9 — a kézikönyv a darabokban — a következmény most látszik:** a közösség módosításait az a készülék, amelyik a bejegyzés darabját
  nem tartja, csak KÉRÉSRE látja (mint bármely nem tartott kártyát — a program szövege mindenkinél ott van, a módosítás egy kérésnyire,
  a buborék kéri). (A) ⭐ így rendben (a KO5 (B) szerint — a kézikönyv a koinoval nőhet); (B) a kézikönyv maradjon mindenkinél (a KO5
  visszavonása — kicsi, és az ⓘ így mindig azonnal a közösség szövegét mondja).

## 8. A ③d terve — a tartó döntése (2026-11-20, kód előtt)

**Ami a kódból látszik:** a darab tartója a ③c óta megkapja a `KoinonOsszegzes`-t és az állásfoglalásokat, de a képe az általános egyezményt
még nem ismeri: az általános javaslat eseménye csak a `KoinonOsszegzes` belsejében van (beágyazva), a tárban nincs.

**A terv (ehhez nem kell döntés — a 7. szakasz 3. pontja):** a tartó a tárában lévő `KoinonOsszegzes`-t ellenőrzi (önmagából), és ha
rendben: (1) a beágyazott általános javaslat eseményét a tárba menti (mint a két fokú tartás a lezárási összegzés szerkesztési vagy általános javaslatát — D95/1); (2) a
részek ellenőrzött összegzését a döntés kapja (`osszegzesek`, ugyanaz az út, mint a D95/1-é), ott, ahol az érintett szeletét nem
tartom egészében. Így a tartónál az általános javaslat elfogadva → a koinon pontja (①) → az általános egyezmény él — a helye (a gondolat, ami alatt áll)
nélkül is: a sosem látott szülőt a számítás nem bántja („hiány, nem tény” — D19). Az eredmény egy kis tárolóba kerül (ne kelljen
minden körben újra ellenőrizni), és a tömörítés a megmentett általános javaslatot megtartja. Ha egy általános javaslathoz több érvényes tömör alak van,
a legkisebb azonosítójú számít (KO8 (A)).

**⛔ A lelet (a kódból — `szabalyok.js`, az állásfoglalás joga):** állást az foglalhat, akinek pontja van az általános egyezmény helyén vagy
alatta (D27/4); a szabály ezt a szerző LÁNCÁBÓL és a FÁBÓL nézi. A darab tartója a hely ágát nem tartja: ma, amíg az általános egyezményt sem
ismeri, az állásfoglalás „nem ellenőrizhető” (számít, de jelölve — D19). ⚠️ A ③d után viszont az általános egyezményt ismerné, a helyét nem —
és a szabály ezt „nincs tudatpontod ezen az ágon” KIVÉTELNEK olvasná: egy hamis ítélet (a hiány tényként). Ugyanez a csapda, amit a
D85 T3 a szerkesztési javaslatnál és a szavazatnál a lánc-gyökeres önbizonyítással oldott meg — az állásfoglalás ezt sosem kapta meg. (A
szigorú (b) alatt ma is előfordul: aki a helyet tartja, de azt a mélyebb ágat nem, ahol a szerző pontja van.)

**A kérdés (Csabáé):**
- **KO10 — hogyan ítéljen a tartó az állásfoglalás jogáról, ha a hely ágát nem ismeri?** (A) ⭐ **nem ítél:** ha a helyet magát sem
  ismeri, az állásfoglalás „nem ellenőrizhető” (számít, de jelölve — a D19 szabálya, ugyanúgy, mint ma az ismeretlen általános egyezménynél).
  Kicsi (egy feltétel a szabályban, a mag része), a hatályt a tartó így mondja: „ennyien, ellenőrizetlenül” — a teljes ítélet annál,
  aki az ágat tartja; a szigorú (b) mélyebb-ág esetét nem javítja. (B) **az állásfoglalás maga bizonyítja a jogát** (a D85 T3
  mintája): a lánc-gyökeres állásfoglalás a szerző kiosztás-fájából hozza a pontját, és hogy az az entitás a hely alatt van — bárki
  ellenőrzi az ág nélkül. Teljes megoldás (a (b) esetét is javítja), de nagy: a „hely alatt van” bizonyítása az áthelyezések miatt
  nem egy születés-esemény, hanem egy út a fában; új mező, a kapu is nézi. (C) **a tartó a hatályt nem számolja** (csak a tényt
  őrzi: az általános egyezmény él, a hatály „nem ismert”) — az állásfoglalásokat csak továbbadja annak, aki ítélni tud.

## 9. A ③e terve — a kézikönyv a darabokban (2026-11-22, kód előtt)

**Ami ma van (a kódból):** minden kézikönyv-esemény (ami egy bejegyzés nevét hordja: a pont, az érték javaslat, a szerkesztési javaslat,
a szavazat, a lezárási összegzés — D129 ②) a kézikönyv GYÖKERÉNEK szeletébe is bejelentődik (`esemeny.js`), és ezt a szeletet mindenki
vállalja (`vallalas.js` — MA4 (B)). A koinon darabjai (③c) a koinon kulcsához bejelentett eseményeket az általános egyezményük (a
szeletük) szerint osztják el.

**A terv (döntés nem kell — a KO5 (B) és a KO9 (A) eldöntötte):**
1. **A bejelentés:** a kézikönyv-esemény a koinon kulcsához jelentődik be (a gyökér-szelet helyett). A darabját a bejegyzés NEVE adja (az
   azonosítója — `rendszerAzonosito`); több névnél (áthelyezés: a bejegyzés és a cél) mindegyiké. Egy helyen (`esemeny.js`
   `koinonHelyei`), és ezt nézi a darab halmaza (`szeletEgyeztetes.js`), a tartás és a tömörítés (`koinonMelysegem`), és a csak küldő út.
2. **A vállalás:** a kézikönyv gyökér-szelete helyett a darabomba eső bejegyzések (a program alap-tartalmának nevei és az eseményekben
   látott nevek) — így ezek kártyája „tartott”, a többié nem.
   ⚠️ *Az építéskor pontosítva (a napló 2026-11-22):* a vállalás a kézikönyvet nem tartja — csak a lap „tartott” jele kapja meg a darabom
   bejegyzéseit (a vállalásban 116 külön szelet volna: minden cserében ennyivel több egyeztetés, pedig az eseményeiket a darab hordja).
3. **A kérés (KO9 (A)):** a nem a darabomba eső bejegyzés közösségi módosítását a buborék és a Részletes adatok kéri. A kérelem a
   bejegyzés koinon-DARABJÁRA szól (a darab a döntés minden eseményét hordja, a szavazatokat is — a bejegyzés saját szelete nem), a
   megjegyzés kimondja, és a lap újrakérdez (a Részletes adatok mintájára).
4. **A régi gyökér-bejelentés megszűnik** — nem marad átmenetnek: a végleges alak ismert, és a koinok teszt koinok. ⚠️ A következménye: a
   régebbi programú készülék (pl. a telefon) a közösség új kézikönyv-módosításait a frissítéséig nem kapja meg (a régi gyökér-szeletben
   keresi). Kis koinoban (40 ismert tag alatt: egy darab — az egész koinon) minden készülék mindent tart: a változás a darabolás után látszik.

## 10. A ④ terve — a fenntartó kör (2026-11-26, kód előtt)

**Ami a kódból látszik:**
- **A címjegyzék-kör** (`koino.js` `cimjegyzekKor` — az őrjárat ~20 percenként; a DHT 30–60 perc alatt felejt, 58. mérés): a gyökér-darabomat,
  a kereső-régiómat és (a beállítás szerint, alapból 0) néhány vállalt szeletet hirdet a BitTorrent-DHT-n, vakított témán; minden hirdetett
  téma kopogtató PÁRJÁT figyeli (`cimjegyzek.js` `figyelendoKopogtatok`) — aki ott jelentkezik, felé a következő körben kopog (D92/1, a
  NAT mögött is). Egy téma ~3 KB (a `cimjegyzek.js` D92/1 megjegyzése).
- ⛔ **A koinon darabját ma senki nem hirdeti.** A darab kérelme (a buborék és a Részletes adatok — ③e) a `szelet` úton megy
  (`fuggoKerelemFelvetele`): a raj jegyzéke (a darab-kulcsot ott senki nem jelenti be), a kötéseim, az induló címek — és egy DHT-keresés a
  `szelet:<darab-kulcs>` témán, meg egy jelentkezés a párján; de azon a témán senki nem hirdet, és a párját senki nem figyeli. Vagyis ma a
  darabot csak az ismert társaim közül kaphatom meg.
- A tartó a darabot a vonalon kiszolgálja, ha az a saját darabja vagy annak egyik fele (`koinonMelysegem` `reszvetel`).
- Senki nem számolja, hány élő tartója van egy darabnak.

**⛔ Lelet (a kódból — a 95. mérés feltevése):** a mélység `floor(log2(ismert tagok / r))`, és az ismert tagok a horgonyok szerzői — az is,
aki évek óta nem nyitotta meg a koinot. A 95. mérés B) része a tartók számát úgy mérte, hogy minden ismert tag él. Ha a tagok fele elmegy,
egy darabnak ~r/2 tartója marad, és ez az idővel csak romlik: az ismert tagok száma soha nem csökken. Ez pontosan a 95. mérés „veszélyes
oldala” (a rendszeres túlbecslés) — csak nem a becslés hibájából, hanem abból, hogy a tagok elmennek. ⭐ A fenntartó kör ezért nem
kényelmi funkció: ez az egyetlen, ami az ÉLŐ tartókat méri.

**⛔ Lelet (számolva): egy órás pillanatkép nem dönthet.** A DHT csak az utolsó ~egy órában jelentkezett tartókat mutatja. Ha egy készülék az
idő 30%-ában elérhető, egy egészséges, 20 tartós darabnál átlagosan 6 látszik, és az órák 24%-ában 5-nél kevesebb; a 95. mérés legrosszabb,
13 tartós darabjánál átlagosan 3,9, és az órák 65%-ában 5-nél kevesebb — egy megfeleződött (10 tartós) darabnál 85%. A pillanatkép a kettőt
nem tudja szétválasztani. Ezért a számlálás egy hosszabb ablak (pl. 24 óra) KÜLÖNBÖZŐ hirdetőit gyűjti — de hogy ez mennyire pontos, az a
készülékek valódi elérhetőségén múlik, amit a koino még sosem mért (a skálázási terv 5.2 is „mérés kérdése”-nek mondja).

**A terv:**
1. **④a A hirdetés:** ha a koinon mélysége legalább 1 (különben egy darab van — az egész koinon —, és azt minden tag tartja: a gyökér
   hirdetése elég), a címjegyzék-kör a koinon-darabomat is hirdeti, a `szelet` fajtával a darab-kulcson. Így a kérő MEGLÉVŐ útja (a
   DHT-keresés és a jelentkezés a párján) változtatás nélkül megtalálja, és a tartó a párját magától figyeli (a `figyelendoKopogtatok` a
   `szelet` párokat már nézi). Hogy mit hirdet (csak a darabját, vagy a két felét is): KO11.
2. **④b A számlálás:** óránként egy keresés a saját darabom témáján — a hirdetők címei (magamon kívül) egy kis helyi jegyzékbe, időponttal;
   a jegyzék egy ablak (pl. 24 óra) különböző címeit adja. ⚠️ A cím nem készülék (egy készülék két címen is jelentkezhet, egy hamis hirdető
   sokon): a szám tájékoztató, nem bizonyíték (3. szabály). Kimondva: a `vallalas` sora („… · a darabomnak az utolsó 24 órában N tartója
   látszott”) és az őrjárat naplója.
3. **④c A válasz, ha kevés** (a 2. szakasz 4. pontja — „ha kevés, a szomszéd szint tartóitól átveszi”; a KO6 (A) óta átfedés nincs, így ez
   azt jelenti: eggyel sekélyebbre lépek, a szülő-darabot tartom, vagyis a testvér-darabot is): KO12.
4. **④d A próba:** a parancssoron, a születés kis `r`-jével (`koinonPeldany=1` — ③f) és egy helyi DHT-hálóval (a meglévő címjegyzék-próbák
   mintájára — `halo.belepo`): a tartó hirdeti a darabját, a kérő az ismert társai NÉLKÜL, a DHT-ről találja meg, a `vallalas` kimondja a
   látott tartókat; a válasz (KO12) a jegyzék adataival.

**A kérdések (Csabáé):**
- **KO11 — mit hirdessen a tartó?** (A) ⭐ **csak a saját darabját** (egy téma és a párja körönként — ~6 KB, napi ~0,5 MB a ~3 KB-os
  témából számolva, csak a 40+ tagú koinoban). A mélységet mindenki ugyanabból számolja (az ismert tagokból), így a tartók többsége egy
  mélységen van; egy kettes hatvány határán a fele eggyel mélyebben — ott a kérő a saját mélységű tartókat találja (a fele elég). (B) **a
  darabját és a két felét** (három téma — napi ~1,4 MB): a szomszéd mélységű kérő is mindet megtalálja.
- **KO12 — mit tegyen, ha a darabjának kevés tartója látszik?** (A) ⭐ **eggyel sekélyebbre lép** (a szülő-darabot tartja: kétszer annyi
  teher neki, a testvér-darabnak egy új tartó), amíg a darab tartói újra elegen nem lesznek; a küszöb (pl. 24 óra alatt r/2 különböző
  hirdető), az ablak és a visszalépés a **96. mérés** (szimuláció: elérhetőségi minták, elmenő tagok) szerint, az építés előtt. ⭐ Csak a
  biztonságos irányba hat: több tartó, több teher — kevesebb soha. Egy hamis hirdető-sereg legfeljebb a lépést akadályozza meg (akkor a
  95. mérés alap-becslése marad), egy elnémított DHT pedig csak terhet hoz. (B) **csak kimondja** (a `vallalas`, a napló) — a beavatkozás a
  terepi adatok után; addig a halott tagok miatti fogyás csak látszik, nem javul.

**A 96. mérés (2026-11-26, a KO11 (A) és a KO12 (A) után — `meres/eredmenyek.md` 96.):**
- ⭐ *Pontosítás (a mérés tervezésekor):* a KO12 (A) „ha a darabjának kevés tartója látszik” mondata így nem működne — aki sekélyebbre lép, a
  TESTVÉR-darabot kapja meg, a sajátjának nem lesz több tartója. A segítség a szomszédtól jön (a 2. szakasz 4. pontja: „a szomszéd szint
  tartóitól átveszi”): mindenki a testvér-darabja hirdetőit számolja, és ha kevés, a testvért is tartja.
- ⛔ **A lelet:** a DHT-n látott hirdetők száma főleg a SZÁMLÁLÓ saját elérhetőségét méri, nem a tartókét: egy 24 órás ablak a valódi tartók
  mediánban 53 / 27 / 11%-át mutatja (gépes / telefonos / borúlátó minta — feltevések), a ritkán fent lévő számlálónál 4–6%-ot. Egy küszöb
  rajta egy egészséges koinoban is a készülékek 62–100%-át küldené segíteni (24 órás ablak; 7 napossal 26–85%) — kétszeres teher, és a
  megfogyott darabot nem választja külön. A viszonyszám (a testvér a saját darabomhoz mérve) a számláló elérhetőségét kiejti, de az
  egyenletes fogyást ezért nem látja. Csak a sokat fent lévő készülék lát megbízhatóan (egészséges koinoban ~1% segít), de kevesen vannak:
  a tagok felénél a medián 10 → 13 (gépes), 10 → 11 (telefonos), csupa-telefonos koinoban 10 marad.
- ⛔ **És ami a KO12 mögött van:** az egy szinttel sekélyebb lépés legfeljebb kétszerez, és a szomszéd csak az EGYENLŐTLENSÉGET javíthatja.
  Az elment tagok miatti EGYENLETES fogyás gyógyírja maga a mélység: hogy a készülék az ismert tagok helyett az ÉLŐ tagokból számoljon.
  Ehhez viszont a valódi elérhetőséget kell ismerni — amit a koino még sosem mért.

**A kérdés (Csabáé):**
- **KO13 — mi legyen a ④ válaszával a 96. mérés után?** (A) **a sokat fent lévő készülékek segítenek** (v4: aki a héten az órák legalább
  felében fent van, az számol, és ha a testvér-darabja kevés hirdetőt mutat, azt is tartja) — biztonságos és egészséges koinoban szinte
  ingyen, de a segítsége kicsi, és az elment tagok gondját nem oldja meg. (B) ⭐ **most csak a hirdetés és a számlálás** (④a, ④b — a
  kimondással és egy kis helyi naplóval a saját fent töltött óráimról): a terepen ez méri meg a valódi elérhetőséget, és a válasz — az
  elment tagokkal együtt — a terepi adatokból, egy külön átvizsgálással. A hirdetés magában is hasznos: a darab kérelme már nem csak az
  ismert társaimhoz jut el. (C) **az élő tagok becslése most** (a mélység az ismert tagok helyett az élőkből — pl. a sokat fent lévő
  készülékek megfigyeléséből, a társak között terjesztve, mint a D110 tanult mélysége, de csak sekélyebbre): ez oldaná meg a gondot, de
  új átvizsgálás és mérés kell hozzá — a valódi elérhetőség nélkül ugyanarra a feltevésre épülne.

**⭐ Csaba elképzelése (2026-11-26 — a KO13 helyett):** *„én ezt úgy képzeltem el, hogy a kézikönyvet, mindenki tárólja, az általános
egyzményeket, meg csak 20 - 50 online helyen, de egyben, nem darabokban … szerintem azt kéne, számon tartani, hogy mennyien vannak
online, egy adott egyezménynél. és ha ofline kerűl, az egyik tartó, akkor azt érzékelni kéne, és egy új eszköz lessz tartó.”* — *„ne
vándoróljon folyton, de a közös terhet, meg kell próbálnunk igazságossan szétosztani, úgy, hogy egy újabb általános egyezmény, azokhoz
kerűljön, akik a legkevesebb általános egyezményt őrzik.”* Ebből:
1. **A kézikönyvet mindenki tartja** → a KO5 visszakerül (A)-ra: a ③e egy része visszafordul (a kézikönyv-esemény újra egy mindenkitől
   vállalt szeletbe kerül, a KO9 (A) „kérésre látszik” megszűnik). 40 ismert tag alatt ez ma is így működik.
   ⛔ **Visszavonva (2026-11-28 — Csaba, a ④ után):** *„lehet hogy egyszerübb lenne, a kézikönyvet is, úgy tárólni, mint az általános
   egyezményeket?”* — *„Igen, maradjon (B)”*. A **KO5 (B) marad**: a kézikönyv eseményei a koinon kosaraiban, mint az általános
   egyezmények (ugyanaz a besorolás — `esemeny.js` `koinonHelyei`: az egyezmény az azonosítója, a kézikönyv-esemény a bejegyzés neve
   szerint), így a ④ minden része (a hirdetés, a számlálás, a pótlás, a kettéválás és az átadás) a kézikönyvre is vonatkozik. A ③e nem
   fordul vissza; a kézikönyv alapszövege a programmal úgyis minden készüléken ott van, a kosarakban a közösség módosításai utaznak, és
   a saját kosáron kívüli bejegyzés friss változatát a buborék kéri el (KO9 (A) — kimondva).
2. **Az általános egyezmény egészben** — ez már így van: a darab egy KOSÁR, benne egész általános egyezmények (az azonosítójuk szerint). A
   kosár az adminisztráció miatt kell: általános egyezményenként külön hirdetve egy 400-at tartó készülék napi ~170 MB-ot hirdetne.
3. **Mindig T tartó ONLINE**: a tartók az éppen online tartókat számolják; ha kevesebb, egy új készülék lesz tartó.
4. **Nem vándorol folyton**: ⭐ *pontosítva (a beszélgetésben):* az offline nem azonos az elmenttel — aki visszajön, tartó MARAD (a
   Carbonite-minta, Chun és társai, 2006); így a tartók száma beáll arra, amennyinél mindig elég van online, és csak az elment tagok
   példányát kell pótolni. Leadni csak a megtelt készülék ad le.
5. **Az új teher a legkevesebbet őrzőhöz**: ⭐ *pontosítva:* nem mindenki közül (a késő hírre mindenki ugyanazt választaná), hanem néhány
   jelölt közül a legkevesebbet őrző (a „két választás ereje” — Azar és társai, 1994).

**A 97. mérés** (`meres/eredmenyek.md` 97. — szimuláció, 10 000 tag, 256 kosár, T = 20, 90 nap, a 96. mérés három elérhetőségi mintája és egy
esti telefonos; stabil és fogyó koino):
- ⭐ **A szabály működik:** egyik mintán, egyik koinoban sem volt olyan óra, amikor egy kosárnak egy tartója sem volt online, és egy kosár sem
  veszett el; T-nél kevesebb a stabil koinoban az órák 0,1–1,3%-ában, a fogyóban 1,5–7,2%-ában. A tartók száma MAGÁTÓL áll be (az elérhetőség
  ismerete nélkül): 67 / 125 / 289 / 86 kosaranként (~1,2–1,4 × T / az átlagos elérhetőség). A 96. mérés gondja nem jön elő: az „online most”
  pont az, amire a kérőnek szüksége van, a számláló saját elérhetősége nem torzít.
- **A teher kicsi:** átlagosan 7–34 MB egy készüléken (tagonként 2 általános egyezménnyel — feltevés), a pótlás legfeljebb 0,25 MB naponta;
  a teher nagyobbik része (42–89%) a segítő szerep. A kis koinoban (640 tag) egy kosarat a tagok 11–55%-a tart.
- ⛔ **A „mindenki közül a legkevesebbet őrző” torlódik:** a legnagyobb teher az átlag 30–144-szerese, egy készülékre egy órában 242 új szerep
  jut, az új tagokra az átlag 3,6–7,2-szerese. ⭐ **10 jelölt közül a legkevesebbet őrző:** a legnagyobb teher az átlag 1,2–1,9-szerese (az esti
  mintán 3,2–3,3 — a hiány óráiban csak a bekapcsolva hagyott gépek vannak fent, nekik kell átvenniük). 3 jelölttel 1,6–2,5 (esti 4,3–4,5), a
  sorban következővel (a teherre nem nézve) 2,5–6,9.
- A hiány egyszerre pótlása és a nagyobb kosár nem éri meg; a T = 50 a terhet 2,2–2,4-szerezi, és a fogyó koinoban az egyesével pótlás nem
  győzi (T alatt 3,7–16,7%).
- ⚠️ **Nem mérte:** hogyan találja meg a hiányt észlelő tartó a jelölteket a hálón, és hogyan kérdezi meg a terhüket (a szimulációban ez
  „tudott”); a DHT késését; a mélység változását; a valódi elérhetőséget (a terep).

**A ④ új terve** (a KO12 (A) „eggyel sekélyebbre lép” helyett a pótlás; a KO11 (A) — csak a saját darabját — értelme: a KOSARAIT, a feleit nem):
1. **④a A hirdetés:** a tartó a kosarait hirdeti (a sajátját és a segítő kosarait — a 97. mérés mintáin átlagosan 2–7), a `szelet` fajtával a
   darab-kulcson, ha a koinon mélysége legalább 1. Kosaranként ~0,4 MB naponta, a fent töltött időre.
2. **④b A számlálás:** óránként a kosaraim témáján az ONLINE tartók (a pillanatkép — a 24 órás ablak és a saját fent töltött óráim naplója
   nem kell); kimondva a `vallalas` sorában és az őrjárat naplójában.
3. **④c A pótlás:** ha egy kosaramnak T-nél kevesebb tartója van online, egyetlen új tartó (óránként kosaranként egy) a jelöltek közül (KO15); a
   visszatérő tartó marad; leadni csak a megtelt készülék ad le. ⚠️ Kód előtt egy átvizsgálás: a jelöltek megtalálása és megkérdezése a hálón,
   és hogy a bevallott teher hamisítható (ez csak az igazságosságot rontja, a biztonságot nem — a kosár így is kap tartót).
4. **④d A próba** (a helyi DHT-hálóval), utána a kézikönyv (1. pont) és a terep.

**A kérdések (Csabáé):**
- **KO14 — a célszám (T) és a születés:** (A) ⭐ **T = 20 online, ugyanaz a szám, mint a mélység `r`-je** — egy szabály marad a születésben (a
  `koinonPeldany` jelentése „a koinon online őrzői darabonként” lesz); mérve: egy sincs online 0%, a teher 7–34 MB. (B) **T = 50** — a teher
  2,2–2,4-szerese, és a fogyó koinoban gyorsabb pótlás kellene (az egyesével pótlással T alatt 3,7–16,7%). (C) **T külön szabály** a
  születésben (az `r` a mélységé, a T az online célé).
- **KO15 — ki legyen az új tartó?** (A) ⭐ **10 jelölt közül a legkevesebbet őrző** (a legnagyobb teher az átlag 1,2–1,9-szerese, az esti
  mintán 3,2–3,3); (B) **3 jelölt közül** (1,6–2,5, esti 4,3–4,5); (C) **mindenki közül a legkevesebbet őrző** (a szabály szó szerint) — ⛔
  mérve torlódik (30–144-szeres, az új tagokra 3,6–7,2-szeres), nem ajánlott.

✅ **Csaba (2026-11-26): „Igen, mindkettő (A)”** — **KO14 (A)**: a célszám T = 20 online, ugyanaz, mint a mélység `r`-je (a születés
`koinonPeldany` szabálya: „a koinon online őrzői darabonként”); **KO15 (A)**: az új tartó 10 jelölt közül a legkevesebbet őrző.

## 11. A ④c átvizsgálása — a pótlás a hálón (2026-11-26, kód előtt)

A 97. mérés három dolgot „tudott”, amit a hálón meg kell oldani: hogy kosaranként óránként pontosan EGY tartó pótol, hogy a DHT az
„online most”-ot mutatja, és hogy a pótló bárkit elér jelöltnek. A terv két kérdést is nyitva hagyott: hogyan kérdezi meg a jelölteket,
és mit tesz a hamisítás. **Amit a kódban láttam:**
- egy készülék 3 (legfeljebb 5) kötést tart (`kotesek.js` — a rendszeres társai), egy körben legfeljebb ~8 társra kopog
  (`kopogasCeljai`). A társ a nyitó jel `knd` mezőjében a koinon-darabját mondja (a mélységet és három rövid lenyomatot); a darabot a
  másik fél a tábla-aláírójából számolja (`koinonDarabKulcsai`). ⚠️ Egy SEGÍTŐ kosár (ami nem az aláírásból jön) ma nem fér a jelbe —
  így a többi tartójával sem egyeztetődne;
- egy DHT-keresés témánként legfeljebb 100 címet ad (`dht.js` `TARS_KORLAT`; IPv4, BEP 5), a hirdetés 20 percenként ismétlődik
  (`HIRDETES_KOZ`), a háló 30–60 perc alatt felejt (58. mérés);
- a kopogtató út (D92/1 — a randevú a DHT-n): a kérő a téma PÁRJÁN jelentkezik, a hirdetők a címjegyzék-körükben (~20 perc) meglátják,
  és 30 percig (`KOPOGTATO_ELEVULES`) minden körben felé kopognak — így két NAT között is megnyílik a rés (60. mérés: ~20% → ~76%);
- minden készülék a saját gyökér-darabját hirdeti (D91/3 — mit hirdet egy készülék): egy gyökér-darab témájának hirdetői a most (és a
  nemrég) fent lévő készülékek EGYENLETES mintája, a koinon kosaraitól függetlenül.

**A 98. mérés** (`meres/eredmenyek.md` 98. — a 97. szimulátora, három új kapcsolóval):
1. ⭐ **Ki pótol? — sorsolással.** A kosár online tartói egymásról nem tudnak, és nem is kell: mindegyik 1/n eséllyel pótol (n: a
   látott tartók száma) — átlagosan egy pótló, és a kép a 97.-é (a tartók, a teher, a 20 alatti órák ugyanazok). Kérdés nincs.
2. **A DHT késése** (a lekapcsolt tartó 30–60 percig még látszik; a mérés a rosszabb esetet vette — a valóság a késés nélküli és ez
   között van): a látott szám nagyobb a valóságosnál, ezért kevesebb a tartó (~20%-kal), a valóban online átlag 20–25 (a 97.-ben 25–30),
   és az órák 9–46%-ában 20 alatt van — de egy sincs online soha (0%). Ha a látott cél 25, a rosszabb esetben a 97. képe jön vissza
   (24–30 online, a legalsó órában 23–27, a teher a 97.-é); késés nélkül ez 17–21%-kal több terhet jelent (legfeljebb ~42 MB). → KO17.
3. ⛔ **A kötések nem jó jelölt-forrás:** 3–5 társból egy adott órában kevés van fent — a gépesen kívüli mintákon a kísérletek 63–98%-ában
   egy jelölt sincs, a teher a kevés fent lévő társra torlódik (5–16-szoros), és a pótlás lemarad. A továbbadás (a kötések kötései)
   alig segít. ⭐ **A DHT-minta működik:** egy téma hirdetői (a nemrég lekapcsoltak címével együtt) szinte a 10 teljes jelölt képét adják.
   → KO16.

**A többi pont (a kódból és a mérésekből — kérdés nélkül, a ④ építésében):**
4. **A jelöltek megkérdezése — a nyitó jelben.** A tartott kosaraknak (a saját és a segítő kosarak) úgyis a jelbe kell kerülniük,
   különben a segítő kosár a többi tartójával nem egyeztetődik: a `knd` a tartott kosarak listáját viszi, felülről korlátosan (9.
   szabály — a megtelt készülék nem vállal többet). Ebből a pótló a csere elején tudja a jelölt terhét: a kosarak összege, a mélységükkel
   súlyozva, hogy egy kettéválás ne duplázza. A felkérés egy új kérelem-fajta (a kosár kulcsával). A jelölt három dolgot néz, mielőtt
   elfogadja: nincs-e tele (a kerete); érvényes koinon-kosár-e a kulcs a mélységén; és maga is látja-e a hiányt (egy saját DHT-keresés,
   ~3 KB). Az utolsó azt zárja ki, hogy egy idegen olyan kosarakkal terhelje, amelyeknek nincs rá szükségük. Ha elfogad, ugyanabban a
   cserében letölti a kosarat a pótlótól (a meglévő szelet-úton), a szerepét helyben feljegyzi (helyi feljegyzés, nem esemény — 3.
   szabály), és onnantól hirdet, számol és pótol.
5. **Az elérés:** a minta címeire (egy keresés, legfeljebb 100 cím) közvetlenül kopog, és ha kevesebb mint 10 felelt, a minta
   témájának párján a kopogtató úton jelentkezik. ⚠️ A kopogtató út a téma MINDEN fent lévő hirdetőjét hívja 30 percig, és egy kis
   mélységű gyökér-darabnak száz fölötti hirdetője is lehet. Ezért egy felkérés legfeljebb 10 cserét folytat le, a többi a meglévő
   „később” (D109 KK6 — a kiszolgálás kerete) választ kapja; ezt a ④d próbája méri meg. Az ára egy pótlásnak egy keresés (~3 KB) és
   legfeljebb 10 rövid csere. Egy készülék a 97–98. mérésben naponta legfeljebb ~0,25 MB-ot tölt le pótlásként.
6. **A hamisítás — négy fajta, egyik sem vesz el tartót:**
   - *a bevallott teher* (a jel): aki többet mond, az potyázik (a terhét más viszi — csak az igazságosság romlik), aki kevesebbet, az
     magára vesz többet;
   - *a hamis hirdető* (a DHT): sok hamis cím egy kosár témáján a látott számot felviszi, és elnyomja a pótlást. Ekkor a kosár a
     természetes tartóira esik vissza (a tábla-aláírásból — a ③ képe, ~r…2r tartó) és a meglévő segítőire, akik maradnak: soha nem
     kevesebb, mint a ④ nélkül. Olcsó védelem: a látott számban egy IPv4-cím egynek számít, akárhány porton hirdet. Az alulszámolás a
     biztonságos irány: két telefon egy router mögött egynek látszik, és ez egy fölösleges tartót hoz, nem kevesebbet. Egy valódi
     támadáshoz annyi cím kell, amennyi a látott cél;
   - *a hamis felkérő*: tartalmat nem hamisíthat (az események aláírtak, a `KoinonOsszegzes`-t a tartó ellenőrzi — ③d, a tartó
     döntése), csak terhet adhatna — azt a jelölt saját hiány-keresése és a kerete korlátozza;
   - *az elnémított téma* (a DHT-gépek semmit nem adnak vissza): minden tartó hiányt lát, és pótol — csak teher (a biztonságos irány).
     Korlát: egy készülék óránként legfeljebb egy pótlást végez és egy új szerepet vállal, és a kerete fölött semmit.
7. **A mélység változása** (a 97–98. nem mérte). A mélység csak nő, mert az ismert tagok száma csak nő. Kettéváláskor a tartó mindkét
   felét megtartja, letöltés nélkül, és az adatban mért terhe nem változik: a saját fele természetes marad, a másik fél segítő szerep
   lesz (ugyanaz a szabály: csak a megtelt készülék adja le). Az átmenetben a két mélység együtt él, és egy új tag is sekélyebben
   kezd (kevesebb tagot ismer). A mélyebb számláló nem látja a sekélyebb tartókat, pedig azok az egész kosarát tartják — ez fölösleges
   pótlást hozna. Ezért pótlás előtt egy második pillantás jön a szülő-kosár témájára: egy keresés, csak hiány esetén. A kérő
   ugyanígy a saját mélységén és a szülőén keres. ⭐ *Pontosítva (a ④a építésekor):* a gyökértől eltérően a gyermekekén NEM — a
   mélyebb tartó a darabnak csak a felét tartja, és a fél válasz a kérelmet „megjött”-nek jelölné; a 0. mélységű szülőn sem (azt senki
   nem hirdeti).
8. **A leadás — csak a megtelt készülék ad le:** egy készülékenkénti keret (beállítás: mennyit adok a koinonnak). Fölötte nem vállal
   új szerepet, és ha a keretet lejjebb veszik, a legújabb segítő szerepeit leadja: nem hirdeti tovább őket, a látott szám csökken, és
   mások pótolnak. A mért teher 7–42 MB; az alapérték a ④c része, ennél jóval nagyobb.

**A kérdések (Csabáé):**
- **KO16 — honnan jöjjenek a jelöltek?** (A) ⭐ **a DHT-ről** (egy véletlen gyökér-darab témájának hirdetői — minden készülék egyet
  hirdet, így a most fent lévők egyenletes mintája; elérni közvetlen kopogással és a kopogtató úton, legfeljebb 10-et): a 98. mérésben
  szinte a 10 teljes jelölt képe (a legnagyobb teher az átlag 1,3–2,2-szerese, az esti mintán 3,6). (B) **a kötésekből** (és a
  továbbadással a kötéseik közül): új út nem kell, de a kísérletek 12–98%-ában nincs jelölt, a teher 3,5–16,8-szoros, és a pótlás
  lemarad.
- **KO17 — a DHT késése: mennyi legyen a LÁTOTT cél?** (A) ⭐ **25 — a születés `koinonPeldany`-ja 20 marad** („ennyi legyen valóban
  online”), a program a látott számra egy rögzített ráhagyást tesz (1,25×, a 98. mérés rosszabb esetéből). Így a rosszabb esetben is a
  97. képe jön (valóban online átlag 24–30, a legalsó órában 23–27), késés nélkül viszont 17–21%-kal több teher (legfeljebb ~42 MB). A
  ráhagyás a terepen mért késéssel később pontosítható. (B) **20 — a T = r szó szerint**: 14–21%-kal kevesebb teher, de a rosszabb
  esetben a valóban online átlag 20–25, és az órák 9–46%-ában 20 alatt (egy sincs online: 0%).

✅ **Csaba (2026-11-26): „Igen, mindkettő (A)”** — **KO16 (A)**: a jelöltek a DHT-ről (egy véletlen gyökér-darab témájának hirdetői,
legfeljebb 10); **KO17 (A)**: a látott cél 25 — a születés `koinonPeldany`-ja (20) a valóban online őrzők száma, a program a látott
számra 1,25-ös ráhagyást tesz (a terepen mért késéssel pontosítható).

**A ④ terve a 98. mérés után** (a 10. szakasz „új terve” helyett):
1. **④a A hirdetés:** a tartó a kosarait hirdeti (a sajátját és a segítő kosarait) a saját mélységén. A nyitó jel a tartott kosarakat
   viszi (felülről korlátosan), a csere a közös kosarakat egyezteti, a kérő a mélységén és a szülőén keres. ✅ **Kész (2026-11-26)** —
   a hirdetés és a kérő útja: `cimjegyzek.js` `koinonHirdetendoTemak` (a `szelet` fajtán, a darab-kulcson; a 0. mélységen semmi) és
   `koinonKeresoKulcsai` (a darab és a szülője); `koino.js` `koinonKosaraim` (ma a saját kosár — a ④c teszi mellé a segítő kosarakat),
   a `sajatHirdetendoTemak` (a címjegyzék-kör), a `fuggoKerelemFelvetele` (a szülő témáján is jelentkezik és keres), a `vallalas` sora
   („a koinon a DHT-n: …”) és a `cimjegyzek hirdet` („koinon-kosár m:d”). ⏭️ A nyitó jel a ④c-vel (addig nincs segítő kosár).
2. **④b A számlálás:** óránként, minden tartott kosárra: a téma különböző IPv4-címei (és saját maga). Ha a látott cél (KO17) alatt van,
   egy második pillantás a szülő-kosárra. Kimondva a `vallalas` sorában és az őrjárat naplójában. ⭐ *A ④a építésekor a kódból:* a
   hirdetés (`dht.js` `bejelent`) a bejelentés előtt úgyis lekéri a téma hirdetőit (`get_peers` — a válasz `kereses.tarsak`-ja), így a
   számlálás a címjegyzék-kör saját találatából jöhet, többlet-forgalom nélkül, ~20 percenként. ✅ **Kész (2026-11-26)** —
   `cimjegyzek.js` `koinonLatottTartok` (címenként egyszer, a saját címeim — a gép címei és a mért külső — helyett egyszer én),
   `koinonLatottCel` (a `koinonPeldany` 1,25-szöröse, felfelé — `KOINON_KESES_RAHAGYAS`, KO17 (A)) és `kosarSzamlalasSzovege`;
   `koino.js` `kosaraimSzamlalasa` (a hirdetés találatából; a cél alatt a szülő-kosár témájára is ránéz; ha egyetlen DHT-gép sem felelt,
   a régi szám marad) — a `cimjegyzek hirdet` és az őrjárat címjegyzék-köre hívja; a helyi jegyzék `<koino>/koinon-tartok.json`
   (`fajlTar.js` `koinonTartokTarolo` — helyi megfigyelés, nem esemény); kimondva: az őrjárat naplójában („🧺 … a koinon-kosaram
   (m:d): N tartó látszik a DHT-n, a cél C”, a cél alatt pirosan), a `cimjegyzek hirdet` kosár-sorában és a `vallalas`-ban (hány perce).
3. **④c A pótlás:** 1/n eséllyel; a jelöltek a KO16 szerint, legfeljebb 10, a jelük szerint a legkevesebbet őrző; a felkérés és a jelölt
   három ellenőrzése; óránként legfeljebb egy pótlás és egy új szerep; a szerep helyben feljegyezve; leadás csak a keret fölött.
   ⭐ *Négy részlépésben (2026-11-27):*
   - ✅ **④c1 a segítő szerepek** — a helyi jegyzék (`<koino>/koinon-szerepek.json`, `fajlTar.js` `koinonSzerepTarolo` — nem esemény), a
     `koinon kosarak | segit <m:d> | lead <m:d>` parancs (a pótlás is ide ír; kézzel egy bekapcsolva hagyott gép önként is vállalhat);
     a `koinonMelysegem` a segítőket is tartja (a részvétel, a tömörítés megtartása, a kézikönyv-bejegyzések — bármelyik kosárban); a
     nyitó jel `knk` mezője viszi őket (`m:d:l:l0:l1`, legfeljebb 32 — `cimjegyzek.js` `kosarJelSzovege`/`kosarJelOlvasasa`), a csere
     a két fél BÁRMELY tartott kosarából számolja a közöseket (`kozosKoinonKosarak` — ugyanazon vagy szomszéd mélységen), a régebbi
     program a mezőt nem nézi; a hirdetés és a számlálás a segítőkre is; a jelből a teher (`koinonTeher` — a ④c3 jelöltjeihez).
     ⚠️ *Mérve a próbán:* egy friss tag az első cseréjén még csak magát ismeri (0. mélység — az egész koinon az övé), és mindent felvesz
     (a ③ alulbecslése — a biztonságos irány, de egy nagy koinoban egy új tagnak egyszeri teher; a ④c4 része);
   - ✅ **④c2 a felkérés** (2026-11-27) — egy új kérelem-fajta (`felkeres`, a kosár kulcsával — `kerelem.js`; nem adható tovább; a
     válasz `megnezem` / `mar` / `elutasitva` + ok). A jelölt (`kerelemKiszolgaloja().felkeres`) a GYORS ellenőrzést a csere közben
     végzi (a koinon egy darab-e; a kosár a mélységén ±1; tartja-e már — `kosarTartalmazza`; a jel határa; a kerete; legfeljebb 4 függő
     felkérés), és feljegyzi (a `koinon-szerepek.json` `fuggo`-ja, a felkérő címével); a HIÁNYT a címjegyzék-körében maga is megnézi
     (`koinonFelkeresekFeldolgozasa` — a kosár és ha kevés, a szülője témáján, magát nem számolva; ha egyetlen DHT-gép sem felelt,
     vár), óránként legfeljebb egy új szerepet vállal, és a vállalt kosarat elkéri (függő kérelem a felkérő címével és a kosár témáin).
     A keret: `<koino>/koinon-keret.json` (MB, alapból 256 — `koinon keret [MB]`); a teher a tartott kosaraimba eső koinon-események
     mérete; a keret fölött a legújabb segítő szerepeim leadom (`leadandoSegitok`) — a címjegyzék-kör és a `koinon keret` is. Kézzel:
     `koinon felker <m:d> <cím> <port>`, `koinon felkeresek`; a `koinon kosarak` a szerep eredetét, a váró felkéréseket és a keretet is
     mutatja; az őrjárat naplója kimondja (🤝);
   - ✅ **④c3 a pótlás** (2026-11-27) — a címjegyzék-kör a cél alatti kosaraimon SORSOL (kosaranként óránként egyszer, 1/n —
     `cimjegyzek.js` `potlasSorsolasa`); a nyertes, ha óránként még nem kezdett pótlást, egy véletlen gyökér-darab témájának hirdetőit
     veszi mintának (KO16 (A) — `veletlenDarab`, `potlasJeloltjei`: a saját cím:port és a kosár látott tartói nélkül), és legfeljebb 10
     jelöltet KÉRDEZ meg egy függő kérelemmel (`felkeres` + `kerdes` — a próba-felkérés: a jelölt a gyors ellenőrzést elvégzi, de nem
     jegyzi fel): a címükre kopog, és a minta témájának párján a kopogtató úton jelentkezik. ⭐ A terhüket a válasz előtti NYITÓ JELÜK
     adja (a kérő a kérelem útján eddig átlépte — `vonal.js` most megjegyzi: `tarsKosarJele`; `nyitasTerhe`). Ha a minta kimerült (mind
     felelt, legfeljebb 10) vagy 30 perc letelt (`potlasDonthet`), a legkevesebbet őrző (KO15 (A) — `potlasValasztasa`: a „megnézem”-et
     mondók közül; holtversenyben a korábbi) kapja az IGAZI felkérést: egy újabb függő kérelem csak az ő címére (és a készülék-témáján, a
     NAT mögé) — ⛔ egy azonos IP-jű MÁSIK készüléknek nem (`fuggoKerelmek.js` `csakNeki`; a bekopogó csak az ő IP-jéről). A helyi
     jegyzék: `<koino>/koinon-potlas.json` (`fajlTar.js` `koinonPotlasTarolo` — a sorsolás, a folyó pótlás, az utolsó eredménye);
     egyszerre egy pótlás. Kézzel: `koinon potol <m:d>` (a sorsolás és az ütem nélkül); a `koinon kosarak` és az őrjárat naplója (🧺)
     kimondja. ⚠️ *Szándékos:* a jelöltek címenként (cím ÉS port) számítanak, nem IPv4-enként (egy router mögötti két telefon két
     jelölt) — egy hamis hirdető így elfoglalhatja egy minta helyeit, de ezzel csak egy pótlást ront el (a következő órában más véletlen
     darab a minta), tartót nem vesz el (a 6. pont);
   - ✅ **④c4 a mélység változása** (2026-11-27 — a 12. szakasz, a 99. mérés, KO18 (C), KO19 (A)) — a kettéválás a `koinonMelysegem`-ben,
     minden más előtt (`kettevalasFeljegyzese`: a szerep-jegyzék a legutóbb látott mélységet és saját kosarat is őrzi; `cimjegyzek.js`
     `kettevalasSzerepei` — egy szint lépésnél a másik fél és a segítők felei ÖRÖKÖLT szerepek, csak ahol van eseményem; a jel határán a
     legújabb esik ki); az átadás a számlálásban (`orokoltEllenorzese` — nélkülem is a cél, óránként legfeljebb egy ellenőrzés, a 12.
     után `koinonAtadasok`); a nagyszülő (`koinonKeresoKulcsai` a 3. mélységtől; a számlálás és a jelölt hiány-keresése a szülő után);
     kimondva a naplóban (🧺), a `koinon kosarak`-ban, a `cimjegyzek hirdet`-ben és a `vallalas`-ban (örökölt — ④c4); a `koinon segit`
     egy örökölt szerepet véglegesít.
4. **④d A próba:** helyi DHT-hálóval (`halo.belepo`), rontásokkal: hamis hirdető, hamis felkérő, megtelt jelölt, mélység-váltás, a
   kopogtató-vihar korlátja. Utána ~~a kézikönyv mindenkinél (KO5 (A) — a ③e egy része visszafordul)~~ (⛔ 2026-11-28: a KO5 (B)
   marad — a 10. szakasz 1. pontja), majd a ⑤ terep (a valódi
   elérhetőség és a DHT késése — ebből a ráhagyás). ✅ **Kész (2026-11-28)** — három részben (a 13. szakasz: ④d1 a teljes kör, ④d2 a
   hamisítások, ④d3 a kopogtató-vihar; a mélység-váltás a ④c4 próbájában), és a teljes próbasor: 1598/1598 zöld + a 2 ismert hiba.

## 12. A ④c4 átvizsgálása — a mélység változása (2026-11-27, a 99. mérés után, kód előtt)

Csaba: „Igen, mérd meg”. A 97–98. mérés a mélységet állandónak vette; a **99. mérés** (`meres/eredmenyek.md` 99., `meres/koinonMelysegMeres.js`)
egy NÖVEKVŐ koinot szimulál: 640 tagról 120 nap alatt ~10 240-re (négy kettéválás, az 5. mélységről a 9.-re), a ④c3 pótlásával, a
97. négy elérhetőségi mintáján, növekvő és fogyó tagsággal. Egy készülék a kettéválást csak fent, és 0–48 órával a globális változás
után veszi észre (a tagság a cseréken terjed). Négy szabályt mért a kosár MÁSIK felére: **(A) mindent megtart** (a mostani szabály
szó szerint — „leadni csak a megtelt készülék ad le”), **(B) a fele marad** (azonnal leadja), **(C) átadja** (marad, amíg nélküle is
megvan a látott cél — 12 egymás utáni ellenőrzésen), **(C′)** ugyanez sorsolással (1/n).

**Amit mért:**
- **(A) nem skálázódik.** Gödör nincs (az idő 0–2,3%-ában van egy kosárnak 20-nál kevesebb valóban online tartója), de a tartók a
  szükségesnek a többszörösei (egy kosárnak 160–358), az alapítók a koinon 8–17%-át őrzik (95–167 MB — az új tagok 2–8-szorosát), és
  amit megtart, azt a JEL HATÁRA (32 segítő — 267–1171 készülék a határon, 13 600–39 900 levágott szerep) és a keret vágja: a
  legújabbat, nem azt, amelyik nem kell. A teher fölött nem a szabály dönt;
- **(B) minden kettéválás után gödröt hagy:** a következő 3 napban a kosár-órák 19–80%-ában 20 alatt;
- **(C), (C′) a (B) terhével jár** (átlagosan 9–35 MB, az alapítóké 10–103 MB), és a gödre a mai észrevétellel 10–46%;
- ⭐ **A LELET — a gödör nem adathiány, hanem LÁTHATÓSÁG:** a nagyszülő tartóit is számolva eltűnik ((B) 42 → 0,6%, (C) 31 → 0%). Az
  átmenetben a régi mélységű tartó a kosarát ürülni látja (aki már kettévált, a felét tartja — a számláló a felekét nem nézi), pótol,
  és egy mélyebb jelölt (±1) elvállalja a nagy régi kosarat; a következő kettéváláskor ez a szerep a NAGYSZÜLŐ szintjére kerül, ahol a
  kérő és a számláló nem keres (`koinonKeresoKulcsai`: a kosár és a szülője). Két híd: **a nagyszülő témáján is keresni** — a mai
  észrevétellel is (C)-nél 0–2,9% a kettéválás után, az egész időre 0–0,9% (a borúlátón 4,8–6,9%); vagy **a gyors észrevétel** (a
  társak nyitó jeléből, 6 óra) — (C)-nél 1,9–9,5%. A kettő együtt nem jobb, mint a nagyszülő egyedül.

**A többi pont (a mérésből és a kódból — kérdés nélkül, a ④c4 építésében):**
1. **A megtartott szerep a mélységgel FINOMODIK** (bármelyik szabálynál): kettéváláskor a felekre bomlik, különben egy szint után
   láthatatlan (a kérő és a számláló a szülőnél tovább nem keres).
2. **A jelölt ±1-e marad.** A „durvább kosarat nem vállal” és a „számláló a két fél tartóit is látja” változat ROSSZABB: a régi mélységű
   kérőnek a kosár-órák 25–53%-ában 20 alatt (mert az új tartók a régi mélységről nem látszanak).
3. **A friss tag** (eggyel sekélyebben kezd — a ③ alulbecslése) (C)-vel nem kíván külön kezelést (ugyanaz a kép, mint a mostani
   mélységen kezdve); (A)-val a kétszeres részét örökre megtartaná (az új tagok terhe 14 → 22 MB). ⭐ *Pontosítás a ④c1 próbájának
   leletéhez* („egy friss tag az első cseréjén a 0. mélységen mindent felvesz”): ez csak KIS koinoban igaz — a közös kosár csak azonos
   vagy szomszéd mélységen van (`kozosKoinonDarab`: „⛔ Két szint távolságnál nincs közös darab”), így egy nagy koinoban a 0. mélységű
   friss tag egyik társától sem kap koinont, amíg a mélysége a társakéhoz egy szintre meg nem közelít; utána legfeljebb a saját részének
   kétszeresét veszi fel, és a kettéválás szabálya adja vissza.

**A kérdések (Csabáé):**
- **KO18 — kettéváláskor mi legyen a kosár MÁSIK felével annál, aki eddig az egészet tartotta?** (A) **mindent megtart** (a mostani
  „csak a megtelt ad le” szó szerint): gödör nincs, de a teher a koinóval nő (az alapítóké a koinon egy rögzített hányada — 10 000 tagnál
  95–167 MB, utána a keret), és a jel határa vaktában vág. (B) **a fele marad** (azonnal leadja): kis teher, de minden kettéválás után
  3 napig a kosár-órák 19–80%-ában 20 alatt. ⭐ (C) **átadja:** a másik fél (és a segítő mindkét fele) marad, amíg nélküle is megvan a
  látott cél — 12 egymás utáni ellenőrzésen —, utána leadja; a teher (B)-é, és a KO19 (A)-jával a gödör 0–2,9%. Ez a „csak a megtelt ad
  le” szabály egy kivétele: az örökölt fél akkor is mehet, ha nem vagyok tele — de csak ha nélkülem is megvan. (C′) ugyanez, a leadás
  sorsolással (1/n) — közel azonos (a borúlátón egyenletesebb teher, máshol kicsit több).
- **KO19 — hogyan hidaljuk át az átmenetet** (amíg a két mélység együtt él)? ⭐ (A) **a nagyszülő témáján is keres** — a kérő és a
  számláló (egy keresés, ~3 KB, csak ha a szülővel együtt is kevés): a mai észrevétellel is eltűnik a gödör, és nem kell a társak
  bevallott mélységében bízni. (B) **a mélységet a társak nyitó jeléből tanulja** (a `knd` a mélységüket viszi — a D110 mintájára, csak
  mélyebbre): ~6 óra alatt lezajlik az átmenet, a gödör (C)-nél 1,9–9,5% — ⚠️ de a mélyebb a veszélyes irány (KO2: a túlbecslés kevesebb
  természetes tartót ad), és egy hamis társ mélyebbre tolhatná (a pótlás pótol, (C) alatt adat nem vész — csak teher). (C) **egyik sem**
  (a mai): a kettéválás után 3 napig a kosár-órák 10–46%-ában 20 alatt.

✅ **Csaba (2026-11-27): „Igen, KO18 (C), KO19 (A)”** — **KO18 (C)**: kettéváláskor a kosár másik fele (és egy segítő mindkét fele)
ÖRÖKÖLT szerepként marad, amíg nélkülem is megvan a látott cél 12 egymás utáni ellenőrzésen; utána átadom (a „csak a megtelt ad le”
egyetlen kivétele); **KO19 (A)**: a kérő és a számláló a nagyszülő-kosár témáján is keres (a 3. mélységtől; csak ha a szülővel együtt is
kevés).

**A ④c4 terve** (a döntések és a 12. szakasz kérdés nélküli pontjai szerint):
1. **A nagyszülő** (KO19 (A)): `koinonKeresoKulcsai` a 3. mélységtől a nagyszülőt is adja (a kérő jelentkezik és keres rajta); a
   számlálás (`kosaraimSzamlalasa`) és a jelölt hiány-keresése (`koinonFelkeresekFeldolgozasa`) a szülő után, ha még mindig kevés, a
   nagyszülőre is ránéz.
2. **A kettéválás** (KO18 (C), 1. pont): ha a mélységem pontosan EGGYEL nő, a régi saját kosaram másik fele, és minden segítő kosaram
   (ami a régi mélységemen vagy fölötte van) mindkét fele ÖRÖKÖLT szerep lesz (a szerep finomodik — különben láthatatlan) — de csak ha
   abban a félben TÉNYLEG van eseményem (amit nem kaptam meg, azt nem állíthatom, hogy tartom: egy friss tag, aki a sekély becslésén
   semmit nem kapott, így nem jelent hamis tartót). Ha a mélység egyszerre többet ugrik (egy friss tag tanul, vagy sokáig nem voltam
   fent), nincs örökölt szerep — a saját kosaram marad. A jel határán (32) a legújabb esik ki, kimondva.
3. **Az átadás** (KO18 (C)): a címjegyzék-kör az örökölt kosaraimat is számolja; ha nélkülem is legalább a látott cél látszik, az
   ellenőrzés számít (óránként legfeljebb egy — a 99. mérés ellenőrzése egy fent töltött óra), ha nem, a sor elölről kezdődik; a 12.
   egymás utáni után átadom (nem hirdetem tovább, a tömörítés elengedi). Kimondva a naplóban és a `koinon kosarak`-ban.
4. A próba: tiszta próbák (a kulcsok, a kettéválás szerepei, az ellenőrzés sora), és a parancssoron egy valódi kettéválás (egy
   egyezmény a másik félben), a nagyszülő-pillantás egy hamis DHT-n, és az átadás.

✅ **④c4 kész (2026-11-27)** — a terv szerint (a 11. szakasz ④c4 sora). ⭐ *Egy részlet az építésből:* az örökölt kosárnál a
számlálás a „nélkülem” határig néz a szülőre és a nagyszülőre (a cél + 1): különben egy pontosan a célon álló kosárnál nem nézne fel,
és az ellenőrzés a felsőbb szintek tartói nélkül számolna.

## 13. A ④d átvizsgálása — a próba előtt (2026-11-27, kód előtt)

Csaba: „Igen, jöhet a ④d”. A terv (a 11. szakasz 4. pontja): „helyi DHT-hálóval, rontásokkal: hamis hirdető, hamis felkérő, megtelt
jelölt, mélység-váltás, a kopogtató-vihar korlátja”. **Ami már próbázva van** (a ④a–④c4 próbái): a hirdetés és a kérő útja, a
számlálás (címenként egyszer, a saját címem nélkül, a szülő és a nagyszülő), a segítő szerep a cserében, a felkérés gyors ellenőrzése és
a jelölt hiány-keresése (nincs hiány, ütem, keret), a pótlás kérdezése és a választás (két postaláda-jelölttel), a kettéválás és az
átadás. **Ami nincs:** a TELJES kör valódi őrjáratokkal (a pótló kérdez, a jelölt a saját őrjáratában vállal, letölti a kosarat a
pótlótól, és hirdeti), a hamisítások a pótlás egészén, és a kopogtató-vihar. **Amit a lánc kódjában láttam:**
1. **A felkérés 20 percet vár:** a jelölt a felkérést a címjegyzék-körében nézi meg (a hiány a DHT-n), és ma semmi nem hozza előre a
   kört (egy új KOPOGTATÓRA igen — D92/1 —, egy új felkérésre nem). → egy új felkérés (és egy megjött segítő kosár) egyszer előre hozza a
   címjegyzék-kört (a D92/1 szabályának párja — egy DHT-kör felkérésenként).
2. **A segítő a letöltés ELŐTT hirdet:** a vállalt kosarat a következő címjegyzék-kör hirdeti, akár megjött az adat, akár nem — a
   jelölt egy ideig (ha a letöltés nem sikerül: amíg a szerep él) olyan kosár tartójának mondja magát, amiből semmije nincs; a számláló
   és a kérő ezt valódi tartónak veszi. → ugyanaz az elv, mint a ④c4-ben („amit nem kaptam meg, azt nem állíthatom, hogy tartom”): a
   segítő kosarat csak akkor hirdetem, ha van belőle eseményem (a cserében viszont részt veszek benne — onnan jön meg).
3. **Üres kosarat is pótol:** egy kosárra, amelyben még nincs általános egyezmény, a tartó óránként újra pótol (a segítők a 2. pont
   után sosem hirdetnének, így a látott szám nem nő) — nincs mit őrizni. → a pótlás csak olyan kosárra indul, amelyből van eseményem.
4. ⚠️ **Eltérés a 11. szakasz 5. pontjától:** a kopogtató úton csak akkor kellene jelentkezni, „ha kevesebb mint 10 felelt” a közvetlen
   kopogásra; a ④c3 azonnal jelentkezik — így a minta témájának minden hirdetője 30 percig kopog. A ④d3 méri meg, és javítja.
5. *A hamis hirdető és az átadás* (a 6. pont kiegészítése a ④c4 után): sok hamis cím egy örökölt kosár témáján a 12 ellenőrzés után az
   átadást is kiváltja — a kosár így a természetes tartóira és a segítőire esik vissza: a ③ alapja marad, tartót nem vesz el.

**A ④d részlépései:**
- ④d1 **a teljes kör** valódi őrjáratokkal (egy hamis DHT-n: a tartó kisorsolja, megkérdezi a két jelöltet, a választott a saját
  őrjáratában vállalja, letölti a kosarat a tartótól, és hirdeti), az 1–3. pont javításával;
- ④d2 **a hamisítások** a pótlás egészén: a hamis hirdető (a pótlás elmarad, a meglévő szerepek maradnak, az örökölt átadódik), a hamis
  felkérő (nincs hiány — nem vállal; a függő felkérések határa és az ütem), a megtelt jelölt (a pótló a következőt választja);
- ④d3 **a kopogtató-vihar** (több őrjárat a minta témáján — mérve), és a 4. pont: a kopogtató út csak kevés közvetlen válasz után;
- utána a teljes próbasor (a ④ vége).

✅ **④d1 kész (2026-11-27)** — az 1–3. pont javításával: egy új felkérés egyszer előre hozza a címjegyzék-kört (a házimunka a
`koinon-szerepek.json` `fuggo`-ját figyeli — felkérésenként egyszer); a segítő kosarat csak akkor hirdetem, ha van belőle eseményem a
TÁRAMBAN (`koinonHirdetettKosaraim` — a `vallalas` a még nem hirdetettet kimondja); üres kosárra nem indul pótlás. ⭐ *Mérve a próbán:*
a függő kérelem a kosarat az ÁTMENETI tárba hozza, a fő tárba a csere hozza át (a segítő most már részt vesz a kosár cseréjében) — egy
„a kérelem megjött” jelre a hirdetés túl korán indult (még nem volt adat a fő tárban), és utána 20 percig semmi. Ezért az őrjárat a
még nem hirdetett segítő kosarakat figyeli (a legutóbbi címjegyzék-körből), és amint valamelyikből esemény van a tárban, előre hozza
a kört. ⚠️ *A próba első alakja szeszélyes volt* (3-ból egyszer bukott): azt várta, hogy az adat a függő kérelemmel jön A-tól — de a
vállalás után a jelölt a kosár cseréjében is részt vesz, és az néha előbb hozza. Mindkettő jó út; a próba most az EREDMÉNYT nézi (az
egyezmény a jelölt tárában, a címe a kosár témáján).

⛔ **A ④d1 hézaga — javítva (2026-12-02):** a próba egy ÜRES gépen (a laptop újraindulása után: a terep és minden más folyamat leállt)
négyből négyszer bukott a „hirdeti” ponton — a D132 előtti kódon is. A jelölt naplója szerint a felkérés megnézése, a vállalás
(„segítő tartója lettem felkérésre — elkérem”) és a szelet megjötte EGY címjegyzék-körbe esett; a váró kosarak listája viszont a kör
ELEJÉN készül (`sajatHirdetendoTemak`), amikor a kosár még nem volt az enyém — így se a hirdetésben, se a váróban nem volt, és a
hirdetése a 20 perces körre várt. A terhelt gépen (a terep mellett) ezek két körre estek szét, ezért eddig átment. Javítva: a kör végén
a kör KÖZBEN lett kosaraim a váróba kerülnek (`cimjegyzekKor`, `koinonHirdetettKosaraim` újra a felkérések után) — ha az adat megvan,
a következő házimunka előre hozza a kört. Mérve: a javítással 3/3 zöld; rontás (a kör eleji lista marad) → „hirdeti” bukik.

✅ **④d2 kész (2026-11-28)** — három próba, kód-változás nélkül (a védelmek a ④b–④c3-ban már megvoltak; most a pótlás egészén mérve):
- **a hamis hirdető:** egy idegen cím öt porton egynek számít (a kosár „kevés” marad — a pótlás nem nyomható el egy címről); három
  különböző cím (a látott cél 3) elnyomja a pótlást (sem sorsolás, sem indulás); nélkülük ugyanaz az őrjárat kisorsolja (a kontroll).
  ⭐ *A kódból:* a sima segítő szerepet a látott szám sosem adja le (csak a keret és a `koinon lead`) — a hamis hirdető csak az ÖRÖKÖLT
  felet adathatja át (12 ellenőrzés után), így a ③ alapja (a természetes tartók) és a segítők maradnak;
- **a hamis felkérő:** legfeljebb 4 függő felkérés (a többi „nem vállalja — már 4 függő felkérésem van”); ahol nincs hiány, a jelölt
  semmit nem vállal; a függők elfogyta után a határ felszabadul;
- **a megtelt jelölt:** a keretén túli jelölt a kérdezésre nemet mond, és a felkérést a nagyobb terhű, de vállaló jelölt kapja.
⭐ *Mérve a próbán:* a tartó az ÖRÖKÖLT kosarát is pótolja, ha kevés a tartója (az alapító a 0 → 1 kettéváláskor a másik felet
örökölte, és arra kisorsolta a pótlást — ez vitte el az órás ütemet). Ez a (C) értelme szerint helyes: amíg tartom, gondoskodom róla —
utódot keresek, és ha nélkülem is megvan, átadom.

✅ **④d3 kész (2026-11-28) — a kopogtató-vihar.** ⭐ *Mérve (a javítás előtt, a ④c3 alakjával):* négy jelölt a gyökér-darab témáján,
a kérdezésre 3 másodperc alatt KÖZVETLENÜL mind a négy felelt — mégis, amikor az induló címjegyzék-körük a párokat megnézte, mind a
négy kérőt látott a minta párján (és egy 30 percig A felé kopogna); és mert egy kis koinoban MINDEN tartó pótol (mindegyik kosárnak
kevés a tartója), mindegyik jelentkezik egy gyökér-darab párján — egy jelölt „4 kérő vár rám”-ot írt: a vihar a pótlók számával
szorzódik. Egy bekopogó minden körében egy csere a pótlónál; a kapu egyszerre legfeljebb 3 ismeretlen bekopogóval dolgozik
(`BEKOPOGO_KORLAT` — a többinek „foglalt”, később sorra kerül), de a sima csere nincs a kiszolgálási keret alatt. ⚠️ *Javítva (a ⑤
előkészítésekor, az indítókból):* a telepített indítók az őrjáratot **1 percenként** futtatják (`termux/indit.sh`, `windows/indit.ps1`
— `KOINO_KOR=1`; az 5 perc csak a kód alapértéke) — így 30 perc alatt hirdetőnként **~30 csere** (5 perces körrel ~6). **A javítás**
(a 4. pont — a 11. szakasz 5. pontja szerint): a kérdezés előbb csak a jelöltek CÍMÉRE kopog (kopogtató nélkül); az őrjárat a kérdezés
köreit számolja (`potlasKozvetlenKor`), és ha `KOINON_KOZVETLEN_KOROK` (3 — az indítókkal ~3 perc, 5 perces körrel ~15) kör után
kevesebben feleltek, mint amennyi a döntéshez kell (`kopogtatoUtKell`), a kérdezés kérelme a minta párját is megkapja (a házimunka
erre előre hozza a címjegyzék-kört), és a gyűjtés 30 perce innen számít. ⚠️ *Ami marad:* ha a közvetlen kopogás kevés (a NAT mögött ez
a gyakori — a 60. mérés: egy oldalról ~20%), a kopogtató út kell, és akkor a minta témájának minden fent lévő hirdetője 30 percig kopog
(egy kis mélységű gyökér-darabnak száz fölötti hirdetője is lehet — az indítók 1 perces körével **~3000 csere pótlásonként**, legfeljebb
3 egyszerre); ezt a ⑤ terep méri meg a valódi elérhetőséggel.

## 14. A ⑤ terep előkészítése — mit és hogyan mérünk a valódi hálón (2026-11-28, kód előtt)

Csaba: „Igen, jöhet”. A ④ minden száma MODELLEN áll — a terep mondja meg, mennyire igaz. **Amit a terepnek meg kell mondania:**
1. **A valódi elérhetőség:** a 96.–99. mérés mintái feltevések (gépes / telefonos / borúlátó / esti); a tartók száma, a teher és a
   kettéválás utáni gödör ezeken áll. Mérni: készülékenként az órák, amikor az őrjárat fent volt.
2. **A DHT késése:** a KO17 (A) ráhagyása (1,25) a 98. mérés ROSSZABB esetéből jön (a lekapcsolt tartó 30–60 percig még látszik).
   Mérni: a látott címek közül melyik volt valóban fent — a terep készülékeinek egymás fent-naplójából.
3. **A közvetlen kopogás aránya és a kopogtató út terhe:** a 60. mérés (egy oldalról ~20%, a kopogtató úton ~76%) egy korábbi terep; a
   ④d3 óta a pótló előbb közvetlenül kopog. Mérni: hány jelölt felel közvetlenül, hánynál kell a minta párja, és hány csere jön utána.
4. **A pótlás a valóságban:** a ④d1 a hamis DHT-n mérte (indul, kérdez, a választott vállal, letölti, hirdeti) — a terepen a valódi DHT
   és a NAT.

**Amit a kódban láttam:**
- az őrjárat naplója (`<adat>/orjarat.log`) jó műszer lehetne, de az indítók minden induláskor FELÜLÍRJÁK (`>` és `Start-Process
  -RedirectStandardOutput`), és a sorok csak órát mondanak, dátumot nem — többnapos mérésre nem jó;
- a helyi jegyzékek csak a LEGUTOLSÓT őrzik: `koinon-tartok.json` (a legutóbbi számlálás), `koinon-potlas.json` (az utolsó pótlás);
- ⚠️ **a fejlesztési koino** (`kjX136WV…`) a ③f előtt született, a `koinonPeldany` mező nélkül → r = 20: két-három taggal EGY darab —
  ott a ④ nem dolgozik (nincs mit hirdetni, nincs pótlás);
- az indítók 1 percenként futtatják az őrjáratot (`KOINO_KOR=1` — a ④d3 számai ezért javítva, a 13. szakaszban);
- ⚠️ egy gépen futó két koino (Csaba és az én tagságom a laptopon) a DHT-n EGY IPv4-cím — a látott szám egynek számolja (a ④b szabálya:
  az alulszámolás a biztonságos irány); a telefon mobilneten külön cím.

**A terv:**
- **⑤a a műszerek** (kód — kérdés nélkül, a ④ meglévő jegyzékeire építve; helyi feljegyzések, nem események, korlátosak):
  1. **a fent-napló** — az őrjárat óránként feljegyzi, hogy fent volt-e, és elérte-e a DHT-t (60 nap);
  2. **a számlálás naplója** — a kosaraim minden számlálása (az idő, a kosár, a látott szám, és a látott címek LENYOMATA a koino sójával —
     nyers IP-cím nem kerül a fájlba; az elemzés a saját címeket ugyanígy lenyomatolja és párosítja);
  3. **a pótlás naplója** — minden pótlás (az indulás, a közvetlen válaszok, a páron jelentkezés, a döntés, a felkérés sorsa);
  4. **`terep kivisz <fájl>`** — a három napló egy fájlban (a saját címeim lenyomatával), és **`meres/terepElemzes.js`** — több készülék
     fájljából: az elérhetőség profilja (a 96. mintáihoz mérve), a DHT késése (a látott és a valóban fent lévő), a közvetlen arány, a
     vihar. Próbával (a ④ próbáinak mintájára), rontásokkal.
- **⑤b a terep** (Csaba futtatja — a telefon ilyenkor frissül): a KO20 és a KO21 szerint, legalább egy hétig (a napszak és a hét napjai).
- **⑤c az elemzés** (`meres/eredmenyek.md` — egy új mérés): a ráhagyás (KO17 — marad-e 1,25), a minták pontosítása (a 97–99. újra a
  valódi profillal), és a kopogtató út terhe — ha kell, új döntés (KO-kérdés).

**A kérdések (Csabáé):**
- **KO20 — melyik koinoban fusson a terep?** (A) ⭐ **egy új terep-koino kis r-rel** (`koinonPeldany=1` a születésben — két-három taggal
  már két kosár, a látott cél 2: a ④ minden része dolgozik); a fejlesztési koino marad, ahogy van. (B) **a fejlesztési koino** (r = 20:
  csak az elérhetőség és a DHT késése mérhető a gyökér-darabokon, a ④ — a pótlás, a felkérés, a kettéválás — nem).
- **KO21 — mely készülékek, és meddig?** (A) ⭐ **a laptop és a telefon** (a telefon mobilneten — két hálózat, két cím; az én tagságom a
  laptopon a DHT-n a laptoppal egy cím), **egy hétig**; (B) ugyanez **egy harmadik eszközzel egy harmadik hálózaton** (pl. egy
  családtag telefonja vagy egy másik gép — a közvetlen kopogás és a NAT-párosok így többfélék, és a kosaraknak több valódi tartója van).

✅ **Csaba (2026-11-28): „Igen, mindkettő (A)”** — **KO20 (A)**: egy új terep-koino `koinonPeldany=1`-gyel (a fejlesztési koino marad,
ahogy van); **KO21 (A)**: a laptop és a telefon (mobilneten), egy hétig.

✅ **⑤a kész (2026-11-28) — a műszerek:** `js/csere/terepNaplo.js` (tiszta: a cím lenyomata a koino sójával — `cimLenyomata`; a
fent-szakaszok — `fentFeljegyzes`: a tűrésen (5 perc) belül nyúlik, a külső cím váltásakor új; a naplók alakja és korlátja; a
TEREP-ELEMZÉS — `terepElemzese`: az elérhetőség a terep EGÉSZ idején, percre, napszakos profillal; a DHT késése: a terep-készülékek
látott címei közül hány volt valóban fent, a többi mióta nem; az idegen címek; a pótlások — a közvetlen válaszok aránya is —; a kosarak
látott száma), `fajlTar.js` `terepTarolo` (két fájl: a kicsi `terep.json` — a kapcsoló és a fent-szakaszok, percenként —, és a
`terep-naplo.json` — a számlálás és a pótlás, csak a címjegyzék-körben és pótláskor —, hogy a telefon tárolóját ne koptassa), a
`koino.js` horgai (a házimunka minden körében a fent-szakasz; a `kosaraimSzamlalasa` a látott címeket — ugyanazokat, amiket számol:
`cimjegyzek.js` `koinonLatottCimek`, egy forrásból —; a pótlás az indulásnál, a párján jelentkezésnél, a döntésnél és a felkérés
válaszánál), a **`terep [be|ki|kivisz <fájl>]`** parancs, és a **`meres/terepElemzes.js`** (több készülék kivitt fájljából magyarul).
⚠️ Csak a `terep be` után írnak (egy hétköznapi készüléken semmi nem gyűlik); egy műszer hibája soha nem állítja meg a kört; nyers IP-cím
nem kerül a fájlba. ⚠️ *A ⑤b-hez a kódból:* az indító (`termux/indit.sh`, `windows/indit.ps1`) a `KOINO_AZONOSITO` becenév koinoját
futtatja (alapból `sajat`) — a terep-koino saját becenevet kap, és egy készüléken, ahol a másik koino is fut, egy második őrjáratot egy
másik porton: a ⑤b lépéseit (a terep-koino születése, a meghívó a telefonnak, a `terep be` mindkét készüléken, a hét végén a `terep
kivisz` és az elemzés) a futtatás előtt Csabával lépésenként nézzük végig.

⭐ **A ⑤b lépései (2026-11-28, Csaba: „Igen, írd össze”): [`terep_koinon.md`](terep_koinon.md).** A kódból ellenőrizve: a független
koinot (más gyökér) a család őrjárata nem cseréli (`csaladMegnyitasa` — CS4: másik őrjárat kell), ezért a terep **mindkét készüléken
külön adat-mappában** fut (`koino-adat-terep` — a kulcs, a társak, a hirdetőtábla és a naplók is külön; a laptopon a 7377-es és a
7601-es port, a telefonon a 7375 és a 7501), a laptopon egy **külön letöltött programmal** (`koino-terep` — a `C:\koino` a héten
változhat; a letöltés és a telefon frissítése ugyanazt a GitHub-állapotot hozza). A telefon **külön tagként** lép be (meghívóval): egy
taggal a mélység 0 volna, egyetlen kosárral. A belépés még a közös wifin, utána a telefon mobilneten. ⭐ **Egy próba-mappában lefuttatva**
(a laptopos rész): a létrehozó a születéssel tag (a `belep` nem kell); a 8 általános javaslat az utolsó szavazat után ~1 perccel zárul
(az `ertek … 60 60` küszöbbel), és a `koinon` 8 tömör alakot ad ki; a meghívó az őrjárat portját csak akkor viszi, ha az őrjárat fut
(különben a 7373-at).

⭐⭐ **A ⑤b lépései ÁTÍRVA (2026-11-28 — Csaba: „a fejlesztési, koinot, nem tudjuk mutáltatni?” → „Igen, így”): a terep a
FEJLESZTÉSI KOINO GYERMEKE, a menükből** ([`terep_koinon.md`](terep_koinon.md)). Egy születés szabályai utólag nem változnak — a
mutáció a koino-verzió: a „🧬 Új koino-verzió (gyermek)…” űrlapján „A koinon őrzői darabonként” 20 → 1 és a döntési idő 60/60 mp; a
futó családi őrjárat újraindítás nélkül felveszi (`csaladUjKoinoi`), és a koinont, a műszereket is viszi benne (a házimunka a család
minden példányán — `orjaratHazimunkaja`, `terepTarolo(KOINO)`). A laptopon semmi új nem indul (a fejlesztési koino 7373/7600 és az én
tagságom 7375 — ⚠️ de a három folyamat 11-23-i, a ③f előtti kóddal fut: egyszer újra kell indítani). A tagok: Csaba (a létrehozó), én
(bekapcsolódás — vágáskori tag vagyok), a telefon (a „✉️ Meghívóim” a térben a Terepre váltva — a kapu az aktív koino példányával
dolgozik, FL1; a telefon a lapján a „🔗 Csatlakozás egy koinohoz…” ablakban, `terep` becenévvel, a héten `KOINO_AZONOSITO=terep koino`
— a megszokott koinoja pihen, egy indító fut). Ami nem menü: az általános javaslat (a lapon nincs útja — én írom), a `terep be/kivisz`.
⭐ **A teljes út egy próba-mappában lefuttatva** (három álkészülék, DHT nélkül; a menü lépései a kapu útvonalain, amiket a menü hív):
az űrlap kiindulásában a `koinonPeldany` 20; a születés, a bekapcsolódás, a gyermek meghívója (a futó őrjárat portjával), a telefon
csatlakozása és tagsága, a 8 általános egyezmény, a tömör alakok (a laptop és a telefon a kosara 6-ját ellenőrizte), a műszerek, a
kivitel és az elemzés rendben. ⛔ **Lelet, javítva:** a tömör alak KIADÓJA a saját csomagját (és a tárban lévőt), meg a `koinon`
parancs a számlálását a program alap-küszöbeivel ellenőrizte (1 mp – 7 nap) — a tartó (`koinonOsszegzesekFelvetele`) már a születés
küszöbeivel. Egy koino, aminek a születése más döntési időt adott, így SOHA nem adott ki tömör alakot („egy rész: üres naplóhoz nem
alapérték”); az első változat próba-futásában azért nem jött elő, mert ott érték javaslat adta a döntési időt (nem üres napló). Most
mind a négy hely EGY forrásból (`koinonEllenorzesKuszobei`); próba a `parancssorProba.js`-ben (a születés döntési idejével, érték
javaslat nélkül), két rontással. ⏸️ **Lelet, nyitva (a ⑤c-hez):** a bekapcsolódó tag horgonya a többi készüléken az ÁTMENETI tárba
kerül (kísérőként jön), a mélység tagszáma (`koinonMelysegem`) csak a fő tárat számolja — a próba-futásban mindenki 2 tagot látott a
3-ból. Alulbecslés (a ③c szerint a biztonságos irány); a terepen a mélységet nem változtatja (2 és 3 tag is 1. mélység), de egy nagy,
bekapcsolódással született gyermek tagszámát erősen alábecsülhetné.

🚧 **A ⑤b TEREP ELINDULT (2026-11-29, ~01:36)** — a Terep (`FUdyM5_H…`) a menüből született (01:03; zárt, 1 őrző, 60/60 mp, a mai
mag); Claude bekapcsolódott, 8 általános egyezmény → 01:06 a 8 tömör alak (a javítás élesben is); a telefon a meghívóval tag (01:30 —
a lap „nem ép” hibát adott: a beillesztett meghívó megszakadt; a Termuxban `export KOINO_AZONOSITO=terep` + a meghívó sora ment —
✅ javítva 2026-11-29 a `C:\koino`-ban: a láthatatlan jelek is kimaradnak, a csonka meghívó hibája kimondja, hogy a vége hiányzik); a műszerek BE a laptopon (Csaba), a telefonon és Claude tagságában is (az első pótlás élesben Claude 1:0
kosaráé volt: 1 tartó látszott, a laptop lett a segítője — a pótlás naplóját a pótló írja). ⛔ **KO21 MÓDOSÍTVA (Csaba, 2026-11-29):**
a telefonon nincs mobilnet → a két készülék KÖZÖS WIFIN; egy harmadik készülék (a KO21 (B)) helyett: *„el kell fogadnunk, hogy nem
tudjuk teljes körüen letesztelni a valóságban, mivel p2p, és sok készülék kéne hozzá. szóval inkább haladjunk, és majd ki lessz
mondva, hogy élesbe nem tudtunk mindent letesztelni. A koino úgy is tud fejlődni”*. ⚠️ **KIMONDVA, mit mér a terep így:** TELJESEN a
valódi elérhetőséget (a fent-szakaszok, napszakos profillal — a 96–99. mérés feltevése) és a pótlást a valódi DHT-n; RÉSZBEN a DHT
késését (otthon a két készülék kifelé egy IPv4-cím — az elemzés nem választja szét, melyiket látta a DHT; tisztán csak abból az
időből, amikor a telefon más hálózaton van — a fent-szakasz a külső cím váltásakor új) és a közvetlen kopogást (egy hálózaton a két
készülék helyben is megtalálja egymást — a NAT-on át nem mérjük). ⚠️ Élesben NEM tesztelt: a koinon sok tartóval, több hálózaton, NAT
mögötti tartókkal — a modellek (95–99. mérés) és a próbák szerint működik, a valóságban nem láttuk.

⭐ **A ⑤b közbeni lelet (2026-11-29, a terep első órája): a DHT-ZAJ a látott számban.** A Terep első számlálásai „2 tartó látszik a
DHT-n, a cél 2”-t mondtak — egy laptopon két taggal, ahol a saját címet a számlálás kihagyja (`cimjegyzek.js` `koinonLatottCimek` —
helyesen). A számlálás-naplók lenyomatait a gép ismert címeivel (a nyilvános IPv4, a helyi címek, a három IPv6) és az adat-mappák 375
címével összevetve egyik sem egyezett; a két kosár témáját közvetlenül lekérdezve (egy csak olvasó segédszkript a valódi DHT-n) mindkét
témát **3 cím** hirdette: a laptop nyilvános címe kétszer (két porton — a közös wifin a laptop és a telefon, ill. a laptop két tagja), és
**egy IDEGEN cím**, más tartományból. A laptop számlálás-naplójában 7 perc alatt **5 különböző** idegen lenyomat jelent meg — egy valódi
tartó címe nem változna körönként. A „2 tartó” tehát valójában a számláló + egy zaj-cím. ⚠️ Ez a KO17 (A) ráhagyása (1,25 — a DHT
KÉSÉSE) mellett egy MÁSIK túlszámolás: a **DHT zaja** (nem a mi készülékünk hirdetése, hanem amit egy DHT-gép a témára visszaad) — egy
kis koinoban egyetlen zaj-cím elnyomhatja a pótlást (mint a ④d2 hamis hirdetője, szándék nélkül). Az IPv6 nem oka: a DHT-kliens csak
IPv4 (`dht.js` — a `nodes6` későbbi munka). A ⑤c a terep-fájlokból méri (az elemzés „idegen címek” sora). ⏭️ Lehetséges út (a ⑤c után —
KO-kérdés): a látott címet csak akkor számolni, ha tartóként már felelt (a ④d3 közvetlen kopogása kérdez), vagy a kopogtatás „a DHT
zaja” jegyzéke (a 3 kör óta néma címek 6 órás tiltása — az őrjárat már vezeti) a számlálásból is kihagyja a zaj-címeket.

## 15. A ⑤c — a terep elemzése és a KO22 (2026-12-06, kód előtt)

A terep (⑤b) 2026-11-29 01:32 – 12-06 15:41 futott; Csaba (12-06): *„Lezárjuk most”*. A három tagság (Csaba laptopja, az én tagságom,
Csaba telefonja) kivitt naplója és az elemzés: **a 100. mérés** (`meres/eredmenyek.md`). Röviden:
1. **Az elérhetőség:** futás közben szinte 100%; a kiesések ritkák és hosszúak (a laptop: egy Windows-frissítés és két app-újraindulás —
   40,5 / 16,8 / 5,9 óra; a telefon terep-őrjárata 12-03 22:04 után nem futott). A 96. „mindig” mintája (az órák 90%-a, óránként
   függetlenül) ehhez képest más alakú.
2. **A DHT késése (KO17):** nem mérhető — a három tagság egy címen volt, 2030 számlálásból 2 látás. A ráhagyás (1,25) marad.
3. ⛔ **A számlálás két hibája:** (a) az egy címen (egy NAT mögött) lévő tartók nem számítanak — a `koinonLatottCimek` IP-cím szerint
   számol, a saját külső címemet kihagyja; (b) a DHT zaja beszámít — a számlálások 42–43%-ában (a laptopon és a telefonon) egy-egy soha
   vissza nem térő idegen cím. A kosarak látott mediánja így 1 volt (a cél alatt 68–74%), pedig 3 tartó futott.
4. **A pótlás:** 337 próbálkozásból 316 „nincs jelölt”, 21 indult; a közvetlen kopogásra 17-ből 6 felelt — a kopogtató út terhe egy hét
   alatt 17 kopogás.
5. **A 97–99. újrafuttatása** a számlálás javítása utánra marad (a szimulációk pontos számlálást feltételeznek).

**KO22 — hogyan számoljon a fenntartó kör?** (Csabáé)
- **(A) ⭐ csak a felelő tartó számít:** a DHT látott címei csak jelöltek; a számláló közvetlenül rájuk kopog (a ④d3 közvetlen
  kérdezésének mintájára — kopogtató nélkül), és a FELELŐ tartókat a készülékük szerint számolja. A zaj-cím nem felel, nem számít; egy
  NAT mögött a több tartó külön számít; magamat a készülékem szerint hagyom ki, nem a címem szerint. Ára: körönként kosaranként annyi
  rövid kopogás, ahány címet a DHT ad (a terepen 1–3) — a kopogtató út terhe a terepen elhanyagolható volt.
- **(B) cím:port szerint + a zaj-jegyzék:** a portot is figyelembe veszem (a saját cím:portomat hagyom ki), és a kopogtatás „néma címek”
  jegyzéke a számlálásból is kihagy. Kopogás nélkül, olcsóbb — de a NAT a portot átírhatja (egy tartó két portról kétnek látszhat), és a
  jegyzék csak arról tud, akit már kopogtattunk.
- **(C) marad:** a közös NAT-os tartók miatt túl-replikál (a biztonságos irány), a zaj miatt viszont alá is: a zaj-cím egy hiányzó tartót
  „pótol” — kis koinoban ez a valódi veszteséget eltakarhatja.

✅ **Csaba (2026-12-06): „KO22: (A)”** — csak a felelő tartó számít, készülék szerint.

**A KO22 építésének terve (kód előtt):**
1. **A kérdés** — a meglévő `felkeres` + `kerdes: true` (a ④c3 kérdezése): a kérdezett a gyors ellenőrzéssel felel, és ha a kosarat a
   saját vagy egy segítő kosarában tartja, `mar`-t mond; a válasz a nyitó jelével jön (`r.jel.alairo` — a KÉSZÜLÉKE). A kérdés nem
   jegyez fel semmit a kérdezettnél. Protokoll-változás nem kell.
2. **A megerősítések jegyzéke** (kosaranként, a lemezen): készülékenként a legutolsó `mar` ideje és címe. **A számlálás: 1 (én) + a
   megerősített készülékek** — akik az utolsó `KOINON_MEGEROSITES_IDO`-n belül `mar`-t mondtak (javaslat: 1 óra — három címjegyzék-kör;
   a 97. „mindig T tartó online” értelmében), a saját aláíróm nélkül.
3. **A kopogás** (a címjegyzék-körben, a számlálással): a kosár témájának DHT-hirdetői (cím:port szerint, a saját cím:portom nélkül)
   és ⭐ **a kötéseim** (az ismert társaim — a helyi hálón is elérhetők, így az egy NAT mögötti tartó a közös külső cím nélkül is felel)
   közül azokra, akik fél órája nincsenek megerősítve, és nincsenek a „néma címek” jegyzékében: egy kérdés-kérelem (kosaranként körönként
   legfeljebb ~10 cím). A válasz a rés-munkából jön, külön jellel (a pótlás kérdezésétől elválasztva) → a jegyzékbe.
4. **A zaj:** a nem felelő cím 3 kör után a meglévő néma-jegyzékbe (6 óra) — addig nem kopogok rá.
5. **Az átmenet:** amíg egy kosárra még egy válasz sem jött (a legelső körök), a régi cím-szám marad — hogy egy friss készülék ne
   indítson pótlást a válaszok előtt (a mai szabály mintájára: ha egy DHT-gép sem felelt, a régi számlálás marad).
6. **A terep naplója:** a számlálás bejegyzésében a megerősített készülékek lenyomata és a kopogott címek száma (a következő terep így
   ezt méri).
7. **Próbák:** a tiszta számlálás egységpróbája; a parancssori próba két tartóval egy címen (két porton — egy NAT mögött) és egy nem
   felelő címmel: a régi alakban „1 + a zaj”, az újban 2, a zaj nem számít; rontások.
8. **Utána:** a 97–99. újrafuttatása a blokkos kiesésekkel (a 100. mérés 5. pontja). A változás a csere-rétegben van, nem a számítás
magjában (az építés végén a mag nevével mérve).

✅ **A KO22 megépítve (2026-12-06):**
- `js/csere/cimjegyzek.js`: a megerősítések jegyzéke (`megerositesekAlakja`), a számlálás (`koinonMegerositettSzamlalas` — én + az
  utolsó órában „már tartom”-mal felelt készülékek, a saját aláíróm nélkül; az átmenetben a régi szám is), a kérdezendők
  (`kerdezendoCimek` — a kötéseim előbb, legfeljebb 10, a saját cím:portjaim, a fél órán belül kérdezettek és a néma címek nélkül), a
  kérdés és a válasz feljegyzése; a szöveg az átmenet után: „N tartó (én és M megerősített …)”.
- `js/csere/fuggoKerelmek.js`: a `szamlalas` jel — a számlálás kérdése nem olvad össze a pótlás kérdezésével.
- `koino.js`: a `kosaraimSzamlalasa` a megerősítésekből számol, és kérdést vesz fel (háttér-kérelemként); a válasz a
  `szamlalasValaszFeljegyzese`-be (a tábla-aláíró a nyitó jelből; a „most nem szolgál ki” társ célja marad); a jegyzék egy zár alatt
  íródik (`koinon-megerositesek.json` — `fajlTar.js` `koinonMegerositesTarolo`); a próbáknak `KOINO_KOINON_VARAS`.
- A terep naplója: a számlálás bejegyzésében a megerősített készülékek lenyomata (`m`) és a kérdezett címek száma (`q`); az elemzés
  kosaranként a mediánjukat mondja.
- Próbák: `koinonDarabProba.js` +1 (4 rontás), `terepProba.js` +1 (2 rontás), `parancssorProba.js` +1 — valódi folyamatokkal: egy
  címen (127.0.0.1) a felelő tartó számít, a két zaj-cím nem; az átmenetben a régi szám 3, utána 2 (3 rontás). A mag nem változott
  (`fWFy4QcPODS-…`).
- ⚠️ Ami marad: (1) a felkért jelölt SAJÁT hiány-megnézése (`koinonFelkeresekFeldolgozasa`) cím szerinti — ő a kosarat még nem tartja,
  nincs kit kérdeznie; (2) a ④d2 „hamis hirdető” (elég különböző cím elnyomja a pótlást) már csak az átmenetben áll — utána egy hamis
  hirdetőnek felelő KÉSZÜLÉKEK kellenek (minden készülék-kulcs egynek számít); (3) a kérdés egy találkozáskor a sima csere helyett
  fut (kosaranként legfeljebb félóránként); (4) ✅ a 97–99. újrafuttatása: a 101. mérés (lent, a naplóban).

## 6. Napló

- **2026-11-19** — az átvizsgálás (kód nélkül); a KO1–KO5 Csabánál.
- **2026-11-19** — ✅ **Csaba: „ko1-4: (A) ko5: (B)”** → **D130** (`fejlesztesi_terv_fazis2.md`). A KO5 (B) a D129 „a kézikönyv
  szeletét mindenki tartja” következményét váltja: a kézikönyv is a koinon darabjaiba kerül. ⏭️ A 95. mérés (a 4. szakasz három
  kérdése), utána az építés terve.
- **2026-11-19** — a 95. mérés (`meres/koinonMeres.js`): a tömör alak 20–26 KB, a darabok átfedés nélkül is 13+ tartóval; két lelet
  (a minta a tömör alak saját lenyomatából; a becslés az ismert tagokból). ⏸️ KO6 (az átfedés) Csabánál. Az építés terve: 5. szakasz.
- **2026-11-19** — ✅ **Csaba: „ko6: (A)”** — átfedés nélkül (a D130 3. pontja átvezetve). ⏭️ Előbb a D129 ④ (a szövegek), utána a D130
  építése (az 5. szakasz 1–5. lépése).
- **2026-11-20** — ✅ **az ① kész: a koinon pontja az elfogadott általános egyezményen** (a mag — Csaba: „rendben, mehetünk tovább”).
  `allapotSzamitas.js` `koinonPontokRa` (EGY forrás: 1 passzív pont, kétszer nem; a tagok pontjai után — a hozzájárulók sorrendje
  mindkét úton ugyanaz) és az első fázis `koinonEgyezmenyek` beállítása (a pont a D14 ELŐTT); `ketReteg.js` `haromFazis` (most
  exportálva): a döntés után az elfogadott általános egyezmények entitásai (az általános javaslaté, több érintettnél a töredékeké; a múlt
  rögzített döntései is) — ha egyiket sem felejtette el az első kör, a pont HELYBEN kerül rá; ha igen (mindenki levette a pontját), az
  első két fázis ÚJRA fut a halmazzal, így az általános egyezmény a helyén marad a gyerekeivel (a sorrend csapdája — 5. szakasz). A koinon nem
  szavaz, a nevezőbe nem számít; a lezárt döntés nem változik. Próba: +2 (`egyezmenyProba.js` — a lezárás után, csak az elfogadott
  általános; a pont nélküli megmarad a helyén és a gyerekével, az elvetett elfelejtődik), 6 rontás mind bukik; az `allapot` csoport
  389/389, a D123 mag-próbái 6/6. ⚠️ A mag változott (D123: más számítás — a mostani teszt koinokban a lap kimondja). ⏭️ ② a tömör alak.
- **2026-11-20** — ✅ **a ② kész: az általános egyezmény tömör alakja** (`js/allapot/koinonCsomag.js` — NEM a mag része): az általános javaslat, érintettenként
  a lezárási összegzés és a mintái, az állásfoglalások (e-emberenként az utolsó — ugyanaz a szabály, mint a hatálynál). ⭐ A minta
  helyei az összegzés SAJÁT lenyomatából (`lezarasiOsszegzes.js` `onalloMintaHelyek` — UGYANAZ a sorsoló, csak a véletlen forrása a
  lenyomat-lánc; a 95. mérés lelete): bárki ugyanazokat számolja, az építő nem választhat helyet, és az ellenőrző a helyeket MAGA
  számolja. ⛔ **Lelet (a méret mérése):** a beágyazott alak 13 szavazónál 83 KB — 66 KB-ja ismétlés (52 mintában 17–32 különböző
  esemény, mindegyik a kísérő tanúsítványával); ⭐ most minden esemény és tanúsítvány EGYSZER (táblában), a minták, az általános javaslat és az
  állásfoglalások hivatkoznak: 13 szavazónál ~35–44 KB, 301-nél ~91 KB (a 95. mérés becslése — 20–26 KB — kihagyta a négy küszöb-napló
  mintáit és a tanúsítványokat: helyesbítve az `eredmenyek.md`-ben). Próba: +4 (`koinonCsomagProba.js`, az `allapot` csoportban — az
  építés és az ellenőrzés a nyers szavazatok és az építő nélkül; a helyek önállósága; kilenc hamisítás; az elvetett általános egyezmény), 8 rontás
  mind bukik; a lezárási összegzés próbái 12/12, a D123 mag-próbái 6/6. ⏭️ ③ a koinon darabjai.
- **2026-11-20** — a ③ terve (7. szakasz); ✅ **Csaba: „elfogadom, a javaslataidat, mehetünk tovább”** — KO7 (A) a tömör alak egy új
  aláírt eseményben (`KoinonOsszegzes`), KO8 (A) bárki írja, aki a teljes bemenetet tartja, KO9 (A) a kézikönyv a darabokban (kérésre
  látszik). ⏭️ A ③ építése: ③a az esemény (alakja, ellenőrzése a tárból), ③b ki és mikor írja (az őrjárat), ③c a darab a vonalon és a
  vállalásban, ③d a tartó döntése (D95/1 út), ③e a kézikönyv a darabokba, ③f az `r` a születésben (KO4).
- **2026-11-20** — ✅ **a ③a kész: a `KoinonOsszegzes` esemény.** `koinonCsomag.js`: az ellenőrzés közös MAGJA
  (`tomorAlakEllenorzese` — a csomagé a tábláiból, az eseményé a tárból kapja a hivatkozott eseményeket, a kísérővel; az ellenőrzött
  összegzéseket is visszaadja a ③d-nek), `koinonOsszegzesAdata` (a csomag döntés-része — ⛔ az állásfoglalások NEM: a hatály él),
  `koinonOsszegzesEllenorzese` (a tartalom — az aláírást a kapu nézi; az általános javaslat szeletében kell élnie); `muveletek.js`
  `koinonOsszegzesKiadasa`; `esemeny.js` `bejelentesHelyei` (az érintettjeinél is hír, mint a `LezarasiOsszegzes`, legfeljebb 64);
  `koinoLanc.js` (a múlt rétegéé — a gyermek jelenébe nem jön át). A kapu átengedi (az ismeretlen típust nem tiltja, méret-korlátja
  nincs). Próba: +1 (`koinonCsomagProba.js`), 3 rontás mind bukik.
- **2026-11-20** — ✅ **a ③b kész: ki és mikor adja ki** (KO8 (A)). `koino.js` `koinonOsszegzesekKiadasa` (a koino-példány része, a
  lezárási összegzés kiadásának mintájára): a jelen réteg elfogadott általános egyezményei közül ott, ahol az általános javaslat szeletét és
  minden érintettjéét EGÉSZÉBEN tartom (a vállalásomban, nem összegezve — ⛔ egy hiányzó szavazattal hamis összegzés születne);
  kihagyja, ahol már én kiadtam, vagy ahol az általános javaslat szeletében már van érvényes (bárkitől); a kiadás előtt a saját csomagját is
  ellenőrzi. Az őrjárat háztartása hívja (a lezárási összegzés után), és kézzel a `koinon` parancs (listáz is: van-e érvényes tömör
  alak). Próba: +1 parancssor (a teljes tartó kiadja, a második kör nem), 1 rontás bukik. ⚠️ Próba nélkül: a „teljes bemenet”
  feltétele (ahhoz két készülék kell, egy részleges tartással) — a terepen.
- **2026-11-20** — ⭐ **a ③c előtt: a `KoinonOsszegzes` BEÁGYAZVA** (a KO7 (A)-n belül — továbbra is egy aláírt esemény a meglévő
  csere-úton). ⛔ **Lelet (a darab tervezésekor, a kódból):** a fogadó egy eseményről MAGÁBÓL dönti el, hogy átveszi-e
  (`szeletEgyeztetes.js` `szeletbeTartozik` — a vonal ezzel szűr). A minták eseményei (egy tudatpont-rendezés, egy érték javaslat)
  a saját szeletükben laknak, magukról nem mondják meg, hogy egy koinon-darab részei — hivatkozva a darab tartója nem kapná meg
  őket, és a tömör alak nála ellenőrizhetetlen maradna. ⭐ Ezért az esemény a csomag tábláit is hordja (az általános javaslat és a minták
  eseményei egyszer, a tanúsítványaik készülékenként egyszer — a döntési és a tagsági csomag mintájára), és **önmagából
  ellenőrizhető, tár nélkül**. Az állásfoglalások továbbra sem (a hatály él — D27), és a táblából is kimaradnak a csak általuk
  használt események és tanúsítványok. Mérve: 13 szavazónál az esemény 33,0 KB (15 esemény, 9 tanúsítvány) — a csomag 34,4 KB; a
  vonal sor-korlátja 8 MB. `koinonCsomag.js`: `tablaFeloldo` (a csomag és az esemény közös tábla-olvasója), `koinonOsszegzesAdata`
  (a táblák, szűrve), `koinonOsszegzesEllenorzese(e)` (olvasó nélkül); `koino.js` két hívása ennek megfelelően. Próba: a ③a
  átírva (önmagából ellenőriz; a hiányos esemény a táblából hiányzik; a táblák benne, az állásfoglalások eseményei nem), 5 rontás
  mind bukik; a ③b parancssori próbája rendben. ⏭️ A ③c: a darab — a kulcsa, a bejelentése, a vonalon és a vállalásban.
- **2026-11-20** — ✅ **a ③c kész: a koinon darabja a cserében** (KO2 (A), KO6 (A) — a gyökér-darab mintájára). `cimjegyzek.js`: az
  `n` jelű darab-kulcs (a gyökér `g`-je és a kereső-réteg `k`-ja mellett), a koinon saját sója, a mélység `koinonMelysege(tagok, r)` =
  `floor(log2(tagok / r))` (2r tag alatt 0: egy darab, mindenki mindent tart); a készülék kulcsai a saját darabja és annak két fele.
  ⛔ **Lelet (a tervezéskor, a kódból):** a gyökér-darab a mélysége ±1 szintjén vesz részt, és a LEGSEKÉLYEBB közös darabot egyezteti
  — átfedés nélkül (KO6 (A)) ez rossz volna: a sekélyebb darab a mélyebb becslésű készüléknél csak félig van meg, a csere a másik felét
  is áttolná neki. ⭐ A koinonnál a közös darab a KISEBBIK (a mélyebb — `kozosKoinonDarab`), ezért a NYITÁS `knd` jele a saját darab
  mellett a két FELE lenyomatát viszi (a gyökéré a ±1 szintet): a szomszéd mélységű társ így pontosan a közös részt látja.
  `esemeny.js`: a `KOINON_KULCS` (virtuális tár-kulcs, mint a gyökéré a '' — nem darab-kulcs); a `KoinonOsszegzes` és az
  `Allasfoglalas` oda is bejelentődik (⚠️ a mag változott — D123; a régi tár pillanatképe az első olvasáskor újraépül, mint a
  D129-nél). `szeletEgyeztetes.js`: a darab halmaza a koinon kulcsához bejelentettek közül azok, amelyeknek az ÁLTALÁNOS EGYEZMÉNYE (a
  szelet-kulcsuk) a darabba esik — egy általános egyezmény minden eseménye egy darabban —, a változat-jele és a fogadó szűrője. `vonal.js`: a
  `knd` jel, a közös eltérő darab, a részvétel; ⛔ a koinon kulcsa egészében sosem cserélődik („mindent” módban sem), a régi program
  (jel nélkül) semmit nem lát belőle, és a csere nem drágul. `koino.js`: `koinonMelysegem` (az ismert tagok — a horgonyok szerzői —,
  a tár eseményszáma szerint gyorsítótárazva; `r` = 20 a ③f-ig), a csere beállítása, a tömörítés megtartja a darabom eseményeit, a
  csak küldő út a saját koinon-eseményemet az általános egyezménye darabja alatt is felajánlja, és a `vallalas` kimondja (a mélység, az ismert
  tagok, a darab általános egyezményei és eseményei). ⚠️ A `vallalas.js` nem változott: a darab — mint a gyökéré — a csere, a tömörítés és a
  csak küldő út szintjén él. ⛔ A zárt koino nem tagja nem kap belőle (a vonal korlátja, mint a gyökérnél) — a parancssori próba
  első futása ezen bukott (a vendég egy alapból zárt koinoba csak csatlakozott, nem lépett be): a kód helyes volt, a próba nyílt
  koinoval fut. Próba: +11 (`koinonDarabProba.js`, a `csere` csoportban), 12 rontás mind bukik; +1 parancssor (a szigorú vendég az
  általános egyezmény szelete nélkül megkapja a tömör alakot és az állásfoglalást, a `vallalas` kimondja, a tömörítés után is megvan), 2 rontás
  bukik; a `csere` csoport 488/488 + 2 ismert (a fél-jel előtt); ⭐ a TELJES sor (a mag és a csere változott): 1556/1556 + 2 ismert
  (a D124 két „valódi régi program” próbája). ⚠️ Próba nélkül: a `koino.js` csak küldő ágának koinon-kulcsa (a
  mechanizmust a darab-próba a saját kulcsaival méri; a valódi programban 1+ mélység kell hozzá — 2r tag —, és a darab helye a
  készülékkulcson múlik) — a terepen. ⏭️ ③d a tartó döntése (a D95/1 útján), ④ a darab hirdetése a címjegyzéken.
- **2026-11-20** — a ③d terve (8. szakasz). ⛔ Lelet: a ③d után a tartó az általános egyezményt ismerné, a helyét nem — és az állásfoglalás
  jogát a szabály hamis kivételnek olvasná. ⏸️ **KO10** (a tartó ítélete az állásfoglalás jogáról) Csabánál.
- **2026-11-21** — ✅ **Csaba: „rendben”** — **KO10 (A): a tartó nem ítél.** ✅ **A ③d kész: a tartó döntése.** `koinonCsomag.js`: az
  ellenőrzés részenként a döntést (az összegzés és a számaiból számolt állás) és az általános javaslat eseményét (a kísérőjével) is visszaadja;
  `fajlTar.js` `koinonTarolo` (a koino mappájában `koinon.json` — a már ellenőrzött tömör alakok, hogy ne kelljen körönként újra);
  `koino.js` `koinonOsszegzesekFelvetele` (az őrjárat háztartása és a `koinon` parancs hívja; körönként legfeljebb 16): a tárban lévő
  `KoinonOsszegzes`-t önmagából ellenőrzi, az általános javaslatot a tárba menti, a részek döntését a jegyzékbe; `ellenorzottOsszegzesek` (EGY
  út a parancssornak és a lapnak — D95/1) onnan adja a döntésnek, ott, ahol a rész szeletét nem tartom egészében (ha több érvényes
  van, a legkisebb azonosítójú — KO8 (A)); a tömörítés megtartja a megmentett általános javaslatot. Így a darab tartójánál: elfogadva → a koinon
  pontja (①) → az általános egyezmény ott áll a képében, a helye nélkül is. ⛔ **Lelet (a parancssori próba első futása):** a tartó a
  HELYET ismerte (a legfelső szintű gondolat születését a gyökér-darabja hozta), csak a pontjait nem — a KO10 első alakja („ha a
  helyet sem ismeri”) itt nem fogott, és a szabály az állásfoglalást mégis hamis kivételnek olvasta. ⭐ **A KO10 (A) végleges alakja**
  (`szabalyok.js`): a „nincs pontja ezen az ágon” csak HÉZAGTALANUL ismert láncról állítható — ha a szerző láncát hézagosan látjuk
  (a pont-eseménye a hely szeletében maradt), „nem ellenőrizhető” (számít, jelölve — D19); ugyanaz a mérce, mint a keret-szabályé
  (`folytonos`). Ha a helyet sem ismerjük, szintén. Ez a szigorú (b) régi esetét is megoldja (aki a helyet tartja, de a mélyebb ágat
  nem). A parancssor a művelet nevét magyarul írja (a nyers „Allaspont” helyett „Álláspont”). Próba: +1 `egyezmenyProba` (a KO10 három
  esete: ismeretlen hely, hézagos lánc, hézagtalan lánc), +1 parancssor (a szigorú vendég a `koinon` után a képében látja az általános
  egyezményt, a hatályával), 4 rontás mind bukik. ⏭️ ③e a kézikönyv a darabokba, ③f az `r` a születésben, ④ a fenntartó kör.
- **2026-11-22** — ✅ **A ③e kész: a kézikönyv a koinon darabjaiban** (KO5 (B), KO9 (A); a terv a 9. szakaszban). `esemeny.js`
  `koinonHelyei` (EGY helyen: melyik koinon-darabba esik egy esemény — a koinon eseményénél az általános egyezménye, a kézikönyv-eseménynél
  a bejegyzése NEVE, több névnél mindegyiké), és a kézikönyv-esemény a koinon kulcsához jelentődik be (a gyökér-szelet helyett);
  `szeletEgyeztetes.js` (a darab halmaza és a fogadó szűrője), `koino.js` (a tartás, a tömörítés, a csak küldő út) ugyanezt kérdezi. ⛔
  **Építés közbeni lelet:** a terv a vállalásba tette volna a darabom bejegyzéseit — de az 116 külön szeletet adott volna a cserének
  (minden körben 116 szelettel több egyeztetés), pedig az eseményeiket a koinon-darab már hordja. Ezért a vállalás a kézikönyvet nem
  tartja (`vallalas.js`), csak a lap „tartott” jele kapja meg a darabom bejegyzéseit (`tartottSzeleteim` → `kezikonyvBejegyzeseim`: a
  program alap-tartalmának nevei és az eseményekben látott nevek, a darabomra szűrve). A nem a darabomba eső bejegyzésnél a buborék és a
  Részletes adatok a bejegyzés koinon-DARABJÁT kéri (abban a szavazatok is ott vannak — a bejegyzés saját szeletében nem), a megjegyzés
  kimondja (`kezikonyvMegjegyzes`), és a buborék csendben újrakérdez (4 mp-től egyre ritkábban, bezáráskor leáll). A `vallalas` parancs
  sora: „… · N kézikönyv-bejegyzés, M kézikönyv-esemény”. Kis koinoban (40 ismert tag alatt) egy darab van: minden készülék mindet tartja,
  a viselkedés nem változik. Próba: +2 `koinonDarabProba` (a darab halmaza a név szerint — a két-nevű esemény mindkét darabban; a
  kézikönyv a cserében — a javaslat-szeletű döntés-esemény is a neve szerint), 2 `kezikonyvProba` az új szabályra, +1 parancssor (két
  ismert tag és r = 1: két darab — a vállalás a bejegyzések egy részét tartja, a kívüli buboréka és Részletes adatai a darabot kéri), +1
  `magyarazatProba` (fej nélküli Chrome: a buborék megjegyzése, újrakérdezés, bezárás után leáll); 10 rontás mind bukik. ⏭️ ③f az `r` a
  születésben (KO4), ④ a fenntartó kör (a darab hirdetése — addig a darab kérelme az ismert társakhoz megy).
- **2026-11-26** — ✅ **A ③f kész: a példányszám (`r`) a koino születésében** (KO4 (A); Csaba: „Igen, jöhet a ③f”). `koinoSzabalyok.js`:
  `koinonPeldany` az `ALAP_SZABALYOK`-ban (20 — a mező nélküli, a ③f előtti születés így pontosan azt kapja, amivel a program addig
  számolt; a „mai értékek soha nem változnak” elve érintetlen: új kulcs, nem új érték) és a kapu határai között (1 – 1 000 000: legalább
  egy tartó; a felső határ csak a szemét ellen — ennyinél 2 millió tag alatt egy darab van). Az új születésbe a `teljesSzabalyok` kiírja,
  a gyermek a szülőétől örökli (a meg nem adottat), a `koino` parancs `koinonPeldany=N`-nel fogadja, a szabályok sora kimondja, a lap
  koino-verzió ablaka „A koinon őrzői darabonként” mezővel mutatja. `cimjegyzek.js` `KOINON_PELDANY` = az alapérték innen (egy
  forrás). `koino.js` `koinonMelysegem`: az `r` a koino szabályaiból (a még meg nem érkezett születésnél az alapérték — a születés
  megérkezése az eseményszámmal a gyorsítótárat is frissíti); a `vallalas` sora a koino `r`-jét mondja. ⛔ A ③c–③e próbák környezeti
  kapcsolója (`KOINO_KOINON_PELDANY`) megszűnt — a ③e parancssori próbája most a születésbe írja (`koinonPeldany=1`): amíg A csak magát
  ismeri, egy darab; B belépése után kettő (a valódi úton). A kézikönyv „koinon” fogalma kimondja (alapból 20, a gyermek örökli). ⚠️ Egy
  ③f előtti program az új kulcsot ismeretlen szabálynak látja, és az új születést (a koino-verzió kártyájába ágyazottat is) elveti — a
  frissítéséig abba a koinoba nem jut be; ugyanígy járt a D129 előtti program a `kezikonyv` szabállyal. A régi (mező nélküli) születésű
  koinokat ez nem érinti. Próba: +1 `esemenyProba` (az alapérték, a kiírás, a felülírás, a régi alak, a kapu hat
  esete), a D118/2 (①b) parancssori próbája (a születés viszi, a sor kimondja), a D118 (②a) gyermek-próba (örököl), a ③e próba a
  születésből; 6 rontás mind bukik (8 ellenőrzésben). ⏭️ ④ a fenntartó kör (a darab hirdetése és a tartóinak megszámlálása), ⑤ a terep.
- **2026-11-26** — a ④ terve (10. szakasz; Csaba: „Igen, jöhet a ④”). ⛔ Két lelet: a koinon darabját ma senki nem hirdeti (a kérelem csak
  az ismert társaimhoz jut), és az ismert tagok becslése az elment tagokat is számolja — a darabok élő tartói az idővel fogynak, és ezt ma
  semmi nem látja. Egy órás pillanatkép a tartókról nem dönthet (30%-os elérhetőségnél a 13 és a 10 tartós darab alig különbözik): hosszabb
  ablak kell. ⏸️ **KO11** (mit hirdet a tartó) és **KO12** (mit tesz, ha kevés tartót lát) Csabánál; a KO12 (A)-nál a küszöb a 96. mérésből.
- **2026-11-26** — ✅ **Csaba: „Igen, mindkettő (A)”** — **KO11 (A)**: csak a saját darabját hirdeti; **KO12 (A)**: eggyel sekélyebbre lép
  (a fejlesztési terv D130 10–11. pontja). ⏭️ A 96. mérés (a küszöb, az ablak, a visszalépés), utána az építés (④a–④d).
- **2026-11-26** — ⛔ **a 96. mérés** (`meres/koinonFenntartoMeres.js`): a látott hirdetők száma a számláló elérhetőségét méri, nem a
  tartókét — egy küszöb rajta egészséges koinoban is a készülékek többségét segítésbe küldené; csak a sokat fent lévő lát megbízhatóan, és
  az elment tagok gondját nem a szomszéd, hanem az élő tagokból számolt mélység oldaná meg (a 10. szakasz vége). ⏸️ **KO13** Csabánál.
- **2026-11-26** — ⭐ **Csaba elképzelése a KO13 helyett** (a 10. szakasz vége): a kézikönyvet mindenki tartja (a KO5 vissza (A)-ra), az
  általános egyezmények egészben, mindig T tartó ONLINE, ha kevesebb, egy új készülék lesz tartó; nem vándorol folyton (aki visszajön,
  marad); az új teher a legkevesebbet őrzőhöz. ✅ **A 97. mérés** (`meres/koinonOnlineMeres.js`, Csaba: „Igen, mérd meg”): működik — egyik
  mintán sem volt kosár online tartó nélkül, a tartók száma magától áll be (67–289 kosaranként), a teher 7–34 MB; a „mindenki közül a
  legkevesebbet őrző” szó szerint torlódik (30–144-szeres), 10 jelölt közül a legkevesebbet őrző teljesíti a szándékot (1,2–1,9-szeres).
  A KO12 (A) helyett a pótlás (a ④ új terve). ⏸️ **KO14** (a célszám) és **KO15** (ki legyen az új tartó) Csabánál.
- **2026-11-26** — ✅ **Csaba: „Igen, mindkettő (A)”** — **KO14 (A)**: T = 20 online (ugyanaz, mint az `r`); **KO15 (A)**: 10 jelölt
  közül a legkevesebbet őrző. ⭐ **A ④c átvizsgálása és a 98. mérés** (a 11. szakasz): a sorsolás (1/n) nem árt; a DHT késése a látott
  számot növeli (a rosszabb esetben ~20%-kal kevesebb tartó, de egy sincs online soha); ⛔ a kötések nem jó jelölt-forrás (12–98%-ban
  nincs jelölt), ⭐ a DHT-minta igen. A jelöltek a nyitó jelből (a tartott kosarak listája — úgyis kell), a felkérés a jelölt három
  ellenőrzésével, a hamisítás négy fajtája (egyik sem vesz el tartót), a mélység-váltás második pillantása, a keret. ⏸️ **KO16**
  (honnan a jelöltek) és **KO17** (a látott cél) Csabánál.
- **2026-11-26** — ✅ **Csaba: „Igen, mindkettő (A)”** — **KO16 (A)**: a jelöltek a DHT-ről; **KO17 (A)**: a látott cél 25 (1,25× a
  `koinonPeldany`-ra). ⏭️ Az építés: ④a → ④b → ④c → ④d.
- **2026-11-26** — ✅ **④a: a kosár a DHT-n** (a 11. szakasz terve, 1. pont): a tartó a kosarát a darab-kulcs `szelet` témáján hirdeti
  (a 0. mélységen nem), a kérő a darab és a szülője témáján jelentkezik és keres (a gyermekekén nem — a fél válasz miatt). Három próba
  (két tiszta a `koinonDarabProba`-ban, egy a parancssoron egy hamis DHT-vel: a társ nélküli kérő a szülő-kosár témáján megtalálja a
  tartót), mindkét rontásra bukik. ⏭️ ④b a számlálás.
- **2026-11-26** — ✅ **④b: a kosár látott tartói** (Csaba: „Igen, jöhet a ④b”; a 11. szakasz terve, 2. pont): a címjegyzék-kör a
  hirdetés saját keresésének találatából számol (többlet-forgalom nélkül), címenként egyszer, a saját címeim nélkül, egyszer magamat; a
  látott cél (25 — r = 20-nál) alatt a szülő-kosárra is ránéz; a szám a helyi jegyzékbe, a naplóba, a `cimjegyzek hirdet`-be és a
  `vallalas`-ba. Három próba (két tiszta, egy a parancssoron: hamis DHT idegen címekkel, négy ismert tag, és az őrjárat naplója),
  mindhárom rontásra (a port is számít; nincs második pillantás; a saját címem is számít) bukik. ⏭️ ④c a pótlás.
- **2026-11-27** — ✅ **④c1: a segítő szerepek** (Csaba: „Igen, jöhet a ④c”; a ④c négy részlépésre bontva — a 11. szakasz terve, 3.
  pont): a helyi jegyzék, a `koinon kosarak | segit | lead`, a nyitó jel `knk` mezője, a közös kosarak bármely párból, a tömörítés
  megtartja, a hirdetés és a számlálás a segítőkre is. Négy próba (három a `koinonDarabProba`-ban: a jel, a közös kosarak, a valódi
  csere; egy a parancssoron). ⚠️ A parancssori próba első két alakja két rontás mellett is átment — a szerző a saját eseményeit a csak
  küldő úton annak is odaadja, aki a kosarat tartja, és egy friss tag az első cseréjén a 0. mélységen mindent felvesz; a végleges
  alakban (előbb mindenki megismeri egymást, az egyezmény utána születik, és a vendég nem a szerzővel cserél) mindhárom rontásra
  (a csere nem kapja meg a segítőket; a tömörítés csak a saját darabot tartja; a jel nem viszi) bukik. ⏭️ ④c2 a felkérés.
- **2026-11-27** — ✅ **④c2: a felkérés** (Csaba: „Igen, jöhet a ④c2”): a `felkeres` kérelem, a jelölt gyors ellenőrzése a csere
  közben és a hiány saját megnézése a címjegyzék-körében (magát nem számolva), óránként egy új szerep, a vállalt kosár elkérése, a
  keret és a leadás fölötte; kézzel `koinon felker | felkeresek | keret`. Három próba (két tiszta, egy a parancssoron egy hamis DHT-vel:
  már tartja, nem a mélységén, nincs hiány, vállalja, vár az ütem miatt, a keret betelt), mindhárom rontásra (nem nézi a hiányt; nincs
  ütem; a gyors ellenőrzés nem nézi a már tartottat) bukik. ⏭️ ④c3 a pótlás.
- **2026-11-27** — ✅ **④c3: a pótlás** (Csaba: „Igen, jöhet a ④c3”): a sorsolás (kosaranként óránként 1/n), a minta egy véletlen
  gyökér-darab hirdetőiből (KO16 (A)), a kérdezés (próba-felkérés legfeljebb 10 jelöltnek — függő kérelem, közvetlen kopogással és a
  minta párján), a jelölt terhe a válasz előtti nyitó jeléből, és az igazi felkérés a legkevesebbet őrzőnek (KO15 (A) — csak a pontos
  címére); `koinon-potlas.json`, `koinon potol`. Négy próba (három tiszta a `koinonDarabProba`-ban: a sorsolás, a minta és a döntés; a
  teher és a választás; a kérdezés jele és a nyilvántartás — egy a parancssoron: egy hamis DHT gyökér-darab témáján két jelölt-postaláda,
  B terhe 75%, C-é 50% → az őrjárat magától kisorsolja, mindkettőt megkérdezi, C-t kéri fel, B nem jegyez fel semmit, C vállalja).
  Mind a 11 rontásra (7 a tiszta próbákon: a sorsolás 1/2; a saját cím IP szerint; a döntés a kis mintán is 10-re vár; a `kerdes`
  elvész; az igazi felkérés az azonos IP-re is; a teher a `knk`-t nem nézi; a „már tartja” is választható — 4 a parancssorin: a
  legtöbbet őrző; a jelölt a kérdezést feljegyzi; a saját címem nem marad ki; a vonal nem jegyzi meg a nyitó jelet) bukik. ⚠️ A
  kopogtató-vihar: a kérdezés legfeljebb 10 választ gyűjt, de a minta párján a többi hirdető még 30 percig kopog (a csere a
  kiszolgálási keret alatt — D109) — a ④d méri. ⏭️ ④c4 a mélység változása (⏸️ KO18, előtte mérés), ④d a próba.
- **2026-11-27** — ⭐ **a 99. mérés: a mélység változása** (Csaba: „Igen, mérd meg”; a 12. szakasz): egy növekvő koino (640 → ~10 240
  tag, négy kettéválás) négy szabállyal a kosár másik felére. (A) mindent megtart: gödör nincs, de a teher a koinóval nő, és a jel
  határa vaktában vág; (B) a fele marad: minden kettéválás után gödör (19–80%); (C) átadja: a (B) terhével, kisebb gödörrel. ⭐ A lelet:
  a gödör láthatóság, nem adathiány — az átmenetben a durvább szerepek a nagyszülő szintjére kerülnek, ahol senki nem keres; a nagyszülő
  témáján is keresve eltűnik. ⏸️ **KO18** (a másik fél) és **KO19** (az átmenet hídja) Csabánál.
- **2026-11-27** — ✅ **Csaba: „Igen, KO18 (C), KO19 (A)”**, és ✅ **④c4: a kettéválás** (a 12. szakasz terve): az örökölt fél (csak ahol
  van eseményem, egy szint lépésnél; a szerep finomodik), az átadás 12 egymás utáni ellenőrzés után, a nagyszülő a kérő és a
  számláló kulcsai közt. Három próba (kettő tiszta — és a ④a kulcs-próbája a nagyszülővel —, egy a parancssoron: egy valódi
  kettéválás, az átadás egy hamis DHT-n, a kérő és a számláló a nagyszülőn). Mind a 11 rontásra bukik. ⏭️ ④d a próba.
- **2026-11-27** — a ④d átvizsgálása (a 13. szakasz: három hiány a lánc kódjában — a felkérés 20 percet vár, a segítő adat nélkül
  hirdet, üres kosarat is pótol —, és egy eltérés a 11. szakasz 5. pontjától: a kopogtató út azonnal); a ④d három részlépésre bontva.
  ✅ **④d1: a teljes kör** valódi őrjáratokkal (egy hamis DHT-n: üres kosárra nincs pótlás; egyezménnyel a tartó kisorsolja, megkérdezi a
  két jelöltet, a választott azonnal vállal, a kosarat letölti, és csak adattal hirdeti; a másik kézi szerepe adat nélkül „még nem”
  hirdetett) — az 1–3. pont javításával; a ④c3 és a ④c4 próbája egy közös segéddel (`egyezmenyKosarba`) tesz eseményt a kosárba.
  ⏭️ ④d2 a hamisítások.
- **2026-11-28** — ✅ **④d2: a hamisítások** (Csaba: „Igen, jöhet a ④d2”): három parancssori próba, kód-változás nélkül — a hamis
  hirdető (egy cím sok porton egynek számít; elég különböző cím elnyomja a pótlást; nélkülük elindul), a hamis felkérő (legfeljebb 4
  függő felkérés; nincs hiány — nem vállal; a határ felszabadul), a megtelt jelölt (a kérdezésre nemet mond, a vállaló kapja).
  Mind az 5 rontásra bukik (a port is számít; a pótlás nem nézi a látott számot; nincs határ a függő felkérésekre; a választás az
  elutasítókat is nézi; a jelölt nem nézi a keretét). ⏭️ ④d3 a kopogtató-vihar.
- **2026-11-28** — ✅ **④d3: a kopogtató-vihar** (Csaba: „Igen, jöhet a ④d3”): mérve — a ④c3 alakjával négy, közvetlenül felelő jelölt
  is mind kérőt látott a minta párján (30 percig kopogna), és egy kis koinoban minden pótló jelentkezik (a vihar szorzódik); javítva —
  a minta párja csak 3 közvetlen kör után, ha kevés jelölt felelt. Két próba (egy tiszta: a döntés; egy a parancssoron: a közvetlen elég
  → senki nem lát kérőt; a közvetlen kevés → a párján jelentkezik, a jelöltek bekopognak, a pótlás eldől). Mind a 4 rontásra bukik (a
  körök nélkül; a felelők nélkül; a kopogtató út azonnal — a ④c3 alakja; a kopogtató út soha). ⏭️ a teljes próbasor (a ④ vége).
- **2026-11-28** — ✅ **a teljes próbasor — a ④ vége:** 1598/1598 zöld + a 2 ismert hiba (a D124 két „valódi régi program” próbája, más
  koino-család), 53 perc; a terhelés alatt szeszélyes próbák most mind zöldek. **A D130 ④ (a koinon fenntartó köre) KÉSZ.** ⏭️ a
  kézikönyv mindenkinél (KO5 (A) — a ③e egy része visszafordul), majd a ⑤ terep.
- **2026-11-28** — ✅ **Csaba: „Igen, maradjon (B)”** — a kérdése: *„lehet hogy egyszerübb lenne, a kézikönyvet is, úgy tárólni, mint az
  általános egyezményeket?”*. A KO5 (B) marad (a kézikönyv a kosarakban, mint az általános egyezmények — ma is így működik, a ④ rá is
  vonatkozik); a nov. 26-i „a kézikönyvet mindenki tartja” visszavonva, a ③e nem fordul vissza (a 10. szakasz 1. pontja). Kód nem
  változott. ⏭️ a ⑤ terep.
- **2026-11-28** — a ⑤ terep előkészítése (a 14. szakasz, kód előtt): mit kell mérni (a valódi elérhetőség, a DHT késése, a közvetlen
  arány és a kopogtató út terhe, a pótlás a valóságban), mi hiányzik (az őrjárat naplója felülíródik és dátum nélküli; a jegyzékek csak
  a legutolsót őrzik; a fejlesztési koinoban r = 20 — a ④ ott nem dolgozik), a terv (⑤a a műszerek, ⑤b a terep, ⑤c az elemzés).
  ⚠️ Javítva: az indítók 1 percenként futtatják az őrjáratot — a ④d3 számai (a közvetlen próba ~3 perc, a vihar hirdetőnként ~30 csere
  30 perc alatt) a 13. szakaszban és a `cimjegyzek.js` kommentjében. ⏸️ **KO20** (melyik koino) és **KO21** (mely készülékek, meddig)
  Csabánál.
- **2026-11-28** — ✅ **Csaba: „Igen, mindkettő (A)”** — KO20 (A) új terep-koino `koinonPeldany=1`, KO21 (A) a laptop és a telefon
  mobilneten, egy hétig. ✅ **⑤a: a műszerek** (a 14. szakasz): a fent-szakaszok, a számlálás és a pótlás naplója (lenyomatolt
  címekkel), a `terep [be|ki|kivisz]` parancs, a `meres/terepElemzes.js`. Öt próba (négy tiszta a `meres/terepProba.js`-ben — a
  lenyomat, a fent-szakaszok, a napló, a terep-elemzés egy kitalált két-készülékes terepen —, egy a parancssoron: kikapcsolva semmi;
  bekapcsolva a fent-szakasz, a számlálás és a pótlás; az idegen cím csak lenyomatként, nyers IP sehol; a `ki` után semmi; az elemző
  beolvassa). Mind a 11 rontásra bukik (8 a tiszta próbákon, 3 a parancssorin: a kapcsoló nélkül; nyers cím a fájlban — ott a napló alak-őre is kiszűri: csak 12 jeles lenyomat megy át, kettős védelem —; a számlálás nem kerül a naplóba). ⏭️ ⑤b a terep (a lépéseit a futtatás előtt együtt).
- **2026-11-28** — ✅ **Csaba: „Igen, írd össze”** — a ⑤b lépései: [`terep_koinon.md`](terep_koinon.md) (a 14. szakasz vége: külön
  adat-mappa és portok mindkét készüléken, a laptopon külön letöltött program, a telefon külön tagként, a belépés a közös wifin, utána
  mobilnet). A laptopos rész egy próba-mappában lefuttatva (a létrehozó a születéssel tag; a 8 általános egyezmény és a tömör alakjaik
  rendben; a meghívó portja csak futó őrjárattal jó). ⏭️ ⑤b — Csaba futtatja, egy hétig.
- **2026-11-28** — ✅ **Csaba: „a fejlesztési, koinot, nem tudjuk mutáltatni?” → „Igen, így”** — a ⑤b lépései átírva
  ([`terep_koinon.md`](terep_koinon.md) — a 14. szakasz vége): a terep a fejlesztési koino gyermeke, a menükből (a „🧬 Új
  koino-verzió” űrlapján 1 őrző és 60/60 mp; a meghívó a térben; a telefon a lapján csatlakozik, `terep` becenévvel). A teljes út egy
  próba-mappában lefuttatva, három álkészülékkel. ⛔ Lelet, javítva: a tömör alak kiadója és a `koinon` számlálása nem a születés
  küszöbeivel ellenőrzött — egy saját döntési idővel született koino soha nem adott ki tömör alakot (`koinonEllenorzesKuszobei` — egy
  forrás; új parancssori próba, két rontással). ⏸️ Lelet, nyitva: a bekapcsolódó tag a többieknél az átmeneti tárban — a mélység
  tagszáma nem számolja (a ⑤c-hez). ⏭️ ⑤b — Csaba futtatja, egy hétig.
- **2026-11-29** — 🚧 **a ⑤b terep elindult** (~01:36; a Terep a menüből — 14. szakasz vége). ⛔ **KO21 módosítva (Csaba):** a telefonon
  nincs mobilnet → közös wifin; *„inkább haladjunk, és majd ki lessz mondva, hogy élesbe nem tudtunk mindent letesztelni”* — a
  terep teljesen az elérhetőséget és a pótlást méri, részben a DHT késését és a közvetlen kopogást; a sok tartós, több hálózatos,
  NAT mögötti eset élesben nem tesztelt (kimondva). ⏸️ Lelet: a lap a megszakadt meghívót „nem ép”-nek mondja — ✅ javítva
  (2026-11-29, `js/csere/meghivo.js`): a beolvasó a szóköz mellett a láthatatlan jeleket (nulla szélességű szóköz, feltételes kötőjel)
  is kihagyja, és a csonka meghívó hibája: „a meghívó csonka — az eleje ép, a vége hiányzik …: másold ki újra az egészet; a teljes
  telepítő sor is beilleszthető”. Próba a `meghivoProba.js`-ben, két rontással; a mag nem változott.
- **2026-11-29** — a laptop három folyamata (01:50 óta) egy RÖGZÍTETT MÁSOLATBÓL fut (`C:\Users\Csabika\koino-terep`, `dc51a00`, ugyanaz a
  program, mint a telefoné), hogy a `C:\koino`-ban a héten fejleszthessünk (Csaba: „Igen, tedd át”). ⛔ Lelet: egy friss windowsos klón
  (`core.autocrlf=true`) a `windows/koino.cmd`-t CRLF-fel írta ki → más programnév — a kód-csomag `SZOVEGES` mintájában nincs `.cmd`;
  ✅ javítva (2026-11-29, a `C:\koino`-ban — a terep másolatát nem érinti): a `.cmd` és a `.bat` a `SZOVEGES` közé (a `KODNAK_VALO` a 91.
  mérés óta tudta — a két lista egyetlen eltérése); próba a `koinoVerzioProba.js`-ben (a windowsos CRLF-es kiírás ugyanazt a nevet
  adja), egy rontással; a mag nem változott (a `kodCsomag.js` nem része).
- **2026-11-29** (éjjel) — ⭐ **a DHT-zaj lelete** (a 14. szakasz vége): a Terep kosarainak témáin a saját címünk mellett körönként
  más IDEGEN cím jelenik meg, és tartónak számít („2 tartó látszik” = a számláló + egy zaj-cím) — a KO17 ráhagyása mellett egy másik
  túlszámolás; a ⑤c méri, utána KO-kérdés. ✅ Két kis javítás a `C:\koino`-ban (a terep másolatát nem érinti): a kód-csomag `.cmd`
  sorvége, a meghívó csonka és láthatatlan jellel megtört alakja. ⭐ Új átvizsgálás: [`koino_verzio_atvizsgalas.md`](koino_verzio_atvizsgalas.md)
  (KV1–KV7 — a bekapcsolódás, a független új koino, a programváltozat; benne a tagszám-lelet: KV3).
- **2026-11-29** (hajnal) — a D131 (minden koino zárt) megépítésekor a ④c1 parancssori próbája bukott, mert a két tag most valódi
  tag. Kibontva, nem programhiba: (1) a P ↔ Q cserén mindkettő függő kérelmet vesz fel a másik belépésére (D121 MH7 (A)), és egy
  `csere` futás egy munka a társsal (D92/1) — a T-csere a kérelmet vitte; (2) ha mindkettő kér, az ütközésben (⑦) az időzítés dönti el,
  melyiké megy elöl. A próba most a függő lista kiürüléséig cserél (5/5 zöld, a három rontás bukik). ⭐ **Mellékesen:** a fő ágon a
  szerző a két tagot csak az átmeneti tárban tartotta (KV3), így 1 tagot látott — a 0. mélységen az egész koinont tartotta, és a próba
  ezért ment át. Most 3 tagot lát (1. mélység), így a ③c „⚠️ próba nélkül” pontja — a `koino.js` csak küldő ágának koinon-kulcsa — a
  futások egy részében (amikor a szerző saját darabja nem az egyezményé) már próbán van; a determinisztikus próbája ⏭️ nyitva.
- **2026-12-06** — ✅ **a terep lezárva** (Csaba: „Lezárjuk most”): a kivitel mindhárom tagságban, a laptopon a műszerek ki és a három
  folyamat leállítva (a telefonon Csabáé). ⭐ **A ⑤c — a 100. mérés** (15. szakasz): a számlálás két hibája (az egy címen lévő tartók
  láthatatlanok, a DHT zaja beszámít), a KO17 nem mérhető (a ráhagyás marad), a kopogtató út terhe elhanyagolható; a 97–99.
  újrafuttatása a javítás utánra. ⏸️ **KO22** (hogyan számoljon a fenntartó kör) Csabánál.
- **2026-12-06** — ✅ **Csaba: „KO22: (A)”** — csak a felelő tartó számít, készülék szerint. Az építés terve: 15. szakasz (8 pont, kód
  előtt).
- **2026-12-06** — ✅ **a KO22 megépítve** (Csaba: „Igen, kezdd”) — 15. szakasz. A témakör próbái zöldek (a koinon-darabok 29, a terep 5,
  a kérelmek 50, a parancssor D130-as próbái 18 — köztük az új); a mag nem változott. A teljes sor mind zöld: 1656 + 2 ismert (65 perc).
- **2026-12-06** — ✅ **a 101. mérés: a 97–99. újra a terep alakjával** (Csaba: „Igen, jöhet”): a „mindig” gép blokkosan kiesve (90%,
  17 óra; a terep szerint 65%, 21 óra) — a megállapítások állnak (soha nincs kosár online tartó nélkül, kosár nem vész el); a régi,
  óránként független minta a cél alatti órákra pesszimista volt (12,8 → 1,0%); 65%-nál több tartó és ~1,5× teher; a legnagyobb
  egyéni teher nő (≤ ~184 MB a 256 MB-os keret alatt). A ⑤c ezzel lezárult; új KO-kérdés nem kell.
