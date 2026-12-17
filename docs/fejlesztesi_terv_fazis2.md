# koino — Fázis 2 fejlesztési terv (P2P)

*Létrehozva: 2026. 07. 16. — a vízió-vita ([vizio_kritikak.md](vizio_kritikak.md))
eredményeként. Élő dokumentum: a vitában meghozott döntések ide folynak át tervezési
döntésként, a nyitott kérdések itt válnak tervezési feladattá.*

## A két fázis

- **Fázis 1 — központi szerveres koino** (a jelenlegi koino_1.1: Node/Express/MongoDB,
  vanilla JS frontend). Célja: a döntéshozatali mechanika (gondolat → szerkesztési javaslat →
  szavazás → szerkesztési egyezmény; tudatpont; küszöbértékek; bizonyossági mutató) kifejlesztése és
  élesben bizonyítása az első közösséggel. Fejlesztését a
  [fejlesztesi_terv.md](fejlesztesi_terv.md) vezeti.
- **Fázis 2 — P2P koino**: elosztott, központi szereplő nélküli működés. A koino
  „különálló entitássá" válása — de a vita tanulsága szerint ez NEM „kész technológiák
  ráépítése", hanem a projekt legnehezebb szakasza, saját tervezéssel.

A Fázis 1 alatt a koino önképe: **hitelesített szándék-jelző** — ellenőrzött-ember,
egy-ember-egy-hang, átlátható folyamat; azt mutatja meg, „a részt vevők hitelesített
szándékát", nem „a társadalmi többség döntését". A közvetlen döntésbe-kötöttség
(pl. a saját forráskódjára hatás) a Fázis 2 kérdése.

---

## TERVEZÉSI ALAPELV: egyszerű és változtatható > összetett és teljes (2026-08-25, Csaba)

> „A koinoban az a jó, hogy nem kell az első verziónak tökéletesnek lennie, mert tud
> fejlődni, sokszorozódni." — Csaba

Ez nem megjegyzés, hanem **alapelv, ami újra és újra dönt helyettünk.** A tervezés során
többször kísértett, hogy egy ritka támadás miatt építsünk be még egy védelmi réteget — és
minden ilyen réteg terheli a becsületes többséget.

A **D12/D13** gyakorlati hozadéka épp az, hogy nem kell: ami hiányzik, azt egy későbbi
verzió pótolja, és ha vita van róla, **kétfelé válik, és mindkettő kipróbálja**.

**Gyakorlati szabály:** ami ritka és nem végzetes, azt **felírjuk, de nem építjük meg.**
*(Így járt a „csendes halál" foltja a D18/5-ben, és így az elhalványulás elvetése is.)*

---

## HOL TARTUNK — a Fázis 2 tervezés állapota (2026-08-28)

> ### 🧭 A SORREND KÜLÖN DOKUMENTUMBAN ÉL (2026-08-31): [`utiterv.md`](utiterv.md)
>
> *Ez a dokumentum a **döntések** helye, a szakasz-tervek a **részleteké**, a
> [`skalazas_terv.md`](skalazas_terv.md) a **szerkezeté**. Ami eddig hiányzott: **a sorrend.***
>
> **Az újratervezés négy kiváltó oka:** a két réteg (DAG / kereső) · az entitás-központúság ·
> az **S1 mérés** (a fal a **beírásnál** van, és **500 e-embernél**, nem a milliónál) · és a
> ⛔ **kilencedik szabály** (*a skálázhatóság szempontjából az első verziónak is késznek kell
> lennie*).
>
> **A szakaszok újrarendezve:** 1. A helyi modell ✅ · 2. **A szállítás** ✅ *(átnevezve —
> a munka valójában erről szólt, és elkészült)* · **3. A SZERKEZET** ✅ *(kész 2026-09-03)* ·
> **4. AZ IDENTITÁS** ✅ *(kész 2026-09-06 — [`szakasz4_terv.md`](szakasz4_terv.md))* ·
> 🚧 **5. A FELÜLET** *(a gerince kész — [`szakasz5_terv.md`](szakasz5_terv.md); a friss
> állomás mindig az [`utiterv.md`](utiterv.md) „HOL TARTUNK" blokkjában áll)* · 6. A kereső-réteg *(elhagyható)* · 7. A pénz
> *(⚠️ a **D66** szerint a költözés pénz-szabályát EZZEL EGYÜTT kell megtervezni)*.
>
> ⚠️ **Ami látszólag ellentmond a D17-nek** (*„az identitás-réteg a gerinc, elsőként kell
> állnia"*): az identitás **a bizalom** gerince, nem a **programé**. Az azonosság maga is
> aláírt eseményekből áll, amiket a tár tárol és a csere továbbít — a hordozó tehát **az
> identitás ALATT van**. A D17 helyes olvasata: az identitásnak azelőtt kell állnia, hogy
> **bármi a bizalomra épülne** (valódi szavazás, pénz) — nem az esemény-hordozó előtt.
>
> ⭐ **És az első valódi használat nem a végén van:** a **D18/0** szerint kis közösségben
> *„nem kell rendszer — tudod, ki valódi, mert ismered"*. Tehát a **Szakasz 3 + egy minimális
> felület** után **egy család vagy egy osztály élesben használhatja** — helyes, milliárdos
> szerkezettel, csak kevesebb emberrel. Ez pontosan a D22 mondata, nem kivétel alóla.

> ### 📐 ÖTÖDIK FORDULAT (2026-08-31): KÉT RÉTEG — A DAG ÉS A KERESŐ
>
> **Terv: [`skalazas_terv.md`](skalazas_terv.md).** Csaba megfogalmazásában az irány:
>
> > **A DAG a hitelességé és offline is működik; a kereső-réteg a megtalálhatóságé és
> > hálózatot kíván. Ez két külön probléma, és jó, hogy külön is marad.**
>
> | | **I. A DAG-réteg** | **II. A kereső-réteg** |
> |---|---|---|
> | Mire válaszol | *mi történt, milyen sorrendben?* | *hol van, amit keresek?* |
> | Eszköz | aláírt események, lánc + kereszt-élek | elosztott, replikált mutató |
> | Offline megy? | ✅ **igen, és muszáj** | ❌ nem |
> | Elhagyható? | ❌ **soha** — ez maga a koino | ✅ **igen** (2. szabály) |
>
> ⭐ **A határvonal, ami ebből következik:** *ami DÖNT valamiről, az soha ne kívánjon élő
> lekérdezést; csak a MEGTALÁLÁS kívánhat.* A két réteg összekeverése volt a terv két
> korábbi változatának a bukása.
>
> ⭐⭐ **És egy felismerés a DAG-ról: a koino már ma is az, csak nem így hívtuk.** A
> blokklánc **teljes** sorrendet kényszerít, és ezért drága (bányászat). A **D17** viszont
> kimondta: *„e-emberenként az utolsó nyer, ezért nem kell globális sorrend"* — vagyis a
> koino **részleges rendezésre** épül, ami a DAG-ok természetes világa. **A domainből
> jutottunk oda, ahova mások a technológiából.** A `latott` mező (H7) csak kimondja, ami
> már az alakzatban benne van.
>
> *(A részletek, a nyolc hitelességi feltétel, a mérési alap, a tizenegy lépés és a kilenc
> döntést igénylő pont a tervben. Alább a levezetés, ahogy a két korábbi változat megbukott.)*

> ### 📐 A LEVEZETÉS (2026-08-31): NEM SZINKRONIZÁLUNK, HANEM BEJÁRUNK
>
> **Terv: [`skalazas_terv.md`](skalazas_terv.md)** — a milliárdos lépték szerkezete. *A cél
> eddig három helyen szerepelt (N11, D21, D22), de a koino **nagy része** — gondolat,
> tudatpont, szavazás, szerkesztési vagy általános egyezmény — sosem kapott skálázási szerkezetet.*
>
> **A terv első változata megbukott, és Csaba buktatta le:** *„az 5 percenkénti egyeztetés
> nem jó, mivel böngészés közben az összes entitásnak elérhetőnek kell lennie… és legalább
> az egyik tudatpont-tulajdonosnak elérhetőnek kell lennie."* Az első változat
> **replikációnak** tekintette a koinot; a valóságban az ember **nézelődik**, és az nem tűri
> a késleltetést. Hiába ér körbe minden esemény öt perc alatt, ha egy nem tárolt entitást
> akarok megnyitni.
>
> ⭐ **CSABA AJÁNLÁSA, AMI AZ ÚJ TERVET ADTA:** *„mi lenne, ha az entitások tárolnák a
> tudatpont-tulajdonosaik címét, amit frissítünk?"* — és ez **nem új gépezet**: a `vonal.js`
> `CIMEK` üzenete (D. lépés) ma **koino-szinten** kulcsolt címjegyzék; ez ugyanaz
> **entitás-szinten**. *Ugyanaz a gépezet, egy szinttel odébb.*
>
> ⭐⭐ **És ebből következik a legfontosabb állítás:** ha minden entitás viszi a példányai
> címeit, és felsorolja a gyerekeit, akkor **a gondolat gráfja MAGA az útvonal-gráf** — a
> koino elvezet önmagához. **A BEJÁRÁSHOZ nem kell DHT, jelzőpont, sem globális
> entitás-index.** ⚠️ *(A KERESÉSHEZ viszont kell — ez a II. réteg; korábban ezt tévesen úgy
> fogalmaztam, hogy „nem kell DHT".)*
>
> ### 📐 …ÉS A MÁSODIK BUKÁS: „ágankénti mutató"
>
> A kereséshez mutató-réteg kell (metaadat, a gondolat törzse nélkül) — mert a bejárás és a
> keresés **két különböző dolog**: a bejáráshoz tudni kell, **honnan indulj**, a kereséshez
> nem. Kiszámoltam, hogy a mutató ~100 000 főnél nem fér el egy telefonon, és ebből azt
> vezettem le, hogy **ágankénti** mutatókra kell bontani.
>
> **Csaba ezt is leszűkítettnek találta:** *„a kereső rétegnek nem egy eszközön kell rajta
> lennie, hanem elosztva, mindig a kellő mennyiségűre replikálva."* — Igaza volt: **rossz
> kérdést tettem fel.** Azt számoltam, elfér-e **egy** eszközön, holott soha nem kellett
> volna egyen lennie. ⭐ **Elosztva a kapacitás-fal nem enyhül, hanem eltűnik:** egy
> milliárdos koino teljes mutatója ~2,5 TB, 25 példányban 62,5 TB — **egymilliárd készülék
> között fejenként ~62 KB.** Kisebb, mint egy fénykép.
>
> ⚠️ **A nehézség ettől nem tűnik el, csak áthelyeződik** a kapacitásból a *megtalálásba*, a
> *fenntartásba* (a „mindig" szó egy órás ütemű karbantartó kört rejt) és az *elhallgatásba*
> (szeletelve egy nagy kapuőr helyett sok kicsi van, és a kicsi olcsóbban elfoglalható).
>
> ⭐ **CSABA HARMADIK FELVETÉSE: kiválthatná-e a bizalmi háló a DHT-t?** *„meghíváskor,
> tanúsításkor ők már tudnának is elérhetőséget cserélni."* Két kérdés van benne:
> - **A belépéskori címcsere: egyértelmű igen, és független mindentől.** Nulla plusz munka
>   (a két fél amúgy is kapcsolatban van), és megoldja a **D38 bejárati címlistáját** —
>   mindenki attól kapja az első címeit, aki beengedte. Ez pontosan a D21 bootstrap-mondata.
> - **A DHT kiváltása útvonal-szerkezetként: valódi irány, de nem egyszerűbb.** Van rá
>   szakirodalom, épp ebből az érvből (Whānau, MIT ~2010 — Sybil-ellenálló DHT a társas
>   gráfon). Megveszi a pozicionálás-védelmet (*„a darabszám hamisítható, a pozíció nem"*,
>   D18/2), de a társas gráf **nem jó útvonal-szerkezet magától**, a magánélet **romlik**
>   (ismerőseid látják a kérdéseidet), a terhelés a **hubokra torlódik**, és összeragasztja
>   az identitás-réteget a hálózati réteggel.
> - ⭐ **Ajánlás: középút** — a bizalmi háló adja a **társakat**, a szelet-kiosztás maradjon
>   **hash szerint**. És ez a döntés **ráér**: a kereső-réteg elhagyható, tehát semmit nem
>   blokkol, és **méréssel** dőljön el (D17 módszertani figyelmeztetése).
>
> ⚠️ **EGY FESZÜLÉS, AMIT KI KELL MONDANI:** minden társas-gráf alapú Sybil-védelem azon áll,
> hogy a támadó nem tud sok becsületes embert rávenni, hogy kezeskedjen érte. De a **D18/1
> szándékosan gyengévé tette a tanúsítást** (*„létező, külön ember"* — nem ajánlólevél, nem
> jár felelősséggel). Ez a belépést teszi emberségessé — de **olcsóbbá is a támadási éleket**.
> A „bizalmi háló megvéd" érv csendben **erősebb tanúsítást feltételez, mint amilyet
> választottunk.**
>
> **A tervet vivő gondolatok:** a hitelesség nyolc feltételéből **hat helyi** — a részvételi
> arány nevezője már ma is **entitás-helyi** (`javaslatSzamitas.js:176`), tehát **a tárolás
> határa egybeeshet a döntés határával**; a szelet felső korlátját pedig **a tudatpont-keret
> adja**, nem kitalált paraméter.
>
> ⚠️ **Négy dolog, ami ITT is számít:**
> 1. **A D42 az entitás-központú tárban az EGYETLEN mód a keret ellenőrzésére** — teljes
>    láncot soha nem fogunk látni.
> 2. **A hézag megszűnik jel lenni** (a más entitáson történt esemény jogosan hiányzik) →
>    ezzel a H3/H4 védelme elveszik. Javasolt javítás: **`entitasSorszam`** mező.
> 3. **A D35 megtakarítása mérettel elpárolog** *(számítás, mérendő)*: milliós koinoban a
>    globális lenyomat soha nem egyezik → minden kör visszaesik a teljes ÁLLÁS-ra.
> 4. Az `esemenyek.jsonl` **koino-szintű egyetlen fájlja** nem tartható.
>
> ⚠️ **Amit a terv NEM ígér, és nem is szabad:** hogy „minden entitás elérhető". Mérve tudjuk
> (D40/D41), hogy a készülékek nagy része nem fogadóképes — egy három-tulajdonosos alvó
> entitás elérhetetlen, és ezen semmilyen címjegyzék nem segít. A válasz a kör tágítása
> (tulajdonosok → postaládák → **bárki, aki megnézte és megtartotta**, mert az aláírás miatt
> a másolat ugyanolyan hiteles), plusz az őszinte *„jelenleg nem elérhető"* (D21 mintája).
>
> ### ✅ ÉS AMI EZUTÁN MEGOLDÓDOTT (2026-08-31 este)
>
> A tervben eredetileg **két** „nincs rá javaslatom" pont állt. **Mindkettő lezárult:**
>
> **1. A KERESÉS — Csaba döntése: elég a CÍM szerinti keresés.** *„az nem baj, elég a cím
> szerinti keresés"* — és ez **egy teljes alrendszert töröl**: ha csak a cím kell, a
> mutató-bejegyzés **teljes egészében SZÁMÍTOTT** (az entitás saját aláírt eseményeiből),
> tehát **senki nem írja, nincs mit hamisítani, és nincs mit teleszemetelni**. A javasolt
> címke-gépezet (kulcsszó-kapcsolatok, amikre tudatpontot lehet tenni) **elesett** — nem
> kell. ⭐ *Ugyanaz a mozdulat, mint a szerkesztési vagy általános egyezménynél: számítva, nem kimondva.*
> **És a szemetelés magától korlátozott:** az entitás létezéséhez tudatpont kell (D14),
> tudatpontból pedig **10 000 van, összesen** — aki csali-címekkel árasztana el, **a saját
> keretét éli fel.** Beépített ár, moderálás és pénz nélkül.
>
> **2. A TÖMEGES ENTITÁS — van technikai válasz, és nem is új gépezet.** A 4,3 GB nem
> architektúra-hiba, hanem **tízmillió aláírt szavazat**: a tömeges részvétel fizikai ára. A
> kérdés csak az, **kinek kell elvinnie** — és a **D21 szerkezete** (ujjlenyomat +
> bizonyíték) erre már megvan, egyetlen kiegészítéssel: **összegző Merkle-fa**, ahol a
> csomópont a darabszámot és az összesítést is viszi. Mindenki **~1 KB**-ot tárol (gyökér +
> a saját szavazata), a teljes halmazt csak aki vállalja — és **a tároló nem tud hazudni**.
> ⭐⭐ **Az elhallgatás ellen itt a legjobb védelmünk:** *aki kimarad, pontosan az, aki
> észreveszi* — és a kezében a bizonyíték, a saját aláírt szavazata.
>
> ⚠️ **VISSZAVONÁS:** korábban ide az volt írva, hogy a tömeges entitás miatt **a D17
> táblázata módosul**. **Téves volt.** A tömeges entitás összesítése **entitás-helyi** — nagy,
> de helyi. **A D17 érintetlen:** globális egyetértés továbbra is csak az azonossághoz és a
> pénzhez kell.
>
> ⭐ **CSABA FELVETÉSE, ami ebből nőtt ki — LÁTHATÓSÁGI KÜSZÖB:** *„a trol támadások, vagy
> illetlen gondolatok, csak akkor lesznek elérhetőek, ha legalább 2-en próbálják meg
> közzétenni."* Strukturális védelem moderálás nélkül — de ⚠️ **a mechanizmus vak: ugyanúgy
> elnyomja az egyedüli igazat mondót, ahogy a trollt**, és ha a küszöb közösségi paraméter
> lesz, egy többség feljebb tolhatja → **letagadható cenzúra**.
> **A feloldás a réteg-felosztás:** a küszöb **kizárólag a KERESŐ-RÉTEGEN** legyen, a
> **létezésen soha**. Így semmi nincs elrejtve — csak nincs felkínálva. *(A terv 5.8; döntést
> kér: SK10.)*

> ### 🧬 HATODIK FORDULAT (2026-08-31 este): A SYBIL-VÁLASZ NEM BIZONYÍTÁS, HANEM EVOLÚCIÓ
>
> *A skálázási terv záró kérdése az volt, hogy „az egész ezen áll: H2, a Sybil-védelem — és
> az nincs meg". A beszélgetés végén Csaba nem bizonyítást adott rá, hanem **másfajta
> választ**, és ez a Szakasz 3 keretét írja át.*
>
> **Két tévút, amit előbb ki kellett zárni:**
> - ❌ *„a DAG megoldja: amiből több van, az az igaz"* — **ez épp az, amit a Sybil megtör.**
>   Minden számolható dolog (csomópont, aláírás, másolat) **ingyen gyártható**; a támadó
>   tízezer kulcsa **tökéletesen szabályos** DAG-ot ír. **A DAG a FORMÁT ellenőrzi, nem a
>   NÉPESSÉGET.** Minden működő rendszer valami **szűköset** számol (energia, letét, ismert
>   tagok listája) — a koino az energiát és a pénzt szándékosan kizárja, **tehát csak az
>   ember maradt.** Ez a D17 mondata, és nincs más jelölt.
> - ❌ *„a bizalmi háló biztosítja, hogy 1 ember = 1 e-ember"* — **nem biztosítja.** A D1
>   őszinte-kommunikációs pontja ezt már ki is mondja: *„a duplikátum-kizárás nem abszolút —
>   a szabályok valószínűtlenné teszik, nem a program ellenőrzi."* A tanúsító azt állítja,
>   hogy a jelölt *„még nem regisztrált"* — de **kulcsot lehet keresni, embert nem**, mert a
>   **D6** tiltja a személyes adatot a láncon. Faluban működik; kétmilliós koinoban Anna nem
>   tudhatja, hogy Béla nem lépett-e be a munkahelyi körén át.
>
> ⭐⭐ **CSABA VÁLASZA:** *„a koino nem egy lapra tesz fel mindent, mivel több koino is
> létezhet, egyedi megoldásokkal, biztonsági paraméterekkel… a közösségek addig
> próbálkozhatnak, ameddig akarnak… és majd evolúciószerűen alakulhat ki, hogy mely
> megoldások a legjobbak."*
>
> Ez a **D13/b** („a paramétereket nem eltaláljuk, hanem szétosztjuk") — eddig **kényelmi**
> érv volt, most **biztonsági** érvvé vált. **És megváltoztatja, mit jelent a bukás:** egy
> globális rendszerben a Sybil-áttörés végzetes és végleges; koinok családjában **helyi és
> tanulságos.**
>
> **HÁROM FELTÉTEL, ami nélkül ez nem evolúció, csak sodródás:**
>
> **1. ⭐ Kell szelekciós jel — mert a bukás NÉMA.** Egy Sybil-lel elfoglalt koino nem néz ki
> elromlottnak: továbbra is aláírt eseményeket állít elő és szabályosan számol. Ha kívülről
> nem megkülönböztethető az egészségestől, a szelekciónak nincs mit szelektálnia.
> **A megoldás a D18/2-ből jön** (*a hamis csomók alakja elárulja magát*): a koino tegye
> **nyilvánossá a bizalmi hálója egészség-mutatóit** — nem az eredményeit hasonlítjuk össze,
> hanem **a hálója alakját**.
> ⭐ *Csaba: „én ezt alapból így gondoltam. Lesz majd egy térkép (tér), ahol a teljes hálózat
> látszani fog, vizuálisan is."*
>
> ✅ **ÉS A TÉRKÉP ALAKOT MUTAT, NEM RANGSORT** *(Csaba, 2026-08-31: „nem fontos a sorba
> rakás, a vizuális élmény a hálózatról elég.")* — Felmerült egy sorrend is (*„kiből mennyi
> tanúsítás ágazik"*), és jó, hogy elesett: az **darabszám**, amiről a D18/2 azt mondja, hogy
> épp **az a hamisítható**; egy nyilvános tanúsító-toplista ráadásul a D18/3 védőkorlátjába
> ütközne (*az igazolás kockázati korlátot emeljen, soha nem hangot*) — rangsorrá, majd
> státusszá válna.
> ⭐ **A térkép ereje az ALAK: szigetek, hidak, klaszterek, távolság-eloszlás.** Ezt a hamis
> csomó nem tudja utánozni — és vizuálisan sokkal beszédesebb, mint egy lista.
>
> **2. ⭐⭐ A bukás két iránya NEM szimmetrikus — ebből jön az alapértelmezés.**
>
> | | **Túl szigorú** | **Túl laza** |
> |---|---|---|
> | Hogyan bukik | nem nő | **elfoglalják** |
> | Látszik? | ✅ azonnal | ❌ **néma** |
> | Visszafordítható? | ✅ lazíts, és nő | ❌ **nem** — a hamis azonosságok eseményei beolvadnak és ott maradnak; **nincs többség, ami kiszavazhatná** |
> | Van áldozata? | nincs | **van** |
>
> > **A szabály: szigorúan indulj, és bizonyíték alapján lazíts — soha ne fordítva.**
> > *(Csaba: „egyetértek.")*
>
> **3. ⚠️ A közös belépő tér átszivárgása → a D25 MÓDOSÍTVA.** Egy laza koino
> tanúsítás-gyárrá válhatott volna. **Csaba döntése: a tanúsítások NEM jönnek át koinok
> között** — a belépő tér csak **böngészésre** közös. *(Részletek a D25-nél; ebből az is
> következik, hogy a tartós mag koino-helyi lesz, és hogy a belépő tér a **kereső-réteg**
> szintje, nem a DAG-rétegé.)*
>
> #### 🔁 A „VAK MECHANIZMUS" — egy alakzat, ami ma NÉGYSZER jött elő
>
> Érdemes külön felírni, mert minden jövőbeli szabálynál elő fog:
>
> > **Egy gondolat-vak szabály ugyanúgy sújtja a becsületest, mint a támadót.**
>
> | Hol jött elő | Kit sújt a támadón kívül |
> |---|---|
> | **láthatósági küszöb** (2 tulajdonos kell) | az **egyedüli igazat mondót** |
> | **gyenge tanúsítás** (D18/1) | *fordítva*: emberségessé teszi a belépést, de olcsóvá a támadási éleket |
> | **utólagos EUDI-követelmény** | a **menekültet, hontalant, papír nélkülit** (a D15 már írt erről a bizottságnál) |
> | **koinonkénti újratanúsítás** (D25) | a **sokfelé mozgó, gyökértelen embert** |
>
> ⭐ **A visszatérő feloldás mindannyiszor ugyanaz volt:** a szabály **ne a létezésre**
> hasson, hanem egy **elhagyható, felsőbb rétegre** (kereső-réteg), és **ne visszamenőleg**.
>
> #### Az EUDI helye ezek után
>
> *Csaba: „később a közösség kérhet EUDI azonosítást is, ha már elérhető lesz."* — A **D15**
> ezt már opcionálisként sorolja be, és **három tulajdonságát meg kell tartani**:
> **(a) opcionális** (amelyik koino megköveteli, kormány-alakú fojtópontot épít magába, D30);
> **(b) koino-helyi**; **(c) csak előre hat** (a fenti D18/5-visszavonás szabálya szerint).
> ⭐ És **látható paraméterként**, ne bejelentésként: egy be nem váltott fenyegetés elveszti
> az erejét, egy folyamatosan látható követelmény-szint viszont **műszer** — a támadó látja,
> ahogy emelkedik, a becsületes tag is tudja, mire számítson.

> ### 🔓 D30–D32: A PLATFORM-FÜGGETLENSÉG — a híd kész, a fagyasztás feloldva (2026-08-28)
>
> **Teljes leírás: [`platform_fuggetlenseg.md`](platform_fuggetlenseg.md)** — a hat
> beavatkozási pont, a sáv-létra, és a **8 ellenőrizhető szabály, amire kódolás közben
> figyelni kell** (8. szakasz).
>
> **D30 — ELŐFELTÉTEL.** Csaba a Google fejlesztő-ellenőrzési szabálya miatt **befagyasztotta
> a fejlesztést**, amíg ez elméletben nincs áthidalva: *„a technikai korlátozhatóságoknak
> nem szabad, hogy hatni tudjanak a koinora."* A híd elkészült, **a fagyasztás feloldva** —
> de az előfeltétel megmarad: minden új funkciónak meg kell felelnie a 8 szabálynak.
>
> **D31 — A MÉRCE.** *Egy lezárt készülék tulajdonosa is teljes értékű e-ember lehet — de
> ehhez szüksége van legalább egy elérhető társra a hálózatban.* Csaba: *„a pc-sek
> segítségével ugyanúgy tud működni… már az is elég nekem, hogy a pc-sek fent tudják
> tartani a koinot."* ⚠️ A függés **nem érdem, csak elfogadható ár** (Csaba helyesbítése).
>
> **D32 — SZÁLLÍTÁSI FÜGGÉS IGEN, IGAZSÁG-FÜGGÉS SOHA.** Amire a koino rászorul, az legyen
> mindig csak **postás**: cserélhető (bárki más is lehet) és ellenőrizhető (ha kihagy, az
> hézagként látszik). Ebből következik: **a bizalom az aláírásban van, nem a csatornában** —
> ezért egy pendrive pontosan ugyanolyan megbízható, mint egy titkosított kapcsolat.
>
> ⚠️ **KÉT TERVEZÉSI KORLÁT, ami ezzel érvénybe lép:**
> - **A védelem nem lehet jogi.** *„A jogi részek egyáltalán nem érdekelnek."* Ha egy érv
>   így kezdődik: „ezt úgyis megtiltja a szabályozás" — az érv nem érvényes.
> - **A böngésző kényelmi sáv, nem híd.** A böngészők a Google motorján futnak, és a Safe
>   Browsing egyetlen lista majdnem mindhez. A **D29 pontosul**: a böngésző kliens lehet,
>   de semmi nem múlhat rajta.

> ### 🔀 HARMADIK FORDULAT (2026-08-29): NEM ELÉRÉS, HANEM TERJEDÉS — D33–D35
>
> *Négy estén át azon dolgoztunk, hogy a laptop **fogadni** tudjon kapcsolatot. Mindhárom
> szabvány (NAT-PMP, PCP, UPnP) megbukott a routeren, és a kézi szabály sem működött. Aztán
> Csaba feltett egy kérdést, ami kiderítette, hogy **rossz feladatot oldottunk meg.***
>
> **D33 — A CÉL AZ ÖSSZEFÜGGŐSÉG, NEM AZ ELÉRHETŐSÉG.** Csaba: *„a koinoban nem konkrét
> címzetthez kell eljuttatni valamit, hanem mindenkinek […] mindegy, hogy kivel sikerül
> kapcsolódni, az már tudja továbbítani máshova is."*
> A régi kérdés — *„el tud-e érni A a B-hez?"* — **N² kapcsolatot** követelne. Az új —
> *„összefüggő-e a gráf?"* — **logaritmikusat**: 10 főnél 3, 100-nál 5, 1000-nél 7,
> **egymilliónál ~14 kapcsolat fejenként**. Ezért működik a BitTorrent és a Bitcoin
> évtizedek óta, NAT ide vagy oda.
> **Amire ezzel NINCS többé szükség:** globális címtár · jelzőpont · garantált kézbesítés ·
> hogy mindenki elérhető legyen.
> ⚠️ **Az új kockázat: a SZÉTSZAKADÁS** — két sziget, ami soha nem érintkezik. Erre már van
> eszközünk: az `ujjlenyomat` azonnal megmutatja.
>
> **D34 — POSTALÁDA, NEM ÉLŐ TOVÁBBÍTÓ.** Mivel a koino **nem valós idejű**, a
> közvetítőnek nem kell egyszerre online tartania két felet (ez a TURN drágasága). Elég,
> ha **átveszi, eltárolja, és a következő beszélgetésnél továbbadja.**
> *Anna és Béla egyike sem tud fogadni; mindketten Cilihez szólnak ki — és teljesen
> kicserélik az eseményeiket, pedig soha nem beszéltek egymással.*
> ⭐ **A koino így megúszhatja a P2P legdrágább darabját** — nem okosságból, hanem mert a
> döntései nem másodpercesek.
>
> **D35 — A CSERE ÁRA BEFOGADÁSI KÉRDÉS, NEM OPTIMALIZÁLÁS.** Az `ALLAS` mérve **162
> bájt/e-ember**; 1000 fős koinonál 5 percenkénti cserével **46 MB/nap**, 10 000-nél
> **460 MB/nap**. *Ez nem a hálózatot terheli meg, hanem a mobilos e-ember számláját
> zárná ki — épp azt, akinek a legkevesebb pénze van.*
> **A javítás:** a csere kezdődjön **egyetlen összesített ujjlenyomattal** (43 karakter);
> a részletes állás csak akkor menjen, ha az eltér. Egy „nincs újdonság" csere így
> **1,6 MB helyett ~100 bájt**.
>
> **Csaba két helyreigazítása, ami idevezetett:**
> 1. *„a döntések napokban mérődnek" — ez nem igaz*, lehet órákban is, a tudatpont-változás
>    még sűrűbben. **A lassúságra nem szabad védelemként hivatkozni.**
> 2. *„nem lehet minden PC továbbító"* — igaza volt, ellentmondtam magamnak. Továbbító csak
>    az lehet, aki **fogadni** tud; a többi „csak kifelé" — de ⭐ **ők is megkapnak mindent**,
>    mert a csere kétirányú (mérve: a telefon kiszólt, és 3 eseményt kapott, 2-t küldött).

> ### 🔀 NEGYEDIK FORDULAT (2026-08-29 éjjel): A BEJUTÁS — D36–D38
>
> *Az esti mérés után azt írtam: „kell egy második hálózat, ahol tényleg van IPv6". Csaba
> ezt nem fogadta el: **„ha ezt elfogadom, akkor a p2p szerintem nem fog működni, mivel
> mind kettő otthoni hálózat, és olyan standard, ami sok háztartásra igaz."** Igaza volt —
> ez a hétköznapi eset, nem kivétel. A három döntés ebből született.*
>
> **D36 — A HARMADIK KÉSZÜLÉK NEM SZOLGÁLTATÁS, HANEM EGY E-EMBER.** Amikor a külső cím
> megtudásához kell valaki kívülről, az **nem infrastruktúra**, hanem a közösség egy tagja,
> aki történetesen tud fogadni. Amit ad — egy cím visszamondása —, azt **bárki más is
> adhatja**. Csaba: *„ha már van egy kiterjedt hálózatunk, akkor egymás elérhetőségeit már
> lehet közvetíteni az egész közösségnek."*
> ⭐ **Ebből következik, hogy a TÜKÖR és a TERJEDŐ CÍMJEGYZÉK ugyanaz a dolog:** a saját
> külső címed is csak egy cím, ami a közösségben terjed. Nem kell rá külön mechanizmus.
>
> **D37 — A FOGADÓKÉPESSÉG CSAK A BEMUTATKOZÁSHOZ KELL.** *(Csaba kérdése: „ez csak az első
> kapcsoláskor szükséges?")* Három külön dolgot mostunk össze, és szét kell választani:
>
> | Mihez | Kell-e fogadóképes fél? |
> |---|---|
> | **maga a kapcsolat** (pajzsfúrás) | ❌ **nem** — mindkettő kifelé indul, a két rés a közepén találkozik |
> | **a saját külső cím** (IPv4/NAT) | ismételten kell tükör — de az **első kapcsolat után a társak tükrözik egymást**; IPv6-on ez a lépés kimarad |
> | **az első bemutatkozás** | ✅ igen — **VAGY a kézi út** (4. szabály): a cím elküldhető üzenetben, felolvasható, beírható |
>
> ⭐ **Vagyis a hálózatnak szerkezetileg NEM kell fogadóképes tag** — csak egy első
> bemutatkozás, és az lehet emberi mozdulat is.
>
> **D38 — BEJÁRATI CÍMLISTA, BÖNGÉSZŐ NÉLKÜL.** Csaba felvetette, hogy a program az első
> csatlakozáshoz használhatna böngészőt, utána nem. A szándékkal egyetértettünk, az
> eszközzel nem: **a böngésző itt semmit nem ad hozzá** (a program maga is le tud tölteni
> egy címlistát), viszont behozza a saját korlátait (D29, 7. szabály). Helyette:
> - **több forrás, nem egy** — az e-ember sajátot is megadhat (2. szabály);
> - **elhagyható** — kézi cím-megadással ugyanúgy be lehet lépni (4. szabály);
> - **nem jár vele bizalom** — amit letölt, az *cím*, nem igazság (3. szabály, D32);
> - a próba: *ha holnap a bejárat eltűnik, be tud-e még lépni valaki?*
>
> ⚠️ **A valódi kockázat nem a bizalom, hanem a megfigyelés:** egyetlen bejárati oldal
> uralója **látja, ki lép be, és meg tudja akadályozni**. Ezért nem az a kérdés, meddig
> használjuk, hanem hogy **hányan tudják adni ugyanezt.**
>
> ⚠️ **Ami őszintén bizonytalan marad:** a fejlesztő vonala **CGNAT** — a szolgáltatói NAT
> kiszámíthatatlanabb egy házi routernél. Hogy a pajzsfúrás átmegy-e rajta, azt **csak
> méréssel** lehet megtudni, nem levezetéssel.

> ### 🔁 D39 (2026-08-29 éjjel): A MELEG RÉS — a D37 pontosítása
>
> *Csaba kérdése: „ipv4-en időnként megváltozik a címe mindenkinek. Ha ez figyelmeztetés és
> átfedés nélkül történik, hogyan tudja meg a többi készülék az új címét?"*
>
> **A válasz magja:** akinek megváltozott, annak **nem kell, hogy megtalálják** — a
> társ-listája még érvényes, tehát **ő szól ki**. Amint kiszól, a másik a foglalatból látja
> az új címét (minden csomag hordozza a feladóét), a tükör pedig visszamondja neki is.
>
> ⚠️ **DE EHHEZ KELL VALAKI, AKINEK A RÉSE ÉPPEN ÉL — és ez pontosítja a D37-et.**
> Tegnap azt írtam: *„a fogadóképesség csak az első bemutatkozáshoz kell."* Ez pontatlan.
> Helyesen:
>
> > **Minden újrakapcsolódáshoz kell legalább egy társ, akinek a rése éppen él** — vagy
> > mert fogadóképes, vagy mert **folyamatosan fut**.
>
> ⭐ **A FELISMERÉS: egy folyamatosan futó készülék gyakorlatilag fogadóképes** — nem azért,
> mert a routere beengedi, hanem mert az **`orjarat` percenként kifelé szól, és ettől a rése
> nyitva marad**. Ez olcsóbb bármilyen router-beállításnál: csak áram és net kell hozzá.
> Ezért az `orjarat` fontosabb, mint amilyennek látszott.
>
> **Két mozgékonyság, és a port a mozgékonyabb:** a cím ritkán változik (szolgáltatói
> bérlet), a **NAT-leképezés viszont percek alatt elévül**, ha nincs forgalom. Egy órája
> kikapcsolt készüléket a régi külső porton **soha nem** találsz meg — de ő megtalál téged.
>
> **Az elakadt eset, őszintén:** ha MINDENKI alszik, akit ismersz, nincs kihez szólni →
> kézi bemutatkozás (4. szabály). Nagy hálózatban elhanyagolható (14 társból nem alszik
> mind), két készüléknél viszont valós.
>
> ### ✅ KÉT APRÓ JAVÍTÁS, AMI EBBŐL KÖVETKEZIK — MEGÉPÍTVE (2026-08-30)
>
> A kód átnézve: ma **a saját külső címünket soha nem hirdettük** (csak a társainkét), és a
> **postaláda nem jegyezte fel, kit hallott a hívótól**. Emiatt egy címváltozás csak addig
> terjedt, ameddig a gazdája maga elvitte. Mindkettő kész:
>
> 1. ✅ **A postaláda tanul a hívótól** — a bekopogó címjegyzékét eddig eldobtuk, pedig a
>    postaláda beszél a legtöbb emberrel. *(`koino.js`, `figyel` és `orjarat`.)*
> 2. ✅ **Mindenki hirdeti a saját külső címét is** — azt, amit a tükörtől tanult.
>    ⭐ **Nem kell hozzá se fájl, se emlékezés:** a tükör a másik `LENYOMAT`-jával érkezik,
>    ami ELŐBB jön, mint ahogy mi a `CIMEK`-et küldjük — tehát a frissen tanult cím még
>    **ugyanabban a beszélgetésben** elmegy.
>
> ⚠️ **AMIT A MEGÉPÍTÉS HELYESBÍTETT — a tükör nem mindenkinek érték.** A `latlak` azt
> mondja meg, milyen címről ÉS PORTRÓL látnak minket. Ez csak akkor használható cím, ha azt
> a portot **nyitva is tartjuk**:
>
> | Ki | Hirdetheti a tükröt? | Miért |
> |---|---|---|
> | **figyelő** (postaláda) | ✅ igen | a hívó épp arra a kapura csatlakozott — bizonyítottan működik |
> | **UDP-rés** (pajzsfúrás után) | ✅ igen | a fúró RÖGZÍTETT helyi portról hív, a rés ott él |
> | **kifelé hívó TCP** | ❌ **nem** | efemer portról indul, amit a rendszer utána elenged — **halott címet terjesztene** |
>
> Ezért a `parbeszed` opciója (`sajatCimHirdetese`) alapból **ki van kapcsolva**, és csak ott
> kérjük, ahol igaz. Rontás-próba őrzi mindkét irányt.
>
> ⚠️ **ÉS EGY HIBA, AMIT EZ SZÜLT VOLNA:** ha a postaláda mindent felír, amit hall, akkor
> **önmagát is felveszi társként** — a társak ugyanis MINKET is hirdetnek egymásnak (ez így
> helyes). A készülék ettől minden körben önmagát hívogatná: nem végzetes (a lenyomat
> egyezne, ~334 bájt), de néma pazarlás, és a lista élére kerülne, mert mindig „sikeres".
> A beolvasztás ezért kiszűri azt a címet, aminek a másik épp minket lát (a tükröt).
>
> **Mérve, két adat-mappával (2026-08-30):** a postaláda senkit nem ismert; egy bekopogó
> elmondta neki a két címét; a postaláda **egyet tanult meg** — a másikat, a sajátját,
> helyesen kihagyta.
>
> Ettől egy címváltozás **magától végigfut a hálózaton**: elég egyvalakinek szólni.

> ### 🔒 D40 (2026-08-30): A FOGADÓKÉPESSÉG-FÜGGÉS MINIMALIZÁLÁSA — sebesség árán is
>
> *Egy UDP-holtpont javítása közben oda jutottunk, hogy a koinoban lesz TÖMEGES forgalom is,
> nem csak apró szinkron — Csaba vetette fel: „ha valaki tudatpont-tulajdonos lesz egy
> entitáson, akkor azt le kell töltenie a hálózatról, mert ő tárolja onnantól kezdve."
> Erre azt javasoltam, hogy a tömeges letöltés menjen TCP-n, ahol a másik fogadóképes.
> Csaba ezt elutasította — és az ajánlásom tényleg visszahozta azt a függést, amit a
> D31–D33 ki akar zárni.*
>
> > „Minimalizálni akarom a fogadóképes (postaláda) függést, annyira amennyire csak lehet,
> > **még akkor is, ha sebességet veszítünk vele**, mert szerintem az eszközök java nem lesz
> > fogadóképes. Ezt azért gondolom, mert két háztartásból 2 nem volt az, és szerintem a
> > mobilnetesek sem lesznek azok." — Csaba
>
> **A minta erősebb, mint „2 háztartás":** a router **mind a három** szabványt elutasította
> (NAT-PMP, PCP, UPnP), a fejlesztői vonal **CGNAT**, a kézi portszabály sem működött. A
> mobilneteseknél a CGNAT nem kivétel, hanem az alapállapot.
>
> **A DÖNTÉS:**
> > **A tömeges letöltésnek is át kell mennie a résen. A TCP legyen ráadás, sose feltétel.**
>
> Ez ugyanaz a mondat, mint a 2. szabály („cserélhető és elhagyható"), csak most az
> **entitás-gondolatra** is kiterjesztve. ⚠️ Ez **nem tiltja** a TCP-t: ahol van
> fogadóképes társ, ott nyugodtan menjen azon — de semmi nem múlhat rajta.
>
> #### Amit ez KÖTELEZŐVÉ tesz: az ablak
>
> A mai `udpVonal.js` szándékosan **egyszerre egy darabot** enged útra (küldd — várd meg a
> nyugtát — küldd a következőt). Ebből egy egyszerű képlet jön:
>
> > **sebesség ≈ ablak × 1000 bájt / oda-vissza idő**
>
> | Ablak | Sebesség 30 ms-nál | 5 MB alatta |
> |---|---|---|
> | **1** (a mai) | 33 KB/s | 2,5 perc |
> | **8** | 267 KB/s | 19 mp |
> | **16** | 533 KB/s | 9 mp |
> | **64** | 2,1 MB/s | *már a vonal a szűk keresztmetszet, nem mi* |
>
> ⭐ **A cél nem a TCP hatékonysága, hanem A VONAL KAPACITÁSA.** Egy otthoni feltöltés
> 1–2 MB/s körül van; egy **16-os ablak és mért újraküldési idő** (a mai fix 300 ms helyett)
> ezt gyakorlatilag kimeríti. Nagyságrendileg 100–150 sor a `udpVonal.js`-ben — nem QUIC,
> nem függőség, és a `parbeszed` egy karakterét sem érinti (1. szabály).
>
> #### ⭐ És a valódi válasz a sebességre: SOK TÁRS, nem egy gyors
>
> Itt a D33 logikája tér vissza, most a gondolatra. A **D26** miatt a letöltés előtt tudod a
> fájl **lenyomatát és méretét** — ebből következik, amit a torrent évtizedek óta csinál:
> a fájl **darabokra bontható, darabonként ellenőrizhető, és több társtól párhuzamosan
> szedhető össze**. Ha 14 társad van, egyiküknek sem kell gyorsnak lennie — és egyiküknek
> sem kell fogadóképesnek, mert **te szólsz ki mindegyikhez**, ugyanazon a résen.
>
> ⭐ Ráadásul így **megszakítható és folytatható**: nem kell egy hosszú kapcsolatban
> végigvinni egy 40 MB-os entitást — az `orjarat` körönként hoz pár darabot, és a fájl
> idővel összeáll. Ez fontos, mert az **5. szabály** épp a hosszú élő kapcsolatot tiltja.
>
> **Vagyis a sebességet nem a vonal minőségéből nyerjük, hanem a társak számából** —
> pontosan úgy, ahogy az elérhetőség kérdését is a gráf összefüggőségére cseréltük.
>
> #### Az őszinte ár (felírva, még nincs megépítve)
>
> - **darab-címzés** — a fájlhoz lenyomat-fa kell (a **D21** Merkle-gondolata már itt van);
> - **új üzenettípusok**: „megvan-e neked az X fájl Y darabja?";
> - **folytatási állapot** — mit szedtem már össze; **helyi megfigyelés**, sosem terjed és
>   semmit nem dönt el a koinoban (mint a `tarsak.js` `utoljara` mezője).
>
> ⚠️ **Mikor:** a Szakasz 2 / **3. lépés** (részleges tudás) UTÁN. Előbb nincs is mit mérni:
> ma a [`csere.js`](../js/csere/csere.js) `koinoEsemenyei`-t hív, vagyis **mindenki
> mindent replikál** — a D3 tudatpont-alapú válogatása még nincs megépítve.

> ### 🔑 D41 (2026-08-30): A FOGADÓKÉPESSÉG VISZONY — és a címjegyzék ajtót is nyit
>
> *A mobilhálózatos mérés után Csaba végigvitt egy gondolatmenetet, ami négy állítássá állt
> össze. Kettőnél az én megfogalmazásomat kellett helyesbíteni.*
>
> **1. A FOGADÓKÉPESSÉG NEM TULAJDONSÁG, HANEM VISZONY.** Csaba: *„azok az eszközök, amik
> éppen kapcsolatban vannak egymással, azok addig fogadóképesek, még akkor is, ha amúgy meg
> nem lennének azok."* Igaz — ma ezt mértük: a barátja telefonja mobilneten, CGNAT mögött,
> semmilyen értelemben nem „elérhető", mégis oda-vissza ment a csere.
> ⚠️ **DE PÁRRA SZÓL, NEM A VILÁGRA:** ha A rést nyitott B felé, attól C még nem jön be.
> ⚠️ **ÉS EGY HELYESBÍTÉS (Csaba kifogása):** ezt túl általánosan írtam le. **Csak arra igaz,
> aki nem tud kaput nyitni.** Akinek valódi elérhető címe van (nyitott kapu), az **mindenki
> felé** fogadóképes — ő a postaláda (D34), és a D31 rá épül.
>
> **2. NEM KÖZÖS ÓRA KELL, HANEM KÖZÖS ÜTEM.** Én azt írtam, a fúrás „randevút kíván";
> Csaba nem fogadta el, és igaza volt. **A fúró ismétel**, tehát nem az kell, hogy egyszerre
> INDULJANAK, hanem hogy az ablakaik ÁTFEDJENEK.
> ⭐ **Ezt a mai mérés már bizonyította, csak nem vontam le belőle:** a laptop **110 kopogás
> / 110 297 ms**, a telefon **1 kopogás / 191 ms** — két perc csúszással indultak, mégis
> összeértek.
>
> **3. ⭐ A CÍMJEGYZÉK NEM CSAK AZT MONDJA MEG, KIT HÍVJ — AZT IS, KINEK NYISS ELŐRE AJTÓT.**
> *(Csaba ötlete, és ez a szakasz veleje.)* Ha a készülék előre tudja a társai címét,
> **magától kiküldhet mindegyiknek** egy apró csomagot — ettől a router mindegyikükre nyit
> egy rést, és amikor bármelyikük kopog, **már benne van az engedélyező listában**.
> ⭐ **Ez kiváltja a „full cone" kérdést:** nem kell, hogy a router bárkit beengedjen — elég,
> ha azokat engedi be, akiket mi már megszólítottunk. És a randevút is fölöslegessé teszi.
>
> **4. AZ ÉBREDÉS LEGYEN ÖSSZEHANGOLT — ez az akkumulátor miatt számít.**
> *(Csaba kérdése: „és ha csak öt percenként áll fel a hálózat?")* Folyamatos melegítésnél a
> fázis nem számít; ötperces ütemnél a leképezés közben **elévül** (mobilon fél-egy perc),
> tehát **csak akkor működik, ha egyszerre állnak fel**. Ez ingyen megvan: a telefonok órája
> NTP-pontos, elég a **percfordulóhoz igazítani**, és 20–30 mp-es ablakban elfér a csúszás.
>
> | Megoldás (14 társ) | Napi adat | Rádió-ébresztés |
> |---|---|---|
> | folyamatos melegítés, 30 mp | ~3 MB | 120×/óra |
> | folyamatos melegítés, 60 mp | ~1,5 MB | 60×/óra |
> | **összehangolt, 5 percenként** | **~300 KB** | **12×/óra** |
>
> *(A D35 akkor kongatott vészharangot, amikor 46 MB/nap jött ki — ez annak a századrésze.)*
>
> **5. ⭐⭐ EGY ABLAK = A TELJES TERJEDÉS, NEM EGY LÉPÉS.** *(Csaba helyesbítése, és ez a
> szakasz legfontosabb pontja.)* Én úgy számoltam, hogy egy ablakban az esemény egyet lép,
> és ezért „száz fősnél ~25 perc, mire körbeér". **Ez rossz volt.** Csaba modellje:
>
> > *„5 percenként végigviszi a teljes hálózat frissítését — az eszközök addig egyeztetnek
> > egymással, ameddig ki nem cserélték azt, amit kell. Ez olyan lenne, mint egy buli:
> > amikor a legforróbb a hangulat, akkor a legkönnyebb elérni egymást."*
>
> Ha egy ablakban mindenki mindenkijével cserél, az esemény **nemzedékenként** terjed:
>
> | Nemzedék | Hány készülék tudja (14 társnál) |
> |---|---|
> | 1. | ~15 |
> | 2. | ~225 |
> | 3. | ~3 400 |
>
> Egy valódi csere **mérve 189 ms** (2026-08-30, mobilhálózaton). Három nemzedék tehát
> **10–30 másodperc** — **belefér egy ablakba**. A késleltetés így nem a hálózat átmérője,
> hanem **legfeljebb a következő ablakig tartó várakozás**.
> ⚠️ *A 189 ms mért; a nemzedék-számítás levezetett, nem mért.*
>
> ⭐ **A hasonlat pontos:** amikor mindenki egyszerre ébren van, a gráf **abban a pillanatban
> teljesen összefüggő** — nem az korlátoz, hogy ki van épp fent. Ez a D33 összefüggőség-elve
> IDŐBEN alkalmazva.
>
> ⭐ **ÉS AMI EBBŐL KÖVETKEZIK A KÓDRA:** az `orjarat` **már ma is ötperces ütemben jár**.
> Három dolog hiányzik belőle:
> 1. **igazítsa a kört a percfordulóhoz** (hogy a buli egyszerre kezdődjön);
> 2. a kör elején **kopogjon rá minden társra** (ne csak arra, akivel cserélni akar);
> 3. ⭐ **ismételje a kört, amíg van újdonság** — ma egyszer megy végig a listán, pedig amit
>    az 5. társtól kapott, azt az 1. még nem tudja. A leállás magától adódik: a csere már ma
>    is a „csendes körnél" áll meg.
>
> **AZ ÁRA (számolva, nem mérve):**
>
> | | |
> |---|---|
> | egy „nincs újdonság" csere | ~700 bájt oda-vissza (mérve: 334 bájt egy irányban) |
> | 14 társ × 2–3 kör | ~25 KB / ablak |
> | 5 percenként | **~7 MB/nap** |
> | 15 percenként | ~2,4 MB/nap |
> | akkumulátor | 12 ébredés/óra, ~30 mp-es ablak → a rádió az idő ~10%-ában aktív |
>
> ⚠️ A 7 MB/nap nem vészes (a D35 46-nál kongatott vészharangot), de **nem is elhanyagolható**
> egy mobil-előfizetésen. Az ablak-gyakoriság az a csavar, amivel állítható — és ez
> **befogadási kérdés**, nem technikai finomhangolás (D35).
>
> #### ⚠️ AMIT EZ NEM OLD MEG — és amiért a „kurbli" hasonlat pontos
>
> Csaba hasonlata: *„mint egy motor esetében, kurbli"* — a fúró csak az induláshoz kell.
> **Így igaz**, de a mechanizmus nem az, amit először gondoltunk:
>
> - **az ELSŐ találkozás** marad kézi vagy összeismertetett (akinek a címét nem ismered, afelé
>   nem tudsz előre nyitni) — **ez a kurbli**;
> - utána az előre nyitott rések **fenntartják a járást**, ütem és randevú nélkül;
> - ⚠️ **de alvó telefonon semmi ebből nem működik.** Az Android elaltatja a folyamatot; a
>   fenti számítás ébren lévő készülékre igaz. **A flotta gerince ezért asztali gép legyen.**
>
> #### ✅ MEGMÉRVE (2026-08-30, 23:44): **NINCS FULL CONE** — az előre nyitogatás SZÜKSÉGES
>
> A laptop a semmibe fúrt (`pajzsfuro 192.0.2.1 7373 7373`), tehát **soha nem küldött a
> telefonnak**; a telefon közben a szomszéd wifijéről a laptop külső portjára kopogott.
> **14 146 kopogás alatt a laptop SEMMIT nem kapott meg tőle.**
>
> ⭐ **Vagyis a meleg rés NEM általános kapu:** a router csak attól enged be, akinek maga is
> küldött. Ezzel a **3. pont (előre nyitogatás a címjegyzékből) nem opció, hanem az egyetlen
> út** — Csaba ötlete nélkül nem lenne mivel megoldani.
>
> ⚠️ *A vonal kétszeres NAT mögött van (router + CGNAT), tehát azt nem tudjuk, melyik réteg
> dobta el. A koino szempontjából a következmény ugyanaz.*
>
> #### 📏 ÉS AMIT UGYANEZ AZ ESTE MÉG MEGMUTATOTT
>
> **1. A két hálózat MÁSKÉPP viselkedik — ezért kell, hogy mindenki magát mérje.**
>
> | | Külső port |
> |---|---|
> | laptop (itthon, CGNAT) | `54915` → `60283` — **megváltozott** két perc alatt |
> | telefon (a szomszédnál) | `7373` → `7373` — **változatlan** |
>
> A délutáni javítás (a fúró a saját foglalatáról mér) itt élesben mutatta meg magát: a
> régi kóddal az elavult `54915`-öt mondtuk volna be, és kísértetet kergettünk volna.
>
> **2. HARMADSZOR ugyanaz a mintázat (a 2. pont igazolása):** laptop **295 kopogás**,
> telefon **1 kopogás / 150 ms**. Aki előbb kezdi, melegen tartja a rést.
>
> **3. Egy „nincs újdonság" csere valódi, két hálózat közti résen: 739–961 bájt** (a
> délelőtti 6,7 KB azért volt nagyobb, mert 9 esemény ment át).

> ### 🧮 D42 (2026-08-31): A BEMONDOTT ÖSSZEG — a keret egyetlen eseményből ellenőrizhető
>
> *A 3. lépés („részleges tudás") átbeszélése közben Csaba egy olyan megoldást javasolt, ami
> a problémát nem enyhíti, hanem áthelyezi: a hiányból BIZONYÍTÉKOT csinál.*
>
> #### A probléma, pontosan
>
> A tudatpont-keret (10 000) ellenőrzéséhez ma **egyetlen ember TELJES lánca** kell, mert az
> összeg a lánc végigjárásából jön ([`szabalyok.js`](../js/allapot/szabalyok.js)).
> Anna lánca: `#1` · `#2` (A ← 6000) · `#3` (szavazat, pontot nem oszt) · `#4` (B ← 6000).
>
> | Aki mind a négyet ismeri | Akinél a `#2` hiányzik |
> |---|---|
> | a `#4`-nél 12 000 > 10 000 → **kivétel** | a `#4`-nél 0 + 6000 = 6000 → **átmegy** |
>
> ⚠️ **Anna nem hamisít semmit** — minden eseménye valódi és aláírt. Csak **elhallgat** egyet.
> És a megírását semmi nem akadályozza: a `muveletek.js` keret-ellenőrzése csak udvariasság
> (kézzel aláírva megkerülhető — 2026-08-28-án mérve), az `esemenyMentese` pedig szándékosan
> nem nézi a keretet (D19: nem törlünk, nem büntetünk).
>
> ⭐ **A pontos megfogalmazás:** nem arról van szó, hogy a másik gép „még nem tudja
> ellenőrizni". **Ellenőrzi — helyesen —, csak más adatból.** Az ellenőrzés nem késik;
> **a tudáshoz képest ad eredményt.** Ezért ez nem oldható meg szigorúbb ellenőrzéssel:
> nem a szigorúság hiányzik, hanem a tudás.
>
> #### A DÖNTÉS: minden pont-esemény vigye az „ÖSSZESEN KIOSZTVA" értéket
>
> *(Csaba: „mi lenne akkor, ha Anna nem csak az entitáshoz rendelt tudatpontját küldi el,
> hanem a megmaradt tudatpontját is — kötelezően?")*
>
> **Amit megvesz:**
>
> 1. **A felső korlát egyetlen eseményből ellenőrizhető:** `kiosztva ≤ 10 000`. Nem kell hozzá
>    a lánc többi része.
> 2. ⭐⭐ **A csalás bizonyítéka POZITÍVVÁ válik.** Anna nyilván hazudik a bemondásban („összesen
>    6000"), de akkor a `#2` és a `#4` **két saját aláírt állítása ellentmond egymásnak** —
>    hiszen a `#4` egy MÁSIK entitásra ad 6000-et, tehát az összegnek nőnie kellett volna.
>
> | Ma | A bemondott összeggel |
> |---|---|
> | a bizonyíték egy **hiány** (hézag) | **két aláírt állítás ellentmondása** |
> | kétértelmű: támadás vagy lemaradás? | egyértelmű: **hazudott** |
> | ⚠️ **nem átadható** — nem tudom megmutatni másnak, hogy nekem valami hiányzik | ⭐ **átadható**: odaadom a két eseményt, bárki ellenőrzi |
>
> ⭐ Ez a koino máshol is használt mintája — *nem megakadályozzuk, hanem leleplezzük* (D17/D19),
> és pontosan az, amit a **D26** csinál a fájlmérettel: *„a hamis méret bizonyíték, nem
> szóbeszéd."*
>
> 3. **A hiányos gép is többet tud.** Ha ő 0-t számol, de a `#4` azt mondja, előtte 6000 volt,
>    akkor nem csak azt látja, hogy „hiányzik valami", hanem hogy **pont-esemény hiányzik, és
>    mennyi**. A sorszám-hézag ennél butább jel: a hiányzó `#2` lehetett volna szavazat is,
>    ami a keretet nem érinti.
>
> **⚠️ MIÉRT „ÖSSZESEN KIOSZTVA", ÉS NEM „MARADÉK"?** *(Csaba döntése.)* A kettő ugyanaz az
> információ, de az „összesen kiosztva" **közvetlenül összevethető** azzal, amit a gép maga
> kiszámol a láncból. A maradékhoz előbb ki kellene vonni a keretből — egy fölösleges lépés,
> ami a keret értékét is beleköti az összehasonlításba.
>
> #### ⚠️ AMIT NEM OLD MEG, ÉS AMIBE KERÜL
>
> - **Az átmeneti ablak megmarad:** a hiányos gép abban a pillanatban továbbra sem tudja
>   eldönteni, hogy Anna hazudott-e, vagy ő van lemaradva. Amit nyerünk: **később
>   bizonyíthatóvá válik**, és addig is pontosabb a jelzés.
> - **Érinti a KANONIKUS ALAKOT** — a terv szerint „a legveszélyesebb részletet". Egy új mező
>   **most olcsó** (nincs valódi adat), később nagyon drága. Ez érv a mielőbbi megépítés mellett.
>
> #### 🔗 A MÁSIK FÉL: farok-hézag vs. közép-hézag (felírva, nem eldöntve)
>
> A bemondott összeg a **pozitív** bizonyíték. Mellé kínálkozik egy **negatív** jel is, ami a
> „legyünk óvatosak" szabály árát csökkentené:
>
> | Hol a lyuk | Mit jelent |
> |---|---|
> | **a lánc VÉGÉN** (`#1 #2 #3` van, a `#4` még nincs) | sima lemaradás — **teljesen normális**, két csere között mindig van |
> | **a lánc KÖZEPÉN** (`#1 _ #3 #4`) | ⚠️ valaki későbbi eseményt adott, miközben egy korábbi hiányzik — **ez nem a lemaradás alakja** |
>
> Ha csak a **közép-hézagnál** vagyunk óvatosak, a becsületes ember friss eseménye nem tűnik
> el (az farok-hézag), a rejtegetés viszont nem működik. ⚠️ **Ez még nincs eldöntve.**
>
> ⭐ **Ami már ma megvan hozzá:** a [`esemenyTar.js`](../js/tar/esemenyTar.js)
> `lancEllenorzese` már számol **hézagot, elágazást ÉS szakadást** (az `elozo` mező nem a
> tényleges előzőre mutat). A jel tehát adott — csak a `szabalyok.js` nem kérdezi meg tőle.

> ### 🪪 D43–D47 (2026-09-04): AZ IDENTITÁS-RÉTEG KEMÉNY MAGJA — a KERET-szabály
>
> *Részletes levezetés, mérésekkel: [`szakasz4_terv.md`](szakasz4_terv.md). Itt a döntések
> állnak, mert ez a döntések helye.*
>
> ⚠️ **Az előzmény: a D18/2 alakja elbukott a 9. szabályon.** A Duniter-féle
> távolság-szabály (*„a referens tagok legalább 80%-a 6 lépésen belül"*, `N^(1/5)`) **két
> globális számot kíván** — a teljes referens-halmazt és `N`-et —, és egymilliárdnál
> egyiket sem tudja egyetlen készülék sem. A válasz nem lehet *„majd lekérdezzük"*.
> ⭐ **A D18/2 magva viszont áll:** *a darabszám hamisítható, a pozíció nem* — a keret is
> pozíciót mér, csak **helyben ellenőrizhető alakban**.
>
> #### ✅ D43 — A BELÉPÉSI SZABÁLY ALSÓ KORLÁT, SOHA NEM LEFEDETTSÉG
>
> Minden identitás-szabályt úgy kell megfogalmazni, hogy **a teljesülése** legyen a
> bizonyítandó, ne a hiánya. *(Csaba: „igen", 2026-09-03.)*
>
> ⭐ **Az ok — a bizonyíthatóság iránya nem szimmetrikus:** *„tőled hozzám vezet egy 5
> lépéses tanúsítási út"* **odaadható** (öt aláírt esemény, bárki ellenőrzi, offline).
> *„Elérem a tagok 80%-át"* **nem adható oda** — ahhoz a másiknak az egész halmazt ismernie
> kellene. Az első bizonyíték-alakú, a második lekérdezés-alakú, tehát használhatatlan.
>
> #### ⭐⭐ D44 (Csaba, 2026-09-04) — A TANÚSÍTÁSI KERET = A MINIMUM FELETTI TANÚSÍTÁSOK SZÁMA
>
> > **Annyi tanúsítást adhatsz, amennyivel a kapott tanúsításaid száma a belépési minimum
> > fölött van.** `keret(X) = kapott(X) − k − eddig_adott(X)`, nullára padlózva.
>
> A tanúsítás nem **teremt** jogot, hanem **továbbít**: aki ad, elkölti; aki kap,
> gyarapszik. **A frissen felvett kerete nulla.**
>
> ⛔ **Amit megöl: a „fizess egyszer, arass örökké" támadást.** A korábbi ajánlás (*„`k`
> csúcs-diszjunkt út már felvett tagoktól"*) megkerülhető volt, mert a diszjunktság **egy
> bizonyításon belül** tilt közös embert, a bizonyítások **között** nem: öt megvett ember
> hat körben korlátlan hamis azonosságot enged be. A kerettel a 6. kör **meg sem születik**
> — *csak az tud beengedni valakit, akit a közösség a szükségesnél jobban ismer.*
>
> ⭐ **Levezethető korlát:** ha `g` a szigetnek adott becsületes tanúsítások száma, `f` a
> hamis azonosságoké, akkor **`f ≤ g / k`** — az ár **lineáris** lett, nem egyszeri.
> ⚠️ *Ez levezetés, nem mérés* (rokon szakirodalom: SybilGuard / SybilLimit / Whānau).
>
> ⭐ **Két dolgot ingyen megold:** nem kell **időalapú érési idő** (a friss e-ember nem
> időt vár, hanem elismerést), és a **kölcsönös gyűrű nem termel semmit** (aki tanúsít,
> annyit veszít, amennyit a másik nyer — nettó nulla).
>
> #### ⛔ D45 — VÉDŐKORLÁT: AZ IGAZOLVÁNY SOHA NE LEGYEN RÖGZÍTHETŐ
>
> A tanúsítás **egyetlen, egyforma mondat** marad — *„létező, külön ember"* —, akárhogy
> győződött meg róla a tanú. **Nem lehet ráírni, hogy „igazolvánnyal ellenőrizve".**
>
> ⚠️ **Miért kötelező:** ha kétféle tanúsítás lenne, elkerülhetetlen a nyomás, hogy a
> fontos dolgokhoz csak az „erős" fajta számítson — és azzal pontosan azt zárnánk ki,
> akiért az egész befogadás-gondolat szól: **a papír nélküli embert.**
>
> #### ✅ D46 (Csaba, 2026-09-04) — VISSZAVONÁS HELYETT BIZONYTALANRA JELÖLÉS + GONDOLAT
>
> **A tanú nem vonhat vissza, hanem BIZONYTALANRA JELÖLHET** — és mellé **létrehozhat egy
> gondolatot** *(ma: „gondolat", lásd a [`jegyzetek.md`](jegyzetek.md) 2026-09-04-i
> bejegyzését)*, **amivel megosztja a felelősséget a közösséggel**.
>
> A kérdés kényszere: ha a visszavonás kiléptet, akkor `k` ember összebeszélve **bárkit
> kiléptethet** utólag; ha semmit nem ér, egy bevallottan csalárd tanúsítás örökre áll.
> ⭐ **A jelölés nem automatizmus, hanem bizonyíték** — bemenet egy nyilvános, megtámadható
> közösségi döntésbe: ugyanaz az alakzat, mint a **D15**, a **D16** és a **D19**.
>
> #### ✅ D47 — AZ ELLENŐRZÉS AZ ALÁÍRÁS PILLANATÁBAN TÖRTÉNIK, ÉS BEFAGY
>
> - A **felvételi esemény** magába fagyasztja az akkor érvényes paramétereket (`k`, és ami
>   még lesz): a számítás nem azt kérdezi, *„megfelel-e a mai szabálynak"*, hanem hogy
>   **„megfelelt-e az akkorinak"** — a válasz **örökre ugyanaz, minden készüléken**.
> - A **kiadott tanúsítás** ugyanígy: ha `k` emelkedik, a korábbi aláírás nem válik
>   érvénytelenné, és akit felvettek, **bent marad**.
>
> ⭐ Ez teszi tarthatóvá a **D18/5** felülvizsgálatát (*a szigorítás ELŐRE hasson, soha
> visszamenőleg*), és ugyanaz a minta, mint a 3.1 `latott` mezője: **azt rögzítjük, mi volt
> igaz akkor**. *(Csaba: „rendben", 2026-09-04.)*
>
> #### ⛔ D48 — ELVETVE, MÉG AZNAP (a bukás oka megőrizve)
>
> **Az ajánlás ez volt:** *az elismerés (egy már felvett tag tanúsítása) ne fogyasszon
> keretet, ha a tanúnak magának van pozitív kerete.* ⛔ **De a gát nem lejtő, hanem
> SZIKLA:** öt korrumpált, megállapodott ember elismeri Hamis #1-et → annak kerete pozitív
> → ettől kezdve **az ő elismerése is számít, ingyen**, és az egész sziget kerete felszalad.
>
> ⛔⛔ **És ebből ÁLTALÁNOS EREDMÉNY lett — a gazdaság önmagában nem lehet a védelem:**
>
> - **ha a keret MEGMARADÓ**, a Sybil-korlát tökéletes (`f ≤ g/k`), de a közösség
>   **bizonyíthatóan nem tud nőni** (az össz-keret `−k·N`, tehát mindig negatív);
> - **ha a keret TEREMTHETŐ**, a közösség nő, de **a sziget ugyanazzal a mozdulattal
>   ugyanúgy teremt.**
>
> > ⛔ **Nincs középút, mert a számtan nem látja a különbséget egy valódi és egy hamis
> > ember között.** *(Végigpróbálva: fix alapítói készlet · ingyenes elismerés ·
> > belépéskori juttatás · visszatérítéses kölcsön — mind elfogy, vagy a szigetet táplálja.)*
>
> ⭐ **Ami megmarad:** a keret **kiváló fék és ütemszabályzó** — csak nem hordja el egyedül
> a Sybil-korlátot. **Ez egy egész megoldás-családot zár ki**, ezért maradt itt a bukás.

> ### 🔀 HETEDIK FORDULAT (2026-09-05): D49 — AZ IDENTITÁS-RÉTEG NEM TILT, HANEM FELTÁR
>
> ⭐⭐ **Eddig a szabálytól vártuk az igazságot** — döntse el, ki valódi —, és ezért
> ütköztünk mindig abba, hogy a számtan nem lát különbséget (D48). **A fordulat: a szabály
> csak egy minimumot tart, a többit a közösség látja és dönti el.** Ezzel az identitás abba
> a családba kerül, ahová a koino minden más nehéz kérdése: *lassú, nyilvános,
> megtámadható* (D15, D16, D19).
>
> ⚠️ **És ez nem a nehézség megkerülése:** a szakirodalom egésze ugyanoda érkezik — *a
> hamis azonosságok száma a támadó által szerzett becsületes kapcsolatoktól függ*. Aki mást
> ígér, az kilépett a gráfból biometriába (a papír nélküli embert kizárná), pénzbe vagy
> számítási erőbe (a **D7** tagadása), vagy kapuőrbe (a koino tagadása). **Nem azt nem
> találtuk meg, ami létezik; azt kerestük, ami nem létezik.**
>
> - ⛔ **D49/a — A MINIMUM MARAD KEMÉNY SZABÁLY.** Ha minden jelzés lenne és semmi sem
>   szabály, **készülékenként más lenne, ki számít e-embernek**, és a szavazatszámlálás
>   szétesne (megdőlne, amit a `vizsgaProba.js` bizonyít). A réteg tehát kettéválik: amit a
>   program **ELDÖNT** — megvan-e a `k` tanúsítás (D43) és a befagyasztás (D47), ⭐ *kevés,
>   de kemény* —, és amit **MEGMUTAT**: minden más, amiből **ember** von le következtetést.
> - ⭐ **D49/b — A JELZÉS TÉNYT MUTAT, SOHA NEM ÍTÉLETET.** *„Ez az e-ember gyanús"* ítélet,
>   és hírnév-rendszer lesz belőle (amit a **D18/1** kizárt). *„Négy egymást nem ismerő
>   körből tanúsították"* **tény**, amit bárki kiszámol a láncból. ⭐⭐ Csaba két kérése
>   ugyanaz az **egy szám, két irányból olvasva** (*„legyenek láthatóak a gyanús minták"* és
>   *„legyen látható, kit hányan ismernek személyesen"*): aki sokfelől ismert, arról melegen
>   hangzik; aki egy zárt foltból jött, arról hidegen. **Egy mérce, nem kettő** — ezért nem
>   lehet belőle megbélyegzés.
> - ⛔ **D49/c — HÁROM VÉDŐKORLÁT**, mert ez boszorkányüldözéssé tud válni: **nincs**
>   személyre szóló gyanú-pontszám, rangsor, piros jelzés · a jelzés **tájékoztat, nem
>   jogosít** (N9) — vékony hálótól **semmilyen jog nem csökken** · az összesített nézet **a
>   koinoról** szóljon (*„mennyire vagyunk kitéve"*), ne emberekről.
>
> 🔍 **A mérce, amivel egy jelzés értékét eldöntjük:** *akkor ér valamit, ha a szimulált
> szigetre KIGYULLAD, egy valódi, gyorsan növő közösségre viszont NEM.* ⚠️ Ami a
> becsületesre is kigyullad, **rosszabb a semminél** — hozzászoknak.
>
> #### ⛔ Négy irány, amit MÉRÉSSEL zártunk ki — ne induljon el rajtuk újra senki
>
> *Jegyzőkönyv: [`eredmenyek.md`](../meres/eredmenyek.md) 3–10.*
>
> 1. a **Duniter-féle távolság-szabály** — globális számokat kíván (fent);
> 2. az **ingyenes elismerés** (D48) — a szigetet ugyanúgy táplálja;
> 3. **a gazdaság önmagában** — megmaradó → nem nő; teremthető → a sziget is teremt;
> 4. ⛔ **a horgony-kör** — *a támadó elfoglalja*: **880 hamis horgony** a 20 valódi mellett,
>    mert a *„több független körből"* feltétel a **tudatos hálózatépítőt** jutalmazza.
>    Ezzel az **AK12** (horgony-halmaz) és az **AK13** (út-feltétel) tárgytalan lett.
> 5. ⛔⛔ És külön: a *„kevés kapcsolata van, tehát gyanús"* jelzés **háromszor bukott** —
>    **31 / 41 / 45%** becsületes tagot jelölne meg tévesen, épp **a magányost és a frissen
>    érkezettet**, vagyis azokat, akikért az egész befogadás-gondolat szól.

> ### ⭐⭐⭐ A SATU, ÉS D50 (2026-09-05): A BEMUTATKOZÁSOK TENGERE — TÉRKÉP NÉLKÜL
>
> **Csaba ajánlása („BEMUTATKOZÁS"):** a tanúsítás mellé egy **olcsó, sűrű** réteg — akik
> találkoztak, jelzik egymásnak. A jelzés pedig **véletlen séta**: *összeérünk-e?*
>
> ⭐⭐⭐ **És ezzel a satu bezárul, mert a két jelzés-család pontosan egymás hiányát fedi:**
>
> - a **személyes statisztika** a **ritka** hamis szigetet fogja meg (az óvatos támadó
>   azonosságait pontosan `k`-an tanúsítják — ez 150 megtévesztett embernél is látszik);
> - a **tenger-jelzés** a **sűrűt** (minél sűrűbb belül a hamis társadalom, annál kisebb az
>   esély, hogy egy séta épp a kifelé vezető kevés élre lép).
>
> > ⭐⭐⭐ **A támadó nem tud egyszerre sűrű és ritka lenni.** Ha élethű társadalmat épít,
> > hogy a statisztikát megverje, bezárja magát a saját tengerébe; ha ritka marad, hogy a
> > séták kijussanak, csupasz azonosságait elkapja a statisztika.
>
> **Mérve: 100% hamis elkapva, 0% becsületes tévesen** — mind a három szimulált támadó ellen
> (hangos · óvatos · alapos), négy különböző maggal. ⭐ És a számítás **helyi és korlátos**
> (400 séta × 10 lépés, a közösség méretétől függetlenül) — tehát **átmegy a 9. szabályon**.
>
> #### ⭐⭐ D50 — A JELZÉSHEZ NEM KELL A TÉRKÉP, CSAK AZ ÚT
>
> ⚠️ **A gond, amit meg kellett oldani:** a bemutatkozás **társas térkép** — ki kivel
> találkozott. A **D6** szerint személyes adat soha nem kerülhet a láncra, és Csaba
> beleegyezés-alapú válasza (*„a résztvevők jelzik, tehát engedélyezik"*) a gyűjtés
> jogosságát megoldja, de hármat nem: a beleegyezés **egyenkénti, a kár az összegben van** ·
> **örökre szól** (a koino nem felejt, a D14 szerint viszont a felejtés az alapállapot) · és
> **a körülmények változnak** (aki elmenekült valaki elől, azt a régi beleegyezése nem védi).
>
> ⭐ **A feloldás abból jött, hogy megnéztük, mire van szüksége egy SÉTÁNAK:** az első
> lépéshez a saját ismerőseidet kell tudnod — azokat úgyis tudod; a másodikhoz a te
> ismerősöd ismerőseit — **azokat meg ő tudja**. *Senkinek nem kell látnia az egészet.*
>
> > **A bemutatkozás NEM esemény a láncon, hanem HELYI LISTA** — és a séta nem lekérdezés,
> > hanem **üzenet, ami ugrál**.
>
> ⭐ **Van rá minta a programban:** a [`tarsak.js`](../js/csere/tarsak.js) társ-listája
> pontosan ilyen — *„helyi megfigyelés — sosem terjed, és semmit nem dönt el a koinoban."*
> Senki nem látja az utat (mindenki csak azt, kitől kapta és kinek adta), **nem áll össze
> térkép**, és az összevetés elvégezhető úgy, hogy csak a **darabszám** derüljön ki.
>
> ⭐⭐ **És ezzel a 9. szabály gondja is megoldódik.** Egy séta **élő embereket kíván** —
> de a D49 óta ez nem baj, mert **a tenger-jelzés nem dönt semmiről, csak megmutat**. Ha
> most épp nem fut le, nem látod a jelzést, és **semmi más nem áll meg.**
>
> > **Vagyis a bemutatkozás nem a DAG-ba tartozik, hanem a MÁSODIK RÉTEGBE.** A láncon
> > marad, ami dönt (a `k` tanúsítás — D43/D47); a tenger fölötte úszik: **élőben,
> > elhagyhatóan, térkép nélkül** — pontosan úgy, mint a kereső-réteg.
>
> ⭐ **Egy egybeesés, ami nem véletlen:** a séták akkor futnak végig, amikor mindenki
> egyszerre ébren van — vagyis **a buliban**, az összehangolt ötperces ablakban.
>
> ⏳ **Amit ez még nem old meg:** a séta **üzenet-alakja** (új protokoll-kérdés a `vonal.js`
> mellé, a 3.4 böngésző-lekérés mintájára) · **mi szivárog ki egy séta közben** (kevesebb egy
> térképnél, de **nem nulla**) · és a mérés megismétlése **valódi bemutatkozás-gráfon** —
> eddig a tanúsítási gráfon futott.

> ### ⛔⛔ ÉS EGY NAPPAL KÉSŐBB (2026-09-06): A FENTI SZERKEZET NAGY RÉSZE KIESETT
>
> ⚠️ **Aki a D43–D50-et olvassa, ezt olvassa el hozzá.** A `k` tanúsítás, a **keret**
> (D44) és a **satu** séta-fele **méréssel megdőlt**. A helyükbe Csaba **két lépcsős
> beléptetése** lépett (D56–D60, lentebb). ⭐ *A D43, D45, D46, D47 és a D49 áll; a D50
> hordozó-döntése is áll, csak a szerepe változott.*

> ### 🚪 D54–D58 (2026-09-06): A KÉT LÉPCSŐS BELÉPTETÉS — Csaba szerkezete
>
> *Részletes levezetés és mérés: [`szakasz4_terv.md`](szakasz4_terv.md) 9/c ·
> [`eredmenyek.md`](../meres/eredmenyek.md) 11–12.*
>
> ⛔ **AZ ELŐZMÉNY, AMI MINDENT ÁTRENDEZETT — mérve:** *a belépési szám nem védelmi
> paraméter, hanem árcédula.* A fal pontosan ott van, ahol a megtévesztettek száma eléri a
> kért meghívó-számot: az öt-meghívós szabály **4 megtévesztettnél 0 hamisat** enged be,
> **5-nél 880-at**. Nincs átmenet — **kapcsoló**. Vagyis `n` meghívó azt jelenti, hogy a
> támadónak `n` valódi tagot kell megvennie **egyszer**, és utána korlátlan.
>
> #### ⭐⭐⭐ D56 — A KÉT LÉPCSŐ
>
> - **1. lépcső, a tagság:** **egy meghívó**, és **minden mehet** — gondolat, tudatpont,
>   szerkesztési vagy általános javaslat, szavazat. ⭐ Nincs kapu, mert a kapu úgysem véd.
> - **2. lépcső, a pénztárca:** **három tanúsítás** felhatalmazott tanúsítótól. ⭐ Ez a
>   **D11** szó szerinti megvalósulása: *a pénz csak bizonyított identitás után* — eddig
>   elvi mondat volt, most szerkezet.
> - **A felhatalmazás:** mindenki annyit oszt, amennyit akar, **emberenként egyet**; aki
>   elér egy küszöböt, tanúsíthat. **Szerep, nem rang** — bármikor visszavonható.
> - ⭐⭐ **A választótestület: CSAK aki már átment a 2. lépcsőn.** ⚠️ Enélkül a szerkezet
>   megbukna, és ezt mérve tudjuk: ha bárki oszthat felhatalmazást, a támadó hamis
>   azonosságai **egymást hatalmazzák fel**, saját tanúsítókat állítanak, és a pénztárcák
>   megnyílnak — ugyanaz, mint a **880 hamis horgony**. *Minden kitüntetett halmaz, amit
>   gráf-statisztika jelöl ki, elfoglalható.*
>
> #### ⭐ D57 és D57/b — A KÜSZÖB KIMONDOTT SZÁM, NEM RANGSOR
>
> A *„felső harmadban vagy-e”* **globális számot** kíván (mindenki felhatalmazás-száma), és
> ugyanazon a 9. szabályon bukna el, mint a Duniter-alak. Helyette **„legalább N
> felhatalmazás”**, a saját szeletből ellenőrizve.
>
> ⭐⭐ **És `N`-t a közösség így is mediánnal állítja**, mert a **D13/c** szerint a
> koino-paraméter maga is **entitás**: az értéke az *arra az entitásra* adott érték
> javaslatok mediánja — érték javaslatot pedig csak **2. lépcsős** tehet.
>
> ⭐ *Csaba kérdésére, hogy gond-e a medián milliárdos léptékben:* **nem a medián a gond,
> hanem a sokaság, amin fut.** A mai küszöbök az **entitás tulajdonosain** futnak
> (`javaslatSzamitas.js` → `kuszobokMost`), ami szelet-korlátos — a kódban ellenőrizve.
>
> **A program szintjén** (mindkettő a **címzett** szeletében él, ettől korlátos a számlálás):
>
> ```
> Felhatalmazas — szerzője 2. lépcsős;  entitas = a felhatalmazott szelete
> Tanusitas     — szerzője tanúsító;    entitas = a tanúsított szelete
>
> tanusithat(X) = |X szeletében a KÜLÖNBÖZŐ, 2. lépcsős felhatalmazók| >= N
> lepcso2(X)    = |X szeletében a KÜLÖNBÖZŐ, tanúsítható tanúsítók|    >= 3
> ```
>
> #### ⚠️ D58 — A PAPÍR NÉLKÜLI EMBER (ebben a verzióban)
>
> A felhatalmazott tanúsító **kérheti az igazolványt** — *„okkal, hiszen több embert is
> képvisel”*. A **D45** betűje sértetlen (egyetlen, egyforma tanúsító-mondat), de a
> gyakorlatban **papír nélkül nem lesz pénztárca**.
> ⭐ **A hatóköre szűk:** ez **csak a 2. lépcső**. A papír nélküli ember **teljes jogú
> e-ember marad** — alkot, tudatpontot oszt, javasol és **szavaz**.
>
> #### ✅ D54 — A KÉSZÜLÉK-FELFEDEZÉS SEGÉDESZKÖZ, NEM ADATFORRÁS
>
> ⛔ Az automatikus közelség-érzékelés **pont azt adná ingyen a támadónak, ami a legdrágább
> neki** (egy készülék ezer azonosságot sugározhat), és a mérés szerint **épp a valódi
> emberekhez kötés rejti el a szigetet**. ⭐ Marad: a készülék **javasol**, az ember **dönt**.

> ### ⭐⭐ D55 (2026-09-06): A NYÍLTSÁG — a D49/c 1. pontja felülírva
>
> A **D49/c** első védőkorlátja tiltotta a személyre szóló jelzést. ⚠️ **De a mérés szerint
> csak a személyre szóló alak működik:** a koino-szintű összesítés (a 8 legtöbb
> bemutatkozású ember részesedése) támadóval **1–3%**, támadó nélkül **1%** — vagyis **nincs
> jelzés**.
>
> > **Csaba döntése:** *„felülírom. Az első közösségben fel kell vállalnia mindenkinek a
> > nevét, a települését, a bemutatkozásait… Mivel nincsen kormány-garancia arra, hogy
> > 1 ember = 1 e-ember, ezért csak egymást tudjuk hitelesíteni, ahhoz meg elenged-
> > hetetlen, hogy közzétegyünk »személyes« dolgokat is. A koino a nyíltságról szól.”*
>
> ⭐ **Az indoklás szerkezeti:** a koino elutasítja az állami és a biometrikus azonosítást
> (D7, D18) — **nem marad más, mint hogy az emberek egymást hitelesítik**, ahhoz pedig
> látniuk kell egymást.
>
> ⭐⭐ **A megfogalmazás, ami a tiltás lényegét megőrzi:** a jelölés **soha ne azt mondja,
> hogy „gyanús”**, hanem hogy **„MÉG NEM ÉRTÜNK ÖSSZE”** — tény (D49/b sértetlen), a
> **kapcsolatról** szól és **szimmetrikus** (nem tud stigmává válni), és ⭐ **önjavító**:
> ha bemutatkoznak, eltűnik; hamis azonosságnál nem.
> ⚠️ **A D49/c 2. és 3. pontja ÁLL:** a jelzés tájékoztat, nem jogosít.

> ### ⭐⭐⭐ D59–D60 (2026-09-06): A LÁNC ÉS A MEGBÍZÁS
>
> #### D59 — az ellenőrzés a gyökérig megy, mert MÉRVE olcsó
>
> *„Tag/tanúsító volt-e a meghívó?”* rekurzív kérdés. Csaba állítása: *„nem lenne annyira
> szterteágazó és mély, mivel nincsen szabad tanúsítgatás, ezért »középre« fognak mutatni
> a láncok.”* ⭐⭐ **Megmérve — igaza lett:**
>
> | közösség | ős-halmaz (hány embert kell megnézni) | mélység |
> |---|---|---|
> | 1 500 | **17,7** | 2,9 |
> | 6 000 | **30,1** | 3,7 |
> | 20 000 | **40,7** | 4,3 |
>
> **Logaritmikus, kettőzésenként kb. +6 ős** — a láncok összefutnak. ⭐ És a költség
> **egyszeri**: a **D47** befagyasztás miatt akiről egyszer eldőlt, az nem változik.
> ▶️ **A `D` mélység-korlát tehát elhagyható szelep**, nem szükség — arra való, ha
> szeletek hiányoznak.
>
> #### ⭐ D60 — a felhatalmazás MEGBÍZÁS, nem pontszám
>
> *(Csaba felvetette a „becsületesség pont” nevet.)* ⛔ Egy nyilvános **jellem-szám**
> hírnév-rendszerré romlik — pontosan az, amit a **D18/1** kizárt és a **D49/b** tilt.
> ⭐ **A feloldás ugyanaz a fogás, ami a „még nem értünk össze”-nél bevált:** ne
> *„becsületesség: 27”*, hanem **„27-en bízták rá a tanúsítást”** — tény, és nem róla szól,
> hanem arról, amit **mások tettek**.

> ### ⛔⛔ ÉS AMIT A 2026-09-06-I MÉRÉSEK MEGDÖNTÖTTEK — ne induljon el rajtuk senki
>
> *Teljes jegyzőkönyv: [`eredmenyek.md`](../meres/eredmenyek.md) 11–12.*
>
> - ⛔ **A `k` tanúsítás + keret vonala (D44) TÁRGYTALAN** — a két lépcső kiváltotta.
> - ⛔ **A jogosítási küszöb ELREJTI a szigetet:** 100% / 0% helyett **91% / 16%**, mert
>   minden hamisat egy valódi emberhez kényszerít. ⭐ *Egy teljesítendő küszöb egyben
>   hitelesítő pecsét is* — ez a 8/c tanulságának megismétlődése.
> - ⛔⛔ **A SÉTA (a „bemutatkozások tengere”) a LEGGYENGÉBB láncszem**, nem a legerősebb:
>   sok megtévesztettnél **43–74% / 31–61%**. A **D50** hordozó-döntése áll, de **a tenger
>   nem védelem** — a sok kis híd feloldja a szigetet a tengerben.
> - ⭐⭐ **A VÉDELEM A KONTRASZT:** *„hány olyan embert tanúsítottál/ismersz, akinek nincs
>   önálló élete a közösségben?”* — becsületes alapvonal **0,3**, megvett tanúsítóé több
>   száz. **100% / 9–25%**, minden támadó-változat és arány ellen. ⭐ Olcsó is: nincs séta,
>   nincs élő kapcsolat.
> - ⭐⭐⭐ **ÉS A TÖRVÉNY:** a visszacsatolással (a közösség visszavonja a megbízást) a kár
>   **880 → 120**, és **kár = a támadó üteme × az ébredés ideje** (40 · 120 · 240 · 440 a
>   0/2/5/10 körös késésnél). **Lineáris, nem exponenciális — a hurok mindig bezárul.**
>   ⭐ Ezért a gépi segítség értéke **az ÉSZREVÉTELBEN** van, nem a döntésben: a program
>   **mutasson**, a **közösség döntsön** (D46).

> ### 🔨 D61–D63 (2026-09-06 este): AMI A MEGÉPÍTÉS KÖZBEN SZÜLETETT
>
> *A Szakasz 4 kódolása közben három olyan kérdés merült fel, amit a terv nem látott előre.
> Részletek: [`szakasz4_terv.md`](szakasz4_terv.md) 9/c.*
>
> #### ⭐⭐⭐ D61 — A BULI MINT KÉZBESÍTÉSI IGAZOLÁS (Csaba)
>
> **A kérdés, ami előhozta** *(Csaba)*: *„azt mondod, hogy aki már egyszer lehetett
> tanúsító, azt a program mindig fogja engedni tanúsítani?"* — és igen, addig így volt.
>
> ⚠️ **Claude két hibája, amit Csaba javított ki:** ① a **lassúságra** hivatkoztam
> védelemként, amit az 5. szabály jegyzete kifejezetten tilt; ② azt mondtam, hogy globális
> óra sem segítene, mert *„nem az óra hiányzik, hanem a kézbesítési igazolás"* — az utolsó
> fele igaz, **de a buli ÉPPEN kézbesítési igazolás**.
>
> **A megoldás — `Lattam` esemény:** a bulikörben mindenki **aláírja, meddig lát** a saját
> szeletében. ⭐⭐⭐ **És ettől lesz erős: a saját láncban VAN sorrend** (a `sorszam`, amit
> csak a szerző írhat). Ha egyszer aláírtam, hogy látom a visszavonást, **minden későbbi
> saját eseményem bizonyíthatóan azután keletkezett — globális óra nélkül.**
>
> - **saját, aláírt állítás**, nem kívülről ráerőltetett igazság;
> - aki offline volt, **nem írt alá semmit** → rá nem vonatkozik (D19);
> - ⛔ **de a teljes állapot ujjlenyomata NEM lehet globális** (a szeletelés óta senki nem
>   ismer minden eseményt) — az elismerés ezért **szeletenkénti**.
>
> #### ⭐⭐ D62 — A BEMUTATKOZÁS LÁNC-ESEMÉNY, ÉS CSAK KÖLCSÖNÖSEN SZÁMÍT (Csaba)
>
> ⚠️ **A D50 hordozó-döntése felülírva.** *Csaba: „miért probléma a társas térkép? Nem
> mondtam olyat, hogy ezt el kell kerülni… épp az rajzolná ki a tengert."* — és igaza volt
> abban is, hogy **ez az aggály nem tőle származott**, hanem Claude-tól (8/e).
>
> - **lánc-esemény**, a másik szeletébe — mint minden más állítás;
> - ⭐⭐ **kölcsönös, vagy sehogy**: egyoldalúan a támadó **ingyen gyártana sűrűséget**, pont
>   azt, amit a jelzés keres. Amíg a másik fél nem írta alá, **egyik oldalon sem** számít;
> - ⭐ **a kölcsönösség ellenőrzése ingyen van** — két meglévő kérdés metszete: a szeletem és
>   a saját láncom.
>
> ⚠️ **Amit tisztázni kellett:** a térkép **nem menti meg a sétát** (a hamisak sok
> megtévesztettnél tényleg össze vannak kötve). ⭐ **A valódi haszon:** a kontraszt-jelzés
> eddig a lánc RITKA gráfján futott — egy frissen érkezettnek 1-2 szála, egy üres
> azonosságnak 1 —, és **épp ez volt a 9–25% téves megjelölés oka**. A bemutatkozásokkal a
> valódi embernek több tucat szála lesz: **a különbség kinyílik.**
>
> #### ⏸️ D63 — A `lancGyoker` JELENTÉSE RÖGZÍTVE, A MEGVALÓSÍTÁS KÉSŐBB
>
> A 3.1-ben lefoglalt mező (ma mindig `null`) **most kapott fogyasztót**: a **D61** ereje azon
> áll, hogy a saját láncban van sorrend — ⚠️ **ezt a saját lánc kettéágaztatása törné meg**.
> Ma ezt az `elagazasE` fogja meg, de **csak ha mindkét eseményt tartjuk**; a szeletelés óta
> gyakran csak egy darabot tartunk.
>
> **A jelentés:** minden esemény egyetlen lenyomattal elkötelezi magát a szerző **egész
> addigi láncára** — ettől a **kettős lánc bizonyítéka túléli a szeletelést**.
>
> ⏸️ **De nem most épül meg:** a mező bennhagyása ingyen van, a kivétele drága, és **nincs
> mérésünk arról, hogy sürgős**. ⭐ *Ez a 9. szabály alakja: a szerkezet és az illesztés
> kész, a megvalósítás mérés alapján jön.*
>
> #### ⛔ ÉS AMIT ELVETETTÜNK: A SÉTA
>
> **Mérve gyenge** (43–74% / 31–61% sok megtévesztettnél), **és az eredeti szerepe megszűnt**:
> a séta azért létezett, hogy térkép nélkül lehessen mérni — a D62 óta a bemutatkozások a
> láncon vannak. ⭐ *A gondolat mégsem volt hiába: a tengerből jött a kontraszt-jelzés, ami
> ma a védelem.*

### 🕐 AZ IDŐ ÉS A LEZÁRÁS — öt felírt irány (2026-08-29, Csaba ötleteiből)

*A D33–D35 után Csaba felvetette: ha valaki nem talál postaládát, a szavazata késhet — mit
kezdjünk ezzel? A beszélgetésből öt irány maradt, egyik sem eldöntve. ⚠️ **A szavazási
rendszerhez most NEM nyúlunk.***

**1. ✅ „Kik nem szavaztak az aktív tulajdonosok közül" — ma is kiszámítható.**
Nem kell hozzá semmi új: az aktív tudatpont-tulajdonosok listája adja a részvételi arány
nevezőjét, a szavazatok pedig az eseményekből jönnek — a kettő különbsége a keresett
halmaz. Determinisztikus (D17), új esemény-típus nélkül. **Megépíthető bármikor.**

**2. ⭐⭐ A HATÁRIDŐKOR: lezárható-e tisztességesen?** *(Csaba ötlete, és a legerősebb.)*

⚠️ **A határidő NEM rövidül ettől** — ez nem gyorsítás. *(Egy korábbi jegyzet tévesen
korai lezárásként írta le; Csaba helyreigazította.)* A szabály **csak a döntési idő
lejártakor** lép működésbe, és csak akkor, ha vannak **régóta néma aktív tulajdonosok**:

| A határidőkor | Mi történik |
|---|---|
| mindenki szavazott, vagy a nem szavazókról tudjuk, hogy elérhetőek voltak | **lezárul**, ahogy ma |
| vannak néma aktív tulajdonosok, **de a szavazatuk nem fordíthatná meg** az eredményt | **lezárul** — az eredmény biztos, akárhogy szavaztak volna |
| vannak néma aktív tulajdonosok, **és a szavazatuk megfordíthatná** | ⚠️ **nem zárható le tisztességesen** → halasztás vagy jelzés |

**Amit véd:** hogy ne mondjunk ki eredményt olyanok feje fölött, akik nem *nem akartak*
szavazni, hanem **nem tudtak** — mert nem találtak postaládát. A számítás ugyanaz az
egész-aritmetika, amit már használunk (legrosszabb és legjobb eset, kereszt-szorzással).

⚠️ A halasztás csak **korláttal** épülhet meg — különben egyetlen hallgató ember örökre
megállíthatna bármit. A maximum döntési idő (D4) ezt már lefedi.

**3. 🆕 A „nem tudunk róla" halmaz szűkítése az események `ido` mezője alapján.**
Aki nem szavazott, de a szerkesztési vagy általános javaslat óta **más eseményt tett**, arról tudjuk, hogy aktív volt.
⚠️ **Korábban tévesen azt írtam, hogy ez nem lehet determinisztikus** — de igen: az `ido`
az **aláírt eseményben** van, tehát mindenki ugyanazt látja. *(Ami NEM használható: a
„mikor kaptam meg" — az helyi megfigyelés, sehol nincs rögzítve.)*
Hamisíthatatlanabb változat: **oksági bizonyíték** — nem lehet olyan eseményre hivatkozni,
ami még nem létezik. ⚠️ De ez az **esemény szerkezetét** érintené (kanonikus alak) → **nem
nyúlunk hozzá menet közben.**

**4. ⭐ MEDIÁN-IDŐ a hazug óra ellen — ez új, és talán a legértékesebb.**
Ma a határidőt **a javaslattevő órája** adja, és minden szavazatot **a saját szerzője
órája** szerint ítélünk meg. Egyetlen hazug óra tehát számít.
A koino a küszöböknél már **mediánt** használ, épp azért, mert *„csak létszámmal
billenthető, szélsőértékkel nem"* (D4). **Ugyanez alkalmazható az időre**: ha a mérvadó idő
a résztvevők medián-ideje, egyetlen hazug óra nem mozdít semmit. *(A Bitcoin is a
szomszédok idejének mediánját használja.)*

> ⚠️ **PONTOSÍTÁS (2026-08-29): a medián-idő NEM a társkereséshez kell.** Csaba felvetette,
> hogy ha az eszközöknek egyszerre kell keresniük a társakat, akkor a medián-időt előre
> kellene venni. A megépítés közben kiderült, hogy **két különböző dolgot** hívunk
> „egyidejűségnek": az **átfedéshez** (mindkét fél ébren van ugyanabban az ablakban) elég
> egy ütem, közös óra nélkül — a **randevúhoz** (ugyanaz a másodperc) kellene közös óra,
> de az csak a lyukfúrásnál (E. lépés) merül fel. Ráadásul a randevúnál a hazug óra csak a
> hazudót bünteti, tehát nincs mit védeni. **Megmérve: a csere-réteg egyetlen óra-hivatkozást
> sem tartalmaz.** A medián-idő tehát ott marad, ahol értéke van: a **lezárásnál**, ahol
> valaki nyerhet a hazugsággal. Részletek: [`szakasz2_terv.md`](szakasz2_terv.md).

**5. A jegyzőkönyv igen, az ítélet nem.**
Késve érkező szavazat **megjelenhet** a jegyzőkönyvben („a lezárás után érkezett" —
a `kesoiSzavazatok` mezőt már számoljuk), de **nem írhatja át a kimondott eredményt**.
E nélkül elesne a lezárási szabály (`e4cd10b`), és semmire nem lehetne támaszkodni.

⚠️ **Ami továbbra is nyitott:** a visszadátumozás teljes válasza a **kötegelés** (D21,
Szakasz 4). Addig friss kulccsal vagy hosszú tétlenség után szabadon lehet dátumozni —
ez **drágítja** a csalást, nem zárja. A kód ezt ki is mondja a `javaslatSzamitas.js`-ben.

⭐ **És egy tágabb haszon, amit Csaba emelt ki:** azt látni, **ki nem jelentkezett régóta**,
nem csak a szavazásnál fontos — ez mutatná meg a **szétszakadást** is (a D33 új
kockázata), a koino terjedésének egészségét, és emberi okból is érdekes.

> ### 🔀 MÁSODIK FORDULAT (2026-08-28): NINCS BÖNGÉSZŐ
>
> **D29** — *„Tulajdonképpen hagyjuk is el a böngészős részt, mert csak bezavar. A tiszta
> P2P kapcsolatra koncentráljunk."* A koino **önálló program**, ami a készüléken fut; a
> böngésző később lehet egy kliens, de nem ő szabja meg, mire képes a koino.
>
> Indoka mérhető: a Szakasz 2 tervezésekor minden akadály **böngésző-korlát** volt, és a
> döntő az, hogy **egy lap nem tud fogadni kapcsolatot** — ezért kell neki jelzőpont, STUN
> és továbbító. A koino magja eközben **már ekkor is futott böngésző nélkül**, változtatás
> nélkül; a böngésző-függés a tárban volt.
>
> **A Szakasz 1 ezzel átköltözött:** fájl-alapú tár, parancssori arc, és a 90 önpróba
> `node meres/mind.js`-szel fut. A böngészős nézet és a próbaoldalak megszűntek
> (a git történetében megmaradnak).

**63 tervezési döntés áll (D1–D66; a D48 elvetve, a D44/D51/D53 pedig 2026-09-06-án
tárgytalanná vált — mindegyik okával együtt
megőrizve).** 2026-08-25-én három elméleti hidat építettünk
(kulcskezelés, konszenzus, identitás) — Csaba döntése alapján: *előbb elméletben hidaljuk
át a legkritikusabb problémákat, és csak utána jön a részletes terv és a kódolás.*

> ### 🔀 FORDULAT (2026-08-26): P2P AZ ELSŐ KIADÁSTÓL
>
> Három döntés írta át a végrehajtás tervét — az elméleti hidak **érintetlenül** maradtak:
>
> - **D22** — nincs központi szerveres kiadás; *„a kis családi közösségeknek is P2P-nek
>   kell lenniük"*. Ezzel a *„ne újraírás legyen, hanem feloldódás"* vezérelv elesett, és
>   helyébe lépett: **a régi koino a prototípus, az új a készüléken kezdődik.**
> - **D23** — a nyelv **JavaScript marad**; a nyelvhatárt a H6 réteg-besorolása jelöli ki
>   (a `mag` 8 mező, a `gondolat` 73 — nem a programot kell nyelvre választani, legfeljebb
>   a magot).
> - **D24** — a meglévő adat sem költözik: **új regisztráció** lesz. Ezzel a **Szakasz 0
>   (híd-feladatok) lezárult**, egyetlen elkészült termékkel: a **H6 adat-osztályozással**.
> - **D25** — **A BELÉPŐ TÉR**: a koinok családfája. Az azonosság és a tanúsítások
>   **közösek a térben**, a küszöbök, szabályok, gondolat és a pénz **koinonként külön**.
>   *Az azonosság közös, a jogosultság helyi.* A tér a **tartós mag második hasznosítása**
>   — új mechanizmus nélkül.
>
> **A következő lépés: a lépés-sorrend Szakasz 1-e — „A HELYI KOINO".**

Indoka szó szerint: *„ha az lesz a vége, hogy ez lehetetlen, akkor tényleg nem
világmegváltás lesz belőle, hanem csak esetleg egy hasznos program, és akkor úgy is állok
hozzá."*

### A nyitott kérdések állapota

| # | Kérdés | Állapot | Mi oldotta meg |
|---|---|---|---|
| N1 | Tartós mag | ✅ **lezárva** | mi: D14 · hogyan írható: D17 · **replikáció: D21** |
| N2 | GDPR ↔ megmásíthatatlanság | ✅ **lezárva** | D14 (a felejtés az alapállapot) |
| N3 | Titkos-ellenőrizhető szavazás | 🟡 **átfogalmazva** | kicsiben elvi korlát, nagyban létező tech |
| N4 | Tanúsítási szabályok | ✅ **lezárva** | D18 |
| N5 | Forráskód-kormányzás | ✅ **lezárva** | D12, D13 |
| N6 | Elérhetőség / replikáció-padló | 🟡 **fele lezárva** | a „szellem-kártya" szabály kiváltotta; a botok/napirend-manipuláció nyitva |
| N7 | Védelmi rétegek | ✅ lezárva (2026-07-16) | D5–D7 |
| N8 | Személy-alapú konszenzus | 🟡 **nagyrészt** | D17; nyitva az érvényesítő-kiválasztás |
| N9 | Elismerés + kinevezés | 🟡 kiterjesztve | D15 (helyreállító bizottság), D18/3; a terv hiányzik |
| N10 | Pénz-paraméterek | 🟡 részben | D16 (tempó), D18/8 (osztalék), D20 (öröklés); a paraméterek nyitva |
| N11 | Emberiség-lépték | 🟡 elemezve | verdikt: szeletelt architektúrával megvalósítható |

**Négy kérdés teljesen lezárult** (N2, N4, N5, N7), a többi részben.

### Ami VALÓBAN nyitva maradt

1. **Érvényesítő-kiválasztás** — befolyásolhatatlan véletlen *(N8)* — **az egyetlen valódi
   kutatási kérdés**, és a lépés-sorrendben a legkésőbbi szakaszok egyikében (5.) ül
2. **Nagy léptékű titkos szavazás** — technológia-választás *(N3)*
3. **Botok, napirend-manipuláció** — ez társadalmi probléma, nem technikai *(N6)*
4. **Az elismerés-rendszer és a kinevezés terve** *(N9)*
5. **A pénz paraméterei** *(N10)* — de a **D13/b** szerint ezeket nem kell eltalálni
6. **A teljes mérnöki munka** — ami nem elméleti kérdés
7. 🆕 **A TERJESZTÉS: hogyan jut a program a készülékre.** *Csaba kérése (2026-08-28): a
   végleges verzió legyen **telepíthető a koino.hu-ról** is.* Felírva követelményként.
   ⚠️ Ez **nem mond ellent a D29-nek** (a koino nem böngészőben *fut*) — a letöltés
   terjesztés, nem futtatás; a program utána a weboldal nélkül is működik. **De egy
   feszültséget kimond:** egy weboldal központi terjesztési pont, és aki megszerzi, hamis
   programot oszthatna. A választható válaszok (aláírt kiadás, nyilvános forrás,
   több forrás, a D12 verzió-entitása) a
   [`telepites_telefon.md`](telepites_telefon.md) 7. pontjában vannak — **a döntés még
   nincs meg**. Ami mérnöki munka: Androidon ez **APK**-t jelent, amiben benne van a
   Node-futtató is (ma ezt a Termux adja, végleges kiadásban nem várható el).

**A lépés-sorrend** (lentebb, saját szakaszban) megmutatja, hogy ezek közül **egyik sem áll
az első három szakasz útjában** — a helyi koino, a kapcsolat és a bizalmi háló megépíthető
anélkül, hogy bármelyik nyitott kérdésre válaszolnánk.

### A legfontosabb szerkezeti felismerések

- **A tartós mag és a globális konszenzus ugyanaz a halmaz** (D17) — amikor a D14
  összezsugorította a magot, **három probléma zsugorodott vele**: a GDPR-ütközés, a
  konszenzus és a replikáció.
- **A konszenzus biztonsága = az identitás-réteg biztonsága** (D17) → az identitás **a
  gerinc**, elsőként kell állnia; ez szabja meg a Fázis 2 sorrendjét.
- **Nem öt problémánk van, hanem egy, ami ötször jelenik meg: a KÖZTES MÉRET** (D18/0) —
  ahol a közvetlen ismeret már nem véd, a gráf szerkezete még nem. Egyetlen stratégiai
  válasz: a D11/D13b minta (a drágább képességek a háló erősödésével nyílnak).
- **A „lassú, nyilvános, megtámadható" mintát háromszor mondtuk ki** (D15, D16, D18) — és a
  **D19** adja meg a hiányzó „hol"-t.

### Az őszinte mérleg

> **Nem ütköztünk falba egyetlen kritikus ponton sem.** Egyetlen valódi kutatási függés
> maradt — az **identitás** —, és annak a nehezebbik felét az **EU csinálja meg** (EUDI,
> jogi kötelezettséggel), a másik felére pedig van élő precedens (a Duniter bizalmi hálója
> működik, csak kicsiben: 8 449 tag 6,5 év alatt).

**A kutatási kockázat nagyrészt mérnöki kockázattá és paraméter-választássá alakult.**

**De:** az elméleti híd **nem működő rendszer**. A D17–D20 levezetése **saját
következtetés**, nem kész szakirodalom — kódolás előtt elosztott rendszerek irodalmához
kell mérni. A vita 9. pontjának záró mondata változatlanul érvényes: *a bizonyítást a
működő közösség adja majd.*

---

## Összegzés — a vita döntései egy pillantásra (2026-07-17)

| # | Döntés | Egy mondatban |
|---|---|---|
| D1 | Identitás | Meghívásos bizalmi háló az alap + a közösség által felhatalmazott, auditálható, visszavonható meghívó-kibocsátók (kormány/eIDAS beilleszthető). |
| D2 | Szavazás | Titkos, de ellenőrizhető — kiváltságos adatkezelő nélkül; a nyílt szavazás elvetve; e-mail privát. |
| D3 | Tárolás | A tudatpont tárolási vállalás is; két adatosztály: tudatpont-replikált tartalmi réteg (elveszhet) + tartós mag (soha). |
| D4 | Küszöbök | Medián-alapú érték javaslatok + felelősség-elv; kötelező elem a küszöbváltozás-értesítés. |
| D5 | Lánc szerepe | Csak a tartós mag őrzése és szabály-érvényesítése; a védelem rétegzett, minden támadásnak saját gazdája. |
| D6 | Adatvédelem | A láncra személyes adat soha — csak kriptográfiai bizonyíték; a név a tartalmi rétegben él. |
| D7 | Konszenzus | Személy-alapú (egy ember = egy érvényesítő hang) — vállalt kutatási terep. |
| D8 | Szerkesztési vagy általános egyezmény | A TÉNY a láncon örök; a HATÁLY a tartalmi rétegben elavulhat — a lánc a levéltár, a tartalmi réteg az élő jog. |
| D9 | Kód | Konszenzuális önfrissítés (egyezmény-vezérelt, időzáras, hash-ellenőrzött) + a visszautasítás/fork joga. *(A „vésznyílás" keret a D13-ban felülírva: normál üzemmód.)* |
| D10 | Pénz | Alkotmányos kibocsátási szabály + egyenlő osztalék minden e-embernél; hozam-ígéret nincs; vagyon ≠ hatalom. |
| D11 | Pénz-ütemezés | Pénz csak az identitás-réteg éles bizonyítása után (az osztalék a hamis regisztrációt pénznyomtatóvá tenné). |
| D12 | Kód-kormányzás | Három szint: a verzió-entitás a koino-n BELÜL él (önalkalmazás, nincs regresszus), a koinok sokasága fölött pedig NINCS kormányzat — ott nincs mit eldönteni. A térkép nem kormányzat. |
| D13 | A koino mint eszköz | Bárki indíthat koinot; a fork normál üzemmód, nem vésznyílás; az egység az ADATBÁZIS. A skálázás nem opcionális — a legfőbb koino evolúciósan jön létre. **D13/b:** a paramétereket nem eltaláljuk, hanem koinonként szétosztjuk. |
| D14 | Tartós mag | A csalás-elleni CSONTVÁZRA szűkül (azonosság-egyszeriség, később pénz); minden más — a **szerkesztési vagy általános egyezmény is** — a tudatpontot követi és elfelejthető. → **N2 (GDPR) megoldva.** |
| D15 | Kulcs | A kulcs HITELESÍT, nem titkol — a lopás minden kára visszafordítható, kivéve a pénzt. A helyreállítás TÖBB FÜGGETLEN TANÚBÓL áll (háló + opcionálisan EUDI + opcionálisan választott bizottság); a bizottság **tanú, nem hatóság**. |
| D16 | Pénz-tempó | Az irreverzibilitás DÖNTÉS, nem törvény: a nagyobb átutalás késleltetve, nyilvánosan, az ablakban megtámadhatóan megy — értesítéssel, **külön csatornán**. A kulcslopás így túlélhető. |
| D17 | Konszenzus | A globális egyetértés hatóköre = a tartós mag (D14), semmi más; minden egyéb saját lánc-következetesség + determinisztikus számítás. **A konszenzus biztonsága = az identitás-réteg biztonsága** → az identitás a gerinc, elsőként kell állnia. |
| D18 | Identitás | **Pozíció, nem darabszám** (távolság-szabály, Duniter-precedens) + **folytonos igazolás** (kockázati korlát, SOHA nem hang). Megújítás helyett **tevékenység = életjel**; a halál megtámadható tanúsítás. ⚠️ Az aláírás a KULCS használatát bizonyítja, nem az EMBER életét (kulcs-öröklés) → a védelem a D20 ösztönző-szerkezete. **Osztalék csak hitelesítettnek** — birtoklás, keresés, befektetés mindenkinek. |
| D19 | Rendszer-gondolat | A program **BEJELENTŐ, nem BÍRÓ**: ellentmondásnál gondolatot hoz létre, a közösség dönt, általános egyezmény zárja. Ez adja meg a D15/D16/D18 hiányzó „hol"-ját. Zárt lista, felismerhető, gazdát kap, határidőre alapértelmezett kimenet. A **vita** a tartalmi rétegben marad, csak a **kimenet** megy a magba. |
| D20 | Öröklés | **Pénz igen; tudatpont és azonosság soha.** Nem csak méltányosság: **ösztönző-védelem a kulcs-öröklés ellen** — a családot cinkosból egymás őrzőjévé alakítja. Az egyenlő osztalék miatt a dinasztikus koncentráció magától gyengül. |
| D21 | Mag-replikáció | **Ujjlenyomat + bizonyíték** (a tároló nem tud hazudni → bizalmi helyett elérhetőségi probléma). **Három réteg:** önkéntesek · **mindenki tárolja a saját lapját** (~1 KB — az újjáépítés magja) · szeletelés később. **Napi kötegelés** → évi ~365 konszenzus-esemény, bármekkora koinonál. |

További lezárt kérdések: EUDI = belépési kapu, nem üzemi függőség — a meghívó-rendszer
MELLÉ jön (~2027), nem helyette; nincs regisztrációs korhatár (16 alatt szülői lépés);
emberiség-lépték: megvalósítható szeletelt architektúrával (N11); a koino DAG-ja =
entitás- és e-ember-láncok hálója vékony globális horgonnyal (N8).
Az 1. fázisra háruló feladatok: [fejlesztesi_terv.md](fejlesztesi_terv.md) V1–V8.

---

## A vízió-vitában MEGHOZOTT tervezési döntések (a Fázis 2 alapjai)

*(Részletes érvelés és előzmények: [vizio_kritikak.md](vizio_kritikak.md), pontonként.)*

### D1. Identitás — meghívásos bizalmi háló + felhatalmazott kibocsátók (vita 1. pont)

- Új e-embert meglévő e-emberek tanúsítanak (csak azt: valódi személy, még nem
  regisztrált). Minta: Duniter/Ğ1 (több független tanúsító, meghívás-korlátok,
  bizalmi-gráf szabályok, visszavonhatóság).
- A közösség FELHATALMAZHAT kibocsátókat (embereket, szervezeteket, akár kormányokat),
  hogy meghívót adjanak pl. minden választójogosultnak — a kibocsátónál nem keletkezik
  többlet-adat; a kibocsátott meghívók száma nyilvános és auditálható; a felhatalmazás
  visszavonható. Az állami eIDAS-tárca később beilleszthető mint kibocsátó.
- ŐSZINTE KOMMUNIKÁCIÓ: a duplikátum-kizárás nem abszolút („a szabályok valószínűtlenné
  teszik", nem „a program ellenőrzi").

### D2. Szavazás — titkos, de ellenőrizhető, kiváltságos adatkezelő nélkül (vita 3. pont)

- A nyílt („kézfeltartásos") szavazás ELVETVE (kikényszeríthető szavazatvásárlás +
  önkiválasztási torzítás miatt).
- Cél: az EREDMÉNY hitelesíthető, az egyéni szavazat nem visszafejthető; senkinél nincs
  többlet-adat. Technológiai irány: zero-knowledge / homomorf titkosítás (kutatás-közeli
  — CÉLKÉNT kommunikálandó, nem kész képességként).
- Átmenet a Fázis 1-ben: a szavazat titkos a többi e-ember felől; az üzemeltető
  technikailag láthatja — ezt KIMONDJUK.
- A tudatpont nyilvános marad (a tároláshoz is kell), de PRIORITÁST fejez ki, nem
  véleményirányt — a nyilvános „mi fontos nekem" és a titkos „mit gondolok róla"
  elvi szinten szétválik.

### D3. Tárolás — a tudatpont tárolási vállalás is (vita 4. pont)

- Egy entitást a tudatpont-tulajdonosainak készülékei tárolnak; a tudatpont-rendszer
  elérési utat is ad az adathoz. Amihez senki nem rendel pontot → közösségi felejtés
  (a koino törli). Kevés tulajdonosú entitás elveszhet — vállalt működés.
- KÉT ADATOSZTÁLY:
  - **Tartalmi réteg** — tudatpont-replikált, elveszhet, közösségi felejtés.
  - **Tartós mag** — NEM veszhet el: regisztrációk (duplikátum-védelem), szavazási
    eredmények, SZERKESZTÉSI ÉS ÁLTALÁNOS EGYEZMÉNYEK (a szerkesztési vagy általános egyezmény attól egyezmény, hogy kötelez). Mindig,
    mindenhol replikált — lényegében a blokklánc-szerű réteg. (Pontos gondolata és
    működése NYITOTT — lásd N1.)
- Törlés-szemantika P2P-ben: BEST-EFFORT — „nem szolgáljuk ki és nem replikáljuk tovább,
  a példányok elsorvadnak"; fizikai megsemmisülés nem ígérhető. Kimondva kommunikáljuk.

### D4. Küszöb-kormányzás — medián + felelősség-elv (vita 2. pont, ✅ lezárva)

- A küszöbértékeket a tudatpont-tulajdonosok érték javaslatainak MEDIÁNJA adja; a medián
  „matematikailag is szavazás" — csak létszámmal billenthető, szélsőértékkel nem.
- **Felelősség-elv:** amit a tulajdonosok nem védenek be érték javaslatokkal, azt a
  rendszer nem védi helyettük; a többség erejével egy entitás felülírható/lezárható —
  ez a közösségi moderáció, nem hiba.
- Természetes fékek: a beavatkozás tudatpontba kerül (véges keret + felmenő-szabály),
  nyilvános (felismerhető mintázat), és a minimum döntési idő reakció-ablak.
- **KÖTELEZŐ ELEM: küszöbváltozás-értesítés** — a tulajdonosok riasztást kapnak, ha az
  entitásuk érvényes küszöbei jelentősen változnak → a passzív többség „alvó
  immunrendszer". (Már a Fázis 1-ben megépítendő — lásd H1.)

### D5. A lánc hatóköre: CSAK a tartós mag (vita 5. pont, 2026-07-16)

- A blokklánc/DAG szerepe a koinoban: a tartós mag őrzése (megmásíthatatlanság) és
  szabály-érvényesítése (a csomópontok csak protokoll-szabályos bejegyzést fogadnak el,
  pl. „egy e-ember egy szerkesztési vagy általános javaslatra egyszer szavaz") + bárki általi ellenőrizhetőség.
- A tartalmi réteget a tudatpont-replikáció viszi (D3) — annak NEM kell lánc.
- A „manipuláció ellen véd" állítás rétegzett védelemmé bontva: kamu emberek → D1;
  szavazat-kényszer → D2; múlt-átírás + szabálysértő bejegyzés → lánc; szabályok
  elfoglalása → N5; bot-áradat/napirend-tolás → D4 + moderáció; konszenzus-elfoglalás
  → D7/N8.

### D6. Személyes adat SOHA a láncra (vita 5. pont, 2026-07-16)

- A láncra csak kriptográfiai bizonyíték kerül (hash/kötelezettségvállalás), amiből az
  eredeti adat nem állítható vissza, de a birtokosa bizonyíthatja, hogy az övé.
- A név és minden személyes adat a tartalmi rétegben él, ahol a törlés/kilépés kezelhető.
- Ezzel a lánc-szintű GDPR-ütközés (megmásíthatatlanság ↔ törlési jog) megszűnt;
  a kilépés tervezése az N2-ben folytatódik.

### D7. Konszenzus-irány: személy-alapú konszenzus (vita 5. pont, 2026-07-16)

- Nem proof-of-work (számítási erő) és nem proof-of-stake (vagyon) — mindkettő
  pénz-arányos hatalom, a „mindenki egyenlő" elv tagadása.
- Cél: egy ember = egy érvényesítő hang a lánc szintjén is, a D1 identitás-rétegre
  építve. Vállaltan kutatási terep („az egész koino projekt kutatási terep" — Csaba).
- Kidolgozása: N8.

### D8. Szerkesztési vagy általános egyezmény: TÉNY ↔ HATÁLY szétválasztása (vita 5. pont — Csaba megerősítette 2026-07-16)

- A TÉNY („a szerkesztési vagy általános egyezmény akkor, ott, érvényesen megszületett") a láncon, örökre.
- A HATÁLY (érvényben van-e, mennyire él) a tartalmi rétegben, tudatpont-vezérelten:
  elavulhat, felülírhatja új szerkesztési vagy általános egyezmény, elsorvadhat. Egy szerkesztési vagy általános egyezmény lehet hatályát
  vesztett, de soha nem meg-nem-történt. A lánc a levéltár, a tartalmi réteg az élő jog.
- Feloldja: az egyezmény-elavulás (közösségi felejtés) ↔ tartós mag (nem veszhet el)
  feszültséget.
- Kivétel-jegyzet: a kassza-mozgató szerkesztési egyezmény végrehajtása a láncon KIKÉNYSZERÍTHETŐ
  (a pénz a láncon él) — az egyetlen automatizálható való-világ-kar; a forráskód-egyezmény
  TELJESÜLÉSE ellenőrizhető (elfogadott kód hash-e vs. futó kód); minden más való-világi
  teljesülést az emberek ellenőriznek.

---

## Nyitott tervezési kérdések (a Fázis 2 feladatlistája)

- **N1. A tartós mag megtervezése** — 🟡 **KÉTHARMADA LEZÁRVA (2026-08-25).**
  - ✅ **MI kerül bele:** a **D14** megválaszolta — a csalás-elleni csontváz és semmi más
    (azonosság-egyszeriség, később pénz). A szerkesztési és általános egyezmények **kikerültek** belőle: azok is a
    tudatpontot követik.
  - ✅ **HOGYAN írható:** a **D17** vázolja — személy-alapú érvényesítés, lassú
    véglegességgel (D16); a hatókör olyan kicsi, hogy a konszenzus ritkán fut.
  - 🟡 **HOGYAN replikálódik: a megoldás ALAKJA megvan, a részletei nem (2026-08-25).**
    A tartalmi rétegre ezt az N6/D14 megoldja (a tudatpont a tárolási térkép) — de a tartós
    magra **épp az a lényeg, hogy NE a tudatponthoz kötődjön**, hiszen senki nem tesz rá
    pontot.
    - **MIÉRT KELL KICSINEK LENNIE — a valódi ok** (Csaba kérdésére): nem a tárhely ára. A
      mag az, amit **mindenkinek** tárolnia kell, mert amit nem tárolsz, azt nem tudod
      magad ellenőrizni — meg kell kérdezned valakit, aki tárolja. **És aki olyat tárol,
      amit más nem tud ellenőrizni, az kapuőr.** Ha a mag akkorára nő, hogy egy átlagos
      telefon nem bírja, akkor csak a jól felszerelt gépek tartják → **ők lesznek az
      érvényesítők → a koinonak megint lesz teteje → a D12 bukása.** *(A Bitcoin
      gyakorlatilag ezen bukott meg: a lánca akkorára nőtt, hogy teljes csomópontot már
      kevesen futtatnak.)*
    - **MÉRET-BECSLÉS (2026-08-25):** egy azonosság-rekord a magban durván **~600 bájt–1 KB**
      (nyilvános kulcs 32 B + állapot/dátumok ~20 B + néhány tanúsítás hivatkozással és
      aláírással ~500 B). Ebből: család (6 fő) 6 KB; falu (500) 0,5 MB; város (100 000)
      100 MB; **ország (10 millió) ~10 GB — ez már sok egy telefonnak.** Vagyis **még a
      minimális mag is méret-problémába fut, jóval a milliárd előtt.**
    - **A MEGOLDÁS ALAKJA:** nem kell mindenkinek a TELJES magot tárolnia ahhoz, hogy senki
      ne lehessen kapuőr. Elég, ha mindenki tárol egy **pici ujjlenyomatot** az egészről
      (néhány tíz bájt), és amikor tudni akarod, hogy „X regisztrált-e", **bizonyítékot**
      kérsz valakitől, aki tárolja. A trükk: a bizonyíték **ellenőrizhető az ujjlenyomat
      ellenében**, tehát **a tároló nem tud hazudni** — az adat kevés helyen van, de senki
      nem kapuőr, mert a kapuőrséghez hazudni kellene tudni. Bevált technika (a könnyű
      kliensek így működnek).
    - ✅ **A TERV MEGVAN (2026-08-25) — lásd D21.** Kapcsolódik: vita 4–5. pont, N11.
- **N2. ~~Kilépési jog kontra örök elszámoltathatóság~~** — ✅ **LEZÁRVA (2026-08-25)** a
  **D14** által. A kérdés az volt, hogyan fér össze a GDPR törléshez való joga a
  megmásíthatatlan, P2P-replikált adatbázissal. A D14 megszünteti az ütközést: **ha semmi
  nem marad örökre magától, csak amit valaki aktívan tart, akkor a felejtés a rendszer
  ALAPÁLLAPOTA** — nem kell „törlés" funkciót építeni a megmásíthatatlanság ellen.
  **Ami nyitva marad** (szűkebben, mint eredetileg): a tartós magban maradó
  duplikátum-védelmi azonosító („ez a hely foglalt volt") jogi megítélése — ez az EGYETLEN
  dolog, amit a kilépő nem tud magával vinni. Kapcsolódik: vita 3–4. pont.
- **N3. A titkos-ellenőrizhető szavazás mechanizmusa** — 🟡 **ÁTFOGALMAZVA (2026-08-25).**
  Eddig egy „kutatás-közeli" problémának látszott. Valójában **kettő**, és a kettő
  természete gyökeresen más:
  - 🔴 **KIS szavazásoknál a titkosság ELVILEG lehetetlen** — és ennek semmi köze a
    kriptográfiához. Ha egy gondolatnak 3 tudatpont-tulajdonosa van és az eredmény 2:1,
    mindenki tudja, ki hogyan szavazott: **nincs elég ember, aki mögé el lehetne bújni.**
    Információelméleti korlát, amit semmilyen zk-technológia nem javít meg. **És a koino
    szavazásainak túlnyomó többsége ilyen lesz** (entitásonként csak a tulajdonosok
    szavaznak). → **Ezt SZABÁLLYAL kell kezelni, nem technológiával** (pl. kimondjuk, hogy
    kis létszámnál a szavazás gyakorlatilag nyílt; vagy késleltetett/aggregált közzététel).
    ⚠️ Ez a felismerés a **D2** ígéretét („titkos-de-ellenőrizhető") **korlátozza** — a
    bemutató anyagokban is így kell szerepelnie.
  - 🟢 **NAGY szavazásoknál létező technológia**, és a koino három tulajdonsága
    **kedvezőbbé** teszi az általános esetnél: (1) a döntési ablak órák–napok → **nincs
    valós idejű követelmény**, ahonnan a nehézség java jön; (2) mindenki egyenlő, nincs
    súlyozás → egyszerű összeadás; (3) **a tudatpont nyilvános**, tehát *ki jogosult* eleve
    publikus — csak azt kell rejteni, *hogyan* szavazott; (4) a **személy-alapú
    érvényesítők** (D7/N8) mellé a küszöbös (k-az-n-ből) visszafejtés természetesen
    illeszkedik: egyetlen érvényesítő sem tudja egyedül megnyitni a szavazatot.
  - **Marad tervezendő:** hol a határ a két üzemmód között (→ paraméter, D13/b), és a
    konkrét technológia-választás a nagy üzemmódhoz. Vita 3. pont.
- **N4. ~~Tanúsítási szabályok számszerűsítése~~** — ✅ **LEZÁRVA (2026-08-25)** → **D18**.
  A gerinc a **távolság-szabály** (pozíció, nem darabszám — Duniter-precedens, 2017 óta
  üzemel), kiegészítve Csaba **folytonos igazolás** ötletével (kockázati korlát, soha nem
  hang). A Duniter öt paramétere átvizsgálva: kettő megtartva, három elvetve (helyettük
  **öregedés** és **tevékenység = életjel**). A halál a D15/D16 mintáját kapja („aki alá
  tud írni, az él"). A pénz-hozzáférés fokozatos, és a Sybil-lyuk befoltozva (**osztalék
  csak hitelesítettnek**). **Nyitva marad:** a paraméter-alapértékek (→ D13/b), a
  visszavonás pontos mechanizmusa, és a **felhatalmazott kibocsátók audit-folyamata**.
  Vita 1. pont.
- **N5. ~~Forráskód-kormányzás~~** — ✅ **LEZÁRVA (2026-08-25)** → **D12** (a három szint:
  önalkalmazás + kormányzat-nélküli legfelső szint) és **D13** (a koino eszköz, nem
  közösség; a fork normál üzemmód). A teljes levezetés önálló dokumentumban:
  [`kormanyzas.md`](kormanyzas.md). Ami NEM zárult le, és a nyitott listán marad:
  a **névvédelem kérdése** (védjegy vagy sem — lásd D13), valamint a koinok közti
  **felfedezési formátum** részletei (N1-gyel együtt vizsgálandó).
- **N6. Elérhetőség és replikáció-padló** — 🟡 **A FELE LEZÁRVA (2026-08-25, Csaba).**
  - ✅ **A replikáció-padló KIVÁLTVA a tartalmi rétegre — nem kell megépíteni.** Csaba
    szabálya: *„ha egyik tudatpont-tulajdonos sem elérhető, akkor a gondolat sem lesz
    elérhető — egy szellem-kártya, offline státusszal, és kész. Ami sok mindenkinek
    fontos, az sok készüléken lesz rajta."* Az elérhetőség tehát **a tényleges
    törődéshez kötött**, nem külön alrendszerhez. Egybevág a meglévő invariánssal
    (0 pont → az entitás törlődik) és a **D14**-gyel.
    - **Ellenőrizve (2026-08-25):** a fa „felfelé" mutat (a gyerek tudja a `szuloId`-t,
      a szülő NEM tartja nyilván a gyerekeit) — lefelé navigálni tehát nem triviális
      offline szülőnél. **A mechanizmus viszont már létezik:** a
      `tudatpontAllokacio.osLanc` indexelve tárolja minden entitás teljes ős-láncát, így
      „X összes leszármazottja" egyetlen lekérdezés. P2P-ben: **egy entitás gyerekeit
      azoktól kérdezed meg, akiknek pontjuk van az alatta lévő ágban** — megint a
      tudatpont-térkép, és ugyanúgy viselkedik, ahogy a szabály kívánja.
    - **Határ:** ez a TARTALMI rétegre igaz. A tartós mag (D14: azonosság-egyszeriség,
      később pénz) továbbra is garantált replikációt igényel.
  - ❌ **NYITVA MARAD a másik fele:** a blokklánc-réteg NEM védi a valódi támadási
    felületeket (botok, napirend-manipuláció) — ehhez külön védelmi rétegek kellenek.
    Vita 4–5. pont.
- **N7. ~~A „mit véd a blokklánc" védelmi rétegek~~** — LEZÁRVA (2026-07-16): a vita
  5. pontja megoldódott → D5–D7 döntések; a rétegzett védelem táblája a D5-ben.
- **N8. A személy-alapú konszenzus kidolgozása** — 🟡 **NAGYRÉSZT ÁTHIDALVA (2026-08-25)**
  → **D17**. A „kutatási terep" minősítés egy NAGYOBB tartós magot feltételezett; a **D14**
  után a globális konszenzus hatóköre az azonosság-egyszeriségre és (később) a pénzre
  szűkül, a **D16** pedig elveszi a legdrágább követelményt (az azonnali véglegességet).
  A biztonsági alap kimondva: **a konszenzus biztonsága = az identitás-réteg biztonsága.**
  **Nyitva marad:** az érvényesítő-kiválasztás (befolyásolhatatlan véletlen) és a köztes
  méret veszélyzónájának paraméterei. *(Az alábbi eredeti megfogalmazás referenciaként
  marad.)* — hogyan lesz az
  identitás-rétegből érvényesítő-halmaz; mi véd a kis-hálózatos korai fázisban;
  entitás-láncok vizsgálata (számla-láncos DAG-minta: minden entitásnak saját lánca,
  globális konszenzus csak a tartós maghoz — az N1-gyel együtt vizsgálandó). Kutatási
  terep, vállaltan.
  - **DAG-architektúra pontosítás (2026-07-17, Csaba kérdésére):** (a) KÓDVERZIÓ-egység
    ≠ adat-központosítás — ha mindenki ugyanazt a verziót futtatja, az a kívánt
    normálállapot, és NEM terheli túl a rendszert, mert az adat-elosztást a fa adja,
    nem a verziók száma („a szabály közös, az adat elosztott" — egy jogrendszer, sok
    helyi jegyzőkönyv). (b) A koino DAG-ja: ENTITÁS-láncok + E-EMBER-láncok hálója —
    egy esemény két láncot köt össze (cselekvő + entitás); a fa élei hivatkozások
    (az 1. fázis `osLanc`-a ennek előfutára); az EGYESÍTÉS művelet lineáris láncban
    rémálom, DAG-ban natív (két szál összefut). (c) Globális sorrend CSAK: identitás-
    nyilvántartás (kettős regisztráció), később pénz (kettős költés), entitás-közi
    ütközések; minden más lokálisan rendeződik, a tartós mag horgony (az entitás-láncok
    időnként bele-pecsételik az állapot-ujjlenyomatukat).
- **N9. Elismerés-entitás + kinevezési (őr) rendszer** (vita 9. pont, 2026-07-16) —
  ÚJ entitástípus: ELISMERÉS (e-emberek fogalmazzák meg és aggatják egymásra, az
  érintett beleegyezésével); TÁJÉKOZTAT, nem jogosít (a szavazat egyenlő marad);
  bemenete a kinevezési rendszernek (vészhelyzeti „őrök" választása időkorlátos
  mandátummal, nyilvános lépésekkel, utólagos közösségi jóváhagyással). Tervezendő:
  az elismerés életciklusa (visszavonható? elavul?), kinevezés/visszahívás folyamata.
  *(Az elismerés-entitás akár már az 1. fázisban megépíthető.)*
  - **KITERJESZTVE (2026-08-25, D15):** a kinevezési minta MÁSODIK feladatot is kap — a
    **kulcs-helyreállító bizottságot** (akár személyes megjelenéssel igazolja, hogy a
    kérelmező az, akinek mondja magát). Ugyanaz az alakzat, másik tárgyra: időkorlátos
    mandátum, nyilvános lépések, utólagos jóváhagyás. **Kötelező korlát: a bizottság TANÚ,
    nem HATÓSÁG** — a szava önmagában soha nem elég (különben királyt csináltunk). Az N9
    tervezendő része ezzel bővül: hogyan választódik, hogyan hívható vissza, és hány
    tanúra van szükség egy helyreállításhoz.
- **N10. A koino-pénz paraméterei** (vita 6. pont — a D10 kerete adott, a részletek
  nyitottak) — az osztalék üteme (Duniter-minta: időben szimmetrikus keletkezés);
  új belépő kezelése (kap-e visszamenőleg — Duniter: nem, az osztalék idővel
  kiegyenlít); kilépő/elhunyt e-ember pénzének sorsa; **szétváláskor a pénz sorsa —
  az ALAPSZABÁLY megvan (nem duplázódik; külön név, 0 értékről — D13), a részletek
  nyitottak: mi lesz a főág pénzének értékével, hogyan árazódnak a koino-pénzek
  EGYMÁSHOZ képest („kripto-család"), és Sybil-kockázat-e az örökölt identitás-háló**;
  közös kassza részesedése
  (Csaba levélbeli (a) opciója); egység/elnevezés; volatilitás-kezelés a
  bér-fizetéshez (kis közösségnél a pénz ingadozik — árazás referencia-egységben?
  kassza-puffer?); a feladat/feladatvállalás fizetési rendszer terve. *(A vita 6.
  pontja 2026-07-16-án ✅ lezárult: hozam-ígéret-tilalom elfogadva, hívő-munkás korai
  fázis; a Sybil-pénz ütemezési szabály → D11.)*
- **N11. Emberiség-lépték (8 milliárd) — megvalósíthatósági elemzés (2026-07-17,
  Csaba kérdésére: „technikailag megvalósítható-e?"):**
  **VERDIKT: megvalósítható — de kizárólag szeletelt (hierarchikus) architektúrával;
  a „minden egy láncon" kizárt. A koino FA-struktúrája maga a skálázási architektúra:**
  az aktivitás résztvevő-arányos (entitás-szintű döntésben csak a tulajdonosok
  vesznek részt), globálissá csak a regisztráció-bizonyíték és az eredmény/egyezmény
  válik — a szavazatok az entitás körében maradnak, felfelé csak az eredmény + a
  bizonyíték megy.
  - *Tárolás:* a tagokkal skálázódik (minden új tag készüléket hoz); a szöveg-alapú
    gondolat triviális teher (1 mrd entitás × 50 KB × 20 replika ≈ 1 PB globálisan,
    8 mrd készülék közt elosztva elenyésző); a kép/fájl érdeklődés-arányos.
  - *Útvonal/felfedezés:* DHT — logaritmikus skála; a BitTorrent-DHT tízmilliós
    élő bizonyíték, a mélység 8 milliárdnál is csak ~33 lépés nagyságrend.
  - *Konszenzus-teher:* a koino döntési ablakai (órák–napok) 5-6 nagyságrenddel
    lazábbak, mint egy fizetési rendszeré → a konszenzus-probléma KÖNNYEBB, mint egy
    pénzé; a regisztráció-ütem (8 mrd / 10 év ≈ átlag 25/mp) kezelhető.
  - *Mobil-realitás:* a telefon rossz P2P-polgár (akku, OS-háttérkorlátok, mobilnet)
    → HIBRID hálózat kell: telefon = könnyű kliens, önkéntes tartós csomópontok
    (otthoni gép/szerver) viszik a gerincet. A kormányzás személy-alapú marad; az
    infra-hozzájárulás önkéntes — az egyenlőséget nem sérti (mint a tudatpont-tárolás).
  - *Fő kockázatok sorrendben:* (1) titkos (zk) szavazás milliós szavazó-számnál —
    a legéretlenebb elem; (2) a tartós mag konszenzusa milliárdos identitás-halmazzal;
    (3) mobil-háttérfutás. Egyik sem fizikai lehetetlenség — mindhárom
    kutatás-mérnökség.
  - *Precedensek:* milliárdos federált/hierarchikus rendszerek LÉTEZNEK (DNS, e-mail,
    web); tisztán P2P, milliárdos, globális konszenzusú rendszer NEM létezik → a koino
    célja az előbbi kategória személy-alapú, P2P-sített változata.

### D9. Konszenzuális önfrissítés (vita 9. pont, 2026-07-16 — Csaba elfogadta)

- A kliens ALAPÉRTELMEZETTEN figyeli a láncot: érvényes kód-egyezmény + időzár letelte
  után az új kódot letölti, hash-ét az elfogadottal összeveti, és automatikusan átáll.
- A frissítés VISSZAUTASÍTÁSÁNAK szabadsága szándékosan megmarad (a készülék tulajdonosáé
  az utolsó szó) — biztonsági szelep: megállíthatatlan önfrissítésnél a frissítési
  csatorna elfoglalója egyetlen mozdulattal minden készüléket birtokba venne.
- Kapcsolódik: fork-jog (a teljes történelem lemásolódik, nem oszlik meg; társadalmi
  gravitáció — a közösség zöme egy ágon marad), N5.
- Bootstrap-átmenet: Csaba nyilvános KORMÁNYZÁSI ÍGÉRET dokumentuma az 1. fázisra
  (mit dönt egyedül / mihez kell közösségi támogatás / mi történik ellenjavaslat esetén),
  amíg a P2P a többlet-jogaitól technikailag is függetleníti a rendszert. → H7.

### D10. A pénz: alkotmányos kibocsátás + egyenlő osztalék (vita 6. pont, 2026-07-16)

- A pénzteremtés SZABÁLYA alkotmányos entitás: az e-emberek alkotják és módosíthatják,
  de csak magas küszöbbel és hosszú döntési idővel („a döntést nem elvesszük, hanem
  lelassítjuk és megdrágítjuk" — Csaba pontosítása); a mindennapokban senki nem szavaz
  pénzmennyiségről.
- A keletkezés EGYENLŐ OSZTALÉK: a pénz ütemezett szabály szerint, minden e-embernél
  egyenlően keletkezik (Duniter Ğ1 minta) — a „mindenkinek ugyanannyi" elv pénzre
  alkalmazva.
- Újdonság-állítás (vállalható): egyenlő keletkezés + MÓDOSÍTHATÓ alkotmány +
  személy-alapú kormányzás kombinációja még nem létezett.
- SZERKEZETI ERÉNY (2026-07-16): a pénz-vagyon és a hatalom SZÉT VAN VÁLASZTVA — a
  szavazat személyenként egy, vagyontól függetlenül → a token-DAO-k plutokráciája a
  koinoban lehetetlen.
- Paraméterek és nyitott viták: **N10** (hozam-ígéret-tilalom mondata, sorrend).

### D11. Sybil-pénz ütemezési szabály (vita 6. pont, 2026-07-16 — Csaba elfogadta)

- **Pénz csak az identitás-réteg ÉLES bizonyítása után indulhat**: az N4 tanúsítási
  szabályok működnek, és a bizalmi háló már kibírt valódi támadási kísérleteket.
- Indok: egyenlő osztalék mellett minden hamis regisztráció pénznyomtató gép — az
  identitás-réteg elleni támadás megtérülő üzletté válik (a Duniter fő tanulsága).
- Kiegészítések: a kormány-meghívás GYORSÍTÓ, nem alap (a hálónak nélküle is állnia
  kell); stratégiai őszinteség: az állam a saját pénze versenytársához hívná meg a
  polgárait — belső feszültségű kérés, számítani kell a rámutatásra.
- Lehetségesség-verdikt (koncepció-tétel): „a demokratikusan kormányzott pénz
  lehetséges; a koinonál minden ismert előfeltétele megvan vagy tervben van; ami nem
  garantálható, az a világméretű elfogadottság — de az nem is előfeltétele annak,
  hogy a pénz a közösségnek szolgáljon."

### D12. A három szint: önalkalmazás + kormányzat-nélküli legfelső szint (N5 lezárása, 2026-08-25)

*Teljes levezetés: [`kormanyzas.md`](kormanyzas.md).*

- **A koino-verzió entitásként él a fában**, a gyökér-entitások felett — de AZON A KOINON
  BELÜL, amit leír. Ezért a teljes meglévő gépezet magától vonatkozik rá: tudatpont,
  küszöb, szerkesztési vagy általános javaslat, szavazás, **különválás**. A forráskód-kormányzás nem új mechanizmus,
  hanem **ugyanaz a mechanizmus, magasabb magasságban**.
- **Nincs végtelen regresszus**, mert a verzió-szint nem a rendszer FELETT van, hanem
  BENNE: a program a saját módosítását a saját eszközeivel dönti el (**önalkalmazás** —
  ahogy egy alkotmány tartalmazza a saját módosítási szabályát). Az 1. és 2. szint
  valójában egy szint; a hurok bezárul.
- **A koinok sokasága NEM kormányzott szint.** Nincs rajta tudatpont, szavazás, küszöb —
  mert **nincs mit eldönteni**: egy koino léte tény, nem határozat. A legfelső szinten a
  szabályozó erő nem a döntés, hanem a **kompatibilitás** (RFC-minta: ajánlás, nem
  jogszabály). A közös megjelenítés **térkép, nem kormányzat** — bárki rajzolhat egyet,
  több létezhet egyszerre.
- **Ez nem hiányosság, hanem a garancia:** ha a legfelső szinten kormányzat lenne, a
  koinonak lenne TETEJE — aminek pedig teteje van, azt egyetlen ponton el lehet foglalni.
- **A különválás és a fork ugyanaz a művelet**, két szinten: gondolat-szinten egy gondolat
  válik szét, verzió-szinten egy világ. A Fázis 1-ben megépített különválás (2026-08-25)
  ennek a főpróbája — és empirikus választ ad a kérdésre, amire a blokklánc-világ csak
  anekdotákkal felel: **mi történik, ha az elválás olcsó?**

### D13. A koino eszköz, nem közösség; a fork normál üzemmód (2026-08-25, Csaba)

*Ez a vita 9. pontjához képest ÚJ álláspont — Csaba továbbgondolása.*

- A vitában a fork **vésznyílás** volt („az ereje a létezése, nem a gyakorlása"). Mostantól
  **normál működés**, sőt: **bárki indíthat teljesen új koinot** — család, osztály,
  munkahely, párt. *„A koinot nem kizárólag egy közösségnek építem, hanem egy eszközt
  szeretnék adni, amivel bárkik csinálhatnak közösséget."*
- ~~**Siker-mérce változik:** nem az, hányan vannak a koino.hu-n, hanem **hány koino létezik**.~~ ⛔ **Helyreigazítás (Csaba,
  2026-11-08):** *„én nem állítok ilyet.”* — ilyen siker-mérce nincs.
- **Az értelmezési egység az ADATBÁZIS.** Két születési mód: **szétválás** (a verzió-javaslat
  megosztja a közösséget → az adatbázis LEMÁSOLÓDIK, a regisztráltakon is osztoznak, a múlt
  közös) és **új alapítás** (üres, teljesen külön adatbázis, nincs közös múlt). A szétválás
  akkor is így megy, ha valaki csak TESZTELÉSRE rak fel egy verziót.
- **Verzió-szinten a szétosztás TELJES, nem arányos** (szemben a gondolat-szintűvel) — mert
  a verzió nem csomópont, hanem **talaj**: programból nem lehet „felet" elvinni. Az e-ember
  kezdetben mindkét ágon létezik.
- **A koinok közti kapcsolat választható**: lehetnek szigetek, lehetnek összekapcsolva.
- **A bootstrap-probléma helye megszűnik:** ha nincs „a koino", nincs mit átadni. A koino.hu
  egy koino lesz — az első, talán a legnagyobb, de nem kiváltságos. A többlet-jog nem
  lemondással szűnik meg, hanem mert megszűnik a hely, ahol létezhetne. *(A H7 az ÁTMENETRE
  továbbra is kell.)*
- **Az identitás koinonként külön van** → az „egy ember = egy e-ember" szabály koino-n belüli,
  nem világszintű (a **D1** hatókörének pontosítása).
- **A skálázás NEM opcionális** (Csaba helyesbítése): az igény az, hogy BÁRMELYIK koino
  megnőhessen milliárdos nagyságrendre. Az N3/N4/N8 tehát nem gördül le a projektről — csak
  a SORREND változik: előfeltételből a **növekedés árává** válnak. A legfőbb koino
  **evolúciósan** jön létre, „igazságos versenyben", nem kinevezéssel.
- **✅ NÉVVÉDELEM: NEM LESZ (Csaba döntése, 2026-08-25).** Ha bárki kirakhat módosított
  verziót, kirakhat olyat is, ami megtartja a nevet, de elárulja a lényeget (pl. a
  tudatpont szavazaterővé válik). A kompatibilitás technikai mérce, a lényeg etikai —
  **a kompatibilitás nem védi meg**. A védjegy megvédené, de hatóságot igényelne, ami
  **visszahozná a tetőt**, amit a D12 megszüntetett → az eszközt nem vesszük fel. *„Vállalom
  a kockázatot, hogy rosszul használják majd fel mások."*
  - **A kérdés amúgy is rossz volt: nem megakadályozni kell.** A koino nem tiltja az
    elárult változatot, hanem **veszteségessé teszi** — az olcsó kilépés miatt aki elfoglal
    egy koinot, pontosan azt semmisíti meg, amiért érdemes volt elfoglalni. Ez a **D4
    felelősség-elve egy szinttel feljebb**.
  - **Ha MÁS védeti le a nevet:** a védjegy a névhasználatot korlátozza, nem a szoftvert —
    a futtatást/másolást/módosítást az AGPL rendezi, P2P-ben pedig senki engedélye nem kell.
    A védekezés ingyenes és most készül: **nyilvános, dátumozott előzmény** (nyilvános repó
    + élő koino.hu + AGPL). *(Nem jogi tanácsadás.)*
- **✅ A PÉNZ MINT FORK-MOTIVÁCIÓ — szabállyal kezelve (Csaba, 2026-08-25).** A fork-ritkaság
  érve arra épült, hogy „a koino értéke az emberek, nem a kód" — de ha a szétválással pénz
  is másolódik (D10), a forknak **anyagi motivációja** lesz, ami az ötletek szintjén nem
  létezett (a kripto-forkok jelentős része haszonszerzési célú volt). **SZABÁLY: a pénz
  szétváláskor NEM duplázódik**; ha a különvált ág saját pénzt akar, **külön nevet kap, és
  0 értékről indul**, amíg nem fektetnek bele.
  - **Ez nem puszta deklaráció:** a koino-pénz értékét nem a szűkösség adja, hanem **az a
    közösség, amelyik elfogadja** — a fork az adatbázist másolja, az élő közösséget nem.
    Haszonszerzésből nem lehet forkolni **anélkül, hogy embereket ne hozna magával** — és
    akkor az már valódi közösségi szétválás. → részletek: [`kormanyzas.md`](kormanyzas.md).
  - **Marad kockázatnak:** a szétválás MINDKÉT ág pénzét gyengíti (egészséges fék); a
    különvált ág kész identitás-hálót örököl (D11-gyel vizsgálandó); a sok koino-pénz
    egymáshoz képesti árazódása feltáratlan (→ N10).

#### D13/b. PARAMÉTER-PLURALIZMUS: a beállításokat nem eltaláljuk, hanem szétosztjuk (2026-08-25, Csaba)

*Ez a D13 következménye, és egy VISSZATÉRŐ problémára ad elvi választ.*

A tervezés során újra és újra ugyanabba futunk: *mekkora legyen a késleltetés? hány tanú
kell a helyreállításhoz? hol legyen a küszöb?* — és minden alkalommal ott lebeg, hogy ezt
valakinek el kell találnia.

> „Ezért is tartom jó ötletnek a több koino létezését, hogy minden közösség maga
> alkothassa meg a szabályait, és így természetes módon valamelyik pont optimális lesz."
> — Csaba

**Ne találja el senki: legyen paraméter, és a koinok térjenek el benne.** Ez nem új elv —
a koino BELÜL már így működik (**D4**: a küszöböket az érték javaslatok mediánja adja, nem
a tervező). A D13 ezt viszi **a koinok közé**, ahogy a D12 a kormányzást vitte egy
szinttel feljebb.

**Gyakorlati következmény a tervezésre:** ahol a terv „nyitott paramétert" mond (D15
tanú-szám, D16 összeghatár és ablak-hossz, D4 küszöbök), ott NEM kell egy helyes értéket
találni — **alapértelmezést** kell adni, és a koinora bízni a változtatást.

> **Őszinte fenntartás.** Az evolúciós érveléshez három dolog kell: változatosság ✅ (sok
> koino), öröklődés ✅ (a fork viszi a szabályokat) — és **kiválasztódási nyomás**, ami itt
> **gyenge és lassú**: a közösségek nem halnak meg gyorsan, az emberek nem költöznek
> könnyen. És ami terjed, nem szükségképpen a legjobb — a rövid távon vonzóbb is terjedhet
> (az internetet nem a legjobb platformok nyerték meg). A pontos mondat tehát nem
> „természetes módon optimális lesz", hanem: **„jobb eséllyel találjuk meg, mint
> találgatással — de nem magától és nem gyorsan."**

### D14. A tartós mag = a csalás-elleni csontváz (2026-08-25, Csaba — a D5 határának áthelyezése)

> „Ha mindenki leveszi a tudatpontját egy egyezményről, akkor az sem kell. Tudom, hogy
> korábban azt mondtam, hogy kell, de mégsem. Ami fontos a közösségnek, arra rakjanak
> tudatpontot." — Csaba *(és: „nem is akartam megdönteni, tudom hogy kell egy tartós mag,
> de az legyen minél kisebb")*

A D5 határa **rossz helyen volt**. Nem „tartalmi réteg vs. tartós mag" a törésvonal, hanem:

| | Amit valaki **fontosnak tart** | Amit senki nem tart fontosnak, de nélküle a rendszer **csalható** |
|---|---|---|
| Példa | gondolat, szerkesztési vagy általános javaslat, **szerkesztési vagy általános egyezmény** | „ez az ember már regisztrált"; „ez a pénz már el lett költve" |
| Ki tenne rá tudatpontot? | akit érdekel | **senki** — ez nem gondolat, hanem csontváz |
| Elfelejthető? | ✅ igen | ❌ nem — **a felejtés maga a csalás** |

- **A tartós mag tehát az azonosság egyszeriségére és (később) a pénzre szűkül.** Minden
  más — a **szerkesztési és általános egyezményeket is beleértve** — a tudatpontot követi.
- **Egybevág egy MÁR MEGLÉVŐ invariánssal:** a `tudatpontService` ma is törli az entitást,
  ha 0 pontra csökken („aminek nincs gazdája, az nem létezik"). A D14 ennek időbeli
  változata.
- **A D8 pontosítása:** a szerkesztési vagy általános egyezmény TÉNYE nem magától örök, hanem **addig, amíg valaki
  tartja**. A tény ↔ hatály szétválasztás érvényes marad, de az „örök" feltételessé válik.

**→ Ezzel az N2 (GDPR-törlés ↔ megmásíthatatlanság) MEGOLDÓDIK:** ha semmi nem marad
örökre magától, csak amit valaki aktívan tart, akkor **a felejtés a rendszer
alapállapota** — nem kell „törlés" funkciót építeni a megmásíthatatlanság ellen.

### D15. A kulcs hitelesít, nem titkol — a helyreállítás több tanúból áll (2026-08-25)

**A kulcsnak a koinoban egyetlen dolga van.** Egy kulcspár kétféle munkát végezhet:
**hitelesítés** („ez tényleg ő") és **titkosítás** („csak ő olvashatja"). A koino
**szándékosan nyilvános** — a gondolat, a tudatpont, a név mind az —, ezért a titkosítási
munkából alig marad valami (egyedül a szavazat, D2).

> **A kulcs nem páncélszekrény, hanem aláírás.** Aki ellopja, nem megtud rólad valamit,
> hanem **beszél helyetted**.

**A visszaélés-tábla — és a benne rejlő aszimmetria:**

| Visszaélés | Visszafordítható? |
|---|---|
| **Elviszi a pénzedet** | ❌ **soha** *(→ D16 oldja meg)* |
| Átrendezi a tudatpontjaidat | 🟡 újra kiosztható |
| Szavaz a nevedben | ✅ a szavazat módosítható |
| Szerkesztési vagy általános javaslatot tesz a nevedben | ✅ visszavonható |
| Gondolatot ír a nevedben | 🟡 törölhető, de olvasták |

**Egyetlen visszafordíthatatlan sor van, és az a pénz.** Minden más feljegyzés, amit a
koino amúgy is folyamatosan felülír.

**Miért nehezebb ez P2P-ben:** ma van kihez fordulni (az üzemeltető visszaállít, a
`tokenVerzio` kiléptet). P2P-ben **nincs fellebbviteli fórum** — a kulcs maga az azonosság.
Ez a probléma valódi magja.

**A koino megoldása — amivel a Bitcoin nem rendelkezik:** ott a kulcs MAGA a számla, nincs
mögötte ember. A koinoban az e-ember **személy, akiért mások kezeskedtek** (D1). Ezért:

> Nem a kulcsot állítjuk helyre, hanem **új kulcsot** veszel fel, és **tanúk igazolják,
> hogy te vagy.**

**A helyreállítás TÖBB FÜGGETLEN FORRÁSBÓL áll — egyik sem elegendő egyedül:**

| Forrás | Státusz | Megjegyzés |
|---|---|---|
| **Bizalmi háló tanúi** | alapút, mindig | akik eredetileg is beengedtek |
| **EUDI-tárca** | opcionális, **kihagyható** | Csaba: *„vannak nagyon becstelen kormányok, kik visszaélhetnek vele"* |
| **Választott bizottság** | opcionális | akár személyes megjelenéssel — az **N9 mintája** |

**A bizottság az N9 újrahasznosítása**, nem új mechanizmus: az N9 már így írja le a
vészhelyzeti „őröket" — *időkorlátos mandátummal, nyilvános lépésekkel, utólagos közösségi
jóváhagyással*. Ugyanaz az alakzat, másik tárgyra.

> **A DÖNTŐ SZABÁLY: a bizottság TANÚ legyen, ne HATÓSÁG.** Ha a szava önmagában elég,
> **királyt csináltunk**. Ha egy a több szükséges jel közül, akkor tanú.

**Három veszély, kimondva:**
1. **A bizottság kisebb célpont, mint egy kormány.** Egy államot megnyomni nehéz, hét
   embert megfélemlíteni vagy megvesztegetni olcsó. Aki kulcsot adhat, **bárkivé válhat**.
2. **A személyes megjelenés kizár** — mozgásképtelen, távoli, menekülő embereket; megint
   azokat, akiknek a legjobban kellene.
3. **Mit néz meg a bizottság?** Ha **okmányt**, akkor a kormányt nem kiszerveztük, hanem
   **elszámoltathatatlan közvetítőt tettünk elé** — rosszabb lett. Ha **ismeretséget**,
   akkor ez már nem bizottság, hanem maga a bizalmi háló, intézményesítve.

**Nyitott paraméter** (→ D13/b): hány tanú kell, milyen súllyal, mekkora várakozással.

### D16. A pénz lassú, nyilvános és megtámadható (2026-08-25)

**Az irreverzibilitás DÖNTÉS, nem természeti törvény.** A kripto döntött így — és pont
ettől lett a kulcslopás végzetes. A koino minden más döntésnél az ellenkezőjét teszi:

> „A döntést nem elvesszük, hanem **lelassítjuk és megdrágítjuk**." — D10

Minden szerkesztési vagy általános javaslatnak van minimum döntési ideje, nyilvános, és amíg tart, bárki reagálhat.
**A pénz ne legyen kivétel.** A nagyobb átutalások örököljék a koino tempóját:
**késleltetve, nyilvánosan, a várakozási ablakban megtámadhatóan.**

| Eset | Mi történik |
|---|---|
| Ellopják a kulcsod, de **neked is megvan** | látod a függő átutalást, és **megállítod** |
| Ellopják és **ki is zártak** | a D15 helyreállítása **beleér az ablakba** |
| Csak **elvesztetted** | nincs tolvaj, nincs sietség — a lassú út elég |

Ezzel a kulcslopás **túlélhetővé** válik. Nem külön mentőöv: ugyanaz az elv, amiből az
egész koino épül. *(A bankoknál is van visszahívási ablak; a kripto azért nincs, mert ott
nincs kihez fordulni — a koinoban **van**: maga a közösség.)*

**Az értesítés teszi valóságossá az ablakot** — papíron egy ablak semmit nem ér, ha nem
tudsz róla. Az infrastruktúra **megvan** (a 2026-08-24-i értesítés-rendszer: azonnali vagy
összefoglaló, bekapcsolható ütemmel) — csak új értesítés-típus kell.

> ⚠️ **Tervezési kényszer:** az értesítés olyan csatornára menjen, ami **NEM ugyanaz az
> eszköz**, mint amin a kulcs van. Ellopott telefonon a tolvajnál van a kulcs ÉS az
> értesítés is.

**Az ár őszintén:** a koino-pénz **nem lesz azonnali**. Cserébe **nem lesz
visszafordíthatatlan**.

**Nyitott paraméter** (→ D13/b): mekkora összeg fölött legyen késleltetés, milyen hosszú
az ablak.

### 🌓 KÉT KOINO INDUL, NEM EGY (Csaba döntése, 2026-09-02) — a D13/b első valódi alkalmazása

⛔⛔ **Helyreigazítás (Csaba, 2026-11-08):** *„ilyet sem mondtam. eggyel indulunk.”* — a mai döntés: **egy koinoval indulunk.** Az
alábbi szakasz a 2026-09-02-i feljegyzés, történetként marad meg; a „két koino” nem terv.

> *„Eldöntöttem, hogy legalább 2 koinot fogok indítani. Ha lesz még ilyen morális kérdés,
> akkor az egyik verzió megy az egyikbe, a másik a másikba."*

**Mi váltotta ki:** a **valódi név** kérdése. A Sybil-védelem erősebb, ha a meghívás valódi
néven történik — de ez ütközik a **D6**-tal (*személyes adat SOHA a láncra*), és pontosan
azokat zárja ki, akiknek a legnagyobb szükségük lenne a koinora (ellenséges kormány alatt
élők, menekültek, papír nélküliek). ⚠️ Ez a **„vak mechanizmus"** újabb előfordulása.

⭐ **A feloldás nem egységes szabály, hanem KÉT KOINO.** Ez a **D13/b** gyakorlatban: *a
paramétereket nem eltaláljuk, hanem szétosztjuk* — és most először nem egy beállítást osztunk
szét, hanem egy **erkölcsi kérdést**.

**Az első koino:** ⛔ **kötelezően vállalt adat a TELEPÜLÉS és a TELJES NÉV.** Csaba: *„lehet,
hogy sokak szerint ezzel sokat kér a koino, de ad is érte cserébe jövedelmet."*

**A második koino:** a kevésbé szigorú változat, **még az indulás előtt** létrehozva — hogy
ne utólagos engedmény legyen, hanem **egyenrangú kísérlet**.

> ⭐⭐ **Ez a szerkezet ad választ a jövőbeli erkölcsi kérdésekre is:** ahol nincs egyértelműen
> jó válasz, ott **nem választunk — kettéosztunk**, és a valóság dönt. Ez a D13 „a fork normál
> üzemmód" elvének a legerősebb alakja: nem vésznyílás, hanem **munkamódszer**.

⚠️ **Egy technikai megjegyzés a névhez, ami eldönti az egyik lehetőséget:** a név
**lenyomatolása nem véd**. A nevek halmaza kicsi, végig lehet próbálni őket, amíg a lenyomat
egyezik — vagyis egy hash-elt név **ugyanúgy azonosít**, mint a nyílt. Ha a név védve legyen,
arra egyetlen működő út van: **helyben marad a meghívónál, és nem kerül láncra.**

---

### 💰 A PÉNZ ELSŐ KONKRÉT TERVE (Csaba, 2026-09-02 — a D10/D16 kitöltése)

*Eddig a pénzről elvek voltak (D10: alkotmányos kibocsátás + egyenlő osztalék; D11: csak
bizonyított identitás után; D16: lassú, nyilvános, megtámadható; D20: örökölhető). Csaba a
pihenőidő alatt írt füzetében megírta az első **konkrét** változatot. ⚠️ **Ez ajánlás, nem
lezárt döntés — de a szerkezete egybevág a meglévő döntésekkel.***

**A belső piac.** A koino-n belül legyen piac, ahol a pénzzel kereskedni lehet, akár készpénzért
is — *„csak az a lényeg, hogy jegyezve legyen"*. Vételi és eladási szándékot egyaránt lehet
jelezni, tetszőleges áron; az érték a keresletből és kínálatból **kiderül**, nem meg van
mondva. Az ettől eltérő ajánlat sem inkorrekt: *„mindenki annyiért adja, amennyiért akarja,
így fog megmutatkozni az értéke."*

**A létrehozás.** Pénzt legalább **3 e-ember** hozhat létre, és ők adják meg az első
paramétereket; ezt később a közösség **2/3-os mediánnal** írhatja át. *(Ez a D4/D13-c mintája,
egy szinttel odébb.)*

**A kibocsátás két csatornája** — és ez a lényeg, hogy **két külön dolgot** csinálnak:

1. **Az induló 10 koinos, egy év alatt** (napi 1/365). ⭐ Csaba indoka **nem ösztönzés**,
   hanem monetáris: *„a forgalomban lévő pénznek és a közösség méretének arányosnak kéne
   lennie."* Ez a csatorna a pénzmennyiséget **a létszámhoz** köti. A paraméter később **nem
   módosítható**.
2. **Évi 10% az összes pénzre, mindenkinek egyenlően szétosztva** — ⭐ *nem a saját tőkéjük
   kamatozik.* Ez a D10 „egyenlő osztaléka", és helyesen kerüli el, hogy a meglévő
   egyenlőtlenség sokszorozódjon. 2/3-dal módosítható.

⚠️ **Amit érdemes tudni a kettőről: nem ugyanazt a munkát végzik.** Az 1. a **létszámhoz**
köti a mennyiséget, a 2. az **időhöz** — évi 10% mellett a teljes mennyiség húsz év alatt
~6,7-szeresére nő, függetlenül attól, hányan vannak. A 2. csatorna valódi hatása tehát nem a
méret-arányosság, hanem egy **lassú újraelosztás a régi tulajdonosoktól mindenki felé** (a
frissen belépők javára). Ez védhető cél — csak más cél, mint az 1. *(Előzmény, amit érdemes
megnézni: a Duniter/Ğ1 „egyetemes osztaléka" pontosan ezt csinálja, és van rá képletük, hogy
a dividendum a taglétszámhoz igazodjon.)*

**Az online-feltétel — és Csaba pontosítása.** Az első megfogalmazás napi 6 óra online-létet
kívánt a napi részhez. ⚠️ Claude ellenvetése: ez a pénzt a **készülék elérhetőségéhez** kötné,
és pont azokat büntetné, akiket a D15/D31 védeni akar; ráadásul kijátszható egy bekapcsolva
hagyott géppel, tehát nem a részvételt méri, hanem a hardvert.
⭐ **Csaba pontosítása:** *„a pénze mindenképpen rá vár, nem veszíti el akkor sem, ha csak 5 év
alatt teljesíti… de amúgy lehet, hogy nem is kell ösztönzés, és jobb érzés lenne, ha csak úgy
a létezéséért járna a pénz."*

✅ **ELDÖNTVE (Csaba, 2026-09-02): NINCS FELTÉTEL — „csak úgy, a létezéséért" jár.** Se online
idő, se tevékenység. ⭐ Ez a legtisztább alak: nem méri a hardvert, nem bünteti a rossz
kapcsolatút, nem játszható ki, és pontosan a D10 „egyenlő osztaléka". Az induló 10 koinos
ütemezése (napi 1/365) így **kizárólag monetáris** szabály marad — a pénzmennyiséget a
létszámhoz köti —, nem ösztönző.

**Öröklés.** Az elhunyt pénze az általa megjelölt személyekhez kerül. ✅ Egybevág a **D20**-szal:
*a pénz igen, a tudatpont és az azonosság soha.*

**Nyitott kérdés, amit Csaba feltett:** *„tudnánk közös kripto kasszát létrehozni?"* —
Technikailag igen (több-aláírásos tárca, küszöb-aláírás). ⚠️ De egy **konkrét külső lánchoz**
kötné a koinot, azon keresztül pedig csomópont-szolgáltatókhoz és tőzsdékhez — vagyis egy
egész függőségi sorhoz, aminek minden kapuőrét megörökölnénk (2. szabály, D32). **Külső
ügyletekre kiegészítő eszközként elképzelhető; a koino BELSŐ pénze soha ne ezen álljon.**

---

### D17. A konszenzus hatóköre és biztonsági alapja (2026-08-25 — az N8 áthidalása)

*A D7 („személy-alapú konszenzus") folytatása. A **D14 megváltoztatta a feladatot**: az N8
„kutatási terep" minősítése egy NAGYOBB tartós magot feltételezett.*

#### A hatókör: mihez kell egyáltalán globális egyetértés?

| Művelet | Globális egyetértés? | Mi elég helyette |
|---|---|---|
| Gondolat létrehozása | ❌ | senki nem ütközik senkivel |
| Tudatpont-hozzárendelés | ❌ | **saját lánc-következetesség** — a saját keretedből osztasz, bárki utánaszámolhat |
| Szavazás | ❌ | ugyanaz — a kettős szavazás a SAJÁT láncod ellentmondása |
| Egy szerkesztési vagy általános javaslat eredménye | ❌ | **determinisztikus számítás** — ugyanabból a bemenetből mindenki ugyanazt kapja |
| **Azonosság egyszerisége** | ✅ | — |
| **Pénz** (később) | ✅ | — |

> **A tartós mag és a globális konszenzus UGYANAZ A HALMAZ.** Amit örökre meg kell őrizni,
> arról kell megegyezni; amit el lehet felejteni, arról nem. A D14 tehát nem csak a
> tárolást csökkentette — **a konszenzus-problémát is összezsugorította.**

Amit a többi igényel helyette, az két olcsóbb dolog: **(1) saját lánc-következetesség**
(a „számla-láncos" minta, amit az N8 már megnevez: ne tudj két különböző változatot mutatni
két különböző embernek), és **(2) elérhetőség** — hogy mindenki lássa ugyanazokat a
szavazatokat. Ez utóbbi nem konszenzus-, hanem terjesztési kérdés, és a koino órás–napos
döntési ablakai bőven adnak rá időt.

#### A D16 másodszor is fizet

A konszenzus azért drága, mert rendszerint **azonnali véglegességet** követelnek (a Bitcoin
~egy órát kér, és attól szenved). A **D16** kimondja, hogy a koino-pénz lassú, nyilvános és
az ablakban megtámadható — **tehát a konszenzusnak nem kell másodpercek alatt döntenie.**
Nagyságrendekkel könnyebb feladat. A D16-ot kulcslopás ellen hoztuk; közben megoldotta a
konszenzus legdrágább követelményét is.

#### A biztonsági alap — Csaba elfogadta (2026-08-25)

> **A konszenzus biztonsága = az identitás-réteg biztonsága. Semmi más.**

Nincs bányászat, nincs letét, nincs vagyon — egyetlen kérdés van: **valódi, különböző
emberek-e a szavazók.** Ez egyszerű és elegáns, de **egyetlen ponton koncentrálja a
kockázatot**: ha a D1 (bizalmi háló + EUDI) megtörik, nem egy funkció romlik el, hanem
minden egyszerre.

**Következmény a Fázis 2 SORRENDJÉRE:** az identitás-réteg nem egy a részrendszerek közül,
hanem **a gerinc, amin az összes többi áll** — tehát elsőként kell állnia.

#### A köztes méret veszélyzónája — a D11-minta általánosítva (Csaba elfogadta)

- **Kicsiben** (család, osztály, munkahely) nincs baj: **ismeritek egymást**, vita esetén
  megkérdezitek egymást — a konszenzus társas.
- **Nagyban** a háló sűrű, a hamis azonosság aránya elenyészik.
- **Köztes méretben** — már nem ismersz mindenkit, de még kevés hamis azonosság is sokat
  számít — ott a legsérülékenyebb. *(Az N8 ezt „mi véd a kis-hálózatos korai fázisban"
  néven már felvetette; válasz nem volt rá.)*

**A szabály:** minden koino **maga dönti el, mikor kapcsolja be a „drágább" képességeket**
(pénz, nagy tétű globális döntések) — a mérete és a hálója erőssége szerint. Ez a **D11**
logikája („pénz csak bizonyított identitás-réteg után") általánosítva, és egybevág a
**D13/b** paraméter-pluralizmussal.

*(A D14 után amúgy is alig van, amit globálisan érdemes lenne megtámadni.)*

#### Ami nyitva marad az N8-ból

1. **Érvényesítő-kiválasztás.** Nem követelhető meg, hogy az e-emberek többsége online
   legyen. Kell egy kiválasztott részhalmaz — de a kiválasztásnak **megjósolhatatlannak és
   befolyásolhatatlannak** kell lennie, különben a támadó megvárja, míg az ő emberei
   kerülnek sorra. Vannak rá bevált eszközök (ellenőrizhető véletlen), de nem triviális.
2. **A köztes zóna gyakorlati paraméterei** — mikor „elég erős" egy háló.

> ⚠️ **Módszertani figyelmeztetés:** a D17 levezetése **saját következtetés**, nem kész
> szakirodalom. A hatókör-szűkítés érvelése erős, de az 1. pont (érvényesítő-kiválasztás)
> tényleges megoldását elosztott rendszerek irodalmához kell mérni, mielőtt kódot írunk.

### D18. Az identitás-réteg (2026-08-25 — az N4 lezárása, a 3. elméleti híd)

*A **D17** kimondta: a konszenzus biztonsága = az identitás-réteg biztonsága. Ez a döntés
tehát a Fázis 2 **gerince**. Épít a **D1**-re (meghívásos bizalmi háló + felhatalmazott
kibocsátók), és lezárja az **N4**-et (a tanúsítási szabályok számszerűsítése).*

> ⚠️ **AMIT A D43–D50 EBBŐL FELÜLÍR (2026-09-04/05)** — a Szakasz 4 tervezése közben,
> [`szakasz4_terv.md`](szakasz4_terv.md):
>
> - **D18/2** — a Duniter-féle **távolság-szabály nem tartható** (80% / `N^(1/5)`: globális
>   számokat kíván, elbukik a 9. szabályon). A helyébe a **keret** lép (**D44**).
>   ⭐ *A magva viszont áll: a darabszám hamisítható, a pozíció nem.*
> - **D18/4** — az *„időszakonként, nem élethosszig"* sor **felülvizsgálva**: nincs
>   időszakos újratöltés. *(Csaba, 2026-09-04: „csak egymás tanúsítgatásával jusson
>   mindenki tanúsítási lehetőséghez, 1-ért 1. Ne keverjük bele az időt.")* Az a sor a
>   Duniter fix 100-as korlátjára vonatkozott, nem a keretre.
> - **D18/5** — a visszavonás helyébe a **bizonytalanra jelölés** lép (**D46**), és a
>   *„szigorítás előre hasson"* elvet a **befagyasztás** (**D47**) teszi tarthatóvá.
> - ⭐⭐ **És a réteg egésze átértelmeződik (D49):** a szabály **egy minimumon kívül nem
>   tilt, hanem FELTÁR** — a többit a közösség látja és dönti el.
>
> ⚠️ **A D18/0 (a 🔴 közepes zóna) érintetlen és továbbra is áll** — sőt a D49 óta
> **láthatóvá** válik ahelyett, hogy egy képlet eltakarná.

#### 0. Pontosítás a D17-hez: miért a KÖZEPES méret a veszélyzóna

*(A D17 „nagyban sűrű a háló" megfogalmazása pontatlan volt.)* Nem a méret véd, hanem
**két teljesen különböző védelmi mechanizmus**, amelyek nem érnek össze:

| Méret | Mi véd | Hogyan |
|---|---|---|
| **Kicsi** | **közvetlen ismeret** | tudod, ki valódi, mert ismered. Nem kell rendszer. |
| **Nagy** | **a gráf szerkezete** | nem ismersz senkit, de a hamis csomók *alakja* elárulja magát |
| **Közepes** | 🔴 **egyik sem** | az első már kiesett, a második még nem kapcsolt be |

> ⚠️ A „nagyban a gráf megvéd" a **legkevésbé bizonyított** állítás az egészben: a Duniter
> soha nem lett nagy (lásd lent a számokat), és nagyban a támadás HASZNA is nagyobb. A
> veszély tehát nem eltűnik mérettel — **átalakul**.

#### 1. Mit állít a tanúsítás — és mit NEM

A **D1** zárójele a legfontosabb mondat az egész identitás-kérdésben: a tanú **csak azt**
állítja, hogy *valódi, külön személy, aki még nem regisztrált*.

| Mit állíthatna | Ítélet |
|---|---|
| „létező, külön ember" | ✅ **ennyi kell** — gyenge állítás, olcsó, nem jár felelősséggel |
| „tudom, hogy X-nek hívják" | ❌ személyes adat, felelősség |
| „megbízom benne" | ❌ hírnév-rendszer lenne, kapuőrséggel |

Ettől a tanúsítás **nem ajánlólevél**: nem kell jól ismerned valakit, és nem felelsz a
viselkedéséért.

#### 2. A VÉDELEM MAGVA: távolság-szabály — pozíció, nem darabszám

**A darabszám hamisítható, a pozíció nem.** Ezer hamis azonosság **tökéletesen** teljesít
bármilyen darabszám-küszöböt, ha egymást igazolják — amit viszont **nem tudnak**
előállítani, az a valódi hálóban elfoglalt helyzet.

> **Falusi hasonlat.** „Kezeskedik érted öt ember?" — ha hozott öt cinkost, ez a próba
> átmegy. „Tőled indulva, ismerőstől ismerősig, néhány lépésben eléred-e a falu ismert
> embereinek nagy részét?" — egy valódi falusi eléri; egy kívülálló öt cinkossal soha,
> mert ők egy **sziget** maradnak.

**A Duniter/Ğ1 ezt kidolgozta és 2017 óta üzemelteti** (forrás: duniter.org, lekérdezve
2026-08-25):
- **Referens tagok:** akiknek a befelé ÉS kifelé menő tanúsításaik száma is meghaladja az
  **N^(1/5)** értéket (N = összes tag) — a küszöb **magától skálázódik** a mérettel.
- **Belépés feltétele:** az új tag **6 lépésen belüli környezete tartalmazza a referens
  tagok legalább 80%-át.**

**Ez a koino „csillag vagy háló?" kérdésének a mérőszáma is** — a D11/D13b minta
(*„akkor kapcsold be, ha a háló elég erős"*) csak ezzel válik értelmes mondattá.

#### 3. FOLYTONOS IGAZOLÁS (Csaba ötlete, 2026-08-25) — a hitelesség fokozat, nem kapcsoló

A mai kép kétállapotú: be vagy engedve, vagy nem. Csaba ajánlása folytonossá teszi: az
e-emberek a belépés UTÁN is igazolhatják egymás valódiságát, és **több igazolás nagyobb
pénzügyi mozgásteret ad** (pl. az egyszerre utalható összeg).

**Miért erős:** pont a **közepes rést tömi be**. Ott az emberek egyszerűen kevesebb
igazolással rendelkeznek, tehát alacsonyabb a korlátjuk — a rendszer **magától fékez a
tényleges bizonyosság szerint**, emberenként, nem koinonként. Ez a D11-logika finomabb
felbontásban.

> **🔒 KÖTELEZŐ VÉDŐKORLÁT: a több igazolás KOCKÁZATI KORLÁTOT emeljen, SOHA NEM HANGOT.**
> Amint az „igazolás = jog" gondolat létezik, jönni fog a nyomás a kiterjesztésére (több
> igazolás = nagyobb szavazatsúly?) — és ott a koino megszűnik. Ez nem kiváltság, hanem
> **csalás-védelmi limit**, mint egy új banki számla átutalási korlátja. A szavazathoz
> semmi köze.

- **Nem a darabszám, a FÜGGETLENSÉG számít.** Tíz igazolás egy baráti körből kevesebbet ér,
  mint három a háló távoli pontjairól — különben kialakulnak a kölcsönös igazolgató gyűrűk.
- **Kapcsolat az N9-cel:** ez az **elismerés-entitás** egy speciális fajtája („igazolom,
  hogy valódi ember"). Az N9 szabálya („tájékoztat, nem jogosít") alól ez **szándékos, szűk
  kivétel** — épp ezért kell írásban rögzíteni, meddig terjed.
- **Kapcsolat a D15-tel:** aki igazolta, hogy létezel, az a természetes tanú akkor is, ha
  elvesztetted a kulcsod. **Ugyanaz a halmaz, két feladatra.**

#### 4. A Duniter-paraméterek átvizsgálva (Csaba döntései, 2026-08-25)

**Keret:** a Duniter azért ilyen szigorú, mert náluk a bizalmi háló **közvetlenül a
pénzteremtést** őrzi (minden tag = pénznyomtatási engedély). A koino identitás-rétege
**először csak a szavazást** őrzi, a pénz később jön és kapuzva (D11) — **tehát a koino
lazábban indulhat, és a tét növekedésével szigorodhat.**

| Duniter-szabály | Érték | Döntés |
|---|---|---|
| Tanúsítás belépéshez | 5 | ✅ **elv megtartva**, de az érték **közösségi paraméter** (medián, D4) — kicsiben az 5 majdnem egyhangúság lenne, tehát vétójog, nem küszöb |
| Max. tanúsítás / tag | 100 (élethosszig) | ✅ **megtartva**, de **időszakonként**, nem élethosszig; az értéket a közösség adja (medián) |
| Min. szünet két tanúsítás közt | 5 nap | ❌ **ELVETVE** — egy tanár 30 diákkal 150 napig onboardolna; a normális csoportos belépést bünteti (osztály, munkahely). A távolság-szabály végzi az érdemi munkát, ez csak másodlagos védelem |
| Tanúsítás lejárata | 2 év, megújítandó | ❌ **ELVETVE, pótlás nélkül** (lásd 5.) |
| Tagság-megújítás | évente, különben kiesés | ❌ **ELVETVE** → helyette **TEVÉKENYSÉG = ÉLETJEL** (lásd 6.) |

#### 5. ~~A TANÚSÍTÁS NEM JÁR LE, ÉS NEM IS HALVÁNYUL~~ — ⚠️ **VISSZAVONVA (2026-08-31)**

> ### ⚠️ CSABA VISSZAVONTA EZT A DÖNTÉST (2026-08-31): *„ezt visszavonom."*
>
> **Ami ezzel újranyílik** — mert ezt a döntést hozta fel az érv ellenük:
> - a Duniter **2 éves lejárata** (a fenti táblázatban „ELVETVE")
> - a **tagság-megújítás** („ELVETVE → tevékenység = életjel")
> - az **elhalványulás** (a tanúsítás súlya csökken az idővel)
>
> **Miért dőlt meg:** a Sybil-beszélgetés során kiderült, hogy egy későbbi szigorítás (pl.
> EUDI-követelmény) **pontosan olyan visszamenőleges kiesést** okozna, mint egy lejárat —
> csak nem idővel, hanem szabályváltozással. Az „a tanúsítás nem előfizetés" elv tehát nem
> tartható úgy, ahogy meg volt fogalmazva.
>
> ⭐ **AMI VISZONT ÁLL, ÉS A HELYÉBE LÉP** *(a 2026-08-31-i megbeszélésből)*:
> **a szigorítás ELŐRE hasson, soha visszamenőleg.**
>
> | Amire szabad | Amire nem |
> |---|---|
> | ✅ **új belépőktől** többet kérni | ❌ meglévő e-embert **kiléptetni** |
> | ✅ **kockázati korlátot** emelni (D18/3) | ❌ a **hangját** elvenni (D18/3 védőkorlátja) |
> | ✅ **új, nagy tétű** döntéstípust kapuzni | ❌ meglévő jogosultságot visszavonni |
>
> ⚠️ **Az alábbi szöveg TÖRTÉNETI** — a benne lévő érvelés (különösen az „egy ritka támadás
> miatt mindenkit terhelnénk") továbbra is érvényes szempont, de már nem dönt.

> „Akiről egyszer bebizonyosodott, hogy valódi ember, az tartson ki addig, ameddig meg nem
> hal, és a környezete ezt jelzi." — Csaba

**Két megoldást is elvetettünk**, és a második az enyém volt:
- ❌ a Duniter **2 éves lejárata** — folyamatos házimunkát ró mindenkire
- ❌ Claude ajánlása, az **elhalványulás** (a tanúsítás súlya csökken az idővel) — szintén
  elvetve, és Csaba érve jobb volt: **ez az összes felhasználót terhelte volna egy ritka
  támadás miatt** (klasszikus biztonsági hiba), és filozófiailag is téves: **hogy valaki
  valódi ember, az TÉNY, nem előfizetés.** Nem jár le.

**A helyette választott elv: kivétel-alapú, nem folyamatos.** A rendszer nem terheli a
normális esetet, hanem **akkor néz oda, amikor tényleg ellentmondás van** (7. pont). A
**visszavonás** marad kifejezett cselekvés.

> **Felírva, de NEM megépítve** *(a lenti tervezési alapelv szerint)*: ha a „csendes halál"
> valaha gondot okoz, van olcsó folt — a rendszer **ritkán** megkérdezhetné a tanúkat:
> *„X köztetek van még?"* — egyetlen koppintás, nem újra-tanúsítás. Nem elhalványulás,
> csak egy néha feltett kérdés.

#### 6. Éves megújítás helyett: A TEVÉKENYSÉG AZ ÉLETJEL

Minden művelet a koinoban **aláírt** (a privát kulcs matematikai bizonyítékot ad arról,
hogy te állítottad elő). Ezért **nincs szükség külön „még élek" gombra**: aki szavaz,
tudatpontot rendez, gondolatot ír — az él.

Az aktív e-ember **soha nem találkozik ezzel a szabállyal.** Aki évek óta nincs sehol, az
**alvó** lesz (nem törölt): az azonossága megmarad (a D14 szerint a helye úgyis örökre
foglalt), de a tanúsításai nem számítanak be másokéba, és — ha már van pénz — **nem kap
osztalékot**. A visszatérés egyszerű.

#### 7. A HALÁL — tanúsítás, a D15/D16 mintájával

**A halál csak akkor sürgős probléma, amikor már van pénz:** a D10 egyenlő osztaléka miatt
egy halott ember **örökké termelne pénzt** — ugyanaz a hígulás, mint a Sybil-támadásnál,
csak természetes okból. *(Az N10 ezt már felvetette.)*

| Elem | Hogyan |
|---|---|
| Ki kezdeményezi | több **független** tanú a hálóból (akik a valódiságát is igazolták) |
| Mennyi idő | **hosszú, nyilvános várakozás** |
| Ki tiltakozhat | **bárki** — és mindenekelőtt **az érintett** |

Ugyanaz az alakzat, mint a lassú pénznél (D16) és a kulcs-helyreállításnál (D15): **lassú,
nyilvános, megtámadható.**

##### ⚠️ A KULCS-ÖRÖKLÉS TÁMADÁS (Csaba, 2026-08-25 — egy elvetett szabály helyreigazítása)

Az első megfogalmazás ez volt: *„aki alá tud írni, az él"* — egyetlen aláírt művelet
érvénytelenítse a halál-bejelentést. **Ez HIBÁS, és Csaba mutatott rá:**

> „A haldokló nagyszülő megadja a jelszavát a leszármazottjának a halála előtt, és akkor
> neki, ha aktív, plusz profilja van."

**A hiba pontosan:** az aláírás nem azt bizonyítja, hogy az EMBER él, hanem hogy a **KULCS
használatban van**. A kettő nem ugyanaz.

Ez a támadás **rosszabb a kulcslopásnál**, mert **önkéntes** — nincs áldozat, aki
tiltakozzon, és semmilyen lopás-felismerés nem fogja meg. Egyenlő osztalék mellett (D10)
minden örökölt kulcs **örökös jövedelemforrás**, tehát valódi gazdasági ösztönző. És ha
normalizálódik („persze, hogy örökölöd a nagyi fiókját"), akkor nem ritka kivétel lesz,
hanem tömeges.

**A javított szabály — három rétegben:**

1. **Az aláírás nem érvénytelenít, hanem ESZKALÁL.** Ha a halál-bejelentést aláírás
   vitatja, az nem automatikus felmentés: **újra-tanúsítás** következik — független
   tanúknak kell megerősíteniük, hogy a személy **jelen van**. Aki valóban él, azt látják
   az emberek; egy örökölt kulcs nem tud embereket előállítani.
2. **A PÉNZ BEFAGY az ellentmondás idejére** (Csaba). Ha egyszerre van halál-bejelentés és
   kulcshasználat, a **pénzmozgás megáll**, amíg a közösség nem dönt. A többi (szavazás,
   gondolat) mehet — az mind visszafordítható (D15 táblája). **Csak azt fagyasztjuk, ami
   nem az.** A vita helye: **D19**.
3. **A FŐ VÉDELEM AZ ÖRÖKLÉS → D20.** Nem technikai, hanem **ösztönző-szerkezeti**: ha van
   tisztességes út a nagymama pénzéhez, akkor a tisztességtelennek versenytársa támad. A
   testvérek, akik a bejelentett halálból részt kapnának, **érdekeltté válnak a
   bejelentésben** — a család cinkosból egymás őrzőjévé alakul. A csaláshoz **mindenkinek
   együtt kell hazudnia**, és mindenki részt kérne.
4. **Opcionális erősítés EU-polgároknál:** az EUDI-tárcát az állam a halotti
   nyilvántartásból érvényteleníti — ez **további független tanú** lehet (a D15 szabálya
   szerint: egy a több közül, önmagában soha nem elég).

**Ami őszintén marad:** a védelem arra a pillanatra épül, amikor **valaki bejelenti a
halált**. Ha az egész család hallgat, nincs mi kiváltsa — a D20 ezt teszi drágává, de nem
lehetetlenné. **És általánosabban: ezt teljesen kizárni nem lehet** — bármilyen tisztán
digitális azonosság átadható. Csak két valódi védelem létezik: **(a)** időszakos
**jelenlét**-bizonyítás (személyes, biometrikus vagy társas), vagy **(b)** az azonosság
**magától veszítsen értéket**, ha nem újítják meg. A koino **egyiket sem** választja
alapesetben (mindkettő terhelné a becsületes többséget) — helyette a **kivétel-alapú
D19-D20 kombinációt**, az (a)-t pedig opcionálisan meghagyja a nagy tétű képességekhez.

*(Összefüggés: ha valaki elvesztette a kulcsát ÉS halottnak nyilvánítják, aláírni nem tud
— akkor a D15 helyreállítási útján kell visszajönnie. A két mechanizmus egymásba
kapaszkodik.)*

**Az örökség — Csaba döntése:** a halott tudatpontjai felszabadulnak, és a **D14** szerint
aminek nincs gazdája, az eltűnik. *„Amin nincs tudatpont, az nem fontos a közösségnek,
tehát kuka."* Vagyis **ami csak az elhunytnak volt fontos, elhalványul vele; amit mások is
értékesnek tartanak, arra ráteszik a saját pontjaikat — és megmarad.** Nem külön szabály a
halálra: csak a D14, alkalmazva.

#### 8. A PÉNZ-HOZZÁFÉRÉS FOKOZATAI — és a Sybil-lyuk befoltozása

Csaba ajánlása: a nem (vagy még nem teljesen) hitelesített e-ember is részt vehessen a
gazdaságban, amíg az EUDI nem elérhető.

**A lyuk, amit meg kellett találni:** a D10 szerint a pénz **egyenlő osztalékként
keletkezik**. Ezért a Sybil-támadás nyeresége **nem az utalásnál keletkezik, hanem a
KELETKEZÉSNÉL** — ezer hamis e-ember hígítja a pénzt akkor is, ha egyikük sem tud utalni.
Az utalás korlátozása a kifolyást zárja el, a **csapot** nem.

> **A SZABÁLY: a nem hitelesített e-ember BIRTOKOLHAT és HASZNÁLHAT pénzt — de NEM KAP
> OSZTALÉKOT.** Hozzájuthat úgy, hogy **megkeresi** (feladatvállalás) vagy **megveszi**
> (befektet — Csaba pontosítása: bárki vásárolhat koino-pénzt hitelesítés nélkül is).

Így a hamis azonosság **nem termel semmit** (tehát nem éri meg létrehozni), a valódi ember
viszont, aki még nem tudta igazolni magát, **teljes értékűen részt vehet**.

A teljes jogosultság (osztalék + magasabb utalási korlátok) **két úton** nyílik:
**EUDI-igazolás VAGY elegendő, független, megfelelő hálózati távolságú tanúsítás** — az
értékeket a közösség adja (medián, D4 / D13b).

#### 9. Hatókör: EU-FIRST, de a háló az elsődleges (Csaba, 2026-08-25)

> „Ha kitalálunk egy nagyon jó bizalmi hálót, akkor jó; ha nem, egyelőre azzal is
> megelégszem, ha EU-n belül működik — aztán ha elterjed, azt már az EU vagy az európai
> koino közösség kitalálja."

**Elfogadva**, egy megszorítással: az **EUDI-bevezetés csúszik** (2026 tavaszán a
tagállamok kevesebb mint harmada állt készen), ezért a **bizalmi háló marad az elsődleges
út**, az EUDI pedig a gyorsító — ahogy a D1 amúgy is mondja. Fordítva építve egy csúszó
EU-s ütemterven múlna, hogy egyáltalán indul-e a koino.

**Elfogadott következmény:** egy EU-polgár azonossága *robusztusabb* lesz (két
helyreállítási út a D15 szerint, nem egy) — de **a jogai nem többek**. A védettség eltér,
a hang nem.

#### 10. BOOTSTRAP-TANULSÁG — ami MA, 16 emberrel is érvényes

**A Duniter nem csillagból indult:** 59 alapító taggal kezdtek, akik **egymást
tanúsították** — a háló az első napon háló volt, nem sugár.

A koino mai állapota csillag (minden tanúsítás Csabához fut vissza) — ez **kiindulási
állapot, nem szerkezeti tulajdonság** (mások is meghívhatnak, csak még nem tették). A
Duniter-képlettel 16 tagnál a referens-küszöb ≈ 2 be- és 2 kimenő tanúsítás, vagyis
**ahhoz, hogy egyáltalán legyenek referensek, az embereknek EGYMÁST kell tanúsítaniuk.**

> Ez a mondat való az ismertető anyagokba: **„nem az a dolgod, hogy engem igazolj, hanem
> hogy egymást igazoljátok."**

#### 11. A VALÓSÁG SZÁMAI — és ami nyitva marad

> **Ğ1: 8 449 tag és 98 756 tanúsítás (2023. szept.), az induláskor (2017. márc.) 59 tag.**

Hat és fél év alatt 59-ből 8 449. Egy tiszta bizalmi háló **működik, de lassú** — ez
támasztja alá az EU-first + EUDI-gyorsító hatókört (9. pont), és ez az oka annak is, hogy
a „nagyban a gráf megvéd" állítás **csak ~8 000 fős léptékben bizonyított**.

**Nyitva marad:**
1. A konkrét paraméter-alapértékek (tanúszám, időszakos korlát, öregedési ütem,
   súly-küszöb a távolság-szabályhoz) — de a **D13/b** szerint ezeket nem kell eltalálni,
   csak alapértelmezésnek megadni.
2. A **visszavonás** pontos mechanizmusa (a Duniter dokumentációja, amit elértünk, nem
   részletezi — utánanézendő).
3. A **felhatalmazott kibocsátók** audit-folyamata (a D1-ből maradt).

### D19. A rendszer BEJELENTŐ, nem BÍRÓ (2026-08-25, Csaba)

*Ez a döntés egy lyukat tömít be, amit HÁROMSZOR nyitottunk ki anélkül, hogy észrevettük
volna.*

A **D15** (kulcs-helyreállítás), a **D16** (pénzmozgás) és a **D18** (halál-bejelentés)
mind ugyanazt mondja: *„lassú, nyilvános, megtámadható"*. Egyikük sem mondta meg, **HOL**.
Hol látja meg bárki? Hol tiltakozik? Hol vitatkoznak róla?

> **A válasz: a koinoban magában.** Ellentmondás vagy döntést igénylő kivétel esetén **a
> program létrehoz egy GONDOLATOT**, ami jelzi a helyzetet; a közösség megvitatja, és
> **általános egyezmény zárja le.**

Ettől a koino olyat csinál, amit kevés rendszer: **nem eldönti a kivételes eseteket, hanem
megkérdezi.** A program nem bíró, hanem bejelentő.

**Négy kötelező korlát:**

| # | Korlát | Miért |
|---|---|---|
| 1 | **Zárt lista** — csak meghatározott események válthatják ki | különben egy módosított koino-verzió (D13) elárasztaná a napirendet „rendszer-üzenetekkel" — ami **napirend-manipuláció**, épp az N6 másik fele |
| 2 | **Felismerhető** — látszódjon, hogy rendszer hozta létre | ne lehessen emberi véleménynek álcázni |
| 3 | **Gazdát kap** — az érintettek és tanúik értesítést kapnak | a D14 szerint gazdátlan entitás eltűnik; itt az érintetteknek amúgy is ez a legfontosabb |
| 4 | **Alapértelmezett kimenet határidőre** | ha a közösség nem dönt, a **nem-döntés nem lehet a támadó nyeresége**: a pénz marad fagyasztva, a többi feloldódik |

**Tárolás — a mag NEM nő (Csaba és Claude egyeztetése):**

| Mi | Hova | Miért |
|---|---|---|
| **A vita** (a gondolat, a hozzászólások, az érvek) | ❌ **normál tartalmi réteg** | ha lezárult és senkit nem érdekel, elfelejthető (D14) |
| **A kimenet** („ez az azonosság halott") | ✅ **a magba** | de **nem új adatfajtaként**: néhány mező az azonosság-rekordon, ami eddig is a magban élt (állapot, mikor változott, kik tanúsították, a lezáró általános egyezmény azonosítója) |

*(Nagyságrend: egy vitatott halál kimenete ~100 bájt. Halál ritka, vitatott halál még
ritkább — elhanyagolható.)*

**Ez ma nem létezik:** a koino ma értesítést tud létrehozni, és a cron le tud zárni
szerkesztési javaslatokat — de **gondolatot semmi nem hoz létre magától**. Valódi új képesség.

**Alkalmazási esetek (a zárt lista jelöltjei):** vitatott halál-bejelentés (D18),
kulcs-helyreállítási kérelem (D15), megtámadott pénzmozgás (D16). További jelöltek később
vizsgálandók — a lista **bővítése maga is közösségi döntés** kell legyen.

### D20. Öröklés: a pénz igen, a tudatpont és az azonosság soha (2026-08-25, Csaba)

*Ez egyszerre válasz az N10 egy nyitott kérdésére („elhunyt e-ember pénzének sorsa") és
**ösztönző-szerkezeti védelem a D18 kulcs-öröklés támadása ellen**.*

| Mi | Örökölhető? | Miért |
|---|---|---|
| **Azonosság** | ❌ soha | ez maga a támadás, amit kizárunk |
| **Tudatpont** | ❌ nem | nem vagyon, hanem **figyelem** — mindenkinek ugyanannyi van; örökölni megtörné az egyenlőséget. A halott pontjai felszabadulnak (D14), és ami csak neki volt fontos, elhalványul vele |
| **Pénz** | ✅ igen | valódi vagyon: megkeresték vagy megvették. Az elhunyt rendelkezhet róla; ha nem rendelkezett, **egyenlően oszlik a közvetlen leszármazottak közt** |

#### Miért VÉDELEM ez, nem csak méltányosság

> **Ha van tisztességes út a nagymama pénzéhez, akkor a tisztességtelen útnak versenytársa
> támad.**

| | Öröklés nélkül | Örökléssel |
|---|---|---|
| Az örökös, aki tartja a kulcsot | nyer mindent, senki nem veszít vele | **a testvérei elől lopja el a részüket** |
| A többi leszármazott | nincs érdekük szólni | **érdekük bejelenteni a halált** |
| A csalás feltétele | egy ember hallgat | **mindenkinek együtt kell hazudnia** — és mindenki részt kérne |

**A családot cinkosból egymás őrzőjévé alakítja.** Nem kell felderíteni semmit — elég, ha
az érdekek szétválnak. *(Csaba: „még így is fenntarthatják a profilt, de csökken a haszon,
már csak azért is, mert több embernek kell hazudnia érte, és ezért vélhetően mindenki
osztalékot kérne.")* **A támadás nem lehetetlen, csak nem éri meg** — a koino végig ezt
csinálja.

#### A dinasztikus vagyon ellenvetése — és miért gyengébb itt

A szokásos ellenérv az öröklés ellen a vagyon-koncentráció. A koino-pénznél ez **magától
gyengül**: az egyenlő osztalék (D10) folyamatosan új pénzt teremt mindenkinél, tehát a
régi vagyon **relatív értéke magától csökken**. Fix mennyiségű pénznél (Bitcoin) az
öröklés örökre koncentrál — itt nem.

### D21. A tartós mag replikációja (2026-08-25 — az N1 lezárása)

#### A szerkezet: ujjlenyomat + bizonyíték

Képzeljünk el egy könyvet, amiben **minden oldal kap egy ellenőrző számot**; két-két szám
összevonva ad egy magasabb szintűt, és a csúcson **egyetlen szám** áll az egész könyvre
(Merkle-fa). Aki csak ezt az egy számot ismeri, az egy **oldal + a hozzá vezető ellenőrző
láncolat** birtokában **maga ki tudja számolni**, hogy az oldal tényleg a könyvben van-e.

| Mit tárol | Méret |
|---|---|
| **mindenki** — a csúcs-szám (ujjlenyomat) | **~32 bájt** |
| **egy ellenőrzés** („X regisztrált-e?") — a *bizonyíték* | ~1 KB, alkalmanként |
| **a teljes „könyv"** | csak az, aki vállalja |

> **AKI TÁROL, NEM TUD HAZUDNI.** Hamis oldal nem adja ki a csúcs-számot. Ezért a tárolónak
> **nem kell megbízhatónak lennie — akár ellenség is lehet.** Ez a mag tárolását bizalmi
> problémából **elérhetőségi** problémává alakítja, és az sokkal könnyebb.

**Mikor kell bizonyíték?** Csak határhelyzetekben: tanúsításkor (nincs-e már regisztrálva),
szavazat-számláláskor (valódi tag-e), később a pénznél (hitelesített-e a küldő). Ismerősöknél
soha.

**Ha senki nem válaszol:** ez **állapot, nem hiba** — *„jelenleg nem ellenőrizhető"*, pontosan
a szellem-kártya logikája (N6/D14). Egy nem ellenőrizhető szavazat még nincs beszámolva; amint
megjön a bizonyíték, beszámolódik. A hosszú döntési ablakok miatt (D16/D17) erre bőven van idő.

#### A HÁROM TÁROLÁSI RÉTEG — Csaba támadás-felvetése nyomán

> **Csaba:** *„a kizárólag önkéntes résszel az a bajom, hogy támadható… mi van, ha valaki
> megkeresi az összes önkéntes tárolót, és egyidejűleg törli őket?"*

**Jogos, és az első tervem hiányos volt.** A csúf összefüggés: *ahhoz, hogy egy tároló hasznos
legyen, meg kell találni — amit meg lehet találni, azt meg lehet támadni.* Néhány tucat,
nyilvánosan ismert önkéntes ellen egy elszánt (akár állami) támadó egyidejű akciója nem
irreális — és a mag elvesztése a **gerinc** elvesztése (D17).

| Réteg | Ki | Mire jó |
|---|---|---|
| **1. Önkéntes tárolók** | néhány tucat vállalkozó | a hétköznapi kiszolgálás — gyors, egyszerű, **holnap megépíthető** |
| **2. MINDENKI TÁROLJA A SAJÁT LAPJÁT** | minden e-ember, ~1 KB | **az újjáépítés magja** — ez a valódi védelem |
| **3. Szeletelés (DHT)** | később, méret szerint | kapacitás **és** ellenálló képesség |

**A 2. réteg az igazi válasz:** ha mindenki tárolja a saját azonosság-rekordját és ellenőrző
láncát, akkor a törléshez **gyakorlatilag minden tag készülékét** el kellene pusztítani. Az
újjáépítés magától megy (mindenki hozza a lapját, a csúcs-szám igazolja a helyességet), aki
pedig elveszíti a sajátját, **újra tanúsíttathatja magát** (D18) — **fokozatos romlás, nem
összeomlás**. Az önkéntesek ettől nem az igazság forrásai, csak **kényelmi réteg**.

> Filozófiailag is ez a helyes: **az azonosság-rekordod nálad lakik.**

**Az 1. és 3. réteg egymást váltja, nem zárja ki:** a csúcs-szám mindkettőnél ugyanaz, ezért az
átállás **semmi mást nem érint**. Az első megvalósítás az önkéntes változat.

> ⚠️ **Módosítás (Csaba, 2026-08-25 — milliárdos cél):** a szeletelés **nem „később, ha a
> méret kikényszeríti"**, hanem **az első naptól a tervben van**. Az illesztésnek eleve
> engednie kell a 3. réteget, még ha az első kiadás az 1.-et használja is — különben
> pontosan az a fajta „majd kicseréljük" adósság keletkezik, amit a milliárdos cél kizár.

#### KÖTEGELÉS — a konszenzus-teher eltüntetése

Minden regisztrációtól új csúcs-szám lesz, és hogy melyik az érvényes, abban mindenkinek egyet
kell értenie (D17). **De a koinoban nincs azonnali véglegesség** (D16/D17) — egy új tag ráér
órákat várni.

> **Ezért a regisztrációk KÖTEGEKBEN rögzülnek.** Napi köteggel egy koino **évi ~365
> konszenzus-eseményt** igényel az azonossághoz — akkor is, ha tízmillióan vannak.

Ezzel a legdrágábbnak látszó teher gyakorlatilag eltűnik. **Alapérték: 1 nap** (Csaba) —
egyben a belépés várakozási ideje. Közösségi paraméter (lásd D13/c).

#### BOOTSTRAP: honnan tudja egy új készülék a helyes csúcs-számot?

A koinoba **valaki meghív** (D1) — **tőle kapod meg a kiinduló ujjlenyomatot is**, és
összevetheted másokéval.

> **Ugyanaz a társas bizalom, ami beenged a közösségbe, alapozza meg a technikai bizalmadat
> is.** Nem két rendszer, egy.

### D13/c. A koino-szintű paraméterek is ENTITÁSOK (2026-08-25)

A **D4** medián-mechanizmusa eddig **entitásonként** működött (egy gondolat küszöbeit annak a
tulajdonosai adják). A kötegzárás, a tanúszám és „még jó pár dolog" viszont **koino-szintű,
globális paraméter** — kinek a mediánja dönt róluk?

> **Válasz: a paraméter is legyen entitás**, a fa tetején, a koino-verzió mellett (D12).
> Akinek fontos, tudatpontot rendel hozzá, és ő tehet rá **érték javaslatot**.

Ugyanaz a gépezet, megint egy szinttel feljebb — **nincs új mechanizmus**, és a globális
paraméter nem adminisztratív dolog lesz, hanem **ugyanolyan látható, vitatható, módosítható
gondolat, mint bármi más**.

### D22. P2P AZ ELSŐ KIADÁSTÓL — nincs központi szerveres kiadás (2026-08-26, Csaba)

> „A központi server részét most nem kell fejleszteni. A kis családi közösségeknek is
> P2P-nek kell lenniük." — Csaba

⛔ **Helyreigazítás (Csaba, 2026-11-08):** a fenti második mondat NEM a D22 oka — *„nem ez az oka. ez a mondat, akkor született,
amikor a skálázhatóság prioritásáról beszéltük, hogy nincs külön családi méretre szabott működés, ami nem skálázható. A központi
szerveres koino, mindig is csak lépcsőfok volt. az egyenrangú skálázható p2p volt a cél.”* A D22 tehát nem fordulat, hanem a cél
kimondása: a központi szerveres koino lépcsőfok volt, és a kis közösség sem kap külön, nem skálázható működést.

**Ez a döntés felülír egy tervezési feltevést.** Az eredeti lépés-sorrend az A szakaszt
(kulcsok, bizalmi háló) kifejezetten *„még központi szerverrel"* építette volna meg, azzal
az érveléssel, hogy az identitás-réteg P2P nélkül is kipróbálható. Ez az érv technikailag
igaz volt — de **egy központi szerveres köztes kiadást feltételezett**, és Csaba ezt nem
akarja.

| | Ami eddig volt | Ami a D22 után van |
|---|---|---|
| Az első kiadás | központi szerver, fokozatosan feloldva | **P2P, az első naptól** |
| A mai koino.hu szerepe | a fejlődés kiindulópontja | **prototípus, ami tanított** (befagyasztva) |
| A „kicsi" közösség | ugyanaz a szerver, kevés emberrel | **saját, önálló P2P-háló** |

**Ami ELESIK ezzel:** a *„ne újraírás legyen, hanem feloldódás"* vezérelv. Nem lehet
feloldani egy szervert, amire nem építünk. Őszintén ki kell mondani: **a D22 újraírást
jelent** — a régi elv helyébe másik lép:

> **ÚJ VEZÉRELV: a régi koino a prototípus, ami tanított; az új a KÉSZÜLÉKEN kezdődik.**
> Nem oldódik fel, hanem **örökölünk belőle**: a domain-logikát (küszöbök, bizonyossági
> mutató, javaslat-életciklus), a felületet (kártyák, pakli, szövegszerkesztő) és — a
> **H5** révén — az eddigi adatot. Ami megmarad a régi elvből: **minden lépés önmagában
> működő, kiadható állapot.**

**Ami NEM változik:** a függőségi sorrend (nincs konszenzus identitás nélkül, nincs pénz
bizonyított identitás nélkül) és a milliárdos léptékű cél. Az építés sorrendje viszont
átrendeződik — lásd a lépés-sorrend szakaszt.

#### ⚠️ Fogalmi tisztázás: a P2P nem jelent nulla infrastruktúrát

Két készülék nem talál egymásra magától: kell egy **jelzőpont** a kapcsolat felépítéséhez,
és tűzfalak mögött néha egy **továbbító**. Ezek viszont **nem hatóságok** — nem látják az
adatot, nem dönthetnek róla, bárki üzemeltethet ilyet, és bármikor cserélhetők.

> A különbség a mai szerverhez képest nem az, hogy „van-e gép a hálózaton", hanem hogy
> **az igazság forrása a szerver-e vagy az aláírás.**

Ez egybevág az N11 hibrid hálózatával (a telefon rossz P2P-polgár, kellenek önkéntes
tartós csomópontok) — azzal a különbséggel, hogy ezek a csomópontok **kényelmi réteg**,
nem hatóság (pontosan a D21 1. tárolási rétegének logikája).

#### Mit tud a böngésző, és mit nem — a Szakasz 2 alapjai (2026-08-27)

*Csaba kérdésére: „a böngészők kiszolgálnak P2P rendszereket is? meg azoknak kell domain
név is, nem?"*

A **WebRTC** az a technológia, amivel a böngészők közvetlenül beszélnek egymással
(eredetileg videohívásra készült). Adatot is tud küldeni, és **mérve elérhető** (2026-08-26:
`RTCPeerConnection` + `DataChannel` + `WebSocket` mind rendben). **Három valódi korlát van**,
és ezeket nem szabad elkenni:

| # | Korlát | Mit jelent |
|---|---|---|
| **1** | **A bemutatkozás** | Két böngésző nem tud egymásról. Kell egy **jelzőpont**, ami összeismerteti őket („hol vagyok, hogyan érhetsz el"). Amint a kapcsolat létrejött, **a jelzőpont kiszállhat** — az adat közvetlenül megy. Ez **postás, nem hatóság**: nem látja a gondolatot, bárki üzemeltethet ilyet |
| **2** | **A routerek mögötti rejtettség** | A legtöbb eszköz otthoni router mögött van, saját cím nélkül. A WebRTC ezt meg tudja kerülni, de az esetek egy részében (jellemzően 10–20%) nem sikerül — olyankor kell egy **továbbító**, ami átjátssza a forgalmat. Ez sávszélességet fogyaszt: **ez a P2P legdrágább része**, nem a tárolás |
| **3** | **A böngésző nem fut a háttérben** | Ha bezárod a lapot, a csomópontod eltűnik. Ezért kellenek **önkéntes, mindig futó csomópontok** (N11) — nem azért, mert ők tudják az igazságot (nem tudják, az aláírás tudja), hanem mert **ott vannak, amikor te nem** |

#### A domain kérdése — két külön dologra kell, és a válasz különbözik

| Mihez? | Kell domain? |
|---|---|
| **A program letöltéséhez** | Kell egy hely, ahonnan először megszerzed — de ez lehet **fájl is**: a program egy mappa, elküldhető e-mailben, átvihető pendrive-on. **A program terjesztése és a hálózat működése két külön dolog.** |
| **A csomópontok egymásra találásához** | **Nem domain kell, hanem KULCS.** A koinoban a címed a **nyilvános kulcsod** — nem egy név, amit bérelni kell valakitől, és nem vehető el. Domain csak a *jelzőpontoknak* kell (azokat meg kell találni induláskor), de ezekből több is lehet, cserélhetők, és nem birtokolják a hálózatot |

> **A domain tehát kényelmi réteg, nem hatóság.** Ha a koino.hu holnap eltűnik, a program
> megmarad mindenkinél, akinél már fut, és más jelzőponttal működik tovább.

#### 🔗 A koino.hu jövője (Csaba, 2026-08-27)

> „Ameddig a P2P el nem készül, üzemeltetném a koino.hu-t, **hátha kérdezne valaki
> valamit**." — Csaba

Ez illeszkedik a befagyasztási döntéshez, és a prototípus **kap egy második szerepet**:

> Amikor a P2P koino elkészül, **a koino.hu lesz az egyik hely, ahonnan letölthető.**
> A prototípus nem versenytársa lesz az újnak, hanem **a kapuja**.

### D23. A megvalósítás nyelve: JavaScript marad (2026-08-26, Csaba)

A kérdés jogosan merült fel: a JS/HTML/CSS hármas eredetileg **a központi weboldalas
kiszolgálás miatt** lett választva — ha az elesik (D22), akkor a nyelvválasztás is
újranyitható. Az átvizsgálás eredménye:

| Követelmény | Valódi JS-korlát? |
|---|---|
| Determinizmus a pénznél (D10/D16) | ❌ nem — `BigInt`-tel egész aritmetika; fegyelem kérdése, nem nyelvé |
| Kriptográfia (aláírás, Merkle) | ❌ nem — a műveletet natív/WASM könyvtár végzi |
| Mobil háttérfutás (N11) | ⚠️ valódi korlát, de **platformi, nem nyelvi** — a telefon minden nyelven rossz P2P-polgár |
| Böngészőben futó P2P | ✅ **a JS-nek ELŐNYE**: böngészőben csak a JS-libp2p (WebRTC/WebTransport) működik érdemben |
| Milliárdos lépték teljesítménye | 🟡 számít, de a szűk keresztmetszet ritkán a nyelv — **mérni kell, nem saccolni** |

**Egyik sem blokkoló**, és a böngésző-elérhetőség (telepítés nélkül bárki csatlakozhat)
egyenesen a JS mellett szól — ez a koino „bárki beléphet" ígéretének gyakorlati feltétele.

#### A nyelvhatárt a réteg-besorolás jelöli ki (H6)

A H6 adat-osztályozás mellékterméke egy váratlanul hasznos térkép:

| Réteg | Mezők | Természete |
|---|---|---|
| `mag` | **8** | determinizmus-kritikus, ritkán változik |
| `lanc` | 36 | aláírt cselekvés |
| `gondolat` | **73** | gyakran változik, **nem** konszenzus-kritikus |
| `szamitott` | 56 | eldobható gyorsítótár |
| `helyi` | 51 | soha nem hagyja el a készüléket |

> **Nem a programot kell nyelvre választani, hanem legfeljebb a MAGOT** — és az néhány
> száz sor, nem 200 fájl. Ha valaha kiderül, hogy a mag más nyelvet (pl. Rust/WASM)
> kíván, az **egy jól körülhatárolt csere**, nem újraírás — épp azért, mert a H6 már
> most megmondja, hol a határ.

**Döntés:** a nyelvi kérdés ezzel **lezárva a Fázis 2 egészére**; a mag nyelve külön,
későbbi kérdés, és csak akkor kerül elő, ha mérés indokolja.

### D24. A meglévő adat sem költözik — új regisztráció lesz (2026-08-26, Csaba)

> „Ez sem fontos. Új regisztrációt fogok tőlük kérni." — Csaba (a H5-ről)

A **H5** (entitások önhordozóvá tétele, export/import) eddig a *„valódi előfeltétel"*
minősítést viselte, mert a meglévő adat átmentését szolgálta. A D24 ezt megszünteti: a
16 fő **újra regisztrál**, és az eddigi gondolat nem költözik.

**Ez a befagyasztási döntés egyenes folytatása** (⏸️ üzemi döntés, 2026-08-25): ha az adat
úgyis eldobható, akkor nemcsak a *gyarapítása* értelmetlen, hanem a *költöztetése* is.
16 főnél egy újraindítás triviális — és most már **kimondottan az a terv**.

| Következmény | Mire |
|---|---|
| **A H5 elesik** | nincs export-formátum, nincs migráció, nincs kettős adatmodell-karbantartás |
| **A H6 értéke megmarad** | de a szerepe változik: nem az export alapja, hanem **az új adatmodell térképe** (mi kerül a készülékre) és a nyelvhatár rajza (D23) |
| **A Szakasz 0 lezárul** | a H6 volt az utolsó élő híd-feladat |
| **A régi kódbázis szerepe** | nem forrás, hanem **örökség**: domain-logika + felület (D22) |

> ⚠️ **Ki kell mondani a veszteséget is:** a mai koino gondolata (kategóriák, gondolatok,
> szerkesztési javaslatok és egyezmények, tudatpont-elrendezések) ezzel **elvész**. Ez vállalt ár —
> pontosan azért tartottuk kicsiben a közösséget, hogy ez az ár alacsony maradjon.

### D25. A BELÉPŐ TÉR — a koinok családfája (2026-08-26, Csaba)

> „Bárki létrehozhat közösséget. Az elsőt én fogom létrehozni, de tőlem teljesen független
> közösségeket is lehet indítani — ekkor azok nincsenek egymás belépő rétegében. Azonban a
> már meglévő közösség több koinot is létrehozhat, **ugyanabban a belépő térben**." — Csaba

**A D12 eddig azt mondta:** *a koinok sokasága felett nincs kormányzat — „a térkép nem
kormányzat"*. Ez igaz volt, de a térképnek **nem volt szerkezete**. A D25 megadja:

> **A belépő teret a LESZÁRMAZÁS hozza létre.** Nem globális regiszter, amibe valaki
> felvesz, hanem **családfa**: aki egy koinoból származik, az annak a terében van.

*(Csaba szóhasználatában „belépő réteg" és „belépő tér" ugyanaz; a dokumentum a **belépő
tér** alakot használja.)*

#### Hogyan szaporodnak a koinok

| Mód | Mi történik | Melyik döntés folytatása |
|---|---|---|
| **1. Más paraméterek** | ugyanaz a program, eltérő beállításokkal | **D13/b** paraméter-pluralizmus: *a beállításokat nem eltaláljuk, hanem szétosztjuk* |
| **2. Új szabályrendszer** | módosított program, saját szabályokkal | **D13**: a fork **normál üzemmód** |
| **3. Nézeteltérésből** | a közösség egy **program-szintű** módosításban nem ért egyet → kettéválik | **D9** (konszenzuális önfrissítés) elágazó ága |
| **— Új tér** | teljesen független indulás | **saját, új belépő teret nyit** — a két tér nem látja egymást |

> 🔁 **A 3. mód a KÜLÖNVÁLÁS, egy szinttel feljebb.** Amit 2026-08-25-én entitás-szinten
> megépítettünk (a szavazó külön ágat kér; elfogadásnál az ellenzők viszik a régi,
> elvetésnél a támogatók a módosított állapotot; testvér-nyilvántartás) — **ugyanaz a
> mozdulat a közösség szintjén.** A koino már tudja ezt, csak kisebb léptékben. Ez a
> D13/c-ben kimondott minta harmadik előfordulása: *ugyanaz a gépezet, megint egy szinttel
> feljebb.*

#### ⭐ A D25 MAGVA: mi közös a térben, és mi koinonként külön

> ### ⚠️ MÓDOSÍTVA (2026-08-31): A TANÚSÍTÁSOK NEM JÖNNEK ÁT
>
> **Csaba döntése:** *„inkább ne legyen közös belépő tér igazolásra, csak böngészésre, a
> koinok között. De minden koinoba való bekerüléshez az adott koino igazolási rendszerén át
> kell mennie mindenkinek, hiába azonosította magát máshol."*
>
> **Miért:** a közös tanúsítás-halmaz **átszivárgási utat** nyitott. Egy laza koino
> **tanúsítás-gyárrá** válhatott volna: ott olcsón összeszedett tanúsítások átjönnek a
> szigorú koinoba, és beleszámítanak a küszöbébe. A régi szöveg azt írta, *„egy szigorúbb
> koino nem tudja felhígítani a lazábbat, és fordítva sem"* — ez a **küszöbökre** igaz volt,
> de nem a tanúsítások **kínálatára**.
>
> ⭐ **Amit megvesz:** minden koino Sybil-ellenállása **kizárólag a saját hálóján** múlik.
> Ezzel a D13/b „paraméter-evolúció" **valódi, független kísérletsorozat** lesz — korábban a
> kísérletek a közös tanúsítás-készleten keresztül össze voltak kötve.
>
> **A KIVÉTEL — Csaba:** *„ez alól az az eset lehet kivétel, ha egy koino szétválik, mert
> mondjuk nem mindenki fogadott el egy verziófrissítést."*
>
> ⛔ **Csaba (2026-11-28): „ez már egy elavúlt elképzelés, amikor még szavazásossan képzeltem el, a koino fejlődését.”** A D127 óta
> a koino-verzió nem szétválás (a két koino párhuzamos) — a kivétel új alakja nyitott kérdés (a D131 vége, a terep után).
>
> **A kivétel alakja:** **születéskor örökölhet, utána soha.** A leszármazó koino a születése
> pillanatában **pillanatképet** kap a szülő tanúsításaiból; ettől kezdve a két háló külön él
> és széttart. A gyár-rést ez nem nyitja vissza: a gyárnak *folyamatos* kivitel kellene, egy
> egyszeri, szülőtől kapott pillanatkép pedig nem ad új támadási felületet — a leszármazót
> amúgy is az alapítói uralják.
>
> ⏸️ **NYITVA HAGYVA (Csaba, 2026-08-31): *„erre még nem tudom a választ, de ez maradhat
> későbbre."*** A kérdés: a kivétel **csak a szétválásra** vonatkozzon (Csaba eredeti
> megfogalmazása), vagy a **szándékos koino-alapításra is** (D25 1–2. módja)? Az utóbbi
> mellett szól, hogy különben a *„egy közösség több koinot is létrehozhat"* mozdulat minden
> alkalommal teljes újratanúsítást kívánna. **Amíg nincs döntés, a szűkebb olvasat érvényes:
> csak a szétválás.** *(A „szigorúan indulj, bizonyíték alapján lazíts" szabály szerint ez az
> alapértelmezés is a helyes irány.)*
>
> ⭐⭐ **KÉT KÖVETKEZMÉNY, ami máshol fizet:**
> 1. **A tartós mag koino-helyi lesz.** A „ez az ember már regisztrált" állítás mostantól
>    *ebben a koinoban* értendő — vagyis **a D21 magja kisebb**, és a globálisan egyeztetendő
>    halmaz tovább zsugorodik (D14/D17 iránya).
> 2. ⭐ **A belépő tér a KERESŐ-RÉTEG szintje, nem a DAG-rétegé** — megtalálhatóság bizalom
>    nélkül, és **elhagyható**. *Ugyanaz a kétréteges felosztás, megint egy szinttel feljebb.*
>
> ⚠️ **Az ára, kimondva:** minden csatlakozásnál újra kell kezdeni a tanúsítás-gyűjtést. Ez
> a **negyedik előfordulása** ma annak az alakzatnak, hogy *a vak mechanizmus ugyanúgy sújtja
> a becsületest, mint a támadót* — itt a sokfelé mozgó, gyökértelen embert.
>
> ⚠️ **Az alábbi táblázat és szöveg a MÓDOSÍTÁS ELŐTTI állapotot írja le** (a „Tanúsítások
> ✅ átjönnek" sor és a rá épülő „közös tanúsítások, helyi küszöb" szakasz **már nem
> érvényes**).

| | Közös a térben | Koinonként külön |
|---|---|---|
| **Azonosság (kulcs)** | ✅ | |
| ~~**Tanúsítások** (a bizalmi háló élei)~~ | ⚠️ ~~✅ átjönnek~~ **VISSZAVONVA** | ✅ **koinonként** |
| **A hitelesítettség KÜSZÖBE** | | ✅ |
| **Belépési szabály** | | ✅ |
| **Szabályrendszer, paraméterek** | | ✅ |
| **Gondolat, szerkesztési és általános javaslatok és egyezmények** | | ✅ |
| **Pénz** | | ✅ (de **átvihető** — lásd lentebb) |
| **Tudatpont** | | ⚠️ *feltehetően koinonként — megerősítendő* |

> **Az azonosság közös, a jogosultság helyi.** Ez a D25 egy mondatban — és ettől lesz
> értelme a „belépő" szónak: **a tér az, ahol az azonosságod érvényes.**

#### A hitelesítettség: közös tanúsítások, helyi küszöb

> „Elképzelhető, hogy egy koinoban te már elérted a teljesen hitelesített állapotot, de a
> másikban szigorúbbak a paraméterek… Pl. az egyik azt mondja, hogy **3 tanúsító elég**, és
> az neked már meg is van; de ha csak annyi van, és a másik koinoban **10 tanúsító kell**,
> akkor még **7-et össze kell szedned**." — Csaba

Vagyis a **tanúsítások halmaza közös**, a belőle levont **következtetés koino-szintű**. Ez
pontosan a **D18/3** folytonos igazolása (*a hitelesség fokozat, nem kapcsoló*) — csak most
kiderül, hogy **a fokozat-skála is koino-paraméter** (D13/c).

**Ez erős tulajdonság, nem bonyodalom:**
- egy szigorúbb koino **nem tudja felhígítani** a lazábbat, és fordítva sem;
- aki sok tanúsítást gyűjt, azt **mindenhová viszi** — a bizalmi háló építése egyszeri munka;
- a **köztes méret veszélyzónája** (D18/0) koinonként külön kezelhető: a fiatal koino
  szigorúbb küszöböt állíthat, amíg a hálója gyenge.

#### A belépés szabálya is koino-paraméter

> „Az is lehet, hogy egy közösség **nyílt azok számára, akik a tér valamelyik koinojában már
> benne vannak**, meg olyan is lehet, amelyik **egy plusz meghívást igényel**." — Csaba

Két ismert fokozat tehát: **tér-nyílt** (aki a térben bárhol tag, beléphet) és
**meghívásos** (a téren belüli tagság nem elég). *(A mai koino a szigorúbb változatot
futtatja: meghívó kötelező.)*

#### A pénz a térben (Csaba, 2026-08-26)

> „A pénzt **nem a térhez kötjük, hanem a koinokhoz** a térben. Egy új koino átviheti
> ugyanazt a pénzt, de **a pénzről az eredeti koinoban döntenek, és ott is termelődik**.
> Létrehozhatnak új pénzt is, és akár később a közös térben **kriptopiac** is kialakulhat."

| Kérdés | Válasz |
|---|---|
| Hol él a pénz? | **a koinoban**, nem a térben |
| Átvihető? | ✅ egy új koino **használhatja** ugyanazt a pénzt |
| Ki dönt róla? | **a kibocsátó koino** — a paraméterek, a szabályok ott vannak |
| Hol termelődik? | **a kibocsátó koinoban** (D10: alkotmányos kibocsátás + egyenlő osztalék) |
| Lehet saját pénz? | ✅ egy koino **új pénzt** is létrehozhat |
| Több pénz egymás mellett? | ✅ és később **csere is** — kriptopiac a térben |

**Ez a D10/D16 hatókörét pontosítja:** az „alkotmányos kibocsátás" és az „egyenlő osztalék"
**egy koino** belügye. A tér nem pénzügyi hatóság — ahogy kormányzati sem (D12).

> 💡 **Ismerős minta a való világból:** egy közösség használhatja más közösség pénzét
> anélkül, hogy beleszólna a kibocsátásába (mint amikor egy ország idegen valutát használ).
> A koino ezt **nem tiltja és nem is bátorítja** — egyszerűen lehetővé teszi, és a
> következményeket a közösségek viselik. Ez a D13/b szelleme.

#### Miért OLCSÓ ez — nem új alrendszer

A D25 **nem hoz új mechanizmust**. Amit használ, az mind megvan:

| Amit a belépő tér igényel | Ami már megvan |
|---|---|
| közös azonosság több koino felett | **a tartós mag** (D14) + a Merkle-fa (D21) — a mag **eleve téri, nem koino-szintű** |
| tanúsítások, amik átjönnek | **D18** bizalmi háló |
| koinonként eltérő küszöb | **D13/b** + **D13/c** (a paraméter is entitás) |
| kettéválás nézeteltérésnél | **KÜLÖNVÁLÁS** (megépítve) + **D9** |
| „nincs felette hatóság" | **D12** |

> **A belépő tér tehát a tartós mag MÁSODIK hasznosítása.** Ugyanaz az adat (ki valódi
> ember, ki tanúsította), amit a csalás ellen amúgy is őriznünk kell — most a koinok közti
> mozgást is ez teszi lehetővé, **külön ár nélkül**.

#### A belépő tér KLIENS OLDALA

A nézet terve — pakli-stílusú koino-kártyák, létszám szerinti lista, kártya-hamburger és
alsó sáv — a **[`felulet_terv.md`](felulet_terv.md)**-ben van (Csaba, 2026-08-27).

#### Nyitott kérdések a D25-höz

1. ✅ **A LÉTSZÁM BIZONYÍTÁSA — ELDÖNTVE (Csaba, 2026-08-26).** A kérdés az volt: a
   „létszám szerinti besorolás" **rangsor**, tehát érdemes benne hazudni (a hamis nagy
   koino embereket csábít). **A döntés: a tagság NEM kerül a magba.**

   > Elég, ha a koino meg tudja mutatni a tagjai **aláírt belépéseit**; az egyes emberek
   > valódisága pedig a **téri magból** igazolódik. Így a létszám ellenőrizhető — bárki
   > leszámolhatja az aláírásokat, és mindegyikről igazolható, hogy **külön valódi emberé**
   > —, a mag viszont marad az, ami: *„ez az ember már regisztrált a térben"*.

   **Miért ez a jó válasz:** (a) **nem növeli a magot** (D14: legyen minél kisebb); (b) a
   rangsor **magától becsületes** — hamis tagot csak valódi, tanúsított emberrel tehetsz a
   listádra, vagyis **ugyanaz a védelem őrzi, ami a szavazást** (D18); (c) a tagság így a
   koino saját, aláírt adata marad, ami illeszkedik a `lanc` réteghez (H6).
2. **Osztalék-aszimmetria:** ha egy koino más koino pénzét használja, a tagjai **nem
   kapnak osztalékot** (az a kibocsátó koino tagjainak jár). Ez valós gazdasági
   következmény — nem hiba, de **ki kell mondani**, mielőtt valaki meglepődik rajta.
3. **A tér elárasztása:** ha bárki indíthat koinot a térben, ezerszám gyárthatók üres
   koinok. Védelem valószínűleg **magától adódik** (a létszám szerinti rendezés az üreseket
   a lista aljára teszi — a D14 elve: *ami senkit nem érdekel, az láthatatlan*), de
   érdemes kimondani.
4. **Kihalt koino:** a D14 szerint *ami senkinek nem kell, eltűnik* — a térképről is
   lekerül. **Megerősítendő.**

### D26. Az entitás MÉRETE — a tárolási vállalás mértéke (2026-08-27, Csaba)

> „Eszembe jutott még egy adat, amit az entitásoknak tárolnia kell: a **méretük** — mivel
> P2P-ben a tudatpont-hozzárendelés tárolási vállalás is, ezért tudniuk kell, hogy mekkora
> az entitás." — Csaba

**A D3 egyenes következménye, amit eddig nem vezettünk le a végéig.** Ha a tudatpont
tárolási vállalás is, akkor **tudni kell, mit vállalsz, mielőtt vállalod.**

#### 1. A méretet a DÖNTÉS ELŐTT kell tudni

Ez a kulcs, és ez határozza meg, hova kerül az adat. Ha a méret csak az entitás
*gondolatában* lenne benne, akkor **le kellene tölteni ahhoz, hogy kiderüljön, megéri-e
letölteni**. Ezért:

> **A méret a HIVATKOZÁSBAN utazik, nem (csak) a gondolatban** — ugyanúgy, ahogy egy
> torrent-leíró tartalmazza a méretet és az ellenőrző összeget, mielőtt bármit letöltenél.

#### 2. Ki mondja meg — és mi van, ha hazudik?

A méret az **aláírt eseménybe** kerül, tehát a szerző állítja. Hazudhat — de ez ugyanaz a
minta, mint mindenhol: **nem megakadályozzuk, hanem leleplezzük** (D17/D19). Letöltéskor
kiderül, és mivel **aláírta**, a hamis méret **bizonyíték**, nem szóbeszéd.

#### 3. A fájlok külön objektumok

A szöveges gondolat mérete számítható; a képek és csatolt fájlok viszont nem folyhatnak
bele az esemény törzsébe. **A rájuk mutató hivatkozás hordozza a lenyomatukat ÉS a
méretüket** — így a fájl letöltése is ellenőrizhető és előre mérlegelhető.

#### 4. A vállalás hatóköre: CSAK AZ AZ ENTITÁS (Csaba döntése)

| | |
|---|---|
| **Amit vállalsz** | **az az egy entitás**, amire tudatpontot tettél |
| A leszármazottak | **külön pontot igényelnek** — a fa nem kötelez |
| Az ág teljes mérete | **tájékoztató adat** (mint ma a hierarchikus tudatpont), nem teher |

**Indok:** így a vállalt teher **kiszámítható marad**. A másik változat (az egész ág
vállalása) azzal járna, hogy bárki új gyereket tehet egy népszerű szülő alá — és ezzel
**mások gépét terheli** anélkül, hogy azok beleegyeztek volna.

#### 5. A méretnövekedés — a védelem NAGYRÉSZT MÁR MEGVAN (Csaba helyesbítése)

*Először azt írtam, hogy a méretnövekedés „a vállalók beleegyezése nélkül" terheli meg a
gépüket. **Ez pontatlan volt**, és Csaba kijavította:*

> „Egy entitás mérete **csak módosítási javaslat mentén tud nőni**, amiről **szavazás
> történik** az aktív tudatpont-tulajdonosok között, és a javaslatban benne van a
> módosított gondolat, aminek tartalmaznia kell **az új méretét is**." — Csaba

**Vagyis a rendes eset már védve van, méghozzá a koino saját gépezetével:**

| | |
|---|---|
| Hogyan nőhet egy entitás? | **csak elfogadott szerkesztési javaslattal (módosítás)** |
| Ki dönt róla? | a **tudatpont-tulajdonosok** — akiknek a gépét terhelné |
| Látják-e előre? | **igen**: a szerkesztési javaslat maga hordozza az új méretet, tehát **a szavazás előtt látszik** |
| Új gyerek-entitás? | **nem terheli** a szülő vállalóit — a D26/4 szerint a vállalás csak arra az egy entitásra szól |

**Ami valóban nyitva marad: a PASSZÍV tulajdonos.** Aki nem szavaz, annak a döntés
meglepetésként érkezik — a tudatpontja viszont ott van, tehát a teher rá is hárul.

> 💡 **Csaba ötlete (2026-08-27, felírva):** legyen egy **maximum méretnövekedési érték
> százalékban**, amit a passzív tudatpont-tulajdonosok is megadhatnak.

Ez **pontosan a D4 küszöb-gépezete, egy új paraméterrel** — ugyanaz a medián-mechanizmus,
amit a támogatottsági küszöbre használunk, csak most a méretre. Nincs új mechanizmus, és
illeszkedik a D13/b paraméter-pluralizmusához is.

> ⏸️ **Státusz: FELÍRVA, DE NEM MEGÉPÍTVE.** Csaba: *„ez már csak finomítás, meg még ezen
> nem is gondolkodtam eleget."* A tervezési alapelv szerint járunk el: *ami ritka és nem
> végzetes, azt felírjuk, de nem építjük meg* — a Szakasz 1-hez elég, hogy **a méret ott
> van az adatban és látható**.

**A maradék két védelem, ami így is kell:**

- **a méretváltozás legyen LÁTHATÓ** (a küszöbváltozás-értesítés, D4/H1 mintájára);
- **a tudatpont bármikor elvehető** → a vállalás **felmondható**.

#### 6. Mit jelent ez az adat-osztályozásra (H6)

| Adat | Réteg |
|---|---|
| az entitás **saját mérete** (az aláírt eseményben) | `gondolat` |
| a **fájl-hivatkozás** (lenyomat + méret) | `gondolat` |
| az **ág teljes mérete** (leszármazottakkal) | `szamitott` — összeadható, nem tárolandó igazságként |

### D27. SZERKESZTÉSI és ÁLTALÁNOS javaslat/egyezmény (2026-08-27, Csaba)

> ⛔⛔ **AZ ÁLTALÁNOS ÁGAT A D64 FELVÁLTOTTA (2026-09-10): AZ ALKOTMÁNY.** Ami itt a
> **szerkesztési** fajtáról áll, az érvényes; az **általános** javaslatról/egyezményről írtak
> (élő hatály, csatlakozás, lefelé terjedő hatókör, felfelé vitel újraszavazással)
> **tárgytalanok** — lásd a **D64**-et.

> „A javaslat, egyezmény-t át szerettem volna nevezni **szerkesztési javaslatra** és
> **szerkesztési egyezményre** már az 1.1-ben is… azért fontos, hogy **fenntartsuk a
> helyet** azoknak a javaslatoknak, egyezményeknek, amik nem szerkesztésről szólnak
> majd, hanem a közösség **általános** javaslatainak, egyezményeinek." — Csaba

#### A két fajta

| | **Szerkesztési** | **Általános** |
|---|---|---|
| Miről szól | egy entitás **megváltoztatása** (módosítás, áthelyezés, törlés, egyesítés) | a közösség **álláspontja** („fogadjuk el ezt az elvet", „szervezzünk találkozót") |
| Mi történik elfogadáskor | a rendszer **végrehajtja** | **semmi automatikus** — az általános egyezmény maga az álláspont |
| Az egyezmény élete | **egyszeri**: eldőlt, végrehajtódott, kész | **ÉLŐ**: csatlakozni, tiltakozni, ütközést jelölni lehet |
| Teljesítés | a koino végzi | **emberi** (D8: a hatály a tartalmi rétegben él) |

**A szavazás gépezete mindkettőnél UGYANAZ** — küszöbök, medián, részvételi arány,
bizonyossági mutató, döntési idő. Csak a *következménye* más.

#### 1. Az általános javaslat GONDOLATBÓL ágazik ki

Nem a semmiből indul: **egy gondolat alatt keletkezik**, és onnan örökli a kereteit —
a szavazók köre a gondolat tudatpont-tulajdonosai, a küszöbök az ő értékei.

> **Az induló küszöbök a szülő gondolattól öröklődnek, utána viszont SAJÁT érték
> javaslatokkal formálhatók** (Csaba). Vagyis az általános egyezmény idővel önálló életet él,
> ahogy kialakul a saját tulajdonosi köre.

#### 2. ⭐ AZ ÁLTALÁNOS EGYEZMÉNY ÉLŐ — csatlakozás, tiltakozás, ütközés

Ez az, ami a mai koinoban nincs, és ami a **D8-at gyakorlattá teszi**:

| Művelet | Mit jelent |
|---|---|
| **Csatlakozás** | *„én is egyetértek ezzel"* — akár jóval a döntés után |
| **Tiltakozás** | *„én már nem"* — a támogatás visszavonása, ellenkezés |
| **Ütközés-jelölés** | *„ez a kettő ellentmond egymásnak"* |

> **A TÉNY örök** (ez az általános egyezmény akkor, ott, érvényesen megszületett), **a HATÁLY
> viszont él**: hányan állnak mögötte MOST.

**Két dolgot old meg, amit eddig nem tudtunk:**

- **A bootstrap-problémát.** Ha egy tízfős koino hoz egy megállapodást, és később ezren
  lesznek, az újak **csatlakozhatnak** — nem kell újraszavazni, és nem marad „tíz ember
  döntése" egy ezerfős közösségen.
- **Az elavulást.** Egy általános egyezmény, ami mögül elfogynak az emberek, **magától elsorvad** —
  nem kell „hatályon kívül helyezni". Ugyanaz a minta, mint a tudatpontnál (D14).

#### 3. A csatlakozó AKTÍV résztvevő — és ez old meg egy feszültséget

> „Aki csatlakozott egy egyezményhez támogatóan, és nem csak tudatpontot rakott rá
> passzívként, az már eleve **aktív résztvevője**, és számít a részvételi aránynál." — Csaba

**Ez old meg egy problémát, ami elsőre feloldhatatlannak látszott:** mi történik a
csatlakozókkal, ha az általános egyezményt később **módosítják**? Ötven ember csatlakozott egy
szöveghez, aztán a szöveg megváltozik — más szöveghez csatlakoztak?

> **Nem. Mert aki csatlakozott, az aktív résztvevő — tehát ŐK SZAVAZNAK arról a
> módosításról.** Nem kell se nullázni a csatlakozásokat, se változatokhoz kötni őket.

*(Ugyanaz a minta, amit Csaba a **D26/5**-ben a méretnövekedésre mondott ki: nem
történhet a hátuk mögött, mert szerkesztési javaslat és szavazás vezet oda.)*

#### 4. ⭐ A HELY HATÁROZZA MEG A HATÓKÖRT — és lefelé terjed

> „Attól függ, hol van az egyezmény: ha áthelyezik a gyökérbe, akkor **bárki**, amúgy meg
> **az adott ágazat** tudatpont-tulajdonosai." — Csaba

**A hatókör LEFELÉ terjed, nem felfelé** *(a felmenő ág értelmetlen lenne: akkor a gyökér
tulajdonosai minden általános egyezményben benne lennének, és a pozíció nem jelentene semmit —
Csaba jogosan javította ki ezt a felvetést)*:

> Egy általános egyezmény hatóköre azok köre, akik tudatpontot tettek **arra az entitásra, ami alatt
> az általános egyezmény áll — vagy annak bármely leszármazottjára.**

| Hol áll az általános egyezmény | Kik foglalhatnak állást |
|---|---|
| egy mély gondolat alatt | az a kis ág — néhány ember |
| egy nagy témakör alatt | az egész témakör tulajdonosai |
| **a gyökérben** | **a koino MINDEN tagja** (Csaba pontosítása: mindenki, nem csak aki tett már valahova pontot) |

**Amit ez ad:**

- a *„gyökérben bárki"* nem külön szabály, hanem **ugyanannak a szabálynak a széle**;
- a **pozíciónak valódi jelentése van**: minél feljebb viszik, annál többen szólhatnak
  hozzá;
- a feljebb vitel maga is szerkesztési javaslat → **a hatókör tágítása is közösségi döntés**.

**És ehhez már van gépezet:** a *hierarchikus tudatpont* (a saját + az összes
leszármazott pontja) pontosan ezt a lefelé terjedő kört méri. Eddig a **fontosság**
mutatója volt; itt **jogosultsággá** válik. Megint: nincs új mechanizmus, csak egy
meglévő, egy szinttel feljebb.

#### 5. Az általános egyezmény TELJES ÉRTÉKŰ ENTITÁS

> „Ezeket az egyezményeket lehet javaslattal **módosítani**, **áthelyezni**, **egyesíteni**
> másik általános egyezménnyel, meg **törlési javaslattal törölni**." — Csaba
> És: „az egyezménynek is lehetnek **gyerekei**, ahol az e-emberek megvitatják a témát."

Vagyis nem kell külön „egyezmény-kezelés": **egy entitás a többi között** — tudatpontot
lehet rá tenni, küszöbei vannak, gyerekei lehetnek, és mind a négy szerkesztési művelet
vonatkozik rá. *(A mai prototípus szűkebb: ott a szerkesztési egyezményre csak szerkesztési javaslatot (áthelyezés)
lehet indítani — ez tehát bővítés, nem átalakítás.)*

#### 6. NINCS automatikus következmény (D19)

> „Egyelőre csak látható lesz, hogy megfordult a közhangulat, és a következtetést az
> emberek vonják le." — Csaba (a tiltakozásról)
> „Az ütközés is csak láthatóvá teszi, hogy két egyezmény ellentmond egymásnak." — Csaba

Sem a tiltakozók többsége, sem az ütközés-jelölés **nem érvénytelenít** semmit magától. A
rendszer **bejelent, nem bíró** (D19) — a vita helye pedig az általános egyezmény alatti gyerek-
gondolatokban van.

#### Ami a megvalósításból még nyitott

- **Egy javaslat-gépezet `fajta` mezővel, vagy külön esemény-típusok?** *(A közös
  mechanika az előbbi mellett szól; eldöntendő a kódolás előtt.)*
- **Az egyesítés csatlakozói:** ha két általános egyezményt egyesítenek, a csatlakozóik
  összeadódnak-e.
- **A prototípus (1.1) NEM kap átnevezést** — befagyasztva marad (D22/D24). Az
  elnevezés az új koinoban él.

### D64. AZ ALKOTMÁNY — az általános javaslat/egyezmény helyére (2026-09-10, Csaba)

> ⛔⛔⛔ **ELVETVE (Csaba, 2026-09-12) — lásd a D66-ot.** *„Nem kell alkotmány, nem kell
> 2/3-adot előidéző rendszer, és nem kell program frissítés sem. Ezek mind sok új élt
> hoznak létre. Maradunk a prototípus szerinti funkcióknál."* ⭐ Az alábbi terv **leírásként
> érvényes marad** (a gondolatmenet nem évül el), de **nem épül meg**.
>
> *(Az előző állapota, 2026-09-11-ről:)* ⏸️ **ELHALASZTVA (Csaba, 2026-09-11):** *„Mivel ez még nem építőköve semminek, ezért
> bele lehet rakni később is."* ⭐ Az indok **mérhető**: az `Alkotmany` tisztán **additív**
> lenne (`GondolatLetrehozas` + `adat.tipus`, a meglévő `Szavazat`, a státusz számítás) —
> **nincs új esemény-fajta, egyetlen meglévő tár sem évül el**, tehát később ugyanannyiba
> kerül. A **9. szabály** próbája nem fogja meg: ez **funkció, nem szerkezet**.
> ⛔ **De NE azzal az indokkal halasszuk, hogy „az érték javaslat megoldja" — nem oldja
> meg** (lásd a D65 rését és a `gepezet.md` 6. szakaszát): a küszöb **mediánja** szavazás
> nélkül mozdul, és a küszöb választóköre **önmagát választja**.
> ⭐ Az alábbi terv **érvényes marad**; a megépítés bármikor ráülhet.

> „Az általános javaslat, teljesen más, mint a szerkesztési javaslat, ezért legyen külön
> entitás típus. Legyen inkább **alkotmány** a neve. Létrehozáskor még csak alkotmányi
> javaslat, és csak akkor lesz belőle alkotmány, ha a szülőjének az összes tudatpont
> tulajdonosa (**a passzívak is**) legalább **2/3-a** támogatja." — Csaba

⛔⛔ **Ez FELVÁLTJA a D27 általános ágát.** A D27 **szerkesztési** fele érvényes marad; az
általános javaslatról/egyezményről ott írt terv (élő hatály, csatlakozás, lefelé terjedő
hatókör, felfelé vitel újraszavazással) **tárgytalan**. A teljes kép ábrákkal:
[`docs/gepezet.md`](gepezet.md) 6. szakasz.

#### 1. ⭐⭐ Miért KÉT gépezet, nem egy fajta-mező

A szerkesztési javaslat **esemény**-állítás: megtörtént, egy pillanatban, véglegesen. Az
alkotmány **állapot**-állítás: igaz MOST, ameddig igaz. ⭐ Ezért **nincs döntési ideje** —
és ettől nem lesz idegen a koinoban, mert **van már pontosan ilyen gépezet: a tudatpont**
(emberenként az utolsó nyer, az állapot a mostani összeg, mindig ideiglenes). *Az alkotmány
ugyanez, egy 2/3-os próbával a tetején.*

⭐ **A típus olcsó:** az `Alkotmany` ugyanúgy `GondolatLetrehozas` + `adat.tipus`, mint a
`Kategoria` és a `GondolatTipus` — **nem új esemény-fajta**, tehát meglévő tár nem évül el.

#### 2. ⛔ A STÁTUSZ: egy mérce, két küszöb — és hiszterézis

- **≥ 2/3 támogatottság** → alkotmányi javaslatból **alkotmány** lesz;
- **< 1/3 támogatottság** → alkotmányból visszaesik **alkotmányi javaslatba**;
- a kettő között **helyben marad, ami volt**.

⭐ **Az ellenzők száma nem szerepel a számításban.** Csaba javította a saját első
megfogalmazását: *„azt írtam korábban, hogy akkor változik vissza, ha 2/3-ad ellenzést kap, de
az **1/3 alatti támogatási küszöb átfogóbban kezeli az eseteket**."*

⚠️ **A hiszterézis ára: az állapot ÚT-FÜGGŐ** — nem elég a mai számokat összeadni, végig kell
játszani, mikor lépte át a küszöböket. Determinisztikus (a bemenet sorrendje rögzített), tehát
két gép ugyanoda jut, de **újrajátszás kell**. ⭐ A csere, amit ez megvesz: enélkül egy
alkotmány a küszöb körül **oda-vissza billegne**.

#### 3. ⛔⛔ A KÖR: a mostani szülő SAJÁT tulajdonosai — a passzívakkal

> „Csak a szülő sajátjai." · „Egy alkotmánynak akkor lesz súlya, ha a passzívak is
> beleszámolódnak." — Csaba

⭐ **Ugyanaz a halmaz adja a számlálót és a nevezőt** — ezért nem lehet két kör egy
gépezetben. Ez felváltja a **D27/4** „lefelé terjedő hatókör" szabályát.

⛔ **A hallgatás NEM-et jelent.** Ez megfordítja azt az elvet, hogy *„a passzív figyelő nem
korlátozza a döntést"* — de csak itt, és **ez a megfordítás maga a súly**: alkotmányt nem lehet
csendben megszavazni. ⛔ **Tartózkodás ezért nincs** (Csaba: *„nem látom értelmét, azt akár ki
is vehetjük innen"*).

⚠️ **A nevező MOZOG:** aki egyetlen tudatpontot tesz a szülő gondolatra, azzal hígítja a
támogatottságot — akkor is, ha soha nem hallott az alkotmányról. ⭐ Ez részben a **cél** (így
oldódik meg magától a bootstrap-probléma: tíz ember döntése nem marad érvényben ezer emberen),
és ezért kell a hiszterézis: **a hígulás 1/3-ig nem dönt el semmit**.

#### 4. ⭐⭐⭐ AZ ÁTHELYEZÉS: nincs külön újraszavazás

> „A szavazatok átjönnek, de csak azok számítanak bele, akik az új szülőn is tudatpont
> tulajdonosok. Szerintem a jó elv az jó elv, mindenhol. Ha mégsem jó valakinek máshol, akkor
> majd módosítja a támogatását." — Csaba

⭐ A szavazat akkor számít, ha a szavazó a **mostani** szülő tulajdonosa; az áthelyezés csak
**kicseréli a nevezőt**, és a státusz ennek a **következménye**. Ezzel elesik a korábbi terv
teljes gépezete: a „felkerül → ott újra javaslat lesz → a felmenő köre újra szavaz → elvetéskor
visszakerül" **egyik darabja sem kell**.

⛔ **Az áthelyezés viszont ÚJ KÉRDÉS: a hiszterézis nem jön vele.** Helyben véd az 1/3-os sáv,
költözés után a **szigorú 2/3** fut újra az új körben. *(Csaba eredeti megfogalmazása:
„visszaváltozik alkotmányi javaslatra, kivéve ha a támogatók a tágabb körben is legalább
2/3-ban vannak" — és külön: „ha marad helyén…".)*

⭐ **A hatókört így sem lehet egyoldalúan tágítani** (D27/4 célja) — de nem egy őrszabály miatt,
hanem mert **a tágabb körben egyszerűen nincs meg a 2/3**.

#### 5. A GYÖKÉR: szándékosan majdnem elérhetetlen

> „Egy globális alkotmány lehet majdnem elérhetetlen — ez fogja adni a súlyát." — Csaba

Egymilliárd e-embernél a 2/3 **666 millió támogatót** jelent. ⛔⛔ **És ebből megjelenítési
követelmény következik**, nem csak filozófia — Csaba: *„egy magasan támogatott alkotmányi
javaslatnak is lehet súlya, ha magas a támogatottsága, elenyésző az ellenzése, és csak a
passzivitás miatt nem lett alkotmány belőle."* Vagyis a kártyán **három szám külön látszik**:
támogat · ellenez · **néma**. *A puszta státusz elhallgatná a különbséget aközött, amit
elutasítottak, és amiről nem szóltak (D19).*

#### 6. A SÚLY A STÁTUSSZAL ÉRKEZIK

Az `Alkotmany` entitást lehet módosítani, áthelyezni, törölni — de a mérce a célpont **mostani
státuszától** függ (Csaba): **javaslat-státuszban 51%, a passzívak NÉLKÜL** (a szokásos
koino-nevező); **alkotmány-státuszban 2/3, a teljes körrel**.

⭐ *Amíg alkotmányi javaslat, addig sima entitás; amint alkotmány lesz, nehezebb hozzányúlni.*

#### 7. ⭐ Amit ez a modell MEGSZÜNTET

**Több gépezetet vesz el, mint amennyit hoz:** a `fajta: 'altalanos'` második jelentése és az
`Allaspont` művelet · az `Allasfoglalas` **csatlakozik/tiltakozik** ága (határidő nélkül ezek
egyszerűen **szavazatok** — ⭐ az **`utkozik`** megmarad, mert az **két alkotmány viszonya**) ·
a felfelé vitel újraszavazása és visszahelyezése · a D27/4 lefelé terjedő hatóköre · a
tartózkodás · az ellenzők száma a státusz-számításból · és az alkotmányon **tárgytalan** a
döntési idő, a bizonyossági mutató, a **medián-küszöb (D4)** és az **érték javaslat**.

⛔ **A rögzített 2/3 szándékos szakítás a D4-gyel, és ez a helyes irány:** ha az alkotmány
küszöbe medián lenne, a közösség **leszállíthatná a saját alkotmány-küszöbét**, és utána bármit
átvihetne. *Egy alkotmány, ami a saját módosítási korlátját is módosíthatja, nem alkotmány.*

#### ⏸️ Ami még eldöntendő

- ⛔⛔ **A módosítás ÉLŐ vagy EGYSZERI?** Ha az alkotmány élő, a szövege logikusan az lenne,
  amelyik módosítás **most** tartja a 2/3-ot — de ez ütközik a **harmadik fázissal** (egyszeri
  átírás, a lezárás ideje szerint sorba rakva). Ha határidős marad, **egy gépezetben két mérce**
  lesz. *Ez a legnehezebb nyitott pont.*
- **Mi ér véget egy alkotmányi javaslattal, amit senki nem akar?** A korábbi „>1/3 ellenzés →
  eltűnik" a 2. pont után tárgytalan. ⭐ Ajánlás: **a D14** — ha senki nem tart rajta
  tudatpontot, elfelejtődik; nem kell új szabály, és **nem termel elakadt pontot** (amit lezárás
  híján nem is tudnánk lánc-bizonyítékkal felszabadítani).
- **Áthelyezés utáni visszaesésnél a HELY is visszaugrik?** Ajánlás: nem.
- **A kör dönt — de mire vonatkozik az alkotmány?** A leszármazottak tulajdonosaira is szól-e.
- **`Tartozkodik` szavazat egy alkotmányra:** kivétel, vagy néma nem?
- **Az ütközés-jelölés iránya:** kölcsönös vagy irányított.
- **Értesítés** *(Csaba mellékesen: „értesítést majd tud majd kérni rá")* — a „majd módosítja a
  támogatását" csak akkor igaz, ha a támogató **értesül** a költözésről/státuszváltásról.

### D65. A PROGRAM SZINTŰ SZABÁLY IS A KÖZÖSSÉGÉ (2026-09-11, Csaba)

> ⭐⭐ **MEGVÁLASZOLVA A D66-BAN (2026-09-12), ÚJ MECHANIZMUS NÉLKÜL.** A kérdés — *ki
> állítja a koino kemény állandóit, ha nem a programozó?* — válasza nem egy gépezet, hanem
> a **költözés**: aki nem ért egyet az új állandókkal, **nem költözik át**. *A program
> szintű szabály attól a közösségé, hogy a közösség dönti el, melyik programban él.*
> ⛔ Az alábbiakból **tárgytalan** a „program-frissítés" mint mechanizmus; ⭐ **érvényes
> marad** a paraméter/gépezet megkülönböztetés és a 15. mérés tanulsága.

> „Igen, szerintem szükség lesz program szintű szabályozásra, de a koino **teljes
> közössége** által hozott döntést kell majd program szintjére beépíteni." — Csaba

#### A rés, amire ez a válasz

Az alkotmány elhalasztásakor (D64) kiderült, hogy a koinoban **kétféle kemény szabály**
lesz, és egyiket sem lehet azzá tenni, ami kellene:

- amit a **medián** állít (küszöbök, D4) → a **közösségé**, de ⛔ **nem rögzíthető**: az
  `ErtekJavaslat` mögött nincs szavazás, és a küszöb választóköre önmagát választja;
- amit a **program** állít (`KATEGORIA_KORLAT`, `TUDATPONT_KERET`, `TILTOTT_MUVELETEK`,
  `ALAP_KUSZOBOK`) → **rögzített**, de ⛔ **nem a közösségé** — csak program-változtatással
  mozdul.

⭐ **Csaba válasza: a második is legyen a közösségé.** A kemény szabály a programban marad
(mert ott ellenőrizhető és nem hígítható), de **a döntést a teljes közösség hozza**, és a
program csak **végrehajtja**.

#### ⚠️ Ami ebből következik: a beépítés fojtópont-alakú

A döntés és a hatálya közé bekerül egy ember, aki beépíti. Ez a **2. szabály** alakja
(*„semmi ne múljon egyetlen szolgáltatáson"*) — csak itt nem szolgáltatás, hanem ember.

⭐ **És a koino válasza ugyanaz, mint mindenhol: nem a kapu véd, hanem hogy a rossz
beépítő elveszíti a szerepét.** Ezt a **6. szabály** teszi lehetővé: *„ekkora program
elfér egy üzenetben, és bárki újraírhatja — ez a fojtópont-védelem másik fele."* Ha a
beépítő nem azt építi be, amit a közösség döntött, a közösség **lecserélheti a
programot**. (Ugyanaz a minta, mint a tanúsítónál: D46/D47.)

⭐⭐ **Ellenőrizhető alak, a D42 mintájára:** minden kemény állandó **mondja be, melyik
koino-döntésből származik** — ahogy a tanúsítás bemondja, mire támaszkodott. Akkor bárki
összevetheti a programban lévő számot a döntéssel, és a *„nem azt építette be"* **állítás
helyett mérés** lesz.

#### ⛔⛔ ÉS EGY DOLOG, AMIT EDDIG NEM MONDTUNK KI: a program verziója MÁR MA is bemenete az állapotnak

A koino alapmondata eddig ez volt: *ugyanazokból az eseményekből ugyanaz jön ki.* ⚠️ **Ez
csak azonos program-verzió mellett igaz.** A `TUDATPONT_KERET`, a `KATEGORIA_KORLAT`, a
`TILTOTT_MUVELETEK` és az `ALAP_KUSZOBOK` mind a **programban** van — ha két készülék mást
ismer, **ugyanabból az esemény-halmazból más állapotot számol**, és nem tudják, melyikük
téved.

⛔ A legélesebb a `TUDATPONT_KERET`: eltérésnél az egyik gép a másik tudatpont-eseményeit
**szabálysértőnek** látja (a D42 bemondott összege ellentmondana a saját láncának) — vagyis
nem „kicsit mást mutat", hanem **kettéhasad a koino**.

⭐ **A 9. szabály próbája itt élesen szól:** egymilliárd e-embernél **soha nem lesz
egyszerre mindenki ugyanazon a verzión**. Tehát a verzió-eltérés nem kivétel, hanem az
**alapállapot** — és ezért a **láthatóvá tétele szerkezeti kérdés**, nem funkció. *(Az
alkotmány elhalasztható volt, mert additív; ez nem ugyanaz a fajta.)*

⭐ **Ajánlás, és van hozzá kész hely:** a csere már ma egy 43 karakteres `LENYOMAT`-tal
kezdődik (a koino azonossága, D35). Ugyanoda elfér egy **szabály-lenyomat** is: *ugyanazokkal
az állandókkal számolunk-e?* Eltérésnél **jelzés, nem vád** (D19) — de **látszik**, mielőtt
két készülék hetekig más igazságot számolna. Az ára néhány tíz bájt körönként.
⏸️ Megépítés előtt mérjük meg, mi történik ma egy eltérő `TUDATPONT_KERET` mellett — *a
zöld próba nem bizonyíték, amíg ki nem kapcsoltad, amit mér.*

#### ⏸️ És a globális választókör (Csaba mellékes ötlete, ugyanebben a mondatban)

> „A globális döntéseknél is lehetnének passzív/aktív e-emberek, annyi eltéréssel az
> entitás szintűtől, hogy itt az alap eset **aktív**, és beállítás után **passzív** (akár
> témák szerint: pénzügy, program frissítés)."

Szó szerint felvezetve: [`docs/jegyzetek.md`](jegyzetek.md), 2026-09-11.

⭐ **Miért más, mint az entitás-szintű passzív:** entitás szinten az számít a nevezőbe, aki
**maga döntött úgy, hogy tudatpontot tesz rá** — a körbe lépés maga egy tett. Globálisan
**nincs ilyen tett**: mindenki tag. Ezért fordul meg az alapértelmezés.

⚠️ **És egy feszültség, amit el kell dönteni, mielőtt kód lesz belőle:** a D64-ben az
alkotmányról épp az ellenkezője áll — *„egy alkotmánynak akkor lesz súlya, ha a passzívak
is beleszámolódnak"*, ott a hallgatás **NEM**-et jelent; globálisan viszont a passzivitás
**kilépés a nevezőből**. A kettő megfér, de **ki kell mondani, melyik hol érvényes**.

⭐ **Egy ajánlás a koino meglévő gépezetéből:** a néma készülék ugyanaz a probléma, mint a
felszabadításnál — és ott **már megoldottuk** (`allapot.lancVegek`). A globális nevező tehát
lehetne: *tag **ÉS** nem nyilvánította magát passzívvá ebben a témában **ÉS** a lánca él.*
Nem hit, hanem a saját láncából olvasható.

### D66. A MEGÚJULÁS = KÖLTÖZÉS, NEM FRISSÍTÉS (2026-09-12, Csaba)

> „Nem kell alkotmány, nem kell 2/3-adot előidéző rendszer, és **nem kell program frissítés
> sem**. Ezek mind sok új élt hoznak létre. Maradunk a prototípus szerinti funkcióknál.
>
> A program megújulása viszont továbbra is fontos, csak nem úgy kell rá gondolni, hogy
> **felülírjuk azt, ahol a közösség van**, hanem a közösséget és entitásaikat, meg mindent,
> ami fontos, **átmásolunk az új koino verzióba**. És ezt nem automatikusan, hanem **az
> e-ember utasítására**." — Csaba

⛔⛔ **Ez a döntés HÁROM tervet vet el egyszerre:** a **D64**-et (alkotmány), a 67/67-es
alapérték-ötletet, és a **D65** program-frissítési mechanizmusát. *Az indok nem az, hogy
rosszak voltak, hanem hogy mindegyik **új élt** hozott a gépezetbe.*

#### 1. ⭐⭐⭐ Ez nem új irány — Csaba 2026-08-31-én már kimondta

A **D25** (a koinok családfája) a koinok szaporodásának **2. módjaként** sorolja fel:
*„Új szabályrendszer — módosított program, saját szabályokkal"*, a **D13** alá kötve (*a fork
normál üzemmód*). És a tanúsítás-öröklés kivételét Csaba szó szerint így fogalmazta meg:

> *„Ez alól az az eset lehet kivétel, ha egy koino szétválik, mert mondjuk nem mindenki
> fogadott el egy **verziófrissítést**."* — Csaba, 2026-08-31

⭐ 2026-09-12-én ugyanoda jutott, másik úton. *Ami kétszer, függetlenül ugyanoda vezet, az
valószínűleg a szerkezetből következik, nem az ízlésből.*

#### 2. ⭐⭐ A kód alátámasztja: az aláírás KÖTI a koino nevét

Az `esemeny.js` aláírt mezői: `'koino'`, `'tipus'`, `'szerzo'`, `'elozo'`, `'sorszam'`,
`'ido'` — **a koino azonosítója az első aláírt mező**. Két következménye van, és mindkettő a
modellt erősíti:

- ⭐ **Régi esemény nem tud beszivárogni az új koinoba** — az aláírása egy másik koino nevére
  szól. *Nem kell őrszabály; a kriptográfia zárja.*
- ⭐⭐ **Ezért az „átmásolás" valójában ÚJRA ALÁÍRÁS**, emberenként — pontosan az, amit Csaba
  mond (*„az e-ember utasítására"*). A **D15** miatt nem is lehet másképp: senki nem írhat alá
  helyettem. *A modell nem enged más megoldást — ez jó jel.*

#### 3. ⭐ Amit ez a 15. méréssel csinál

A 15. mérés (ugyanaz a 8 esemény, eltérő `TUDATPONT_KERET` → 4 entitás vs 2, **és a csere nem
veszi észre**) mostantól **nem javítandó hibát mutat, hanem az INDOKOT**. Ebben a modellben a
helyzet elő sem állhat: két program-verzió = **két koino**, és a csere a `LENYOMAT`-nál tisztán
elutasítja az idegen koinot (mérve: 1 kör, ~334 bájt).

*A kettéhasadást nem megoldjuk, hanem megszüntetjük — ami eddig csendes eltérés volt, az
mostantól két külön, bejelentett közösség.*

#### 4. ⛔⛔ DE EGY FELTÉTELLEL, ami nélkül az egész nem véd

> **Ha az állapotot befolyásoló állandó változik, az ÚJ KOINO — új azonosítóval.**

⚠️ A védelem **kizárólag** ezen áll. Ha valaki átírja a `TUDATPONT_KERET`-et és **ugyanazt a
koino-azonosítót** hagyja, a 15. mérésben látott néma kettéhasadás **változatlanul
bekövetkezik**. A hat állapot-befolyásoló állandó (`TUDATPONT_KERET` · `ALAP_KUSZOBOK` ·
`KATEGORIA_KORLAT` · `MEGHIVO_KELL` · `TANUSITAS_KELL` · `FELHATALMAZAS_KELL`) tehát
**együtt mozog a koino nevével**.

⏸️ **Ezért a szabály-lenyomat ötlete nem hal meg, csak más a szerepe:** nem a frissítés
kísérője, hanem **a szabály betartásának ellenőre** — *„tényleg azt a programot futtatjuk-e,
amit a koino neve ígér?"* Eltérésnél **jelzés, nem vád** (D19). ⚠️ Kisebb prioritás, mint
korábban, de a 9. szabály szerint egymilliárdnál valaki **biztosan** futtat majd módosított
programot változatlan névvel — véletlenül vagy szándékosan.

#### 5. ⛔ A MÁSOLÁS HATÁRA — a kritérium

Nem minden viselkedik egyformán a költözésnél:

| Mi | Költözik? | Miért |
|---|---|---|
| **Amit ÉN állítok** — gondolat, tudatpont, szavazat, érték javaslat | ✅ **igen, újra aláírva** | a sajátom; a régi eseményt **mellé tehetem bizonyítékként** (D42-minta: *bemondom, mire támaszkodom*) |
| **Amit MÁSOK állítottak rólam** — meghívás, felhatalmazás, tanúsítás | ⚠️ **nem én viszem** | nem az én aláírásom (`allitokRola`); a **D25 születéskori pillanatképe** menti át, vagy újra kell szerezni |
| **A PÉNZ** | ⛔ **NEM** | a másolása **hamisítás** (lásd lent) |

⛔ Ha a tanúsítások nem jönnek át, **mindenki visszaesik az 1. lépcsőre** az új koinoban, és a
pénztárca bezárul (D11). *A D25 pillanatkép-szabálya ezért nem részletkérdés.*

#### 6. ⛔⛔ A PÉNZ — amit Csaba maga is meglátott

> „Egy problémát már én is látok: a pénz esetében ez nem lesz ilyen egyszerű, mivel a
> termelődése, nyilvántartása nem történhet több helyen." — Csaba

⭐ **Miért más, pontosan:** a koino minden más adata attól igaz, hogy **ÉN mondtam ki**. A pénz
attól, hogy **MÁS mondta ki nekem**. Ha átmásolom az egyenlegemet, olyat állítok magamról,
amit nem én adtam magamnak — és ha a régi koino tovább él, ugyanaz a pénz **kétszer létezik**.

⭐ **Az irány, ami a koino saját mintájából jön:** a pénznél nem *másolás* kell, hanem
**átvitel** — kétoldalú és aláírt. A régi koinoban aláírom, hogy *„ezt az összeget itt
kivezetem"*, és az új koinoban **ez a kivezetés a fedezete** annak, amit kapok.

⛔ **És az őszinte korlát:** a kivezetés csak akkor ér valamit, ha a **régi koino is
megszünteti** azt a pénzt — és azt a régi koino *programja* tartja be. Aki ott más programot
futtat, annál megmarad. *A kettős költés a verzióváltásnál ugyanaz a nehézség, mint a
hálózatokban — és a koinonak nincs globális könyve, ami eldöntené.*

⚠️⚠️ **ELHALASZTHATÓ, DE CSAK A PÉNZ MEGÉPÍTÉSÉIG.** A költözés pénz-szabályát a pénzzel
**EGYÜTT** kell megtervezni, nem utána — ez pont az a fajta dolog, amit utólag nem lehet
beletenni (9. szabály).

#### 7. ⭐⭐ És ezzel a D65 kérdése is megválaszolódik — új mechanizmus nélkül

A D65 azt kérdezte: *ki állítja a koino kemény állandóit, ha nem a programozó?* ⭐ A válasz
nem egy új gépezet, hanem **a költözés**: aki nem ért egyet az új állandókkal, **nem költözik
át**. *A program szintű szabály attól a közösségé, hogy a közösség dönti el, melyik programban
él.* ⛔ És ehhez a **6. szabály** kell (*„ekkora program elfér egy üzenetben, és bárki
újraírhatja"*) — enélkül a „nem költözöm" üres mondat lenne, mert nem lenne hova.

#### ⏸️ Ami nyitva marad

- **A költözés kézi útja** (4. szabály): milyen paranccsal viszi át valaki a sajátjait?
- **A D25 születéskori pillanatképe**: pontosan mit örököl a leszármazó koino, és mit nem.
- **A pénz átvitele** — a pénzzel együtt tervezendő (6. pont).
- **A szabály-lenyomat** mint a szabály-betartás ellenőre (4. pont).

### D67. A UDP MARAD A FŐ ÚT — a szerkezet dönt, nem a sebesség (2026-09-13, Csaba)

> „Ez egy nagyon fontos különbség, ami nekem azt mondja, hogy **az UDP-ét kell használnunk, és
> nem ússzuk meg a munkát**. De ez nem baj, ha ettől lesz **készülék- és
> router-független**." — Csaba

⭐⭐⭐ **A döntés azután született, hogy a TCP-fúrás SIKERÜLT** (19. mérés, 2026-09-13: két
valódi hálózat, átfúrva, a csere is átment rajta, a telefon oldalán **76 ms**). *Vagyis nem
kudarcra adott válasz, hanem arra, amit a siker közben megláttunk.*

#### 1. ⭐⭐ A különbség nem sebességbeli, hanem szerkezeti

- ⭐ **UDP: egy foglalat = egy leképezés.** A fúró **abból a foglalatból** méri meg a külső
  portját, amellyel kopogni fog — a szám tehát **biztosan igaz**, amíg a foglalat él.
  *Ez a modellből következik.*
- ⚠️ **TCP: minden kapcsolat külön kapcsolat.** Azok csak azért osztoznak egy leképezésen,
  mert a NAT **célfüggetlen** (18. mérés). ⛔ Egy cél-függő NAT mögött a TCP-pajzsfúrás
  **elvi okból lehetetlen** — semmilyen programmal. *Ott nem „lassabb", hanem nincs.*

#### 2. ⛔⛔ És itt a 9. szabály szól

*„Ez mit csinál egymilliárd e-embernél?"* — egymilliárdnál **nem lehet előfeltétel, hogy a
router célfüggetlen legyen.** A 19. mérés sikere **ezen az egy vonalon** siker; a
router-eltérés a 9. szabály szerint ugyanúgy **alapállapot, nem kivétel**, mint a
verzió-eltérés (D66). ⭐ *A lefelé skálázás olcsó, a felfelé nem — és egy feltételhez kötött
szállításra nem lehet alapozni.*

#### 3. ⭐ A következmény, kimondva

- ✅ **A UDP-vonal ABLAKÁT meg kellett építeni** (16. mérés: az akkori stop-and-wait
  **25 KB/s** már 1 ms/csomag késleltetésnél) — ⭐ **és 2026-09-14-re megépült** (D67:
  ablak + gyors újraküldés + mért RTO + AIMD; 20–22. mérés, **460 KB/s**). ⭐ Az ablak a `udpVonal.js`-ben marad, és a fájl-átvitel
  **egyetlen sorának változtatása nélkül** — mert az átvitel a kapcsolatot **kapja**, nem ő
  nyitja (**1. szabály**).
- **A TCP-út nem vész el, csak lefokozódik** alkalmi **gyorssávvá** ott, ahol a vonal engedi.
  A `tcpLekepezesMeres.js` meg tudja mondani egy vonalról, hogy engedi-e.
- ⭐ **Kettőt megtartani olcsó**, mert az 1. szabály miatt nem két gépezet: a `parbeszed`
  **mindkét szállításon változatlanul fut**.

#### 4. ⚠️ Amit ez NEM mond

- Nem azt, hogy a TCP-fúrás rossz — **megmérve működik** (19. mérés).
- Nem azt, hogy a UDP gyorsabb — **ma lassabb**, és épp ezért kell az ablak.
- ⏸️ És **két port-átíró NAT között** (pl. két CGNAT) egyik szállítás sincs megmérve.

#### ⏸️ Ami nyitva marad

- **Az ablak mérete és alakja** (csúszóablak? nyugta-köteg? újraküldési óra) — mérés dönti el.
- **A számcsere automatizálása**: a fúró ma már kimondja a saját külső portját, de a
  **buli** még nem adja át — ma kézzel írtuk át egymásnak (19. mérés).

### D68. A TORLÓDÁS JELE LEGYEN A KÉSLELTETÉS — és a REDUNDANCIA teszi megfizethetővé (2026-09-14, Csaba)

> ⭐⭐⭐ **Ez a döntés két szálból áll össze, és a szépsége az, hogy a kettő egymás gyengéjét
> orvosolja.** Az egyik szálat a 23. mérés nyitotta meg (bufferbloat), a másikat Csaba saját
> ötlete (több forrás ugyanarra az adatra).

#### 0. ⛔⛔ A LELET, amiből indult (23. mérés, 2026-09-14)

A műszer megtanult **torlódni** (szűk keresztmetszet + korlátos sor), és azonnal kimutatott
egy bajt: a küldő **teletömi a sort** a majdnem teljes 16-os ablakával, **miközben egyetlen
csomagot sem veszít** — tehát az AIMD **nem tanul semmit**.

```
  UDP-rés (2000 darab/mp, 5 ms)    64 KB    197 ms   325 KB/s   182 csomag  sor: 13
  UDP-rés (500 darab/mp, 5 ms)     64 KB    260 ms   246 KB/s   182 csomag  sor: 14
  UDP-rés (500 darab/mp, 8-as sor) 64 KB    323 ms   198 KB/s   210 csomag  sor:  8  14 torlódásos
```

⛔ **Ez a bufferbloat**, és két külön kárt okoz: (1) mindenki másnak, aki osztozik a vonalon
— a mi sorunk mögé áll be a hívásuk, a lapjuk; (2) **magunknak is**, mert a koino **3
egyidejű fájl-átvitele** (Csaba 3. döntése) ugyanazon a feltöltésen osztozik a
**késleltetés-érzékeny cserével**. *A vonal tele van, és a mai vezérlés vak rá.*

#### 1. A DÖNTÉS: (a) + (e) — késleltetés-alapú jel, és a fájl-átvitel legyen ENGEDÉKENY

Öt irány volt az asztalon; Csaba a kettőt együtt választotta:

- **(a) Késleltetés-alapú jel** — *„nőtt az oda-vissza idő a látott minimumhoz képest → sor
  épül → fogd vissza"*. ⭐ **Nem kell hozzá új mérés**: a pontos RTT-mintavétel (`k` mező,
  D67/1. darab) **már megvan**. ⚠️ A gyengéje: aki veszteség-alapú (a világ nagy része),
  **kiéheztet** minket.
- **(e) Scavenger (engedékeny) viselkedés** — a **fájl-átvitel** szándékosan engedjen, a
  **csere ne**. ⭐⭐ *Ettől (a) gyengéje ERÉNNYÉ válik:* a háttérmunka **akkor is helyes, ha
  visszafog**, mert a D3 szerint a tartalmi réteg amúgy is elveszhet. ⭐ És a szétválasztás
  **már kész**: a fájl-átvitel 5.7/B óta **saját kapcsolaton** fut.

⛔ **Elvetve, és miért:** **(b) BBR/ütem-alapú** — más nagyságrendű munka (ütemezés, szondázó
fázisok), és a mai leletre túl nagy kalapács · **(c) kis rögzített ablak-plafon** —
**varázsszám**, amit Csaba elvi okból elvet, és a 9. szabály is (*„hat nagyságrendnyi vonal"*)
· **(d) csak ütemezés (pacing)** — olcsó és részben javít, de **nem jel**: attól még nem tudjuk
meg, mekkora a sor. *(A (d) később kiegészítője lehet az (a)-nak, nem helyettesítője.)*

#### 2. ✅ A 9. SZABÁLY PRÓBÁJA — átmegy, és itt van, miért

- ⭐ **Az állapot készülékenként korlátos**: kapcsolatonként néhány szám (`minRtt`, `srtt`,
  ablak), a kapcsolatok számát pedig **már korlátozza egy döntés** (3 egyidejű átvitel,
  társanként legfeljebb egy). *Nem nő a taglétszámmal.*
- ⭐ **Nem kell hozzá külső szolgáltatás** (2. szabály): a jel a **saját nyugtáinkból** jön.
- ⭐ **Cserélhető** (1. szabály): az egész a `udpVonal.js`-ben él, a `parbeszed` egy sora sem
  tud róla. A 9. szabály megengedi: *a SZERKEZET milliárdos (a vonalnak van
  torlódás-vezérlője), a megvalósítás mögötte lehet egyszerű.*
- ⭐⭐ **És a bukás módja a lényeg:** a TCP azért esett ki, mert egy router-tulajdonságon állt,
  és ha az nem teljesül, **nincs kapcsolat** — bináris, végzetes. A késleltetés-jel is
  támaszkodik egy feltevésre (*„a nőtt RTT sorbanállást jelent"*), ⚠️ **de ha az nem
  teljesül, csak lassabbak leszünk.** *Romlás, nem törés — és háttérmunkánál (D3) a romlás
  megengedhető.*

⛔ **Ami viszont MEGBUKNA rajta, ezért tilos:** egy **rögzített küszöb** (pl. *„fogj vissza
50 ms fölött"*) — egy 1 ms-os helyi hálózaton értelmetlenül szűk, egy 400 ms-os műholdas
vonalon értelmetlenül tág. A küszöbnek **viszonyítottnak** kell lennie.

⚠️⚠️ **És egy őszinte kockázat, amit nem hallgatunk el:** **mobilvonalon az RTT attól is
ingadozik, aminek semmi köze a sorbanálláshoz** (rádiós ütemezés, cellaváltás, link-szintű
újraküldés). Ott **visszafoghatunk olyankor is, amikor nem kellene** — és egymilliárdból a
legtöbben épp mobilon lesznek. *Ez romlás, nem törés, de a mérésnek modelleznie kell.*

#### 3. ⭐⭐⭐ CSABA ÖTLETE: a redundancia — és miért JOBB, mint amilyennek látszik

> „Az, hogy több készülék tudja ugyanazt küldeni egyidőben egy készüléknek, akkor lehet, hogy
> **megengedhetjük a veszteséget, vonalanként**, mert ami elveszett az egyik vonalról, az
> átjöhetett egy másik vonalon." — Csaba, 2026-09-14

⭐ **Az alapgondolat helyes, és a koinoban MÁR MŰKÖDIK — csak nem a vonalon, hanem a
protokollban.** A csere `ALLAS`/`KEREK` köre **minden alkalommal újra felderíti**, mi hiányzik;
a postaláda (D34) továbbadja azt, amit ő maga sem ért. *Ha egy esemény nem jön át Annától,
átjön Bélától, vagy Annától a következő bulin.* **A koino eleve veszteségtűrő — eseményszinten.**

⛔ **A vonalon BELÜL viszont nem tűrhető a vesztés, és ez nem konzervativizmus:** a `parbeszed`
**állapotos beszélgetés** (`LENYOMAT` → `ALLAS` → `KEREK` → `ESEMENY`), és egy üzenet **fél
JSON-ként nem értelmezhető**. *Nem az adat pótolhatatlan, hanem a MONDAT.*

⭐⭐⭐ **De az ötlet ettől nem vész el — átfordítva ez lesz belőle: ne a vesztést tűrjük,
hanem ADJUK FEL HAMARABB a rossz vonalat.** Ma a `FELADAS_IDO` **30 másodperc**
(`udpVonal.js:131`) — ennyit küzdünk **egyetlen darabért**. ⚠️ Ha ugyanazt három társ is el
tudja hozni, harminc másodpercet verekedni egy rossz vonallal **pazarlás**. *Vagyis a
redundancia nem a megbízhatóságot váltja ki, hanem a TÜRELMET teszi feleslegessé.*

⭐⭐ **És a két szál itt ér össze:** a késleltetés-jel gyengéje a **kiéheztetés** volt — ha
mindig engedünk, néha alig haladunk. ⭐ **A redundancia pontosan ezt orvosolja:** ha egy
vonalon visszafogunk, a munka **nem áll meg**, mert ugyanaz az adat máshonnan is jön.
⭐⭐⭐ **És ez a ritka fajta tulajdonság, ami a MÉRETTEL JAVUL:** egymilliárdnál több társ
tartja ugyanazt — minél nagyobb a koino, **annál olcsóbb udvariasnak lenni**. *A legtöbb
rendszernél fordítva van.*

⛔⛔ **ÉS EGY HATÁR, AMIT ÉLESEN MEG KELL HÚZNI:** *„a vesztés megengedhető"* ≠ *„nem kell
torlódás-vezérlés"*. A vesztés **nekünk** mindegy lehet (más vonalon átjön) — ⛔ **de a sor,
amit teletömtünk, akkor is MINDENKI MÁSNAK okoz késleltetést.** *Ha a redundanciára hivatkozva
hajtanánk, épp azt a kárt okoznánk, amit most megmértünk — csak jó lelkiismerettel.*

#### 4. ✅ CSABA HÁROM VÁLASZA (2026-09-14) — ez a következő munka megbízása

1. ⭐ **A küszöb alakja: MÉRÉSSEL dőljön el.** *„Méréssel döntsd el."* — nem érveléssel
   választunk a Vegas-féle (várt vs. tényleges átbocsátás), a LEDBAT-féle (egyirányú
   késleltetés növekménye) és a CDG-féle (a késleltetés **gradiense**) között. ⭐ A mérőszám
   **megvan**: a `sor:` oszlop (23. mérés).
2. ⭐⭐ **A feladási időt vigyük le — DE függjön a forrásoktól.** *„Igen, vigyük le. De attól
   is függjön, hogy hány helyről tudja beszerezni ugyanazt. Vagy pedig egy torlódás-mérő
   segítségével kéne a váltásokat kezelni."* ⛔ **Ez pontosan a helyes megkötés:** egy fix
   kisebb szám ugyanolyan varázsszám lenne, mint a 30 000. ⭐ A türelem **annyi legyen,
   amennyit a ALTERNATÍVA hiánya indokol** — ha egyetlen forrás van, türelmesnek kell lenni;
   ha öt, nem. *A torlódás-mérő (1. pont) adja a második bemenetet: a lassú vonal és a
   torlódott vonal nem ugyanaz.*
3. ⏸️ **Több forrásból egy fájl: „ahogy logikusabb, nekem mindegy."** ⚠️ **Az ára kimondva:**
   ma a folytatás alapja, hogy **a részleges fájl MÉRETE maga az állapot** — ez **sorrendben
   érkező** szeleteket feltételez. Több forráshoz **szelet-nyilvántartás** kellene, és ezzel
   egy mai szerkezeti egyszerűség veszne el. ⭐ **Az ajánlás ezért: KÜLÖN munka, később** —
   a 2. pont (gyors társ-váltás) a haszon nagy részét **szelet-nyilvántartás nélkül** megadja.

#### ⏸️ Ami nyitva marad (a következő session feladata)

- ⛔⛔ **A műszer ma NEM tud versengő folyamot szimulálni** — vagyis *nem tudjuk megmérni,
  hogy eleget engedünk-e, és hogy kiéheztetnek-e minket*. **Ez az (a)+(e) előfeltétele:**
  egy méretlen ág olyan, mint egy vak próba. **Ez az első lépés.**
- A **cél**, számokban: `sor:` **13–14 → 1–2** ⛔ **anélkül**, hogy a véletlenül vesztő sorok
  romlanának (1% / 5% / 15% = **287 / 104 / 39 KB/s**), és anélkül, hogy a torlódásos sor
  lassulna.
- ⏸️ Nyitva korábbról: **nincs lassú indítás** · a fájl-út **base64 +33%** adója · a **buli**
  (a cím- és portcsere automatizálása) · **két port-átíró NAT** (CGNAT↔CGNAT) mérése ·
  `FAJL_KORLAT` (2 MB).

### D69. UDP MINDENHOL — a TCP kivezetése lépcsőzetesen, bizonyítás után (2026-09-25, Csaba)

> *„azért vagyok udp párti, mert én úgy emlékszem, hogy a tcp kapcsolat nem vólt készülék
> független. és lehet hogy feleslegessen bonyolítjuk azzal, hogy ahól tudunk használni tcp-ét
> ott használunk, ahol meg nem, ott udp-ét használunk."* — Csaba

#### 1. A pontosítás, amin a döntés áll

⭐ **A TCP-FÚRÁS függ a routertől** (célfüggő NAT mögött elvi okból lehetetlen — D67), **a sima
TCP-HÍVÁS nem**: egy hálózaton belül, vagy nyitott kapunál mindig megy. A D67 a fúrásról
döntött; ez a döntés a **kettősségről** szól.

#### 2. Miért drága a kettősség — MÉRVE

- **Két címjegyzék** (a TCP-társlista · a kötések + friss UDP-címek), **két kör**, **két hibahely**.
- ⛔ **A 41. mérés hosszú körét a TCP-kör okozta:** halott címenként 10 mp, egymás után, és a
  lista nem korlátos — ettől maradt ki a kopogás.
- ⛔ **És a kettősség ELREJTETTE a UDP-út hibáját:** a 40. mérésen egy wifin a rés megnyílt, a
  csere rajta elbukott, és ezt senki nem vette észre, mert a TCP-kör elvégezte helyette.
  *A projekt saját tanulsága (2026-09-22): „egy problémára két gépezet: az egyik előbb-utóbb
  kimarad valahonnan."*

#### 3. Amiért a 2026-09-18-i válasz még „a TCP nem vehető ki" volt — és mi változott

| Az akkori ok | Ma |
|---|---|
| az `orjarat` csak TCP-n cserélt | ✅ 2026-09-20 óta UDP-n is kopog és cserél |
| a postaláda (mindig elérhető gép) csak TCP-n létezik | ⏸️ még igaz — az UDP-foglalat csak a kopogási ablakban él |
| egy wifin nincs címfordítás, a TCP a legegyszerűbb | ⚠️ ott a rés is megnyílik — de a csere rajta elbukott (40.) |

#### 4. A DÖNTÉS: UDP mindenhol, lépcsőzetesen — minden lépcső előtt bizonyítás

1. ✅ **A résen futó csere hibájának felderítése és javítása** (2026-09-25, lásd a 41/b. mérést):
   a rés egyoldalúan nyílt meg — most aki bekopog, azzal a másik is cserél.
2. ⏭️ **A TCP-kör kivétele az őrjáratból:** a társlista címeire is UDP-n kopogunk. A TCP-kapu
   egyelőre nyitva marad (postaláda, kézi utak).
3. ⏭️ **Állandóan figyelő UDP-kapu a postaládának** — utána a TCP-re csak a felületnek (a gépen
   belül) és egy kézi vésztartaléknak van szüksége.

⚠️⚠️ **A SORREND PONTOSÍTVA (2026-09-25 délután, a 42. mérés és a kód átnézése után): a 3.
lépcső jön a 2. ELŐTT.** Ma két dolog csak TCP-n létezik: a *mindig figyelő* kapu (postaláda,
`figyel`), és erre épül az **ismételt menet** (30. mérés: a hír egy ablakon belül több lépést
tesz, ×30). A körönként nyitott UDP-foglalat csak a saját kopogási ablakában él — a TCP-kör
kivétele ezeket megszüntetné. ⭐ A 42. mérés ráadásul megmutatta a körönkénti foglalat saját
hibáját is: a válaszoló fél *„nyitva van, de nem szolgál ki"*. **Egy foglalat, a teljes
futásra** — és mellékhatásként egyetlen, tartós címleképezés (nem változik körönként a külső port).

⚠️ **Ami a 2. lépcső után is megmarad:** a táblaolvasás néma kötésenként ~20 mp (legfeljebb 5
kötés), tehát a kör egy perc fölé nyúlhat — **a kopogás saját ütemét** ezért továbbra is
javasoljuk (41. mérés), de kisebb átalakításként, mert a TCP-kör kiesik.

⛔ **AMIT NEM mond:** hogy a TCP rossz volna. Egy wifin és nyitott kapunál a TCP ma is a
legolcsóbb, és **a kivezetés csak akkor jön, ha az UDP-út ugyanazt bizonyítottan elbírja.**

#### 5. ✅ A 3. LÉPCSŐ MEGÉPÜLT: AZ ÁLLANDÓ UDP-KAPU (2026-09-25, `js/csere/udpKapu.js`)

⭐ **Egy UDP-foglalat a teljes futásra** (az őrjárat portján, a TCP-kapu mellett). A régi,
körönként nyitott-zárt fúró-foglalat helyett:

- **A kopogásra bármikor felelünk**, nem csak a saját ablakunkban. Aki bekopog, arra
  visszakopogunk; a munka (csere + fájl-randevú) a **kölcsönös megerősítésre** indul — ugyanaz
  a kézfogás, mint eddig, csak nem egy ablakon belül.
- ⛔ **Társanként egyszerre egy munka.** A UDP-folyamoknak nincs saját azonosítójuk (a fájl-randevú
  is ezért soros), tehát egy második, egyidejű kapcsolat ugyanazzal a társsal összekeverné a
  sorszámokat. Ha a társ akkor kopog, amikor a munkánk vele már **adatot kapott** tőle, a válasz
  **`FOGLALT`** (új üzenet — egy régi társ nem ismeri, figyelmen kívül hagyja, és kopog tovább);
  a munka végén visszakopogunk rá. ⚠️ A kézfogás szakaszában (még nem jött tőle adat) viszont
  `HALLAK` — különben egy elveszett HALLAK beragasztaná a két felet.
- ⚠️ **A bekopogók száma korlátos** (ablakonként 3), és a hely **az elfogadáskor** foglalódik
  (a próba mutatta meg, hogy a futáskori számolás két egyszerre érkezőt is átenged). A korlát
  fölötti szintén `FOGLALT`-at kap, nem `HALLAK`-ot.
- ⭐ **Ha a cél a címét tartva más portról felel** (a mobil NAT portot vált), azt is őt ismerjük fel.
- ⭐ **A saját külső címet ezen a foglalaton mérjük** — egy foglalat, egy leképezés: a szám a
  futás alatt nem avul el foglalatcserétől.

⭐⭐ **A MELLÉKHATÁS, AMI A 41. MÉRÉS BAJÁNAK NAGY RÉSZÉT IS VISZI:** a leképezés, amit egy
kopogásunk nyitott, a következő percekben is él (mobilon 330 mp, 31/b.). Ha két készülék
eltérő percben kopog, a másik kopogása **akkor is átjut**, mert a foglalatunk nyitva van, és a
leképezésünk él. *Az egyidejűség kényszere ezzel „ugyanabban a percben" helyett „a leképezés
élettartamán belül" lesz.* ⏸️ Terepen még nincs mérve.

**Mérve:** 6 kapu-önpróba hamis munkával (`udpKapuProba.js`, ötből ötször zöld) · egy új
parancssor-próba, ami **csak az állandó kapuval** megy át (a másiknak nincs kire kopognia,
tehát a régi szerkezetben UDP-foglalata sem volt) · és a teljes régi parancssor-sor változatlanul
zöld. ⏭️ **A következő: a 2. lépcső** (a TCP-kör kivétele) — most már a UDP-n is van mindig
figyelő kapu, és az ismételt menet is megoldható (a társ kapuja bármikor fogad).

#### 6. ✅ A 2. LÉPCSŐ — ÉS VELE A TELJES TCP — KIKERÜLT (2026-09-26, Csaba döntései)

> *„nyugottan lehet tiszta lappal indúlni. nem szeretnék tcp-és megoldásokat."* ·
> *„vegyük ki a tcp-ét egyszerre. nem szeretném hogy bezavarjon."* — Csaba

⭐ **A HATÓKÖR NŐTT, KIMONDOTT DÖNTÉSSEL:** a terv a 2. lépcsőben csak az őrjárat TCP-körét
vette volna ki (a postaláda, a kézi utak és a `kapu` egyelőre TCP-n maradt volna). Csaba
**egyszerre** kérte az egészet. Ami 2026-09-26 óta NINCS: a TCP-kör és a TCP-postaláda az
őrjáratban · a `figyel` TCP-kapuja · a kézi `csere`, `hozd`, `tukor` TCP-hívása · a
`pajzsfuro … tcp` · a kör utáni TCP-s fájl-elhozás · a TCP-címjegyzék terjesztése (`cimek`) ·
a `vonal.js` TCP-nyitói, a `tcpPajzsfuras`, a lista egymás utáni végighívása (`korbeCsere` —
helyette a kopogás könyvelése: `kopogasMegfigyelesei`) és a `tcpLekepezesMeres.js`. **Ami
marad, és nem hálózat a készülékek
között:** a felület HTTP-je a gépen belül (127.0.0.1 — a böngésző csak így beszél).

**A felépítés:**
- ⭐ **Egy gépezet minden útnak** (`resMunkaKeszito`, `koino.js`): az őrjárat, a `figyel` és a
  kézi parancsok ugyanazt a munkát végzik a résen — csere, kötés, tanulás (saját cím · UDP-címek
  · DHT-gépek · fájl-tanulság), fájl-randevú. *Eddig a három ág háromszor tanulta ugyanazt.*
- ⭐ **A `figyel` = állandó UDP-kapu** (postaláda, D34): nem kopog, csak felel és visszakopog.
- ⭐ **A kézi parancsok kapuja** a parancs idejére nyílik, az alap-porton, ha szabad (így a
  túloldal tartós címet jegyez fel rólunk); ha egy őrjárat fogja, a rendszer adta porton — és
  akkor a saját címünket NEM jegyezzük fel (halott címet terjesztene).
- ⭐⭐ **Tiszta lap a társ-listán:** új fájl (`indulocimek.json`), csak a `tars` és a `felfedez`
  ír bele. A régi `tarsak.json` (TCP-címek) a lemezen marad, semmi nem olvassa. Más készüléktől
  tanult cím nem kerül a listára — azt a friss UDP-jegyzék és a kötések viszik.
- ⭐ **Az őrjárat köre:** kötések + friss UDP-címek + induló címek, egy kapun. Az induló címek
  könyvelése (`utoljara`/`sikertelen`) a UDP-eredményből, a `modosit()`-on át, RÁVEZETVE.
- ⭐⭐ **Az ismételt menet a kapun** (30. mérés): ha egy menet újdonságot hozott, újra kopogunk
  mindenkire, akivel a munka sikerült — amíg van újdonság és tart az ablak.
- ⛔ **Egy régi hiba magától javult:** a UDP-sikereket a TCP-kör száma FELÜLÍRTA, tehát egy
  csak-UDP-s kör „néma” körnek számított a felszabadításnál (`sikeresEbbenAKorben`).
- ⭐ **A `kapu` UDP-rést kér** a routertől (PCP, 17 = UDP). ⚠️ A rés IPv6-os, a kapu ma IPv4-es —
  a parancs ezt kimondja.

⛔⛔ **ÉS AMIT AZ ISMÉTELT MENET HOZOTT FELSZÍNRE — EGY VALÓDI VONAL-HIBA (javítva):** ugyanazzal
a társsal másodpercen belül új kapcsolat nyílik ugyanazon a foglalaton, és a sorszámok 1-től
indulnak. Ha a társ új kapcsolata késve indult, a **régi kapcsolata az utóhangban nyugtázta az
új kapcsolat első darabját** (ismétlésnek nézte) — a küldő nem küldte újra, és a csere 10 mp
múlva elbukott. ✅ **Új mező nélkül javítva** (`udpVonal.js`): az első küldés sosem visz `k`-t,
tehát az utóhang csak `k`-val érkező, BÁJTRA azonos ismétlést nyugtáz, új adatot nem fogad.
Új önpróba méri, a rontása buktat.

⚠️⚠️ **AZ ÁRAK, KIMONDVA (Csaba vállalta):**
- **A több forrásból egy fájl (D68 / 6.) élesben nem fut:** csak a TCP-n élt. Egy fájl a résen,
  egyetlen társtól jön, amíg a UDP-s több forrás meg nem épül. A rossz szelet helyi tanulsága
  (29/c.) is ezzel együtt pihen. A tervező függvények próbával megmaradtak.
- **IPv6 nincs:** a UDP-kapu IPv4-es, a TCP viszont IPv6-on is ment. ⏸️ Kettős (IPv4+IPv6) kapu
  külön lépés.
- **Egy wifin is kopogni kell:** a TCP ott „ingyen” ment; a kapun a wifin a kopogás azonnal
  átjut (nincs portás), de ez is a kapun megy.
- **A régi és az új program nem beszél egymással** — a készülékeket együtt kell frissíteni (D66).

⏸️ **Kimondott feltevés (Csaba, 2026-09-26):** két cél-függő NAT között (pl. két mobil
szolgáltató) a pajzsfúrás elvi okból nehéz — **nem mértük**. Amíg nincs mérve, feltételezzük, hogy
nem áll útban; a napló bukás esetén megnevezi („rés nyílt, de…” / „egyik rés sem nyílt meg”).

### D70. EGY ÍRÓ — koinonként és készülékenként egyetlen folyamat fűz a tárhoz (2026-09-26, Csaba)

> *„nem szeretnék ideiglenes megoldást. szerkezeti tisztaság fontosabb, mint a munka spórolás."*
> — Csaba (a három lehetőség közül: zárolás · **egy író** · marad így)

#### 1. Amiből jött — a 43. mérés

Egy készüléken ma **több folyamat ír ugyanabba a tárba**: a futó őrjárat (a kapott eseményeket
és a saját felszabadítását), a második ablak kézi parancsa, a felület. A 43. mérés első hibáját
(a futó folyamat nem látta a másikét) a `frissit()` javította — ⛔ **de az írás versenyét nem**:
két folyamat a saját, egymás elől rejtett lánc-végéből számol, és ugyanarra a sorszámra két
saját eseményünk születhet. Az állapot-számítás az egyiket tartja meg (D19: nem büntet), **a
másik tettünk csendben elvész**, és az ellentmondás mindenkinél látszik. A `frissit()` ezt a
milliszekundumos résre szűkíti — Csaba szerint ez ideiglenes, és nem ez a szerkezet.

#### 2. A DÖNTÉS

⭐ **Koinonként és készülékenként EGY folyamat fűz a tárhoz: az ÍRÓ.** Minden más folyamat — a kézi
parancs, a felület, az őrjárat, ha épp nem ő az író — **átadja neki** az eseményt, és az író a
saját kapuján (`esemenyMentese`, 3. szabály) engedi be. *A lánc vége így egyetlen helyen dől el:
ott, ahol a lánc készül.*

#### 3. A felépítés

- ⭐⭐ **A CSATORNA MAGA A ZÁR** (a terv eredetileg külön jelzőfájlt és jelszót írt — a mérés
  egyszerűbbet mutatott): egy név alatt egyszerre CSAK EGY folyamat hallgathat, és a folyamat
  halálával a név felszabadul (mérve, Windows: a második `EADDRINUSE`-t kap, az első halála után
  a kliens `ENOENT`-et, és új író indulhat). **Az író az, aki a csatornán hallgat** — nincs
  előre kinevezett író, nincs elavult jelzőfájl. A hosszan futó folyamat (őrjárat, `figyel`,
  felület) induláskor jelentkezik, és a futása végéig tartja; a kézi parancs csak ha épp senki.
- **A csatorna CSAK a gépen belül él** (Windowson névvel ellátott cső; máshol fájl-foglalat az
  ideiglenes mappában, a tár mappájának lenyomatával) — a hálózat nem éri el. Nulla függőség
  (`node:net`). ⚠️ Nem hálózat a készülékek között: a D69/2 (nincs TCP) erre nem vonatkozik.
  ⚠️ **A fájl-foglalat** egy összeomlás után ottmaradhat — a következő író eltakarítja; ezért ott
  az író minden hozzáfűzés előtt megnézi, hogy a csatorna tényleg ŐT éri-e el (egy „árva" író
  különben másodikként írna), és ha nem, lemond. ✅ *Androidon mérve: a telefon próbasora 714/714.*
- ⭐ **Nem kell jelszó:** az író SENKI HELYETT nem ír alá — csak kész, aláírt eseményt fogad, és
  ugyanazon a kapun engedi át, mint a hálózatról jövőt. Aki a csatornán beszél, ugyanannyit tehet,
  mint egy társ a hálózaton (3. szabály).
- **Aki nem író, kliens:** az átadás egy kérés — `mentsd ezt az eseményt` —, a válasz `mentve`
  vagy az ok. ⭐ **A saját új eseménynél** az író azt is ellenőrzi, hogy a lánc VÉGÉRE kerül-e; ha
  a kliens elavult lánc-végből számolt, a válasz „elavult", és a kliens frissít, újra aláír, újra
  küld. *Elágazás így nem születhet — nem ritka lesz, hanem lehetetlen.*
- **Ha nincs élő író** (a csatornán senki nem felel), aki írni akar, átveszi a szerepet. ⭐ **A kézi
  parancs ilyenkor maga lesz az író** — a kézi út futó őrjárat nélkül is teljes marad (4. szabály).
  ⛔ A csatorna nem tartja életben a folyamatot (mérve: enélkül az íróvá lett kézi parancs soha
  nem lépett ki).
- ⛔⛔ **Az író SORBAN dolgozik:** a „lánc végére kerül-e?" ellenőrzés és a hozzáfűzés egy lépés.
  És ha a hívó egy közben beírt pont-esemény miatt kap „elavult"-at, a **bemondott összeget is
  újraszámolja** (D42), egy pillanatképből a lánc végével.
- **Olvasni mindenki olvas** — a saját mutatójából, a `frissit()`-tel (az író írásai így jutnak el
  hozzá).

#### 4. Amit NEM mond

- Nem mondja, hogy a készüléken csak egy folyamat futhat: a felület és az őrjárat együtt futhat,
  csak az egyik ír.
- Nem vonatkozik a KÉT KÉSZÜLÉKRE ugyanazzal a kulccsal (D19: két offline készülék elágazhat — az
  a hálózat természetes állapota, nem ennek a döntésnek a tárgya).

#### 5. A lépések (mindegyik próbával és rontás-próbával)

1. ✅ `js/tar/iro.js` — a csatorna (a zár), a szerep átvétele, az önellenőrzés, a sor.
2. ✅ A tár-illesztő: aki nem író, annak a `hozzafuz()`-e átad; az író a saját új eseményt csak a
   lánc végére engedi (`esemenyMentese` harmadik paramétere: `ujSajat`).
3. ✅ `esemenytTeszek`: „elavult" válaszra frissít, az adatot is újraszámolja, újra aláír.
4. ✅ A bekötés: a parancssor minden útja (`koinoTaraNyitasa`) és a felület koinonkénti tára; az
   őrjárat, a `figyel` és a felület induláskor jelentkezik íróként.
5. ✅ Próbák: `iroProba.js` (öt: a szerep, az átvétel, ⛔ **a verseny — író nélkül háromból háromszor
   elágazik, íróval soha; a próba mindkettőt megköveteli**, az elavult saját esemény, és az idegen
   elágazás mint bizonyíték) · `parancssorProba.js` (a futó postaláda az író, öt egyszerre futó
   kézi parancs átad, elágazás nélkül). Rontás-próbák ágankénti bukással.

⭐ **A MÉRÉS, AMI MELLETTE KIDERÜLT:** a 43. mérés `frissit()`-je egy folyamaton belül sem bírta az
egyidejű hívást — két frissítés ugyanonnan olvasott, a jel túlfutott, és a **következő esemény
elveszett** (200 eseményes farkon tízből tízszer). ✅ A frissítések sorba állnak; próba a
`tarProba.js`-ben (kis farokkal a próba először vak volt — a hibás kódon is átment; megerősítve).

⭐ **A verseny mérése, számokkal:** húsz egyszerre induló kézi paranccsal a 43. mérés előtti program
háromból egyszer elágazott, a `frissit()`-es hatból egyszer sem — tehát a hiba valós, de ritka és
véletlenszerű. A determinisztikus alak (két tár-példány, egyszerre három-három gondolat) író nélkül
háromból háromszor, íróval egyszer sem ágazott el.

### D71. A KOPOGÁS-KÖR A TÁRSAT KERESI, NEM A CÍMÉT — a tábla-kulcs erősíti meg (2026-09-26, Csaba)

> *(a):* „a terepmérés után a hozzárendelést a munka végén kapott tábla-kulcs erősítse meg" ·
> és a három döntési kérdésre: *„rendben. elfogadom a javaslataidat."* — Csaba

#### 1. Amiből jött — a 44. és a 45. mérés

A kopogás-kör **címeket** hív, és csak a munka VÉGÉN tudja meg, ki vette fel (a társ tábla-kulcsa,
`csere.kapottTablaKulcs`). Ebből három baj lett, mind mérve:

- **(i) Rossz társ felel** (44.): a portváltás szabálya (*„azonos IP, más port = a célunk"*) egy
  azonos IP-ről bekopogó IDEGENT is a célnak könyvel — a néma célt sikeresnek írja, és abbahagyja a
  hívását. ⛔ A könyvelés hazudik.
- **(ii) Ugyanaz a társ két címen** (45.): otthon a helyi és a nyilvános (hairpinning) út — két
  csere egy helyett. ⚠️ Alkalmi: a 43. mérésen megnyílt, a 45.-en 19 perc alatt sem.
- **(iii) Mindkét fél a saját körében hív** (45.): két csere percenként — terepen MINDEN percben
  (a két óra ~1–2 mp-cel eltér, a második kör az első csere vége után indul).

A négy csere egy társsal egyperces körrel ~6,5–8 MB/nap; eggyel ~1,4 MB/nap (6. szabály).

#### 2. A DÖNTÉS

- ⭐ **(i) A becsületes könyvelés:** ha a munka végén kiderül, hogy nem a várt társ felelt, a cél
  **„nem felelt"** (pontos címen: „más felelt"), és a kör **addig hívja tovább** a célt, amíg a
  tábla-kulcs meg nem erősíti, kivel beszélt. *Egy kopogás ~60 bájt — a hallgatás a drágább.*
- ⭐ **(ii) Társanként egy út:** ha egy kötést az egyik címén már elértünk, a többi címét abban a
  körben nem hívjuk, és a **helyi címet** részesítjük előnyben. Az új (névtelen) címnél a munka
  után **megjegyezzük**, melyik cím kié — a következő körtől ott is működik.
- ⏸️ **(iii) Társanként ablakonként egy csere** („ha ebben az ablakban már beszéltünk vele, bárki
  kezdte, a saját körünk kihagyja") — ⛔ **de csak a mérés után**: a második csere elhozhatja, amit
  a másik a két kör között tudott meg; hogy ez lassítja-e a hír terjedését (30. mérés: az ablakon
  belüli ismétlés számít), azt előbb mérni kell.

#### 3. A felépítés

- **A cél hordozhatja a várt társat** (`alairo` — a kötés tábla-aláírója); a **munka visszaadja,
  kivel dolgozott** (`alairo`, csak érvényes tábla-kulcsból). A kapu így sem tud a koinoról: két
  átlátszatlan szöveget vet össze.
- ⭐ **A portváltás-hozzárendelés FELTÉTELES, ha a cél várt társat hordoz:** a cél addig nem
  „hallott", amíg a munka a várt aláírót nem hozza — közben a kör kopog tovább. Pontos címen a
  munka indul, és ha más jön vissza, az eredmény „más felelt". ⚠️ **Várt társ nélkül** (friss és
  induló címek) a hozzárendelés marad a mai: nincs mivel összevetni — ezeknél a (ii) tanulása segít.
- ⭐ **(ii) A társ címei csoportot alkotnak, és egymás után hívódnak** (a helyi elöl): a következő
  cím csak akkor kap kopogást, ha az előzők egy kopogás-köz alatt nem feleltek. ⛔ *Nem a második
  kézfogást kell félbehagyni — a munka mindkét oldalon a kölcsönös kopogásra indul, és egy félbe
  hagyott kézfogásból a túloldalon 10 mp-es elbukott csere lenne —, hanem a második címet nem is
  kell hívni, amíg az első felel.* A kötés ehhez **több címet** is megjegyez (korlátosan; helyi
  feljegyzés, sosem utazik — a névtelen friss jegyzék névtelen marad).

#### 4. A lépések (mindegyik próbával és rontás-próbával)

1. ✅ **(i)** a kapuban (`udpKapu.js`): a feltételes hozzárendelés, a „más felelt", a tovább-kopogás ·
   a bekötés (`kopogasCeljai` → `alairo`; `resMunkaKeszito` → `alairo`) · a 44. mérés ISMERT HIBÁJA
   zöldre fordult, és a jel lekerült. ⭐ **Építés közben kiderült:** ha a feltevés a sorban ELSŐ azonos
   IP-jű kötéshez kötődne, egy IP-n több kötésnél (egy család egy router mögött) a valódi társ abban a
   körben nem erősödne meg — ezért nem a sorrend, hanem **a munka aláírója választja ki**, kit értünk
   el (külön próba, rontás-próbával). A bekötést három valódi őrjárat méri (`parancssorProba.js`).
2. ✅ **(ii)** a kötés címei (legfeljebb 3), a csoportos, egymás utáni hívás · a hatás a
   `negyszeresCsereMeres.js`-sel mérve (46. mérés): **két címen 2 → 1 csere/ablak**, csúszással 4 → 2.
   ⭐ **Építés közben kiderült:** a „helyi elöl" nem elég — két HELYI cím között (egy gépen a hurok
   és a wifi; két hálózati kártya) a frissesség a két oldalon eltérhet, és megint két csere lenne.
   Ezért **rang** dönt (gépen belüli · helyi háló · link-local · nyilvános), ami a címből jön, tehát
   mindkét oldalon ugyanaz. A kihagyott cím a könyvelésben „kihagyva", nem kudarc.
3. ✅ **(iii) mérve** (47. mérés, `iranyokMeres.js`): a szó szerinti szabály kétszer lassít; a
   finomított (**V2** — csak ha azóta nincs mit mondanunk; az ismételt menet „akinek van mit mondanom")
   nem lassít, és páronként ablakonként egy csere. ⭐ Mellette kiderült: a mai kör a bekopogótól tanult
   hírt a következő ablakig tartja; a továbbadással (**V3**) a hír 5–8 mp alatt ér körbe (ma 2–3
   ablak). ⭐ **Csaba (2026-09-26 éjjel):** az entitások a tudatpont-tulajdonosok szerint terjedjenek
   (+ véletlen kötések, 4.2/b), és *„úgy tervezzünk meg mindent, hogy végtelenig lehessen skálázni"*.
   ⛔ Ezért a V2 és a V3 **nem a koino-szintű lenyomatra épül** (nagy koinoban soha nem egyezik, a V2
   semmit nem spórolna) — ⏭️ előbb a skálázási terv **S3–S4** (entitásonkénti tár, lenyomat és ÁLLÁS),
   és azokra a V2, a V3 és a tulajdonosi körök.

### D72. A SZELETELÉS: ki mit tart, és a szöveg külön darab (2026-09-26 éjjel, Csaba)

> *„igen, a szöveg legyen külön darab, és jöhet a b)."* — Csaba, a
> [szeletelési terv](szeleteles_terv.md) 7. szakaszának 1. és 5. kérdésére

**Amiből jött:** a „végtelen" elv (a 9. szabály élesítése, 2026-09-26) és a 48. mérés: ma a tár, a
csere és a számítás is a KOINO méretével nő. A skálázási terv S3–S4 lépése a tárolás és a csere
egységét a szeletre teszi — és ehhez el kellett dönteni, **mit tart egy készülék**.

#### A DÖNTÉS

1. ⭐ **(b) Egy készülék a SAJÁT érdeklődését tartja:** amire tudatpontot tett, amit megnézett
   (SK11: megtartja), és a saját szeletét. *Nem köztes állapot: a szerkezet és a szabály együtt
   épül meg.* Ehhez kell (a szeletelési terv 3/b és 7. szakasza): a gyerek-bejelentés (egy új
   gondolat METAADATA a szülő körében terjed), a böngészés útja a felületen, és a D63 lánc-gyökere
   (a kettős lánc a szeletek között is lelepleződjön).
2. ⭐ **A gondolat szövege KÜLÖN DARAB, lenyomattal hivatkozva — ahogy a képek.** Az esemény a
   metaadatot és a szöveg lenyomatát hordozza (kicsi, aláírt, ellenőrizhető); a szöveg úgy jön,
   mint egy kép, és a lenyomat garantálja, hogy azt kaptuk, amit a szerző aláírt (3. szabály).
   ⭐ **Átnézve (a mérés helyett, 2026-09-26):** a számítás a szöveg tartalmából semmit nem dönt el
   — csak átmásolja és összeveti; a `meret` a szerző bemondása (D26). Ha az állapotba a LENYOMAT
   kerül, minden gép ugyanazt az ujjlenyomatot számolja, akár lehozta a szöveget, akár nem. ⚠️ Ezt
   próba fogja őrizni (két készülék, az egyiknél megvan a szöveg, a másiknál nincs → azonos
   ujjlenyomat). ⚠️ A régi (szöveget hordozó) események érvényesek maradnak.

3. ✅ **A 2–4. kérdés (Csaba: „elfogadom a javaslataidat"):** a közös szelet nélküli véletlen
   kötésekkel az érdeklődési halmaz lenyomata, a gyerek-bejelentések és később a lánc-gyökerek
   utaznak · a régi protokollal **tiszta törés** (a régi programmal a csere megnevezetten leáll) ·
   a szelet-egyeztetés **tartomány-alapú**.

### D73. AZ ENTITÁSONKÉNTI TÁR ALAKJA: egy adatfájl + a mutató pillanatképe (2026-09-27, Csaba)

> *„Egy adatfájl + mutató"* — Csaba választása a B lépés elején (a szeletelési terv 5./B), a 49.
> mérés után

**Amiből jött:** a [szeletelési terv](szeleteles_terv.md) 3. szakasza szeletenként egy fájlt írt.
A 49. mérés (100 000 esemény, Windows) ezt megdöntötte: 28 825 fájl lett, és a C lépés 9. pontjáig
a hétköznapi út (az állapot-számítás, a csere ÁLLÁS-a) még MINDENT kér — szelet-fájlokból ez
**19,6 s** (párhuzamosan 4,9) a mai 0,69 helyett; az egyszeri szétválogatás 27 s; és az azonosító,
illetve a szerző szerinti kérdéshez külön, szétosztott mutató kellett volna (eseményenként két
további írás), a több folyamat közti frissítéshez pedig új változás-napló.

#### A DÖNTÉS

1. ⭐ **Az adat marad EGY hozzáfűzhető fájlban** (`esemenyek.jsonl` — a kézi út alakja is).
2. ⭐ **Mellette a MUTATÓ, az esemény teste nélkül:** eseményenként a sor helye (eltolás, hossz),
   az azonosító, a szerző, a sorszám és a szelet. Ebből felel a tár minden kérdése (szelet,
   azonosító, szerző lánca, lánc-pont), és ebből jön a **szeletek jegyzéke** és a **szelet
   lenyomata** (a rendezett azonosítókból — test nélkül; a C erre épít).
3. ⭐ **A mutató PILLANATKÉPE** (`mutato.json`): a megnyitás ezt olvassa, és csak a fájl kép utáni
   végét. ⛔ **Tiszta gyorsítótár:** ha nincs, sérült vagy nem illik a fájlhoz, a mutató a fájlból
   épül újra — és a testek beolvasásakor minden mezőt ellenőrzünk (a fájl az igazság, a mutató
   csak a térkép hozzá).
4. ⭐ **A testek kérésre jönnek**, a fájl adott helyéről, és utána a memóriában maradnak.

*A git csomag-fájlja ugyanez: egy adatfájl, mellette az index.*

#### Mit old meg, és mi az ára

- ✅ Megnyitás 100 000 eseménynél: **689–759 → 129–169 ms** a pillanatképből, és a megnyitás
  után **0 test** a memóriában (49. mérés, [`eredmenyek.md`](../meres/eredmenyek.md)); egy
  szelet ~0,8 ms; a teljes betöltés 416 ms (szelet-fájlokból 18–20 s lett volna); szétválogatás nincs.
- ✅ A CLAUDE.md B-előtti három kérdése megszűnt: a `frissit()` változatlan (egy fájl vége), a kézi
  út és a `koinoEsemenyei` változatlan, a régi alakú események a helyükön maradnak (a szeletüket a
  mai `szelet()` szabály adja).
- ⚠️ **Az ár:** ha a (b)-ben egy szeletet elengedünk, a fájlt időnként újra kell írni (mint a
  `git gc`) — ritka karbantartás, nem hétköznapi út. És a megnyitás a TÁROLT eseményekkel arányos
  (a (b) után: a saját érdeklődéssel), nem a szeletek számával. A mélység (a pillanatkép lusta,
  részenkénti olvasása) később jöhet, a hívók változása nélkül.
- ⚠️ A szelet lenyomatát NEM tároljuk: a C (a tartomány-egyeztetés) még változtathat azon, mi
  pontosan a lenyomat — egy tárolt érték akkor elavulna.

### D74. A TARTOMÁNY-LENYOMAT: a rendezett azonosítók HASH-e, nem összeg (2026-09-27, Csaba)

> *„A rendezett azonosítók hash-e […] ezt választom."* — Csaba, a C lépés elején

**Amiből jött:** a szelet-egyeztetés tartomány-alapú (D72/4): a két fél egy azonosító-tartomány
lenyomatát veti össze, és ahol eltér, ott kettéosztja. Két alak jött szóba:

- **összeadó lenyomat** (a Negentropy mintája: a tartomány azonosítóinak összege) — tartományonként
  olcsón karbantartható, egy fában O(log n). ⛔ **De aki sok eseményt tud aláírni, kiszámíthat két
  különböző halmazt ugyanazzal az összeggel** (Wagner-féle általánosított születésnap-támadás), és
  így egy eseményt elrejthet az egyeztetés elől;
- **a rendezett azonosítók hash-e** — ütközést csak a hash feltörésével lehetne gyártani.

#### A DÖNTÉS

⭐ **A tartomány lenyomata a tartomány rendezett azonosítóinak kanonikus lenyomata** (ugyanaz a
szabály, mint a D73 `szeletLenyomata`-é — EGY forrásból, `js/esemeny/halmaz.js`). ⚠️ **Az ár:** a
lenyomatot tartományonként újra kell számolni (a tartomány méretével arányos munka). Normál
szeletnél ez semmi (49. mérés: medián 3, 99% 13 esemény); a tömeges entitásnál (4.6) egy fa
csomópontjai őrizhetik a részlenyomatokat — ugyanaz az illesztés, a hívók változása nélkül. Az
összeadó alak csak akkor jöhet szóba, ha a mérés kikényszeríti.

### D75. A KÉT TÁR — tartós (vállalt) és átmeneti (látott, eldobható) (2026-09-27, Csaba)

> *„igen"* (a két tár képére) · *„igen, kiszolgálhatja, a body-n kívül, mindennel."* — Csaba

**Amiből jött:** a (b) (D72/1) első lépése előtt kiderült, hogy ha egy készülék egy gyereknek csak
a születését tartja (a szülő köréből, a C 7. pontja), a tudatpontjait nem, akkor a számítás „0
pontosnak" látja, és a **D14** szerint el is tűnik a felületről — pedig a „nincs pontja" és a „nincs
nálam" két különböző dolog (D19). Csaba egy korábbi beszélgetésből emlékezett a rövid és a hosszú
távú memória képére; ez a döntés annak a mai alakja, a tudatpont-alapú tárolással (2026-07-16) és
az SK11-gyel (2026-09-02) együtt.

#### A DÖNTÉS

1. ⭐ **A TARTÓS TÁR — amit vállaltam:** a tudatpontos szeleteim és a saját eseményeim szeletei. Itt
   a csere teljes jogú résztvevője vagyok (egyeztetek, tartom, kiszolgálom). Ha a pontomat
   visszaveszem, a szelet átkerül az átmenetibe.
2. ⭐ **AZ ÁTMENETI TÁR — amit csak láttam:** a megnézett, a lekért, és a szülő köréből érkezett
   születések. **Eldobható** (ha kell a hely, a legrégebbi megy — SK11), és semmit nem ígér.
3. ⭐ **A KISZOLGÁLÁS:** az átmeneti tár **mindent kiszolgál, a törzs (body) kivételével** — a törzs
   a nagy adat, és a vállalás a tudatpont-tartóé (D3). ⚠️ Csak arra felelünk, amit kérdeztek (a
   kiszolgálás elárulja, mit néztem meg).
4. ⭐ **A D14 CSAK A TARTÓS TÁRRA vonatkozik** — ami csak az átmenetiben van, az nem tűnik el, hanem
   jelölve látszik („nem tartod").

⚠️ **Műszaki következmény:** ha az átmeneti tár külön fájl, az eldobás egyszerű; a D73 újraírási
ára csak a pont visszavételekor jelentkezik. ⚠️ A „megnézett" ma sehol nincs feljegyezve — ez a
két tár része lesz. A részletek: [`alappillerek.md`](alappillerek.md) B.

### D76. A KÉRELMEZÉS — a nézet kérdez, a válasz az átmeneti tárba kerül (2026-09-27, Csaba)

> *„azt kell szem előtt tartani, hogy a böngészés közben a felhasználó lássa a címeket, fejléceket
> adatokkal. […] ezt a nézet mondja meg."* — Csaba

#### A DÖNTÉS

1. ⭐ **A készülék csak azt kéri, ami az első betöltéshez kell — ezt a NÉZET mondja meg.** Ma két
   nézet van (pakli, síkidom), később lesz térkép; **első körben CSAK a pakli** szabályai szerint.
2. ⭐ **A pakli: a HIERARCHIKUS elrendezés, az ÖSSZ-PONT szerint** (a leszármazottakéval együtt; a
   saját pont és az idő szerinti rendezés még nem kell). Az első betöltés válasza: **a legnagyobb
   össz-pontú legfelső szintű entitás mindenestül (törzzsel)**, **szintenként a legnagyobb
   össz-pontú leszármazott** (fejléc), és **a kiválasztott testvéreinek fejléce**. Egy másik kártya
   kiválasztása és a testvérre húzás **új kérelem** (a törzsre) — várni kell rá.
3. ⭐ **A folytonosság élménye nem fontos:** a kérelem kimegy a hálózatba, a válasz akár percek múlva
   jön. **A frissesség: törekvés, nem ígéret** (a változások nem azonnal terjednek).
4. ⭐ **A kérelem TOVÁBBADHATÓ** (a D71 (iii) V3-je, kérelmekre): **a válasz ugyanazon az úton jön
   vissza**; **ugrás-korlát** (kiinduló 3) és **azonosító** (nincs kétszeres továbbadás); **darabkorlát**
   készülékenként — így senki terhe nem a koino méretétől függ. A számok mérés után állíthatók.
5. ⚠️ **Az össz-pont ma ellenőrizhetetlen** (a válaszoló számolja, aláírás nincs rajta — egy
   rosszhiszemű társ hamisat is mondhat). ⭐ Csaba: *„csináljunk meg minden alap pillért, amire épül
   valami … a merkle-fát se halogassuk, ha már építenénk rá."* — az **összegző Merkle-fa** az
   alappillérek elsője ([`alappillerek.md`](alappillerek.md) A).

### D77. A SZELET-KULCS A KAPUBAN: az `entitas` és a születés `szulo`-ja csak azonosító alakú (2026-09-27, Csaba)

> *„Igen, a telefon előtt."* — Csaba (a kapu szigorítására, az átnézés után)

**Amiből jött (az átnézés mérése, 2026-09-27 este):** a kapu (`alakiHiba`) az `entitas`-t és a
`GondolatLetrehozas` `adat.szulo`-ját **bármilyen szövegként** átengedte. A szeletenkénti csere (a C
7–8. pontja) viszont mindkettőt **szelet-kulcsként mondja ki a vonalon**, és ott csak 43 jeles
azonosítót fogad el. Egyetlen `szulo: "x"`-es gondolat vagy `entitas: "x"`-es esemény a tárban a
társsal folytatott **minden** cserét megakasztotta (`HIBAS-EGYEZTETES` vagy „Hibás ELTERO”) —
semmi más nem ment át, és a csere ezt magától soha nem heverte volna ki. Elsőként a csere oldalán
javítottuk (a ki nem mondható szeletet nem hirdette); a kérdés az volt, szigorítson-e a kapu is.

#### A DÖNTÉS

1. ⭐ **Az `entitas` csak `null` vagy azonosító alakú** (43 base64url jel — `AZONOSITO_MINTA`,
   `js/esemeny/esemeny.js`).
2. ⭐ **A `GondolatLetrehozas` `szulo`-ja csak hiányzó, `null` vagy azonosító alakú** — mert a
   gyerek-bejelentés a szülő körében is kimondja a születést. Más típus `szulo`-ja (pl. a
   kategória-fáé) nem szelet-kulcs, arra ez nem vonatkozik.
3. ⭐ **A szabály EGY helyen él: a kapuban.** A csere a 40. mérés elvével tartja távol a régebbi
   programmal tárolt ilyen eseményt (alakilag hibás → nem kerül a szelet halmazába → az üres
   szeletet nem hirdetjük), és a vonal kulcs-mintája ugyanaz a konstans (`ervenyesKulcs =
   azonositoAlaku`). A csere-oldali külön szűrő ezért kikerült: *egy második őr ugyanarra a
   szabályra egy nap némán elcsúszna tőle.*

⚠️ **Miért most, és miért nem kell új koino (D66):** a befogadás szabálya változik, de a tiszta
törés (a C 8. pontja) óta a régi program úgysem cserél az újjal, és **a telefon frissítése előtt**
lép életbe — a két készülék egyszerre kapja meg. A kizárt események semmilyen érvényes állapotot
nem hordoztak (nem létező szelet, nem létező szülő); a már tárolt ilyen esemény a tárban marad
(eseményt nem törlünk), de nem utazik.

### D78. AZ ÖSSZEGZŐ MERKLE-FA: két alak, egy csomópont — és a horgony szabálya (2026-09-27, Csaba)

> *„rendben. minden javaslatoddal egyet értek."* — Csaba (az alappillérek A-ja előtt; a
> szempont: *„a skálázhatóság az egyik fő szempont"*)

**Amiből jött:** az alappillérek A-ja ([`alappillerek.md`](alappillerek.md)) két kérdést hagyott
nyitva: milyen alakú a fa (mit visz egy csomópont), és ki horgonyozza a gyökeret ott, ahol nem a
szerző. A tervek már sokat rögzítettek (skálázási terv 4.6, 4.8, 4.9 · D63 · SK12, SK14); két
felismerés adta a döntés gerincét: **a „fa" két különböző kérdésre felel**, és **a horgony kérdése
azon múlik, hogy egy számból DÖNTÉS születik-e, vagy csak MEGJELENÍTÉS.**

#### 1. A FA ALAKJA

1. ⭐ **Egy építőkő: az összegző csomópont** — a két gyereke lenyomata, az alatta lévő elemek
   **darabszáma**, és egy rövid, rögzített sorrendű **összeg-lista** (egész számok); a lenyomat a
   darabot és az összeget is fedi. A levél és a belső csomópont más előtagot kap (a Merkle-fák
   ismert csapdája: a belső csomópont ne adhassa ki magát levélnek).
2. ⭐ **Két elrendezés, mert két természetű az adat:**
   - **a NAPLÓ-FA** — ami *történt*, csak hozzáfűzéssel: a szerző lánca, sorszám szerint (összeg
     nélkül). Az `elozo` már ma is hash-lánc, de azon „benne van-e" csak **végigjárással**
     bizonyítható (lineáris) — a fával logaritmikusan. Így a szerző bármely két eseménye, két
     külön szeletben is, összevethető: a kettős lánc két aláírt gyökere ellentmond egymásnak (D63);
   - **az ÁLLAPOT-FA** — ami *most igaz*, kulcs szerint, felülírhatóan: a szerző kiosztása
     (entitás → pont; a gyökér összege = a kiosztott összeg), később egy entitás tulajdonosai. ⚠️
     A napló-fa ide nem jó, mert a tudatpont átrendezhető: a „mennyi van most kiosztva" a
     legutolsó állapot, nem az események összege. Az elem helyét a **kulcs lenyomata** szabja
     meg — a fa alakja így nem függ az érkezés sorrendjétől (a `rendezettBemenet` leckéje).
3. ⭐ **Egy mező mindkettőre:** az esemény `lancGyoker`-e (a 3.1 óta lefoglalt) a szerző **addigi
   naplóját ÉS a kiosztását** köti el — a skálázási terv 4.9 „~80 bájtos csontváza". Aki a
   szerzőnek csak egyetlen eseményét tartja, logaritmikus bizonyítékkal ellenőrizheti a bemondott
   összeget (D42), a lánc többi része nélkül — ma ez hézagnál csak „nem ellenőrizhető" jelzés.
4. ⭐ **A csomópont most darabot és EGY összeget visz (a tudatpontot).** Az összeg-lista fa-típusonként
   bővíthető (a tömeges entitás szavazat-összesítése, 4.6). ⛔ Nem visz időt, nevet, szöveget, címet:
   minden mező minden bizonyíték minden lépésében utazik (6. szabály).
5. **A régi, `null` gyökerű események érvényesek maradnak** (mint a D72 régi szövegei); a
   lánc-ellenőrzés tőlük nem kér semmit, a szerző a következő eseményével kezd horgonyozni.

**A skála (a „végtelen" próbája):** egy esemény +~43 bájt (mérve: +41); egy bizonyíték log₂(n) lépés
(⚠️ mérve ~69 bájt/lépés, nem a becsült ~55 — 52. mérés: 10³-nál 0,7 KB, 10⁵-nél 1,2 KB, egy
tízmilliós entitásnál ~1,6 KB, egymilliárdnál ~2,0 KB); a szerző a folytatáshoz a napló-fa néhány csúcsát tárolja
(logaritmikus) és a saját kiosztását (a kerettel felülről korlátos); egy ellenőrző készülék csak a
saját szeleteiben szereplő szerzők legutóbbi gyökerét. **A koino mérete sehol nem jelenik meg.**

#### 2. KI HORGONYOZZA A GYÖKERET?

⭐⭐ **Aláírással csak a SZERZŐ horgonyoz, és csak a SAJÁT dolgait; minden más gyökér SZÁMÍTOTT,
nem kimondott** (mint a szerkesztési vagy általános egyezmény, D17):

- **a szerző lánca és kiosztása** — a szerző írja alá, a saját eseményében utazik;
- **a szelet halmaza (a csere)** — mindkét fél maga számolja, horgony nem kell;
- **egy entitás tulajdonosai és szavazatai (a DÖNTÉS)** — a szeletet tartó raj minden tagja
  ugyanazt számolja (4.6); a levelek aláírtak, az összegeket a fa köti; elhallgatni lehet, de azt
  a kimaradó veszi észre a saját aláírt eseményével;
- **a részfa össz-pontja (D76)** — a kérdező nem tartja a szeletet. ⭐ **Az össz-pont a NÉZETÉ,
  nem a DÖNTÉSÉ** (csak a pakli sorrendjét adja — SK1: a megtalálás rétege), ezért nem aláírt
  horgony kell hozzá, hanem **ellenőrizhetőség**: a válasz a fával jön, a kérdező néhány véletlen
  levelet a szerzők aláírt kiosztás-gyökerével vet össze (a felfújt összeg lebukik), és több
  válaszoló közül a **legnagyobb, szúrópróbán átment** választ fogadja el (az elhallgatót bármelyik
  becsületes legyőzi). A legrosszabb, amit egy hazug elér: egy kártya rossz helyen áll.

⛔ **Elvetve: a tartók vagy a tanúsítók aláírása mint horgony** — a tartó olcsó azonosság (az 1.
lépcső szándékosan az), a 11–12. mérés szerint *a szám árcédula, nem védelem*; és új eseménytípust,
bájtokat és egy új konszenzus-kérdést hozna („ki tartó?").

⏸️ **Az egyetlen hely, ahol a számított gyökér nem elég: a tartós mag** (azonosság-egyszeriség,
később a pénz) — ott senki nem tartja a teljes bemenetet, globális egyetértés kell (D17). A
horgonya a pénzzel együtt tervezendő (D66); a fa-kód ugyanez lesz.

#### 3. AZ SK14 LEZÁRVA

✅ **A lánc-gyökér az ESEMÉNYBEN lakik, nem a tartós magban** — mindenkinél annyi van belőle, ahány
szerző eseményét ténylegesen számolja, és a mag nem válik állandóan változóvá (D14: *„legyen minél
kisebb"*).

⏸️ **A pontos algoritmusok** (a napló-fa és a kulcs szerinti fa konkrét változata) a megvalósítás
részei — előbb mérés (bájt/esemény, bizonyíték-méret 10³-tól 10⁹-ig).

#### ⚠️ PONTOSÍTÁS (2026-09-27 este, az építés előtt — Claude javította a saját ígéretét)

Az 1/3. pont azt ígérte, hogy a bemondott összeg **egyetlen logaritmikus bizonyítékkal**
ellenőrizhető. ⛔ **Ez így csak félig igaz:** az összegző fa minden csomópontot ellenőrizhetővé tesz,
amelyik a bizonyíték ÚTJÁBA esik — de a szerző maga építi a fáját, és egy olyan részfába, amit senki
nem nyit ki, elrejthet egy **negatív levelet** (pl. −5000 egy nem létező entitáson): a gyökér összege
10 000 alatt marad, a valódi kiosztása 15 000. *(A Merkle-összegfák ismert gyengesége.)*

⭐ **A javítás olcsó, és kiállja a „végtelen" próbáját:** a kiosztás-fa **a kerettel felülről
korlátos** (legfeljebb 10 000 levél; jellemzően néhány tucat–néhány száz, azaz néhány KB) — tehát a
**teljes lista is lekérhető** és az aláírt gyökérrel összevethető. Negatív levél vagy eltérés a
szerző aláírt gyökere ellen **átadható bizonyíték**. Az ára a keret (konstans), nem a koino mérete.
A napló-fát ez nem érinti (ott nincs összeg, csak tagság). ⏸️ **Hogy ki és mikor kéri le a teljes
listát** (mindig · szúrópróbával · gyanúra), az a bemondott összeg ellenőrzésének lépésében Csaba
döntése lesz.

### D79. A TELJES KIOSZTÁS-LISTA ELLENŐRZÉSE: szúrópróbával (2026-09-27, Csaba)

> *„ez tetszik."* — Csaba (a három változat közül: mindig · gyanúra · szúrópróbával)

**Amiből jött:** a D78 pontosítása — a rejtett negatív levelet csak a kiosztás TELJES listája mutatja
meg. A kérdés: ki és mikor kérje le.

- ⛔ **Mindig** (minden új gyökérnél): túl drága — egy készülék, amelynek szeleteiben tízezer szerző
  szerepel, naponta tíz megabájtokat töltene csak ellenőrzésre (a lista a keret határán 829 KB, 52.).
- ⛔ **Gyanúra:** gyenge — a csaló épp úgy rejti el a negatív levelet, hogy semmi ne tűnjön gyanúsnak.

#### A DÖNTÉS: SZÚRÓPRÓBA

1. ⭐ **Minden ellenőrző kis eséllyel (kiinduló érték: 5%) lekéri a teljes listát, amikor egy szerző
   új kiosztás-gyökerével találkozik.** Mivel egy szerző eseményeit sokan tartják, a csalás lebukása
   szinte biztos (50 ellenőrzőnél ~92%, 200-nál gyakorlatilag 100%), és egy készülék terhe ~5%-a a
   „mindig" változatnak.
2. ⭐ **Lebukáskor a csaló aláírt gyökere és a lista együtt ÁTADHATÓ BIZONYÍTÉK** — a szerző
   pont-eseményei attól a gyökértől kezdve nem számítanak (mint a D42-nél, amikor a bemondás
   ellentmond a saját láncának).
3. ⭐ **Ha a szerző nem adja ki a listát: „nem ellenőrizhető" (D19)** — a pont számít, de jelzéssel,
   mint ma a hézagnál.
4. ⚠️ **Az 5% nem állapot-befolyásoló állandó** (D66) — a mérés után hangolható, és két készülék
   eltérő értékkel is ugyanazt az állapotot számolja (a bizonyíték mindenkinél ugyanazt jelenti).

### D80. AZ ELLENTMONDÁS BIZONYÍTÉKA: esemény, a csaló azonosság-szeletébe (2026-09-27, Csaba)

> *„egyet értek ezzel."* — Csaba

**Amiből jött:** a D79 szerint lebukáskor a csaló pont-eseményei nem számítanak — a **D17** szerint
viszont az állapotot minden gép maga számolja. Ha a bizonyíték csak annál van, aki megtalálta, az
egyik gép már kihagyja a csaló pontjait, a másik még nem: **a két gép másképp látja a koinot.** A
bizonyítéknak tehát oda kell jutnia, ahol a csaló pontjait számolják.

#### A DÖNTÉS

1. ⭐ **A bizonyíték egy ESEMÉNY** (`Ellentmondas`), és **a csaló azonosság-szeletébe kerül** (a
   horgonya: az alapítónál a `KoinoLetrehozas`, mindenki másnál a `Belepes`) — ugyanaz a minta,
   mint a meghívásé és a tanúsításé (`allitokRola`). Aki egy szerző pontjait számolja, az úgyis
   ránéz az azonosság-szeletére (tag-e?), tehát a bizonyítékot is ott találja.
2. ⭐ **A bizonyíték ÖNMAGÁT igazolja:** a csaló saját aláírt eseményei, a lánc-gyökerük előképe és
   egy logaritmikus bizonyíték. Nem kell hinni annak, aki beküldte — az aláírása csak azt mutatja,
   ki találta meg. ⛔ **A kapu ellenőrzi** (az egyetlen kapu, 3. szabály): hamis bizonyíték nem kerül
   a tárba.
3. ⭐ **Nem ítél, hanem determinisztikus szabály:** a szabály-réteg a csaló pont-eseményeit a
   bizonyított ponttól (a „vádpont") kezdve kihagyja — ugyanaz a lépés, mint a D42-nél, amikor két
   saját állítás ellentmond egymásnak. Minden gép, amelyik a bizonyítékot látja, ugyanazt számolja.
4. **A fajtái (az első kör — mind a kiosztásról, D79):** *bemondás* (a pont-esemény bemondott összege
   nem jön ki a saját aláírt előző állapotából) · *folytonosság* (a pont-esemény utáni helyes állapot
   nem az, amit a szerző következő eseménye aláírt) · *negatív levél* (az aláírt kiosztás-fában egy
   nem pozitív levél).

⏸️ **Ami nem ide tartozik (még):** a kettős lánc napló-alapú bizonyítéka. Az elágazás ma
szándékosan **nem büntet** (két offline készülék ártatlanul is elágaztat — `elagazasokFeloldasa`), tehát
a következménye más kérdés — Csaba döntése.

### D81. A BIZONYÍTÉK AZ ESEMÉNNYEL UTAZIK (2026-09-27, Csaba)

> *„elfogadom a javaslatodat"* — Csaba (a három változat közül: kérésre · az eseménnyel · külön darab)

**Amiből jött:** ha a bizonyítékot a szerzőtől KÉRÉSRE kapjuk, a csaló egyszerűen hallgathat — és a
D79/3 szerint a hallgatás „nem ellenőrizhető", a pont számít. A hallgatást büntetni sem lehet: egy
offline becsületes ember és egy hallgató csaló kívülről ugyanaz (D19). A külön darab ugyanezt a rést
hagyná nyitva (a szerző visszatarthatja).

#### A DÖNTÉS

1. ⭐ **Az esemény magával hozza a bizonyítékát** — a D42 elve: *„ahol a tudás elfogy, ott az esemény
   hozza a bizonyítékát"*. Aki az eseményt tartja, mindig ellenőrizni tudja — akkor is, ha a szerző
   eltűnt, és ehhez nem kell hálózati üzenet.
2. ⭐ **A megvalósítás (a pontos alak a megvalósításé — D78):** maga a `lancGyoker` lesz az előkép —
   a két gyökér összegzése (`{ naplo, kiosztas }`), nem a lenyomatuk (vagy `null`). Így **egy alak
   marad** (nincs új kötelező mező, a régi események érvényesek), és az előkép az ALÁÍRT tartalomban
   utazik — nem lehet leválasztani anélkül, hogy az esemény érvénytelenné válna. A pont-esemény
   ezen felül az adatában hozza az entitása régi értékének bizonyítékát (`adat.bizonyitek`).
3. ⭐⭐ **A haszna:** a szabály-réteg a hazug bemondást **hézagos láncnál is bizonyítottan** elveti
   (ma ott csak jelez), és a folytonosság minden szomszédos párra ellenőrizhető a szerző nélkül.
4. **Az ára (52. mérés):** egy pont-esemény ~450 bájt helyett ~1,2 KB (100 kiosztott entitásnál; a
   keret határán ~1,7 KB), a többi esemény +~110 bájt. ⚠️ Most a legolcsóbb: a telefon még a tiszta
   törés előtti programon fut.
5. **A D79 teljes listája kérésre marad** (ritka, 5%) — ott a hallgatás „nem ellenőrizhető".

### D82. A KETTŐS LÁNC: nem büntet — a bizonyíték a két ágat egy helyre hozza (2026-09-27, Csaba)

> *„igen."* — Csaba (a javasolt sorrendre és a kettős lánc kezelésére)

**Amiből jött:** az elágazás (a szerző két eseménye ugyanarról a sorszámról) ma szándékosan **nem
büntet**: a számítás minden sorszámon a kisebb azonosítójú eseményt választja (`elagazasokFeloldasa`),
mert két offline készülék ártatlanul is elágaztat. A szeletelt világban viszont a két ág könnyen
**külön készülékekre** kerül: az egyik gép csak az egyik ágat látja, a másik a másikat — és akkor a
„kisebb azonosító" választás nem működik, **a két gép másképp számol** (D17).

#### A DÖNTÉS

1. ⭐ **Az elágazás továbbra sem büntet** — nincs vádpont, a szerző többi pontja érintetlen.
2. ⭐ **A bizonyíték a két ágat egy helyre hozza:** egy `Ellentmondas` esemény (*elágazás* fajta) a két
   aláírt eseménnyel, a szerző azonosság-szeletébe (D80) — és **a kapu a bizonyítékban hordozott
   eseményeket is beveszi** (ugyanazon a kapun át). Így minden gép, amelyik a bizonyítékot látja,
   MINDKÉT ágat látja, és a meglévő választás (a kisebb azonosító) **mindenhol ugyanaz**. A csaló nem
   mutathat két arcot. ⚠️ *(Építés közben: az első változat csak a vesztes ágat hagyta ki — de akinél
   csak a vesztes volt meg, a nyertest nem ismerte, és a villa előtti állapotot számolta. Próba mérte.)*
3. **A keretet ez nem veszélyezteti:** a szabály-réteg a kiválasztott eseményekből számolt összegre is
   ráteszi a keret-ellenőrzést.
4. ⏸️ **A napló-alapú észlelés** (amikor a két ág eseményei KÜLÖNBÖZŐ sorszámon találkoznak) a szerző
   napló-bizonyítékát kívánja — kérésre, tehát a **D pillér** (kérelmezés) után.

**A sorrend (Csaba, ugyanitt):** ① a folytonosság (és a helyben látható ellentmondások) AUTOMATIKUS
észlelése és bejelentése → ② a D79 szúrópróba és a napló-alapú észlelés a D pillér után.

### D83. A KISZOLGÁLÁS ÉS A SZIGORÚ (b) IDŐZÍTÉSE (2026-10-01, Csaba)

> *„alap esetben, csak azt osztják meg, amire tudatpontot rendeltek. Akár készülékenként is
> beállíthatják […] A kérelmező oldaláról, pedig elsőnek azoktól kell megpróbálni beszerezni az
> entitást, akinek van rajta tudatpontja."* — és: *„rendben, csak dokumentáld, hogy tudjuk, hogy ez
> nem a végleges megoldás."* — Csaba

#### A DÖNTÉS

1. ⭐ **A KISZOLGÁLÁS (a D75/3 pontosítása):** egy készülék **alapból csak azt adja tovább, amire
   tudatpontot tett**, és — az ajánlás szerint — **a saját eseményeit mindig** (különben egy szavazata
   ki sem jutna a készülékéről). Beállíthatja, hogy azt is kiszolgálja, amit csak megnézett.
2. ⭐ **A beállítás KÉSZÜLÉKENKÉNT él** (a PC-n „mindent, ami megvan", a telefonon „csak a
   tudatpontosat") — helyi beállítás, nem esemény, nem terjed.
3. ⭐ **Aki kér, először azoktól próbálja, akiknek tudatpontjuk van rajta** (a D76 kérelméhez): náluk a
   legfrissebb, mert a tudatpontos szeletek a bulin maguktól frissülnek.
4. ⛔⛔ **A SZIGORÚ (b) — hogy a bulin a készülék csak a vállalt szeleteit cserélje — a D pillér (a
   kérelmezés) és az E (az identitás a szeletelt világban) UTÁN kapcsol.** Addig a bulin minden szelet
   mozog (a nem vállaltak az átmeneti tárba). ⚠️ **EZ KÖZTES ÁLLAPOT, NEM A VÉGLEGES MEGOLDÁS:** a
   szerkezet és a szabály a B-ben elkészül és próbával mérve (bekapcsolva is), de amíg a szigorú (b) ki
   van kapcsolva, a készülék terhe NEM a saját érdeklődésével arányos — mindent tárol, mint ma (a
   „végtelen" próbáját ez a szakasz NEM állja ki). Az ok: előtte az új készülékek indulása (nincs mit
   tartaniuk, kérni még nem tudnak) és a tagság ellenőrzése (a meghívó azonosság-szeletét senki nem
   tartaná) elakadna. A D72 „nem köztes állapot" mondatától ez tudatos eltérés.
   ⛔⛔ **VISSZAVONVA (D84/3, 2026-10-01): nincs köztes állapot.** *(És az 1. pont korlátja csak a
   törzsre vonatkozik — D84/1.)*

### D84. NINCS KÖZTES ÁLLAPOT — és a kiszolgálás korlátja csak a törzsé (2026-10-01, Csaba)

> *„[a D83/1 korlátja] ez csak a body-ra igaz."* · *„a meta adatok, amik megmutatják, hogy mi kinél
> található, azt több helyen kell tárolni, és biztosítani, hogy az egész hálózat tudja, vagy tudja
> azt, hogy ki tudhatja."* · *„igen, abban egyeztünk meg, hogy lessz átmeneti mególdás, de most már
> meggondóltam magam, mert csak bezavarna. szóval mindent, próbáljunk meg készre csinálni, és ha ezért
> fel kell rugnunk, az eredti fejlesztési sorrendet, akkor rugjuk fel, és foglalkozzunk azzal, ami
> alapja valaminek, amivel haladnánk."* — Csaba

**Amiből jött:** a B tervezésekor (átnézés, 2026-10-01) kiderült, hogy a D83/1 szó szerint olvasva
(„alapból csak a tudatpontosat adja tovább") maga kapcsolná be a szigorú (b)-t: egy szelet csak a
pont-tartóitól mozdulna, és amit a kötéseim közül senki nem tart, az hozzám soha nem érne el — a D83/4
pedig közben azt mondta, hogy addig „minden szelet mozog". A kettő kétféleképpen volt olvasható.

#### A DÖNTÉS

1. ⭐ **A D83/1 KORLÁTJA CSAK A TÖRZSRE (body) VONATKOZIK** — a szöveg-darabra (D72) és a fájlokra:
   azt alapból csak a vállaló (a tudatpont-tartó) szolgálja ki, készülékenként „mindent" is
   beállítható (D83/2). Az ESEMÉNYEKET (a metaadatot) kiszolgálja, akinél megvannak. Ez a D75/3
   („mindent kiszolgál, a törzs kivételével") megerősítése.
2. ⭐⭐ **A „MI KINÉL VAN" METAADATA TÖBB HELYEN ÉL**, és a hálózat vagy tudja, vagy ki tudja
   számolni, ki tudhatja. Ennek a terve a skálázási tervben áll — 4.2 (a címjegyzék az entitáson,
   Csaba ajánlása, név nélkül — SK2) és 5.2–5.3 (a kereső-réteg: elosztva, replikálva; a
   hash-elhelyezés épp azt adja, hogy bárki kiszámolja, ki tudhatja) —, de az alappillérek között
   eddig NEM szerepelt; ⭐ mostantól pillér: [`alappillerek.md`](alappillerek.md) **G**. Ma csak egy
   HELYI, nem terjedő szelet-címjegyzék van (`tarsak.js`, a `hozd` használja). Az alakja nyitott.
3. ⛔⛔ **A D83/4 KÖZTES ÁLLAPOTA VISSZAVONVA:** nincs átmeneti megoldás („csak bezavarna"). Minden darab
   a VÉGLEGES alakjában épül; ha ehhez a sorrendet fel kell rúgni, felrúgjuk — az jön előbb, ami
   alapja annak, amivel haladnánk. A szigorú (b) tehát nem egy köztes viselkedés utáni kapcsoló, hanem
   a B végleges alakja, és ami az előfeltétele (a címjegyzék — G, a kérelmezés — D, az identitás a
   szeletelt világban — E), az ELÉ kerül. ⚠️ A program addig a MAI módon cserél: ez nem új köztes
   állapot, hanem a mai, amit a sorrend végén leváltunk — új, ideiglenes viselkedést (köztes
   alapértéket, „a nem vállalt az átmenetibe" útvonalat) nem építünk. Az új sorrend:
   [`alappillerek.md`](alappillerek.md) 4.

### D85. A SZERKESZTÉSI ÉS ÁLTALÁNOS JAVASLAT ÉS EGYEZMÉNY: ugyanolyan entitás, mint a gondolat (2026-10-02, Csaba)

> *„a szavazás feltételét, kiegészíthetjük úgy, hogy nem csak az érintett gondolaton, kell hogy legyen
> tudatpontja, hanem a javaslaton is, amire szavazni akar. így a javaslat is több helyen lessz
> tudatpontossan tárólva."* · *„»aki a gondolatot tartja, a javaslatait is tartja« nem akarok ilyen
> szabályt."* · *„az egyezménynek is, ugyan olyan entitásnak kéne lennie, mint a többi entitásnak."* ·
> *„gondolnunk kell, a töredék javaslatokra, is ami akkór jön létre, ha több gondolatot is érint egy
> javaslat, és ezért több gondolat gyermekeként, is meg kell jelennie."* — Csaba

**Amiből jött:** az adatkezelés rétegenkénti átbeszélése (2026-10-02). A szerkesztési vagy általános javaslat a SZÁMÍTÁSBAN entitás
(cím, szöveg, szülő = az első érintett, saját tudatpont, D14), a TÁROLÁSBAN viszont két szeletben élt:
a létrehozása és a szavazatai az első érintett szeletében (`muveletek.js`: „a szeletnek egyetlen gazdája
lehet"), a rá tett pont és az állásfoglalás a saját azonosítója alatt. A szerkesztési vagy általános egyezmény nem volt entitás (a
döntés kiszámolt mezője). A töredékek (a 2026-09-07 óta számított RÉSZEK) csak az első érintett alatt
jelentek meg. A szigorú (b) alatt ebből az lett volna, hogy a második érintett tartói nem látják, hogy
róluk döntenek, és a szerkesztési javaslat élete elszakad a döntéstől. A prototípus mindhármat entitásként kezeli
(`backend/models/`: `Javaslat`, `Egyezmeny`, a töredékek `toredekCsoportId`-val).

#### A DÖNTÉS

1. ⭐ **A szerkesztési vagy általános javaslat a SAJÁT szeletében él, mindenestül** (létrehozás, szavazatok, a rá tett pontok,
   állásfoglalások), ahogy egy gondolat. A `Szavazat` esemény marad (nem entitás, nincs pontja), csak a
   szerkesztési vagy általános javaslat szeletébe kerül, mert arról szól.
2. ⭐ **A szavazati jog: a szavazás pillanatában pont az érintett gondolaton ÉS a szerkesztési vagy általános javaslaton** (töredéknél:
   a töredékén). Így minden szavazó tudatponttal tartja a szerkesztési vagy általános javaslatot (D3), külön vállalási szabály nélkül.
   Következmények: a javaslattevő lépése *létrehozás → pont a szerkesztési vagy általános javaslatra → támogató szavazat*, egy
   lépésben (ma a pont a szavazat UTÁN jön); a részvételi arány nevezője MARAD az érintett aktív
   tulajdonosai (különben a részvétel mindig 100% lenne); a jog a leadáskor dől el, ahogy ma.
3. ⭐ **A döntés bemenete bejelentésként minden érintett szeletébe is bekerül** (a szerkesztési vagy általános javaslat létrehozása és a
   szavazatok), a gyerek-bejelentés mintájára — mert a gondolat NEM szavazó tartóinak is ki kell tudniuk
   számolni, megváltozik-e a gondolatuk (D17). ⛔ Ez nem az elvetett „aki a gondolatot tartja, a
   javaslatait is tartja" szabály: a szerkesztési vagy általános javaslat saját élete (a rá tett pontok, az állásfoglalások, az
   egyezmény-fázis) csak a szerkesztési vagy általános javaslat szeletében van.
4. ⭐ **A szerkesztési vagy általános egyezmény entitás — ugyanaz az entitás, mint a szerkesztési vagy általános javaslat, új fázisban:** ugyanaz az azonosító, a
   pontjai rajta maradnak (így a születésekor nem felejtődik el, D14), szülője az első érintett. A
   prototípus tárhely-szabályából a törlés magától így alakul: a törölt gondolat gyerekei — köztük a
   szerkesztési vagy általános egyezmény — a nagyszülőhöz kerülnek fel. Kaphat pontot, vonatkozhat rá szerkesztési javaslat (D8: a hatály a
   tudatpontot követi).
5. ⭐ **Töredékek:** több érintettnél érintettenként egy SZÁMÍTOTT entitás, levezetett azonosítóval (mint a
   különvált ág), mindegyik a SAJÁT érintettje gyereke — ez jelenik meg minden érintett gondolat alatt, és
   erre kerül a pont. Egy érintettnél nincs töredék. A csoport maga a szerkesztési javaslat; elfogadás után az a
   szerkesztési egyezmény. A döntés változatlan (2026-09-07): töredékenként a saját küszöbök, közös lezárás, ÉS.
6. ⭐ **Az ÉS-szabály a szeletelt világban:** a többi érintett nevezője (a pont-eseményeik a lezárásig)
   bejelentésként a szerkesztési javaslat szeletébe is bekerül — a terhe a döntés méretével arányos, nem a koinoéval.

⏸️ **A megépítéskor eldöntendő:** a beadó kezdő pontjának szétosztása a töredékek között (a prototípusban
mindegyikre legalább 1) · a csomag-javaslat (a prototípusban a létrehozó választ tárhelyet; a P2P-ben még
nincs). **Helye a sorban:** a B-ben, a szigorú (b) bekapcsolása (B/3) előtt.

#### PONTOSÍTÁS A KÓDBÓL (2026-10-02 este, Csaba döntései — T1–T3)

- ⭐ **T1 (a D85/5 helyett):** több érintettnél a CSOPORTNAK NINCS saját entitása — a töredékek az
  entitások, és elfogadáskor MINDEGYIK a saját gondolata alatt lép egyezmény-fázisba (mint egy
  érintettnél maga a szerkesztési javaslat). *Miért:* a szavazók a töredékekre tesznek pontot, így a csoport-entitás
  pont nélkül születne, és a D14 azonnal elfelejtené a szerkesztési egyezményt. A csoport döntése (az ÉS) számított
  marad, a szerkesztési javaslat azonosítója alatt. ⚠️ Eltérés a prototípustól: ott egy egyezmény-dokumentum született
  a tárhelyen.
- ⭐ **T2 (a D85/2 kiegészítése): a szavazat maga hozza a szavazati jog bizonyítékát** (a D81 mintája):
  a szavazó kiosztás-fájából rövid bizonyíték, hogy a szavazás pillanatában pontja volt az érintett
  gondolaton és a szerkesztési vagy általános javaslaton (töredékén); a kapu ellenőrzi. *Miért:* különben a szerkesztési vagy általános javaslat pontjai a
  döntés bemenetévé válnának, és a gondolat nem szavazó tartóinak tartaniuk kellene őket.
- ⭐ **T3 (a D85/6 helyett — Csaba, 2026-10-03: „1. igen 2. (a2)”):** a közös lezárás és az ÉS miatt a G1
  sorsához a G2-es rész MINDEN bemenete kell (a G2 tulajdonosai és küszöbei a lezárásig) — a G1 nem szavazó
  tartóinak is. **Az (a) a VÉGLEGES irány** (a valódi adat jut el, mindenki maga számol — D17; a terhe a
  döntés méretével arányos), **a (b) NEM cél**: egy összegzés teljességéért (hogy egy tulajdonos sem maradt
  ki) senki nem kezeskedhet — szerző nincs, a tartó olcsó azonosság (D78/14), a szúrópróbához maga az adat
  kellene. **A forma: (a2) — DÖNTÉSI CSOMAG:** a lezárás után a javaslattevő (minden érintetten pontja van,
  tehát minden érintett szeletét tartja) kiad egy eseményt a döntés bemenetének aláírt másolataival (a
  szavazatok és minden érintett pont- és küszöb-eseménye a lezárásig); a csomag minden érintett szeletébe
  bejelentődik, a benne lévő események ugyanazon a kapun mennek be (3. szabály). Ha egy csomagból hiányzik
  valami, egy másik teljesebb csomag pótolja — a számítás az unión fut; nagy döntésnél a csomag több
  eseményre darabolható. A lezárásig a másik rész állása a csak-G1-tartónál „nem ismert” (D19). ⚠️ Az
  építés előtt mérés: a csomag mérete a résztvevők számával (55. mérés). *(Az (a1) — a csere maga számol
  határidőt — elvetve: összekötné a csere réteget a döntés-számítással.)*
  ⭐ **A CSOMAG ÚTJA (Csaba, 2026-10-03: „legyen a (B)”):** a „minden érintett szeletébe” erősítés volt (55.
  mérés: a kis gondolat tartóira a nagy teljes bemenete, egy pont árán, ismételhetően). Ezért: **(1)** a
  csomag a rész TÖREDÉKÉNEK szeletébe kerül (`entitas` = a töredék azonosítója), nem a gondolatéba — a rész
  szavazói (pontjuk van a töredéken, D85/2) a cserével magától kapják; **(2)** a gondolat nem szavazó tartója
  csak akkor kéri el a töredék szeletét, ha a gondolata SAJÁT része valamikor igent mondott — ha egyszer sem,
  az ÉS miatt a gondolat nem változhatott (ezt a saját adatából tudja), csak a szerkesztési javaslat címkéje „nem ismert”
  nála (D19); **(3)** minden csomag csak azt hozza, ami a cél-szeletből hiányzik (a nagy gondolat tartói nem
  kapják vissza a saját adatukat). Az elkérést a készülék a kiszámolt állapotából indítja (mint a `hozd`-ot) —
  a csere réteg nem számol döntést. ⭐ **Az előfeltétele (2026-10-03, a (B) építése közben):** a javaslattevő
  jogosultságát a szabály-réteg a láncából olvasta — a csak-G1-tartónál hézagos láncból, ami a G2-es pontot
  „nincs”-nek látta; ezért **a szerkesztési javaslat is hozza a jogának bizonyítékát** (érintettenként, a T2 mintája; a
  kapu ellenőrzi, a lánc-gyökeres szerkesztési javaslatnál csak ez dönt) — ára érintettenként +0,5–1,2 KB (56. mérés).
  ⭐ **A megépült csomag (2026-10-03):** `DontesiCsomag` esemény, `entitas` = a cél töredéke, `adat` =
  `{ javaslat, cel, esemenyek: [a javaslat, …ami a cél szeletéből hiányzik] }`; a kapu a tartalmát is
  ellenőrzi (minden belső esemény ugyanazon a próbán, csak a döntés bemenete, a cél saját eseménye nem;
  egy hamis az egészet elveti); a számítás a bemenetébe bontja, nem a tárba (különben a G1-tartó a G2
  szeletének egy darabját hirdetné); a `csomag` parancs és az őrjárat adja ki, ismételhetően, darabolva.
  ⚠️ **A részvételhez kötött két rész a B/1-ben és a B/3-ban jön** (az alappillérek VÉGLEGES SORA): a döntés
  ISMERETE (egy rész csak akkor ismert, ha a szeletét vállalom vagy csomag hozta — különben „nem ismert”, és
  a végrehajtás nem fut; mérve: csomag nélkül a csak-G1-nézet ELFOGADVA-t számolt ott, ahol a teljes tudás
  ELVETVE-t), és a töredék-szelet részvételi szabálya (a saját rész valamikori igenje).
- **A megépítés állása:** D85/4 (az egyezmény-fázis a kártyán) ✅ `cbb6f19` · a töredékek mint entitások,
  a pakli töredék-kártyája, a szavazás töredék → csoport fordítása, a javaslattevő lépése (létrehozás →
  pont → szavazat a művelet-rétegben; a pont a prototípus szerint oszlik: mindegyikre legalább 1, a
  maradék körbe) ✅ `ee624d6` · **a szavazati jog** (pont az érintetten ÉS a szerkesztési vagy általános javaslaton / a töredékén, a
  leadás pillanatában; a nevező változatlan) ✅ a számításban (`javaslatSzamitas.js`), és a `szavaz`
  magától 1 pontot tesz a szerkesztési vagy általános javaslatra, ha még nincs rajta ✅ · **a különválás csak a gondolatokat osztja
  szét** (a prototípus `kulonvalasService.js`-e szerint) — az elfogadott szerkesztési egyezmény a főágon marad ✅ ·
  **a T2 bizonyítéka** ✅ — a szavazat a lánc-gyökere mellé részenként két bizonyítékot hoz a saját
  kiosztás-fájából (az érintettre és a javaslat-entitásra); a kapu ellenőrzi (`szavazatOnbizonyitasa`),
  a számítás lánc-gyökeres szavazatnál CSAK ebből dönt a jogról (a régi szavazatnál a pont-eseményekből);
  ára +0,9–2,4 KB szavazatonként (54. mérés) · **a szelet-kulcsok és a bejelentés (D85/1, /3)** ✅ — a
  `Javaslat` a saját szeletében (`entitas` üres), a `Szavazat` a szerkesztési vagy általános javaslatéban; egy eseményből olvasható,
  hova jelentjük be (`esemeny.js`: `bejelentesHelyei` — a születés a szülőnél, a szerkesztési vagy általános javaslat minden
  érintettnél, a lánc-gyökeres szavazat a bizonyítéka kulcsainál, legfeljebb 64); a tár mutatója listát
  tart (`mutato.json` 3. változat), a csere halmaza és a fogadó szűrője ebből dolgozik; ⚠️ a szelet-kérés
  (`hozd`) kiszolgálója eddig csak a szelet saját eseményeit küldte — mostantól a csere halmazát (a
  viselkedési próba mérte); az egy entitásos kivitel (`kivisz <azonosító>`) ugyanígy · ⏸️ T3.

### D86. A TARTÓS TÁR HATÁRA (2026-10-02, Csaba)

**Amiből jött:** a D75/1 „a saját eseményeim szeleteit" is tartósnak mondta, de a pont-rendezésem maga is
esemény az entitás szeletében — szó szerint a visszavett pontú szelet soha nem kerülne át az átmeneti
tárba, holott ugyanez a pont kimondja, hogy átkerül.

#### A DÖNTÉS

1. ⭐ **A tartós tár: a tudatpontos szeleteim és a saját azonosság-szeletem.** (A D85 óta a megszavazott
   szerkesztési vagy általános javaslat is tudatpontos szelet.)
2. ⭐ **A máshová írt saját eseményeimet mindig megtartom és kiszolgálom — ESEMÉNYKÉNT, nem az egész
   szeletet** (a D83/1 szövege). Ilyen: a visszavett pontú entitás régi eseményei, a meghívás /
   felhatalmazás / tanúsítás (a MÁSIK azonosság-szeletében), az ellentmondás-bejelentés.
3. A meghívott azonosság-szeletéről (tartsa-e a meghívó) az **E** dönt.

✅ **Eldőlt (D90, 2026-10-03):** a gyökér (a legfelső szintű születések listája) nem vállalás, hanem a G dolga;
a koino születését mindenki tartja.

### D87. A KÉRELEM ÚTJA: a törzs és a kérdező (2026-10-02, Csaba)

> *„szerintem nem kell titkólni, hogy ki mit néz meg, de lehet hogy ezt mások máshogy gondólják. szóval
> ha nem bonyolít túlságossan, akkor a közvetítő ne tudja, de ha ez komplikált, akkor tudhatja."* — Csaba

**Amiből jött:** a D76 szerint a kérelem továbbadható, és a válasz ugyanazon az úton jön vissza — az első
betöltésnél a törzzsel együtt. A törzs így átment volna a továbbítón, és a D84/1 szerint a törzset alapból
csak a vállaló adja ki.

#### A DÖNTÉS

1. ⭐ **A törzs a kérelem útján jön vissza** (a NAT miatt a közvetlen út nem nyitható meg bármikor). **A
   továbbító átengedi, de nem tartja meg, és nem szolgálja ki** — a terhe a darabkorláton belül marad, a
   D84/1 áll.
2. ⭐ **A közvetítő ne tudja, ki a kérdező** (Csaba feltétele: ha nem bonyolult — nem az): a kérelem NEM
   hordozza a kérdező címét; a válasz lépésenként megy vissza (minden közvetítő csak azt jegyzi meg a D76
   azonosítójához, kitől kapta); és az **ugrás-számláló kezdőértéke véletlen** — különben az első közvetítő
   a teljes kezdőértékből tudná, hogy a szomszédja maga a kérdező. Azt, hogy MIT kérnek, a közvetítő
   látja (Csaba: ezt nem kell titkolni). ⚠️ Ha a megépítéskor mégis bonyolultnak bizonyul, a közvetítő
   tudhatja — ez Csaba kimondott tartaléka.
3. A közvetlen kérés egy vállalóhoz (a G címjegyzékéből) a vállalónak elárulja a kérdezőt — ő nem
   közvetítő, hanem a válaszoló.

### D88. A NÉV A PROFILBAN: sózott lenyomat, a név törölhető darab (2026-10-02, Csaba)

**Amiből jött:** a D28 terve szerint a nevet és a települést egy `Profil` esemény hordozza, és egy üres
Profil „leveszi". Ez csak a SZÁMÍTOTT állapotból veszi le: a régi esemény bájtjai minden tartónál
megmaradnak (eseményt nem törlünk) — ez a D6 szövegével ütközött („a láncra csak kriptográfiai
bizonyíték kerül").

#### A DÖNTÉS

1. ⭐ **A D72 mintája:** a `Profil` esemény csak a profil-darab **sózott** lenyomatát hordozza (só nélkül
   egy név kitalálható lenne); a darab (név, település, só) a fájl-tárban él.
2. ⭐ **A törlés:** a darabot senki nem szolgálja ki tovább, és eldobható; az esemény marad, de semmit nem
   árul el. Az utolsó Profil számít, mint eddig (D28/3).

### D89. KI OLVASHATJA EGY KOINO TARTALMÁT: titkosított csere, zárt vagy nyílt koino (2026-10-02, Csaba)

**Amiből jött:** az adatkezelés átnézése (2026-10-02) két rést talált. A csere titkosítatlan — az úton
(szolgáltató, nyilvános wifi) minden olvasható —, és a társat nem kérdezi meg, tag-e: csak a koino
azonosítóját veti össze (`vonal.js`, a `NYITAS` után), az pedig minden esemény `koino` mezőjében benne
van, tehát aki egyszer látott egy eseményt, bármelyik tag készülékéről letöltheti az egész koinot.

#### A DÖNTÉS

1. ⭐ **A csere titkosított.** Két kötött társ a tábla-kulcsuk X25519 párjából közös titkot számol, küldés
   nélkül; az első találkozásnál (még nincs kötés) egy egyszer használatos kulcsot cserélnek a nyitáskor.
2. ⭐ **A koino a létrehozásakor megmondja, zárt-e vagy nyílt** (koino-paraméter a `KoinoLetrehozas`-ban,
   mint a D28 belépési adatai). A **zárt** koino tartalmát a készülék csak tagnak adja ki: a társ a
   kézfogásban bizonyítja a tagságát (aláír a saját kulcsával, és megmutatja a meghívási láncát) — ez az
   **E** pillérre épül (a P2P-ben a „nem tag" és a „még nem láttam a bizonyítékát" ugyanaz, D19).
3. A tagok egymás közti láthatósága **nem változik**: a titkosítás és a zártság a KÍVÜLÁLLÓK ellen véd.

⚠️ **A G-re is hat:** egy zárt koino címjegyzéke nem kerülhet nyilvános helyre (pl. a BitTorrent-DHT-re)
úgy, hogy kívülálló kiolvashassa belőle, kik a koino résztvevői.

#### PONTOSÍTÁS AZ ÉPÍTÉS ELŐTT (2026-10-03, Csaba: „minden javaslatodat elfogadom”)

1. ⭐ **Egyszeri kulcs minden kapcsolatnál** (az 1. pont „küldés nélkül” alakja helyett): a kézfogásban
   mindkét fél egy csak erre a munkára szóló X25519 kulcsot küld, a közös titok az egyszeri ÉS az állandó
   (tábla-) kulcsokból jön. *Miért:* csak az állandókból számolt titoknál egy később ellopott készülék
   kulcsa minden korábban rögzített forgalmat visszamenőleg kinyitna; az egyszeri kulcsot a munka végén
   eldobjuk. A tábla-kulcs a második lépésben már titkosítva utazik (a passzív figyelő nem követheti a
   készüléket hálózatról hálózatra).
2. **Az első találkozás:** a társ kulcsát elfogadjuk, és a kötés megjegyzi (mint az SSH); később más kulcs
   ugyanott = „más felelt” (a D71 ellenőrzése a kézfogásba költözik). A legelső kapcsolatot egy aktív
   közbeékelődő elolvashatja, eseményt hamisítani nem tud. **A személyhez kötés az E-vel jön** a zárt
   koinoknál: a tag a személyes kulcsával aláírja a kézfogást.
3. **A kézi út fájlja nyílt marad** (te adod oda, akinek akarod); a jelszavas fájlt az E-vel együtt nézzük.
4. **Az új koino alapból ZÁRT** — a nyílthoz ki kell mondani (`koino "név" nyilt`). ⛔ **D131 (2026-11-28): minden koino zárt —
   a nyílt lehetőség megszűnik** (Csaba: „hadjuk el a nyitottat”; a megépítés a ⑤b terep után).
5. **A mező nélküli (régi) koino zártnak számít** (a biztonságosabb).
6. **A létrehozáskor dől el, nem változtatható**; ha egyszer kell, az egy közösségi döntés a koinoról
   (külön téma).
7. *(A beszélgetésből:)* a **helyi felfedezés** a koino azonosítóját nem kiáltja ki nyíltan, hanem egy
   rejtett jelet, amit csak az ismer fel, aki tudja az azonosítót.

⚠️ **Amit kimondunk:** a zártság betartatása az E-vel jön (a végleges sor ⑥) — addig a mező ott van, de nem
tilt; az úton ülő elől viszont a ②-től minden rejtve van. Ami továbbra is látszik: hogy két cím beszél,
mikor és nagyjából mennyit, és a kopogás (kb. 60 bájt, véletlen azonosítóval). A tárolt adat titkosítása a
lemezen nem része a ②-nek.

#### A MEGÉPÍTÉS (2026-10-03) — és amit a mérés megváltoztatott

- ⭐ **A kézfogás formája az 57. mérésből:** a külön, JSON-os kézfogás 692 B lett volna munkánként (egy gépen
  belüli „nincs újdonság” csere 484 B) — ezért **(1)** egy 33 bájtos bináris csomag irányonként (`[jel][egyszeri
  X25519 kulcs]`), **(2)** a hitelesítés a már titkosított `CIMEK`-ben: a tábla-kulcs aláírója aláírja a
  kézfogás átiratát (a kulcs-származtatás HKDF, a csomag AES-256-GCM, irányonként külön kulcs, számláló-nonce).
  A kézfogás munkánként EGY (a csere és a randevú ugyanazon a védett résen); minden csomag titkosítva megy, a
  nyugta is. ⚠️ Az egyszeri kulcs nem a kopogásban utazik: a kapu „cím:port” szerint könyvel, a mobil NAT portot
  vált, a kopogás ismétlődik — ott törékeny volna.
- **Az ár (57. mérés, valódi forgalom):** „nincs újdonság” 750 → 1156 B (+406 B: kézfogás 66 B, csomagonként
  ~18 B, az aláírás ~196 B; terepen várhatóan +24–34%), egy eltérés +14,6%, egy 200 KB-os fájl +3,7%. ⚠️ A
  becslésem (+15–25%) a „nincs újdonság” cserére alacsony volt.
- **Az őr a rétegben:** minden munka-függvény védett résen dolgozik (ha nyers foglalatot kap, kezet fog) —
  nyílt csere nincs; a kézfogás nélküli társsal megnevezett hibával áll le („nem fogott kezet”). A társ
  tábla-kulcsa CSAK érvényes aláírással számít (különben nincs kötés belőle). A kapu a titkosított csomagot
  adatnak látja (a FOGLALT-szabály ezen múlik).
- **A felfedezés** a koino rejtett jelét kiáltja (a koino azonosítója és a futás jele, lenyomatolva).
- **A zárt/nyílt mező** a `KoinoLetrehozas`-ban (`zart`), alapból zárt, a mező nélküli régi koino is zárt, a
  kapu csak igaz/hamisat enged; `koino "név" [leírás] nyilt`; az állapot fejléce kimondja.

### D90. A GYÖKÉR ÉS A KOINO SZÜLETÉSE (2026-10-03, Csaba: „legyen a (B)”)

**Amiből jött:** a ③ (B/1 — a vállalás) előtt: a gyökérre nem lehet pontot tenni (nem gondolat, hanem a
legfelső szintű gondolatok képzeletbeli szülője — nincs eseménye, nincs entitása), ezért a vállalásból nem
jön ki, ki tartja a legfelső szintű gondolatok SZÜLETÉSÉNEK LISTÁJÁT (a gyökér bejelentés-listáját). A
legfelső szintű gondolatokat magukat a pont-tartóik tartják (a szeletükben a saját születésük is benne van);
a lista ahhoz kell, hogy valaki felülről böngészhesse a koinot (pl. egy új tag).

#### A DÖNTÉS

1. ⭐ **A gyökér NEM vállalás, hanem a MEGTALÁLÁS dolga (B):** a legfelső szintű születések listáját a **G**
   (a címjegyzék / a kereső-réteg) osztja szét lenyomat szerinti darabokban, több helyen — bárki kiszámolja,
   kitől kérdezze; egy készülék a gyökérből csak egy korlátos darabot tart (a „mindent” beállítású, D83/2,
   tarthatja az egészet). *Miért:* az (A) („aki legfelső szintű gondolatot tart, a teljes listát is”) terhe a
   koino méretével nőne (a „végtelen” ellen); és *ami dönt, ne kívánjon élő lekérdezést — csak a megtalálás
   kívánhat*: a gyökér semmiről nem dönt.
2. **A koino születését (`KoinoLetrehozas`) mindenki tartja** — egyetlen esemény (név, alapítók, zárt/nyílt),
   nélküle a program el sem indul a koinoval, és nem nő a koino méretével. *(Claude ajánlása; Csaba a
   gyökér-kérdéssel együtt kapta, külön nem vitatta — visszafordítható.)*

### D91. A CÍMJEGYZÉK (G): A FA ÉS A RAJ, A HASH-ELHELYEZÉS CSAK KÉT HELYEN (2026-10-03, Csaba: „1. igen 2. igen”)

**Amiből jött:** a G átvizsgálása ([`g_cimjegyzek_atvizsgalas.md`](g_cimjegyzek_atvizsgalas.md)) — egy valódi
DHT-művelet ~50 kérdés ≈ 5–10 KB (mérve), tehát a szeletenkénti, gyakori hirdetés napi több tíz MB volna.

#### A DÖNTÉS

1. ⭐ **A „mi kinél van” fő útja a FA és a RAJ** (a skálázási terv 4.2, Csaba 2026-09-02-i ötlete): aki egy szeletet
   vállal, valakitől kapta — ismer legalább egy tartót; a tartók a szelet cseréjekor egymás készülék-azonosítóját
   (tábla-aláíró, név nélkül) és utolsó címét átadják, a szülő tartói a gyerekek tartóit is ismerik — a böngészés a
   fa bejárása. Mind a titkosított cserén belül (a zárt koino semmit nem tesz nyilvános helyre), a terhe a saját
   vállalással arányos.
2. ⭐ **A hash-elhelyezés CSAK két helyen:** a **gyökér darabjai** (D90) és a **közvetlen keresés azonosító alapján**
   (gyorsító, elhagyható). **A közege most a BitTorrent-DHT, vakított témával** (C3: a téma a koino azonosítójával
   sózott lenyomat — kívülálló nem tudja kiszámolni; cserélhetően és elhagyhatóan, mint a hirdetőtábla); a **belső
   hash-DHT / a középút (C2 / C4) az E után** kerül újra elő, ha a Sybil-veszély ott valósnak bizonyul.

⚠️ **Előbb a mérés:** az 58. (a BEP 5 a valódi DHT-n — hirdetés, keresés, és hogy MEDDIG őrzi a háló a hirdetést) és
az 59. (a raj kialakulása, szimuláció).

#### D91/3 — KI HIRDET, MILYEN ÜTEMBEN (2026-10-03, Csaba: „igen, jó lessz így”)

Az 58. mérés után: a háló a hirdetést 30–60 perc alatt elfelejti, egy téma 20 percenként ismételve ~0,65 MB/nap.

1. ⭐ **Minden készülék a saját GYÖKÉR-DARABJÁT hirdeti** — egy téma, ~20 percenként (`HIRDETES_KOZ`), az őrjárat
   a háttérben (a kört nem tartja fel: egy bejelentés 7–17 mp). A darab mélysége a legfelső szintű gondolatok
   számából jön (`gyokerMelysege`: egy darabba ~256 jusson — kis koinoban 0, és kettőzésenként +1, tehát egy darab
   mérete nem nő a koinoval); a kereső ugyanabból számol, és a szomszédos mélységet is megpróbálja (a becslés két
   gépen eltérhet).
2. ⭐ **A szeletenkénti hirdetés csak KÉSZÜLÉKENKÉNTI beállítással** (`cimjegyzek hirdetes <n>` → `cimjegyzek.json`,
   helyi, nem esemény; **alapból 0**, legfeljebb 50): egy PC, amelyiknek nem számít a forgalom, néhány vállalt
   szeletét (a legtöbb pontosat elöl) hirdetheti; egy telefonon 100 szelet ~65 MB/nap volna. ⛔ Csak vállalt szelet
   (a megnézett soha — D75/3).
3. ⭐ **Keresni bárki kereshet, igény szerint** (~3 KB): a `hozd`, ha a raj nem ismer tartót, a DHT-n keres (a
   hirdetők a raj után, az induló címek előtt kerülnek sorra); kézzel: `cimjegyzek keres <az>` / `gyoker [darab]`.

⚠️ A cím NÉV NÉLKÜLI jelölt (D6, 3. szabály): a hamis cím elérhetetlenséget okoz, nem hamisítást — a csere kapuja
dönt. ⚠️ A port a kapu külső portja (ha a tükör megmérte), különben a helyi — NAT mögött ez csak jelölt, mint a raj
címei. ✅ **Megépült (2026-10-03):** `cimjegyzek.js` (`gyokerMelysege`, `hirdetendoTemak`), `koino.js` (az őrjárat
hirdetése, a `cimjegyzek` parancs, a `hozd` tartaléka); próbák: `cimjegyzekProba.js` és a parancssor (hamis DHT-n,
két készülékkel — a beállítás nélkül nem hirdet szeletet, más koinoból nem található, a `hozd` cím nélkül elhoz).

### D92. A KÉRELMEZÉS ÚTJA ÉS ALAKJA (D): a kopogtatás a fő út, a továbbadás kiegészítő (2026-10-03, Csaba: „minden javaslatodat elfogadom”)

**Amiből jött:** a D átvizsgálása ([`d_kerelmezes_atvizsgalas.md`](d_kerelmezes_atvizsgalas.md)) és a 60. mérés
(szimuláció): a kötés-hálón való elárasztás nagy koinoban szinte semmit nem ad (K = 3, 70% élő mellett a kérelem
alig terjed; 2 ugrás után semmi többet), a közvetlen elérés a fogadóképesek arányán áll (nélkülük 0,1%), a döntő
pedig a rés nyitása a tartóhoz — a kopogtatással T = 3 tartónál 20% → 76% (ha a NAT-párok fele fúrható).

#### A DÖNTÉS

1. ⭐ **Az út (K1) — három, egyszerre indítva:** (a) **közvetlenül** a G-ből ismert tartóhoz, ha a kötésem vagy
   fogadóképes; (b) ⭐ **KOPOGTATÁS** — a kérő a BEP 5-tel bejelenti a címét a tartó kopogtató témáján
   (`H(koino ‖ „kopogtató” ‖ a tartó tábla-aláírója)`, vakítva, mint a D91 témái); minden készülék ~20 percenként
   ránéz a sajátjára, és a következő buliban a kérők felé is kopog; a rés után a kérés közvetlen (a tartó a
   válaszoló — D87/3); (c) **továbbadás a kötés-hálón**, 2–3 ugrásig. ⚠️ Ez a D76/4 és a D87 hangsúlyát
   megfordítja: a továbbadás kiegészítő út (a közösségi és a kis koinokban számít). ⚠️ A kopogtatás csak olyan
   tartóhoz megy, akinek a tábla-aláíróját ismerem (a raj-jegyzék); és aki ismeri a koinot és a tartó aláíróját, az
   látja, hány cím kopogtat nála (azt nem, hogy mit kér).
2. ⭐ **A közvetítő tartása (K2):** a kérelmet és a választ csak a memóriájában őrzi, időkorláttal (két ablak) és
   darabkorláttal; nem kerül a tárba, nem szolgálja ki — ez a D87/1 „nem tartja meg” értelmezése.
3. ⭐ **Az ugrás-számláló (K3) — a Freenet mintája:** a kérő 3-at küld; aki 3-at kap, fele eséllyel csökkenti —
   így az első továbbító nem tudja, hogy a szomszédja maga a kérdező-e (a D87/2 „véletlen kezdőérték” alakja).
4. ⭐ **A fejléc és a törzs (K4):** a fejléc = a létrehozó esemény (cím, típus, szülő) + az össz-pont; a szelet
   eseményei bárkitől jöhetnek (D84/1); a törzs = a szöveg-darab (D72) és a fájlok — csak a vállalótól.
5. ⭐ **Az össz-pont (K5) felfelé összegződik:** minden szelet tartója a saját pontokból és a gyerekek bemondott
   össz-pontjából számol, a válasz a részletezést is hozza, és a kérő súlyozott szúrópróbával ellenőriz (a szerzők
   aláírt eseményeivel). ⚠️ Előbb a mérés (62.: a bizonyíték mérete k mintánál, és az összegzés terhe).
6. ⭐ **A kérdés alakja (K6):** nézet-független alapkérdések — *fejlécek* (X gyerekei össz-pont szerint, legfeljebb
   n, és ha a válaszoló tartja, a legjobb ág d szintig), *szelet* (X eseményei), *törzs* (X szöveg-darabja,
   fájljai); a pakli első betöltése (D76/2) ezekből áll össze, és a síkidom, a térkép később ugyanezt használja.

### D93. AZ IDENTITÁS A SZELETELT VILÁGBAN (E): a tag számít, a bizonyíték a tagnál utazik (2026-10-03, Csaba: „minden javaslatodat elfogadom”)

**Amiből jött:** az E átvizsgálása ([`e_identitas_atvizsgalas.md`](e_identitas_atvizsgalas.md)) és a 63. mérés: a
meghívási lánc természetes növekedésnél logaritmikus (egymillió tagnál ~13 lépés, ~16 KB), lánc-szerű növekedésnél
lineáris; és egy régi rés: a szabály-réteg nem kérdezett tagságot (bárki kulcsot generálhatott és szavazhatott).

#### A DÖNTÉS

1. ⭐ **A döntésben csak az ELLENŐRZÖTT TAG számít (E1):** a pont, a szerkesztési vagy általános javaslat, a szavazat (és az állásfoglalás) csak
   akkor, ha a szerző tagsága a számítás bemenetéből bizonyítható; a nem ellenőrizhető szerző eseménye nem számít, de
   nem tűnik el — kimondjuk (`nemEllenorizhetok`, D19), és amint a bizonyíték megérkezik, számít. ⚠️ A döntési
   csomagnak (D85 T3) ezért a résztvevők tagsági bizonyítékát is hoznia kell (mérendő — 64.).
2. ⭐ **A TAGSÁGI CSOMAG (E2):** aki taggá válik, egy aláírt csomagot tesz a SAJÁT azonosság-szeletébe a lánca
   eseményeinek másolatával az alapítóig (a D85 T3 mintája: a kapu ellenőrzi, a számítás a bemenetébe bontja). A
   legrövidebb lánc számít; a mélység-korlát **D = 64** (D59 — a „végtelent” őrzi: a bizonyíték felülről korlátos); egy
   rövidebb láncú meghívás után új csomag váltja a régit. *(Elvetve: a koino-szintű tagsági gyökér — a tartós maggal
   és a pénzzel jön, D66; az ősönkénti kérelem — sok kör.)*
3. ⭐ **A ZÁRT KOINO A KÉZFOGÁSBAN (E3):** a társ a SZEMÉLYES kulcsával is aláírja a kézfogás átiratát és megnevezi a
   horgonyát; ha nálunk még nem ellenőrzött, a tagsági csomagját is elküldi. Aki nem tag (vagy nem ellenőrizhető),
   annak a zárt koinoból csak a koino születése és a SAJÁT azonosság-szelete jár. Nyílt koinoban nincs ilyen kapu.
4. ⭐ **A 2. LÉPCSŐ BIZONYÍTÉKA (E4):** ugyanaz a csomag-forma, a tanúsítások és a felhatalmazások láncával — csak a 2.
   lépcsősnél; előbb a mérés.
5. ⭐ **A PROFIL (E5):** a koino a létrehozásakor megmondja a kötelező mezőit (`KoinoLetrehozas.profil`); a `Profil`
   esemény az azonosság-szeletben a darab sózott lenyomatát hordozza (D88), a darab a fájl-tárban; ⭐ a meghívás
   megnevezi a profil lenyomatát (a meghívó ezzel tanúsítja a nevet — D28/2); ahol a koino mezőket vár, ott a meghívás
   csak ezzel érvényes.
6. ⭐ **A KONTRASZT-JELZÉS (E6):** a felhatalmazók számolják, a tanúsítottak azonosság-szeletéből és a láncuk
   összegzéséből (a lánc-gyökér darabszáma), kérésre, gyorsítótárral; a jelzés nem dönt (D46). A B/3 után válik élessé;
   az E-ben a bemenete készül el.

#### MEGÉPÜLT (2026-10-04): mind a hat pont (a 4. a D94 alakjában)

- **Az 1.:** a szabály-réteg (`szabalyok.js`, `TAGSAG_KELL`) a pontot, a szerkesztési vagy általános javaslatot, a szavazatot, az állásfoglalást ÉS
  az érték javaslatot csak tagtól számolja — ⚠️ az érték javaslat a döntés pontosítása: a küszöb a érték javaslatok mediánja,
  tehát a kulcs-gyártó azzal is döntést mozdítana. A nem tag eseménye a külön `tagsagFuggoben` listába kerül (az okával;
  nem a `nemEllenorizhetok`-be, mert az a lánc hézagáé) — és ⭐ akkor is függőben van, ha a szerző biztosan nem tag (pl.
  belépett, de még senki nem hívta meg): P2P-n a „nem tag” és a „még nem láttam a meghívását” ugyanaz. A döntési csomag a
  résztvevők tagsági láncát is viszi (a csomag első darabjában). A parancssor kimondja (`pont`, `szavaz`: „Nem vagy
  (ellenőrzött) tag”; az állapot: a függőben lévő események).
- **A 2.:** `tagsag.js` (a legrövidebb lánc, körbiztosan, D = 64) — ugyanazt használja az `identitas.js` és a szabály-réteg;
  a `TagsagiCsomag` a saját azonosság-szeletbe (a kapu ellenőrzi), a `tagsag` parancs és az őrjárat adja ki.
- **Az 5.:** `koino "név" profil=nev,telepules` · `profil nev=... telepules=...` (a darab sózva a fájl-tárba, az esemény
  csak a lenyomatot) · a `meghiv` a meghívott legutóbbi profil-lenyomatát teszi a meghívásba, és ha a koino vár profilt,
  nélküle nem megy (megnevezi, mit kérj).
- **A 3.:** a tábla-kulcs a nyitásba került; a kapu (`koino.js`: `tarsKapuja`) a tábla-kulcshoz megjegyzett személyből
  dönt, és ha nem ismeri a társat, a `CIMEK`-ben kér — a bizonyítás (a személyes aláírás az átiratra a koinoval, a
  horgony, a tagsági csomag) egy `TAGSAG` körben jön, a kérelemnél `KELL` → `TAGSAG`. ⚠️ A pontosítások (alappillérek,
  elágazás 57–60): a személyt csak az ismeretlen társtól kérjük (a 64. mérés: különben minden csere ~30%-kal drágulna);
  a nem tag a MI azonosság-szeletünket is megkapja; ahol a koino születése ismeretlen, nincs kapu; a korlát a fájlokra
  és a címekre is vonatkozik. ⛔ Protokoll-törés: a régi program a nyitásban nem küld tábla-kulcsot, és a kérésre nem
  felel — a telefont frissíteni kell.
- **A 4.:** a 65. mérés után a D94 váltja (szúrópróba).
- **A 6.:** az identitás-állítás (`Meghivas`, `Felhatalmazas`, `FelhatalmazasVisszavonasa`, `Tanusitas`, `Bemutatkozas`) a
  szerző SAJÁT azonosság-szeletébe is bejelentődik (`bejelentesHelyei`), és a jelzés (`jelzesek.js`) a szeletekből számol:
  „kiről állított?” egy szelet, a tanúsítottak önálló élete az ő szeleteikből (+ a lánc összegzése: legalább hány eseménye
  van), és ami nincs meg, azt megnevezi (`hianyzoSzeletek`). A `jelzes [horgony]` parancs kérésre számol (a két tárból), és
  a hiányzó szeletekhez a `hozd` parancsot mondja. *(Alappillérek, elágazás 63.)* ⏸️ Az automatikus elhozás a B/3-mal.

### D94. A 2. LÉPCSŐ IGAZOLÁSA SZÚRÓPRÓBÁVAL (az E4 — a D93/4 helyett; 2026-10-04, Csaba: „Az (A)-t választom.”)

**Amiből jött:** a 65. mérés. A D93/4 („ugyanaz a csomag-forma, a tanúsítások és a felhatalmazások láncával”) azon a
feltevésen állt, hogy a 2. lépcső bizonyítéka a tagsági lánchoz hasonlóan kicsi. Nem az: a tagság lánca egy szülős (a
legrövidebb választható), a 2. lépcsőé minden lépcsőn 3 tanúsítás és tanúsítónként N felhatalmazás — a teljes
bizonyíték az ős-háló zárványa, és közel LINEÁRISAN nő (egymillió 2. lépcsősnél ~59 000 ember, ~290 MB; lánc-szerű
növekedésnél a 2. lépcsősök 45%-a). A lehetőségek: [`e_identitas_atvizsgalas.md`](e_identitas_atvizsgalas.md) 6.

#### A DÖNTÉS

⭐ **Szúrópróba.** A 2. lépcső igazolása: a HELYI rész teljesen (X 3 tanúsítása, és mindhárom tanúsító bemondott N
felhatalmazása — aláírva, különböző emberektől, a D61 szabályaival), és k = 8 VÉLETLEN ÚT az alapító körig: minden
lépésen az aktuális ember 3 tanúsítása, egy véletlen tanúsítója és annak N felhatalmazása, majd egy véletlen
felhatalmazója a következő ember (2N + 6 esemény lépésenként). Az utakat az ELLENŐRZŐ választja (kriptográfiai
véletlen), és a lépések eseményeit maga olvassa (a táraiból, és ami nincs meg, azt a D kérelmével kéri) — nem a
bizonyító számolja ki előre (egy előre rögzített utat addig sorsolhatna, amíg el nem kerüli a zsákutcákat). Ár:
egymillió 2. lépcsősnél ~0,9–2,2 MB, személyenként egyszer, **logaritmikus**. A teljesen hamis szerkezet mindig elbukik;
a részben hamis 8 úttal ~96%-kal; a maradékot a kontraszt-jelzés és a visszacsatolás fogja (D56).

#### A MEGVALÓSÍTÁS (Claude, a D94 keretén belül)

1. **Az út célja:** az alapító tanúsító, vagy egy már igazolt (gyorsítótárban lévő) 2. lépcsős — ami egyszer bizonyított,
   arra az út nem megy újra (a gyorsítótár itt is a lényeg).
2. **A kör és a mélység:** az út nem léphet a saját útjára (aki a saját ellenőrzése közben kerül elő, az ezen az ágon nem
   bizonyít — ugyanaz, mint a teljes ellenőrzésben); a mélység-korlát 64 (D59).
3. **A keret:** ha a teljes zárvány egy munka-keretbe belefér (alapból 1000 esemény-olvasás — nagyjából annyi, mint 8 út
   egymillió 2. lépcsősnél), a teljes ellenőrzés fut, és az ítélet pontos; különben a szúrópróba. A keret helyi mennyiség
   (mennyit olvastam), nem a koino mérete — a kis koino ugyanazt a kódot futtatja. *(Alappillérek, elágazás 61.)*
4. **A hiány nem vád** (D19): ha egy út hiányzó eseménybe ütközik, az ítélet „nem ellenőrizhető”, és megnevezi, mi hiányzik.
5. **Egy szabály, egy helyen:** a teljes ellenőrzés és a szúrópróba ugyanazokat a helyi szabályokat hívja
   (`identitas.js`: `allitasHelyben`, `tanusitoFelhatalmazoi`).
6. ⭐ **Csak aláírt bemondások** (alappillérek, elágazás 62): a 2. lépcsős a saját szeletébe bemondja a tanúsításait
   (`LepcsoBemondas`, tanúsítónként egy, csak érvényes — `muveletek.js`: `lepcsoBemondasKiadasa`; az őrjárat és a `tagsag`
   parancs adja ki), a tanúsító a felhatalmazásait (D47 — és csak ellenőrzött 2. lépcsős felhatalmazót); a szúrópróba
   csak ezeket követi, és minden bemondott tételt megkövetel.

✅ **MEGÉPÜLT (2026-10-04).** ⚠️ Útközben egy régi hiba: a kézi tanúsítás (`allitokRola`) 2026-09 eleje óta nem vitte
át a felhatalmazás-bemondást, így egy nem alapító tanúsító tanúsítása soha nem számított — javítva, próba őrzi.

### D95. A SZIGORÚ (b) ALAKJA (B/3): két fokú vállalás, a tagsági csomag és a saját események a cserében, a gyökér darabjai (2026-10-05, Csaba: „igen, elfogadom a javaslataidat”)

**Amiből jött:** a B/3 átvizsgálása ([`b3_szigoru_atvizsgalas.md`](b3_szigoru_atvizsgalas.md)) és a 66. mérés: a szigorú (b)
teljes vállalással egymillió tagnál a 95%-nál ~37 000 eseményt és ~36 000 szerző tagsági bizonyítékát (~570 MB) kívánja,
és ez ~√N szerint nő (a népszerű entitás és a D93/1); a két fokú vállalás konstans (~2 400 esemény a 95%-nál).

#### A DÖNTÉS

1. ⭐ **B1 — KÉT FOKÚ VÁLLALÁS (a skálázási terv 4.6):** a KIS szeletet (a küszöb alatt — kiindulásnak 1000 esemény, helyi
   mennyiség) a pont-tartó egészében tartja; a NAGY szeletből a születést, a saját eseményeit, a szelet összegző gyökerét és
   mintákat (a minták szerzőinek tagságával). A teljes nagy szeletet az önkéntes tartja (a „mindent” beállítás, D83/2). A
   nagy szelet döntéseit a pont-tartó az ellenőrzött összegzésből számolja; a gyökér és a minták a cserében érkeznek és
   tárolva maradnak (a döntés pillanatában nincs élő lekérdezés). Ha senki nem tartja egészében: „nem ellenőrizhető” (D19).
2. ⭐ **B2 — A TAGSÁGI CSOMAG A CSERÉBEN, KÍSÉRŐKÉNT:** a szelet cseréje után akinek a tagságát nem tudom, annak a csomagját
   a társtól kérem; a vállalt szeletek kísérőjeként a tartós tárba kerül. Szerzőnként egyszer.
3. ⭐ **B3 — CSAK KÜLDŐ RÉSZVÉTEL:** ahol saját eseményem van, de a szeletet nem vállalom, a cserében csak a sajátjaimat
   küldöm, onnan semmit nem kérek és nem veszek át.
4. ⭐ **B4 — A GYÖKÉR DARABJAI A CSERÉBEN:** egy darab kulcsa a mélység és a darab lenyomata, a halmaza a gyökérhez
   bejelentett születések közül a darabba esők; a készülék a darabjában ±1 mélységen is részt vesz.

A megépítés sorrendje: az átvizsgálás 6. pontja (előbb a két fokú vállalás — előtte mérés —, aztán a B2–B3, a B4, a
bekapcsolás).

#### ✅ MEGÉPÜLT — a B1 (2026-10-05)

A 67. mérés után (a lezárási összegzés ~60–70 KB döntésenként, logaritmikus): **(a)** a lezárási összegzés és a szúrópróbája
(`lezarasiOsszegzes.js` — a végső számok, a küszöbök, a lezárás, és három fa: a beszámított szavazatok, a lezáráskori aktív
tulajdonosok, az érték javaslatok érték szerint; a medián helye mindig a minták közt; az elhallgatott szavazat a szavazó
panaszából kiderül) · **(b)** az összegzés eseményként (`LezarasiOsszegzes`, a szerkesztési vagy általános javaslat szeletébe, az érintetthez
bejelentve; a kapu az alakját ellenőrzi), és a döntés-számítás: a nagy szeletű rész az ellenőrzött összegzésből, a többi a
közös lezáráshoz igazítva · **(c)** a két fok (`ketFok.js`: 1000 esemény fölött összegzett, vissza 800 alatt; az
azonosság-szelet és a koino születése mindig teljes; a „mindent” beállítás — `kiszolgalas mindent` — mindent egészében
tart) és a helyi jegyzék (`osszegzesek.json`) · **(d)** a csere (`vonal.js` — `osz`/`kul` a CIMEK-ben, két kör:
`OSSZEGZESEK`, `OSSZEGZESMINTAKEREK`, `OSSZEGZESMINTAK`; a szerepek: `osszegzoTartas.js`): az összegző tartó a nagy
szeletet nem egyezteti halmazként, a teljes tartótól a gyökeret (a D92/5 részfa-fája) és az azóta lezárt döntések
összegzéseit kéri, MAGA sorsol mintát, ellenőriz, és tárol; az össz-pont a tárolt gyökérből (`osszegzett` bemondás); a
saját eseményei a csak küldő úton mennek (a B3 magja). Az őrjárat a nagy szelet teljes tartójaként kiadja az összegzéseket
(`osszegzes` parancs kézzel). ⚠️ A minták szerzőinek tagsága ma csak a kapu emlékéből ismert (a többi „nem ellenőrizhető”);
a teljeset a B2 hozza. ⚠️ A nagy szelet már meglévő eseményei a tartós tárban maradnak — a tár tömörítése a bekapcsolással
jön (a visszavett vállalással együtt).

#### ✅ MEGÉPÜLT — a B2 (2026-10-05)

A csere végén egy új kör (`vonal.js`, 6. lépés): `TAGSAGKEREK` (mindkét fél egyszerre: akiknek a tagságát nem tudja) →
`TAGSAGCSOMAGOK` (a kért szerzők legutóbbi tagsági csomagja; ha nincs, a tagsági lánc, amennyit a válaszoló bizonyítani tud
— így az alapító és a csomag nélküli tag is); ha egyik fél sem kérdez, a második üzenet elmarad. A kérdés forrása
(`tagsagKisero.js`): az újonnan kapott döntési események szerzői, akiknek a tagsága a tárból nem bizonyítható, és a FÜGGŐK
helyi jegyzéke (`tagsagfuggo.json` — legfeljebb 256 szerző, 6 óra, 30 kérdezés). Ha függő kérdés van, a NYITÁS egy jelet
visz (`tk`), és a kör egyező szeleteknél is lemegy. A fogadás csak a kért szerzők csomagját és a lánc-típusú eseményeket
veszi át, ugyanazon a kapun. A tagság forrása a tár (a szerző saját eseményei a mutatóból, a láncának bejárása) — a terhe
a lánc mélységével arányos. A B1 mintáinak szerzői is innen (ha nem derül ki: „nem ellenőrizhető”, és a függők közé
kerülnek). A kézi út párja: a `kivisz <entitás>` a döntési események szerzőinek tagsági kísérőit is viszi. ⚠️ A `hozd` és a
kérelem (az átmeneti tárba) még nem kér kísérőt — az átmeneti nézetben a nem ismert szerző pontja „függőben”. ⭐ Az ára
(a csere-mérés, 1000 eseményes tár, a körrel és nélküle): egy eltérő cserén **+0,3 KB** (5,9 → 6,2 KB), a „nincs újdonság”
csere változatlan (694 B — a kör csak függő kérdésnél megy le).

#### ✅ MEGÉPÜLT — a B3 (2026-10-05)

A csak küldő út (a B1-ben a nagy szeletekre épült) most minden szeletre él, amit nem egyeztetek halmazként — ahol saját
eseményem van, de a szeletet nem vállalom (a meghívás a meghívott szeletében, a tanúsítás, az ellentmondás-bejelentés, a
visszavont pontom), vagy csak összegezve tartom (`osszegzoTartas.js` `sajatKuldo`). ⭐ A KÉZBESÍTÉS: a fogadó (aki a szeletet
egészében tartja) a hiányzókat kéri, és megmondja, mi van már meg (`megvan`); amit egy tartó átvett vagy tudott, azt
többé nem ajánlom fel (`kezbesites.json`, helyi) — így a felajánlás csak az új eseményeimre utazik, a „nincs újdonság”
csere nem drágul. A felajánlás a `KULDES_ELETTARTAM`-nál (14 nap) frissebb eseményekre megy (a régebbi a kérelem útján
elérhető). A zárt koino nem tagjának is megy — de csak a neki megengedett szeletekben (a saját azonosság-szeletében: így
jut el hozzá a meghívása). A `vallalas` parancs kimondja, hány saját esemény vár kézbesítésre. ⚠️ Egy tartó elég (a tartók
egymás közt egyeztetnek; a saját eseményemet én is megtartom és kiszolgálom — D86/2).

#### ✅ MEGÉPÜLT — a B4 (2026-10-06)

A gyökér darabonként cserélődik (`cimjegyzek.js`, `szeletEgyeztetes.js`, `vonal.js`). Egy darab KULCSA a vonalon egy
felismerhető, 43 jeles szöveg (34 nulla, `g`, a mélység és a darab hexában, két nulla) — bárki visszafejti, és a halmazát
a saját tárából kiszámolja (a gyökérhez bejelentett születések közül a darabba esők); esemény-azonosító nem lehet ilyen.
A készülék a saját darabjában (a tábla-aláírója szerint) a mélysége −1, 0, +1 szintjén vesz részt. A MÉLYSÉG a saját
darabjából becsült (`gyokerMelysegBecslese`: minden mélységen a darabomban ismert születések × 2^mélység, ezek maximuma —
a szigorú (b) alatt senki nem látja az egész gyökeret; a próba szerint a saját darabból ugyanazt adja, mint a teljes
tudásból), és EGY FORRÁS a cserének és a DHT-hirdetésnek. ⭐ A darabok NEM a nyitó lenyomatban mennek (különben két
különböző darabú készülék lenyomata soha nem egyezne): a NYITÁS egy tömör jelet visz (`gyd` — a mélység és a darabok
11 jeles lenyomata), a társ a tábla-aláíróból és a mélységből ugyanazokat a kulcsokat számolja, és csak a legsekélyebb
KÖZÖS darab egyeztetődik, ha eltér (a darabok egymásba ágyazottak). Ha csak nem közös darab tér el, a csere az első szint
nélkül véget ér. A teljes gyökér, ha darabonként megy, egészében nem cserélődik. A saját legfelső szintű születésem a
csak küldő úton a darab-kulcsa alatt is felajánlódik (ha nem a saját darabomba esik). A zárt koino nem tagjánál a közös
darab is kimarad (a részvételi lépés kimondja). ⭐ Az ára: egy „nincs újdonság” cserén +76–100 B (1146 → 1222–1246 B; az
első tömörítetlen alak +136–178 B volt). ⚠️ A parancssor-próbája a bekapcsolással jön (ma a születés a saját szeletével is
eljut mindenkihez).

### D96. A KOINO SZÜLETÉSE ÉS AZ ALAPÍTÓ AZONOSSÁG-SZELETE (2026-10-06, Csaba: „rendben, elfogadom a javaslatodat”)

**Amiből jött:** a B3 próbáinak írásakor derült ki (a B/3 átvizsgálás B5 kérdése): az alapító horgonya maga a
`KoinoLetrehozas`, tehát az alapító azonosság-szelete UGYANAZ, mint a koino születésének szelete. A D93/6 óta az
identitás-állítás a szerző azonosság-szeletébe is bejelentődik — így az alapító minden meghívása, felhatalmazása és
tanúsítása oda kerül, amit a D90/2 szerint mindenki tart.

#### A DÖNTÉS

**A koino születését mindenki tartja — az ESEMÉNYT; a szeletét (a bejelentésekkel) csak aki az alapító azonosságát
vállalja** (az alapító maga, és aki a jelzést kéri — mint bárki más azonosság-szeleténél). Az esemény úgyis minden
tagsági láncban és csomagban benne van, és soha nem változik. Ha később koino-szintű paraméter-események lesznek, azok
külön szeletbe menjenek. A kód a bekapcsolásnál változik (a részvétel a vállalásból: a koino születésének szeletében
csak az alapító vesz részt).

### D97. A BEKAPCSOLÁS KÉT KÉRDÉSE: a közös halmaz és a raj a körben (2026-10-08, Csaba: „elfogadom a javaslataidat”)

**Amiből jött:** a bekapcsolás átvizsgálása ([`bekapcsolas_atvizsgalas.md`](bekapcsolas_atvizsgalas.md)) és a 68. mérés: ha a
részvétel a saját vállalásból jön, és két készülék mást vállal, a nyitó lenyomatuk soha nem egyezik — a „nincs újdonság”
csere 6–300 KB a 702 B helyett; és az őrjárat a raj tartóival nem cserél (véletlen társsal ~n²/S közös szelet).

#### A DÖNTÉS

1. ⭐ **K1 — A KÖZÖS HALMAZ (A):** az első találkozáskor mindkét fél elküldi a részvételi halmazát rövid ujjlenyomatokként
   (szeletenként 6 bájt); a társ tábla-aláírója alatt megjegyezzük. Utána csak a változatok utaznak, és ha mindkettő
   stimmel, a nyitó lenyomat a pontos metszeten fut; ha a halmaz változott, csak a változás megy.
2. ⭐ **K2 — A RAJ A KÖR CÉLJAI KÖZT (A):** körönként néhány (kiindulásnak 2) raj-társ — akik a legtöbb vállalt szeletemet
   tartják, forgatva —, az utolsó ismert címükön, NAT mögött a kopogtatással. A kötés-háló marad az elérhetőségé.

A sorrend: a közös halmaz → a részvétel a vállalásból (a D96-tal) → a raj a körben (előtte szimuláció) → a többi.

#### ✅ MEGÉPÜLT — a közös halmaz (2026-10-08)

`csere/kozosHalmaz.js` (az ujjlenyomat: 6 bájt, 8 jel; a változat: 11 jel; a napló a legutóbbi 64 változással; a változás
kiszámolása és alkalmazása változat-ellenőrzéssel; a metszet szűrője) + `vonal.js`: a NYITÁS a saját halmazom változatát
viszi (`pv`); a CÍMEK a jelet (`kz` = állapot : amit a társ halmazából ismerek : a közös lenyomat 11 jeles eleje — `k` a
metszetet ki tudom számolni, `s` csere kell, `x` a zárt koino kapuja korlátoz). Ha mindkettő `k`, a két közös lenyomatot
vetjük össze; ha valamelyik `s`, a HALMAZ (a változás, vagy a teljes lista; a fogadó a változatot ellenőrzi) és a KOZOS
üzenet jön; hiba vagy `x` esetén a régi menet. A „minden” részvétel (null) változat nélkül megy — a mai mód változatlan.
`fajlTar.js` `halmazTarolo` (`halmazok.json`: a saját naplóm és a társak halmazai, legfeljebb 64 társ). ⭐ Mérve (a 68.
mérés kiegészítése): az első találkozás 2,9 / 7,0 / 28,3 KB 50 / 200 / 1000 vállalt szeletnél, utána a „nincs újdonság”
1,3 KB (a 6–300 KB helyett). ⚠️ A `koino.js` részvételi halmaza még „minden” — a bekapcsolás tölti ki.

#### ✅ MEGÉPÜLT — a részvétel a vállalásból (2026-10-08)

**A szigorú (b) élesítve** (`koino.js` `reszvetelHalmazom`): az „alap” készülék csak abban vesz részt, amit vállal — a
pozitív pontú szeleteiben (a szerkesztési és általános javaslatok és a töredékek is), az azonosság-szeletében; a koino születésének szeletében csak
az alapító (D96); az összegzett nagy szeletben nem; a töredék-részvétel (D85 T3) a szerkesztési javaslatok állapotából, a tár
eseményszáma szerint gyorsítótárazva. A „mindent” beállítás (D83/2) a mai módban cserél. A nyitó lenyomat a közös
halmazon fut (D97/1). ⭐ **A koino születése mint ESEMÉNY** (D96): egy virtuális kulcs (`KOINO_SZULETES_KULCS`) mindenki
részvételében, amelynek halmaza egyedül a `KoinoLetrehozas` — mindenkihez eljut, a zárt koino nem tagjához is, az alapító
állításai nem. **A zárt koino korlátozott útja** a megengedett szeleteket a saját vállalásától függetlenül egyezteti (a
nem tag azonosság-szeletét a tag nem vállalja — a belépéshez épp ez kell). **A saját tagság a kísérőkből:** aki
meghívást kapott, de a saját láncát nem tudja bizonyítani, magát is kérdezi (a meghívója összerakja). A `vallalas`
kimondja a részvételt. ⚠️ A parancssor-próbák alapból „mindent” módban futnak (a környezetből — `KOINO_KISZOLGALAS`); a
szigorú esetek külön próbák (az „alap” készülék csak a vállalt gondolatot kapja; a B2 a cserében).

#### ✅ MEGÉPÜLT — a raj a körben (2026-10-09, a 69. mérés után)

`csere/rajKor.js` + az őrjárat: a szigorú (b) alatt körönként `RAJ_KOR_TARSAK` = 2 raj-társ (a raj-jegyzékből, D91) — ⭐
előbb a VÁLTOZOTT szeleteim tartói (ahol újat kaptam, vagy magam írtam: a tartók sorban, változásonként mindegyik egyszer),
aztán a FORGATÁS (a vállalt szeleteimen körben, szeletenként a tartók sorban). ⚠️ **A K2/A választási szabályát a mérés
felülírta:** az átfedés szerinti választás („aki a legtöbb szeletemet tartja”) szeletenként mindig ugyanazt a tartót adta,
a tartók gráfja szétesett — a változások 4–6%-a 120 kör után sem ért el minden tartóhoz; a „változott előre” R = 2-vel
medián 1, 99%-ban 9 kör alatt mindenhová eljut (2000 készüléken; 5000-en ugyanígy). A kör célszáma a vállalással nem nő.
⚠️ NAT mögött a raj-társ közvetlenül nem mindig érhető el (a kopogtatás a függő kérelmeké) — a buli-ablakban a két fél
egymást is választhatja; a mérése terepen.

#### ✅ MEGÉPÜLT — a bekapcsolás többi része (2026-10-09)

**A törzs korlátja** (D84/1): a fájl-randevúban a szöveg-darabot és a fájlokat alapból csak a VÁLLALT entitásaimra
szolgálom ki (`fajlIgeny.js` `vallaltLenyomatok`, `koino.js` `fajlResz`); a „mindent” beállítás mindent kiad. **A kérelem az
átmenetiből** (D75/3): a szelet-kérelmet a két tárból szolgálom ki (`kerelemKiszolgalo.szelet`), és a szelet döntési
eseményeinek szerzőihez a tagsági kísérőket is küldöm (a nem tagnak nem). **A visszavett vállalás és a tár tömörítése**
(D75/1, D73): a tartós tár ritka újraírása (`fajlTar.js` `ujrairas`, csak az író — `iro.js` `tomorites`; a többi folyamat a
generáció-jelből újraépíti a mutatóját), a kivett események az átmeneti tárba kerülnek; marad a saját minden eseményem,
a koino születése, a részvételem szeletei és bejelentései, a vállalt szeletek születése, a gyökér-darabjaim, a tagsági
láncok és a lezárási összegzések. ⛔ Az összegzett szeletből csak az ellenőrzött gyökér után (különben a két fokú
vállalás billegne). Az őrjárat naponta egyszer, kézzel a `tomorit [proba]`. ⭐ **A ⑦ (B/3 — a szigorú (b)) ezzel kész.**

### D98. A ⑧: A TÁRSANKÉNTI EMLÉKEZET ÉS A LÁNC-ELLENŐRZÉS A CSERÉBEN (2026-10-09, Csaba: „elfogadom a javaslataidat”)

**Amiből jött:** a ⑧ átvizsgálása ([`f_a_atvizsgalas.md`](f_a_atvizsgalas.md)) és a 70. mérés: ha a közös szeletek közül
néhány megváltozott, a forgalom legnagyobb része az első szint (melyik szelet tér el — változásonként ~1–2 KB, a nyílt
forgalom 25–62%-a); és a szigorú (b) alatt a szerző teljes láncát csak ő tartja — a kettős lánc két ága külön tartókhoz
kerülhet, és ott senki nem látja együtt (a keret kétszer használható).

#### A DÖNTÉS

1. ⭐ **F1 — A TÁRSANKÉNTI KÖZÖS ALAP (A):** a csere végén mindkét fél feljegyzi a társ tábla-aláírója alatt a végső közös
   lenyomatát és a saját tára akkori állását (eseményszám + a tömörítés generációja; társanként állandó méret, legfeljebb
   64 társ). A következő NYITÁS a közös alapot is bemondja; ha a kettőé ugyanaz, mindkét fél csak a NÁLA azóta változott
   közös szeleteket sorolja fel (a rövid lenyomatukkal), és ezek mennek egyenesen a második szintre. A végén a közös
   lenyomat ellenőriz: ha nem egyezik, ugyanabban a cserében lefut a rendes első szint — a lista nem kíván bizalmat. Közös
   alap nélkül (első találkozás, tömörítés után, ha a közös halmaz változott, vagy túl hosszú lista) a mai menet.
2. ⭐ **A1 — A LÁNC-KÖR A CSERÉBEN (A):** a csere végén egy rövid kör: „ezekről a szerzőkről kérek lánc-bizonyítékot” —
   aki maga az a szerző (vagy „mindent” módban a teljes láncát tartja), felel a napló-bizonyítékokkal és (ha kérték) a teljes
   kiosztás-listával. A pont-szerzők a vállalásuk miatt a raj tagjai, tehát a raj a körben (D97/2) eléri őket. Új útvonal,
   DHT, keresés nem kell. A válaszból a meglévő bizonyítékok lesznek: az ELÁGAZÁS (D82 — a napló i. levele egy másik
   esemény, amit elkérünk) és a NEGATÍV LEVÉL (D80). A hallgatás „nem ellenőrizhető” (D79/3), helyi feljegyzés + jelzés.
3. ⭐ **A2 — A NAPLÓ-ELLENŐRZÉS GYAKORISÁGA (A):** minden cserében a szerzővel, ha az utolsó ellenőrzés óta új eseménye
   jött hozzám — szerzőnként feljegyzem, meddig ellenőriztem (helyi, korlátos), egy cserében legfeljebb 8 eseményt
   kérdezek. A teljes kiosztás-lista a D79 szerint 5% eséllyel egy új kiosztás-gyökérnél.
4. **A szerző oldala logaritmikus:** a saját napló-fájának részfa-gyökereit gyorsítótárban tartja, egy bizonyíték log n
   lépés (ma minden levelet újraszámol — 100 000 eseménynél 3,6 s, 52. mérés).

A sorrend: ① F → ② a szerző oldala (a napló gyorsítótára, a lánc-kör kiszolgálója) → ③ a kérdező oldala (az ellenőrzött
állás, a kérdések, a bizonyítékok, a „nem ellenőrizhető”) → ④ a parancssor-próba (két ágú szerző, három készülék).

#### ✅ MEGÉPÜLT — F, a társankénti emlékezet (2026-10-09)

`csere/tarsEmlekezet.js` + a tár állása (`fajlTar.js` `allas`, `valtozottSzeletek` — a mutatóból, test nélkül) + a fájlos
tároló (`emlekezetTarolo`, `<koino>/emlekezet.json`, legfeljebb 64 társ, csak változáskor ír) + `vonal.js`: a csere végén
(a „nincs újdonság” után is) a társ tábla-aláírója alatt feljegyződik a tárom állása (a mutató hossza, a tömörítés
generációja) és a MARADÉK (a csere végén is eltérő szeletek — ahol valamelyik fél kimaradt). Ha a nyitó lenyomatok
eltérnek, mindkét fél elküldi, mi változott NÁLA a feljegyzése óta (VALTOZOTT: a tár vége óta hozzáfűzött események szeletei
és bejelentési helyei, a koino születése, a maradék — vagy null, ha nincs feljegyzés, más a generáció, vagy túl sok);
a VALTOZOTTPAROK a U-n KÍVÜLI párok lenyomatát (22 jel) és a U párjait (a teljes lenyomatukkal) viszi. ⭐ Ha a két kívüli
lenyomat egyezik, a U a két fél párjaiból osztályozható (az ELTERO is elmarad); ha nem, ugyanabban a cserében a rendes
első szint fut — a lista nem kíván bizalmat (a hazug lista próbája). ⚠️ Két eltérés a döntés szövegétől (elágazás 88–89): a
közös alap nem a NYITÁS-ban egyeztetődik (mindkét fél a saját feljegyzéséhez mér), és az ellenőrzés a második szint előtt
van (a kívüli lenyomat), nem a csere végén. A zárt koino korlátozott útján nincs feljegyzés. Mérve (70.): lásd ott.

#### ✅ MEGÉPÜLT — az A hátralévői: a lánc-ellenőrzés a cserében (2026-10-09)

`allapot/lancEllenorzes.js` + `osszegzoFa.js` (a napló-fa KÖVETKEZETESSÉGE — RFC 9162, 2.1.4: `naploKovetkezetesseg`,
`naploKovetkezetessegEllenorzese` — és a részfa-gyorsítótár: a 64 levélnél nagyobb teljes részfák gyökere megmarad, egy
bizonyíték így O(log n)) + a vonal LÁNC-KÖRE (`LANCKEREK` → `LANCVALASZ`, a szelet-csere végén — minden cserében, ami nem
ért véget a nyitásnál; ⛔ az „eltérő szeletek száma” nem jó feltétel: a zárt koino korlátozott útján a két félnél eltér, és a
csere megakadt — a teljes próbasor mérte) + `koino.js` (`lancKerdeseim`, `lancValaszokFogadasa`; a tároló:
`fajlTar.js` `lancEllenorzesTarolo`, `lancellenorzes.json`). **A kérdező** szerzőnként a nálam lévő legújabb, lánc-gyökeres
eseményt veszi fejnek, és kérdez: a fej az övé-e (`f`), a nálam lévő többi eseménye benne van-e a fej napló-gyökerében
(legfeljebb 8 — új fejnél a RÉGI ellenőrzött fej elöl), a régi ellenőrzött gyökér a mostaninak előtagja-e (`r`), és D79
szerint 5% eséllyel egy új fejnél a teljes kiosztás-lista (`k`). A jelöltek: a társ bemondott szerzői kulcsa (`en`, a
tábla-aláírója alatt megjegyezve) és a most kapott események szerzői — legfeljebb 3 egy cserében. **A szerző oldala**: aki
a kérdezett fej láncát tartja (a fejtől `elozo` mutatókon visszafelé — akkor is, ha nála a szerzőnek más ága is van), vagy
ha a fej nincs nála, a szerző egyetlen láncát; ahol a lánc mást mond, mint a kérdés, ott az ott álló SAJÁT eseményét adja.
**A válaszból** a meglévő bizonyítékok lesznek (új fajta nem kell): ELÁGAZÁS (két azonos sorszámú aláírt esemény — D82) és
NEGATÍV LEVÉL (a lista a fej aláírt kiosztás-gyökerét adja, és van benne nem pozitív levél — D80); a bejelentés az
észlelőével azonos úton (`ellentmondasokBejelentese`). ⚠️ A hallgatás nem vád (D19, D79/3): ami nem igazolódott, függőben
marad, és az `ellenoriz` kiírja, mióta. Mérve (71.): egy kérdezett eseményre ~0,6–0,8 KB válasz, logaritmikusan nő; a
gyorsítótárral a szerző a második kérdéstől 9–42 ms. ⭐ **Ezzel a ⑧ — és a VÉGLEGES SOR — kész.**

### D99. TÁRSANKÉNT EGY CSERE A FÉL KÖRÖN BELÜL, HA NINCS ÚJDONSÁG — a D71 (iii) lezárása (2026-10-10, Csaba: „elfogadom a javaslatodat, legyen az (A)”)

**Amiből jött:** a 72. mérés (terep: laptop otthon, telefon a szomszéd wifijén): egy társpár között percenként KÉT csere
ment (mindkét gép a saját körében hívta a másikat — ~6,5 MB/nap „nincs újdonságra”), és ha a két kör egy másodpercre járt
egymástól, a második csere az első végébe csúszott, és 10 mp-re elakadt (aznap háromszor). A D71 (iii) „V2” változatát a 47.
mérés már ártalmatlannak mérte (a hír nem lassul), de a „van-e mondanivalóm” kérdéshez akkor csak a koino-szintű lenyomat
lett volna — nagy koinoban soha nem egyezik. A D98/1 (a társankénti emlékezet) óta társanként megmondható.

#### A DÖNTÉS (A)

⭐ Ha egy társsal a legutóbbi fél körön belül már lement egy sikeres csere (bárki kezdte), és azóta NÁLAM nem változott semmi
(a társankénti emlékezet feljegyzése óta a táramba nem került esemény), a saját körömben nem hívom. Akinek van mondanivalója,
az hív. ⚠️ Csak a tábla-aláíróval ismert társra (kötés, raj); a névtelen cím a régi módon. *(Elvetve: (B) ablakonként csak az
egyik fél kezdeményez — a másik újdonsága egy ablakot várna; (C) a mai mód, az ütközés külön javítása.)*

#### ✅ MEGÉPÜLT (2026-10-10)

`koino.js`: a kapu munkája a sikeres csere végén feljegyzi az idejét a társ tábla-aláírója alatt (`utolsoCsereTarssal`, a
folyamat memóriájában); a kör a célok közül kiveszi azt, akivel a fél körön belül cseréltünk, ha a tár a feljegyzés óta nem
nőtt (`csereKihagyhato` — `fajlTar.js` `valtozottSzeletek(n, 0)`), és kiírja („N társat most nem hívok … (D99)”). Helyben
(két őrjárat, 6 mp-es kör, 2 mp-es óra-eltolás): körönként egy csere a kettő helyett, egy sem bukott el; az újdonság a
következő cserével átment. Parancssor-próba (két valódi őrjárattal, rontással). ⚠️ Az ütközést magát helyben (késleltetés
nélkül) nem sikerült előidézni — a D99 a második cserét veszi el, ami ütközhetett volna.

### D100. A HÁZ: A PAKLI-NÉZET A FELÜLETEN, A KÉRELEMBŐL (2026-10-10, Csaba: „elfogadom a javaslataidat”)

**Amiből jött:** a ház átvizsgálása ([`haz_pakli_atvizsgalas.md`](haz_pakli_atvizsgalas.md)): a felület pakli-nézete
ideiglenes lista, a szigorú (b) alatt semmit nem kér el, ami hiányzik; a prototípus „láncos-testvéres” nézetéhez (felmenők,
bogárlogika, testvérek) a D92 fejléc-kérdése adja az adatot.

#### A DÖNTÉS

1. ⭐ **H1 (A) — az őrjárat kérdez, függő kérelemként:** a lap kiszolgálója csak beírja a függő kérelmet, az őrjárat a
   következő körében elhozza (a G-ből tudja, kitől; kopogtatással a NAT mögül is), és a lap újrakérdez („betöltés…”).
   Egy kapu van, az őrjáraté.
2. ⭐ **H2 (A) — a nem tartott ágak össz-pontja jelölve:** „ellenőrizve” · „bemondás” · „pontjai ismeretlenek” (és ha a
   részfa egy része ismeretlen: „részleges”); a rendezés a legjobb ismert szám szerint.
3. ⭐ **H3 (A) — az örökölt `Pakli.js`** (a `TestverJelzo`-val és a `testverRendezes`-sel) jön át, és a lap fordít (a
   `kartyaAdat.js` mintájára — a program a saját szótárát beszéli). A mai ideiglenes lista eltűnik.

#### ✅ MEGÉPÜLT — a hierarchikus lekérdezés és a hiányzók elkérése (2026-10-10)

`pakli.js` `pakliHierarchia`: a kiválasztott (vagy a legerősebb gyökér) köré a felmenők (a szülő-láncon, körbiztosan,
legfeljebb 64), a bogár (a legerősebb ismert gyerek lefelé, legfeljebb 50), a testvérek (a legerősebbek, legfeljebb 50 — a
kérelem fejléc-korlátja) — kártyánként `melysegiSzint`, `tartom` és `osszPontForras` (H2); és a `hianyzik` lista: a gyökér
szintje (ha nem „mindent” mód), a bogár ELSŐ bizonytalan pontja (egyetlen mély fejléc-kérés, `d` = 4 — a kérelem a legjobb
ágat hozza), a testvérek szülője, egy ismeretlen felmenő vagy a kért entitás (`szelet`), a megnyitott kártya hiányzó
szövege (`torzs`). ⭐ A pakli képe is csak a tartott szeletre alkalmazza a D14-et (a nézet `tartott`-ja — a 72. mérés
leletének párja a lapon). `koino.js`: a `/api/pakli/hierarchikus` végpont, a `fuggoKerelemFelvetele` (a `kerelem` parancs
és a lap közös útja; a lap a DHT-t nem hívja — az őrjárat címjegyzék-köre úgyis megteszi), a `lapHianyzoinakElkerese`
(lekérésenként legfeljebb 4 kérelem; amit 10 percen belül elhozott, nem kéri újra). ⚠️ Két kérelem-hiba javítva útközben
(elágazás 97–98): az üres fejléc-lista csak akkor továbbadás, ha a tartó nem tartja az entitást, és a kiszolgált üres válasz
is lezárja a kérelmet — különben a gyerektelen gondolat fejléc-kérése soha nem zárult le. Próbák: 6 modul-próba
(`pakliProba.js`), és a bekötés parancssor-próbája (két készülék, „alap” mód: a lap elkéri, az őrjárat elhozza, a lap ismert
össz-pontot mutat — rontással).

#### ✅ MEGÉPÜLT — az örökölt `Pakli.js` a felületen, és a bekötés (2026-10-10) — ⭐ A HÁZ KÉSZ

A `felulet/js/components/Pakli.js`, a `TestverJelzo.js`, a `utils/testverRendezes.js` és a `testverJelzo.css` a prototípusból
**bájtra változatlanul** jött át (mint a kártyák az 5.3-ban); a régi ideiglenes lista (`pakliNezet.js`) eltűnt. ⭐ **A lap
fordít (H3/A):** a `Pakli.js` a prototípus útvonalait kérdezi (`pakli?entitasId=…`, `pakli/rendezett?mod=…`), a
`kartyaAdat.js` `prototipusUtvonala` megmondja, hova menjen a kérés a programban (`/api/pakli/hierarchikus`, `/api/pakli`), és
a választ a prototípus alakjába fordítja (`hierarchiaAdatta`, `rendezettAdatta`); az `apiHelper.js` (a prototípus teljes
szerver-kapcsolata ezen az egy fájlon megy át) csak megkérdezi, a pakli válaszát a lap horgonyává teszi, és a `Pakli.js`
által nem tárolt részt (betöltés, hiányzók, kurzor) egy eseménnyel adja tovább. A koinos többlet a `felulet/js/koinoPakli.js`
alosztályban, a meglévő metódusok KÖRÉ: ⭐ **a betöltés (H1)** — a lap csendben újrakérdez (4 mp-től 60 mp-ig ritkulva), és
ha a fa-szelet változott, a kiválasztás helyén újrarajzol; ha nincs kitől kérni (se társ, se ismert tartó), nem „betöltést”
ígér, hanem kimondja, hogy a tartóit keresi (`kitolKerni`); ⭐ **a forrás (H2)** — az ágazati pont mellé ✓ / ≈ / +? / ?, a
nem tartott kártya kerete szaggatott, és ha a pontjait sem láttuk, a saját pont és a hozzájárulók száma is „?” (nem 0);
⭐ **a lapos nézet lapozása (9. szabály)** — a „További kártyák” a kurzorral fűzi a következő oldalt.

⚠️ **Két hiba a bekötésből (a böngészős próba mérte, mindkettő a „réteg kész, az éles út nem hívja” fajtája):** (1) a D92/1
„ismeretlen bekopogó, miközben kopogtatunk” feltétele bármely kopogtató témájú függő kérelemre igaz volt — a lap magától ír
be kérelmet, ezért egy csatlakozó készülék kézi cseréje a gazdától a csere helyett egy kérelmet kapott (semmit nem kapott);
most csak az a kérelem fut, amelynek a témáján az őrjárat TÉNYLEG jelentkezett (`bejelentettKopogtatok`) · (2) az átmeneti tár
csak megnyitáskor olvasta be a fájljait, ezért a futó felület nem látta, amit az őrjárat (egy másik folyamat) a kérelem
válaszaként írt bele (a próba eddig minden lekérdezéshez új felületet indított — nem vette észre); most a `frissit` olvassa
be (a `valtozat` jel-fájl mondja meg, kell-e végignézni), és a két tár nézete ezt is hívja. Próbák: a fordító (modul-próba,
node alatt), az átmeneti tár két folyamatból, a csatlakozó készülék cseréje, és a D100 bekötés-próbája most EGYETLEN, végig
futó felülettel (a gyereket csak a kérelem után látja) — mind rontással.

### D101. A MARADÉK MODÁLOK (5.8): HÁROM CSOPORT, EGY KÖZÖS BEJÁRÓ (2026-10-11, Csaba: „minden javaslatodat elfogadom”)

**Amiből jött:** a maradék modálok átvizsgálása ([`modalok_atvizsgalas.md`](modalok_atvizsgalas.md)): a kártya-menük nyolc
helyőrzője három csoportba esik — (I) a saját láncból / meglévő rétegből (Tudatpontok, a besorolások létrehozása, Rendezés),
(II) a fa bejárása a kérelemre (Struktúra, Síkidom), (III) új réteg kell alá (Keresés, Értesítések). ⭐ A lelet: az
össz-pont lefelé nem nő (a gyerek össz-pontja sosem nagyobb a szülőjénél), tehát az „ágazati pont szerint csökkenő” sor
legjobb-először bejárással korlátosan kiszámolható — egy bejáró hordozza a lapos ágazati rendezést, a Struktúrát és a
Síkidomot.

#### A DÖNTÉS

1. ⭐ **M1 (A) — egy közös, keretes legjobb-először bejáró a fejléc-kérdésre, a fejléc FOLYTATÁSÁVAL** (`utan`: az utolsó
   össz-pont és azonosító — a prototípus síkidom-kurzora is ez). A ház útján kér (függő kérelem, az őrjárat hozza, a lap
   csendben újrakérdez); a keretet a nézet adja (egy oldal, egy csomópont-szám, egy küszöb). ⛔ Előtte mérés: hány kérelem
   és hány kör egy oldal, és egy 200 / 500 / 2000 csomópontos Struktúra.
2. ⭐ **M2 (A) — ami nem monoton (az időrend, a saját pont, a növekvő irány — ág-szűrve és az egész koinoban), az a helyben
   ismert részből megy, kimondva, VÉGLEGES alakként;** a Struktúra a darabszám helyén „ismert N (keret: B)” feliratot mutat.
   Idő-összegző nincs (az `ido` a szerző órája — egy jövőbe állított óra a „legfrissebb” élére tűzné az ágát); a
   darabszám-összegző ráér, mert semmi nem dönt rajta.
3. ⭐ **M3 (A) — az értesítés a részvételi szeletekből jön** (ahol tudatpontod van — a prototípus „passzív figyelője” épp
   ez), és a tartott entitások közvetlen gyerekeinek születéséből; a beállítás a TARTOTT ágon öröklődik lefelé, és a
   felület kimondja a határt. A postafiók helyi feljegyzés, a tár végéből számolva (egy állás-jel óta hozzáfűzött
   események), korlátos; az olvasott jel helyi; a határidőt és a döntés kimenetelét az óra szerint számolja.
4. ⭐ **M4 (A) — a Keresés most a helyi aljára** (cím-részlet a két tárban + ág-szűrés), kimondva, hogy a hálózati kereső
   még nincs; **a kereső-réteg UTÁNA, külön alappillérként**, saját átvizsgálással és méréssel (S8–S10; az SK7 és az SK10
   vele dől el) — mert három dolog épül rá: a Keresés, a besorolás-lenyílók és az entitás-hivatkozás.
5. ⭐ **M5 (A) — a prototípus modáljai bájtra változatlanul jönnek át** (a ház H3/A-ja szerint), a lap fordít
   (`kartyaAdat.js`, `apiHelper.js`), a koinos többlet alosztályba kerül; a kapu a Struktúra nyers `fetch`-ének
   `Authorization: Bearer` alakját is elfogadja (ugyanaz a jelszó).
6. ⭐ **M6 (A) — a prototípus fő menüje a modálokkal együtt átjön;** ami a P2P-ben más út (a Meghívóim: kód helyett esemény;
   az e-ember beállításai: a Profil és a kulcs mentése), az a prototípus „fejlesztésre vár” jelzését kapja a saját
   átvizsgálásáig; a Kijelentkezés kimarad (D15).

#### A SORREND (a függőségek szerint)

① az I. csoport (a Tudatpontok és az „X ága alatt van-e?” egy helyen, a besorolások létrehozása a kapun, a Rendezés modál
az ág-szűrt helyi módokkal, a fő menü) → ② a bejáró (mérés, a fejléc folytatása, a legjobb-először bejáró; rá a lapos
ágazati rendezés) → ③ a Struktúra → ④ a Síkidom → ⑤ a Keresés → ⑥ az értesítés-réteg és a két modálja → ⑦ a kereső-réteg
(külön pillér, saját átvizsgálással).

#### ✅ MEGÉPÜLT — ① az I. csoport (2026-10-11)

⭐ **„X ága alatt van-e?” egy helyen** (`pakli.js` `agHelyzete`): a felmenő-láncon, legfeljebb 64 lépés, az ág maga is
alatta; ha egy felmenő hiányzik, „nem eldönthető” és a hiányzó megnevezve (a hívó a ház útján elkéri) — elágazás 106.
⭐ **A Tudatpontok** (`sajatHozzarendelesek` + a kapun `/api/tudatpont/aktiv-hozzarendelesek`, `/api/eember/sajat-adatok`):
a saját láncomból (a kiosztási főkönyv), a legutóbb rendezett elöl a SAJÁT sorszámom szerint, ág-szűrve; a nem
eldönthetőt kimondja, a hiányzó felmenőt elkéri (107.). ⭐ **A besorolások létrehozása a lapról** (`/api/kategoria`,
`/api/gondolatTipus` — három aláírt esemény, mint a gondolatnál; alkategória a szülő kártyája alatt); a prototípus
`FormData`-ját a lap JSON-ra fordítja, az ikon a feltöltés lenyomat-címe (108.). ⭐ **A Rendezés** (a kártya menüjéből
ág-szűrve: `pakliOldal` `agazat`; a lapozás is az ágon marad; a szigorú (b) alatt a lista határa kimondva — M2) (110.).
⭐ **A fő menü** (`foMenu.js`: a prototípus `foOldal.js`-ének menüje — a nyolc modál ág nélküli változata, az „Új
kategória / gondolattípus”; a Meghívóim és az eember beállítások „fejlesztésre vár”, a Kijelentkezés kimarad) (111.). A
modálok (`TudatpontokModal`, `KategoriaModal`, `GondolatTipusModal`, `RendezesModal` + sablonjaik, CSS-ük) bájtra a
prototípuséi; a koinos többlet (a tudás határa a modál alján) a prototípus-metódus KÖRÉ kerül (`koinoModalok.js` —
105.).

⛔⛔ **Egy régi hiba, amit a bekötés mért (109.):** a prototípusban a küszöbnek KÉT alakja van — a medián az időket
`aktualMinimumDontesiIdo` néven mondja, egy e-ember érték javaslata (amit a modálok küldenek és visszaolvasnak)
`minimumDontesiIdo` néven. A koino egyetlen táblával, a medián nevein fordított, ezért 2026-09-06/12 óta a lapról jött
küszöb nem fordult le: a gondolat létrehozásakor némán elveszett, az érték javaslatban (fordítás nélkül írva) az
elfogadási és a részvételi küszöb elveszett (a döntés az alapértéken maradt — nem romlott el, `kuszobokItt`). A régi
„oda-vissza” próba önmagával volt következetes, a valódi hívóval nem — és négy további próba a hibás alakra épült (a
saját érték javaslatot a medián nevével várta; három lap-próba a medián nevével küldte a küszöböt, amit a valódi modál soha nem
küld): a teljes sor ezeket fogta meg, mind a valódi hívó alakjára igazítva. Javítva: egy tábla két oszloppal, az
`/api/ertekJavaslat` a fordítón át ír, a hiányos négyest elutasítja; a már kiírt események olvasata nem változik (D66).

Próbák: hét modul-próba (`pakliProba.js`: az ág-helyzet, a saját lista, az ág-szűrés, a korlát, a lapos ág-szűrés, a
küszöb két alakja, a fordító) és három bekötés-próba (`parancssorProba.js`: a Tudatpontok és az ág-szűrt Rendezés két
készülékkel, „alap” módban — a hiányzó felmenőt B lemezén kéri; a besorolások a lapról; a lapról jött küszöb) — mind
rontással. Böngészőben kipróbálva: a fő menü, a Tudatpontok, az új kategória (feltöltött ikonnal), a kártya-menü
Rendezése és Tudatpontok-ja.

#### ✅ MEGÉPÜLT — ③ a Struktúra (2026-10-11, a D102 bejáróján)

⭐ **A fa a bejáró sorrendjéből** (`pakli.js` `strukturaDarabszam`, `strukturaLap`): a prototípus a TELJES fát töltötte
le — itt a készüléken ismert rész, az ágazati pont szerint csökkenően (a legerősebb ágaktól kifelé), egy keretig
(`STRUKTURA_KERET` = 5000; a lapok 2000 sorosak, mint a prototípusban). Mivel a szülő össz-pontja mindig nagyobb a
gyerekénél (a saját pontja ≥ 1 — D14), a sorrend minden előtagja ZÁRT FA: a keret nem vág ki szülőt a gyereke alól. A
kurzor a horgonyt is viszi — a lapok egy képből jönnek. A darabszám a prototípus alakjában (`osszesDarab`, `agDarab`), és
mellette a koinos többlet: hány entitást ismerek, mennyi látszik, meddig biztos a sorrend (`biztosElotag`); a hiányzót
(a bizonytalan ágakat, ág-szűrésnél a hiányzó felmenőt) a ház útján elkéri, és kimondja, mire épül a fa (`koino.js`
`strukturaMegjegyzes` — D101/M2). ⭐ **A kapun** a prototípus két útvonala (`/api/struktura/darabszam`, `/api/struktura`);
a modál a lapokat nyers `fetch`-csel kéri, ezért a kapu a jelszót az `Authorization: Bearer` fejlécből is elfogadja. ⭐
**A lapon** a `StrukturaModal` és a `faElrendezes.js` (+ sablon, CSS) bájtra a prototípusé; a megjegyzés a
`koinoModalok.js`-ből (a `koruleIr` ezért ígéret-tudó lett: a koinos rész a válasz UTÁN fut) — építés közben a
folyamatjelző alatt, a kész fán a vászon tetején. Elágazás 122–126. Próbák: három modul-próba (`pakliProba.js`: a sorrend
és a hiánytalan lapozás, az ág és a keret, és hogy a prototípus fa-elrendezője a program sorait hiánytalanul elhelyezi),
egy kapu-próba (a Bearer), és a bekötés (`parancssorProba.js`: a darabszám, a lapok Bearer-rel, az ág részfája, a
megjegyzés) — mind rontással. Böngészőben: a modál megnyílik, a fa felépül (5/5 elhelyezve), a megjegyzés megjelenik.

#### ✅ MEGÉPÜLT — ④ a Síkidom (2026-10-12, a D102 bejáróján)

⭐ **A prototípus két kérdése, egy szint a bejáró sorrendjéből** (`pakli.js` `sikidomGyerekek`, `sikidomOslanc`): a Síkidom
képernyő-vezérelten tölt — egy síkidom gyerekeit akkor kéri, amikor elég nagyra nőtt, és csak azokat, amelyek elérik a
küszöböt (pont szerint csökkenően, kurzorral); a kártya-menüből indítva az ős-láncot is. A program egy csomópont ismert
gyerekeit adja az ágazati pont szerint (holtversenyben az azonosító — mint a fejléc-kérdés), a küszöb fölött, a kurzor
után (legfeljebb 300). ⭐ **A szigorú (b) alatt** egy nem tartott síkidom gyerekeit nem mind ismerem: a válasz a helyben
ismerteket adja (D19 — kimondva), a hiányzót a ház útján MÉLYEN elkéri (a tartó maga jár be — D102), és az
`osszesGyerekPont` a még nem ismert gyerekek helyét is tartalmazza (az össz-pont − a saját pont − az ismertek: a prototípus
ebből foglal helyet a később érkezőknek, a pakolási mag); a `vanGyereke` igaz, ha ismerek gyereket, ha a tartó gyerekszámot
mondott, vagy ha az össz-pontból hely marad egy még nem ismertnek — különben a nem tartott síkidom levélnek látszana, és a
nézet soha nem kérné a gyerekeit. Az ős-lánc ott ér véget, ahol egy felmenő nincs meg (kimondva, elkérve). ⭐ **A gyerek-tudás
egy helyen** (`gyerekTudas`): a bejáró (`biztosElotag`) és a Síkidom közös segédje — teljes-e egy csomópont, mekkora
lehet egy még nem ismert gyereke (`hatar`), és mennyi az összegük (`maradek`). ⭐ **A lapon** a `SikidomModal`, a
`SikidomKartyaPanel` és a nyolc segéd (`sikidomMeret`, `sikidomPakolas`, `sikidomHorgony`, `sikidomRajzolo`,
`sikidomFormak`, `sikidomRacs`, `sikidomTar`, `sikidomNagyitas` — + `debugFogantyu`, sablon, CSS) bájtra a prototípuséi; a
koinos többlet a `koinoModalok.js`-ben: ha a program egy síkidom hiányzó gyerekeit elkérte (`betoltes`), a lap csendben
újrakérdez (4 → 60 mp) — a síkidom „kész” jegyét és a kurzorát visszaállítja, és a prototípus a szokásos útján kéri újra
(a meglévőket a saját szűrője kihagyja); az üres világnál a megnyitás útját futtatja újra. A megjegyzés a vászon tetején.

⛔⛔ **Három lelet az építésből.** (1) **Az össz-pont a nem tartott, de ismert saját pontú entitásnál alulszámolt** (a
bekötés-próba mérte): a bemondás csak akkor számított, ha az entitás egyetlen pont-eseményét sem láttuk — a gyökér-darabbal
viszont a legfelső szintűek saját pontja is megjön, a gyerekeik nem, így egy ág a fele értékén állt (60 helyett 30), és a
bejáró biztos előtagja ettől hibásan bővülhetett (a D102 sorrendje is ezen a számon áll). Javítva: az
`osszPontokSzamitasa` a `tartott` kérdéssel a nem tartott entitásnál a bemondást veszi; a pakli, a Struktúra, a Síkidom és
a kérelem fejlécei ugyanazt adják. (2) **Egy importkör a lapon** (a böngésző mérte): az örökölt kártyák körbe importálnak
(Kartya → SikidomModal → SikidomKartyaPanel → kartyaGyar → GondolatKartya → Kartya); a koino lapja a fát a `Kartya.js`
felől érte el, és a lap semmit nem töltött be. Javítva az `index.html`-ben (a kártya-gyár előre), és egy próba őrzi (az ES
kiértékelési sorrendje az `index.html` belépőitől). (3) **A Síkidom adatlapja „(cím nélkül)”** — régi hiba a prototípusban:
a panel a pakli válaszának `kivalasztottEntitas`-ából építi a kártyát, ami ott csak azonosító és típus. Javítva a
fordításban (`kartyaAdat.js` — a teljes elem; a `Pakli.js` csak az azonosítót olvassa).

Elágazás 127–135. Próbák: két modul-próba (`pakliProba.js`: a sorrend, a küszöb, a kurzor, az ős-lánc; a szigorú (b) — a
kérés, a hely, a gyerekszám, a hiányzó felmenő), az össz-pont (`osszPontProba.js`), a lap modul-fája és a teljes kiválasztott
(`pakliProba.js`), és a bekötés (`parancssorProba.js`: két készülék, „alap” — a nem tartott síkidom gyerekei és az ős-lánc a
kérelem útján, ugyanabban a futó felületben; a D102 bejáró-próbája most az össz-pontot is nézi) — mind rontással.
Böngészőben: a modál megnyílik, a három gyökér és a gyerekeik felépülnek, az egérrel nagyítva a következő szint betöltődik,
az adatlap a címmel jön, a megjegyzés a vászon tetején, bezáráskor az újrakérdezés leáll.

#### ✅ MEGÉPÜLT — ⑤ a Keresés, a helyi alja (2026-10-12, M4)

⭐ **A prototípus kérdése, a készüléken ismert entitásokon** (`pakli.js` `keresesHelyben`): `q`, `tipusok` (a cím-viselők:
gondolat, kategória, gondolattípus), `limit` TÍPUSONKÉNT (alapból 10, legfeljebb 50 — a prototípus `keresesController`-e;
eddig a koino egyetlen 20-as összkorlátot tartott), `agEntitasId` (ág-szűrve az `agHelyzete`-vel: a nem eldönthetőt
kimondja, a hiányzó felmenőt elkéri). A két tárból keres (amit tartok és amit láttam — eddig csak a tartósból), és
típusonként a legerősebb elöl (az ágazati pont szerint — a prototípusé az adatbázis sorrendje volt). ⭐ **A tudás határa:**
a válasz kimondja, hogy a készüléken ismert N entitás címében keresett, és hogy a hálózati keresés (a kereső-réteg — ⑦)
még nincs (`koino.js` `keresesMegjegyzes`); a lap a találati lista alá írja (`koinoModalok.js` — a keresés UTÁN; üres
mezőnél eltűnik). Egy készülék terhe itt a saját szeletein múlik, nem a koino méretén. A `KeresesModal` (+ sablon, CSS)
bájtra a prototípusé; az `EntitasKeresoMezo` (a hivatkozás-mező) ugyanezt az útvonalat kérdezi, változatlanul. Elágazás
136–138. Próbák: két modul-próba (`pakliProba.js`: a sorrend, a rész-egyezés, a típus-szűrő, az ág, az árva felmenője; a
típusonkénti korlát) és a bekötés (`parancssorProba.js`: a meglévő keresés-próba a prototípus korlátjára, a
megjegyzésre és az ág-szűrésre élesítve) — mind rontással. Böngészőben: a fő menü Keresése talál, a legerősebb elöl, a
megjegyzés a lista alatt.

#### ✅ MEGÉPÜLT — ⑥ az értesítés-réteg (2026-10-13, M3/A)

⭐ **A postafiók a készüléken, két pillanatkép különbségéből** (`js/allapot/ertesites.js` — tiszta számítás): a prototípusban
a szerver írta az értesítést, amikor valami történt; itt a készülék SZÁMOLJA. A pillanatkép a TARTOTT entitásokról (a saját
és az ágazati pont, az én pontom, a gyerekek, a küszöbök) és a szerkesztési vagy általános javaslataikról (állapot, lezárás, érintettek, a mások
szavazóinak száma) szól (`pakli.js` `ertesitesiKep`); a nyolc fajta a két kép különbségéből jön (új gyerek, mások
pont-változása a négy küszöbbel, küszöbváltozás a modál alakjában, új szerkesztési vagy általános javaslat, elfogadás / elvetés, a határidő egyszer, új
szavazat). Az első kép ALAPVONAL (semmit nem jelez), egy most tartani kezdett entitás szintén; a saját cselekvésem nem jelez
(a prototípus „a cselekvőt nem értesítjük”); a nem tartott entitás nem jelez (M3/A — csak a részvételi szeletekből; ami
csak most jött meg, az nem „új”). Egy készülék terhe a saját szeleteitől függ, nem a koino méretétől. ⭐ **A beállítások**
(entitásonként és a globális): a felmenőkön öröklődnek, a legközelebbi nyer, ha sehol nincs, a globális — a prototípus
szabálya (`ervenyesBeallitas`: `forras` 'sajat' | 'orokolt' | 'globalis'); a tudatpont-szűrő (csak ahol pontom van). ⭐ **A
helyi tár** (`fajlTar.js` `ertesitesTarolo`: `ertesitesek.json` — a tételek és a kép; `ertesitesiBeallitasok.json`):
helyi feljegyzés (a prototípusban is `helyi` réteg — H6), korlátos (500 tétel, 30 nap, 1000 beállítás). ⭐ **A kapun** a
prototípus útvonalai (`/api/ertesitesek` lapozva és ág-szűrve, `olvasatlan-szam`, `mind-olvasott`, `/:id/olvasott`,
`DELETE /:id`; `/api/ertesitesi-beallitasok` — lista, mentés, `globalis`, `entitas/…`, `ervenyes/…`, `DELETE /:id`); a
felület folyamata számol és ír (egy író), a postafiók kérdésére mindig, a kártyák számlálójához legfeljebb fél percenként,
és a postafiók-műveletek sorban mennek (egy olvasott-jelölés nem veszhet el egy közben futó számolás alatt). A kártyák
számlálója (`olvasatlanErtesitesek`) a postafiók ős-láncaiból, a pakli válaszain (a `kartyaAdat.js` átveszi). ⭐ **A lapon**
az `ErtesitesekModal` és az `ErtesitesiBeallitasModal` (+ sablon, CSS) bájtra a prototípuséi; a megjegyzés kimondja, miből
számolódik a postafiók, és a globális beállításnál, hogy a koinoban nincs levél-kézbesítés (nincs szerver, ami küldené —
2. szabály; a kapcsoló megmarad, hatása nincs). Helyőrző modál már nincs.

⛔⛔ **Egy lelet a bekötésből — a csak küldő út rése (D95/3):** a `kuldoKulcsai` egy saját eseményt csak a saját szeletén
(és a legfelső szintű születést a gyökér-darabján) ajánlott fel, a BEJELENTÉSI HELYEIN nem. Ha valaki egy olyan gondolat alá
írt, amelynek a szeletét nem tartja, a gyerek születése a szülő tartójához soha nem ért el — a szigorú (b) alatt egy válasz
nem jutott el ahhoz, akinek szólt (és ugyanígy a szerkesztési vagy általános javaslat az érintett tartójához). Javítva: a `bejelentesHelyei` is a
kulcsok közé kerül (a gyökér kivételével). Elágazás 139–143. Próbák: nyolc modul-próba (`ertesitesProba.js` — új próba-fájl
az „allapot” csoportban) és a bekötés (`parancssorProba.js`: két készülék, „alap” — a beállítás a lapról, az alapvonal, a
másik készülék gyereke a postafiókban, a kártya számlálója, az öröklődés, az olvasottnak jelölés, a saját gyerek nem jelez)
— mind rontással (a bejelentési helyek nélkül a gyerek nem ér át). Böngészőben: a két modál a fő menüből, a megjegyzések, a
globális beállítás mentése.

### D102. A BEJÁRÓ: A TARTÓ MAGA JÁR BE (2026-10-11, Csaba: „minden javaslatodat elfogadom, mehetünk tovább”)

**Amiből jött:** a 74. mérés (`bejaroMeres.js`) és a [`modalok_atvizsgalas.md`](modalok_atvizsgalas.md) 6. szakasza: egy friss
készüléken a mai menettel egy oldal 80–114 perc — a kérésenkénti késés (a NAT-os tartó ~20 perces kopogtatása) × a sorrend
szintjei; nem a koino méretétől függ.

#### A DÖNTÉS

1. ⭐ **J1 (A) — a tartó maga jár be legjobb-először, amit tud:** a fejléc-kérdés X alatt a legjobb n csomópontot adja a
   saját tudásából (egy csomópont gyerekeit akkor ismeri, ha a szeletét tartja), egyetlen, össz-pont szerint csökkenő
   listában, mindegyiket a szülőjével. A mai `d` (a legjobb ág d szintig) ennek szűkebb esete — ezt váltja fel.
2. ⭐ **J2 (A) — a gyerekszám a fejlécben** (a tartó bemondja, ha tartja a csomópontot — a levélre nem kell kérni), és a
   függő-korlát 64 (helyi paraméter).
3. ⭐ **J3 — a KÉRELEM-SOROZAT egy kapcsolaton** (Csaba, a második döntés: „elfogadom a javaslatodat, legyen az (A)”). Az
   első döntés (A — nincs több kérelem egy kapcsolaton) a 74. mérés hiányos változatán állt: véletlen tartókkal valóban nem
   számít, de ha EGYETLEN jól ellátott tartó kapja a kérelmeket (a kis, családi koino), a kapcsolatonkénti 1 kérelem
   mindent sorba állít (egy 200-as Struktúra 2–3 perc helyett 46–85 perc). Ezért: a kérő ugyanazon a védett résen egymás
   után több `KERELEM`-et küld (legfeljebb 16), a tartó egyenként kiszolgálja, a végén `VEGE`.
4. ⭐ **J4 (A) — a célválasztás:** X ismert tartói közül előre az, amelyik X ágából a legtöbbet tartja (a raj-jegyzékből).
5. (M1-ből) **A folytatás** (`utan`: az utolsó össz-pont és azonosító) — a sorrend következő n eleme.

#### ✅ MEGÉPÜLT — ② a bejáró (2026-10-11)

⭐ **A tartó oldala** (`kerelem.js` `fejlecekValasza`): a fejléc-kérdés `m`-mel (mélyen) és `utan`-nal (a folytatás); a
válasz EGY lista a sorrendben (össz-pont szerint csökkenő, holtversenyben az azonosító szerint — `elobbJon`, egy helyen),
minden tétel a szülőjével (`sz`), és ha a válaszoló tartja, a gyerekszámával (`gy`); `teljes` — kifogyott-e a bejárás. A
bejárás korlátos (`BEJARAS_LEPES_KORLAT`). Egy szinten (m nélkül) a ház testvér-sora és gyökér-szintje kéri. ⭐ **Az
ellenőrzés** (`fejlecekEllenorzese`): a szülő a kérdezett, egy korábbi rendben lévő tétel, vagy (a folytatásnál) amit a
kérő már ismer (`ismert`); a sorrend csökkenő; a gyerekszám egész. ⭐ **A kérő oldala** (`pakli.js` `biztosElotag`): a
bejáró NEM külön gépezet — a helyi tudás ágazati pont szerinti listája maga a bejárás sorrendje, csak azt kell tudni,
meddig végleges: egy csomópont gyerekei teljesek, ha tartom a szeletét, vagy a bemondott gyerekszámnyit ismerem; ha nem,
egy még nem ismert gyereke legfeljebb az össz-pontja − a saját pontja − az ismert gyerekei össz-pontja, és a levágásnál
sem nagyobb. A blokkolókat és a biztos rész utáni következőket mélyen (és ha kell, folytatással) elkéri, legfeljebb 16-ot
egy lekérdezésre. A gyerekszám és a levágás határa a kérőnél egy külön helyi feljegyzésben (`fejlectudas.json`, `koino.js`
`fejlecTudas`). ⭐ **A lap**: az „ágazati pont” lapos listája kimondja, meddig biztos (`biztos`, `koinoMegjegyzes`), és
amíg van mit várni, csendben újrakérdez (`koinoPakli.js`). ⭐ **J2**: a függők korlátja 64, a lap egy lekérdezésre 16-ot
kér. ⭐ **J4**: a raj tartói az ágból tartott szeleteik száma szerint állnak elöl (az induló címek utánuk), és egy társ azt
a kérelmet viszi, amelyiknek a céllistáján ő áll a legelöl (`tarshozIllo`). Elágazás 112–118. Próbák: a kérelem
(`kerelemProba.js` — a mély bejárás, a folytatás, a gyerekszám, a hamis sorrend / szülő / gyerekszám, a J4, a folytatás a
nyilvántartásban), a bejáró (`pakliProba.js`), és a bekötés (`parancssorProba.js`: két készülék, „alap”, egy mély válasz
hozza az ágat, és utána a sor biztos — P-re külön kérés nélkül) — mind rontással.

#### ✅ MEGÉPÜLT — J3: a kérelem-sorozat (2026-10-11)

`vonal.js`: az első `KERELEM` `sorozat` jele után a tartó a további kérelmekre is vár (legfeljebb `SOROZAT_KORLAT` = 16,
`kerelem.js`), egyenként kiszolgálja (a kiszolgálás egy belső függvény — `egyKerelem`), a `VEGE` (vagy bármi más) zárja;
a zárt kapu ítélete egyszer születik (a sorozat ugyanattól a társtól jön); a kérő oldala `kerelemSorozatKapcsolaton` (egy
üzenet-sor a sorozatra; ha egyet tiltanak, ott megáll). `udpVonal.js` `kerelemSorozatUdpResen`. `koino.js`: ha egy társhoz
több fejléc- vagy törzs-kérelem illik (`fuggoKerelmek.js` `tarshozIllok` — rang szerint, legfeljebb 16), a munka egy
sorozatban viszi (`fuggoKerelemSorozatMunkaja`; az eredményeket ugyanaz dolgozza fel, mint az egyes útét —
`fuggoEredmenyFeldolgozasa`). A szelet-kérés külön út marad. Elágazás 119–121. Próbák: a sorozat a védett résen (három
fejléc-kérelem egy kapcsolaton), a társhoz illő sorozat, és a bekötés: két ág, a gyökér és a két ág kérése EGY munkában
(35 ms-on belül) — rontással (a tartó nem szolgál ki sorozatot → a modul-próba a tétlenségi órán, a bekötés a „megjött /
biztos / egy sorozat” pontokon bukik).

### D103. A LEVÉL HELYETT A KÉSZÜLÉK SAJÁT ÉRTESÍTÉSE (2026-10-13, Csaba: „igen”)

**Amiből jött:** a ⑥ (az értesítés-réteg) — a prototípus az értesítéseket kérésre e-mailben is kézbesítette (azonnal vagy
N óránkénti összefoglalóban, egy szerver küldte). P2P-n nincs szerver, ami levelet küldene (2. szabály: semmi ne múljon
egyetlen szolgáltatáson). A kérdés: jöjjön-e helyette a készülék saját értesítése, az operációs rendszer felé?

#### A DÖNTÉS

⭐ **Igen.** A prototípus kapcsolója és üteme (azonnal / összefoglaló N óránként) megmarad, de a koinoban az operációs
rendszer felugró értesítését kapcsolja: ugyanazokról az eseményekről, amiket az e-ember kipipált, amikor a koino fut (a
felület vagy az őrjárat). Az illesztő npm-csomag nélkül, a platform saját eszközével szól (Windows: a PowerShell
értesítése; Mac: `osascript`; Linux: `notify-send`; telefon: a Termux `termux-notification`-je), és CSERÉLHETŐ
(`KOINO_ERTESITO` — egy parancs vagy szkript, ami a címet és a szöveget kapja). Ha egy gépen nincs ilyen eszköz, a program
kimondja (D19); a postafiók attól még él.

#### ✅ MEGÉPÜLT (2026-10-13)

⭐ **Mit jelezzen** (`ertesites.js` `keszulekErtesitesei` — tiszta számítás): kikapcsolva semmit (és nem gyűjt — a
bekapcsolás után nem jön a múlt); azonnal az új tételek, legfeljebb öt, a többiről egy „és még N”; összefoglaló módban a
tételek gyűlnek, és ha az időköz letelt, EGY értesítés a számukkal (az első bekapcsoláskor az időköz onnan indul). Az
állapot a postafiókban (`kezbesites`: mikor ment ki utoljára, mennyi gyűlt, a legutóbbi hiba). ⭐ **Hogyan** (`js/felulet/
eszkozErtesites.js`): a platform saját eszköze — Windowson a PowerShell felugró értesítése (WinRT, a PowerShell
alkalmazás-azonosítójával), Macen `osascript`, Linuxon `notify-send`, Termuxon `termux-notification` —, és a cserélhető
`KOINO_ERTESITO`. ⛔ A szöveg soha nem héjon át megy (érvként, Windowson környezeti változóban) — egy cím nem lehet
parancs; a hiba visszajön, nem dob. ⭐ **Ki számol:** a felület ÉS az őrjárat (percenként legfeljebb egyszer) — hogy zárt
lapnál is jöjjön az értesítés; a két folyamat egy zárral váltja egymást (`ertesitesTarolo` `zar` — a mappa létrehozása
atomi, az elhalt folyamat zárja 60 mp után elesik), a kiküldés a záron kívül megy. ⭐ **A lapon** a modál bájtra a
prototípusé; a koinos többlet a betöltés után átírja az e-mail kapcsoló és az ütem feliratait („A készülékem is jelezzen
(felugró értesítéssel)”, „egy értesítés, benne az időszak értesítéseinek száma”), és engedi a kapcsolót (a prototípus az
e-mail cím hiányában letiltaná); a megjegyzés kimondja, mi történik, és ha legutóbb nem sikerült, miért. Elágazás 144–147.
Próbák: három modul-próba (mit jelez — a kapcsoló, az öt, az időköz; a platform parancsa — a szöveg nem a parancsban; a
kiküldés egy valódi próba-szkripttel és a hiányzó eszköz) és a bekötés (`parancssorProba.js`: két készülék — a lapról
bekapcsolt értesítés, a felület bezárva, az őrjárat a cserében megkapja a gyereket, kiszámolja, és a cserélhető
értesítő fájlba írja) — mind rontással. Windowson egy valódi felugró értesítéssel is kipróbálva.

### D28. A BELÉPÉSI ADATOK — amit a koino elvár (2026-08-27, Csaba)

> „Szeretném, hogy a közösségbe úgy tudna valaki belépni, hogy már megadta azokat a
> **kötelező adatokat, amit az adott koino elvár**. Az első koinot én fogom létrehozni, és
> én szeretném, hogy megadják a **teljes nevüket és a lokációjukat is, település
> szintig**." — Csaba

#### 1. Az adatot nem „megadod egy szolgáltatónak", hanem ALÁÍROD MAGADRÓL

| Ma | A Fázis 2-ben |
|---|---|
| kitöltesz egy űrlapot, a szerver eltárolja — az adat **nála** van | **te állítod magadról, aláírva**: *„én, ez a kulcs, azt mondom magamról, hogy…"* |

#### 2. A valódiságát a TANÚSÍTÁS adja, nem az ellenőrzés

A rendszer nem tudja és nem is akarja ellenőrizni, hogy tényleg úgy hívnak-e. **Aki
behívott, az ismer** — és a D18 szerint ő tanúsítja, hogy valódi, külön ember vagy.

> **Ez már ma is így működik:** a mai meghívónál a kibocsátó megadja a meghívott **teljes
> nevét**, és a regisztrációs űrlap előre kitöltve nyílik meg. A séma kommentje ki is
> mondja: *„a kibocsátó tanúsítása a névre is kiterjed."* A Fázis 2 ezt folytatja.

#### 3. Koino-paraméter: mindegyik maga mondja meg, mit vár el

Csaba első koinoja: **teljes név + lokáció település szintig**. Egy másik koino kérhet
mást, vagy semmit — ugyanaz a paraméter-szabadság, mint a küszöböknél (D13/b, D25).

#### 4. ⭐ KÉT ESEMÉNY, NEM EGY

```
Belepes  { koino }                    → a tagság TÉNYE: „csatlakozom"
Profil   { koino, nev, lokacio }      → az ADATAID: „ezt mondom magamról"
```

**Négy indok, amiért nem egyben:**

| # | Indok |
|---|---|
| 1 | **A költözés ne hamisítsa meg a belépés dátumát.** Egy eseménnyel új „belépést" kellene aláírni — mintha most csatlakoztál volna |
| 2 | **A tagság bizonyítéka ne tartalmazzon személyes adatot.** A létszám-rangsorhoz (D25) a tagságok bizonyítékai kellenek — ha a név bennük lenne, a létszám ellenőrzése egyben **a névsor kiadása** is volna |
| 3 | **Törölhető legyen a név, a tagság elvesztése nélkül.** Egy üres Profil-esemény leveszi az adatokat (az utolsó számít), miközben tag maradsz |
| 4 | **Koinonként külön profil** — az azonosság közös a térben, a megjelenés helyi (D25) |

**A felületen ez nem látszik:** egy űrlap, egy „Belépés" gomb — a háttérben két aláírás.
*(Pontosan úgy, ahogy ma is: gondolat létrehozásakor két esemény születik — a gondolat és
a tudatpont —, de a felhasználó egy gombot nyom.)*

#### 5. Az adat rétege (H6)

| Adat | Réteg |
|---|---|
| `Belepes` (a tagság ténye) | `lanc` — aláírt cselekvés; ebből számolható a létszám |
| `Profil` (név, lokáció) | `gondolat` · **`szemelyes`** |

> **A D6 tehát sértetlen:** a tartós magban csak az van, hogy *„ez a kulcs egy valódi,
> külön ember"* — a **nevedről ott egyetlen bit sincs**.


### D29. A FUTTATÓKÖRNYEZET — a koino ÖNÁLLÓ PROGRAM, nem böngésző (2026-08-28, Csaba)

> „Úgy érzem, hogy nagyon a böngészőkhöz akarunk igazodni. […] az elsődleges cél az, hogy
> az se kelljen hozzá." — majd: „Tulajdonképpen hagyjuk is el a böngészős részt, mert csak
> bezavar. **A tiszta P2P kapcsolatra koncentráljunk.**" — Csaba

#### Mi váltotta ki

A Szakasz 2 (a kapcsolat) tervezése közben derült ki, hogy **minden akadály, amibe
belefutottunk, böngésző-korlát volt**, nem koino-probléma: a tartós tárolás kérése nem
teljesült · a böngésző `.local` álnévre cseréli a saját címeit (amit másik hálózat nem tud
feloldani) · a kriptográfia csak „biztonságos környezetben" megy · `file://`-ból nem
tölthető modul · és a lap bezárásakor a csomópont eltűnik.

**A döntő szempont:** a böngészőben egy lap **nem tud fogadni kapcsolatot** — nem figyelhet
porton, és nem mutathat címet magáról. Ezért kell neki jelzőpont, STUN és továbbító.
*Vagyis az az infrastruktúra, amitől a P2P-ben szabadulni akarunk, jórészt a böngésző
korlátaiból következik, nem magából a P2P-ből.*

#### Amit a mérés mutatott (2026-08-28)

A koino **magja már ekkor is futott böngésző nélkül**, változtatás nélkül: kanonikus alak,
SHA-256 lenyomat, **Ed25519 aláírás és ellenőrzés**, szabály-réteg, állapotszámítás,
döntéshozatal — mind rendben Node alatt. A böngésző-függés **két fájlban** volt (a tár), és
a fejlesztői nézetben. Ez nem szerencse: a domain-logikát végig tiszta függvényként írtuk,
és az időt is bemenetnek vettük.

#### A döntés

| | |
|---|---|
| **A koino** | önálló program, ami a készüléken fut. Nincs telepítendő függősége (a kriptográfia a futtatókörnyezet WebCryptójából jön). |
| **A tár** | hozzáfűzhető fájl, soronként egy aláírt esemény — a git mintájára: nem módosítunk és nem törlünk. |
| **A böngésző** | később lehet **egy kliens**, de nem ő szabja meg, mire képes a koino. A Szakasz 1 böngészős nézete és próbaoldalai megszűntek (a git történetében megmaradnak). |
| **A nyelv** | változatlanul JavaScript — **a D23 nem sérül**: ott a NYELVRŐL volt szó, itt a FUTTATÓKÖRNYEZETRŐL. |

#### Mit jelent ez a Szakasz 2-re

A natív futtatókörnyezetben a koino **kinyithat egy portot és figyelhet**. Ezzel a
„szolgáltató nélkül" kérdés végre **mérhetővé** válik, három fokozatban:

1. **jelzőpont** — a bemutatkozás átvitele; lehet akár egy ember is (QR-kód, üzenet). Nem
   függés, csak postás;
2. **STUN** — „mi a nyilvános címem?"; NAT mögött a készülék ezt magától nem tudja. Pár
   csomag, gondolatot nem lát, bárki futtathat ilyet — **és kihagyható, ha van globális
   IPv6** (a fejlesztő gépén mérve: van, a routertől);
3. **továbbító (TURN)** — csak ha a közvetlen út nem jön össze. **Ez a drága függés**, és
   a gyakoriságát meg kell mérni, nem megbecsülni.


---

### ⭐ AZ ALSÓ SÁV (Csaba kérése, 2026-10-15 — nem D-szintű döntés)

> *„Az alsó sáv helyett a tetejére helyezted az alap információkat, és a főhamburger menüt. szeretném, ha az alsósávot is
> megcsinálnád. ha tudjuk, akkor a csere lejárati idejét, jelezhetnénk, az alsó sávon, és egy automatikus frissítést is
> használhatnánk, miután a csere megtörtént.”*

✅ **MEGÉPÜLT (2026-10-15).** A prototípus alsó sávja a helyén: a fő menü, a vissza/előre gombok (a prototípus
történet-kezelőjével, Alt+←/→), és az infók — a név, a szabad tudatpont, és a számok, amelyek itt a KÉSZÜLÉKEN ismert részéi
(9. szabály; a lap képéből, `helyiStatisztika`). A koinos többlet a sáv végén a CSERE: „🔄 2 perce +3 · ⏭ 0:42” (az utolsó
csere ideje és hozama, a következő kör visszaszámlálása; ha az őrjárat nem fut, kimondja), a súgóban a részletek, és a
feliratra kattintva azonnal frissít. ⭐ Ha egy csere új eseményt hozott, a lap magától frissül — csendben, a kiválasztás
helyén, nyitott modál alatt vár. A cserét az őrjárat végzi, ezért egy helyi feljegyzés (`csere.json`) köti össze a kettőt
(`csereAllapot.js`). A felső sáv kimaradt (a rendezés és az új gondolat a fő menüben), a tér a menüből nyílik. Lelet: a fő
menü értesítés-számlálója a ⑥ óta 0-t mutatott — javítva. Elágazás 148–152. Próbák: a csere-állapot modul-próbája (5,
`csereAllapotProba.js`), a számok (`pakliProba.js`), a bekötés (`parancssorProba.js`: egy végig futó felület látja a
másik folyamat — az őrjárat — körét és a csere hozamát, és a számok a csere után nőnek) — mind rontással; böngészőben két
készülékkel kipróbálva (a gyerek a csere után kézi frissítés nélkül megjelent).

### D104. A KIFUTÁS: A PONT LEVÉTELE UTÁN MÉG 24 ÓRÁIG TARTOM A SZELETET (2026-10-15, Csaba: „rendben”)

**A lelet (a telefon + laptop kézi próbája, 2026-10-14):** *„a módosítási egyezményt a telefonról nem tudtam eltüntetni,
pedig levettem róla az összes tudatpontot.”* Az események szerint a telefon 16:58-kor vette le a pontját, a laptop 16:59-kor.
A laptopon a szerkesztési egyezmény helyesen eltűnt (D14). A telefon viszont a szigorú (b) alatt a levétele PILLANATÁBAN elengedte a
szeletet (a vállalás a pozitív pontú szeletekből számolódott — D75/1), ezért a cserében már nem vett részt benne, a laptop
egy perccel későbbi levételéről soha nem értesült, és a régi 1 pontját látta — a szerkesztési egyezmény nála életben maradt. ⛔ *Aki
elengedi a szeletet, az az utolsó állapotáról lemarad.*

**A három lehetőség:** (A) kifutás — a pont levétele után a készülék még egy ideig tartja a szeletet · (B) egyszeri
lekérés az elengedés után — ⛔ épp ezt az esetet nem javította volna (16:58-kor a laptop pontja még állt) · (C) csak jelezni
a lapon. ✅ **Csaba: (A).**

#### ✅ MEGÉPÜLT (2026-10-15)

⭐ A vállalás (`vallalas.js` `vallalasSzamitasa`) a saját láncomból azt is megjegyzi, mikor vettem le egy szeletről az
utolsó pontomat (pozitívról 0-ra — a saját eseményem `ido`-ja, a saját órám); ha azóta `KIFUTAS` (24 óra) még nem telt el,
a szelet vállalt marad (`kifuto`: mikor jár le). Ha újra pontot teszek rá, nem kifutó; ami soha nem volt pozitív, az nem
fut ki. ⭐ Minden fogyasztó egységesen kapja, mert a vállalásból számol: a részvétel a cserében (`reszvetelHalmazom`), a
tömörítés (a kifutó szelet a tartós tárban marad; a lejárat után a napi tömörítés viszi az átmenetibe), a törzs kiszolgálása,
a lap tartott-kérdése. A D14 a kifutás alatt megkapott 0-s eseményből ítél (a 0 pont tudás), és a kifutás után is: amíg a
pont-események bármelyik tárban megvannak, az entitás nem tér vissza. A `vallalas` parancs kiírja a kifutó szeleteket és a
lejáratukat. A próbák a környezetből állíthatják (`KOINO_KIFUTAS`, ms; 0: nincs kifutás). ⚠️ A vállalás helyi: semmit nem
dönt el a koinoban (D17 áll), és a terhe a saját tevékenységemmel arányos (egy nap levételei — a „végtelen” próbája).

Próbák: a modul-próba (`atmenetiProba.js`: a kifutás kezdete a levételtől, a 24 órás határ, az újra pontozott és a soha nem
pozitív szelet) és a bekötés (`parancssorProba.js`: a terepi eset két készüléken — a telefon („alap”) leveszi a pontját,
a laptop („mindent”) később; a csere után a gondolat a telefonon is eltűnik) — mindkettő rontással; a bekötés rontása
(`KOINO_KIFUTAS=0`) pontosan a terepi hibát hozza vissza. Elágazás 153.

### D105. A KERESŐ-RÉTEG ALAKJA (D101 ⑦): HASH A DHT-N, KÉT KULCS SZAVANKÉNT, TAG-TULAJDONOSOK, OSZTÓDÓ FIÓK (2026-10-15, Csaba: „minden javaslatodat elfogadom … ezt leszámítva”)

**Az alap:** a kereső-réteg átvizsgálása ([`kereso_reteg_atvizsgalas.md`](kereso_reteg_atvizsgalas.md), K1–K6, 2026-10-13),
a 2026-10-15-i átnézés (a 7. szakasz: K7 — a gyakori szavak, K8 — a 16 bites darab-szám, és a K3 ára), és az átbeszélés két
új szempontja (a K2-nél a magyar toldalékok, a K3-nál a nem tag szerző). ⭐ A kép: a kereső-réteg a gyökér-darab mozdulata
(D95/4), a kulcs a cím egy szavának lenyomata; a bejegyzés maga a létrehozó esemény (aláírt, a címmel — számított,
hamisíthatatlan); a fiókot a saját tartói tartják és hirdetik, a szerző felajánlja, a kérdező több tartót kérdez és egyesít.

**Csaba döntései:** *„minden javaslatodat elfogadom, »Javaslatom: (A), most tágítsuk, például 48 bitre (ez gyakorlatilag
végtelen).« ezt leszámítva, addig, ameddig át nem pontosítjuk, a gyakorlatilag végtelen fogalmat.”*
- **K1 (A)** — hash szerinti elhelyezés a meglévő DHT-n (a gyökér-darab mintája, vakított téma), a társak a bizalmi
  hálóból; több tartó, egyesítés — az elhallgatás így elérhetőségi kérdés; zárt koinoban a nem tag a fiók tartalmához nem
  jut.
- **K2 (C)** — minden szó két kulcs alatt: az egész szó és az első négy betűje (a négynél rövidebb szó csak egészében); a
  kérdés a szóeleje-fiókot (az őrző a címekben a kérdezett szóelejére szűr) és a pontos alak fiókját kérdezi. Az ok: a
  magyar toldalékol (a „park” a „parkban”-t csak így találja; a helyi alj szórészletre keres). Szótár és nyelvtani
  értelmezés nincs (5.1); a tőváltozás kimarad. ⭐ Az index puha állapot (K5): a kulcs-séma később egy átmeneti időszakkal
  váltható, a koino magja nélkül.
- **K3 (A)** — a hálózati kereső csak a legalább két különböző, ELLENŐRZÖTT TAG tulajdonosú gondolatot adja; rögzített,
  nem közösségi paraméter (SK10, 5.8); a helyi alj és a létezés nem szűr. ⭐ A nem tag szerző születése a küszöbtől
  függetlenül sem kerül az indexbe (a kulcs ingyen van, a tudatpont-keret csak a tagot köti — D93/1). A tagság a tagsági
  csomagból, szerzőnként gyorsítótárazva (a tagsági kísérő gépe — D95/2); a küszöb a felajánlás pillanatáé, a megújítás
  frissíti.
- **K4 (A)** — a felajánlás a csak küldő úton: a szerző (és aki a gondolatot tartja) a fiók tartóit a DHT-n megkeresi és
  bekopogtat (a függő kérelem gépe — D92/1), kézbesítés-nyilvántartással; a tartók egymás közt a cserében egyeztetnek.
- **K5 (A)** — 30 napos halványulás; a gondolat tartói közül néhány („soros”) újít, amíg a gondolat él — nem mind.
- **K6 (A)** — előbb a 75. mérés (szimuláció): Zipf-szerű szavak, a fiók osztódása, a tagság-ellenőrzés ára, a kettős
  kulcs, a megújítás forgalma, a válasz-arány az elérhetőség mellett, a tárolás készülékenként; csak utána építés.
- **K7 (A)** — a túl nagyra nőtt fiók a gondolat saját lenyomata szerint tovább osztódik (a darabjait más készülékek
  tartják, a fiók gazdája kimondja); a gyakori szóra minta, a ritkára teljes válasz; a több szavas kérdés a legritkább
  szava fiókjához megy, és a tartó a többi szóra helyben szűr (a bejegyzés a teljes címet hordozza).
- ⏸️ **K8 NYITVA** — a darab-szám szélessége a „végtelen” pontos mércéjén múlik, amit Csaba előbb pontosítani akar. A
  kérdés és a három lehetőség (belső mérce · levezetett mérce kimondott tartalékkal · a kettő együtt — ajánlás) az
  átvizsgálás 8. szakaszában.

**A sorrend:** ① a 75. mérés → ② a szó és az index-darab (a K8 után) → ③ a tartás és a hirdetés → ④ a felajánlás → ⑤ a
kérdés → ⑥ a halványulás → ⑦ a Keresés modálja a hálózati találatokkal. Elágazás 154.

✅ **① A 75. MÉRÉS (2026-10-16, `keresoMeres.js` — az eredmények 75.): a D105 alakja kiállja.** A K7 nélkül a gyakori szó
fiókja (a „nem”: a címek ~5%-a) a koinoval lineárisan nő — egymillió gondolatnál egy készüléken ~31 MB; osztódással (B =
256) ~1,4 MB a legtöbbet tartónál, ~0,5 MB átlagosan, és nem nő a koinoval. A K2 (C) a tőre keresve a „legalább 10
találatot” 47–72% helyett 91–96%-ban hozza. Az első válasz 1 perces körrel medián 1 perc. ⭐ A mérés két paramétert ad a
②–④-hez: a darab **B = 256** (kisebbel a teher simább, de a teljesség romlik), és a tartó tagság-gyorsítótára a régiója
szerzőinél nagyobb (**4096**); az új tartó első kitöltése (~8,4 MB egymillió gondolatnál) a háttérben jöjjön, a tagsági
kísérők gépével.

✅ **② A SZÓ ÉS AZ INDEX-DARAB (2026-10-16, `keresoReteg.js`) — a tiszta számítás, hálózat nélkül:** a cím szavai (NFC,
kisbetű; a betűk, a hozzájuk tartozó jelek és a számjegyek egybefüggő sora; ékezet-összevonás nincs; a hossz jelekben), a
kulcsok (K2 (C): `e:` az egész szó, `p:` az első négy jel — a háromjeles csak egészében, a négyjeles csak a szóeleje alatt;
egy cím legfeljebb 32 kulcs, az elejéről), a kérdés fiókjai és a szűrő (`cimIllik`: minden kérdés-szó egy cím-szó ELEJE),
a bejegyzés (csak a címet viselő `GondolatLetrehozas` — gondolat, kategória, gondolattípus), az osztódás (K7:
`osztodasMelysege`; a gondolat darabja a SAJÁT lenyomatából, egymásba ágyazva; a darabok helye a fiók nevéből és a
darabból, egymástól független), a régiók (a gyökér-darab alakja `k` jellel; a készülék a gyökér-darabjától független
helyen; a mélység becslése a saját régióból, cél 512; a DHT-téma vakított). ⭐ A darab-számítás KÖZÖS a gyökérrel
(`cimjegyzek.js`: `darabLenyomata`, `lenyomatDarabja`, `darabKulcsa`/`darabKulcsBol` a `g`/`k` jellel, `melysegBecslese`,
`darabMelysege`, `keszulekDarabjai`, `keszulekDarabKulcsai`) — a gyökér függvényei vékony burkolók, bájtra ugyanazt adják
(a kiemelés előtti változattal 1500 összevetésben 0 eltérés). Próbák: `keresoProba.js` (10) — négy rontással (szóeleje
nélkül négy bukik, köztük a tőre keresés; osztódás nélkül a K7; a gyökér sójával a független hely; NFC nélkül a szavak).

Elágazás 156.

✅ **K9 — A MÓDOSÍTOTT CÍM (2026-10-16, Csaba: „A módosított címre legyen az (A): a tulajdonos a születést a címet adó javaslattal ajánlja fel, a kérdező a találat után ellenőriz.”)** A bejegyzés a születés
(aláírt, a címmel); ha egy elfogadott szerkesztési egyezmény átírja a címet, a tulajdonosok készülékén a cím a lezárás után
az új (a szerkesztési végrehajtás rávezeti — új esemény nélkül), de a kereső TARTÓJA (egy véletlen készülék a szó régiójában)
a döntés bemenetei nélkül ezt nem tudja kiszámolni. Ezért: a bejegyzés a születés + a címet adó szerkesztési javaslat (módosítás)
(aláírt); a felajánló és a megújító a tulajdonos (K4–K5), aki a mai, számított címet ismeri; a tartó az aláírásokat, a
szerkesztési javaslat célját (erre a gondolatra szól) és a cím szavát ellenőrzi — az elfogadást nem; a kérdező a találat után a gondolatot
a tartóitól elkéri, és a valódi címével szűr (a kereső a megtalálás rétege, nem dönt — 5.7). A régi cím bejegyzését a
tulajdonos többé nem újítja: 30 nap alatt elhalványul. Ára: egy el nem fogadott szerkesztési javaslat címe is felkerülhet, ha valaki
felajánlja — a K3 (két tag-tulajdonos) és a kérdező szűrője fogja meg. Elágazás 157.

### D106. A „VÉGTELEN” MÉRCÉJE: A KOINO SAJÁT HATÁRA, ÉS A KIMONDOTT KIVÉTEL (2026-10-15, Csaba: „A (C)-t választom”)

**A kérdés** (a D105 K8-a nyomán): Csaba a darab-szám szélessége előtt a „gyakorlatilag végtelen” fogalmát pontosíttatta.
A szó két állítást mosott össze: *nincs korlát*, és *van, de a valóságban nem érjük el* — az utóbbi egy feltevésen áll a
valóságról (az IPv4 32 bitje 1981-ben „gyakorlatilag végtelen” volt; 2011-re elfogyott, mert a használatról szóló feltevés
változott).

**A megkülönböztetés:** a *teher-korlát* egy készülék munkáját fogja meg (K = 3 kötés, ≤ 3 cím, 8 raj-tartó, 20 MB
átmeneti tár, a bizonyítékok hossza) — ezek a „végtelen” eszközei: ettől nem nő a teher a koinoval. A *méret-korlát* egy
szám, ami a koinoval nőne, de rögzített szélességű: ha a koino kinövi, vagy a teher kezd nőni, vagy a szám nem ábrázolható.
Az átnézéskor három ilyen állt: a gyökér-darab 16 bites száma, a tagsági lánc 64-es mélység-korlátja, és a kanonikus alak
„biztonságos egész” határa (2^53).

**Csaba döntése — (C):** *„A (C)-t választom: az (A) a szabály, a drága helyen kimondott (B)-kivétel.”*
- **A SZABÁLY (A — a belső mérce):** egy méret-korlát se legyen szűkebb, mint a koino SAJÁT határa — az azonosító-tér: egy
  entitás neve a 256 bites lenyomata, és ~2^128 entitás fölött két név véletlenül egybeeshet; ennél többet a koino semmilyen
  formában nem tud megkülönböztetni. Feltevés nélküli.
- **A KIVÉTEL (B — a levezetett mérce):** ahol a szabály betartása drága, ott KIMONDOTT kivétel áll, a koino szabályaiból
  levezetett legnagyobb mérettel (az e-ember élő, külön ember — D18/1 → legfeljebb az emberiség, ~10^10; élő entitás csak
  ponttal — D14, fejenként 10 000 pont → legfeljebb ~10^14 élő entitás) és a tartalékkal, EGY HELYEN leírva (a CLAUDE.md
  „végtelen” szakasza).
- **Ma egy kivétel:** a kanonikus alak „biztonságos egész” határa (2^53 ≈ 9·10^15 — `kanonikusAlak.js`, az összegző fa
  összegei, az össz-pont bemondása — `osszegzoFa.js`, `osszPont.js`): egy ág össz-pontja (legfeljebb e-ember × 10 000) ~900
  milliárd e-emberig pontos, az emberiség ~87-szereséig. A nagy egészek a kanonikus alakban (a „legveszélyesebb részlet”)
  formátum-szintű munka lennének.
- **Az ellenőrizhető alak:** minden rögzített számnál a kérdés: *a koino saját határa előtt áll-e meg?* Ha igen, vagy
  tágítjuk, vagy kimondott kivétel lesz belőle — a számmal és az indoklással. A „gyakorlatilag” szó nem érv.

**A K8 (a D105-ből) ezzel:** a darab-szám a lenyomat annyi bitje, amennyi a mélységhez kell, legfeljebb
`GYOKER_MAX_MELYSEG` = 144 — amennyi a 43 jeles kulcsba fér (a koino határához ~120 bit kell, a kereső-réteg indexéhez —
gondolatonként ~10 bejegyzéssel — ~124).

#### ✅ MEGÉPÜLT (2026-10-15) — a K8

⭐ `cimjegyzek.js`: `GYOKER_MAX_MELYSEG` = 144; `gyokerLenyomata` (a darab-számítás lenyomatának első 144 bitje, `BigInt` —
a JS-szám 2^53 fölött pontatlan); `gyokerDarabja` `BigInt`-et ad (16 bitig ugyanazt a számot, mint előtte); a kulcsban a
darab jegyeinek száma a mélységből jön (16-ig négy, 34 nullával — bájtra a régi kulcs; fölötte ⌈m/4⌉, a 144-es mélységen
36, két nullával), és egy darabnak egyetlen kulcsa van (a jegyek száma kötött); `darabbaEsik` a gyökér-lenyomatból; a
mélység becslése a saját darab maradékát szűri tovább (a munka a darab méretével arányos); a nyitás gyökér-jele (`gyd`)
egy helyen íródik és olvasódik (`gyokerJelSzovege`, `gyokerJelOlvasasa` — a mélység legfeljebb három számjegy, 144-ig).
A `vonal.js`, a `szeletEgyeztetes.js` és a `koino.js` (a mélység becslése, a tömörítés, a függő kérelem szomszédos
mélységei, a `cimjegyzek gyoker` parancs) a gyökér-lenyomatból számol, a mélység 144-ig. ⚠️ Visszafelé: 16 mélységig minden
kulcs és DHT-téma bájtra a régi — a mai koinokban és a telefonnal semmi nem változik (a 16-os mélységen a ±1 szint a 17-est
is hozza; a régi program a nyitás jelét a sorrend szerint ugyanígy olvassa). A gyökér-darab nem állapot-befolyásoló (azt
mondja meg, ki mit tart, nem azt, mi a koino állapota) — a D66 nem érinti.

Próbák: négy új (`gyokerDarabProba.js`: a kulcs oda-vissza 144-ig és 16-ig bájtra a régi alak, egy darab = egy kulcs ·
az egymásba ágyazás 144 bitig · a mélység 16 fölött a saját darabból (sűrű darab → 21), a ±1 szint 16-on · a nyitás jele),
a meglévők `BigInt`-re igazítva; rontás (`GYOKER_MAX_MELYSEG` = 16): pontosan a négy D106-próba bukik.

⏸️ **A szabály másik következménye (külön lépés):** a tagsági lánc 64-es mélység-korlátja (`MELYSEG_KORLAT`, és a 2.
lépcső szúrópróbájának útja) az (A) szerint szűk: a természetes lánc (63. mérés: egymillió tagnál ~13 lépés, lépésenként
~2,9-szeres) ~10^29–10^30 tagnál éri el, a koino határához ~85 kell. A felemelése olcsó (a legrosszabb bizonyíték kétszer
hosszabb), de ⚠️ állapotot befolyásoló állandó (D66 — a tagság a döntés bemenete): éles koino előtt kell megtenni. Elágazás
155. → ✅ **D113** (2026-10-19): 256 — ⚠️ a fenti „~10^29–10^30” az ÁTLAGOS mélység volt; a korlát a legmélyebb tagnál dönt
(78. mérés: a 64-et ~1,3·10^11 tagnál elérte volna).

### D107. A KERESŐ-RÉTEG TARTÁSA, HIRDETÉSE ÉS FELAJÁNLÁSA — L1–L4 (2026-10-16, Csaba: „Az L1–L4 javaslataidat elfogadom, mehet a ③.”)

**Az alap:** a ③–④ átvizsgálása ([`kereso_reteg_atvizsgalas.md`](kereso_reteg_atvizsgalas.md) 11. szakasz). A kódból: a csak
küldő út csak a saját eseményeket ajánlja fel, a kereső-bejegyzés viszont a TULAJDONOS csomagja (a születés + a címadó
szerkesztési javaslat — K9 — + két tag-tulajdonos pont-eseménye — K3); a csomag pont-eseményei a tartós tárban a saját állapotot torzítanák;
a K5 és a raj együtt rést nyit (a lejárt bejegyzés egy másik tartótól visszajöhet).

**Csaba döntései — mind (A):**
- **L1 — külön KERESŐ-TÁR:** puha állapot, a koino állapotába nem számít bele; korlátos és eldobható (mint az átmeneti tár
  — B/2); ugyanazon a kapun íródik (`esemenyMentese` a tár három műveletével — 3. szabály).
- **L2 — a régió tartói a CSERÉBEN egyeztetnek, a régió kulcsa alatt** (a gyökér-darab mintája — D95/4): a NYITÁS-ban egy
  rövid jel, a vonal a régió kulcsánál a kereső-tárat olvassa és írja; a társakat a DHT-n a régió témáján találják meg, a
  változást a raj kör viszi körbe (D97/2); csak a különbség utazik.
- **L3 — ALÁÍRT MEGÚJÍTÁS:** a tulajdonos 30 naponként egy kis aláírt megújítást ad (a bejegyzés + az idő — nem esemény, a
  láncát nem növeli); a bejegyzés az utolsó megújítása után 30 nappal BÁRKINÉL lejár; a tartók a megújítást a bejegyzéssel
  adják tovább; a jövőbe dátumozottat (a tartó órájához képest > 1 nap) a tartó elveti.
- **L4 — a felajánlás a KÉRELEM GÉPÉN, új fajtával (`FELAJANLAS`):** a tulajdonos a régió tartóit a DHT-n keresi és
  bekopogtat (D92/1), átadja a csomagot; a tartó ugyanazon a kapun ellenőriz, a kereső-tárába tesz; ha a fiók osztódott (K7),
  kimondja, és a felajánló a darab régiójába viszi.

**A sorrend:** ③ a kereső-tár, a régió a cserében, a hirdetés és a raj (L1, L2) → ④ a felajánlás és a megújítás (L3, L4) →
⑤ a kérdés → ⑥ a halványulás → ⑦ a modál.

✅ **③a MEGÉPÜLT (2026-10-17):** a kereső-tár (`keresoTar.js`) — a BEJEGYZÉS az egység (egy gondolat egy fiókban: a fiók, az
osztódás, a csomag, a megújítás), az azonosító a tartalom lenyomata, a csomag a kapun, fiókonként a frissebb, korlátos (16 MB);
a kézi út a `kereso` parancsban (`felajanl`, `behoz`, `kivisz`). Az építés alakja és a K10 kérdése (az új készülék mélysége —
a gyökér-darabot is érinti): a kereső-átvizsgálás 12. szakasza. Elágazás 166.

✅ **③b–③c MEGÉPÜLT (2026-10-17) — a ③ kész:** a régió a cserében (a NYITÁS `kd` jele, a legsekélyebb közös eltérő régió, a
bejegyzés-azonosítók tartomány-egyeztetése, a `BEJEGYZES` átadás, a fogadó helye és kapuja), a régió témájának hirdetése, a
régió-társak a DHT-ról a kör céljai közé, és a régió a rajban. Elágazás 167–168. ⏭️ A ④ (a felajánlás, a megújítás) — előtte
a K10 (✅ D110).

✅ **④a MEGÉPÜLT (2026-10-18):** az aláírt megújítás (a tulajdonos személyes kulcsával, a gondolat minden fiók-bejegyzésére
egy aláírás, egy napnál jövőbeli nem), a lejárat (a megújítás + 30 nap, bárkinél ugyanaz — a lejárt nem kerül be és nem
megy tovább), a soros (20. / 25. nap), az őrjárat óránkénti kereső-tömörítése. Elágazás 170.

✅ **④b MEGÉPÜLT (2026-10-18):** a tagság (K3) — csak az ellenőrzött tag-szerzők bejegyzése kerül az indexbe; a függő nem megy
tovább, korlátos, és előbb esik ki; a tagságot a csere tagsági köre és a kézi út kísérői hozzák. Elágazás 171.

✅ **④c MEGÉPÜLT (2026-10-18) — a ④ kész:** a felajánlás a kérelem gépén (`felajanlas` fajta; a tartó az osztódást is
kimondja), a felajánló régiónként (a kimondott osztódások szerint, a D110 mélységével, a megújítás újrahasznosításával), három
úton (közvetlenül, automatikusan az őrjáratban, fájlban). Elágazás 172. ⏭️ Az ⑤ (a kérdés).

✅ **⑤ MEGÉPÜLT (2026-10-18):** a kérdés — a terv (a leghosszabb szótól, a szóeleje-fiók, egy nem osztódott fiók válasza
teljes, az osztódottból minta), a kérelem `kereses` fajtája, a tartó a teljes kérdésre szűr és a kísérőket adja, a kérdező
maga ellenőriz (a tagságot is), a találat az átmeneti tárba; közvetlenül vagy a DHT-n talált tartónál. A ⑥ (a halványulás) a
④a-val megépült. Elágazás 173. ⏭️ A ⑦ (a Keresés ablaka a hálózati találatokkal).

✅ **⑦ MEGÉPÜLT (2026-10-18) — a kereső-réteg kész:** a Keresés ablaka a hálózati találatokkal — a felület a háttérben
kérdez, a találatok az átmeneti tárból a helyi listában jelennek meg (a `betoltes` jelre a lap újrakérdez); a NAT mögötti
tartóhoz a kérdés függő kérelemként megy (az őrjárat viszi, a lap figyel). Elágazás 174. ⏸️ **K11 (Csabánál):** a megtalált
gondolat tartói — a kártya többi része (szöveg, gyerekek) alapbeállítással nem érhető el
([`kereso_reteg_atvizsgalas.md`](kereso_reteg_atvizsgalas.md) 16. szakasz). ✅ **D111** (Csaba: „(A) Tartó-tipp”) — megépült.

### D108. A FELDERÍTÉS ÉS A KISZOLGÁLÁSI KERET (2026-10-17, Csaba: „1. igen 2. igen 3. (A)”)

**A kérdés (Csaba ötlete, 2026-10-17):** *„jelenleg az értesítések beállítása kezeli a kérelmeket, igaz? Arra gondoltam,
hogy inkább egy új rendszernek kéne kezelnie, és ez a felderítés lenne, ahol egy jó pár mindent be lehet állítani. pl.
melyik ágat milyen mélyen derítse fel, vagy hogy csak a fejléc, vagy body-t is, hány MB-ig szedheti össze az adatokat,
stb.”* ⚠️ A pontosítás: ma NEM az értesítés kér — a kérelmeket a lap nézetei indítják, ha hiányt látnak (a pakli, a
Struktúra, a Síkidom, a Keresés, a Tudatpontok — `lapHianyzoinakElkerese`), és a `kerelem` / `hozd` parancs; az
értesítés-réteg csak a tartott rész két pillanatképét veti össze. ⭐ A rés, amit az ötlet betöltene: egy ágat ma csak
tudatponttal lehet tartósan látni — a tudatpont viszont prioritás, nyilvános és korlátos. Csaba kiegészítése: *„felderített,
de tudatpont nélküli gondolatokat nem kell frissen tartani. viszont tényleg korlátoznunk kell valahogy, hogy ne lehessen
vele túl terhelni a készülékeket.”*

**A döntések:**
1. ✅ **A FELDERÍTÉS ALAKJA:** egyszeri PILLANATKÉP — a készülék egyszer elhozza a beállított ágat (melyik ág, milyen mélyen,
   szintenként a legjobb N az össz-pont szerint, csak a fejléc vagy a törzs is, hány MB-ig, körönként hány kérés), és nem
   tartja frissen; az átmeneti tárba kerül, SAJÁT kerettel (egy böngészés ne söpörje ki), és idővel eldobható; nem vesz részt a
   cserében, és nem ad értesítést. ⭐ A tudatpont marad a KÖVETÉS eszköze (a D101 M3 nem változik): ami pontos, az friss, és
   arról jön értesítés. Az újrafelderítés egy új pillanatkép. A beállítások helyi feljegyzések, nem események; a végrehajtó az
   őrjárat a meglévő kérelem-géppel (a legjobb-először bejáró — D102).
2. ✅ **A KORLÁT KÉT OLDALA:** a kérő beállításai (és a felső határaik) a SAJÁT készüléket védik (tár, mobiladat); ⭐ a
   valódi védelem a KISZOLGÁLÓNÁL van — amit a kiszolgáló nem ellenőriz, az csak illemtan (egy mohó vagy átírt program a
   kérő oldali korlátot nem tartja be). A KISZOLGÁLÁSI KERET: egy közös keret időegységenként (a panelen állítható), egy
   társ legfeljebb a részét kapja (a tábla-kulcs ingyen van — a közös keret a sok-azonosságos kerülőút ellen), elsőbbség (a
   saját cserém nem kerül a keret alá → a kötéseim és az ismert tagok → az idegenek), a keret fölött „később” (nem hiba: a
   kérő később vagy egy másik tartónál próbálja). A számok mérés után. Ma csak kérésenkénti korlátok vannak (50 fejléc,
   4000 esemény, 64 fájl × 2 MB, 16 kérés / kapcsolat, társanként egy munka, ablakonként 3 új bekopogó) — időbeli keret nincs.
3. ✅ **A SORREND — (A):** előbb a kiszolgálási keret (átvizsgálás + mérés: mennyibe kerül kiszolgálni egy-egy kéréstípust),
   mert a ma élő kérelem-utat is védi, és a kereső-réteg ④ (felajánlás) és ⑤ (kérdés) is erre épül → a kereső-réteg ③–⑦
   → a felderítés panelje és ütemezője.

🔍 **A FELDERÍTÉS ÁTVIZSGÁLVA (2026-10-18)** — [`felderites_atvizsgalas.md`](felderites_atvizsgalas.md), a **77. mérés**
(`bejaroMeres.js --felderites`) és a 74. mérés javítása (a G és a H kettőzött csomópontokat számolt; a D102 döntései
állnak, az abszolút idők rosszabbak). ⛔ Lelet: a fájl-tár nem korlátos. ✅ **D112** (Csaba: F1–F6 mind (A)) — lent.

### D109. A KISZOLGÁLÁSI KERET — KK1–KK6 (2026-10-17, Csaba: „minden javaslatodat elfogadom, mehetünk tovább.”)

**Az alap:** a kiszolgálási keret átvizsgálása ([`kiszolgalasi_keret_atvizsgalas.md`](kiszolgalasi_keret_atvizsgalas.md))
és a 76. mérés: a válaszok kicsik és korlátosak, kivéve a törzset (≤ 128 MB / kérés) és a nagy szeletet (≤ 2,1 MB); ⛔ a
számítás viszont a tárral nő (minden fejléc-kérelem a teljes állapotot újraszámolja — egy „mindent” tartónál 125 000
eseménynél ~1,1 s CPU kérésenként).

**Csaba döntései — mind (A):**
- **KK1 — a kérés ára korlátos:** a kiszolgáló a képét (az állapot, a döntések, az össz-pontok, a gyerek-jegyzék) a tár
  állása, az átmeneti tár változata és a vállalás szerint gyorsítótárban tartja, legfeljebb ~60 mp-ig — a keret előfeltétele.
- **KK2 — két mérce:** a kimenő bájt és a kérések száma, csúszó óránként (helyi feljegyzés).
- **KK3 — a társ:** zárt koinoban a személy (a `ki`), egyébként a tábla-kulcs (a kérelembe is bekerül — a kérő vele is
  aláírja a kézfogás átiratát), végső esetben a cím; a közös keret a sok-azonosságos kerülőút ellen.
- **KK4 — ami alá tartozik:** minden, amit másnak teszek (a kérelem mindhárom fajtája a kísérőkkel, a továbbadás, a
  fájl-randevú törzse, a csere azzal, aki nem a kötésem); a kötéseimmel folytatott csere nem.
- **KK5 — a számok (kiindulás, a panelen állítható):** „alap” készülék óránként 20 MB és 600 kérés, egy társ legfeljebb a
  negyede, az idegenek együtt legfeljebb a fele; „mindent” készülék 100 MB és 3000 kérés.
- **KK6 — a „később”:** a kérelemnél `KESZ` + `kesobb` (kompatibilis), a cserénél `KESOBB`; a kérő addig attól a tartótól
  nem kér, a raj másik tartójához fordul; a lap kimondja; a túl nagy törzs-válaszból a beférő fájlok mennek, a többire
  „később”.

**A sorrend:** ① a kép gyorsítótára (KK1) és a 76. mérés újra → ② a keret könyvelése (KK2–KK3, a tábla-kulcs a kérelemben)
→ ③ a kiszolgálás bekötése (KK4, az elsőbbség) → ④ a „később” a vonalon és a kérőnél (KK6) → ⑤ a beállítás.

✅ **① MEGÉPÜLT (2026-10-17):** a kiszolgáló képe gyorsítótárban (`koino.js` `kiszolgaloKepe` — a tár állása, az átmeneti tár
változás-számlálója, a vállalás és a bemondások szerint, ≤ 60 mp; a fejléc- és a törzs-kérelem használja), a fejléc-kép
(`kerelem.js` `fejlecKepe`: az össz-pontok, a gyerek-jegyzék, a lustán rendezett gyereklisták), és a fejléc-válasz LUSTA
ÖSSZEFÉSÜLÉSSEL (a lapos gyökér egy nagy koinoban minden kérésnél a teljes koinot a kupacba tette). A 76. mérés újra: egy
kérés 0,5–0,7 ms a tár méretétől függetlenül. Elágazás 161.

✅ **A KÉRELEM ÚTJA A KERETEN (2026-10-17):** a könyvelés (`kiszolgalasiKeret.js`), a kérő tábla-kulcsa a kérelemben (KK3), az
ítélet és a könyvelés a kiszolgáló KERELEM-ágán (a sorozat minden tagjára, a továbbadásra is), a „később” (`KESZ` + `kesobb`
— egy régi kérő üres válasznak látja), a részleges törzs (a keret maradékáig), és a `kerelem` parancs kimondja. Elágazás 162.

✅ **MEGÉPÜLT (③–⑤, 2026-10-17):** az idegen csere a kereten (a nyitás után `KESOBB` — tiszta vég; ha enged, a maradék bájtig
küld, a többit a következő csere hozza; a csere is könyvelődik), a kötés a keretben a RENDSZERES társ (a három legrendszeresebb
közül, ≥ 3 találkozás, az első ≥ 1 órája), a társ kulcsa egy helyen (zárt koinoban a személy, különben a tábla-kulcs), a tag jel
csak ellenőrzött tagságnál (nyílt koinoban a kérelemben bizonyított személy a lánca szerint), a ki nem szolgált kérelem nem csere,
a kérő a „később”-t mondót addig kihagyja, és a beállítás (`kiszolgalas keret <MB> <kérés>`; az elmúlt óra a `keret.json`-ből).
Két hibát a próba mért meg: a kapu `szabad`-ja nem tagság, és a „később”-t kapott kérelem nem csere. Elágazás 163–165.
⏸️ Maradt: a továbbadott válasz visszavitele nem könyvelődik; a lap a „később”-t a felderítés paneljével mondja ki.

### D110. A TANULT MÉLYSÉG — a K10 (A2) (2026-10-18, Csaba: „rendben. elfogadom a javaslatodat, mehetünk tovább” → a pontosításra: „(A2) Medián”)

**A rés:** a mélységet (a gyökér-darabét és a kereső-régióét is) minden készülék a SAJÁT darabjából becsüli; egy új (vagy
hosszan offline) készülék darabja üres vagy elavult, a becslése sekély, és egy nagy koino mély tartóival nincs közös kulcsa —
a cserében soha nem egyeztetnek, a felajánló a mély témán nem találja meg. A gyökér-darabnál ugyanez a rés állt (D95/4).

**A döntés (A2):** a készülék a társai bemondott mélységét (a NYITÁS `gyd` / `kd` jelének első tagja — a vonalon semmi nem
drágul) a tábla-aláírójuk alatt feljegyzi, és a mélysége legalább a FRISS (egy napnál újabb) társak mélységének ALSÓ
mediánja − 1, ha legalább két különböző társ mondta; CSAK MÉLYEBBRE (a saját becslés nagyobbja marad); egy nap után elévül.
Ugyanaz a szabály a gyökér-darabra és a kereső-régióra, egy helyen (`melysegTanulas.js`).

⛔ **Az elvetett feltétel** (a K10 (A) eredeti szövege: „csak amíg a saját darabja kevés”): a pontosításkor kiderült, hogy egy
régen jól szinkronban lévő, aztán hónapokig offline készüléket beragaszt — a darabja a régi, sekély mélység szerint „teli”,
tehát nem tanulna, és a megnőtt koino mély tartóival soha többé nem egyeztetne. A hazug társ ellen a MEDIÁN véd (a friss
társaim többsége kell, nem kettő); a mélyre tolás ára amúgy is csak az, hogy kevesebbet tartok (a többi tartó fedez).

✅ **MEGÉPÜLT (2026-10-18):** `js/csere/melysegTanulas.js` (a jegyzék alakja, a feljegyzés, a tanult mélység, az érvényes
mélység), `fajlTar.js` `melysegTarolo` (`<koino>/melysegek.json`), a vonal visszaadja a társ bemondott mélységeit
(`tarsMelysegei` — csak hitelesített tábla-kulccsal), a `koino.js` a csere után feljegyzi, és a `gyokerMelysegem` és a
`keresoRegioim` alkalmazza; a `kereso` és a `cimjegyzek` kiírja, ha tanult. Próbák: a modul (8, mind rontással — köztük az
eredeti „legnagyobb” és a „kevés” feltétel visszahozása), a vonal (a bemondott mélységek), és a bekötés (az üres készülék két
mélyebb társsal cserél, és a régióját utána a mediánjuk − 1 mélységen tartja). Elágazás 169.

### D111. A MEGTALÁLT GONDOLAT TARTÓI — a K11 (A): a tartó-tipp a találattal (2026-10-18, Csaba: „(A) Tartó-tipp”)

**A rés** (a ⑦ böngészős próbájának lelete — [`kereso_reteg_atvizsgalas.md`](kereso_reteg_atvizsgalas.md) 16. szakasz): a
keresés a gondolat bejegyzését hozza (a születés, a tulajdonosok pontjai), a kártya megnyílik — de a többi része (a szöveg, a
gyerekek, a szerkesztési és általános javaslatok) a gondolat SZELETÉNEK tartójától jönne, és egy friss készülék alapbeállítással nem éri el: a raj
semmit nem tud róla, a szelet DHT-témáját alapból senki nem hirdeti (D91/3), a lap függő kérelmének kopogtatója pedig a
szelet témájának párja, amit csak a hirdetők figyelnek.

**A döntés (A):** a kereső tartó a bejegyzés mellé megjegyzi, melyik KÉSZÜLÉK ajánlotta fel (a tábla-aláírója — a felajánlás
kérelme a kézfogás átiratára tett aláírással hozza, tehát ellenőrzött; a felajánló a tulajdonos, aki a szeletet vállalásból
tartja); a régió tartói közt a `BEJEGYZES` a tippet is viszi (az idejével), a kézi út `{ tipp }` sorokkal. A kérdés válasza
gondolatonként legfeljebb 2 tippet ad (tábla-aláíró, CÍM NÉLKÜL). A kérdező helyben jegyzi (nem a raj-jegyzékbe), és a
gondolatra vonatkozó függő kérelem a tipp készülékének KOPOGTATÓ TÉMÁJÁN jelentkezik — a tulajdonos készüléke a
címjegyzék-körében meglátja, és felém kopog, a NAT mögött is (a D92 fő útja). **Ár:** ~45 bájt találatonként, új DHT-téma
nincs. **Bizalom:** a hamis tipp elérhetetlenség, nem hamisítás (D6, 3. szabály). **Ami kiderül:** a kérdező megtudja, melyik
tábla-kulcsot használja a tulajdonosok egyikének készüléke — ugyanazt, amit bárki, aki vele cserél; cím az indexben nem
utazik. Elvetve: (B) a szelet-hirdetés (témánként ~0,65 MB/nap mindenkinek), (C) a továbbadás a kereső tartón át (a
magánszféra szempontjából erősebb, de terheli és lassabb), (D) semmi.

✅ **MEGÉPÜLT (2026-10-18):** `keresoTar.js` (a tippek — `tippek`, `tippFeljegyzese`, `tippekAlakja`; gondolatonként ≤ 4,
≤ 4096 gondolat, 30 nap; külön fájl, `tippek.json`; a tömörítés a gondolat nélkülit eldobja), `kereses.js`
(`keresesValaszAlakja` — a `tippek`, ≤ 2 / gondolat), `vonal.js` (a felajánlás kiszolgálója a kérelem ellenőrzött
tábla-kulcsát kapja; a `BEJEGYZES` a tippeket viszi, a fogadó jegyzi), `koino.js` (a kiszolgáló jegyzi és adja; a kérdező
`tartotippek.json` — 256 gondolat, 7 nap; a `fuggoKerelemFelvetele` a tippet `keszulek` kopogtatóként veszi fel; a lap a
tippes kérelmet „van kitől”-nek látja; a kézi út a tippeket is viszi; a `kereso keres` kiírja). Elágazás 175.

### D112. A FELDERÍTÉS — F1–F6 (2026-10-18, Csaba: mind (A))

**Amiből jött:** a felderítés átvizsgálása ([`felderites_atvizsgalas.md`](felderites_atvizsgalas.md)) és a 77. mérés (egy
friss készüléken a mai menettel K = 200 fejléce 2,5–4,3 óra, a törzse +1–1,5 óra; „mindent” tartóval percek), és a lelet:
a fájl-tár nem korlátos.

1. **F1 (A) — a szélesség: összesen K, legjobb-először** (és legfeljebb d szint, ha adott) — a Struktúra sorrendje; mindig
   összefüggő részfa, és a tartó saját bejárása adja.
2. **F2 + F3 (A) — előbb a fájl-tár kerete, aztán a rögzítés az átmeneti tárban:** a nem vállalt törzs a fájl-tárban
   átmeneti (kiszorítható, saját keret); a felderítés szeletei, törzse, össz-pontjai és fejléc-tudása RÖGZÍTVE az átmeneti
   tárban (a böngészés nem söpri ki; a rögzítettekre külön keret; a nézetek változatlanul a két tárból olvasnak).
3. **F4 + F6 (A) — az alapértékek:** K = 200 (≤ 2000), d nincs (≤ 64), csak fejléc (a törzs bekapcsolható), 20 MB (≤ 500),
   körönként 4 kérés (≤ 16), egyszerre ≤ 8 felderítés, összesen ≤ 1 GB, 30 nap után eldobható; a lap interaktív kérései
   mindig előbb mennek; a kiszolgálónál nincs „háttér” jel (a keret véd).
4. **F5 (A) — a felület:** a kártya menüjéből indul (a koinos többlet egy pontot fűz a prototípus menüjéhez — körülírva), a
   felderítések listája (állás, újrafelderítés, törlés) a fő menüben, a rögzített kártyán egy jel („pillanatkép, 3 napja”);
   a parancssorban `felderites`.

**Az építési sor:** ① a fájl-tár kerete → ② a rögzítés → ③ a jegyzék és az ütemező az őrjáratban (+ a parancs) → ④ a
törzs-fázis → ⑤ a felület.

✅ **① MEGÉPÜLT (2026-10-18) — a fájl-tár kerete:** `fajlTar.js` (`allapot`, `erintes`, `torol`; a tiszta terv:
`fajlTakaritasTerve` — a védett és a friss marad, a nem vállalt együtt ≤ `FAJL_ATMENETI_KORLAT` = 50 MB, fölötte a
legrégebben érintett megy; `FAJL_FRISS` = 24 óra), `fajlIgeny.js` (a hívó tágabb „vállalt”-at adhat: `vallaltE`),
`koino.js` (`fajlTarTakaritasa`: a védett a vállalt entitások törzse — a pont, a saját létrehozás, a vállalás —, és a
profil-darabok; a „mindent” készülék mindent tart; ritkítva az őrjáratban és a törzs-kérelem után, a `tomorit [proba]`
kényszeríti; a felület a megmutatott fájlt megérinti; a próbák: `KOINO_FAJL_ATMENETI`, `KOINO_FAJL_FRISS`). Elágazás 176.

✅ **② MEGÉPÜLT (2026-10-18) — a rögzítés:** `atmenetiTar.js` (`rogzites`, `rogzitesFeloldasa`, `rogzitettKulcsok`,
`rogzitesAllasa`; a `rogzitett.json`: szelet → { felderítés → mikor }; a böngészés kerete — 20 MB, a legrégebben megnézett —
csak a nem rögzített szeletekre számol, a rögzítettekre a saját keretük áll — `ROGZITETT_KORLAT` = 1 GB, fölötte a
legrégebbi rögzítés megy; a feloldás után a szelet a böngészés kiszorításába kerül vissza; a más folyamat rögzítését a
`frissit` olvassa), `koino.js` (`korlatosBemondasok`: a bemondott össz-pontok és a fejléc-tudás korlátja a rögzített
entitásokét megtartja). Elágazás 177.

✅ **③ MEGÉPÜLT (2026-10-18) — a jegyzék és az ütemező:** `js/allapot/felderites.js` (tiszta: a beállítás az
alapértékekkel és a határokkal, a jegyzék, a lépés — kész / keret / elakadt / kér —, az elévülés), `pakli.js`
(`felderitesAllasa` — a Struktúra sorrendje az ágban, a kerettel és a mélység-korláttal: `maxMelyseg`; az `agHelyzete` a
mélységet is mondja), `fuggoKerelmek.js` (a `hatter` jel — egy társnál az előtér kérései előbb mennek; ha az előtér is kéri,
már nem háttér), `koino.js` (`felderitesKor` az őrjárat minden körében: az elévültek feloldása, a futók lépése — a látható
csomópontok rögzítése, a hiányzó háttér-kérésként, körönként a beállított számig és csak ha a függő kérelmek közt van hely a
lapnak is — `FELDERITES_FUGGO_HATAR` = 48; ha az ág gyökere ismeretlen, a szeletét is kéri; a `felderites` parancs: a lista,
az új / újra, a törlés; a próbák: `KOINO_BEMONDAS_KORLAT`). Elágazás 178.

✅ **④ MEGÉPÜLT (2026-10-19) — a törzs-fázis:** `felderites.js` (két fázis — `fazis`: a fejlécek, aztán ha kérték, a törzs; a
törzs-fázis kész, ha a látható csomópontok egyikének sem hiányzik a törzse; `torzsHianyzik`), `pakli.js`
(`felderitesAllasa` a látható entitásokat is adja), `koino.js` (`felderitesKor`: a látható csomópontok törzse — a
szöveg-darab és a fájlok, `torzsLenyomatai` —, ami hiányzik, háttér-kérésként; ami megvan, a felderítés méretébe számít; a
törzs-kérések UGYANABBAN a körben indulnak, amelyikben a fejlécek elkészültek; a fájl-tár takarítása a rögzített entitások
törzsét védettnek látja). ⚠️ Megfigyelés (a bekötés-próba mérte): a csere randevúja a két tár MINDEN entitásának fájljait
kéri, tehát egy csere-társtól a törzs a felderítés nélkül is jön — a két út versenyez; a fájl-tár kerete (①) ezt korlátozza.
Elágazás 179.

✅ **⑤ MEGÉPÜLT (2026-10-19) — a felület — a D112 KÉSZ:** `felulet/js/koinoFelderites.js` (koinos többlet: a kártya menüjében
„📷 Felderítés…” — a kártya bővítési pontján, `extraMenuOpciok`, a prototípus kártyája bájtra változatlan —, a beállító ablak
és a „📷 Felderítések” ablak: az állás, újra, törlés, öt másodpercenként frissül), `foMenu.js` (a „Felderítések” és „Az egész
koino felderítése…” pont), a kártya „📷” jele (`koinoPakli.js`, a fordító: `kartyaAdat.js` — a forrás-jel mellett,
„pillanatkép, N napja”), `koinoFelderites.css`; a program oldala: `koino.js` (`GET /api/felderitesek` — a jegyzék, a
rögzített rész, a beállítás határai; `POST /api/felderites` — új / újra; `POST /api/felderites/torol`; a hierarchikus pakli
kártyái a rögzítés idejével — `atmenetiTar.js` `rogzitesIdeje`). ⚠️ A böngészős próba két leletet hozott: (1) a kis
pillanatkép mérete „0 MB”-nak látszott (most 1 MB alatt KB); (2) ⛔ az egész koino felderítése soha nem lett volna kész: a
tartó teljes gyökér-válasza után a sorrend biztos, de a bejáró a gyökeret (gyerekszám híján) tovább kérendőnek tartja — a
lapnak ez jó, egy pillanatképnek a teljes válasz elég (`pakli.js` `felderitesAllasa`). Elágazás 180. Mellette (a ⑦b próba
megnevezett bukásából): a függő kérelem „már próbáltuk” jele időre szól (2 perc), nem a futás végéig — elágazás 181.

### D113. A TAGSÁGI LÁNC KORLÁTJA — 256 (2026-10-19, Csaba: „(A) 256”)

**Az alap:** a D106 (A) szabálya (egy méret-korlát se legyen szűkebb, mint a koino saját határa) és a 78. mérés. A D106 a
64-es korlátot „~10^29–10^30 tagnál” szűknek mondta — ez az ÁTLAGOS mélység volt. A korlát viszont a LEGMÉLYEBB tagnál dönt
(aki mélyebben ül, nem tag, amíg egy közelebbi tag be nem hívja), és véletlen meghívónál a fa magassága ~e·ln n: a 64-et a
legmélyebb tag már ~1,3·10^11 tagnál eléri — az emberiség ~13-szorosánál, a (B) tízszeres tartalékán épp csak túl. A 2.
lépcső szúrópróbájának útja ugyanezt a korlátot használja, és a helyi növekedésnél gyorsabban nő (évtizedenként ~4–6 lépés).

**A három lehetőség:** (A) 256 — a legmélyebb tag is belefér a koino saját határáig (2^128-nál ~234, aktív meghívóknál ~156),
és a szúrópróba útja is; ára a korlátnál ülő tag csomagja (~240 KB) és két protokoll-őr · (B) 128 kimondott kivételként — a
legmélyebb tag ~3·10^21-ig fér bele, a határon a tagok ~0,003%-a rövidítene, protokoll-változás nélkül · (C) 64 marad,
kivételként — nem javasolt.

**Csaba döntése — (A):** `MELYSEG_KORLAT` = 256 (`tagsag.js`) — a tagság és a 2. lépcső szúrópróbájának útja (`identitas.js`
`seta`). ⚠️ Állapotot befolyásoló állandó (D66): éles koino még nincs, a teszt-koinokban 64-nél mélyebb lánc nincs (bennük a
változás semmit nem mozdít); a régi program a 197 eseménynél nagyobb csomagot elutasítja — a telefon a terepi teszteléskor
frissül (együtt).

#### ✅ MEGÉPÜLT (2026-10-19)

- `tagsag.js`: `MELYSEG_KORLAT` = 256 → a tagsági csomag legfeljebb 773 esemény (`CSOMAG_ESEMENY_KORLAT`, a profillal).
- ⭐ A tagsági kísérők (`tagsagKisero.js` `tagsagiKiserok`): egy szerzőé EGÉSZBEN vagy sehogy — a csonka lánc semmit nem
  bizonyít, csak helyet foglal (eddig a darabszám a láncot középen vágta); a válasz legfeljebb 1024 esemény
  (`TAGSAG_VALASZ_KORLAT` — egy szerző teljes lánca belefér) és 4 MB (`TAGSAG_VALASZ_BAJT` — a vonal 8 MB-os sor-korlátja
  alatt); ami nem fér bele, a következő cserén jön (addig függő); a kézi út (fájl) bájt-korlát nélkül.
- A vonal (`vonal.js` `TAGSAG_ESEMENY_KORLAT`) és a felajánlás (`felajanlas.js` `FELAJANLAS_KISERO_KORLAT`) kísérő-korlátja
  512 → 1024.
- Mérve (a 64. mérés műszerével, `zartKapuMeres.js`): a korlátnál ülő tag első találkozása a zárt kapun ~282 KB a dróton (a
  csomag 237,6 KB) — társanként egyszer; a 64-esnél 73 KB volt. A természetes tagé nem változik (13–30 lépés).

Próbák (+5): `tagsagProba.js` (a 200. szinten ülő tag tag, és a csomagja átmegy a kapun; a korlát-próba 256-ra),
`tagsagKiseroProba.js` (egy szerzőé egészben — a korlátnál ülő tag 513 eseményes lánca belefér, a csonka nem megy · a
bájt-korlát · a csere: a korlátnál ülő tag lánca csomag nélkül is átmegy, és a pontja számít), `kerelemProba.js` (a
felajánlás kísérői közé egy teljes lánc belefér). Rontások: a korlát 128 · a csomag-korlát a régi 197 · csonkolás · a
válasz-korlát 512 · nincs bájt-korlát · a vonal 512 · a felajánlás 512 — mind a hét bukik. Elágazás 182.

### D114. A UDP-S TÖBB FORRÁS — a források gyűjtése aktívan, korlátosan (2026-10-19, Csaba: T2 „(B)”)

**Az alap:** a D68 / 6. (Csaba ötlete: ugyanaz a fájl több forrásból) a TCP-n épült meg, és a D69/2-kor élesben kiesett
(Csaba: *„elfogadom ezt az árat, ameddig az udp-és több forrás meg nem épűl”*). Az átvizsgálás
([`udp_tobb_forras_atvizsgalas.md`](udp_tobb_forras_atvizsgalas.md)) és a 79. mérés: a szállítás-független fájl-hozatal tud
közös munkán dolgozni, de az élő út (a randevú) nem ad neki közöset — és mivel a kapu munkái párhuzamosak, két egyidejű munka
ugyanarra a fájlra minden szeletet kétszer hozott (×1,0 a közös munka ×1,6-ja helyett), és a lezárásért versenyzett.

**Az ajánlás:** T1 közös munka lenyomatonként (a hiba javítása és a több forrás alapja) · T2 a források gyűjtése · T3 a rossz
szelet helyi tanulsága a UDP-n (a 29/c, Csaba 2026-09-15-i jóváhagyása) · T4 a türelem a forrásokból (D68/2) · T5 a jegyzet
a tábla-aláíróval. **Csaba döntése a T2-re — (B) aktívan, korlátosan:** a befejezetlen (több szeletes) hiányzó fájlok további
ismert tartói a kör céljai közé — körönként legfeljebb kettő, egy fájlhoz a körben lévőkkel együtt legfeljebb három, a
ritkább előbb. (A) volt: csak passzívan (akikkel a kör amúgy is dolgozik) · (C) csak a kérelem törzsénél.

#### ✅ MEGÉPÜLT (2026-10-19)

A részletek az átvizsgálás 6. szakaszában. A „3 egyidejű átvitel” (Csaba 3. döntése, 2026-09-13) a UDP-n most a közös
jegyzéken áll. ⛔ Közben javítva (D109 KK4): a fájl-randevú a kiszolgálási kereten (az ítélet fájlonként, a kiküldött bájtok
könyvelve, a keret fölött `FAJLNINCS` + `kesobb`) — eddig csak a csere bájtjai könyvelődtek. Próbák +12, mind rontással.
Elágazás 183–184.

### D115. A KOPOGÁS SAJÁT ÜTEME (2026-10-19, Csaba: „a többi mehet” — a 41. mérés (a)-ja)

**Az alap:** a 41. mérés (a kör 90–97 mp, a kopogás csak minden második percben — két készülék, ha az egyik páros, a másik
páratlan percben kopog, soha nem találkozik) és a 45. (egy 68 mp-es tábla-írás egy egész ablakot elvitt) óta nyitva: *„(a)
a kopogás SAJÁT ütemben, minden percfordulón, a kör többi részétől függetlenül · (b) csak a kör rövidítése, garancia
nélkül”*. Csaba a tételt („a kopogás saját üteme”) a következők közé tette — ez az (a).

**A 80. mérés** (`korUtemMeres.js`, egy valódi őrjárat a valódi DHT-n): ma két ok visz el fordulót — a tábla munkája a
kopogás után sorban (az induló, és a hálózatváltás utáni kör új címének kiírása 30–55 mp), és a fordulóig tartó kopogás
utáni ütemezés (a következő ablak a következő percre esett).

#### ✅ MEGÉPÜLT (2026-10-19)

`koino.js` (`orjarat`): a tábla (a néma kötések keresése, az új cím kiírása), a címjegyzék és a házimunka egy HÁTTÉR-munka —
egyszerre egy, a kör nem várja meg; ha a következő fordulón még fut, a HÁTTÉR köre marad ki (kimondva), nem a kopogás. A
következő ablak: ha a kör legfeljebb `ABLAK_KESES_TURES` (3 mp, legfeljebb az ablak fele) késéssel ért a saját ablaka végére,
azonnal indul. A mérés kapcsolója `KOINO_HATTER_KESLELTETES` (ms — egy lassú hátteret utánoz; élesben 0). Mérve: 8
fordulóból 0 kimaradt (előtte 1, mindig az induló körben). Próbák +2 (parancssor — a lassú háttér és az ablak végéig kopogó kör,
6 mp-es ablakokkal), két rontással. Elágazás 185.

### D116. A FELDERÍTETLEN RÉSZ — a gyerekszám és az össz-darab (2026-10-22, Csaba: „(B) Gyerekszám + össz-darab”)

**A kérdés (Csaba, a felderítés kézi próbája előtt):** *„kéne még valami jelzés arra, hogy ha valamilyen irányba van még
entitás, amit nem derítettünk fel. […] Jó lenne, ha az összes entitásról tudnának a készülékek, darabszám és struktúra szerint.
szóval, még a címe sem kell. pl. ha valaminek 50-nél is több testvére van, akkor tudni kéne, hogy pont 50-en testvér van, vagy
csak annyit szerzett be a készülék.”* És: *„Az össz tudatpont, a készülék számára ismert entitások összege, vagy az a tényleges
össz pontszám?”*

**A válasz:** (1) az össz-pont a TÉNYLEGES (a tartó bemondása a teljes részfából — a ✓/≈/+?/? jel mondja meg, honnan); (2) a
teljes SZERKEZET minden készüléken a 9. szabályba ütközik (egy entitás a szerkezetben is ≥ 64 bájt — 10^12 entitásnál
készülékenként 64 TB); (3) a DARABSZÁM irányonként igen: a gyerekszámot a tartó eddig is bemondta (a felület nem mutatta), és mivel
a megszerzett rész mindig összefüggő fa a gyökértől, a „kevesebb ismert gyerek, mint a bemondott” MINDEN felderítetlen irányt
megjelöl — csak azt nem mondja, mennyi van alatta.

**Csaba döntése: (B)** — a gyerekszám a felületen, és mellé az **össz-darab** (hány entitás van alatta összesen), az össz-pont
mintájára; a jel **a ház kártyáin, a testvér-jelzőben, a Struktúra és a Síkidom csomópontjain és a Felderítések ablakában**.

#### ✅ MEGÉPÜLT (2026-10-22)

- **A részfa-fa három összeget visz** (`osszPont.js` `RESZFA_HOSSZ`: [pont, darab, gyerek]): a szerzői levél [pont, 0, 0], a
  gyerek-levél [össz-pont, 1 + alatta, 1] — a gyökérben az össz-pont, az alatta és a gyerekszám, mind a hármat ugyanaz a fa köti.
  Az `osszPontokSzamitasa` az alattát is összegzi (a bemondott ágé a bemondásból; a nem tartott, bemondás nélküli csomópont és a
  régi — darab nélküli — bemondás kimondva bizonytalan: `alattaBizonytalan`), az `ismertAlattaSzamitasa` a helyben ismert
  leszármazottakat számolja.
- **A vonalon** (`kerelem.js`): a fejléc tétele és a kérdezett maga is hozza az alattát (`ad`, és ha alsó korlát, `adb`); a
  kérdező a gyökérhez köti (o[1] = `ad`, o[2] = `gy`). ⭐ **A szúrópróba a darabra is**: a DARAB szerinti minta (a nagy ágra nagyobb
  eséllyel esik) a darabot hordozó szerzői levelet és a kitalált gyereket fogja meg, a GYEREK szerinti (egyenletes a gyerekek közt)
  a gyerekszámot felfújó levelet — az eltalált gyerek aláírt születése a válaszban jön (ha nincs a listában), és a szülője X (ha
  nem, a szerkesztési egyezmény helyezte át — kimondott korlát). A minta-számok (81. mérés): a kiválasztott 2 + 1, a legfelső 3 testvér 1 + 1.
- **A kérő** (`koino.js`): a bemondásba az alatta (és az ellenőrzött darab-minták száma), a fejléc-tudásba a kérdezett alatta;
  ⛔ a minták születései NEM kerülnek a tárba (bizonyíték, nem tudás — különben a gyerek „ismert” lenne pont és fejléc nélkül, és
  a D102 bejárója egy csomópontot teljesnek venne; a bekötés-próba mérte).
- **A felderítetlen rész egy helyen** (`pakli.js` `felderitetlenTudas`): csomópontonként hány gyerek és hány entitás nem ismert
  alatta (a tartó szerint, mínusz amit ismerek; ha nem tudom, kimondva) — a ház kártyái (`hiany`), a testvérek (`testverHiany`),
  a Struktúra és a Síkidom sorai (`koinoHiany`), a felderítés állása (`agOsszes` — a jegyzékbe is).
- **A felület** (`koinoFelderitetlen.js` — egy szöveg a négy nézetnek): a kártyán „▾+N”, a testvér-jelző alatt „+N testvér”, a
  Struktúra csomópontján és a Síkidom alakzatán ugyanez (a modálok köré — `koinoModalok.js`), a Felderítések ablakában „az ágban N
  entitás”; a magyarázat a `title`-ben.
- **A 81. mérés** (`darabMeres.js`, a régi kóddal is): a fejléc maga +0,5 KB; a mély kérés (a bogár, 50 fejléc) 46–47 → 51–52 KB
  (+9–12%), a gyökér egy szintje 2,8–3,2 → 4,8–5,0 KB. Próbák +8 (össz-pont 4, kérelem 1, pakli 2, parancssor 1), mind rontással.
  Elágazás 186–187.

### D117. A STRUKTÚRA MAGÁTÓL AZ ELSŐ 200-IG KÉR (2026-10-23, Csaba: „(B) Az első 200-at”)

**Az alap — Csaba lelete:** a telefon „felderítés nélkül” áthozta a koino mind a 475 gondolatát (az első ~180-at magától —
a ház böngészése —, a többit a többi nézet). Két ok volt: (1) a lapos (ágazati pont szerinti) lista bejárója a TELJES sor
biztosságáig kért, és a lap percenként újrakérdezett — HIBA, javítva: a bejáró csak addig kér, amit a nézet mutat (elágazás
188); (2) a Struktúra a terv szerint (D101 ③) a keretéig — 5000 — kért, egy kis koinoban tehát mindent. Csaba kérdése: *„a
struktura nézetben 5000-ig nem terhelő túlságosan?”*

**A döntés (B):** a Struktúra megnyitáskor magától annyit kér, mint egy alapbeállítású felderítés (`STRUKTURA_KERES` =
`FELDERITES_ALAP.k` = 200); a keretig (5000) azt mutatja, amit a készülék már ismer, a „+N” jel (D116) mondja, hol van még, és
a megjegyzés a felderítést ajánlja. A tömeges elhozás a felderítés dolga (a saját K-jáig kér). Próba +1, rontással. Elágazás 189.

### D118. A KÖLTÖZÉS ALAKJA: A MÚLT KÖZÖS, A JELENLÉT SZEMÉLYES (2026-10-24, Csaba: „rendben, mind a hatot elfogadom, jöhet az átvizsgálás”)

*Az átvizsgálás: [`koltozes_atvizsgalas.md`](koltozes_atvizsgalas.md). A D66 kibontása — Csaba: „akkor legyen a kőltözés,
de mielött elkezdjük beszéljük át, alapossan.”*

**A helye:** a költözés a forráskód-kormányzás ([`kormanyzas.md`](kormanyzas.md)) 4. lépcsője, a bevezetés — a D9
önfrissítése helyett —, és a D66 óta a súlypontja: ~~a kódról szóló szavazás legfeljebb jelzés~~ (⛔ elavult — Csaba, 2026-11-08:
*„nem kell szavazás a kódról.”*), a valódi döntés az, hogy ki
költözik.

**A hat döntés:**
1. **A múlt közös, a jelenlét személyes:** az új koino a szülőjére épül (a születése megnevezi; a vágás a saját születése);
   a szülő múltja a vágásig az új koino múltja is, a régi aláírásokkal, átírás nélkül — az entitások a régi nevükön élnek.
   Súlyt (pont, szavazat, érték javaslat, állásfoglalás) csak a költöző hoz; amire senki nem hozott, azt a D14 elfelejti
   (az árvák felkerülnek); a vágás előtt lezárt döntés múlt (a szülő szabályaival, mindenki szavazatával), a nyitott jövő.
2. **A szabályok a koino születésében, a koino neve a születés lenyomatából** — egy szabály-változás új koino ugyanazzal a
   programmal (D25 1. mód, D13/b), a szülő múltját ugyanaz a kód számolja a szülő paramétereivel, és a 15. mérés néma
   kettéhasadása szerkezetileg megszűnik.
3. **A tagság (és a 2. lépcső) a vágáskor öröklődik**, csak a költözőnek ad súlyt, utána csak az új koino meghívásai — a D25
   kivétele (*„születéskor örökölhet, utána soha”*). ⚠️ A tanúsításokat (a D25 nyitott kérdését) az „elfogadom mind”
   szerint igennek vettük.
4. **A vágáskor nyitott szerkesztési és általános javaslatok a költözőkkel folytatódnak** (az új szabályokkal).
5. **A zártság öröklődik:** zárt szülőnek csak zárt gyermeke lehet. ⛔ A D131 óta tárgytalan: minden koino zárt.
6. **A költözés két esemény:** kiköltözés a szülőben (a saját azonosság-szeletemben — a szülő ebből tudja meg, hogy
   született gyermeke; itt lesz a pénz kivezetése, D66/6) és beköltözés az újban (egy aláírás: a láncom a vágásig, a hozott
   kiosztás, a tagsági csomag).

⏸️ Elhalasztva: a vágáskor lezárt döntések lezárási összegzése (D95/1), mérés után. ✅ **KZ1–KZ5** (Csaba, 2026-10-24:
*„miden javaslatodat elfogadom, kezdheted az elsővel”*) — mind az ajánlás szerint: **KZ1** a paraméterek besorolása (a)–(e) ·
**KZ2** gyermeket a szülő vágáskori tagja hozhat létre (különben önálló új koino, szülő nélkül) · **KZ3** ha a hozott pontok nem
férnek az új keretbe, a beköltöző maga választ (elhagyni lehet, növelni nem) · **KZ4** az eredményt változtató hibajavítás is
költözés · **KZ5** a protokoll-törés szabálya külön átvizsgálás a költözés után. ✅ **Az ① (2026-10-24):** a koino neve a
születés lenyomata (elágazás 193), és a szabályai a születésében — a program az új születésbe mindet kiírja, az
`ALAP_SZABALYOK` soha nem változik (elágazás 194; a 15. mérés megismételve: a régi alakú koino hasad, az új nem). ⛔ A
meghívó-szám nem szabály, hanem a modell része, rögzítve 1 (Csaba, 2026-10-24: *„igen, maradjon 1 egyenlőre”*). ✅ **A ②a (2026-10-24):** a gyermek születése (`szulo` + a létrehozó tagsági bizonyítéka a szülőben — KZ2; zárt szülőnek
csak zárt gyermeke; a szülő szabályait örökli; a létrehozó szülőbeli láncát folytatja), a születések lánca a gyökértől a
cserében és a kézi úton (elágazás 195). ✅ **A ②b:** a kapu koino-szabálya — az ős vágás előtti eseményei a gyermek tárában
és cseréjében (a létrehozóé a lánc-pont, mindenki másé az óra szerint; elágazás 196). ✅ **KZ6** (Csaba, 2026-10-24: *„elfogadom a javaslataidat, mehetünk tovább”*): a vágáskor nyitott szerkesztési vagy általános javaslat, amit nem költöző tett, a gyermekben NEM folytatódik (a javaslattétel is súly — D118/1); a költözők nyitott szerkesztési vagy általános javaslatai a szavazataikkal és a gyermek küszöbeivel folytatódnak. ✅ **A ③ (2026-10-24):** a koino képe két rétegben — a múlt az ős szabályaival, a lezárt döntések rögzítve; a jelenben a
súly csak a költözőké (a létrehozó a születésével költözik); elágazás 197, 83. mérés. ✅ **A ④a:** a ki- és a beköltözés eseménye (a beköltözés a szülőbeli láncot a vágás előtti utolsó esemény után folytatja, a
vágáskori tagsági bizonyítékkal), a tagság öröklése (a beköltözés tagsági horgony), a költözők a képben a beköltözésekből
(KZ3 (A): az elhagyott pontok); elágazás 198. ✅ **A ④b:** a `koltozes` parancs (a kiköltözés, az első kitöltés, a beköltözés,
a kézi út) és a létrehozó első kitöltése; elágazás 199, 82. mérés. ✅ **A ④c:** a 2. lépcső és a tanúsítás joga a szülőből,
a vágáskori állapot szerint, a szülő szabályaival; a gyermek születése nem alapító kör (4.2); elágazás 200. ✅ **A ⑤a:** a
vállalás, a kereső-réteg és az átmeneti tár a hozott entitásokra (elágazás 201). ✅ **A ⑤b:** a szerző LÁNCA a koinoban egy
szabállyal (a költözőé a hozott előtaggal; a nem költöző gyermekbeli lánca 1-ről indul) — a lánc-vég, a lánc-gyökér, a
koino képe (a lánc-ág, az ismert sorszámok), a lánc-ellenőrzés; elágazás 202. ✅ **A ⑥:** a felület — a tér családfája és a
„🧳 Költözés…” ablak (elágazás 203). ⭐ **A KÖLTÖZÉS (D118) MEGÉPÜLT.** ✅ A kézi próba (laptop + telefon) négy
leletet hozott (a 4. javítva). ✅ **D119** (Csaba, 2026-10-25 — [`csaladi_orjarat_atvizsgalas.md`](csaladi_orjarat_atvizsgalas.md)
7. szakasz): **a családi őrjárat** (egy készüléken egy családnak — a közös gyökérből eredő koinoknak — egy őrjárata és portja,
a független családok külön; egy társsal egy munka, a közös koinok sorban) és **a koino-verzió kártya** (Csaba ötlete: minden
gyermek a szülőben egy koino-verzió entitással születik — a feltöltő az űrlappal hozza létre, pontot rendel hozzá, a „Kód”
fülén a teljes program, és a gyermek születése a kód lenyomatát is megnevezi; a `kormanyzas.md` 2. szintje). ✅ A 84. mérés
(a kód-csomag: 331 fájl / 6,4 MB, a jegyzék 28,5 KB) és ✅ **az ①a** (a program oldala: a kód-csomag, a születés programja, a
kártya a kapuval, a `koinoverzio` parancs, a gyermek a kártyából — elágazás 205). ✅ **D119/A** (Csaba, 2026-10-25: „(A) Nem
költözik”): a kártyára tett pont a szülő ügye — a program a beköltözés és (új) a gyermek születésének `elhagy`-ába írja, az
elhagyott, de látott pont tudás (elágazás 206). ✅ **Az ①b** (a kártya kódja a fájl-igényben és a törzs-kérelemben, az
elvárás-őr a kérőnél, a kapu útvonalai, a „Kód” fül, az űrlap a fő menüben, a más verzió jelzése; elágazás 207) — ⭐ **az ①
kész.** ✅ **A ②** (a koino-példány: a `koino.js` koino-szintű része egy gyárban — `koinoPeldany(KOINO)`; elágazás 208). ✅ **A ③
a családi csere** (2026-10-26, elágazás 209–211, 85. mérés): a nyitás a család többi koinoját is megnevezi (`cs`), a két fél
ugyanazt a közös listát számolja, a közös koinok ugyanabban a munkában jönnek (koinonként új kézfogással), a más koinora
nyitott csere is a családot cseréli, a más koinonak szóló kérelem a példányához kerül; a postaláda és az őrjárat a családot
szolgálja. Közben két szállítási hiba (mérve) és a randevú vége (`FAJLVEGE` — a kiszolgáló nem várja ki a tétlenségi órát).
✅ **Közben a D120** (a törzs-határ — lent). ✅ **A ④ a kör a családra** (2026-10-29, elágazás 214–216): a kör céljai a család
minden példányából (a raj, a fájl-források, a függő kérelmek, a továbbítások, a kopogtatók), egy társnak egy munka, minden
példány a saját munka-állapotával; a háztartás koinonként; a kiszolgálási keret és a „később” a családban egy (a határ és a
feljegyzés a fő koinoé — mért hiba: eleinte a kérdező családtag beállítása szabta meg); a D99 a közös koinok mindegyikére.
✅ **Az ⑤ a független családok** (2026-10-30 → 10-31, elágazás 217–219): ✅ a másik család kapuja nem elérés (a munka kimondja —
`masutt` —, a kör a társ következő címét hívja); ⛔ közben mérve és javítva: két egyszerre induló folyamat két tábla-kulcsot írt
(a készülék két társnak látszott) — a létrehozás kizárólagos. ✅ **D119/B** (Csaba, 2026-10-31: *„elfogadom a javaslatodat,
mehetünk tovább.”*) — az ⑤c (A): **a kötés-jegyzék családonként külön** (a közös 3/5-ös jegyzékben két független család 3 + 3
társa egymást szorította ki — senki nem lett rendszeres), és **a tábla rekesze is a családé** (a két család őrjárata különben
egymás címét írta volna felül); a régi közös jegyzék az első író családé lesz. ✅ **Az ⑥ a lap** (2026-10-31, elágazás 220): a
téren „🔗 Csatlakozás egy koinohoz…” és „🤝 Társak…”, a kártyáról ismert gyermeknél „Csatlakozom…” (a parancs és a lap ugyanazt
hívja); ⛔ mérve és javítva: a futó őrjárat a családját csak induláskor nyitotta meg — most körönként, és a tér koinonként kimondja,
fut-e az őrjárata (ha nem, a család egy indító parancsát — CS5 (A)). ⚠️ A D118/3 kimondva: a csatlakozott nem költöző a gyermekben
nem tag. ✅ **D119/C — a felület kötése** (az FL1; Csaba, 2026-10-31: *„rendben, elfogadom a javaslatodat, mehetünk tovább”* —
a (B), elágazás 221): a felület kezelője a belépett koino PÉLDÁNYÁVAL fut (a fő, a család és a felület ugyanazt kapja), így minden
koinoban teljesen dolgozik — elkéri a hiányzót (a koino családjának őrjárata hozza), felderít, költöztet; ⛔ mérve: eddig egy
másik koinoban a lap semmit nem kért el, és a nem látott pontú gondolatot el is felejtette. Utána a ⑦ (terepi próba).

⛔ **A lelet (2026-10-24, mérve):** a koino neve ma szabad szöveg, és a születést három hely háromféleképp választja (az
állapot az utolsót, a tagság az elsőt, a kapu a saját láncból) — egy kívülálló egyetlen, azonos nevű `KoinoLetrehozas`-szal
(a cserén is) „nem ellenőrizhetővé” tette az alapító — és így minden tag — döntéseit. A D118/2 zárja; ezért az építés első
lépése. Elágazás 192.

### D120. A TÖRZS-HATÁR: A NAGY TÖRZS ELEMENKÉNT, KÉRÉSRE (2026-10-29, Csaba ötlete)

*Az átvizsgálás: [`torzs_hatar_atvizsgalas.md`](torzs_hatar_atvizsgalas.md). A 85. mérés lelete hozta (a nem vállaló B a
koino-verzió kártya teljes kódját — 6,5 MB — elhozta), Csaba ötlete egy egységes szabály: „A nagyobb body-kat, egységessen kéne
kezelni … egy bizonyos méretig, szerzi be a program a body-t, sima böngészés közben. A fejléceken, a body méretét is jelezni
kéne. … most mondjuk, legyen 1 mb. az ennél nagyobb body-kat … kattíntással, lehet kérni, amit a következő csere hoz el.”*

**A döntés** (Csaba, 2026-10-29: *„elemenként. amihez tudatpontot rendelt az természetessen tárólja teljessen. nekem mindegy a
fejlesztési sorrend, azt rád bízom.”*):
1. **Elemenként:** böngészés közben a törzs ELEMEI (a szöveg-darab, minden kép és csatolt fájl, a kártya kód-csomagja) közül
   magától csak a határ alatti jön — a szöveg mindig; ami fölötte van, a saját helyén kattintással kérhető, és a következő
   csere hozza el.
2. **A határ 1 MB** — helyi mennyiség (a koinoban semmiről nem dönt, csak arról, mit hoz el a készülék magától); később a
   beállításokban állítható, mint a többi határérték.
3. **A fejlécen a törzs mérete** — hogy látsszon, mekkora, mielőtt kérem.
4. **Amihez tudatpontot rendelt, azt teljesen tárolja** (a vállalt törzs határ nélkül — a vállaló a forrás, D84/1); a költözés
   a teljes kódot hozza.

Az építés sorrendje Csabától rám bízva: a D120 a D119 ④ ELŐTT (új mezőt hoz a hivatkozásba — minél előbb, annál kevesebb
esemény marad nélküle; és a családi csere a kártyák kódját is széthordja).

✅ **Megépült (2026-10-29, elágazás 212–213, 86. mérés):** a méret a hivatkozásban (`torzs`), a határ a fájl-igényben és a
letöltőben (az első szeletnél megáll), a kártya kód-csomagja egy elem, a kérés (`torzs` parancs, `/api/torzs`, függő
törzs-kérelem), a lap (a méret a kártyán, a nagy kép és a kód helyén a kérés gombja). A nem vállaló a kódból csak a jegyzéket
hozza (29,5 KB a 6,5 MB helyett).

### D121. A MEGHÍVÁS A LAPON: KÉT EMBER, KÉT GOMB, EGY ÖSSZEVETETT KÓD (2026-11-01)

*Az átvizsgálás: [`meghivas_atvizsgalas.md`](meghivas_atvizsgalas.md). Csaba kérése a ⑦ terepi próba közben: „hogyan lehetne
felhasználó barátabb, a meghívási folyamat, pl. hogy ne keljen hozzá termuxot használni.” — előtte: „a d30-as szabályt ne
rugjuk fel. maradjon a termux.” (a telefonra a program egy bemásolt sorral kerül — elágazás 224).*

**A döntés** (Csaba, 2026-11-01: *„minden javaslatodat, elfogadom, mehetünk tovább.”*) — MH1–MH6 mind (A):
1. **MH1:** a meghívó egy bemásolható SZÖVEG (bármilyen csatornán, papíron is); a QR-kód később, külön lépésben.
2. **MH2:** nincs benne egyszer használható jel — a meghívó szöveg nem titok (a koino neve, a meghívó készülékének címei és
   tábla-aláírója, egy megnevezés); a védelem az ellenőrző kód.
3. **MH3:** az ELLENŐRZŐ KÓD — 6 jel a belépés horgonyának lenyomatából, mindkét lapon; a meghívó az összevetés után nyom gombot.
4. **MH4:** a belépő oldalán a beillesztés után minden magától (csatlakozás, társ, belépés; a profil-űrlap, ha a koino vár).
5. **MH5:** a meghívó oldalán „👋 Belépők” ablak a fő menüben, és a készülék értesítése az új belépőről (D103).
6. **MH6:** két külön hálózat között a belépő a meghívó készülékének kopogtató témáján jelentkezik (a D92/1 útja); ugyanazon
   a wifin a helyi cím.
7. **MH7** (Csaba, 2026-11-02: *„elfogadom az (A)-t, mehetünk tovább”*) — a mért lelet (nyílt koinoban az „alap” meghívóhoz a
   belépés nem ért át) javítása: a nyílt koino kapuja is elkéri a még ismeretlen társ személyét (a zárt kapu köre, nem zár), és
   ha a társ nem tag, a belépése pedig még nincs a tag készüléknél, az azonosság-szeletét függő kérelemmel elhozza (az átmeneti
   tárba); a belépők jegyzéke és a meghívás a két tárból olvas.

### D122. A MEGHÍVÓ KULCS: „EGY BEMÁSOLÁS, ÉS A KÖVETKEZŐ CSERE UTÁN BENT VAGY” (2026-11-03)

*Csaba (a D121 terepi próbája után): „a meghívó a belépők menüpontban látja a meghívási kérelmet (ez nekem nem tetszik, hogy a
meghívott kéri a meghívót, hogy hívja meg)” — és az ajánlása: a meghívó két üzenetet küld (a telepítő sort és a meghívót), a
meghívott a lapon beilleszti, és a csere után bent van. Az átbeszélés: [`meghivas_atvizsgalas.md`](meghivas_atvizsgalas.md) 8.*

**A döntés** (Csaba, 2026-11-03: *„minden javaslatodat elfogadom, kezdhetsz kódot írni. ha lehet, nézzen ki úgy mint a
prototipusban van.”*) — a D121 MH2-t és MH3-at váltja:
1. **A meghívó egy TITKOT hordoz** — a belépő az első cserében (a kapu személy-körében) bizonyítja, hogy nála van (HMAC a titokkal,
   a koinora, a személyes kulcsára és a horgonyára kötve), és a meghívó készüléke MAGÁTÓL aláírja a meghívást. A kódos összevetés és
   a „👋 Belépők” menüpont megszűnik (tartalék sincs belőle).
2. **Egy üzenet**: a telepítő sor, a végén a meghívóval — a már telepített gépen a lapon is beilleszthető.
3. **Egy hónapig él**, egyszer használható, felhasználás előtt visszavonható. A kiállításhoz kötelező a meghívott TELJES NEVE és a
   nyilatkozat (*„Kijelentem, hogy a meghívott valódi személy, és tudomásom szerint még nem csatlakozott ehhez a koinohoz.”* — a
   „tanúsítom” a koinoban a 2. lépcső szava), és a nyilatkozat az ALÁÍRT meghívásba is bekerül (állítás — a visszacsatolásnak
   bizonyíték, D56).
4. **A meghívás a meghívott SAJÁT profilját tanúsítja** (a meghívó által beírt név csak előtöltés és felirat); ha a koino profilt
   vár, az automatikus meghívás megvárja.
5. **A meghívott lapja az első megnyitáskor egy űrlapot kínál** (nem kötelező): teljes név (a meghívóból előtöltve, átírható),
   becenév, ország, régió, település; ha a készülék még egy koinot sem ismer, a csatlakozás ablakát („Meghívtak? illeszd be”).
6. **A lap a prototípus „Meghívóim” ablakát** használja (bájtra változatlanul; a koinos többlet köré írva), a profil-űrlap a
   regisztrációs űrlap kinézetét.

*Az építés közben (a böngészős végigjárás lelete, 2026-11-03 — elágazás 231): a bizonyíték a kapu személy-körében a KÉRELEM útján
(`KELL` → `TAGSAG`) is utazik és számít — két hálózat között a belépő első munkája a jelentkezés (MH6), egy kérelem, és a belépő
lapjának függő kérelmei is kérelem-munkákat hoznak; ha a bizonyíték csak a cserében utazna, ezek a rések kárba mennének.*

*Kiegészítés (2026-12-10 — a terep lelete): Csaba véletlenül Lea meghívóját Évának is elküldte. Csaba: „a programnak kéne
kezelnie, az ilyen eseteket is”. Eddig a második belépő bizonyítékát a meghívó gépe némán eldobta, a belépő pedig a lejáratig várt.
Most mindkét oldal kimondja. **A meghívó gépe:** ha egy már nem élő meghívót (felhasznált, igazolt, visszavont, lejárt) érvényes
bizonyítékkal valaki más mutat be, mint akié lett, a kapu elutasítása megmondja neki: `KESZ` / `CIMEK` + `meghivo: 'elfogyott'`
(D124: ismeretlen mező, nem törés). Ha a meghívót már felhasználták, a próbálkozót fel is jegyzi (`meghivok.json`
`masokProbaltak` — személyenként egyszer, legfeljebb 10), és kimondja: őrjárat-sor, `meghivok`, „✉️ Meghívóim” („⚠ 1 másik
belépő is ezzel próbálkozott — küldj neki SAJÁT meghívót”). A visszavont vagy lejárt meghívóval valószínűleg a saját meghívottja
jön, őt nem jegyzi fel idegenként. **A belépő:** a jelet a `meghivom.json` és a belépés útja (`belepes.elfogyott`) őrzi; a
belépő sávja és a `tagsag` kimondja: „Ezt a meghívót már más felhasználta — kérj SAJÁT meghívót”. Az új meghívó bemásolása
lecseréli a fájlt; az azonosság és a belépés marad (`belepesHaNincs`). A hamis bizonyíték semmit nem kap (a D122 kulcs-próbája
méri: C, D, E).*

*Második kiegészítés (2026-12-10 — Csaba: „nem szeretném, ha a háttérben dolgozzon feleslegessen egy koino, de azt sem
szeretném, hogy ha ugyan azt az eszközt használná, több e-ember is, akkor azzok szabotálják egymást”). **A kopogtatás leáll:** ha
a meghívó gépe azt mondja, hogy a meghívó elfogyott, a belépő jelentkezése lezárul (`kerelmek.json`: „a meghívó elfogyott”), és a
meghívó rekeszébe sem ír többet. Egy új meghívó újra felveszi. **Egy készülék, egy e-ember egy koinoban:** egy adatmappa (Windowson
felhasználói fiókonként egy) egy azonosság. Ha egy MÁSIK meghívót másolnak be, mint amivel a készülék e-embere ebben a koinoban
jött (`keszulekEembere`): ha már tag, a program nem használja fel, és kimondja (a meghívó másnak szólhat — neki saját készülék vagy
külön Windows-fiók kell; a kiállító visszavonhatja); ha még vár, előbb megkérdezi: „Te voltál?” (a parancs a terminálban
`i/n`-nel, terminál nélkül `en-voltam`; a lap két gombbal). Amíg nincs igen, semmi nem íródik — különben egy másik ember
meghívója az első e-embert léptetné be. Ugyanaz a meghívó újra (a telepítő sor ismét, a frissítés) a régi úton megy. A
kérdés nem a névre kérdez rá (a profil-űrlap a meghívóból tölti elő, így egy rossz meghívóval belépett e-ember profiljában más
neve állhat), hanem arra, hogy ki lépett be. ⏳ Több, váltható e-ember egy készüléken: külön döntés.*

### D123. A PROGRAM RÉTEGEI: „A SZÁMÍTÁS KÖT, A TÖBBI SZABAD” (2026-11-06)

*Csaba (2026-11-05): „beszéljük át, hogy hogyan lehetne program rétegek szerint, program verziókat létrehozni. pl. a megjelenítési
módozatok közül, amiket a közösség »feltölt«, szabadon lehet használni, költözés nélkül … ami meglévő számításokat is módosítja, az
már költözést igényel.” Az átvizsgálás: [`program_retegek_atvizsgalas.md`](program_retegek_atvizsgalas.md).*

**A döntés** (Csaba, 2026-11-06: *„Mindet elfogadom”* — PR1–PR7 az ajánlás szerint, a sorrend PR1–3 → PR7 → PR6 → PR5 → PR4):
1. **PR1 — a koino a számítás MAGJÁT nevezi meg.** A mag (R1) a koino képe és a kapu; ennek kell egy koino-n belül mindenkinél
   azonosnak lennie. A protokoll (R2), a helyi viselkedés (R3) és a felület (R4) szabadon változhat.
2. **PR2 — a mag számítva:** a két belépő (`ketReteg.js`, `esemenyTar.js`) import-zárványa; egy próba őrzi, hogy a mag nem kap
   kívülről döntő függvényt (a beadott függvények egy kimondott listán, okkal).
3. **PR3 — a lap két szinten szól:** a mag eltérése figyelmeztetés („⚠ más számítás”), a többi rétegé tájékoztatás.
4. **PR4 (B) — a közösség feltöltött nézetei:** elsőként csak olvasó nézetek, elszigetelten, a saját készüléken bekapcsolva.
5. **PR5 (B) — telepítés a kártyáról:** a kártya kódjából egy új programmappa a régi MELLÉ, ellenőrizve, az e-ember indítja.
6. **PR6 (A) — verziózott protokoll** (a KZ5 válasza): a NYITÁS kimondja a protokoll-verziót, az új program egy ideig a régit is
   beszéli.
7. **PR7 (A) — a telepítő sor frissít is.**

*Az építés alakja (①, 2026-11-06 — elágazás 238):* minden ÚJ születés (a gyökéré is, nem csak a gyermeké) a futó program magját
nevezi meg (`mag`: a mag-jegyzék hivatkozása); a gyermek születésén a teljes program (`program`) is megmarad — a koino-verzió
kártya kódja ehhez kötött a kapun, és a lap tájékoztató szintje ehhez méri a többi réteget. A „más programverzió” így csak akkor
figyelmeztet, ha a mag más. A 89. mérés előtte: a mag 10-24 óta 36 commitból 4-ben változott, mind kód-változással (csak kommentet
érintő egy sem), 10-29 óta egyszer sem.

*Az építés alakja (②, 2026-11-06 — elágazás 239):* a telepítő sor a már telepített programot is frissíti — a Termuxon
`git fetch` + `git reset --hard` (hálózat nélkül kimondja, és a meglévő indul), Windowson a zip a régi MELLÉ (`koino_1.1-uj`), és az
ÚJ telepítő cserél: leállítja a régi mappából futó koinot (mérve: amíg egy folyamat a mappában áll, az nem nevezhető át), a régit
`koino_1.1-regi`-nek nevezi, az újat a helyére teszi; egy git-tárat nem cserél le; ha a csere nem sikerül, a régi program indul. A
Termux-telepítő is leállítja a futó régi koinot (`pkill`). Az adat mindkét helyen a program mappáján kívül van.

*2026-11-06 (a ② után): a P2P koino saját tárba költözött (`github.com/Biszt/koino`, a gépen `C:\koino`) — Csaba: „a p2p koino-nak
külön kéne lennie” → „tiszta lappal szeretnék indúlni”. A telepítő sorok azóta a `~/koino` / `%USERPROFILE%\koino` helyre mutatnak
(Windowson `koino-uj` / `koino-regi`); a régi tár fagyasztott telepítői ide költöztetnek. Elágazás 240.*

### D124. A PROTOKOLL NYELVVÁLTOZATA: „MINDEN MUNKA ELEJÉN KIMONDVA” (2026-11-06)

*A D123 PR6-jának hol-ja és hogyan-ja. Az átvizsgálás: [`protokoll_valtozat_atvizsgalas.md`](protokoll_valtozat_atvizsgalas.md),
a 90. mérés (a mai program az ismeretlen MEZŐT átlépi, az ismeretlen ÜZENETRE megáll — és a hiba csak az ő oldalán kap nevet).*

**A döntés** (Csaba, 2026-11-06: *„minden javaslatodat elfogadom, mehetünk tovább.”* — PV1–PV6 mind (A)):
1. **PV1 — új nyelvváltozat csak TÖRÉSNÉL.** A bővítés jellel megy, szám nélkül (új mező mindig elhagyható; új lépés csak ha mindkét
   fél jelezte — ahogy eddig: `cs`, `kd`, `FOGLALT`, `KESZ` + `kesobb`); új szám kell, ha egy régi programmal másképp működne (más
   alak, elhagyott lépés, más közös számítás — szelet-halmaz, lenyomat, DHT-téma).
2. **PV2 — a régi nyelv a SZÉLÉN fordítva:** a csere logikája a legújabbat beszéli, a vonal széle fordít; a régi közös számítások egy
   jegyzékben (melyik változathoz, meddig).
3. **PV3 — legalább 6 hónapig**, a töréseket gyűjtve: egy kiadás legfeljebb EGY új számot hoz; a dátum a kódban, a lap 30 nappal
   előtte szól.
4. **PV4 — ha nincs közös nyelv, mindkét fél KIMONDVA áll meg** (`NINCS-KOZOS-NYELV`, az irány: a társ régebbi / újabb), a társat
   órákig nem kérdezi újra, a lap és a parancs megmondja a teendőt.
5. **PV5 — a kiírt alakok** (tábla, rekesz, DHT-témák, helyi kiáltás) a saját számukat hordozzák, és az átmenet alatt az új program
   mindkét alakot írja és olvassa.
6. **PV6 — a próba a VALÓDI régi program ellen:** a git-ből elővett PR6 előtti program cserél a maival (és egy kitalált 2-es
   változattal a fordító-szél is végigmegy).

**A jel:** `ny: [legrégebbi, legújabb]` minden munka első üzenetében (`NYITAS`, `KERELEM`, `FAJLKEREK`, `VALASZ`; a fájl-randevú
kiszolgálójánál az első válaszban). ⛔ Ennek a mezőnek a neve és az alakja soha nem változik. Aki nem küld jelet (a PR6 előtti
program), az az **1-es** — a mai program is az (`NYELV_LEGREGEBBI` = `NYELV_LEGUJABB` = 1): a D124 maga nem törés.

*Az építés alakja (①, 2026-11-06 — elágazás 241):* `js/csere/nyelvValtozat.js` (a mai nyelv, a jel, a közös nyelv —
`kozosNyelv`, `nyelvEllenorzese`); a `vonal.js` a jelet minden munka első üzenetébe teszi, és a társét az ő első üzenetéből
ellenőrzi (`tarsNyelvenekEllenorzese`) — ⛔ a hiba előtt kiüríti a kimenő sort (mérve: e nélkül a kiszolgáló NYITAS-a a zárásban
elveszett, és a kérő csak „nem válaszol”-t látott). A fájl-randevú kiszolgálója közös nyelv nélkül `FAJLNINCS`-t mond a jelével (a
régi kérő hiánynak olvassa). A csere eredménye a közös nyelvet is mondja (`nyelv`). A próba (`meres/nyelvProba.js`): a számítás,
a csere, a kérelem négy útja, és a VALÓDI régi program (`520aefa`, a git-ből — PV6).

*A kopogás jele (②, 2026-11-06 — elágazás 242):* a szállítás (a kézfogás, a titkosított csomag) a párbeszéd alatt van, azt a
`NYITAS` nem egyeztetheti — a saját jelét a kopogás viszi: `sz: [legrégebbi, legújabb]` minden kopogás-üzenetben (`KOPOG`,
`HALLAK`, `FOGLALT` — egy helyen, a kapu `kuld`-jában), ugyanazzal a számítással (`nyelvValtozat.js`: `szallitasEgyezese`, dobás
nélkül). Jel nélkül az 1-es szállítás; a mai is az. Közös nélkül a kapu se munkát, se visszakopogást nem indít, de a `KOPOG`-ra
`HALLAK`-kal felel (a jelével — különben a társnál csak „nem felelt” lenne), és mindkét kapu kimondja (`NINCS-KOZOS-SZALLITAS`,
társanként egyszer); a kör bukása megnevezett (`nincsKozos`, az irány és a teendő). Új kopogás-üzenet nem kellett. A közös szám a
munkához is átér (`tars.szallitas`). A próba a valódi régi kapuval is (a git-ből). ⚠️ A kopogás nem hitelesített: egy hamis
„nincs közös” egy kört elvehet (mint egy hamis `FOGLALT`) — a ③ emlékezete ezért nem épülhet egyetlen csomagra.

*Az emlékezet és a kimondás (③, 2026-11-07 — elágazás 243):* `js/csere/nyelvEmlekezet.js` (a szabály) + `<adat>/nyelvek.json`
(készülék-szintű — a nyelv a programé, nem a koinoé; `fajlTar.js` `nyelvJegyzekTarolo`: sorban ír, és ha nincs változás, nem). A kapu
a nyelv hiányát is a kör eredményébe teszi (`nincsKozos` — `mi`: `szallitas` | `nyelv`, az iránnyal). Az őrjárat az első menet
eredményeiből jegyez: társanként (a kötés tábla-aláírója, különben a cím) egy körben egy megfigyelés; **3 egymás utáni kör után 6
óra szünet** (`NEM_ERTJUK_HATAR`, `NEM_ERTJUK_SZUNET` — mint az M3 (a)), a szünet után egy megfigyelés is újra szünetet ad; a „nem
felelt” nem nulláz; bármelyik lement munka törli (a családi munka-készítőben — a frissített társ bekopogása is). A rég nem látott
bejegyzés 7 nap után elévül, a jegyzék legfeljebb 256 társ. A kimondás egy helyen (`nyelvekKepe` — csak a megerősítettek): az
őrjárat naplója (🚫 a szünet, „N társat most nem hívok”), a lap alsó sávja (`/api/csere-allapot` → `nyelvek`; `alsoSav.js`
`_nyelvKiirasa`) és a `koino` parancs (a készülék nyelve és szállítása, és a teendő). A próba: `nyelvProba.js` (+2) és egy
parancssor-próba két valódi „2-es” készülékkel (`KOINO_SZALLITAS` / `KOINO_NYELV` — csak próbának), a frissítéssel együtt.

*A fordító-szél, a kézfogás-választó és a régi lépések dátuma (④, 2026-11-07 — elágazás 244):* `js/csere/forditoSzel.js` — a régi
nyelvek (`REGI_NYELVEK`: lépésenként `meddig`, `le`, `fel`, `szamitasok`) és a régi szállítások (`REGI_SZALLITASOK`: `meddig`,
`reszek`) jegyzéke, MA ÜRESEN. A **legrégebbi beszélt változat a jegyzékből** jön (`legregebbiBeszelt`: a legújabbtól lefelé, amíg a
lépés megvan és a dátuma nem jött el — a `NYELV_LEGREGEBBI` / `SZALLITAS_LEGREGEBBI` szám kikerült). **A szél a vonal
üzenetsorában** (`vonal.js`): a közös nyelv eldőlte után a bejövő a logika, a kimenő a közös nyelv alakjában — az első üzenetek
(`NYITAS`, `KERELEM`, `FAJLKEREK`, `VALASZ`, `FAJLVEGE`) érintetlenek; a közös számítás a közös nyelvé (`sor.szamitas` — a
szelet-párok újraszámolva; a nyitás számai a saját legújabb szerint, ezért egy számítás-törés alatt a vegyes pár gyors útja elmarad).
**A kézfogás-választó**: a kapu a közös szállítást a foglalathoz és a címhez feljegyzi (`szallitasFeljegyzese`), a kézfogás onnan
olvassa (`kezfogasUdpResen` — a hívó nem adja át, így egy út sem felejtheti el), és a nemzedék részeivel fog kezet; a kézi
`pajzsfuro` kopogása is viszi a jelet (a ② kimaradt útja); a kapu és a fúró a saját szállítását minden kopogásnál újraszámolja (a
futó postaládán is eljöhet a dátum — mérve). **A ⑦ dátuma**: akivel a munka a régin ment le, azt a `nyelvek.json`
`regin`-je jegyzi; ha a régi lépés 30 napon belül lejár (`lejaroValtozatok`), a lap alsó sávja („⚠ N társ a régin”) és a `koino`
parancs kimondja, a nappal és a teendővel. A próba egy kitalált 2-essel (`kitalaltNyelvKeszlet` / `kitalaltSzallitasKeszlet`,
`KOINO_PROBANYELV` / `KOINO_PROBASZALLITAS` — csak próbának): `nyelvProba.js` +8 (a valódi régi programmal is), és egy
parancssor-próba három valódi készülékkel (a kitalált [1,2]-es postaláda, egy mai és egy „csak 2-es” — a gondolat mindkettő
lemezére átér).

*A kiírt alakok (⑤, 2026-11-07 — elágazás 245; PV5 (A)):* `js/csere/kiirtAlak.js` — a kiírt alakok (a hirdetőtábla és a meghívó
rekesze, a DHT-témák, a helyi kiáltás, a meghívó szövege) legújabb száma (`KIIRT_ALAKOK`: a tábla, a rekesz, a témák és a kiáltás
1-es, a meghívó 2-es) és a régi alakok jegyzéke (`REGI_KIIRT_ALAKOK`: alakonként, lépésenként `meddig`), MA ÜRESEN; az élő
változatok (`eloAlakok` — a legújabbtól a dátum szerint; a dátum számítása `valtozatDatum.js`, a nyelvé is). **A mai alakok az
1-esek, bájtra a régiek** (a git-ből elővett régi program ugyanazt számolja) — a ⑤ maga nem törés. **A szám a helyben**: a 2-estől a
tábla sója (`koino-tabla-so-2`) és tartalma (`koino-cim-2`), a meghívó rekeszének származtatása (`koino-meghivo-rekesz-2`) és
tartalma (`koino-belepo-2`), a téma címkéje (`koino-cimjegyzek-2`), a kiáltás rejtett jele (`koino-felfedezes-2`) és `v` mezője, a
meghívó előtagja. **Az átmenet alatt mindkettő**: a tábla-író, a belépő rekesze, a témák bejelentése (`temakBejelentese`) és a
kiáltó minden élő alakba ír; a tábla-olvasó, a meghívó rekesz-köre és a témák keresése (`temakKeresese`) a legújabbtól mindegyiket
nézi; a válaszoló a hallott alakban felel; a meghívót csak a legújabb alakban írja, a régit a dátumig olvassa. **A kimondás**: a
kiáltás és a meghívó más alakját a mai olvasó az iránnyal nevezi meg (a meghívónál eddig minden más szám „régi alakú” volt); a
`koino` parancs: „A kiírt alakok: tábla 1 · rekesz 1 · témák 1 · kiáltás 1 · meghívó 2”. A próba egy kitalált következővel
(`kitalaltKiirtKeszlet`, `KOINO_PROBAALAK` — csak próbának): `nyelvProba.js` +4, a parancssor-próba +3 (a tábla és a témák három
valódi folyamattal — a mai és a „csak 2-es” a kitalált [1,2]-t megtalálja, ő mindkettőt, a kettő egymást nem; a meghívó rekesze az
M8 útján mindkét irányban). ⚠️ Nem mérve az éles úton: a kopogtató és a kereső-régió témái (ugyanaz a két segéd viszi őket, mint a
gyökér-darabét), a `felfedez` parancs (a kiáltás modulja valódi foglalatokon mérve).

### D125. TELEPÍTÉS A KÁRTYÁRÓL: „A RÉGI MELLÉ, A MAI CSERE LÁNCÁN, ELŐTTE KIMONDVA” (2026-11-07)

*A D123 PR5-jének hol-ja és hogyan-ja. Az átvizsgálás: [`kartya_telepites_atvizsgalas.md`](kartya_telepites_atvizsgalas.md), a 91.
mérés (a kártya kódjából egy működő program összerakható; a lelete — a git nélküli mappa más programnevet számolt — javítva).*

**A döntés** (Csaba, 2026-11-07: *„mindet elfogadom, mehetünk tovább.”* — TK1–TK5 mind (A)):
1. **TK1 — a csere a mai frissítés láncán:** a kártya kódja a `koino-uj`-ba (fájlonként a lenyomata szerint), a régi `koino-regi`-be,
   az új a helyére, és indul; a telefonon a `.git` az új programmal megy (a telepítő sor így később is a GitHubról frissít).
2. **TK2 — az előnézet, küszöb nélkül:** a szerző, a pont, rétegenként a változás (a mag, a felület, a többi), a mag koinonként, és
   kimondva: a kód a kulcsaiddal fut, a lenyomat azt bizonyítja, hogy ez az a kód — azt nem, hogy jó. Az e-ember dönt.
3. **TK3 — a más mag kimondva, nem tiltva:** egy program fut a készüléken; ahol a koino más maggal született, az előnézet megnevezi.
4. **TK4 — csak a teljes, ellenőrzött kóddal;** ha hiányzik fájl, az előnézet megmondja, és felajánlja az elhozást.
5. **TK5 — a visszaút:** a régi a `koino-regi`-ben marad („↩ Vissza az előző programra” — a lapon és parancsként); ha az új program
   30 mp-en belül nem felel, a régi kerül vissza, kimondva.

⭐ **Az építés pontosítása (2026-11-07):** a cserét a FUTÓ program végzi (a saját `csere` szkriptjével), nem a kártya telepítője —
egy régebbi kártya (a PR7 előtti, a D125 előtti) telepítője nem tudna cserélni, és a TK5 visszafordítása sem volna benne. A kártya
programja csak INDUL (a saját indítójával). Az elv (a TK1) ugyanaz: a régi mellé, a régi megmarad.

*Az építés (①–③, 2026-11-07/08 — elágazás 247):* `js/tar/programTelepites.js` (a kiírás: előbb minden fájl ellenőrizve, a kiírt
mappa a kártya kódját kell nevezze; a csere helye — Windowson a git-tárat nem cseréli, a telefonon a `.git` az új programmal megy; az
előnézet rétegei), `koino.js` (`telepitesElonezete`, `kartyaKodjanakKiirasa`, `programCsereje`, a `telepit` parancs, a
`/api/telepites` útjai), `windows/csere.ps1` és `termux/csere.sh` (leállít, cserél, indít, 30 mp-ig vár, különben visszafordít; az
eredmény az adat-mappa `telepites.json`-ja), a lap (`felulet/js/koinoTelepites.js` — a „Kód” fül gombja, az előnézet, a fő menü
„🧬 A program ezen a készüléken…” ablaka a visszaúttal, az eredmény a betöltéskor). ⛔ Mérve: a leválasztott PowerShell konzol nélkül
azonnal kilép (a szkriptet egy `Start-Process` indítja); a kártya és a kód base64url neve környezetben megy (egy kötőjellel kezdődőt a
PowerShell paraméternévnek venne); a lap kulcsa indításonként új — a régi fül a régi kulcsával figyel. A próba: `telepitesProba.js` (8),
16 rontás. ✅ **A terepi próba:** a telefon (Termux, közös wifin, 2026-11-08) a laptopról feltöltött koino-verzió kártyáról (a „B” program: csak a felület más)
elkérte a kódot (381 fájl, 7,5 MB), telepítette — a futó koinot leállította (`pkill`), a régit a `koino-regi`-be tette, az újat a
háttérben indította, és az felelt (a lapján „koino (B)”) —, majd a visszaút ugyanígy lement. ⛔ A lelete: a háttérben induló program
Androidon NEM nyit új fület (a füleid száma nem nőtt), a régi fül pedig a régi jelszóval nem jut tovább — a csere után a lapot
csak kézzel lehetett megtalálni. ✅ Csaba: *„legyen a (B)”* — a `koino lap` parancs (a futó program lapja, a felület naplójából;
ha nem fut, kimondja), a lap a telefonon ezt mondja a csere után; és (Csaba: *„a termux amikor kiírja az új lineket, tudjuk őket
kattínthatóvá tenni, hogy ne keljen kimásólni?”*) a telepítő bekapcsolja a Termux `terminal-onclick-url-open` beállítását (ha még
nincs kimondva): a kiírt címek koppintásra megnyílnak. A próba: `telepitesProba.js` (sh-val), 3 rontás. (Elágazás 251.)
⭐ **2026-12-06** (Csaba: *„az első telepítéskor még se nyissa meg a böngészőt automatikusan, hanem csak ha rákattintanak a
linkre”* — és a kérdésre: csak a telepítő sor után, a későbbi indítások maradnak): a telepítő `KOINO_BONGESZO=kattintasra`-val hívja
az indítót, az pedig csak kiírja a címet, a tippel (a Termuxban „koppints a címre”, ha a `terminal-onclick-url-open` be van
kapcsolva; a Windows Terminalban — `WT_SESSION` — „Ctrl + kattintás a címre”). Ahol a cím nem kattintható (a kikapcsolt koppintás,
a Windows 10 régi konzolablaka), ott megnyitja — különben másolni kellene. A `koino` parancs és az asztali ikon továbbra is megnyitja.
A próba: `telepitesProba.js` (2 — a valódi indítókkal és felülettel, a telefonon egy ál-`termux-open-url`-lel), 6 rontás; ⚠️ a régi
konzolablak ága böngésző nélkül nem mérhető.
⭐ **2026-12-06 — a koino ikonja** (Csaba: *„van már neki saját ikonja?”* → négy változat → *„nekem a D tetszik”*): a „közös
metszet” — három egymásba érő, átlátszó krémszínű kör a lap zöldjén (`#2d5a27`), a közepük a legvilágosabb. Egy forrásból
(`js/ikon/koinoIkon.js` — az alak, a raszter 8×8-as élsimítással, a PNG és az ICO külső könyvtár nélkül; kiírás: `node
meres/ikonIras.js`): a lap fülének ikonja (`felulet/koino.svg`, az `index.html` hivatkozik rá) és a windowsos asztali parancsikoné
(`windows/koino.ico` — a telepítő teszi rá; e nélkül a PowerShellé látszott). ⚠️ Mérve: az Intéző a PNG-s kis méreteket is mutatta,
de a .NET képkezelője nem olvasta be őket — ezért a 256 alatti méretek BMP-k, a 256-os PNG (a .NET így mind a hatot beolvassa). A
próba: `telepitesProba.js` (1 — a tárban lévő SVG és ICO a forrással, pixelre; a lap hivatkozása; a kapu SVG-ként adja; a telepítő
a mentés előtt beállítja), 4 rontás. ⏸️ A telefon kezdőképernyője (Termux:Widget) Csaba döntésére vár.
⭐ **2026-12-06 — a párosítás egy már azonossággal bíró készüléken** (a D128 ④b terepi lelete: Csaba telefonja a párosító kódot
elutasította — rajta volt a 11-17-i azonosság; a program egy csonka „… felulir” parancsot írt, az indító pedig új kódot kért, ami nem
segít): az indítók (`termux/indit.sh`, `windows/indit.ps1`) a párosítás előtt megnézik a `kulcs.json`-t (a program is ezt), és
**rákérdeznek** (Csaba: *„Kérdezzen rá”*): igennél a régi adat-mappát átnevezik (`…-regi-<dátum>`, nem törlik), és üres mappával
párosítanak; nemnél — és felelet nélkül — semmihez nem nyúlnak, és kilépnek. A próba: `telepitesProba.js` (2 — a valódi indítókkal,
„i”, „n” és bemenet nélkül), 5 rontás.
⭐ **2026-12-06 — a „Még nincs koinod” téves volt** (a párosítás utáni terepi lelet): a párosítás és a lap „🌱 Új koino…”-ja a koino
nevét adja becenévnek, az indítók viszont csak a `sajat`-ot keresték — így a telefon (és a laptop minden indításkor) azt írta, hogy
nincs koinója. Most: ha más becenév alatt van koino, „A koinod őrjáratát a lap indítja el, fél perc múlva.” (D132 ③a — a felület
indítja). A próba: `telepitesProba.js` (1 — mindkét indító, a valódi felülettel), 3 rontás.
⭐ **2026-12-06 — a 🌟 a KÉSZÜLÉKÉ** (a párosítás utáni terepi lelet: a felvett telefon 10 000-et mutatott; Csaba: *„A készülék
sajátját”*): a lap alsó sávjának 🌟-ja és a „Tudatpontok” ablak „Szabad tudatpontod”-ja (`eember/sajat-adatok`), és a „Tudatpont
módosítás” „Elérhető egyenleged”-je (`tudatpont/hianyzo-felmenok`) mostantól a `szabadTudatpontjaim`-ból jön — a láncom kerete (az
alap, ha ez a készülék írta az azonosság horgonyát, + az átvett) − a kiosztottam, UGYANAZ, amivel a művelet a kiosztást ellenőrzi. A
régi szám az e-ember egészéé volt (mérve: mindkét gépen 9900, a telefon valójában 2000-et oszthat ki). A kézikönyv már a helyeset
mondta („EZEN A KÉSZÜLÉKEN”); a „Szabad tudatpontod” bejegyzés is kimondja. ⭐ A mag nem változott (a `pakli.js` és a `muveletek.js`
nincs benne — a kód a `koino.js` végpontjaiban). A próba: `parancssorProba.js` (1 — két készülék, két valódi lap), 2 rontás.
⭐ **2026-12-06 — a határ a felvételkor** (Csaba: *„a készülékre szánt tudatpont mennyiséget sem kellett megadnom létrehozáskor”* →
*„Kérdezze meg”*): a „📱 Készülékeim” „➕ Új készülék felvétele” gombja előtt egy mező — „Mennyit adjak neki magától” —, előre
kitöltve az alappal (a belépett koino keretének 20%-a: `atfolyasHatarAlap`, az ablak adataiban `alapHatar`); ha az alap marad, a
program az alapot jegyzi (nem a számot). A felvétel végén UGYANAZ állítja be, mint utólag a készülék sora (`szemelyesHatarBeallitasa`);
rossz értékre a felvétel el sem indul. A parancssor párja: `keszulek felvesz hatar=<pont>`. Az ⓘ: a mező a határ bejegyzését kapja, a
felvétel és a határ bejegyzése kimondja. A próba: `parancssorProba.js` (1 — a parancssori felvétel 1000-rel, a cserék után 1000 megy
át; a lap végpontjai), 3 rontás; ⚠️ a lap mezőjét böngészővel nem mértem (a lefedettség-próba a horgonyt nézi).
⭐ **2026-12-07 — a lap a készülék koinojában nyílik, ha a „sajat” nem koino** (a frissítés utáni terepi lelet: a telefon lapja
még mindig 10 000-et, „még nem volt csere”-t és üres paklit mutatott — mérve a gyökér: a párosított telefon a koinót a kezelő
becenevével kapja (`koino-teszt3`), „sajat” nincs, a lapon soha nem választott; a fel nem oldott „sajat” becenév egy ÜRES ÁLKOINÓ
lett, és a lap abban állt, miközben a valódi koino ott volt és cserélt). Most: ha nincs választás (`felulet-koino.json`), és a becenév
sem egy ismert koinóé, a lap a készülék ismert koinói közül a LEGUTÓBB ÍRTBAN nyílik. A próba: `parancssorProba.js` (1 — egy csak
„kert” becenevű koino: a lap abban, a 🌟 a valódi; ahol a „sajat” él, ott az marad), 1 rontás (a rontás pontosan a telefon tünetét
adja: aktív „sajat”, 10 000).

### D126. A KÖZÖSSÉG FELTÖLTÖTT NÉZETEI: „A KÁRTYA SZÖVEGÉBEN, A SAJÁT KOINOJÁBAN, NÉGY RÉTEG MÖGÖTT” (2026-11-08)

*A D123 PR4-ének hol-ja és hogyan-ja. Az átvizsgálás: [`nezetek_atvizsgalas.md`](nezetek_atvizsgalas.md), a 92. mérés (a nézet-kártya
a mag változása nélkül megy, ha a kód a kártya szövegében egy csatolt fájl; a böngésző négy réteggel szigetel — a sandbox egymagában
kevés).*

**A döntés** (Csaba, 2026-11-08: *„mindet elfogadom, mehetünk tovább”* — NZ1–NZ6 mind (A)):
1. **NZ1 — a kód helye:** a saját típusú kártya (`Nezet`) SZÖVEGÉBEN, egy csatolt HTML-fájlként (a szkript és a stílus benne). A mag
   nem változik, a mai szállítás viszi, a még nem frissített társak is. Változni csak szerkesztési egyezménnyel tud; a bekapcsolás a
   kód lenyomatához kötött — az új kódot mindenki maga kapcsolja be újra.
2. **NZ2 — a hatókör:** egy nézet csak abban a koinoban fut, ahol a kártyája van (a szerzője ott tag: amit a nézet lát, azt ő is látja).
3. **NZ3 — mit lát:** a koino közös képét, és hogy melyik az én kulcsom, a pontjaimmal. Meghívót, társat, értesítést, kulcsot nem.
4. **NZ4 — a nézet-felület:** egy külön, kicsi, SZÁMOZOTT kérdés-készlet (ma az 1-es), nem a lap belső útjai.
5. **NZ5 — hol:** a pakli helyén, egész lapon, a fő menüből („🧩 Nézetek…”), felirattal és bezárással.
6. **NZ6 — mit tehet:** olvas, és kérheti, hogy a lap nyisson meg egy kártyát; a cselekvés a lap saját ablakában marad, a te kezeddel.

*Az építés (①–④, 2026-11-08 — elágazás 249):* `js/allapot/nezetKartya.js` (a kártya szövege, a kód — a szöveg ELSŐ fájl-blokkja —, a
bekapcsolás jegyzéke: koinonként, a lenyomathoz kötve, korlátosan — `<adat>/nezetek.json`), `js/muveletek.js` `nezetLetrehozasa`,
`js/felulet/nezetFelulet.js` (a keret tartalma: a nézet CSP-je és az őr a LEGELEJÉN, a kliens — `koinoNezet.kerdez/figyel` —, a kód; a
kérdés-készlet: `koino`, `en`, `entitasok` (lapozva, ≤ 100), `szoveg` a programnál, `fajl` és `megnyit` a lapnál; a válasz csak a
kimondott mezőkkel), `js/felulet/kapu.js` (a lap CSP-je: `frame-src 'none'` — a harmadik réteg), `koino.js` (`nezetFeltoltese`,
`nezetKartyai`, `nezetKartyaja`, a be- és kikapcsolás, `nezetKerete`; a `nezet` parancs: `uj`, `kod`, `be [igen]`, `ki`; a lap útjai:
`/api/nezetek`, `/api/nezet` (GET a kártya a kimondással, POST a feltöltés), `/api/nezet/be|ki`, `/api/nezet/keret` — csak bekapcsolva,
ugyanazzal a kóddal —, `/api/nezet/kerdes`), a lap (`felulet/js/koinoNezet.js` — a 🧩 jel, a „🧩 Kód” fül, a bekapcsolás ablaka, a
„Nézetek…” és az „Új nézet…”; `felulet/js/koinoNezetKeret.js` — a keret `sandbox="allow-scripts"`-szal a pakli helyén, a beszéd: csak a
saját keret üzenete, egyszerre ≤ 4 kérdés úton, a `megnyit` után „🧩 Vissza a nézethez”, a csere `valtozas`-a). A próba:
`meres/nezetProba.js` (7) — benne a valódi lapon, fej nélküli Chrome-mal, KONTROLLAL mért elszigetelés; 18 rontás. ⛔ Az építés
lelete: (1) a Chrome a sandbox-keretet KÜLÖN FOLYAMATBA teszi — a próba a keret saját DevTools-munkamenetén éri el (`Target.setAutoAttach`);
(2) egy második, „engedékeny” CSP (`default-src *`) a `data:` és a `blob:` képet is tiltja (a böngésző a kettőt metszi, a `*` ezeket nem
fedi) — a feloldási kísérlet csak szigorít. ✅ **A terepi próba (2026-11-08, közös wifin):** a telefon böngészőjén (Brave, Android)
a próba-nézet a koino kártyáit mutatta, a kijutási utak mind zárva, a `data:` kép betöltött — a laptop figyelőjébe a nézetből semmi
nem érkezett, a KONTROLL (egy közönséges lapról ugyanazok a kérések, egy másik eredetre) viszont megérkezett.

### D127. A BEKAPCSOLÓDÁS: „A SZÜLŐBEN MEGMARADSZ — A KÉT KOINO PÁRHUZAMOS” (2026-11-08)

*Csaba (a PR5 terepi próbája közben): „én azt hittem, hogy a kőltözés, másol, nem áthelyez. én így értelmeztem azt, hogy közös a
múlt. min egy párhuzamos valóság, amik között az e-ember váltogatni tud, és akár mind kettőben, is aktív lehet. A kőltözés szó nem is
jó rá.” — A kódból kiderült: a program már így számolt (a D118 — a költözés alakja — „kiköltözése” a szülőben a súlyt nem vette el, a
számítás nem is használta); csak a szó, a kiírások és a leírás mondtak áthelyezést. (Claude először a szóból tévesen azt mondta, hogy
a szülőben a pontok elvesznek — a kód mást mutatott.)*

**A döntés** (Csaba, 2026-11-08):
1. **KÖ1 — a szó: bekapcsolódás** (*„rendben”*): az e-ember egy gyermek-koinoba bekapcsolódik — a szülőben megmarad; a mag
   változása is így megy (egy új számítású koino, amibe bekapcsolódnak).
2. **KÖ2 — mindenhol, a magban is** (*„ne maradjon ott sem. még bátran variálhatjuk a magot is. akárhányszór indulhatunk teljessen
   új koino családdal.”*): az esemény `Bekapcsolodas`, a parancs `bekapcsolodas`, a lap „🌿 Bekapcsolódás…”.
3. **KÖ3 — egy próba őrzi a modellt** (*„rendben”*): a bekapcsolódó a szülőben megmarad a teljes súlyával, és tovább dolgozhat.
4. **KÖ4 (A) — egy esemény, a gyermekben:** a szülőben nem írunk semmit (a gyermekről a koino-verzió kártya szól — D119; hogy ki
   hova kapcsolódott be, azt a gyermek tára tudja).
5. ⏸️ **A pénz és a koinok kapcsolata** (a D118/6 a pénz kivezetését ide kötötte): *„még kérdőjeles. ezt majd a tervezős fork-ban
   megtervezzük.”* — a tudatpont koinonként külön keret (másolható), a pénz nem.

*Az építés (2026-11-08 — elágazás 250):* a mag (`esemeny.js` — a `Bekapcsolodas` alakja a `kikoltozes` mező nélkül, a `Kikoltozes`
megszűnt; `koinoLanc.js`, `ketReteg.js`, `tagsag.js`, `esemenyTar.js` és a többi: a nevek), `muveletek.js` (`bekapcsolodas`, a
`kikoltozes` művelet nincs), `koino.js` (`bekapcsolodasVegrehajtasa` — a szülőben semmi; a `bekapcsolodas` parancs; `/api/bekapcsolodas`),
a tér (`ter.js` — innen hova kapcsolódtam be: a gyermekek kártyáiból), a lap (`koinoBekapcsolodas.js` + css, a családfa, a
koino-verzió űrlap szövege). A próba: `bekapcsolodasProba.js` (a KÖ3: a szülőben a pontok és a vágás utáni esemény számítanak, a
gyermekben a hozott súly), a parancssor-próba (a szülőben B a bekapcsolódás után is tag, a pontja áll, és tovább ír). ⛔ A mag
változott: a régi koinok „más számítást” mutatnak — új koino-családdal indulunk.

### D128. A KULCS: TÖBB KÉSZÜLÉK ÉS A HELYREÁLLÍTÁS — „KÉSZÜLÉKKULCSOK AZ AZONOSSÁG ALATT” (ET-3, 2026-11-13)

*A tervező ág terve ([`terv_kulcs.md`](terv_kulcs.md) — Csaba, 2026-11-08: „mindet elfogadom” — ET-3/2 – ET-3/6 (A)); az építő
átvizsgálása a 93. méréssel ([`kulcs_atvizsgalas.md`](kulcs_atvizsgalas.md) — Csaba, 2026-11-13: „kezdjük az et-3-al, de még a
kódírás elött nézzük át a tervet, részletessen.”); a tervező ág válasza (8. szakasz); Csaba: **„rendben, minden javaslatodat
elfogadom. mehetünk tovább.”** — KU1–KU7 mind ⭐.*

**A döntés:**
1. **Három kulcs** (ET-3/2 — a több készülék útja: (A)): a **készülékkulcs** (minden készüléknek saját — ezzel ír a mindennapokban), az
   **azonosság kulcsa** (a mai kulcs — a név nem változik; csak KEZEL: felvesz, kizár — KU6 (A)), és a **csere-kulcs** (előre lekötve,
   csak a lenyomata a láncon — KERI-minta). ⭐ Az első készülék is a saját készülékkulcsával ír: így az azonosság kulcsa papírra tehető.
2. **Az esemény:** a `szerzo` marad az AZONOSSÁG; új aláírt mező a **`keszulek`** (a készülékkulcs nyilvános része), az aláírás a
   készülékkulccsal; a lánc (sorszám, előző, lánc-gyökér) a **(szerző, készülék)** páré. A tagság, a meghívás, a tanúsítás, a szavazat
   az azonosságé (a szavazatnál ma is az utolsó számít — nincs teendő).
3. **A készülék-tanúsítvány koinok FÖLÖTT** (KU2 (A); ET-3/4 (A) — csak az azonosság kulcsa vesz fel): az azonosság kulcsa aláírja,
   koinotól függetlenül; egy koinoban a készülék első eseménye hozza, és ha hiányzik, a kérelem elkéri (+57 B eseményenként).
4. **A kizárás** is koinok fölötti tanúsítvány: koinonként kimondja, a készülék láncából meddig érvényes; **ahol egy koino nincs
   felsorolva, ott a kizárt készülék egyetlen eseménye sem számít** (a tervező kiegészítése) — visszamenőleges, kimondva: nem a szabály
   szigorítása (D47), hanem annak kimondása, hogy azok az események nem tőled jöttek. A készülékek találkozáskor a koino-listájukat is
   kicserélik. **Ahová egyik másik készüléked sem jár** (KH2 (A), Csaba, 2026-11-16: *„IGEN MEHETÜNK TOVÁBB”*): ha a kizárt (vagy a
   kulcscsere előtti) készülék egy olyan koinoban is tag, ahol egyik másik készüléked sincs, a kezelő készülék — ahol a kizárást vagy a
   kulcscserét kiadod — a koino-listából ismeri, és magától csatlakozik oda, csak a bevitelhez (pontja ott nincs; ott a kizárt
   készülék tartaná a koino teljes keretét, amit a határ sem fékez).
5. **A tudatpont-keret készülékenként osztott** (KU1 (B) — az ET-3/3 (A) „közös keret” helyett, mert a D42 (a bemondott összeg) „egyetlen
   eseményből eldől”-jét a közös keret elvenné — 93. (b)): az első készüléké alapból az egész. **A keret magától átfolyik** a
   készülékek között, amikor találkoznak: az átadást a több szabad ponttal rendelkező készülék írja alá, a fogadó a saját láncában
   veszi át. **Egy fogadó-oldali határig** (KU1 (a)): a határ az ADÓ készülék szabálya (a lapon állítható), fölötte az adó megkérdez —
   93. (g): határ nélkül egy ellopott készülék a többi összes szabad pontját magához húzná. **A határ alapértéke 2000** (a keret 20%-a —
   KH1 (A), Csaba, 2026-11-16: *„jó a 2000, de írdfel, hogy ezek az értékek, személyre szabhatók lesznek majd.”*): ez csak az
   alapérték, a határt mindenki maga szabja meg, készülékenként. Egy készülék csak a maga tett pontjait
   rendezi át; a másikét az hajtja végre, amikor legközelebb fut, és a lap kimondja.
6. **Egy kizárt készülék pontjai** (KU7 (A)): a kizárás megnevez egy **örököst** (a másik készülékedet), az koinonként átveszi a kizárt
   készülék vágásig érvényes elhelyezéseit és a szabad részét — a pontok a gondolatokon maradnak.
7. **A kulcscsere** (KU3 (A)): koinok fölötti tanúsítvány, a csere-kulcs írja alá (új azonosság-kulcs, új lekötés); **a név marad** — a
   mostani kezelő kulcsot a cserék lánca mondja meg.
8. **A fizetési kulcs** (KU4 (A); ET-11 — az átutalás): a nyilvános része már az azonosság születésében lekötve — a pénz így nem kíván
   új koino-családot, és egy tolvaj nem köthetné le előbb a sajátját.
9. **A sorrend** (KU5 (A); az ET-3/5 — a csere-kulcs mentése — áll, csak a sorrend ez): most a mag, a csere-kulcs lekötése, a kulcscsere
   és a papír- vagy fájl-mentés (a lapon is); a darabolt hálózati mentés később, saját átvizsgálással (nem mag). Ha minden elveszett,
   a jelszó is: új regisztráció, kimondva (ET-3/6 (A)).
10. **A hálózat:** a csere kézfogása és a kereső megújítása a készülékkulccsal (a hirdetőtábla már ma a készülék tábla-kulcsával ír —
    D6 —, a meghívó rekesze a meghívóból számolt kulccsal).
11. **A sorrend az azonosság eseményei között** (Csaba, 2026-11-14: *„legyen az idő, mehetünk tovább”*): ahol az azonosság UTOLSÓ
    állítása számít (az érték javaslat, az állásfoglalás, a profil), ott — mint a szavazatnál — az IDŐ dönt (holtversenyben az
    azonosító); két készülék láncának sorszáma nem összevethető. Egy rosszul járó óra csak a saját két állításod sorrendjét keverheti
    meg — a lap figyelmeztet, ha a készülékeid órái eltérnek.
12. **A szavazat és a szerkesztési vagy általános javaslat joga készülékenként** (Csaba, 2026-11-14 — (A)): a jogot az esemény a SAJÁT láncából bizonyítja (D85 — egy
    eseményből); ha a telefon szavazna egy gondolatról, amin csak a laptopnak van pontja, előbb magától 1 pontot tesz rá a saját
    részéből (ahogy ma a szerkesztési vagy általános javaslatra), és azzal szavaz. *(A (B) — az azonosság bármelyik láncára hivatkozni — elavult bizonyítékot
    adna: a laptop közben levehette a pontot.)*
    ⭐ **(2026-12-05 — Csaba: „Igen, javítsd”) Az 1 pont az azonosság MEGLÉVŐ SZEREPÉVEL megy** (passzív marad passzív, aktív marad
    aktív — az azonosság aktív, ha bármely pozitív lánca az). ⛔ Eddig mindig aktívként: a passzív figyelő, aki a másik készülékéről
    szavazott vagy tett javaslatot, az entitáson tartósan aktív lett, és minden későbbi döntés nevezőjébe beleszámított, akkor is, ha
    nem szavazott — az első készülékéről szavazva ez nem történt meg (ott a szavazás csak az adott döntés nevezőjébe tesz). A
    szavazati jog a szereptől nem függ, csak a ponttól. (`muveletek.js` — nem a mag; `keszulekProba.js`, 3 rontás bukik.)
13. **A név a születés lenyomata** (Csaba, 2026-11-15 — KC1 (A)): az azonosság születése az első kulcsot, a csere-kulcs lenyomatát és
    a fizetési kulcsot együtt köti, és a NÉV ebből a lenyomatból jön (a KERI „önmagát címző” azonosítója) — ugyanarra a névre más
    lekötés nem létezhet, egy tolvaj az azonosság kulcsával sem köthet le mást. A név a kulcscsere után is marad (KU3 (A)); a születés
    minden koinoban a horgonnyal utazik, a tanúsítványok ellenőrzése belőle (és a kulcscserék láncából) veszi a kezelő kulcsot.
14. **A kulcscsere felsorolja a megmaradó készülékeket** (KC2 (A)): azok újra-tanúsítás nélkül maradnak; minden más, amit a régi kulcs
    tanúsított (a tolvaj által felvett készülék is), érvénytelen. **A régi készülék múltja** (KH3 (A), Csaba, 2026-11-16: *„rendben.
    mehetünk, tovább, ha kész a próbasór.”*): ha a kulcscsere (vagy a helyreállítás) UTÁN az új kezelő kulccsal kizárod a régi
    készüléket, a kizárás vágása itt is érvényes — a vágásig minden megmarad (a tagság, a pontok), az örökös folytatja a láncát;
    kizárás nélkül a régi készülék minden eseménye kiesik (a tolvaj ismeretlen készülékei). Egy RÉGI kulccsal aláírt kizárás a
    megmaradónak felsorolt készüléket nem zárhatja ki; a kulcscsere után a készülék a már kiadott kizárásokat az új kulccsal újra
    aláírja; a helyreállítás után az új készülék felajánlja a régi készülékei kizárását.
15. **A csere-kulcs csak a mentésben** (KC3 (A)): a születéskor a készülék megmutatja (papírra: szavak + QR; fájlba), megkéri, hogy
    mentsd el, és utána törli magáról — egy ellopott készülék soha nem viheti.
16. **A csere-kulcs papíron betűcsoportokban** (Csaba, 2026-11-15 — KC4 (A)): 4 jeles csoportokban (kb. 14 csoport), ellenőrző
    jeggyel (elírásnál szól), mellette QR — nyelvfüggetlen, szólista nélkül (a BIP39 angol és egy saját magyar szólista helyett).
17. **A helyreállítás a segítőkkel — a papír csak az 1. lépcsőn** (Csaba, 2026-11-15, a kulcsok átbeszélése után): a 9. pont „ha
    minden elveszett: új regisztráció”-ja nem marad — az azonossággal a pontok és a 2. lépcső pénztárcája (D11) is elveszne. Ha minden
    elveszett, az azonosságot azok állítják helyre, akik ismerik: a meghívója, és akik találkoztak vele. „az első lépcsősőkenek, legyen papirjuk is, mert lehet, hogy nincs elég ember, aki tanusíthatná őket. A 2. lépcsős hitelesítés, viszont már feltételehez köti, a legalább, 3 meghatalmazottal vakó bemutatkozást, ezért ott már ne legyen papír, mert az ott már visszaélésekre is lehet használni, ha a tolvaj kezébe jut.” Vagyis: az 1.
    lépcsőn a papír (a csere-kulcs) megmarad a segítők mellett; a 2. lépcsőn (három tanúsítás felhatalmazott tanúsítóktól — D56) a
    papír elveszti az erejét, a helyreállítás csak a segítőké. **A segítők** (Csaba: *„legyen 3 ember, akik közűl 1, vagy a meghívója,
    vagy a 3 tanusítoja közűl, az egyik, és még két tanusító, akiknek van élő tanusíthatósága.”*): EGY, aki a régi énedet ismeri (a
    meghívód vagy egy tanúsítód — ő köti az új kulcsot a régi azonossághoz), és KÉT tanúsító, akinek most is él a joga (D60) — a 2.
    lépcső mércéje. Ha a meghívó és a tanúsítók közül senki nincs meg, a régi ismerőst a bemutatkozók (D62) pótolhatják — *„csak akkor
    abból, legalább 10 legyen.”* A helyreállítás **várakozás után** lép életbe, amely alatt minden meglévő készülék értesítést kap, és
    megállíthatja; és **minden koinoban érvényes**, mert a bizonyítékát (ki hagyta jóvá, és hogy ott tanúsító volt) magával viszi (a D93
    mintája). **A várakozás** 7 nap, a bemutatkozók útján 30 nap; **megállítás után** újrakezdhető, de 5 ember kell (egy régi ismerős és
    négy élő tanúsító), kétszeres várakozással, és ezt már nem lehet megállítani (Csaba: *„minden javaslatodat, elfogadom, mehetünk
    tovább.”*). A segítők által jóváhagyott helyreállítás erősebb a papírnál; a 2. lépcsőn a papír egy utolsó aláírással átadja a helyét
    a segítőknek; a kulcscsere és a helyreállítás a fizetési kulcsot is cseréli. A segítők EGYSZER cselekszenek (a készülékük a
    várakozás után magától véglegesít, ha nem jött megállítás), és a bemutatkozós út mindig választható (a 30 napos várakozással —
    a program nem látja, hogy a meghívó „nincs meg”). A részletek: [`kulcs_atvizsgalas.md`](kulcs_atvizsgalas.md) 9.13.

*Az építés sorrendje:* ① a mag (a `keszulek` mező és a (szerző, készülék) lánc, a tanúsítvány és a kizárás az örökössel, a keret az
átadással, a sorrend az azonosság eseményei között) → ② a csere-kulcs és a kulcscsere, a mentés (a lapon is) → ③ a hálózat → ④ a lap
(„📱 Készülékeim”) → ⑤ a próbák és a terep (a laptop és a telefon mint egy azonosság). ⛔ A mag változik → új koino-család.

*Az építés — ①a (2026-11-14):* `js/kulcs/keszulek.js` (a tanúsítvány, a készülék a gépen — `keszulek.json`), az esemény
`keszulek` és `tanusitvany` mezője (`tanusitvanyKell`), `lancKulcsa` (a lánc a készüléké) a tárban, a kapuban, az elágazásban, a
szabály-rétegben, a lánc-gyökérben, a lánc-ellenőrzésben, a bekapcsolódásban és a cserében; a kapu csak tanúsított eseményt enged be
(egy készüléket egy azonosság tanúsíthat); a láncán kívül utazó esemény a tanúsítványával (a kísérő burok, a csomagok
`tanusitvanyok` mezője, a készülék tanúsítvány-jegyzéke — `tar/tanusitvanyJegyzek.js`), és a várakozó sor. A próba:
`keszulekProba.js` (8). A részletek: [`kulcs_atvizsgalas.md`](kulcs_atvizsgalas.md) 9.7.

*Az építés — ①b (2026-11-14, folyamatban):* **(1)** az azonosság utolsó állítása (`kesobbiAllitas`: egy láncon a sorszám, két
készülék között az idő — 9.5); **(2a)** a keret alapja láncónként: a koino kerete a horgonyt író készülék láncáé, a többié 0
(`tagsag.js` `alapHorgony`/`azonossagAlapjai`, `lancGyoker.js` `lancAlapjai`, `muveletek.js` `sajatKeretem`); **(2b)** a kapott: a lánc-gyökér
harmadik fája, a `KeretAtadas` (halmozott — saját típus, hogy egy eseményből eldőljön, hogy nem csökkenhet) és a `KeretAtvetel`
(az adó aláírt átadását hozza, egy eseményből ellenőrizhető), `szabalyok.js` `lancLepese` (egy forrás a szabálynak, a saját
gyökérnek és a műveletnek), `muveletek.js` `keretAtadasa`/`keretAtvetele`; **(2c)** az átfolyás (`atfolyasMerteke`, `keretAtfolyasa` — a különbség fele, a
fogadó határáig; a határ alapértéke akkor még nyitott volt — 2000, KH1, a ③-mal épül be); **(3)** az azonosság pontja egy entitáson a készülékei pontjainak összege (az
állapot, a döntés, az össz-pont levele — a láncok pont-eseményeivel); **(4)** a szavazás és a javaslattétel joga készülékenként (ahol a
pont a másik készüléken van, ez előbb 1 pontot tesz rá).

*Az építés — ①d (2026-11-14):* a kizárás és az örökös — a kizárás-tanúsítvány (az azonosság kulcsa írja alá, koinonként a vágással és
az örökössel), a `Kizaras` esemény (bárki beviheti, mint az ellentmondás bizonyítékát), a vágás utáni (a fel nem sorolt koinoban minden)
kizárt esemény nem számít, az örökös a `lanc` mezővel folytatja a láncot. ⭐ Az ① (a mag) ezzel kész. A részletek:
[`kulcs_atvizsgalas.md`](kulcs_atvizsgalas.md) 9.10. A részletek: [`kulcs_atvizsgalas.md`](kulcs_atvizsgalas.md) 9.8–9.9.

*Az építés — ③a és ② (2026-11-15):* **③a** (előre kellett: a kézfogás és a kereső megújítása a NEVET használta kulcsként) — mindkettőt
a KÉSZÜLÉK kulcsa írja alá; **②a** a születés és a név (13. pont): `kulcs/azonossag.js`, a tanúsítványok a születést hozzák, a mentés
is; **②b** a kulcscsere (14. pont): a csere-kulccsal aláírt, egymásra lekötött cserék lánca, a `Kulcscsere` esemény, a régi
korszakban tanúsított, fel nem sorolt készülék eseményei kiesnek, `kulcscsere` parancs; **②c** a csere-kulcs papíron (15–16. pont):
`kulcs/papir.js` (56 jel, 14 csoport × 4, a súlyozott prím-összeg ellenőrzése minden egyes elírást és cserét kimond), `kulcs/qr.js`
(saját QR-kódoló), `papir` / `papir kesz <kód>` (a leírt kód ellenőrzése után a fájl törlése), `kulcscsere <kód>`. ⭐ A ② a papírral ezzel kész; a 17. pont (a helyreállítás a segítőkkel) ②d–②f-ként folytatja, a ③ előtt: **②d** a papír visszavonása (`papir visszavon` — a 2. lépcsőn az állapot szól), a két ág közül az erősebb (nem a hosszabb) nyer, a vesztes ágon tanúsított készülék kiesik, a kulcscsere a fizetési kulcsot is cseréli; **②e** a helyreállítás a segítőkkel (a jóváhagyás, a megállítás, a szerepek; a lánc bejegyzése és a minden koinoban érvényes bizonyíték; a segítők készüléke a várakozás után magától véglegesít és beviszi); **②f** a parancsok (`helyreallitas kerelem` / `befejez` az új készüléken, `segit` az ellenőrző kóddal, `megallit`). ⭐ A ② ezzel kész. **③b** (2026-11-16) a kezelés minden koinomba, helyben: a kezelés-jegyzék (`kezeles.json` — a legerősebb kulcscsere-lánc a bizonyítékaival és a kizárások, amit a készülék bármelyik koinojában látott), a gondozás minden parancs elején és az őrjárat körében, a `kulcscsere` és a `papir visszavon` minden koinoba, és az új `kizar` parancs (a készülékeim listája; a kizárás koinonként a vágással, minden koinomba). **③c** a saját készülék a cserében: a kapu kötése a társ készülékét is megjegyzi (és egy még semmit nem írt saját telefon tanúsítványát a tárba veszi), a csere után a laptop a határig (a keret 20%-a — KH1) átad, a nekem szóló átadást a készülék a parancsok elején és az őrjárat körében átveszi; egy kizárt készüléknek semmit. **③d** a koino-lista a saját készülékek között (a `CIMEK` `kl` mezője — csak a saját készüléknek, csak tőle), a `kizar` a kizárt készülék listájának koinoit is felsorolja, és ahová a listából tud, de ott nincs, oda csatlakozik (KH2 (A) — csak a bevitelhez); a `kulcscsere` ugyanígy; **③e** a csere állásában `szerzo` → `lanc`. ⭐ A ③ ezzel megépült. **③f** (KH3 (A)): a kulcscsere után csak a mostani kulccsal aláírt kizárás számít, és a vágása megtartja a régi készülék múltját (a tagságot, a pontokat); a kulcscsere az ezen a készüléken kiadott kizárásokat az új kulccsal újra aláírja (a gyűjtötteket nem — egy tolvaj régi kulcsú kizárása így nem válhat érvényessé). **④a** (KF1 (A)): a második készülék felvétele párosító kóddal a hálózaton (`keszulek felvesz` a kezelőn, `keszulek csatlakoz <kód>` az új készüléken — a titok bizonyítása a kézfogáshoz kötve, az ellenőrző kód mindkét gépen); a felvett készüléken NINCS az azonosság kulcsa (a kezelést kívánó parancsok a kezelőn mennek). **④c** a személyes határ (`keszulek hatar <készülék> <pont | alap>` — készülékenként, az alap a keret 20%-a). **④b** a lap: „📱 Készülékeim” (a készülékek, a felvétel — a telepítő sor a párosító kóddal és a QR-je: a telefonon egy bemásolt sor —, a kizárás, a határ, a papír állása); az indítók a párosító kódot felismerik. ⭐ A ④ ezzel kész. **⑤ a terep** (2026-11-17 — a laptop és Csaba telefonja, egy e-ember két készüléke): a telefon a hálózaton párosítva felkerült (az ellenőrző kód egyezett), és a laptop átadta, a telefon átvette a keretet (2000). Közben négy lelet: a felvett készülék a társ őrjáratának portját jegyzi; a felvett készülék az azonossága horgonyának szeletét is vállalja (a horgonyt a másik készülék írta — enélkül a keret átadása és a profil nem jutott át); a próbák „mindent” kiszolgálása ezt elfedte (a ④a próba most „alap”-pal cserél); „Az adataid” űrlapot a lap magától csak a kezelőn kínálja fel. ⏸️ Nyitott: a legutóbbi profil két készüléknél (a sorszám nem rendez két láncot). A
részletek: [`kulcs_atvizsgalas.md`](kulcs_atvizsgalas.md) 9.11–9.15.

### D129. A MAGYARÁZAT-RÉTEG: „AZ ⓘ TARTALMA A KOINO ELSŐ TÉMÁJA” (2026-11-19)

*Csaba (a ⑤ terep képei után, a „📱 Készülékeim” feliratain): „nem egyértelműek a leírások, a felületen. úgy kéne őket
megfogalmazni, hogy a jövőbeli társak is megértsék. ezt az egész koino felületére értem. … az információk, egy "i" jelre kattínva,
előjön egy értehtő magyarázat, arra a részre. ilyen i betüket, szinte minden hova rakni kéne, a menübe, az összes modal ősszes
részéhez, az alsósáv is kapjon i betüt, meg a fejléc is” — „térjünk is rá erre a fejlesztésre, mert ha ez kész, könnyeben megértem
majd azt, amit csináltál.” Az egy helyen tartott szövegekre: „ez nagyon tetszik. Amúgy is gondóltam, hogy kelleni, fog a program
által, létrehozott, entitásokra is.” — és: „ha létrehozzuk azt, hogy az összes i betü tartalmát, a rendszer létrehozza, strukturában,
és az e-emberek javaslatokkal tudják módosítani. ezek lennének az első témák.” A méretre: „nem baj. fontosnak tartom ezt a
fejlesztést.”*

**A döntés:**
1. **Az ⓘ jel** (MA1 (A)): a felület szinte minden része mellett — a menü pontjai és csoportjai, minden ablak minden része, az alsó sáv
   (a név, a tudatpont, a számlálók, a csere, a programverzió és a nyelv jele, a vissza/előre), a fejléc (a tér sávja, a belépő sáv,
   az állapot-sor), és ami hozzájön: a kártyák és a füleik (a forrás-jelek ✓ ≈ +? ?, a szaggatott keret), a pakli (a testvérek
   lapozója, a felmenők), a szövegszerkesztő eszköztára, a várakozó és üres állapotok. Rákattintva **buborék** nyílik az ⓘ mellett
   (egy érintéssel bezárul, nem takarja el az ablakot), alján egy gomb az entitáshoz.
2. **A hang** (MA2 (B)): részletes — mi ez, mire jó, mit tehetsz itt, és HOGYAN MŰKÖDIK; példával, belső kódok (D-számok,
   kulcs-darabok) nélkül.
3. **A fogalomtár** (MA3 (A)): minden koinos fogalom egy helyen (e-ember, tudatpont, gondolat, szerkesztési és általános javaslat, szerkesztési és általános egyezmény, küszöb, bizonyossági
   mutató, társ, csere, őrjárat, készülék, kezelő, papír…), a menüből és a buborékokból elérhetően.
4. **A RENDSZER-ENTITÁS — a kézikönyv.** A program egy fájlban hozza az **alap-tartalmat**: minden ⓘ magyarázatát és a fogalmakat, a
   struktúrájukkal. Ez minden (kézikönyves) koinoban megvan, ahogy a program szabályai: nem esemény, senki nem írja alá, nem utazik a
   hálózaton. Minden darabnak állandó NEVE van (pl. „menü / Keresés”), és az azonosítója a koinoból és ebből a névből számolódik —
   mindenkinél ugyanaz, így bárki tehet rá tudatpontot és szerkesztési javaslatot, mint egy e-ember gondolatára. A hálózaton csak a közösség
   módosításai utaznak.
5. **Nem felejtődik el** (MA4 (B)): a rendszer-entitás megmarad, és a közösség módosítása pont nélkül is megmarad. ⭐ Ebből
   következik: a kézikönyv szeleteit **minden tag tartja** (mint a koino születését) — különben egy pont nélküli módosítást senki nem
   őrizne meg. ⭐⭐ **A KOINON** (Csaba, 2026-11-19: *„hozzunk létre, egy koinon-t ami maga a program azon tárhelye, amit darabokban,
   replikálva, őriz meg, és neki, mondjuk végtelen tudatpontja lenne, és minden entitást, 1 tudatpontal hozza létre”* — *„rendben.
   jöhet az 1-es, aztán mehetsz tovább a 2-essel”*): a megmaradás nem a D14 kivétele, hanem minden kézikönyv-entitáson **1 passzív
   pont a koinoné** — így a D14 kivétel nélkül igaz (nincs 0 pontos entitás). A koinon nem e-ember: nem szavaz, nem javasol, nem ad
   érték javaslatot, a pontja nem számít a részvétel nevezőjébe, nem a tudatpont-keretből jön, és senki nem írja alá (minden készülék
   ugyanúgy számolja — a nevekből). ⏭️ Az általános egyezmények koinon-pontja és a darabokra osztott, replikált őrzés: **D130**.
   A sorrend (Csaba: *„ugyan úgy kell rendezni a rendszer entitás típusú kártyákat is, mint az többit”*): a kézikönyv kártyáira
   ugyanaz — pont szerint, holtversenyben az azonosító; nincs külön szabály.
6. **Az új programverzió** (MA5 (A)): az új név (pl. egy új menüpont magyarázata) magától megjelenik; a közösség által nem módosított
   szöveg magától a program új szövegére vált; ahol a közösség módosított, ott a program nem ír felül — az új szöveg **a program által
   megírt szerkesztési javaslatként** érkezik, amit egy e-ember elindíthat (Csaba 2026-09-11-i ötlete — `jegyzetek.md`).
7. **A helye** (MA6 (A)): a pakliban, egy gyökér-gondolat („A koino kézikönyve”) alatt, struktúrában (Menü, Ablakok — ablakonként a
   részei —, Alsó sáv, Fejléc, Kártyák, Fogalomtár) — **egy új koino első témái**; a struktúra és a síkidom nézet is mutatja.
8. **A szerkesztési javaslatok** (MA7 (A)): a hétköznapi szabály (aki tudatpontot tett rá, javasolhat); csak **módosítás** és **áthelyezés a
   kézikönyvön belül** — törlés és egyesítés nem (amíg a gomb a felületen van, az ⓘ-jének tartalma legyen).
9. **A küszöb** (MA8 (B)): ugyanaz a szabály (a pont-tartók döntenek), de a kézikönyv **saját, óvatosabb alap-küszöbbel** születik —
   legalább 3 nap döntési idő, hogy mások észrevehessék és csatlakozhassanak (ma 1 ponttal, egyedül, 1 mp alatt át lehetne írni);
   a kézikönyvre fel lehet iratkozni (az értesítési beállítás az ágra öröklődik); a küszöböt érték javaslattal ugyanúgy meg lehet
   változtatni.
10. **A koino szabálya** (D118/2): a kézikönyv a születés szabályai közé kerül (`kezikonyv` — a küszöbével); a régi születésben nincs,
    tehát a régi (teszt) koinokban nem jelenik meg — egy születés szabályai utólag nem változnak. ⚠️ A régi program az ismeretlen
    szabályú születést elutasítja: kézikönyves koinohoz csak a frissített program csatlakozhat.
11. **A küszöb-mezők alapértéke** (MA9 (B), Csaba, 2026-11-20: „rendben, legyen a (B)” — a ④ szövegeinek kódolvasása hozta elő):
    az új gondolat, kategória és gondolattípus ablaka a négy küszöb-mezőt a **koino saját alapértékeivel** tölti ki (a születés
    `alapKuszobok`-ja, nem a prototípus 51 % / 51 % / 0 mp / 1 év-e), és a program **csak akkor ment érték javaslatot, ha a létrehozó
    változtatott** rajtuk — különben a gondolat a koino alapját követi, amíg valaki mást nem mond (a mediánba csak az számít, aki
    tényleg mondott valamit). Eddig a felületről írt gondolat a prototípus értékeit kapta a létrehozó érték javaslataként.
12. **A felület próbája** (MA10 (C), Csaba, 2026-11-20: „ma10: (c)”): az ⓘ helyeit két próba őrzi — a **fájlokban** (minden hely
    címének darabjai — az osztály- és azonosító-nevek, a felismerő feliratok — ott vannak-e a felület programjában: egy átnevezett
    elemről az ⓘ némán eltűnne), és a **valódi lapon**, fej nélküli Chrome-mal (a nézet-próba eszközével, csomag nélkül): a fő
    felületeken az ⓘ ténylegesen kikerül, a buborék a program szövegével nyílik, és az ⓘ a gombját nem indítja el.
13. ⭐⭐ **Csak az ⓘ magyaráz** (Csaba, 2026-12-06: *„duplikáltnak gondolom azt az útmutatást, ahól az i betük melett, a régi
    magyarázó szöveg is ott van. szóval azt szeretném, hogy ha csak i betüs magyarázó szövegek lennének mindenhól.”*): a lapon a
    régi magyarázó szövegek (az ablakok bevezetői, a mezők és a választások alatti súgók, a gombok alatti leírások, a „hogyan
    működik” bekezdések) kikerültek — amit csak ők mondtak, az a kézikönyv bejegyzésébe került. **Ami marad a lapon:** az állapot
    (mi van most), a hiba, az üres lista, az eredmény és az utána következő teendő, a helyzethez kötött tipp (pl. ha a belépés
    sokáig áll), és a visszavonhatatlan lépés előtti egy mondatos figyelmeztetés. ⭐ **(B)** (Csaba, 2026-12-06: *„(B) Tipp az
    ⓘ-be”*): a helyzethez kötött tippek is az ⓘ mögé kerültek — a lapon a figyelmeztetés és a lépésről lépésre teendő marad. A
    részletek és a próba:
    [`magyarazat_bovites.md`](magyarazat_bovites.md) (2026-12-06).

**Az építés sorrendje:** ① **a mag** — az alap-tartalom fájlja (név, szülő, cím, szöveg, típus), az azonosító (koino + név), az
entitás születési esemény nélkül, a D14 kivétele, a kapu (pont és szerkesztési javaslat a rendszer-entitásra), a vállalás (mindenki tartja), a
születés szabálya és a küszöb; ② **a szerkesztési javaslatok** — a módosítás és a kézikönyvön belüli áthelyezés, a tiltások (`szabalyok.js`
`TILTOTT_MUVELETEK` mintájára), és az új programverzió belépése (MA5 (A)); ③ **a felület** — az ⓘ réteg (az örökölt, bájtra azonos
fájlokhoz nem nyúl: a kirajzolás után teszi a helyére, mint a `koinoModalok.js` a koinos többletet), a buborék az entitás gombjával,
a kézikönyv a pakliban, a struktúrában és a síkidomban; ④ **a szövegek** területenként (Készülékeim, alsó sáv, fejléc, menü, ablakok,
kártyák, pakli), majd a fogalomtár; ⑤ **a próba**, ami figyeli, hogy minden ⓘ megtalálja a helyét, és minden névnek van szövege.
A méret: az alap-tartalom becslés szerint 200–300 KB (a program ~8 MB).

### D130. A KOINON: „A KÖZÖS TÉNYEK ŐRZÉSE — DARABOKBAN, REPLIKÁLVA” (2026-11-19)

*Csaba: „hozzunk létre, egy koinon-t ami maga a program azon tárhelye, amit darabokban, replikálva, őriz meg, és neki, mondjuk végtelen
tudatpontja lenne, és minden entitást, 1 tudatpontal hozza létre. és itt, most eszembe jutott az, hogy az általános egyezmények, mikor
megszületnek, akkor azok kapnak, 1 tudatpontot a koinon-tól is, ezáltal biztosítva a létét.” Az átvizsgálás:
[`koinon_atvizsgalas.md`](koinon_atvizsgalas.md); Csaba: **„ko1-4: (A) ko5: (B)”**.*

**A döntés:**
1. **A koinon** (a görög koinón: a közösség, a közös ügy) a közösség közös tárhelye mint tudatpont-tartó: nem e-ember — nem szavaz,
   nem javasol, nem ad érték javaslatot, a pontja passzív (a részvétel nevezőjébe nem számít), nem a tudatpont-keretből jön, és senki
   nem írja alá: minden készülék ugyanúgy kiszámolja. A kézikönyvnél (D129) már megépült.
2. **Mi kap koinon-pontot** (KO1 (A)): a kézikönyv bejegyzései (D129) és az **elfogadott általános egyezmény**, a lezárása pillanatától,
   örökre — így a D27 „a tény örök” mondata a D14 mellett is igaz. A szerkesztési egyezmény nem (a hatása a gondolaton él), az elvetett
   általános javaslat sem.
3. **Ki őrzi** (KO2 (A)): **a koinon darabjai** — egy koinon-entitás az azonosítója szerint egy darabba esik; minden készülék a kulcsa
   szerinti darabot vállalja egy olyan mélységen, hogy minden darabnak ~`r` tartója legyen (a készülékek számából becsülve, óvatosan —
   az ismert tagokból: azt alá lehet becsülni, túl nem). ⭐ KO6 (A) (Csaba: „ko6: (A)”): **átfedés nélkül** — a 95. mérés szerint nélküle
   is minden darabnak 13+ tartója marad, az átfedés háromszoros terhet hozna. A minta helyei a tömör alak saját lenyomatából (a 95. mérés
   lelete). Egy készülék terhe ~`entitások × r / készülékek` — nem nő a koinoval. Egy fenntartó kör (órás
   ütemben) figyeli a darabok tartóit (a skálázási terv 5.2 „külön munkája”). ✅ *A darab a cserében megépült (③c, 2026-11-20 —
   `koinon_atvizsgalas.md` napló):* `n` jelű darab-kulcs, a mélység `floor(log2(ismert tagok / r))`; a szomszéd mélységű társsal a
   mélyebb darab a közös (az átfedés nélkül is mindkettőnél megvan).
4. **Mit őriznek** (KO3 (A)): tömören — az általános javaslatot, a döntés ellenőrizhető bizonyítékát (a lezárási összegzés — D95/1) és az
   állásfoglalásokat (a hatály); a nyers szavazatokat nem.
5. **A példányszám** (KO4 (A)): közösségi paraméter a koino születésében (D118/2), alapból **`r` = 20** (30%-os elérhetőségnél 99,9%,
   hogy legalább egy tartó válaszol). ✅ *Megépült a ③f-fel (2026-11-26 — `koinon_atvizsgalas.md` napló):* a koino szabályai között
   `koinonPeldany` (a kapu 1 és 1 000 000 között engedi); az új születés kiírja, a mező nélküli (a ③f előtti) születés 20 — pontosan az,
   amivel a program addig minden koinoban számolt; a gyermek örökli, ha nem írják át; a `koino` parancsban `koinonPeldany=N`, a lapon a
   koino-verzió ablakában „A koinon őrzői darabonként”. Az állapotot nem számolja, csak azt, ki mit őriz.
6. **A kézikönyv is** (KO5 (B)): már most a koinon darabjaiba kerül — nem tartja mindenki (a D129 „mindenki tartja” helyett).
   ⭐ KO9 (A) (Csaba, 2026-11-20: „elfogadom, a javaslataidat”): a következményével együtt — a közösség módosításait az a készülék,
   amelyik a bejegyzés darabját nem tartja, KÉRÉSRE látja (mint bármely nem tartott kártyát; a program szövege mindenkinél ott van).
   ✅ *Megépült a ③e-vel (2026-11-22 — `koinon_atvizsgalas.md` 9. és napló):* a kézikönyv-esemény a bejegyzése NEVE szerinti
   koinon-darabba esik (`koinonHelyei`); a vállalás a kézikönyvet nem tartja külön (az eseményeit a darab hordja); a nem a darabomba eső
   bejegyzés buboréka és Részletes adatai a darabot kéri el, és kimondja. A régi gyökér-bejelentés megszűnt (a régebbi programú készülék
   a közösség új kézikönyv-módosításait a frissítéséig nem kapja meg).
7. **Hogyan utazik a döntés tömör alakja** (KO7 (A), 2026-11-20): egy új ALÁÍRT eseményben (`KoinonOsszegzes` — a lezárási
   összegzések és a mintáik), a meglévő csere-úton: a kapu az ismeretlen eseménytípust nem tiltja, a régi program átengedi
   (nem protokoll-törés); bárki ellenőrzi (a minták önállók), az aláíró csak a nevét adja. ⚠️ *Az építéskor pontosítva (③c előtt):*
   a minták eseményei és tanúsítványai BEÁGYAZVA (egyszer, táblában) — így az esemény önmagából, tár nélkül ellenőrizhető, és a darab
   tartójának ez az egy esemény elég (13 szavazónál 33 KB); az állásfoglalások továbbra is külön (a hatály él).
8. **Ki írja meg** (KO8 (A), 2026-11-20): bárki, aki a döntés teljes bemenetét tartja, és még nem lát érvényeset (a lezárás után — az
   őrjárat); ha több is készül, a tartó egyet tart meg (a legkisebb azonosítójút) — a tartalmuk úgyis ugyanaz.
9. **A tartó ítélete az állásfoglalás jogáról** (KO10 (A), Csaba, 2026-11-21: „rendben”): a darab tartója a hely ágát nem tartja —
   ha a helyet nem ismeri, vagy a szerző láncát hézagosan látja (a pontja a hely szeletében van), az állásfoglalás „nem
   ellenőrizhető” (számít, jelölve — D19), nem kivétel; a teljes ítélet annál, aki az ágat tartja. ✅ Megépült a ③d-vel
   (`koinon_atvizsgalas.md` napló, 2026-11-21) — a szigorú (b) régi esetét is megoldja.
10. **Mit hirdet a tartó** (KO11 (A), Csaba, 2026-11-26: „Igen, mindkettő (A)”): csak a saját koinon-darabját (egy téma és a párja a
    címjegyzék-körben — a két felét nem), és csak ha a koinon mélysége legalább 1. A kérő meglévő útja (a `szelet` téma és a párja) így
    megtalálja.
11. **Mit tesz, ha kevés tartót lát** (KO12 (A), ugyanakkor): eggyel sekélyebbre lép — a szülő-darabot tartja, vagyis a testvér-darabot
    is —, amíg a tartók újra elegen nem lesznek; csak a biztonságos irányba (több tartó, több teher). A küszöb, az ablak (egy órás
    pillanatkép nem dönthet — `koinon_atvizsgalas.md` 10.) és a visszalépés a 96. mérés szerint, az építés előtt. ⛔ A háttere (a ④ terve):
    az ismert tagok becslése az elment tagokat is számolja, így a darabok élő tartói az idővel fogynak — ezt csak az élő tartók
    számlálása látja. ⛔ *A 96. mérés (2026-11-26):* a DHT-n látott hirdetők száma főleg a számláló saját elérhetőségét méri — egy küszöb
    rajta egészséges koinoban is a készülékek 26–100%-át segítésbe küldené; csak a sokat fent lévő készülék lát megbízhatóan, és az
    egyenletes fogyást (az elment tagokat) nem a szomszéd, hanem az élő tagokból számolt mélység oldaná meg. ~~⏸️ KO13 (mi legyen a
    válasszal)~~ → ⭐ **a KO13 helyett Csaba elképzelése (2026-11-26):** mindig T tartó ONLINE kosaranként; ha kevesebb, egy új készülék
    lesz tartó; aki visszajön, tartó marad (nem vándorol folyton — leadni csak a megtelt készülék ad le); az új teher a legkevesebbet
    őrzőhöz. Így a 11. pont „eggyel sekélyebbre lép”-je helyett a pótlás. ✅ *A 97. mérés:* működik (egyik mintán sem volt kosár online tartó
    nélkül, a tartók száma magától áll be, a teher 7–34 MB); a legkevesebbet őrző néhány jelölt közül — mindenki közül torlódik.
12. ~~**A kézikönyvet mindenki tartja** (Csaba, 2026-11-26 — a 6. pont KO5 (B)-je visszakerül (A)-ra): a ③e egy része visszafordul.~~
    ⛔ **Visszavonva (2026-11-28 — Csaba: „Igen, maradjon (B)”):** a KO5 (B) marad — a kézikönyv a koinon kosaraiban, mint az általános
    egyezmények (ugyanaz a besorolás, és a ④ rá is vonatkozik); a ③e nem fordul vissza.
    ✅ **KO14 (A)** (Csaba, 2026-11-26): a célszám **T = 20 online**, ugyanaz a szám, mint a mélység `r`-je — a születés `koinonPeldany`
    szabálya „a koinon online őrzői darabonként”. ✅ **KO15 (A)**: az új tartó **10 jelölt közül a legkevesebbet őrző** —
    `koinon_atvizsgalas.md` 10. ⭐ *A ④c átvizsgálása és a 98. mérés (2026-11-26, kód előtt — a 11. szakasz):* a pótlót sorsolás
    választja (1/n — nem árt); a DHT késése a látott számot növeli (a rosszabb esetben ~20%-kal kevesebb tartó, egy sincs online soha);
    ⛔ a kötések nem jó jelölt-forrás, ⭐ a DHT-minta igen; a jelölt terhe a nyitó jelből (a tartott kosarak listája), a felkérést a jelölt
    maga is ellenőrzi; a hamisítás egyik fajtája sem vesz el tartót. ✅ **KO16 (A)** (Csaba, 2026-11-26): a jelöltek **a DHT-ről** (egy
    véletlen gyökér-darab témájának hirdetői, legfeljebb 10). ✅ **KO17 (A)**: a **látott cél 25** — a `koinonPeldany` (20) a valóban
    online őrzők száma, a program a DHT-n látott számra 1,25-ös ráhagyást tesz (a terepen mért késéssel pontosítható). ✅ **④a kész
    (2026-11-26):** a tartó a kosarát a darab-kulcs `szelet` témáján hirdeti (a 0. mélységen nem), a kérő a darab és a szülője témáján
    jelentkezik és keres. ✅ **④b kész (2026-11-26):** a kosár látott tartói a hirdetés saját keresésének találatából (címenként egyszer,
    a saját címeim nélkül; a látott cél alatt a szülő-kosárra is ránéz), kimondva a naplóban, a `cimjegyzek hirdet`-ben és a
    `vallalas`-ban. ✅ **④c1 kész (2026-11-27):** a segítő szerepek — a helyi jegyzék, a `koinon kosarak | segit | lead`, a nyitó jel
    `knk` mezője (a csere a két fél bármely tartott kosarából egyeztet), a tömörítés megtartja. ✅ **④c2 kész (2026-11-27):** a felkérés
    — a `felkeres` kérelem, a jelölt gyors ellenőrzése és a hiány saját megnézése (a DHT-n), óránként egy új szerep, a keret (alapból
    256 MB) és a leadás fölötte. ✅ **④c3 kész (2026-11-27):** a pótlás — a cél alatti kosáron kosaranként óránként egy sorsolás (1/n),
    a nyertes egy véletlen gyökér-darab hirdetői közül legfeljebb 10 jelöltet kérdez meg (próba-felkérés, a terhük a nyitó jelükből), és
    a legkevesebbet őrző kapja az igazi felkérést (csak az ő címére); óránként legfeljebb egy pótlás; kézzel `koinon potol`. ⭐ **A 99.
    mérés (2026-11-27 — `koinon_atvizsgalas.md` 12.):** a mélység változása egy növekvő koinoban — a „mindent megtart” nem skálázódik
    (a teher a koinóval nő, a jel határa vaktában vág), a „fele marad” minden kettéválás után gödröt hagy, az „átadja” a kis teherrel jár;
    a kettéválás utáni gödör LÁTHATÓSÁG (a durvább szerepek a nagyszülő szintjére kerülnek) — a nagyszülő témáján is keresve eltűnik.
    ✅ **Csaba: „Igen, KO18 (C), KO19 (A)”** — kettéváláskor a másik fél örökölt szerep, amíg nélkülem is megvan a látott cél (12
    egymás utáni ellenőrzés; a „csak a megtelt ad le” egyetlen kivétele); a kérő és a számláló a nagyszülő témáján is keres. ✅ **④c4
    kész (2026-11-27):** a kettéválás a `koinonMelysegem`-ben (csak ahol van eseményem, egy szint lépésnél), az átadás a számlálásban, a
    nagyszülő a kérő és a számláló kulcsai közt. ⭐ **A ④d** (`koinon_atvizsgalas.md` 13.) három részben: ✅ **④d1 a teljes kör**
    (2026-11-27 — valódi őrjáratokkal; a javítások: egy új felkérés előre hozza a címjegyzék-kört, a segítő csak adattal hirdet, üres
    kosarat nem pótol); ✅ **④d2 a hamisítások** (2026-11-28 — a hamis hirdető, a hamis felkérő és a megtelt jelölt a pótlás egészén,
    kód-változás nélkül); ✅ **④d3 a kopogtató-vihar** (2026-11-28 — mérve: a minta párján a ④c3 azonnal jelentkezett, és a téma minden
    hirdetője kérőt látott; javítva: a pár csak 3 közvetlen kör után, ha kevés jelölt felelt); ✅ a teljes próbasor (2026-11-28 —
    1598/1598 zöld + 2 ismert hiba): **a ④ kész**; ✅ a KO5 (B) marad (Csaba, 2026-11-28 — a kézikönyv a kosarakban, a „mindenkinél”
    lépés kimarad); ⭐ a ⑤ terep előkészítése (`koinon_atvizsgalas.md` 14. — ⑤a a műszerek, ⑤b a terep, ⑤c az elemzés); ✅ KO20 (A) új terep-koino (`koinonPeldany=1`), KO21 (A) a laptop és a telefon mobilneten, egy hétig (Csaba, 2026-11-28); ✅ **⑤b a terep lezárva** (2026-12-06), ✅ **⑤c: a 100. mérés** — a fenntartó kör számlálása IP szerint (az egy NAT mögötti tartók láthatatlanok) és a DHT zaját is számolja → ✅ **KO22 (A)** (Csaba, 2026-12-06): csak a kérdésre felelő tartó számít, készülék szerint (a terve: `koinon_atvizsgalas.md` 15.) → ✅ **megépítve** (2026-12-06 — a
    megerősítések jegyzéke, a kérdés `szamlalas` jellel, a kötéseim is kérdezettek; az átmenetben a régi szám; a mag nem változott);
    ✅ **a 101. mérés** (a 97–99. újra a terep alakjával — a megállapítások állnak) → ✅ **a ⑤c lezárva** (2026-12-06); ✅ **⑤a a műszerek** (2026-11-28 — a fent-szakaszok, a számlálás és a pótlás naplója, `terep [be|ki|kivisz]`, `meres/terepElemzes.js`); ✅ a ⑤b lépései: [`terep_koinon.md`](terep_koinon.md) (2026-11-28, átírva: a fejlesztési koino gyermeke, a menükből; ⛔ lelet, javítva: a tömör alak kiadója a születés küszöbeivel — `koinonEllenorzesKuszobei`); 🚧 **⑤b a terep fut** (2026-11-29-től egy hétig; ⛔ KO21 módosítva — közös wifin, mert a telefonon nincs mobilnet; kimondva: a DHT késése és a kopogás csak részben, a sok tartós, több hálózatos eset élesben nem tesztelt — `koinon_atvizsgalas.md` 14.).

**Az építés előtt mérni** (`koinon_atvizsgalas.md` 4.): a tömör alak mérete, a készülékszám becslése és a darabok tartóinak eloszlása,
a fenntartó kör terhe — a 95. mérés.

### D131. MINDEN KOINO ZÁRT: „HADJUK EL A NYITOTTAT” (2026-11-28)

*Amiből jött: a ⑤b terep lépéseinek átbeszélése (a „🧬 Új koino-verzió” űrlapjának „nyílt” jelölője). Csaba: „van nyílt és zárt koino
verzió? … nem emlékszem, hogy én akartam volna, olyan koino-t, amibe bárki belenézhet, úgy is, hogy nem hívták meg semmilyen
koino-ba. meg nem is látom értelmét?” — A D89 (ki olvashatja egy koino tartalmát) a zártat tette alapértelmezéssé, a nyíltat
kimondható lehetőségként hagyta (addig minden koino nyitott volt — az adatkezelés átnézése ezt a rést találta); Csaba saját szavai a
nyílt koinóról a dokumentumokban nincsenek: a lehetőség a javaslatcsomag része volt. Egyetlen valódi haszna az átláthatóság lett
volna (kívülálló is olvashatja egy közösség döntéseit); az ára: egy második kapu-út, ami már külön hibákat hozott (a meghívás nyílt
koinoban — D121 MH7; a kérelmek és a keret nyílt koinoban), és a laptop valódi koinoi közül egy sem nyílt (2026-11-28: a
„Kézikönyv-próba” és a „Terep — két készülék” is zárt születésű) — a nyílt utat a próbák használják.*

**A döntés** (Csaba, 2026-11-28: *„hadjuk el a nyitottat.”*):
1. **Minden koino zárt:** a tartalmát a készülék csak tagnak adja ki (a D89/2 és a D93/3 kapuja mindig áll). A nyílt koino
   lehetősége megszűnik: a `koino "<név>" nyilt` szó, a koino-verzió űrlapjának „nyílt” jelölője, és a kapu nyílt útja.
2. **A D118/5 (a zártság öröklődik) ezzel tárgytalan:** a gyermek is zárt, választás nélkül.
3. ⏸️ **A régi, nyílt születésű koinok** (a laptopon nincs ilyen; a telefoné nem nézve): a zártság csak azt dönti el, kinek adja ki
   a készülék a tartalmat — a megépítéskor meg kell nézni, hogy egy `zart: false` születést a program zártként kezelhet-e (a D89/5 a
   mező nélküli régit is zártnak veszi).
4. ✅ **A megépítés (2026-11-29 éjjel — a terep a laptop rögzített másolatából fut, így nem érinti; Csaba: „az összes megbeszélt
   munkát végezd el, amiknél én nem kellek”):**
   - **a program:** a `koino` és a `koinoverzio` parancs a `nyilt` szóra kimondott hibát ad („D131: minden koino zárt …”), a születés
     mindig `zart: true` (`koino.js`, és a művelet is — `muveletek.js` `koinoLetrehozasa`: a `zart: false` kérésre is zártat); a kapu
     nyílt ága (a D109 KK5 és a D121 MH7 nyílt kapuja) megszűnt — **egy régi, `zart: false` születésű koinot is zártként kezel**
     (`tarsKapuja`, `keretTarsa`); a lap mindent zártnak lát (az előnézet, a tér, a csatlakozás, az állapot fejléce); a `/api/koinoverzio`
     a `nyilt`-et nem veszi át; a súgó sorai;
   - **a lap:** a koino-verzió űrlapjáról a „nyílt” jelölő kikerült, helyette egy mondat („Zárt koino: a tartalmát csak a tagjai kapják
     meg”); az ⓘ kézikönyv bejegyzése (`js/kezikonyv/alapTartalom.json`) ugyanígy;
   - **a mag nem változott** (a mag 26 fájlja közül egyik sem: a születés `zart` mezője és a D118/5 őre a magban marad — a régi
     születések miatt; a kapu és a művelet nem része);
   - **a próbák:** a parancssori próbák 93 helyen hoztak létre nyílt koinot — azért, hogy a második készülék tagság nélkül cserélhessen.
     Most a `TAGOSITO` jelzőt adják át: a koino zárt, és a vele futó `csereKor` a másik felet a VALÓDI úton teszi taggá (belép, a
     belépése fájlon át a gazdához, a gazda meghívja, a meghívás vissza — mint a meglévő `taggaTesziKeszulek`); a nyíltra szóló próbák
     átírva: a D89/2 próba a D131 hibáját és a zárt fejlécet nézi (a `koinoverzio`-ban is), a gyermek-próba a D131 hibáját a D118/5
     helyett, a D93/3 próba nyílt ellenpróbája kimaradt, a két meghívó-próba zárt koinoval fut; az állapot-próba (D89/2) a művelet
     zártságát nézi. ⚠️ **Próba nélkül:** egy régi, `zart: false` születésű koino zárt kezelése (egy ilyen születés kézi felépítése a
     lánccal és a tanúsítvánnyal; a laptopon nincs ilyen koino).
   - **a csere — egy valódi hiba, amit a zártság hozott elő** (`js/csere/vonal.js`, D109 KK3 — a kiszolgálási keret, a társ kulcsa
     zárt koinoban a személy): a KÉRELEM kapuja a tábla-kulcsot nem kapta meg, így a keret a kérelmeket a SZEMÉLY alatt, az utánuk jövő
     első cserét a TÁBLA-KULCS alatt számolta — ugyanaz a társ két keretet kapott. Most a kérelem tábla-kulcsa (ha a kézfogás átiratára
     tett aláírással jött, mint a nyitásban) a kapuhoz is megy. Mérve: a D109 keret-próba a D131-ben ezen bukott (a vendég tag lett);
     rontás (a tábla-kulcs ki) → a keret-próba újra bukik.
   - **a próbák leletei** (a program helyes, a próba alakja kellett):
     · a meghívást a vendég csak a koino születésével együtt fogadja el (D128: a készülék tanúsítványa a születéstől ellenőrizhető) — a
       `TAGOSITO` ezért előbb a születést viszi át;
     · ⚠️ **a TÁRS-alapító a harmadik félnél nem bizonyít** (a D82 csere-próbájában mérve): a belépése ott az átmeneti tárba kerül, a
       kapu tagság-ítélete a fő tárat nézi, és a 0. szintű tag csomagot sem ad ki (`tagsagiCsomagKiadasa`: „alapító — a láncom maga a
       koino létrehozása” — ez csak a létrehozóra igaz). ⭐ **Rejtett hézag:** a mai program sehol nem ad meg társ-alapítót (a `koino`
       parancs és a lap üres `alapitok`-kal ír), csak a próbák — a próba a belépést fájlon át viszi. A javítás alakja (a bekapcsolódó
       mintájára a `Belepes` felmutatása) és a KV3 kapcsolata: [`koino_verzio_atvizsgalas.md`](koino_verzio_atvizsgalas.md) KV3, ⏸️ Csabánál;
     · a ④c1 (a segítő kosár) a D131 ágon kétféleképp bukott: (1) P és Q most valódi tagok, és a P ↔ Q cserén mindkettő függő kérelmet
       vesz fel a másik belépésére (D121 MH7 (A)) — egy `csere` futás egy munka a társsal (D92/1), így a következő futás a kérelmet vitte,
       nem a cserét; (2) ha mindkettő kérne, az ütközésben (⑦) az időzítés dönti el, melyiké megy elöl (három futásból egy). A próba most
       addig cserél, amíg a függő lista üres; 5/5 zöld, a három rontás mind bukik. ⭐ Mellékesen: a fő ágon a szerző (A) a két tag
       belépését csak az átmeneti tárban tartotta, így 1 tagot látott (0. mélység — az egész koinont tartotta); a D131 ágon 3 tagot lát
       (1. mélység), így a T-hez a kosár vagy a darab-cserén, vagy a **csak küldő út koinon-kulcsán** jut el — a ③c „próba nélkül”
       pontja így a futások egy részében (amikor A saját darabja nem az egyezményé) már próbán van; determinisztikus próbája ⏭️ nyitva.
   - ✅ **a teljes sor** (2026-11-29 07:24–08:24, 60 perc, a `d131` ágon): **1606/1606 zöld + 2 ismert hiba** (a D124 két „valódi
     régi program” próbája) → a fő ágba olvasztva (a terep a rögzített másolatból fut, nem érinti).

⭐ **Ugyanebből a beszélgetésből — nyitva, a terep után átvizsgálással** (Csaba döntése kell):
- **A D25 kivétele elavult** (D25 — a belépő tér, a koinok családfája: „születéskor örökölhet, utána soha”). Csaba: *„ez már egy
  elavúlt elképzelés, amikor még szavazásossan képzeltem el, a koino fejlődését.”* A D127 (a bekapcsolódás: a két koino párhuzamos)
  óta a koino-verzió nem szétválás. A kérdés: a szülő **későbbi** tagjai (a gyermek születése után felvettek) meghívó nélkül
  bekapcsolódhassanak-e (Claude ajánlása: igen, hacsak a gyermek születése ezt kifejezetten nem tiltja — pl. szigorúbb felvétel);
  ehhez a gyermeknek a születése után is el kell fogadnia a szülő tagsági bizonyítékait.
- **A későn bekapcsolódó pontjai** (Csaba: *„az elágazást, e-emberek belépésekkor kéne kezelni, e-emberenként”*): ma a születés
  előtti utolsó eseményéig hozza (a lánc-pont). Claude ajánlása: a születés előtti entitásokra a pontokat a BELÉPÉS pillanatának
  állapotában hozza; a születés utáni szavazat ne jöjjön (a gyermek közben lezárhatta a döntést — egy utólagos szavazat egy kész
  egyezményt írna át), és a születés utáni entitás se (a története a szülő döntéseiből áll, a szerzője a gyermekben nem tag lehet —
  Csaba észrevétele: a szerkesztő neve).
- ⏸️ **Nem nézve:** egy születés előtti entitásnál a szerző neve (a profilja) megjelenik-e a gyermekben, ha ő maga nem kapcsolódott be.
- **A független új koino a lapon** (Csaba: *„ahoz nem is kell tudatpont, meg semmi, csak elindít egy újat, amibe azt hív meg, akit
  akar”*): ma csak parancs (`koino "<név>"`); egy „🌱 Új koino (független)…” menüpont kellene — a kérdése a saját őrjárat (egy
  független családé külön).
- ✅ **Mind eldöntve: D132** (2026-11-30, lent).

### ✅ (D132 — KV6 (A)) Volt nyitott javaslat: A SAJÁT PROGRAMVÁLTOZAT A LAPON — „MÁSOLAT, KIPRÓBÁLOM, MEGOSZTOM” (2026-11-29)

*Csaba (2026-11-29): „ezeket a lépéseket, nem tudnánk, felhasználó barátabbá tenni. mindjuk hogy ha pisti nem programozó, hanem ai
segítségével, végezte el a fejlesztést, amit meg akar osztani/mutatni?” → „Igen, írd fel”. ⏭️ A terep (⑤b) UTÁN, átvizsgálással —
Csaba döntése kell.*

**A mai út (a kódból, 2026-11-29):** a koino-verzió (D119) kódja a FUTÓ program — a `koino.js` mappája (`PROGRAM_GYOKER`), és ha az
git-tár, csak a git követett fájljai (`kodCsomag.js` `programFajljai` — `git ls-files`; a tartalom a lemezről). Aki a számítást is
érintő változatot akar megosztani, annak (1) a saját mappájában kell dolgoznia (az új fájlt `git add`-dal felvennie, különben
kimarad a csomagból), (2) a futó koinot leállítania, és az új mappából, ugyanazzal az adat-mappával újraindítania (a futó folyamat a
régi kódot tartja, és azt csomagolná), (3) a szülő lapján a „🧬 Új koino-verzió (gyermek)…”-t választania. Egy nem programozónak az
(1) és a (2) nehéz.

**A javaslat (Claude):** a „🧬 A program ezen a készüléken…” ablakban (D125 TK5) három lépés, a D125 meglévő csere-gépezetére
(`windows/csere.ps1`, `termux/csere.sh` — leállít, a régi a `koino-regi`-be, az új indul, 30 mp után visszafordít) — a forrás egy
kártya helyett egy helyi mappa:
1. **„📋 Másolat a fejlesztéshez”** — a program lemásolja magát egy saját mappába, és kiírja az útvonalát egy rövid, az AI-nak
   beilleszthető szöveggel („ez a koino programja, itt dolgozz: …”). A másolatot a program készíti → nem kell git, minden kódfájl
   bekerül (a `git add` csapdája megszűnik).
2. **„▶ Kipróbálom”** — az előnézet rétegenként (a mag, a felület, a többi — mint a kártyáról telepítésnél, D125 TK2); ha a mag
   változott, kimondja: ez új számítás, megosztani csak új koino-verzióként lehet. Egy gombbal átvált, a régi megmarad; „↩ Vissza az
   előző programra”.
3. **„🧬 Új koino-verzió (gyermek)…”** (megvan) — a megosztás: a kártyára a kipróbált program kerül.

**Átgondolandó:**
- **A biztonság:** az AI által módosított program a kulcsaiddal fut; a lenyomat azt bizonyítja, hogy ez az a kód, azt nem, hogy jó
  (D125 TK2). A kipróbálás előtt a program a saját próbáiból egy rövid válogatást lefuttathatna, és kimondaná, hány zöld (a teljes
  sor ~53 perc).
- **A csak felületi változás:** ma a program terjesztésének útja a koino-verzió kártya — egy csak a felületében más programhoz is
  gyermek születik (a 2026-11-08-i terepi próba „B” programja így ment). Mivel a számítás ugyanaz, ehhez egy könnyebb út kellene,
  gyermek nélkül — külön kérdés.
- **A másolat helye:** a program által választott, rögzített hely, vagy egy megadott mappa (a lap egy szöveges mezőben kérné).

### D132. A KOINO-VERZIÓK: „A SZÜLŐ MINDEN TAGJA ÁTLÉPHET — A GYERMEK SZABÁLYA SZERINT, A MOSTANI PONTJAIVAL” (2026-11-30)

*Az átvizsgálás: [`koino_verzio_atvizsgalas.md`](koino_verzio_atvizsgalas.md) (KV1–KV8). Amiből jött: a D131 beszélgetésének nyitott
tételei (fent: a D25 kivétele elavult, a későn bekapcsolódó pontjai, a független új koino a lapon, a saját programváltozat a lapon) és a
⑤b próba-futásának tagszám-lelete.*

**Az átbeszélés fordulatai** (Csaba, 2026-11-30 — a KV-k kifejtve, példákkal):
- A KV1 eredeti ajánlására ((B): a gyermek születése megtilthatja a későbbi tagok bekapcsolódását, „ha szigorúbban akar felvenni”):
  *„ez az érvelésed, a gyermek születése elötti tagoknál is gond lehet. ez azzal nincs kivédve, hogy a születés utániak nem léphetnek
  be. ha egy gyermek koino-nak szigorubb a tagfelvétele, mint a szülőjé, akkor azt a csatlakozásnál, kell megtennie, mindenkinek,
  függetlenűl attól, hogy a szülő koino-ba mikor regisztrált.”* A kódból: igaza van — az időhatár semmit nem véd (minden vágáskori tag
  bekapcsolódhat, és bent bárkit meghívhat), és a rés MA is megvan: a kötelező profil-mezőket (D93/5) a bekapcsolódás nem nézi → KV8.
- *„A koino-verzió … a szülő teljes múltját örökli … a múltját alatt, pontossan mit értessz?”* és *„Azok az események is, amik olyan
  e-emberekhez kötődnek, akik még nem is léptek be, a gyermekbe?”* — a szülő minden vágás előtti eseménye a gyermekhez tartozik, bárki
  írta (`koinohozTartozik`); két rétegben számol vele (`ketReteg.js`): a múlt a szülő szabályaival (a lezárt döntések rögzítve, az
  entitások vágáskori alakja), a jelenben a szerkezet mindenkié (a gondolatok és az ellentmondások), a súly csak a bekapcsolódóké.
- *„muszály ez a vágás? nem lehetne ezt egyszerűsíteni?”* — egy elválási pillanat kell (a születés után a két koino mást dönthet; ha a
  gyermek a szülő későbbi eseményeit is átvenné, vagy nem volna önálló, vagy semmire nem használná őket); a KV1 és a KV2 után a tagság
  és a pontok már nem függnek tőle, csak a közös múlt határa marad.
- *„(D6) ez mikori szabály? egyszerűsítene valamit, ha ezt a szabályt ki vennénk?”* — a kivétele kevés munkát spórolna (a darab, a só,
  a törlés megépült — D88), az ára végleges (a láncra írt név nem vehető vissza; a törlés joga teljesíthetetlen) → marad.

**A döntés** (Csaba, 2026-11-30: *„rendben, elfogadom a javaslataidat, mehetünk tovább”*):
1. **KV1 (A) — a szülő minden tagja bekapcsolódhat**, a gyermek születése után felvettek is, meghívó nélkül. A D25 kivétele
   („születéskor örökölhet, utána soha”) és a D118/3 vágáskori tagsága megszűnik. Akinek a születés előtt nincs eseménye a szülőben,
   annak a gyermekbeli lánca az elejéről indul (nincs lánc-pont: a szülőbeli eseményei a gyermek jelenében nem számítanak).
   **Mag-változás** (`koinoLanc.js`).
2. **KV8 (A) — a gyermek felvételi szabálya a bekapcsolódáskor, mindenkire** (Csaba elve). Ma ez a kötelező profil-mezők köre
   (`KoinoLetrehozas.profil`): ha a gyermek profilt kér, a bekapcsolódó csak tanúsított profillal tag — ha a szülő legalább ugyanazokat
   a mezőket kérte, a szülőbeli tanúsítás (a meghívása a profil lenyomatával) átjön; ha nem, a gyermek egy tagja tanúsítja (mint a
   meghívásnál). **Mag-változás** (`tagsag.js`) — a KV1-gyel együtt, az „első koino” előtt. ⭐ Az elv a jövőre: ha a születés egyszer más
   felvételi szabályt is kérhet, azt a bekapcsolódás kapuja nézi — nem a szülőbeli regisztráció ideje.
3. **KV2 (A) — a későn bekapcsolódó a MOSTANI pontjait hozza** a születés előtti entitásokra; a szavazatai és a gondolatai a születésig
   jönnek. ⭐ Valószínűleg mag-változás nélkül: a bekapcsolódás után a program a gyermekben közönséges pontrendezéssel állítja be a
   mostani kiosztást (a mag a hozott pontokat a lánc-pontig számolja, a későbbi rendezés felülírja — `jelenbenSzamit`); próbával mérendő.
4. **KV3 (B) — a tagszám-lelet a ⑤c-ben mérve**, a döntés a mérés után. A társ-alapító hézaga most nem épül: a csomag elfogadása
   (`tagsag.js`, az alapító ága) már ismeri, a hiány a kiadásé (`muveletek.js` `tagsagiCsomagKiadasa`) — nem mag-változás.
5. **KV4 (A) — „🌱 Új koino (független)…” a tér sávján** (a „🔗 Csatlakozás egy koinohoz…” mellett): név, leírás, az alapszabályok,
   zárt (D131), tudatpont és kártya nélkül; a születés után a lap a koinoba lép, és felkínálja a „✉️ Meghívóim”-at.
6. **KV5 — a CS5 (B): a felület indítja a hiányzó őrjáratokat** (egy indítás a telefonon is; a portot a felület választja); **a CS4 (A)
   marad** (családonként egy őrjárat).
7. **KV6 (A) — „📋 Másolat a fejlesztéshez → ▶ Kipróbálom → 🧬 Új koino-verzió”** (a fenti javaslat) a D125 csere-gépezetén; a
   másolatot a program készíti a saját mappája mellé, rögzített néven, és egy beilleszthető mondatot ad az AI-nak. A próba-válogatás a
   kipróbálás előtt: ha a mag változott, alapból fut, ha nem, alapból kimarad (mindkét irányban egy gombbal átfordítható).
8. **KV7 (A) — „programfrissítés” kártya, gyermek nélkül** (a mag ugyanaz): a szülőben egy kártya a kóddal; a többiek a kártyáról
   telepítenek (D125), és a koinoban maradnak. Más magú kódot a kártya nem fogad el (az csak koino-verzió lehet); az előnézet kimondja,
   ha a csere rétege is változik.
9. **A D6 marad** (személyes adat soha a láncra).
10. **A szóhasználat:** a lapon és a kézikönyvben „a gyermek születése” — a „vágás” a program belső szava marad.

**Az építési sor** (a terep a laptop rögzített másolatából fut — nem érinti): ① a mag-változás — ①a KV1 (a mag, a program, a próba) ·
①b KV8 a magban · ①c KV8 a programban és a lapon (a tanúsítás útja) → ② KV2 (a mostani pontok) → ③ KV4 + KV5 → ④ KV6 + KV7 → a teljes
sor. A KV3 a ⑤c után. ⚠️ A mag-változás után a laptop mostani (teszt) koinoi „más maggal született”-nek látszanak (D123 — kimondva, nem
tiltva); a számításuk csak ott változik, ahol késői bekapcsolódó vagy profilt kérő gyermek van.

✅ **①a — KV1 megépítve (2026-11-30):** a mag — `koinoLanc.js` (a tagsági bizonyítéknak nincs időfeltétele; a bekapcsolódás
`lanc: null`-lal is jó, ha a gyermekbeli lánc 1. eseménye, előző nélkül), `esemeny.js` (az alak), `tagsag.js`, `identitas.js`,
`esemenyTar.js` (a szövegek); a program — `koino.js` `bekapcsolodasElokeszitese` (a „vágáskor még nem voltál” és a „tagságod a vágás
után született” hiba kivéve, a lánc-pont nélküli út), a végrehajtás, az előnézet, a parancs kiírása; a lap — `koinoBekapcsolodas.js`.
A próbák: `bekapcsolodasProba.js` +3, `parancssorProba.js` +1; öt rontás, mind bukik. ⏭️ Két mellékes lelet a
[`koino_verzio_atvizsgalas.md`](koino_verzio_atvizsgalas.md) naplójában (a lánc-pont idejét a kapu nem nézi; ⚠️ mérendő feltevés: egy
vágás előtti tag késői bekapcsolódása a vágás előtti szavazatával egy, a gyermekben közben lezárt döntést is átfordíthat).

✅ **①b — KV8 a magban (2026-11-30):** a bekapcsolódás a szülő kötelező profil-mezőit viszi (`szuloProfil` — a kapu a szülő
születésével nézi, hogy nem mond többet); ha a gyermek profilt kér, és a szülő mezői nem fedik, a bekapcsolódó egy tag meghívásával
lesz tag (a bekapcsolódás szeletébe, a profiljával); a program a mezőket beírja. ⛔ Lelet a rontásból: az identitás-réteg `tagE`
gyűjtése a bekapcsolódónál a koino születését nem hozta (a profil-kérést nem látta) — javítva. `bekapcsolodasProba.js` +3,
`parancssorProba.js` +1; hat rontás, mind bukik. A gyermek létrehozója a születésével tag, tanúsítás nélkül (az alapeset).

⭐ **Az ①c kérdése — a meghívó a bekapcsolódás ELŐTT** (Csaba, 2026-11-30: *„(A) bekapcsolódjon”*): ha egy szülőbeli tag a gyermek
meghívóját illeszti be, amikor még nem kapcsolódott be, a program ma új belépést írt (`belepesHaNincs`) — a múltja nem jött át, és
utána bekapcsolódni sem tudott („már van saját láncod”). **(A):** a program felismeri, hogy a koino egy olyan koino gyermeke, aminek
tagja, és belépés helyett BEKAPCSOLÓDIK (a lapon előtte kimondja és megkérdezi); ha a gyermek profilt kér, a meghívó utána a
bekapcsolódást tanúsítja. Az alakja: a meghívó a gyermek szülőjét is megnevezi (egy új, nem kötelező mező — a régi olvasó átlépi);
ha a gyermek születése még nincs a készüléken, a bekapcsolódás megvárja (az első csere hozza), addig belépés sem íródik.
Az építés: ①c1 — az előnézet kimondja, ha tanúsítás kell, és a „bekapcsolódás, aztán meghívás” útja mérve; ①c2 — a meghívó beillesztése
bekapcsolódik.

✅ **①c — megépítve (2026-11-30):** ①c1 — `hianyzoProfilMezok` az előnézetben, a parancsban és a lapon; a D122 útja a bekapcsolódónál
kód-változás nélkül megy (a beillesztés a meglévő bekapcsolódásra szól — futó őrjáratokkal mérve); ①c2 — a meghívó `sz` mezője (a
gyermek szülője), a beillesztés a szülő tagjának bekapcsolódik (a lapon kérdés után, a parancsban kimondva), a halasztott út az őrjárat
körében (`halasztottBekapcsolodas`), a `tagsag` parancs a várakozást kimondja. `parancssorProba.js` +4; hat rontás, mind bukik. ✅ Az ①
végén a teljes sor: **1618/1618 + 2 ismert** (2026-11-30 16:09–17:10).

✅ **② — KV2 megépítve, mag-változás nélkül (2026-11-30):** a bekapcsolódó a MOSTANI pontjait hozza a gyermek születése előtti
entitásokra (`koino.js` `bekapcsolodoKiosztasa` — a jogosság a gyermek koino-szabályából); ahol a mostani a születéskoritól eltér, azt a
bekapcsolódás elhagyja, és a program a gyermekben pontrendezéssel állítja be a mostanit (mintha kézzel tenné). A KZ3 a mostani összegre
szól; a születés után belépett ugyanígy hoz. A létrehozó útja nem változott (`elsoKitoltes` a közös rész). `parancssorProba.js` +1; négy
rontás, mind bukik.

⭐ **A ③ részletei** (Csaba, 2026-11-30: *„rendben, elfogadom a javaslataidat, mehetünk tovább”* — a négy ajánlás):
1. **Mikor:** a felület MAGÁTÓL indítja a hiányzó őrjáratokat — az indulása után (egy kis várakozással: a telefonos és a windowsos
   indító a fő őrjáratot a felület után indítja) és egy új koino vagy csatlakozás után —, minden családnak, amelyiknek nincs futó
   őrjárata (az életjel szerint — `koinokOrjaratai`).
2. **Meddig:** amit a felület indított, az vele együtt áll le (egy indítás, egy leállítás); és ha a családjának közben egy másik
   őrjárata is fut (pl. a halasztott bekapcsolódásnál a születés megjött, és a koino a szülő családjába került), a sajátját leállítja.
3. **Az űrlap:** a „🌱 Új koino…” egy jelölővel kérheti a belépőktől a teljes nevet és a települést (alapból ki); a többi szabály az
   alapértékeken.
4. **A becenév:** a program adja a névből (ékezet nélkül, kötőjellel — „Kertbarát kör” → `kertbarat-kor`), az űrlapon átírható.
Az építés: ③a — a felület indítja az őrjáratokat (KV5); ③b — a „🌱 Új koino…” a tér sávján (KV4).

✅ **③ — megépítve (2026-11-30):** ③a — a felület (30 mp várakozás után, percenként, és egy új koino vagy csatlakozás után) a nem futó
családoknak őrjáratot indít a saját gyermekeként, kipróbált porton; vele áll le (a PID-figyelés — Windowson a job object is); a
fölöslegessé vált sajátját leállítja; a próbák felülete alapból nem indít (`KOINO_ORJARAT_INDITAS=ki`). ③b — „🌱 Új koino…” a tér
sávján (`/api/ujkoino`): név, leírás, a névből javasolt becenév, a profil-kérés jelölője; utána a lap belép, és megnyitja a meghívást.
`parancssorProba.js` +2; négy rontás. ⏸️ A lap ablaka böngészőben Csabánál.

⭐ **A ④ részletei** (Csaba, 2026-12-01: *„Mindet elfogadom”* — a négy ajánlás):
1. **A „↩ Vissza” több próba után:** az EREDETI megmarad — a próbák között a \`koino-regi\` mindig a legutóbbi nem-próba program, a
   visszaút oda visz (a D125 egyetlen előzője egy második próbánál az eredetit elvesztené).
2. **A meglévő fejlesztési másolat:** a „📋 Másolat” nem írja felül csendben — alapból a meglévőt mutatja; újat csak kifejezett
   kérésre készít („a benne lévő változtatásaid elvesznek”).
3. **A próba-válogatás:** egy új „gyors” csoport — a mag és a lánc próbái, hálózat nélkül; kimondja, hány zöld, és a bukottakat.
4. **A programfrissítés-kártya pontja:** mint a koino-verzió kártyáé — a feltöltő pontot tesz rá, és bárki telepíthet róla.
Az építés: ④a a másolat · ④b a gyors csoport · ④c a kipróbálás (az eredeti megmarad) · ④d a programfrissítés-kártya (KV7).

✅ **④ — megépítve (2026-12-01):** ④a `telepit masolat [uj]` és a lap „🛠 A saját változatod” (a meglévőt csak megerősítéssel írja
felül; a mondat az AI-nak) · ④b `node meres/mind.js gyors` (20 próbafájl, 457 próba, 24 mp) · ④c `telepit proba`, `telepit kiprobal
[igen] [mindenkepp] [proba=be|ki]` és a lap „▶ Kipróbálás” (a gyors próbák a másolatban; a változat a jelölővel; a két csere-szkript:
az eredeti a `-regi`-ben marad, a próba a `-probalt`-ba, a visszaút az eredetire; ⛔ a `.git` a telefonon a legújabb nem-próba
programmal megy — különben a git-index csapdája újra) · ④d `programfrissites` és a lap „📦 Programfrissítés…” (gyermek nélkül, csak
azonos maggal; a mag nem változott — a kártya kódját a program teszi a képre). A próbák: `telepitesProba.js` +6; tizenegy rontás.

### D133. A GONDOLAT BESOROLÁSA SZERKESZTÉSI JAVASLATTAL — „LEHESSEN MÓDOSÍTANI, ÉS CSINÁLJUK MOST” (2026-12-05)

*Amiből jött:* a nagy ⓘ-bővítés C2 lelete (2026-12-04, [`magyarazat_bovites.md`](magyarazat_bovites.md)): a szerkesztési javaslat
ablakában a módosításnál a gondolattípus és a kategóriák mezője ki volt töltve, de a végrehajtás (`szerkesztesiVegrehajtas.js`
`modositas`) csak a címet és a szöveget ismerte — a választás NÉMÁN elveszett. A mezőt levettük, a kérdés Csabáé lett. Csaba
(2026-12-05): *„lehessen, módosítani, és csináljuk most.”*

**A döntés:** egy gondolat típusa és kategóriái a módosító szerkesztési javaslattal változtathatók — a címmel és a szöveggel együtt
vagy külön, ugyanazzal a joggal és ugyanazokkal a küszöbökkel, mint a cím és a szöveg módosítása (a gondolatéival).

**A részletek** (Claude ajánlása, a prototípus nyomán — Csaba felülbírálhatja):

1. **Csak a gondolatnál.** A kategóriának, a gondolattípusnak és a szerkesztési vagy általános javaslatnak nincs besorolása; a
   kézikönyv-bejegyzésnek sem (a kézikönyv képe nem hordoz besorolást).
2. **A javaslat csak azt nevezi meg, ami változik:** `valtozas.gondolatTipus` (egy gondolattípus azonosítója, vagy `null`: nincs
   típus) és `valtozas.kategoriak` (azonosítók listája; `[]`: nincs kategória). A lap (a prototípus kódja, változatlanul) a mezőket
   a mostanival tölti ki, és mindig küldi őket; a program (a fordító) csak a mostanitól ELTÉRŐT veszi fel — a kategóriáknál a
   halmaz számít, a sorrend nem —, így egy puszta címjavítás nem hordoz besorolást.
3. **Legfeljebb 3 kategória, ismétlés nélkül** — a létrehozás és a módosítás ablakának korlátja (a prototípusé); a módosításnál a
   számítás is ellenőrzi.
4. **Az elfogadáskor dől el, érvényes-e:** a hivatkozott típus létező gondolattípus, a kategóriák létező kategóriák legyenek. Ha
   nem (közben törölték, vagy más fajta), az entitás módosítása ELMARAD — a címé és a szövegé is: a szavazók egy egészre mondtak
   igent —, és a `kihagyottak` kimondja, miért. A beküldés ugyanezzel előre ellenőriz (400), mint az egyesítés helye.
5. **A különválás a régi besorolást viszi:** aki ellenezte, és külön ágat kért, a módosítás előtti címmel, szöveggel, típussal és
   kategóriákkal megy tovább (eddig a különváló ág a végrehajtás UTÁNI besorolást kapta volna).
6. **A lap:** a szerkesztési javaslat ablakában a módosításnál a típus és a kategóriák mezője (ⓘ-vel); a szerkesztési javaslat
   „Módosított gondolat” füle és a szerkesztési egyezmény „Lecserélt gondolat” füle a besorolást is mutatja, ha az változik.
7. **A parancssor:** `besorol <gondolat> [tipus=<azonosító|nincs>] [kategoriak=<a,b,c|nincs>] ["indoklás"]`.
8. ⭐⭐ **Csak gondolat egyesíthető** (Csaba, 2026-12-05, a második körben: *„Csak gondolat”*). Csaba kérdése volt: *„mi lessz azokkal
   a gondolatokkal, amik kiválasztották az adott kategóriát/gondolat típust, és az módosúl? pl. ikon csere, név csere, tőrlés.”* A
   válasz (a kódból): a gondolat csak az AZONOSÍTÓT őrzi, a kártya a nevet és az ikont a mostani állapotból olvassa — a név csere
   mindenhol azonnal látszik; ikont szerkesztési javaslattal ma nem lehet cserélni; a törölt (vagy elfelejtett) kategória azonosítója
   a gondolatban marad, de a kártya nem mutatja. ⛔ A kategória-EGYESÍTÉSNÉL viszont (a prototípus engedte: „Kategóriát
   Kategóriával”) a beolvadó kategória gondolatai NEM kerültek át a megmaradóba — elvesztették a kategóriát. Két út volt: csak
   gondolat (Csaba eredeti szándéka: *„úgy vóltam vele, hogy csak a gondolatokat lehet egyesíteni, hogy ne bonyolítsuk annyira”*),
   vagy az átvitel (a P2P-ben egy később érkező gondolat a régi kategóriát nevezheti — átirányító lista kellene). Csaba: csak
   gondolat. A szabály egy helyen (`szabalyok.js` `egyesithetoTipus`): a szabály-réteg kivételnek veszi, a beküldés 400, a parancssor
   `egyesit`-je hibát ad, a lap nem kínálja (az örökölt `javaslatSzabalyok.js` — a kapu-próba eltérés-listáján; a szabály-próba a
   két forrást összeveti).

⚠️ **A következmény: MAG-VÁLTOZÁS.** A végrehajtás a számítás magjában van — az új program magja más. A futó koinokban (a
2026-12-05-i teszt koino, a terep) az új program „más számítást” jelez (D123); az út a D132 (a koino-verziók): új koino-verzió
(gyermek) az új programmal, vagy új teszt koino — Csaba dönti el.

✅ **Megépítve (2026-12-05):** a számítás (`szerkesztesiVegrehajtas.js` — `besorolasHibaja`, a `modositas` a két mezővel, a `regi` a
régi besorolással, a különválás mindkét iránya); a fordító és a beküldéskori ellenőrzés (`koino.js` `/api/javaslat`); a `besorol`
parancs; a lap (a `JavaslatModal` a prototípus soraival — a két mező és a lenyílók betöltése; a két kártya-fül a besorolás sorával,
`kartyaBesorolas.js`); a kézikönyv (2 új bejegyzés — a típus és a kategóriák mezője —, 2 átírva: a módosítás és a kártya fülei).
Leletek (mérve):
- ⛔ **A kártya a besorolást `{ azonosito, nev, ikon }` alakban adta, az örökölt ablak `id`-t keresett** — az előtöltés üres maradt,
  és mivel a lap mindig küldi a két mezőt, egy PUSZTA CÍMJAVÍTÁS kivette volna a gondolat típusát és kategóriáit (rontással mérve:
  a címjavítás után a típus `null`, a kategóriák üresek). Most a `kartyaAdat.js` (a fordítás helye) `id`-t és `_id`-t is ad.
- ⛔ **A C2 a lenyílók betöltését is kivette az `init()`-ből** — a típus-választóban csak a „– Nincs típus –” állt. Visszatéve (a
  prototípus sorai).
- ⛔ **A böngészős próba első változata VAKON ment át:** a lépései egy `if (ablak megnyílt)` feltételben álltak, és amikor a forma nem
  állt össze, csendben kimaradtak — hiba nélkül. Most a forma hiánya kimondva bukik; a próbát öt rontás bizonyítja.
- ⭐ **A különválás a végrehajtás UTÁN fut** — a régi besorolást a `regi`-nek előre el kell mentenie, különben a különváló ág a régi
  szöveggel, de az új besorolással jött volna létre.
Próbák: `egyezmenyProba.js` +5 (6 rontás), `parancssorProba.js` +1 (3 rontás), `telepitesProba.js` +1 böngészős (5 rontás), és a C
böngészős próba a két mezőt (és az ⓘ-jüket) várja. A mag új (a `szerkesztesiVegrehajtas.js` a magban van): `JXvNUFMX3G3H…` → `weP6L-lclVW4…`. A teljes sor mind zöld (1649 + 2 ismert, 63 perc).

✅ **A második kör (2026-12-05 este, a 31a26db után — az új teszt koino születése ELŐTT):** Csaba kérdése (lent, 8.) nyomán
átnézve a besorolásra mutató utakat:
- ⛔⛔ **Az EGYESÍTÉS a besorolást ellenőrzés nélkül írta át.** A győztesre ugyanaz a `modositas` fut, ami a D133 óta a típust és
  a kategóriákat is átírja — a módosítás útján a hívó előbb ellenőriz (`besorolasHibaja`), az egyesítésén nem. Egy kézzel
  összerakott egyesítés így egy kategóriának típust adhatott, és egy rossz alakú érték (`kategoriak: 5`) az EGÉSZ számítást
  eldöntötte (mérve: „valtozas.kategoriak is not iterable” — mindenkinél). Most az egyesítés csak a címet és a szöveget adja át,
  és ha a besorolást is nevezték, a `kihagyottak` kimondja; a `modositas` a nem objektum alakú változáson sem dől el (eddig egy
  szöveg a változás helyén kivételt dobott — a módosítás útján is).
- ⛔ **A halott azonosító a fordítóban:** a törölt kategória azonosítója a gondolatban marad, a kártya nem mutatja, így a lap sem
  küldi vissza — a fordító viszont a TÁROLT listával vetett össze, és egy puszta címjavítás besorolás-változásnak látszott (mérve:
  a javaslatba `kategoriak: [K1]` került). Most a nem létező azonosító nem számít. A „Lecserélt gondolat” fülön a már nem létező
  típus vagy kategória „(már nem létező)” — nem egy azonosító-töredék.
- ⭐⭐ **A kategória-egyesítés megszűnt** (8.).
Próbák: `egyezmenyProba.js` +1 (D133 (F), 5 rontás), `parancssorProba.js` +1 (3 rontás), `szabalyProba.js` +1 (2 rontás — a mag
és a lap szabálya); a kézikönyv 5 bejegyzése átírva (az egyesítés: csak gondolat). A mag ismét új (a `szabalyok.js` és a
`szerkesztesiVegrehajtas.js`): `weP6L-lclVW4…` → `fWFy4QcPODS-…` — az új teszt koino ezzel születik. A teljes sor mind zöld
(1652 + 2 ismert, 65 perc).

### D134. A KÉT SZAVAZÁS KÜLÖN: „A SZERKESZTÉSI NYÍLT, AZ ÁLTALÁNOSNÁL A LÉTREHOZÓ DÖNT” (2026-12-07)

*Amiből jött:* az ET-2 (a szavazás és a titkos szavazás — [`terv_szavazas.md`](terv_szavazas.md), 2026-11-08/09) átnézése az
építés előtt. A terv a D128–D133 előtt készült; a mai kódhoz mérve két hézaga lett:
1. **A különválás elárulja a szavazatot:** a különválás kérése a szavazat része, és a döntés eredménye név szerint sorolja, ki
   melyik oldalon vált külön (`javaslatSzamitas.js` `kulonvaloOldal`) — titkos szavazásnál épp azt mondaná ki, hogy ő ellenezte.
2. **A kötegek (ET-2/4 (A)) összebeszéléssel kijátszhatók:** az látszik, KI szavazott és mikor — *m* − 1 összebeszélő megvárja a
   kiszemelt szavazatát, utána ők is szavaznak, a köteg kinyílik, és a sajátjukat levonva az övét kiolvassák (és ha az
   újraszavazás új szavazatnak számítana, egy ember egyedül is).

Közben kiderült: az **ET-2/6 (a tartózkodás) sincs még beépítve** — az `allasSzamokbol` a tartózkodót ma is a támogatottság
nevezőjébe teszi (5 igen, 4 nem, 2 tartózkodik ma elvetés: 5/11 = 45%).

Csaba (2026-12-07): *„most azon gondólkodom, hogy a szerkesztési szavazás az ne legyen titkosítva, az általános javaslatnál meg,
létrehozáskór, dönti el a létrehozó, hogy titkos a szavazás vagy nyílt.”* — a következmények átbeszélése után (a törlés, az
egyesítés és az áthelyezés *„szerintem ezek nem súlyossak”*; a program kódjáról *„nincsen szavazás, csak vándórlás”* — D66, D132; a
nézetekről külön beszélünk): *„most már úgy gondolom, hogy a szerkesztési, és az általános szavazási, mechanizmust, sőt még a küszöb
érték rendszert külön kell választani.”* Claude vázlatára és három kérdésére (mind (A)): *„Igen, mind”*.

**A döntés:** a szerkesztési és az általános javaslat **két külön döntési gépezet, két külön küszöb-készlettel**. A szerkesztési
szavazás nyílt; az általánosnál a létrehozó dönti el, hogy titkos vagy nyílt. *(Miért kettő: a szerkesztési egy cselekvés a közös
tartalmon — egyszer dől el, végrehajtódik, kell egy lezárási pillanat, amikor minden gép ugyanazt hajtja végre (D17); az általános
egy álláspont — nem hajtódik végre semmi, a lényege, hogy hányan állnak mögötte, és az idővel változhat.)*

**A. A szerkesztési szavazás** — a mai gépezet, egy javítással:
1. **Ki szavaz:** akinek pontja van a gondolaton ÉS a javaslaton (D85/2 — mint ma).
2. **A szavazat:** támogat · ellenez · tartózkodik, a különválás kérésével; **nyílt**; a zárásig megváltoztatható, de nem vonható
   vissza.
3. **Az elfogadás az ET-2/6 szerint:** a tartózkodás a támogatottságba nem számít (`igen × 100 ≥ küszöb × (igen + nem)`), az
   egyértelműségbe sem, a részvételbe igen — így a bizonyosságot növeli, a döntési időt rövidíti.
4. **A lezárás:** a bizonyossági mutató szerint, a legrövidebb és a leghosszabb döntési idő között (D4); utána a végrehajtás és a
   különválás.
5. **A küszöbei:** a mai négy szám — elfogadás, részvétel, a legrövidebb és a leghosszabb döntési idő.

**B. Az általános szavazás** — saját gépezet:
6. **Ki szavaz:** a szülő gondolat pont-tulajdonosai (ET-1/3); ⭐ **a javaslatra nem kell pontot tenni** (Csaba: (A)) — így a
   „néma” tisztán az, aki a körben van, de nem szavazott.
7. **A szavazat:** támogat · ellenez · tartózkodik; különválás nincs (nincs mit szétválasztani). Az elfogadás itt is az ET-2/6
   szerint.
8. **Nyílt vagy titkos:** a létrehozó dönti el; a **létrehozáskor rögzül**, utána nem változhat (különben a titoknak hitt
   szavazatok utólag kiderülnének), és a kártyán a szavazás előtt látszik (🔒 / 👁).
9. ⭐ **A lezárás: rögzített szavazási idő** (Csaba: (A)), bizonyossági mutató nélkül — a szavazási idő végén, vagy korábban, ha a
   körben mindenki szavazott. Titkos szavazásnál az összeg **egyszer, a lezáráskor** nyílik ki — így a 2. hézag a döntésnél nem
   működik. *(Egy álláspontnál a gyorsaság nem fontos — a véleményeknek idő kell.)*
10. **Utána élő állás** (ET-1/2): a szavazatok változhatnak, a lap a mostani állást mutatja (támogat · ellenez · néma). Nyíltnál
    mindig friss; titkosnál ritkán nyílik ki — naponta egyszer, és csak ha legalább *m* változás volt; a lap kimondja, hogy ez
    gyengébb titok (összebeszéléssel kijátszható).
11. **A küszöbei, külön készletben:** elfogadási küszöb, részvételi küszöb, szavazási idő (napokban).

*Példa:* egy 40 tulajdonosú gondolat alatt titkos általános javaslat, a szavazási idő (a medián) 14 nap. A 14. napon kinyílik az
összeg: 18 támogat, 7 ellenez, 3 tartózkodik, 12 néma → támogatottság 18/25 = 72%, részvétel 28/40 = 70% — ha mindkettő eléri a
küszöbét, elfogadva; utána az élő állás naponta frissül, ha volt elég változás.

**C. A küszöbrendszer:**
12. **Gondolatonként két készlet** (Csaba: (A)): a szerkesztési (4 szám) és az általános (3 szám) — mindkettő a tulajdonosok érték
    javaslatainak mediánja (D4); egy érték javaslat mindkét készletre mondhat értéket. Az alapértékeiket a koino születése mondja ki
    (D118).
13. ✅ **Az általános küszöbök alapértékei** (Csaba, 2026-12-07: *„Igen, mind”* — Claude javaslatára): **elfogadás 51%** (az igenek
    többen a nemeknél — a tartózkodás nem számít; mint ma); **részvétel 10%** (egy álláspont akkor „a közösségé”, ha a kör legalább
    tizede szavazott — 0%-nál egyetlen ember igenje is általános egyezményt hozna; a medián később átállíthatja); **szavazási idő 7
    nap** (egy teljes hét egy hétvégével; a szerkesztési leghosszabb döntési ideje is).
14. ✅ **A titok számai a születésben rögzülnek, érték javaslattal NEM állíthatók** (Csaba: *„Igen, mind”*): az ***m* = 5** (a titkos
    élő állás újranyitásához kellő változások száma) és a **„naponta egyszer”**. *(Miért: ezek a titkot védik — ha a többség
    érték javaslattal 1-re vehetné az *m*-et, minden napi nyitás egy-egy ember változását mutatná meg.)*

**Ami ebből változik a korábbi döntésekben:**
- **ET-2/1** (titkos szavazás mindenhol) → a fenti felosztás. **ET-2/2, ET-2/3** (a tartalom titkos, csak az összeg nyílik, véletlen
  összesítők a jogosultak közül) és **ET-2/5** (kis csoportban is titkos, kimondva) → a titkos általános szavazásra állnak. **ET-2/4**
  (kötegek) → a döntésnél nincs; csak a titkos általános élő állásánál, ritkítva (10.).
- **ET-1/2** („egy döntés a szerkesztési gépezettel”) → saját gépezet, rögzített szavazási idővel. **ET-1/4** (a csatlakozás és a
  tiltakozás titkos szavazat) → a létrehozó választása szerint titkos vagy nyílt; az `Allasfoglalas` esemény megszűnhet.
- A tervező ág két terve ([`terv_szavazas.md`](terv_szavazas.md), [`terv_altalanos.md`](terv_altalanos.md)) ezekben a pontokban
  elavult — a D134 dönt.
- ⏸️ **A kassza kifizetési javaslata** (ET-9 — [`terv_kassza.md`](terv_kassza.md): „úgy dől el, mint egy szerkesztési javaslat …
  titkos szavazással”): melyik gépezet, és titkos-e — a pénz tervezésekor (Claude ajánlása: mindig titkos — ott ér a legtöbbet egy
  megvett szavazat, és a létrehozó választásánál a szavazatvásárló épp a nyíltat választaná).
- ⏸️ **A forráskód-kormányzás** ([`kormanyzas.md`](kormanyzas.md)) első lépcsője („a kód-módosítás szerkesztési javaslat”) elavult:
  a kódról nincs szavazás, csak vándorlás (D66, D132).

**Nyitva (egy átvizsgálásban):** a titkos szavazás kriptográfiája — a programban nincs saját csoport-aritmetika (a `node:crypto`
X25519-et és Ed25519-et ad, az összeadható titkosításhoz és a bizonyítékaihoz csomag nélkül saját kell); a mérések a
`terv_szavazas.md` 7. szakasza szerint (a sebesség a telefonon, a szavazat mérete, az összesítők száma — az elérhetőséghez a terep
100–101. mérése ad adatot). A lap: a 🔒/👁 választás a létrehozáskor, a két küszöb-készlet az érték javaslat ablakában. *(Az
alapértékek: ✅ 13–14.)*

⚠️ **A következmény: MAG-VÁLTOZÁS** (a szavazat alakja, a `javaslatSzamitas.js`, az érték javaslat) — az első szélesebb körben
terjesztett koino előtt; a teszt koinóknál új család.

**A sorrend** (javaslat — Csabáé): ① az ET-2/6 a szerkesztési szavazásban (kicsi, a mai gépezeten) → ② az általános gépezet nyílt
szavazással (a saját küszöbökkel, a rögzített szavazási idővel, az élő állással) → ③ az átvizsgálás a titkos szavazás
kriptográfiájáról, mérésekkel → ④ a titkos általános szavazás.

✅ **① Megépítve (2026-12-07 — Csaba: „Építsük az ET-2/6-ot”): a tartózkodás a támogatottságba nem, a részvételbe igen.** Egy helyen
(`javaslatSzamitas.js` `allasSzamokbol` — ezen megy a teljes számítás és a lezárási összegzés is): az elfogadás `igen × 100 ≥
küszöb × (igen + nem)`, és ha senki nem foglalt állást, nincs elfogadás; a támogatói és az ellenzői arány az állást foglalók között
(a kettő együtt 1000‰ — a kártya ✔️ ❌ jele ugyanazt mutatja, amiről a küszöb dönt), a tartózkodói a szavazók között; az
egyértelműség `|igen − nem| / (igen + nem)`, közvetlenül a különbségből (eddig a két kerekített arányéból — ±1‰-et csúszhatott).
⚠️ Mivel a szerkesztési és az általános javaslat ma még egy gépezeten megy, a szabály mindkettőre érvényes — a D134 szerint is így
kell. A parancssor az egyezménynél „igen/(igen + nem) támogató”-t és külön a tartózkodókat írja (eddig „támogató/szavazó”-t). A
kézikönyv 6 bejegyzése átírva (a küszöbök ablaka és a támogatottsági mezője, a koino-verzió elfogadási küszöbe, a kártya
mutatói, a szavazás, a bizonyossági mutató). Próbák: `javaslatProba.js` — a régi „a tartózkodás CSÖKKENTI az egyértelműséget”
próba (a régi szabályt őrizte) helyett négy: a 8. szakasz két példája pontos számokkal (5 igen, 4 nem, 2 tartózkodik → elfogadva,
556‰, 268 531 mp; ugyanez hallgatással → 465‰), az egyértelműség nem romlik, és a csak tartózkodás nem fogad el; 5 rontás,
mindegyikre bukik. ⚠️ **MAG-VÁLTOZÁS:** `fWFy4QcPODS-…` → `OCbKOyVBCvO9-…` — a futó teszt koinók a régi maggal maradnak (a lap „más
számítást” jelez); az új programmal új teszt koino (vagy koino-verzió) kell.

🔍 **② Átvizsgálva (2026-12-07 — Csaba: „mennyünk tovább”):** [`altalanos_gepezet_atvizsgalas.md`](altalanos_gepezet_atvizsgalas.md) — a
mai út (a lap általános javaslatot nem tud létrehozni, a csatlakozás és a tiltakozás csak a parancssorban van; ⭐ az elfogadott
általános egyezmény a D130 — a koinon — teherhordó része: a koinon pontja és a tömör alak), a célalak, a határok, a lépések
(②a–②d). ✅ K1–K4 (A); ✅ K5 (Csaba: a koinonra csak az az általános egyezmény kerül, amelynek TÁMOGATÓI a koino létszámának
legalább 51%-a — az elárasztás ellen), K6 (A) (a létszám az ET-8 napi körének számai közül — addig egy sem).

✅ **②a–②b megépítve (2026-12-08 — Csaba: „igen, kezdheted”):** `koinoSzabalyok.js` (az általános három küszöbe: 51, 10, 604 800 mp;
`koinonTamogatas` 51 — a születés szabályai, határokkal); `javaslatSzamitas.js` (`allasSzamokbol` a fajta szerint + `mindenkiSzavazott`;
`reszekSzamitasa`: a ciklus törzse egy `feldolgoz`-ban, az általánosnál a jog a helyen tett pontból, a korai zárás, az ÉLŐ ÁLLÁS a
lezárás után a `most`-ig; az egyezmény `hataly` mezője helyett `eloAllas` — a néma = nevező − szavazók; ha a döntés az ellenőrzött
összegzésből jött, az élő állás NEM ISMERT — `eloAllasIsmert: false`, nem nulla; a múlt általános egyezményénél is); az `Allasfoglalas`
kivezetve (`szabalyok.js` 4. szabálya és `ALLASOK`, `esemeny.js` `KOINON_TIPUSOK`, `muveletek.js`, a tömör alak, a `koino.js` `allast`-ja
— most megmondja, hogy szavazni kell); `muveletek.js` `szavazas`: az általánosnál nem tesz pontot a javaslatra; `ketReteg.js`
`koinonraKerul` (K5) + `beallitas.koinoLetszam`; új `js/allapot/koinoLetszam.js` (EGY hely: ma null — ⚠️ próbában a `KOINO_PROBA_LETSZAM`,
mint a `KOINO_PROBANYELV`; NEM a mag része); `lezarasiOsszegzes.js` (a korai zárás csak teljes részvételnél); `koino.js` (az élő állás
kiírása, az `ertek` a három új számmal, a `koinon` parancs kimondja, ha a létszám ismeretlen); a kézikönyv 5 bejegyzése. Próbák:
`egyezmenyProba.js` (a régi hatály- és koinon-próbák helyett 9: az élő állás, az utolsó nyer, a kör a helyből — a leszármazott nem
elég, a szerkesztésinek nincs élő állása, a rögzített szavazási idő és a korai zárás, a saját küszöbök, K5–K6), `koinonCsomagProba.js` (+1:
a hamis korai zárás), `koinonDarabProba.js` (a próba-esemény a tömör alak), `parancssorProba.js` (a kézi út az élő állással; a
koinon-próbák a próba-létszámmal, egy a létszám nélkül; a ③d: a tartó az élő állást nem ismeri — kimondja); 9 rontás, mindegyikre bukik.
⚠️ **MAG-VÁLTOZÁS:** `OCbKOyVBCvO9-…` → `4GDS7j0ZDrm4-…`. A teljes sor mind zöld (1669 + 2 ismert, 65 perc).

✅ **②c–②d megépítve (2026-12-08 — Csaba: „Igen, a lap”):** a gondolat kártyájának menüje „📢 Általános javaslat létrehozása” (tudatponthoz
kötve) → saját ablak (`felulet/js/koinoAltalanos.js` + `koinoAltalanos.css`: az álláspont, az indoklás, a kezdő tudatpont, megerősítés)
→ `POST /api/altalanos` (`koino.js` — ugyanaz, mint az `altalanos` parancs); az egyezmény kártyáján a mostani állás („most: 👍 · 👎 · 🤷 ·
🤐”, ha nem ismert: „most: —”) és az általánosnál „Szavazás” fül (csatlakozás, tiltakozás az elfogadás után is); a szavazás fül az
általánosnál nem kérdezi a különválást (`SzavazasFul` `kulonvalas: false`); a küszöbök ablaka két csoporttal (`kuszobErtekMezok.js`: a
szerkesztési négy és az általános három — támogatottság, részvétel, szavazási idő), a fordító (`pakli.js` `kuszobokBefele`) az általános
hármat „mind vagy egyik sem” alapon veszi (a régi négyes rakomány marad érvényes). ⓘ: 8 új bejegyzés (a menüpont és az ablak mezői, az
általános küszöb-csoport és a három mezője), 7 átírva. Az építés leletei: ⛔ a gondolat mediánja (`allapotSzamitas.js`) egy KÜLÖN
négyes listából számolt — a lap a három új mediánt nem kapta meg (a próba mérte); most a koino alap-küszöbeinek kulcsaiból, EGY forrás,
és ahol senki nem mondott számot, a mező kimarad (a lap a koino alapjával egészít ki — `entitasKuszobei`); ⛔ a kártya adatai
(`pakli.js` `kartya`) egy későbbi sorban felülírták az egyezmény mezőjét — az élő állás nem ért el a kártyáig. Próbák:
`parancssorProba.js` „D134 (②c)” (a végpont, a hármas és a félig megadott 400, a kártya élő állása — 5 rontás, mindegyikre bukik), a
D129 MA9 (B) próba elvárása a hét alapszámmal. ⚠️ **MAG-VÁLTOZÁS** (`allapotSzamitas.js`): `4GDS7j0ZDrm4-…` → `Y6w6HqDJVSpR-…`. A teljes sor
1671 + 2 ismert + 1 bukó (a MA9 elvárása — javítva, magában zöld; 65 perc). ⏸️ Az új ablakot böngészős próba nem nyitja meg — a lapon
Csaba nézi meg.

### D135. A NÉZETEK: „NINCS FŐ NÉZET, CSAK ALAPÉRTELMEZETT” (2026-12-07)

*Amiből jött:* a D134 átbeszélése, ahol a nézet-kártya kódjának szerkesztési javaslattal való változása szóba került — Csaba: *„a
nézeteket, majd beszéljük át, mert vannak elképzeléseim.”* A mai állapot: a beépített nézetek (a pakli — hierarchikus és lapos
rendezés —, a síkidom) a lap részei, a síkidom a fő menü külön pontja („🔷 Síkidom nézet”); a közösség nézetei (D126 — „a kártya
szövegében, a saját koinojában, négy réteg mögött”) a „🧩 Nézetek…” alatt, a kódjuk a kártya szövegében, szerkesztési javaslattal
változik.

Csaba (2026-12-07): *„én úgy képzeletem, hogy nem vólna fő nézet, hanem csak alap értelmezett(ami jelenleg a pakli). az összes
nézetet egy nézetek menüpontba rakjuk, ahól azok a nézetek vannak, amik a koino születésekkor már megvóltak(sikidom, pakli,
világtérkép(ezt még az első éles koino elött meg szeretném építeni.)), és azok amiket letőltött valamelyik, nézet kártyáról.”* —
Claude pontosítására és három ajánlására: *„Igen, mind”*.

**A döntés:**
1. **Nincs fő nézet, csak alapértelmezett.** Minden nézet EGY „🧩 Nézetek” menüpontban, egyenrangúan: a programmal jöttek (a
   pakli, a síkidom, a világtérkép) és a nézet-kártyáról bekapcsoltak. A lista megmondja, honnan jött (a programmal / kártyáról); a
   síkidom külön fő menüs pontja ebbe olvad.
2. **A beépített nézetek a programmal jönnek** (a szabad réteg — D123: a program rétegei), nem a koino születésével (nem a mag):
   egy programfrissítés (D132 ④d — azonos maggal) új koino nélkül is hozhat új beépített nézetet — a világtérkép egy már futó
   koinoba is bekerülhet.
3. **Az alapértelmezett nézet a pakli**, de készülékenként választható másik (a nézet személyes — a bekapcsolás ma is a készüléké).
   ⭐ **D137 5. (2026-12-12) szűkíti:** alapértelmezett csak a programmal jött nézet lehet (Csaba: *„Igen, csak azok”*).
4. ⭐ **A nézet kódja vándorlással változik, nem szavazással** — mint a program kódja (D134: *„nincsen szavazás, csak vándórlás”*):
   egy új változat egy ÚJ nézet-kártya, a régire hivatkozva, és ki-ki azt kapcsolja be, amelyiket akarja. A D126 védelme marad (a
   bekapcsolás a kód lenyomatához kötött — ha a kód mégis változna, a nézet magától kikapcsol). ⭐ **D137 (2026-12-12):** a nézet
   MODUL a készülék könyvtárában — a kártyáról bekapcsolt kód másolata él ott, a nézetről nincs szavazás; a kártya polc.
5. **A keresés és a struktúra szerszám marad** (a pakliba ugranak egy kártyára), nem kerül a Nézetek közé.
6. ⭐ **A világtérkép** (Csaba): beépített nézet, **az első szélesebb körben terjesztett koino előtt** (⭐ D137 6.: beépített —
   eldőlt; a kérése és a felderítése terület szerint — D137 7.). Az elődje Csaba 2024-es
   D3-as térképe (a gondolatokat koordináták szerint rakta ki, tudatponttal méretezve). ⏸️ **Külön tervezés:** honnan tudja a
   gondolat a helyét (ma egyetlen gondolatnak sincs földrajzi helye; az ET-9 — a közös kasszák — a helyeket a fában képzelte el, egy
   „Hely” gondolattípussal: ország → régió → település); a rajz a programban (külső térkép-szerver nélkül — az elárulná, ki mit
   néz, és a lap CSP-je sem engedi; egy kicsi beépített országhatár-adat; saját rajzoló a D3 helyett — 0 csomag, mint a síkidomé);
   beépített legyen, vagy a nézet-kártyák felületén írjuk (az egyben a felület próbája volna — a helyekkel bővülnie kellene).

**Ami ebből változik:** a D126-ban a nézet kódja szerkesztési javaslattal változott — ezentúl új nézet-kártyával (4.). ⏸️ Az
építéskor eldöntendő: a lap egyszerűen nem kínálja a nézet kódjának módosítását, vagy a szabály is tiltja (az a szabály-rétegben —
⚠️ mag-változás).

**⏳ Az építés sorrendje (2026-12-11 — Csaba: „Igen, kezdd”):**
① **a program:** a beépített nézetek listája (`BEEPITETT_NEZETEK` a `js/allapot/nezetKartya.js`-ben — ⭐ NEM a magban: egy
programfrissítés azonos maggal is bővítheti, 2.): a pakli, a síkidom, és a világtérkép „készül” jellel (6.); az alapértelmezett nézet
koinonként a készüléken (✅ Csaba, 2026-12-11: *„koino-ként legyen”* — a `nezetek.json` `alap` mezője; a nézet ott is koinonként
él: egy kártya csak a saját koinojában fut); ha
az alapértelmezett egy kártya, amit kikapcsolsz, a pakli lesz az; a `/api/nezetek` a beépítetteket és az alapot is adja, a
`/api/nezet/alap` és a `nezet alap <név>` parancs állítja. ② **a lap:** egy „🧩 Nézetek” ablak — a programmal jöttek és a kártyáról
bekapcsoltak, honnan jött, megnyitás, „alapértelmezett”; a fő menüből a „Síkidom nézet” és a „Világtérkép” kiolvad; induláskor és
koino-váltáskor az alapértelmezett nyílik meg — a síkidom egyelőre a mai, egész képernyős ablakában. ③ **a kézikönyv** (a síkidom és a
világtérkép bejegyzése a nézetek alá) és a próbák. ③b ⭐ **a síkidom a pakli helyére** (Csaba, 2026-12-11: *„A pakli helyére,
sorban”* — a különbség megbeszélése után: az ablak a menü és az alsó sáv FÖLÖTT van, a ✕ mindig a paklira visz, és „alapértelmezettként”
a pakli nyílna meg egy ablakkal fölötte; a lap helyén élő nézet mellett a fejléc, a ☰ és az alsó sáv használható marad, ahogy a
kártyáról jött nézeteknél): a doboza a kártyás nézetek kerete lesz (a rajzoló marad), a vászon a fejléc és az alsó sáv közötti hely,
a vissza/előre, a kártya menüjének síkidomja és az adatlap „Pakli nézet” gombja, a böngészős próbák; ⚠️ a telefonos érintés a
kisebb dobozban — telefonon próbálandó.
⚠️ **Helyesbítés (2026-12-12, a ③b felmérésekor):** a megbeszélésben TÉVESEN mondtam (Claude), hogy az ablak a ☰ menüt és az alsó sávot
is eltakarja — a teljes képernyős ablak alá a `strukturaModal.css` húzza be az alsó sávot (`body.teljes-nezet-nyitva`: a sáv a panel
fölé emelve, a panel a sáv tetejéig ér), tehát a menü és az alsó sáv használható volt; csak a fejlécet takarta. A kód helyett a
döntés szövegére építettem. A valódi különbség: egy a menüből nyíló ablak (pl. a Keresés) a síkidomot KICSERÉLTE (a lap ablakai egy
dobozba rajzolnak), a takarítása nélkül; a ✕ mindig a paklira vitt; „alapértelmezettként” a pakli nyílt meg egy ablakkal fölötte.
Csaba a helyesbítés után: *„Igen, maradjon”*.
④ ⏸️ **a nézet kódja vándorlással (4.)** — Csaba döntése: csak a lap nem kínálja a módosítást, vagy a szabály is tiltja (mag-változás;
a 2026-12-16-i teljes újrakezdés miatt most olcsó). ⭐ **A D137 (2026-12-12) után:** a kérdés összezsugorodott (a könyvtár miatt a
kártya kódjának cseréje senkinél nem kapcsol ki semmit — csak a „Feltette” felirat becsülete a tét); a D137 építésekor dől el.
⑤ ⏸️ a világtérkép — külön tervezés (beépített — D137 6.).

✅ **①–③ KÉSZ (2026-12-11): a nézetek egy helyen** — a program: `BEEPITETT_NEZETEK` (`js/allapot/nezetKartya.js` — a mag nem
változott), az alapértelmezett a `nezetek.json` `alap` mezőjében (koinonként; a pakli: nincs bejegyzés; egy kártya csak bekapcsolva —
a kikapcsolása után a pakli; a készülő nem lehet), `/api/nezetek` (`beepitett`, `alap`), `/api/nezet/alap`, `nezet alap [név]` (a
kártya rövid nevével is), és a `nezet` lista a programmal jöttekkel. A lap: a „🧩 Nézetek” ablak két csoporttal („A programmal
jöttek” — a világtérkép „készül” jellel, gomb nélkül —, „Kártyáról”), „▶ Megnyitás” és „☆ Alapértelmezett” minden nyitható soron; a fő
menüből a „Síkidom nézet” és a „🚧 Világtérkép” kikerült (a kártya menüjében az ágra szűkített síkidom és a világtérkép jele marad);
induláskor és koino-váltáskor az alapértelmezett nyílik meg. ⛔ **A próba lelete:** a lap ablakai EGY dobozba rajzolnak — egy új ablak
az előzőt kicseréli (`Modal._templateBetoltese`: `innerHTML`); induláskor a síkidom kinyílt, és az első megnyitás kérdése („Az
adataid”) a helyére került. Ezért az alapértelmezett az első megnyitás kérdése UTÁN nyílik, és csak ha az nincs nyitva — a ③b ezt
tárgytalanná teszi (a síkidom nem lesz ablak). A kézikönyv (a (b) úton): a síkidom és a világtérkép bejegyzése a nézetek alá
(`kezikonyv/menu/nezetek/sikidom`, `…/vilagterkep`), két új (`…/pakli`, `…/alapertelmezett`), a nézetek és a megnyitás szövege
átírva. Próba: `nezetProba.js` +2 (a jegyzék; a lap útjai és a parancs), `telepitesProba.js` +1 (a valódi lapon: a menü, az ablak és
az ⓘ-k, az alapértelmezett újratöltéssel — mindkét irányban), a síkidom böngészős próbája a Nézetek ablakon át nyit; a
`magyarazatProba.js` forrás-vizsgája a programmal jött nézetek listáját is olvassa (a `data-nezet` értéke onnan jön) + 8 rontás.

✅ **③b KÉSZ (2026-12-12): a síkidom a pakli helyén** — a pakli helye KÖZÖS (`felulet/js/koinoNezetKeret.js`): ott egyszerre egy
nézet áll — egy feltöltött (D126) vagy egy beépített. A beépített kerete a `LapNezetKeret`, a `Modal` felületével (`init`,
`megnyitas`, `bezaras`) — az örökölt `SikidomModal.js` így csak a keretét cseréli (a kapu-próba `SZANDEKOSAN_MAS` listáján, az
okkal); a menüből, a kártya menüjéből és a vissza/előréből nyitott síkidom magától lapon van. Fejléce nincs (Csaba, 2026-08-17: a
síkidom fejléce csak helyet vett el): a ✕ lebeg, jobbra fent, és a paklira visz. A doboz a helyétől az alsó sáv tetejéig ér — mérve,
és újra, ha az ablak, az alsó sáv (a feliratai tördelődnek) vagy a belépő sávja változik; a vászon is újramér. Egy új nézet az
előzőt BEZÁRJA, a takarításával (a figyelői, az időzítői). Egy kártyára lépve (dupla koppintás, a menü — Keresés, Struktúra) a pakli
kerül elő: a síkidom bezárul (a vissza/előre hozza vissza), egy feltöltött nézet félreáll (gombbal vissza — NZ6); a vissza/előre egy
pakli-állapotra (kártya, rendezés, Struktúra) lépve ugyanígy. A belépő tér fölött nyitva a tér félreáll (a menü ott is ott van). Az
alapértelmezett nézet induláskor az „Az adataid” kérdés ALATT nyílik — a kérdés a helyén marad. A betöltése alatt bezárt síkidom nem
éled újra. Ami változott: az Esc a síkidomot már nem zárja be (lap, nem ablak — mint a feltöltött nézetek; a ✕ és a Vissza igen). Az
adatlap „Pakli nézet” gombja nem kellett: az adatlap ma nem nyílik meg (a dupla koppintás ugrik). A kézikönyv (a (b) úton):
`kezikonyv/menu/nezetek/megnyitas` átírva (az „(egyelőre) egész képernyős ablak” kikerült). Próba: `telepitesProba.js` +1 (a valódi
lapon: induláskor a kérdés alatt; a doboz és a vászon az alsó sávig; a Keresés fölötte, ugyanaz a síkidom alatta; a találatra a pakli,
a takarítással; a Vissza; a ✕; a rendezés-állapot; a második síkidom az elsőt váltja; a tér) + 8 rontás (mind a várt helyen bukik);
a D135 próbája a síkidom ✕-ével zár. ⛔ **Két lelet:** (1) a próba egyszer egy bezárt, REJTETT „🧩 Nézetek” ablak gombját nyomta meg —
egy bezárt ablak a közös dobozban marad, amíg a következő ki nem cseréli, és az új nyitva maradt; a próba azóta csak a látható
ablakban keres (ember a rejtettet nem nyomhatja meg), és azt is nézi, hogy a síkidom mellett nem marad nyitva ablak; (2) a keret
modul-szintű figyelői (`window`) a síkidom importja óta a Node-ban futó pakli-próbákban is betöltődtek („window is not defined”) —
azóta őrrel (`BONGESZO`). ⚠️ Nem próbált: telefonon az érintés a dobozban (a terepen).

### D136. A KOINO A KÉSZÜLÉKEN: „CSAK ENGEDÉLLYEL FEL, ÉS FELHASZNÁLÓBARÁT MÓDON LE” (2026-12-10)

*Csaba (2026-12-10): „szeretném ha felhasználó barát módon törőlhető is lenne a koino egy készüléken. tehát legyen olyan menüpont,
ahól törőlni lehet a koino-t teljessen az eszközről, úgy hogy mindent letöről amit fel rakott, még a node.js-t is, ha ő telepítette.
ezen fellűl, a meghívó bemásolása, és a telepítés közé, is szeretném ha egy ablakban megmutatná a teljes programot(mappák fájlok) és
elmondja hogy telepítés után hogyan és mennyire fogja használni az eszközt, és csak engedéllyel telepűlne.” A TE1–TE6 ajánlásaira:
**„Igen, mind”** — és a TE3 módosítva: „a node.js-t, még se törőljük autómatikussan, hanem kérdezzen rá tőrléskór. mivel más program
is használhatja a node.js-t.” ✅ ①–⑤ megépítve (2026-12-10 – 12-11, lent).*

**Amit a program ma a készülékre tesz** (a telepítők szerint, 2026-12-10):
- **Windows** (`windows/telepit.ps1`): a program `%USERPROFILE%\koino` (425 fájl, ~9,5 MB; frissítéskor átmenetileg `koino-uj`,
  `koino-regi`, `koino.zip`); az adat `%USERPROFILE%\koino-adat` (az azonosság kulcsai, a koinok eseményei és fájljai, a csere-kulcs,
  ha még ott van); az asztali `koino.lnk`; a **Node.js** a `winget`-tel (OpenJS.NodeJS.LTS, az egész gépre), ha nem volt.
- **Termux** (`termux/telepit.sh`): `pkg upgrade` (a Termux összes csomagja — nem visszafordítandó), a `nodejs`, `git`, `procps`
  csomag; `~/koino`, `~/koino-adat`, a `$PREFIX/bin/koino` indító, egy sor a `~/.termux/termux.properties`-ben.
- Magától nem indul a géppel. ⚠️ **Hézag:** a telepítő nem jegyzi fel, hogy a Node.js-t (a csomagokat) ő tette-e fel — a mostani
  telepítéseken ez utólag nem tudható.

**A döntés:**
1. **TE1 (B) — a törlés két köre:** az egész program (minden koinoval, az adattal, az ikonnal, a Termux indítóval és beállítás-sorával),
   és koinonként is („ezt a koinot erről a készülékről”). Menüpont a lapon („🗑 …törlése erről a készülékről…”) és parancs. Az ablak
   előbb megmutatja, mi törlődik (mappák, méretek) és mi NEM: amit a koinoba írtál, a többiek készülékein megmarad (P2P-ben nem
   hívható vissza), és a tagság attól nem szűnik meg, hogy ez a készülék eltűnik.
2. **TE2 (A) — a csere-kulcs nyugtázása kötelező**, ha a törléssel az azonosság az utolsó helyéről tűnne el: a törlés előtt az ablak
   felajánlja a mentését, és csak a nyugtázás után töröl. A szöveg azt mondja, ami a programban van: az azonosság akkor sem vész el,
   ha minden elveszett — a **D128 17. pontja** (a helyreállítás a segítőkkel, ✅ megépítve: `helyreallitas`, `segit`) szerint azok
   állítják helyre, akik ismernek (a meghívód vagy egy tanúsítód, és két élő tanúsító; ha ők nincsenek meg, legalább 10
   bemutatkozó), 7 (illetve 30) nap várakozással. De ez emberek és napok kérdése, és az 1. lépcsőn a papír (a csere-kulcs) is út — ezért
   a mentés. ⛔ *Javítva (2026-12-10, még a kód előtt): az első szöveg „ma még elvész (ET-3/6 (A))”-t mondott — tévesen; a 17. pont
   ezt felülírta (Csaba kérdésére derült ki: „beszéltünk már erről, ugye?”).*
3. **TE3 (módosítva) — a Node.js-t (és a Termux-csomagokat) SOHA nem törli magától:** a törléskor mindig megkérdezi, mert más program is
   használhatja. Ha tudja, a kérdés megmondja, hogy a koino tette-e fel (az új telepítések ezt feljegyzik); alapból marad. Windowson a
   törléséhez a Windows maga is engedélyt kér. A Termux appot a koino nem távolíthatja el — megmondja, hol teheted meg.
4. **A törlés módja:** a futó program a saját fájljait nem törölheti (Windowson a használt fájl zárolt) — egy törlő szkriptet tesz a
   mappán kívülre, kilép; a szkript megvárja a leállást, töröl, kiírja, mi történt, és magát is törli. Az építéskor megnézni: tesz-e a
   Windows tűzfal-engedélyt a Node-nak — ha igen, azt is.
5. **Az engedély-ablak a telepítés előtt:** a telepítő sor előbb csak egy ÁTMENETI mappába tölt le — semmi nem települ, nem indul. Az
   ablak megmutatja: a mappákat és fájlokat (mappánként a számuk és méretük; kérésre a teljes lista), a verziót, mit tesz a gépre, és
   hogyan használja a készüléket — helyet (a program ~9,5 MB, a Node.js ha kell; az adat a koinokkal nő; a koinonnak alapból legfeljebb
   256 MB — a 97–98. mérés terhe 7–42 MB), hálózatot (másoknak óránként legfeljebb 20 MB és 600 kérés — `KERET_ALAP`; 5 percenként
   egy őrjárat-kör), mikor fut (csak ha elindítod; a hálózat felé a 7373-as kapu, a lap — 7499 — csak a készüléken belül), és amit még
   nem mértünk (a telefon akkumulátora). „Telepítsem?” — csak igennel megy tovább; nemmel a letöltött mappa törlődik, nem marad semmi.
   A lapon bemásolt meghívónál nincs ilyen ablak (ott a program már fent van). A szöveg EGY forrásból jön mindkét telepítőnek.
6. **TE4 (A) — Windowson valódi ablak** (a fájl-fa és két gomb); Termuxon a terminálban (ott nincs ablak).
7. **TE5 (B) — frissítéskor** (ugyanaz a telepítő sor újra) csak a változás (mi új, mi lett nagyobb) és egy „igen”.
8. **TE6 (A) — a Windows „Alkalmazások” listájában is** megjelenik (onnan is törölhető, mint bármely program) — a törlő ugyanaz.

**⏳ Az építés sorrendje (javaslat):** ① a telepítés feljegyzése (mit tett fel — a Node.js-t is), hogy a törlés tudja; ② a törlés (a
két kör, a csere-kulcs, a Node-kérdés, a törlő szkript — Windows és Termux) a lappal és a paranccsal; ③ az „Alkalmazások” bejegyzés;
④ az engedély-ablak (az átmeneti letöltés, a közös szöveg-forrás, a Windows-ablak, a Termux-kérdés, a frissítés változás-nézete);
⑤ a kézikönyv (ⓘ) és a próbák. A meghívók telepítő sora nem változik: a letöltött program telepítője dönt.

✅ **① KÉSZ (2026-12-10): a telepítés feljegyzése** — `js/telepites/telepitesFeljegyzes.js`, a `telepites` parancs (a kulcs születése
ELŐTT fut: egy friss gépen nem szül azonosságot), `koino-adat/telepitesi-feljegyzes.json` (⛔ javítva a ② elején: az első név, a `telepites.json`, a D125 cseréjének eredmény-fájlja — a csere felülírta volna). Csomagonként (`nodejs`; Termuxon `git`, `procps` is):
true (a koino tette fel), false (már a gépen volt), null (nem tudni). Windowson a `winget`-ág tudja; az „elotte” csak a legelső
telepítéskor tény (nincs feljegyzés, se `kulcs.json`) — egy régi telepítésen „nem tudni”. Termuxon a csomagkezelő naplója
(`$PREFIX/var/log/apt/history.log`): a csomag legutóbbi telepítését a koino hármasát (`nodejs git procps`) telepítő parancs hozta-e.
⭐ Az új tény felülírja a régit, a „nem tudni” soha (a frissítés „elotte”-je nem tény) — ⛔ *az első változat a régi tényt tartotta
meg; egy rontás mellett is zöld maradt, és kiderült, hogy a szabály volt rossz: ha a Node.js-t azóta törölték és a koino tette fel újra,
az az igaz.* A telepítők (`telepit.ps1`: a winget után és az ikon után; `telepit.sh`: az Ed25519-próba után) hívják; a hibája a
telepítést nem állítja meg. A `termux.properties` sorát a saját megjegyzése, az indítót a tartalma azonosítja (nem kell feljegyezni).
Próba: `meres/telepitesFeljegyzesProba.js` (9) + 7 rontás. ⚠️ Élőben (valódi Windows-telepítésen, Termuxon) még nem próbálva.

✅ **② KÉSZ (2026-12-10): a törlés** — `js/telepites/eltavolitas.js` (a terv és az indítás), az `eltavolitas` parancs (a kulcs születése
ELŐTT fut, mint a `telepites`), a lap „🗑 A koino törlése erről a készülékről…” menüpontja (`felulet/js/koinoEltavolitas.js`,
`/api/eltavolitas`), és a két törlő szkript (`windows/eltavolitas.ps1`, `termux/eltavolitas.sh`).
- **A két kör (TE1 (B)):** az egész program — a program mappája és a testvérei (`-regi`, `-uj`, `-probalt`, `-hibas`, `-csere`,
  `-fejlesztes` — ⚠ a fejlesztési másolatban a saját változtatásaid is), a `koino.zip`, az adat-mappa, az asztali ikon (csak ha a
  koino indítóját hívja — a `.lnk` tartalmából), Termuxon a `$PREFIX/bin/koino` (csak ha a koino mappájára mutat) és a
  `termux.properties` koino-sora (a saját megjegyzéséről; a beállítás és az előtte álló üres sor vele); egy koino — a mappája, az
  őrjárata naplói, és a helyi jegyzékekből (becenevek, tér, nézetek, a lap utolsó koinoja) csak ő. Egy koino után a program
  újraindul (a felület és az őrjárat a tárát nyitva tartja — a leállítás és az újraindítás a tiszta út).
- **A csomagok (TE3):** a terv csak azt kínálja, ami nem „már a gépen volt” (a feljegyzés szerint), és a szkript tervébe csak a KÉRT
  kerül — a lapon jelölő (alapból üres), a parancsban `csomag=<név>` (terminálban kérdés, alapja a nem). Windowson a `winget` egy
  rendszergazdai PowerShellben (egy engedély-kérés), és vele ⭐ **a tűzfal Node.js-engedélyei**: az építéskor megnéztük — a Windows az
  első figyelő indításkor két bejövő szabályt tesz („Node.js JavaScript Runtime”, a `node.exe`-é, nyilvános hálózaton). Ezek a
  Node.js-éi (más Node-program is használja), ezért a Node.js-szel együtt mennek, nélküle maradnak.
- **A csere-kulcs (TE2 (A)):** ha ezen a készüléken van az azonosság kulcsa (a kezelő — `kulcs.json` titkos kulccsal), az egész program
  törlése nyugtázás nélkül nem indul (a lapon jelölő, a parancsban `nyugtazom`); a szöveg megmondja, hogy a csere-kulcs még a gépen
  van-e (`papir`), és a D128 17. pont segítőit. Egy felvett készüléken (kezelő nélkül) és egy koino törlésénél nem kell.
- **⛔ Amit soha:** Windowson egy git-tárat (egy fejlesztő munkakönyvtára — mint a D125 cseréje), az otthon mappát, egy gyökeret.
- **A szkript:** az átmeneti mappába másolva (a program és az adat mappáján kívül), a terve soronként `<mi>`TAB`<érték>`; leállítja a
  program mappájából futó koinot, töröl (Windowson a foglaltat újrapróbálja, ami így sem megy, kimondja), a kért csomagokat, egy koino
  után újraindít, kimondja, mi történt, és magát is törli. Windowson saját ablakban fut (ott látod az eredményt); Termuxon a
  parancsból az előtérben, a lapról a háttérben — a kimenete a Termux-ablakba, ahol a koino futott (az indító `KOINO_TTY`-ja).
- **A lap:** a kör (az egész / egy koino a tér kártyáiból), a terv (mappánként a fájlok és a méret), a csomagok jelölői, a csere-kulcs
  nyugtázása, és a kétszeri kattintás (a második indít); a lap előre kimondja, hogy utána nem kap választ.
Próba: `meres/eltavolitasProba.js` (7 — köztük élesben, Windowson: a lapról indított törlés a futó felülettel, és egy koino törlése az
újraindulással; a Termux szkriptje Git Bash-sel) + 13 rontás. ⚠️ Termuxon élőben és a lap ablaka böngészőben még nem próbálva; a
Node.js törlését (a `winget` és a tűzfal) a próba nem futtatja (a gép Node.js-ét törölné).

✅ **③ KÉSZ (2026-12-10): a Windows „Alkalmazások” bejegyzése (TE6 (A))** — a telepítő (`telepit.ps1`, az ikon után) minden futáskor
a `windows/alkalmazas.ps1`-et hívja: a FELHASZNÁLÓ bejegyzése (`HKCU\…\Uninstall\koino` — rendszergazda nélkül, csak neki látszik): a
név („koino”), a kiadó („a koino közössége”), a program helye (`InstallLocation`), az ikon, a telepítés napja, a program mérete (az
adat nélkül — az a koinokkal nő), és az eltávolítás parancsa; módosítás és javítás gomb nincs.
- **Az „Eltávolítás” gombja** a `windows/eltavolito.ps1`-et indítja: ugyanaz a törlés, mint a lapé és a parancsé (a terv, a kérdések —
  a Node.js, a csere-kulcs, a törlés —, a terminálban). ⭐ Egy ablakban marad: a program a szkriptet nem indítja külön ablakban, csak
  átadja (`KOINO_ELTAVOLITAS_ATADAS` — a helye és a terve), és az indító a program kilépése után ugyanott futtatja (a program így nem
  fogja a mappáját). Az adat-mappa ugyanaz, mint az indítóé (a Windows nem a koino mappájából indít — a munkakönyvtár `koino-adat`-ja
  rossz hely volna). Ha a Node.js már nincs a gépen, a törlő nem fut — az ablak megmondja, mit törölj kézzel.
- **A törlés a bejegyzést** csak akkor veszi ki, ha EZT a programot mondja (a hely egyezik — egy másik telepítését nem), és csak
  hibátlan törlés után: ha valami foglalt maradt, a bejegyzés marad, onnan újra próbálható.
Próba: +4 az `eltavolitasProba.js`-ben (a terv; a három új PowerShell-szkript BOM-ja és értelmezése; élesben a bejegyzés írása és az
Eltávolítás útja egy próba-kulccsal — a valódi `Uninstall\koino`-hoz a próba nem nyúl; a foglalt fájl mellett a bejegyzés marad) + 7
rontás. ⚠️ A valódi Gépház „Alkalmazások” listájában még nem néztük meg (a telepítő sor következő futása írja be).

✅ **④ KÉSZ (2026-12-11): az engedély a telepítés előtt** — a szöveg EGY forrásból: `js/telepites/engedelySzoveg.json`. A Windows-ablak
a PowerShellben olvassa (a kérdés idején a gépen még nincs Node.js), a Termux-kérdés a programmal (`js/telepites/engedely.js`); a
számait (a keret, a kapuk, az őrjárat, a tár-keret) és a lap menüpontját a próba a program állandóihoz köti.
- **Windows (TE4 (A)):** a sor a programot a `koino-uj` mappába tölti — ez az átmeneti mappa (a sor nem változott). Az ott lévő ÚJ
  telepítő a csere, a leállítás, a Node.js és minden más ELŐTT a `windows/engedely.ps1` ablakát mutatja: felül a szöveg (mi kerül a
  gépre: a program, az adat, az ikon és az „Alkalmazások” bejegyzés, a Node.js — megvan-e, vagy a winget teszi fel —, a tűzfal
  kérdése; és hogyan használja a gépet: hely, hálózat, mikor fut, amit még nem mértünk, a törlés útja), alul a fájl-fa (mappánként
  a fájlok száma és mérete, kibontva a teljes lista), és két gomb. ⭐ Az Enter és az Esc a „Mégse”: csak a kimondott igen telepít. A
  szöveg a konzolba is kiíródik (ott marad, mire mondtál igent). Nemmel a letöltés törlődik: az első telepítésnél nem marad semmi,
  frissítéskor a mostani változat indul (a meghívóval). Egy kézzel letöltött program első futása (se feljegyzés, se azonosság) is
  kérdez — ott a „nem” semmit nem töröl. Ha ablak nem nyitható, a konzolban kérdez; ha ott sem, a válasz: nem.
- **Frissítéskor (TE5 (B))** csak a változás: új, nagyobb lett, kisebb lett vagy más (a tartalom szerint), törlődik — Windowson a két
  mappából; ha semmi nem változott, nem kérdez.
- **Termux (TE4 (A)):** a terminálban (`termux/telepit.sh` → `koino.js telepites engedely`, a kulcs születése ELŐTT): a teljes kép
  (`l` — a teljes lista), vagy a változás a legutóbb engedélyezett változathoz képest (a feljegyzés új mezője, az `engedelyezett` — a
  git HEAD; egy régi telepítésen az `ORIG_HEAD`, a sor `git reset`-je előtti), vagy semmi, ha ugyanaz. Nemmel: egy friss letöltés
  törlődik (csak a sor helyén, a `~/koino`-ban — máshol semmi), és a csomagokra, amiket a koino sora tett fel (a csomagkezelő
  naplójából), rákérdez (TE3 — alapból maradnak); egy frissítésnél a mostani változat áll vissza (`git reset --hard`), és annak a
  telepítője folytat (a meghívóval).
- ⛔ **Javítva a tervhez képest (az 5. pont):** „semmi nem települ” a kérdés előtt — Termuxon ez nem igaz. A sor (nem változott — a
  régi meghívókban is ez van) a `pkg upgrade`-et, a három csomagot és a programot a kérdés ELŐTT teszi fel (a kérdéshez a Node.js
  kell), és a szöveg ezt ki is mondja. Ha Termuxon is a kérdés elé kerülne minden, a sornak kellene változnia (a letöltés a csomagok
  nélkül, és a szöveg Node.js nélkül) — ehhez mérni kell, mi van egy friss Termuxban; telefon nélkül nem mértük.
- `KOINO_ENGEDELY`: `igen`/`nem` — kérdés nélküli válasz (a próbáknak, egy szkriptnek; a szöveg akkor is kiíródik); `megadva` — ebben
  a futásban már igent mondtál (a helyére tett telepítő így nem kérdez újra).
Próba: `meres/engedelyProba.js` (5 — köztük a PowerShell és a JS szövege betűre ugyanaz; a Windows-telepítő öt esete élesben, egy
próba-otthonban; a Termux-telepítő Git Bash-sel, egy próba-git-tárban) + 17 rontás; a meghívó- és a telepítés-próba a kérdésen
`KOINO_ENGEDELY`-vel megy át. ⚠️ Élőben (egy valódi letöltéssel; az ablakra kattintva; a Termuxban) még nem próbálva — az ablak a
próbában csak felépül, nem látszik.

✅ **⑤ KÉSZ (2026-12-11): a kézikönyv (ⓘ)** — a (b) úton, a programmal (`js/kezikonyv/alapTartalom.json`; a sor a
[`kezikonyv_varolista.md`](kezikonyv_varolista.md)-ben): hat ÚJ bejegyzés a törlés ablakához — a menüpont és a cím
(`kezikonyv/menu/eltavolitas`), az egész program és az egy koino köre, a csomag (a Node.js), a csere-kulcs nyugtázása, a törlés két
gombja (a megerősítő „🗑 Igen, törlöm” is — a felirata nem „Igen”-nel kezdődik, nem általános gomb) — és az ⓘ helyük
(`felulet/js/koinoMagyarazat.js`); négy átírt mondat a telepítő sorokról (a meghívók és a készülék felvétele: a sor előbb megmutatja,
mi kerül a készülékre, és csak igennel telepít). Az engedély-ablak és a Termux-kérdés nem a lap része — a szövegük a saját
forrásukban (`engedelySzoveg.json`). Próba: a nagy ⓘ-bővítés lefedettsége a törlés ablakára is (`telepitesProba.js` — a valódi
lapon, a menüponttól a megerősítésig; a törlést nem indítja) + 5 rontás.

### D137. A NÉZET MINT MODUL: „A NÉZETEK KÖNYVTÁRA A KÉSZÜLÉKEN” (2026-12-12)

*Amiből jött:* a D135 ④ (a nézet kódja vándorlással — a kód cseréjét csak a lap ne kínálja, vagy a szabály is tiltsa) átbeszélése.
Csaba (2026-12-12): *„nem igazán látom az értelmét a szavazásnak, mivel ígyis úgy is, mindenki olyan egyedi nézetet használ, amilyet
akar. ezt nem is tudnánk korlátozni/ellenőrizni, meg nem is lenne értelme. jól gondolom? én most már a nézetekre egyfajta modul
szerüen gondolok, amit szabadon szerezhet be bárki, akár a koino-n keresztűl, vagy máshogy. akár saját magának, ai-vak szerkesztett
egyedi nézetet.”* — Claude mérlegelésére és a könyvtár javaslatára: *„igen, így képzeltem el.”* — és: *„a világ térkép beépített
legyen. viszont a világtérkép nézet-nek más szempontok szerint kell majd begyűjtenie, az entitásokat a többiektől. erről az jutott
eszembe, hogy nem biztos, hogy elég egy új nézetnek csak html, fájl, hiszen, a külömböző nézetek, más más szempontok szerint állítják
ki a kéréseket.”* — a hamis rajz veszélyéről: *„akkor maradjon még is a pakli az alapnak, amin bármit el lehet végezni […] viszont
azt fontosnak tartom, hogy a felderítések/kérelmek, az adott nézet igényeihez legyen kalibrálva.”* — és az alapértelmezettről: *„Igen,
csak azok”*.

*A mai állapot (a kódban megnézve):* egy feltöltött nézet csak egy nézet-kártyáról kapcsolható be, csak a kártya koinojában fut
(D126 NZ2 (A)), a kódja a kártya SZÖVEGÉBEN van — egy szerkesztési javaslat kicserélheti (a bekapcsolás a lenyomathoz kötött: akkor
magától kikapcsol). A program kódja ezzel szemben a koino-verzió SZÜLETÉSÉBEN van (D119) — a módosítás csak a címet és a szöveget írja
át. A nézet-felület (`js/felulet/nezetFelulet.js`, `NEZET_FELULET = 1`) négy kérdést válaszol — `koino`, `en`, `entitasok`, `szoveg`
— és a lap kettőt (`fajl`, `megnyit`); az `entitasok` a készüléken ismert közös képet adja oldalanként, a pakli négy sorrendjének
egyikében — szűrő (ág, típus, pontküszöb, hely) nincs. A modul nem mondja meg, melyik felület-változatra íródott (a program mindig a
sajátját adja mellé).

**A döntés:**
1. ✅ **A nézetről nincs szavazás.** A nézet a készüléken fut, csak olvas, a koino képét nem változtatja, a bekapcsolása nem esemény
   (nem terjed) — azt, hogy ki melyik nézetet használja, nem lehet és nem is kell ellenőrizni; a felület (a lap) is a tiéd. A koino
   biztosítéka a számításban van, nem abban, ki mit lát.
2. ✅ **A nézetek könyvtára a készüléken** — a nézet MODUL, három forrásból kerülhet ide: **a programmal jöttek** (a pakli, a
   síkidom, a világtérkép); **egy nézet-kártyáról** — a bekapcsoláskor a kód MÁSOLATA kerül a könyvtárba, a lenyomatával (a kártya
   kódjának későbbi cseréje nálad semmit nem változtat: azt futtatod, amit átnéztél — a lap jelezheti, hogy van újabb); **egy
   fájlból** — a saját, akár AI-val írt nézet, kártya nélkül (a bekapcsolás ablaka kimondja: senki nem nézte át). A modul koinonként
   kapcsolható be, BÁRMELYIK koinoban (a D126 NZ2 (A) „a saját koinojában” helyett).
3. ✅ **A nézet-kártya: polc.** A megosztás helye; a pont rajta az ajánlás jele (a lista e szerint rendez), nem szavazás. Új változat =
   új kártya (D135 4.), a régire hivatkozva. A D135 ④ kérdése (a kártya kódjának cseréje: csak a lap ne kínálja, vagy a szabály is
   tiltsa) ezzel összezsugorodik — a könyvtár miatt senkinél nem kapcsol ki semmit, csak a „Feltette: X” felirat becsülete a tét. ⏸️
   Az építéskor eldöntendő.
4. ✅ **A pakli az alap — cselekedni csak a pakli valódi kártyáin lehet** (NZ6): egy modul csak mutat; a „nyisd meg” kérése a valódi
   kártyát nyitja meg a pakliban, a tudatpontot és a szavazatot ott, a lap saját gombjaival adod. Minden más nézet ✕-szel bezárul, és
   a pakli jön vissza. ⚠️ A hamis rajz veszélye a nézet SZERZŐJÉTŐL függ, nem a helyétől — a programmal jöttek a program részei; a
   veszély az átnézetlen modul. Ezért a síkidom a pakli helyén marad (D135 ③b): ablakban egy hazug rajz ugyanolyan meggyőző, és a
   védelem ugyanaz (a valódi kártya) — az ablak csak az ütközést hozná vissza (Claude ajánlása; Csaba az alapértelmezettről döntött).
5. ✅ ⭐ **Alapértelmezett csak a programmal jött nézet lehet** (Csaba: *„Igen, csak azok”*) — egy modul csak akkor nyílik, ha te
   nyitod meg, mindig a felirattal (*„olvas, nem ír — a rajza nem bizonyíték”*). Így minden induláskor megbízható kép fogad. A D135 3.
   pontja ezzel szűkül; a jegyzékben egy kártyás alapértelmezett a pakli lesz.
6. ✅ **A világtérkép beépített** (Csaba) — a D135 6. pontjának kérdése („beépített legyen, vagy a nézet-kártyák felületén írjuk”)
   eldőlt.
7. ✅ ⭐ **A kérelmek és a felderítés a nézet igényeihez igazodnak** (Csaba: *„fontosnak tartom”*). A beépítetteknél ma is így: a
   pakli a mutatott kártya láncát és testvéreit kéri el a társaktól, a síkidom a mutatott ág gyerekeit a pontküszöb fölött, korlátos
   adagban (a hiányzót pontosan — `lapHianyzoinakElkerese`). A világtérkép a gondolatokat egy TERÜLETEN kéri el; egy modulnál a
   kérdései döntik el, mit kér el a program (a modul nem éri el a hálózatot — csak a program kérhet). A felderítés (D112 — a
   felderítés: egy ág előre letöltése, a legerősebbek elöl) is a nézet szempontja szerint: a síkidomhoz ág szerint (ma), a
   világtérképhez terület szerint. Mindig korlátos (9. szabály).
8. ✅ **Javaslat (Claude) — a kérdések a beépített nézetekből nőnek** (④ — Csaba: *„Igen, jöhet”*, megépítve 2026-12-13 — a síkidomé és a szűrők; a világtérképé az ⑤-tel): amikor egy beépített nézet új adatgyűjtést kap, az a
   nézet-felületre is felkerül (a síkidomé: „egy ág gyerekei, pontküszöbbel”; a világtérképé: „gondolatok egy területen”; szűrők a
   gondolatok listájához — típus, kategória, ág) — egy modul így ugyanazokkal a szempontokkal gyűjthet, mint a beépítettek. A
   nézet-felület ettől NYILVÁNOS SZERZŐDÉS: új kérdés szabadon jöhet, egy meglévő nem változik — ha mégis, új szám, és a régi változat
   él tovább (mint a D124).
9. ✅ **Javaslat (Claude) — egy nyilatkozat a fájl elején** (③ — Csaba: *„Igen, jöhet”*, megépítve 2026-12-13): a modul egyetlen HTML-fájl marad, de a tetején kimondja a nevét, a
   felület-változatot, amire íródott, és a kérdéseit — a bekapcsolás ablaka pontosan megmondja, mit fog kérdezni, és a program a
   megfelelő változatot adja mellé (a régi modul így tovább működik). Mellé: a nézet-felület leírása és egy minta nézet — egy AI-nak
   bemásolható („írj nekem erre egy naptár nézetet”).
10. **A határ marad: a modul soha nem kap hálózatot** (kifelé nem szól — D126 négy rétege): különben elárulhatná, ki mit néz (pl. egy
    külső térkép-szerver a vidéket és a címet). A védelem a zárt keret, nem a forrás — ezért mindegy, honnan jön a modul.
11. ✅ ⭐ **A „🧩 Nézetek” ablakban csak a begyűjtöttek** (Csaba, 2026-12-14: *„A nézeteknél is, csak azok legyenek a nézet
    menüpontban, az alapokon kívűl, amiket, úgy mond begyűjtött a kártyákról.”*) — a programmal jöttek és a könyvtár; a koino
    nézet-kártyái (a polc) nem állnak külön részben az ablakban: egy nézet-kártya a pakliban kártya, a „🧩 Kód” fülén kapcsolod be, és
    onnantól a könyvtáradban áll. (Ugyanaz az elv, mint a programnál: amit egy kártya kínál, az a kártyáról érhető el — a D139.)
    ✅ **Megépítve (2026-12-14):** `felulet/js/koinoNezet.js` (a „Kártyáról” rész és a gombjai ki; az `/api/nezetek` `kartyak`
    mezője marad — a `nezet` parancs és a próbák olvassák); a kézikönyv (a (b) úton): `kezikonyv/menu/nezetek` és `…/konyvtar`
    átírva, `…/nezetek/kartya` kivéve (a gombja megszűnt — 311 bejegyzés), a helyei (`koinoMagyarazat.js`) is; próba: a
    `telepitesProba.js` D135 próbája (a kártyás nézetnek nincs külön sora, a könyvtárban áll) és a nagy ⓘ-bővítés próbája (az
    ablakban nincs polc); 1 rontás (a régi ablak) — mindkettő bukik. A mag nem változott.

**⏳ Az építés sorrendje (javaslat — Csaba jóváhagyására):** ① az alapértelmezett szűkítése (5. — kicsi, a 2026-12-16-i újrakezdés
előtt is: a jegyzék alakja, a `nezet alap`, a lap „☆ Alapértelmezett” gombja csak a programmal jötteknél, a kézikönyv, a próbák);
② a könyvtár (2. — a kártyáról másolat, a fájlból betöltés, koinonként bárhol; a bekapcsolás ablaka a forrás szerint); ③ a
nyilatkozat és a felület változatai (9.); ④ a kérdések bővítése (8. — a síkidomé és a szűrők); ⑤ a világtérkép (6., 7. — külön
tervezés: a gondolat helye, a terület szerinti kérés és felderítés). Egyik sem mag-változás (a könyvtár helyi viselkedés — R3); a 3.
pont szabály-változata az volna.

✅ **① KÉSZ (2026-12-13 — Csaba: „Igen, kezdd”): alapértelmezett csak a programmal jött nézet** — `js/allapot/nezetKartya.js`: a
jegyzék alakja csak egy KÉSZ beépített alapot tart meg (egy régi jegyzék kártyás alapja a pakli lesz, a kártya bekapcsolva marad); a
beállítás egy kártyát — bekapcsolva sem — nem fogad el, megnevezve (`KARTYA_NEM_ALAP` — a programmal jöttek nevét a listából veszi,
így a világtérkép elkészültekor magától bővül). A lap „🧩 Nézetek” ablakában a kártya-sorokon nincs „☆ Alapértelmezett”; induláskor
csak egy kész beépített nyílik magától; a `nezet alap` parancs a kártya rövid nevére a D137 mondatát adja, a lista a kártyát nem
jelöli. ⛔ **Lelet (a D135 ① óta):** egy nézet-kártya BEKAPCSOLÁSA a koino alapértelmezett nézetét a paklira állította (a
`nezetBekapcsolasa` a koino bejegyzését az `alap` nélkül írta újra) — javítva, a próba azóta nézi. A kézikönyv (a (b) úton):
`kezikonyv/menu/nezetek` és `…/alapertelmezett` átírva. Próba: a `nezetProba.js` két D135 próbája átírva (+ a bekapcsolás utáni alap,
a régi jegyzék kártyás alapja), a `telepitesProba.js` D135 próbája egy feltöltött és bekapcsolt kártya sorát is nézi + 4 rontás (mind
a várt helyen bukik). A mag nem változott.

✅ **② KÉSZ (2026-12-13 — Csaba: „Igen, jöhet”): a nézetek könyvtára a készüléken** — a program: a könyvtár a `<adat>/nezet-konyvtar/`
mappában (a modulok a lenyomatuk nevén — a név a bizonyíték: egy megváltozott fájl nem fut) és a `nezet-konyvtar.json` jegyzékben
(cím, név, méret, forrás: egy kártya — melyik koinoban, ki tette fel — vagy egy saját fájl; legfeljebb 64 modul, együtt 64 MB, egy
modul 2 MB) — `js/tar/fajlTar.js` `nezetKonyvtarTarolo`, a szabályok a `js/allapot/nezetKartya.js`-ben. A bekapcsolás MODULONKÉNT
(`nezetek.json` `modulok`), koinonként, BÁRMELYIK koinoban (a D126 NZ2 (A) helyett); a D126 kártyánkénti alakja elmarad (a 2026-12-16-i
újrakezdés úgyis tiszta lappal indul). Egy kártya bekapcsolása a kód MÁSOLATÁT veszi a könyvtárba: a kártya kódjának későbbi cseréje
nálad semmit nem változtat — a kártya állása `ujabb` (a régi fut, az új külön kapcsolható be); a D126 „változott → kikapcsol” megszűnt.
A keret és a nézet kérdései a modul nevén (`/api/nezet/keret?modul=`, `/api/nezet/kerdes {modul}`); a nézet-felület 1 `koino` válasza a
`kartya` mellett a `modul`-t is adja (új mező — a régi nem változott, D137 8.). Új utak: `/api/nezet/sajat`, `/api/nezet/torol`; a
`/api/nezet/be` és `…/ki` modult is fogad; a parancs: `nezet sajat <fájl> "<cím>"`, `nezet torol <modul>`, a `nezet be|ki` kártyát vagy
modult, a lista a könyvtárral. A lap: a „🧩 Nézetek” ablak három csoportja (a programmal jöttek; „A könyvtáradban” — megnyitás,
kikapcsolás, „Bekapcsolás itt”, „🗑 Törlés…” két lépésben; „Kártyáról”), a „＋ Saját nézet fájlból…” ablak (a fájl, a név, a kimondás:
senki nem nézte át), a kártya „🧩 Kód” fülén az `ujabb` állás („Az új kód bekapcsolása…”, „▶ A korábbi megnyitása”); a futó nézet
„saját nézet” vagy „feltöltött nézet” felirattal; egy kikapcsolás vagy törlés a futó nézetet is bezárja. A kézikönyv (a (b) úton): hét
ÚJ bejegyzés (a könyvtár, a bekapcsolás itt, a törlés, a saját nézet és három része) és hat átírt (a nézetek, a megnyitás, a
bekapcsolás, a kikapcsolás, az új nézet és a feltöltés) — és a helyük (`felulet/js/koinoMagyarazat.js`). Próba: `nezetProba.js` — a
jegyzék és a könyvtár szabályai (új), a parancssor (+ a saját nézet, a törlés), a lap útjai (+ a könyvtárból fut a koino fájl-tára nélkül
is, a megváltozott fájl nem, a saját nézet, egy MÁSIK koinoban, a törlés), az elszigetelés a modullal; `telepitesProba.js` +1 (a valódi
lapon: a saját nézet ablaka, a megnyitás, a könyvtár sora, a kikapcsolás a futót is bezárja, a visszakapcsolás, a törlés két lépésben),
a lefedettség-próba a könyvtár gombjaira és a saját nézet ablakára is; 8 rontás (mind a várt helyen bukik). A mag nem változott.

✅ **③ KÉSZ (2026-12-13 — Csaba: „Igen, jöhet”): a nyilatkozat a fájl elején, a felület változatai, a leírás és a minta** (D137 9. —
a javaslat ezzel elfogadva). A modul egyetlen HTML-fájl marad; a LEGELEJÉN (csak üres hely előzheti meg, a `<!doctype` is utána jön)
egy `<!-- koino-nezet { "nev": …, "felulet": 1, "kerdesek": [ … ] } -->` megjegyzés áll — pontosan ez a három mező, szigorúan (egy
ismeretlen mező, kérdés vagy változat, egy kettőzés, egy hibás JSON megnevezett hiba, a mintával). **Az építéskor eldöntve (Claude):**
nyilatkozat nélkül egy fájl NEM nézet — sem kártyára nem tölthető fel, sem a könyvtárba nem kerül (a 2026-12-16-i újrakezdés miatt
nincs régi modul, amit ez eltörne; a ② előtti könyvtár-bejegyzések elmaradnak); és a nyilatkozat KÖTELEZŐ ÉRVÉNYŰ: a program
(`/api/nezet/kerdes`) és a lap (a `fajl`, a `megnyit`) csak a kimondott kérdésre felel — így a bekapcsolás ablaka pontosan azt mondja,
amit a nézet kaphat. A program: `js/allapot/nezetNyilatkozat.js` (új) — `nezetNyilatkozata`, `nyilatkozatAlakja`, a változatok
táblája (`NEZET_FELULETEK` — ma az 1-es; egy meglévő változat nem változik, D137 8.), a kérdések szövege (`NEZET_KERDES_SZOVEGE`) — a
program rétegében, mert a könyvtár is ezzel ellenőriz, és a program a felületet nem importálhatja (⛔ a kapu próbája elsőre megfogta: a
`nezetKartya.js` a `js/felulet/`-ből importált — javítva); a `js/felulet/nezetFelulet.js` továbbadja, a kliens a változat szerint
(`nezetKliense`), a keret a nyilatkozat változatával; a könyvtár a nyilatkozatot is tárolja (`nezetKartya.js`); a
feltöltés és a saját nézet a cím nélkül a nyilatkozat nevét kapja. Új utak: `/api/nezet/nyilatkozat` (egy fájl előnézete — semmit nem
ír), `/api/nezet/leiras`; a parancs: `nezet leiras`, a `nezet uj`/`sajat` cím nélkül is, a `nezet be`/`sajat`/`uj` a kérdéseket mondja.
**A leírás és a minta:** `js/felulet/nezetFeluletLeirasa.md` (mi egy nézet, a nyilatkozat, a keret korlátai, a `koinoNezet` objektum, a
hat kérdés a válaszok minden mezőjével, tanácsok) és `js/felulet/mintaNezet.html` („Minta: a legerősebb ágak” — a koino neve és a
kártyák az ágazati pontjuk szerint, sávokkal; egy sorra kattintva a kártya a pakliban nyílik meg; a csere újdonságára frissül) — a
leírás végén a minta teljes kódja: egy AI-nak bemásolható szöveg. A lap: a „🧩 Nézetek” ablakban (és a két fájl-ablakban) a
„📄 Hogyan írj nézetet?” — a leírás, „📋 Másolás” (az egész) és „💾 A minta mentése” (mintaNezet.html); a „＋ Saját nézet fájlból…” és
az „＋ Új nézet…” ablaka a fájl kiválasztása után a program előnézetéből mondja, mit kérdez a nézet (a nevet onnan ajánlja), a
hibásnál megnevezi a hibát, és nem enged tovább; a kártya „🧩 Kód” füle és a bekapcsolás ablaka a kód nyilatkozatát mutatja (a
„Mit lát” helyett a „Mit kérdez” — mást nem kérdezhet; egy hibás nyilatkozatú kód nem kapcsolható be). A kézikönyv (a (b) úton):
négy ÚJ bejegyzés (a nyilatkozat, a leírás és két gombja) és hét átírt (a nézetek, a bekapcsolás, a saját nézet és két mezője, az
új nézet fájlja és neve) — és a helyük (`felulet/js/koinoMagyarazat.js`). ⚠️ **Korlát, kimondva:** ma egyetlen felület-változat van,
ezért a „régi modul a régi felületet kapja” útját próba nem fedi (egy rontás, ami mindig a legújabbat adná, zöld maradna) — a változat
táblája és a kliens a próbán át él, a második változat az első igazi próbája. Próba: `nezetProba.js` +3 (a nyilatkozat szabályai, a
leírás és a minta; a lap útjai — az előnézet, a kártya nyilatkozata, a keret változata és kérdései, a ki nem mondott kérdés, a név, a
leírás, a parancs; ⭐ a minta nézet a VALÓDI lapon fej nélküli Chrome-mal — kirajzol, és a kattintásra a lap a kártyát a pakliban
nyitja meg), a meglévők a nyilatkozattal (a parancssor és a lap hibái: nyilatkozat nélkül nem; az elszigetelésben a ki nem mondott
`megnyit`-ot a lap megnevezi); `telepitesProba.js` +1 (a valódi lapon: a leírás, a másolás, a minta mentése, a saját nézet ablakának
előnézete — a hibás és a jó fájl), a lefedettség-próba a nyilatkozat, a leírás gombja és ablaka ⓘ-jeire is; 11 rontás (mind a
várt helyen bukik). A mag nem változott.

✅ **④ KÉSZ (2026-12-13 — Csaba: „Igen, jöhet”): a kérdések a beépített nézetekből nőnek** (D137 8. — a javaslat ezzel elfogadva;
D137 7.: a kérelmek a nézet igényeihez). A nézet-felület 1-es változata két kérdéssel bővült, és a kérdés-adat szigorú lett:
**`gyerekek`** — a SÍKIDOM kérdése, ugyanazzal a gyűjtéssel (`sikidomGyerekek`): egy szülő (vagy a legfelső szint) gyerekei az ágazati
pontjuk szerint, egy pontküszöb fölött, lapozva (átlátszatlan kurzor — `gyerekKurzor`), a válasz a nézet alakjában (a pakli kártyáiból —
`kartyaval`); ha a készülék nem ismeri mind, a program elkéri őket (a síkidom kérése — `lapHianyzoinakElkerese`), és a válasz
`betoltes`-sel szól. **Az `entitasok` szűrői** — a PAKLI útján (`pakliOldal` `agazat` + az új `szuro`): `ag` (egy ág — maga és a
leszármazottai), `tipus`, `gondolatTipus`, `kategoria` (listák, legfeljebb 32 elem), `minPont` (az ágazati pont küszöbe) — mind
együtt, egy listán belül VAGY; ami hiányzik (az ág-szűréshez egy felmenő, a pont szerinti sorhoz a bejáró kérése), azt a program
ugyanúgy elkéri, mint a paklinál (eddig a nézet `entitasok` kérdése semmit nem kért el), a válasz `betoltes`-sel. **Szigorú adat**
(`NEZET_KERDES_MEZOI`): egy ismeretlen mező megnevezett hiba — egy újabb nézet egy régebbi programon így nem kap csendben mást (pl.
szűretlen listát egy szűrő helyett). ⚠️ **Az 1-es változat a 2026-12-16-i újrakezdéssel lesz először nyilvános** — addig bővült (a ③
programja sehol nem fut); utána új kérdés jöhet, egy meglévő kérdés (a mezői is) nem változik. ⏸️ A felderítés (D112) a nézet
szempontja szerint egy modulnak még nem kérhető (a síkidomé ág szerint megy, a lapról) — az ⑤ (a világtérkép, terület szerint) hozza
elő. A leírás (`nezetFeluletLeirasa.md`): „A hiányzó adat” szakasz, az `entitasok` szűrői, a `gyerekek` kérdés; a kézikönyv (a (b)
úton): `kezikonyv/menu/nezetek/nyilatkozat` átírva (a gyerekek kérdése; a hiányzót a program kéri el, ugyanazt, amit egy beépített
nézet). Próba: `nezetProba.js` +2 (a kérdések alakja — a szigorú adat, a szűrők, a gyerekek és a kurzor; a lap útjain — egy valódi
koinoban ággal, kategóriával, gondolattípussal: a szűrők, a gyerekek a pont szerint, a küszöb, a lapozás, a gyökér szintje, egy
ismeretlen szülő elkérése), a leírás-próba a kérdések minden mezőjére is; 8 rontás (mind a várt helyen bukik). A mag nem változott
(a `pakli.js` nincs benne).

### D138. A FELÜLET EGYSÉGE: „MINDEN OPCIÓ HAMBURGER MENÜBEN, ÉS A KOINO IS KÁRTYA” (2026-12-13)

*Amiből jött:* a D137 ④ után, a világtérkép (D137 ⑤) előtt. Csaba (2026-12-13): *„nem, elöbb még végezzünk el, néhány símítást a
meglévő állapoton. pl. nem tetszik, hogy a fő tér stílusa elüt a többi nézettől. minden opciónak, hamburger menüben kéne lennie, és a
koino-knak is kártyáknak kéne lenniük, saját hamburger ikonnal, fejléccel body-val(a body-ban még nem tudom hogy írunk e valamit).”* — a
pislantásról: *„szerdán, még tapasztaltam egy vajta "pislantást" kb. 5 másodpercenként.”*, és amikor Claude a Felderítések ablakot is a
jelöltek közt nevezte meg: *„szerintem ez lessz”* — a prototípusról (koino.hu): *„át kell nézni, a prototipust(koino.hu), hogy ott van e
olyan funkció, képesség amit érdemes áthozni. egyet biztosan tudok, a részletesebb, fejléc infók, pl. a dátum, ami a szerint zőld, vagy
pirós, hogy tőrtént e változás, a szülőjében, a létrhozása óta.”* — és Claude javaslataira (egy pont egy helyen, a négy szint, a kártya
alakja, a két rövidítés): *„igen egy helyen, és a többi javaslatodat is elfogadom.”*

*A mai állapot (a kódban megnézve):*
- **A tér** (`felulet/js/terNezet.js`) saját FELSŐ sávot kapott (`#ter-sav`: 📚 Vissza a paklihoz, a rendezés két választója,
  Frissítés, 🔗 Csatlakozás egy koinohoz…, 🌱 Új koino…, 🤝 Társak…), a koinók egyszerű dobozok (`koinoKartya.css` — a lap egyetlen
  nem örökölt kártya-stílusa): név, leírás, a számok (tag · nem ellenőrizhető · belépő · esemény), a létrehozás („a szerző órája”) és
  az „először láttam”, a családfa, az őrjárat, az állás és a „Belépek” gomb. Amíg látszik, 15 másodpercenként TELJESEN újraépül
  (`replaceChildren` — `index.html`).
- **A fő menü** (`felulet/js/foMenu.js`) 21 pontja három szintet kever: a nézetét és a gondolatokét (Keresés, Új gondolat…), a koino
  egészéét (Bekapcsolódás…, Új koino-verzió…, a törlés, a felderítések) és a készülékét (A program ezen a készüléken…). A törlés ablaka
  (D136 ② — a koino törlése a készülékről) maga választat: az egész program, vagy egy koino.
- **A pislantás:** a „📷 Felderítések” ablak (`koinoFelderites.js`) öt másodpercenként újrakérdez, és a tartalmát TELJESEN kicseréli
  (`innerHTML`). Az első során három ⓘ áll (az állás, az „Újra”, a „Törlés”) — a cserével eltűnnek, és az ⓘ figyelője
  (`MutationObserver` — `koinoMagyarazat.js`) 30 ms múlva rakja vissza őket: a böngésző közben egyszer nélkülük rajzol, a sor szövege
  odébb ugrik és vissza. A koinóidat futtató 12-07-i programban is így van.
- **A dátum a kártya fejlécében:** a kártya kódja a P2P-ben is megvan, bájtra a prototípusé (`Kartya.js` `_datumFejlecElem` — a
  gondolat-, a kategória- és a gondolattípus-kártya hívja), de a kártya-adat (`kartyaAdat.js`) a két mezőjét (`modositva`,
  `szuloModositva`) szándékosan üresen hagyta (*„a koinoban az egyezmény MAGA a nyoma a változásnak”*) — így a dátum nem látszik. A
  „Részletes adatok” ablak a módosítás idejét már számolja (`js/allapot/pakli.js` `entitasReszletei`: az utolsó végrehajtott
  `Modositas` javaslatának lezárása). A prototípusban (`modositasiVegrehajto.js`) CSAK a tartalmi módosítás lépteti a `modositva`-t (az
  áthelyezés nem); a szülőé a szülő `modositva`-ja, ha nincs, a létrehozása (`pakliService.js` `_szuloModositasReferencia`).
- **A prototípus többi része:** a kártyák és a menük a prototípuséi (bájtra, vagy bővítve — a fő menü ugyanazt tudja, plusz a
  koinósakat; a kártya menüje plusz az általános javaslatot); a modálokat a 2026-10-11-i átvizsgálás (`modalok_atvizsgalas.md`) már
  végignézte. Ami a fejléc dátumán kívül még eltér: a profilban a helység a prototípusban egy listából javasolt (ország, régió,
  település), a P2P profil-mezői szabad szövegek — a világtérképnél (D137 ⑤) lehet érdekes.

**A döntés:**
1. ✅ **Egy pont egy helyen — négy szint, mindegyiknek a saját ☰-ja** (Csaba: *„igen egy helyen”*): **a készülék** (a tér ☰-ja — nem
   kell hozzá koino); **egy koino egészében** (a koinó-kártya ☰-ja); **a koinón belül** (a fő menü a pakliban és egy nézetben); **egy
   entitás** (a kártya ☰-ja — marad, ahogy van). Két helyen ugyanaz a pont nem áll: két ⓘ és két leírás kellene, és felmerülne, hogy a
   kettő mást csinál-e.
2. ✅ **A tér az alsó sávval és a fő menüvel él, mint a pakli** — a felső sáv megszűnik. A ☰ a helyzet szerint mutat: ha a tér látszik,
   a KÉSZÜLÉK pontjait — ↕️ Rendezés a téren (a mai két választó egy kis ablakban), 🌱 Új koino…, 🔗 Csatlakozás egy koinohoz
   (meghívóval)…, 🤝 Társak…, 🧬 A program ezen a készüléken…, 🗑 A program törlése erről a készülékről… (a törlés ablaka az „egész
   program” választással nyílik); a koinón belüli pontok (pl. „Új gondolat”) itt nem állnak — nem lenne világos, melyik koinóra. A
   „Vissza a paklihoz” helyett a lap vissza-gombja; a „Frissítés” elmarad (a tér magától frissül).
3. ✅ **A koinó-kártya az örökölt kártya alakját kapja** — az örökölt `Kartya` osztályból származtatva (mint a gondolat-kártya), a
   pakli kártyáinak stílusával: **fejléc** — a koino neve és a ☰; **második sor** — a számok ikonnal (tag · nem ellenőrizhető ·
   belépő · esemény), 📅 a létrehozás, az őrjárat jele (fut-e — ez fontos, ezért látszik), és az állás (tag vagy / itt vagy);
   **törzs** — a koino leírása, ha van (mint a gondolatnál: a fejléc a név és a számok, a törzs a szöveg). **A kártyára kattintva
   belépsz** (mint a pakliban a kiválasztás; a belépés nem bejelentkezés, csak annyi, melyik koinót mutatja a lap — semmi nem terjed tőle). **A ☰:**
   ℹ️ Részletek… (a számok magyarázata, a létrehozás a szerző órájával, az „először láttam”, a CSALÁDFA — a csak kártyáról ismert
   gyermeknél a „Csatlakozom…”), 🧬 Új gyermek-koino (koino-verzió)…, 🌿 Bekapcsolódom ide… (a GYERMEK kártyáján — oda, ahová vezet; a
   program mondja meg, lehet-e, és ha nem, miért), 🛰 Az őrjárat… (az állása; ha nem fut, a parancs másolása), 📷 Az egész koino
   felderítése…, 📷 Felderítések, 🗑 Törlés erről a készülékről… (a törlés ablaka ennél a koinónál, kiválasztva). Amit egy koinónál nem
   lehet, az szürke, az okkal (mint a gondolat-kártyán a tudatpont-függő pontok).
4. ✅ **A fő menü a koinón belül:** Keresés, Struktúra, Rendezés, Nézetek…; Értesítések és a beállításaik; Új gondolat, kategória,
   gondolattípus, nézet; Meghívóim, Készülékeim, Tudatpontok, eember beállítások („én ebben a koinóban”) — és a lista elején a
   🌐 A tér. A koino-szintű pontok (Bekapcsolódás, Új koino-verzió, a törlés, a felderítések) innen a koinó-kártyára költöznek, a
   „A program ezen a készüléken…” a tér ☰-jába.
5. ✅ **Két rövidítés, hogy a költözés ne vigye messzebb a gyakoriakat:** az alsó sáv elején a mai állandó „koino” felirat helyén a
   JELENLEGI koino neve áll — rákattintva ennek a koinónak a ☰-ja nyílik (bentről is egy kattintás minden koino-szintű pont); és amíg egy
   felderítés fut, az alsó sáv kiírja (pl. „📷 felderítés: 45%”) — rákattintva a Felderítések ablak.
6. ✅ **Csak a változás rajzol** (a pislantás oka): a Felderítések ablak és a tér csak akkor rajzol újra, ha a válasz változott, és akkor
   is csak a változott sort, kártyát — az ⓘ-k a helyükön maradnak, és egy nyitott ☰ nem csukódik be a frissítéstől. ⏸️ A pakli csendes
   újrarajzolása (ha a látott szelet változott, az egészet rajzolja újra) ugyanígy tehetne — ha előjön, külön.
7. ✅ **A dátum a kártya fejlécében** (a prototípusé — Csaba kérése): a gondolat-, a kategória- és a gondolattípus-kártya fejlécében 📅
   a módosítás napja — `modositva`: az utolsó végrehajtott tartalmi módosítás (szerkesztési egyezmény, `Modositas`) lezárása, ha nincs,
   a létrehozás; `szuloModositva`: a szülőé ugyanígy. **A szín** (másodperc pontossággal): 🔴 piros, ha a kártya a szülő utolsó
   módosítása ELŐTTRŐL való (a szülő azóta változott — érdemes ránézni, érvényes-e még); 🟢 zöld, ha utána született vagy módosult;
   semleges, ha egyidős, ha nincs szülő, vagy ha a készülék a szülőt nem ismeri (D19 — a rendszer bejelentő, nem bíró: nem találunk ki). Mint minden szám a lapon, a
   készüléken ismert események szerint; a létrehozás a szerző órája (állítás). A program EGY forrásból adja a kártyának és a „Részletes
   adatok” „Módosítva” sorának; a kép-építéskor egyszer (entitásonként az utolsó módosítás), nem kártyánként végigszűrve (9. szabály).
   A színek jelentése az ⓘ-be kerül (a prototípusban nem volt kimondva). ✅ **Mi számít a szülő változásának — (A)** (Csaba,
   2026-12-14: *„Igen, (A)-val”*): mint a prototípusban, csak a tartalmi módosítás (cím, szöveg, típus, kategóriák — D133, a gondolat
   besorolása szerkesztési javaslattal), az áthelyezés és az egyesítés nem; ((B) az egyesítés is, ha a szülő a cél — elvetve). A gyerek
   a szülő TARTALMÁRA felel.

**⏳ Az építés sorrendje (javaslat — Csaba jóváhagyására):** ① csak a változás rajzol (6. — a Felderítések ablak; kicsi, a pislantás);
② a dátum (7. — a program, a kártya-adat, az ⓘ, a próba); ③ a koinó-kártya (3. — az örökölt kártyából; a tér 15 másodperces
frissítése már csak a változott kártyát írja); ④ a menük szétválasztása (1., 2., 4. — a tér az alsó sávval, a felső sáv megszűnik, a
☰ a helyzet szerint); ⑤ a két rövidítés (5.). Mindegyiknél a kézikönyv (a (b) úton) és az ⓘ helyei (a `#ter-sav`, a koino-kártya és a
fő menü pontjai — `koinoMagyarazat.js`), és a próbák, amelyek a mai tér elemeire hivatkoznak (`telepitesProba.js`, `kezikonyvProba.js`,
`kartyaTelepitesMeres.js`, a magyarázat-próba). Egyik sem mag-változás (a mag 26 fájlja közt nincs sem a `pakli.js`, sem a tér).

✅ **① KÉSZ (2026-12-14 — Csaba: „Igen, kezdd”): a Felderítések ablak csak a változást rajzolja** (6. — a Felderítések ablakra; a
téré a ③-mal jön) — `felulet/js/koinoFelderites.js`: ha semmi nem változott, semmi nem íródik; ha ugyanazok a sorok, ugyanabban a
sorrendben (egy futó felderítés: csak a számai nőnek), a sor a HELYÉN frissül — az állapota (a keret színe), a címe és az állás
szövege, csak ami változott; az állás szövege egy saját belső részben (`__allas-szoveg`) áll, az ⓘ utána — a frissítés nem veszi le.
Újraépítés csak akkor, ha sor jött, ment, vagy a sorrend változott (egy kattintás után), vagy egy üzenet jön/megy (az üzenet sem
íródik újra, ha ugyanaz); egy kattintás alatti és az ütemezett kérdés nem indít két kérdező láncot. A kézikönyv nem változik. Próba:
`telepitesProba.js` +1 (a valódi lapon, fej nélküli Chrome-mal — a lapról indított felderítés ablaka, a `/api/felderitesek` válaszát a
lap `fetch`-ében változtatva: nyugalom két kérdésen át — ugyanaz az elem, egy ⓘ sem kerül le; a helyén — az új szám és állapot, az ⓘ az
állás végén marad; új sornál újraépül; az üres üzenet nem íródik újra); 5 rontás (köztük a RÉGI viselkedés — mindig újraépít: a
nyugalom bukik, 5 levett ⓘ-vel) — mind a várt helyen bukik. A mag nem változott.

✅ **② KÉSZ (2026-12-14 — Csaba: „Igen, (A)-val”): a kártya fejlécének 📅 dátuma** (7.) — a program (`js/allapot/pakli.js`):
`modositasIdok(kep)` — entitásonként az utolsó VÉGREHAJTOTT `Modositas` lezárásának ideje, kép-építésenként egyszer (egy `WeakMap` a
végrehajtások listáján); a kártya `modositva`-ja ez, ha nincs, a létrehozás; a `szuloModositva` a szülőé ugyanígy (ha a szülőt a
készülék nem ismeri, vagy nincs: null — semleges). Mind a négy kártya-építő helyen (a hierarchikus pakli, a lapos oldal, a síkidom
kártyái, a részletek), és a „Részletes adatok” „Módosítva” sora is ebből jön — egy forrás. A lap (`felulet/js/kartyaAdat.js`) a két
mezőt az `adatok`-ba teszi; a színt a prototípus kártyája számolja (másodperc pontossággal — egy ugyanabban a másodpercben született
gyerek „egyidős”: színtelen). A kézikönyv (a (b) úton): a `kezikonyv/kartya/tipus-sor` („A második sor”) — a 📅 és a színek jelentése
(a kártyának egy ⓘ-je van, a részei a buborékból — D129 ④b). ⚠️ **Lelet (nem változtattam):** a koino kézikönyvének bejegyzései
születés nélkül élnek (`letrehozva: null` — `allapotSzamitas.js`, a mag része), ezért a kártyájukon nincs dátum, amíg egy szerkesztési
egyezmény nem módosítja őket — a program nem talál ki dátumot (D19). Próba: `pakliProba.js` +1 (egy szülő, a módosítás előtti és utáni
gyereke, a szülő módosítása és áthelyezése — a régi gyerek régebbi, az új újabb a szülőnél; az áthelyezés és a le nem zárt módosítás
nem számít; a gyökérnél nincs szülő-dátum; a pakli, a lapos oldal, a síkidom, a lap fordítása és a részletek) — 7 rontás;
`telepitesProba.js` +1 (a valódi lapon: a gyökér és a gyereke — a gyereké zöld, a gyökéré színtelen, a mai nap) — 2 rontás; mind a várt
helyen bukik. A mag nem változott.

✅ **③ KÉSZ (2026-12-14 — Csaba: „Igen, jöhet”): a koinó-kártya** (3., és a 6. a térre) — `felulet/js/koinoKartya.js` (új): a
`KoinoKartya` az örökölt `Kartya`-ból (a sablonja, a stílusa, a ☰-ja a prototípusé): a fejlécen a név; a számok (👥 tag · ❓ nem
ellenőrizhető — csak ha van · 🚪 belépő · 🧾 esemény); a második sorban 📅 a létrehozás, az őrjárat jele (↻ cserél / ⏳ indul / ⚠ nem
cserél), az állás (📍 itt vagy / ✔ tag vagy / miért nem); a törzsben a leírás (mindig, ha van). Rákattintva belépsz (ha már ott vagy:
csak a pakli — `index.html`), a ☰-ból jövő kattintás nem. Két saját ablak: „ℹ️ Részletek…” (a számok, az idők, a családfa a
belépéssel és a „Csatlakozom…”-mal — a régi doboz tartalma) és „🛰 Az őrjárat…” (az állása; ha nem fut, a parancs). A ☰ pontjait a
tér adja (`terNezet.js`): Részletek, Az őrjárat, Új gyermek-koino, Bekapcsolódom ide (a GYERMEK kártyáján, a szülőből), Az egész koino
felderítése, Felderítések, Törlés erről a készülékről (a törlés ablaka ezt a koinót kapja előre — `koinoEltavolitas.js` `{ koino }`; a
bekapcsolódásé csak ezt a gyermeket — `koinoBekapcsolodas.js` `{ gyermek }`); ami a lap koinójához kötött, a többi kártyán szürke, az
okkal. **Csak a változás rajzol (6.):** a tér 15 másodperces frissítése csak azt a kártyát rajzolja újra, amelyiknek az adata (vagy a
lap koinója) változott, egy nyitott ☰-jút akkor sem (a következő újrapróbálja); egyszerre egy betöltés fut. **A böngészős
kipróbálás két lelete, javítva:** (a) a nyitott ☰-t egy későbbi kártya eltakarta (az örökölt kártya belseje saját réteg — `z-index: 2`):
a nyitott menüjű koinó-kártya egy réteggel feljebb kerül (`:has`); (b) amíg a tér látszik, a háttérben újrakérdező pakli átírta a tér
állapot-sorát, és a „+? testvér” jel a tér fölött lebegett (régebbi hiba): a pakli ilyenkor nem ír a lapra (`koinoPakli.js`
`terLathato`). A tér felső sávja és a fő menü koino-szintű pontjai a ④-ig maradnak. Az ⓘ (`koinoMagyarazat.js`): a koinó-kártya egy
ⓘ-je a számai elején, a ☰ panelje és minden pontja, a két ablak címe, a családfa és a „Csatlakozom…”; a pakli kártyáinak menü-ⓘ-i nem
kerülnek rá (`:not`). A kézikönyv (a (b) úton): 7 új bejegyzés (`kezikonyv/menu/ter/kartya` és részei), a `kezikonyv/menu/ter`
kiegészítve. Próba: `telepitesProba.js` +1 (a valódi lapon, két koinóval: a kártyák, a ☰ — a pontok, az ⓘ-k, a szürkék, a ☰ nem léptet
be, a menü látható pontjait nem takarja kártya —, csak a változás rajzol, a nyitott ☰ marad, a tér állapot-sora, a Részletek, a belépés
és a visszatérés); 7 rontás, mind a várt helyen bukik (az állapot-soré elsőre nem: a tér frissítése visszaírta a sort — a mérés most a
pakli írását maga indítja). A mag nem változott.

✅ **④ KÉSZ (2026-12-14 — Csaba: „Igen, jöhet”): a menük szétválasztása** (1., 2., 4.) — **a tér felső sávja megszűnt**
(`index.html`); a tér az alsó sávval él, és **a ☰ a helyzet szerint mutat**: a téren a tér menüje (`felulet/js/terMenu.js`, új — az
örökölt `HamburgerMenu` második példánya, a fő menü helyén; hogy melyik látszik, azt a lap egy helyen dönti el — `lathatosag`): ↕️
Rendezés a téren… (a régi két választó egy kis ablakban), 🌱 Új koino…, 🔗 Csatlakozás egy koinohoz…, 🤝 Társak…, 🧬 A program ezen a
készüléken…, 🗑 A program törlése erről a készülékről… (a törlés ablaka az „egész program” választással). **A fő menü** (`foMenu.js`) a
koinón belüli pontoké, elöl a 🌐 A tér; a Bekapcsolódás, az Új koino-verzió, a törlés és a két felderítés a koinó-kártyán maradt (a ③
óta ott is megvoltak), „A program ezen a készüléken…” a tér ☰-jába költözött. **A vissza** (`alsoSav.js`): a tér a vissza/előre történet
egy lépése (`{ tipus: 'ter' }`) — a térről a vissza oda visz, ahol a koinóban álltál (egy kártya, egy rendezés vagy egy nézet; ha a tér
látszik, előbb a pakli kerül elő — `pakliElore`); egy MÁSIK koinóba lépve a történet a térrel indul újra (a régi koino lépései egy idegen
azonosítóra kérelmet írnának) — így onnan a vissza a térre visz. Egy a tér fölött nyíló nézet a lapot a pakli helyzetébe váltja, a ☰-t is
(`koinoNezetKeret.js` → `koino:terElhagyasa`). A szövegek, amelyek a sávot vagy a fő menü elköltözött pontjait nevezték meg (a
csatlakozás, a meghívás, a telepítés, a koino-verzió, a bekapcsolódás ablakai, a tér üres szövege, a program két hibaüzenete a
bekapcsolódásról — `koino.js` —, és az engedély-szöveg törlés-sora — `js/telepites/engedelySzoveg.json`), a mai helyet mondják.
**A kézikönyv** (a (b) úton — a 12-16-i újrakezdés miatt a nevek is): a tér saját ágat kapott, a négy szint szerint — `kezikonyv/ter` (a
tér), `kezikonyv/ter/menu` (új: a tér ☰-ja; ide költözött a `kezikonyv/fejlec/ter-sav/…` négy ága és a `kezikonyv/menu/program`,
`…/eltavolitas`), `kezikonyv/ter/kartya/menu/…` (a koinó-kártya ☰-jának pontjai: a részletek, az őrjárat — eddig a kártya alatt —, és a
`kezikonyv/menu/koino-verzio`, `…/bekapcsolodas`, `…/felderitesek`, `…/felderites-egesz`); a sáv három bejegyzése (a sáv, a „Vissza a
paklihoz”, a „Frissítés”) megszűnt; a gyökér, a menü, a tér, a fejléc, az állapot-sor, a vissza/előre és még tizenegy bejegyzés szövege a
mai helyet mondja (310 bejegyzés). **A próba lelete (javítva — `koino.js` `koinokOrjaratai`):** a nem futó őrjárat javasolt parancsának
portját a program a tér SORRENDJÉBEN osztotta ki — a rendezés átírta, melyik koino melyik portot kapja (aki két sorrendben másolt
parancsot, két őrjáratot indíthatott volna ugyanarra a portra), és így a tér minden átrendezése minden kártyát újrarajzolt; most a
kiosztás a család és az azonosító szerint állandó. **Útközben:** a csatlakozás ⓘ-je még azt mondta, csak a születéskori tag kapcsolódhat
be (a KV1 (A) óta a szülő minden tagja). Próba: `telepitesProba.js` +1 (a valódi lapon, két koinóval: a fő menü pontjai, felső sáv nincs;
a téren a tér ☰-ja a fő menü helyén, a pontjai az ⓘ-kkel; a rendezés ablaka — a sorrend követi, a kártyák nem rajzolódnak újra, a
program mindkét sorrendben ugyanazt mondja; a törlés az egész programmal; a vissza és az előre a tér és a pakli között, egy
rendezés-állapotra is; egy másik koinóba lépve a vissza a térre visz, onnan tovább nem) — 7 rontás; a D135 ③b síkidom-próbája (a tér
fölött nyíló nézet — a ☰ is vált) +1 rontás; mind a várt helyen bukik. A meglévő próbák a sáv helyett a tér ☰-ját, a fő menü helyett a
tér ☰-ját vagy a kódból nyitott ablakot használják. A mag nem változott.

✅ **⑤ KÉSZ (2026-12-14 — Csaba: „Igen, jöhet”): a két rövidítés** (5.) — **ezzel a D138 KÉSZ.** **(a) A koino neve az alsó sáv
elején** (`felulet/js/koinoSavMenu.js`, új): a prototípus állandó „koino” felirata helyén a LAP koinójának neve (ha a készülék a
születését még nem ismeri, az azonosító eleje; egy hosszú név vége „…”), mellette ▾; rákattintva a koino ☰-ja nyílik — **nem egy
második menü, hanem ugyanaz** (egy pont egy helyen): a pontjait a tér adja (`terNezet.js` `_menuOpciok`), ugyanabból a válaszból
(`/api/ter` — `TerNezet.aktivKoino`), a megnyitáskor frissen; az ⓘ-i is ugyanazok (`koinoMagyarazat.js` — a kártya-menü helyei a sáv
menüjére is szólnak). A menü az örökölt `HamburgerMenu` egy példánya, a saját gombja rejtve, a panelje ugyanott nyílik, ahol a fő
menüé; egy helyzet-váltás (`lathatosag`) ezt is bezárja; egy másik koinóba lépve a név vált (`index.html` `mutat`). A 360 px alatti
telefonokon a prototípus a feliratot elrejtené — most marad, rövidebben. **(b) A futó felderítés** (`alsoSav.js` `_felderitesKiirasa`):
amíg egy fut, a sáv a csere után kiírja — egynél a haladását („📷 felderítés: 45%”, a szövegek letöltésénél „(törzs)”), többnél a
számukat; a részletek a címkében; rákattintva a „📷 Felderítések” ablak. **A számot a program adja** (7. szabály — `js/allapot/felderites.js`
`felderitesHaladasa`, `futoFelderitesek`; a `/api/csere-allapot` válaszában, egy kis helyi fájlból, a koino képe nélkül): a
fejléceknél a látható csomópontok a célhoz — a cél a beállított K, vagy az ág mérete, ha a tartó szerint kisebb (és pontos, nem
„legalább”) —, a törzsnél a meglévő törzsek a láthatókhoz; legfeljebb 99% (a „kész”-t az állapot mondja, nem a szám); becslés, nem
ígéret — egy mélység-korlátos felderítés előbb is kész lehet, akkor a jel eltűnik. A lapról indított, újraindított vagy törölt
felderítés jelez a sávnak (`koino:felderitesValtozas`), hogy ne a következő 10 másodperces kérdést várja. **A kézikönyv** (a (b) úton):
két új bejegyzés az alsó sáv részei közt (`kezikonyv/also-sav/koino`, `…/felderites`), és négy átírva (a sáv, a menü, a koinó-kártya
menüje, a Felderítések — 312 bejegyzés). **Útközben:** (1) a böngészős próba egyszer a régi (bezárt) menü pontjára kattintott, amíg az
új épült — a megnyitás most előbb kiüríti a tartót; (2) a mobil-nézetben a testvér-jelző (`1›`, `›|`, „+? testvér”) a menük paneljei
FÖLÖTT lebeg — a fő menünél és a kártyák ☰-jánál is így volt, régebbi; ✅ javítva a ⑤ után (Csaba: „Igen, javítsd”): a jelzők a lap
gyökerében állnak (150), a ☰ panelje egy saját rétegben (az alsó sávéban — 100, egy kártyáéban — 2), és egy réteg belseje a lap egészén
nem kerülhet a réteg szintje fölé — amíg bármelyik ☰ nyitva van, a jelzők nem látszanak (`koinoKartya.css`, egy szabály mindegyik
menüre; a menü háttere úgyis eltakarja a lapot); a ⑤ próbája +1 ellenőrzés (egy kacsacsőr a sáv és egy kártya nyitott menüje alatt
rejtve, bezárva látszik) — a szabály nélkül bukik; (3) a koino nélküli készülék próbája szeszélyesen bukott (3-ból
egyszer): a „🔗 Csatlakozás egy koinohoz” ablak a megnyitás után, a program előnézetének válaszára az EGÉSZ tartalmát újraírta — az ⓘ-k
egy pillanatra eltűntek, és a mérés ebbe a résbe esett (régebbi verseny; a sáv induló tér-kérdése csak késleltette a választ, így
gyakoribb lett) — most az előnézet csak a becenév mezőjét tölti ki, ha még üres (`koinoCsatlakozas.js` — a 6. pont szerint; és a
közben beírt szöveget sem törli). Próba: `felderitesProba.js` +1 (a haladás becslése — a cél, a
„legalább”, a plafon, a törzs; csak a futók, a legújabb elöl) — 4 rontás; `telepitesProba.js` +1 (a valódi lapon, két koinóval: a név,
a ☰ a sávból — ugyanazok a pontok, mint a kártyáé, ⓘ-kkel, a saját gombja rejtve, egy pont az ablakát nyitja; a felderítés — az indítás
jelez, a jelzésre a sáv kérdez, a jel a program számával, rákattintva az ablak, a törlés után eltűnik, két futó, a törzs; a téren is; egy
másik koinóba lépve a név és a menü vált; a helyzet-váltás bezárja) — 9 rontás; mind a várt helyen bukik. A mag nem változott.

✅ **Utána (2026-12-14 délután — a szűz telefon belépése, Csaba: „a pislogás most is megvan. ezuttal megmértem, és pontossan 10
másodpercenként csinálja. mi csinálja ezt?”): a belépő sávja** (`felulet/js/koinoBelepes.js`) — a sáv a 10 másodperces csere-kérdés
(`alsoSav.js` `CSERE_KERDEZES`) minden válaszára az `elem.innerHTML !== kod` összevetéssel döntötte el, hogy rajzol-e; az ⓘ-t viszont a
magyarázat-réteg a sáv ELEJÉRE teszi, így az `innerHTML` sosem egyezett: minden kérdéskor újraíródott, az ⓘ lekerült, és 30 ms múlva
visszakerült — a sor elugrott (a D138 ① Felderítések-ablakának hibája, egy másik helyen; a tagok lapján a sáv rejtve van, ezért csak a
belépő látta). Most a tartalom egy belső részben (`__tartalom`), az ⓘ előtte, a helyén, és csak akkor íródik, ha a kód (a legutóbb
kirajzolthoz mérve) változott. Próba: a D138 ⑤ próbája +1 ellenőrzés (a csere állapotába a lapon egy belépés-kép: többszöri kérdésre az ⓘ
egyszer sem kerül le, a címsor ugyanaz az elem; egy újabb kopogásra a szöveg frissül, az ⓘ marad; kép nélkül a sáv rejtve) — 2 rontás
(mindig újraír; a régi viselkedés), mind a várt helyen bukik.

### D139. A PROGRAM FRISSÍTÉSE A LAPRÓL: „A GITHUBRÓL, CSAK HA TE NYITOD MEG” (2026-12-14)

*Csaba (2026-12-14, a telepítő sorral frissítve a laptopot): „kéne a frissítésre is egy menüpont.”* — az „e-ember jogosultság szerint
admin” alapelv (`felulet_terv.md`, 2026-12-14) első alkalmazása: azt, hogy mikor frissül a program a készüléken, a tag dönti el, a
lapról, parancssor nélkül.

*A mai állapot (a kódban megnézve):* a GitHubról csak a telepítő sor frissít (Windowson a zip a régi MELLÉ, az új telepítő cserél —
D123 PR7; a Termuxon `git fetch` + `git reset --hard`). A lapon kártyáról lehet telepíteni (D125 — a koino-verzió és a
programfrissítés kártya „Kód” füle), és a saját változatot kipróbálni (D132 ④c) — mindkettő ugyanazon a cserén megy (`programCsereje`:
az új a `-uj`-ba, a futó leáll, az új indul, 30 mp-ig vár, különben a régi vissza; a régi a `-regi`-ben — „↩ Vissza az előző
programra”).

**A döntés:**
1. ✅ **FR1 — a forrás a GitHub** (a fejlesztők tára — ugyanaz a cím, mint a telepítő soré). Csaba a két forrás javaslatára: *„A
   koinóid kártyáiról […] ez nem kell. ez majd az adott kártyának a menüpontjából lessz elérhető.”* — amit egy kártya kínál (programot,
   nézetet), az a kártyáról érhető el (a nézeteknél ugyanez: D137 11.). A GitHub itt csak SZÁLLÍT (a D12 és a „git mint minta”
   szakasz szerint ez megengedett — a kód kormányzása nem rá épül).
2. ✅ **FR2 — csak ha te nyitod meg** (Csaba: *„Csak ha megnyitom”*): a program a menüpont megnyitásakor kérdezi meg a GitHubot — a
   lap magától nem nézi, nem jelez, a GitHub csak ekkor látja a készüléket.
3. ✅ **FR3 (A) — ha a frissítés a számítás MAGJÁT is érinti: kimondva, nem tiltva** (Csaba, 2026-12-14: *„Igen, figyelmeztetéssel”*) (Csaba kérdése: *„mi tőrténik akkor, ha a frissítés, a számítás magját is
   érinti?”*). Ma két szabály van: a koino-verzió kártyánál kimondva, nem tiltva (D125 TK3 — az előnézet megnevezi, melyik koinodban
   futnál más számítással), a programfrissítés kártyánál más mag nem települ (D132 KV7 — az csak koino-verzió lehet). A GitHubos
   frissítés az egész készüléket érinti (minden koinot). **(A) — Claude ajánlása: kimondva, nem tiltva** — az előnézet pirosan
   megnevezi, hogy a mag változik, és melyik koinoidban futnál más számítással (ott a többiek mást láthatnak), a megerősítés külön
   jelölő; a visszaút megmarad. Indok: az új magnak a helye egy új koino-verzió (D123: „ami meglévő számításokat is módosítja, az
   már költözést igényel”) — de gyermeket az új maggal csak az tud szülni, akinél az új program fut; és a telepítő sor ma sem kérdez.
   **(B) — mint a KV7: más maggal a lapról nem frissít** (csak a telepítő sorral, kimondva).

**Az építés alakja:** a tér ☰-jában „🔄 A program frissítése…” (a „🧬 A program ezen a készüléken…” mellett). Az ablak
megnyitásakor a program letölti a GitHubról a fő ág csomagját (`.tar.gz` — a Node beépített `zlib`-jével bontva, új függőség
nélkül; a csomag kimondja a commitját is), egy átmeneti mappába bontja, és ugyanazt az előnézetet adja, mint a kipróbálásé: ugyanaz-e,
mint a futó (akkor: „a legfrissebb fut”), rétegenként mi változik (a mag, a felület, a többi), és (FR3) a mag koinonként. „🔄
Frissítem” után ugyanaz a csere, mint a kártyáról: az új lapon nyílik, a régi a `-regi`-ben, „↩ Vissza az előző programra”. A
parancssorban ugyanez: `telepit frissites` (előnézet) és `telepit frissites igen [mag]`. A kézikönyv (a (b) úton): a menüpont, az ablak és a gombjai. Próba:
egy helyi kiszolgáló adja a csomagot (a forrás címe a próbákban átállítható) — az előnézet (ugyanaz / más / más mag), a csere és a
visszaút; a valódi lapon az ⓘ-k.

✅ **MEGÉPÍTVE (2026-12-14 este — Csaba: „Igen, figyelmeztetéssel”):** `js/telepites/frissitesForrasa.js` (ÚJ — a GitHub fő ágának
`.tar.gz`-je letöltve és egy átmeneti mappába bontva, új függőség nélkül: a gzipet a `zlib`, a tar-t a fájl maga olvassa; a commit a
pax-fejlécből; ⛔ csak az első mappán belüli utak — `..`, abszolút út, meghajtó, visszaper nem —, csak fájl és mappa (a link kimarad),
a fejlécek ellenőrző összege, korlátos letöltés, kibontott méret és darabszám; a forrás a próbákban átállítható:
`KOINO_FRISSITES_FORRAS`); `koino.js`: `frissitesElonezete` (letölt, összevet — ugyanaz-e, a rétegek, a mag, és FR3: a készülék koinoi
a születésük magjával), `frissites` (csak az települ, amit az előnézet mutatott — a `kod`; ha a mag más, csak `mag`-gal; a csere a D125
`programCsereje`-je), a `GET`/`POST /api/frissites`, és a `telepit frissites [igen [mag]]` parancs; a lap: `felulet/js/koinoFrissites.js`
(ÚJ — az ablak: a megnyitáskor kérdez, „⏳ A GitHubot kérdezem…”, az előnézet, FR3-nál a piros doboz a koinók nevével és a jelölővel — nélküle
a „🔄 Frissítem” letiltva —, „↻ Újra megnézem”, a hiba kimondva) és a `.css`-e; a tér ☰-jában „🔄 A program frissítése…” (`terMenu.js`); a
csere követése a kártyás telepítéssel közös (`koinoTelepites.js` `csereKuldese`, `csereAllasHtml` — kiemelve). A csere szkriptjei kártya
nélkül „✓ A frissített program fut”-ot mondanak (nem „a kártyáról telepített”-et). ⛔ **Lelet (a telefon cseréjén, a D125 óta):** a
`.git` a cserével az új programmal megy, de az INDEXE a régi program fájljait sorolta — a program a saját kódját a git-index szerint
csomagolja (`programFajljai`), így egy csere után az új fájlok kimaradtak volna a nevéből (a GitHubos frissítés után a futó „más”-nak
látszott volna, mint a GitHubé). Most a `termux/csere.sh` a csere után az indexet a helyén lévő programhoz igazítja (`git add -A` — csak
az indexet írja; git nélkül kimarad). A kézikönyv (a (b) úton): négy ÚJ bejegyzés — `kezikonyv/ter/menu/frissites` (a menüpont és az
ablak), `…/frissitem`, `…/mag`, `…/ujra` — és két átírt (`kezikonyv/ter/menu`, `…/program`); 315 bejegyzés. Próba
(`telepitesProba.js` +3): a forrás bontása (a commit, az első mappa, a hosszú út, a link kimarad; a `..`, a más mappa, a sérült fejléc
és a meghajtó hibát ad és semmit nem ír; a letöltés egy helyi kiszolgálóról, a 404); ⭐ WINDOWSON a valódi indítóval (az előnézet, az
„igen” után az új fut, az előző a `-regi`-ben, „a legfrissebb fut”, a más magú a „mag” nélkül nem települ, a visszaút); a VALÓDI lapon (a
menüpont, a más mag doboza a koino nevével, a letiltott gomb és a jelölő, a lap útja a más lenyomatra és a „mag” nélkül nemet mond, ↻ „a
legfrissebb fut”, a 404 kimondva, minden választás mellett ⓘ); a telefon cseréjének próbája egy VALÓDI git-tárral (az új fájl az új
program indexében, a visszaút után már nem); a D138 ④ próbája a tér ☰ hét pontjával. 5 rontás (a mag-ellenőrzés kimarad; a gomb
jelölő nélkül is nyomható; a `..` átmegy; a link kiíródik; az index-igazítás kimarad) — mind a várt helyen bukik. ⚠️ **Mérve (a próba
közben):** a windowsos indító az őrjáratot is elindítja, és ha annak az alapértelmezett portját egy futó koino foglalja, az őrjárat
leáll, és az indító vele a felületet is — a próba ezért a saját őrjárat-portját adja (Csaba élő koinói mellett a többi windowsos
csere-próba is így járhat). A mag nem változott.

### D140. A RÉSZLETES ADATOK BŐVÍTÉSE: „MÉG A SZERKESZTŐT SEM ÍRJA KI” (2026-12-14)

*Csaba (2026-12-14, a koino-csírán): „most nézd át, a részletes adatok menü pontot. szerintem az még hiányos. beszéljük át, hogy
miket érdemes még belerakni. jelenleg, még a szerkesztőt sem írja ki.”* — a három javasolt csoportra: *„Mind a hárommal”.*

*A mai állapot (a kódban és egy próba-koinon megnézve):*
- A kézikönyv-bejegyzéseknek (egy új koinóban szinte minden kártya ilyen) nincs születési eseményük — a program rakja őket a képbe
  (`kezikonyv.js` `kezikonyvKepbe`, `allapotSzamitas.js`): `szerzo: null`, `letrehozva: null` → a „Szerkesztő” és a „Létrehozva” „—”.
- Egy saját gondolatnál a sor ott van, de név helyett a kulcs rövid alakja áll („te — NyYkqEMK…”).
- ⛔ **A két al-ablak nem működik:** a „Hozzájárulók” (`/api/tudatpont/hozzajarulok/…`) és a küszöbök eloszlása
  (`/api/ertekJavaslat/eloszlas/…`) útvonalát a program nem szolgálja ki — mindkettő „nincs ilyen végpont” (404). A próbák csak az ⓘ-ket
  nézték, a tartalmat nem.
- Amit a program kiszámol, de az ablak nem mutat: a szülő, a saját szerep, az általános javaslat három küszöbe (D134), a kézikönyv
  szövegének forrása; a javaslatnál az érintettek címe és változása, a részenkénti állás (`reszek` — a kódban meg is van jegyezve,
  hogy a részletek-nézet mutathatná), a küszöbök teljesülése, a lezárás ideje, a javaslat saját tudatpontjai; az általános egyezmény
  élő állása (D134 10.).

**A döntés (a három csoport, Csaba: „Mind a hárommal”):**
1. **① ami a programban megvan:**
   - **RA1 — a kézikönyv szerkesztője a program:** „a program (a koino kézikönyve)”, a közösség módosítói fölötte; a létrehozás „a
     koinoval együtt” (a koino születésének ideje); a szöveg forrása (a programé / a közösség módosította).
   - **RA2 — név a kulcs helyett: a profil BECENEVE**, ha a profilja (külön darab — D88, D93/5) megvan a készüléken; különben a kulcs
     rövid alakja (mint eddig). Csaba nem választott (a kérdés: becenév vagy teljes név) — Claude ajánlása a becenév (az alsó sáv is
     azt mutatja, D122); a teljes név nem jelenik meg. A program mondja (a lap nem számol): a szerkesztők, a létrehozó, a hozzájárulók.
   - **RA3 — a két al-ablak útvonala:** `/api/tudatpont/hozzajarulok/<típus>/<id>?limit&skip` (lapozva, legfeljebb 50 — 9. szabály;
     pont szerint csökkenő, a becenévvel és a szereppel) és `/api/ertekJavaslat/eloszlas/<típus>/<id>` (küszöbönként az értékek és
     darabszámuk — UGYANAZOKBÓL az érték javaslatokból, amikből a medián: a tulajdonosoké, szerzőnként az utolsó —
     `allapot.ertekJavaslatok`; kép-építésenként egyszer indexelve).
   - a szülő (koppintva odaugrik) és az ismert gyerekek száma; a saját szereped; az általános javaslat három küszöbe.
   - javaslatnál és egyezménynél: az érintettek címe és változása, a részenkénti állás (több érintettnél), a küszöbök teljesülése, a
     lezárás ideje, a tudatpontjai (a javaslatnál eddig hiányzott); az általános egyezménynél az élő állás.
2. **② a P2P adatai:** a kártya a készüléken (te őrzöd — vállaltad / mindent kiszolgálsz / átmenetileg nálad / nincs nálad, a
   tartójától kérjük), a mérete (a szövege és a fájljai — D120), és az utolsó esemény rajta (bármi: pont, szavazat, érték javaslat,
   módosítás — a kép eseményeiből, kép-építésenként egyszer indexelve).
   - **RA4 — a tartók számát nem írjuk ki** (eltérés a megbeszélt listától, a kódban megnézve): a program a látott tartókat csak a
     koinon kosarairól tudja, és azt is az őrjárat számlálásából (D130 ④b); egy általános kártyánál minden megnyitás egy DHT-keresés
     lenne. Ha kell, külön döntés.
3. **③ a különleges kártyák:** a koino-verzió (🧬 — a gyermek koino, a kód lenyomata és mérete, fut-e ezen a készüléken), a
   programfrissítés (📦 — a kód) és a nézet-kártya (a kód fájlja, a modul állása ezen a készüléken) saját szakaszt kap. A koinó-kártyának
   (D138 ③) saját „ℹ️ Részletek…” ablaka van — az nem változik.

⚠️ **A mag nem változik:** minden új szám a pakli képéből (`pakli.js`) és a program útvonalaiból jön (`koino.js`) — a számítás fájljai
(`allapotSzamitas.js`, `javaslatSzamitas.js`) érintetlenek. A kézikönyv (a (b) úton): a `kezikonyv/kartya/menu/reszletes-adatok`
átírva. Próba: a program (`pakliProba.js`: a kézikönyv szerkesztője, a szülő, a szerep, az eloszlás, a hozzájárulók lapozása, az utolsó
esemény) és a valódi lapon az ablak sorai és a két al-ablak; rontással.

✅ **MEGÉPÍTVE (2026-12-14 éjjel — Csaba: „Mind a hárommal”; a nyitott kérdésben — becenév vagy teljes név — Claude ajánlása, a
becenév):** `js/allapot/eemberNeve.js` (ÚJ — a szerző → a horgonya → a saját legutóbbi Profil eseménye → a darab beceneve; folyamatonként
korlátos gyorsítótár, a meg nem talált név 1 perc múlva újra kereshető); `js/tar/atmenetiTar.js` (a két-táras nézet `azonossagEsemenyei`-t is
ad — nélküle a név keresése szerzőnként az egész tárat töltötte volna be); `js/allapot/pakli.js`: `entitasReszletei` (RA1 a kézikönyv
szerkesztője a program és a koino születése; RA2 a `nevek`; a szülő, az ismert gyerekek, a saját szerep, a `kezikonyv` jel; a javaslatnál
`valtozasLeirasa`, `reszekReszletei` — részenként a fajta küszöbei és a teljesülésük —, `lezarasHatarai`; ② `utolsoEsemeny`, `torzsMeret`;
a kép indexei — a gyerekek, a tulajdonosok érték javaslatai, az utolsó esemény — kép-építésenként egyszer), ÚJ `entitasHozzajarului`
(lapozva, legfeljebb 50) és `entitasErtekEloszlasa` (RA3 — a medián bemenetéből); a részletek válaszából a teljes hozzájáruló-lista
kikerült (9. szabály). ⛔ **Lelet:** `entitasKuszobei` a kézikönyv-bejegyzésen a koino általános alapját mutatta (a legrövidebb döntési
idő 1 mp) — a döntés a kézikönyv óvatosabb alapjával számol (3 nap, D129 MA8 (B)); most az ablak is azt mutatja. `koino.js`: a két
al-ablak útja (`/api/tudatpont/hozzajarulok/…`, `/api/ertekJavaslat/eloszlas/…`) és a részletekben a `tartas` (② — a vállalásod, a
kiszolgálásod, az átmeneti tár). A lap: `felulet/js/kartyaAdat.js` (a becenév, a program mint szerkesztő, az érintett címe és változása, a
két al-ablak útja horgony nélkül), `felulet/js/components/modals/ReszletekModal.js` (minden új sor és szakasz — a program saját mezői a
`data.koino` alól; ③ a koino-verzió, a programfrissítés és a nézet-kártya szakasza a meglévő `/api/kod` és `/api/nezet` úton) és a
`.css`-e. Kézikönyv ((b) út): három átírt bejegyzés (`kezikonyv/kartya/menu/reszletes-adatok`, `kezikonyv/ablak/hozzajarulok`,
`kezikonyv/ablak/eloszlas`). Próba: `pakliProba.js` +1 (a becenév a profil darabjából, a fa, a szerep, az utolsó esemény, a változás
leírása, részenként a küszöbök, a lezárás határai, a lapozás, az eloszlás a nem-tulajdonos érték javaslata nélkül; a régi részletek-próba a
lapozott hozzájárulókkal) és `magyarazatProba.js` +1 (a VALÓDI lapon: a gondolat, a két al-ablak, a kézikönyv egy bejegyzése a szülő
hivatkozásával, a nyitott szerkesztési javaslat, a nézet és a koino-verzió kártya). 8 rontás (a becenév kimarad; a lapozás nem vág; az
eloszlás a nem-tulajdonost is számolja; a határ a legrövidebb idővel; a program-szerkesztő kimarad; a hozzájárulók útja hiányzik; a
különleges szakasz kimarad; a lezárás sorai kimaradnak) — mind a várt helyen bukik. A mag nem változott.

### D141. A BELÉPTETÉS ELAKADÁSA: „MÁR MAJDNEM FÉL ÓRÁJA PRÓBÁLJÁK” — A KÉRELEM-ÜTKÖZÉS ÉS A GYORS KÖVETÉS (2026-12-15)

*Csaba (2026-12-15, a koino-csírán): „most újra létrehoztam a koino-csirát, és újra meghívtam a telefont, és már majden fél órája
próbálják a kapcsolódást, és a beléptetést. mi tőrténik? miért ilyen lassú? tudunk ezen valahogy gyórsítani?”* — a két javaslatra:
*„Igen, mindkettőt”.*

*A lelet (a laptop naplójából és a meghívó feljegyzéséből — `orjarat-koino-csira.log`, `meghivok.json`, `kerelmek.json`):* 0:45-kor a
laptop a rekeszben megtalálta a telefont, 0:50-kor igazolta (a meghívó „igazolt”), és a belépését — ami nélkül a meghívást nem írhatja
alá — függő kérelemmel kérte. 0:55-kor és 1:00-kor ugyanaz a sor: *„192.168.1.124:7373 — a társ is kért (szelet xrFkaR…): az övé ment
elöl, a miénk a következő munkában”*. ⛔ **Nem lassúság, hanem elakadás:**
- a körök a fal órájához igazodnak (a rés-nyitás feltétele — 30. mérés), így a két készülék minden körben EGYSZERRE kezd, és mindkettő
  kér: a telefon a tagságát (a laptop nem adhatja — nem tag), a laptop a telefon belépését;
- az ütközés döntése (`vonal.js` `kerelemUtkozes`) a két kérelem SZÖVEGÉT veti össze — a komment szerint „gyakorlatilag pénzfeldobás”,
  de a két függő kérelem körről körre ugyanaz, tehát **mindig ugyanaz nyer**: a meghívóé minden körben vár, a belépőé sosem teljesülhet
  (az M5 a meghívót enged-re tette — a belépés elkérése így sosem jut sorra);
- és a beléptetés minden lépése (a rekesz találata, az igazolás, a belépés elkérése, a meghívás híre) egy-egy újabb ötperces kört vár.
  Ugyanez a minta egy másik koino két készüléke között is a naplóban (a „fejlecek” kérelem minden körben vár).

**A döntés (Csaba: „Igen, mindkettőt”):**
1. **KÜ1 — az ütközés minden próbálkozáskor új sorsolás.** Minden kérelem egy új véletlen jelet visz (`sors` — az üzenet VÉGÉN: a régi
   programú társnál a régi szöveg-összevetés marad, a döntés ott sem fordul meg). Ha MINDKÉT kérelemben van jel, a jelek döntenek (a kisebb
   megy elöl) — próbálkozásonként új pénzfeldobás; egyforma jelnél (gyakorlatilag soha) a régi szabály. Csak az új programok között hat;
   a régi programú telefonnal a 2. pont oldja fel.
2. **KÜ2 — a gyors követés.** Ha egy munkában a kérelmünk ütközött és vár, ha a belépő igazolása után a belépését kérem, ha a meghívó
   rekeszében a belépő jelentkezett, vagy ha a meghívást aláírtam (a belépőnek el kell vinni): pár másodperc múlva (`KOINO_KOVETES_KESES`,
   alap 3 mp) a kapu újra rákopog — nem vár a következő körre. ⭐ Az ütközésnél ez a régi programú társ mellett is feloldja az elakadást:
   aki épp kért, ugyanattól a társtól két percig nem kér újra (`KERELEM_UJRAPROBA` — a régi programban is), így a követésben a mi
   kérelmünk ütközés nélkül megy le. Korlát (9. szabály): egy társra ötperces ablakonként legfeljebb 3 követés; a kör menete alatt nincs
   külön kopogás (a kör úgyis eléri). ⚠️ Kimondott határ: ha a két készülék nem egy hálózaton van, a követés csak akkor ér célba, ha a
   rés még nyitva van (a NAT a kör után még egy ideig tartja); különben marad a következő kör.

⚠️ **A mag nem változik** (`vonal.js` és a `koino.js` nincs a számítás magjában). A kézikönyv (a (b) úton): ha egy ⓘ a beléptetés
idejéről beszél, az igazodik. Próba: a vonal (a jel minden küldéskor új, a két jeles kérelemnél a jel dönt — mindkét oldal ugyanúgy —,
a régi alakú társnál a régi szabály) és a parancssor (a beragadó ütközés két őrjárattal, ugyanazzal a kör-ütemmel; rontással).

✅ **MEGÉPÍTVE (2026-12-15 hajnal — Csaba: „Igen, mindkettőt”):** ⭐ **A terep pontos oka (mérve, a próba közben):** a telefon (a belépő)
minden körben egy olyan kérelemmel nyitott, amit a laptop nem szolgálhat ki, amíg a telefon nem tag (a lapja a gyökér fejléceit kérte —
a naplóban: *„kérelem — nem szolgáltam ki (zárt koino, nem tag)”*), és a régi szabály betűrendben döntött: a „fejlecek” mindig megelőzte
a laptop „szelet”-ét (a belépés elkérését). Ugyanez a belépő minden körben újra kérte (a két perc az öt perces körön belül lejár) — tehát
nem lassúság volt, hanem végtelen várakozás. `js/csere/vonal.js`: `kerelemSorsa` (ÚJ — 9 véletlen bájt, base64url; a próbák rögzíthetik:
`beallitas.sors`, a `KOINO_SORS`-ból), a szelet- és a többi kérelem a sorsát az üzenet VÉGÉN viszi, `utkozesDontese` (ÚJ, kiemelve a
`kerelemUtkozes`-ből: ha mindkét kérelemben van sors, az dönt; különben a régi szöveg-összevetés — a régi programú társ ugyanezt számolja);
`js/csere/udpVonal.js`: a szelet-kérés a sorsot is továbbadja. `koino.js`: a KÜ2 — `kovetesKerese` / `kovetesFuttatasa` (a gyárban, a belépő
útja előtt; a kopogó és a „kör menete fut” jel a modul szintjén, a folyamaté — a gyár törzse nincs behúzva, ⚠️ elsőre a gyárba került, és
az őrjárat nem látta: `kovetoKopogo is not defined` — mérve, javítva); a követés okai: a kérelmünk (vagy a sorozatunk) az ütközésben várt,
a belépő belépését kérem (a belépő útja), meghívtam (a belépő útja és egy sikeres szelet-kérés után — ⭐ a meghívás aláírása ott is azonnal:
eddig a kör háztartására várt), és a belépő jelentkezett a rekeszben; az őrjárat a kapuja kopogását adja (`KEZI_KOPOGAS_MS`), a kör menete
alatt a követés vár. `KOINO_SORS` az `azonossagBeallitasa`-ban (a próbáknak). Próba: `kerelemProba.js` +1 (a sors minden híváskor új, a
rögzített marad; két sorsos kérelemnél a sors dönt a szövegtől függetlenül, a két fél egyezik, 400 sorsolásban mindkét kimenet; a régi alakú
társnál a régi szabály; a VALÓDI vonalon a rögzített sors fordítja meg az ütközést, és az átengedő fél a nyertes üzenetében a sorsot az
utolsó mezőnek látja), a két régi ütközés-próba (a szelet-kérő, a sorozat) és az M5 rögzített sorssal (a sorrendjük eddig a betűrendből
jött); `parancssorProba.js` +1 (a beragadó ütközés: két tag, 15 mp-es körök, B kiszolgálhatatlan kérelemmel nyit minden körben, A mindig
veszít — ⭐ mérve: a követés nélkül A kérelme 56 mp (közel négy kör) alatt sem ment le, kétszer; vele az ütközés után 4 mp-cel, kétszer).
⚠️ Mérve a próba közben: (a) a terep útja (a meghívó a rekeszből kopog rá a belépőre) egy próba-környezetben csere-úton is lement — a belépő
ott a meghívót maga is elérte; a beragadást a kiszolgálhatatlan kérelem okozza, a próba ezt méri; (b) az őrjárat ELSŐ köre az induláskor
fut (nem az órához igazítva), és egy ütközés után a következő, már igazított kör néha két másodpercen belül jött — a próba ezért az első
körök után veszi fel a kérelmeket. 4 rontás (a sors nem dönt; a sors az üzenet elején; a sors kimarad; a követés kimarad) — mind a várt
helyen bukik. ⭐ **És a kézi kérés** (mérve a teljes parancssor-próbán: három próba — a családi keret, a felkérés, a kérdés közvetlenül —
a változás nélkül 4/4 zöld, vele ingadozott): egy kézi parancs kérése (`kerelem`, `hozd`, `kereso`, `koinon felker`, a kérdés) a figyelő
társ saját függő kérelmével ütközhet, és a sors óta ez pénzfeldobás lett — a vesztes kézi parancs „Senki nem szolgálta ki”-t mondott.
`keziKeresKopogasa` (`koino.js`, a gyárban — a parancsok a nevén kapják): ütközés után azonnal újra kopog (legfeljebb kétszer; a társ az imént
kért, két percig nem kér újra). A családi keret próbája rögzített sorssal (a kézi kérés MINDIG veszít): ismétléssel 3/3 zöld, nélküle 3/3
bukik. ⚠️ Lelet a munka közben: a `koinoPeldany` gyár törzse nincs behúzva — ami a gyárban születik, azt a parancsok csak a gyár
visszaadott nevei közül látják (`keziKeresKopogasa is not defined` — mérve, javítva). A mag nem változott. A kézikönyvben nincs bejegyzés,
ami a beléptetés idejéről szólna — nincs átvezetendő szöveg.

### D142. A KIPRÓBÁLÁS APRÓSÁGAI: „AZ I BETŰ ÉS A GOMB EGYBE ESIK” — AZ ⓘ HELYE, A NÉZET JELE, A KÖR ÜTEME, A TELEFON GOMBJA (2026-12-15)

*Csaba (2026-12-15, a koino-csíra kipróbálása után — a telefon beléptetése most egyből sikerült):*
*„néhány helyen, a i betü, és a gomb, egybe esik, és ha úgy koppíntok, akkor az i betüt érzékeli. ez telefonon, és laptopon is így van.”
— „az új gondolat létrhozásánál biztosan.” — „a létrehozás gombot nézd.”* · *„a telefonon, nem hozott, létre ikont.”* · *„az értesítés
működik. az ikon is tudja mutatni, azt a piros számot, ha értesítés jön?”* · *„a telefon, még mindig percenként cserél, a laptop, meg 5
percenként.”* · *„a nézet-nek új ikon kell, mert ugyan az, mint a gondolat típus, és azt nem szeretném.”* · *„a struktúra nézet, kimaradt a
nézetek menü pontból ez szándékos?”* (A név az alsó sávban: becenév híján a kulcs — *„maradjon így.”*)

**A leletek (mérve):**
- **Az ⓘ a gombban.** Egy gombra szánt ⓘ a gomb BELSEJÉBE került (\`koinoMagyarazat.js\` \`vegere\` — 127 hely gomb vagy címke): a „Létrehozás”
  gomb jobb fele az ⓘ volt (sötétzöld a sötétzöldön), az oda eső kattintás a magyarázatot nyitotta. Telefonon (375 képpont) az új gondolat
  ablakában 12 ⓘ állt 3–12 képpontra egy mezőtől vagy gombtól — a böngésző a pontatlan koppintást a legközelebbi koppintható elemhez
  igazítja.
- **A kör üteme:** a telefon indítója (\`termux/indit.sh\`) 1 perces őrjáratot indít; a laptopon a felület indította az őrjáratokat, 5
  perccel (\`koino.js\` — a futó nélkül az alap 5). Két alapérték, két ütem.
- **A telefon ikonja:** a Termux-os telepítő ikont nem tett (a \`koino\` parancsot igen). A lap jelszava indításonként új — egy böngészős
  kezdőképernyő-ikon a következő indítás után már nem jutna be; az ikonnak a koinot is el kell indítania (mint Windowson).
- **A piros szám:** a telefonon az értesítést a Termux küldi (\`termux-notification\`) — a jelvény (pötty vagy szám) a Termux ikonján jelenik
  meg, ha a kezdőképernyő ezt tudja és be van kapcsolva; a koino saját ikonján saját szám csak egy saját Android-alkalmazással volna.
- **A struktúra:** szándékos — a D135 5. pontja (*„a keresés és a struktúra szerszám marad (a pakliba ugranak egy kártyára)”*).

**A döntés (Csaba, 2026-12-15):**
1. ✅ **Az ⓘ nem kerül akciógombba** (hiba — javítva): egy gomb (gomb, link, gomb-szerepű elem) ⓘ-je a gomb UTÁN áll, kis távolsággal; a
   rejtett gomb ⓘ-je nem látszik. Kivétel (az ⓘ a gombon belül marad, a széles sor jobb szélén vagy a sarokban): a menük sorai, a listák
   kattintható sorai (az értesítések, a tudatpontok), a javaslat-típus csempéi (a sarokban), a struktúra és a síkidom vezérlő-gombjai (a
   sarokban). A mezők fölötti címkék és a mezők között hely (telefonon és laptopon is legalább 10 képpont az új gondolat ablakában).
2. ✅ **A nézet jele 👁️** (*„👁️ Szem”*) — a gondolattípus 🧩-je marad: a menü (Nézetek…, Új nézet…), a nézet ablakai, a kártya jele és
   „👁️ Kód” füle, a parancs kiírásai és a kézikönyv nézet-bejegyzései.
3. ✅ **Az őrjárat köre mindenhol 5 perc** (*„5 perc mindenhol”*): a két indító alapértéke 5 (\`KOINO_KOR\` továbbra is felülírja) — a
   beléptetést a D141 gyors követése nem lassítja.
4. ✅ **A telefon gombja a Termux:Widget-tel** (*„Termux:Widget-tel”*): a telepítő a \`~/.shortcuts/koino\` parancsfájlt írja (megnyitja a
   futó koino lapját, vagy ha nem fut, elindítja); a kezdőképernyőre a Termux widgetje teszi (a Google Play-es Termuxban beépítve — a
   kiadási jegyzete szerint; ⚠️ a telefonon még nem próbáltuk). A törlés (\`eltavolitas\`) csak a miénket viszi (a második sora nevezi meg
   a programot). ⚠️ **Javítva (12-15 este, Csaba: *„a telefonon, nem jött létre az ikon”*):** a telepítő útmutatása téves volt — a
   Widgetek között a Termux alatt nem „koino” áll, hanem „Widget” (a parancsfájlok listája) és „Shortcut” (egy ikon); a „Shortcut”
   letételekor nyílik a lista, abból a „koino” (a Play-es Termux forrása szerint). Az ikon a Termux általános parancsikonja, „koino”
   felirattal (saját képet ez a változat nem tud).
5. **A struktúra szerszám marad** (*„Maradjon szerszám”*); **a piros szám** nem a koinon múlik (fent).

⚠️ A mag nem változik. A kézikönyv ((b) út): a nézetek bejegyzéseinek jele (12 helyen), \`kezikonyv/also-sav/csere\` (ötpercenként, egy
ütemben) és \`kezikonyv/ter/menu/eltavolitas/egesz\` (a kezdőképernyő gombja).

✅ **MEGÉPÍTVE (2026-12-15 délután):** \`felulet/js/koinoMagyarazat.js\` (\`akciogombja\`, a \`GOMBON_BELUL\` kivételek; a gomb mögötti ⓘ a
\`--gomb-utan\` jellel) és a \`.css\`-e (a gomb mögötti ⓘ távolsága és rejtése, a csempe sarka, a címkék és a szakaszcím helye, a szerkesztő
ⓘ-je); a nézet jele (\`koinoNezet.js\`, \`koinoNezetKeret.js\`, \`foMenu.js\`, \`koinoMagyarazat.js\`, \`ReszletekModal.js\`, \`kartyaAdat.js\`,
\`koino.js\`, \`js/allapot/nezetKartya.js\`, \`nezetNyilatkozat.js\`, a kézikönyv); \`termux/indit.sh\`, \`windows/indit.ps1\` (\`KOR\` = 5);
\`termux/telepit.sh\` (a gomb), \`js/telepites/eltavolitas.js\` (a terv). Próba: \`magyarazatProba.js\` +1 (a valódi lapon, telefonon és
laptopon: a „Létrehozás” ⓘ-je a gomb után, akciógombban nincs ⓘ, minden ⓘ legalább 10 képpontra — 2 rontás); \`eltavolitasProba.js\` (a
gomb csak ha a miénk — rontás); a \`telepitesProba.js\` ⓘ-keresői „az elemben vagy közvetlenül utána” (16 hely), a letiltott „Új meghívó”
ⓘ-je előbb a nézetbe görgetve (a gomb alá került — a fej nélküli ablakon kívül esett).

### D143. A FA-NYELV: „A SZÜLŐ GYERMEK KIFEJEZÉS, A FA STRUKTÚRÁBAN, NEM TETSZIK” — TŐ, HAJTÁS, SZOMSZÉD, SARJ, ERDŐ (2026-12-15/17)

*Csaba (2026-12-15): „nem igazán tetszik az, hogy két féle hasonlatot, használunk, ugyan arra. a szülő gyermek kifejezés, a fa
struktúrában, nem tetszik. nem tudunk kitalálni olyan szavakat, amik, maradnak a fa, erdő hasonlatoknál?”* — a javaslatra: *„Igen, ezekkel”*.

**A helyzet (mérve):** két fánk van, és mindkettőben keveredett a fa- és a család-nyelv. A **gondolatok fája** fa-szavakkal (gyökér, ág,
levél, ágazati pont) és család-szavakkal (szülő, gyerek, testvér, felmenő, ős, leszármazott) — a pakli közben valódi fának áll: a gyökér
legalul, a levél legfelül (`Pakli.js`). A **koinók fája** (a koino-verziók, D132) csak család-szavakkal: szülő koino, gyermek-koino,
családfa, koino-család. A leltár: a kézikönyvben 103 mondat, a felületen ~95 szöveg, a parancssorban 70 kiírás.

**A döntés — a szavak (Csaba, 2026-12-15: „Igen, ezekkel”):** a „tő” mindkét fában ugyanazt jelenti: amiből valami kinőtt.
- *A gondolatok fája:* **szülő → tő** („a gondolat töve”; az áthelyezés „új tő”; az egyesítés „közös tő” — a magyar „egy tőről fakad”);
  **gyerek → hajtás** (az értesítés: „új hajtás”); **testvér → szomszéd hajtás**, röviden szomszéd (a pakli jelzője „‹ 3 szomszéd” — a
  „társ” foglalt: a készülékek); **felmenők, ősök → a tövei** (egészen a gyökérig); **leszármazottak → az ága** (ez már így volt).
- *A koinók:* **gyermek koino → koino-sarj** (az erdészetben a sarj a fa tövéből nő ki, és önálló fa lesz, a régi mellette él tovább —
  mint a koino-verzió); **szülő koino → a sarj töve**; **család, családfa, koino-család → erdő** (a Részletek „Az erdő” szakasza, az
  őrjárat erdőnként egy). A hajtás ugyanazon a fán marad (a gondolat ugyanabban a koinoban), a sarj új fa lesz (új koino).

**Ami NEM változik:**
- **A program belső nevei** (`szulo`, `gyerek`, `gyermek`, `TestverJelzo`, a kézikönyv bejegyzéseinek neve — `…/uj-szulo`,
  `…/fogalom/gyermek-koino`): a `szulo` mező a számítás magjának eseményeiben is áll (`ketReteg.js`), az átnevezés a mag nevét
  változtatná, és a mostani koinók nem értenék egymást.
- **A mag 39 üzenete** (például „a megnevezett szülő nem létezik”, „zárt szülőnek csak zárt gyermeke lehet”): a mag minden bájtja a mag
  nevébe számít — egy szó cseréje is új magot adna (és a frissítéshez koino-sarj kellene). ⏸️ A következő mag-változással mennek.
- **A protokoll ellenőrző üzenetei** (`kerelem.js` „hibás gyerekszám”, `osszPont.js`, `kezikonyv.js`) — csak a naplóban látszanak.
- A megjegyzések és a naplósorok; a dokumentáció korábbi szövegei és Csaba idézetei.
- ⏸️ **Nyitott:** a koino „születése” is a család-nyelvhez tartozik (fa-nyelven „sarjad”, „kikel”) — Csaba még nem döntött; addig marad.

✅ **MEGÉPÍTVE (2026-12-17):** a kézikönyv ((b) út) 119 helyen, és egy új fogalom: `kezikonyv/fogalom/to-es-hajtas` („tő és hajtás”, a
gondolat fogalma után — 316 bejegyzés); a „gyermek-koino” fogalom címe „koino-sarj és erdő”, a szövege az erdészeti hasonlattal. A
felület, a parancssor és a nem-mag `js/` 157 helyen (23 fájl): a menüpont „🧬 Új koino-sarj (koino-verzió)…”, az ablak „🌿 Bekapcsolódás
egy koino-sarjba”, a Részletekben „↑ a töve, ↓ a sarjai”, a szerkesztési javaslat „Új tő” mezője, a „Tövek kitöltése” gomb, a pakli
„+N szomszéd” jelzője, a fejléc „N szomszéd”, az értesítési beállítás „Új hajtás”. ⭐ Közben javítva: a kézikönyv „Hierarchikus” rendezése
fordítva írta le a paklit („fölötte a felmenői”) — a gyökér legalul áll. A mag nem változott (`Y6w6HqDJ…`). Próba: a régi szövegeket váró elvárások átírva (kezikonyv, magyarazat, koinonDarab, parancssor, telepites); a kapu „szándékosan más” listáján a három átírt örökölt fájl (`Kartya.js`, `TudatpontModal.js`, `TestverJelzo.js`), a „nem vak” próba mintája a `Pakli.js`. Lefutott, mind zöld: kezikonyv 15, magyarazat 7, kapu 39, pakli 103, koinoVerzio 19, bekapcsolodas 24, koinonDarab 29, ertesites 11, nezet 14, ter 19, meghivo 17, felderites 6, kereses 6, tabla 7, tarsak 57, eltavolitas 11, telepites 42, parancssor 211 (a ④d3 kopogtató-vihar egyszer a véletlen elosztás miatt bukott — az előfeltétele nem állt elő —, egyedül zöld). A teljes sor nem futott (Csaba élő koinója fut).

#### D143 ② — A BELSŐ NEVEK ÉS A MAG IS (Csaba, 2026-12-17)

*Csaba (2026-12-17, a D143 ① „Ami marad, és miért” listájára — a belső nevek, a mag 39 üzenete, a hálózati ellenőrző üzenetek):*
*„ezeket is át kell nevezni. a következetesség, érthetőség, fontosabb, mint az hogy ne keljen új koino-t kezdeni. még bőven a fejlesztési
fázisban vagyunk. az igaz, hogy már a teszt koino is alkalmas arra, hogy valaki a meghívottak közűl saját koino-t terjeszt, de ez nem
zavar. ezt írd be”*

**A döntés:** a fa-nyelv a program BELSEJÉRE is vonatkozik — a mag eseményeinek mezőire, a mag üzeneteire, minden azonosítóra (változó,
függvény, fájl, CSS-osztály, API-mező, a kézikönyv bejegyzéseinek neve, a koino-adat fájlnevei), a protokoll üzeneteire és a
megjegyzésekre. ⭐ **Az elv:** a fejlesztési fázisban a következetesség és az érthetőség előbbre való, mint a meglévő koinók
folytathatósága — egy mag-változás miatti újrakezdés nem akadály (a teszt koinókra nem kell vigyázni — 2026-12-06).

**A következmény (kimondva):** a mag eseményeinek mezői átneveződnek (`szulo`, `gyermek`, `szuloTagsag`, `szuloProfil`, `testverek`) →
**új mag-név**, és az új program a régi alakú eseményeket nem olvassa: a mostani teszt koinók az új programmal NEM folytathatók —
**újrakezdés** (mint 2026-12-16-án). Egy meghívott a régi programmal a régi koinót tovább viheti, és abból saját koinót is terjeszthet —
*„ez nem zavar”*.

**A kör (mérve, 2026-12-17):** 185 fájl; ~4600 azonosító (272 különböző — a leggyakoribbak `szulo` 861, `gyermek` 448, `gyerek` 408,
`gyerekek` 228, `szuloId` 160, `testverek` 95) és ~4200 szó-előfordulás (a megjegyzésekkel). Ebből a mag 18 fájlja (449 azonosító, 431
szó), a program 37 (1082 / 956), a felület 72 (1192 / 1080 — sok örökölt fájl: a „bájtra a prototípusé” elv ezeknél megszűnik), a
próbák 58 (1922 / 1734).

**A lépések (a sorrend — a mag CSAK EGYSZER változzon):**
1. **A névjegyzék** — minden szó végleges alakja és azonosítója egy táblában, ELŐBB, mint a kód (a jelölt: tő → `tove` („töve”), hajtás →
   `hajtas`, szomszéd → `szomszed`, a tövei → `tovek`, az ága → `ag…`, koino-sarj → `sarj`, erdő → `erdo`; a DHT „szülő-kosár” is fa-szó
   lesz). ✅ **A „születés” → „létrejötte”** (Csaba, 2026-12-17, a három lehetőség közül — „létrejötte”, „kihajtás”, maradjon —: *„„létrejötte”
   (Ajánlott)”*): semleges szó, mindenre illik (a sarj létrejötte, a kártya a töve után jött létre, az azonosság létrejötte) — a magban is
   (`szuletes` → `letrejotte`), ugyanebben a mag-változásban. ⭐ **Az elv:** ahol a fa-szó erőltetett, semleges szó áll (se család, se
   kényszeredett fa) — így a DHT „szülő-kosara” a „tágabb kosár” (ahogy a D143 ① már kiírja).
2. **A mag** — a mezők, az üzenetek, az azonosítók és a megjegyzések → új mag-név; a mag próbái.
3. **A program** — `koino.js`, a nem-mag `js/`, az API mezői (`szuloId` …), a protokoll üzenetei, a koino-adat fájlnevei
   (`kotesek/<család>.json`), a kézikönyv bejegyzéseinek neve.
4. **A felület** — az örökölt fájlok is (`TestverJelzo.js` → `SzomszedJelzo.js`, a `testver-jelzo` CSS-osztály …).
5. **A próbák és a teljes sor** (közös réteg változik — Csaba élő koinói közben nem futhatnak).
6. **A dokumentáció** — a CLAUDE.md és az élő leírások; a korábbi D-szakaszok és az idézetek változatlanok (történet).
7. **Az újrakezdés** — a push után a teszt koinók elölről (a laptopon és a telefonon).

**A névjegyzék (1. lépés — ✅ Csaba jóváhagyta, 2026-12-17: *„Igen, kezdd”*):**

| régi szó | látható szó | azonosító (új) |
|---|---|---|
| szülő (gondolat, kategória) | tő, töve | `tove` — `adat.tove`, `toveId`, `toveTipus`, `toveNev`, `toveAdatok`, `toveModositva` |
| gyerek (gondolat) | hajtás | `hajtas`, `hajtasok`, `hajtasIdk`, `vanHajtasa`, `hajtasszam`, `osszesHajtasPont`; az értesítés-típus `ujHajtas` |
| testvér | szomszéd (hajtás) | `szomszed`, `szomszedok`, `SzomszedJelzo` (a fájl is), a CSS `szomszed-jelzo` |
| felmenők, ősök | a tövei | `tovek` (`felmenok`, `osok` → `tovek` — ⚠️ a `tulajdonosok`, `birtokosok`, `ismerosok` NEM) |
| leszármazottak | az ága | `agbeli` (a számuk), `agbeliHiany` |
| unoka (csak a próbákban) | a hajtás hajtása | `hajtasHajtasa` |
| gyermek koino | koino-sarj | `sarj`, `sarjak`, `sarjbeli`, `sarjLetrejotte` (az esemény mezője: `adat.sarj`) |
| szülő koino | a sarj töve | `tove` (ugyanaz), `toveTagsag`, `toveProfil`, `toveLetrejotte` |
| család, családfa, koino-család | erdő | `erdo`, `erdoFo`, `erdoPeldanyok`; a koino-adat `kotesek/<erdő>.json` |
| szülő-kosár, nagyszülő-kosár (DHT) | a tágabb kosár, a két tágabb kosár | `tagabb`, `tagabbKosar`, `ketTagabb` |
| születés, született, születik | létrejötte, létrejött, létrejön | `letrejotte` (a mag mezője is), `koinoLetrejotteE`, `letrejottAlakiHibaja` … |
| örökölt (beállítás, tagság, kosár, szabály) | átvett, hozott („a tövétől kapja”) | `atvett`, `atvettEllenorzese` |

⚠️ A gépi csere csapdái (a 2026-11-21-i „koinó → koino” csere tanulsága): a szó-részletek (`osok` a `tulajdonosok`-ban, `gyerek` a `gyereksz…`-ban),
Csaba idézetei, a korábbi D-szakaszok és a más értelmű előfordulások — ezért fájlonként, a mag próbáival lépésenként.

**✅ A 2–6. lépés KÉSZ (2026-12-17 este — Csaba: *„Igen, kezdd”*):** a mag, a program, a felület és a próbák **egy gépi menetben** —
így a mag csak EGYSZER változott.
- **Az eszköz** (a scratchpadban, nem a tárban): egy szeletelő (kód / megjegyzés / szöveg / regex), a kódban az azonosítók részenként
  (`szuloTagsagaEpitese` → `toveTagsagaEpitese`, `KOINO_SZULETES_KULCS` → `KOINO_LETREJOTTE_KULCS`), a szövegben a magyar szóalakok
  ragozva (≈560 alak — `szülőjéhez` → `tövéhez`, `gyerekeit` → `hajtásait`, `családjába` → `erdejébe`), a névelő igazítva (a/az), az
  igekötős igék tagadásban, „csak” és kérdőszó után, „itt / ott / akkor” mögött szétválva („nem jön létre”, „itt jön létre”), és
  ⛔ Csaba idézetei (a „…” egy „Csaba” után) változatlanul. A DHT-részeken (a kosarak fáján) a „szülő” → **tágabb kosár**, a
  „nagyszülő” → **kettővel tágabb kosár**, a gyerek-kosár → **szűkebb kosár**.
- **A kör:** 255 fájl, ≈9900 csere (a mag 23 fájlja ≈1440, a program 58 ≈2480, a felület 79 ≈2010, a próbák 95 ≈4000); négy fájl
  átnevezve: `TestverJelzo.js` → `SzomszedJelzo.js`, `testverJelzo.css` → `szomszedJelzo.css`, `testverRendezes.js` →
  `szomszedRendezes.js`, `csaladCsereMeres.js` → `erdoCsereMeres.js`. A kézikönyv bejegyzés-nevei is (`kezikonyv/fogalom/koino-sarj`,
  `…/tudatpont-modositas/tovek`, `…/uj-hajtas`, `…/vissza-az-atvettre`, `…/reszletek/erdo`, `…/athelyezes/tove`, `…/csomag/uj-tove`).
- **A névjegyzéken túl** (ugyanebben a menetben, a „minden család-szó” elv szerint): **ős** → tő (`osok` → `tovek`, `oslanc` →
  `tolanc`); **árva** a fában → **tő nélküli** (`toNelkuli`), másutt (gazdátlan író, bejegyzés, pont) → **gazdátlan**; **örökös** (a
  kizárt készülék láncát folytató — D128) → **átvevő** (`atvevo` — a mag kizárás-mezője is); **öröklődik** → **átszáll**; **nemzedék**
  (a koino-lánc szintje) → **szint**, a szállítás-nemzedék (D124) → **változat**, a terjedés nemzedéke → **hullám**; **nagyszülő** (a
  fában) → „a tő töve”.
- **Kézzel** (ahol a gépi csere ütközött volna, vagy a bájt számít): `szuloje` → `tovetAdo` (az össz-pont minta-ellenőrzésének
  függvénye), a pakliban `toveEntitas` / `toEntitas`, a koino.js-ben `szulok` → `tovekTerkepe`, `koinoSzuletese()` →
  `koinoLetrejotteEsemenye()`; a rendezett mező-listák (a kulcsok ábécérendje) igazítva — a készülék-tanúsítvány
  (`…keszulek,letrejotte,nev,tipus`) és a kizárás egy koinoja (`atvevo,koino,vagas`).
- ⛔ **Az egyetlen szándékos maradék:** a hirdetőtábla erdő-rekeszének só-címkéje (`tabla.js` `ERDO_SO_CIMKE = '|csalad|'`) — rögzített
  protokoll-bájt, nem név: a D124 ⑤ szerint az 1-es tábla bájtra a régi (a `nyelvProba.js` a git-ből elővett régi programmal veti
  össze). Ha egyszer ez is menjen, az a tábla 2-es változata.
- A prototípusból átvett felület-fájlok közül 21 most szándékosan eltér (`kapuProba.js` `SZANDEKOSAN_MAS`); a „NEM VAK” minta a
  `HamburgerMenu.js` (bájtra a prototípusé).
- **Az új mag-név:** `AfDe6QnedJRuOYZZvuMD6TQUzNbx3NzC6mVo-YlVmC0` (a régi: `Y6w6HqDJVSpR9o-7H-xVl7P2GQ4fWEOh_BgP5IvTC-Q`) — a mostani teszt koinók az új programmal nem
  folytathatók.
- **A dokumentáció:** a CLAUDE.md jelen-idejű részei (a futtatás és az architektúra) átírva; a korábbi D-szakaszok, az átvizsgálások,
  a naplók és a dátumos leírások (`alappillerek.md`, `gepezet.md`, `folyamatabra.md` …) történetként változatlanok — bennük a régi
  nevek a régi kódra utalnak. Csaba idézetei mindenütt szó szerint.
- **A próbák:** csoportonként (2026-12-17/18 éjjel; Csaba két élő folyamata mellett): alap 166, állapot 416, fa 59, fájl 90, csere 524
  (+2 ismert), parancssor 292, felület 176 — az 1723-ból 4 bukás, mind megfejtve: a `koino … tove=` paraméter levágása a régi
  `szulo=` hosszával (javítva — külön zöld), a nézet-leírás (`nezetFeluletLeirasa.md` — a gépi menet kihagyta, javítva — a `nezet`
  14/14), és a felület két böngészős lap-próbája (`magyarazat`: a „rángatozik” és a Részletes adatok) — ⚠️ ez a kettő a commit ELŐTTI
  változaton is ugyanígy bukik (külön munkakönyvtárban mérve), tehát nem a D143 ② okozza; külön vizsgálandó. A futás közben két
  eszköz-hiba is kibukott, és a menet tisztán újrafutott: a regex-határoló és a mondatvégi pont kódnak látszott (`/… hajtasa/`), és a
  síkidom útja egy sablon-szövegben (`sikidom/hajtások?…`) ékezetet kapott.
- ⏭️ **7. Az újrakezdés** — a push után a teszt koinók elölről (a laptopon és a telefonon).

### D144. A MEGHÍVÁS ÉS A ROUTERFAJTÁK: „AZ EGYIK MEGHÍVÁS NEM SIKERŰLT” — MÉRÉS, KIMONDÁS, MEGOLDÁS (2026-12-17)

*Csaba (2026-12-17): „vóltam a barátaimnál, tegnap, és az egyik meghívás nem sikerűlt. 4 óra felé.”* — a lelet után a programbeli
megoldás tervére: *„Igen, tervezd meg”*; a kerülőútra: *„ez nem fontos, úgy is új koino-t kezdek hamarossan. koncentráljunk a
routerfajtákra.”*; a kérdésekre (RF1–RF3): *„mindet elfogadom”*.

**A lelet (a laptop őrjárat-naplója, 2026-12-16 — `orjarat-koino-csira.log`):**
- A két meghívó (Lea, Éva) a laptopé, és a laptop otthon futott. Éva 15:35-től, Lea 15:40-től jelentkezett a meghívó rekeszében a barátok
  wifijéről (egy nyilvános cím: 94.21.217.191); a laptop ötpercenként kopogott rájuk, és a D141 követésével rögtön utána is — minden
  körben: „egyik rés sem nyílt meg”.
- **Lea 17:31-kor belépett** — amikor a telefonja másik hálózatra került (130.43.209.193): az első kopogásra, 88 ms alatt nyílt a rés, és
  18:45-ig minden körben újra (~1,5 mp-cel a kör eleje után — a fal órájához igazított kör működött).
- ❌ **Éva nem jutott be:** a laptop 2026-12-17 13:25-kor is kopogott rá (159 kör ugyanarra a címre, 94.21.217.191:65471).
- A laptop és a barátok hálózata között **egyszer sem** nyílt rés: este Lea, már tagként, a wifijükről többször kiírta az új címét a
  táblára (18:55-től — tehát futott és kört járt), de a laptop őt sem érte el.

**A routerfajták — mit csinál egy router egy kimenő UDP-csomaggal:**
1. **Kiosztás — milyen külső kaput ad.** *Cél-független:* egy belső foglalatnak egy külső kapu, bármelyik cél felé — amit a tükör lát,
   azt látja a társ is („könnyű”). *Cél-függő:* minden új célhoz (címhez, vagy cím+porthoz) új kapu — a tükör mást lát, mint amit a társ
   fog („szigorú”; a szakirodalomban szimmetrikus NAT). A cél-függő kapui jöhetnek sorban (+1, +2 …) vagy véletlenül — a sorban jövő
   kitalálható.
2. **Szűrés — kit enged be a kapun.** *Mindenkit* (cél-független szűrés); *csak attól a címtől, akinek írtunk*, bármelyik portjáról
   (cím-függő); *csak attól a cím:port-tól*, akinek írtunk (cím- és port-függő).
3. **A ráadások.** Megkérhető-e kapura (UPnP, NAT-PMP, PCP); áll-e mögötte egy második NAT a szolgáltatónál (szolgáltatói NAT — akkor a
   router megkérése nem elég: a router külső címe sem nyilvános); van-e globális IPv6 (ott nincs kiosztás, csak szűrés); átengedi-e a
   UDP-t egyáltalán (vendég- és céges hálók néha csak a webet engedik).

**Mi nyílik ma.** A koino mai útja: a két fél a fal órájához igazított körben (30. mérés) egyszerre kopog, másodpercenként; a beérkező
kopogásra a FORRÁS-portjára kopog vissza (`udpKapu.js` — a naplóban „ismeretlen kopogott be … visszakopogok”), és a más portról jött
HALLAK-ot is elfogadja (32. mérés).

| A két fél | Ma | Ami kellene |
|---|---|---|
| 1. mindkettő cél-független (bármilyen szűréssel) | ✔ | — |
| 2. az egyik cél-független és mindenkit beenged, a másik cél-függő | ✔ — a szigorú fél kopogása az új kapuján bejut, a könnyű fél oda kopog vissza | — |
| 3. az egyik cél-független és cím-függően szűr, a másik cél-függő | ✔, ha a kopogások átfednek — a könnyű fél kopogása megnyitja a szűrőjét a szigorú fél CÍMÉRE, és a szigorú fél következő kopogása bármely portról bejut | — |
| 4. az egyik cél-független, de cím- és port-függően szűr, a másik cél-függő | ✗ | kapukérés, port-találgatás vagy továbbító |
| 5. mindkettő cél-függő | ✗ | kapukérés valamelyik oldalon; sorban jövő kapuknál találgatás; különben továbbító |
| 6. valamelyik oldalon nincs (vagy csak részben van) UDP | ✗ | továbbító TCP-n (például a 443-as porton) |

Ha bármelyik fél routere kérésre kaput ad (és nincs mögötte szolgáltatói NAT), az a fél a 2. sor könnyű fele lesz → ✔. Ha mindkét félnek
van globális IPv6-ja, közvetlenül is mehetne — ⚠️ de a kapu ma csak IPv4-es (`udpKapu.js`: „IPv6-cím az IPv4-es kapun” — kihagyja).

**A mérés (2026-12-17, a laptopon — RFC 5780-as tükrökkel, amelyek másik címükről és portjukról is felelnek):**
- egy foglalatról a tükör mindkét címe és mindkét portja **ugyanazt** a külső kaput látta → kiosztás: **cél-független**;
- a válasz akkor is bejött, amikor a tükör a **másik IP-címéről** küldte (stun.1und1.de, stun.sipy.cz, stun.easybell.de — három külön
  szolgáltató) → szűrés: **mindenkit beenged**.
- ⇒ **A laptop routere a legbarátságosabb fajta** (a szakirodalomban „full cone”): vele a táblázat 1–3. sora nyílik — egy szigorú,
  cél-függő routerrel is.
- ⚠️ A Google tükre nem tud másik címről felelni (a fajtát nem méri); a stun.stunprotocol.org már nincs — a mérés több tükörre támaszkodjon.

**A helyesbített feltevés — ⛔ a délelőtti „szigorú (szimmetrikus) NAT” egyedül nem magyarázza:**
- Ha a laptop mindenkit beenged, akkor a barátok bármelyik készülékéről jött kopogás bejutott volna a laptop koinójához, és az kiírja
  („ismeretlen kopogott be …” vagy „rés nyílt”). A naplóban 2026-12-15 22:23 óta (3442 sor) a barátok címéről **egy ilyen sor sincs** —
  sem Évától (jelentkező, ~22 órán át), sem Leától (este tagként).
- Leától a mobilnetről ugyanez **minden körben bejött**; a meghívóban a laptop címe jó volt (a meghívókban a …164:26097 áll, és a laptop
  köre ma is ezt méri — `csere.json` `kor.kulso`).
- ⇒ **A barátok hálózatából a koino kopogásai a laptop felé nem jutottak ki** — vagy a készülékek nem küldték —, miközben a tükör (Google,
  19302) és a DHT (a rekesz írása) működött. Ez a 6. sorhoz (a UDP részleges szűrése) vagy egy programbeli okhoz áll közel, nem a szigorú
  NAT-hoz. Ami eldönti: a barátok egyik készülékének naplója („N címre kopogtam”) vagy egy kopogás-próba ott (①).

**Amit a program ma NEM tud:**
- nem méri a hálózata fajtáját — egy tükröt kérdez, egy porttal;
- nem mondja ki: a laptop naplója írja („kopogok rá”), de a lapon sem a meghívó, sem a belépő nem látja, hogy a belépés elakadt;
- a routert nem kéri meg magától kapura (UPnP, NAT-PMP, PCP — csak a kézi `kapu` parancsban, IPv6-ra: `kapunyitas.js`);
- a kapu csak IPv4-es; port-találgatás és továbbító nincs.
- ✅ Amit tud (és a terv délelőtt tévesen új útnak írt — „válasz a beérkező kopogás portjára”): a beérkező kopogásra a forrás-portjára
  kopog vissza, és a kör a fal órájához igazodik — ezért nyílik ma a táblázat 2. és 3. sora.

**A lépések:**

① **Mérés — minden készülék megméri a saját hálózatát:**
- *kiosztás:* a kapu foglalatáról legalább két RFC 5780-as tükör (más-más szolgáltató), mindegyiknek mindkét címe — ugyanaz a kapu →
  cél-független, más → cél-függő; több próbából az is, hogy a kapuk sorban vagy véletlenül jönnek;
- *szűrés:* a tükör a másik címéről, illetve a másik portjáról felel — bejön-e;
- *ráadások:* megkérhető-e a router (UPnP, NAT-PMP, PCP — IPv4-en is), és a router külső címe egyezik-e a tükör látta címmel (ha nem:
  szolgáltatói NAT); van-e globális IPv6; ha egy tükör sem felel: „ez a háló a UDP-t nem engedi”;
- az eredmény a naplóban (indításkor és hálózatváltáskor egy sor), a lapon (RF2 (A)), és egy rövid jel a rekeszben és a táblán (a fajta)
  — a másik fél ebből tudja, melyik utat próbálja;
- ⭐ **a kopogás-próba** (a terepen): a készülék egy percig kopog egy ismert társra, és a társ naplója megmutatja, bejött-e — a barátoknál
  ez dönti el a 6. sort.

② **Kimondás — a belépő és a meghívó is tudja, mi történik:**
- a belépő lapján, 3 sikertelen kör után (RF1 (A), ~15 perc): „A meghívód gépe ezen a hálózaton nem ér el.” — és amit az ① mért (például
  „ez a háló nem engedi ki a kopogásaidat”), és amit tehet;
- a meghívó lapján (Meghívóim, a meghívó sorában): például „Éva 2 órája jelentkezik, de a gépét nem érem el”.

③ **Megoldás — soronként, a terepi mérés után:**
- (A) **kapukérés** (RF3 (A): alapból, a Beállításokban kikapcsolható): a koino magától kaput kér a routertől (UPnP, NAT-PMP, PCP; IPv4-en
  is), és a kapott külső címet hirdeti — a 4. és 5. sorra, ha az egyik router enged, és nincs mögötte szolgáltatói NAT. A tagoknak is
  segít. Kockázat: egy nyitott kapu a routeren — a koino úgyis csak aláírt, ellenőrzött üzenetre válaszol, és a kérés lejár, ha leáll.
- (B) **IPv6-os kapu:** ha mindkét félnek van globális IPv6-ja, a kapu azon is kopogjon (ma kihagyja).
- (C) **port-találgatás** (a 4. sorra): a szigorú fél sok foglalatról kopog, a könnyű fél sok portra — 256 foglalat és ~1000 próba ~98%
  eséllyel talál; sorban jövő kapuknál a következő néhány elég. Zajos: az M3 zaj-szűrése és a routerek árasztás-védelme büntetheti.
- (D) **továbbító a tagok közül** (az 5. és 6. sorra): egy tag, akit mindkét fél elér, továbbítja a csomagokat — titkosítva, bele nem lát.
  A legnagyobb munka, és alapelvi kérdés is (egy zárt koino tagja a belépés idejére nem-tagnak továbbít) — külön D-ben.

**A döntések (Csaba, 2026-12-17: „mindet elfogadom”):** RF1 (A) — a lap 3 sikertelen kör (~15 perc) után szól a belépőnek; RF2 (A) — a
hálózat mérése a Részletes adatokban („A készülékem hálózata”), hétköznapi szavakkal; RF3 (A) — ha a router engedi, a koino alapból kér
kaput, a Beállításokban kikapcsolható.

**A sorrend:** ① és ② a D143 ② (a belső nevek és a mag) után — az szinte minden fájlt érint, közben ne nyúljunk ugyanazokhoz. ③ a terepi
mérés után (a barátok hálózatán — ez dönti el, melyik sor).

⚠️ A mag nem változik (hálózat és felület). A kézikönyv ((b) út) a ② szövegeivel és az ① lap-részével bővül.

## Technológia-radar (jelöltek a Fázis 2 rétegeihez — 2026-07-17)

*Csaba kérdésére (GunDB/OrbitDB) indított lista. Ezek NEM koino-versenytársak, hanem
lehetséges építőkövek — egyik sem ad identitást, konszenzust vagy kormányzást, csak
elosztott adat-alapot.*

- **GunDB** — valós idejű, elosztott gráf-adatbázis (JS, böngészőben is fut); a
  csomópontok azt replikálják, amire „figyelnek" → az „érdeklődés-vezérelt tárolás"
  elve feltűnően rokon a tudatpont-alapú tárolással (D3). CRDT-s végső konzisztencia,
  SEA kulcspár-alapú titkosítás. Gyengéi: lekérdezés, garanciák, a gyakorlatban
  relay-szerver-függés. → TARTALMI RÉTEG jelölt.
- **OrbitDB (IPFS/libp2p felett)** — append-only naplók (Merkle-CRDT), többféle
  adatbázis-típus; a „pinning" (kitűzés) szó szerint tárolási vállalás = a tudatpont
  tárolási-vállalás gondolata készen létezik benne. Gyengéi: érettség, teljesítmény,
  API-stabilitás. → TARTALMI RÉTEG jelölt.
- **Holochain** — ügynök-központú láncok (minden szereplőnek saját lánca + elosztott
  validálás) — a legközelebbi létező rokona az entitás-láncok ötletének (N8/N1).
- **libp2p** — a P2P hálózati alapréteg (kapcsolatok, felfedezés, NAT) — bármelyik
  fenti alatt ez van/lehet.
- **git** *(2026-08-25)* — nem adat-jelölt, hanem **működő precedens** és a KÓD-terjesztés
  jelöltje: gondolat-címzett objektum-DAG, natív merge, teljes replikáció, hash-ellenőrzött
  történet — mindez központi hatóság nélkül, világméretben bizonyítva. A D9 ellenőrzési
  fele gyakorlatilag kész technológia (a szerkesztési egyezmény megnevez egy commit-hasht). **Nem ad
  konszenzust, identitást és jogosultságot** — a nehéz felét nem. Részletes elemzés lentebb:
  „A git mint minta". ⚠️ A **GitHub** ≠ git: a GitHub a Microsoft tulajdona, arra
  kormányzást építeni a D12-t érvénytelenítené.
- FONTOS KORLÁT mindnél: végső (eventual) konzisztencia ≠ tartós mag — szavazás-
  véglegesség, egyezmény-örökség és duplikátum-védelem EGYIKBŐL SEM jön; a tartós mag
  (N1) és az identitás (N4) külön megoldás marad. Egyik sem bizonyított országos
  léptékben.

---

## A git mint minta — mit vehet át a koino, és mit NEM (2026-08-25)

*Csaba kérdésére: „a GitHub egy jól kidolgozott verziókezelő platform, és független is —
a koino tudna a rendszerére támaszkodni?" A válasz kétfelé válik.*

### Először a tévedés: a GitHub NEM független

A GitHub a **Microsoft** tulajdona (2018, 7,5 mrd USD). Egyetlen cég, egyetlen jogrend,
egyetlen felhasználási feltétel. Nem elméleti aggály: **2019-ben szankciós okokból
zárolta iráni, szíriai és krími fejlesztők fiókjait** — a hozzáférés egy cég döntésén és
egy állam politikáján múlik.

> Ha a koino kód-kormányzása a GitHubra épülne, a **D12** állítása — hogy nincs teteje —
> egyszerűen nem lenne igaz: **a Microsoft lenne a tető.**

**A `git` ezzel szemben senkié**: nyílt forrású (GPL-2.0), és **eleve elosztott** — nincs
benne központi szerver, minden klón teljes értékű, a teljes történettel. Az ítélet tehát:
**a gitre igen, a GitHubra nem.**

*(A 2026-08-25-i nyilvánossá tétel + AGPL ezt a függést a gyakorlatban már meg is
szüntette: bárki klónozhat, és minden klón teljes biztonsági mentés.)*

### Az érdemi átfedések

A git nem analógia, hanem **működő precedens**: bizonyítja, hogy elosztott,
hash-ellenőrzött, forkolható-egyesíthető adatmodell világméretben működik, központi
hatóság nélkül — évekkel a blokklánc divatja előtt.

| A koino igénye | Amit a git már megoldott | Miért fontos |
|---|---|---|
| **DAG entitás-láncokból** (N8) | a commit-történet pontosan egy DAG; a merge-commitnak több szülője van | az N8 „kutatási terep" — de a DAG-alakzat maga bizonyított |
| **Az egyesítés legyen natív** — lineáris láncban rémálom | a `merge` alapművelet | egybevág az N8 megállapításával |
| **Fork: a teljes történet lemásolódik, közös múlt + külön jövő** (D13) | szó szerint ez a `clone` + saját ág | a D13 nem újdonság a világban, csak a koinoban |
| **Hamisíthatatlan történet hash-ellenőrzéssel** (D9) | minden objektum a GONDOLATA lenyomatával azonosított — a múlt átírása minden leszármazott azonosítót megváltoztat | **gondolat-címzés = ingyen manipuláció-bizonyíték** |
| **TÉNY örök ↔ HATÁLY elavulhat** (D8) | a git szétválasztja a **megváltoztathatatlan objektum-DAG-ot** a **mozgatható mutatóktól** (branch/tag) | a D8-at magunktól találtuk ki — a git implementálja |
| **Tudatpont = tárolási vállalás, érdeklődés-vezérelt replikáció** (D3) | `partial clone`, `sparse checkout`, `shallow clone` — részleges másolat ismert kompromisszumokkal | a D3 „csak azt tárolom, ami érdekel" mérnökileg megoldott terep |
| **Csomópontok szinkronizálása** | a fetch-protokoll alkudozása („mim van / mi kell") a minimális átvitelről | P2P-ben ugyanez a probléma, kipróbált megoldással |
| **„Tényleg ez az e-ember tette?"** központi hatóság nélkül | aláírt commitok/tagek (GPG/SSH) | kriptográfiai szerzőség-bizonyíték precedense |

### Három konkrét fejlesztési nyom

**1. A D9 ellenőrzési fele gyakorlatilag kész technológia.** A D9 szerint a kliens az
elfogadott kód-egyezmény alapján, **hash-ellenőrzéssel** áll át. De a git-commit MAGA egy
hash. Vagyis: **a szerkesztési egyezmény megnevez egy commit-azonosítót; a kliens klónozza — bárhonnan
—, és ellenőrzi, hogy azt kapta.** Nem kell hozzá letöltő-szerver, sem GitHub; a git
peer-to-peer is működik.

**2. A KÖZÖS ŐS (merge base) — és a felismerés, hogy már meg is van.** A git nem egyszerűen
összefésül két ágat: megkeresi a **közös ősüket**, és ahhoz képest nézi, ki mit
változtatott (három-utas összefésülés). Ami csak az egyik oldalon változott, magától
átmegy; ami mindkettőn, azt ütközésként az ember elé teszi.

> A koino **különvált ágainak újraegyesítése** (a 6. döntés ígérete) pontosan ezzel a
> problémával fog szembenézni. És a **merge base már rögzítve van**: a
> `models/kulonvalasResz.js` `forrasJavaslatId` / `forrasEgyezmenyId` /
> `kulonvalasIdeje` hármasa **pontosan azt mondja meg, honnan indult a szétválás**.
> Ez akaratlanul készült el — de amikor az újraegyesítést tervezzük, ez lesz a horgony.

**3. A gondolat-címzés csökkentheti, mi kerül a láncra (D5/N1).** Ha egy entitás
azonosítója a gondolatának + előzményének lenyomata, akkor az entitás-lánc **önmagát
igazolja** — nem kell a lánc ahhoz, hogy bizonyítsuk, senki nem írta át a múltat. A lánc
szerepe így **horgonyzásra** szűkül (az N8 már ezt mondja: „az entitás-láncok időnként
bele-pecsételik az állapot-ujjlenyomatukat"). A git bizonyítja, hogy a horgony lehet
**ritka**.

### Ahol az átvitel NEM működik — ez a fontosabb fele

| A git NEM ad | Miért kritikus a koinonál |
|---|---|
| **Konszenzust** | a git SOHA nem dönti el, melyik ág az igazság — azt ember dönti el, kézzel. **A koino lényege épp a közös döntés.** A git a HORDOZÓT adja, a KORMÁNYZÁST soha. Aki azt mondja, „használjatok gitet", az a nehéz felét hagyta ki. |
| **Identitást** | a commit szerző-mezője szabad szöveg — bárki bárkinek kiadhatja magát (az aláírás segít, de a git nem tud „egy ember = egy fiók"-ról). A D1/N4 teljesen a git hatókörén kívül van. |
| **Jogosultságot** | a git nem ismer hozzáférés-vezérlést — **pontosan ezért létezik a GitHub üzletként**. A tudatpont-alapú jogosultság külön réteg marad. |
| **Jelentés-szintű összefésülést** | a git SOROKAT fésül össze. A koino **jelentést** egyesít: két gondolat egyesítése emberi ítélet, nem szöveg-diff. **A közös-ős GONDOLATA átvihető, az ALGORITMUS nem.** |
| **A koino DAG-ja gazdagabb** | a git-commit csak a saját előzményére mutat, egy repón belül. A koinoban egy esemény **két láncot köt össze** (cselekvő + entitás, N8) — ez inkább több-láncú főkönyv, mint git. |

### A SHA-1 csapda (mérve, 2026-08-25)

A koino repója **SHA-1** objektum-azonosítót használ (`git rev-parse
--show-object-format` → `sha1`, 40 hex karakter). A SHA-1 ütközés-ellenállását **2017-ben
feltörték**; a git tett ellene védelmet, és a hétköznapi használatban ez nem gond.

**De amint biztonsági garanciát építünk rá — márpedig a D9 pontosan az —, SHA-256 módú
git kell.** Ez létezik, külön be kell kapcsolni, és **nem visszamenőleg**. Nem most kell
megoldani; a D9 tervezésekor ez az első kérdés.

### Amire NE támaszkodjunk

A GitHub **kormányzási** felületére (pull request, issue, jogosultság, moderálás): ezek egy
cég fiókrendszerén és szabályzatán állnak. **A kód módosítására tett szerkesztési javaslat helye a koino
fája** — a GitHub legfeljebb a bájtokat szállítja. → új híd-feladat: **H8**.

---

**eIDAS 2.0 / EUDI-tárca helyzetkép (2026-07-17, webes kutatás — Csaba kérdésére:
„ha a kormány nemet mond, tudja-e a koino másképp biztosítani az egy ember = egy
regisztrációt?"):**
- **A válasz: IGEN — az EUDI-út nem függ egyetlen kormány jóindulatától.** Az eIDAS
  2.0 rendelet szerint mind a 27 tagállam KÖTELES 2026 decemberéig EUDI-konform
  digitális személyazonossági tárcát adni a polgárainak — ez EU-jogi kötelezettség,
  nem szívesség. A tárca birtokosa úgy tud bizonyítani („valódi, egyedi személy
  vagyok"), hogy a személyes adatait nem adja át (szelektív felfedés, álnevesített
  azonosítás).
- A koinonak ehhez „relying party"-ként (igénybe vevő szolgáltatásként) kell
  regisztrálnia — ez szabály-alapú eljárás, és BÁRMELY tagállamban megtehető: egy
  máshol bejegyzett szolgáltatás is elfogadhatja a magyar polgárok tárcáit
  (a határon átnyúló elfogadás a keretrendszer lényege).
- **Magyar helyzet:** a DÁP (Digitális Állampolgárság Program) a magyar platform —
  ~2,5 millió letöltés (2025. szept.); az IdomSoft célja az eIDAS 2.0-konform,
  auditált magyar EUDI-tárca 2026 végére. FIGYELEM: Magyarország a régi (eIDAS 1.0)
  határon átnyúló hálózatba NEM notifikálta az eID-jét — a DÁP ma belföldi; az
  „átugrás" célpontja közvetlenül az eIDAS 2.0.
- **Kockázatok:** az EU-s rollout csúszik (2026 tavaszán a tagállamok kevesebb mint
  harmada állt készen; Németország 2027. január); a lefedettség csak a tárcát
  telepítőkre terjed ki; a magyar notifikáció/audit időzítése bizonytalan.
- **A koino háromutas identitás-stratégiája ezzel:** (1) bizalmi háló — mindig, alap;
  (2) EUDI-tárca relying party-ként — EU-polgárokra, kormány-független, mert EU-jog
  kényszeríti ki; (3) kormányi meghívó-kibocsátás — gyorsító, opcionális. Egyetlen
  kormány „nem"-je egyik utat sem zárja le.
- ~~CSABA NYITOTT KÉRDÉSE: sérti-e az EUDI a decentralizációt?~~ **LEZÁRVA
  (2026-07-17):** Csaba elfogadta — nem sérti, mert csak a regisztrációkor van rá
  szükség (belépési kapu, nem üzemi függőség). A bemutatóból az említés ettől még
  kimaradt (v2.2).
- **EUDI vs MEGHÍVÓ-RENDSZER — melyik legyen az alap? (2026-07-17, megvitatva):**
  Csaba kérdése: nem lenne-e jobb az EUDI, hogy már az 1. fázis is rá támaszkodhasson.
  **Verdikt: NEM „jobb" — más ütemű és más szerepű; nem helyette, hanem mellette.**
  (1) Az 1. fázis NEM épülhet rá: a tárcák még nem élnek (határidő 2026. dec., csúszik;
  magyar audit-cél év vége); relying party regisztrációhoz jogi személy + szerződések
  kellenek (Csaba ma magánszemély); a korai, decentralizáció-párti közösség egy része
  pont az állami-azonosítós egyetlen kaput kerülné. (2) A meghívó-rendszer NEM
  ideiglenes pótlék, hanem ÁLLANDÓ ALAPRÉTEG: emberi kapcsolatokon át épít közösséget,
  a tanúsítási gráf később önérték (elismerés/kinevezés erre épül), és globális
  (nem EU-s embereknek is út). (3) Amikor a tárca él (~2027) + van jogi kapacitás:
  MÁSODIK KAPU a meghívás mellé; a tárcás tagok erős tanúsítók a bizalmi hálóban —
  a két út erősíti egymást (a D1 pontosan ezt írta le).
  **ÚJ NYITOTT ALKÉRDÉS (N4-hez): hitelesítési szintek** — a két út egyediség-garanciája
  eltér; szavazásnál nem számíthat (egy e-ember egy hang), de a PÉNZ indulásánál (D11)
  eldöntendő, elég-e bármelyik út az osztalékhoz.
- **Korhatár-döntés (2026-07-17, Csaba):** NINCS regisztrációs korhatár — „nem
  szeretnék a kora miatt senkit sem kizárni" (a bemutatóban az „állampolgárainak"
  tudatos). Megvalósítási jegyzet: GDPR szerint 16 év alatt szülői hozzájárulási
  lépés kell — nem elvi akadály, csak plusz lépés a kiskorú útjában.
- Források: eideasy tagállami rollout-követő (2026. júl.), FinTechZone DÁP-cikkek,
  Euroastra-elemzés a magyar notifikáció hiányáról, kormany.hu.

---

## A FÁZIS 2 LÉPÉS-SORRENDJE (2026-08-25 — **átírva 2026-08-26 a D22 után**)

> ⚠️ **EZT A SORRENDET A D22 ÁTÍRTA.** Az eredeti terv a központi szerver **fokozatos
> feloldódására** épült, és az identitás-réteget „még központi szerverrel" építette volna
> meg. A D22 (P2P az első kiadástól) ezt a feltevést megszüntette. A régi A–F szakaszok
> **gondolata érvényes marad** — a dokumentum sok helyen hivatkozik rájuk —, de a
> **végrehajtási sorrendjük** és a keretük megváltozott. A leképezés minden szakasznál ott
> áll.

**Ami NEM változott: a függőségi sorrend.** Nincs konszenzus identitás nélkül (D17), nincs
pénz bizonyított identitás nélkül (D11), nincsenek aláírt események kulcsok nélkül.

**Ami változott: az indulási pont.** Nem a szerverből indulunk kifelé, hanem **a
készülékből**. A koino a saját gépeden kezd létezni, és onnan terjed — nem fordítva.

### A régi és az új sorrend leképezése

| Új | Szakasz | Régi megfelelő |
|---|---|---|
| **1** | A HELYI KOINO — egy készülék, hálózat nélkül | A (kulcs-rész) + C |
| **2** | A KAPCSOLAT — két készülék egymásra talál | D |
| **3** | A BIZALMI HÁLÓ — tanúsítás, most már terjeszthető | A (a többi) |
| **4** | A LÉPTÉK — Merkle-bizonyíték, kötegelés, szeletelés | B |
| **5** | KONSZENZUS | E |
| **6** | PÉNZ | F |

### Szakasz 0 — ✅ LEZÁRVA (2026-08-26)

A híd-feladatok legnagyobb része **elesett** a D22 (nincs központi kiadás) és a **D24**
(nincs adat-költöztetés, új regisztráció lesz) nyomán. Ami elkészült és érvényes marad:

- **H6 — adat-osztályozás** ✅ *(2026-08-26)*: 224 mező besorolva öt rétegbe
  (`mag` / `lanc` / `gondolat` / `szamitott` / `helyi`) + `szemelyes` jelölés.
  Termék: [`adat_osztalyozas.md`](adat_osztalyozas.md) — **nyelv- és
  architektúra-független**, ezért a P2P-fordulat után is teljes értékű.

**Amit a H6 az új sorrendnek ad:** megmondja, **mi kerül a készülékre** (`mag` + `lanc` +
`gondolat`), mi számolható újra (`szamitott` — nem kell tárolni, nem kell terjeszteni), és
mi nem hagyhatja el a készüléket (`helyi`). Ez a Szakasz 1 adatmodelljének kiindulása.

### Szakasz 1 — A HELYI KOINO *(egy készülék, hálózat nélkül)*

**A legfontosabb felismerés az új sorrendben: a koino működőképes EGYETLEN készüléken is.**
Hálózat nélkül, szerver nélkül — és ez nem játék-üzemmód, hanem a valódi alap.

- **Kulcspár a készüléken** (D15): a privát fele soha nem hagyja el; a kulcs **hitelesít,
  nem titkol**.
- **Minden művelet aláírt esemény**: gondolat-létrehozás, tudatpont-rendezés, érték
  javaslat, szavazat (a H6 `lanc` rétege).
- **Helyi tár**: az adat a készüléken él (a böngésző tárában), nem egy szerveren.
- **Az állapot determinisztikus számítás** az eseményekből (D17) — a `szamitott` réteg
  megszűnik tárolt adat lenni, és **függvénnyé válik**.
- **Örökség a prototípusból**: a domain-logika (küszöbök, medián, bizonyossági mutató,
  javaslat-életciklus) és a felület (kártyák, pakli, szövegszerkesztő).

| | |
|---|---|
| Mit tud a végén? | egy ember, egy készülék: teljes koino — gondolat, szerkesztési javaslat, szavazás, szerkesztési egyezmény, **aláírva** |
| Miért ELSŐ? | mert minden más ezen áll, és mert **egyedül is kipróbálható** — nem kell hozzá se hálózat, se másik ember |
| Kockázat | 🟠 ez a legnagyobb építés (az esemény-modell + a felület ráültetése), de **ismert terep**, és minden darabja kipróbálható |

### Szakasz 2 — A KAPCSOLAT *(két készülék)*

- **Felfedezés és átvitel**: hogyan talál egymásra két készülék (jelzőpont), és hogyan
  cserélnek eseményt (WebRTC / libp2p).
- **Összefésülés**: két készülék eseményhalmaza egyesül — a sorrend nem számít, mert az
  állapot számítás (D17).
- **Saját lánc-következetesség** ellenőrzése: a kettős szavazat itt **lelepleződik**, nem
  tiltás által, hanem ellentmondásként.

| | |
|---|---|
| Mit tud a végén? | **egy család, egy baráti kör koinozik** — központi szereplő nélkül |
| Miért itt? | a D22 szerint ez az első kiadás feltétele; és **itt derül ki, mennyi infrastruktúra kell valójában** |
| Kockázat | 🟠 mérnökileg nehéz (NAT, tűzfalak, mobil-háttérfutás, N11) — **mérni kell, nem feltételezni** |

### Szakasz 3 — A BIZALMI HÁLÓ *(most már terjeszthető)*

- **Tanúsítás-entitás** (D18/1): „valódi, külön ember, még nem regisztrált".
- **Távolság-szabály** (D18/2): referensek, elérhetőség — a „csillag vagy háló" mérőszáma.
- **Folytonos igazolás** (D18/3) — kockázati korlát, soha nem hang.
- **Halál-bejelentés** (D18/7) + **D19** (a rendszer bejelentő, nem bíró) + **D20**
  (öröklés).

| | |
|---|---|
| Mit tud a végén? | a háló **maga tudja**, ki valódi — a D17 gerince áll |
| Miért itt és nem előbb? | mert a tanúsítás **terjesztést** igényel: aláírt nyilatkozat, aminek el kell jutnia máshoz. A Szakasz 2 nélkül nincs hová |
| Kockázat | 🟡 **csak emberekkel tesztelhető, nem kóddal** — és a D18/10 bootstrap-tanulsága szerint: *nem engem kell igazolni, hanem egymást* |

### Szakasz 4 — A LÉPTÉK *(amikor már nem fér el minden mindenkinél)*

- A tartós mag mint **Merkle-fa**, csúcs-szám és bizonyítékok (D21).
- **Mindenki tárolja a saját lapját** (D21, 2. réteg) + **önkéntes tárolók** (1. réteg).
- **Napi kötegelés** (D21) és a **szeletelés** (3. réteg) illesztése.

| | |
|---|---|
| Mit tud a végén? | **bizonyítható azonosság** anélkül, hogy bárki a teljes adatot tárolná |
| ⚠️ Mikor kell? | **családi léptéknél NEM** — lásd a következő szakaszt |
| Kockázat | 🟢 alacsony — bevált technika (könnyű kliensek) |

### Szakasz 5 — KONSZENZUS *(a köteg-gyökér elfogadása)*

- **Személy-alapú érvényesítők** az identitás-rétegből (D17).
- **Érvényesítő-kiválasztás** — befolyásolhatatlan véletlen.

| | |
|---|---|
| Kockázat | 🔴 **itt ül az utolsó valódi kutatási kérdés** (N8 maradéka) |

### Szakasz 6 — PÉNZ *(a D11 kapuja mögött)*

Csak azután, hogy az identitás-réteg **élesben bizonyított** (D11). Gondolata: **D10**
(alkotmányos kibocsátás, egyenlő osztalék), **D16** (lassú, megtámadható), **D18/8**
(osztalék csak hitelesítettnek), **D20** (öröklés), **N10** paraméterei.

### ⚠️ NINCS „CSALÁDI" ÉS „GLOBÁLIS" KOINO — egy program, ami nő (Csaba helyreigazítása, 2026-08-26)

> „Nem teszünk különbséget családi meg globális koino között. **Bármelyik koino közösség
> nőhessen akkorára, hogy több milliárd e-embert is tudjon kezelni.**" — Csaba

**Ez a helyreigazítás másodszor hangzott el** (először 2026-08-25, a „menü" keret
törlésekor), és most is jogos volt: a szakaszokat könnyű úgy olvasni, mintha egy „kicsi"
és egy „nagy" változat volna. **Nincs két változat.**

| Rossz olvasat | Helyes olvasat |
|---|---|
| „a családi koinohoz elég az 1–2. szakasz" | **minden koino a teljes programot futtatja** |
| „a 4–6. szakasz a nagy verzió" | a 4–6. szakasz mechanizmusa **minden koinoban ott van** |
| „később kicseréljük a nagyra" | **nincs csere** — ugyanaz a kód, más terhelés alatt |

**Ami a mérettel változik, az nem a program, hanem a TERHELÉS:**

| Szakasz | Tíz embernél | Milliárdnál |
|---|---|---|
| 4. Lépték (Merkle) | a fa **ott van**, csak mindenki tárol mindent, és a bizonyíték triviális | szeletelés, önkéntes tárolók, kötegelés — a fa **ugyanaz** |
| 5. Konszenzus | tíz aláírás egy köteg-gyökérre — **triviálisan teljesül** | érvényesítő-kiválasztás, befolyásolhatatlan véletlen |
| 6. Pénz | ugyanaz a kibocsátás, kis számokkal | ugyanaz, nagy számokkal (D11 kapuja mögött) |

> **A szakaszok a FEJLESZTÉS sorrendjét adják, nem a termék változatait.** Amikor a 4.
> szakasz elkészül, **minden koino megkapja** — a tízfős is. Ott csak épp nem látszik,
> mert nincs mit megoldania.

⚠️ **A D21 figyelmeztetése ezért kétszeresen áll:** a szeletelés **illesztésének már az
1–2. szakaszban engednie kell**, különben pontosan az a „majd kicseréljük" adósság
keletkezik, amit a milliárdos cél kizár. **Milliárdra tervezünk — és az első kiadás is
milliárdra képes program, csak kevesebb emberrel.**

### ⚠️ A SZAKASZOK NEM MÉRETRŐL SZÓLNAK — FÜGGŐSÉGI SORREND (Csaba pontosítása, 2026-08-25)

**Az A–F NEM azt jelenti, hogy „előbb kicsi koino, aztán nagy".** Ez korábban félreérthetően
volt megfogalmazva („menü"), és Csaba jogosan javította ki:

> „Én most már egyből a több milliárdos közösséget befogadni képes P2P-t szeretném
> kifejleszteni, ami már a pénz létrehozását is magába foglalja. Az, hogy kisebb közösségek
> is létrehozhatók, nem egy lépcsőfok, amit elég elérni elsőnek, hanem magától értetődő:
> **ha világméretűen is működőképes, akkor egy család szintjén is.**"

**A sorrend a FÜGGŐSÉGEKBŐL jön, nem a méretből** — és ugyanez a sorrend érvényes akkor is,
ha az első naptól nyolcmilliárdra tervezünk: nincs konszenzus (E) identitás nélkül (A, D17);
nincs pénz (F) bizonyított identitás nélkül (D11); nincsenek aláírt események (C) kulcsok
nélkül (A).

**A lefelé skálázás olcsó, a felfelé nem — tehát a CÉL a milliárdos lépték.**

> #### ⚠️ Látszólagos ellentmondás a D22-vel — és a feloldása (2026-08-26)
>
> A fenti szakasz azt mondja: *„a kisebb közösség nem lépcsőfok"*. Az új sorrend viszont
> épp azzal kezd, hogy **egy család koinozni tudjon**. Ez nem ellentmondás, mert **két
> különböző dologról szól**:
>
> | | Amiről a 2026-08-25-i pontosítás szól | Amiről a D22 szól |
> |---|---|---|
> | | a **TERVEZÉS** léptéke | a **KIADÁS** sorrendje |
> | Állítás | ne tervezzünk kicsire, amit aztán ki kell cserélni | az első működő kiadás természetesen kicsi lesz |
>
> A családi koino **nem egy egyszerűsített változat**, amit később lecserélünk — hanem
> **ugyanaz a program, kevesebb emberrel**. A 4–6. szakasz nem „a nagy verzió", hanem
> ugyanannak a programnak a **később aktiválódó rétegei** (a D11/D13b minta).

#### Amit a milliárdos cél KONKRÉTAN megváltoztat

| # | Változás | Mihez képest |
|---|---|---|
| 1 | **A szeletelés (DHT) az első naptól a tervben van** — még ha az első megvalósítás az egyszerű önkéntes változat is, az **illesztésnek eleve engednie kell** | a D21 korábban azt írta, „akkor jön, amikor a méret kikényszeríti" |
| 2 | **A konszenzust a NEHÉZ esetre tervezzük** — nincs „kis csoportnál elég egyszerűbb megoldás" rövidítés, amit később cserélni kell → az **érvényesítő-kiválasztás** fontossági sorban előrébb kerül (a megvalósításban hátul marad) | — |
| 3 | **Az identitás-rétegnek rögtön a PÉNZ mércéjét kell ütnie**, nem a szavazásét: egy hamis azonosság a szavazásnál egy hang, a pénznél **pénznyomtató gép** (D11). Az A szakasz nem lehet „egyelőre elég jó" | — |
| 4 | **A hibrid hálózat alapszerkezet, nem kiegészítés** — a telefon rossz P2P-polgár, kellenek önkéntes tartós csomópontok a gerincnek (N11) | — |

#### A pénz hatóköre — pontosítva

Csaba: *„nem ezt írom felül, de a programnak készen kell állnia arra, hogy kiszolgálja a
már teljesen hitelesített e-embereket."*

> **A pénz KÉPESSÉGE megépül; a D11 KAPUJA marad.** A pénz a fejlesztés hatókörében van, nem
> az indulás sorrendjében: megtervezzük és megépítjük, de **élesíteni akkor élesítjük, amikor
> a háló kibírja.**

#### A feszültség, és a feloldása

A tervezési alapelv (*egyszerű és változtatható > összetett és teljes*) szembefeszül azzal,
hogy az első naptól a végső célra tervezünk — ez az a hely, ahol sok projekt elvérzik
(megépítik a tökéletes architektúrát, és soha nem adják ki). A feloldás:

> **Milliárdra TERVEZZÜNK, függőségi sorrendben ÉPÍTSÜNK, és minden réteget adjunk ki, amint
> áll.**

A cél globális; az építés sorrendjét a függőségek adják; a kiadás nem várja meg a végét.

### Hol lesz a koino „P2P"?

**Az első kiadástól — ez a D22.** *(A korábbi válasz „a D szakasztól" szólt, egy központi
szerveres köztes állapotot feltételezve; az elesett.)*

Pontosabban két lépcsőben, de mindkettő P2P:

- **Szakasz 1 után:** a koino a **saját készülékeden** él, aláírt eseményekkel — szerver
  nélkül, de még magányosan.
- **Szakasz 2 után:** két készülék egymásra talál → **valódi közösségi P2P**, központi
  szereplő nélkül.

> Amit a régi terv az A–B szakasztól várt (*„a szerver nem tud hazudni az azonosságról"*),
> az itt **erősebb formában** teljesül: nincs szerver, aki hazudhatna. Cserébe egy nehezebb
> feladatot kaptunk — **az elérhetőséget** (hogy az adat eljusson a másikhoz) —, ami viszont
> a D21 szerint **bizalmi problémából mérnöki problémává** vált.

### ⏸️ ÜZEMI DÖNTÉS: az éles koino szándékosan befagyasztva (Csaba, 2026-08-25)

> „Amíg a jelenlegi közösség ennyire inaktív, addig én sem akarok aktív lenni, mert a
> P2P-ben lehet, hogy újra regisztrálás kell. Ezt a 16 főt még könnyedén meg tudom erre
> kérni. Ugyanezen okokból az entitások számát sem szeretném gyarapítani magamtól. Persze
> ha kérdeznek, válaszolok."

**Indok:** ha az architektúra-váltás újraregisztrálást (és adat-migrációt) igényel, akkor
minden most felhalmozott adat potenciálisan eldobandó. **16 főnél egy újraindítás triviális
— 1600-nál nem.** A szándékos kicsiben tartás tehát nem tétlenség, hanem **a váltási költség
alacsonyan tartása**.

**Következmény a tervezésre:** a *„minden réteget adjunk ki, amint áll"* elv **technikai
kiadásra** vonatkozik, nem a közösség növelésére. Az élesítés és a népesítés külön kérdés,
és az utóbbi **vár**.

**Egy dolog viszont EMBEREKET fog igényelni:** az **A szakasz** (bizalmi háló) az egyetlen
réteg, amit **nem lehet kóddal tesztelni** — csak azzal, hogy valódi emberek tanúsítják
egymást. Ez viszont pontosan olyan **kicsi, konkrét kérés**, amilyet Csaba a 16 főtől
meg tud tenni (és a re-regisztrációnál amúgy is meg fog). **Nem gondolat-gyarapítás,
hanem néhány koppintás** — a D18/10 bootstrap-tanulsága szerint: *nem engem kell igazolni,
hanem egymást.*

---

## Híd-feladatok — ✅ A SZAKASZ LEZÁRVA (2026-08-26)

> ⛔ **EZ A LISTA TÖRTÉNETI. NE VÁLASSZ BELŐLE FELADATOT.**
>
> A híd-feladatok arra szolgáltak, hogy a **központi szerveres** Fázis 1 előkészítse a
> Fázis 2-t. A **D22** (P2P az első kiadástól) és a **D24** (nincs adat-költöztetés,
> új regisztráció) után a legtöbbjüknek **nincs kire és mire hatnia**.
>
> **A folytatás a lépés-sorrend Szakasz 1-e** („A HELYI KOINO"), nem ez a lista.

### Állapot-összegzés

| # | Feladat | Állapot | Miért |
|---|---|---|---|
| **H6** | Adat-osztályozás | ✅ **KÉSZ** (2026-08-26) | 224 mező, 5 réteg → [`adat_osztalyozas.md`](adat_osztalyozas.md). **Nyelv- és architektúra-független**, a Szakasz 1 adatmodelljének kiindulása |
| **H5** | Entitások önhordozóvá tétele | ❌ **ELESETT** | **D24**: nincs adat-migráció, a 16 fő újra regisztrál |
| **H1** | Küszöbváltozás-értesítés | ❌ **ELESETT** | a központi szerver funkciója lett volna; a D4 követelménye a Szakasz 1-ben teljesül majd, új alapon |
| **H8/2** | Verzió-végpont | ❌ **ELESETT** | a futó **központi** példány önvallomása volt — nincs mit vallania |
| **H8/1** | Tükör-másolat (Codeberg) | ❌ elvetve *(2026-08-25)* | lásd a részleteket lentebb: a repó nyilvános + AGPL, és a Codeberg ToU kizárja a koinot |
| **H4** | Identitás-réteg leválasztása | 🔄 **BEOLVAD** | nem a régi kódból választjuk le, hanem eleve P2P-ként épül → **Szakasz 1 + 3** |
| **H2** | Szavazat-titkosság 1. lépés | ⏸️ **HALASZTVA** | a befagyasztott éles rendszert védte volna; az elv a Szakasz 1-ben épül be (a szavazat aláírt esemény, nem szerver-rekord) |
| **H3** | E-mail privát | ⏸️ **HALASZTVA** | *(átvizsgálva 2026-08-26: a `populate()` hívások mindenütt projekcióval mennek, e-mail csak a saját adatok válaszában van)* |
| **H7** | Kormányzási ígéret dokumentum | 🟡 **NYITVA** | az egyetlen, ami **független** a D22-től — a Fázis 1 kormányzásáról szól, és a `kormanyzas.md` részben már fedi |

*Az eredeti leírások alább maradnak, változatlanul — a döntések története is tudás.*

- **H1. Küszöbváltozás-értesítés** (D4 kötelező eleme) — új értesítés-típus a meglévő
  értesítés-rendszerben: az entitás érvényes (medián) küszöbeinek jelentős változásáról
  a tudatpont-tulajdonosoknak. Az infrastruktúra (beállítás-cascade, postafiók, badge)
  kész, a típus és a trigger (érték javaslat mentésekor medián-újraszámítás + összevetés)
  hiányzik.
- **H2. Szavazat-titkosság első lépés** — a szavazat ne legyen látható más e-emberek
  felől (API-válaszok átvizsgálása: egyéni szavazatok kiszivárgása); az üzemeltetői
  láthatóság őszinte kimondása (adatkezelési szöveg).
- **H3. E-mail privát** — ellenőrizni, hogy az e-mail semmilyen nyilvános API-válaszban
  nem szerepel; a nyilvános profil: név + település (lokáció település mélységig).
- **H4. Identitás-réteg leválasztása** — a regisztráció modulként, hogy később a
  meghívásos tanúsítás / felhatalmazott kibocsátó becsatlakoztatható legyen a többi
  kód érintése nélkül.
- **H5. Entitások önhordozóvá tétele** — export/import-képes entitás-formátum, stabil
  azonosítók (a P2P-migráció előfeltétele; a tudatpont-alapú tárolás egysége az entitás).
- **H6. Adat-osztályozás előkészítése** — már a Fázis 1 adatmodelljében jelölni, mi
  tartozik a tartalmi rétegbe és mi a tartós magba (D3), hogy a szétválás ne utólagos
  szétszálazás legyen.
- **H8. Kód-terjesztés függetlenítése a GitHubtól** (2026-08-25) — **egy** lépés maradt:
  1. ❌ **TÜKÖR-MÁSOLAT: ELVETVE (Csaba, 2026-08-25) — „nem kell tükör".** Indok: a repó
     2026-08-25 óta **nyilvános, AGPL-3.0 alatt**, tehát **minden klón teljes biztonsági
     mentés a történettel** — a kód nem tud elveszni akkor sem, ha a GitHub önkényesen
     törli (a helyi példány teljes: 189 commit, az első commitig).
     > ⚠️ **A Codeberg NEM jelölt — a felhasználási feltételeik kizárják a koinot.**
     > (Ellenőrizve 2026-08-25, a ToU szövegéből, MIUTÁN Csaba fiókot nyitott ott.) Két
     > kikötés is talál: *„You must not share projects that mostly consist of code written
     > by 'generative AI'-tools (including services such as Claude…)"* — a koino kódja
     > jelentős részben így készült, és a `Co-Authored-By: Claude` sorok ezt láthatóvá is
     > teszik; valamint *„Content that harms the reputation of Codeberg, such as
     > cryptocurrency related projects"* — a D10/D11 pénzterv nyilvánosan olvasható a
     > repóban. **Mindkettő tiltás, nem feltétel.** Ha valaha mégis kell tükör, **előbb a
     > célszolgáltató feltételeit kell elolvasni** — ez a hiba egyszer már megtörtént.
     > *(Tanulság általánosabban: az „LLM-mel írt kód" korlátozása kezd megjelenni a
     > kódmegosztóknál — a koino fejlesztési módja emiatt hosszabb távon is szempont.)*
  2. **Verzió-végpont** — ✅ **EZ MARADT AZ EGYETLEN H8-FELADAT.** A futó példány mondja meg,
     melyik commitból épült. Ma semmiből nem
     állapítható meg, hogy a koino.hu a közzétett kódot futtatja-e — elég egy elfelejtett
     deploy, és a GitHub meg az éles kód némán szétcsúszik. Nem bizonyíték (hazug szerver
     hazudhat), de a VÉLETLEN szétcsúszást kizárja, és megteremti a szokást, hogy ez
     ellenőrizhető adat. Ez a 4. lépcső („ki kényszeríti ki, hogy az elfogadott kód
     fusson") legkisebb, Fázis 1-ben is megtehető darabja.
- **H7. Kormányzási ígéret dokumentum** (Csaba, 2026-07-16: „még nem kell, de
  felírhatod") — nyilvános dokumentum az 1. fázis kormányzásáról: mit dönt Csaba
  egyedül, mihez kell közösségi támogatás, mi történik, ha a közösség az ellenjavaslata
  ellenére akar valamit (Csaba kimondott gyakorlata: mindent egyeztet, támogatás nélkül
  nem vezet be, az ellenjavaslata ellenére kért fejlesztést is megcsinálja). Az
  átláthatóság pótolja a garanciát, amíg a P2P (D9 + N5) technikailag függetlenít.

---

## Napló

- **2026-07-16** — A fájl létrejött (Csaba kérése: a vita a közepes-kritikus pontok
  megoldásáig folytatódik, és közben elkezdjük a Fázis 2 terv írását). Bekerült: D1–D4
  (a vita eddigi döntései), N1–N7 (nyitott kérdések), H1–H6 (híd-feladatok). A vita 2.
  pontja ✅ lezárult (felelősség-elv + küszöbváltozás-értesítés).
- **2026-07-16 (2)** — A vita 5. pontja ✅ lezárult → **D5** (lánc = tartós mag, rétegzett
  védelem), **D6** (személyes adat soha a láncra), **D7** (személy-alapú konszenzus);
  **D8-jelölt** (szerkesztési vagy általános egyezmény tény↔hatály — Csaba megerősítésére vár); N7 lezárva, **N8**
  (személy-alapú konszenzus + entitás-láncok) felvéve. Következő vita-téma: N5 /
  vita 9. pont (forráskód-kormányzás).
- **2026-07-16 (3)** — Vita 9. pont ✅ → **D8 megerősítve**, **D9** (konszenzuális
  önfrissítés), **N9** (elismerés + kinevezés), **H7** (kormányzási ígéret). Vita
  1./3./10. pont ✅ (maradék → N4/N3/H2 + betakarítási lista). Vita 6. pont (pénz):
  **D10** (alkotmányos kibocsátás + egyenlő osztalék) + **N10** (paraméterek; nyitott:
  áramló-vs-befektetés, sorrend, Sybil-pénz ütemezési szabály).
- **2026-08-25** — **N5 ✅ LEZÁRVA** → **D12** (a három szint: önalkalmazás + kormányzat-
  nélküli legfelső szint) és **D13** (a koino eszköz, nem közösség; a fork normál
  üzemmód; az egység az adatbázis). A teljes levezetés önálló dokumentumba került:
  [`kormanyzas.md`](kormanyzas.md). Előzmény ugyanaznap: a repó megkapta az **AGPL-3.0**
  licencet — a fork-jog eddig jogi alap nélkül állt (licenc hiányában „minden jog
  fenntartva"), vagyis a vita 9. pontjának VÉGSŐ GARANCIÁJA nem létezett.
  Két új nyitott szál: a **névvédelem** kérdése (D13) és a **pénz mint fork-motiváció**
  (a „társadalmi gravitáció" érve nem vihető át változatlanul a pénzre).
- **2026-08-25 (2)** — Csaba két döntése lezárta a fenti két szálat: **nem lesz védjegy**
  (vállalja a kockázatot; a védjegy hatóságot igényelne → visszahozná a „tetőt"), és **a
  pénz szétváláskor nem duplázódik** (külön név, 0 értékről). A repó **nyilvános lett**
  (AGPL-3.0 licenccel, `0b9c996`). Csaba kérdésére új szakasz: **„A git mint minta"** — a
  git nem analógia, hanem működő precedens (gondolat-címzett DAG, natív merge, teljes
  replikáció); a **D9 ellenőrzési fele gyakorlatilag kész technológia** (a szerkesztési egyezmény
  megnevez egy commit-hasht), a különvált ágak újraegyesítéséhez pedig **a merge base már
  rögzítve van** a `kulonvalasResz`-ben. De a git **nem ad konszenzust, identitást és
  jogosultságot** — a nehéz felét nem. ⚠️ A **GitHub ≠ git** (Microsoft-tulajdon) → új
  híd-feladat: **H8** (tükör + verzió-végpont). Mérve: a repó SHA-1 objektum-azonosítót
  használ — a D9-hez SHA-256 módú git kell majd.
- **2026-08-25 (3)** — **A Fázis 2 elméleti hidak átvizsgálása ELINDULT.** Csaba döntése:
  előbb a legkritikusabb problémákat hidaljuk át elméletben, és csak utána jön a részletes
  terv és a kódolás. Indok: *„ha az lesz a vége, hogy ez lehetetlen, akkor tényleg nem
  világmegváltás lesz belőle, hanem csak esetleg egy hasznos program, és akkor úgy is
  állok hozzá"* — plusz az ismertető anyagokhoz tudni kell, mit lehet kihozni a koinoból.
  - Claude **helyesbítette** korábbi pesszimizmusát: rossz dolgokhoz hasonlított
    (a Holochain általános platform, a Matrix szándékosan föderált), és a **D13 előtti
    léptékhez** mért (globális konszenzus), pedig a D13 azt már átírta.
  - **Az 1. probléma (kulcskezelés és helyreállítás) ÁTHIDALVA** → **D14–D16** és a
    **D13/b**. Két korábbi nyitott kérdés lezárult (**N2** teljesen, **N6** fele), az
    **N9** kiterjedt, a **D5** határa áthelyeződött, a **D8** „örök"-je feltételessé vált,
    a **D10** pénzképe pedig tempót kapott.
  - **Az N3 (titkos-ellenőrizhető szavazás) ÁTFOGALMAZÓDOTT** — lásd ott: nem egy probléma,
    hanem kettő, és a nehezebbik elvi korlát, nem kutatási feladat.
  - **Következő:** N8 — személy-alapú konszenzus.
- **2026-08-25 (4)** — **A 2. probléma (személy-alapú konszenzus) NAGYRÉSZT ÁTHIDALVA**
  → **D17**. A kulcs-felismerés: **a tartós mag és a globális konszenzus ugyanaz a halmaz**,
  tehát a D14 nem csak a tárolást, hanem a konszenzus-problémát is összezsugorította — az
  N8 „kutatási terep" minősítése egy nagyobb tartós magot feltételezett. A **D16** (lassú
  pénz) másodszor is fizetett: elvette az azonnali véglegesség követelményét, ami a
  konszenzus legdrágább része. Csaba két döntése: (1) elfogadja, hogy **a konszenzus
  biztonsága teljes egészében az identitás-rétegre támaszkodik** → az identitás a Fázis 2
  gerince, elsőként kell állnia; (2) a köztes méret veszélyzónájára a **D11-minta**
  általánosítva — minden koino maga dönti el, mikor kapcsolja be a drágább képességeket.
  **N1 kétharmada is lezárult** ennek melléktermékeként (a „mi kerül bele" a D14-től, a
  „hogyan írható" a D17-től); nyitva a tartós mag replikációja.
  **Következő:** N1 maradéka + a Fázis 2 sorrendjének megtervezése.
- **2026-08-25 (5)** — **A 3. elméleti híd: az IDENTITÁS-RÉTEG → D18, az N4 LEZÁRVA.**
  A D17 után ez lett a gerinc („ha itt fal van, minden más mindegy"). Webes utánanézés a
  **Duniter/Ğ1** bizalmi hálójának tényleges szabályairól (duniter.org), és a
  **távolság-szabály** felismerése: nem a tanúsítások SZÁMA véd, hanem a hálóban elfoglalt
  POZÍCIÓ — „a darabszám hamisítható, a pozíció nem". Ez egyben a „csillag vagy háló?"
  kérdés mérőszáma is, ami nélkül a D11/D13b minta üres mondat maradt volna.
  Csaba hozzájárulásai: **folytonos igazolás** (a hitelesség fokozat, nem kapcsoló — és épp
  a közepes rést tömi be), a Duniter öt paraméterének átvizsgálása (kettő marad, három
  elvetve), a **fokozatos pénz-hozzáférés**, és a **halál** kérdésének felvetése.
  Claude hozzájárulásai: a **védőkorlát** (igazolás = kockázati korlát, SOHA nem hang), a
  **függetlenség ≠ darabszám** követelmény, az **öregedés** és a **tevékenység = életjel**
  a renitens Duniter-szabályok helyett, a **Sybil-lyuk** megtalálása (az osztalék a
  nyereség, nem az utalás), és a **D17 pontosítása** (a közepes rés = két védelmi
  mechanizmus, ami nem ér össze).
  **Számok a valóságból:** Ğ1 = 8 449 tag 6,5 év alatt (59-ről) — a tiszta bizalmi háló
  működik, de lassú; a „nagyban a gráf megvéd" állítás csak ~8 000 fős léptékben
  bizonyított.
  **Következő:** N1 maradéka (a tartós mag replikációja) + a Fázis 2 sorrendjének terve.
- **2026-08-25 (6)** — **A D18 finomítása Csaba két beavatkozása nyomán, és két új döntés.**
  - **Csaba lyukat talált egy percekkel korábban leírt szabályban:** a *„aki alá tud írni,
    az él"* HIBÁS — az aláírás a KULCS használatát bizonyítja, nem az EMBER életét
    (haldokló nagyszülő átadja a kulcsát → az örökösnek plusz profilja lesz; önkéntes,
    tehát semmilyen lopás-felismerés nem fogja meg).
  - **Csaba elvetette Claude javítását is** (a tanúsítás elhalványulását): *„akiről egyszer
    bebizonyosodott, hogy valódi ember, az tartson ki, ameddig meg nem hal"* — és az érve
    jobb volt: az elhalványulás **az összes felhasználót terhelte volna egy ritka támadás
    miatt**, és filozófiailag is téves (a személy-mivolt tény, nem előfizetés).
  - **Helyette: kivétel-alapú védelem.** Ellentmondásnál (halál-bejelentés + kulcshasználat)
    a **pénz befagy**, és a rendszer **gondolatot hoz létre** a vitának → **D19**.
  - **D20 (öröklés)** — Csaba ötlete, és ez a fő védelem a kulcs-öröklés ellen: ösztönző-
    szerkezeti, nem technikai. A pénz örökölhető (rendelkezés szerint, vagy egyenlően a
    közvetlen leszármazottak közt), a **tudatpont és az azonosság soha**. A család
    cinkosból **egymás őrzőjévé** alakul.
  - **N1: a mag mérete a valódi korlát** (Csaba kérdésére) — nem a tárhely ára, hanem hogy
    egy átlagos telefon teljes értékű résztvevő maradhasson, különben kapuőrök keletkeznek
    (D12 bukása). Becslés: ~1 KB/fő → 10 milliós koinonál ~10 GB, **ami már sok**. A
    megoldás alakja: **ujjlenyomat + ellenőrizhető bizonyíték** (a tároló nem tud hazudni).
  - **Új tervezési alapelv rögzítve:** *egyszerű és változtatható > összetett és teljes* —
    ami ritka és nem végzetes, azt felírjuk, de nem építjük meg.
  - **Új szakasz a dokumentum elején: „HOL TARTUNK"** — a Fázis 2 tervezés állapota
    egy helyen.
- **2026-08-25 (7)** — **N1 LEZÁRVA → D21, és megszületett a FÁZIS 2 LÉPÉS-SORRENDJE.**
  - **D21 (mag-replikáció):** ujjlenyomat + ellenőrizhető bizonyíték — *aki tárol, nem tud
    hazudni*, ezért a tárolás **bizalmi helyett elérhetőségi** probléma. **Csaba támadás-
    felvetése** („mi van, ha valaki egyszerre törli az összes önkéntes tárolót?") hiányosnak
    mutatta az első tervet → **három réteg**, és a középső a valódi védelem: **mindenki
    tárolja a saját lapját** (~1 KB), amiből a mag újjáépíthető. **Napi kötegelés** (Csaba
    alapértéke): évi ~365 konszenzus-esemény, bármekkora koinonál. **Bootstrap:** a kiinduló
    ujjlenyomatot attól kapod, aki meghívott — *ugyanaz a társas bizalom alapozza meg a
    technikait is*.
  - **D13/c:** a koino-szintű paraméterek (kötegzárás, tanúszám…) **maguk is entitások** a fa
    tetején — nincs új mechanizmus, a D4 mediánja egy szinttel feljebb.
  - **Fogalmi tisztázás Csaba kérdésére:** a döntési ablakok **nem** a lánc építése miatt
    hosszúak — fordítva: társadalmi okból amúgy is lassúak, **ezért nem kell a technikának
    gyorsnak lennie**. Plusz a DAG-terminológia: a **hálózati csomópont** egy készülék, a
    **DAG-csomópont** egy esemény — a gráf pontjai események, nem eszközök.
  - **A LÉPÉS-SORRSZAKASZOK (A–F) vezérelve: NEM ÚJRAÍRÁS, HANEM FELOLDÓDÁS** — minden
    szakasz egy okkal kevesebbet ad arra, hogy a szervernek higgyünk. **A legfontosabb
    felismerés: az identitás-réteg (A szakasz) megépíthető P2P NÉLKÜL**, a mostani
    kódbázisban, és a mai 16 fővel kipróbálható. Az egyetlen valódi kutatási kérdés
    (érvényesítő-kiválasztás) a legkésőbbi szakaszban (E) ül, tehát **semmi nem áll az első
    három szakasz útjában**. *(A „menü" keret — kis koinonak elég a C/D — másnap törölve,
    lásd lentebb.)*
- **2026-08-25 (8)** — **Csaba két pontosítása a lépés-sorrendhez.**
  - **A cél az első naptól a MILLIÁRDOS lépték, a pénzzel együtt.** A „menü" keret
    **törölve** — félreérthető volt: *„az, hogy kisebb közösségek is létrehozhatók, nem egy
    lépcsőfok, amit elég elérni elsőnek, hanem magától értetődő: ha világméretűen is
    működőképes, akkor egy család szintjén is."* A szakaszok **függőségi**, nem
    méret-sorrendet adnak — és ez akkor is így van, ha az első naptól nyolcmilliárdra
    tervezünk. Négy konkrét következmény rögzítve: szeletelés az első naptól · a konszenzust
    a NEHÉZ esetre · az identitás rögtön a PÉNZ mércéjét üsse (nem a szavazásét) · a hibrid
    hálózat alapszerkezet.
  - **A pénz: a KÉPESSÉG megépül, a D11 KAPUJA marad** — *„a programnak készen kell állnia
    arra, hogy kiszolgálja a már teljesen hitelesített e-embereket."*
  - **⏸️ ÜZEMI DÖNTÉS: az éles koino szándékosan befagyasztva.** Amíg a közösség inaktív,
    Csaba sem gyarapítja az entitásokat — mert a P2P-váltás újraregisztrálást igényelhet, és
    **16 főnél egy újraindítás triviális, 1600-nál nem**. A *„minden réteget adjunk ki, amint
    áll"* elv tehát **technikai kiadásra** vonatkozik, nem a közösség növelésére.
  - **Feszültség kimondva:** a tervezési alapelv (egyszerű és változtatható) szembefeszül a
    végső célra tervezéssel — ez az a hely, ahol sok projekt elvérzik. Feloldás:
    **milliárdra tervezzünk, függőségi sorrendben építsünk, és minden réteget adjunk ki,
    amint áll.**
- **2026-08-26** — **A SZAKASZ 0 LEZÁRULT, ÉS A VÉGREHAJTÁS TERVE ÁTFORDULT.**
  - **H6 elkészült** (az egyetlen befejezett híd-feladat): a mai adatmodell **224 mezője**
    besorolva öt rétegbe — `mag` (8) / `lanc` (36) / `gondolat` (73) / `szamitott` (56) /
    `helyi` (51) —, mellette `szemelyes` jelölés a D6-hoz (8 mező). Termék:
    [`adat_osztalyozas.md`](adat_osztalyozas.md); a kódban séma-opcióként (`reteg`), és
    egy ellenőrző eszközzel (`backend/tools/retegEllenorzes.js`), hogy a besorolás **ne
    tudjon némán elavulni**. **A legfontosabb felismerés: a mai adatmodellben a tartós mag
    majdnem üres** — amit ma az `eembers` unique indexe intéz, az nem bizonyíték, hanem a
    szerver szava.
  - **D22 — P2P AZ ELSŐ KIADÁSTÓL.** Csaba: *„a központi server részét most nem kell
    fejleszteni. A kis családi közösségeknek is P2P-nek kell lenniük."* Ezzel **elesett a
    „ne újraírás legyen, hanem feloldódás" vezérelv** (nem lehet feloldani egy szervert,
    amire nem építünk), és helyébe lépett: **a régi koino a prototípus, ami tanított; az új
    a KÉSZÜLÉKEN kezdődik** — örökölve belőle a domain-logikát és a felületet. Fogalmi
    tisztázás rögzítve: **a P2P nem jelent nulla infrastruktúrát** (jelzőpont, továbbító
    kell) — a különbség nem az, hogy van-e gép a hálózaton, hanem hogy **az igazság forrása
    a szerver-e vagy az aláírás**.
  - **D23 — a nyelv JavaScript marad.** Csaba kérdésére (a JS/HTML/CSS a *központi
    weboldal* miatt lett választva — a D22 után újranyitható) az átvizsgálás: a
    determinizmus (`BigInt`), a kriptográfia és a teljesítmény **nem nyelvi korlát**; a
    mobil háttérfutás **platformi**, nem nyelvi; a böngésző-P2P viszont **a JS előnye**.
    **A H6 mellékterméke a nyelvhatár térképe:** nem a programot kell nyelvre választani,
    legfeljebb a `mag`-ot — az néhány száz sor, nem 200 fájl.
  - **D24 — a meglévő adat sem költözik**, új regisztráció lesz (*„ez sem fontos"*). Ezzel
    a **H5 elesett**, és vele a Szakasz 0 utolsó élő feladata. A veszteség kimondva: a mai
    gondolat elvész — vállalt ár, épp ezért tartottuk kicsiben a közösséget.
  - **A LÉPÉS-SORREND ÁTÍRVA** hat szakaszra, a régi A–F leképezésével: **1. A helyi koino**
    (egy készülék, hálózat nélkül — A kulcs-rész + C) · **2. A kapcsolat** (D) ·
    **3. A bizalmi háló** (A többi) · **4. A lépték** (B) · **5. Konszenzus** (E) ·
    **6. Pénz** (F). **A függőségi sorrend NEM változott** — az indulási pont igen: nem a
    szerverből kifelé, hanem **a készülékből**.
  - ⚠️ **CSABA HELYREIGAZÍTÁSA (másodszor!):** *„nem teszünk különbséget családi meg
    globális koino között — bármelyik koino közösség nőhessen akkorára, hogy több milliárd
    e-embert is tudjon kezelni."* Először azt írtam, hogy „a családi lépték a 4–6. szakaszt
    nem igényli" — ez **visszacsempészte a 2026-08-25-én már törölt „menü"-gondolkodást**.
    A helyes megfogalmazás: **minden koino a teljes programot futtatja**; ami a mérettel
    változik, az nem a program, hanem a **terhelés** (tíz embernél a Merkle-fa ott van,
    csak triviális; a konszenzus ott van, csak magától teljesül). A szakaszok a
    **fejlesztés** sorrendjét adják, nem a termék változatait — és amikor a 4. szakasz
    elkészül, **a tízfős koino is megkapja**.
- **2026-08-26 (2)** — **D25: A BELÉPŐ TÉR** — Csaba kifejtette a koinok sokaságának
  szerkezetét, amiről a D12 eddig csak annyit mondott, hogy „a térkép nem kormányzat".
  - **A teret a LESZÁRMAZÁS hozza létre** (családfa, nem globális regiszter): a független
    indulás **új teret nyit**, egy meglévő közösség viszont a **saját terébe** hozhat létre
    új koinokat — három módon: más paraméterekkel (D13/b) · új szabályrendszerrel (D13) ·
    **program-szintű nézeteltérésből** (D9).
  - 🔁 **A harmadik mód a KÜLÖNVÁLÁS egy szinttel feljebb** — amit entitás-szinten már
    megépítettünk (S29), az itt a **közösség** szintjén ismétlődik. A D13/c mintájának
    harmadik előfordulása: *ugyanaz a gépezet, megint egy szinttel feljebb.*
  - ⭐ **A DÖNTÉS MAGVA: az azonosság közös, a jogosultság helyi.** A kulcs és a
    **tanúsítások átjönnek** a tér koinoi között; a **hitelesítettség küszöbe** viszont
    koinonként eltér (Csaba példája: ahol 3 tanúsító elég, ott kész vagy; ahol 10 kell, ott
    még 7-et kell szerezned). A **belépési szabály** is koino-paraméter: lehet **tér-nyílt**
    (aki a térben bárhol tag) vagy **plusz meghívást igénylő**.
  - 💰 **A pénz: nem a térhez, hanem a KOINOKHOZ kötött.** Egy új koino **átviheti** ugyanazt
    a pénzt, de **a döntés és a kibocsátás az eredeti koinoban marad**; saját, új pénz is
    létrehozható; később a térben **kriptopiac** alakulhat ki. Ez a **D10/D16 hatókörét
    pontosítja**: az alkotmányos kibocsátás és az egyenlő osztalék **egy koino belügye** —
    a tér nem pénzügyi hatóság, ahogy kormányzati sem (D12).
  - 💡 **Miért olcsó:** a D25 **nem hoz új mechanizmust** — a tartós mag (D14/D21) **eleve
    téri, nem koino-szintű**, ezért a belépő tér ennek a **második hasznosítása**, külön ár
    nélkül.
  - **Négy nyitott kérdés felírva:** (1) a koino-tagság a tartós mag része-e — ettől függ,
    hogy a **létszám szerinti besorolás hamisítható-e**; (2) osztalék-aszimmetria az átvett
    pénznél; (3) a tér elárasztása üres koinokkal; (4) a kihalt koino sorsa.
- **2026-08-27** — **D26: az entitás MÉRETE** (Csaba felvetése a Szakasz 1 kodolasa kozben).
  A D3 egyenes következménye, amit eddig nem vezettünk le a végéig: *ha a tudatpont
  tárolási vállalás is, akkor tudni kell, mit vállalsz, MIELŐTT vállalod.*
  - **A méret a HIVATKOZÁSBAN utazik**, nem csak a gondolatban — különben le kellene
    tölteni ahhoz, hogy kiderüljön, megéri-e letölteni (a torrent-leíró mintája).
  - **A szerző állítja, aláírva** → a hamis méret **bizonyíték**, nem szóbeszéd
    (ugyanaz a minta, mint mindenhol: nem megakadályozzuk, hanem leleplezzük).
  - **A csatolt fájlok külön objektumok**: a hivatkozás hordozza a lenyomatukat ÉS a
    méretüket.
  - **A vállalás hatóköre (Csaba döntése): CSAK az az entitás, amire pontot tettél.** A
    leszármazottak külön pontot igényelnek; az ág teljes mérete tájékoztató adat. Indok:
    így a teher **kiszámítható** — az „egész ág" változatban bárki új gyereket tehetne egy
    népszerű szülő alá, és azzal **mások gépét terhelné**.
  - ⚠️ **Csaba helyesbítése egy pontatlanságomra:** azt írtam, a méretnövekedés „a vállalók
    beleegyezése nélkül" terhel. Nem: **egy entitás mérete csak elfogadott SZERKESZTÉSI
    JAVASLAT (MÓDOSÍTÁS) mentén nőhet**, amiről a tudatpont-tulajdonosok szavaznak, és a szerkesztési javaslat maga
    hordozza az új méretet — tehát **a szavazás előtt látszik**. A rendes eset védve van a
    koino saját gépezetével.
  - 💡 **Ami nyitva marad: a PASSZÍV tulajdonos**, akinek a döntés meglepetés. Csaba ötlete
    (**felírva, nem megépítve**): **maximum méretnövekedési érték százalékban**, amit a
    passzívak is megadhatnak — ez **pontosan a D4 küszöb-gépezete egy új paraméterrel**,
    nincs benne új mechanizmus. *„Ez már csak finomítás, meg még ezen nem is gondolkodtam
    eleget."*
- **2026-08-27 (2)** — **D27: SZERKESZTÉSI és ÁLTALÁNOS javaslat/egyezmény.** Csaba régi,
  elfelejtett átnevezési szándéka („szerkesztési javaslat", „szerkesztési egyezmény") —
  azért fontos, hogy **helyet tartson** a közösség általános megállapodásainak.
  - **A szavazás gépezete mindkét fajtánál ugyanaz**; csak a KÖVETKEZMÉNYE más: a
    szerkesztési javaslat elfogadása **végrehajtódik**, az általánosé **nem csinál semmit
    automatikusan** — ott az általános egyezmény maga az álláspont, a teljesítése emberi (D8).
  - **Az általános javaslat GONDOLATBÓL ágazik ki**, és onnan örökli az induló küszöböket;
    utána **saját érték javaslatokkal** formálható.
  - ⭐ **AZ ÁLTALÁNOS EGYEZMÉNY ÉLŐ:** lehet hozzá **csatlakozni**, ellene **tiltakozni**,
    és **ütközést jelölni** két általános egyezmény között. Ez teszi a **D8-at gyakorlattá**: a TÉNY
    örök, a HATÁLY él. Két dolgot old meg: a **bootstrapet** (a később érkezők
    csatlakozhatnak, nem marad „tíz ember döntése" egy ezerfős közösségen) és az
    **elavulást** (ami mögül elfogynak az emberek, magától elsorvad — D14).
  - **A csatlakozó AKTÍV résztvevő** (Csaba) — és ez old meg egy feszültséget, amit
    feloldhatatlannak hittem: ha az általános egyezményt később módosítják, a csatlakozók nem
    „más szöveghez csatlakoztak", mert **ŐK SZAVAZNAK a módosításról**. Ugyanaz a minta,
    mint a D26/5-ben a méretnövekedésnél.
  - ⭐ **A HELY HATÁROZZA MEG A HATÓKÖRT, és LEFELÉ terjed:** az általános egyezmény hatóköre azok
    köre, akik az adott entitásra **vagy annak bármely leszármazottjára** tettek
    tudatpontot. Így a „gyökérben bárki" nem külön szabály, hanem ugyanannak a **széle** —
    és a pozíciónak valódi jelentése van. A feljebb vitel maga is szerkesztési javaslat, tehát **a
    hatókör tágítása is közösségi döntés**. *(Az első felvetésem a FELMENŐ ágra szólt —
    Csaba jogosan javította ki: az értelmetlen lenne, mert akkor minden általános egyezmény a
    gyökérig érne.)* **Gépezet már van rá:** a hierarchikus tudatpont pontosan ezt a
    lefelé terjedő kört méri — eddig a fontosság mutatója volt, itt jogosultsággá válik.
  - **Az általános egyezmény TELJES ÉRTÉKŰ ENTITÁS:** módosítható, áthelyezhető,
    egyesíthető, törölhető, és **gyerekei lehetnek** (ott folyik a vita).
  - **Nincs automatikus következmény:** sem a tiltakozók többsége, sem az ütközés-jelölés
    nem érvénytelenít magától — a rendszer **bejelent, nem bíró** (D19).
  - **A prototípus (1.1) NEM kap átnevezést** — befagyasztva marad.
- **2026-08-27 (3)** — **D28: a BELÉPÉSI ADATOK.** Csaba elvárása: a koino kötelező
  adatokat kérhet a belépéskor; az ő első koinoja **teljes nevet és lokációt (település
  szintig)** vár el.
  - **Az adatot nem „megadod egy szolgáltatónak", hanem ALÁÍROD MAGADRÓL.** A valódiságát
    nem ellenőrzés adja, hanem a **tanúsítás**: aki behívott, az ismer (D18). *Ez már ma is
    így működik — a meghívó tartalmazza a meghívott teljes nevét, és a séma kommentje ki is
    mondja, hogy „a kibocsátó tanúsítása a névre is kiterjed".*
  - **Koino-paraméter**: mindegyik maga mondja meg, mit vár el (D13/b, D25).
  - ⭐ **KÉT ESEMÉNY, nem egy:** `Belepes { koino }` (a tagság ténye) és
    `Profil { koino, nev, lokacio }` (az adatok). Négy indok: a költözés ne hamisítsa meg a
    belépés dátumát · **a tagság bizonyítéka ne tartalmazzon személyes adatot** (különben a
    létszám ellenőrzése egyben a névsor kiadása volna) · a név törölhető legyen a tagság
    elvesztése nélkül · koinonként külön profil. **A felületen ez nem látszik**: egy űrlap,
    egy gomb, a háttérben két aláírás.
  - **A D6 sértetlen:** a `Belepes` a `lanc` rétegbe tartozik, a `Profil` a `gondolat`-ba
    `szemelyes` jelöléssel — a tartós magban a névről **egyetlen bit sincs**.
- **2026-08-27 (4)** — **A FELÜLET ALAPELVE + a Szakasz 1 elkészülte.** Csaba a Szakasz 1
  fejlesztői nézetét látva: *„Nem szeretnék ideiglenes, rögtönzött frontendet, még a
  teszteléshez sem… de akkor még nem is akarom tesztelni a kliens oldalt."* → a felület a
  prototípusból **öröklődik** (D22), és amíg a modell nem stabil, **nincs kliens-oldali
  tesztelés**; a próbaoldalak elegendők. Új: [`felulet_terv.md`](felulet_terv.md), benne a
  **belépő tér nézete** (pakli-stílus, koino-kártyák, **létszám szerinti lista**,
  kártya-hamburger az adott koino opcióival + alsó sáv a tér opcióival).
  **A Szakasz 1 (A HELYI KOINO) ELKÉSZÜLT:** 7/7 lépés, 82 önpróba zölden, és a teljes kör
  végigjátszva — a döntési idő egyetlen támogató szavazattól **168 óráról 24-re rövidült**
  (a D4 bizonyossági mutatója élőben), majd a **szerkesztési egyezmény megszületett**.
