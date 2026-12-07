// js/allapot/javaslatSzamitas.js

// Felelősség: a javaslatok állapotának KISZÁMÍTÁSA az aláírt eseményekből — és ezzel
// az EGYEZMÉNY megszületése.
//
// ===== KÉT FAJTA JAVASLAT, EGY GÉPEZET (D27) =====
//
//   SZERKESZTÉSI javaslat → egy entitás megváltoztatása (módosítás, áthelyezés,
//     törlés, egyesítés). Elfogadáskor a koino VÉGREHAJTJA.
//   ÁLTALÁNOS javaslat → a közösség álláspontja („fogadjuk el ezt az elvet"). Elfogadáskor
//     NEM történik semmi automatikusan: az egyezmény MAGA az álláspont, a teljesítése
//     emberi (D8). Az ilyen egyezmény ÉLŐ: később csatlakozni, tiltakozni, ütközést
//     jelölni lehet hozzá.
//
// A SZAVAZÁS GÉPEZETE MINDKETTŐNÉL UGYANAZ — küszöbök, medián, részvételi arány,
// bizonyossági mutató, döntési idő —, ezért egy `Javaslat` esemény van, `fajta` mezővel.
// Csak a KÖVETKEZMÉNYE más. (Ezért nem két párhuzamos változatot tartunk karban.)
//
// ⭐ A LEGFONTOSABB ÁLLÍTÁS: az egyezmény nem esemény, hanem SZÁMÍTÁS EREDMÉNYE.
// Senki nem „hozza létre", senki nem „mondja ki". Az elfogadott javaslatból következik,
// és ugyanabból az eseményhalmazból mindenki ugyanarra jut (D17). Nincs kiváltságos
// szereplő, aki eldönthetné, mi lett a döntés — ez az egész Fázis 2 értelme.
//
// A képletek a prototípusból származnak (javaslatSzamitasService), változatlan
// jelentéssel — a D22 szerint a domain-logika ÖRÖKSÉG, nem újratervezendő.
//
// ⚠️ EGY DOLGOT VÁLTOZTATTUNK: az összehasonlítások EGÉSZ ARITMETIKÁVAL mennek
// (kereszt-szorzással), nem századokra kerekített százalékkal. Így kerekítési kérdés
// SOHA nem dönthet el egy szavazást. A megjelenítéshez számolt arányok kerekítettek —
// azok viszont nem döntenek semmiről.
//
// Használják: koino.js (a parancssori arc) és az önpróbák.

import { median } from './allapotSzamitas.js';
import { ALAP_SZABALYOK, koinoSzabalyai } from '../esemeny/koinoSzabalyok.js';
import { koinoSzuleteseListabol, kesobbiAllitas, lancKulcsa } from '../esemeny/esemeny.js';
import { erintettek, javaslatEntitasai, szavazatSajatPontjai } from './szabalyok.js';
// ⭐⭐ D129: a kézikönyv-entitások (a nevükből az azonosító) — a saját, óvatosabb alap-küszöbükhöz
import { esemenyRendszerNevei, nevEsFelmenoi, rendszerAzonosito } from '../esemeny/rendszerEntitas.js';

// ===================================
// ALAPÉRTELMEZETT KÜSZÖBÖK
// ===================================
//
// Akkor érvényesek, ha egy entitáshoz még senki nem adott érték javaslatot. Ezek a
// D13/c szerint később koino-szintű PARAMÉTEREK lesznek (entitások, amikre tudatpontot
// és érték javaslatot lehet tenni) — most állandók.
// ⭐⭐ 1 MÁSODPERC (Csaba döntése, 2026-09-12) — korábban 1 nap volt.
//
// ⛔ MIÉRT VOLT ROSSZ AZ 1 NAP: a prototípus alapértéke **0** (`gondolatErtekHisztogram.js`),
// és ezen múlik, hogy a saját gondolatod szerkesztése **azonnal** megtörténjen, ha te vagy
// az egyetlen tudatpont-tulajdonos. Egy nappal a koino szigorúbb lett volna a
// prototípusnál — nem elvből, csak egy elfelejtett állandó miatt.
//
// ⭐ MIÉRT NEM 0, HANEM 1: a nulla ablak **elfajult** — a javaslat a születése
// pillanatában zárna, tehát rajtam kívül **senki más nem tudna beleszavazni**, akármilyen
// gyors. Az 1 másodperc ugyanúgy „azonnali" egytulajdonosnál, de **nem zárja ki** a
// többieket elvi szinten. *(A saját támogató szavazatom amúgy is a javaslat időbélyegét
// viseli — `muveletek.js` —, tehát nem ezen múlik.)*
//
// ⚠️ ÉS EZ NEM „GYORS DÖNTÉS": a **D4 bizonyossági mutatója** dönti el, hol áll a valódi
// idő a minimum és a maximum KÖZÖTT. Egyhangú, teljes részvételű döntésnél a minimumnál
// (1 mp), vitatottnál a maximum (7 nap) felé — *a minimum nem a szokásos, hanem a
// legjobb eset.*
//
// ⛔⛔ A D66 SZERINT EZ ÁLLAPOT-BEFOLYÁSOLÓ ÁLLANDÓ: ha egy meglévő koino adatán
// változtatjuk, a régi és az új program **mást számol** ugyanabból az eseményhalmazból.
// Az `ALAP_KUSZOBOK` a hat ilyen egyike — vagyis ez a sor **együtt mozog a koino nevével**.
//
// ⭐⭐ D118/2 (①b, 2026-10-24): az értékek a `koinoSzabalyok.js`-ben élnek (EGY forrás) — és a koino a SZÜLETÉSÉBEN mást
// mondhat (`szabalyok.alapKuszobok`); a döntés onnan veszi (`javaslatokSzamitasa`, `lezarasiPillanatkep`). Ez itt a mai
// érték: elfogadás 51%, részvétel 0%, a döntési idő 1 mp – 7 nap.
export const ALAP_KUSZOBOK = ALAP_SZABALYOK.alapKuszobok;

// A küszöbök nevei — ezekre számolunk mediánt az érték javaslatokból (D4)
export const KUSZOB_NEVEK = Object.keys(ALAP_KUSZOBOK);

// ===================================
// SEGÉD: SZAVAZATOK BEGYŰJTÉSE
// ===================================

/**
 * Javaslatonként ÖSSZEGYŰJTI a szavazat-eseményeket (szűrés és összevonás nélkül).
 *
 * Miért nem vonjuk itt össze e-emberenként? Mert a lezárás IDŐRENDBEN történik (lásd
 * lentebb), és ott lépésenként kell tudni, ki mit szavazott ADDIG a pillanatig. Egy
 * előre összevont „utolsó szavazat" épp azt az információt dobná el.
 *
 * @param {Array<Object>} esemenyek
 * @returns {Map<string, Array<Object>>} javaslat azonosító → szavazat-események
 */
function szavazatokGyujtese(esemenyek) {
  const javaslatonkent = new Map();

  for (const e of esemenyek) {
    if (e.tipus !== 'Szavazat') continue;

    const javaslatAzonosito = e.adat.javaslat;
    if (!javaslatonkent.has(javaslatAzonosito)) javaslatonkent.set(javaslatAzonosito, []);
    javaslatonkent.get(javaslatAzonosito).push(e);
  }

  return javaslatonkent;
}

/**
 * Entitásonként összegyűjti az ÉRTÉK JAVASLATOKAT (a küszöbökre tett javaslatokat).
 *
 * MIÉRT KELL EZ A DÖNTÉSHEZ? Mert az érvényes küszöb a tulajdonosok érték javaslatainak
 * mediánja (D4) — és a küszöbök közt ott van a MINIMUM és MAXIMUM DÖNTÉSI IDŐ is.
 * Vagyis egy érték javaslat közvetlenül átírja a határidőt. Ha nem kötnénk időhöz, egy
 * utólagos érték javaslat visszamenőleg megváltoztatná egy már lezárt döntés szabályát.
 * *(Csaba vette észre, 2026-08-28.)*
 *
 * @param {Array<Object>} esemenyek
 * @returns {Map<string, Array<Object>>} entitás azonosító → érték javaslat események
 */
function ertekJavaslatokGyujtese(esemenyek) {
  const entitasonkent = new Map();

  for (const e of esemenyek) {
    if (e.tipus !== 'ErtekJavaslat') continue;

    const entitas = e.adat.entitas;
    if (!entitasonkent.has(entitas)) entitasonkent.set(entitas, []);
    entitasonkent.get(entitas).push(e);
  }

  return entitasonkent;
}

/**
 * Entitásonként összegyűjti a TUDATPONT-RENDEZÉSEKET.
 *
 * MIÉRT KELL EZ A DÖNTÉSHEZ? Mert a részvételi arány NEVEZŐJE az aktív tulajdonosokból
 * jön — vagyis a tudatpont-rendezés ugyanúgy befolyásolja a bizonyossági mutatót és
 * ezen keresztül a határidőt, mint egy szavazat. Ha csak a szavazatokat kötnénk időhöz,
 * a lezárt döntés egy utólagos tudatpont-rendezéstől újranyílna. (Mérve, 2026-08-28:
 * pontosan ez történt — az önpróba buktatta le.)
 *
 * @param {Array<Object>} esemenyek
 * @returns {Map<string, Array<Object>>} entitás azonosító → tudatpont-események
 */
function tudatpontokGyujtese(esemenyek) {
  const entitasonkent = new Map();

  for (const e of esemenyek) {
    if (e.tipus !== 'TudatpontRendezes') continue;

    const entitas = e.adat.entitas;
    if (!entitasonkent.has(entitas)) entitasonkent.set(entitas, []);
    entitasonkent.get(entitas).push(e);
  }

  return entitasonkent;
}

/**
 * Események IDŐRENDBE rendezése.
 *
 * ⚠️ Az azonos idő HOLTVERSENY-DÖNTŐJE az azonosító. Enélkül a sorrend a tömb
 * sorrendjétől függne — és a lezárás ugyanúgy gépenként mást adna, mint amit az
 * elágazásnál már egyszer megjavítottunk.
 *
 * @param {Array<Object>} szavazatok
 * @returns {Array<Object>}
 */
function idorendbe(szavazatok) {
  return [...szavazatok].sort((a, b) => {
    if (a.ido !== b.ido) return a.ido - b.ido;
    // ⭐⭐ AZONOS IDŐ → SZERZŐ, majd A SAJÁT LÁNC SORRENDJE (2026-09-07).
    //
    // ⚠️ Ez nem szépészet, hanem KÉT hiba javítása, amit ugyanaz a próba buktatott le:
    //
    // 1. Aki egyszerre teszi rá a tudatpontját ÉS szavaz (ugyanaz az ezredmásodperc — a
    //    felületen ez a normális eset), annál a puszta azonosító-döntő **fordítva is
    //    sorolhatta**: előbb a szavazat, aztán a pont. Mivel a szavazat jogosultsága a
    //    LEADÁS pillanatában dől el, a szavazata némán kiesett volna. A saját láncban
    //    viszont VAN sorrend, és azt csak a szerző írhatja: a `sorszam`.
    //
    // 2. ⛔⛔ ÉS A CSAPDA, AMI EBBŐL LETT: ha csak AZONOS SZERZŐNÉL néznénk a sorszámot,
    //    egyébként az azonosítót, a rendezés **nem lenne tranzitív** — X < Y (sorszám),
    //    Y < Z és Z < X (azonosító) egyszerre igaz lehet. Egy ilyen körnél a `sort`
    //    eredménye tetszőleges, vagyis **két gép más sorrendet kapna ugyanabból a
    //    halmazból**. Mérve: ugyanaz a próba hol átment, hol elbukott, a kulcsoktól
    //    függően. ⭐ Ezért a szerző az ELSŐ döntő: így minden szerző eseményei egyben
    //    maradnak, a láncsorrend érvényesül, és a reláció totális.
    if (a.szerzo !== b.szerzo) return a.szerzo < b.szerzo ? -1 : 1;
    if (a.sorszam !== b.sorszam) return a.sorszam - b.sorszam;
    return a.azonosito < b.azonosito ? -1 : 1;
  });
}

// ===================================
// EGY JAVASLAT ÁLLÁSA — adott szavazat-halmazból
// ===================================

/**
 * Kiszámolja a javaslat állását EGY szavazat-halmazból: a számokat, a küszöbök
 * teljesülését, a bizonyossági mutatót, a döntési időt és a határidőt.
 *
 * Tiszta függvény, és SZÁNDÉKOSAN nem tud a „mostról": ugyanezt használja a lezárás
 * lépésenkénti számítása és a végeredmény is. Egy forrás — így a kettő nem csúszhat el.
 *
 * @param {Object} javaslatEsemeny
 * @param {Map<string, string>} emberenkent - szerző → 'Tamogat' | 'Ellenez' | 'Tartozkodik'
 * @param {Set<string>} aktivHalmaz - az érintett entitás aktív tulajdonosai
 * @param {Object} kuszobok
 * @returns {Object}
 */
function allasSzamitasa(javaslatEsemeny, emberenkent, aktivHalmaz, kuszobok) {
  let tamogatok = 0, ellenzok = 0, tartozkodok = 0;
  for (const tipus of emberenkent.values()) {
    if (tipus === 'Tamogat') tamogatok++;
    else if (tipus === 'Ellenez') ellenzok++;
    else if (tipus === 'Tartozkodik') tartozkodok++;
  }
  return allasSzamokbol(javaslatEsemeny, { tamogatok, ellenzok, tartozkodok }, aktivHalmaz.size, kuszobok);
}

/**
 * ⭐ D95/1: AZ ÁLLÁS A SZÁMOKBÓL — a fenti magja, külön: a nagy szelet összegző tartója a lezárási összegzés
 * számaiból UGYANEZZEL a képlettel számol (egy forrás — a kettő nem csúszhat el).
 * @param {Object} javaslatEsemeny
 * @param {{tamogatok: number, ellenzok: number, tartozkodok: number}} szavazatSzamok
 * @param {number} nevezo - az aktív tulajdonosok ∪ a szavazók száma
 * @param {Object} kuszobok
 */
export function allasSzamokbol(javaslatEsemeny, { tamogatok, ellenzok, tartozkodok }, nevezo, kuszobok) {
  // ----- 1. SZAVAZATOK MEGSZÁMOLÁSA -----
  //
  // ⭐ Ide MÁR CSAK JOGOSULT szavazat érkezik: a hívó (`reszekSzamitasa`) a LEADÁS
  // pillanatában dönti el, beleszámít-e — pontosan úgy, ahogy a prototípus a
  // `szavazatService`-ben a leadáskor ellenőriz, és a tárolt szavazatot később már nem
  // kérdőjelezi meg. ⛔ Ez fontos: ha a lezáráskori állapot döntene, akkor a tudatpontom
  // elvételével **visszavonhatnám a szavazatomat** — pedig a szabály az, hogy
  // *„megváltoztatható, de nem vonható vissza"*.
  const szavazok = tamogatok + ellenzok + tartozkodok;

  // ----- 2. A RÉSZVÉTELI ARÁNY NEVEZŐJE: AKTÍV TULAJDONOSOK ∪ SZAVAZÓK -----
  // A passzív figyelők kimaradnak (nem korlátozzák a döntést), de aki szavazott, az
  // résztvevő — ezért az unió; így a számláló mindig ⊆ a nevező. ⭐ A prototípus ezt
  // kétszeresen biztosítja: a szavazás maga **aktívvá billenti** a szavazót minden
  // érintett entitáson (`szerepAktivalasa`: *„minden döntés-alakító tett"*), az unió
  // pedig azt is elkapja, aki a szavazása UTÁN vált passzívra. A halmazt a hívó adja.

  // ----- 3. AZ ELFOGADÁS FELTÉTELE — EGÉSZ ARITMETIKÁVAL -----
  //
  // ⭐⭐ D134 (ET-2/6 — a tartózkodás, Csaba, 2026-11-08): *„a tartózkodás, a támogatottsági arányt nem módosítja, a
  // részvételt viszont növeli, ezért a bizonyossági mutatót is növeli, ezért rövidebb lesz a döntési idő.”* A támogatottság
  // tehát az igenek aránya az ÁLLÁST FOGLALÓK (igen + nem) között — a tartózkodó a nevezőben sincs. ⛔ Eddig (a prototípus
  // szerint) a tartózkodó a nevezőben volt, így a tartózkodás az elfogadás ELLEN hatott: 5 igen, 4 nem, 2 tartózkodik =
  // 5/11 = 45% → elvetve, pedig az igenek többen voltak a nemeknél. Ha senki nem mondott se igent, se nemet, nincs elfogadás.
  //
  // Ahelyett, hogy százalékot számolnánk és kerekítenénk, kereszt-szorzunk:
  //   tamogatok / allastFoglalok >= kuszob / 100   ⟺   tamogatok * 100 >= kuszob * allastFoglalok
  // Így a döntést SOHA nem befolyásolja kerekítés.
  //
  // ⭐⭐ D134 (a két szavazás külön): az ÁLTALÁNOS javaslat a SAJÁT küszöbeivel dönt (az érték javaslat külön készlete —
  // alapból 51% és 10%), a szerkesztési a szerkesztésiekkel. A képlet ugyanaz.
  const altalanos = javaslatEsemeny?.adat?.fajta === 'altalanos';
  const elfogadasiKuszob = altalanos ? kuszobok.altalanosElfogadasiKuszob : kuszobok.elfogadasiKuszob;
  const reszveteliKuszob = altalanos ? kuszobok.altalanosReszveteliKuszob : kuszobok.reszveteliKuszob;
  const allastFoglalok = tamogatok + ellenzok;
  const tamogatottsagTeljesul = allastFoglalok > 0
    && tamogatok * 100 >= elfogadasiKuszob * allastFoglalok;
  // A részvételbe a tartózkodó IS beleszámít (a `szavazok` mindhármat összeadja) — ez nem változott.
  const reszvetelTeljesul = nevezo > 0
    ? szavazok * 100 >= reszveteliKuszob * nevezo
    : false;
  const kuszobTeljesul = tamogatottsagTeljesul && reszvetelTeljesul;

  // ----- 4. ARÁNYOK A MEGJELENÍTÉSHEZ (ezrelékben, kerekítve) -----
  // Ezek NEM döntenek semmiről — csak mutatják az állását. ⭐ D134 (ET-2/6): a támogatói és az ellenzői arány az állást
  // foglalók között (a kettő együtt 1000 — a kártya ugyanazt mutatja, amiről a küszöb dönt), a tartózkodói arány a szavazók
  // között (hányan nem foglaltak állást a szavazók közül).
  const ezrelek = (szamlalo, nevezoErtek) =>
    nevezoErtek > 0 ? Math.round((szamlalo * 1000) / nevezoErtek) : 0;

  const tamogatottsagEzrelek = ezrelek(tamogatok, allastFoglalok);
  const ellenzoiEzrelek = ezrelek(ellenzok, allastFoglalok);
  const tartozkodoiEzrelek = ezrelek(tartozkodok, szavazok);
  const reszveteliEzrelek = ezrelek(szavazok, nevezo);

  // ----- 5. BIZONYOSSÁGI MUTATÓ -----
  // Egyértelműség = az igenek és a nemek KÜLÖNBSÉGE az állást foglalók között (0 = döntetlen, 1000 = egyöntetű).
  // ⭐ D134 (ET-2/6): a tartózkodás ebbe sem számít — de a részvételbe igen, ezért a tartózkodás NÖVELI a bizonyosságot, és
  // RÖVIDÍTI a döntési időt (eddig csökkentette). ⚠️ Közvetlenül a különbségből, nem a két kerekített arányéból (az ±1
  // ezreléket csúszhatott): 5 igen, 4 nem → 1/9 = 111‰.
  const egyertelmusegEzrelek = ezrelek(Math.abs(tamogatok - ellenzok), allastFoglalok);
  const bizonyossagiMutato = Math.round((egyertelmusegEzrelek + reszveteliEzrelek) / 2);

  // ----- 6. DÖNTÉSI IDŐ -----
  // Minél egyértelműbb az eredmény és minél magasabb a részvétel, annál hamarabb
  // zárul a döntés — a minimum és a maximum között (D4 bizonyossági mutatója).
  // ⭐⭐ D134 (9.): az ÁLTALÁNOSNÁL rögzített szavazási idő, a bizonyossági mutató nélkül (itt csak kijelzés) — egy
  // álláspontnál a gyorsaság nem fontos, a véleményeknek idő kell. A korai zárást (ha a körben mindenki szavazott) a hívó
  // számolja (`reszekSzamitasa`): ahhoz az is kell, MIKOR lett mindenki szavazó — azt a számok nem tudják.
  const tartomany = Math.max(0, kuszobok.maximumDontesiIdo - kuszobok.minimumDontesiIdo);
  const dontesiIdo = altalanos
    ? kuszobok.szavazasiIdo
    : kuszobok.minimumDontesiIdo + Math.floor((tartomany * (1000 - bizonyossagiMutato)) / 1000);

  const lezarasIdeje = javaslatEsemeny.ido + dontesiIdo * 1000;

  return {
    tamogatok, ellenzok, tartozkodok, szavazok, nevezo,
    tamogatottsagEzrelek, ellenzoiEzrelek, tartozkodoiEzrelek, reszveteliEzrelek,
    bizonyossagiMutato,
    tamogatottsagTeljesul, reszvetelTeljesul, kuszobTeljesul,
    dontesiIdo, lezarasIdeje,
    // ⭐⭐ D134 (9.): a kör (a nevező) minden tagja szavazott-e — az általános korai zárásához (a nevező ⊇ a szavazók)
    mindenkiSzavazott: nevezo > 0 && szavazok >= nevezo
  };
}

// ===================================
// ⭐ A LEZÁRÁS — IDŐRENDBEN (Csaba jóváhagyása, 2026-08-28)
// ===================================
//
// A PROBLÉMA, AMIT MEGOLD. A döntési idő a bizonyossági mutatóból számítódik, a
// bizonyosság a szavazatokból — a szavazatok viszont a határidő UTÁN is megérkezhetnek.
// Emiatt a határidő visszamenőleg mozgott: mérve (2026-08-28) egy elvetett javaslat egy
// utólagos szavazattól ELFOGADVA lett, majd egy továbbitól újra elvetve. Az egyezmény
// megszületett, majd megszűnt létezni.
//
// A SZABÁLY. A szavazatokat idő szerint (azonos időnél azonosító szerint) sorba
// rendezzük, és lépésenként újraszámoljuk a határidőt az addigi állásból. Az első
// szavazat, aminek az ideje TÚL VAN az akkor érvényes határidőn, már nem számít bele —
// és a lezárás ideje az a határidő. Így a határidő utáni szavazat nem mozdíthatja a
// határidőt, és a lezárt döntés nem fordul vissza.
//
// ⚠️ MIT NEM OLD MEG. Az `ido` a szerző órája, tehát hazudható: valaki visszadátumozhat
// egy szavazatot, hogy még beleférjen. Ez ellen a saját lánc idő-monotonitása véd
// (allapotSzamitas.js) — de csak részben: friss kulccsal vagy hosszú inaktivitás után
// szabadon visszadátumozható. A teljes válasz a kötegelés (D21, Szakasz 4). Addig ez
// drágítja a csalást, nem zárja — és ezt így is mondjuk ki.
//
// ⚠️ ÉS AMI NEM HIBA. Egy késve MEGÉRKEZŐ, de a határidőn belüli időbélyegű szavazat
// jogosan módosítja az eredményt. A követelmény nem az, hogy az eredmény soha ne
// változzon, hanem hogy UGYANABBÓL AZ ESEMÉNYHALMAZBÓL mindenki ugyanazt kapja (D17).

// ===================================
// ⭐⭐⭐ A TÖREDÉK-MODELL: ÉRINTETTENKÉNT KÜLÖN ÁLLÁS (2026-09-07)
// ===================================
//
// ⛔⛔ EZ A PROTOTÍPUS LEGFONTOSABB LOGIKAI KAPCSOLATA, amit elsőre elrontottam.
//
// Egy több entitást érintő javaslat a prototípusban **nem egy szavazás**. A
// `javaslatService.js` minden érintetthez KÜLÖN TÖREDÉK-JAVASLATOT hoz létre, és onnantól:
//
//   - a töredék típusa **az adott entitás művelete**, a szülője **az adott entitás**;
//   - **szavazni töredékenként lehet**, és a jogosultság ott már csak arra az EGY
//     entitásra kérdez rá (`szavazatService.js`: végigmegy a csoport töredékein, a
//     jogosultakra leadja, a többit **átugorja** — hibát csak akkor dob, ha egyikre sem);
//   - a **küszöb és a részvételi arány is töredékenként** számítódik, az adott entitás
//     saját tulajdonosaival és saját érték javaslataival;
//   - a **lezárás ideje közös**: a leghosszabb döntési idő (`kozosDontesiIdo` = MAX);
//   - és a csoport **akkor és csak akkor elfogadott, ha MINDEN töredék teljesíti a SAJÁT
//     küszöbeit** (`javaslatIdozitesService.js`).
//
// ⭐ A METSZET tehát CSAK A JAVASLAT BEADÁSÁRA vonatkozik (`szabalyok.js`) — a döntés
// entitásonként külön dől el, és **ÉS**-sel áll össze. *Aki a gondolatot tartja, az dönt a
// sorsáról — akkor is, ha a javaslat egy másik gondolatot is érint.*
//
// ⚠️ AMIT ÁT KELLETT ALAKÍTANI: a koinoban NINCS N darab tárolt töredék, mert egy aláírt
// `Javaslat` esemény van. A töredék a Mongo tárolási kényszere volt; a **logikai kapcsolat**
// viszont átjön: N tárolt rekord helyett N SZÁMÍTOTT RÉSZ. Ugyanaz a minta, mint a D17-nél
// — ami ott adatbázis-sor, az itt számítás. És a szavazat is egy esemény: a prototípus
// „minden jogosult töredékre leadja" lépése itt annyi, hogy a szavazat **abban a részben**
// számít, ahol a szavazónak van pontja.

/**
 * Végigmegy a javaslatot érintő eseményeken IDŐRENDBEN a közös lezárásig, és
 * érintettenként külön állást ad vissza.
 *
 * HÁROM ESEMÉNY-FAJTA SZÁMÍT, és mind ugyanazon a szabályon megy át:
 *   - a SZAVAZAT (a részvétel számlálója),
 *   - a TUDATPONT-RENDEZÉS az érintett entitáson (a nevezője: ki aktív tulajdonos —
 *     és ide tartozik az aktív ↔ passzív váltás is, mert azt is ez az esemény hordozza),
 *   - az ÉRTÉK JAVASLAT az érintett entitáson (a küszöbök, köztük a MIN/MAX DÖNTÉSI IDŐ).
 * Mindhárom mozdítja a határidőt, ezért a lezárás után érkezőt mindháromnál figyelmen
 * kívül kell hagyni — különben a döntés újranyílik.
 *
 * @param {Object} javaslatEsemeny
 * @param {Array<{entitas: string, muvelet: string, valtozas: Object|null}>} kik - az érintettek
 * @param {Array<Object>} szavazatok - a javaslat szavazat-eseményei (szűretlenül)
 * @param {Array<Object>} tudatpontok - az érintett entitások tudatpont-eseményei
 * @param {Array<Object>} ertekJavaslatEsemenyek - az érintett entitások érték javaslatai
 * @returns {{reszek: Array<Object>, lezarasIdeje: number, dontesiIdo: number,
 *            kuszobTeljesul: boolean, kesoiSzavazatok: number}}
 */
/**
 * Egy oldal különválói: akik így szavaztak ÉS kértek külön ágat.
 *
 * ⛔ A TARTÓZKODÓ SOHA nem szerepelhet — de erre külön szűrni sem kell: a hívó mindig
 * `'Ellenez'`-t vagy `'Tamogat'`-ot ad. ⚠️ A `muveletek.js` a tartózkodónál amúgy is
 * hamisra állítja az igényt; itt a **szavazat fajtája** zárja ki.
 *
 * ⭐ SORBA RENDEZVE, mert ez az egyezménybe kerül: minden gépen ugyanúgy kell kinéznie.
 */
function kulonvaloOldal(szavazatok, igenyek, fajta) {
  return [...szavazatok]
    .filter(([szerzo, sz]) => sz === fajta && igenyek.get(szerzo))
    .map(([szerzo]) => szerzo)
    .sort();
}

function reszekSzamitasa(javaslatEsemeny, kik, szavazatok, tudatpontok, ertekJavaslatEsemenyek,
                         javaslatPontok = [], lezarasRogzitve = null, alapKuszobok = ALAP_KUSZOBOK, kezikonyv = null,
                         eloIg = null) {
  const entitasok = kik.map((r) => r.entitas);
  const sor = idorendbe([...szavazatok, ...tudatpontok, ...ertekJavaslatEsemenyek, ...javaslatPontok]);
  // ⭐⭐ D134 (a két szavazás külön): az ÁLTALÁNOS javaslat saját úton dől el — a jog a helyen tett pontból (a javaslaton nem
  // kell — 6.), rögzített szavazási idő vagy korai zárás, ha a körben mindenki szavazott (9.), utána ÉLŐ ÁLLÁS (10., `eloIg`).
  const altalanos = javaslatEsemeny?.adat?.fajta === 'altalanos';

  // ⭐⭐ D85/2 (Csaba, 2026-10-02): A SZAVAZATI JOG A JAVASLATON IS PONTOT KÍVÁN — egy érintettnél a
  // javaslaton, többnél a rész TÖREDÉKÉN. *„így a javaslat is több helyen lesz tudatpontosan tárolva"*
  // (D3: a tudatpont tárolási vállalás). ⚠️ A nevező NEM változik: az érintett aktív tulajdonosai
  // maradnak — különben a részvétel mindig 100% lenne.
  const reszJavaslata = new Map();     // a javaslat-entitás azonosítója → az érintett (a rész)
  const javaslatEntitasa = new Map();  // az érintett (a rész) → a javaslat-entitás azonosítója
  for (const je of javaslatEntitasai(javaslatEsemeny)) {
    if (!je.resz) continue;
    reszJavaslata.set(je.azonosito, je.resz.entitas);
    javaslatEntitasa.set(je.resz.entitas, je.azonosito);
  }

  // ----- ENTITÁSONKÉNT KÜLÖN KÖNYVELÉS -----
  // ⭐ Külön térkép entitásonként (nem összetett kulcs): így a „ki tulajdonos ITT?"
  // kérdés egy lépés, és a rész-állások egymástól függetlenül olvashatók.
  const uresen = () => new Map(entitasok.map((az) => [az, new Map()]));
  const tulajdonosok = uresen();      // entitás → (szerző → { pont, szerep, azonosito }) — ⭐⭐ D128: a láncai összege
  const lancTulajdonosok = uresen();  // ⭐⭐ D128 (①b (3)): entitás → (lánc → { szerzo, pont, szerep, sorszam, azonosito })
  const ertekJavaslatok = uresen();   // entitás → (szerző → { ertekek, sorszam })
  const reszSzavazatok = uresen();    // entitás → (szerző → 'Tamogat' | …)
  const reszSzavazatEsemenyek = uresen(); // ⭐ D95/1: entitás → (szerző → a beszámított szavazat azonosítója)
  const javaslatTulajdonosok = uresen(); // entitás (a rész) → (szerző → { pont }) a javaslat-entitásán — a láncai összege
  const javaslatLancTulajdonosok = uresen(); // ⭐⭐ D128 (①b (3)): entitás (a rész) → (lánc → { szerzo, pont, sorszam })

  /**
   * ⭐⭐ D128 (①b (3)): az azonosság pontja egy entitáson = a láncai (készülékei) utolsó pontjainak ÖSSZEGE. A szerep aktív, ha
   * bármely pozitív lánca aktív; az azonosító (a nevező bizonyítéka — D95/1) a legkisebb azonosítójú pozitív aktív láncáé.
   */
  const azonossagPontja = (lancok, szerzo) => {
    let pont = 0, aktivAz = null, barmelyAz = null;
    for (const t of lancok.values()) {
      if (t.szerzo !== szerzo || !(t.pont > 0)) continue;
      pont += t.pont;
      if (barmelyAz === null || t.azonosito < barmelyAz) barmelyAz = t.azonosito;
      if (t.szerep === 'aktiv' && (aktivAz === null || t.azonosito < aktivAz)) aktivAz = t.azonosito;
    }
    return { pont, szerep: aktivAz !== null ? 'aktiv' : 'passziv', azonosito: aktivAz ?? barmelyAz };
  };
  const kulonAgot = uresen();         // entitás → (szerző → kért-e külön ágat)
  const szavazatUtolso = new Map();   // szerző → az eddig figyelembe vett szavazata (⭐⭐ D128: két készülék között az idő dönt)

  /**
   * ⭐ A NEVEZŐ EGY RÉSZBEN: az entitás aktív tulajdonosai ∪ az itt számító szavazók.
   * A passzív figyelő kimarad (nem korlátozza a döntést), de a szavazás **aktívvá tesz**
   * — a prototípusban ez tényleges szerep-billentés (`szerepAktivalasa`), itt az unió.
   */
  const aktivHalmazItt = (entitas) => {
    const halmaz = new Set();
    for (const [szerzo, adat] of tulajdonosok.get(entitas)) {
      if (adat.pont > 0 && adat.szerep === 'aktiv') halmaz.add(szerzo);
    }
    for (const szerzo of reszSzavazatok.get(entitas).keys()) halmaz.add(szerzo);
    return halmaz;
  };

  /**
   * Az érvényes küszöbök EGY RÉSZBEN: az entitás TULAJDONOSAINAK érték javaslat-mediánja
   * (D4) — pontosan az, amit a prototípus az adott entitás hisztogramjából olvas ki.
   *
   * Az érték javaslatokat akkor is megjegyezzük, ha a szerzőjüknek épp nincs pontja —
   * csak a SZÁMOLÁSKOR szűrünk. Így mindegy, hogy egy azonos időpontú tudatpont és
   * érték javaslat közül melyik kerül előre a sorban. ⭐ A szerep itt nem számít: a
   * passzív figyelőnek is van véleménye a küszöbről.
   *
   * ⚠️ A szűrő a BEADOTT érték javaslatokon megy végig, nem a tulajdonosokon: aki nem adott
   * be sajátot, az nem szerepel a mediánban. Az `ALAP_KUSZOBOK` tehát tartalék, nem súly.
   * *(Megmérve: `meres/kuszobMeres.js`, az `eredmenyek.md` 14. szakasza.)*
   */
  const kuszobokItt = (entitas) => {
    const ervenyesek = [];
    for (const [szerzo, bejegyzes] of ertekJavaslatok.get(entitas)) {
      if ((tulajdonosok.get(entitas).get(szerzo)?.pont ?? 0) > 0) ervenyesek.push(bejegyzes.ertekek);
    }

    // ⭐ D118/2: a koino alapértékei (a születéséből); ⭐⭐ D129 (MA8 (B)): a kézikönyv-entitásé a kézikönyv óvatosabb alap-küszöbe
    // — ⭐ D134: az alappal kiegészítve (a kézikönyv állandói az általános küszöböket nem viszik; a régi születés sem)
    const eredmeny = { ...alapKuszobok, ...(kezikonyv?.azonositok.has(entitas) ? kezikonyv.kuszobok : {}) };
    for (const nev of KUSZOB_NEVEK) {
      const szamok = ervenyesek
        .map((ertekek) => ertekek?.[nev])
        .filter((szam) => typeof szam === 'number');
      // Hiányzó mezőnél marad az alapérték — a `null` nem írhatja felül (különben a
      // kereszt-szorzás NaN-t adna, és a döntés némán elromlana).
      if (szamok.length) eredmeny[nev] = median(szamok);
    }
    return eredmeny;
  };

  /** A pillanatnyi rész-állások — entitásonként egy. */
  const allasokMost = () => kik.map((r) => {
    const kuszobok = kuszobokItt(r.entitas);
    return {
      entitas: r.entitas,
      muvelet: r.muvelet,
      valtozas: r.valtozas ?? null,
      kuszobok,
      // ⭐⭐ A KÜLÖNVÁLÓK — akik ELLENEZTÉK és kértek külön ágat.
      //
      // ⛔ A TARTÓZKODÓ SOHA — akkor sem, ha az esemény azt mondja. A `muveletek.js` már
      // hamisra állítja, de egy kézzel írt esemény hazudhat: *amit a számítás nem
      // ellenőriz, az nem szabály, csak illemtan.*
      //
      // ⚠️ A prototípus szimmetriája: elfogadott javaslatnál az ELLENZŐK viszik a RÉGI
      // állapotot; elvetettnél a TÁMOGATÓK a módosítottat. ⏸️ Ma az elsőt építjük.
      //
      // ⭐ SORBA RENDEZETT lista (nem `Map`), mert ez az egyezménybe kerül: minden gépen
      // ugyanúgy kell kinéznie, és sorosíthatónak kell lennie.
      // ⭐⭐ MINDKÉT OLDAL — mert a szimmetria a döntés kimenetétől függ:
      //   · ELFOGADOTT javaslatnál az ELLENZŐK viszik a RÉGI változatot;
      //   · ELVETETTNÉL a TÁMOGATÓK viszik a MÓDOSÍTOTTAT.
      // ⭐ A döntés-réteg mindkét listát megadja, a végrehajtás a kimenet szerint választ:
      // *a vesztes oldal léphet külön ágra.*
      kulonvalok: {
        ellenzok: kulonvaloOldal(reszSzavazatok.get(r.entitas), kulonAgot.get(r.entitas), 'Ellenez'),
        tamogatok: kulonvaloOldal(reszSzavazatok.get(r.entitas), kulonAgot.get(r.entitas), 'Tamogat')
      },
      allas: allasSzamitasa(javaslatEsemeny, reszSzavazatok.get(r.entitas),
        aktivHalmazItt(r.entitas), kuszobok)
    };
  });

  // ⭐⭐ A KÖZÖS LEZÁRÁS: a LEGHOSSZABB rész-döntési idő (a prototípus `kozosDontesiIdo`
  // MAX-a). Amíg a leglassabb rész nyitva van, addig a többire is lehet szavazni — a
  // csoport egyben dől el.
  const kozosLezaras = (reszek) => Math.max(...reszek.map((r) => r.allas.lezarasIdeje));

  // ⭐ D95/1: ha a közös lezárás ISMERT (egy nagy szeletű rész ellenőrzött lezárási összegzéséből), a többi rész ehhez
  // igazodik — különben a hiányzó rész hozzájárulása nélkül más határidőt számolnánk, és mást vágnánk le.
  // ⭐⭐ D134 (9.): az ÁLTALÁNOS korábban zárul, ha a kör (minden részben a nevező) minden tagja szavazott — annak az eseménynek
  // az idején, amelyik után ez igaz (`ido`). Ha egy későbbi, azonos idejű esemény új aktív tulajdonost hoz, a zárás visszaáll a
  // határidőre — az időrend teljes, tehát mindenki ugyanazt kapja.
  const lezarasa = (reszek, ido = null) => {
    if (lezarasRogzitve !== null && lezarasRogzitve !== undefined) return lezarasRogzitve;
    const hatarido = kozosLezaras(reszek);
    if (altalanos && ido !== null && reszek.every((r) => r.allas.mindenkiSzavazott)) return Math.min(hatarido, ido);
    return hatarido;
  };
  let reszek = allasokMost();
  let lezarasIdeje = lezarasa(reszek);
  let index = 0;
  let kesoiSzavazatok = 0;
  // ⭐ D85 T3 (B): mely rész mondott VALAHA igent a lezárásig — a „nem ismert” javaslatnál ebből tudjuk
  // kimondani, hogy az ismert rész(ek) eddig nem engedték (akkor az entitás biztosan nem változott).
  const valaha = new Set();
  const valahaJegyez = () => { for (const r of reszek) if (r.allas.kuszobTeljesul) valaha.add(r.entitas); };
  valahaJegyez();

  /**
   * ⭐ EGY ESEMÉNY FELDOLGOZÁSA — a döntés ciklusa és (⭐⭐ D134) az általános élő állása ugyanezzel megy: a lezárásig a döntés,
   * utána (az `eloIg`-ig) a mostani állás. Hamisat ad, ha az esemény semmit nem változtatott (a régi ciklus `continue`-ja) —
   * akkor a hívó nem számol újra.
   * @param {Object} esemeny
   * @returns {boolean}
   */
  const feldolgoz = (esemeny) => {
    // A saját láncban az utolsó számít: egy kisebb sorszámú esemény nem írhatja felül
    // a nagyobbat (a meggondolás joga előre él, nem visszafelé).
    if (esemeny.tipus === 'Szavazat') {
      const eddigi = szavazatUtolso.get(esemeny.szerzo);
      if (eddigi !== undefined && !kesobbiAllitas(esemeny, eddigi)) return false;
      szavazatUtolso.set(esemeny.szerzo, esemeny);

      // ⭐⭐ EGY SZAVAZÁS → MINDEN JOGOSULT RÉSZRE, a többi ÁTUGORVA. Szó szerint a
      // prototípus `szavazatService`-e: „jogosultToredekek" / „atugrottToredekek".
      // ⛔ A jogosultság a LEADÁS pillanatában dől el, és utólag nem íródik felül —
      // különben a tudatpontom elvétele a szavazatom visszavonása lenne.
      // ⚠️ A szerep itt NEM számít: a prototípus jogosultság-ellenőrzése csak pontot néz
      // (`eemberHozzajarulasaEntitason`), a passzív figyelő szavazhat — sőt a szavazással
      // épp aktívvá válik.
      // ⭐⭐ D85/2 (T2): ha a szavazat a saját bizonyítékát hozza (lánc-gyökérrel), a jog ABBÓL dől
      // el — a szavazó aláírt kiosztásából, a leadás pillanatában —, nem a pont-eseményekből. Így a
      // gondolat nem szavazó tartói is kiszámolják, akkor is, ha a javaslat pontjai nincsenek meg
      // náluk; és mindenki ugyanazt (a szavazat ugyanaz mindenhol). A régi (gyökér nélküli) szavazatnál
      // a pont-események döntenek, mint eddig.
      // ⭐⭐ D134 (6.): az ÁLTALÁNOSNÁL a javaslatra NEM kell pont — a kör a hely tulajdonosai; a jog a helyen tett pontból.
      const sajat = szavazatSajatPontjai(esemeny);
      for (const entitas of entitasok) {
        if (sajat) {
          if ((sajat.get(entitas) ?? 0) <= 0) continue;
          if (!altalanos && (sajat.get(javaslatEntitasa.get(entitas)) ?? 0) <= 0) continue;
        } else {
          if ((tulajdonosok.get(entitas).get(esemeny.szerzo)?.pont ?? 0) <= 0) continue;
          // ⭐ D85/2: és a rész javaslat-entitásán (a javaslaton / a töredékén) is pont kell — a szerkesztésinél.
          if (!altalanos && (javaslatTulajdonosok.get(entitas).get(esemeny.szerzo)?.pont ?? 0) <= 0) continue;
        }
        reszSzavazatok.get(entitas).set(esemeny.szerzo, esemeny.adat.szavazat);
        reszSzavazatEsemenyek.get(entitas).set(esemeny.szerzo, esemeny.azonosito);
        // ⭐⭐ A KÜLÖNVÁLÁSI IGÉNY IS ELTEVŐDIK (2026-09-08) — a különválás ebből tudja
        // meg, ki lép külön ágra, ha a döntés ellene megy. ⛔ Tartózkodásnál a művelet
        // már hamisra állította (`muveletek.js`), de a SZÁMÍTÁS is ellenőrzi lentebb:
        // egy kézzel írt esemény hazudhat.
        kulonAgot.get(entitas).set(esemeny.szerzo, esemeny.adat.kulonvalasIgeny === true);
      }

    } else if (esemeny.tipus === 'TudatpontRendezes' && reszJavaslata.has(esemeny.adat.entitas)) {
      // ⭐ D85/2: pont a rész javaslat-entitásán — a szavazati jog második feltétele. A nevezőt NEM
      // mozdítja (az az érintett tulajdonosaié), csak azt, hogy kinek a szavazata számít.
      // ⭐⭐ D128 (①b (3)): láncónként az utolsó (a sorszám egy láncon belül dönt), az azonosságé a láncai összege.
      const resz = reszJavaslata.get(esemeny.adat.entitas);
      const lancok = javaslatLancTulajdonosok.get(resz);
      const eddigi = lancok.get(lancKulcsa(esemeny));
      if (eddigi !== undefined && esemeny.sorszam <= eddigi.sorszam) return false;
      lancok.set(lancKulcsa(esemeny), { szerzo: esemeny.szerzo, pont: esemeny.adat.pont, szerep: 'aktiv', sorszam: esemeny.sorszam,
        azonosito: esemeny.azonosito });
      javaslatTulajdonosok.get(resz).set(esemeny.szerzo, { pont: azonossagPontja(lancok, esemeny.szerzo).pont });

    } else if (esemeny.tipus === 'TudatpontRendezes') {
      const lancok = lancTulajdonosok.get(esemeny.adat.entitas);
      if (!lancok) return false;                   // nem a mi érintettünkről szól
      // ⭐⭐ D128 (①b (3)): láncónként az utolsó (a sorszám egy láncon belül dönt), az azonosságé a láncai összege.
      const eddigi = lancok.get(lancKulcsa(esemeny));
      if (eddigi !== undefined && esemeny.sorszam <= eddigi.sorszam) return false;
      lancok.set(lancKulcsa(esemeny), {
        szerzo: esemeny.szerzo,
        pont: esemeny.adat.pont,
        szerep: esemeny.adat.szerep === 'passziv' ? 'passziv' : 'aktiv',
        sorszam: esemeny.sorszam,
        azonosito: esemeny.azonosito
      });
      tulajdonosok.get(esemeny.adat.entitas).set(esemeny.szerzo, azonossagPontja(lancok, esemeny.szerzo));

    } else {
      const terkep = ertekJavaslatok.get(esemeny.adat.entitas);
      if (!terkep) return false;                   // nem a mi érintettünkről szól
      // ⭐⭐ D128 (9.5): az azonosság utolsó állítása — egy láncon a sorszám, két készülék között az idő (`kesobbiAllitas`).
      const eddigi = terkep.get(esemeny.szerzo);
      if (eddigi !== undefined && !kesobbiAllitas(esemeny, eddigi.esemeny)) return false;
      terkep.set(esemeny.szerzo, {
        esemeny,
        ertekek: esemeny.adat.ertekek,
        sorszam: esemeny.sorszam,
        azonosito: esemeny.azonosito
      });
    }
    return true;
  };

  for (; index < sor.length; index++) {
    const esemeny = sor[index];

    // A HATÁRIDŐ UTÁN érkezett esemény nem számít — és mivel időrendben megyünk,
    // innentől MINDEGYIK késői. Itt zárul a döntés.
    if (esemeny.ido > lezarasIdeje) break;
    if (!feldolgoz(esemeny)) continue;

    reszek = allasokMost();
    lezarasIdeje = lezarasa(reszek, esemeny.ido);
    valahaJegyez();
  }

  // Hány SZAVAZAT maradt a lezáráson kívül (a késői tudatpont-rendezés nem „szavazat"). ⭐⭐ D134 (10.): az általánosnál a
  // lezárás utáni szavazat nem késői — az élő állásba számít (lent).
  if (!altalanos) {
    for (let i = index; i < sor.length; i++) {
      if (sor[i].tipus === 'Szavazat') kesoiSzavazatok++;
    }
  }

  // ⭐ D95/1: A LEZÁRÁSI PILLANATKÉP — érintettenként a lezáráskori bemenet, az esemény-azonosítókkal: a beszámított
  // szavazatok, a nevező tagjai (az aktív tulajdonosok ∪ a szavazók), és a küszöböt adó érték javaslatok (a pont-tartókéi).
  // Ebből épül a lezárási összegzés (`lezarasiOsszegzes.js`). ⚠️ Csak olvasás — a fenti számításon nem változtat.
  const pillanatkepek = new Map();
  for (const az of entitasok) {
    const szavazatok = [...reszSzavazatok.get(az)].map(([szerzo, szavazat]) =>
      ({ szerzo, szavazat, azonosito: reszSzavazatEsemenyek.get(az).get(szerzo) }));
    const szavazok = new Set(szavazatok.map((x) => x.szerzo));
    const nevezo = [];
    for (const [szerzo, adat] of tulajdonosok.get(az)) {
      if (adat.pont > 0 && adat.szerep === 'aktiv') nevezo.push({ szerzo, azonosito: adat.azonosito, tulajdonos: true });
    }
    const aktiv = new Set(nevezo.map((x) => x.szerzo));
    for (const x of szavazatok) if (!aktiv.has(x.szerzo)) nevezo.push({ szerzo: x.szerzo, azonosito: x.azonosito, tulajdonos: false });
    const ertekJavaslatai = [];
    for (const [szerzo, bejegyzes] of ertekJavaslatok.get(az)) {
      if ((tulajdonosok.get(az).get(szerzo)?.pont ?? 0) > 0) {
        ertekJavaslatai.push({ szerzo, azonosito: bejegyzes.azonosito, ertekek: bejegyzes.ertekek });
      }
    }
    pillanatkepek.set(az, { szavazatok, nevezo, ertekJavaslatok: ertekJavaslatai, szavazok: szavazok.size });
  }

  // ⭐⭐ D134 (10.; K1 (A)): AZ ÁLTALÁNOS ÉLŐ ÁLLÁSA — a lezárás (és a fenti pillanatkép: a TÉNY) UTÁN a maradék események az
  // `eloIg`-ig ugyanazzal a feldolgozással: a hely MOSTANI tulajdonosai bármikor szavazhatnak (az új tulajdonos is), és bárki
  // megváltoztathatja a szavazatát. A döntésen (`reszek`, `lezarasIdeje`) ez már nem változtat.
  let eloReszek = null;
  if (altalanos && eloIg !== null) {
    for (let i = index; i < sor.length && sor[i].ido <= eloIg; i++) feldolgoz(sor[i]);
    eloReszek = allasokMost();
  }

  return {
    reszek,
    lezarasIdeje,
    pillanatkepek,
    eloReszek,
    dontesiIdo: Math.max(...reszek.map((r) => r.allas.dontesiIdo)),
    // ⛔⛔ ÉS ITT AZ „ÉS": a csoport csak akkor elfogadott, ha MINDEN rész teljesíti a
    // SAJÁT küszöbeit. Egyetlen elbukó rész az egész javaslatot elveti.
    kuszobTeljesul: reszek.every((r) => r.allas.kuszobTeljesul),
    kesoiSzavazatok,
    valaha
  };
}

// ⭐⭐ D134 (ET-1/4, ET-1/5): a régi `hatalyokSzamitasa` (az `Allasfoglalas` — csatlakozik · tiltakozik · ütközik) megszűnt:
// a csatlakozás és a tiltakozás SZAVAZAT a meglévő egyezményre (az élő állás — `eloAllasa`), az ütközést egy gondolat mondja ki.

// ===================================
// A JAVASLATOK KISZÁMÍTÁSA
// ===================================

/**
 * Kiszámolja minden javaslat állapotát — és az elfogadottakból az egyezményt.
 *
 * @param {Array<Object>} esemenyek - a koino ismert eseményei (érvényesek)
 * @param {Object} allapot - az allapotSzamitasa eredménye (entitások, küszöbök)
 * @param {number} most - az „aktuális" idő ezredmásodpercben (BEMENET, nem beépített
 *        óra — így a számítás tiszta függvény marad, és bármely időpontra elvégezhető)
 * @returns {Map<string, Object>} javaslat azonosító → állapot
 */
/** Egy javaslat csoport-számítása a begyűjtött bemenetből (a `javaslatokSzamitasa` és a lezárási pillanatkép közös útja). */
function csoportSzamitasa(e, kik, { szavazatok, tudatpontok, ertekJavaslatok }, lezarasRogzitve = null,
                          alapKuszobok = ALAP_KUSZOBOK, kezikonyv = null, eloIg = null) {
  const erintettAzonositok = kik.map((r) => r.entitas);
  return reszekSzamitasa(
    e,
    kik,
    szavazatok.get(e.azonosito) ?? [],
    erintettAzonositok.flatMap((az) => tudatpontok.get(az) ?? []),
    erintettAzonositok.flatMap((az) => ertekJavaslatok.get(az) ?? []),
    // ⭐ D85/2: a javaslat-entitás(ok) pontjai — a szavazati jog második feltétele (a szerkesztésinél).
    javaslatEntitasai(e).flatMap((je) => tudatpontok.get(je.azonosito) ?? []),
    lezarasRogzitve,
    alapKuszobok,
    kezikonyv,
    eloIg
  );
}

/**
 * ⭐⭐ D134 (10.; ET-1/2, ET-1/6): AZ ÁLTALÁNOS EGYEZMÉNY ÉLŐ ÁLLÁSA a részek mostani állásából — hányan állnak mögötte MOST.
 * A TÉNY (a születéskori számok) a `pillanatkep`-ben marad; ez a másik fele. Címke nincs: ha a mostani a küszöb alá esik, csak
 * a számok mutatják (`kuszobTeljesul` — „most teljesülne-e”, nem ítélet). ⛔ És semmi nem következik belőle automatikusan
 * (D27/6, D19 — bejelent, nem bíráskodik). Az összefoglaló számok az első részé, mint a javaslatnál.
 * @param {Array<Object>|null} eloReszek - a `reszekSzamitasa` élő részei
 * @returns {Object|null}
 */
function eloAllasa(eloReszek) {
  if (!eloReszek?.length) return null;
  const szamok = (a) => ({
    tamogatok: a.tamogatok, ellenzok: a.ellenzok, tartozkodok: a.tartozkodok, szavazok: a.szavazok, nevezo: a.nevezo,
    nemak: Math.max(0, a.nevezo - a.szavazok),   // a körben vannak, de nem szavaztak
    tamogatottsagEzrelek: a.tamogatottsagEzrelek, ellenzoiEzrelek: a.ellenzoiEzrelek, reszveteliEzrelek: a.reszveteliEzrelek,
    kuszobTeljesul: a.kuszobTeljesul
  });
  return { ...szamok(eloReszek[0].allas), reszek: eloReszek.map((r) => ({ entitas: r.entitas, ...szamok(r.allas) })) };
}

/**
 * ⭐⭐ D129 (MA8 (B)): A KÉZIKÖNYV a döntéshez — a kézikönyv-entitások azonosítói (minden esemény neveiből és a felmenőikből,
 * ugyanúgy, mint az állapot — `allapotSzamitas.js`) és az óvatosabb alap-küszöbük. ⛔ NEM a javaslat saját állításából: egy
 * javaslattevő a név elhagyásával különben megkerülhetné a küszöböt. A kézikönyv nélküli koinoban null.
 * @param {Array<Object>} esemenyek
 * @param {Object|null|undefined} kuszobok - a koino kézikönyv-szabályának alap-küszöbei
 * @returns {{azonositok: Set<string>, kuszobok: Object}|null}
 */
function kezikonyvDonteshez(esemenyek, kuszobok) {
  if (!kuszobok) return null;
  const nevek = new Set();
  for (const e of esemenyek) for (const n of esemenyRendszerNevei(e)) for (const f of nevEsFelmenoi(n)) nevek.add(f);
  return { azonositok: new Set([...nevek].map(rendszerAzonosito)), kuszobok };
}

/**
 * ⭐ D95/1: EGY JAVASLAT LEZÁRÁSI PILLANATKÉPE az eseményekből — a lezárás ideje, a részek állása, és érintettenként a
 * lezáráskori bemenet (`reszekSzamitasa` pillanatképe). A lezárási összegzés ebből épül.
 * @returns {{lezarasIdeje: number, reszek: Array<Object>, pillanatkepek: Map<string, Object>}}
 */
export function lezarasiPillanatkep(esemenyek, javaslatEsemeny,
  alapKuszobok = koinoSzabalyai(koinoSzuleteseListabol(esemenyek)).alapKuszobok,
  kezikonyvKuszobok = koinoSzabalyai(koinoSzuleteseListabol(esemenyek)).kezikonyv?.alapKuszobok) {
  const gyujtott = {
    szavazatok: szavazatokGyujtese(esemenyek),
    tudatpontok: tudatpontokGyujtese(esemenyek),
    ertekJavaslatok: ertekJavaslatokGyujtese(esemenyek)
  };
  const { reszek, lezarasIdeje, pillanatkepek, dontesiIdo, kuszobTeljesul } =
    csoportSzamitasa(javaslatEsemeny, erintettek(javaslatEsemeny.adat), gyujtott, null, alapKuszobok,
      kezikonyvDonteshez(esemenyek, kezikonyvKuszobok));
  return { reszek, lezarasIdeje, pillanatkepek, dontesiIdo, kuszobTeljesul };
}

/**
 * @param {Object} [beallitas]
 * @param {Map<string, {osszegzes: Object, allas: Object}>} [beallitas.osszegzesek] - ⭐ D95/1: az ELLENŐRZÖTT lezárási
 *   összegzések ('javaslat|entitás' → az összegzés és a számaiból számolt állás) — a nagy szeletű rész, amelynek a
 *   bemenetét nem tartjuk egészében (a két fokú vállalás összegző tartójánál). ⚠️ A hívó csak az összegezve tartott
 *   szeletekét adja (`koino.js` `ellenorzottOsszegzesek`): ahol megvan, az összegzés dönt — a helyben látott részleges
 *   bemenet (a saját pont-eseményem, a javaslat szavazatai) nem.
 * @param {Map<string, Object>} [beallitas.rogzitettek] - ⭐⭐ D118 (③): a MÚLT lezárt döntései (javaslat → a döntés, ahogy
 *   a szülő a vágás pillanatában számolta — `ketReteg.js`). Nem számolódnak újra (D118/3: a lezárt döntés múlt — nem
 *   fordulhat meg a gyermek szabályaitól vagy szavazóitól); ⚠️ az általános egyezmény ÉLŐ ÁLLÁSA viszont a jelenből jön
 *   (D27/2, D134 10.): a jelen szavazataiból.
 */
export function javaslatokSzamitasa(esemenyek, allapot, most = Date.now(), beallitas = {}) {
  const osszegzesek = beallitas.osszegzesek instanceof Map ? beallitas.osszegzesek : new Map();
  const rogzitettek = beallitas.rogzitettek instanceof Map ? beallitas.rogzitettek : null;
  // ⭐⭐ D118/2 (①b): a küszöbök alapértékei a koino születéséből (az állapotban, vagy a bemenetben).
  const alapKuszobok = beallitas.alapKuszobok ?? allapot?.koino?.szabalyok?.alapKuszobok
    ?? koinoSzabalyai(koinoSzuleteseListabol(esemenyek)).alapKuszobok;
  // ⭐⭐ D129 (MA8 (B)): a kézikönyv-entitások azonosítói és az óvatosabb alap-küszöbük (a kézikönyv nélküli koinoban null)
  const kezikonyv = kezikonyvDonteshez(esemenyek, (allapot?.koino?.szabalyok
    ?? koinoSzabalyai(koinoSzuleteseListabol(esemenyek))).kezikonyv?.alapKuszobok);
  console.log('javaslatokSzamitasa - KEZDÉS', { esemenyDarab: esemenyek.length });

  const szavazatok = szavazatokGyujtese(esemenyek);
  const tudatpontok = tudatpontokGyujtese(esemenyek);
  const ertekJavaslatok = ertekJavaslatokGyujtese(esemenyek);
  const javaslatok = new Map();
  // ⭐⭐ D134 (10.): a múlt (D118 ③) általános egyezményeinek ÉLŐ ÁLLÁSA a jelenből — a javaslat eseménye, ha a bemenetben van
  const multJavaslatai = new Map();

  for (const e of esemenyek) {
    if (e.tipus !== 'Javaslat') continue;
    if (rogzitettek?.has(e.azonosito)) {           // ⭐ D118 (③): a múlt döntése — lent, változatlanul
      multJavaslatai.set(e.azonosito, e);
      continue;
    }

    // A fajta dönti el, mi történik ELFOGADÁSKOR (D27). Ha hiányzik, szerkesztésinek
    // vesszük — ez a mai koino összes javaslata.
    const fajta = e.adat.fajta === 'altalanos' ? 'altalanos' : 'szerkesztesi';
    // ⭐⭐ TÖBB ÉRINTETT (2026-09-07). Az ELSŐ az elsődleges — a szelet gazdája és a
    // javaslat szülője (`szabalyok.js`: `elsoErintett`) —, de a döntés bemenete MINDEGYIK.
    const kik = erintettek(e.adat);
    const erintettAzonositok = kik.map((r) => r.entitas);
    const erintettAzonosito = erintettAzonositok[0] ?? null;

    // ----- 1. ⭐⭐ ÉRINTETTENKÉNT KÜLÖN ÁLLÁS, KÖZÖS LEZÁRÁSSAL -----
    // Az események időrendben mennek, és a határidő utániak kimaradnak (lásd fentebb).
    // A KÜSZÖBÖK is innen jönnek: azok érvényesek, amik a LEZÁRÁS PILLANATÁIG
    // kialakultak — nem az entitás mai mediánja (az az entitás `kuszobok` mezője, a
    // felületnek). Különben egy utólagos érték javaslat átírná a lezárt döntés
    // szabályát, akár visszamenőleg a döntési idejét is.
    // ⭐⭐ D95/1: A NAGY SZELETŰ RÉSZ AZ ELLENŐRZÖTT LEZÁRÁSI ÖSSZEGZÉSBŐL. Ha egy rész bemenetét nem tartjuk egészében (a két
    // fokú vállalás összegző tartója), de van rá ellenőrzött összegzés, a rész állása a számaiból jön (UGYANAZZAL a képlettel —
    // `allasSzamokbol`), a többi rész pedig az összegzés KÖZÖS lezárásához igazodik. ⛔ Nem csak akkor, ha az érintett egyetlen
    // pont-eseményét sem látjuk: az összegző tartó a SAJÁT pont-eseményét mindig tartja — a részleges bemenetből a nevező
    // (a tulajdonosok) hamis volna (próba mérte).
    const reszOsszegzese = (az) => osszegzesek.get(e.azonosito + '|' + az) ?? null;
    const osszegzettek = erintettAzonositok.map(reszOsszegzese);
    const rogzitett = osszegzettek.find(Boolean)?.osszegzes.lezaras ?? null;
    const csoport0 = csoportSzamitasa(e, kik, { szavazatok, tudatpontok, ertekJavaslatok }, rogzitett, alapKuszobok,
      kezikonyv, fajta === 'altalanos' ? most : null);
    if (rogzitett !== null) {
      csoport0.reszek = csoport0.reszek.map((r, i) => {
        const o = osszegzettek[i];
        return o ? { ...r, kuszobok: { ...o.osszegzes.kuszobok }, kulonvalok: o.osszegzes.kulonvalok, allas: o.allas,
          osszegzesbol: true } : r;
      });
      csoport0.dontesiIdo = Math.max(...csoport0.reszek.map((r) => r.allas.dontesiIdo));
      csoport0.kuszobTeljesul = csoport0.reszek.every((r) => r.allas.kuszobTeljesul);
      for (const r of csoport0.reszek) if (r.osszegzesbol && r.allas.kuszobTeljesul) csoport0.valaha.add(r.entitas);
    }
    const csoport = csoport0;
    const { reszek, lezarasIdeje, dontesiIdo, kuszobTeljesul, kesoiSzavazatok, valaha, eloReszek } = csoport;

    // ⭐⭐ A DÖNTÉS ISMERETE (D85 T3, 2026-10-03): egy rész csak akkor ISMERT, ha az érintettjének legalább
    // egy pont-eseménye ott van a bemenetben (a tárból vagy egy döntési csomagból). Pont-eseményt semmi nem
    // jelent be máshová, tehát ha egy sincs, az érintett szeletét nem láttuk — a nevezője (a tulajdonosai)
    // ismeretlen. ⛔ Ilyenkor a döntést nem mondjuk ki (és nem hajtjuk végre): „nem ismert” (D19). *Mérve: a
    // csak-G1-nézet csomag nélkül a G2-es részből csak a mindkét részen szavazó szavazatát látta, és
    // ELFOGADVA-t számolt ott, ahol a teljes tudás ELVETVE-t.* ⭐ A jel TARTALMI, nem a készülék vállalásából
    // jön: ugyanazokból az eseményekből mindenki ugyanazt számolja (D17). A javaslattevő pont-eseménye mindig
    // létezik (pont nélkül nem tehetett javaslatot), tehát a teljes tudás mellett minden rész ismert.
    const ismeretlenReszek = erintettAzonositok.filter((az, i) => !(tudatpontok.get(az)?.length) && !osszegzettek[i]);

    // ⚠️ A FELÜLETNEK ÉS A PARANCSSORNAK EGY SZÁM KELL, a döntésnek viszont N.
    // Az összefoglaló számok az ELSŐ részé — ugyanúgy, ahogy az `erintett` és a
    // `muvelet` is az első érintetté. Egyetlen érintettnél ez pontosan a régi
    // viselkedés; többnél a teljes igazság a `reszek` tömbben van, és a döntést
    // (`kuszobTeljesul`) mindig az ÉS adja, nem ez az összefoglaló.
    const { kuszobok } = reszek[0] ?? { kuszobok: { ...alapKuszobok } };
    const {
      tamogatok, ellenzok, tartozkodok, szavazok, nevezo,
      tamogatottsagEzrelek, ellenzoiEzrelek, tartozkodoiEzrelek, reszveteliEzrelek,
      bizonyossagiMutato, tamogatottsagTeljesul, reszvetelTeljesul
    } = reszek[0]?.allas ?? {};

    // ----- 2. STÁTUSZ -----
    let statusz;
    if (most < lezarasIdeje) statusz = 'folyamatban';
    else if (ismeretlenReszek.length) statusz = 'nemIsmert';
    else statusz = kuszobTeljesul ? 'elfogadva' : 'elvetve';

    // ----- 3. AZ EGYEZMÉNY -----
    // Nem külön esemény: az elfogadott javaslatból SZÁMÍTÁSSAL keletkezik. A születés
    // körülményei (a szavazás állása) vele maradnak — a D8 „tény ↔ hatály" szerint ez
    // a TÉNY része, és az adat-osztályozás szerint PILLANATKÉP (nem újraszámolható,
    // mert a szavazatok később elfelejtődhetnek alóla).
    const egyezmeny = statusz !== 'elfogadva' ? null : {
      javaslat: e.azonosito,
      fajta,                                   // szerkesztési vagy általános (D27)
      erintett: erintettAzonosito,
      erintettek: kik,
      // ⭐⭐ ÉS KI VÁLIK KÜLÖN, ÉRINTETTENKÉNT (2026-09-08). A végrehajtás ebből tudja
      // meg, kinek kell külön ágat nyitni a régi változattal.
      kulonvalok: Object.fromEntries(reszek.map((r) => [r.entitas, r.kulonvalok])),
      // ⚠️ A `muvelet`/`valtozas` az ELSŐ érintetté — összefoglaló, nem az igazság.
      // A végrehajtás az `erintettek` tömböt járja, mert a művelet ENTITÁSONKÉNTI.
      muvelet: kik[0]?.muvelet ?? null,
      valtozas: kik[0]?.valtozas ?? null,
      letrehozo: e.szerzo,
      megszuletett: lezarasIdeje,
      // ⭐⭐ AZ ÉLŐ ÁLLÁS — csak az ÁLTALÁNOS egyezménynél él (D27, D134 10.: a csatlakozás és a tiltakozás SZAVAZAT — ET-1/4;
      // az ütközést egy gondolat mondja ki — ET-1/5). A szerkesztésinél értelmetlen: az egyszeri, eldőlt és végrehajtódott.
      // ⚠️ Ha egy rész döntése az ellenőrzött lezárási összegzésből jött (D95/1 — a szeletet csak összegezve tartjuk, vagy a koinon
      // tartója), a mostani szavazatokat nem látjuk: az élő állás NEM ISMERT (null), nem nulla — különben hamisan azt mondaná, hogy
      // senki nem áll mögötte (D19: a hiány nem tény).
      eloAllas: fajta === 'altalanos' && !reszek.some((r) => r.osszegzesbol) ? eloAllasa(eloReszek) : null,
      eloAllasIsmert: fajta === 'altalanos' ? !reszek.some((r) => r.osszegzesbol) : null,
      pillanatkep: {
        tamogatok, ellenzok, tartozkodok, szavazok, nevezo,
        tamogatottsagEzrelek, reszveteliEzrelek, bizonyossagiMutato,
        // ⭐ ÉS RÉSZENKÉNT IS — mert a döntés részenként dőlt el. *Ki mit fogadott el, és
        // hol.* Az összefoglaló fenti számok az elsőé; ez a teljes kép.
        reszek: reszek.map((r) => ({
          entitas: r.entitas, muvelet: r.muvelet,
          tamogatok: r.allas.tamogatok, szavazok: r.allas.szavazok, nevezo: r.allas.nevezo,
          tamogatottsagEzrelek: r.allas.tamogatottsagEzrelek,
          reszveteliEzrelek: r.allas.reszveteliEzrelek
        }))
      }
    };

    javaslatok.set(e.azonosito, {
      azonosito: e.azonosito,
      fajta,                                   // 'szerkesztesi' | 'altalanos' (D27)
      erintett: erintettAzonosito,
      erintettek: kik,
      muvelet: kik[0]?.muvelet ?? null,        // összefoglaló (lásd az egyezménynél)
      valtozas: kik[0]?.valtozas ?? null,
      indoklas: e.adat.indoklas ?? null,
      letrehozo: e.szerzo,
      letrehozva: e.ido,

      tamogatok, ellenzok, tartozkodok, szavazok, nevezo,
      tamogatottsagEzrelek, ellenzoiEzrelek, tartozkodoiEzrelek, reszveteliEzrelek,
      bizonyossagiMutato,

      kuszobok,
      tamogatottsagTeljesul,
      reszvetelTeljesul,
      // ⛔⛔ A CSOPORT DÖNTÉSE: minden résznek teljesítenie kell a SAJÁT küszöbeit.
      kuszobTeljesul,

      // ⭐⭐ A RÉSZEK — érintettenként egy: saját szavazói kör, saját küszöbök, saját
      // döntési idő. Ez a teljes igazság; a fenti összefoglaló számok az ELSŐ részé.
      reszek: reszek.map((r) => ({
        entitas: r.entitas,
        muvelet: r.muvelet,
        valtozas: r.valtozas,
        kuszobok: r.kuszobok,
        kulonvalok: r.kulonvalok,
        ...r.allas,
        // ⭐ D85 T3: ismerjük-e a rész bemenetét, és mondott-e valaha igent (a lezárásig).
        ismert: !ismeretlenReszek.includes(r.entitas),
        valahaTeljesult: valaha.has(r.entitas)
      })),
      // ⭐ D85 T3: a nem ismert részek (az érintettjük egyetlen pont-eseményét sem láttuk).
      ismeretlenReszek,

      dontesiIdo,
      lezarasIdeje,
      statusz,
      // ⭐ AZ ELVETETT javaslatnak nincs egyezménye — a tükör-eset (a TÁMOGATÓK
      // különválása) ezért innen, a javaslatból indul.
      erintettekKulonvaloi: Object.fromEntries(reszek.map((r) => [r.entitas, r.kulonvalok])),
      // Hány szavazat érkezett a lezárás UTÁN (nem számít bele). Nem büntetés és nem
      // vád: a koino bejelent, nem bíráskodik (D19) — a felület megmutathatja.
      kesoiSzavazatok,
      egyezmeny
    });
  }

  // ----- ⭐⭐ D118 (③): A MÚLT LEZÁRT DÖNTÉSEI — változatlanul; az általános egyezmény ÉLŐ ÁLLÁSA a jelenből (D134 10.) -----
  // A döntést nem számoljuk újra (a múlt — D118/3); az élő állás a jelen szavazataiból jön, ha a javaslat eseménye a bemenetben
  // van (különben nem tudjuk a helyét — null).
  for (const [az, j] of rogzitettek ?? []) {
    if (javaslatok.has(az)) continue;
    const masolat = { ...j, mult: true };
    if (masolat.egyezmeny && masolat.fajta === 'altalanos') {
      const je = multJavaslatai.get(az);
      const elo = je ? csoportSzamitasa(je, erintettek(je.adat), { szavazatok, tudatpontok, ertekJavaslatok }, null, alapKuszobok,
        kezikonyv, most).eloReszek : null;
      masolat.egyezmeny = { ...masolat.egyezmeny, eloAllas: eloAllasa(elo) };
    }
    javaslatok.set(az, masolat);
  }

  console.log('javaslatokSzamitasa - VÉGE', { javaslat: javaslatok.size });
  return javaslatok;
}

// ===================================
// SEGÉD: EGY E-EMBER SZAVAZATA
// ===================================

/**
 * Megmondja, hogyan szavazott egy e-ember egy javaslatra (a felülethez).
 *
 * A SAJÁT LÁNCÁBAN AZ UTOLSÓT adja vissza — akkor is, ha az már a lezárás után
 * született. Ez szándékos: azt mutatjuk meg, amit az illető LEADOTT. Hogy a szavazat
 * bele SZÁMÍT-e, azt a javaslat állása mondja meg (`kesoiSzavazatok`).
 *
 * @param {Array<Object>} esemenyek
 * @param {string} javaslatAzonosito
 * @param {string} szerzo
 * @returns {string|null} 'Tamogat' | 'Ellenez' | 'Tartozkodik' | null
 */
export function sajatSzavazat(esemenyek, javaslatAzonosito, szerzo) {
  const sajatok = (szavazatokGyujtese(esemenyek).get(javaslatAzonosito) ?? [])
    .filter((e) => e.szerzo === szerzo);
  if (!sajatok.length) return null;

  const utolso = sajatok.reduce((eddigi, e) => (kesobbiAllitas(e, eddigi) ? e : eddigi));   // ⭐⭐ D128
  return utolso.adat.szavazat;
}
