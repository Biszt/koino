// koino.js

// Felelősség: a koino parancssori arca — ezzel lehet KÉZZEL végigjátszani a teljes kört
// egyetlen készüléken, böngésző nélkül.
//
// ⭐ MIÉRT NEM BÖNGÉSZŐ? (D29, Csaba döntése 2026-08-28) Mert a böngésző korlátai nem a
// koino korlátai: egy lap nem tud portot nyitni, nem fogad kapcsolatot, elrejti a saját
// címeit, és bezáráskor eltűnik. A koino önálló program; a böngésző legfeljebb egy kliens
// lehet később.
//
// ⚠️ EZ NEM A KOINO FELÜLETE. Ez fejlesztői eszköz, ugyanúgy, ahogy a korábbi böngészős
// nézet is az volt: a modell kipróbálására való. A valódi felület a prototípus
// pakli-nézetéből öröklődik (D22, docs/felulet_terv.md), amikor a modell megállapodott.
//
// Használat:
//   node koino.js                          — mi az állapot
//   node koino.js kulcs                    — ki vagyok, hol a kulcsom
//   node koino.js koino "A koino neve" [leírás]  — koino létrehozása (ZÁRT — D131: minden koino zárt)
//   node koino.js csatlakoz <név> [becenev=<b>] [felulir]  — csatlakozás egy koinohoz (D118/2; D119 ⑥: a lapon is)
//   node koino.js gondolat "Cím" "szöveg"  — új gondolat (+100 tudatpont)
//   node koino.js pont <azonosító> <pont> [passziv]
//   node koino.js javaslat <azonosító> "Új cím" ["indoklás"]
//   node koino.js besorol <gondolat> [tipus=<azonosító|nincs>] [kategoriak=<a,b,c|nincs>] ["indoklás"]   (D133)
//   node koino.js torol <azonosító> ["indoklás"]
//   node koino.js athelyez <mit> <hova|gyoker> ["indoklás"]
//   node koino.js egyesit <az1>,<az2>[,...] "Egyesített cím" ["indoklás"]
//   node koino.js belep [alapítás]          — ⭐ a SAJÁT azonosság-szeletem
//   node koino.js meghiv <horgony>          — ⭐ 1. lépcső: tagság
//   node koino.js felhatalmaz <horgony>     — ⭐ rábízom a tanúsítást (D60)
//   node koino.js tanusit <horgony>         — ⭐ 2. lépcső: pénztárca (D11)
//   node koino.js bemutatkoz <horgony>      — ⭐ találkoztunk (D62)
//   node koino.js visszavon <horgony>       — ⭐ a felhatalmazás visszavétele
//   node koino.js lattam                    — ⭐ buli-elismerés (D61)
//   node koino.js altalanos "Az álláspont" <hely> ["indoklás"]  — ÁLTALÁNOS javaslat
//   node koino.js felszabadit [buli]
//   node koino.js szavaz <javaslat> tamogat|ellenez|tartozkodik [kulonag]
//   node koino.js mentes <fájl>            — a kulcs kimentése
//   node koino.js visszatolt <fájl>        — …és a visszahozása egy másik készüléken
//   node koino.js orjarat [perc] [port]    — ⭐ a készülék MAGÁTÓL dolgozik
//   node koino.js figyel [port]            — UDP-kaput nyit: fogadja a cserét
//   node koino.js csere                    — csere MINDEN társsal (a lista szerint)
//   node koino.js csere <cím> [port]       — csere egy megadott készülékkel
//                                                  ⭐ 2026-09-26 óta MIND UDP-n (D69/2)
//   node koino.js tarsak                   — kik a társaim, és mikor sikerült
//   node koino.js tars <cím> [port] [név]  — társ felvétele
//   node koino.js tars torol <cím> [port]  — társ levétele
//   node koino.js ujjlenyomat [napok]      — „ugyanazt látjuk-e?" két készüléken
//   node koino.js ujjlenyomat kiment <fájl> [napok]    — ⭐ …és ha NEM, MIBEN?
//   node koino.js ujjlenyomat osszevet <fájl> [napok]    a kézi út (4. szabály)
//   node koino.js tukor <cím> [port]       — ⭐ kívülről hogy látszom UDP-n? (STUN helyett)
//   node koino.js cimek                    — a saját címeim (a csere-hez)
//   node koino.js kapu [port] [fe80::…]    — megkéri a routert, nyisson UDP-kaput
//   node koino.js hozd <azonosító>         — EGY entitás elhozása (böngésző-lekérés)
//   node koino.js cimjegyzek [hirdet|keres|gyoker|hirdetes]  — ⭐ D91: a DHT-n hirdetett címjegyzék
//   node koino.js kerelem fejlecek|torzs <az> [cím] [port]   — ⭐ D92: a kérelem (fejlécek mintákkal, törzs)
//   node koino.js csomag [javaslat]        — ⭐ D85 T3: a lezárt, több érintettes döntés csomagja
//   node koino.js kiszolgalas [mindent|alap] — ⭐ D83/2, D95/1: a nagy szeleteket is egészében tartom?
//   node koino.js terep [be|ki|kivisz <fájl>] — ⭐⭐ D130 ⑤a: a terep műszerei (fent-szakaszok, a számlálás és a pótlás naplója)
//   node koino.js osszegzes                — ⭐ D95/1: a lezárási összegzések (kiadás, és a kapott ellenőrzöttek)
//   node koino.js pajzsfuro <cím> <port> [helyi port]  — ⭐ a rés: csere ÉS fájlok
//   node koino.js kulsoport [port]         — kívülről melyik portomat látják?
//   node koino.js felfedez [mp] [port]     — ki van még ezen a wifin?
//   node koino.js tabla [kiir|olvas]       — ⭐ A HIRDETŐTÁBLA: a kötéseim, az új
//                                                  címem kiírása, a némák megkeresése
//   node koino.js ter [rendezés] [irány]   — a BELÉPŐ TÉR: a koinok, amiket ismerek
//   node koino.js fajlok                   — mely képek/fájlok hiányoznak
//   node koino.js felulet [port]           — a felület a böngészőnek (helyi kapu)
//   node koino.js kivisz <fájl> [hatókör] · behoz <fájl>   — a KÉZI ÚT (4. szabály)
//   node koino.js ertek <az> <elfogadási%> <részvételi%> <min mp> <max mp>
//   node koino.js kategoria <név> [ikon] [leírás] · gondolattipus <név> …
//
// ⚠️ EZ A LISTA 2026-09-14-IG ELAVULT VOLT: tizenkét meglévő parancsot nem említett.
// *A teljes, mindig érvényes lista a fájl végén, az ismeretlen parancs ágán van.*
// ⚠️ És 2026-09-21-ig a FÁJL VÉGI lista is hiányos volt: a `tabla` parancs kimaradt belőle
// (42 `case`, 41 felsorolva). *A 4. szabály szerint egy kézi út, amit a program nem kínál,
// nincs is — ezért ÚJ PARANCSNÁL mindkét listát vezesd át.*
//
// Bárhol, ahol azonosítót kér, elég a RÖVIDÍTÉSE is (mint a gitben).
//
// ===== KÉT KÉSZÜLÉK EGY GÉPEN (Szakasz 2 / 1. lépés) =====
//
// A `KOINO_ADAT` változóval két külön „készülék" játszható el ugyanazon a gépen:
//
//   1. ablak:  KOINO_ADAT=./adat-A node koino.js figyel 7373
//   2. ablak:  KOINO_ADAT=./adat-B node koino.js csere 127.0.0.1 7373
//
// A két mappának saját kulcsa van, tehát valóban két e-ember — nem ugyanaz kétszer.

import { writeFile, readFile, mkdir, rename, mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomUUID, randomInt, randomBytes } from 'node:crypto';
import { basename, dirname, join, resolve, sep } from 'node:path';

import {
  esemenyTarNyitasa, koinoBecenevFeloldasa, koinoBecenevKijelolese, koinoBecenevei, kulcsTarolo, keszulekTarolo, tarsakTarolo, szeletJegyzekTarolo,
  kezelesTarolo,   // ⭐⭐ D128 (③b): a kezelés-jegyzék
  udpCimTarolo,
  tablaKulcsTarolo, kotesTarolo,
  felszabaditasTarolo, alapHely,
  ismertKoinok,
  // ⭐ A FÁJLOK (5.7): tartalom-címzett tár — a név a lenyomat.
  fajlBlobTarolo, fajlTipus, FAJL_KORLAT, fajlJegyzekTarolo, memoriaBlobTarolo,
  // ⭐ D78: a lánc-gyökér gyorsítótára (a napló csúcsai és a kiosztás).
  lancTarolo,
  // ⭐ D95/1: az összegzések helyi jegyzéke (a nagy szelet gyökere, a lezárási összegzések).
  osszegzesTarolo,
  koinonTarolo,   // ⭐⭐ D130 (③d): a koinon ellenőrzött tömör alakjai
  koinonTartokTarolo,   // ⭐⭐ D130 (④b): a kosaraim látott tartói (a legutóbbi számlálás)
  koinonMegerositesTarolo,   // ⭐⭐ D130 KO22 (A): a megerősített tartók (a kérdés válaszai)
  koinonSzerepTarolo,   // ⭐⭐ D130 (④c1): a segítő szerepeim (a kosarak a sajátom mellett)
  koinonPotlasTarolo,   // ⭐⭐ D130 (④c3): a pótlásaim (a sorsolás, a folyó pótlás, az utolsó eredménye)
  terepTarolo,          // ⭐⭐ D130 (⑤a): a terep műszerei (a fent-szakaszok, a számlálás és a pótlás naplója)
  // ⭐ D95/2: a függő tagságok helyi jegyzéke.
  tagsagFuggoTarolo,
  // ⭐ D95/3: a csak küldő út kézbesítési jegyzéke.
  kezbesitesTarolo,
  // ⭐ D97/1: a közös halmaz helyi tára.
  halmazTarolo,
  // ⭐ D98/1 (F): a társankénti emlékezet helyi tára.
  emlekezetTarolo,
  // ⭐ D98/2–3: a lánc-ellenőrzés helyi tára.
  lancEllenorzesTarolo,
  // ⭐ D110: a társaktól tanult mélység helyi jegyzéke.
  melysegTarolo,
  // ⭐ D101 ⑥: a postafiók és az értesítési beállítások helyi tára
  ertesitesTarolo,
  // ⭐ Az alsó sáv (2026-10-15): a csere állapota a lapnak
  csereAllapotTarolo,
  // ⭐ D112 ① (F3): a fájl-tár kerete — a nem vállalt törzs átmeneti
  FAJL_ATMENETI_KORLAT, FAJL_FRISS, fajlTakaritasTerve,
  // ⭐ D120: a törzs-elemek helyi jegyzéke (a határ fölötti fájlok mérete, a kért elemek)
  torzsElemTarolo,
  // ⭐⭐ D124 ③: akivel nem értjük egymást (készülék-szintű)
  nyelvJegyzekTarolo,
  // ⭐⭐ D126 (PR4): a bekapcsolt nézetek (készülék-szintű, koinonként)
  nezetJegyzekTarolo,
  // ⭐⭐ D137 ②: a nézetek könyvtára (készülék-szintű, koinótól független)
  nezetKonyvtarTarolo
} from './js/tar/fajlTar.js';
// ⭐⭐ D124 ③: akivel nem értjük egymást — társanként megjegyezve, órákig nem hívva, kimondva (a lap, a `koino` parancs)
import { hivhatoE, nemErtjukKulcsa, korMegfigyelesei, ertjukFeljegyzese, reginFeljegyzese, nyelvekKepe, nyelvJegyzekAlakja, NEM_ERTJUK_HATAR,
  NEM_ERTJUK_SZUNET } from './js/csere/nyelvEmlekezet.js';
import { sajatNyelv, sajatSzallitas, lejaroValtozatok } from './js/csere/nyelvValtozat.js';
// ⭐⭐ D124 ⑤: a kiírt alakok (a tábla, a rekesz, a DHT-témák, a kiáltás, a meghívó) élő változatai — az átmenet alatt mindbe írunk
import { eloAlakok, kiirtAlakokKepe } from './js/csere/kiirtAlak.js';
// ⭐ Az alsó sáv (2026-10-15): mikor cserélt utoljára a készülék, és mikor jön a következő kör (helyi feljegyzés)
import { csereAllapotAlakja, korKezdete, korVege, csereFeljegyzese, csereAllapotKepe, belepesKezdete, belepesJelentkezese,
  belepesKopogasa, belepesKapcsolata, belepesTagsaga } from './js/csere/csereAllapot.js';
import { meghivoRekesze, rekeszBejegyzes, rekeszBejegyzesbol, rekeszKeresesKoze } from './js/csere/meghivoRekesz.js';
import { kopogtatoFelvetele, kopogtatoEredmenyek, REKESZ_FORRAS } from './js/csere/kopogtatoSzuro.js';
// ⭐⭐ D101 ⑥: az értesítés-réteg — a postafiók a készüléken, két pillanatkép különbségéből
import {
  beallitasokAlakja, ervenyesBeallitas, beallitasMentese, globalisMentese, ertesitesekSzamitasa,
  postafiokAlakja, postafiokBovitese, postafiokLapja, olvasottnakJelol, olvasatlanTerkep, keszulekErtesitesei
} from './js/allapot/ertesites.js';
// ⭐ D103: a készülék saját értesítése (az operációs rendszer felé — npm-csomag nélkül, cserélhető)
import { keszulekErtesitese } from './js/felulet/eszkozErtesites.js';
import { naploFrissitese } from './js/csere/kozosHalmaz.js';
// ⭐ D97/2: a raj a körben (69. mérés: a változott szeletek tartói sorban, aztán a forgatás).
import { rajKorAllapot, valtozottFeljegyzese, rajKorCeljai } from './js/csere/rajKor.js';
// ⭐ D70: koinonként és készülékenként EGY folyamat fűz a tárhoz — az író.
import { iroTarNyitasa } from './js/tar/iro.js';
import {
  kulcsparBiztositasa, nyilvanosKulcsSzovegesen, rovidAzonosito, kulcsparKimentese, kulcsparLeirasa, csereKulcsKiadasa,
  kulcscsereVegrehajtasa,   // ⭐⭐ D128 (②b)
  papirVisszavonasa, papirEl,   // ⭐⭐ D128 (②d — 17. pont): a papír visszavonása a 2. lépcsőn
  helyreallitasBefejezese,   // ⭐⭐ D128 (②f): a helyreállítás befejezése az új készüléken
  kezeloNelkuliAzonossagMentese,   // ⭐⭐ D128 (④a): a felvett készülék azonossága (titkos kulcs nélkül)
  // ⭐ A KÉZI ÚT MÁSIK FELE (2026-09-15): eddig csak KIMENTENI lehetett a kulcsot.
  kulcsparVisszatoltese
} from './js/kulcs/kulcsTar.js';
import { koinoEsemenyei, sajatLancEsemenyei, esemenyLekerese, esemenyMentese, entitasEsemenyei, lancVege, azonossagEsemenyei,
  tarTanusitvanya } from './js/tar/esemenyTar.js';
// ⭐⭐ D128: a készülékkulcs és a tanúsítványa.
import { keszulekBiztositasa, kizarasKeszitese, tanusitvanyKeszitese, tanusitvanyEllenorzese } from './js/kulcs/keszulek.js';
// ⭐⭐ D128 (④a — KF1 (A)): a második készülék felvétele — párosítás a hálózaton
import { ujParositas, parositoSzovege, parositoSzovegbol, parositasKiszolgalasa, parositasKerese, PAROSITAS_ELETTARTAM }
  from './js/csere/parositas.js';
// ⭐⭐ D128 (③b): a kezelés-jegyzék — az azonosságom kezelése minden koinomba, helyben
import { jegyzekbe, kezelesJegyzekBetoltese } from './js/allapot/kezelesTerjesztes.js';
import { azonossagNeve, HELYREALLITAS_BEJEGYZES, helyreallitasFelvetele, helyreallitasJele, kulcsKorszak, bejegyzesJele }
  from './js/kulcs/azonossag.js';   // ⭐⭐ D128
import { kizarasMostaniE, tarKizarasai, tanusitvanyKorszaka } from './js/allapot/kizaras.js';   // ⭐⭐ D128 (③f — KH3 (A))
// ⭐⭐ D128 (②f): a helyreállítás kérelme (az új készüléken) és a segítő oldala
import { ujKerelem, kerelemSzovege, kerelemSzovegbol, kerelemEllenorzoKodja, ellenorzoKodTisztitasa } from './js/kulcs/helyreallitasKerelem.js';
import { csereKodja, csereKodbol, csereKodQrja, kodTisztitasa, KOD_HOSSZ } from './js/kulcs/papir.js';   // ⭐⭐ D128 (②c)
// ⭐⭐ D136 (①): a telepítés feljegyzése (mit tett fel a koino a készülékre — a törlés ebből tudja)
import { telepitesFeljegyzese, telepitesFeljegyzesOlvasasa, csomagEredete, aptNaplobolCsomagok, FELJEGYZES_FAJL }
  from './js/telepites/telepitesFeljegyzes.js';
import { qrTerminalra, qrKeszitese } from './js/kulcs/qr.js';   // ⭐⭐ D128 (②c): a csere-kód QR-je a terminálba
import { existsSync } from 'node:fs';
import { kiseroAdo, osszesHelyreallitasFelvetele } from './js/tar/esemenyTar.js';
import { helyreallitasokAllapota, helyreallitasBizonyitekEllenorzese, javaslatKerelembol } from './js/allapot/helyreallitas.js';   // ⭐⭐ D128   // ⭐⭐ D128 (②e2): a helyreállítások
// ⭐ B/2: a szelet-kulcs (az előléptetéshez).
import {
  szelet, esemenyEllenorzese, tanusitvanyKereso, bejelentesHelyei, azonositoAlaku, esemenyKoinoja, koinoSzuleteseE, koinoSzuleteseListabol,
  KOINO_VERZIO, koinoVerzioE, lancKulcsa, KOINON_KULCS, KOINON_TIPUSOK, koinonHelyei
} from './js/esemeny/esemeny.js';
// ⭐⭐ D119 (①a): a kód-csomag — a futó program kódja a koino-verzió kártyájára, és a koino programjával összevetve.
import { sajatKodCsomag, kodCsomagTarolasa, kodJegyzekOlvasasa, sajatMag, magJegyzeke, kodCsomagKeszitese } from './js/tar/kodCsomag.js';
// ⭐⭐ D125: a telepítés a kártyáról — a kiírás, a csere helye, az előnézet rétegei
import { kodKiirasa, telepitesHelye, valtozasRetegei } from './js/tar/programTelepites.js';
import { programFrissitesekRaTetele } from './js/allapot/programFrissites.js';   // ⭐ D132 (④d — KV7)
import { szabalyokAlakiHibaja, ALAP_SZABALYOK, koinoSzabalyai, teljesSzabalyok, kezikonyvesE } from './js/esemeny/koinoSzabalyok.js';
// ⭐⭐ D129: a kézikönyv — a nevek (a mag része) és az alap-tartalom (NEM a mag része: a szövegek a programé)
import { rendszerNevE, rendszerAzonosito, esemenyRendszerNevei, KOINON } from './js/esemeny/rendszerEntitas.js';
import { programAlapTartalma, kezikonyvSzovege, programJavaslatai } from './js/kezikonyv/kezikonyv.js';
import { szuletesLanc, szuloTagsagaEpitese, bekapcsolodasokEllenorzese, koinoNezete, lancNezete } from './js/allapot/koinoLanc.js';
import { koinoKepe, koinonraKerul } from './js/allapot/ketReteg.js';
// ⭐⭐ D134 (K6 (A)): a koino létszáma — ma ismeretlen (az ET-8 hozza); a koinonra kerülés bemenete
import { koinoLetszama } from './js/allapot/koinoLetszam.js';
import { szetosztottPontok, elakadtPontok } from './js/allapot/allapotSzamitas.js';
import { ALLASPONT_MUVELET, egyesithetoTipus } from './js/allapot/szabalyok.js';
import { sajatSzavazat } from './js/allapot/javaslatSzamitas.js';
import { egyesitesHelyenekHibaja, besorolasHibaja, besorolastValtoztat } from './js/allapot/szerkesztesiVegrehajtas.js';   // ⭐ a nagy ⓘ-bővítés C2: az egyesítés helye; ⭐⭐ D133: a besorolás
import { felszabaditas, buliVolt, MEGULEPEDES_BULIK } from './js/allapot/felszabaditas.js';
// ⭐ B/1–B/2: a vállalás és az átmeneti tár (D75, D86, D90).
import { vallalasSzamitasa } from './js/allapot/vallalas.js';
// ⭐⭐ D91: a címjegyzék (G) — a vakított témák, a gyökér-darab, a hirdetés üteme.
import {
  cimjegyzekTema, hirdetendoTemak, temaValtozatokkal, gyokerDarabTemaja, sajatGyokerDarabjai, HIRDETES_KOZ,
  keszulekKopogtatoTemaja, temaKopogtatoja, figyelendoKopogtatok,
  // ⭐ D95/4: a gyökér darabjai a cserében.
  gyokerDarabja, gyokerMelysegBecslese, gyokerDarabKulcsai, gyokerDarabKulcsa, gyokerDarabBol, GYOKER_DARAB_CEL,
  // ⭐ D106: a darab-szám a koino saját határáig (a gyökér-lenyomat, BigInt).
  gyokerLenyomata, darabbaEsik, GYOKER_MAX_MELYSEG,
  // ⭐ A kereső-réteg ⑤: a hely darabja a régió mélységén.
  lenyomatDarabja,
  // ⭐⭐ D130 (③c): a koinon darabjai.
  koinonMelysege, koinonDarabBol, koinonDarabKulcsai, koinonLenyomata, egyezmenyKoinonDarabKulcsa,
  // ⭐⭐ D130 (④a): a koinon kosarai a DHT-n (a hirdetés, és hol keres a kérő).
  koinonHirdetendoTemak, koinonKeresoKulcsai,
  // ⭐⭐ D130 (④b): a kosár látott tartói és a látott cél (KO17 (A)).
  koinonLatottTartok, koinonLatottCel, kosarSzamlalasSzovege,
  // ⭐⭐ D130 (④c1): a segítő kosarak (a kulcsaik, a jel határa)
  koinonKosarKulcsai, KOINON_KOSAR_JEL_KORLAT, koinonDarabKulcsa, DARAB_MAX_MELYSEG,
  // ⭐⭐ D130 (④c2): a felkérés és a keret
  kosarTartalmazza, leadandoSegitok, KOINON_KERET_ALAP_MB, KOINON_UJ_SZEREP_KOZ, KOINON_FUGGO_KORLAT, KOINON_FUGGO_ELEVULES,
  // ⭐⭐ D130 (④c3): a pótlás (a sorsolás, a minta jelöltjei, a terhük a nyitó jelből, a választás)
  KOINON_JELOLT_KORLAT, KOINON_POTLAS_KOZ, potlasSorsolasa, veletlenDarab, potlasJeloltjei, nyitasTerhe, potlasValasztasa,
  potlasDonthet, teherSzazalek, potlasEredmenySzovege, potlasIndulasSzovege,
  // ⭐⭐ D130 (④c4 — KO18 (C)): a kettéválás és az átadás
  kettevalasSzerepei, orokoltEllenorzese, KOINON_ATADAS_SOR, kettevalasSzovege,
  // ⭐⭐ D130 (④d3): a kopogtató út csak kevés közvetlen válasz után
  kopogtatoUtKell, KOINON_KOZVETLEN_KOROK,
  // ⭐⭐ D130 (⑤a): a látott címek (a terep számlálás-naplójához — egy forrásból a számlálással)
  koinonLatottCimek,
  // ⭐⭐ D130 KO22 (A): a megerősített tartók (a kérdésre „már tartom”-mal felelt készülékek)
  megerositesekAlakja, koinonMegerositettSzamlalas, kerdezendoCimek, kerdesFeljegyzese, valaszFeljegyzese, KOINON_KERDES_KOTES_KORLAT,
  KOINON_VALASZ_VARAS
} from './js/csere/cimjegyzek.js';
// ⭐⭐ D130 (⑤a): a terep műszerei — a lenyomat, a fent-szakaszok, a naplók alakja
import {
  TEREP_FAJTA, SZAMLALAS_KORLAT, POTLAS_KORLAT, cimLenyomata, keszulekLenyomata, fentAlakja, fentFeljegyzes, naploAlakja,
  szamlalasBejegyzes, hozzafuz
} from './js/csere/terepNaplo.js';
// ⭐⭐ D92/1: a függő kérelmek (a cím nélküli kérés — a kopogtatás).
import {
  ujNyilvantartas, nyilvantartasAlakja, kerelemFelvetele, lejartakKivetele, tarshozIllo, tarshozIllok, kerelemLezarasa, probalkozas,
  ujraProbalhato, celKivetele,
  fuggoCelok, fuggoKopogtatok
} from './js/csere/fuggoKerelmek.js';
import { atmenetiTarNyitasa, ketTarBemenete, ketTarNezet } from './js/tar/atmenetiTar.js';
import {
  keresoTarNyitasa, bejegyzesBefogadasa, bejegyzesekEpitese, bejegyzesSzerzoi, bejegyzesAlakja, KERESO_KORLAT, TIPP_VALASZ
} from './js/tar/keresoTar.js';
import { tarsMelysegeFeljegyzese, tanultMelyseg, ervenyesMelyseg, melysegJegyzekAlakja } from './js/csere/melysegTanulas.js';
import { megujitasKeszitese, csomagTulajdonosai, tulajdonosKeszulekeE } from './js/tar/keresoMegujitas.js';
// ⭐⭐ A kereső-réteg ⑤: a kérdés tiszta számításai.
import {
  kerdesTerve, kerdesHelye, helyTalalatai, talalatokEllenorzese, osztottMinta, KERESES_TALALAT_KORLAT
} from './js/csere/kereses.js';
// ⭐⭐ D121: a meghívó szövege és az ellenőrző kód (a meghívás a lapon)
import {
  meghivoKeszitese, meghivoOlvasasa, meghivoE, telepitoSorMeghivoval, meghivoBizonyitek, bizonyitekEllenorzese, ujMeghivoJelei,
  windowsTelepitoSorMeghivoval, meghivoSzovegbol, MEGHIVO_ELETTARTAM
} from './js/csere/meghivo.js';
// ⭐⭐ D107 L4 (④c): a felajánlás tiszta számításai.
import {
  regioCsoportok, felajanlandok, felajanlottakFeljegyzese, osztodasokFeljegyzese, megujitasUjrahasznalhato, megujitasFeljegyzese,
  felajanlasJegyzekAlakja, uresFelajanlasJegyzek, regiobaEsoBejegyzes, FELAJANLAS_KORLAT
} from './js/csere/felajanlas.js';
import {
  keszulekKeresoHelye, keresoMelysegBecslese, keresoRegioKulcsai, keresoRegioBol, keresoRegioTemaja, sajatKeresoRegioi,
  regiobaEsik, bejegyzesHelye, osztodasMelysege, KERESO_FIOK_CEL, keresoRegioKulcsa, cimIllik
} from './js/csere/keresoReteg.js';
import {
  koinoLetrehozasa, koinomSzabalyai, bekapcsolodas, programFrissitesLetrehozasa, gondolatLetrehozasa, kategoriaLetrehozasa, gondolatTipusLetrehozasa, tudatpontRendezese, ertekJavaslat,
  javaslatLetrehozasa, szavazas, TUDATPONT_KERET,
  // ⭐ A SZAKASZ 4 HÉT MŰVELETE (2026-09-12) — eddig egyik sem volt elérhető kézzel.
  belepes, meghivas, felhatalmazas, tanusitas, bemutatkozas, lattam, felhatalmazasVisszavonasa,
  helyreallitasokGondozasa, helyreallitasMegallitasa, helyreallitasJovahagyasa,   // ⭐⭐ D128 (②e3, ②f): a segítő; a megállítás
  kezelesGondozasa,   // ⭐⭐ D128 (③b): a kezelés minden koinomba
  keretAtvetelekGondozasa, sajatKeszulekTalalkozasa,   // ⭐⭐ D128 (③c): a saját készülék a cserében
  // ⭐ D82: az észlelt ellentmondások bejelentése (ismétlés nélkül).
  ellentmondasokBejelentese,
  // ⭐ D85 T3: a lezárt, több érintettes döntések csomagja (a (B): a töredék szeletébe).
  dontesiCsomagokKiadasa,
  // ⭐ D93: a profil és a tagsági csomag.
  profilMegadasa, tagsagiCsomagKiadasa,
  // ⭐ D94: a 2. lépcső bemondása (a szúrópróba ezt követi).
  lepcsoBemondasKiadasa,
  // ⭐ D95/1: a nagy szelet teljes tartója kiadja a lezárt döntések összegzését.
  lezarasiOsszegzesKiadasa,
  // ⭐⭐ D130 (③a): a döntés tömör alakja (KoinonOsszegzes)
  koinonOsszegzesKiadasa,
  // ⭐⭐ D119 (①a): a koino-verzió — a gyermek születése a szülőben, a kóddal; és a szabad pontjaim (az előzetes vizsgálathoz).
  koinoVerzioLetrehozasa, szabadTudatpontjaim,
  // ⭐⭐ D126 (PR4): a nézet-kártya (a kód a szövegében, egy csatolt HTML-fájl)
  nezetLetrehozasa,
  // ⭐ (Csaba, 2026-12-06): a határ a felvételkor — az alapértéke a lap mezőjébe
  atfolyasHatarAlap
} from './js/muveletek.js';
// ⭐⭐ D126 (PR4): a közösség feltöltött nézetei — a kártya szabályai, a bekapcsolás (a lenyomathoz kötve, koinonként), és a
// nézet-felület (a keret tartalma, a kérdés-készlet, a válaszok alakja)
import { NEZET_TIPUS, NEZET_LISTA_KORLAT, nezetKodja, kodSzovege, kodNeve, nezetJegyzekAlakja, BEEPITETT_NEZETEK, ALAP_NEZET, alapNezet,
  alapNezetBeallitasa,
  // ⭐⭐ D137 ②: a nézetek könyvtára a készüléken — a bekapcsolás modulonként, bármelyik koinoban; a kártya állása
  modulBekapcsolasa, modulKikapcsolasa, modulMindenholKi, bekapcsoltModul, konyvtarAlakja, modulFelvetele, modulTorlese, kartyaAllasa
} from './js/allapot/nezetKartya.js';
import { NEZET_FELULET, NEZET_KIMONDAS, nezetKeretTartalma, nezetEntitasa, nezetKerdesAlakja, nezetNyilatkozata, NEZET_KERDES_SZOVEGE,
  gyerekKurzor } from './js/felulet/nezetFelulet.js';
import { tagE, tanusithatE, lepcso2E, ujIdentitasNezet, tagsagiEsemenyekGyujtese } from './js/allapot/identitas.js';
// ⭐ D93/3: a zárt koino kapuja — a tagság tiszta számítása és a tagsági csomag ellenőrzése.
import { tagsagiIndex, szerzoTagsaga, tagsagiCsomagEllenorzese, TAGSAGI_CSOMAG, LANC_TIPUSOK } from './js/allapot/tagsag.js';
// ⭐ D95/1, D95/3: a két fokú vállalás — a fokok, a szerepek a cserében, és a lezárási összegzés.
import { szeletFokai, KETFOK_KUSZOB, KETFOK_VISSZA } from './js/allapot/ketFok.js';
import { osszegzoKerdo, teljesTarto, sajatKuldo, kuldoFogado, KULDES_ELETTARTAM } from './js/allapot/osszegzoTartas.js';
import { lezarasiOsszegzesEpitese, LEZARASI_OSSZEGZES } from './js/allapot/lezarasiOsszegzes.js';
// ⭐⭐ D130 (②, ③): az egyezmény tömör alakja — a csomag és az esemény
import { koinonCsomagEpitese, koinonCsomagEllenorzese, koinonOsszegzesAdata, koinonOsszegzesEllenorzese, KOINON_OSSZEGZES }
  from './js/allapot/koinonCsomag.js';
// ⭐ D95/2: a tagsági kísérők — akinek a tagságát nem tudom, annak a csomagját a cserében kérem.
import { tagsagKerdo, tagsagiKiserok } from './js/allapot/tagsagKisero.js';
import { TAGSAG_KELL } from './js/allapot/szabalyok.js';
import { beolvasztas } from './js/csere/csere.js';
// ⭐ D82: az észlelő — a beérkezett események körül bizonyítható ellentmondások.
import { ellentmondasokKeresese } from './js/allapot/eszlelo.js';
// ⭐ D98/2–4: a lánc-ellenőrzés a cserében (az A hátralévői).
import {
  lancKerdesek, lancValaszokFeldolgozasa, lancKiszolgalo, lancTarsFeljegyzese, lancTarsSzerzoje, lancEllenorzesAllasa
} from './js/allapot/lancEllenorzes.js';
import { megbizasAllapota, tanusitoiTorlodas, bemutatkozasok, onalloSzalak } from './js/allapot/jelzesek.js';
import { szeletParok, egyeztetettEsemenyek, vonalKulcsa } from './js/csere/szeletEgyeztetes.js';
import { halmazLenyomata } from './js/esemeny/halmaz.js';
// ⭐ A BELÉPŐ TÉR (5.6): a koinok FÖLÖTTI nézet — a D25 tere.
import { terKartyai } from './js/allapot/ter.js';
// ⭐ MELY FÁJLOKRA VAN SZÜKSÉGEM? — a szállítás első fele (a felderítés).
import { fajlIgenyek, lenyomatUrlbol } from './js/allapot/fajlIgeny.js';
// ⭐ D120: a törzs-határ — a nem vállalt elem böngészés közben csak a határ alatt jön magától, a nagyobb kérésre.
import { TORZS_HATAR, KOD_ELEM, torzsElemJegyzek, nagyokFeljegyzese, elemKerese } from './js/allapot/fajlIgeny.js';
import {
  felderitesBeallitasa, uresFelderitesJegyzek, felderitesJegyzekAlakja, ujFelderites, felderitesLepese, elevultFelderitesek,
  felderitesTorlese, GYOKER_AG, FELDERITES_ALAP, FELDERITES_HATAR, futoFelderitesek
} from './js/allapot/felderites.js';
import {
  kerelemOsszeallitasa, ritkasagSzerint, birtoklasBeolvasztasa, birtoklasTakaritasa,
  valaszOsszeallitasa as fajlValaszOsszeallitasa
} from './js/csere/fajlKerelem.js';
// ⭐⭐ A TÖBB FORRÁSBÓL EGY FÁJL (D68 / 6.) a UDP-n (D114, 2026-10-19): a D69/2 óta (nincs TCP) a fájl a randevún jön —
// a közös munka-jegyzék (`kozosMunkaJegyzek`) teszi egy letöltéssé, ha egyszerre több tartótól jön; a bukott lezárás tanulsága
// (`romlottJegyzes`, `valaszthatoForrasok`, `romlottFelejtes` — 29/c), a türelem a forrásokból (`turelemForrasokbol` — D68/2),
// és a befejezetlen fájlok további tartói a kör céljai közé (`aktivForrasok` — T2 (B)).
import {
  kozosMunkaJegyzek, aktivForrasok, turelemForrasokbol, valaszthatoForrasok, romlottJegyzes, romlottFelejtes
} from './js/csere/fajlAtvitel.js';
// ⭐ A KÉZI ÚT (4. szabály): fájlba vinni és fájlból hozni — ugyanazon a kapun, mint a hálózat.
import { kivitelSzovege, behozatalSzovegbol } from './js/csere/fajlCsere.js';
import {
  tarsHozzaadasa, tarsTorlese, tarsakSorrendje, megfigyelesekRavezetese, kopogasMegfigyelesei,
  sajatCimekKiszurese, sajatCimE,
  szeletCimMegjegyzese, szeletCimei, szeletJegyzekTakaritasa, rajTippekBeolvasztasa, rajAjanlat,
  // ⭐ A FRISS UDP-CÍMEK (2026-09-18): külön jegyzék, mert percekig él, nem hetekig.
  udpCimMegjegyzese, udpCimek, udpCimekBeolvasztasa, udpJegyzekTakaritasa, UDP_CIM_ELEVULES
} from './js/csere/tarsak.js';
import { pajzsfuras, kulsoCim } from './js/csere/pajzsfuro.js';
// ⭐ AZ ÁLLANDÓ UDP-KAPU (D69/3, 2026-09-25): egy foglalat a teljes futásra — az őrjárat ezen kopog.
import { udpKapuNyitasa } from './js/csere/udpKapu.js';
// ⭐⭐ A TÁBLA-KULCS ÉS A KÖTÉSEK (2026-09-20): a kötést a tábla-kulcs azonosítja, nem a
// cím — mert épp a cím az, ami elromlik.
import { ujTablaKulcs, nyilvanosResz, ervenyesTablaKulcs } from './js/csere/tablaKulcs.js';
import { szovegFeloldasa, szovegDarabbol, szovegHivatkozasE } from './js/esemeny/szovegDarab.js';
import {
  talalkozasFeljegyzese, tablaCimFeljegyzese, kopogasCeljai, jegyzekTakaritasa, kotesek as kotesLista,
  tablanKeresendok, kotesCimei
} from './js/csere/kotesek.js';
// ⭐⭐⭐ A HIRDETŐTÁBLA (2026-09-20): a leszakadt készülék KIFELÉ írja ki az új címét, a
// társai KIFELÉ olvassák ki. A tábla ma a BitTorrent DHT — de cserélhető (2. szabály).
import { cimBejegyzes, cimBejegyzesbol, tarsRekesze } from './js/csere/tabla.js';
import {
  dhtKliens, ALAP_BELEPOK, gepekHirdetese, gepekBeolvasztasa
} from './js/csere/dht.js';
import { kapuNyitasa, ALAP_PORT as FELULET_PORT } from './js/felulet/kapu.js';
import {
  pakliOldal, ujPakliNezet, entitasSzovege, entitasTudatpontja, entitasReszletei, entitasKuszobei,
  kuszobokBefele, kuszobokKifele,
  hianyzoFelmenok,
  // ⭐ A ház (D100): a hierarchikus pakli.
  pakliHierarchia,
  // ⭐⭐ D129 (③): egy kézikönyv-bejegyzés (az ⓘ buborékja)
  kezikonyvBejegyzese,
  // ⭐ D101: a Tudatpontok modál listája (2026-10-23 óta lapozva).
  sajatHozzarendelesek, HOZZARENDELES_KORLAT,
  // ⭐ D101 ③: a Struktúra nézet.
  strukturaDarabszam, strukturaLap,
  // ⭐ D112 ③: a felderítés állása (a Struktúra sorrendje a háttérben).
  felderitesAllasa,
  // ⭐ D101 ④: a Síkidom nézet.
  sikidomGyerekek, sikidomOslanc,
  // ⭐ D101 ⑤: a Keresés (a helyi alja).
  keresesHelyben,
  // ⭐ D101 ⑥: az értesítések pillanatképe.
  ertesitesiKep,
  // ⭐ Az alsó sáv (2026-10-15): a készüléken ismert entitások száma típusonként.
  helyiStatisztika
} from './js/allapot/pakli.js';
// ⭐ A RANDEVÚ (2026-09-14): a csere ÉS a fájlok is átmennek az átfúrt résen.
// ⭐ És a szelet-kérés is a résen (D69/2): a `hozd` 2026-09-26 óta ezen megy.
import {
  csereUdpResen, fajlRandevu, szeletUdpResen, kezfogasUdpResen, kerelemUdpResen, kerelemSorozatUdpResen, valaszUdpResen,
  UTOLAGOS_KEZFOGAS_IDO
} from './js/csere/udpVonal.js';
// ⭐⭐ D119 (③): a családi csere — a család a nyitásban (`cs`), és a család másik koinojának szóló kérés átadása.
import { parbeszed, CSALAD_KORLAT } from './js/csere/vonal.js';
// ⭐⭐ D92: a kérelem (az alapkérdések) és az össz-pont.
import {
  fejlecekValasza, fejlecKepe, mintakValasza, mintaKeres, fejlecekEllenorzese, torzsLenyomatai, kerelemAlakja, tovabbiUgras, UGRAS_MAX,
  SOROZAT_KORLAT
} from './js/csere/kerelem.js';
import { reszfaKarbantarto, osszPontokSzamitasa, RESZFA_HOSSZ, RESZFA_DARAB } from './js/allapot/osszPont.js';
// ⭐⭐ D109 (KK2–KK5): a kiszolgálási keret könyvelése (mennyit dolgoztam másoknak az utóbbi órában, kinek)
import {
  ujKeret, keretHatara, keretFeljegyzes, keretItelete, keretAllasa, tarsKulcsa, tarsOsztalya, keretKotesE, KERET_ALAP,
  KERET_MINDENT, KESOBB_MIN, KOTES_MIN_KOR
} from './js/csere/kiszolgalasiKeret.js';
import { GYOKER_KULCS } from './js/csere/szeletEgyeztetes.js';
// ⭐ D89/1: a kézfogás hitelesítése — a tábla-kulcs aláírja a kézfogás átiratát.
import { kezfogasAlairasa, szemelyesKezfogasAlairasa } from './js/csere/titkositas.js';
import { helyiFelfedezes, felfedezoValaszolo } from './js/csere/helyiFelfedezes.js';
import { sajatIPv6, pcpKapuKerese, upnpKorkerdes } from './js/csere/kapunyitas.js';
import {
  allapotUjjlenyomata, allapotOsszefoglaloja, elteresek, ujjlenyomatLap, ujjlenyomatLapBol
} from './js/allapot/osszehasonlitas.js';

// ===== ÁLLANDÓK =====

// ⭐⭐ D118/2 (Csaba, 2026-10-24): a koino neve a SZÜLETÉSE LENYOMATA — a `KOINO_AZONOSITO` ezen a készüléken csak helyi
// BECENÉV (alapból `sajat`), és a `becenevek.json` mondja meg, melyik koinoé (a `koino` parancs, a `csatlakoz` és a `behoz`
// jegyzi). A lenyomat-alakú becenév maga a név. ⚠️ A nem jegyzett szabad becenév a RÉGI alak (a neve nincs a születéséhez
// kötve — `docs/koltozes_atvizsgalas.md` 3.): a régi adat így olvasható marad, de új koino csak az új alakban születik.
const KOINO_BECENEV = process.env.KOINO_AZONOSITO ?? 'sajat';
const KOINO = await koinoBecenevFeloldasa(KOINO_BECENEV);
const KEZDO_PONT = 100;
const NAP = 86400 * 1000;
const ALAP_PORT = 7373;
/**
 * ⭐ (2026-12-02 — a ④ kézi próbájának lelete): él-e egy folyamat ezen a gépen. A `process.kill(pid, 0)` jelet nem küld, csak
 * megnézi (Windowson és a telefonon is); az `EPERM` azt jelenti: él, csak nem a miénk. Az őrjárat életjeléhez (`csereAllapotKepe`).
 */
function folyamatEl(pid) {
  try { process.kill(pid, 0); return true; } catch (hiba) { return hiba?.code === 'EPERM'; }
}
/** A kézi parancsok mondata, ha nincs feljegyzett port (a `kerelem` cím nélkül és a `kereso felajanl` fájl nélkül). */
const KOPOGTATO_NINCS_PORT = '⚠ Ennek a koinonak ezen a gépen még nem futott őrjárata — nem tudom, melyik porton fog figyelni, ezért a'
  + ' kopogtató témákon most nem jelentkeztem. Az őrjárat az első körében jelentkezik, a saját portjával.';

// ⛔⛔ ITT ELŐSZÖR EGY BEÉGETETT `MENET_KORLAT = 5` ÁLLT — és a 9. szabály elkapta.
//
// Csaba kérdése (*„ez akkor most azt jelenti, hogy a mostani rendszer nem skálázható
// végtelenig?"*) egy valódi hiányt talált: a terjedés ALAKJA logaritmikus, de egy beégetett
// plafon a mérettel **nem nő**. ⭐ Mérve (30. mérés, menet-szakasz), a legjobb esetben —
// mindenki ébren, egy ablakban:
//
//   |  készülék | társ | menet |
//   |   100 000 |   14 |   5,0 |  épp a határon
//   | 1 000 000 |   14 |   6,0 |  ⛔ az 5 KEVÉS
//   |     1 000 |    3 |   7,8 |  ⛔ ritka gráfon már EZERNÉL kevés
//   |   100 000 |    3 |  12,3 |  ⛔
//
// ⭐⭐ A JAVÍTÁS: a korlát ne SZÁM legyen, hanem maga az ABLAK. A menetek addig futnak,
// amíg van újdonság ÉS még tart az ablak (a következő percfordulóig). Ettől
//
//   · a korlát a **mérettel együtt nő** — ahány menet belefér, annyi fut;
//   · a **rosszindulat ellen ugyanúgy véd** (az ablak véges, tehát a ciklus véges);
//   · és **nincs benne varázsszám**: az ablak hosszát az e-ember úgyis megadja (`perc`).
//
// *Ugyanaz az elv, mint a türelemnél (28. mérés): a határt ne találjuk ki, hanem abból
// következzen, ami amúgy is adott.*
//
// ⚠️ A `MENET_PLAFON` csak a legvégső szelep — ha valaki nulla percet ad meg, az ablak
// nem korlátoz. *Nem állapot-befolyásoló állandó (D66).*
const MENET_PLAFON = 1000;

// A napló alapból néma (a koino minden metódusa naplóz) — KOINO_NAPLO=1 bekapcsolja
const naplo = console.log;
if (!process.env.KOINO_NAPLO) { console.log = () => {}; console.warn = () => {}; }
const kiir = (szoveg = '') => process.stdout.write(szoveg + '\n');

const SZIN = process.stdout.isTTY
  ? { jo: '\x1b[32m', nem: '\x1b[31m', halvany: '\x1b[90m', vastag: '\x1b[1m', vege: '\x1b[0m' }
  : { jo: '', nem: '', halvany: '', vastag: '', vege: '' };

// ===================================
// INDULÁS: kulcs + tár
// ===================================

const tarolo = kulcsTarolo();

// ===================================
// ⛔⛔ A VISSZATÖLTÉS AZ EGYETLEN PARANCS, AMI A KULCS-BIZTOSÍTÁS ELŐTT FUT
// ===================================
//
// ⚠️ MIÉRT ITT, ÉS NEM A TÖBBI PARANCS KÖZÖTT (mérve, 2026-09-15): a `kulcsparBiztositasa`
// minden induláskor lefut, a `switch (parancs)` viszont csak jóval később. Vagyis aki a
// mentett kulcsával akart visszatérni, ELŐBB kapott egy vadonatúj azonosságot, és ezt
// olvasta: *„Új kulcs készült — ez mostantól a személyazonosságod."*
//
// ⭐ Igaz mondat a lehető legrosszabb pillanatban: pont azt állítja, amit az e-ember épp
// meg akar előzni. Ugyanaz a csapda, mint az `Allaspont`-nál és a `fajlok` feliratánál —
// *ahol a szöveg mást mond, mint a szándék, ott valaki a szöveget hiszi el.*
//
// Ezért a visszatöltés a kulcs SZÜLETÉSE ELŐTT dől el, és utána kilépünk: ez a parancs
// nem a koinoval dolgozik, hanem magával a személyazonossággal.
const [parancs, ...ervek] = process.argv.slice(2);

if (parancs === 'visszatolt') {
  try {
    const honnan = ervek[0];
    if (!honnan) {
      throw new Error('Melyik fájlból? node koino.js visszatolt <fájl> [felulir]');
    }
    // ⭐ A `felulir` KIMONDOTT engedély (a koino mintája: `belep [alapítás]`,
    // `szavaz … kulonag`) — a programnak nincs interaktív kérdése, és ez jó így: egy
    // igen/nem kérdésre könnyebb gépiesen rábólintani, mint kiírni, mit akarsz.
    const felulir = ervek.includes('felulir');
    const fajlTartalom = await readFile(honnan, 'utf8');

    const eredmeny = await kulcsparVisszatoltese(tarolo, fajlTartalom, { felulir });

    kiir(SZIN.vastag + 'A kulcs visszatöltve — ez mostantól a személyazonosságod.'
      + SZIN.vege);
    kiir('  ' + rovidAzonosito(eredmeny.azonosito));
    kiir(SZIN.halvany + '  A kulcs helye: ' + tarolo.fajl + SZIN.vege);
    if (eredmeny.elhagyott) {
      // ⛔ D19: ha eldobtunk valamit, azt KIMONDJUK — akkor is, ha kérték.
      kiir(SZIN.nem + '  ⚠ A korábbi kulcs ELVESZETT: '
        + rovidAzonosito(eredmeny.elhagyott) + SZIN.vege);
    }
    kiir(SZIN.halvany + 'Az események a te lépéseiddel folytatódnak; amit ezzel a kulccsal'
      + ' írtál alá, az újra a tiéd.' + SZIN.vege);
    process.exit(0);
  } catch (hiba) {
    kiir(SZIN.nem + 'Nem sikerült: ' + hiba.message + SZIN.vege);
    if (process.env.KOINO_NAPLO) naplo(hiba);
    process.exit(1);
  }
}

// ===================================
// ⭐⭐ D136 (①): A TELEPÍTÉS FELJEGYZÉSE — a kulcs-biztosítás ELŐTT (mint a visszatöltés)
// ===================================
//
// A telepítők hívják (`telepites feljegyez rendszer=windows|termux [node=koino|elotte] [ikon=<út>]`), még az indítás előtt: egy friss
// gépen itt még nincs azonosság, és nem is születhet — különben a párosítás (`keszulek csatlakoz`) egy meglévő azonosságot találna.
// Argumentum nélkül kiírja a feljegyzést. A feljegyzés hibája a telepítést nem állítja meg (a telepítő nem várja a sikerét).
if (parancs === 'telepites') {
  try {
    const adatHely = alapHely();
    if (ervek[0] === 'feljegyez') {
      const kv = {};
      for (const x of ervek.slice(1)) {
        const i = x.indexOf('=');
        if (i > 0) kv[x.slice(0, i)] = x.slice(i + 1);
      }
      if (!['windows', 'termux'].includes(kv.rendszer)) throw new Error('A rendszer: rendszer=windows vagy rendszer=termux');
      // ⭐ D136 (④): Termuxon a most engedélyezett változat (a git HEAD) — a következő futás ehhez méri a változást
      const engedelyezett = kv.rendszer === 'termux'
        ? (await import('./js/telepites/engedely.js')).gitValtozata(dirname(fileURLToPath(import.meta.url))) : null;
      const f = await telepitesFeljegyzese(adatHely, {
        rendszer: kv.rendszer,
        ...(kv.node === 'koino' || kv.node === 'elotte' ? { node: kv.node } : {}),
        ...(kv.ikon ? { ikon: kv.ikon } : {}),
        ...(engedelyezett ? { engedelyezett } : {}),
        program: dirname(fileURLToPath(import.meta.url)),
        adat: adatHely
      }, { aptNaplo: kv.rendszer === 'termux' && process.env.PREFIX ? join(process.env.PREFIX, 'var', 'log', 'apt', 'history.log') : null });
      kiir(SZIN.halvany + '· Feljegyezve (' + join(adatHely, FELJEGYZES_FAJL) + '): a Node.js — ' + csomagEredete(f.csomagok.nodejs)
        + '.' + SZIN.vege);
    } else if (ervek[0] === 'engedely' || ervek[0] === 'elutasitas') {
      // ⭐⭐ D136 (④): A TERMUX ENGEDÉLY-KÉRDÉSE (a `termux/telepit.sh` hívja — a kérdést maga teszi fel, a terminálból). Az
      // `engedely` kiírja a szöveget (a teljes képet vagy a változást), és a kilépési kódja mondja, kell-e kérdezni: 0 nem, 10 a
      // teljes kép, 11 a változás; a `lista` szóval a teljes fájl-listát írja. Az `elutasitas` a „nem”: a friss letöltést törli,
      // a frissítést visszaállítja (ekkor 20-szal lép ki — a telepítő a mostani változattal folytat).
      const m = await import('./js/telepites/engedely.js');
      const program = dirname(fileURLToPath(import.meta.url));
      const dontes = await m.termuxDontese({ program, prefix: process.env.PREFIX ?? null,
        engedelyezett: (await telepitesFeljegyzesOlvasasa(adatHely))?.engedelyezett ?? null });
      const sz = await m.engedelySzovegBetoltese();
      const rovid = (u) => (u.startsWith(homedir()) ? '~' + u.slice(homedir().length).replace(/\\/g, '/') : u);
      if (ervek[0] === 'elutasitas') {
        const { tett } = await m.termuxElutasitas({ program, otthon: homedir(), dontes });
        kiir(tett === 'visszaallitva' ? sz.frissites.elutasitva
          : tett === 'torolve' ? sz.telepites.elutasitva : m.kitoltes(sz.telepites.elutasitvaHelyben, { program: rovid(program) }));
        process.exit(tett === 'visszaallitva' ? 20 : 0);
      }
      const ertekek = { hely: rovid(program), program: rovid(program), adat: rovid(adatHely), prefix: process.env.PREFIX ?? '$PREFIX' };
      if (ervek[1] === 'lista') {
        for (const s of m.teljesLista(await m.programFajljai(program))) kiir(s);
        process.exit(0);
      }
      if (dontes.kor === 'nincs') process.exit(0);
      if (dontes.kor === 'frissites') {
        const regi = m.gitFajljai(program, dontes.alap);
        const uj = m.gitFajljai(program, dontes.fej);
        const v = m.valtozas(regi, uj);
        if (!m.vanValtozas(v)) { kiir(SZIN.halvany + '· ' + sz.frissites.valtozatlan + SZIN.vege); process.exit(0); }
        const osszeg = (l) => l.reduce((a, f) => a + f.meret, 0);
        for (const s of m.frissitesSzovege(sz, 'termux', ertekek, v, { regi: osszeg(regi), uj: osszeg(uj) })) kiir(s);
        kiir('');
        kiir(SZIN.vastag + sz.frissites.kerdes + SZIN.vege);
        process.exit(11);
      }
      const helyben = resolve(program) !== resolve(join(homedir(), 'koino'));
      for (const s of m.telepitesSzovege(sz, 'termux', ertekek, m.mappakOsszesitese(await m.programFajljai(program)), { helyben })) kiir(s);
      kiir('');
      kiir(SZIN.vastag + sz.telepites.kerdes + SZIN.vege);
      process.exit(10);
    } else if (ervek[0] === 'csomagok') {
      // ⭐ D136 (④): a csomagok, amelyeket a koino telepítő parancsa tett fel (a csomagkezelő naplójából) — a „nem” után a telepítő
      // ezekre kérdez rá (TE3: soha nem magától)
      let szoveg = null;
      try { szoveg = await readFile(join(process.env.PREFIX ?? '', 'var', 'log', 'apt', 'history.log'), 'utf8'); } catch { szoveg = null; }
      const cs = aptNaplobolCsomagok(szoveg);
      kiir(Object.keys(cs).filter((c) => cs[c] === true).join(' '));
    } else {
      const f = await telepitesFeljegyzesOlvasasa(adatHely);
      if (!f) {
        kiir('Ezen a készüléken nincs telepítési feljegyzés (' + join(adatHely, FELJEGYZES_FAJL) + ') — a telepítő sor következő futása '
          + 'megírja.');
      } else {
        kiir(SZIN.vastag + 'A TELEPÍTÉS ezen a készüléken' + SZIN.vege + ' (' + f.rendszer + ')');
        kiir('  először: ' + new Date(f.elso).toLocaleString('hu-HU') + ' · utoljára: ' + new Date(f.utolso).toLocaleString('hu-HU'));
        kiir('  a program: ' + (f.program ?? '?') + ' · az adat: ' + (f.adat ?? '?') + (f.ikon ? ' · az ikon: ' + f.ikon : ''));
        for (const [c, v] of Object.entries(f.csomagok ?? {})) kiir('  ' + (c === 'nodejs' ? 'a Node.js' : c) + ': ' + csomagEredete(v));
      }
    }
    process.exit(0);
  } catch (hiba) {
    kiir(SZIN.nem + 'Nem sikerült: ' + hiba.message + SZIN.vege);
    if (process.env.KOINO_NAPLO) naplo(hiba);
    process.exit(1);
  }
}

// ===================================
// ⭐⭐ D136 (②): A TÖRLÉS — a kulcs-biztosítás ELŐTT (egy törléshez nem szülünk azonosságot)
// ===================================
//
// `eltavolitas [koino <becenév | a koino neve>] [igen] [nyugtazom] [csomag=<név> …]` — a `koino` nélkül az EGÉSZ program (minden
// koinoval, az adattal). Az `igen` nélkül csak megmutatja, mi törlődik és mi marad; terminálban rákérdez: a csomagokra egyenként
// (alapból maradnak — TE3), a csere-kulcsra, ha ez a kezelő (TE2), és a végén magára a törlésre. A lap ugyanezt kéri
// (`/api/eltavolitas`). A törlést egy szkript végzi a program mappáján kívülről (`js/telepites/eltavolitas.js`).

/** A rendszer a törléshez: `termux`, `windows` — vagy más (ott nincs megépítve). */
function eltavolitasRendszere() {
  return /com\.termux/.test(process.env.PREFIX ?? '') ? 'termux' : process.platform === 'win32' ? 'windows' : process.platform;
}

/**
 * Windows: az asztal mappája (az ikon helye, ha a telepítés feljegyzése nem mondja — a feljegyzés előtti telepítéseken), és ⭐ D136
 * (③) az „Alkalmazások” bejegyzés: a kulcsa és a program helye, amit mond (egy PowerShell-hívással). A kulcs a próbáknak
 * `KOINO_ALKALMAZAS_KULCS`-csal más.
 * @returns {Promise<{asztal: string|null, alkalmazas: {kulcs: string, helye: string|null}|null}>}
 */
async function windowsKornyezete() {
  if (process.platform !== 'win32') return { asztal: null, alkalmazas: null };
  const kulcs = process.env.KOINO_ALKALMAZAS_KULCS || 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\koino';
  const { execFileSync } = await import('node:child_process');
  try {
    const ki = JSON.parse(execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', "[Console]::OutputEncoding = "
      + "[Text.Encoding]::UTF8; @{ asztal = [Environment]::GetFolderPath('Desktop'); helye = (Get-ItemProperty -LiteralPath '"
      + kulcs.replace(/'/g, "''") + "' -ErrorAction SilentlyContinue).InstallLocation } | ConvertTo-Json -Compress"],
    { encoding: 'utf8', windowsHide: true, timeout: 20000 }));
    return { asztal: ki.asztal || null, alkalmazas: { kulcs, helye: ki.helye || null } };
  } catch { return { asztal: null, alkalmazas: null }; }
}

/** ⭐ D136 (②): a törlés terve — az egész programé, vagy egy koinoé (a parancs és a lap ugyanígy kéri). */
async function eltavolitasTerve(koino = null) {
  const m = await import('./js/telepites/eltavolitas.js');
  const b = { program: dirname(fileURLToPath(import.meta.url)), adat: alapHely(), rendszer: eltavolitasRendszere(), otthon: homedir() };
  if (koino) return m.koinoTerve({ ...b, koino });
  const w = await windowsKornyezete();
  return m.egeszTerve({ ...b, prefix: process.env.PREFIX ?? null, asztal: w.asztal, alkalmazas: w.alkalmazas, nodeUt: process.execPath });
}

if (parancs === 'eltavolitas') {
  try {
    const m = await import('./js/telepites/eltavolitas.js');
    const koinoE = ervek[0] === 'koino';
    if (koinoE && !ervek[1]) throw new Error('Melyik koinot? node koino.js eltavolitas koino <becenév | a koino neve>');
    const koinoNev = koinoE ? await koinoBecenevFeloldasa(ervek[1]) : null;
    if (koinoE && !azonositoAlaku(koinoNev)) {
      throw new Error('Nincs ilyen becenevű koino ezen a készüléken: ' + ervek[1] + ' (a becenév, vagy a koino 43 jeles neve)');
    }
    const terv = await eltavolitasTerve(koinoNev);
    for (const sor of m.tervSorai(terv)) kiir(sor);
    if (!terv.lehet) process.exit(1);
    const szavak = ervek.slice(koinoE ? 2 : 0);
    let igen = szavak.includes('igen');
    let nyugta = szavak.includes('nyugtazom');
    let csomagok = szavak.filter((x) => x.startsWith('csomag=')).map((x) => x.slice(7));
    if (!igen && process.stdin.isTTY) {
      // ⭐ terminálban rákérdez — minden kérdésre az alap a NEM (a csomag marad, a törlés elmarad)
      const rl = (await import('node:readline/promises')).createInterface({ input: process.stdin, output: process.stdout });
      const kerdes = async (k) => /^i/i.test((await rl.question(k)).trim());
      try {
        kiir();
        csomagok = [];
        for (const c of terv.csomagok) {
          if (await kerdes('Ezt is töröljem: ' + c.felirat + '? (' + c.eredetSzoveg + '; más program is használhatja) (i/N) ')) {
            csomagok.push(c.nev);
          }
        }
        if (terv.nyugtaKell) {
          nyugta = await kerdes('Nyugtázod, hogy a csere-kulcsod el van mentve (vagy hogy a segítőid állítanak helyre)? (i/N) ');
        }
        if (!terv.nyugtaKell || nyugta) igen = await kerdes('Törlöm? (i/N) ');
      } finally {
        rl.close();
      }
      if (!igen) {
        kiir('Rendben — semmit nem töröltem.');
        process.exit(0);
      }
    }
    if (!igen) {
      kiir();
      kiir('A törlés így indul: node koino.js eltavolitas ' + (koinoE ? 'koino ' + ervek[1] + ' ' : '') + 'igen'
        + (terv.nyugtaKell ? ' nyugtazom' : '')
        + (terv.csomagok.length ? '   (ha a csomag is: ' + terv.csomagok.map((c) => 'csomag=' + c.nev).join(' ') + ')' : ''));
      process.exit(0);
    }
    // ⭐ D136 (③): az „Alkalmazások” Eltávolítás gombjának indítója (`windows/eltavolito.ps1`) maga futtatja a szkriptet — átadjuk
    const r = await m.eltavolitasInditasa(terv, { nyugta, csomagok }, { tmp: tmpdir(), eloter: terv.rendszer === 'termux',
      kivetel: process.pid, rejtett: process.env.KOINO_ELTAVOLITAS_REJTETT === 'igen',
      atadas: process.env.KOINO_ELTAVOLITAS_ATADAS || null });
    if (r.mondat) kiir(r.mondat);
    process.exit(r.kilepes ?? 0);
  } catch (hiba) {
    kiir(SZIN.nem + 'Nem sikerült: ' + hiba.message + SZIN.vege);
    if (process.env.KOINO_NAPLO) naplo(hiba);
    process.exit(1);
  }
}

// ===================================
// ⭐⭐ D128 (②f — 17. pont, 9.13): A HELYREÁLLÍTÁS AZ ÚJ KÉSZÜLÉKEN — a kulcs-biztosítás ELŐTT (mint a visszatöltés)
// ===================================
//
// Ha minden elveszett, az új készülék KÉRELMET állít ki (az új kezelő, fizetési és papír-kulcs — a titkok itt maradnak), a segítők
// ezt hagyják jóvá (`segit`), a várakozás után a készülékük véglegesít és beviszi; egy segítő kiadja (`segit kiad`), és itt a
// BEFEJEZÉS teszi ezt a gépet az azonosság kezelőjévé — a név, a pontok, a pénztárca megmarad.
const HELYREALLITAS_KERELEM_FAJL = join(dirname(tarolo.fajl), 'helyreallitas-kerelem.json');
if (parancs === 'helyreallitas') {
  try {
    if (ervek[0] === 'kerelem') {
      const felulir = ervek.includes('felulir');
      if (existsSync(HELYREALLITAS_KERELEM_FAJL) && !felulir) {
        throw new Error('Már van egy folyamatban lévő kérelmed (' + HELYREALLITAS_KERELEM_FAJL + ') — újat: helyreallitas kerelem … felulir');
      }
      const { kerelem, titkok } = await ujKerelem(ervek.slice(1).filter((x) => x !== 'felulir'));
      await writeFile(HELYREALLITAS_KERELEM_FAJL, JSON.stringify({ mi: 'koino-helyreallitas-kerelem', valtozat: 1, kerelem, titkok }, null, 2));
      const szoveg = kerelemSzovege(kerelem);
      kiir(SZIN.vastag + 'A HELYREÁLLÍTÁSI KÉRELMED (D128):' + SZIN.vege);
      kiir();
      kiir('  ' + szoveg);
      kiir();
      kiir('  Az ellenőrző kód: ' + SZIN.vastag + await kerelemEllenorzoKodja(kerelem) + SZIN.vege + '  (szóban mondd be a segítőidnek)');
      kiir();
      for (const sor of qrTerminalra(qrKeszitese(szoveg), { szinesen: Boolean(process.stdout.isTTY) })) kiir('  ' + sor);
      kiir();
      kiir('  Add át a kérelmet a segítőidnek: egy régi ismerősödnek (a meghívódnak vagy egy tanúsítódnak) és két élő tanúsítónak —');
      kiir('  vagy tíz bemutatkozódnak és két élő tanúsítónak. Mindegyik: node koino.js segit <a horgonyod> <a kérelem> <az ellenőrző kód>');
      kiir('  A várakozás (7 nap — a bemutatkozók útján 30) után a készülékük magától véglegesít. Utána egyikük kiadja:');
      kiir('  node koino.js segit kiad <a horgonyod> <fájl>  — és itt: node koino.js helyreallitas befejez <fájl>');
      process.exit(0);
    }
    if (ervek[0] === 'befejez') {
      const fajl = ervek[1];
      if (!fajl) throw new Error('Melyik fájlból? node koino.js helyreallitas befejez <fájl> [felulir]');
      const fuggo = JSON.parse(await readFile(HELYREALLITAS_KERELEM_FAJL, 'utf8').catch(() => 'null'));
      if (fuggo?.mi !== 'koino-helyreallitas-kerelem') throw new Error('Ezen a készüléken nincs folyamatban lévő helyreállítási kérelem.');
      const esemeny = JSON.parse(await readFile(fajl, 'utf8'));
      // A bizonyítékok — a nyilvántartásba (a lánc ellenőrzése ebből tudja, hogy a helyreállítás hiteles).
      for (const c of Array.isArray(esemeny?.adat?.cserek) ? esemeny.adat.cserek : []) {
        if (c?.tipus !== HELYREALLITAS_BEJEGYZES) continue;
        const b = esemeny.adat.bizonyitekok?.[c.jel];
        if (!b || !(await helyreallitasBizonyitekEllenorzese(b, c)).rendben) throw new Error('A helyreállítás bizonyítéka nem hiteles.');
        helyreallitasFelvetele(c.jel);
      }
      const r = await helyreallitasBefejezese(tarolo, fuggo.titkok, esemeny, { felulir: ervek.includes('felulir') });
      if (r.papir) {
        const csere = { privateKey: await crypto.subtle.importKey('jwk', r.papir, { name: 'Ed25519' }, true, ['sign']) };
        await writeFile(join(dirname(tarolo.fajl), 'csere-kulcs.json'), JSON.stringify(await csereKulcsKiadasa(csere, r.nev), null, 2));
      }
      await rm(HELYREALLITAS_KERELEM_FAJL);
      // ⭐⭐ D128 (③b): a lánc a BIZONYÍTÉKOKKAL a kezelés-jegyzékbe — a kulcsfájl a bizonyítékokat nem őrzi, a jegyzékből viszi be a
      // készülék a koinoiba, ahol még nincs (a következő parancsok elején).
      await kezelesTarolo(dirname(tarolo.fajl)).modosit(async (leiras) => jegyzekbe(kezelesJegyzekBetoltese(leiras, r.nev),
        { lanc: { szuletes: esemeny.adat.szuletes, cserek: esemeny.adat.cserek, bizonyitekok: esemeny.adat.bizonyitekok ?? {} } }).jegyzek);
      kiir(SZIN.jo + 'Visszakaptad az azonosságodat — a neved ugyanaz: ' + rovidAzonosito(r.nev) + SZIN.vege);
      if (r.elhagyott) kiir(SZIN.nem + '  ⚠ A korábbi azonosság ezen a készüléken ELVESZETT: ' + rovidAzonosito(r.elhagyott) + SZIN.vege);
      kiir(r.papir ? '  Az új papírod a csere-kulcs.json-ban — papírra: node koino.js papir'
        : '  A 2. lépcsőn papír nincs — a helyreállítás a segítőidé (D128 17. pont).');
      kiir(SZIN.halvany + '  A készüléked a következő indulásnál az új kulccsal kap tanúsítványt; a koinoidba: csatlakoz <a koino neve>.' + SZIN.vege);
      // ⭐⭐ D128 (③f — KH3 (A)): a régi készülékek múltja a kizárásukkal marad meg
      kiir(SZIN.halvany + '  A régi készülékeid múltját (a tagságodat, a pontjaidat) a kizárásuk tartja meg: amint a koinoid eseményei'
        + ' megjöttek, node koino.js kizar — és mindegyiket zárd ki.' + SZIN.vege);
      process.exit(0);
    }
    throw new Error('node koino.js helyreallitas kerelem [a megtartandó régi készülékek…] [felulir]  |  helyreallitas befejez <fájl> [felulir]');
  } catch (hiba) {
    kiir(SZIN.nem + 'Nem sikerült: ' + hiba.message + SZIN.vege);
    if (process.env.KOINO_NAPLO) naplo(hiba);
    process.exit(1);
  }
}
// ===================================
// ⭐⭐ D128 (④a — KF1 (A)): AZ ÚJ KÉSZÜLÉK PÁROSÍTÁSA — a kulcs-biztosítás ELŐTT (különben új azonosság születne)
// ===================================
//
// `keszulek csatlakoz <a párosító kód> [nev=<a készülék neve>] [felulir]` — a kezelő (a laptop: `keszulek felvesz`) kiírta a kódot és
// a QR-t; ez a készülék kopog rá, és a titok bizonyításával kéri a tanúsítványát. Utána ez a gép az azonosság egy FELVETT
// készüléke: az azonosság kulcsa nincs rajta (ET-3/4 (A)), csak a saját készülékkulcsa és a tanúsítványa.
if (parancs === 'keszulek' && ervek[0] === 'csatlakoz') {
  try {
    if (!ervek[1]) throw new Error('A párosító kóddal: node koino.js keszulek csatlakoz <a kód> (a kezelőn: keszulek felvesz)');
    const kod = parositoSzovegbol(ervek[1]);
    if (Date.now() > kod.l) throw new Error('A párosító kód lejárt — kérj újat a kezelő készülékeden: node koino.js keszulek felvesz');
    const felulir = ervek.includes('felulir');
    if ((await tarolo.olvas()) && !felulir) {
      throw new Error('Ezen a készüléken már van azonosság — ha mégis ezt akarod: … felulir (a mostani elveszik ezen a gépen)');
    }
    const nevE = ervek.find((x) => typeof x === 'string' && x.startsWith('nev='))?.slice(4);
    const nev = (nevE || process.env.KOINO_KESZULEK_NEV || (process.platform === 'android' ? 'telefon' : 'számítógép')).slice(0, 64);
    const ujKulcspar = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
    const keszulek = await nyilvanosKulcsSzovegesen(ujKulcspar.publicKey);
    let eredmeny = null;
    let hiba = null;
    const kapu = await udpKapuNyitasa({ port: 0, bekopogoKorlat: 0, jelez: () => {},
      munka: async (halo, tars) => {
        if (eredmeny) return { alairo: kod.a };
        try { eredmeny = await parositasKerese(halo, tars, { kod, keszulek, nev }); }
        catch (h) { hiba = h; throw h; }
        return { alairo: kod.a };
      } });
    try {
      await kapu.kopog(kod.c.map(([cim, port]) => ({ cim, port, alairo: kod.a })), { idokorlat: 15000 });
    } finally {
      kapu.zar();
    }
    if (!eredmeny) {
      throw hiba ?? new Error('A kezelő készülékedet nem értem el (' + kod.c.map((c) => c[0] + ':' + c[1]).join(', ') + ') — fut rajta'
        + ' a párosítás (keszulek felvesz), és ugyanazon a hálózaton vagytok?');
    }
    // A kapott tanúsítvány: hiteles, az ÉN készülékemé, és a kódban lévő azonosságé.
    const t = eredmeny.tanusitvany;
    if (!(await tanusitvanyEllenorzese(t)).rendben || t.keszulek !== keszulek || t.azonossag !== kod.n) {
      throw new Error('A kapott tanúsítvány nem hiteles (vagy nem ennek a készüléknek, ennek az azonosságnak szól).');
    }
    const nevem = await kezeloNelkuliAzonossagMentese(tarolo, { szuletes: eredmeny.azonossag.szuletes,
      cserek: Array.isArray(eredmeny.azonossag.cserek) ? eredmeny.azonossag.cserek : [] });
    if (nevem !== kod.n) throw new Error('A kapott azonosság nem a kódban lévő.');
    await keszulekTarolo().ir({ mi: 'koino-keszulek', valtozat: 1, kulcs: await kulcsparLeirasa(ujKulcspar), tanusitvany: t });
    // A koinok: a tér ismeri őket (a kezelő beceneveivel), és a kezelő a társ (a cserék innen indulnak).
    const ismertek = [];
    for (const x of eredmeny.koinok.slice(0, 256)) {
      if (!x || !azonositoAlaku(x.k)) continue;
      await mkdir(join(alapHely(), x.k), { recursive: true });
      await writeFile(join(alapHely(), x.k, 'esemenyek.jsonl'), '', { flag: 'a' });
      for (const b of (Array.isArray(x.b) ? x.b : []).slice(0, 8)) {
        if (typeof b === 'string' && b && !azonositoAlaku(b) && b.length <= 64) await koinoBecenevKijelolese(b, x.k);
      }
      ismertek.push(x);
    }
    // A kezelő a társ — azon a címen, amin elértük, az ŐRJÁRATA portjával (a párosító kapu a párosítás után bezárul).
    const tarsPort = eredmeny.kapuPort ?? ALAP_PORT;
    await tarsakTarolo().modosit((lista) => (lista.some((c) => c.hoszt === eredmeny.tarsCim && Number(c.port) === tarsPort)
      ? lista : [...lista, { hoszt: eredmeny.tarsCim, port: tarsPort }]));
    kiir(SZIN.jo + 'Felvett: ez a készülék mostantól az azonosságod („' + nev + '”) — a neved: ' + rovidAzonosito(nevem) + SZIN.vege);
    kiir('  Az ellenőrző kód: ' + SZIN.vastag + eredmeny.ellenorzo + SZIN.vege
      + '  — a kezelő készülékeden ugyanezt kell látnod. Ha nem egyezik, ne használd ezt a párosítást.');
    kiir(SZIN.halvany + '  Az azonosságod kulcsa NINCS ezen a gépen (csak a kezelőn): innen nem zárhatsz ki készüléket, és nem vehetsz'
      + ' fel újat; a papírral (kulcscsere) innen is kicserélheted a kulcsot.' + SZIN.vege);
    if (ismertek.length) kiir('  A koinoid (' + ismertek.length + ') ismertek ezen a gépen; a következő cserével megjönnek az eseményeik.');
    process.exit(0);
  } catch (hiba) {
    kiir(SZIN.nem + 'Nem sikerült: ' + hiba.message + SZIN.vege);
    if (process.env.KOINO_NAPLO) naplo(hiba);
    process.exit(1);
  }
}

// ⛔ Folyamatban lévő kérelem mellett, azonosság nélkül más parancs NEM fut — különben a kulcs-biztosítás új azonosságot adna (és a
// befejezés felülírást kérne).
if (existsSync(HELYREALLITAS_KERELEM_FAJL) && !(await tarolo.olvas())) {
  kiir(SZIN.nem + 'A helyreállításod folyamatban — amíg be nem fejezed, ezen a készüléken más parancs nem fut:' + SZIN.vege);
  kiir('  node koino.js helyreallitas befejez <fájl>   (a fájlt egy segítőd adja: segit kiad <a horgonyod> <fájl>)');
  kiir(SZIN.halvany + '  Vagy töröld a kérelmet: ' + HELYREALLITAS_KERELEM_FAJL + SZIN.vege);
  process.exit(1);
}

// ⭐⭐ D128 (ET-3 — a kulcs: több készülék és a helyreállítás): KÉT KULCS. Az AZONOSSÁG kulcsa (a régi kulcs — a nevem, a
// `kulcs.json`) csak kezel: tanúsítja a készülékkulcsot; a mindennapi aláírás a KÉSZÜLÉKÉ (`keszulek.json`), a saját láncán.
// ⚠️ A készülék neve a láncra kerül (a tanúsítványban) — ezért nem a gép neve (D6: személyes adat soha a láncra), csak a fajtája.
const { kulcspar: azonossagKulcspar, ujE, csere: ujCsereKulcs, szuletettE } = await kulcsparBiztositasa(tarolo);
// ⭐⭐ D128 (②a — KC1 (A)): a NEVEM a születésem lenyomata (az első kulcs, a csere-kulcs lenyomata, a fizetési kulcs együtt).
const szerzo = await azonossagNeve(azonossagKulcspar.szuletes);
// ⭐⭐ D128 (②a — KC3 (A)): a CSERE-KULCS a gépen nem maradhat — kiírjuk egy fájlba, és amíg ott van, minden induláskor szólunk:
// vidd el (papírra vagy pendrive-ra), és töröld. ⭐⭐ (②c) A papír: `papir` — 14 betűcsoport és a QR; a `papir kesz <kód>` a leírt
// kódot összeveti a fájléval, és ha egyezik, a fájlt törli.
const CSERE_KULCS_FAJL = join(dirname(tarolo.fajl), 'csere-kulcs.json');
if (ujCsereKulcs) {
  await writeFile(CSERE_KULCS_FAJL, JSON.stringify(await csereKulcsKiadasa(ujCsereKulcs, szerzo), null, 2));
}

/**
 * ⭐⭐ D128 (②c): a csere-kulcs a parancssorból — FÁJL (a `csere-kulcs.json`), vagy a PAPÍR kódja: egyben, vagy a csoportjai külön
 * szavakként (annyi szó, amennyi az 56 jelhez kell). Ami utána jön, az a többi érv.
 * @returns {Promise<{leiras: Object, honnan: string, tobbi: string[]}>}
 */
async function csereKulcsBeolvasasa(ervek) {
  if (existsSync(ervek[0])) return { leiras: JSON.parse(await readFile(ervek[0], 'utf8')), honnan: ervek[0], tobbi: ervek.slice(1) };
  let kod = '';
  let i = 0;
  while (i < ervek.length && kodTisztitasa(kod).length < KOD_HOSSZ) kod += ervek[i++];
  if (kodTisztitasa(kod).length !== KOD_HOSSZ) {
    throw new Error('Nincs ilyen fájl, és csere-kódnak sem jó (a kód 14 csoport × 4 jel): ' + ervek[0]);
  }
  return { leiras: await csereKodbol(kod), honnan: 'a papír', tobbi: ervek.slice(i) };
}

/** ⭐⭐ D128 (②d — 17. pont): a 2. lépcsőn a papírnak már nincs helye — a figyelmeztetés szövege. */
const PAPIR_INTELEM = '⚠ Elérted a 2. lépcsőt: itt már a segítőid állíthatnak helyre (D128 17. pont), a papírod pedig egy tolvaj'
  + ' kezében visszaélésre adna módot. Vond vissza: node koino.js papir visszavon <a papír kódja>';

/** ⭐⭐ D128 (②d): ha a papír még él, és ebben a koinoban 2. lépcsős vagyok, a figyelmeztetés (különben null). */
async function papirIntelme() {
  if (!papirEl(azonossagKulcspar)) return null;
  const horgony = await sajatHorgonyom();
  if (!horgony || !(await lepcso2E(tar, KOINO, horgony, ujIdentitasNezet())).igen) return null;
  return PAPIR_INTELEM;
}
const { eszkoz: kulcspar } = await keszulekBiztositasa(keszulekTarolo(), azonossagKulcspar,
  process.env.KOINO_KESZULEK_NEV || (process.platform === 'android' ? 'telefon' : 'számítógép'));
/** ⭐⭐ D128: a SAJÁT LÁNCOM kulcsa — a készülékemé (a sorszám, a lánc vége, a lánc-gyökér ezé). */
const KESZULEK = kulcspar.keszulek;

// ===================================
// ⭐⭐ D128 (③b — 9.12): AZ AZONOSSÁGOM KEZELÉSE MINDEN KOINOMBA — HELYBEN
// ===================================
//
// A kulcscsere és a kizárás egy-egy koinoba bevitt esemény: a készülék a kezelés-jegyzékben (`kezeles.json`) gyűjti, amit róluk
// bármelyik koinojában lát (és a saját kulcsfájljának láncát), és beviszi, ami egy koinoból hiányzik — a parancsok elején és az
// őrjárat körében az éppen futó koinoba, a kezelő parancsok (`kulcscsere`, `kizar`, `papir visszavon`) után mindegyikbe
// (`allapot/kezelesTerjesztes.js`, `muveletek.js` `kezelesGondozasa`). ⭐ A kapu mindent újra ellenőriz — a jegyzék gyorsítótár.
const kezelesJegyzekTar = kezelesTarolo(dirname(tarolo.fajl));

/** A saját kulcsfájlom tudása a kezelésről: a lánca, ha volt csere (a helyreállítás bizonyítékait a befejezés a jegyzékbe tette). */
function sajatKezelesTudasa() {
  const cs = azonossagKulcspar.cserek;
  return Array.isArray(cs) && cs.length ? { lanc: { szuletes: azonossagKulcspar.szuletes, cserek: cs, bizonyitekok: {} } } : {};
}

/**
 * Az azonosságom kezelése EGY koinoba (`muveletek.js` `kezelesGondozasa`): a jegyzék a fájlból, bele a saját kulcsfájlom lánca és a
 * hívó tudása (pl. egy most kiadott kizárás), és ha változott, vissza a fájlba.
 * @param {Object} kk - a koino művelet-környezete
 * @param {{tudas?: Object}} [b]
 * @returns {Promise<Object>} a `kezelesGondozasa` eredménye
 */
async function kezelesGondozasaItt(kk, { tudas = null } = {}) {
  let eredmeny = null;
  await kezelesJegyzekTar.modosit(async (leiras) => {
    let { jegyzek, valtozott } = jegyzekbe(kezelesJegyzekBetoltese(leiras, szerzo), sajatKezelesTudasa());
    if (tudas) {
      const t = jegyzekbe(jegyzek, tudas);
      jegyzek = t.jegyzek;
      valtozott ||= t.valtozott;
    }
    eredmeny = await kezelesGondozasa(kk, jegyzek);
    return valtozott || eredmeny.valtozott ? eredmeny.jegyzek : undefined;
  });
  return eredmeny;
}

/**
 * Az azonosságom kezelése MINDEN koinomba, amit a készülék ismer (a tér koinoi, amelyeknek a születése megvan) — a kezelő parancsok
 * után. ⚠️ Egy koino hibája nem akasztja meg a többit.
 * @param {{tudas?: Object}} [b]
 * @returns {Promise<Array<{koino: string, nev: string|null, lanc: Object|null, kizarasok: Array<Object>, hibak: Array<string>}>>}
 */
async function kezelesMindenKoinomba({ tudas = null } = {}) {
  const ki = [];
  for (const k of await ismertKoinok(alapHely())) {
    let nev = null;
    try {
      const ktar = k === KOINO ? tar : await koinoTaraEgyszer(k);
      const sz = azonositoAlaku(k) ? await ktar.esemeny(k) : null;
      if (azonositoAlaku(k) && !sz) continue;   // a születése még nincs a készüléken
      nev = sz?.adat?.nev ?? null;
      const kk = k === KOINO ? kornyezet
        : { koino: k, kulcspar, szerzo, tar: ktar, darabTar: fajlBlobTarolo(k), lancTarolo: lancTarolo(k) };
      const r = await kezelesGondozasaItt(kk, { tudas });
      ki.push({ koino: k, nev, lanc: r.lanc, kizarasok: r.kizarasok, hibak: r.hibak });
    } catch (hiba) {
      ki.push({ koino: k, nev, lanc: null, kizarasok: [], hibak: [hiba.message] });
    }
  }
  return ki;
}

/** Egy koino a kiírásban: a neve (ha ismert), különben a rövid azonosítója. */
const koinoFelirata = (k, nev) => (nev ? '„' + nev + '”' : rovidAzonosito(k));

/**
 * A kezelés bevitelének kiírása egy kezelő parancs után: a MOSTANI koino (bekerült-e — ha itt nincs szeletem, kimondja), és a többi
 * koinom, ahová bekerült (vagy ahol a kapu elvetette).
 * @param {Array<Object>} eredmenyek - `kezelesMindenKoinomba`
 * @param {(r: Object) => boolean} bekerultE - a koinoba bekerült-e, amit a parancs kiadott
 */
function kezelesEredmenyKiirasa(eredmenyek, bekerultE) {
  const itt = eredmenyek.find((r) => r.koino === KOINO);
  if (itt && bekerultE(itt)) {
    const e = itt.lanc ?? itt.kizarasok.at(-1);
    kiir('  A koinoba bekerült: ' + rovidAzonosito(e.azonosito));
  } else if (!itt?.hibak.length) {
    kiir(SZIN.halvany + '  Ebben a koinoban nincs azonosság-szeleted — ide nincs mit bevinni.' + SZIN.vege);
  }
  for (const r of eredmenyek) {
    if (r.koino !== KOINO && bekerultE(r)) kiir('  ' + koinoFelirata(r.koino, r.nev) + ' koinodba is bekerült.');
    for (const h of r.hibak) kiir(SZIN.nem + '  ⚠ ' + koinoFelirata(r.koino, r.nev) + ': ' + h + SZIN.vege);
  }
}

// ===================================
// ⭐⭐ D128 (③d — 9.12): A SAJÁT KÉSZÜLÉKEIM KOINO-LISTÁJA
// ===================================
//
// A saját készülékek a cserében megmondják egymásnak, mely koinokban vannak, és ott hol tart a láncuk (a CIMEK `kl` mezője — csak a
// saját készülékemnek, és csak tőle: a kapu kötése szerint; `csere/vonal.js`). A készülék megjegyzi (`sajatkeszulekek.json` — helyi
// feljegyzés, nem esemény, D6), és a kezelés ebből tudja: a kizárás koinonkénti vágását ott is, ahol ő maga nem tag, és hogy hová
// kell csatlakoznia, hogy a kizárást (a kulcscserét) bevigye (KH2 (A)).
const SAJAT_KESZULEKEK_FAJL = join(dirname(tarolo.fajl), 'sajatkeszulekek.json');
/** Egy koino-lista legfeljebb ennyi koino (mint a kizárás koinoi). */
const KOINO_LISTA_KORLAT = 256;
/** Legfeljebb ennyi saját készülék listáját őrizzük (a legrégebben látott esik ki). */
const SAJAT_KESZULEK_KORLAT = 16;
/** A saját koino-listám ennyi ideig érvényes (a láncok vége nem kell percre pontosan). */
const KOINO_LISTA_EMLEK = 10 * 60 * 1000;
let sajatKeszulekekSora = Promise.resolve();
let koinoListaEmlek = null;

/** A saját készülékeim koino-listái (készülék → { koinok: [{ k, n }], ido }). */
async function sajatKeszulekekOlvasasa() {
  try {
    const j = JSON.parse(await readFile(SAJAT_KESZULEKEK_FAJL, 'utf8'));
    return j && typeof j === 'object' && !Array.isArray(j) ? j : {};
  } catch { return {}; }
}

/** A listák módosítása sorban (a folyamaton belül) — a legutóbb látott `SAJAT_KESZULEK_KORLAT` készülék marad. */
function sajatKeszulekekModositasa(fn) {
  const lepes = sajatKeszulekekSora.then(async () => {
    const uj = await fn(await sajatKeszulekekOlvasasa());
    const lista = Object.entries(uj).sort((a, b) => (b[1]?.ido ?? 0) - (a[1]?.ido ?? 0)).slice(0, SAJAT_KESZULEK_KORLAT);
    await writeFile(SAJAT_KESZULEKEK_FAJL, JSON.stringify(Object.fromEntries(lista)), 'utf8');
  });
  sajatKeszulekekSora = lepes.catch(() => {});
  return lepes;
}

/** Egy kapott koino-lista alakja: legfeljebb 256 különböző koino (név), mindegyiknél a lánc vége (nemnegatív egész) — vagy null. */
function koinoListaAlakja(kl) {
  if (!Array.isArray(kl) || kl.length > KOINO_LISTA_KORLAT) return null;
  const latott = new Set();
  for (const x of kl) {
    if (!x || typeof x !== 'object' || !azonositoAlaku(x.k) || !Number.isSafeInteger(x.n) || x.n < 0 || latott.has(x.k)) return null;
    latott.add(x.k);
  }
  return kl.map((x) => ({ k: x.k, n: x.n }));
}

/**
 * A SAJÁT koino-listám (a saját készülékemnek): a készülékem ismert koinoi (amelyeknek a születése megvan), és ott a láncom vége.
 * Tíz percig emlékszik rá (a cserék gyakoriak, a láncok vége nem kell percre pontosan).
 */
async function sajatKoinoListam() {
  if (koinoListaEmlek && Date.now() - koinoListaEmlek.ido < KOINO_LISTA_EMLEK) return koinoListaEmlek.lista;
  const lista = [];
  for (const k of await ismertKoinok(alapHely())) {
    if (!azonositoAlaku(k) || lista.length >= KOINO_LISTA_KORLAT) continue;
    try {
      const ktar = await koinoTaraEgyszer(k);
      if (!(await ktar.esemeny(k))) continue;   // a születése még nincs meg
      lista.push({ k, n: (await lancVege(ktar, KESZULEK)).sorszam - 1 });
    } catch { /* egy koino hibája nem akasztja meg a listát */ }
  }
  koinoListaEmlek = { ido: Date.now(), lista };
  return lista;
}

/**
 * ⭐⭐ D128 (③d — KH2 (A)): CSATLAKOZÁS azokhoz a koinokhoz, amelyekről a készülékek listájából tudok, de ezen a készüléken nincsenek —
 * csak a kezelés beviteléhez (ott a kizárt készülék tartaná a koino teljes keretét). A bevitel akkor történik, amikor a koino cseréje
 * ezen a készüléken lemegy (a parancsok eleje, az őrjárat — a kezelés-jegyzékből).
 * @param {Iterable<string>} keszulekek - akiknek a listáját nézzük
 * @returns {Promise<Array<{koino: string, parancs: string|null}>>} az új koinok (és az őrjáratuk indító parancsa, ha nem fut)
 */
async function listakKoinoiCsatlakozasa(keszulekek) {
  const listak = await sajatKeszulekekOlvasasa();
  const ismertek = new Set(await ismertKoinok(alapHely()));
  const ujak = [];
  for (const k of keszulekek) {
    for (const x of koinoListaAlakja(listak[k]?.koinok) ?? []) {
      if (ismertek.has(x.k)) continue;
      ismertek.add(x.k);
      try {
        await koinoCsatlakozas(x.k);
        ujak.push(x.k);
      } catch (hiba) {
        kiir(SZIN.nem + '  ⚠ ' + rovidAzonosito(x.k) + ': nem sikerült csatlakozni — ' + hiba.message + SZIN.vege);
      }
    }
  }
  const orjaratok = ujak.length ? await koinokOrjaratai(ujak).catch(() => new Map()) : new Map();
  return ujak.map((k) => ({ koino: k, parancs: orjaratok.get(k)?.parancs ?? null }));
}

/** A csatlakozások kiírása (KH2). */
function listakCsatlakozasaKiirasa(csatlakozasok) {
  for (const c of csatlakozasok) {
    kiir('  ' + rovidAzonosito(c.koino) + ': csatlakoztam (ezen a készüléken eddig nem volt — ott csak a kizárt készüléked tag); amint a'
      + ' cseréje lemegy, ide is bekerül.');
    if (c.parancs) kiir(SZIN.halvany + '      az őrjárata: ' + c.parancs + SZIN.vege);
  }
}

/**
 * ⭐⭐ D128 (③b): AZ AZONOSSÁGOM KÉSZÜLÉKEI, ahogy a koinoimban látszanak — a tanúsítványuk neve, koinonként a láncuk vége (a
 * legnagyobb sorszám a saját aláírásukkal, amit ez a készülék ismer), és hogy ki vannak-e már zárva.
 * @returns {Promise<{keszulekek: Map<string, {nev: string|null, koinok: Map<string, number>, kizarva: boolean}>,
 *   koinoNevek: Map<string, string|null>}>}
 */
async function keszulekeim() {
  const keszulekek = new Map();
  const koinoNevek = new Map();
  // ⭐⭐ (③f) csak a mostani kulccsal aláírt kizárás számít (a saját láncom szerint)
  const sajatCserek = Array.isArray(azonossagKulcspar.cserek) ? azonossagKulcspar.cserek : [];
  const sajatKorszak = kulcsKorszak(azonossagKulcspar.szuletes?.kulcs, sajatCserek).korszak;
  const sajatLancom = sajatCserek.length
    ? new Map([[szerzo, { korszak: sajatKorszak, alairasok: sajatCserek.map(bejegyzesJele) }]]) : null;
  const kizartak = new Set(kezelesJegyzekBetoltese(await kezelesJegyzekTar.olvas(), szerzo).kizarasok
    .filter((k) => kizarasMostaniE(k, sajatLancom)).map((k) => k.keszulek));
  const d = (k) => {
    if (!keszulekek.has(k)) keszulekek.set(k, { nev: null, koinok: new Map(), kizarva: false });
    return keszulekek.get(k);
  };
  d(KESZULEK).nev = kulcspar.tanusitvany?.nev ?? null;
  // ⭐⭐ D128 (③d): a koino-listájukból ismert saját készülékeim is (egy új telefon még semmit nem írt — de a cserében megmondta)
  const listak = await sajatKeszulekekOlvasasa();
  const listazottak = Object.keys(listak).filter((k) => azonositoAlaku(k));
  for (const k of listazottak) {
    const x = d(k);
    if (typeof listak[k]?.nev === 'string') x.nev ??= listak[k].nev.slice(0, 64);   // ⭐ (④a) a felvételkor feljegyzett név
  }
  for (const k of await ismertKoinok(alapHely())) {
    try {
      const ktar = k === KOINO ? tar : await koinoTaraEgyszer(k);
      koinoNevek.set(k, azonositoAlaku(k) ? ((await ktar.esemeny(k))?.adat?.nev ?? null) : null);
      for (const e of await azonossagEsemenyei(ktar, szerzo)) {
        if (esemenyKoinoja(e) !== k || typeof e.keszulek !== 'string' || lancKulcsa(e) !== e.keszulek) continue;
        const x = d(e.keszulek);
        x.koinok.set(k, Math.max(x.koinok.get(k) ?? 0, e.sorszam));
        if (e.tanusitvany) x.nev ??= e.tanusitvany.nev;
      }
      for (const kz of (await tarKizarasai(ktar, szerzo)).keys()) kizartak.add(kz);
      // a név a tanúsítványból (a saját készülékem tanúsítványát a kapu a tárba vette — ③c)
      for (const [k, x] of keszulekek) {
        const t = (x.nev == null || x.regi === undefined) ? await tarTanusitvanya(ktar, k) : null;
        if (t?.azonossag === szerzo) {
          x.nev ??= t.nev ?? null;
          // ⭐⭐ (③f) egy régebbi kulcs tanúsította — a kulcscsere után kizárás nélkül a múltja nem számít
          x.regi ??= tanusitvanyKorszaka(t).korszak < sajatKorszak;
        }
      }
    } catch { /* egy koino hibája nem akasztja meg a többit */ }
  }
  for (const k of kizartak) d(k).kizarva = true;
  return { keszulekek, koinoNevek };
}

// ===================================
// ⭐⭐ D128 (④b): A KÉSZÜLÉKEK KEZELÉSE — a parancs és a lap KÖZÖS útja (a lap csak rajzol — 7. szabály)
// ===================================

/** Egy készülékem a neve (ha egyértelmű), a kulcsa eleje, vagy a teljes kulcsa szerint. */
function keszulekFeloldasa(t, keszulekek) {
  if (!t) throw new Error('Melyik készülék? (a neve vagy a kulcsa eleje — node koino.js kizar)');
  if (azonositoAlaku(t)) return t;
  const nevvel = [...keszulekek].filter(([, d]) => d.nev === t).map(([k]) => k);
  if (nevvel.length === 1) return nevvel[0];
  if (nevvel.length > 1) throw new Error('Több „' + t + '” nevű készüléked van — a kulcsa elejével add meg (node koino.js kizar).');
  return feloldas(t, keszulekek.keys());
}

/** A `kizar` listája a parancssorban — a készülékeim koinonként, a kizártak, a régebbi kulccsal tanúsítottak, a határ. */
async function keszulekekKiirasa() {
  const { keszulekek, koinoNevek } = await keszulekeim();
  const listak = await sajatKeszulekekOlvasasa();
  kiir(SZIN.vastag + 'A KÉSZÜLÉKEID' + SZIN.vege + ' (ahogy a koinoidban látszanak):');
  for (const [k, d] of keszulekek) {
    const sh = listak[k]?.hatar;
    if (k !== KESZULEK && !d.kizarva) {
      d.hatarSzoveg = Number.isSafeInteger(sh) ? 'határ: ' + sh + ' (a te beállításod)' : 'határ: a keret 20%-a (alap)';
    }
    kiir('  ' + rovidAzonosito(k) + '  ' + (d.nev ?? '?') + (k === KESZULEK ? '  (ez a készülék)' : '')
      + (d.kizarva ? SZIN.nem + '  — kizárva' + SZIN.vege : '')
      + (!d.kizarva && d.regi && k !== KESZULEK ? SZIN.halvany + '  — egy régebbi kulcs tanúsította: kizárás nélkül a múltja nem'
        + ' számít; a kizárása a vágásig megtartja' + SZIN.vege : '')
      + (d.hatarSzoveg ? SZIN.halvany + '  · ' + d.hatarSzoveg + SZIN.vege : ''));
    for (const [koino, n] of d.koinok) kiir(SZIN.halvany + '      ' + koinoFelirata(koino, koinoNevek.get(koino)) + ': a láncán ' + n + ' esemény' + SZIN.vege);
    // ⭐⭐ D128 (③d): amit a készülék a legutóbbi találkozáskor mondott, de itt nem látszik
    for (const x of koinoListaAlakja(listak[k]?.koinok) ?? []) {
      if (!d.koinok.has(x.k)) kiir(SZIN.halvany + '      ' + koinoFelirata(x.k, koinoNevek.get(x.k)) + ': a listája szerint ' + x.n
        + ' esemény (ezen a készüléken ' + (koinoNevek.has(x.k) ? 'nincs láncrésze' : 'nem ismert koino') + ')' + SZIN.vege);
    }
  }
  kiir(SZIN.halvany + '  Kizárni: node koino.js kizar <készülék — a neve vagy a kulcsa eleje> [orokos <készülék>]' + SZIN.vege);
}

/**
 * ⭐⭐ D128 (③b, ③d, ④b): EGY KÉSZÜLÉKEM KIZÁRÁSA — koinonként a VÁGÁS (a kizárt lánc vége, ameddig ez a készülék ismeri, és amit a
 * koino-listájában mondott — a nagyobbik), az ÖRÖKÖS (alapból ez a készülék), a kizárás minden koinomba, és a csatlakozás oda, ahol
 * csak a kizárt volt tag (KH2 (A)).
 * @param {string} kizartErv - a kizárt készülék (a neve vagy a kulcsa eleje)
 * @param {string|null} [orokosErv] - az örökös (null: ez a készülék)
 * @returns {Promise<{kizart: string, nev: string|null, kizaras: Object, koinoNevek: Map, csatlakozasok: Array, eredmenyek: Array}>}
 */
async function keszulekKizarasaItt(kizartErv, orokosErv = null) {
  if (azonossagKulcspar.kezeloNelkul) {
    throw new Error('A kizárás az azonosság kulcsával megy — a kezelő készülékeden (ez a készülék csak a tanúsítványát kapta).');
  }
  const { keszulekek, koinoNevek } = await keszulekeim();
  const kizart = keszulekFeloldasa(kizartErv, keszulekek);
  const orokos = orokosErv === null ? KESZULEK : keszulekFeloldasa(orokosErv, keszulekek);
  if (kizart === KESZULEK) throw new Error('Ezt a készüléket innen nem zárhatod ki — egy másik készülékedről (vagy a kulcscserével).');
  if (orokos === kizart) throw new Error('Az örökös egy MÁSIK készüléked.');
  if (!keszulekek.has(orokos) || keszulekek.get(orokos).kizarva) throw new Error('Az örökös a te (ki nem zárt) készüléked legyen.');
  if (keszulekek.get(kizart)?.kizarva) throw new Error('Ezt a készüléket már kizártad.');
  // ⭐⭐ D128 (③d): a kizárt készülék koino-listájából (amit a legutóbbi találkozáskor mondott) azok a koinok is, ahol én nem vagyok
  // tag — a vágás ott a listáé; ahol mindkettő ismert, a nagyobbik (a listán lehet olyan esemény, ami még nem jutott el hozzám).
  const latott = keszulekek.get(kizart)?.koinok ?? new Map();
  const listaja = new Map((koinoListaAlakja((await sajatKeszulekekOlvasasa())[kizart]?.koinok) ?? []).map((x) => [x.k, x.n]));
  const koinok = [...new Set([...latott.keys(), ...listaja.keys()])].slice(0, KOINO_LISTA_KORLAT)
    .map((koino) => ({ koino, vagas: Math.max(latott.get(koino) ?? 0, listaja.get(koino) ?? 0), orokos }));
  const kizaras = await kizarasKeszitese(azonossagKulcspar, kizart, koinok);
  // ⭐⭐ D128 (③d — KH2 (A)): ahová a kizárt készülék listájából tudok, de itt nincs — csatlakozom (csak a bevitelhez)
  const csatlakozasok = await listakKoinoiCsatlakozasa([kizart]);
  const eredmenyek = await kezelesMindenKoinomba({ tudas: { kizarasok: [kizaras], sajatKizarasok: [kizaras.alairas] } });
  return { kizart, nev: keszulekek.get(kizart)?.nev ?? null, kizaras, koinoNevek, csatlakozasok, eredmenyek };
}

/**
 * ⭐⭐ D128 (④c — KH1): A SZEMÉLYES HATÁR — a saját készülékemnek magától legfeljebb ennyit adok (null: az alapérték, a keret 20%-a).
 * A határ az ADÓ szabálya (KU1 (a)): ezen a készüléken él.
 */
async function szemelyesHatarBeallitasa(k, pont) {
  if (k === KESZULEK) throw new Error('A határ egy MÁSIK készülékedre szól (amelyiknek ez a készülék ad).');
  if (pont !== null && (!Number.isSafeInteger(pont) || pont < 0)) throw new Error('A határ egy nemnegatív egész (pont), vagy: alap');
  await sajatKeszulekekModositasa((j) => {
    const e = { ...(j[k] ?? { koinok: [], ido: Date.now() }) };
    if (pont === null) delete e.hatar; else e.hatar = pont;
    return { ...j, [k]: e };
  });
}

/** Egy szöveg QR-je SVG-ként (a lapnak — a QR-t a program rajzolja, a lap csak mutatja). */
function qrSvg(szoveg) {
  const qr = qrKeszitese(szoveg);
  const K = 4;
  const n = qr.meret + 2 * K;
  let d = '';
  for (let y = 0; y < qr.meret; y++) for (let x = 0; x < qr.meret; x++) if (qr.modulok[y][x]) d += 'M' + (x + K) + ' ' + (y + K) + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges">'
    + '<rect width="' + n + '" height="' + n + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}

/**
 * ⭐⭐ D128 (④a, ④b — KF1 (A)): EGY PÁROSÍTÁS a kezelőn — a parancs (`keszulek felvesz`) és a lap közös útja: a kapu a párosítás idejére
 * nyitva (legfeljebb 10 percig), a kód (a telepítő sorral együtt — a telefonon egyetlen bemásolt sor), és a vége (a felvett készülék, vagy
 * null). A felvett készüléket a saját készülékeim közé jegyzi (a nevével).
 * @param {{varakozas?: number}} [b]
 * @returns {Promise<{kod: Object, szoveg: string, telepitoSor: string, windowsSor: string, lejar: number,
 *   kesz: Promise<{keszulek: string, nev: string, ellenorzo: string}|null>, megszakit: Function}>}
 */
async function parositasInditasa({ varakozas = PAROSITAS_ELETTARTAM } = {}) {
  if (azonossagKulcspar.kezeloNelkul || !azonossagKulcspar.privateKey) {
    throw new Error('Új készüléket csak a kezelő készüléked vehet fel — ahol az azonosságod kulcsa van (ET-3/4 (A)).');
  }
  const tabla = await tablaKulcsBiztositasa();
  let felvett = null;
  let titokMost = null;
  let vege = () => {};
  const jelzes = new Promise((t) => { vege = t; });
  const tanusito = async ({ keszulek: uj, nev }) => {
    const koinok = [];
    for (const k of await ismertKoinok(alapHely())) {
      if (!azonositoAlaku(k) || koinok.length >= 256) continue;
      if (!(await (await koinoTaraEgyszer(k)).esemeny(k).catch(() => null))) continue;
      koinok.push({ k, b: (await koinoBecenevei(k)).slice(0, 8) });
    }
    // ⭐ az őrjáratom portja (ha feljegyeztem — különben az alap): a telefon ide kopog a párosítás után
    const kapuPort = Number(await kapuPortja().catch(() => null)) || ALAP_PORT;
    return { tanusitvany: await tanusitvanyKeszitese(azonossagKulcspar, uj, nev),
      azonossag: { szuletes: azonossagKulcspar.szuletes, ...(azonossagKulcspar.cserek?.length ? { cserek: azonossagKulcspar.cserek } : {}) },
      koinok, kapuPort };
  };
  const munka = async (halo, tars) => {
    if (felvett || !titokMost) return { alairo: null };
    try {
      const r = await parositasKiszolgalasa(halo, tars, { tablaKulcs: nyilvanosResz(tabla), tablaLeiras: tabla, titok: titokMost, tanusito });
      if (r) { felvett = r; titokMost = null; vege(); }
    } catch (hiba) {
      kiir(SZIN.halvany + '  · egy párosítási kísérlet nem sikerült (' + tars.cim + ':' + tars.port + '): ' + hiba.message + SZIN.vege);
    }
    return { alairo: null };
  };
  const beallitas = { munka, bekopogoKorlat: 2, jelez: () => {} };
  let kapu;
  try { kapu = await udpKapuNyitasa({ ...beallitas, port: ALAP_PORT + 1 }); }
  catch (hiba) {
    if (hiba.code !== 'EADDRINUSE') throw hiba;
    kapu = await udpKapuNyitasa({ ...beallitas, port: 0 });
  }
  const cimek = [...(await helyiCimeim()).map((hoszt) => ({ hoszt, port: kapu.port })), { hoszt: '127.0.0.1', port: kapu.port }];
  const { kod, titok } = ujParositas({ cimek, tablaAlairo: nyilvanosResz(tabla).alairo, nev: szerzo });
  titokMost = titok;
  const szoveg = parositoSzovege(kod);
  let ora = null;
  const kesz = (async () => {
    await Promise.race([jelzes, new Promise((t) => { ora = setTimeout(t, varakozas); })]);
    clearTimeout(ora);
    titokMost = null;
    kapu.zar();
    if (felvett) {
      // ⭐ a saját készülékeim közé (a nevével) — a lista így rögtön mutatja, a koino-listája a cserével jön (③d)
      await sajatKeszulekekModositasa((j) => ({ ...j, [felvett.keszulek]: { ...(j[felvett.keszulek] ?? {}),
        koinok: j[felvett.keszulek]?.koinok ?? [], ido: Date.now(), nev: felvett.nev } }));
    }
    return felvett;
  })();
  return { kod, szoveg, telepitoSor: telepitoSorMeghivoval(szoveg), windowsSor: windowsTelepitoSorMeghivoval(szoveg), lejar: kod.l,
    kesz, megszakit: () => vege() };
}

/** ⭐⭐ (④b) a lapról indított párosítás (folyamatonként egy). */
let folyoParositas = null;

/** A lapról indított párosítás állása (a lap kérdezi). */
function folyoParositasAllapota() {
  const p = folyoParositas;
  if (!p) return { allapot: 'nincs' };
  return { allapot: p.allapot, szoveg: p.szoveg, telepitoSor: p.telepitoSor, windowsSor: p.windowsSor, qr: p.qr, lejar: p.lejar,
    felvett: p.felvett, hatar: p.hatar ?? null };
}

/**
 * ⭐ A HATÁR A FELVÉTELKOR (Csaba, 2026-12-06: „a készülékre szánt tudatpont mennyiséget sem kellett megadnom létrehozáskor” —
 * „Kérdezze meg”): a felvétel egy határral indulhat (null: az alap, a keret 20%-a); ha a készülék felkerült, UGYANAZ állítja be,
 * mint utólag a készülék sorában (`szemelyesHatarBeallitasa`). Rossz értékre a felvétel el sem indul.
 */
function felveteliHatar(hatar) {
  if (hatar === null || hatar === undefined || hatar === '') return null;
  const pont = Number(hatar);
  if (!Number.isSafeInteger(pont) || pont < 0) throw new Error('A határ egy nemnegatív egész (pont) — vagy üresen az alap (a keret 20%-a).');
  return pont;
}

/** A lap „Új készülék felvétele” gombja: ha egy párosítás már vár, azt adja; különben újat indít (a határral — fent). */
async function parositasLaprol({ hatar = null } = {}) {
  if (folyoParositas?.allapot === 'var') return folyoParositasAllapota();
  const pont = felveteliHatar(hatar);
  const p = await parositasInditasa();
  const sajat = { ...p, allapot: 'var', felvett: null, qr: qrSvg(p.telepitoSor), hatar: pont };
  folyoParositas = sajat;
  p.kesz.then(async (felvett) => {
    if (felvett && pont !== null) await szemelyesHatarBeallitasa(felvett.keszulek, pont).catch(() => { sajat.hatar = null; });
    if (folyoParositas !== sajat) return;
    sajat.allapot = felvett ? 'kesz' : (sajat.megszakitva ? 'megszakitva' : 'lejart');
    sajat.felvett = felvett;
  });
  return folyoParositasAllapota();
}

/** A lap „📱 Készülékeim” ablakának adatai — ugyanaz, mint a `kizar` listája, és a papír állása. */
async function keszulekekLapja() {
  const { keszulekek, koinoNevek } = await keszulekeim();
  const listak = await sajatKeszulekekOlvasasa();
  return {
    kezelo: !azonossagKulcspar.kezeloNelkul && !!azonossagKulcspar.privateKey,
    nev: szerzo, rovidNev: rovidAzonosito(szerzo), sajat: KESZULEK,
    keszulekek: [...keszulekek].map(([k, d]) => ({
      k, rovid: rovidAzonosito(k), nev: d.nev ?? null, sajat: k === KESZULEK, kizarva: !!d.kizarva, regi: !!d.regi && k !== KESZULEK,
      hatar: Number.isSafeInteger(listak[k]?.hatar) ? listak[k].hatar : null,
      koinok: [...d.koinok].map(([koino, n]) => ({ koino, nev: koinoNevek.get(koino) ?? null, n })),
      listaKoinok: (koinoListaAlakja(listak[k]?.koinok) ?? []).filter((x) => !d.koinok.has(x.k))
        .map((x) => ({ koino: x.k, nev: koinoNevek.get(x.k) ?? null, n: x.n, ismert: koinoNevek.has(x.k) }))
    })),
    papir: { el: papirEl(azonossagKulcspar), fajlGepen: existsSync(CSERE_KULCS_FAJL), intelem: await papirIntelme().catch(() => null) },
    hatarArany: 20,
    felvetel: folyoParositasAllapota()
  };
}

/**
 * ⭐⭐ D123 (PR3): egy kód-jegyzék MAGJA (koino-független — a gyár előtt): a jegyzék fájljaiból (a fájl-tárból, az utak
 * szerint) ugyanazzal a függvénnyel, amivel a futó program a sajátját számolja. Null, ha a mag valamelyik fájlja még nincs meg (D19 — hiány, nem hiba).
 * @param {Object} jegyzek - a kód-csomag jegyzéke
 * @param {Object} blob - a fájl-tár (`fajlBlobTarolo`)
 * @returns {Promise<{hivatkozas: {lenyomat: string, bajt: number}, utak: Array<string>}|null>} a mag neve és a fájljai
 */
async function kodJegyzekMagja(jegyzek, blob) {
  const utak = new Map((jegyzek?.fajlok ?? []).map((f) => [f[0], f[1]]));
  try {
    const m = await magJegyzeke(async (ut) => (utak.has(ut) ? (await blob.olvas(utak.get(ut)).catch(() => null)) : null));
    return { hivatkozas: m.hivatkozas, utak: m.jegyzek.fajlok.map((f) => f[0]) };
  } catch { return null; }
}

/**
 * ⛔⛔ EGY KOINO TÁRA AZ ÍRÓ MÖGÖTT (D70, 2026-09-26). Egy készüléken több folyamat dolgozik
 * ugyanazon a táron (az őrjárat, a második ablak parancsa, a felület) — a fájlhoz közülük
 * mindig CSAK EGY fűz: az író. Aki nem az, átadja neki az eseményt; ha nincs élő író, ő lesz.
 * *A lánc vége így egyetlen helyen dől el — a saját láncunk nem ágazhat el két ablak miatt.*
 */
async function koinoTaraNyitasa(koino) {
  return iroTarNyitasa(await esemenyTarNyitasa(koino), {
    mappa: join(alapHely(), koino),
    jelez: (e) => console.log('író', e)
  });
}

// ⭐ D118 (⑥), D119 (②): egy koino tára folyamatonként EGYSZER nyílik — a koino-példány, a felület aktív koinoja és a bekapcsolódás
// gyermeke ugyanazt a tárat kapja (két példány ugyanarra a mappára két mutatót és két író-jelöltet jelentene).
const nyitottKoinoTarak = new Map();
function koinoTaraEgyszer(koino) {
  if (!nyitottKoinoTarak.has(koino)) nyitottKoinoTarak.set(koino, koinoTaraNyitasa(koino));
  return nyitottKoinoTarak.get(koino);
}

// ⭐⭐ D119 (③): A CSALÁD PÉLDÁNYAI ebben a folyamatban — koino → példány (a fő, és amit a hálózati parancs megnyitott a családból).
const csaladPeldanyok = new Map();

// ⭐⭐ FL1 (Csaba, 2026-10-31: (B)): EGY KOINO PÉLDÁNYA folyamatonként EGYSZER — a fő, a család (`csaladMegnyitasa`) és a felület
// belépett koinoja ugyanazt kapja (két példány ugyanarra a koinora két átmeneti tárat és két gyorsítótárat jelentene).
const nyitottPeldanyok = new Map();
function koinoPeldanyEgyszer(koino) {
  if (!nyitottPeldanyok.has(koino)) {
    const p = koinoPeldany(koino);
    nyitottPeldanyok.set(koino, p);
    p.catch(() => nyitottPeldanyok.delete(koino));   // a hibás nyitás nem ragad meg — a következő hívás újrapróbálja
  }
  return nyitottPeldanyok.get(koino);
}

// ⭐⭐ D119 (④a): A KÉSZÜLÉK KÖZÖS ÁLLAPOTA a családban — ami a készülék munkája, az egy: a kiszolgálási keret (a készülék
// munkája MÁSOKNAK — koinonként külön a koinok száma szorozná; D109) és a „később”-t mondó társak (a társ kerete a készülékre
// szól). Koinonként marad a fájl-munkák jegyzéke (a fájl-tár koinonként külön mappa) és az utolsó csere ideje.
const kesobbTarsak = new Map();     // 'cím:port' → meddig ne hívjuk
let kiszolgalasiKeretPeldany = null;
let csaladFo = null;                 // a fő példány (a keret határa és feljegyzése az övé — a gyár után kap értéket)
const keretKiirva = new Map();      // társ → mikor írtuk ki utoljára, hogy „később” (a napló ne teljen meg)
// ⭐ D119 (④a): a D99 a családra — tábla-aláíró → a vele legutóbb cserélt koinok (a családi munkából)
const csaladKozosTarssal = new Map();
// ⭐ D119 (④b–④d): a család többi példányának munka-állapota (koino → állapot: a kopogtatóik, a próbált kérelmeik, a raj-körük,
// a címjegyzék-hirdetésük) — a fő koinoé a hívóé (az őrjárat `res`-e). Készülék-szintű: a kapu munkája is olvassa.
const csaladAllapotok = new Map();

/**
 * ⭐⭐ D124 ③: akivel nem értjük egymást (`<adat>/nyelvek.json`, `nyelvEmlekezet.js`) — készülék-szintű: a nyelv a programé, a
 * család minden koinoja ugyanazon a kapun beszél. Folyamatonként egy tároló (a módosítások sorban mennek) — a gyár előtt.
 */
let nyelvJegyzekPeldany = null;
function nyelvJegyzek() {
  nyelvJegyzekPeldany ??= nyelvJegyzekTarolo(alapHely(), nyelvJegyzekAlakja);
  return nyelvJegyzekPeldany;
}

/**
 * ⭐⭐ D126 (PR4): a bekapcsolt nézetek (`<adat>/nezetek.json`, `nezetKartya.js`) — készülék-szintű feljegyzés, koinonként; ⭐⭐ D137 ②
 * óta modulonként (a modul a kód lenyomata, a könyvtárban). Folyamatonként egy tároló (a módosítások sorban mennek).
 */
let nezetJegyzekPeldany = null;
function nezetJegyzek() {
  nezetJegyzekPeldany ??= nezetJegyzekTarolo(alapHely(), nezetJegyzekAlakja);
  return nezetJegyzekPeldany;
}

/** ⭐⭐ D137 ②: a nézetek könyvtára (`<adat>/nezet-konyvtar.json` + `nezet-konyvtar/`) — folyamatonként egy tároló. */
let nezetKonyvtarPeldany = null;
function nezetKonyvtar() {
  nezetKonyvtarPeldany ??= nezetKonyvtarTarolo(alapHely(), konyvtarAlakja);
  return nezetKonyvtarPeldany;
}

/** ⭐⭐ D137 ③: a nézet-felület leírása és a minta nézet (a program mappájából — a lap és a `nezet leiras` ugyanezt adja). */
const NEZET_LEIRAS_FAJL = 'js/felulet/nezetFeluletLeirasa.md';
const MINTA_NEZET_FAJL = 'js/felulet/mintaNezet.html';

/**
 * ⭐⭐ D137 ③ (D137 9.): A NÉZET-FELÜLET LEÍRÁSA — egy szöveg, ami egy AI-nak is bemásolható („írj nekem erre egy naptár nézetet”): a
 * leírás, és a végén a minta nézet teljes kódja. Semmit nem ír.
 * @returns {Promise<{szoveg: string, leiras: string, minta: string, mintaNev: string}>}
 */
async function nezetLeirasa() {
  const gyoker = dirname(fileURLToPath(import.meta.url));
  const leiras = (await readFile(join(gyoker, NEZET_LEIRAS_FAJL), 'utf8')).replace(/\r\n/g, '\n').trimEnd();
  const minta = (await readFile(join(gyoker, MINTA_NEZET_FAJL), 'utf8')).replace(/\r\n/g, '\n').trimEnd();
  return { szoveg: leiras + '\n\n## A minta nézet (' + basename(MINTA_NEZET_FAJL) + ')\n\n```html\n' + minta + '\n```\n', leiras, minta,
    mintaNev: basename(MINTA_NEZET_FAJL) };
}

/**
 * ⭐⭐ D137 ③: a nyilatkozat egy kódból — vagy megnevezett hiba (`NYILATKOZAT`). A feltöltés, a könyvtár és az előnézet ugyanezt hívja.
 * @param {Uint8Array} bajtok
 */
function nyilatkozatKodbol(bajtok) {
  const ny = nezetNyilatkozata(kodSzovege(bajtok));
  if (ny.hiba) {
    const h = new Error(ny.hiba);
    h.kod = 'NYILATKOZAT';
    throw h;
  }
  return ny.nyilatkozat;
}

/**
 * ⭐ D124 ③: egy munka lement a társsal — értjük egymást (a bejegyzése, ha volt, törlődik; különben nem ír). ⭐⭐ D124 ④ (⑦): és ha a
 * közös nyelv vagy szállítás régebbi a legújabbunknál, feljegyezzük, hogy a társ csak a régit beszéli (a lap a dátum előtt szól).
 */
async function ertjukEgymast(alairo, tars, kozos = {}) {
  const cim = tars?.cim ? tars.cim + ':' + tars.port : null;
  const kulcsok = [alairo ?? null, cim];
  const legujabb = { nyelv: sajatNyelv()[1], szallitas: sajatSzallitas()[1] };
  await nyelvJegyzek().modosit((j) => reginFeljegyzese(ertjukFeljegyzese(j, kulcsok), alairo ?? cim,
    { nyelv: kozos.nyelv ?? null, szallitas: kozos.szallitas ?? null }, legujabb, Date.now()));
}

/** ⭐ D124 ③–④: a kimondás képe (a lapnak és a `koino` parancsnak) — a lejáró régi lépésekkel együtt. */
async function nyelvekMostaniKepe() {
  const most = Date.now();
  return nyelvekKepe(await nyelvJegyzek().olvas(), most, lejaroValtozatok(undefined, most));
}

// ===== ⭐⭐ D124 ⑤: A DHT-TÉMÁK ÉLŐ VÁLTOZATAI =====
//
// Egy téma (a címjegyzéké, a kopogtatóé, a kereső-régióé) az átmenet alatt két helyen van (a régi és az új változat lenyomata —
// `cimjegyzek.js`): a hirdető MINDKETTŐN bejelent, a kereső MINDKETTŐN néz, és a címeket egyszer veszi. Ma egy változat él: a
// forgalom a régi.

/** Egy téma minden élő változatában — a `kepzo(n)` adja az n-es téma lenyomatát; a legújabbtól. */
function temaValtozatai(kepzo) {
  return eloAlakok('tema').map((n) => kepzo(n));
}

/** Bejelentés egy téma minden élő változatán — a tárolók száma a legjobb változaté, a próbált gépeké összesen. */
async function temakBejelentese(kliens, temak, port) {
  let tarolta = 0, probalt = 0;
  // ⭐⭐ D130 (④b): a bejelentés előtt a kliens úgyis lekéri a téma hirdetőit (`get_peers`) — a találatot is visszaadjuk (címenként
  // egyszer, minden változatból): a kosár tartóinak számlálása ebből jön, többlet-forgalom nélkül.
  const tarsak = new Map();
  for (const t of temak) {
    const be = await kliens.bejelent(t, port);
    tarolta = Math.max(tarolta, be.tarolta ?? 0);
    probalt += be.probalt ?? 0;
    for (const x of be.kereses?.tarsak ?? []) tarsak.set(x.cim + ':' + x.port, x);
  }
  return { tarolta, probalt, tarsak: [...tarsak.values()] };
}

/** A téma hirdetői minden élő változatán — címenként egyszer (név nélkül; bizalom nem jár velük). */
async function temakKeresese(kliens, temak) {
  const ki = new Map();
  for (const t of temak) for (const x of (await kliens.tarsakKeresese(t)).tarsak ?? []) ki.set(x.cim + ':' + x.port, x);
  return { tarsak: [...ki.values()] };
}

// ===== ⭐⭐ D125 (D123 PR5): A PROGRAM CSERÉJE — készülék-szinten (egy program fut a készüléken) =====
//
// A cserét a FUTÓ program indítja, a SAJÁT platform-szkriptjével (`windows/csere.ps1`, `termux/csere.sh`) — nem a kártya telepítője
// (egy régebbi kártyáé nem tudna cserélni, és a TK5 visszafordítása sem volna benne). A szkript egy másolatból fut (az adat-mappában:
// a program mappáját a csere átnevezi), LEVÁLASZTVA (a futó programot ő állítja le — a hívót is). Az eredményt a szkript írja
// (`<adat>/telepites.json`); a program indításkor és a `telepit` parancs ebből mondja el, mi történt.

const PROGRAM_MAPPAJA = dirname(fileURLToPath(import.meta.url));
const TELEPITES_FAJL = 'telepites.json';

/** ⭐ D125: a csere legutóbbi eredménye (a szkript írja) — vagy null. */
async function utolsoTelepites() {
  try { return JSON.parse(await readFile(join(alapHely(), TELEPITES_FAJL), 'utf8')); } catch { return null; }
}

/** ⭐ D125: a program ezen a készüléken — a kódja, a magja, a csere helye, megvan-e az előző (a visszaút), az utolsó telepítés. */
async function telepitesAllapota() {
  const hely = await telepitesHelye(PROGRAM_MAPPAJA);
  return { hely, sajat: (await sajatKodCsomag(PROGRAM_MAPPAJA)).hivatkozas, mag: (await sajatMag(PROGRAM_MAPPAJA)).hivatkozas,
    regiVan: await stat(join(hely.regi, 'koino.js')).then(() => true, () => false), utolso: await utolsoTelepites() };
}

// ===================================
// ⭐⭐ D132 (④ — KV6 (A)): A SAJÁT PROGRAMVÁLTOZAT A LAPON — „📋 MÁSOLAT → ▶ KIPRÓBÁLOM → 🧬 ÚJ KOINO-VERZIÓ”
// ===================================
//
// Csaba: „ezeket a lépéseket, nem tudnánk, felhasználó barátabbá tenni. mindjuk hogy ha pisti nem programozó, hanem ai segítségével,
// végezte el a fejlesztést, amit meg akar osztani/mutatni?” — a másolatot a program készíti (nem kell git: minden programfájl benne
// van), a kipróbálás a D125 csere-gépezetén megy (az eredeti megmarad — ④ (A)), a megosztás a meglévő „🧬 Új koino-verzió”.

/** A fejlesztési másolat helye: a program mappája mellett, rögzített néven (`<program>-fejlesztes` — ④ (A): a program választja). */
function fejlesztesiMasolatHelye() {
  return join(dirname(PROGRAM_GYOKER), basename(PROGRAM_GYOKER) + '-fejlesztes');
}

/** Az AI-nak beilleszthető mondat: hol dolgozzon, mi a mag, milyen fájlok kerülnek a programba, és a próbák. */
function fejlesztesiMondat(hova) {
  return 'Ez a koino nevű program egy másolata, a fejlesztéshez: ' + hova + ' — ebben a mappában dolgozz (a futó program nem ez: a '
    + 'változtatás a „▶ Kipróbálom” után él). A belépési pont a koino.js, a lap a felulet/ mappában van. A számítás magja a js/allapot/ és '
    + 'a js/esemeny/ mappa fájljai (és amit importálnak): ha azt változtatod, az új számítás — csak új koino-verzióként osztható meg. A '
    + 'programba csak ilyen fájlok kerülnek: .js .mjs .cjs .json .html .css .md .txt .svg .png .jpg .gif .ico .webp .woff .woff2 .sh '
    + '.ps1 .cmd. A gyors próbák: node meres/mind.js gyors — a teljes sor: node meres/mind.js. A nevek magyarul, camelCase-ben; minden '
    + 'fájl első sora az elérési útja.';
}

/** A fejlesztési másolat állása: hol van, megvan-e, és az AI-nak szóló mondat. */
async function fejlesztesiMasolatAllapota() {
  const hova = fejlesztesiMasolatHelye();
  const van = await stat(join(hova, 'koino.js')).then(() => true, () => false);
  return { hova, van, mondat: fejlesztesiMondat(hova) };
}

/**
 * ⭐⭐ D132 (④a — KV6 (A)): A FEJLESZTÉSI MÁSOLAT — a futó program kód-csomagja (minden programfájl, a próbák is; az adat és a git
 * nem) a program mellé, ellenőrizve (a kiírt mappa ugyanazt a kódot nevezi meg). ④ (A): ha már van, NEM írja felül csendben — csak
 * kifejezett kérésre (`uj`: a benne lévő változtatások elvesznek). A parancs (`telepit masolat [uj]`) és a lap ugyanezt hívja.
 * @param {{uj?: boolean}} [b]
 */
async function fejlesztesiMasolatKeszitese({ uj = false } = {}) {
  const a = await fejlesztesiMasolatAllapota();
  if (a.van && !uj) return { ...a, keszult: false };
  // ⛔ a kiírás a cél-mappát üresen újraírja — csak a rögzített hely lehet, a program mappája soha
  if (resolve(a.hova) === resolve(PROGRAM_GYOKER) || !basename(a.hova).endsWith('-fejlesztes')) {
    throw new Error('A fejlesztési másolat helye nem ép: ' + a.hova);
  }
  const cs = await kodCsomagKeszitese(PROGRAM_GYOKER);
  const k = await kodKiirasa(cs.hivatkozas, cs.jegyzek, async (l) => cs.tartalmak.get(l) ?? null, a.hova);
  return { ...a, van: true, keszult: true, fajl: k.fajl, bajt: k.bajt, kod: cs.hivatkozas };
}

/** ⭐ D132 (④ (A)): a kipróbált változat jelölője a mappájában (a csere szkriptje ebből tudja, hogy az eredeti a `-regi`-ben marad). */
const PROBA_JEL = '.koino-proba';
/** A gyors próbák utolsó futása (az adat-mappában). */
const PROBA_VALOGATAS = 'proba-valogatas.json';

/** ⭐ D132 (④c): a gyors próbák állása — a legutóbbi futásé (`kod`: melyik változaté), vagy null. */
async function gyorsProbaAllapota() {
  try { return JSON.parse(await readFile(join(alapHely(), PROBA_VALOGATAS), 'utf8')); } catch { return null; }
}

let gyorsProbaFut = null;
/**
 * ⭐⭐ D132 (④c — ④ (A): a próba-válogatás a „gyors” csoport): a fejlesztési MÁSOLAT próbái (`node meres/mind.js gyors` a másolat
 * mappájában — a változat kódját próbálja, nem a futóét), egy ideiglenes adat-mappával; a kimenet az adat-mappa
 * `proba-valogatas.log`-jába, az eredmény (hány zöld, a bukottak) a `proba-valogatas.json`-ba. Egyszerre egy fut.
 * @param {{megvar?: boolean}} [b] - a parancs megvárja (a lap nem: kérdezi az állást)
 */
async function gyorsProbaInditasa({ megvar = false } = {}) {
  const f = await fejlesztesiMasolatAllapota();
  if (!f.van) throw new Error('Nincs fejlesztési másolat — előbb: telepit masolat (a lapon: „📋 Másolat a fejlesztéshez”).');
  if (!(await stat(join(f.hova, 'meres', 'mind.js')).then(() => true, () => false))) {
    throw new Error('A fejlesztési másolatban nincsenek próbák (meres/mind.js).');
  }
  if (gyorsProbaFut) return megvar ? gyorsProbaFut : { allapot: 'fut' };
  const kod = (await kodCsomagKeszitese(f.hova)).hivatkozas.lenyomat;
  const indult = Date.now();
  await mkdir(alapHely(), { recursive: true });
  await writeFile(join(alapHely(), PROBA_VALOGATAS), JSON.stringify({ allapot: 'fut', kod, indult }));
  gyorsProbaFut = (async () => {
    const { spawn } = await import('node:child_process');
    const ideiglenes = await mkdtemp(join(tmpdir(), 'koino-gyors-'));
    const { ki, kilepes } = await new Promise((kesz) => {
      let szoveg = '';
      // ⛔ a próbák névszűrője (`KOINO_PROBA`) nem öröklődhet: a gyors válogatás mindig az egészet futtatja (a próba mérte — a hívó
      // szűrője 0 próbát hagyott)
      const env = { ...process.env, KOINO_ADAT: ideiglenes, KOINO_NAPLO: '' };
      delete env.KOINO_PROBA;
      const p = spawn(process.execPath, [join(f.hova, 'meres', 'mind.js'), 'gyors'], { cwd: f.hova, env, windowsHide: true });
      p.stdout.on('data', (d) => { szoveg += d; });
      p.stderr.on('data', (d) => { szoveg += d; });
      p.on('exit', (k) => kesz({ ki: szoveg, kilepes: k }));
      p.on('error', (h) => kesz({ ki: szoveg + '\n' + String(h?.message ?? h), kilepes: -1 }));
    });
    await rm(ideiglenes, { recursive: true, force: true }).catch(() => {});
    const tiszta = ki.replace(/\x1b\[[0-9;]*m/g, '');
    await writeFile(join(alapHely(), 'proba-valogatas.log'), tiszta);
    // ⚠️ a próbafájlok is írnak összesítő sort — a VÉGSŐ a kimenet utolsó ilyen sora (a próba mérte: az első fájlét olvasta)
    const utolso = (re) => [...tiszta.matchAll(re)].pop() ?? null;
    const vegso = utolso(/(?:Mind a (\d+) próba rendben|(\d+) próba BUKOTT \((\d+)-ből\))/g);
    const mind = vegso && vegso[1] !== undefined ? [vegso[0], vegso[1]] : null;
    const bukas = vegso && vegso[2] !== undefined ? [vegso[0], vegso[2], vegso[3]] : null;
    const osszes = mind ? Number(mind[1]) : bukas ? Number(bukas[2]) : 0;
    const bukott = bukas ? Number(bukas[1]) : mind ? 0 : null;
    const bukottak = [...tiszta.matchAll(/^\s+BUKOTT\s+(.+)$/gm)].map((x) => x[1].trim().slice(0, 200)).slice(0, 20);
    const vege = { allapot: kilepes === 0 && bukott === 0 && osszes > 0 ? 'zold' : 'bukott', kod, indult, vege: Date.now(),
      osszes, sikeres: bukott === null ? 0 : osszes - bukott, bukottak };
    await writeFile(join(alapHely(), PROBA_VALOGATAS), JSON.stringify(vege));
    return vege;
  })().finally(() => { gyorsProbaFut = null; });
  return megvar ? gyorsProbaFut : { allapot: 'fut', kod, indult };
}

/**
 * ⭐⭐ D132 (④c — KV6 (A) 2. lépése): A KIPRÓBÁLÁS ELŐNÉZETE — a fejlesztési másolat a futó programhoz képest: rétegenként (a mag, a
 * felület, a többi — mint a kártyáról telepítésnél, D125 TK2), a mag más-e (ha igen, az új számítás: megosztani csak új
 * koino-verzióként), a csere helye, a gyors próbák állása ennél a változatnál, és hogy a FUTÓ program maga is egy próba-e.
 */
async function kiprobalasElonezete() {
  const f = await fejlesztesiMasolatAllapota();
  const futoProba = await stat(join(PROGRAM_GYOKER, PROBA_JEL)).then(() => true, () => false);
  const probaMost = await gyorsProbaAllapota();
  if (!f.van) return { ...f, futoProba, elonezet: null, proba: probaMost?.allapot === 'fut' ? probaMost : null };
  const dev = await kodCsomagKeszitese(f.hova);
  const sajatCs = await sajatKodCsomag(PROGRAM_GYOKER);
  const sajatMagja = await sajatMag(PROGRAM_GYOKER);
  let devMag = null;
  let magHiba = null;
  try { devMag = await magJegyzeke((ut) => readFile(join(f.hova, ut)).catch(() => null)); } catch (h) { magHiba = h.message; }
  const retegek = valtozasRetegei(dev.jegyzek, sajatCs.jegyzek,
    [...(devMag?.jegyzek.fajlok.map((x) => x[0]) ?? []), ...sajatMagja.jegyzek.fajlok.map((x) => x[0])]);
  const hely = await telepitesHelye(PROGRAM_GYOKER);
  const proba = probaMost && (probaMost.allapot === 'fut' || probaMost.kod === dev.hivatkozas.lenyomat) ? probaMost : null;
  return { ...f, futoProba, proba, elonezet: { kod: dev.hivatkozas, sajat: sajatCs.hivatkozas,
    ugyanaz: dev.hivatkozas.lenyomat === sajatCs.hivatkozas.lenyomat, retegek,
    mag: { egyezik: devMag ? devMag.hivatkozas.lenyomat === sajatMagja.hivatkozas.lenyomat : false, hiba: magHiba,
      sajat: sajatMagja.hivatkozas, fejlesztes: devMag?.hivatkozas ?? null },
    hely: { lehet: hely.lehet, ok: hely.ok, platform: hely.platform, regi: hely.regi } } };
}

/**
 * ⭐⭐ D132 (④c — KV6 (A)): A KIPRÓBÁLÁS — a fejlesztési másolat kódja a régi mellé (`<mappa>-uj`, ellenőrizve — `kodKiirasa`), a
 * jelölővel (a csere szkriptje ebből tudja: ④ (A) — az eredeti a `-regi`-ben marad), és a D125 cseréje (a futó leáll, a változat indul,
 * 30 mp-ig vár; ha nem felel, a régi kerül vissza). ⛔ Ha a gyors próbák ennél a változatnál buktak, csak kifejezett kérésre
 * (`mindenkepp`). A parancs (`telepit kiprobal igen`) és a lap ugyanezt hívja.
 * @param {{mindenkepp?: boolean, port?: number|null}} [b]
 */
async function kiprobalas({ mindenkepp = false, port = null } = {}) {
  const k = await kiprobalasElonezete();
  if (!k.van) throw new Error('Nincs fejlesztési másolat — előbb: telepit masolat (a lapon: „📋 Másolat a fejlesztéshez”).');
  if (k.elonezet.ugyanaz) throw new Error('A fejlesztési másolat ugyanaz, mint a futó program — nincs mit kipróbálni.');
  if (!k.elonezet.hely.lehet) throw new Error('A csere ezen a készüléken nem megy: ' + k.elonezet.hely.ok);
  if (k.proba?.allapot === 'fut') throw new Error('A gyors próbák még futnak — várd meg az eredményt.');
  if (k.proba?.allapot === 'bukott' && !mindenkepp) {
    throw new Error('A gyors próbák ennél a változatnál buktak (' + k.proba.sikeres + '/' + k.proba.osszes + ' zöld) — ha mégis'
      + ' kipróbálnád: telepit kiprobal igen mindenkepp (a lapon: „Mégis kipróbálom”).');
  }
  const hely = await telepitesHelye(PROGRAM_GYOKER);
  const dev = await kodCsomagKeszitese(k.hova);
  await kodKiirasa(dev.hivatkozas, dev.jegyzek, async (l) => dev.tartalmak.get(l) ?? null, hely.uj);
  await writeFile(join(hely.uj, PROBA_JEL), JSON.stringify({ forras: k.hova, kod: dev.hivatkozas.lenyomat, mikor: Date.now() }));
  const c = await programCsereje({ kod: dev.hivatkozas, port });
  return { ...c, kod: dev.hivatkozas };
}

/**
 * ⭐⭐ D125 (TK1, TK5): A CSERE INDÍTÁSA — telepítésnél a már kiírt új mappa (`kartyaKodjanakKiirasa`) kerül a helyére, visszaútnál
 * a `-regi`. A szkript leválasztva fut: leállítja a futó programot (a hívót is), cserél, indít, és 30 mp-ig vár, hogy az új
 * feleljen — ha nem, a régit teszi vissza.
 * @param {{kod?: Object, kartya?: string, vissza?: boolean, port?: number}} b
 * @returns {Promise<{mondat: string, hely: Object}>}
 */
async function programCsereje({ kod = null, kartya = null, vissza = false, port = null } = {}) {
  const hely = await telepitesHelye(PROGRAM_MAPPAJA);
  if (!hely.lehet) throw new Error('A csere ezen a készüléken nem megy: ' + hely.ok);
  const adat = resolve(alapHely());
  // ⛔ ha az adat a program mappájában volna, a csere vele vinné (a kulcsot is)
  if (adat === hely.mappa || adat.startsWith(hely.mappa + sep)) {
    throw new Error('Az adat-mappa (' + adat + ') a program mappájában van — a csere vinné; állítsd a KOINO_ADAT-ot a mappán kívülre.');
  }
  const van = (ut) => stat(ut).then(() => true, () => false);
  if (vissza && !(await van(join(hely.regi, 'koino.js')))) {
    throw new Error('Nincs előző program (' + hely.regi + ') — a visszaút az első csere után lesz.');
  }
  if (!vissza && !(await van(join(hely.uj, 'koino.js')))) {
    throw new Error('Az új program nincs kiírva (' + hely.uj + ') — előbb: telepit <kártya> kiir');
  }
  const windows = hely.platform === 'windows';
  const masolat = join(adat, windows ? 'csere.ps1' : 'csere.sh');
  await mkdir(adat, { recursive: true });
  await writeFile(masolat, await readFile(join(PROGRAM_MAPPAJA, windows ? 'windows' : 'termux', windows ? 'csere.ps1' : 'csere.sh')));
  await writeFile(join(adat, TELEPITES_FAJL), JSON.stringify({ allapot: 'folyamatban', mikor: Date.now(), kod: kod?.lenyomat ?? '',
    kartya: kartya ?? '', vissza, helye: hely.mappa, mondat: 'a csere folyamatban (' + (vissza ? 'vissza az előzőre' : 'telepítés') + ')' }));
  const felPort = String(port ?? process.env.KOINO_FELULET_PORT ?? 7499);
  const varakozas = String(Number.parseInt(process.env.KOINO_CSERE_VARAKOZAS ?? '', 10) || 30);
  const { spawn } = await import('node:child_process');
  // ⚠️ a kód és a kártya neve base64url — kötőjellel is kezdődhet, amit a PowerShell paraméternévnek venne: környezetben megy
  const env = { ...process.env, KOINO_ADAT: adat, KOINO_CSERE_VARAKOZAS: varakozas, KOINO_CSERE_KOD: kod?.lenyomat ?? '',
    KOINO_CSERE_KARTYA: kartya ?? '' };
  if (windows) {
    // ⛔ MÉRVE (2026-11-07): a leválasztott (`detached`) PowerShell konzol nélkül azonnal kilép, és semmit nem tesz. Ezért egy rövid
    // PowerShell a `Start-Process`-szel indítja a szkriptet — saját (rejtett) ablakban, a hívótól függetlenül: túléli, hogy a szkript
    // a hívót (a futó programot) leállítja.
    const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
    const ervek = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', masolat, '-Helye', hely.mappa, '-Uj', hely.uj, '-Regi', hely.regi,
      '-Adat', adat, '-Port', felPort, '-Varakozas', varakozas, ...(vissza ? ['-Vissza'] : []),
      ...(process.env.KOINO_CSERE_REJTETT === 'igen' ? ['-Rejtett'] : [])];
    const parancs = 'Start-Process -FilePath powershell.exe -WindowStyle Hidden -WorkingDirectory ' + q(dirname(hely.mappa))
      + ' -ArgumentList @(' + ervek.map((a) => q('"' + a + '"')).join(',') + ')';
    const kilepes = await new Promise((kesz) => {
      const p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(parancs, 'utf16le').toString('base64')],
        { stdio: 'ignore', windowsHide: true, cwd: dirname(hely.mappa), env });
      p.on('error', () => kesz(-1));
      p.on('exit', (k) => kesz(k));
    });
    if (kilepes !== 0) throw new Error('A csere szkriptje nem indult el (a PowerShell kilépési kódja: ' + kilepes + ').');
  } else {
    const p = spawn('sh', [masolat, hely.mappa, hely.uj, hely.regi, adat, felPort, vissza ? 'vissza' : 'telepites'],
      { detached: true, stdio: 'ignore', cwd: dirname(hely.mappa), env });
    p.unref();
  }
  return { hely, mondat: (vissza ? '↩ A visszaút elindult' : '⬇ A csere elindult') + ': a futó program leáll, a mappák helyet cserélnek ('
    + (vissza ? hely.regi + ' ↔ ' + hely.mappa : hely.uj + ' → ' + hely.mappa + ', a régi: ' + hely.regi) + '), és a program újraindul'
    + (windows ? ' egy új ablakban' : ' a háttérben') + '. Ha ' + varakozas + ' mp alatt nem felel, a régi kerül vissza — az eredmény: '
    + join(adat, TELEPITES_FAJL) + ' (és: telepit).' };
}

/** ⭐ D125: az előnézet a parancssorban (a lap ugyanezt rajzolja). */
function telepitesElonezetKiirasa(el) {
  const r = (x) => x.slice(0, 12) + '…';
  kiir(SZIN.vastag + 'TELEPÍTÉS A KÁRTYÁRÓL — előnézet' + SZIN.vege + SZIN.halvany + '  (semmit nem írtam)' + SZIN.vege);
  kiir('  a kártya: „' + (el.kartya.cim ?? '?') + '” · feltöltötte: ' + r(el.kartya.szerzo ?? '') + ' · ' + el.kartya.pont + ' pont rajta');
  kiir('  a kód: ' + r(el.kod.lenyomat) + ' — ' + (el.ugyanaz ? SZIN.jo + 'ez fut ezen a készüléken' + SZIN.vege
    : 'a futó: ' + r(el.sajat.lenyomat)));
  kiir('  a fájljai: ' + (el.osszes === null ? SZIN.nem + 'a jegyzéke még nincs meg' + SZIN.vege
    : el.megvan + '/' + el.osszes + (el.teljes ? SZIN.jo + ' — mind megvan' + SZIN.vege : SZIN.nem + ' — a többit előbb el kell hozni'
      + ' (a kártya „Kód” füle, vagy a törzs-kérelem)' + SZIN.vege)));
  if (el.retegek) {
    const db = (l) => l.length + ' fájl' + (l.length ? ' (' + l.slice(0, 4).map((x) => x.ut + (x.mi === 'uj' ? ' +' : x.mi === 'eltunt' ? ' −' : '')).join(', ')
      + (l.length > 4 ? ', …' : '') + ')' : '');
    kiir('  ' + (el.mag.egyezik === false ? SZIN.nem + '⚠ a MAG más' + SZIN.vege : 'a mag ugyanaz') + ' · változik: a magban '
      + db(el.retegek.mag) + ' · a felületen ' + db(el.retegek.felulet) + ' · máshol ' + db(el.retegek.tobbi));
  }
  if (el.mas.length) {
    kiir(SZIN.nem + '  ⚠ ezekben a koinoidban MÁS SZÁMÍTÁSSAL futnál (más maggal születtek — ha ott maradsz, a régit futtasd): '
      + el.mas.map((k) => '„' + (k.nev ?? r(k.koino)) + '”').join(', ') + SZIN.vege);
  }
  if (!el.hely.lehet) kiir(SZIN.nem + '  ⚠ a csere ezen a készüléken nem megy: ' + el.hely.ok + SZIN.vege);
  kiir(SZIN.halvany + '  ' + el.figyelmeztetes + SZIN.vege);
}

// ===================================
// ⭐⭐ D119 (②): A KOINO-PÉLDÁNY — a koino-szintű rész egy gyárban
// ===================================
//
// A családi őrjárat (D119 — CS1, CS4 (A)) egy folyamatban a család minden koinojával dolgozik: ehhez a koino-szintű rész (a tár,
// az átmeneti és a kereső-tár, a művelet-környezet, a gyorsítótárak, a csere munkája, a kiszolgálás) egy GYÁRBA került — a
// `KOINO` a gyár paramétere (bezárt változó), minden más a mai kód, változatlanul. A parancsok egy példánnyal futnak (a
// becenév koinojával), mint eddig: a gyár a nevükön adja vissza, amit használnak (lent, a parancsok előtt).
//
// ⚠️ A gyár törzse NINCS behúzva — gépies átalakítás: a ~4600 sor behúzása olvashatatlan diffet adna (és sok sor a 130 jel
// fölé csúszna). A törzs a `koinoPeldany` és a `return { … }` között tart.
async function koinoPeldany(KOINO) {
const tar = await koinoTaraEgyszer(KOINO);
// ⭐⭐ D128 (②e2): a tárban lévő helyreállítások a nyilvántartásba — a kézfogás szinkron, tár nélkül kérdez (`titkositas.js`).
await osszesHelyreallitasFelvetele(tar);

// ⭐⭐ D119 (①a): A PROGRAM MAPPÁJA — a kód-csomag gyökere (a koino-verzió kártya „Kód” fülének forrása, és a futó program
// kódja, amit a koino születésének programjával vetünk össze).
const PROGRAM_GYOKER = dirname(fileURLToPath(import.meta.url));
// ⭐ Egy koino gyermekei közül ennyit nézünk a kártyáikból (a legtöbb pontút) — 9. szabály: a terhe a koino ÉLŐ gyermekeivel
// nő, nem a történetével, és a „Bekapcsolódás…” ablak is korlátos.
const GYERMEK_KARTYA_KORLAT = 64;

/**
 * ⭐⭐ D119 (①a): A MOSTANI KOINO GYERMEKEI A KOINO-VERZIÓ KÁRTYÁKBÓL — az élő koino-verziók (a képből — D14: amire senki nem
 * tett pontot, az nincs) és a beágyazott, a kapun ellenőrzött születésük. Ettől a „Bekapcsolódás…” a kártyából tudja, hogy van
 * gyermek: a nevét nem kell begépelni, és a tárának sem kell még a készüléken lennie (a kézi próba 2. lelete).
 * @param {Object} [allapot] - a mostani koino képe (ha a hívónál már megvan)
 * @returns {Promise<Map<string, {szuletes: Object, kartya: string, osszesPont: number}>>} a gyermek neve → …
 */
async function gyermekKartyai(allapot = null) {
  const ki = new Map();
  if (!azonositoAlaku(KOINO)) return ki;
  const kep = allapot ?? (await kepetKeszit()).allapot;
  const kvk = [...kep.entitasok.values()].filter((e) => e.tipus === KOINO_VERZIO && azonositoAlaku(e.koinoVerzio?.gyermek))
    .sort((a, b) => (b.osszesPont - a.osszesPont) || (a.azonosito < b.azonosito ? -1 : 1)).slice(0, GYERMEK_KARTYA_KORLAT);
  for (const e of kvk) {
    const kv = (await tar.esemeny(e.azonosito)) ?? (await atmeneti.esemeny(e.azonosito)) ?? null;
    const sz = koinoVerzioE(kv) ? kv.adat.szuletes : null;
    if (!sz || sz.azonosito !== e.koinoVerzio.gyermek || sz.adat?.szulo !== KOINO || ki.has(sz.azonosito)) continue;
    ki.set(sz.azonosito, { szuletes: sz, kartya: e.azonosito, osszesPont: e.osszesPont });
  }
  return ki;
}

/**
 * ⭐⭐ D119 (①a): EGY GYERMEK TÁRA a koino-verzió kártyájából — ha még nincs benne a születése: a születések lánca a
 * gyökértől (a mostani koinoé, ebből a tárból) és a gyermek születése, a gyermek kapuján (mint a létrehozónál). Csak ha a
 * készülék foglalkozik vele (a bekapcsolódás) — nem minden kártyára.
 * @param {string} K
 * @param {Object} szuletes - a gyermek születése (a kártyából)
 */
async function gyermekMegnyitasa(K, szuletes) {
  const ktar = await koinoTaraEgyszer(K);
  if (await ktar.esemeny(K)) return ktar;
  const { lanc, teljes } = await szuletesLanc(tar, KOINO);
  if (!teljes) throw new Error('A koino születés-lánca nincs meg teljesen ezen a készüléken — a gyermek tára nem nyitható.');
  for (const e of [...lanc].reverse()) {
    const m = await esemenyMentese(ktar, e);
    if (!m.mentve) throw new Error('A születés-lánc nem menthető a gyermekbe: ' + m.ok);
  }
  const m = await esemenyMentese(ktar, szuletes);
  if (!m.mentve) throw new Error('A gyermek születése nem menthető: ' + m.ok);
  return ktar;
}

/**
 * ⭐⭐ D119 (⑥): CSATLAKOZÁS EGY KOINOHOZ — a parancs (`csatlakoz`) és a lap („Csatlakozás egy koinohoz…”) ugyanezt hívja. A
 * koino ettől ismert a készüléken: a tára megnyílik (a téren látszik — „a születése még nem jött meg”), a becenév (ha van) az
 * övé lesz, és ha egy koino-verzió kártyáról ismert gyermek, a születése a kártyából a tárába kerül — így a család őrjárata a
 * következő körében felveszi (a nevét nem kell begépelni, és külön őrjárat sem kell). A többit a csere hozza (vagy egy fájl).
 * ⚠️ Egy másik koinoé becenevet csak kimondva írunk felül (`felulir`).
 * @param {string} k - a koino neve (a születése lenyomata)
 * @param {{becenev?: string|null, felulir?: boolean}} [b]
 */
async function koinoCsatlakozas(k, { becenev = null, felulir = false } = {}) {
  if (!azonositoAlaku(k)) throw new Error('A koino neve egy 43 jeles lenyomat (a koino születésének neve).');
  if (becenev != null) {
    if (azonositoAlaku(becenev)) throw new Error('A becenév nem lehet maga egy koino neve — válassz rövidebbet.');
    const mostani = await koinoBecenevFeloldasa(becenev);
    if (azonositoAlaku(mostani) && mostani !== k && !felulir) {
      throw new Error('A „' + becenev + '” becenév már egy másik koinoé (' + rovidAzonosito(mostani) + ').');
    }
  }
  const ktar = await koinoTaraEgyszer(k);
  let kartyarol = false;
  if (!(await ktar.esemeny(k))) {
    const g = (await gyermekKartyai().catch(() => new Map())).get(k);
    if (g) { await gyermekMegnyitasa(k, g.szuletes); kartyarol = true; }
  }
  // a tér az esemény-fájllal ismeri a koinot (`ismertKoinok`) — egy üres is elég, amíg a születése meg nem jön
  await mkdir(join(alapHely(), k), { recursive: true });
  await writeFile(join(alapHely(), k, 'esemenyek.jsonl'), '', { flag: 'a' });
  if (becenev != null) await koinoBecenevKijelolese(becenev, k);
  const sz = await ktar.esemeny(k);
  return { koino: k, nev: sz?.adat?.nev ?? null, ismert: !!sz, kartyarol, becenev, zart: sz ? true : null,
    csalad: sz ? await koinoCsaladGyokere(k) : null };
}

/**
 * ⭐⭐ D119 (①a): A KOINO-VERZIÓ — egy gyermek születése a SZÜLŐBEN (CS3, Csaba ötlete): a futó program kód-csomagja a szülő
 * fájl-tárába (a kártya törzse), a gyermek születése a kód nevével (`program` — a kód köti a gyermeket), a koino-verzió
 * entitás a szülőben (a gyermek aláírt születésével — ez a gyermek híre) és a pont rá (D14). A létrehozó a születésével
 * bekapcsolódik (D118 ③). A parancs (`koinoverzio`, és a `koino … szulo=`) és a felület ugyanezt hívja.
 * ⚠️ A szabad pontot előre nézzük: a gyermek születése után már nem volna mit visszacsinálni.
 * @param {string} szuloErv - a szülő neve vagy becenéve
 * @param {{nev: string, leiras?: string|null, nyilt?: boolean, profil?: Array<string>, szabalyok?: Object, pont?: number}} b
 */
async function koinoVerzioKeszitese(szuloErv, { nev, leiras = null, profil = [], szabalyok = {}, pont = KEZDO_PONT }) {
  if (!nev) throw new Error('Mi legyen a gyermek (a koino-verzió) neve?');
  if (!Number.isSafeInteger(pont) || pont < 1) throw new Error('A koino-verzióhoz tudatpontot kell rendelned (D14) — legalább 1-et.');
  const gyermek = await gyermekSzuletesElokeszitese(szuloErv, { szabalyok });
  const P = gyermek.szulo;
  const kornyezetP = P === KOINO ? kornyezet
    : { koino: P, kulcspar, szerzo, tar: await koinoTaraEgyszer(P), darabTar: fajlBlobTarolo(P), lancTarolo: lancTarolo(P) };
  const szabad = await szabadTudatpontjaim(kornyezetP);
  if (pont > szabad) {
    throw new Error('A koino-verzióhoz ' + pont + ' tudatpontot rendelnél, de a szülőben csak ' + szabad + ' szabad (pont=<kevesebb>).');
  }
  // ----- 1. a kód-csomag a szülő fájl-tárába (a koino-verzió törzse — a vállalóktól jön, D84/1) -----
  const csomag = await sajatKodCsomag(PROGRAM_GYOKER);
  const kod = await kodCsomagTarolasa(csomag, fajlBlobTarolo(P));
  const kodBajt = csomag.jegyzekBajtok.length + csomag.jegyzek.fajlok.reduce((s, f) => s + f[2], 0);
  // ----- 2. a gyermek születése a programmal (a létrehozó szülőbeli láncát folytatja — ②a) -----
  const szuletes = await ujKoinoSzuletese(nev, leiras, { zart: gyermek.zart, profil, szabalyok: gyermek.szabalyok,
    szulo: P, szuloTagsag: gyermek.szuloTagsag, program: kod, elhagy: gyermek.elhagy }, gyermek.osSzuletesek, gyermek.lancVeg,
  gyermek.kitoltes, gyermek.lancEleje);
  // ----- 3. a koino-verzió a szülőben, és a pont rá -----
  const kv = await koinoVerzioLetrehozasa(kornyezetP, { szuletes, leiras, kodBajt });
  await tudatpontRendezese(kornyezetP, kv.azonosito, pont, 'aktiv');
  return { ...gyermek, szuletes, kv, kod, kodFajlok: csomag.jegyzek.fajlok.length, kodBajt, pont };
}

/**
 * ⭐⭐ D132 (④d — KV7 (A)): A PROGRAMFRISSÍTÉS — a FUTÓ program kódja egy kártyára a MOSTANI koinoban, gyermek nélkül: a többiek a
 * kártyáról telepítenek (D125), és a koinoban maradnak. ⛔ Csak ha a futó program MAGJA ugyanaz, mint a koinoé (más magú kód új
 * számítás — az csak koino-verzió lehet). A kód-csomag a fájl-tárba, a kártya, és a pont rá (④ (A): mint a koino-verzió kártyánál —
 * D14; a szabad pontot előre nézzük: a kártya aláírt esemény). A parancs (`programfrissites`) és a lap ugyanezt hívja.
 * @param {{cim: string, leiras?: string|null, pont?: number}} b
 */
async function programFrissitesFeltoltese({ cim, leiras = null, pont = KEZDO_PONT }) {
  if (typeof cim !== 'string' || !cim.trim()) throw new Error('Mi legyen a programfrissítés címe?');
  if (!Number.isSafeInteger(pont) || pont < 1) throw new Error('A programfrissítéshez tudatpontot kell rendelned (D14) — legalább 1-et.');
  const v = await programVerzioja();
  if (v.mag.koinoe === null) {
    throw new Error('Ennek a koinonak a születése nem nevez meg magot — a programfrissítés nem ellenőrizhető (koino-verzióval megy).');
  }
  if (v.mag.egyezik !== true) {
    throw new Error('A futó program magja más, mint ennek a koinonak — ez új számítás: megosztani csak új koino-verzióként lehet'
      + ' (🧬 Új koino-verzió).');
  }
  if (v.egyezik === true) throw new Error('A futó program ugyanaz, mint a koino születésének programja — nincs mit megosztani.');
  const szabad = await szabadTudatpontjaim(kornyezet);
  if (pont > szabad) throw new Error('A programfrissítéshez ' + pont + ' tudatpontot rendelnél, de csak ' + szabad + ' szabad (pont=<kevesebb>).');
  const csomag = await sajatKodCsomag(PROGRAM_GYOKER);
  const kod = await kodCsomagTarolasa(csomag, fajlBlobTarolo(KOINO));
  const kodBajt = csomag.jegyzekBajtok.length + csomag.jegyzek.fajlok.reduce((s, f) => s + f[2], 0);
  const kartya = await programFrissitesLetrehozasa(kornyezet, { cim, leiras, kod, kodBajt });
  await tudatpontRendezese(kornyezet, kartya.azonosito, pont, 'aktiv');
  return { kartya, kod, kodFajlok: csomag.jegyzek.fajlok.length, kodBajt, pont };
}

/**
 * ⭐⭐ D119 (Csaba: „(A) Nem költözik”): a KOINO-VERZIÓ KÁRTYÁK a megadott entitások közül — a rájuk tett pont a szülő ügye,
 * nem bekapcsolódik: a gyermek születése (a létrehozóé) és a bekapcsolódás magától elhagyja őket (KZ3 (A) alakjában, aláírva — a
 * számítás így mindenhol ugyanazt a listát olvassa; a kártya létrehozó eseményét nem minden készülék ismeri).
 * @param {Object} ptar - a szülő tára
 * @param {Iterable<string>} azonositok
 * @returns {Promise<Set<string>>}
 */
async function koinoVerzioKartyak(ptar, azonositok) {
  const ki = new Set();
  for (const az of azonositok) {
    if (!azonositoAlaku(az)) continue;
    const e = (await ptar.esemeny(az)) ?? (ptar === tar ? await atmeneti.esemeny(az) : null) ?? null;
    if (koinoVerzioE(e)) ki.add(az);
  }
  return ki;
}

/**
 * ⭐⭐ D119 (①b): AZ ÚJ KOINO-VERZIÓ ELŐNÉZETE — az űrlap kiindulása: a szülő (a mostani koino) neve, szabályai, zártsága, a
 * szabad pontom, a futó program kód-csomagja, és hogy létrehozhatok-e (ha nem, miért — az előkészítés kimondott oka; ugyanaz,
 * mint a parancsé). Semmit nem ír.
 */
async function koinoVerzioElonezete() {
  const sz = await koinoSzuletese();
  let ok = azonositoAlaku(KOINO) ? null : 'Ez a koino régi alakú — koino-verziója (gyermeke) nem lehet.';
  if (!ok) {
    try { await gyermekSzuletesElokeszitese(KOINO, { szabalyok: {} }); } catch (hiba) { ok = hiba.message; }
  }
  const csomag = await sajatKodCsomag(PROGRAM_GYOKER);
  return { koino: KOINO, nev: sz?.adat?.nev ?? null, zart: true, szabalyok: koinoSzabalyai(sz),
    szabadPont: await szabadTudatpontjaim(kornyezet), kezdoPont: KEZDO_PONT, lehet: ok === null, ok,
    program: { ...csomag.hivatkozas, fajlok: csomag.jegyzek.fajlok.length,
      osszBajt: csomag.jegyzekBajtok.length + csomag.jegyzek.fajlok.reduce((s, f) => s + f[2], 0) },
    // ⭐⭐ D123 (PR1): a gyermek születése ezt a magot nevezi meg (a futó programé)
    mag: (await sajatMag(PROGRAM_GYOKER)).hivatkozas };
}

/**
 * ⭐⭐ D119 (①b): a tér gyermekei a koino-verzió kártyákból — a mostani koinoé (a tára még nincs a készüléken: a kártya a
 * szülő cseréjével jön). A tér a készüléken ismert tárakból számol; ez a hiányt pótolja.
 * @returns {Promise<Map<string, Array<{azonosito: string, nev: string|null}>>>}
 */
async function terKartyaGyermekei() {
  if (!azonositoAlaku(KOINO)) return new Map();
  const k = await gyermekKartyai().catch(() => new Map());
  return new Map([[KOINO, [...k.values()].map((x) => ({ azonosito: x.szuletes.azonosito, nev: x.szuletes.adat?.nev ?? null,
    zart: true }))]]);   // ⛔ D131: minden koino zárt
}

/** ⭐ D119 (①a): a koino-verzió (a gyermek) kiírása — a parancsé és a `koino … szulo=`-é. */
function koinoVerzioKiirasa(v, becenev = null) {
  kiir('A gyermek létrejött: „' + v.szuletes.adat.nev + '” — a szülőben egy koino-verzió kártyával ('
    + rovidAzonosito(v.kv.azonosito) + ', ' + v.pont + ' tudatpontod rajta).');
  kiir('  A gyermek neve: ' + v.szuletes.azonosito + (becenev ? ' (becenév ezen a készüléken: ' + becenev + ')' : ''));
  kiir('  A szülője: ' + v.szulo + ' („' + (v.szuloSzuletes.adat?.nev ?? '?') + '”) — a vágás a születés pillanata; a'
    + ' születéseddel bekapcsolódtál (a hozott pontjaid: ' + v.hozottOsszeg + ', a gyermekbe vitt múlt: ' + v.kitoltes.length
    + ' esemény); a többiek: bekapcsolodas <ez a gyermek>');
  kiir('  A programja (a kód-csomag): ' + v.kod.lenyomat + ' — ' + v.kodFajlok + ' fájl, ' + (v.kodBajt / 1024).toFixed(1)
    + ' KB (a kártya „Kód” fülén ellenőrizhető)');
  if (v.szuletes.adat.mag) {
    kiir('  A számítás magja: ' + v.szuletes.adat.mag.lenyomat + ' — ez köti a gyermeket (a többi réteg szabadon változhat)');
  }
  kiir('  A szabályai: ' + szabalyokSzovege(v.szuletes.adat.szabalyok));
}

/**
 * ⭐⭐ D119 (①a), D123 (PR3): A KOINO PROGRAMJA ÉS A FUTÓ PROGRAM — KÉT SZINTEN. A MAG (a születés `mag`-ja — a számítás magja)
 * dönt: ha eltér, ezen a készüléken a koino képe más lehet, mint a többieké (`szint: 'mag'` — piros). A teljes program (a
 * születés `program`-ja — a koino-verzió kártyán utazó kód) csak tájékoztat: ha csak az tér el, a számítás ugyanaz, a felület,
 * a protokoll vagy a helyi viselkedés más (`szint: 'program'`). CS3: egyiket sem tiltjuk, kimondjuk. A magot nem nevező
 * (a D123 előtti) születésnél a mag szintje null — ott a régi, egyszintű összevetés marad.
 * @returns {Promise<{koinoe: Object|null, sajat: Object, egyezik: boolean|null,
 *   mag: {koinoe: Object|null, sajat: Object, egyezik: boolean|null}, szint: 'mag'|'program'|null}>} a felső szint mezői
 *   (`koinoe`, `sajat`, `egyezik`) a teljes programé (a D119 alakja)
 */
async function programVerzioja() {
  const sz = await koinoSzuletese();
  const koinoe = szovegHivatkozasE(sz?.adat?.program) ? sz.adat.program : null;
  const sajat = (await sajatKodCsomag(PROGRAM_GYOKER)).hivatkozas;
  const egyezik = koinoe ? koinoe.lenyomat === sajat.lenyomat : null;
  const magKoinoe = szovegHivatkozasE(sz?.adat?.mag) ? sz.adat.mag : null;
  const magSajat = (await sajatMag(PROGRAM_GYOKER)).hivatkozas;
  const magEgyezik = magKoinoe ? magKoinoe.lenyomat === magSajat.lenyomat : null;
  // A szint: a mag eltérése dönt; ha a születés nem nevez meg magot, a teljes program eltérése a régi (D119) jelzés.
  const szint = magEgyezik === false ? 'mag' : (magEgyezik === null && egyezik === false) ? 'mag'
    : egyezik === false ? 'program' : null;
  return { koinoe, sajat, egyezik, mag: { koinoe: magKoinoe, sajat: magSajat, egyezik: magEgyezik }, szint };
}

// ===================================
// ⭐⭐ D125 (D123 PR5): A TELEPÍTÉS A KÁRTYÁRÓL — az előnézet és a kiírás (a csere: `programCsereje`, a gyár előtt)
// ===================================

/**
 * ⭐⭐ D125 (TK2–TK4): A TELEPÍTÉS ELŐNÉZETE egy koino-verzió kártyára — ki tette fel, hány pont van rajta, megvan-e minden fájlja,
 * rétegenként mi változik a futó programhoz képest (`valtozasRetegei`), és ⚠️ melyik koinoban lesz „más számítás” (a készülék
 * koinoi közül azok, amelyek más maggal születtek, mint a kártya kódjáé — TK3: kimondva, nem tiltva). Semmit nem ír.
 * @param {string} kartyaAz - a koino-verzió kártya azonosítója
 */
async function telepitesElonezete(kartyaAz) {
  const { allapot } = await kepetKeszit();
  const e = allapot.entitasok.get(kartyaAz ?? '');
  const kod = e?.koinoVerzio?.kod;
  if (!kod) throw new Error('Nincs ilyen koino-verzió kártya ezen a készüléken.');
  const blob = fajlBlobTarolo(KOINO);
  const jegyzek = await kodJegyzekOlvasasa(kod, (l) => blob.olvas(l));
  let megvan = 0;
  for (const f of jegyzek?.fajlok ?? []) if (await blob.van(f[1])) megvan++;
  const sajatCs = await sajatKodCsomag(PROGRAM_GYOKER);
  const sajatMagja = await sajatMag(PROGRAM_GYOKER);
  const kartyaMag = jegyzek ? await kodJegyzekMagja(jegyzek, blob) : null;
  const retegek = jegyzek ? valtozasRetegei(jegyzek, sajatCs.jegyzek,
    [...(kartyaMag?.utak ?? []), ...sajatMagja.jegyzek.fajlok.map((f) => f[0])]) : null;
  // ⭐ TK3: a készülék koinoi, és a születésük magja a kártya kódjáéhoz képest
  const koinok = [];
  if (kartyaMag) {
    for (const k of await ismertKoinok(alapHely())) {
      if (!azonositoAlaku(k)) continue;
      const sz = await (await koinoTaraEgyszer(k)).esemeny(k).catch(() => null);
      if (!sz) continue;
      const m = szovegHivatkozasE(sz.adat?.mag) ? sz.adat.mag.lenyomat : null;
      koinok.push({ koino: k, nev: sz.adat?.nev ?? null, mag: m, egyezik: m ? m === kartyaMag.hivatkozas.lenyomat : null });
    }
  }
  const hely = await telepitesHelye(PROGRAM_GYOKER);
  const regiVan = await stat(hely.regi).then(() => true, () => false);
  return {
    kartya: { azonosito: e.azonosito, cim: e.cim, szerzo: e.szerzo, pont: e.osszesPont ?? 0, letrehozva: e.letrehozva ?? null },
    kod, osszes: jegyzek?.fajlok.length ?? null, megvan, teljes: !!jegyzek && megvan === jegyzek.fajlok.length,
    ugyanaz: kod.lenyomat === sajatCs.hivatkozas.lenyomat, sajat: sajatCs.hivatkozas,
    mag: { kartyae: kartyaMag?.hivatkozas ?? null, sajat: sajatMagja.hivatkozas,
      egyezik: kartyaMag ? kartyaMag.hivatkozas.lenyomat === sajatMagja.hivatkozas.lenyomat : null },
    retegek, koinok, mas: koinok.filter((x) => x.egyezik === false),
    // ⭐⭐ D132 (④d — KV7 (A)): egy programfrissítés-kártya kódjának magja a koinoéval egyezzen — különben nem telepíthető (az új
    // számítás csak koino-verzió lehet)
    frissites: !!e.koinoVerzio?.frissites,
    frissitesMasMag: !!e.koinoVerzio?.frissites && !!kartyaMag && (await programVerzioja()).mag.koinoe?.lenyomat !== kartyaMag.hivatkozas.lenyomat,
    hely: { lehet: hely.lehet, ok: hely.ok, platform: hely.platform, uj: hely.uj, regi: hely.regi, gitVele: hely.gitVele }, regiVan,
    figyelmeztetes: 'A kód a kulcsaiddal fog futni. A lenyomat azt bizonyítja, hogy ez az a kód, amit a kártya megnevez — azt nem, '
      + 'hogy jó: a változott fájlokat a „Kód” fülön olvashatod.'
  };
}

/**
 * ⭐⭐ D125 (TK1, TK4): a kártya kódjának KIÍRÁSA a régi mellé (`<mappa>-uj`) — csak a teljes, ellenőrzött kóddal; a csere nem
 * ennek a dolga (`programCsereje`).
 * @returns {Promise<{fajl: number, bajt: number, hova: string, hely: Object, kod: Object}>}
 */
async function kartyaKodjanakKiirasa(kartyaAz) {
  const { allapot } = await kepetKeszit();
  const kod = allapot.entitasok.get(kartyaAz ?? '')?.koinoVerzio?.kod;
  if (!kod) throw new Error('Nincs ilyen koino-verzió kártya ezen a készüléken.');
  const hely = await telepitesHelye(PROGRAM_GYOKER);
  const blob = fajlBlobTarolo(KOINO);
  const jegyzek = await kodJegyzekOlvasasa(kod, (l) => blob.olvas(l));
  if (!jegyzek) {
    const h = new Error('A kártya kódjának jegyzéke még nincs meg ezen a készüléken — előbb hozd el (a kártya „Kód” füle)');
    h.kod = 'HIANYZO-FAJL';
    throw h;
  }
  const k = await kodKiirasa(kod, jegyzek, (l) => blob.olvas(l), hely.uj);
  return { ...k, hely, kod };
}

// ===================================
// ⭐⭐ D126 (D123 PR4): A KÖZÖSSÉG FELTÖLTÖTT NÉZETEI — a kártya, a kódja, a bekapcsolás, a keret
// ===================================

/**
 * ⭐⭐ D126 (NZ1 (A)): EGY NÉZET FELTÖLTÉSE — a HTML-fájl a koino fájl-tárába, a nézet-kártya (a szövegében a leírás és a fájl), és a
 * pont rá (D14). A parancs (`nezet uj`) és a lap („🧩 Új nézet…”) ugyanezt hívja. A pontot tevő tárolja a kódot is (D3, D26 — mint
 * egy csatolmányt). ⚠️ A szabad pontot előre nézzük: a kártya aláírt esemény, nem vonható vissza.
 * @param {{cim: string, leiras?: string|null, pont?: number, nev?: string|null, bajtok: Uint8Array}} b
 */
async function nezetFeltoltese({ cim = null, leiras = null, pont = KEZDO_PONT, nev = null, bajtok }) {
  // ⛔ csak UTF-8 szöveg (egy HTML-fájl), ⭐ D137 ③ a nyilatkozatával a legelején — különben megnevezett hiba (a kártya nem vonható vissza)
  const ny = nyilatkozatKodbol(bajtok);
  const c = typeof cim === 'string' && cim.trim() ? cim.trim() : ny.nev;
  if (!Number.isSafeInteger(pont) || pont < 1) throw new Error('A nézethez tudatpontot kell rendelned (D14) — legalább 1-et.');
  const szabad = await szabadTudatpontjaim(kornyezet);
  if (pont > szabad) throw new Error('A nézethez ' + pont + ' tudatpontot rendelnél, de csak ' + szabad + ' szabad (pont=<kevesebb>).');
  const { lenyomat, meret } = await fajlBlobTarolo(KOINO).ir(bajtok);
  const kod = { lenyomat, nev: kodNeve(nev) };
  const e = await nezetLetrehozasa(kornyezet, { cim: c, leiras, kod });
  await tudatpontRendezese(kornyezet, e.azonosito, pont, 'aktiv');
  return { kartya: e.azonosito, cim: c, kod: { ...kod, bajt: meret }, pont, nyilatkozat: ny };
}

/**
 * ⭐⭐ D126: egy nézet-kártya a képből — a kódja (a szöveg első fájl-blokkja — `nezetKodja`), hogy megvan-e a készüléken, és az
 * állása. ⭐⭐ D137 ②: az állás a könyvtárból és a jegyzékből (`kartyaAllasa` — be / újabb kód van rajta / ki), és a kártyáról itt
 * bekapcsolt modulok.
 */
async function nezetKartyaKepbol(e, jegyzek, konyvtar, { nyilatkozattal = false } = {}) {
  const blob = fajlBlobTarolo(KOINO);
  const f = await szovegFeloldasa(e.szoveg ?? null, (l) => blob.olvas(l));
  const kod = nezetKodja(f.szoveg);
  const megvan = kod ? await blob.van(kod.lenyomat) : false;
  const bajt = megvan ? await blob.meret(kod.lenyomat) : null;
  const a = kartyaAllasa({ jegyzek, konyvtar, koino: KOINO, kartya: e.azonosito, lenyomat: kod?.lenyomat ?? null });
  // ⭐⭐ D137 ③: a kód nyilatkozata (mit fog kérdezni) — egy kártyánál, ha a kód megvan (a listában nem: ott minden kódot olvasni kellene)
  let ny = null;
  if (nyilatkozattal && megvan) {
    const bajtok = await blob.olvas(kod.lenyomat);
    try { ny = bajtok ? { nyilatkozat: nyilatkozatKodbol(bajtok) } : null; } catch (h) { ny = { nyilatkozatHiba: h.message }; }
  }
  return { azonosito: e.azonosito, cim: e.cim, szerzo: e.szerzo, letrehozva: e.letrehozva ?? null, pont: e.osszesPont ?? 0,
    hozzajarulok: e.hozzajarulok?.size ?? 0, sajatPont: e.hozzajarulok?.get(szerzo)?.pont ?? 0, szovegHianyzik: f.hianyzik,
    kod: kod ? { ...kod, bajt } : null, megvan, allas: a.allas, modulok: a.modulok, ...(ny ?? {}) };
}

/**
 * ⭐⭐ D126 (NZ5): a koino nézet-kártyái — a képből (D14: amire senki nem tett pontot, az nincs), pont szerint, korlátosan
 * (`NEZET_LISTA_KORLAT` — 9. szabály), a bekapcsoltak elöl. Csak ennek a koinonak a kártyái (a polc — D137 3.).
 */
async function nezetKartyai() {
  const { allapot } = await kepetKeszit();
  const j = await nezetJegyzek().olvas();
  const k = await nezetKonyvtar().olvas();
  const lista = [...allapot.entitasok.values()].filter((e) => e.tipus === NEZET_TIPUS)
    .sort((a, b) => (b.osszesPont - a.osszesPont) || (a.azonosito < b.azonosito ? -1 : 1)).slice(0, NEZET_LISTA_KORLAT);
  const ki = [];
  for (const e of lista) ki.push(await nezetKartyaKepbol(e, j, k));
  const sorrend = { be: 0, ujabb: 1, ki: 2 };
  return ki.sort((a, b) => sorrend[a.allas] - sorrend[b.allas]);   // stabil: azon belül a pont szerinti sorrend marad
}

/** ⭐⭐ D126: egy nézet-kártya ebben a koinoban — különben megnevezett hiba. */
async function nezetKartyaja(kartyaAz) {
  const { allapot } = await kepetKeszit();
  const e = allapot.entitasok.get(typeof kartyaAz === 'string' ? kartyaAz : '');
  if (!e || e.tipus !== NEZET_TIPUS) {
    const h = new Error('Nincs ilyen nézet-kártya ebben a koinoban.');
    h.kod = 'NINCS';
    throw h;
  }
  return nezetKartyaKepbol(e, await nezetJegyzek().olvas(), await nezetKonyvtar().olvas(), { nyilatkozattal: true });
}

/** ⭐⭐ D126: a nézet kódja szövegként (a „Kód” fül, a `nezet kod` parancs) — ha megvan a készüléken. */
async function nezetKodSzovege(kartyaAz, n = null) {
  n ??= await nezetKartyaja(kartyaAz);
  if (!n.kod) {
    const h = new Error('Ennek a nézet-kártyának a szövegében nincs csatolt fájl — nincs kódja.');
    h.kod = 'NINCS-KOD';
    throw h;
  }
  const bajtok = await fajlBlobTarolo(KOINO).olvas(n.kod.lenyomat);
  if (!bajtok) {
    const h = new Error('A nézet kódja még nincs meg ezen a készüléken — a kártya vállalóitól jön (ha pontot teszel rá, vagy elkéred).');
    h.kod = 'NINCS-MEG';
    throw h;
  }
  return { n, szoveg: kodSzovege(bajtok) };
}

/** Egy megnevezett hiba (a lap a `kod`-ja szerint válaszol). */
function nezetHiba(szoveg, kod) {
  const h = new Error(szoveg);
  h.kod = kod;
  return h;
}

/**
 * ⭐⭐ D137 ②: a kód a KÖNYVTÁRBA — a fájl a lenyomata nevén, és a jegyzékben a cím és a forrás (ha már bent van, nem változik). Ha a
 * jegyzék nem fogadja (a korlát), az imént írt fájl is megy (ha nem volt bent). ⭐ D137 ③: a nyilatkozatával (nélküle megnevezett hiba).
 * @returns {Promise<string>} a modul (a kód lenyomata)
 */
async function modulKonyvtarba({ bajtok, cim, nev = null, forras }) {
  const nyilatkozat = nyilatkozatKodbol(bajtok);   // ⭐ D137 ③: nyilatkozat nélkül nem nézet — a fájl sem íródik
  const k = nezetKonyvtar();
  const { lenyomat, meret } = await k.fajlIr(bajtok);
  try {
    await k.modosit((r) => modulFelvetele(r, { modul: lenyomat, cim, nev, bajt: meret, forras, nyilatkozat }));
  } catch (hiba) {
    if (!(await k.olvas()).modulok[lenyomat]) await k.fajlTorol(lenyomat);
    throw hiba;
  }
  return lenyomat;
}

/**
 * ⭐⭐ D126 (NZ1) + ⭐⭐ D137 ②: A BEKAPCSOLÁS EGY KÁRTYÁRÓL ezen a készüléken — csak a meglévő kóddal, és ha a hívó megnevezi, csak ha
 * az a kártya MOSTANI kódja (amit az e-ember látott). ⭐ A kód MÁSOLATA a könyvtárba kerül (D137 2.: a kártya kódjának későbbi cseréje
 * nálad semmit nem változtat), és a modul ebben a koinoban bekapcsol. A parancs (`nezet be`) és a lap ugyanezt hívja. Helyi
 * feljegyzés, nem esemény.
 * @param {string} kartyaAz
 * @param {string|null} [lenyomat] - a kód lenyomata, amit az e-ember látott
 */
async function nezetBekapcsolasaKeszuleken(kartyaAz, lenyomat = null) {
  const n = await nezetKartyaja(kartyaAz);
  if (!n.kod) throw new Error('Ennek a nézet-kártyának a szövegében nincs csatolt fájl — nincs mit bekapcsolni.');
  if (lenyomat && lenyomat !== n.kod.lenyomat) {
    throw nezetHiba('A kártya kódja közben megváltozott (egy szerkesztési egyezmény új kódot hozott) — nézd meg újra, mielőtt bekapcsolod.', 'VALTOZOTT');
  }
  const bajtok = await fajlBlobTarolo(KOINO).olvas(n.kod.lenyomat);
  if (!bajtok) throw nezetHiba('A nézet kódja még nincs meg ezen a készüléken — előbb hozd el (a „Kód” fül), utána kapcsold be.', 'NINCS-MEG');
  const modul = await modulKonyvtarba({ bajtok, cim: n.cim, nev: n.kod.nev,
    forras: { fajta: 'kartya', koino: KOINO, kartya: n.azonosito, szerzo: n.szerzo } });
  await nezetJegyzek().modosit((j) => modulBekapcsolasa(j, { koino: KOINO, modul }));
  return nezetKartyaja(n.azonosito);
}

/** ⭐⭐ D137 ②: egy könyvtárban élő modul bekapcsolása ebben a koinoban (bármelyik koinoból jött, vagy egy fájlból). */
async function modulBekapcsolasaKeszuleken(modul) {
  const k = nezetKonyvtar();
  if (!(await k.olvas()).modulok[typeof modul === 'string' ? modul : '']) throw nezetHiba('Ez a nézet nincs a könyvtáradban.', 'NINCS');
  if (!(await k.fajlVan(modul))) throw nezetHiba('A nézet fájlja hiányzik a könyvtárból — töröld, és vedd fel újra.', 'NINCS-MEG');
  await nezetJegyzek().modosit((j) => modulBekapcsolasa(j, { koino: KOINO, modul }));
  return modulKepe(modul);
}

/**
 * ⭐⭐ D126 + D137 ②: a kikapcsolás ebben a koinoban — egy modulé, vagy egy kártyáé (a kártyáról itt bekapcsolt modulok és a kártya
 * mostani kódja). A könyvtárban marad (máshol bekapcsolva is maradhat).
 * @param {{kartya?: string|null, modul?: string|null}} b
 */
async function nezetKikapcsolasaKeszuleken({ kartya = null, modul = null } = {}) {
  let modulok;
  if (typeof modul === 'string' && modul) modulok = [modul];
  else if (typeof kartya === 'string' && kartya) {
    const k = await nezetKonyvtar().olvas();
    const j = await nezetJegyzek().olvas();
    modulok = Object.keys(j.koinok[KOINO]?.modulok ?? {}).filter((m) => {
      const f = k.modulok[m]?.forras;
      return f?.fajta === 'kartya' && f.kartya === kartya;
    });
    try { const n = await nezetKartyaja(kartya); if (n.kod) modulok.push(n.kod.lenyomat); } catch { /* már nincs a képben */ }
  } else throw new Error('Melyik nézetet kapcsoljam ki?');
  await nezetJegyzek().modosit((j) => modulKikapcsolasa(j, { koino: KOINO, modulok }));
  return { kartya, modul, modulok, allas: 'ki' };
}

/**
 * ⭐⭐ D137 ② (D137 2.): A SAJÁT NÉZET — egy HTML-fájl a könyvtárba (kártya nélkül; senki nem nézte át), és bekapcsolva ebben a
 * koinoban. A parancs (`nezet sajat`) és a lap („＋ Saját nézet fájlból…”) ugyanezt hívja. ⭐ D137 ③: a cím nélkül a nyilatkozat neve.
 * @param {{cim?: string|null, nev?: string|null, bajtok: Uint8Array}} b
 */
async function sajatNezetFelvetele({ cim = null, nev = null, bajtok }) {
  // ⛔ csak UTF-8 szöveg, ⭐ D137 ③ a nyilatkozatával (a név alapból a nyilatkozaté) — különben megnevezett hiba (`modulKonyvtarba`)
  const c = typeof cim === 'string' && cim.trim() ? cim.trim() : null;
  const modul = await modulKonyvtarba({ bajtok, cim: c, nev, forras: { fajta: 'fajl' } });
  await nezetJegyzek().modosit((j) => modulBekapcsolasa(j, { koino: KOINO, modul }));
  return modulKepe(modul);
}

/** ⭐⭐ D137 ②: egy modul törlése a könyvtárból — minden koinoban kikapcsol, a fájlja is megy. */
async function modulTorleseKeszuleken(modul) {
  const k = nezetKonyvtar();
  if (!(await k.olvas()).modulok[typeof modul === 'string' ? modul : '']) throw nezetHiba('Ez a nézet nincs a könyvtáradban.', 'NINCS');
  await nezetJegyzek().modosit((j) => modulMindenholKi(j, modul));
  await k.modosit((r) => modulTorlese(r, modul));
  await k.fajlTorol(modul);
  return { modul, torolve: true };
}

/**
 * ⭐⭐ D137 ②: a könyvtár képe — a modulok (a cím, a név, a méret, a forrás — `itteni`: ebben a koinoban lévő kártyáról jött), és hogy
 * ebben a koinoban be vannak-e kapcsolva (elöl), és hány koinoban.
 */
async function konyvtarKepe() {
  const k = await nezetKonyvtar().olvas();
  const j = await nezetJegyzek().olvas();
  return Object.entries(k.modulok).map(([modul, m]) => ({ modul, cim: m.cim, nev: m.nev, bajt: m.bajt, ido: m.ido, forras: m.forras,
    nyilatkozat: m.nyilatkozat,
    itteni: m.forras.fajta === 'kartya' && m.forras.koino === KOINO, be: bekapcsoltModul(j, KOINO, modul),
    koinokban: Object.values(j.koinok).filter((v) => v.modulok?.[modul]).length }))
    .sort((a, b) => (Number(b.be) - Number(a.be)) || (b.ido - a.ido));
}

/** ⭐⭐ D137 ②: egy modul a könyvtár képéből (null: nincs bent). */
async function modulKepe(modul) {
  return (await konyvtarKepe()).find((m) => m.modul === modul) ?? null;
}

/**
 * ⭐⭐ D135 + D137 ②: a nézetek képe a lapnak — a programmal jöttek, az alapértelmezett, a könyvtár, és a koino nézet-kártyái (a polc).
 */
async function nezetekKepe() {
  return { beepitett: BEEPITETT_NEZETEK, alap: alapNezet(await nezetJegyzek().olvas(), KOINO), konyvtar: await konyvtarKepe(),
    kartyak: await nezetKartyai() };
}

/**
 * ⭐⭐ D126 + D137 ②: A KERET TARTALMA egy bekapcsolt modulhoz (`nezetFelulet.js` — a CSP, az őr, a kliens és a kód) — a kód a
 * könyvtárból (ellenőrizve: a név a bizonyíték). Csak ha ebben a koinoban be van kapcsolva; különben megnevezett hiba (NINCS, KI,
 * NINCS-MEG).
 */
async function nezetKerete(modul) {
  const k = nezetKonyvtar();
  const m = (await k.olvas()).modulok[typeof modul === 'string' ? modul : ''];
  if (!m) throw nezetHiba('Ez a nézet nincs a könyvtáradban.', 'NINCS');
  if (!bekapcsoltModul(await nezetJegyzek().olvas(), KOINO, modul)) {
    throw nezetHiba('Ez a nézet nincs bekapcsolva ebben a koinoban ezen a készüléken.', 'KI');
  }
  const bajtok = await k.fajlOlvas(modul);
  if (!bajtok) throw nezetHiba('A nézet fájlja hiányzik a könyvtárból, vagy megváltozott — töröld, és vedd fel újra.', 'NINCS-MEG');
  // ⭐⭐ D137 ③: a keretbe a nyilatkozat VÁLTOZATA (egy régi modul a régi felületet kapja), és a lap is tudja, mit kérdezhet
  return { modul, kartya: m.forras.kartya ?? null, cim: m.cim, kod: { lenyomat: modul, nev: m.nev, bajt: m.bajt },
    felulet: m.nyilatkozat.felulet, kerdesek: m.nyilatkozat.kerdesek, srcdoc: nezetKeretTartalma(kodSzovege(bajtok), m.nyilatkozat.felulet) };
}

/**
 * ⭐⭐ D135 (3.): az ALAPÉRTELMEZETT NÉZET ebben a koinoban ezen a készüléken — a lap induláskor (és koino-váltáskor) ezt nyitja meg.
 * Egy kész beépített neve (`pakli`, `sikidom`) — ⭐ D137 5.: egy kártyáról jött nézet nem (megnevezve). A parancs (`nezet alap`) és a lap
 * ugyanezt hívja.
 * Helyi feljegyzés, nem esemény.
 * @param {string} nezet
 */
async function alapNezetBeallitasaKeszuleken(nezet) {
  await nezetJegyzek().modosit((j) => alapNezetBeallitasa(j, { koino: KOINO, nezet }));
  return { alap: alapNezet(await nezetJegyzek().olvas(), KOINO) };
}


/**
 * ⭐ D118/2, D119: a `koino` és a `koinoverzio` parancs további érvei — ⛔ D131: a `nyilt` szó megszűnt (minden koino
 * zárt — kimondott hibát ad), `profil=…`, a szabályok (`kulcs=egész`), a
 * `pont=N`, a `becenev=…` és a leírás (az első szabad szó).
 */
function koinoErvei(tobbi) {
  // ⛔ D131 (Csaba, 2026-11-28: „hadjuk el a nyitottat”): minden koino zárt — a régi szó nem hallgat el, hanem megmondja, miért nincs.
  if (tobbi.includes('nyilt')) throw new Error('D131: minden koino zárt — a „nyilt” szó megszűnt (Csaba, 2026-11-28: „hadjuk el a nyitottat”); a koino tartalmát csak tag kapja.');
  // ⭐ D93/5: profil=nev,telepules — a koino kötelező profil-mezői (a meghívás csak a profil lenyomatával érvényes).
  const profilErv = tobbi.find((x) => x.startsWith('profil='));
  const profil = profilErv ? profilErv.slice(7).split(',').map((m) => m.trim()).filter(Boolean) : [];
  const pontErv = tobbi.find((x) => /^pont=/.test(x));
  const becenevErv = tobbi.find((x) => x.startsWith('becenev='));
  // ⭐⭐ D118/2 (①b): a koino SZABÁLYAI a születésben — `kulcs=egész` (pl. tudatpontKeret=500 elfogadasiKuszob=66);
  // a küszöbök nevei az alapértékekhez kerülnek. Ami nincs megadva, az a mai érték.
  const szabalyok = {};
  for (const x of tobbi) {
    const m = /^([A-Za-z]+)=(-?\d+)$/.exec(x);
    if (!m || m[1] === 'pont') continue;
    if (m[1] in ALAP_SZABALYOK.alapKuszobok) (szabalyok.alapKuszobok ??= {})[m[1]] = Number(m[2]);
    else szabalyok[m[1]] = Number(m[2]);
  }
  const szabalyHiba = szabalyokAlakiHibaja(Object.keys(szabalyok).length ? szabalyok : undefined);
  if (szabalyHiba) throw new Error('A koino szabályai: ' + szabalyHiba);
  return { profil, szabalyok, pont: pontErv ? Number(pontErv.slice(5)) : KEZDO_PONT,
    becenev: becenevErv ? becenevErv.slice(8) : null,
    leiras: tobbi.find((x) => !/^[A-Za-z]+=/.test(x)) ?? null };
}

/**
 * ⭐⭐ D118/2: EGY ÚJ KOINO SZÜLETÉSE az új alakban — a koino-mezője üres, és a koino neve a születés lenyomata. A
 * születést egy ÜRES, ideiglenes tárban írjuk alá (a mappa neve csak az aláírás után derül ki — a lenyomat), aztán a saját
 * mappájába mentjük, ugyanazon a kapun. Ugyanaz a művelet (`koinoLetrehozasa`), csak a koino-mezője üres.
 * @returns {Promise<Object>} a születés eseménye (`azonosito` = a koino neve)
 */
async function ujKoinoSzuletese(nev, leiras, beallitas, osSzuletesek = [], lancVeg = null, kitoltes = [], lancEleje = null) {
  const ideiglenes = await mkdtemp(join(tmpdir(), 'koino-szuletes-'));
  try {
    const ures = await esemenyTarNyitasa('uj', ideiglenes);
    // ⭐ D118 (②a): a gyermek születését a kapu csak a szülőével ellenőrizheti — a lánc a gyökértől előre megy.
    for (const e of osSzuletesek) await esemenyMentese(ures, e);
    // ⭐⭐ D118 (②a, 4.5): a gyermek születése a létrehozó SZÜLŐBELI láncát folytatja (a vágás előtti utolsó eseménye után)
    // — a lánca a vágásig közös. ⛔ Új lánc (1-es sorszám) a szülőbeli 1-essel ütközne, amint a múltja a gyermekbe ér
    // (elágazás — a saját becsületes láncát vádolná).
    if (lancVeg) {
      // ⭐⭐ D128: a lánc vége csak a készülék tanúsítványával megy át a kapun — azt a lánc első eseménye hozza.
      if (lancEleje && lancEleje.azonosito !== lancVeg.azonosito) {
        const me = await esemenyMentese(ures, lancEleje);
        if (!me.mentve) throw new Error('A szülőbeli láncod eleje nem olvasható be: ' + me.ok);
      }
      const mv = await esemenyMentese(ures, lancVeg);
      if (!mv.mentve) throw new Error('A szülőbeli láncod vége nem olvasható be: ' + mv.ok);
    }
    // ⭐⭐ D123 (PR1): minden új születés a futó program MAGJÁT nevezi meg (a gyökéré is — a számítás ott is a magé).
    const mag = (await sajatMag(PROGRAM_GYOKER)).hivatkozas;
    const szuletes = await koinoLetrehozasa({ koino: '', kulcspar, szerzo, tar: ures }, nev, leiras, undefined, { ...beallitas, mag });
    const cel = await koinoTaraEgyszer(szuletes.azonosito);
    for (const e of osSzuletesek) {
      const mo = await esemenyMentese(cel, e);
      if (!mo.mentve) throw new Error('A szülő születés-lánca nem menthető: ' + mo.ok);
    }
    const m = await esemenyMentese(cel, szuletes);
    if (!m.mentve) throw new Error('A koino születése nem menthető: ' + m.ok);
    // ⭐⭐ D118 (④b): a létrehozó hozott múltja a gyermek kapuján (a koino-szabály szerint).
    if (kitoltes.length) await beolvasztas(cel, kitoltes, szuletes.azonosito);
    return szuletes;
  } finally {
    await rm(ideiglenes, { recursive: true, force: true });
  }
}

/**
 * ⭐⭐ D118 (④b): A BEKAPCSOLÓDÓ HOZOTT MÚLTJA (a létrehozóé és a bekapcsolódóé — egy szabály): a láncom a lánc-pontomig, és a hozott
 * szeleteim (amin a lánc-pontig pozitív pontom van, az elhagyottak nélkül) múltja a szülő tárából — ez az első kitöltés (a
 * terhe a vállalásommal arányos); és a KZ3: a hozott pontjaim összege a gyermek keretébe kell férjen.
 * @param {Object} ptar - a szülő tára
 * @param {string} P - a szülő neve
 * @param {Array<Object>} lancom - a láncom a szülő tárában (sorszám szerint)
 * @param {Object|null} c - a lánc-pontom (a vágás előtti utolsó eseményem) — ⭐ D132 (KV1 (A)): null, ha a vágás előtt nincs
 *   eseményem a szülőben (akkor a láncomból semmi nem jön)
 * @param {Array<string>} elhagy - amit elhagyok (KZ3 (A))
 * @param {number} keret - a gyermek tudatpont-kerete
 */
async function hozottMult(ptar, P, lancom, c, elhagy, keret) {
  const { pontjaim, hozott, hozottOsszeg } = hozottPontjaim(lancom, c, elhagy);
  if (hozottOsszeg > keret) {
    throw new Error('A hozott pontjaid (' + hozottOsszeg + ') nem férnek a gyermek keretébe (' + keret + ') — hagyj el'
      + ' néhányat: elhagy=<az>,… (KZ3)\n  a pontjaid: ' + hozott.map(([az, p]) => rovidAzonosito(az) + '=' + p).join(' '));
  }
  const vitt = await elsoKitoltes(ptar, P, lancom, c, hozott.map(([az]) => az));
  return { pontjaim, hozott, hozottOsszeg, vitt };
}

/**
 * Az ELSŐ KITÖLTÉS (a létrehozóé és a bekapcsolódóé — egy szabály): a láncom a lánc-pontig, és a hozott entitások szeleteinek múltja
 * a szülő tárából (a gyermek kapuja — a koino-szabály — a születés utánit úgyis kiszűri).
 * @returns {Promise<Array<Object>>}
 */
async function elsoKitoltes(ptar, P, lancom, c, entitasok) {
  const vitt = [];
  const lattuk = new Set();
  const tegyel = (e) => { if (e && !lattuk.has(e.azonosito)) { lattuk.add(e.azonosito); vitt.push(e); } };
  for (const e of lancom) if (c && e.sorszam <= c.sorszam) tegyel(e);
  for (const az of entitasok) for (const e of await egyeztetettEsemenyek(ptar, P, vonalKulcsa(az))) tegyel(e);
  return vitt;
}

/** ⭐⭐ D132 (KV2 (A)): a MOSTANI pontjaim — a láncom végéig (nem a lánc-pontig): entitásonként az utolsó pontom és a szerepe. */
function mostaniPontjaim(lancom) {
  const m = new Map();
  for (const e of lancom) {
    if (e.tipus === 'TudatpontRendezes' && Number.isSafeInteger(e.adat?.pont)) {
      m.set(e.adat.entitas, { pont: e.adat.pont, szerep: e.adat.szerep === 'passziv' ? 'passziv' : 'aktiv' });
    }
  }
  return m;
}

/**
 * ⭐⭐ D132 (KV2 (A) — Csaba: „az elágazást, e-emberek belépésekkor kéne kezelni, e-emberenként”): A BEKAPCSOLÓDÓ KIOSZTÁSA — a
 * MOSTANI pontjaim, de csak a gyermek születése előtti entitásokon (amelyiknek a létrehozása a gyermekhez tartozik — a
 * koino-szabály, a nagyszülőé is); a születés utániak a szülőé. A szavazataim és a gondolataim a születésig jönnek (a lánc-pont).
 * @returns {Promise<{szuleteskori: Map<string, number>, mostani: Map<string, {pont: number, szerep: string}>}>}
 */
async function bekapcsolodoKiosztasa(lancom, c, K, ksz) {
  const szuleteskori = hozottPontjaim(lancom, c, []).pontjaim;   // a lánc-pontig — ezt számolja a mag
  const nezetK = await koinoNezete(tar, K, new Map([[K, ksz]]));
  const mostani = new Map();
  for (const [az, x] of mostaniPontjaim(lancom)) {
    if (!(x.pont > 0)) continue;
    // a születéskori pont csak születés előtti entitáson lehet; a többinél a létrehozása dönt
    let jo = szuleteskori.has(az);
    if (!jo) {
      const e = (await tar.esemeny(az)) ?? (await atmeneti.esemeny?.(az)) ?? null;
      jo = !!e && nezetK.tartozik(e);
    }
    if (jo) mostani.set(az, x);
  }
  return { szuleteskori, mostani };
}

/** ⭐ D118 (④b, ⑥): a hozott pontjaim — a lánc-pontig (`c`) entitásonként az utolsó pontom; a pozitívak, az elhagyottak nélkül. */
function hozottPontjaim(lancom, c, elhagy) {
  const pontjaim = new Map();
  for (const e of c ? lancom : []) {   // ⭐ D132: lánc-pont nélkül nincs hozott pont
    if (e.sorszam > c.sorszam) break;
    if (e.tipus === 'TudatpontRendezes' && Number.isSafeInteger(e.adat?.pont)) pontjaim.set(e.adat.entitas, e.adat.pont);
  }
  const hozott = [...pontjaim].filter(([az, p]) => p > 0 && !elhagy.includes(az));
  return { pontjaim, hozott, hozottOsszeg: hozott.reduce((s, [, p]) => s + p, 0) };
}

/**
 * ⭐⭐ D132 (KV8 (A)): a gyermek kötelező profil-mezői közül azok, amiket a szülő NEM kér — ha van ilyen, a bekapcsolódó
 * szülőbeli tanúsítása nem fedi, és a gyermekben egy tagnak tanúsítania kell (egy meghívással a bekapcsolódására).
 * @returns {Array<string>}
 */
function hianyzoProfilMezok(gyermekSzuletes, szuloSzuletes) {
  const k = Array.isArray(gyermekSzuletes?.adat?.profil) ? gyermekSzuletes.adat.profil : [];
  const p = Array.isArray(szuloSzuletes?.adat?.profil) ? szuloSzuletes.adat.profil : [];
  return k.filter((m) => !p.includes(m));
}

/**
 * ⭐⭐ D118 (④b, ⑥), D127: A BEKAPCSOLÓDÁS ELŐKÉSZÍTÉSE — a szülő a mostani koino (`KOINO`), a gyermek a neve vagy egy becenév. Semmit nem
 * ír: a parancs (`bekapcsolodas`), a felület előnézete és a végrehajtás ugyanezt hívja. Ha nem lehet, kivételt dob, a kimondott
 * okkal (a gyermek nincs meg; nem ennek a gyermeke; a létrehozója vagy; már bekapcsolódtál; ⛔ ⑤b: a gyermekben már nem
 * bekapcsolódóként élsz; nem vagy (bizonyíthatóan) a szülő tagja). ⭐⭐ D132 (KV1 (A)): a szülő MINDEN tagja bekapcsolódhat — aki a
 * vágás után lépett be (a vágás előtt nincs eseménye), az lánc-pont nélkül (`c: null`: a gyermekbeli lánca elölről indul). ⭐ Az `elonezet` nem dob a KZ3 miatt (a felület
 * így mutatja, mennyit kell elhagyni) — a végrehajtás igen (`hozottMult`).
 * @param {string} cel
 * @param {Array<string>} [elhagyToredekek] - a gyermekbe NEM hozott entitások (azonosító vagy az eleje — KZ3)
 * @param {{elonezet?: boolean}} [b]
 */
async function bekapcsolodasElokeszitese(cel, elhagyToredekek = [], { elonezet = false, allapot = null } = {}) {
  if (!cel) throw new Error('Melyik gyermekbe? node koino.js bekapcsolodas <a gyermek neve vagy becenéve> [elhagy=<az>,…] [fájl]');
  const K = azonositoAlaku(cel) ? cel : await koinoBecenevFeloldasa(cel);
  if (!azonositoAlaku(K) || K === KOINO) throw new Error('A gyermek egy új alakú koino neve vagy becenéve: ' + cel);
  // ⭐⭐ D119 (①a): a gyermek születése a tárából — vagy, ha a tára még nincs ezen a készüléken, a koino-verzió kártyájából
  // (a szülőben); a tárát a bekapcsolódás nyitja meg (`gyermekMegnyitasa`), az előnézet nem.
  const ktar = (await ismertKoinok(alapHely())).includes(K) ? await koinoTaraEgyszer(K) : null;
  const ksz = (ktar ? await ktar.esemeny(K) : null) ?? (await gyermekKartyai(allapot)).get(K)?.szuletes ?? null;
  if (!ksz || !koinoSzuleteseE(ksz, K)) {
    throw new Error('A gyermek (' + rovidAzonosito(K) + ') születése nincs meg ezen a készüléken — sem a tárában, sem egy'
      + ' koino-verzió kártyán (a szülő cseréje hozza; vagy csatlakozz hozzá más becenévvel: KOINO_AZONOSITO=<becenév>'
      + ' node koino.js csatlakoz <név> — és cserélj, vagy hozd be).');
  }
  if (ksz.adat?.szulo !== KOINO) throw new Error('A(z) ' + rovidAzonosito(K) + ' nem ennek a koinonak a gyermeke.');
  if (ksz.szerzo === szerzo) throw new Error('A gyermek létrehozója vagy: a születéseddel már bekapcsolódtál.');
  const gyermekbeliLancom = ktar ? (await sajatLancEsemenyei(ktar, KESZULEK)).filter((e) => esemenyKoinoja(e) === K) : [];
  if (gyermekbeliLancom.some((e) => e.tipus === 'Bekapcsolodas')) throw new Error('Már bekapcsolódtál ebbe a gyermekbe.');
  // ⛔ D118 (⑤b): a bekapcsolódás a gyermekbeli láncom ELSŐ eseménye (4.5) — aki ott már nem bekapcsolódóként él (meghívással), az
  // nem bekapcsolódhat: a két lánc elágazna. ⚠️ Mielőtt bármi íródna, kimondjuk.
  if (gyermekbeliLancom.length) {
    throw new Error('A gyermekben már van saját láncod (nem bekapcsolódóként léptél be: ' + gyermekbeliLancom.length
      + ' eseményed) — a bekapcsolódás a gyermekbeli láncod első eseménye lenne, ezért bekapcsolódni már nem lehet.');
  }
  const vagas = ksz.ido;
  // ----- a lánc-pontom: a vágás előtti utolsó eseményem (a szülő tárában) — ⭐ D132: ha nincs, null (elölről indulok) -----
  const lancom = await sajatLancEsemenyei(tar, KESZULEK);
  let c = null;
  for (const e of lancom) { if (!(Number.isSafeInteger(e.ido) && e.ido <= vagas)) break; c = e; }
  // ----- a tagságom a szülőben (⭐ D132: bármikori — nem csak a vágáskori) -----
  const horgony = await sajatHorgonyom();
  const pszul = await koinoSzuletese();
  const bizonyitek = horgony && pszul
    ? szuloTagsagaEpitese([pszul, ...await tagsagiEsemenyekGyujtese(tar, KOINO, horgony)], KOINO, horgony) : null;
  if (!bizonyitek) throw new Error('Bekapcsolódni a szülő tagja tud — a tagságod itt nem bizonyítható (tagsag).');
  // ----- ⭐⭐ D132 (KV2 (A)): a hozott kiosztás — a MOSTANI pontjaim a születés előtti entitásokon -----
  const { szuleteskori, mostani } = await bekapcsolodoKiosztasa(lancom, c, K, ksz);
  const sajatPontok = new Set([...szuleteskori.keys(), ...mostani.keys()]);
  // ⭐⭐ D119 (A): a koino-verzió kártyáira tett pontom a szülőben marad — magától elhagyva (a bekapcsolódás `elhagy`-ában)
  const kartyak = await koinoVerzioKartyak(tar, sajatPontok);
  const elhagy = [...new Set([...elhagyToredekek.map((x) => feloldas(x, sajatPontok)), ...kartyak])];
  const keret = koinoSzabalyai(ksz).tudatpontKeret;
  const pontjaim = new Map([...mostani].map(([az, x]) => [az, x.pont]));
  const hozott = [...mostani].filter(([az]) => !elhagy.includes(az)).map(([az, x]) => [az, x.pont]);
  const hozottOsszeg = hozott.reduce((s, [, p]) => s + p, 0);
  // ⭐ Ahol a mostani pont a születéskoritól eltér: a születéskorit a bekapcsolódás elhagyja (a mag nem számolja), a mostanit a
  // program utána a gyermekben pontrendezéssel állítja be (`ujraRendezes` — csak növel a születéskori alaphoz képest, tehát a
  // köztes összeg sem lépheti át a végsőt, ami a keretbe fér).
  const valtozott = [...szuleteskori].filter(([az, p]) => p > 0 && !elhagy.includes(az) && (mostani.get(az)?.pont ?? 0) !== p)
    .map(([az]) => az);
  const ujraRendezes = [...mostani].filter(([az, x]) => !elhagy.includes(az) && (szuleteskori.get(az) ?? 0) !== x.pont);
  if (!elonezet && hozottOsszeg > keret) {
    throw new Error('A hozott pontjaid (' + hozottOsszeg + ') nem férnek a gyermek keretébe (' + keret + ') — hagyj el'
      + ' néhányat: elhagy=<az>,… (KZ3)\n  a pontjaid: ' + hozott.map(([az, p]) => rovidAzonosito(az) + '=' + p).join(' '));
  }
  const vitt = elonezet ? [] : await elsoKitoltes(tar, KOINO, lancom, c, hozott.map(([az]) => az));
  return { K, ktar, ksz, vagas, c, horgony, bizonyitek, elhagy, kartyak, keret, hianyzoMezok: hianyzoProfilMezok(ksz, pszul),
    pontjaim, hozott, hozottOsszeg, vitt, valtozott, ujraRendezes };
}

/**
 * ⭐⭐ D127 (a bekapcsolódás: a szülőben megmaradsz): A BEKAPCSOLÓDÁS — az első kitöltés (a láncom a lánc-pontig és a hozott
 * szeleteim múltja, a gyermek kapuján), a bekapcsolódás a gyermekben, és (ha kérik) a kézi út fájlja. ⭐ A szülőben NEM írunk
 * semmit (KÖ4 (A)): itt a teljes súlyommal megmaradok, és tovább dolgozhatok — a két koino párhuzamos. A parancs és a felület
 * ugyanezt hívja.
 * @param {string} cel
 * @param {Array<string>} [elhagyToredekek]
 * @param {string|null} [fajl]
 */
async function bekapcsolodasVegrehajtasa(cel, elhagyToredekek = [], fajl = null) {
  const k0 = await bekapcsolodasElokeszitese(cel, elhagyToredekek);
  // ----- 0. ⭐ D119 (①a): a gyermek tára — ha még nincs, a kártyából (a születések lánca és a gyermek születése) -----
  const k = { ...k0, ktar: await gyermekMegnyitasa(k0.K, k0.ksz) };
  // ----- 1. az első kitöltés — a gyermek kapuján (a koino-szabály szerint) -----
  const be = await beolvasztas(k.ktar, k.vitt, k.K);
  // ----- 2. a bekapcsolódás a gyermekben — a láncom vége ott most a lánc-pontom -----
  const veg = await lancVege(k.ktar, KESZULEK);
  if (veg.elozo !== (k.c?.azonosito ?? null)) {
    throw new Error('A gyermek tárában a láncom vége nem a lánc-pontom (' + (k.c ? rovidAzonosito(k.c.azonosito) : 'az eleje')
      + ') — a bekapcsolódás nem folytatható (próbáld újra).');
  }
  const kornyezetK = { koino: k.K, kulcspar, szerzo, tar: k.ktar, darabTar: fajlBlobTarolo(k.K), lancTarolo: lancTarolo(k.K) };
  // ⭐⭐ D132 (KV8 (A)): a szülő kötelező profil-mezői a bekapcsolódásba — ha a gyermek is ezeket (vagy kevesebbet) kér, a szülőbeli
  // tanúsításom fedi; ha többet, a gyermekben egy tag tanúsítása kell (a kapu a szülő születésével nézi, hogy nem mondok többet).
  const szuloMezok = Array.isArray((await koinoSzuletese())?.adat?.profil) ? (await koinoSzuletese()).adat.profil : [];
  // ⭐⭐ D132 (KV2 (A)): ahol a mostani pont a születéskoritól eltér, az is elhagyva (a mostanit lent a pontrendezés hozza)
  const elhagyott = [...new Set([...k.elhagy, ...k.valtozott])];
  const bek = await bekapcsolodas(kornyezetK, { szulo: KOINO,
    lanc: k.c ? { sorszam: k.c.sorszam, azonosito: k.c.azonosito } : null, szuloTagsag: k.bizonyitek, ...(elhagyott.length ? { elhagy: elhagyott } : {}),
    ...(szuloMezok.length ? { szuloProfil: [...szuloMezok] } : {}) });
  // ----- 2b. ⭐⭐ D132 (KV2 (A)): a mostani pontjaim a gyermekben — közönséges pontrendezés (mintha kézzel tenném) -----
  for (const [az, x] of k.ujraRendezes) await tudatpontRendezese(kornyezetK, az, x.pont, x.szerep);
  // ----- 3. a kézi út: a gyermek születés-lánca, a kitöltés és a bekapcsolódás fájlba -----
  if (fajl) {
    const szuletesek = [...(await szuletesLanc(k.ktar, k.K)).lanc].reverse();
    await writeFile(fajl, [...szuletesek, ...k.vitt, bek].map((e) => JSON.stringify(e)).join('\n') + '\n', 'utf8');
  }
  return { ...k, be, bek };
}

/**
 * ⭐ D118 (⑥), D127: A BEKAPCSOLÓDÁS ELŐNÉZETE a felületnek — a mostani koino ismert gyermekei (ezen a készüléken), mindegyiknél:
 * bekapcsolódhatok-e (és ha nem, miért — az előkészítés kimondott oka), a gyermek kerete, a hozott pontjaim (entitásonként, a
 * címmel) és az összegük. Semmit nem ír. ⚠️ Csak amit a készülék ismer (a gyermek születése a cserén vagy fájlban jön).
 */
async function bekapcsolodasElonezete() {
  const { allapot } = await kepetKeszit();
  // ⭐⭐ D119 (①a): a gyermekek a koino-verzió kártyákból (a szülőben) — és a készüléken ismert tárakból (a D119 előtt
  // születettek, és amihez kártya nélkül csatlakoztunk)
  const kartyak = await gyermekKartyai(allapot);
  const jeloltek = new Map([...kartyak].map(([k, x]) => [k, x.szuletes]));
  for (const k of await ismertKoinok(alapHely())) {
    if (k === KOINO || !azonositoAlaku(k) || jeloltek.has(k)) continue;
    const ksz = (await (await koinoTaraEgyszer(k)).esemeny(k)) ?? null;
    if (ksz && koinoSzuleteseE(ksz, k) && ksz.adat?.szulo === KOINO) jeloltek.set(k, ksz);
  }
  const gyermekek = [];
  for (const [k, ksz] of jeloltek) {
    let elo = null;
    let ok = null;
    try { elo = await bekapcsolodasElokeszitese(k, [], { elonezet: true, allapot }); } catch (hiba) { ok = hiba.message; }
    // ⭐ D119 (A): a koino-verzió kártyáira tett pontom nem bekapcsolódik — külön mondjuk ki (a szülőben marad), nem választható
    const pontok = elo ? [...elo.pontjaim].filter(([az, p]) => p > 0 && !elo.kartyak.has(az))
      .map(([az, p]) => ({ azonosito: az, pont: p, cim: allapot.entitasok.get(az)?.cim ?? null })) : [];
    const kartyaPontok = elo ? [...elo.pontjaim].filter(([az, p]) => p > 0 && elo.kartyak.has(az))
      .map(([az, p]) => ({ azonosito: az, pont: p, cim: allapot.entitasok.get(az)?.cim ?? null })) : [];
    gyermekek.push({ azonosito: k, nev: ksz.adat?.nev ?? null, letrehozva: ksz.ido, keret: koinoSzabalyai(ksz).tudatpontKeret,
      kartya: kartyak.get(k)?.kartya ?? null, program: szovegHivatkozasE(ksz.adat?.program) ? ksz.adat.program : null,
      lehet: !!elo, ok, lancPont: elo?.c?.sorszam ?? null, hozottOsszeg: elo?.hozottOsszeg ?? 0, pontok, kartyaPontok,
      // ⭐ D132 (KV8): ha nem üres, a bekapcsolódás után egy gyermekbeli tagnak tanúsítania kell (a lap előre kimondja)
      hianyzoMezok: hianyzoProfilMezok(ksz, await koinoSzuletese()) });
  }
  gyermekek.sort((a, b) => (b.letrehozva ?? 0) - (a.letrehozva ?? 0));
  return { koino: KOINO, gyermekek, csakAmitIsmerunk: true };
}

/**
 * ⭐⭐ D118 (②a): EGY GYERMEK SZÜLETÉSÉNEK ELŐKÉSZÍTÉSE ezen a készüléken — a szülő a neve vagy egy becenév. KZ2: a
 * létrehozó a szülő (bizonyítható) tagja — a tagsági lánca a szülő tárából (`szuloTagsagaEpitese`); D118/5: zárt szülőnek
 * csak zárt gyermeke; ⭐ a szabályok a szülőéi, amit a hívó nem változtat (a bekapcsolódás jellemzően egy szabályért születik).
 * @returns {Promise<{szulo: string, szuloSzuletes: Object, szuloTagsag: Object, szabalyok: Object, zart: boolean,
 *   osSzuletesek: Array<Object>}>} az `osSzuletesek` a szülő lánca a gyökértől
 */
async function gyermekSzuletesElokeszitese(szuloErv, { szabalyok }) {
  const P = azonositoAlaku(szuloErv) ? szuloErv : await koinoBecenevFeloldasa(szuloErv);
  if (!azonositoAlaku(P)) {
    throw new Error('A szülő egy új alakú koino neve (vagy a becenevéje) lehet: ' + szuloErv);
  }
  const ptar = await esemenyTarNyitasa(P);
  const pszuletes = (await ptar.esemeny(P)) ?? null;
  if (!pszuletes || !koinoSzuleteseE(pszuletes, P)) {
    throw new Error('A szülő (' + rovidAzonosito(P) + ') születése nincs meg ezen a készüléken — előbb csatlakozz hozzá.');
  }
  // ⭐⭐ D128: a horgony az azonosságé (bármelyik készülékem írhatta) — a legkorábbi idő szerint.
  const lanc = (await azonossagEsemenyei(ptar, szerzo)).filter((e) => esemenyKoinoja(e) === P)
    .sort((a, b) => (a.ido - b.ido) || (a.azonosito < b.azonosito ? -1 : 1));
  const horgony = lanc.find((e) => e.tipus === 'Belepes')?.azonosito
    ?? lanc.find((e) => e.tipus === 'Bekapcsolodas')?.azonosito   // ⭐ ④a: a szülőbe bekapcsolódtam
    ?? (pszuletes.szerzo === szerzo ? P : null);
  const szuloTagsag = horgony
    ? szuloTagsagaEpitese([pszuletes, ...await tagsagiEsemenyekGyujtese(ptar, P, horgony)], P, horgony) : null;
  if (!szuloTagsag) {
    throw new Error('Gyermeket a szülő tagja hozhat létre (KZ2) — a tagságod a szülőben ezen a készüléken nem'
      + ' bizonyítható (tagsag, belep, meghiv).');
  }
  // ⛔ D131: minden koino zárt — a gyermek is (a D118/5 — a zártság öröklődik — ezzel tárgytalan; a mag őre marad).
  const sz = koinoSzabalyai(pszuletes);
  const egyesitett = { ...sz, ...szabalyok, alapKuszobok: { ...sz.alapKuszobok, ...(szabalyok.alapKuszobok ?? {}) } };
  const { lanc: osok, teljes } = await szuletesLanc(ptar, P);
  if (!teljes) throw new Error('A szülő születés-lánca nincs meg teljesen ezen a készüléken.');
  // ⭐ a létrehozó lánca a szülő tárában — a vége (a gyermek születése ezt folytatja: a lánc-pontja)
  const sajatLanc = await sajatLancEsemenyei(ptar, KESZULEK);
  const lancVeg = sajatLanc.at(-1) ?? null;
  // ⭐⭐ ④b: a létrehozó is a születésével bekapcsolódik — a hozott múltja (az első kitöltés) és a KZ3 (a gyermek kerete)
  // ⭐⭐ D119 (A): a koino-verzió kártyáira tett pontja a szülőben marad — a születés `elhagy`-ában (a számítás ebből tudja)
  const elhagy = lancVeg ? [...await koinoVerzioKartyak(ptar, hozottPontjaim(sajatLanc, lancVeg, []).pontjaim.keys())] : [];
  const mult = lancVeg ? await hozottMult(ptar, P, sajatLanc, lancVeg, elhagy, teljesSzabalyok(egyesitett).tudatpontKeret)
    : { vitt: [], hozottOsszeg: 0 };
  return { szulo: P, szuloSzuletes: pszuletes, szuloTagsag, szabalyok: egyesitett, zart: true,
    osSzuletesek: [...osok].reverse(), lancVeg, kitoltes: mult.vitt, hozottOsszeg: mult.hozottOsszeg, elhagy,
    // ⭐⭐ D128: a láncom első eseménye — a készülékem tanúsítványát hozza (a születés ideiglenes tárában kell).
    lancEleje: sajatLanc.find((e) => e.tanusitvany) ?? null };
}

/** ⭐ D118/2 (①b): a koino szabályai egy sorban (`kulcs=érték`, a küszöbök is). */
function szabalyokSzovege(sz) {
  const { alapKuszobok, kezikonyv, ...tobbi } = sz;
  // ⭐⭐ D129: a kézikönyv szabálya egy objektum (a saját alap-küszöbeivel) — ⛔ eddig „kezikonyv=[object Object]”-et írt ki
  const kk = kezikonyv ? ['kezikonyv=van (a küszöbei: ' + Object.entries(kezikonyv.alapKuszobok ?? {}).map(([k, v]) => k + '=' + v)
    .join(' ') + ')'] : [];
  return [...Object.entries(tobbi).map(([k, v]) => k + '=' + v), ...kk,
    ...Object.entries(alapKuszobok ?? {}).map(([k, v]) => k + '=' + v)].join(' ');
}

/**
 * ⭐ D118/2: melyik (lenyomat-nevű) koinoé egy behozandó fájl — ha EGYÉRTELMŰ: minden esemény koinoja ugyanaz (a
 * születésé a saját lenyomata). Ha nincs benne lenyomat-nevű koino, vagy több is van: null.
 */
function behozandoKoinoja(szoveg) {
  const koinok = new Set();
  const szulok = new Map();   // ⭐ D118 (②a): születés → a szülője (a lánc ős-születései más koino-nevűek)
  for (const sor of String(szoveg).split('\n')) {
    if (!sor.trim()) continue;
    let e;
    try { e = JSON.parse(sor); } catch { continue; }
    if (!e || typeof e !== 'object' || typeof e.tipus !== 'string' || typeof e.koino !== 'string') continue;
    const k = esemenyKoinoja(e);
    if (azonositoAlaku(k)) koinok.add(k);
    if (e.tipus === 'KoinoLetrehozas' && e.koino === '' && azonositoAlaku(e.azonosito)) szulok.set(e.azonosito, e.adat?.szulo ?? null);
  }
  if (koinok.size === 1) return [...koinok][0];
  // ⭐ D118 (②a): egy születés-lánc a fájlban — a koino a lánc legfiatalabbja (akit senki nem nevez szülőnek), ha minden
  // más koino-név az ő ősei közt van.
  const szuloNevek = new Set([...szulok.values()].filter(Boolean));
  const fiatalok = [...koinok].filter((k) => szulok.has(k) && !szuloNevek.has(k));
  if (fiatalok.length !== 1) return null;
  const osok = new Set();
  for (let k = fiatalok[0]; k && !osok.has(k); k = szulok.get(k) ?? null) osok.add(k);
  return [...koinok].every((k) => osok.has(k)) ? fiatalok[0] : null;
}
// ⭐⭐ B/2 (D75): AZ ÁTMENETI TÁR — amit csak láttam (a `hozd` válasza): eldobható, a legrégebben megnézett megy.
const atmeneti = await atmenetiTarNyitasa(KOINO, join(alapHely(), KOINO));
// ⭐ D118 (⑤a): a koino őseinek nevei (a születések láncából — a kereső-réteg ellenőrzéseihez); frissül, ahogy a lánc megjön.
let koinoOseiEmlek = new Set();
async function koinoOsei() {
  if (!azonositoAlaku(KOINO)) return koinoOseiEmlek;
  const { lanc } = await koinoNezete(tar, KOINO);
  koinoOseiEmlek = new Set(lanc.slice(1).map((e) => e.azonosito));
  return koinoOseiEmlek;
}
await koinoOsei().catch(() => null);
// ⭐⭐ D107 L1 (a kereső-réteg ③): A KERESŐ-TÁR — a régióm bejegyzései; puha állapot, a koino állapotába NEM számít
// (a csomagok pont-eseményei más gondolatokról szólnak — `keresoTar.js`).
// ⭐ ④b (K3): a tagság-ellenőrző a tagsági kérdező (lent) — a nem tudott szerző a függő tagság-kérdések közé is felkerül, és a
// következő csere tagsági köre elhozza a csomagját (D95/2).
const keresoTar = await keresoTarNyitasa(KOINO, join(alapHely(), KOINO), { tagE: (sz) => tagsagKerdes.tagE(sz),
  // ⭐ D118 (⑤a): a hozott entitás bejegyzése az ős eseményeit hordozza (a születését, a bekapcsolódók pontjait)
  osok: () => koinoOseiEmlek });

/**
 * ⭐ Az ÁTMENETI tár mint cél (a `hozd`, a függő szelet-kérelem): ami a TARTÓS táramban már megvan (pl. a szelettel jött
 * tagsági kísérő — a koino születése, egy lánc), azt nem mentjük oda még egyszer. Ugyanaz a három művelet, amit az
 * `esemenyMentese` kér (`esemeny`, `sorszamSzerint`, `hozzafuz`) — a „megvan-e?” mindkét tárból.
 */
const atmenetiCel = {
  esemeny: async (az) => (await tar.esemeny(az)) ?? atmeneti.esemeny(az),
  sorszamSzerint: (sz, n) => atmeneti.sorszamSzerint(sz, n),
  // ⭐⭐ D128: a tanúsítvány bármelyik tárból (a tartós tárban a lánc első eseménye már ott lehet).
  tanusitvany: async (k) => (await tar.tanusitvany(k)) ?? atmeneti.tanusitvany(k),
  tanusitvanyFelvetele: (t) => atmeneti.tanusitvanyFelvetele(t),
  hozzafuz: (e) => atmeneti.hozzafuz(e)
};

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ③ — a régióim és a saját bejegyzéseim
// ===================================

/**
 * ⭐ A kereső-régióim: a mélység a nálam lévő bejegyzések helyéből (a gyökér-darab mintája — `keresoMelysegBecslese`), a
 * régiók a tábla-aláíróm helyén, a mélység ±1 szintjén (`keresoReteg.js`). ⏸️ K10: egy új készülék mélysége így 0 — a
 * kereső-átvizsgálás 12. szakasza (Csabáé).
 */
async function keresoRegioim() {
  const alairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
  const cel = Number(process.env.KOINO_KERESO_REGIO_CEL) > 0 ? Number(process.env.KOINO_KERESO_REGIO_CEL) : undefined;
  const { melyseg: sajat, becsles } = keresoMelysegBecslese(keresoTar.helyek(), keszulekKeresoHelye(alairo), cel);
  // ⭐⭐ D110: a társaktól tanult mélység — csak mélyebbre (a friss társak mediánja − 1).
  const tanult = await tanultMelysegem('k');
  const melyseg = ervenyesMelyseg(sajat, tanult);
  const kulcsok = keresoRegioKulcsai(alairo, melyseg);
  return { melyseg, sajat, tanult, becsles, regiok: kulcsok.map((kulcs) => ({ kulcs, ...keresoRegioBol(kulcs) })) };
}

// ===================================
// ⭐⭐ D110: A TANULT MÉLYSÉG — a társak bemondásából (`melysegTanulas.js`)
// ===================================

/** A tanult mélység egy fajtára (`g` a gyökér-darab, `k` a kereső-régió) — vagy null. */
async function tanultMelysegem(fajta) {
  return tanultMelyseg(melysegJegyzekAlakja(await melysegTarolo(KOINO).olvas()), { fajta });
}

/** Egy társ bemondott mélységeinek feljegyzése (a csere után — a tábla-aláírója alatt). */
async function tarsMelysegeiFeljegyzese(alairo, m) {
  if (typeof alairo !== 'string' || !m) return;
  const t = melysegTarolo(KOINO);
  let j = melysegJegyzekAlakja(await t.olvas());
  if (Number.isInteger(m.g)) j = tarsMelysegeFeljegyzese(j, { fajta: 'g', tars: alairo, melyseg: m.g });
  if (Number.isInteger(m.k)) j = tarsMelysegeFeljegyzese(j, { fajta: 'k', tars: alairo, melyseg: m.k });
  try { await t.ir(j); } catch { /* nem végzetes */ }
}

/**
 * ⭐ A felajánlás KÉZI útja (4. szabály — a ④ automatikus felajánlása előtt): a gondolataim bejegyzései (ahol nekem is
 * pontom van), ha legalább két tulajdonosuk van (K3). A pont-események a NYERTESEK (az állapot főkönyvéből — a szabály-réteg
 * csak a tag pontját számolja, D93/1), a cím a MAI cím: ha egy elfogadott javaslat adta, a javaslattal együtt (K9); ha a mai
 * címet adó javaslatot nem találom, a gondolat kimarad (amit nem tudok igazolni, azt nem ajánlom fel).
 * @returns {Promise<Array<Object>>}
 */
async function sajatBejegyzesek(allapot) {
  const v = await sajatVallalasa(allapot);
  // ⭐ ④c: a megújításomat újrahasznosítom, amíg érvényes a mai csomagra és nem esedékes (különben minden kör új aláírás —
  // új azonosító — újra-felajánlás); a jegyzék helyi (`felajanlasok.json`).
  let jegyzek = await felajanlasJegyzekOlvasasa();
  let jegyzekValtozott = false;
  const pontjai = new Map();               // entitás → a nyertes pont-események azonosítói
  for (const [kulcs, az] of allapot.pontEsemenyek ?? []) {
    const ent = kulcs.slice(kulcs.lastIndexOf('|') + 1);
    if (!pontjai.has(ent)) pontjai.set(ent, []);
    pontjai.get(ent).push(az);
  }
  const esemenyIde = async (az) => (await tar.esemeny(az)) ?? (await atmeneti.esemeny(az));
  const ki = [];
  for (const [g, p] of v.pontok) {
    if (!(p > 0)) continue;
    const szuletes = await esemenyIde(g);
    if (szuletes?.tipus !== 'GondolatLetrehozas') continue;
    const pontEsemenyek = [];
    for (const az of pontjai.get(g) ?? []) {
      const e = await esemenyIde(az);
      if (e) pontEsemenyek.push(e);
    }
    let javaslat = null;
    const maiCim = allapot.entitasok.get(g)?.cim;
    if (typeof maiCim === 'string' && maiCim !== szuletes.adat?.cim) {
      javaslat = (await tar.bejelentesek(g)).find((e) => e.tipus === 'Javaslat' && Array.isArray(e.adat?.erintettek)
        && e.adat.erintettek.some((x) => x?.entitas === g && x?.valtozas?.cim === maiCim)) ?? null;
      if (!javaslat) continue;
    }
    // ⭐ D107 L3 (④a): a megújításom — ha a csomag tulajdonosai közt vagyok (különben a tartó elvetné).
    const megujitas = (esemenyek) => {
      // ⭐⭐ D128 (③): a KÉSZÜLÉKEM újít — ha az én pont-eseményem van a csomagban (a kulcsomat az köti az azonosságomhoz).
      if (!tulajdonosKeszulekeE(esemenyek, g, szerzo, KESZULEK)) return null;
      const regi = megujitasUjrahasznalhato({ koino: KOINO, g, esemenyek, szerzo, regi: jegyzek.megujitasok[g] ?? null });
      if (regi) return regi;
      const m = megujitasKeszitese(keszulekJwk, szerzo, KESZULEK, { koino: KOINO, g, esemenyek });
      jegyzek = megujitasFeljegyzese(jegyzek, g, m);
      jegyzekValtozott = true;
      return m;
    };
    // ⭐⭐ D128: a bejegyzés eseményei a készülékük tanúsítványával utaznak (a régió tartója a láncukat nem tartja).
    const ad = kiseroAdo(atmenetiCel, { minden: true });
    const kiserovel = [];
    for (const e of pontEsemenyek) kiserovel.push(await ad(e));
    ki.push(...bejegyzesekEpitese({ szuletes: await ad(szuletes), javaslat: javaslat ? await ad(javaslat) : null,
      pontEsemenyek: kiserovel, megujitas }));
  }
  if (jegyzekValtozott) await felajanlasJegyzekIrasa(jegyzek);
  return ki;
}

// ===================================
// ⭐⭐ D107 L4 (④c): A FELAJÁNLÁS — a gondolataim bejegyzései a régió tartóinak
// ===================================

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ⑤: A KÉRDÉS — a kérdező
// ===================================

/**
 * ⭐ Egy hely válaszának feldolgozása (3. szabály — a tartó szava nem bizonyíték): a kísérők a kapun (csak a lánc-típus és a
 * csomag, a tartós tárba — gondolat nem lesz belőlük), a találatok alakja, tartalma, a kérdésre illés és a hely
 * (`talalatokEllenorzese`); a szerzők TAGSÁGA a saját tudásomból (a kísérőkkel együtt — K3); a csomag eseményei az ÁTMENETI
 * tárba (ugyanazon a kapun: amit csak láttam — a kártya így megnyitható). @returns {Promise<{jok: Array, tagsagNelkul: number}>}
 */
async function keresesValaszFeldolgozasa(kerdes, hely, v) {
  const kiseroBe = (v.kiserok ?? []).filter((e) => e && typeof e === 'object' && esemenyKoinoja(e) === KOINO
    && (e.tipus === TAGSAGI_CSOMAG || LANC_TIPUSOK.has(e.tipus)));
  if (kiseroBe.length) await beolvasztas(tar, kiseroBe, KOINO);
  const ellenorzott = talalatokEllenorzese(v.talalatok, { kerdes, koino: KOINO, hely, osok: await koinoOsei() });
  const jok = [];
  let tagsagNelkul = 0;
  for (const t of ellenorzott) {
    let mind = true;
    for (const sz of bejegyzesSzerzoi(t.b)) if ((await tagsagKerdes.tagE(sz)) !== true) mind = false;
    if (!mind) { tagsagNelkul++; continue; }
    const r = await beolvasztas(atmenetiCel, t.b.esemenyek, KOINO);
    if (r.elutasitva?.length) continue;          // egy csomag-esemény nem ment át a kapun — a találat nem áll meg
    // ⭐ D111 (K11): a tartó-tipp — a felajánló készülék(ek) tábla-aláírója; a gondolat többi részét (szöveg, gyerekek) a
    // függő kérelem ezen keresztül kéri (a készülék kopogtató témáján — `fuggoKerelemFelvetele`).
    const tippek = Array.isArray(v.tippek?.[t.g]) ? v.tippek[t.g] : [];
    if (tippek.length) { t.tippek = tippek; await tartoTippekFeljegyzese(t.g, tippek); }
    jok.push(t);
  }
  return { jok, tagsagNelkul };
}

// ===================================
// ⭐⭐ D111 (K11): A KÉRDEZŐ TARTÓ-TIPPJEI — a keresésből jött „ki tartja” (cím nélkül)
// ===================================
//
// A keresés a gondolat bejegyzését hozza (a születés, a tulajdonosok pontjai); a többi részéhez (a szöveg, a gyerekek) a
// SZELETÉNEK tartója kell, és alapbeállítással semmi nem adja meg (a szelet DHT-hirdetése a D91/3 szerint alapból 0). A
// kereső tartó ezért a találattal azt is megmondja, melyik KÉSZÜLÉK ajánlotta fel (a tábla-aláírója — a felajánló a
// tulajdonos, tehát a szeletet vállalásból tartja). Helyi feljegyzés, nem terjed — ⛔ a raj-jegyzékbe NEM kerül (ott a
// tartók ellenőrzött cseréből állnak, címmel; ez csak tipp: a hamis tipp elérhetetlenség, nem hamisítás — D6).
const TARTO_TIPP_KORLAT = 256;
const TARTO_TIPP_ELETTARTAM = 7 * 24 * 3600 * 1000;
const tartoTippFajl = () => join(alapHely(), KOINO, 'tartotippek.json');
const TABLA_ALAIRO_MINTA = /^[A-Za-z0-9_-]{43}$/;
async function tartoTippekOlvasasa() {
  try {
    const x = JSON.parse(await readFile(tartoTippFajl(), 'utf8'));
    return x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  } catch { return {}; }
}
async function tartoTippekFeljegyzese(g, alairok) {
  const jok = [...new Set(alairok.filter((a) => typeof a === 'string' && TABLA_ALAIRO_MINTA.test(a)))].slice(0, TIPP_VALASZ);
  if (!jok.length) return;
  const j = await tartoTippekOlvasasa();
  const most = Date.now();
  const regi = Array.isArray(j[g]) ? j[g].filter((x) => x && !jok.includes(x.a)) : [];
  delete j[g];
  j[g] = [...jok.map((a) => ({ a, t: most })), ...regi].slice(0, TIPP_VALASZ);
  const kulcsok = Object.keys(j);
  for (const k of kulcsok.slice(0, Math.max(0, kulcsok.length - TARTO_TIPP_KORLAT))) delete j[k];
  try {
    await mkdir(dirname(tartoTippFajl()), { recursive: true });
    await writeFile(tartoTippFajl(), JSON.stringify(j), 'utf8');
  } catch { /* nem végzetes — a tipp csak segít */ }
}
/** Egy gondolat (szelet) tartó-tippjei — a friss (7 napnál nem régebbi) tábla-aláírók. */
async function tartoTippjei(g) {
  const j = await tartoTippekOlvasasa();
  const hatar = Date.now() - TARTO_TIPP_ELETTARTAM;
  return (Array.isArray(j[g]) ? j[g] : []).filter((x) => typeof x?.a === 'string' && TABLA_ALAIRO_MINTA.test(x.a) && x.t > hatar)
    .map((x) => x.a);
}

/**
 * ⭐⭐ A KÉRDÉS: a terv szerint (a leghosszabb szótól) helyről helyre; egy hely tartóit a DHT-n keresem (a régió témáján — a
 * mélységem a D110 szerint), vagy ha a hívó címet ad, ott kérdezek. Egy nem osztódott fiók válasza teljes — ott megállok; az
 * osztódott fiókból mintát kérek (`OSZTOTT_MINTA` darab), és a következő szóra lépek. ⭐ K9: ha a gondolatot ismerem, a
 * valódi, számított címével is szűrök. ⭐ A kereső-réteg ⑦b: a NAT mögötti tartóhoz a kérdés közvetlenül nem jut el — ha a
 * DHT-n talált tartók közül egy sem felelt, és a hívó kéri (`fuggo` — a felület), a kérdés FÜGGŐ KÉRELEM lesz (a célok a
 * tartók, a kopogtató a régió témájának párja): az őrjárat viszi tovább, a találat az átmeneti tárba jön.
 * @returns {Promise<{talalatok: Array, kerdezett: number, valaszolt: number, minta: boolean, tagsagNelkul: number, fuggoben: number}>}
 */
async function kereses(kerdes, { cim = null, port = null, fuggo = false } = {}) {
  const terv = kerdesTerve(kerdes);
  const talalatok = new Map();
  let kerdezett = 0, valaszolt = 0, minta = false, tagsagNelkul = 0, fuggoben = 0;
  const melyseg = (await keresoRegioim()).melyseg;
  const sajatGep = await sajatOsszesCim();
  const kp = await kapuPortja();
  const azonossag = await azonossagBeallitasa();
  /** Egy hely megkérdezése a tartóinál; @returns {Promise<Object|null>} az első jó válasz */
  const helyKerdezese = async (szo, s, darab) => {
    const hely = kerdesHelye(szo.kulcs, s, darab);
    const regioKulcs = keresoRegioKulcsa(melyseg, lenyomatDarabja(hely, melyseg));
    let celok = [];
    if (cim && port) celok = [{ cim, port }];
    else {
      const kliens = await tablaKliens();
      try {
        celok = (await temakKeresese(kliens,
          temaValtozatai((n) => keresoRegioTemaja(KOINO, melyseg, lenyomatDarabja(hely, melyseg), n)))).tarsak
          .filter((t) => !(sajatCimE(t.cim, sajatGep) && Number(t.port) === kp)).slice(0, 4);
        await dhtIsmertekMentese(kliens);
      } catch { celok = []; } finally { kliens.bezar(); }
    }
    if (!celok.length) return null;
    kerdezett += celok.length;
    const k = { fajta: 'kereses', kulcs: regioKulcs, k: szo.kulcs, s, darab: darab.toString(16), kerdes, n: KERESES_TALALAT_KORLAT };
    const { kapu } = await keziKapuNyitasa((halo, t) => kerelemUdpResen(halo, t.cim, t.port, KOINO, k, { ...azonossag }));
    let kor;
    try {
      kor = await kapu.kopog(celok.map((c) => ({ cim: c.cim, port: Number(c.port) })), { idokorlat: KEZI_KOPOGAS_MS });
    } finally {
      kapu.zar();
    }
    let elso = null;
    for (const e of kor.eredmenyek) {
      if (!e.ok || !e.eredmeny?.kereses) continue;
      valaszolt++;
      const f = await keresesValaszFeldolgozasa(kerdes, hely, e.eredmeny.kereses);
      tagsagNelkul += f.tagsagNelkul;
      for (const t of f.jok) { const regi = talalatok.get(t.g); if (!regi || regi.frissesseg < t.frissesseg) talalatok.set(t.g, t); }
      elso ??= e.eredmeny.kereses;
    }
    if (!elso && fuggo && !cim) {
      await keresesFuggoFelvetele({ k: szo.kulcs, s, darab: darab.toString(16), kerdes }, melyseg,
        celok.map((c) => ({ hoszt: c.cim, port: Number(c.port) })));
      fuggoben++;
    }
    return elso;
  };
  for (const szo of terv) {
    const v = await helyKerdezese(szo, 0, 0n);
    if (!v) continue;
    if (!v.osztodott) break;                          // egy nem osztódott fiók válasza teljes
    minta = true;
    for (const d of osztottMinta(v.osztodott, () => randomInt(0, 2 ** 31) / 2 ** 31)) await helyKerdezese(szo, v.osztodott, d);
  }
  // ⭐ K9: ha a gondolatot ismerem (a két tárból), a valódi, számított címével szűrök.
  const { allapot } = await kepetKeszit();
  const ki = [...talalatok.values()].filter((t) => {
    const valodi = allapot.entitasok.get(t.g)?.cim;
    return typeof valodi !== 'string' || cimIllik(valodi, kerdes);
  }).sort((a, b) => b.frissesseg - a.frissesseg);
  return { talalatok: ki, kerdezett, valaszolt, minta, tagsagNelkul, fuggoben };
}

/**
 * ⭐ A kereső-réteg ⑦b: egy kérdés-hely FÜGGŐ KÉRELEMKÉNT (a kérdés is a kérelem része — `fuggoKerelmek.js` `ker`): a célok
 * a régió DHT-n talált tartói (ha vannak), a kopogtató a régió témájának párja — a tartó a címjegyzék-körében ott látja,
 * hogy kérnek tőle, és felém kopog (a NAT mögött is). ⛔ Önmagunkat nem kérdezzük.
 */
async function keresesFuggoFelvetele(ker, melyseg, celok = []) {
  const hely = kerdesHelye(ker.k, ker.s, BigInt('0x' + ker.darab));
  const regioDarab = lenyomatDarabja(hely, melyseg);
  const sajatGep = await sajatOsszesCim();
  const kp = await kapuPortja();
  const r = kerelemFelvetele(await kerelmekOlvasasa(), { fajta: 'kereses', kulcs: keresoRegioKulcsa(melyseg, regioDarab), ker,
    n: KERESES_TALALAT_KORLAT, celok: celok.filter((c) => !(sajatCimE(c.hoszt, sajatGep) && Number(c.port) === kp)),
    kopogtatok: [{ fajta: 'kereso', kulcs: melyseg + ':' + regioDarab.toString(16) }] }, Date.now(), randomUUID());
  await kerelmekIrasa(r.nyilvantartas);
  return r;
}

/**
 * ⭐ A kereső-réteg ⑦b: egy kérdés állása a függő kérelmekben — hány hely függ még, és a `ota` óta lezártakból hány találat
 * jött (a kész napló összegzéséből). @returns {Promise<{fuggo: number, megjott: number, talalat: number}>}
 */
async function keresesFuggoAllasa(kerdes, ota = 0) {
  const ny = await kerelmekOlvasasa();
  const fuggo = (ny?.fuggo ?? []).filter((x) => x.fajta === 'kereses' && x.ker?.kerdes === kerdes).length;
  let megjott = 0, talalat = 0;
  for (const x of ny?.kesz ?? []) {
    if (x.fajta !== 'kereses' || x.ker?.kerdes !== kerdes || (x.ido ?? 0) < ota) continue;
    const m = /^megjött: (\d+) találat/.exec(String(x.eredmeny));
    if (m) { megjott++; talalat += Number(m[1]); }
  }
  return { fuggo, megjott, talalat };
}

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ⑦: A HÁLÓZATI KERESÉS A FELÜLETNEK — a háttérben
// ===================================
//
// A lap nem várhat a hálózatra (a tartók felkutatása és a kérdés másodpercek): a `/api/kereses` a helyi találatokkal azonnal
// felel, és a háttérben elindítja a hálózati kérdést (kérdésenként egyszerre egyet; a kész eredmény két percig él). A
// találatok az átmeneti tárba kerülnek (`keresesValaszFeldolgozasa`), így a lap következő kérdésére a HELYI listában is ott
// vannak — a modál bájtra változatlan rajzolója rajzolja ki őket, külön kód nélkül. A `betoltes` jel szól a lapnak, hogy
// kérdezzen újra (`koinoModalok.js`).

const halozatiKeresesek = new Map();      // a normalizált kérdés → { kulcs, fut, kesz, kezdet, ido, eredmeny, hiba }
const HALOZATI_KERESES_ELETTARTAM = 2 * 60 * 1000;

/** A kérdés normalizált alakja (a háttérbeli keresés és a függő kérelmek kulcsa) — null, ha nincs mit keresni. */
function halozatiKerdes(q) {
  const kulcs = String(q ?? '').normalize('NFC').toLowerCase().trim().replace(/\s+/g, ' ');
  return kulcs && kerdesTerve(kulcs).length ? kulcs : null;
}

async function halozatiKereses(q) {
  const kulcs = halozatiKerdes(q);
  if (!kulcs) return null;
  let x = halozatiKeresesek.get(kulcs);
  if (x && (x.fut || Date.now() - x.ido < HALOZATI_KERESES_ELETTARTAM)) return x;
  // ⭐ ⑦b: amíg a kérdés függő kérelemként az őrjáratnál van, nem kérdezünk újra (az viszi tovább).
  if (x && (await keresesFuggoAllasa(kulcs)).fuggo > 0) return x;
  if (halozatiKeresesek.get(kulcs)?.fut) return halozatiKeresesek.get(kulcs);
  x = { kulcs, fut: true, kesz: false, kezdet: Date.now(), ido: Date.now(), eredmeny: null, hiba: null };
  halozatiKeresesek.delete(kulcs);
  halozatiKeresesek.set(kulcs, x);
  while (halozatiKeresesek.size > 64) halozatiKeresesek.delete(halozatiKeresesek.keys().next().value);
  kereses(kulcs, { fuggo: true }).then((r) => { x.eredmeny = r; }).catch((h) => { x.hiba = h.message; })
    .finally(() => { x.fut = false; x.kesz = true; x.ido = Date.now(); });
  return x;
}

const felajanlasFajl = () => join(alapHely(), KOINO, 'felajanlasok.json');
async function felajanlasJegyzekOlvasasa() {
  try { return felajanlasJegyzekAlakja(JSON.parse(await readFile(felajanlasFajl(), 'utf8'))); } catch { return uresFelajanlasJegyzek(); }
}
async function felajanlasJegyzekIrasa(j) {
  try {
    await mkdir(dirname(felajanlasFajl()), { recursive: true });
    await writeFile(felajanlasFajl(), JSON.stringify(j), 'utf8');
  } catch { /* nem végzetes */ }
}

/** A bejegyzések szerzőinek tagsági kísérői (a felajánlás terhe — a tartó ezekből ellenőrzi a tagságot, K3). */
async function bejegyzesekKiseroi(lista) {
  const szerzok = [...new Set(lista.flatMap((b) => bejegyzesSzerzoi(b)))];
  return szerzok.length ? tagsagiKiserok(tar, KOINO, szerzok, { koinoSzuletes: await koinoSzuletese(), szerzoKorlat: 256 }) : [];
}

/**
 * A felajánlás régiónként: a gondolataim bejegyzései (a kimondott osztódások szerinti mélységgel) a régióm mélységén
 * csoportosítva (D110 — a társaktól tanult mélységgel). @param {boolean} [csakUj] - csak a még fel nem ajánlottak
 * @returns {Promise<{jegyzek: Object, melyseg: number, csoportok: Map}>}
 */
async function felajanlasCsoportjai(csakUj = true) {
  const { allapot } = await kepetKeszit();
  const lista = await sajatBejegyzesek(allapot);
  const jegyzek = await felajanlasJegyzekOlvasasa();
  const melyseg = (await keresoRegioim()).melyseg;
  const csoportok = regioCsoportok(lista, melyseg, jegyzek.osztodasok);
  if (csakUj) {
    for (const [kulcs, c] of [...csoportok.entries()]) {
      c.bejegyzesek = felajanlandok(c.bejegyzesek, jegyzek);
      if (!c.bejegyzesek.length) csoportok.delete(kulcs);
    }
  }
  return { jegyzek, melyseg, csoportok };
}

/** Egy felajánlás eredményének feljegyzése: a felajánlottak (ha a tartó kiszolgálta) és a kimondott osztódások. */
async function felajanlasEredmenye(elkuldott, valasz) {
  let j = await felajanlasJegyzekOlvasasa();
  if (valasz) {
    j = osztodasokFeljegyzese(j, valasz.osztodott, elkuldott);
    // ⚠️ Az osztódott fiók bejegyzése NEM „felajánlott” — a mélyebb darab régiójába még viszem.
    const osztottK = new Set(valasz.osztodott.map((o) => o.k));
    j = felajanlottakFeljegyzese(j, elkuldott.filter((b) => !osztottK.has(b.k)));
  }
  await felajanlasJegyzekIrasa(j);
}

/**
 * ⭐ Az őrjárat (és a paraméter nélküli `kereso felajanl`) felajánló köre — egy DHT-munkamenetben: a még fel nem ajánlott
 * bejegyzéseim régiónként; a régió témáján a tartók (a hirdetőik), és egy FÜGGŐ KÉRELEM régiónként (a célok a hirdetők, a
 * kopogtató a régió témájának párja — ha a tartót közvetlenül nem érem el, ő a párján lát, és felém kopog). Egy körben
 * legfeljebb `FELAJANLAS_REGIO_KORLAT` régió. @returns {Promise<{regiok: number, celok: number}>}
 */
const FELAJANLAS_REGIO_KORLAT = 8;
async function felajanlasKor(kliens) {
  const { csoportok } = await felajanlasCsoportjai(true);
  if (!csoportok.size) return { regiok: 0, celok: 0 };
  // ⛔ Önmagunkat nem kérdezzük (a saját régiónkat mi is hirdetjük — a gép címe + a futó kapu portja, 42. mérés).
  const sajatGep = await sajatOsszesCim();
  const kp = await kapuPortja();
  let ny = await kerelmekOlvasasa();
  let regiok = 0, celokDb = 0;
  for (const [kulcs, c] of [...csoportok.entries()].slice(0, FELAJANLAS_REGIO_KORLAT)) {
    const temak = temaValtozatai((n) => keresoRegioTemaja(KOINO, c.melyseg, c.darab, n));
    let celok = [];
    try {
      celok = (await temakKeresese(kliens, temak)).tarsak
        .filter((t) => !(sajatCimE(t.cim, sajatGep) && Number(t.port) === kp))
        .slice(0, 6).map((t) => ({ hoszt: t.cim, port: t.port }));
    } catch { celok = []; }
    const r = kerelemFelvetele(ny, { fajta: 'felajanlas', kulcs, celok,
      kopogtatok: [{ fajta: 'kereso', kulcs: c.melyseg + ':' + c.darab.toString(16) }] }, Date.now(), randomUUID());
    ny = r.nyilvantartas;
    regiok++;
    celokDb += celok.length;
  }
  await kerelmekIrasa(ny);
  return { regiok, celok: celokDb };
}

/**
 * ⭐ D107 L3 (④a, a ⑥ magja): a kereső-tár tömörítése — a lejárt bejegyzés és a régióimon (a legsekélyebb szintjükön) kívül
 * eső kiesik. Az őrjárat óránként egyszer hívja. @returns {Promise<number>} hány esett ki
 */
const KERESO_TOMORITES_KOZ = 3600 * 1000;

async function keresoTarTomoritese() {
  await keresoTar.frissit();
  const r = await keresoRegioim();
  const legsekelyebb = r.regiok[0];
  return keresoTar.tomorites((b, hely) => !legsekelyebb || regiobaEsik(hely, legsekelyebb.melyseg, legsekelyebb.darab));
}

/**
 * ⭐ B/1 (D75, D86, D90): A VÁLLALÁSOM — mely szeleteket tartom tartósan (a saját láncomból: a tudatpontos
 * szeleteim, az azonosság-szeletem, és a koino születése).
 */
async function sajatVallalasa(allapot) {
  const { lanc, szamit } = await sajatLancomNezete();
  // ⭐⭐ D128 (⑤ — a terep lelete): az azonosságom horgonya (bármelyik készülékem írta) a vállalásom része
  const horgony = await sajatHorgonyom();
  const szabalyok = await koinomSzabalyai(kornyezet);
  return vallalasSzamitasa(lanc, { koinoSzuletes: allapot?.koino?.azonosito ?? null, ...kifutasBeallitas(),
    azonossagHorgonyai: horgony ? [horgony] : [],
    tudatpontKeret: szabalyok.tudatpontKeret, koino: KOINO, szamit });   // ⭐ D118/2: a koino kerete
}

/**
 * ⭐⭐ D118 (⑤a, ⑤b): a SAJÁT LÁNCOM a koinoban (`lancNezete` — ugyanaz a szabály, mint a lánc-végé és a lánc-gyökéré): a koino
 * eseményei, és ha bekapcsolódtam (vagy én hoztam létre), az ős láncomból hozott előtag a lánc-pontomig; a `szamit` a jelen réteg
 * (ugyanaz, mint a koino képében). A vállalás ebből: a hozott entitásaimat is tartom (különben a szigorú (b) alatt nem is
 * cserélném őket).
 */
async function sajatLancomNezete() {
  const nezet = await lancNezete(tar, KOINO, KESZULEK);
  return { lanc: (await sajatLancEsemenyei(tar, KESZULEK)).filter(nezet.tagja), szamit: nezet.szamit };
}

/**
 * ⭐ D104: a kifutás hossza (a pont levétele után ennyi ideig tartom még a szeletet — `vallalas.js` `KIFUTAS`, 24 óra). A
 * próbák a környezetből állíthatják (`KOINO_KIFUTAS`, ms; 0: nincs kifutás — a rontás-próba).
 */
function kifutasBeallitas() {
  const n = Number.parseInt(process.env.KOINO_KIFUTAS ?? '', 10);
  return Number.isInteger(n) && n >= 0 ? { kifutas: n } : {};
}

/**
 * ⭐ B/2: AZ ELŐLÉPTETÉS — ami az átmeneti tárban van, de már VÁLLALOM (pontot tettem rá), az átkerül a
 * tartós tárba (ugyanazon a kapun át), és az átmenetiből elmegy. Enélkül a vállalt szelet teste az
 * eldobható tárban maradna, és a korlát miatt kieshetne. ⭐ Olcsó: csak az átmeneti szeleteit veti össze a
 * vállalással (a saját láncom bejárása) — minden parancs indulásakor és az őrjárat minden körében fut.
 * @returns {Promise<number>} hány szelet lépett elő
 */
async function atmenetiElolepetese() {
  const kulcsok = atmeneti.szeletek().map((s) => s.kulcs);
  if (!kulcsok.length) return 0;
  const v = await sajatVallalasa(null);
  let db = 0;
  for (const k of kulcsok) {
    if (!v.szeletek.has(k)) continue;
    for (const e of atmeneti.mind().filter((x) => szelet(x) === k)) await esemenyMentese(tar, e);
    await atmeneti.elhagy(k);
    db++;
  }
  return db;
}

// ⭐ Az elakadt tudatpontok órája — HELYI feljegyzés, nem esemény (3. szabály).
const felszabaditasJegyzet = felszabaditasTarolo();

// ⭐ D72: a műveletek a szöveget KÜLÖN DARABKÉNT a fájl-tárba írják (ahol a képek is) — innen kapják.
const kornyezet = { koino: KOINO, kulcspar, szerzo, tar, darabTar: fajlBlobTarolo(KOINO), lancTarolo: lancTarolo(KOINO),
  // ⭐⭐ D129 (②b, ②c): a kézikönyv-nevek és a program szövegének lenyomata — a műveletek az eseményre írják
  rendszerNevei: kezikonyvNevei, alapLenyomata: kezikonyvAlapLenyomata };

// ===================================
// ⭐⭐ D129 MA9 (B): A LÉTREHOZÓ KÜSZÖB-JAVASLATA — csak ha mást mond, mint a koino
// ===================================
//
// Csaba (2026-11-20): „legyen a (B)”. Az új gondolat, kategória és gondolattípus ablaka a négy küszöböt kitöltve küldi; eddig a
// program ezt MINDIG a létrehozó érték javaslataként mentette — és mert a lap a prototípus alapértékeit töltötte be (51 %, 51 %,
// 0 mp, 1 év), a felületről írt gondolat nem a koino születési szabályát (`alapKuszobok`) követte, hanem azokat. ⭐ Most a lap a
// koino saját alapértékeit mutatja (`/api/koino/alapkuszobok`, `koinoModalok.js`), és ha a létrehozó nem változtatott rajtuk, NINCS
// érték javaslat: a gondolat a koino alapját követi, amíg valaki nem mond mást — a mediánba csak az számít, aki tényleg mondott
// valamit (`javaslatSzamitas.js` `kuszobokItt`).
// ⚠️ A koino-PÉLDÁNY része (`koinoPeldany` — a gyár): a lap kezelője a belépett koino nevein fut (a visszaadott objektumból
// árnyékolva), így a belépett koino szabályát nézi. ⛔ Elsőre a gyáron kívüli névként hívtuk — „is not defined” lett belőle.

/**
 * @param {string} entitas
 * @param {Object|null} ertekek - a koino nevein (`kuszobokBefele`), null: hiányos — nincs javaslat
 * @returns {Promise<boolean>} született-e érték javaslat
 */
async function letrehozoKuszobJavaslata(entitas, ertekek) {
  if (!ertekek) return false;
  const alap = (await koinomSzabalyai(kornyezet)).alapKuszobok ?? {};
  if (Object.keys(ertekek).every((k) => ertekek[k] === alap[k])) {
    console.log('letrehozoKuszobJavaslata - a koino alapja, nincs érték javaslat', { entitas: entitas.slice(0, 8) });
    return false;
  }
  await ertekJavaslat(kornyezet, entitas, ertekek);
  return true;
}

// ===================================
// SEGÉD: AZONOSÍTÓ-RÖVIDÍTÉS FELOLDÁSA
// ===================================

/**
 * Egy rövidített azonosítót teljesre egészít ki (mint a git).
 * @param {string} toredek
 * @param {Iterable<string>} lehetosegek
 * @returns {string}
 */
/**
 * Egy gondolat szövege OLVASHATÓAN a parancssorban.
 *
 * ⚠️ A SZÖVEG KÉTFÉLE ALAKÚ LEHET, és ez nem rendetlenség, hanem történet. A `gondolat`
 * parancs egyszerű **szöveget** ad (egy sor a parancssorból), a szerkesztő viszont
 * **blokkok tömbjét** (5.7) — ugyanaz a mező, két alak. *A prototípusban is így van
 * (`szoveg[].tartalom`), tehát nem mi vezettük be.*
 *
 * ⛔ Enélkül a parancssor `[object Object]`-et írt ki a lapról létrehozott gondolatokra —
 * mérve, az 5.7 első körében. *A felület és a kéz ugyanazt az adatot nézi; ha az egyik
 * nem érti, az nem a másik hibája, hanem a közös alaké.*
 */
function szovegKifele(szoveg) {
  if (typeof szoveg === 'string') return szoveg;
  if (!Array.isArray(szoveg)) return '(ismeretlen alakú szöveg)';

  return szoveg.map((blokk) => {
    if (typeof blokk?.tartalom === 'string') return blokk.tartalom;
    // A nem szöveges blokkokat megnevezzük — nem hallgatjuk el, és nem is hazudunk
    // szöveget oda, ahol kép vagy fájl van (D19).
    if (blokk?.tipus) return '[' + blokk.tipus + ']';
    return '[?]';
  }).filter((s) => s !== '').join(' ');
}

// ===================================
// ⭐⭐ D129 (②b): A KÉZIKÖNYV-NEVEK — a műveletek ezekből írják az eseményre (`adat.rendszer`)
// ===================================
//
// Az alap-tartalom nevei (a programé), és amit a parancssorban megneveztek (`pont kezikonyv/menu/kereses 10`). A műveletek
// (`muveletek.js`) a környezettől kérdezik (`kornyezet.rendszerNevei`), hogy a kézikönyv-entitásra mutató esemény a nevét is vigye.

/** A parancssorban megnevezett kézikönyv-nevek (azonosító → név) — ami nincs az alap-tartalomban, az is. */
const MEGNEVEZETT_RENDSZER_NEVEK = new Map();

/**
 * Az azonosítók kézikönyv-nevei (az ismeretleneket kihagyja).
 * @param {Array<string>} azonositok
 * @returns {Array<string>}
 */
function kezikonyvNevei(azonositok) {
  const alap = programAlapTartalma().azonositoSzerint;
  const ki = [];
  for (const az of azonositok) {
    const n = MEGNEVEZETT_RENDSZER_NEVEK.get(az) ?? alap.get(az)?.nev;
    if (n) ki.push(n);
  }
  return ki;
}

/** A program szövegének lenyomata egy kézikönyv-névhez (MA5 (A) — a módosító javaslat ezt jegyzi meg), vagy null. */
function kezikonyvAlapLenyomata(nev) {
  return programAlapTartalma().nevSzerint.get(nev)?.lenyomat ?? null;
}

function feloldas(toredek, lehetosegek) {
  // ⭐⭐ D129: a kézikönyv-név (kezikonyv/…) — az azonosító a névből; a név megjegyezve (a műveletek az eseményre írják)
  if (rendszerNevE(toredek)) {
    const az = rendszerAzonosito(toredek);
    MEGNEVEZETT_RENDSZER_NEVEK.set(az, toredek);
    return az;
  }
  const talalatok = [...lehetosegek].filter((a) => a.startsWith(toredek));
  if (talalatok.length === 1) return talalatok[0];
  if (talalatok.length === 0) throw new Error('Nincs ilyen azonosító: ' + toredek);
  throw new Error('Több azonosító is illik ide (' + talalatok.length + ') — írj többet belőle.');
}

// ===================================
// ⭐⭐ AZ IDENTITÁS KÉZI ÚTJA (2026-09-12) — a 4. szabály pótlása
// ===================================
//
// ⛔⛔ EGY MÁSIK SESSION KÓD-ÁTNÉZÉSE TALÁLTA: a Szakasz 4 teljes gépezete (két lépcsős
// beléptetés, kontraszt-jelzés, visszavonás — D54–D63, **52 önpróbával bizonyítva**)
// megépült, zöld volt, és **senki nem érte el**. Mérve: a `muveletek.js` tizenhat műveletet
// exportál, a `koino.js` kilencet importált; az `identitas.js` és a `jelzesek.js` egyetlen
// importálója a **saját próbája** volt.
//
// ⚠️ Ez ugyanaz a hiba, mint az `altalanos`-nál (2026-09-10), csak nagyobb léptékben — és a
// legélesebb következménye: **a visszavonás elérhetetlen volt.** A CLAUDE.md szerint *„nem a
// kapu véd, hanem hogy a rossz tanúsító elveszíti a szerepét"* — épp ezt nem tudta kimondani
// senki.

/**
 * A SAJÁT HORGONYOM: az én `Belepes` eseményem ebben a koinoban.
 *
 * ⭐ Minden rólam szóló esemény (meghívás, felhatalmazás, tanúsítás) erre a szeletre mutat,
 * és minden általam kiadott állítás **magával hozza** a horgonyomat (`sajatBelepes`) — hogy
 * az ellenőrzés mutató-követés legyen, ne keresés. Ezért a parancsoknak **nem kell beírni**:
 * a saját láncomból kiolvassuk.
 *
 * ⚠️ Az ALAPÍTÓ kivétel: neki a `KoinoLetrehozas` a horgonya (ő a rekurzió alapesete).
 */
async function sajatHorgonyom() {
  // ⭐⭐ D128: a horgony az azonosságé — minden készülékem eseményei közül, a legkorábbi idő szerint.
  const lanc = (await azonossagEsemenyei(tar, szerzo)).sort((a, b) => (a.ido - b.ido) || (a.azonosito < b.azonosito ? -1 : 1));
  const belepesem = lanc.find((e) => esemenyKoinoja(e) === KOINO && e.tipus === 'Belepes');
  if (belepesem) return belepesem.azonosito;
  // ⭐ D118 (④a): a bekapcsolódóé a bekapcsolódása.
  const bekapcsolodasom = lanc.find((e) => esemenyKoinoja(e) === KOINO && e.tipus === 'Bekapcsolodas');
  if (bekapcsolodasom) return bekapcsolodasom.azonosito;

  const alapitasom = lanc.find((e) => esemenyKoinoja(e) === KOINO && e.tipus === 'KoinoLetrehozas');
  if (alapitasom) return alapitasom.azonosito;
  return null;
}

/** Minden `Belepes`/`KoinoLetrehozas` horgony ebben a koinoban — a rövid azonosító feloldásához. */
async function horgonyok() {
  const esemenyek = await koinoEsemenyei(tar, KOINO);
  return esemenyek
    .filter((e) => e.tipus === 'Belepes' || e.tipus === 'KoinoLetrehozas' || e.tipus === 'Bekapcsolodas')
    .map((e) => e.azonosito);
}

/**
 * Egy MÁSIK ember horgonyából kiolvassa, KI ő — és összeállítja az állítás adatait.
 *
 * ⭐ Miért elég a horgony? Mert a `kit` (a nyilvános kulcs) **kiszámítható belőle**: a horgony
 * egy aláírt esemény, aminek a szerzője maga a másik ember. Ha kézzel kellene mindkettőt
 * beírni, **el lehetne rontani** — és egy idegen szeletébe tett állítás nem számít.
 * *Amit le lehet vezetni, azt ne kelljen bemondani.*
 */
async function allitasAdatai(horgonyToredek) {
  if (!horgonyToredek) throw new Error('Melyik horgonyra? (a másik ember `belep`-jének azonosítója)');
  // ⭐ D121 MH7 (A): a teljes horgony közvetlenül (a belépő belépése az átmeneti tárban is lehet — a rövid alakot a tartós
  // tár horgonyaiból oldjuk fel), és az esemény a két tárból.
  const horgonya = azonositoAlaku(horgonyToredek) ? horgonyToredek : feloldas(horgonyToredek, await horgonyok());

  const horgonyEsemeny = await esemenyLekerese(tar, horgonya) ?? await atmeneti.esemeny?.(horgonya);
  if (!horgonyEsemeny) throw new Error('Nem ismerem ezt a horgonyt: ' + horgonyToredek);

  const sajatBelepes = await sajatHorgonyom();
  if (!sajatBelepes) {
    throw new Error('Előbb neked is be kell lépned ebbe a koinoba: node koino.js belep');
  }
  return { kit: horgonyEsemeny.szerzo, horgonya, sajatBelepes };
}

/**
 * ⭐ D93/5: ha a koino profilt vár, a meghívott LEGUTÓBBI profiljának lenyomata (a meghívás ezt tanúsítja); ha a
 * koino nem vár, null. Ha várna, de a meghívottnak nincs profilja, hibát mond (mit kérj tőle).
 */
async function meghivottProfilja(adatok) {
  const { allapot } = await kepetKeszit();
  const mezok = allapot.koino?.profil ?? [];
  if (!mezok.length) return null;
  const profilok = (await entitasEsemenyei(ketTarNezet(tar, atmeneti), KOINO, adatok.horgonya))
    .filter((e) => e.tipus === 'Profil' && e.szerzo === adatok.kit)
    .sort((a, b) => b.sorszam - a.sorszam);
  if (!profilok.length) {
    throw new Error('A koino profilt vár (' + mezok.join(', ') + '), a meghívottnak még nincs — kérd meg:'
      + '\n  node koino.js profil ' + mezok.map((m) => m + '=...').join(' ') + '\n  és cseréljetek (vagy kivisz/behoz).');
  }
  return profilok[0].adat.lenyomat;
}

// ===================================
// ⭐⭐ D121, D122: A MEGHÍVÁS A LAPON — a kiadott meghívók, a belépés, az igazolás, az automatikus meghívás
// ===================================
//
// D122 (Csaba, 2026-11-03): „egy bemásolás, és a következő csere után bent vagy”. A meghívó egy TITKOT hordoz (`meghivo.js`); a
// belépő az első cserében (a kapu személy-körében) bizonyítja, hogy nála van, és a meghívó készüléke MAGÁTÓL aláírja a meghívást —
// a meghívottnak nem kell kérnie, a meghívónak nem kell jóváhagynia. Egyszer használható, egy hónapig él, felhasználás előtt
// visszavonható. A kiállításhoz a meghívott teljes neve és a meghívó nyilatkozata kell (a nyilatkozat az aláírt meghívásba is
// bekerül); a meghívás a meghívott SAJÁT profilját tanúsítja (ha a koino vár profilt, megvárja).

/** ⭐ D121 (②): a belépés, ha még nincs — a `belep` parancs és a meghívó elfogadása közös útja. */
async function belepesHaNincs() {
  const meglevo = await sajatHorgonyom();
  if (meglevo) return { horgony: meglevo, uj: false };
  const e = await belepes(kornyezet);
  return { horgony: e.azonosito, uj: true };
}

/** A készülék helyi hálózati IPv4-címei (a hurok-cím csak akkor, ha más nincs — egy hálózat nélküli gépen). */
async function helyiCimeim() {
  const halozat = (await import('node:os')).networkInterfaces();
  const kulso = [], hurok = [];
  for (const lista of Object.values(halozat)) {
    for (const c of lista ?? []) {
      if (c.family !== 'IPv4' && c.family !== 4) continue;
      (c.internal ? hurok : kulso).push(c.address);
    }
  }
  return kulso.length ? kulso : hurok;
}

// ----- a kiadott meghívók (a meghívó készülékén: a titkok is — helyi feljegyzés, sosem terjed) -----

const MEGHIVOK_KORLAT = 256;
const meghivokFajl = () => join(alapHely(), KOINO, 'meghivok.json');
let meghivokSora = Promise.resolve();

async function kiadottMeghivokOlvasasa() {
  try {
    const j = JSON.parse(await readFile(meghivokFajl(), 'utf8'));
    return Array.isArray(j) ? j.filter((x) => x && typeof x.i === 'string' && typeof x.s === 'string') : [];
  } catch { return []; }
}

/** A kiadott meghívók módosítása sorban (a folyamaton belül; a lap és az őrjárat ritkán, más-más tételt ír). */
function kiadottMeghivokModositasa(fn) {
  const lepes = meghivokSora.then(async () => {
    const uj = await fn(await kiadottMeghivokOlvasasa());
    await writeFile(meghivokFajl(), JSON.stringify(uj.slice(-MEGHIVOK_KORLAT)), 'utf8');
  });
  meghivokSora = lepes.catch(() => {});
  return lepes;
}

/** Egy kiadott meghívó állapota most (a lejárt aktívból „lejart”). */
const meghivoAllapota = (x, most = Date.now()) => (x.allapot === 'aktiv' && most > x.lejar ? 'lejart' : x.allapot);

/**
 * ⭐⭐ D122: EGY MEGHÍVÓ KIÁLLÍTÁSA — a meghívott teljes nevével és a nyilatkozattal (kötelező mindkettő); a titok és az azonosító
 * a helyi feljegyzésbe, a szöveg (a telepítő sor a meghívóval) a meghívottnak. Meghívni csak tag tud.
 */
async function meghivoKiadasa({ nev, nyilatkozat }) {
  const meghivottNev = typeof nev === 'string' ? nev.replace(/\p{Cc}/gu, ' ').trim() : '';
  if (!meghivottNev) throw new Error('A meghívott teljes neve kötelező.');
  if (nyilatkozat !== true) {
    throw new Error('A meghívóhoz a nyilatkozat kell: a meghívott valódi személy, és tudomásod szerint még nem csatlakozott ehhez a koinohoz.');
  }
  const h = await sajatHorgonyom();
  if (!h || !(await tagE(tar, KOINO, h).catch(() => ({ igen: false }))).igen) {
    throw new Error('Meghívni csak tag tud — te még nem vagy (ellenőrzött) tag ebben a koinoban.');
  }
  const allas = await csereAllapota().olvas();
  const kor = allas.kor ?? null;
  const port = Number.isInteger(kor?.port) ? kor.port : await kapuPortja();
  const kulso = kor?.kulso && typeof kor.kulso.cim === 'string' && Number.isInteger(kor.kulso.port)
    ? [{ hoszt: kor.kulso.cim, port: kor.kulso.port }] : [];
  const cimek = [...(await helyiCimeim()).map((hoszt) => ({ hoszt, port })), ...kulso];
  const alairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
  const szuletes = await koinoSzuletese();
  const profilMezok = Array.isArray(szuletes?.adat?.profil) ? szuletes.adat.profil : [];
  const { azonosito, titok } = ujMeghivoJelei();
  const most = Date.now();
  const lejarat = most + MEGHIVO_ELETTARTAM;
  // ⭐⭐ D132 (①c (A)): ha ez a koino egy gyermek, a meghívó a szülőjét is megnevezi — a szülő tagja így bekapcsolódhat
  const szulo = typeof szuletes?.adat?.szulo === 'string' ? szuletes.adat.szulo : null;
  const meghivo = meghivoKeszitese({ koino: KOINO, alairo, cimek, azonosito, titok, meghivottNev, lejarat, profilMezok, szulo });
  const szoveg = telepitoSorMeghivoval(meghivo);
  await kiadottMeghivokModositasa((lista) => [...lista, { i: azonosito, s: titok, nev: meghivottNev, nyilatkozat: true,
    letrehozva: most, lejar: lejarat, allapot: 'aktiv', szoveg }]);
  const fut = csereAllapotKepe(allas, most, { el: folyamatEl }).orjarat.fut;
  return { azonosito, szoveg, windowsSzoveg: windowsTelepitoSorMeghivoval(meghivo), meghivo, lejarat, cimek,
    orjarat: { fut, port } };
}

/**
 * ⭐ D122: a kiadott meghívók a lapnak és a parancsnak — a legújabb elöl; az aktívnál a szöveg (a másoláshoz), a felhasználtnál ki
 * használta (a profil-neve, ha a darabja nálam van). A titok nem megy ki.
 */
async function kiadottMeghivok() {
  const blob = fajlBlobTarolo(KOINO);
  const olv = ketTarNezet(tar, atmeneti);
  const most = Date.now();
  const ki = [];
  for (const x of (await kiadottMeghivokOlvasasa()).slice().reverse()) {
    const allapot = meghivoAllapota(x, most);
    let felhasznalta = null;
    const hh = x.felhasznalta?.horgony ?? x.igazolta?.horgony ?? null;
    if (hh) {
      felhasznalta = { horgony: hh, nev: null };
      try {
        const p = (await entitasEsemenyei(olv, KOINO, hh)).filter((y) => y.tipus === 'Profil').sort((a, b) => b.sorszam - a.sorszam)[0];
        if (p) felhasznalta.nev = JSON.parse(new TextDecoder().decode(await blob.olvas(p.adat.lenyomat)))?.mezok?.nev ?? null;
      } catch { /* a profil darabja még nincs nálam */ }
    }
    // ⭐ a windowsos sor a tárolt (Termux-) sor meghívójából — a régi feljegyzéseknél is (elágazás 232); ⭐ D123 (PR7): a Termux-sor
    // is a MAI alakjában (a frissítő sor), nem a kiadáskor tárolt szöveg
    const meghivo = allapot === 'aktiv' ? meghivoSzovegbol(x.szoveg) : null;
    ki.push({ azonosito: x.i, nev: x.nev, allapot, letrehozva: x.letrehozva, lejar: x.lejar,
      ...(allapot === 'aktiv' ? { szoveg: meghivo ? telepitoSorMeghivoval(meghivo) : x.szoveg,
        windowsSzoveg: meghivo ? windowsTelepitoSorMeghivoval(meghivo) : null } : {}),
      ...(felhasznalta ? { felhasznalta } : {}),
      // ⭐ M8 / B5 (a): a belépő jelentkezett-e a rekeszben (mikor, hány próbálkozás azóta)
      ...(x.rekesz ? { rekesz: { talalt: x.rekesz.talalt, utolso: x.rekesz.utolso, kopogas: x.rekesz.kopogas ?? 0 } } : {}),
      // ⭐ (2026-12-10): hány MÁSIK belépő próbálkozott ezzel a (már nem élő) meghívóval — a lap és a `meghivok` kimondja
      ...(Array.isArray(x.masokProbaltak) && x.masokProbaltak.length ? { masokProbaltak: x.masokProbaltak.length } : {}) });
  }
  return ki;
}

// ----- ⭐⭐ M8: a meghívóim rekeszei (a belépő itt jelentkezik — BEP 44, a meghívó titkából) -----

/** M2: a rekesz keresésének üteme (a próbák `KOINO_REKESZ_KOZ`-zel rövidíthetik — ms). */
function rekeszKoz(x, most) {
  const k = Number(process.env.KOINO_REKESZ_KOZ);
  return Number.isFinite(k) && k > 0 ? k : rekeszKeresesKoze(x.letrehozva, most);
}

/** Él-e még a meghívó belépés szempontjából (aktív vagy igazolt — a belépését még el kell hoznom —, és nem járt le). */
const rekeszeElo = (x, most) => ['aktiv', 'igazolt'].includes(meghivoAllapota(x, most)) && most <= (x.lejar ?? 0);

/**
 * ⭐⭐ M8 (+ M2): a meghívóim rekeszeinek köre a háztartásban — az esedékeseket a háttérben megnézi (egy DHT-munkamenetben), a talált
 * címeket a kör céljai közé veszi, a meghívókhoz feljegyzi (`rekesz`); és körönként a kopogást (B5 (a)).
 */
async function meghivoRekeszekKore(allapot, port, kk = '') {
  allapot.rekeszUtolso ??= new Map();
  allapot.kopogtatok ??= new Map();
  const most = Date.now();
  const lista = await kiadottMeghivokOlvasasa();
  // B5 (a): ha egy élő meghívóm belépője jelentkezett, és a címei még a céljaim közt vannak, ez a kör egy próbálkozás volt
  if (lista.some((x) => meghivoAllapota(x, most) === 'aktiv' && x.rekesz && most - x.rekesz.utolso <= KOPOGTATO_ELEVULES)) {
    await kiadottMeghivokModositasa((l) => l.map((x) => (meghivoAllapota(x, most) === 'aktiv' && x.rekesz
      && most - x.rekesz.utolso <= KOPOGTATO_ELEVULES ? { ...x, rekesz: { ...x.rekesz, kopogas: (x.rekesz.kopogas ?? 0) + 1 } } : x)));
  }
  if (allapot.rekeszFut) return;
  const esedekes = lista.filter((x) => rekeszeElo(x, most) && most - (allapot.rekeszUtolso.get(x.i) ?? 0) >= rekeszKoz(x, most));
  if (!esedekes.length) return;
  for (const x of esedekes) allapot.rekeszUtolso.set(x.i, most);
  allapot.rekeszFut = meghivoRekeszekKeresese(esedekes)
    .then(async (talalatok) => {
      // a saját címeim kimaradnak (a kapum portján — egy gépen több készülék is lehet)
      const sajat = new Set((await helyiCimeim()).map((h) => h + ':' + port));
      if (allapot.sajatKulsoUdp) sajat.add(allapot.sajatKulsoUdp.cim + ':' + allapot.sajatKulsoUdp.port);
      for (const t of talalatok) {
        if (t.olvashatatlan) {
          kiir(SZIN.halvany + '  ⚠ ' + ora() + ' ' + kk + t.nev + ' meghívójának rekeszében olvashatatlan bejegyzés áll — kihagyom'
            + SZIN.vege);
          continue;
        }
        if (!t.bejegyzes) continue;
        const cimek = t.bejegyzes.cimek.filter((c) => !sajat.has(c.hoszt + ':' + c.port)
          && !((/^127\./.test(c.hoszt) || c.hoszt === '::1') && c.port === port));
        allapot.kopogtatoTiltott ??= new Map();
        for (const c of cimek) {
          // ⭐ M3 (a): a rekesz címe nem esik a kudarc-számláló alá (a belépő maga írta ki — napokig is keresni kell)
          kopogtatoFelvetele(allapot.kopogtatok, allapot.kopogtatoTiltott,
            { cim: c.hoszt, port: c.port, lejar: Date.now() + KOPOGTATO_ELEVULES, forras: REKESZ_FORRAS }, Date.now());
        }
        kiir(SZIN.halvany + '  📮 ' + ora() + ' ' + kk + t.nev + ' jelentkezett a meghívóm rekeszében — kopogok rá ('
          + cimek.map((c) => c.hoszt + ':' + c.port).join(', ') + ')' + SZIN.vege);
      }
      await rekeszTalalatokFeljegyzese(talalatok);
    })
    .catch((hiba) => {
      kiir(SZIN.halvany + '  ⚠ ' + kk + 'a meghívóim rekeszét most nem értem el: ' + hiba.message + SZIN.vege);
    })
    .finally(() => { allapot.rekeszFut = null; });
}

/**
 * ⭐⭐ M8: a megadott meghívók rekeszeinek keresése egy DHT-munkamenetben (BEP 44 — az aláírást a `dht.js` ellenőrzi, a
 * titkosítást és az alakot a `rekeszBejegyzesbol`).
 * ⭐⭐ D124 ⑤: a rekesz élő változatain a legújabbtól (`eloAlakok('rekesz')`) — az első olvasható dönt (egy régi belépő a régibe ír).
 * @returns {Promise<Array<{i: string, nev: string, bejegyzes: Object|null, olvashatatlan: boolean}>>}
 */
async function meghivoRekeszekKeresese(meghivok) {
  const kliens = await tablaKliens();
  const valtozatok = eloAlakok('rekesz');
  const ki = [];
  try {
    for (const x of meghivok) {
      let b = null, talalt = false;
      for (const n of valtozatok) {
        const r = await meghivoRekesze(x.s, n);
        const e = await kliens.keres(r.kulcs, r.so);
        if (!e.legjobb) continue;
        talalt = true;
        b = await rekeszBejegyzesbol(x.s, e.legjobb.ertek, n);
        if (b) break;
      }
      ki.push({ i: x.i, nev: x.nev, bejegyzes: b, olvashatatlan: talalt && !b });
    }
    await dhtIsmertekMentese(kliens);
  } finally {
    kliens.bezar();
  }
  return ki;
}

/** ⭐ M8 / B5 (a): a talált rekeszek a meghívókhoz — mikor jelentkezett először és utoljára, hány címmel (helyi feljegyzés). */
async function rekeszTalalatokFeljegyzese(talalatok) {
  const talalt = talalatok.filter((t) => t.bejegyzes);
  if (!talalt.length) return;
  const most = Date.now();
  await kiadottMeghivokModositasa((lista) => lista.map((x) => {
    const t = talalt.find((y) => y.i === x.i);
    if (!t) return x;
    return { ...x, rekesz: { talalt: x.rekesz?.talalt ?? most, utolso: most, mikor: t.bejegyzes.mikor, cimek: t.bejegyzes.cimek.length,
      kopogas: x.rekesz?.kopogas ?? 0 } };
  }));
}

/** ⭐ D122: egy még fel nem használt meghívó visszavonása. @returns {Promise<boolean>} */
async function meghivoVisszavonasa(azonosito) {
  let volt = false;
  await kiadottMeghivokModositasa((lista) => lista.map((x) => {
    if (x.i !== azonosito || meghivoAllapota(x) !== 'aktiv') return x;
    volt = true;
    return { ...x, allapot: 'visszavont', visszavonva: Date.now() };
  }));
  return volt;
}

/**
 * ⭐⭐ D122: AZ IGAZOLÁS — a kapu személy-körében a belépő bemutatta a meghívó azonosítóját és a bizonyítékát (a titokkal, a
 * személyére és a horgonyára kötve). Ha a meghívó az enyém, aktív és még nem járt le, és a bizonyíték stimmel: „igazolt” — a
 * meghívást az őrjárat írja alá, amint a belépése nálam van (`igazoltMeghivasokAlairasa`).
 */
async function meghivoIgazolasa(m, ki) {
  if (!m || typeof m.i !== 'string' || typeof m.b !== 'string' || !azonositoAlaku(ki?.sz) || !azonositoAlaku(ki?.h)) return false;
  let eredmeny = false;
  let masik = null;
  await kiadottMeghivokModositasa((lista) => lista.map((x) => {
    if (x.i !== m.i) return x;
    if (!bizonyitekEllenorzese(x.s, m.b, { koino: KOINO, szemely: ki.sz, horgony: ki.h })) return x;
    if (meghivoAllapota(x) === 'aktiv') {
      eredmeny = true;
      return { ...x, allapot: 'igazolt', igazolta: { horgony: ki.h, szemely: ki.sz, ido: Date.now() } };
    }
    // ⭐⭐ (Csaba, 2026-12-10 — Éva Lea meghívóját kapta: „a programnak kéne kezelnie, az ilyen eseteket is”): a meghívó már NEM
    // élő (felhasználta, igazolta vagy visszavont, lejárt), és egy MÁSIK ember mutatja be — eddig ez néma volt: se a meghívó, se a
    // belépő nem tudta meg. Most feljegyezzük (a „📮 Meghívóim” és a `meghivok` kimondja), és a kapu a belépőnek is megmondja
    // (`meghivoElfogyott` — a vonal a `KESZ`-ben továbbadja). Személyenként egyszer, legfeljebb 10.
    const sajatja = x.igazolta?.szemely === ki.sz || x.felhasznalta?.horgony === ki.h;
    if (sajatja) return x;
    eredmeny = 'elfogyott';
    // ⚠️ „MÁSIK belépő” csak akkor, ha a meghívót valaki MÁR felhasználta (igazolta) — a visszavont vagy lejárt meghívóval
    // valószínűleg maga a meghívott jön: neki megmondjuk (elfogyott), de nem jegyezzük fel idegenként
    if (!['felhasznalt', 'igazolt'].includes(meghivoAllapota(x))) return x;
    const korabbi = Array.isArray(x.masokProbaltak) ? x.masokProbaltak : [];
    if (korabbi.some((p) => p.szemely === ki.sz) || korabbi.length >= 10) return x;
    masik = { nev: x.nev, allapot: meghivoAllapota(x) };
    return { ...x, masokProbaltak: [...korabbi, { szemely: ki.sz, horgony: ki.h, ido: Date.now() }] };
  }));
  if (masik) {
    kiir(SZIN.nem + '  ⚠ ' + ora() + ' egy MÁSIK belépő is „' + masik.nev + '” meghívójával próbálkozott (az már '
      + (masik.allapot === 'felhasznalt' ? 'felhasznált' : masik.allapot === 'visszavont' ? 'visszavont' : masik.allapot === 'lejart'
        ? 'lejárt' : 'másé') + ') — küldj neki SAJÁT meghívót (📮 Meghívóim)' + SZIN.vege);
  }
  return eredmeny;
}

/**
 * ⭐⭐ D122: AZ AUTOMATIKUS MEGHÍVÁS — az igazolt meghívók belépőit meghívom (a nyilatkozattal), amint a belépésük nálam van (a
 * két tár egyikében), és ha a koino profilt vár, a profiljuk is (különben a következő körben újra). A csere után és az őrjárat
 * minden körében. @returns {Promise<Array<{nev: string, horgony: string}>>} akiket most hívtam meg
 */
let alairasSor = Promise.resolve();
function igazoltMeghivasokAlairasa() {
  // ⛔ SORBAN (mérve, 2026-11-03): két párhuzamos munka (a társ két címe) egyszerre látta az „igazolt” állapotot, és a meghívást
  // kétszer írta alá. Egy folyamatban egyszerre egy aláírás; tételenként a „felhasznált” jel az aláírás után azonnal.
  const lepes = alairasSor.then(igazoltakAlairasaSorban);
  alairasSor = lepes.catch(() => {});
  return lepes;
}
async function igazoltakAlairasaSorban() {
  const varo = (await kiadottMeghivokOlvasasa()).filter((x) => x.allapot === 'igazolt' && azonositoAlaku(x.igazolta?.horgony));
  if (!varo.length) return [];
  await tar.frissit?.();
  await atmeneti.frissit?.();
  const kesz = [];
  for (const x of varo) {
    try {
      if (!(await tagE(tar, KOINO, x.igazolta.horgony).catch(() => ({ igen: false }))).igen) {
        await meghivasVegrehajtasa(x.igazolta.horgony, { nyilatkozat: true });
      }
      await kiadottMeghivokModositasa((lista) => lista.map((y) => (y.i === x.i
        ? { ...y, allapot: 'felhasznalt', felhasznalta: { horgony: x.igazolta.horgony, ido: Date.now() } } : y)));
      kesz.push({ i: x.i, nev: x.nev, horgony: x.igazolta.horgony });
    } catch (hiba) {
      console.warn('igazoltMeghivasokAlairasa - még nem írható alá (a következő körben újra)', { ok: hiba.message });
    }
  }
  return kesz;
}

/**
 * ⭐⭐ D121 MH7 (A): A BELÉPŐ AZONOSSÁG-SZELETE — ha a társ (a bizonyított személyével) nem tag, a belépése még nincs nálam (a
 * két tár egyikében sem), és én tag vagyok (meghívni csak tag tud), függő szelet-kérelem a horgonyára, a társ címével (a
 * kérelem a következő munkában megy, a válasz az átmeneti tárba). Zárt koinoban a kapu korlátozott útja úgyis elhozza — ott a
 * belépés már megvan, és ez nem kér semmit.
 */
async function belepoSzeleteKerese(szemely, tars) {
  if (!azonositoAlaku(szemely?.h)) return false;
  if (await tar.esemeny(szemely.h) || await atmeneti.esemeny?.(szemely.h)) return false;
  const h = await sajatHorgonyom();
  if (!h || !(await tagE(tar, KOINO, h).catch(() => ({ igen: false }))).igen) return false;
  if ((await tagE(tar, KOINO, szemely.h).catch(() => ({ igen: false }))).igen) return false;
  await fuggoKerelemFelvetele({ fajta: 'szelet', kulcs: szemely.h },
    { cimek: tars?.cim ? [{ hoszt: tars.cim, port: Number(tars.port) }] : [] });
  return true;
}

/**
 * ⭐ A MEGHÍVÁS — a `meghiv` parancs (a horgonnyal vagy a rövid alakjával — a kézi út) és az automatikus meghívás közös útja.
 * ⭐ D93/5: ha a koino profilt vár, a meghívás a meghívott profiljának lenyomatát tanúsítja; ⭐ D122: a nyilatkozat (a meghívó
 * kiállításakor tett) az aláírt meghívásba is bekerül.
 */
async function meghivasVegrehajtasa(horgony, { nyilatkozat = false } = {}) {
  await tar.frissit?.();
  const adatok = await allitasAdatai(horgony);
  const profil = await meghivottProfilja(adatok);
  if (profil) adatok.profil = profil;
  if (nyilatkozat) adatok.nyilatkozat = true;
  await meghivas(kornyezet, adatok);
  return { horgony: adatok.horgonya };
}

// ----- a belépő oldala: a meghívóm (a titok — a bizonyítékhoz) és a profilom -----

const meghivomFajl = () => join(alapHely(), KOINO, 'meghivom.json');

async function meghivomOlvasasa() {
  try {
    const j = JSON.parse(await readFile(meghivomFajl(), 'utf8'));
    return j && typeof j.i === 'string' && typeof j.s === 'string' ? j : null;
  } catch { return null; }
}

/**
 * ⭐⭐ D122: A BIZONYÍTÉKOM a kapu személy-körébe — ha egy meghívóval léptem be ide, még nem vagyok tag, és a meghívó nem járt
 * le: az azonosítója és a HMAC a titokkal (a személyemre és a horgonyomra kötve). Különben null (nem utazik semmi).
 */
async function meghivoBizonyitekom() {
  const m = await meghivomOlvasasa();
  if (!m || Date.now() > (m.lejar ?? 0)) return null;
  const h = await sajatHorgonyom();
  if (!h) return null;
  if ((await tagE(tar, KOINO, h).catch(() => ({ igen: false }))).igen) return null;
  return { i: m.i, b: meghivoBizonyitek(m.s, { koino: KOINO, szemely: szerzo, horgony: h }) };
}

// ----- ⭐⭐ M7: a belépés útja — a lépések a lap sávjának (`csereAllapot.js`; a belépő megtalálása, 2026-11-04) -----

/** ⭐ M7: megvan a kapcsolat — ha a társ (a hitelesített tábla-aláírója szerint) a meghívóm készüléke. */
async function belepesKapcsolatFeljegyzese(alairo) {
  if (typeof alairo !== 'string') return;
  const m = await meghivomOlvasasa();
  if (!m || m.alairo !== alairo) return;
  await csereAllapota().modosit((a) => belepesKapcsolata(a, { most: Date.now() }));
}

/**
 * ⭐ M7: egy függő kérelem munkája lement (kiszolgálva, elutasítva vagy ütközve — a társ felelt). A kérelem útján a társ
 * tábla-kulcsát nem kapjuk meg, ezért a meghívóm készülékét másképp ismerjük fel: a jelentkezésem kérelme (MH6 — a koino
 * születése, a meghívó készülékének kopogtatójával; ezt csak a jelentkezésemre visszakopogó társnál választja a munka), vagy a
 * társ címe a meghívó címei közül való (a böngésző-próbán az első munka a lap kérése volt: a zárt kapu elutasította, de a meghívó
 * gépe felelt, és a kérelem `TAGSAG` körében megkapta a bizonyítékomat).
 * @param {Object} fk - a függő kérelem
 * @param {{cim: string, port: number}} tars
 */
async function kerelemKapcsolata(fk, tars) {
  const m = await meghivomOlvasasa();
  if (!m) return;
  const jelentkezes = fk?.fajta === 'szelet' && fk.kulcs === KOINO
    && (fk.kopogtatok ?? []).some((k) => k.fajta === 'keszulek' && k.kulcs === m.alairo);
  const meghivoCime = Array.isArray(m.cimek) && !!tars && m.cimek.includes(tars.cim + ':' + tars.port);
  if (!jelentkezes && !meghivoCime) return;
  await csereAllapota().modosit((a) => belepesKapcsolata(a, { most: Date.now() }));
}

/**
 * ⭐ M7: a címjegyzék-kör jelentkezett — a meghívóm rekeszében (M8, BEP 44 — a fő út) és/vagy a meghívóm készülék-témáján (BEP 5):
 * mikor, hány gép tárolta (a kettő közül a több), mikor jön a következő.
 */
async function belepesJelentkezesFeljegyzese(bejelentesek, rekesz = null) {
  const m = await meghivomOlvasasa();
  if (!m) return;
  const be = (bejelentesek ?? []).find((x) => x.kulcs === 'keszulek:' + m.alairo);
  if (!be && !rekesz) return;
  const most = Date.now();
  const gepek = Math.max(rekesz?.tarolta ?? 0, be?.tarolta ?? 0);
  await csereAllapota().modosit((a) => belepesJelentkezese(a, { gepek, kovetkezo: most + HIRDETES_KOZ, most }));
}

/**
 * ⭐⭐ M8: A BELÉPŐ REKESZE — ha egy meghívóval léptem be ide, a meghívóm még él (M4: addig újítom), és még nem vagyok tag: a
 * címeim (a nyilvános, ha a tükör mérte, és a helyiek a kapum portjával) és a tábla-aláíróm a meghívó rekeszébe (BEP 44 — a
 * kulcspár, a só és a titkosítás a meghívó titkából: `meghivoRekesz.js`). A címjegyzék-kör DHT-munkamenetében.
 * @returns {Promise<{tarolta: number, probalt: number}|null>} null, ha nincs mit kiírni
 */
async function belepoRekeszKiirasa(kliens, { kulso = null, kapuPort = null } = {}) {
  const m = await meghivomOlvasasa();
  if (!m || typeof m.s !== 'string' || Date.now() > (m.lejar ?? 0)) return null;
  if (m.elfogyott) return null;   // ⭐ (2026-12-10): a meghívó gépe szerint elfogyott — nincs kinek jelentkezni
  const b = (await csereAllapota().olvas()).belepes;
  if (b?.tag) return null;
  if (!b) {
    const h = await sajatHorgonyom();
    if (h && (await tagE(tar, KOINO, h).catch(() => ({ igen: false }))).igen) return null;
  }
  const port = Number.isInteger(kapuPort) ? kapuPort : await kapuPortja();
  const cimek = [...(kulso && typeof kulso.cim === 'string' && Number.isInteger(kulso.port) ? [{ hoszt: kulso.cim, port: kulso.port }] : []),
    ...(await helyiCimeim()).map((hoszt) => ({ hoszt, port }))];
  const alairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
  // ⭐⭐ D124 ⑤: a rekesz MINDEN élő változatába (az átmenet alatt kettőbe — a régi meghívó gép a régit nézi, az új az újat); a
  // tárolók száma a legjobb változaté (a jelentkezés kimondásához).
  let tarolta = 0, probalt = 0;
  for (const n of eloAlakok('rekesz')) {
    const r = await kliens.kozzetesz(await rekeszBejegyzes(m.s, { cimek, alairo, most: Date.now() }, n));
    tarolta = Math.max(tarolta, r.tarolta ?? 0);
    probalt += r.probalt ?? 0;
  }
  return { tarolta, probalt };
}

/**
 * ⭐⭐ M7: A BELÉPÉS KÖVETÉSE a háztartásban — ha egy meghívóval léptem be ide: a feljegyzés (ha a lap nem írta — egy régebben
 * elfogadott meghívónál; ha már tag vagyok, a lap semmit nem mutat), és ha közben tag lettem: a „bent vagy” (egyszer), a naplósor
 * és (B5 (b)) a készülék értesítése — a lapot közben bezárhatták. ⚠️ Az értesítés csak akkor marad el, ha a készülék értesítését
 * kifejezetten kikapcsolták: egy friss belépőnek még nincs beállítása (az alapja „ki”), és épp ő az, aki a lapot bezárva vár.
 * @returns {Promise<boolean>} tag lett-e most
 */
/**
 * ⭐⭐ D132 (①c (A)): A HALASZTOTT BEKAPCSOLÓDÁS — ha a meghívóm a szülő tagjaként bekapcsolódásra szólt, de a gyermek születése a
 * beillesztéskor még nem volt meg: amint megjött (az első csere hozza), a szülő példányán át bekapcsolódom (a múltam és a pontjaim
 * jönnek); a horgonyom ettől a bekapcsolódás, és a meghívóm bizonyítéka arra szól. Ha nem megy (pl. a pontjaim nem férnek — KZ3),
 * kimondja, és nem próbálja újra (a szülőben, a gyermek koinó-kártyájának „🌿 Bekapcsolódom ide…” pontjával intézhető — D138 ④). Az őrjárat körében, a belépés követése előtt.
 * @returns {Promise<boolean>} most kapcsolódtam-e be
 */
async function halasztottBekapcsolodas(jel = '') {
  const m = await meghivomOlvasasa();
  const P = m?.bekapcsolodas?.szulo;
  if (!azonositoAlaku(P) || m.bekapcsolodas.hiba || m.bekapcsolodas.kesz) return false;
  if (await sajatHorgonyom()) return false;
  if (!(await koinoSzuletese())) return false;   // a gyermek születése még nincs meg — a következő körben újra
  try {
    const k = await (await koinoPeldanyEgyszer(P)).bekapcsolodasVegrehajtasa(KOINO);
    await writeFile(meghivomFajl(), JSON.stringify({ ...m, bekapcsolodas: { ...m.bekapcsolodas, kesz: Date.now() } }), 'utf8');
    kiir(SZIN.jo + '  ✅ ' + ora() + ' ' + jel + 'a meghívóm koinojának születése megjött — bekapcsolódtam (a szülőből: a hozott pontjaim '
      + k.hozottOsszeg + ')' + SZIN.vege);
    return true;
  } catch (hiba) {
    await writeFile(meghivomFajl(), JSON.stringify({ ...m, bekapcsolodas: { ...m.bekapcsolodas, hiba: hiba.message } }), 'utf8');
    kiir(SZIN.nem + '  ⚠ ' + ora() + ' ' + jel + 'a bekapcsolódás nem ment: ' + hiba.message + ' — a szülőben, a téren a gyermek kártyájának ☰'
      + ' „🌿 Bekapcsolódom ide…” pontjával (vagy a bekapcsolodas paranccsal) intézd el' + SZIN.vege);
    return false;
  }
}

/**
 * ⭐ (2026-12-10 — Csaba: Éva Lea meghívóját kapta, „a programnak kéne kezelnie, az ilyen eseteket is”): A MEGHÍVÓM ELFOGYOTT — a
 * meghívó gépe azt mondta a kapuban, hogy ezt a meghívót már más felhasználta (vagy visszavonták, lejárt). Feljegyzem (a meghívóm
 * fájljában és a belépés útjában — a lap kimondja), és egyszer kiírom. Ha egy új meghívót másolnak be, a fájl lecserélődik (a jel
 * elmúlik), a belépés és az azonosság marad (`meghivoElfogadasa` — `belepesHaNincs`).
 */
async function meghivoElfogyottFeljegyzese() {
  const m = await meghivomOlvasasa();
  if (!m || m.elfogyott) return;
  const most = Date.now();
  await writeFile(meghivomFajl(), JSON.stringify({ ...m, elfogyott: most }), 'utf8');
  try { await csereAllapota().modosit((x) => (x.belepes ? { ...x, belepes: { ...x.belepes, elfogyott: most } } : x)); }
  catch (hiba) { console.warn('meghivoElfogyottFeljegyzese - a belépés útja nem frissült', { ok: hiba.message }); }
  // ⭐ (Csaba, 2026-12-10: „nem szeretném, ha a háttérben dolgozzon feleslegessen egy koino”): a jelentkezés (a meghívó gépén
  // kopogtat, a meghívó lejártáig élne) most lezárul — ahogy a tagsággal is (`belepesKovetese`); a meghívó rekeszébe sem írunk
  // többet (`belepoRekeszKiirasa`). Egy új meghívó bemásolása újra felveszi.
  try {
    let ny = await kerelmekOlvasasa();
    for (const x of ny.fuggo.filter((y) => y.fajta === 'szelet' && y.kulcs === KOINO
      && (y.kopogtatok ?? []).some((k) => k.fajta === 'keszulek' && k.kulcs === m.alairo))) {
      ny = kerelemLezarasa(ny, x.az, 'a meghívó elfogyott', most);
    }
    await kerelmekIrasa(ny);
  } catch (hiba) { console.warn('meghivoElfogyottFeljegyzese - a jelentkezés lezárása nem ment', { ok: hiba.message }); }
  kiir(SZIN.nem + '  ⚠ ' + ora() + ' a meghívómat már más felhasználta (vagy visszavonták) — kérj SAJÁT meghívót attól, aki '
    + 'meghívott, és azt másold be (a belépésem és az azonosságom megmarad)' + SZIN.vege);
}

async function belepesKovetese(jel = '') {
  const m = await meghivomOlvasasa();
  if (!m) return false;
  const a = await csereAllapota().olvas();
  if (a.belepes?.tag) return false;
  const h = await sajatHorgonyom();
  const tag = h ? (await tagE(tar, KOINO, h).catch(() => ({ igen: false }))).igen : false;
  const elfogadva = Number.isFinite(m.ido) ? m.ido : Date.now();
  if (!a.belepes || a.belepes.elfogadva !== elfogadva) {
    await csereAllapota().modosit((x) => belepesKezdete(x, { elfogadva, lejar: m.lejar ?? null, tag: tag ? elfogadva : null }));
    return false;
  }
  if (!tag) return false;
  await csereAllapota().modosit((x) => belepesTagsaga(x, { most: Date.now() }));
  kiir(SZIN.jo + '  ✅ ' + ora() + ' ' + jel + 'bent vagyok a koinoban — a meghívóm befogadott (tag lettem)' + SZIN.vege);
  // ⭐ M4: a jelentkezés (a meghívó lejáratáig élne) a tagsággal lezárul
  try {
    let ny = await kerelmekOlvasasa();
    for (const x of ny.fuggo.filter((y) => y.fajta === 'szelet' && y.kulcs === KOINO
      && (y.kopogtatok ?? []).some((k) => k.fajta === 'keszulek' && k.kulcs === m.alairo))) {
      ny = kerelemLezarasa(ny, x.az, 'tag lettem', Date.now());
    }
    await kerelmekIrasa(ny);
  } catch (hiba) { console.warn('belepesKovetese - a jelentkezés lezárása nem ment', { ok: hiba.message }); }
  try {
    const nyers = await ertesitesTarolo(KOINO).beallitasOlvas();
    if (nyers?.globalis?.emailErtesites !== false) {
      await keszulekErtesitese([{ cim: 'koino — bent vagy', szoveg: 'Bent vagy a koinoban — a meghívód befogadott, jönnek a gondolatok.' }]);
    }
  } catch (hiba) {
    console.warn('belepesKovetese - az értesítés nem ment', { ok: hiba.message });
  }
  return true;
}

/** ⭐ D121 (②): a tagságom ebben a koinoban — a belépő lapjának (a horgonyom, tag vagyok-e). */
async function tagsagAllapotom() {
  await tar.frissit?.();   // a meghívást az őrjárat hozza — a hosszan futó felület így látja (D100)
  const h = await sajatHorgonyom();
  if (!h) return { horgony: null, tag: false, ok: 'még nincs belépésed' };
  const r = await tagE(tar, KOINO, h).catch((hiba) => ({ igen: false, ok: hiba.message }));
  return { horgony: h, tag: !!r.igen, ok: r.ok ?? null };
}

/**
 * ⭐⭐ D122: A PROFILOM a lapnak — a legutóbbi profilom mezői (a darabjából), az előtöltés (a meghívóból: a meghívó által beírt
 * név), a koino kötelező mezői, és hogy be vagyok-e lépve / tag vagyok-e (a lap ebből dönti el, felkínálja-e az űrlapot).
 * ⭐⭐ D128 (⑤ — a terep lelete): `kezelo` — ez-e a kezelő készülékem. Az „Az adataid” űrlapot a lap MAGÁTÓL csak a kezelőn kínálja
 * fel: egy felvett készülék nem tudhatja biztosan, van-e már profilom (a kezelő írta, és a csere csak később hozza el) — a
 * terepen a telefon épp ebben a résben kérte. A felvett készüléken a menüből („eember beállítások”) ugyanúgy megadható.
 */
async function profilomAllapota() {
  await tar.frissit?.();
  const h = await sajatHorgonyom();
  const szuletes = await koinoSzuletese();
  const kotelezo = Array.isArray(szuletes?.adat?.profil) ? szuletes.adat.profil : [];
  const m = await meghivomOlvasasa();
  let mezok = null;
  if (h) {
    const p = (await entitasEsemenyei(tar, KOINO, h)).filter((y) => y.tipus === 'Profil' && y.szerzo === szerzo)
      .sort((a, b) => b.sorszam - a.sorszam)[0];
    if (p) {
      try { mezok = JSON.parse(new TextDecoder().decode(await fajlBlobTarolo(KOINO).olvas(p.adat.lenyomat)))?.mezok ?? {}; }
      catch { mezok = {}; }
    }
  }
  const tag = h ? (await tagE(tar, KOINO, h).catch(() => ({ igen: false }))).igen : false;
  return { belepve: !!h, kezelo: !azonossagKulcspar.kezeloNelkul, tag, mezok, elotoltes: { nev: m?.nev ?? null }, kotelezo,
    meghivoval: !!m };
}

/** ⭐ D93/1: figyelmeztetés, ha a saját eseményem a tagságom miatt nem számít (D19: nem vád, hiány). */
async function tagsagFigyelmeztetes() {
  const h = await sajatHorgonyom();
  const r = h ? await tagE(tar, KOINO, h) : { igen: false, ok: 'még nincs belépésed' };
  if (r.igen) return;
  kiir(SZIN.nem + '⚠️ Nem vagy (ellenőrzött) tag — ez az eseményed NEM számít a döntésben, amíg nem kapsz meghívást'
    + ' (D93/1).' + SZIN.vege + SZIN.halvany + ' ' + r.ok + (h ? '' : ' · node koino.js belep') + SZIN.vege);
}

/**
 * ⭐⭐ A FÁJL-RÉSZ EGY CSERE-KÖRHÖZ (5.7 / a szállítás).
 *
 * Két dolgot ad a cserének: **mit kérdezek** (a hiányzó fájljaim korlátos listája) és
 * **mit válaszolok** (a kérdezettek közül mi van meg nálam).
 *
 * ⚠️ A KÉRELEM ÖSSZEÁLLÍTÁSA ÁLLAPOT-SZÁMÍTÁS, tehát nem ingyen van — de **körönként
 * egyszer** fut, nem társanként: egyszer állítjuk össze, és mindenkinek ugyanazt adjuk.
 *
 * @returns {Promise<{kerelem: Array<string>|null, valasz: Function, olvas: Function}>}
 */
/**
 * ⭐ D72: egy szöveg-darab olvasója a fájl-igényhez — a darab bájtjaiból a szöveg (ha megvan).
 * ⚠️ A fájl-tár olvasása ellenőrzi a lenyomatot; egy sérült darab hiánynak számít, nem szövegnek.
 */
function szovegOlvasoKeszites(blob) {
  return async (lenyomat) => {
    const bajtok = await blob.olvas(lenyomat);
    if (!bajtok) return null;
    try { return szovegDarabbol(bajtok); } catch { return null; }
  };
}

/**
 * ⭐⭐ D119 (①b): a koino-verzió kártya kódjának olvasója a fájl-igényhez és a törzshöz — a jegyzék a hivatkozásából (ha
 * megvan, és jegyzék alakú; a fájl-tár olvasása a lenyomatot ellenőrzi).
 */
function kodOlvasoKeszites(blob) {
  return (hivatkozas) => kodJegyzekOlvasasa(hivatkozas, (l) => blob.olvas(l));
}

/**
 * ⭐⭐ D119 (①b): mely törzs-fájlokat VÁROK egy entitástól — a saját tudásomból: a koino-verzió kártyánál a jegyzék, és ha
 * már megvan, a fájljai. A kérő egy hosszú (64-nél több fájlos) törzsből csak ezeket hozza el. null: nem kártya — a régi,
 * 64-es határ.
 */
const torzsElvartEmlek = new Map();   // kulcs → { e, ido } — a kérő minden megjött fájl után újra kérdez (a jegyzékért)
async function torzsEntitasa(kulcs) {
  let m = torzsElvartEmlek.get(kulcs);
  if (!m || Date.now() - m.ido > 60 * 1000) {
    const { allapot } = await kepetKeszit();
    m = { e: allapot.entitasok.get(kulcs) ?? null, ido: Date.now() };
    if (torzsElvartEmlek.size >= 64) torzsElvartEmlek.clear();
    torzsElvartEmlek.set(kulcs, m);
  }
  return m.e;
}
async function torzsElvartja(kulcs, teljes = false) {
  const e = await torzsEntitasa(kulcs);
  if (!e?.koinoVerzio) return null;
  const blob = fajlBlobTarolo(KOINO);
  // ⭐ D120: a kártya kód-csomagja egy elem — a nem vállaló (és nem kérő) csak a jegyzéket várja
  if (!teljes && !(await torzsTeljesen(e)).kod) return new Set([e.koinoVerzio.kod.lenyomat]);
  return new Set(await torzsLenyomatai(e, (x) => blob.olvas(x), kodOlvasoKeszites(blob)));
}

/** ⭐ D120: mi jön határ nélkül egy entitás törzséből — a vállalt (pontot tettem rá) és a „mindent” készülék mindent hoz. */
async function torzsTeljesen(e) {
  const mindent = (await kiszolgalasBeallitas()).mindent;
  const vallalt = mindent || (e?.hozzajarulok?.get(szerzo)?.pont ?? 0) > 0;
  const b = vallalt ? null : await torzsHatarBeallitasa();
  return { vallalt, b, kod: vallalt || !!b?.kertek.has(KOD_ELEM + e?.azonosito) };
}

/**
 * ⭐ D120: a törzs-kérelem szabálya egy entitásra (`vonal.js` `torzsSzabaly`): a fájlonkénti korlát (a szöveg-darab és a
 * jegyzék mindig, a kért és a vállalt határ nélkül, a többi a határig) és a kihagyás (a már ismerten határ fölötti, nem kért).
 */
async function torzsSzabalya(kulcs) {
  const e = await torzsEntitasa(kulcs);
  const t = await torzsTeljesen(e);
  if (t.vallalt) return null;
  const mindig = new Set([e?.szoveg?.lenyomat, e?.koinoVerzio?.kod?.lenyomat].filter((l) => typeof l === 'string'));
  const hatar = t.b.hatar;
  return {
    korlat: (l) => (mindig.has(l) || t.b.kertek.has(l) || (t.kod && !mindig.has(l)) ? null : hatar),
    kihagy: (l) => !mindig.has(l) && !t.b.kertek.has(l) && t.b.nagyok.has(l)
  };
}

/** ⭐ D120: a törzs-kérelem eredményéből a határ fölötti fájlok (a jegyzékbe). */
async function torzsTulNagyai(r) {
  return tulNagyokFeljegyzese((r?.fajlok ?? []).filter((f) => Number.isSafeInteger(f?.tulNagy)).map((f) => [f.lenyomat, f.tulNagy]));
}

/**
 * ⭐ D72: egy randevún megérkezett fájlból kiderülhet, hogy más fájlok is kellenek — ha a fájl
 * egy SZÖVEG-DARAB, a benne hivatkozott (nálunk még hiányzó) képek. Így a kép ugyanabban a
 * randevúban jön, mint a szöveg, nem egy bulival később.
 * ⚠️ Csak az lehet szöveg-darab, ami JSON-szöveggel vagy -tömbbel kezdődik (`"` vagy `[`);
 * egy kép bájtjait nem próbáljuk szövegként olvasni.
 * ⛔ Legfeljebb `hany`-at ad (a randevú kérés-kerete, `fajlRandevu`): amint megvan, nem járjuk
 * tovább a darabot — a többi a következő körben igény lesz.
 */
function szovegKepeiKeresre(blob) {
  return async (lenyomat, hany = Infinity) => {
    if (hany <= 0) return [];
    const bajtok = await blob.olvas(lenyomat);
    if (!bajtok || (bajtok[0] !== 0x5b && bajtok[0] !== 0x22)) return [];
    let szoveg;
    try { szoveg = szovegDarabbol(bajtok); } catch { return []; }
    if (!Array.isArray(szoveg)) return [];
    const kellenek = [];
    for (const blokk of szoveg) {
      if (kellenek.length >= hany) break;
      const l = lenyomatUrlbol(blokk?.url);
      if (l && !kellenek.includes(l) && !(await blob.van(l))) kellenek.push(l);
    }
    return kellenek;
  };
}

// ===================================
// ⭐⭐ D112 ① (F3): A FÁJL-TÁR KERETE — a nem vállalt törzs (szöveg-darab, fájl) átmeneti
// ===================================
//
// A törzs a fájl-tárba kerül (a csere randevúja, a törzs-kérelem — a lap, később a felderítés), és eddig ott is maradt,
// akkor is, ha az entitást nem vállalom. Most: ami nem VÉDETT — a vállalt entitások törzse (a pont, a saját létrehozás, a
// vállalás kifutása — `fajlIgenyek` `vallaltLenyomatok`), a profil-darabok, és a friss (`FAJL_FRISS`) —, az együtt
// legfeljebb `FAJL_ATMENETI_KORLAT`; fölötte a legrégebben érintett megy (a felület a megmutatott fájlt megérinti). A
// „mindent” készülék (D83/2) mindent tart. A tartalom-címzés miatt bármikor újra elhozható. Ritkítva fut
// (`FAJL_TAKARITAS_KOZ`): az őrjárat körében és a törzs-kérelem után; a `tomorit` kényszeríti. A próbák:
// `KOINO_FAJL_ATMENETI` (bájt), `KOINO_FAJL_FRISS` (ms).
const FAJL_TAKARITAS_KOZ = 10 * 60 * 1000;
let utolsoFajlTakaritas = 0;
const kornyezetSzam = (nev, alap) => (process.env[nev] !== undefined && Number(process.env[nev]) >= 0 ? Number(process.env[nev]) : alap);

/** @returns {Promise<null|{torolt: number, felszabadult: number, atmenetiMeret: number, mindent?: boolean, terv?: Object}>} */
async function fajlTarTakaritasa({ kenyszer = false, proba = false } = {}) {
  if (!kenyszer && Date.now() - utolsoFajlTakaritas < FAJL_TAKARITAS_KOZ) return null;
  utolsoFajlTakaritas = Date.now();
  if ((await kiszolgalasBeallitas()).mindent) return { torolt: 0, felszabadult: 0, atmenetiMeret: 0, mindent: true };
  const blob = fajlBlobTarolo(KOINO);
  const { allapot, javaslatok, esemenyek } = await kepetKeszit();
  const vallalas = await sajatVallalasa(allapot);
  // ⭐ D112 ④: a felderítés RÖGZÍTETT entitásainak törzse is védett (a felderítés saját keretében számol, nem itt).
  await atmeneti.frissit();
  const rogzitett = atmeneti.rogzitettKulcsok?.() ?? new Set();
  const { vallaltLenyomatok } = await fajlIgenyek(allapot, (l) => blob.van(l), {
    szerzo, javaslatok, szovegOlvas: szovegOlvasoKeszites(blob), kodOlvas: kodOlvasoKeszites(blob),
    vallaltE: (e) => !!e && ((e.hozzajarulok?.get(szerzo)?.pont ?? 0) > 0 || e.szerzo === szerzo || vallalas.szeletek.has(e.azonosito)
      || rogzitett.has(e.azonosito))
  });
  const vedett = new Set(vallaltLenyomatok);
  for (const e of esemenyek ?? []) if (e?.tipus === 'Profil' && typeof e.adat?.lenyomat === 'string') vedett.add(e.adat.lenyomat);
  const terv = fajlTakaritasTerve(await blob.allapot(), { vedett,
    korlat: kornyezetSzam('KOINO_FAJL_ATMENETI', FAJL_ATMENETI_KORLAT), friss: kornyezetSzam('KOINO_FAJL_FRISS', FAJL_FRISS) });
  if (proba) return { torolt: 0, felszabadult: terv.felszabadul, atmenetiMeret: terv.atmenetiMeret, terv };
  let torolt = 0;
  for (const l of terv.torlendo) if (await blob.torol(l)) torolt++;
  return { torolt, felszabadult: terv.felszabadul, atmenetiMeret: terv.atmenetiMeret };
}

async function fajlResz() {
  const blob = fajlBlobTarolo(KOINO);
  const megvanE = (l) => blob.van(l);
  // ⭐⭐ D84/1 (a bekapcsolás): A TÖRZS KORLÁTJA — a szöveg-darabot és a fájlokat alapból csak a VÁLLALT entitásaimra szolgálom
  // ki (amire pontot tettem); a „mindent” beállítás (D83/2) mindent kiad. Az eseményeket kiszolgálja, akinél megvannak — a
  // törzs a vállalóé. ⚠️ Ha a vállalás nem állt össze, semmit nem adunk ki (alapból), nem mindent.
  const mindent = (await kiszolgalasBeallitas()).mindent;
  let kiadhato = mindent ? null : new Set();
  // ⭐ D120: a fájlonkénti korlát (lenyomat → bájt; az igényben nem szereplő — a randevún megjött szöveg képei — a határig)
  const korlatok = new Map();
  const igenyben = new Set();
  let kerhetok = [];

  let kerelem = [];
  try {
    const { allapot, javaslatok } = await kepetKeszit();
    const jegyzo = fajlJegyzekTarolo(KOINO);
    // ⭐ D72: a szöveg-darabok és a javaslatok új szövege is igény; a meglévő szöveg képei is.
    // ⭐ D120: a törzs-határ — a „mindent” készülék mindent hoz (a nagy szeletek teljes tartója).
    const igeny = await fajlIgenyek(allapot, megvanE,
      { szerzo, javaslatok, szovegOlvas: szovegOlvasoKeszites(blob), kodOlvas: kodOlvasoKeszites(blob),
        ...(mindent ? {} : await torzsHatarBeallitasa()) });
    const { hianyzok, vallaltLenyomatok } = igeny;
    kerhetok = igeny.kerhetok ?? [];
    for (const h of hianyzok) {
      igenyben.add(h.lenyomat);
      if (Number.isSafeInteger(h.korlat)) korlatok.set(h.lenyomat, h.korlat);
    }
    if (!mindent) kiadhato = vallaltLenyomatok;
    // ⭐ A RITKÁBBAT ELŐBB (Csaba döntése) — a jelzés a korábbi bulikból már megvan.
    kerelem = kerelemOsszeallitasa(ritkasagSzerint(hianyzok, await jegyzo.olvas()));
  } catch (hiba) {
    // ⚠️ A fájl-réteg hibája NE döntse el az esemény-cserét — a két réteg külön él (D3).
    console.warn('fajlResz - a kérelem nem állt össze', { hiba: hiba.message });
  }

  return {
    // ⚠️ A `valasz` MINDIG megvan (ez a képesség), a `kerelem` lehet üres — a
    // szimmetria a képességen múlik, nem azon, hogy épp van-e mit kérnem.
    // (a próbák a randevú fájl-KÉRÉSÉT kikapcsolhatják — `KOINO_RANDEVU_FAJL=0` —, hogy egy másik út, a felderítés törzse,
    //  egymagában legyen mérhető; a kiszolgálás marad)
    kerelem: kerelem.length && process.env.KOINO_RANDEVU_FAJL !== '0' ? kerelem : null,
    valasz: (kertek) => fajlValaszOsszeallitasa(kertek, async (l) => (!kiadhato || kiadhato.has(l)) && megvanE(l)),
    // ⭐ ÉS A BÁJTOK KISZOLGÁLÁSA (5.7 / B): a cserét kezdeményező fél is forrás lehet — D84/1: csak a kiadható.
    olvas: (lenyomat) => (!kiadhato || kiadhato.has(lenyomat) ? blob.olvas(lenyomat) : null),
    // ⭐ D120: a randevú fájlonkénti korlátja (null: a régi fájl-korlát), és ami a határ miatt csak kérésre jön
    fajlKorlat: mindent ? null : (l) => (korlatok.has(l) ? korlatok.get(l) : (igenyben.has(l) ? null : torzsHatar())),
    kerhetok
  };
}

// ===================================
// ⭐⭐ D120: A TÖRZS-HATÁR (Csaba ötlete és döntése, 2026-10-29)
// ===================================
//
// A nem vállalt entitás törzséből böngészés közben elemenként csak a határ alatti jön magától (`fajlIgeny.js`); a nagyobbat
// a letöltő az első szeletnél felismeri, és itt jegyezzük meg (a lap és a `torzs` parancs ebből mutatja, a fájl-igény ebből
// nem kéri újra); a kért elem (a „kattintás” — `torzsElemKerese`) határ nélkül jön, a következő cserével.

/** A határ (bájt) — a próbák a környezetből szűkíthetik (`KOINO_TORZS_HATAR`). */
function torzsHatar() {
  return kornyezetSzam('KOINO_TORZS_HATAR', TORZS_HATAR) || TORZS_HATAR;
}

/** A helyi jegyzék (a nagyok és a kértek) a fájl-igény beállításához. */
async function torzsHatarBeallitasa() {
  const j = torzsElemJegyzek(await torzsElemTarolo(KOINO).olvas());
  return { hatar: torzsHatar(), nagyok: new Map(Object.entries(j.nagy).map(([l, v]) => [l, v.teljes])),
    kertek: new Set(Object.keys(j.kert)) };
}

// ⚠️ A jegyzéket a folyamat párhuzamos munkái írják (a kör minden társával egyszerre): az olvasás–írás sorban megy.
let torzsElemSor = Promise.resolve();
function torzsElemModositasa(fn) {
  const kesz = torzsElemSor.then(async () => {
    const t = torzsElemTarolo(KOINO);
    await t.ir(fn(await t.olvas()));
  });
  torzsElemSor = kesz.catch(() => {});
  return kesz;
}

/** ⭐ D120: a határ fölöttinek talált fájlok mérete a jegyzékbe ([lenyomat, teljes] párok — a randevúból, a törzs-kérelemből). */
async function tulNagyokFeljegyzese(parok) {
  const jo = (parok ?? []).filter((p) => Array.isArray(p) && typeof p[0] === 'string' && Number.isSafeInteger(p[1]));
  if (jo.length) await torzsElemModositasa((j) => nagyokFeljegyzese(j, jo));
  return jo.length;
}

/**
 * ⭐ D120: a KÉRHETŐ törzs-elemek — ami a határ miatt nem jön magától (a fájl-igény kérhető listája: a határ fölöttinek talált
 * fájlok a méretükkel, és a kártyák kód-csomagja), egy entitásra szűkítve, ha megadják; és a kért elemek.
 * @param {string|null} [entitas]
 */
async function torzsKerhetoi(entitas = null) {
  const blob = fajlBlobTarolo(KOINO);
  const { allapot, javaslatok } = await kepetKeszit();
  const b = await torzsHatarBeallitasa();
  const mindent = (await kiszolgalasBeallitas()).mindent;
  const { kerhetok } = mindent ? { kerhetok: [] } : await fajlIgenyek(allapot, (l) => blob.van(l),
    { szerzo, javaslatok, szovegOlvas: szovegOlvasoKeszites(blob), kodOlvas: kodOlvasoKeszites(blob), ...b });
  const lista = entitas ? kerhetok.filter((k) => k.entitas === entitas || (k.entitasok ?? []).includes(entitas)) : kerhetok;
  return { hatar: b.hatar, mindent, kerhetok: lista, kertek: [...b.kertek] };
}

/**
 * ⭐⭐ D120: A KÉRÉS (a „kattintás”) — egy entitás kérhető elemei (vagy egy megnevezett eleme: a fájl lenyomata, vagy `kod` —
 * a kártya kód-csomagja) a kért elemek közé, és egy függő törzs-kérelem az entitásra (az őrjárat viszi a tartóhoz); a randevú
 * is határ nélkül kéri őket. A következő csere hozza el. A parancs (`torzs`) és a lap (`POST /api/torzs`) ugyanezt hívja.
 * @param {string} entitas - a teljes azonosító
 * @param {string|null} [elem] - egy fájl lenyomata, `kod`, vagy semmi (az entitás minden kérhető eleme)
 */
async function torzsElemKerese(entitas, elem = null) {
  const { kerhetok } = await torzsKerhetoi(entitas);
  let kulcsok;
  if (elem === 'kod') kulcsok = [KOD_ELEM + entitas];
  else if (typeof elem === 'string' && /^[A-Za-z0-9_-]{43}$/.test(elem)) kulcsok = [elem];
  else if (elem) throw new Error('Melyik elem? Egy fájl lenyomata (43 jel), vagy „kod” (a kártya kódja).');
  else kulcsok = kerhetok.map((k) => k.elem);
  if (!kulcsok.length) return { kulcsok, fuggo: null, nincs: true };
  for (const k of kulcsok) await torzsElemModositasa((j) => elemKerese(j, k));
  let fuggo = null;
  try {
    const { r } = await fuggoKerelemFelvetele({ fajta: 'torzs', kulcs: entitas }, { dht: false });
    fuggo = r?.az ?? null;
  } catch (hiba) {
    console.warn('torzsElemKerese - a függő kérelem nem vehető fel', { ok: hiba.message });
  }
  return { kulcsok, fuggo };
}

// ⚠️ ITT ÁLLT 2026-09-26-IG A `fajlokElhozasa` ÉS A `fajlAtvitelKiirasa`: a kör UTÁN, TCP-n
// hozták el a hiányzó fájlokat, több forrásból egyszerre (D68). ⛔ A D69/2 óta nincs TCP a
// készülékek között — a fájl a résen jön, a randevún (`csaladMunkaKeszito`); a több forrás a D114 óta ott (lent).

// ⭐⭐ D114 (T1): A KÖZÖS MUNKA-JEGYZÉK — a folyamat minden fájl-hozatala (a randevú, a kérelem törzse) ezen át: ugyanaz a
// fájl két tartótól egy munkamegosztáson jön (a 79. mérés: e nélkül minden szelet kétszer, ×1,0), és itt áll a „3 egyidejű
// átvitel” (Csaba, 2026-09-13).
const fajlMunkak = kozosMunkaJegyzek();

// ⚠️ A birtoklás jegyzetét a folyamat párhuzamos munkái írják (a kör minden társával egyszerre): az olvasás–írás sorban megy,
// különben két munka egymás hírét írná felül.
let fajlJegyzetSor = Promise.resolve();
function fajlJegyzetModositasa(fn) {
  const kesz = fajlJegyzetSor.then(async () => {
    const jegyzo = fajlJegyzekTarolo(KOINO);
    await jegyzo.ir(birtoklasTakaritasa(fn(await jegyzo.olvas())));
  });
  fajlJegyzetSor = kesz.catch(() => {});
  return kesz;
}

/**
 * Amit a cserén a fájlokról tanultunk, azt elrakjuk — **helyi feljegyzés** (3. szabály):
 * sosem terjed, és csak azt mondja meg, **kitől érdemes kérni**.
 * ⭐ D114 (T5): a társ neve a hitelesített tábla-aláírója (ha van), mellette a címe — az aktív gyűjtés ezen hívja fel.
 */
async function fajlTanulsag(tarsNeve, fajlokNala, cim = null) {
  if (!Array.isArray(fajlokNala) || !fajlokNala.length) return 0;
  await fajlJegyzetModositasa((j) => birtoklasBeolvasztasa(j, tarsNeve, fajlokNala, Date.now(), cim));
  return fajlokNala.length;
}

/**
 * ⭐ D114 (T2 (B)): a kör fájl-forrás céljai — a befejezetlen letöltések (a részleges mappa; a méretet az első szelet mondja
 * meg, tehát ami így maradt, több szeletes), a ritkább előbb (kevesebb ismert tartó), és a jegyzetből a körben még nem
 * szereplő, nem romlott, címmel ismert tartóik (`aktivForrasok`).
 * @param {Array<{alairo?: string}>} celok - a kör eddigi céljai
 * @returns {Promise<Array<{alairo: string, cim: string, port: number, lenyomat: string}>>}
 */
async function aktivFajlForrasCeljai(celok) {
  const blob = fajlBlobTarolo(KOINO);
  const befejezetlen = [];
  for (const l of (await blob.reszlegesLenyomatok()).slice(0, 256)) if (!(await blob.van(l))) befejezetlen.push(l);
  if (!befejezetlen.length) return [];
  const jegyzet = await fajlJegyzekTarolo(KOINO).olvas();
  const tartok = (l) => Object.keys(jegyzet[l]?.tarsak ?? {}).length;
  befejezetlen.sort((a, b) => tartok(a) - tartok(b) || (a < b ? -1 : 1));
  return aktivForrasok(befejezetlen, jegyzet, new Set(celok.map((c) => c.alairo).filter(Boolean)));
}

/**
 * ⭐ D114 (T3–T4): a randevú forrás-tudása egy társról — a birtoklás jegyzetéből.
 *   · `valaszthato` — kérjük-e ezt a fájlt ettől a társtól: ha tőle (is) romlottan jött, és van más, ismert, nem bukott
 *     tartója, nem (29/c); ha nincs, felejtünk (egy bukás nem zárhatja el végleg az utat);
 *   · `turelem` — a fájl ismert tartóinak számából (D68/2: egy forrásnál kitartunk, sokkal nem);
 *   · `eredmeny` — a megjött fájl jegyzete törlődik (a tanulság tárgytalan, a birtokosai sem kellenek már); a romlott
 *     lezárás a próbálkozás MINDEN adóját feljegyzi ehhez a fájlhoz (nem rangsor: fájlonként, és nem vád).
 */
function fajlForrasTudas(tarsNeve) {
  return {
    async valaszthato(lenyomat) {
      const elem = (await fajlJegyzekTarolo(KOINO).olvas())[lenyomat];
      if (!elem?.romlott?.[tarsNeve]) return true;
      return valaszthatoForrasok(Object.keys(elem.tarsak ?? {}), elem.romlott).includes(tarsNeve)
        || !Object.keys(elem.tarsak ?? {}).some((t) => t !== tarsNeve && !elem.romlott[t]);
    },
    async turelem(lenyomat) {
      const elem = (await fajlJegyzekTarolo(KOINO).olvas())[lenyomat];
      return turelemForrasokbol(Object.keys(elem?.tarsak ?? {}).length);
    },
    async eredmeny(lenyomat, e, adok) {
      if (e?.kesz) {
        await fajlJegyzetModositasa((j) => { const uj = { ...romlottFelejtes(j, lenyomat) }; delete uj[lenyomat]; return uj; });
      } else if (e?.romlott && Array.isArray(adok) && adok.length) {
        await fajlJegyzetModositasa((j) => romlottJegyzes(j, lenyomat, adok));
      }
    }
  };
}

/**
 * A jelenlegi állapot és a javaslatok, adott időpontra.
 *
 * ⚠️ A TÁR ÉS A KOINO PARAMÉTER (5.6). Alapból az indításkori — így a parancssor minden
 * hívása változatlan maradt —, de a **felület** átadja az ÉPP AKTÍV koinoét, mert ott
 * futás közben lehet váltani. *Enélkül a lap a tér másik koinoján is az indításkori
 * állapotot számolná: némán rossz adatot mutatna, nem hibát.*
 */
/**
 * ⭐ D85/5: egy javaslat-entitás DÖNTÉSÉNEK azonosítója — a töredéké a csoportja (a `Javaslat`
 * esemény), minden másé önmaga. A felület a kártya azonosítóját küldi; a döntés a csoporté.
 */
function dontesAzonositoja(allapot, azonosito) {
  return allapot.entitasok.get(azonosito)?.toredek?.csoport ?? azonosito;
}

async function kepetKeszit(napokMulva = 0, melyikTar = tar, melyikKoino = KOINO) {
  // ⭐ B/2: a két tárból (az átmeneti csak a saját koinonké — a belépő tér más koinoinál nincs).
  const { esemenyek, csakAtmeneti } = await ketTarBemenete(melyikTar, melyikTar === tar ? atmeneti : null,
    melyikKoino);
  // ⭐ A szigorú (b) alatt (D97): amit nem tartok, annak a pontjai ismeretlenek — a D14 nem tüntetheti el (72. mérés).
  // ⚠️ A VÁLLALÁSBÓL (a saját láncomból), nem a részvételi halmazból: az utóbbi a töredékekhez maga is ezt a képet kéri.
  let vallalt = null;
  if (melyikTar === tar && melyikKoino === KOINO) {
    try { if (!(await kiszolgalasBeallitas()).mindent) vallalt = (await ketFokAllapota()).vallalas.szeletek; }
    catch { vallalt = null; }
  }
  // ⭐ D95/1: a nagy szeletű részek döntése az ellenőrzött lezárási összegzésekből (az összegző tartónál).
  const osszegzesek = melyikTar === tar ? await ellenorzottOsszegzesek() : new Map();
  // ⭐ A HÁROM FÁZIS (az állapot, a döntések, az elfogadott szerkesztési egyezmények rávezetése — 2026-09-06) — ⭐⭐ D118
  // (③) óta a koino képe (`ketReteg.js`): szülőre épülő koinonál két rétegben (a múlt az ős szabályaival, rögzítve; a
  // jelen a koinoéval, a súly csak a bekapcsolódóké). A `pakli.js` ugyanezt hívja — így a parancssor és a lap ugyanazt mondja.
  // ⭐⭐ D134 (K5–K6): a koino létszáma a koinonra kerüléshez (ma ismeretlen — az ET-8 hozza)
  const koinoLetszam = koinoLetszama();
  const { allapot, javaslatok } = await koinoKepe(esemenyek, { koino: melyikKoino, most: Date.now() + napokMulva * NAP,
    osszegzesek, csakAtmeneti, ...(vallalt ? { nemTartott: (az) => !vallalt.has(az) } : {}),
    ...(koinoLetszam !== null ? { koinoLetszam } : {}) });
  // ⭐⭐ D132 (④d — KV7): a programfrissítés-kártyákra a kódjuk (a koino-verzió alakjában — a mag nem ismeri)
  programFrissitesekRaTetele(allapot, esemenyek);

  return { esemenyek, allapot, javaslatok };
}

// ===================================
// ⭐⭐ AZ ELAKADT TUDATPONT FELSZABADÍTÁSA
// ===================================

/**
 * A készülék MAGÁTÓL visszaveszi a pontot a törölt gondolatokról — megülepedés után.
 *
 * ⭐ MIÉRT SZABAD EZT A KÉSZÜLÉKNEK? Mert a koino **az én készülékemen fut, az én
 * kulcsommal**: nem más ír alá helyettem, hanem a saját készülékem könyvel. A `javaslat`
 * parancs ma is aláír egy második eseményt magától (a tudatpontot a javaslatra).
 *
 * ⚠️ ÉS AMIÉRT NEM AZONNAL: egy késve érkező, de határidőn belüli szavazat még
 * visszafordíthatja a törlést — ilyenkor a gondolat a pontom NÉLKÜL térne vissza.
 * Részletek és próbák: `js/allapot/felszabaditas.js`.
 *
 * @param {boolean} [hangos] - írja-e ki, mit tett
 * @returns {Promise<number>} hány pontot szabadított fel
 */
async function elakadtPontokFelszabaditasa(hangos = false, kellBuli = MEGULEPEDES_BULIK,
                                          sikeresTarsak = 0) {
  const { allapot } = await kepetKeszit();

  // ⭐ ELŐBB A BULI, AZTÁN A TERV. Ha ez a hívás egy csere-kör után jött, és felelt valaki,
  // az egy bulival több — a terv már ezzel számol.
  const jegyzet = buliVolt(await felszabaditasJegyzet.olvas(), sikeresTarsak);
  const terv = felszabaditas(allapot, szerzo, jegyzet, kellBuli);

  // A feljegyzést AKKOR is írjuk, ha még nincs mit felszabadítani — a számláló ilyenkor indul.
  await felszabaditasJegyzet.ir(terv.jegyzet);

  // ⭐ A BEMONDOTT ÖSSZEGET NEM MI ADJUK: a `tudatpontRendezese` a SAJÁT LÁNCBÓL számolja
  // (`sajatKiosztott`) — épp azért, hogy ne csúszhasson el attól, amit az ellenőrző számol.
  // A `felszabaditoLepesek` ugyanezt az aritmetikát mondja ki tisztán, a felület kedvéért.
  let osszesen = 0;
  for (const tetel of terv.feloldhato) {
    await tudatpontRendezese(kornyezet, tetel.entitas, 0);
    osszesen += tetel.pont;
  }

  if (hangos && osszesen > 0) {
    kiir(SZIN.halvany + '↩ ' + osszesen + ' tudatpont felszabadult törölt gondolatokról ('
      + terv.lepesek.length + ' db) — a keretedbe visszakerült.' + SZIN.vege);
  }
  if (hangos && terv.varakozok.length) {
    const v = terv.varakozok[0];
    kiir(SZIN.halvany + '⏳ ' + terv.varakozok.reduce((s, x) => s + x.pont, 0)
      + ' tudatpont törölt gondolaton áll — ' + v.tisztaBulik + '/' + v.kell
      + ' buli telt el azóta; ha nem jön újabb hír, magától felszabadul.' + SZIN.vege);
  }
  return osszesen;
}

// ===================================
// A PARANCSOK
// ===================================

// ⚠️ A `parancs` és az `ervek` FELJEBB dől el (az indulásnál), mert a `visszatolt`-nak a
// kulcs születése ELŐTT kell döntenie — lásd az ottani indoklást.

/** Ezrelék → olvasható százalék. */
const szazalek = (ezrelek) => (ezrelek / 10).toFixed(1).replace('.0', '') + '%';

// ⭐ MENNYI ADAT MENT EL? (D35) A csere ára befogadási kérdés: egy mobilos e-embernek a
// számláján jelenik meg. Ezért minden csere kiírja — ami nem látszik, azt nem lehet
// olcsóvá tenni.
// Az őrjárat sorai elé — hogy utólag látszódjon, mikor mi történt.
const ora = () => new Date().toLocaleTimeString('hu-HU');

// ⭐ NYOMOZATI SEGÉD A PAJZSFÚRÓHOZ (Csaba kérése: a sikertelen próbálkozás is mondjon
// valamit). Egy hibakód önmagában semmit nem jelent annak, aki nem hálózatos — de
// mindegyik MÁS következő lépést jelent, ezért érdemes kimondani.
const HIBA_MAGYARAZAT = {
  ENETUNREACH: 'nincs útvonal — EZEN a hálózaton nincs IPv6-kapcsolat (a csomag el sem indult)',
  EHOSTUNREACH: 'van útvonal, de a cél gép nem érhető el',
  ECONNREFUSED: '⭐ VALAKI VÁLASZOLT (elutasítással) — tehát a csomagunk ODAÉRT!',
  ETIMEDOUT: 'némán eldobták — ez tűzfalra vall (a csomag elindult, de nem jött válasz)',
  EADDRINUSE: 'a helyi port foglalt a SAJÁT gépünkön (fut még egy korábbi fúró?)',
  EACCES: 'a rendszer nem engedi ezt a portot használni',
  EPERM: 'a rendszer nem engedi ezt a portot használni',
  EADDRNOTAVAIL: 'ez a helyi cím nem létezik ezen a gépen'
};

const hibaMagyarazat = (ok) => {
  for (const [kod, szoveg] of Object.entries(HIBA_MAGYARAZAT)) {
    if (String(ok).includes(kod)) return szoveg;
  }
  if (String(ok).includes('nem válaszolt')) return HIBA_MAGYARAZAT.ETIMEDOUT;
  return null;
};

/** A saját globális IPv6-címeink — a fúró elé és a bukások mellé. */
async function sajatGlobalisCimek() {
  const halozat = (await import('node:os')).networkInterfaces();
  const cimek = [];
  for (const lista of Object.values(halozat)) {
    for (const cim of lista ?? []) {
      if (cim.internal || cim.family !== 'IPv6') continue;
      const eleje = cim.address[0];
      if (eleje === '2' || eleje === '3') cimek.push(cim.address);
    }
  }
  return cimek;
}

// ⚠️ A TERJEDŐ TCP-CÍMJEGYZÉK (D36–D38, a `hirdetendoCimek`) 2026-09-26 óta nincs: a
// társ-lista TCP-címeit hirdette a cserén. ⭐ A D69/2 óta a címek terjesztése a friss
// UDP-jegyzéké (lent) — ugyanaz a munka, egy gépezettel. *Egy problémára két gépezet: az
// egyik előbb-utóbb kimarad valahonnan.*

// ===================================
// ⭐⭐ A FRISS UDP-CÍMEK — a cím-elévülés válasza (2026-09-18)
// ===================================
//
// ⛔ A BAJ, MÉRVE (31. mérés): a külső UDP-port csendben elévül — a telefon 150 mp-et
// túlélt, 330-at nem —, tehát egy bulin bemondott cím a következő bulira ROSSZ lehet.
// ⭐ A VÁLASZ (Csaba, 2026-09-18): a friss címek MINDEN cserén terjednek, tehát nem azt
// kell elérni, akivel dolgunk van, hanem BÁRKIT — ő továbbviszi.
//
// ⚠️ AZ ELÉVÜLÉS A HÍVÓÉ, NEM VARÁZSSZÁM (9. szabály): az őrjárat a SAJÁT ablakát adja át.

/** A friss UDP-címek a vonalra kész alakban (a kor másodpercben utazik). */
async function frissUdpCimek(jegyzekTarolo, elevules = UDP_CIM_ELEVULES) {
  return udpCimek(await jegyzekTarolo.olvas(), Date.now(), elevules);
}

/** A cserén kapott friss címeket felvesszük — a kort a SAJÁT óránkhoz kötve. */
async function udpCimeketTanul(jegyzekTarolo, kapott, elevules = UDP_CIM_ELEVULES) {
  if (!kapott?.length) return 0;
  const most = Date.now();
  // ⭐ EGY LÉPÉSBEN (2026-09-21): a külön `olvas()` + `ir()` páros egy egyidejű írást
  // ELVESZÍTHET — mérve. A `modosit` fájlonkénti sorba állítja a műveletet.
  let elotteHossz = 0;
  const utana = await jegyzekTarolo.modosit((elotte) => {
    elotteHossz = elotte.length;
    return udpJegyzekTakaritasa(
      udpCimekBeolvasztasa(elotte, kapott, most, elevules), most, elevules);
  });
  return Math.max(0, utana.length - elotteHossz);
}

// ===================================
// ⭐⭐ A TÁBLA-KULCS ÉS A KÖTÉSEK (2026-09-20)
// ===================================

/**
 * A készülék tábla-kulcsa — ha még nincs, most születik.
 *
 * ⛔⛔ EZ NEM AZ AZONOSSÁGOD (D6). A `kulcs.json` azt mondja meg, KI vagy; ez azt, hogy
 * hol érhető el ez a KÉSZÜLÉK. *Aki a hirdetőtáblát figyeli, ne tudja a címeidet a
 * személyedhez kötni.*
 */
async function tablaKulcsBiztositasa() {
  const tarolo = tablaKulcsTarolo();
  const meglevo = await tarolo.olvas();
  if (meglevo?.alairoNyilvanos && meglevo?.titkositoNyilvanos) return meglevo;

  const uj = await ujTablaKulcs();
  // (a próbák a verseny ablakát kitágíthatják — `KOINO_TABLA_KESLELTETES`, ms)
  const kesleltetes = Number.parseInt(process.env.KOINO_TABLA_KESLELTETES ?? '', 10);
  if (kesleltetes > 0) await new Promise((t) => setTimeout(t, kesleltetes));
  // ⛔ D119 (⑤): kizárólagosan — ha közben egy másik folyamat (a másik család őrjárata) létrehozta, az övé a készülék kulcsa;
  // a rövid várakozás arra az esetre, ha még íródik.
  if (await tarolo.irHaNincs(uj)) return uj;
  for (let i = 0; i < 40; i++) {
    try {
      const masik = await tarolo.olvas();
      if (masik?.alairoNyilvanos && masik?.titkositoNyilvanos) return masik;
    } catch { /* még íródik */ }
    await new Promise((t) => setTimeout(t, 50));
  }
  throw new Error('A tábla-kulcs fájlja létezik, de nem olvasható: ' + tarolo.fajl);
}

/**
 * Egy sikeres találkozás feljegyzése a kötés-jegyzékbe.
 *
 * ⚠️ A CÍM CSAK JELÖLT: azt jegyezzük fel, ahol az imént elértük. Ha ez TCP-cím volt, a
 * következő bulin egy kopogás (~60 bájt) kideríti, hogy UDP-n is ott van-e. *Olcsóbb
 * megpróbálni, mint elfelejteni valakit, akivel az előbb beszéltünk.*
 *
 * @returns {Promise<boolean>} feljegyeztük-e
 */
/** A saját tábla-kulcsunk aláíró fele — csak a már létező kulcsot jegyezzük meg. */
let sajatTablaAlairo = null;
async function sajatTablaAlairoja() {
  if (sajatTablaAlairo) return sajatTablaAlairo;
  try { sajatTablaAlairo = (await tablaKulcsTarolo().olvas())?.alairoNyilvanos ?? null; } catch { /* még nincs */ }
  return sajatTablaAlairo;
}

// ⭐⭐ D119 (⑤c, Csaba: „elfogadom a javaslatodat”): A KÖTÉS-JEGYZÉK A CSALÁDÉ — két független család (két őrjárat, két port)
// egy készüléken a közös jegyzékben egymás társait szorította ki (K = 3, legfeljebb 5); most családonként külön
// (`fajlTar.js` `kotesTarolo` — a fájl a család gyökere szerint), és a tábla rekesze is (`tabla.js` — a só része). A család
// egy példányai (a szülő és a gyermek — ③) ugyanazt a jegyzéket írják. ⚠️ A gyökér csak akkor végleges, ha a koino születése a
// készüléken van (a kapu a gyermek születését a szülőével együtt veszi be — a lánca így teljes); előtte a koino maga.
let csaladomKulcsaVegleges = null;
async function csaladomKulcsa() {
  if (csaladomKulcsaVegleges) return csaladomKulcsaVegleges;
  const gy = await koinoCsaladGyokere(KOINO);
  if (!azonositoAlaku(KOINO) || await tar.esemeny(KOINO)) csaladomKulcsaVegleges = gy;
  return gy;
}

/**
 * A családom kötés-jegyzéke — minden művelet a család kulcsát azon nyomban kérdezi (egy hosszan futó őrjárat a koino
 * születésének megérkezése után a végleges helyre ír).
 */
function kotesTaram() {
  const t = async () => kotesTarolo(alapHely(), await csaladomKulcsa());
  return {
    async olvas() { return (await t()).olvas(); },
    async ir(jegyzek) { return (await t()).ir(jegyzek); },
    async modosit(atalakit) { return (await t()).modosit(atalakit); }
  };
}

async function kotesFeljegyzese(tarolo, kapottTablaKulcs, cim) {
  if (!ervenyesTablaKulcs(kapottTablaKulcs)) return false;
  // ⛔ SAJÁT MAGUNKKAL NEM KÖTÜNK (42. mérés): ha a társlistán a saját címünk áll, a hívás
  // önmagunkhoz fut be, és a „társ" tábla-kulcsa a miénk. Egy ilyen kötés minden körben
  // táblaolvasást és kopogást ér — és semmit nem hoz.
  if (kapottTablaKulcs.alairo === await sajatTablaAlairoja()) return false;
  const most = Date.now();
  // ⭐ EGY LÉPÉSBEN (2026-09-21): az őrjárat a postaláda-ágból ÉS a kör-ágból is jegyez
  // találkozást, és a kettő egyszerre futhat — a külön `olvas()` + `ir()` páros ilyenkor
  // az egyik kötést csendben eldobná.
  await tarolo.modosit((jegyzek) =>
    jegyzekTakaritasa(talalkozasFeljegyzese(jegyzek, kapottTablaKulcs, cim, most)));
  return true;
}

// ===================================
// ⭐⭐⭐ A HIRDETŐTÁBLA — kiírás és kiolvasás (2026-09-20)
// ===================================
//
// ⚠️ A TÁBLA SEGÉDESZKÖZ, NEM ELŐFELTÉTEL (2. szabály): ha a DHT nem elérhető, a koino
// ugyanúgy működik — csak a leszakadt társ visszatalálása lassul (marad a kézi `tars`
// és a helyi felfedezés). Ezért minden hiba itt **feljegyzés, nem összeomlás**.

/** A megismert DHT-gépek — a belépő csak kurbli, utána a saját emlékezetünkből indulunk. */
function dhtGyorsitotar() {
  return join(alapHely(), 'dht-csomopontok.json');
}

async function dhtIsmertek() {
  try { return JSON.parse(await readFile(dhtGyorsitotar(), 'utf8')); } catch { return []; }
}

/** Amit a TÁRSTÓL kaptunk: néhány DHT-gép, beolvasztva a saját jegyzékünkbe. */
async function dhtGepeketTanul(kapott) {
  if (!kapott?.length) return 0;
  try {
    const elotte = await dhtIsmertek();
    const utana = gepekBeolvasztasa(elotte, kapott);
    if (utana.length === elotte.length) return 0;
    await writeFile(dhtGyorsitotar(), JSON.stringify(utana));
    return utana.length - elotte.length;
  } catch (hiba) {
    console.warn('a kapott DHT-gépek beolvasztása nem sikerült', { ok: hiba.message });
    return 0;
  }
}

async function dhtIsmertekMentese(kliens) {
  try {
    const osszes = new Map((await dhtIsmertek()).map((c) => [c.cim + ':' + c.port, c]));
    // ⛔⛔ A `Map.set` NEM MOZGATJA HÁTRA a meglévő kulcsot (2026-09-21, átnézésből): puszta
    // `set` mellett egy most felelt, régóta ismert gép a lista ELEJÉN maradt, és a
    // `slice(-300)` épp őt dobta ki — egy egyszer látott, azóta néma gép helyett.
    // *A felirat „a legutóbb felelt 300"-at ígért, a kód a „legrégebben ELŐSZÖR látottat"
    // dobta.* ⭐ A törlés + újra-beszúrás hátraviszi, és ettől lesz a felirat igaz.
    for (const c of kliens.ismertCsomopontok()) {
      const kulcs = c.cim + ':' + c.port;
      osszes.delete(kulcs);
      osszes.set(kulcs, c);
    }
    // ⛔ Korlátos (9. szabály): a legutóbb FELELT 300 marad.
    await writeFile(dhtGyorsitotar(), JSON.stringify([...osszes.values()].slice(-300)));
  } catch (hiba) {
    console.warn('a DHT-gépek mentése nem sikerült', { ok: hiba.message });
  }
}

/** Egy tábla-kliens, a saját emlékezetünkkel — a belépőket csak tartaléknak hívjuk. */
async function tablaKliens() {
  const ismertek = await dhtIsmertek();
  const env = process.env.KOINO_DHT_BELEPOK;
  const belepok = env === undefined ? ALAP_BELEPOK
    : (env === 'nincs' || env === '' ? [] : env.split(',').map((s) => s.trim()).filter(Boolean));
  return dhtKliens({ belepok, ismertek });
}

// ===================================
// ⭐⭐ D91/3: A CÍMJEGYZÉK HIRDETÉSE ÉS KERESÉSE (a BitTorrent-DHT-n, vakított témával)
// ===================================
//
// Minden készülék a saját gyökér-darabját hirdeti (egy téma, ~20 percenként — az 58. mérés szerint a háló 30–60
// perc alatt felejt), a vállalt szeletei közül pedig csak annyit, amennyit a KÉSZÜLÉKENKÉNTI beállítás enged
// (`cimjegyzek.json`, alapból 0). Keresni bárki kereshet. ⚠️ Segédeszköz, nem előfeltétel (2. szabály): ha a
// DHT nem elérhető, a fa és a raj (D91/1) ugyanúgy működik.

/** Egy kopogtató (aki tőlem kér) ennyi ideig marad a kopogás-céljaim közt (D92/1). */
const KOPOGTATO_ELEVULES = 30 * 60 * 1000;

/** A szeletenkénti hirdetés felső korlátja (egy készüléken is — a 6. szabály). */
const SZELET_HIRDETES_KORLAT = 50;

function cimjegyzekBeallitasFajl() {
  return join(alapHely(), 'cimjegyzek.json');
}

/** A készülékenkénti beállítás (helyi, nem esemény, nem terjed — D83/2 mintája). */
async function cimjegyzekBeallitas() {
  try {
    const b = JSON.parse(await readFile(cimjegyzekBeallitasFajl(), 'utf8'));
    const n = Number.isInteger(b?.szeletHirdetes) && b.szeletHirdetes >= 0 ? b.szeletHirdetes : 0;
    return { szeletHirdetes: Math.min(n, SZELET_HIRDETES_KORLAT) };
  } catch {
    return { szeletHirdetes: 0 };
  }
}


// ⭐⭐ D95/4: A GYÖKÉR MÉLYSÉGE — a saját darabomból becsülve (`cimjegyzek.js` `gyokerMelysegBecslese`): a szigorú (b) alatt
// senki nem látja az egész gyökeret. EGY FORRÁS a cserének (a darab-részvétel) és a DHT-hirdetésnek (a gyökér-darab
// témája) — különben a készülék mást hirdetne, mint amiben részt vesz. A gyökér változata szerint gyorsítótárazva.
// ⚠️ A próbák a darab célméretét a környezetből kicsinyítik (`KOINO_GYOKER_DARAB_CEL`).
const GYOKER_CEL = Number(process.env.KOINO_GYOKER_DARAB_CEL) > 0 ? Number(process.env.KOINO_GYOKER_DARAB_CEL) : GYOKER_DARAB_CEL;
let gyokerBecslesEmlek = null;

/** @returns {Promise<{melyseg: number, becsles: number, alairo: string, darabok: Set<string>}>} */
async function gyokerMelysegem() {
  const alairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
  const valtozat = tar.szeletValtozata('') + '|' + alairo;
  if (gyokerBecslesEmlek?.valtozat === valtozat) return gyokerMelysegTanulva(gyokerBecslesEmlek.b);
  const szuletesek = (await tar.bejelentesek('')).filter((e) => esemenyKoinoja(e) === KOINO).map((e) => gyokerLenyomata(e.azonosito));
  const { melyseg, becsles } = gyokerMelysegBecslese(szuletesek, gyokerLenyomata('keszulek|' + alairo), GYOKER_CEL);
  const b = { melyseg, becsles, alairo, darabok: new Set(gyokerDarabKulcsai(alairo, melyseg)) };
  gyokerBecslesEmlek = { valtozat, b };
  return gyokerMelysegTanulva(b);
}

/**
 * ⭐⭐ D110: a gyökér-darab mélysége a társaktól tanulva is — csak mélyebbre. A saját becslés gyorsítótárban (a gyökér
 * változata szerint), a tanult a jegyzékből (egy kis fájl).
 */
async function gyokerMelysegTanulva(b) {
  const tanult = await tanultMelysegem('g');
  const melyseg = ervenyesMelyseg(b.melyseg, tanult);
  if (melyseg === b.melyseg) return { ...b, sajat: b.melyseg, tanult };
  return { ...b, melyseg, sajat: b.melyseg, tanult, darabok: new Set(gyokerDarabKulcsai(b.alairo, melyseg)) };
}

// ⭐⭐ D130 (③c — KO2 (A), KO4, KO6 (A), a 95. mérés): A KOINON MÉLYSÉGE — az ISMERT TAGOK számából (a horgonyaik szerzői: a
// koino születése, a belépések, a bekapcsolódások — a tömörítés ezeket mindig megtartja, és a tagsági kísérőkkel terjednek).
// EGY forrás a cserének (a darab-részvétel), a tömörítésnek (mit tartok meg) és a csak küldő útnak (melyik darab alá ajánlom
// fel a sajátomat). ⚠️ Alulbecslés: a koino a tagjaimnál csak nagyobb lehet — az csak terhet hoz (sekélyebb mélység,
// nagyobb darab), tartót nem vesz el (95. mérés). A tár eseményszáma szerint gyorsítótárazva.
// ⭐⭐ D130 (③f, KO4 (A)): az `r` (a példányszám — egy darab ennyi tartója) a koino SZÜLETÉSÉBŐL (`koinoSzabalyok.js`
// `koinonPeldany`; a mező nélküli születésé 20, mint a ③f előtt). ⛔ A ③c–③e próbák környezeti kapcsolója
// (`KOINO_KOINON_PELDANY`) megszűnt: a próba is a születésbe írja (a valódi úton), nem kerüli meg.
let koinonBecslesEmlek = null;

/**
 * @returns {Promise<{melyseg: number, tagok: number, r: number, alairo: string, darab: string, reszvetel: Set<string>,
 *   tartja: Function}>} `r`: a koino példányszáma (a születéséből); `darab`: a saját darabom kulcsa; `reszvetel`: a
 *   darab-kulcsok, amelyekben a cserében részt veszek (a darabom és a két fele); `tartja(e)`: a koinon kulcsához bejelentett
 *   esemény a darabomba esik-e
 */
async function koinonMelysegem() {
  const alairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
  // ⭐⭐ D130 (④c1): a segítő szerepeim jegyzéke is a gyorsítótár kulcsa (egy másik folyamat — a `koinon segit`, az őrjárat — írhatja)
  const szerepek = koinonSzerepTarolo(KOINO);
  const szerepIdo = (await stat(szerepek.fajl).catch(() => null))?.mtimeMs ?? 0;
  const valtozat = (tar.mutatoAllapota?.()?.esemeny ?? 0) + '|' + alairo + '|' + szerepIdo;
  if (koinonBecslesEmlek?.valtozat === valtozat) return koinonBecslesEmlek.b;
  const tagok = new Set((await koinoEsemenyei(tar, KOINO))
    .filter((e) => e.tipus === 'Belepes' || e.tipus === 'KoinoLetrehozas' || e.tipus === 'Bekapcsolodas').map((e) => e.szerzo)).size;
  // ⚠️ A születés még nem érkezett meg (csak csatlakoztam): az alapérték — a születés egy esemény, a megérkezése a gyorsítótárat is
  // frissíti (az eseményszám a kulcsa).
  const r = (await koinomSzabalyai(kornyezet)).koinonPeldany;
  const melyseg = koinonMelysege(tagok, r);
  const kulcsok = koinonDarabKulcsai(alairo, melyseg);
  const reszvetel = new Set(kulcsok);
  const darab = kulcsok[0];
  const d = koinonDarabBol(darab);
  // ⭐⭐ D130 (④c4 — KO18 (C)): A KETTÉVÁLÁS — ha a mélységem (vagy a saját kosaram) a legutóbb látotthoz képest változott, itt, minden
  // más ELŐTT: a csere, a tömörítés és a hirdetés ebből tudja, mit tartok (ha később történne, a tömörítés közben elengedhetné a másik
  // fél eseményeit).
  let sz = await szerepek.olvas();
  if (sz.melyseg !== melyseg || sz.darab !== darab) sz = await kettevalasFeljegyzese(szerepek, sz, { melyseg, darab, alairo });
  // ⭐⭐ D130 (④c1): A SEGÍTŐ KOSARAIM — a helyi jegyzékből (a ④c pótlása, vagy a `koinon segit` vállalta): a 0. mélységen nincs
  // segítő (egy darab van, azt mindenki tartja), a sajátom nem az, és legfeljebb `KOINON_KOSAR_JEL_KORLAT` (a nyitó jel határa). A
  // mélységük a sajátomtól eltérhet (a felvételkori mélység) — a csere a szomszéd mélységet is egyezteti.
  const segitok = [];
  if (melyseg > 0) {
    for (const k of Object.keys(sz.segito).sort()) {
      const x = koinonDarabBol(k);
      if (!x || x.melyseg === 0 || k === darab || segitok.some((s) => s.kulcs === k)) continue;
      if (segitok.length >= KOINON_KOSAR_JEL_KORLAT) break;
      segitok.push({ kulcs: k, melyseg: x.melyseg, darab: x.darab });
      for (const kk of koinonKosarKulcsai(x.melyseg, x.darab)) reszvetel.add(kk);
    }
  }
  const kosarak = [darab, ...segitok.map((s) => s.kulcs)];
  const tartottDarabok = [d, ...segitok];
  // ⭐⭐ D130 (③e): a kézikönyv-esemény a bejegyzése szerint (`koinonHelyei` — egy helyen); a `bejegyzesTartja`: egy kézikönyv-bejegyzés
  // (vagy általános egyezmény) a darabomba esik-e; a `darabja`: melyik darab-kulcs alatt kérhető (a mélységem szerint — KO9 (A))
  // ⭐⭐ D130 (④c1): bármelyik tartott kosaramba (a sajátomba vagy egy segítőbe)
  const bejegyzesTartja = (az) => { const l = koinonLenyomata(az); return tartottDarabok.some((x) => darabbaEsik(l, x.melyseg, x.darab)); };
  const tartja = (e) => bejelentesHelyei(e).includes(KOINON_KULCS) && koinonHelyei(e).some(bejegyzesTartja);
  const darabja = (az) => egyezmenyKoinonDarabKulcsa(az, melyseg);
  const b = { melyseg, tagok, r, alairo, darab, reszvetel, tartja, bejegyzesTartja, darabja, segitok, kosarak };
  koinonBecslesEmlek = { valtozat, b };
  return b;
}

/**
 * ⭐⭐ D130 (④c4 — KO18 (C), `koinon_atvizsgalas.md` 12.): A KETTÉVÁLÁS FELJEGYZÉSE — a mélységem a legutóbb látotthoz képest változott.
 * Ha pontosan EGGYEL nőtt, a régi saját kosaram másik fele és a segítő kosaraim felei ÖRÖKÖLT szerepek lesznek — de csak az a fél,
 * amelyben tényleg van eseményem (`kettevalasSzerepei`); a jel határán (32) a legújabb esik ki. Az első látáskor, csökkenéskor és
 * több szint ugrásakor csak az új mélységet jegyzem fel (az utóbbinál a kettéválás is feljegyződik, örökölt szerep nélkül).
 * @returns {Promise<Object>} a szerep-jegyzék (már az új mélységgel)
 */
async function kettevalasFeljegyzese(szerepek, sz, { melyseg, darab, alairo }) {
  const regi = sz.melyseg;
  const j = { ...sz, melyseg, darab };
  if (Number.isInteger(regi) && melyseg > regi) {
    const regiSajat = typeof sz.darab === 'string' && koinonDarabBol(sz.darab)?.melyseg === regi ? sz.darab : koinonDarabKulcsai(alairo, regi)[0];
    // melyik félben van eseményem — a koinon kulcsához bejelentett eseményeim helyei (csak egy szint lépésnél kell)
    let helyek = [];
    if (melyseg === regi + 1) {
      for (const e of await tar.bejelentesek(KOINON_KULCS)) {
        if (esemenyKoinoja(e) === KOINO) for (const az of koinonHelyei(e)) helyek.push(koinonLenyomata(az));
      }
    }
    const vanBenne = (k) => { const x = koinonDarabBol(k); return !!x && helyek.some((l) => darabbaEsik(l, x.melyseg, x.darab)); };
    const k = kettevalasSzerepei({ regi, uj: melyseg, regiSajat, ujSajat: darab, segito: sz.segito, vanBenne, most: Date.now() });
    j.segito = k.segito;
    // a jel határa (32 segítő): a legújabb esik ki
    const levagott = [];
    const kulcsok = Object.keys(j.segito);
    if (kulcsok.length > KOINON_KOSAR_JEL_KORLAT) {
      kulcsok.sort((a, b) => (j.segito[b]?.ido ?? 0) - (j.segito[a]?.ido ?? 0));
      for (const kk of kulcsok.slice(0, kulcsok.length - KOINON_KOSAR_JEL_KORLAT)) { delete j.segito[kk]; levagott.push(kk); }
    }
    j.kettevalas = { ido: Date.now(), regi, uj: melyseg, orokolt: k.orokolt.filter((x) => !levagott.includes(x)), elengedett: k.elengedett,
      levagott };
  }
  try { await szerepek.ir(j); } catch (hiba) { console.warn('a kettéválás nem íródott', { ok: hiba.message }); }
  return j;
}

/**
 * ⭐⭐ D130 (④a, ④c1): A TARTOTT KOSARAIM — a koinon darabjai, amelyeket ez a készülék tart és hirdet: a sajátom (a
 * tábla-aláírásomból, a mélységemen) és a segítő kosaraim (a helyben feljegyzett szerepeim — `koinonMelysegem`).
 * @returns {Promise<Array<string>>} a darab-kulcsok, elöl a saját
 */
async function koinonKosaraim() {
  return (await koinonMelysegem()).kosarak;
}

/**
 * ⭐⭐ D130 (④d1 — `koinon_atvizsgalas.md` 13., 2. pont): A HIRDETETT KOSARAIM — a sajátom mindig, egy segítő kosár csak akkor, ha van
 * belőle eseményem (amit még nem kaptam meg, annak nem mondom magam tartójának: a számláló és a kérő valódi tartónak venné). A cserében
 * a még üres segítő kosárban is részt veszek (onnan jön meg); a `varo` a még nem hirdetett.
 * @returns {Promise<{hirdetett: Array<string>, varo: Array<string>}>}
 */
async function koinonHirdetettKosaraim() {
  const kn = await koinonMelysegem();
  if (!kn.segitok.length) return { hirdetett: kn.kosarak, varo: [] };
  const { kosaronkent } = await koinonTerhem();
  const van = (k) => k === kn.darab || (kosaronkent.get(k) ?? 0) > 0;
  return { hirdetett: kn.kosarak.filter(van), varo: kn.kosarak.filter((k) => !van(k)) };
}

// ===== ⭐⭐ D130 (④c2): A KERET, A TEHER ÉS A FELKÉRÉSEK =====
//
// A keret: amennyit ez a készülék ennek a koinonak a koinonjára ad (MB — helyi beállítás, `<koino>/koinon-keret.json`; alapból
// `KOINON_KERET_ALAP_MB`). A teher: a koinon kulcsához bejelentett, a tartott kosaraimba eső események mérete. ⭐ Csaba: „leadni csak a
// megtelt készülék ad le” — a keret fölött a legújabb segítő szerepeim leadom (a saját kosaramat soha).

function koinonKeretFajl() {
  return join(alapHely(), KOINO, 'koinon-keret.json');
}

/** A koinon kerete ezen a készüléken (MB). */
async function koinonKeretem() {
  try {
    const j = JSON.parse(await readFile(koinonKeretFajl(), 'utf8'));
    if (Number.isFinite(j?.mb) && j.mb >= 0) return j.mb;
  } catch { /* nincs beállítva: az alapérték */ }
  return KOINON_KERET_ALAP_MB;
}

/**
 * A terhem: a tartott kosaraimba eső koinon-események mérete — összesen (eseményenként egyszer) és kosaranként.
 * @returns {Promise<{ossz: number, kosaronkent: Map<string, number>}>}
 */
async function koinonTerhem() {
  const kn = await koinonMelysegem();
  const darabok = [koinonDarabBol(kn.darab), ...kn.segitok];
  const kosaronkent = new Map(kn.kosarak.map((k) => [k, 0]));
  let ossz = 0;
  for (const e of await tar.bejelentesek(KOINON_KULCS)) {
    if (esemenyKoinoja(e) !== KOINO || !kn.tartja(e)) continue;
    const b = Buffer.byteLength(JSON.stringify(e));
    ossz += b;
    const l = koinonHelyei(e).map(koinonLenyomata);
    kn.kosarak.forEach((k, i) => {
      const x = darabok[i];
      if (l.some((h) => darabbaEsik(h, x.melyseg, x.darab))) kosaronkent.set(k, kosaronkent.get(k) + b);
    });
  }
  return { ossz, kosaronkent };
}

/**
 * A keret fölött a legújabb segítő szerepeim leadása (`leadandoSegitok`): nem hirdetem tovább őket, a látott számuk csökken, és a
 * kosár többi tartója pótol.
 * @returns {Promise<Array<string>>} a leadott kulcsok
 */
async function koinonLeadasKeretSzerint() {
  const kn = await koinonMelysegem();
  if (!kn.segitok.length) return [];
  const keretBajt = (await koinonKeretem()) * 1024 * 1024;
  const { ossz, kosaronkent } = await koinonTerhem();
  if (ossz <= keretBajt) return [];
  const tarolo = koinonSzerepTarolo(KOINO);
  const j = await tarolo.olvas();
  const le = leadandoSegitok({ segitok: kn.segitok.map((s) => ({ kulcs: s.kulcs, ido: j.segito[s.kulcs]?.ido ?? 0,
    bajt: kosaronkent.get(s.kulcs) ?? 0 })), osszBajt: ossz, keretBajt });
  if (!le.length) return [];
  for (const k of le) delete j.segito[k];
  await tarolo.ir(j);
  return le;
}

/** Egy téma hirdetői minden változatán, és hogy egyáltalán felelt-e DHT-gép (a „nincs hirdető” és a „nem értem el” két külön dolog). */
async function temaKeresesElerve(kliens, temak) {
  const ki = new Map();
  let elerte = false;
  for (const t of temak) {
    const v = await kliens.tarsakKeresese(t);
    elerte ||= (v.kereses?.kozeli ?? []).some((j) => j.token);
    for (const x of v.tarsak ?? []) ki.set(x.cim + ':' + x.port, x);
  }
  return { tarsak: [...ki.values()], elerte };
}

/**
 * ⭐⭐ D130 (④c2): A FÜGGŐ FELKÉRÉSEK MEGNÉZÉSE — a címjegyzék-körben (a nyitott DHT-klienssel), a legrégebbitől: ami elévült vagy
 * amit már tartok, kiesik; óránként legfeljebb egy új szerep (a többi vár); a keretem fölött nem vállalok; és a HIÁNYT MAGAM IS
 * MEGNÉZEM: a kosár témáján (és ha kevés, a szülőén) a látott tartók — magam nélkül, hiszen még nem vagyok tartó. Ha a látott cél
 * alatt van, vállalom (a szerep a helyi jegyzékbe), és elkérem a kosarat: a felkérőtől (ő tartja) és a kosár témáin. Ha nem, nem
 * vállalom (nincs hiány). Ha egyetlen DHT-gép sem felelt, vár (a szám semmit nem mondana).
 * @param {Object} kliens - a nyitott DHT-kliens
 * @returns {Promise<Array<{kulcs: string, eredmeny: 'vallaltam'|'elutasitottam'|'var'|'elevult', ok?: string, latott?: number,
 *   cel?: number}>>}
 */
async function koinonFelkeresekFeldolgozasa(kliens, { kulso = null } = {}) {
  const tarolo = koinonSzerepTarolo(KOINO);
  const j = await tarolo.olvas();
  const fuggok = Object.entries(j.fuggo).sort((a, b) => (a[1]?.ido ?? 0) - (b[1]?.ido ?? 0));
  if (!fuggok.length) return [];
  const kn = await koinonMelysegem();
  const cel = koinonLatottCel(kn.r);
  const sajatCimek = [...(await sajatOsszesCim()), ...(kulso?.cim ? [kulso.cim] : [])];
  const tartott = [koinonDarabBol(kn.darab), ...kn.segitok];
  const legutobbi = Math.max(0, ...Object.values(j.segito).filter((x) => x?.ok === 'felkérés').map((x) => x.ido ?? 0));
  let utemben = Date.now() - legutobbi < KOINON_UJ_SZEREP_KOZ;
  const keretBajt = (await koinonKeretem()) * 1024 * 1024;
  const teher = (await koinonTerhem()).ossz;
  const ki = [];
  for (const [kulcs, x] of fuggok) {
    const d = koinonDarabBol(kulcs);
    if (!d || Date.now() - (x?.ido ?? 0) > KOINON_FUGGO_ELEVULES) { delete j.fuggo[kulcs]; ki.push({ kulcs, eredmeny: 'elevult' }); continue; }
    if (kn.melyseg === 0 || j.segito[kulcs] || tartott.some((t) => kosarTartalmazza(t, d))) {
      delete j.fuggo[kulcs]; ki.push({ kulcs, eredmeny: 'elutasitottam', ok: 'már tartom' }); continue;
    }
    if (utemben) { ki.push({ kulcs, eredmeny: 'var', ok: 'óránként legfeljebb egy új szerep' }); continue; }
    if (teher >= keretBajt) { delete j.fuggo[kulcs]; ki.push({ kulcs, eredmeny: 'elutasitottam', ok: 'a keretem betelt' }); continue; }
    const t = await temaKeresesElerve(kliens, temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', kulcs, n)));
    if (!t.elerte) { ki.push({ kulcs, eredmeny: 'var', ok: 'a DHT most nem felelt' }); continue; }
    let latott = koinonLatottTartok({ tarsak: t.tarsak, sajatCimek, sajatIs: false });
    // a szülő, és ha vele együtt is kevés, a nagyszülő (⭐⭐ ④c4 — KO19 (A))
    const fole = [];
    for (const f of koinonKeresoKulcsai(kulcs).slice(1)) {
      if (latott >= cel) break;
      fole.push(...(await temaKeresesElerve(kliens, temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', f, n)))).tarsak);
      latott = koinonLatottTartok({ tarsak: t.tarsak, szuloTarsak: fole, sajatCimek, sajatIs: false });
    }
    delete j.fuggo[kulcs];
    if (latott >= cel) { ki.push({ kulcs, eredmeny: 'elutasitottam', ok: 'nincs hiány', latott, cel }); continue; }
    j.segito[kulcs] = { ido: Date.now(), ok: 'felkérés' };
    utemben = true;
    ki.push({ kulcs, eredmeny: 'vallaltam', latott, cel, honnan: x?.honnan ?? null });
  }
  await tarolo.ir(j);
  // a vállalt kosár elkérése — a felkérőtől (ő tartja), a kosár és a szülője témáin (a kopogtató úton), és a kötéseimtől
  for (const v of ki.filter((y) => y.eredmeny === 'vallaltam')) {
    const cimek = v.honnan?.cim && Number.isInteger(Number(v.honnan.port)) ? [{ hoszt: v.honnan.cim, port: Number(v.honnan.port) }] : [];
    try { await fuggoKerelemFelvetele({ fajta: 'szelet', kulcs: v.kulcs }, { cimek, dht: false }); }
    catch (hiba) { console.warn('a vállalt kosár kérelme nem vehető fel', { ok: hiba.message }); }
  }
  return ki;
}

/** ⭐⭐ D130 (④c2): egy felkérés-feldolgozás mondata (a napló és a `koinon felkeresek` ugyanígy mondja). */
function felkeresEredmenySzovege(x) {
  const d = koinonDarabBol(x.kulcs);
  const jel = d ? d.melyseg + ':' + d.darab : '?';
  const szam = Number.isFinite(x.latott) ? ' (' + x.latott + ' tartó látszott a DHT-n, a cél ' + x.cel + ')' : '';
  if (x.eredmeny === 'vallaltam') return 'a ' + jel + ' kosár segítő tartója lettem felkérésre' + szam + ' — elkérem';
  if (x.eredmeny === 'elutasitottam') return 'a ' + jel + ' felkérést nem vállaltam: ' + x.ok + szam;
  if (x.eredmeny === 'var') return 'a ' + jel + ' felkérés vár: ' + x.ok;
  return 'a ' + jel + ' felkérés elévült';
}

// ===== ⭐⭐ D130 (④c3 — KO15 (A), KO16 (A), `koinon_atvizsgalas.md` 11.): A PÓTLÁS =====
//
// Ha egy kosaramnak a látott cél alatt van a tartója, kosaranként óránként egyszer SORSOLOK (1/n — `potlasSorsolasa`); ha nyertem, és
// óránként még nem kezdtem pótlást, egy véletlen gyökér-darab témájának hirdetői közül (a minta — KO16 (A)) legfeljebb 10 jelöltet
// KÉRDEZEK meg egy függő kérelemmel (`felkeres` + `kerdes`: a címükre kopogok, és a minta témájának párján a kopogtató úton
// jelentkezem — a NAT mögöttiek ott látnak meg). A válaszuk a nyitó jelükkel jön, abból a terhük (`potlasValaszFeljegyzese`). Ha a minta
// kimerült, vagy letelt a gyűjtés ideje, a legkevesebbet őrző (KO15 (A)) kapja az IGAZI felkérést — egy újabb függő kérelemmel, csak az
// ő címére (és a készülék-témáján). Egyszerre egy pótlás folyik. ⚠️ A jegyzéket egy zár védi: a címjegyzék-kör és a rés-munkák
// ugyanabban a folyamatban, egymás mellett futnak.

// ===== ⭐⭐ D130 (⑤a — `koinon_atvizsgalas.md` 14.; KO20 (A), KO21 (A)): A TEREP MŰSZEREI =====
//
// Csak a `terep be` után írnak (egy hétköznapi készüléken semmi nem gyűlik): a fent-szakaszok (az őrjárat minden körében), a számlálás
// naplója (a címjegyzék-körben) és a pótlás naplója (az eseményeinél). Helyi feljegyzés, nem esemény; a cím a fájlba csak lenyomatként
// kerül (`terepNaplo.js`). ⚠️ Egy műszer hibája soha nem állítja meg a kört — minden hívása elnyeli a hibát.
let terepZar = Promise.resolve();
function terepModositasa(fn) {
  const p = terepZar.then(fn);
  terepZar = p.catch(() => {});
  return p;
}
let terepBeEmlek = { ido: 0, be: false };
/** Be van-e kapcsolva (30 másodpercig emlékszik — a `terep be` / `ki` fél percen belül hat). */
async function terepBe() {
  if (Date.now() - terepBeEmlek.ido < 30000) return terepBeEmlek.be;
  let be = false;
  try { be = (await terepTarolo(KOINO).olvas()).be; } catch { be = false; }
  terepBeEmlek = { ido: Date.now(), be };
  return be;
}
/** A fent-szakasz (az őrjárat minden körében): most fent vagyok, ezzel a külső címmel. */
async function terepFent(kulso) {
  try {
    if (!(await terepBe())) return;
    await terepModositasa(async () => {
      const t = terepTarolo(KOINO);
      const j = await t.olvas();
      if (!j.be) return;
      j.fent = fentFeljegyzes(j.fent, { most: Date.now(), k: kulso?.cim ? cimLenyomata(KOINO, kulso.cim) : null });
      await t.ir(j);
    });
  } catch (hiba) { console.warn('a terep fent-szakasza most nem íródott', { ok: hiba.message }); }
}
/** Egy módosítás a naplón (a számlálás vagy a pótlás bejegyzése). */
async function terepNaploba(fn) {
  try {
    if (!(await terepBe())) return;
    await terepModositasa(async () => {
      const t = terepTarolo(KOINO);
      const n = naploAlakja(await t.naploOlvas());
      fn(n);
      await t.naploIr(n);
    });
  } catch (hiba) { console.warn('a terep naplója most nem íródott', { ok: hiba.message }); }
}
/** Egy pótlás-esemény a naplóba (`e`: indult | nincs | parjan | dontes | felkeres; a kosár jelével). */
async function terepPotlas(kulcs, e, adat = {}) {
  const d = koinonDarabBol(kulcs);
  if (!d) return;
  await terepNaploba((n) => { n.potlas = hozzafuz(n.potlas, { t: Date.now(), e, k: d.melyseg + ':' + d.darab, ...adat }, POTLAS_KORLAT); });
}

let potlasZar = Promise.resolve();
/** A pótlás-jegyzék módosításai egymás után. */
function potlasModositasa(fn) {
  const p = potlasZar.then(fn);
  potlasZar = p.catch(() => {});
  return p;
}

/** A saját címeim a jelöltek szűréséhez: a gép címei a kapu (és a hirdetett) portjával, és a mért külső cím. */
async function sajatJeloltCimek({ kulso = null, portok = [] } = {}) {
  const ps = [...new Set([await kapuPortja(), ...portok].filter((p) => Number.isInteger(p) && p > 0))];
  const ki = [];
  for (const c of await sajatOsszesCim()) for (const p of ps) ki.push({ cim: c, port: p });
  if (kulso?.cim && Number.isInteger(kulso.port)) ki.push({ cim: kulso.cim, port: kulso.port });
  return ki;
}

/**
 * Egy pótlás INDÍTÁSA (a zár alatt, a jegyzékkel — a `P`-t a hívó írja): a minta a DHT-ről (egy véletlen gyökér-darab témája a
 * mélységemen — KO16 (A)), a jelöltek (a saját címeim és a kizártak nélkül), és a kérdezés függő kérelme.
 * @returns {Promise<{eredmeny: 'indult'|'nincs jelolt'|'nem felelt'|'folyik', kulcs: string, minta?: string, jeloltek?: number,
 *   meret?: number}>}
 */
async function potlasInditasa(P, kliens, kulcs, { kizart = [], kulso = null, portok = [] } = {}) {
  if (P.folyik) return { eredmeny: 'folyik', kulcs: P.folyik.kulcs };
  const m = (await gyokerMelysegem()).melyseg;
  const d = veletlenDarab(m, randomBytes(Math.max(1, Math.ceil(m / 8))));
  const minta = m + ':' + d;
  const t = await temaKeresesElerve(kliens, temaValtozatai((n) => gyokerDarabTemaja(KOINO, m, d, n)));
  if (!t.elerte) return { eredmeny: 'nem felelt', kulcs, minta };
  const osszes = potlasJeloltjei({ minta: t.tarsak, sajat: await sajatJeloltCimek({ kulso, portok }), kizart });
  const jeloltek = osszes.slice(0, KOINON_JELOLT_KORLAT);
  P.utolso = Date.now();
  if (!jeloltek.length) {
    P.eredmeny = { kulcs, ido: Date.now(), dontes: Date.now(), minta, felelt: 0, valasztott: null,
      ok: 'a mintán nincs jelölt — a ' + minta + ' gyökér-darab hirdetői közül' };
    return { eredmeny: 'nincs jelolt', kulcs, minta, jeloltek: 0, meret: 0 };
  }
  // ⭐⭐ D130 (④d3): előbb csak a címükre kopogok — a minta párján (a kopogtató út) csak akkor jelentkezem, ha pár kör alatt kevés
  // jelölt felelt (`potlasKozvetlenKor`)
  const r = kerelemFelvetele(await kerelmekOlvasasa(), { fajta: 'felkeres', kulcs, kerdes: true,
    celok: jeloltek.map((x) => ({ hoszt: x.cim, port: x.port })), kopogtatok: [] }, Date.now(), randomUUID());
  await kerelmekIrasa(r.nyilvantartas);
  P.folyik = { kulcs, ido: Date.now(), minta, meret: osszes.length, kozvetlen: jeloltek.length, parjan: null, az: r.az, jeloltek: {} };
  return { eredmeny: 'indult', kulcs, minta, jeloltek: jeloltek.length, meret: osszes.length };
}

/**
 * A DÖNTÉS (a zár alatt — a `P`-t a hívó írja): a kérdezés lezárul, és a legkevesebbet őrző (KO15 (A) — `potlasValasztasa`) kapja az
 * igazi felkérést: csak az ő címére, és ha a jele megmondta a tábla-aláíróját, a készülék-témáján is (a NAT mögött ott lát meg).
 * @returns {Promise<Object|null>} az eredmény (a jegyzékbe is)
 */
async function potlasDontese(P) {
  const f = P.folyik;
  if (!f) return null;
  const lista = Object.values(f.jeloltek);
  const v = potlasValasztasa(lista);
  let ny = kerelemLezarasa(await kerelmekOlvasasa(), f.az, lista.length + ' jelölt felelt'
    + (v ? ' — a felkérés: ' + v.cim + ':' + v.port : ' — egyik sem vállalná'), Date.now());
  let az = null;
  if (v) {
    const r = kerelemFelvetele(ny, { fajta: 'felkeres', kulcs: f.kulcs,
      celok: [{ hoszt: v.cim, port: v.port, ...(v.alairo ? { alairo: v.alairo } : {}) }],
      kopogtatok: v.alairo ? [{ fajta: 'keszulek', kulcs: v.alairo }] : [] }, Date.now(), randomUUID());
    ny = r.nyilvantartas;
    az = r.az;
  }
  await kerelmekIrasa(ny);
  P.eredmeny = { kulcs: f.kulcs, ido: f.ido, dontes: Date.now(), minta: f.minta, felelt: lista.length,
    valasztott: v ? { cim: v.cim, port: v.port, teher: Number.isFinite(v.teher) ? v.teher : null } : null, ...(az ? { az } : {}) };
  P.folyik = null;
  return P.eredmeny;
}

/**
 * ⭐⭐ D130 (④c3): A PÓTLÁS A CÍMJEGYZÉK-KÖRBEN — (1) ha folyik egy pótlás: a döntés, ha a gyűjtés ideje letelt (vagy a kérdezése
 * elfogyott); (2) ha nem folyik, és óránként még nem kezdtem: a cél alatti kosaraimon a sorsolás (kosaranként óránként egyszer), és
 * az első nyertesen a pótlás indul. A kizártak a kosár látott tartói (a hirdetés találatából — ők már tartják).
 * @param {Object} kliens - a nyitott DHT-kliens
 * @param {Array<{kulcs: string, latott: number, cel: number}>} kosarak - a mostani számlálás (`kosaraimSzamlalasa`)
 * @param {Array<{fajta: string, kulcs: string, tarsak?: Array}>} eredmeny - a hirdetés eredménye témánként
 * @returns {Promise<{dontes?: Object, indult?: Object, sorsolt?: Array}>}
 */
async function koinonPotlasKor(kliens, kosarak, eredmeny, { kulso = null, portok = [] } = {}) {
  return potlasModositasa(async () => {
    const tarolo = koinonPotlasTarolo(KOINO);
    const P = await tarolo.olvas();
    const ki = {};
    if (P.folyik) {
      const fk = (await kerelmekOlvasasa()).fuggo.find((x) => x.az === P.folyik.az);
      if (!fk || potlasDonthet({ felelt: Object.keys(P.folyik.jeloltek).length, minta: P.folyik.meret, kezdet: P.folyik.parjan ?? P.folyik.ido })) {
        ki.dontes = await potlasDontese(P);
        await tarolo.ir(P);
        if (ki.dontes) await terepPotlas(ki.dontes.kulcs, 'dontes', { f: ki.dontes.felelt, v: !!ki.dontes.valasztott, th: ki.dontes.valasztott?.teher ?? null });
      }
      return ki;
    }
    if (Date.now() - (P.utolso ?? 0) < KOINON_POTLAS_KOZ) return ki;
    // a sorsolás jegyzéke csak a mostani kosaraimra (egy kettéválás után a régi kosár kiesik)
    const mostani = new Set(kosarak.map((x) => x.kulcs));
    for (const k of Object.keys(P.sorsolas)) if (!mostani.has(k)) delete P.sorsolas[k];
    ki.sorsolt = [];
    // ⭐⭐ D130 (④d1 — `koinon_atvizsgalas.md` 13., 3. pont): üres kosarat nem pótolok — nincs mit őrizni (és a segítő úgysem hirdetné)
    const kevesek = kosarak.filter((x) => x.latott < x.cel);
    const kosaronkent = kevesek.length ? (await koinonTerhem()).kosaronkent : new Map();
    for (const x of kevesek) {
      if (!((kosaronkent.get(x.kulcs) ?? 0) > 0) || Date.now() - (P.sorsolas[x.kulcs] ?? 0) < KOINON_POTLAS_KOZ) continue;
      P.sorsolas[x.kulcs] = Date.now();
      const nyert = potlasSorsolasa(x.latott);
      ki.sorsolt.push({ kulcs: x.kulcs, latott: x.latott, cel: x.cel, nyert });
      if (!nyert) continue;
      const kizart = eredmeny.find((e) => e.fajta === 'szelet' && e.kulcs === x.kulcs)?.tarsak ?? [];
      ki.indult = { ...(await potlasInditasa(P, kliens, x.kulcs, { kizart, kulso, portok })), latott: x.latott, cel: x.cel };
      // ⚠️ ha a DHT nem felelt, a sorsolás a következő körben újra (a minta most semmit nem mondana)
      if (ki.indult.eredmeny === 'nem felelt') delete P.sorsolas[x.kulcs];
      // ⭐⭐ D130 (⑤a): a terep pótlás-naplójába
      await terepPotlas(x.kulcs, ki.indult.eredmeny === 'indult' ? 'indult' : 'nincs', { l: x.latott, c: x.cel, j: ki.indult.jeloltek ?? 0,
        m: ki.indult.meret ?? 0, ok: ki.indult.eredmeny });
      break;
    }
    await tarolo.ir(P);
    return ki;
  });
}

/**
 * ⭐⭐ D130 (④d3 — `koinon_atvizsgalas.md` 11., 5. pont; 13., 4. pont): A KÖZVETLEN PRÓBA KÖREI — az őrjárat minden körében (a
 * házimunkából): ha folyik egy kérdezés, és még nem jelentkeztem a minta párján, számolom a köreit; ha `KOINON_KOZVETLEN_KOROK` kör után
 * kevés jelölt felelt a közvetlen kopogásra (`kopogtatoUtKell`), a kérdezés kérelme a minta párját is megkapja kopogtatónak (a
 * házimunka erre előre hozza a címjegyzék-kört — D92/1), és a gyűjtés ideje innen számít. Ha elég felelt, a pár soha nem kell — a minta
 * hirdetőit semmi nem kopogtatja felém.
 * @param {Object} allapot - az őrjárat munka-állapota (a körök száma itt él, nem a lemezen)
 * @returns {Promise<{kulcs: string, felelt: number, kozvetlen: number, minta: string}|null>} ha most jelentkezett
 */
async function potlasKozvetlenKor(allapot) {
  let f;
  try { f = (await koinonPotlasTarolo(KOINO).olvas()).folyik; } catch { return null; }
  if (!f || f.parjan) return null;
  allapot.potlasKorok ??= new Map();
  const korok = (allapot.potlasKorok.get(f.az) ?? 0) + 1;
  allapot.potlasKorok.set(f.az, korok);
  if (!kopogtatoUtKell({ korok, felelt: Object.keys(f.jeloltek).length, meret: f.meret })) return null;
  return potlasModositasa(async () => {
    const tarolo = koinonPotlasTarolo(KOINO);
    const P = await tarolo.olvas();
    const g = P.folyik;
    if (!g || g.az !== f.az || g.parjan) return null;
    const ny = await kerelmekOlvasasa();
    if (!ny.fuggo.some((x) => x.az === g.az)) return null;
    const r = kerelemFelvetele(ny, { fajta: 'felkeres', kulcs: g.kulcs, kerdes: true, celok: [],
      kopogtatok: [{ fajta: 'gyoker', kulcs: g.minta }] }, Date.now(), randomUUID());
    await kerelmekIrasa(r.nyilvantartas);
    g.parjan = Date.now();
    await tarolo.ir(P);
    allapot.potlasKorok.delete(g.az);
    // ⭐⭐ D130 (⑤a): a terep pótlás-naplójába — a közvetlen kopogásra hány felelt a hányból
    await terepPotlas(g.kulcs, 'parjan', { f: Object.keys(g.jeloltek).length, n: g.kozvetlen ?? 0 });
    return { kulcs: g.kulcs, felelt: Object.keys(g.jeloltek).length, kozvetlen: g.kozvetlen ?? 0, minta: g.minta };
  });
}

/**
 * ⭐⭐ D130 (④c3): EGY PÓTLÁS KÉZZEL (`koinon potol <m:d>`) — a sorsolás és az óránkénti ütem nélkül (egyszerre itt is egy). A
 * kizártak: a kosár témájának hirdetői (egy keresés). A kérdezést és a döntést az őrjárat viszi tovább.
 */
async function koinonPotlasKezzel(kliens, kulcs) {
  return potlasModositasa(async () => {
    const tarolo = koinonPotlasTarolo(KOINO);
    const P = await tarolo.olvas();
    const k = await temaKeresesElerve(kliens, temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', kulcs, n)));
    const x = await potlasInditasa(P, kliens, kulcs, { kizart: k.tarsak });
    await tarolo.ir(P);
    return x;
  });
}

/**
 * ⭐⭐ D130 (④c3): EGY JELÖLT VÁLASZA a kérdezésre (a rés-munkából): a válasz és a terhe (a nyitó jeléből — `nyitasTerhe`) a
 * jegyzékbe; a címe kikerül a kérdezés céljai közül (egyszer kérdezem); és ha a minta kimerült, a döntés. Ha a pótlás már nem
 * folyik, a kérdezés lezárul.
 */
async function potlasValaszFeljegyzese(fk, r, tars) {
  return potlasModositasa(async () => {
    const tarolo = koinonPotlasTarolo(KOINO);
    const P = await tarolo.olvas();
    const f = P.folyik;
    if (!f || f.az !== fk.az) {
      await kerelmekIrasa(kerelemLezarasa(await kerelmekOlvasasa(), fk.az, 'a pótlás már nem folyik', Date.now()));
      return null;
    }
    const v = r.kiszolgalta && r.felkeres ? r.felkeres : { allapot: 'elutasitva',
      ok: r.kesobb ? 'most nem szolgál ki (a kiszolgálási kerete)' : 'nem fogadta (a programja nem ismeri a felkérést)' };
    const teher = nyitasTerhe(r.jel);
    f.jeloltek[tars.cim + ':' + tars.port] = { cim: tars.cim, port: Number(tars.port), allapot: v.allapot, ok: v.ok ?? null, teher,
      alairo: r.jel?.alairo ?? null, ido: Date.now() };
    await kerelmekIrasa(celKivetele(await kerelmekOlvasasa(), fk.az, tars.cim, tars.port));
    const d = koinonDarabBol(f.kulcs);
    const jel = d.melyseg + ':' + d.darab;
    kiir(SZIN.halvany + '  🧺 ' + ora() + ' pótlás (' + jel + '): ' + tars.cim + ':' + tars.port + ' — '
      + (v.allapot === 'megnezem' ? 'vállalná' : v.allapot === 'mar' ? 'már tartja' : 'nem vállalná: ' + (v.ok ?? '?'))
      + (Number.isFinite(teher) ? ' · a koinon ' + teherSzazalek(teher) + '-át őrzi' : '') + SZIN.vege);
    let dontes = null;
    if (potlasDonthet({ felelt: Object.keys(f.jeloltek).length, minta: f.meret, kezdet: f.parjan ?? f.ido })) {
      dontes = await potlasDontese(P);
      kiir((dontes.valasztott ? SZIN.jo : SZIN.nem) + '  🧺 ' + ora() + ' pótlás (' + jel + '): ' + potlasEredmenySzovege(dontes) + SZIN.vege);
    }
    await tarolo.ir(P);
    if (dontes) await terepPotlas(dontes.kulcs, 'dontes', { f: dontes.felelt, v: !!dontes.valasztott, th: dontes.valasztott?.teher ?? null });
    return dontes;
  });
}

/** ⭐⭐ D130 (④c3): az igazi felkérés válasza (a kiválasztott jelölttől) — a jegyzék eredményébe. */
async function potlasFelkeresEredmenye(fk, v) {
  return potlasModositasa(async () => {
    const tarolo = koinonPotlasTarolo(KOINO);
    const P = await tarolo.olvas();
    if (P.eredmeny?.kulcs === fk.kulcs && (!P.eredmeny.az || P.eredmeny.az === fk.az)) {
      P.eredmeny.felkeres = { allapot: v.allapot, ok: v.ok ?? null, ido: Date.now() };
      await tarolo.ir(P);
    }
    // ⭐⭐ D130 (⑤a): a terep pótlás-naplójába — a kiválasztott jelölt válasza
    await terepPotlas(fk.kulcs, 'felkeres', { a: v.allapot });
  });
}

let kezikonyvDarabEmlek = null;
/**
 * ⭐⭐ D130 (③e, KO5 (B)): a kézikönyv bejegyzései, amelyek a koinon-DARABOMBA esnek — a vállalásom részei (a többit a darab tartói
 * őrzik, és kérésre jön — KO9 (A)). A nevek: a program alap-tartalma, és amit az események hoznak (egy régebbi vagy újabb program
 * bejegyzései). Kis koinoban (egy darab: az egész koinon) mind. A kézikönyv nélküli (a D129 előtti) koinoban üres.
 * @returns {Promise<Array<string>>} a bejegyzések azonosítói (rendezve)
 */
async function kezikonyvBejegyzeseim() {
  if (!kezikonyvesE(await koinomSzabalyai(kornyezet))) return [];
  const kn = await koinonMelysegem();
  const valtozat = (tar.mutatoAllapota?.()?.esemeny ?? 0) + '|' + kn.kosarak.join(',');   // ⭐⭐ D130 (④c1): a segítő kosaraim is
  if (kezikonyvDarabEmlek?.valtozat === valtozat) return kezikonyvDarabEmlek.lista;
  const azok = new Set(programAlapTartalma().azonositoSzerint.keys());
  for (const e of await tar.bejelentesek(KOINON_KULCS)) {
    if (esemenyKoinoja(e) !== KOINO) continue;
    for (const nev of esemenyRendszerNevei(e)) azok.add(rendszerAzonosito(nev));
  }
  const lista = [...azok].filter(kn.bejegyzesTartja).sort();
  kezikonyvDarabEmlek = { valtozat, lista };
  return lista;
}

/**
 * ⭐ D95/4: a csak küldő út kulcsai — a saját legfelső szintű gondolatom születése a gyökér-darabja alatt is felajánlható
 * (a mélységem szerint): ha nem a saját darabomba esik, csak így jut el a darab tartóihoz.
 * ⛔ D101 ⑥ (lelet — az értesítések bekötés-próbája mérte): és a BEJELENTÉSI HELYEIN is (`bejelentesHelyei`: a születés a
 * szülőnél, a javaslat az érintettjeinél, a szavazat a bizonyítéka kulcsainál). Eddig csak a saját szeletén ment: ha valaki
 * egy olyan gondolat alá írt, amelynek a szeletét nem tartja, a gyerek születése a szülő tartójához soha nem ért el (a
 * szülő szeletében, ahová bejelentődik, nem vett részt) — a szigorú (b) alatt egy válasz nem jutott el ahhoz, akinek szólt.
 */
function kuldoKulcsai(gy, kn = null) {
  return (e) => {
    const ki = [e.entitas ?? e.azonosito];
    if (e.tipus === 'GondolatLetrehozas' && !e.adat?.szulo) ki.push(gyokerDarabKulcsa(gy.melyseg, gyokerDarabja(e.azonosito, gy.melyseg)));
    // ⭐⭐ D130 (③c): a koinon eseménye (a döntés tömör alakja, az állásfoglalás) az egyezménye koinon-darabja alatt is (a
    // mélységem szerint) — ha nem a saját darabomba esik, csak így jut el a darab tartóihoz.
    // ⭐⭐ D130 (③e): a kézikönyv-esemény a bejegyzése(i) darabja alatt (`koinonHelyei`)
    if (kn) for (const az of koinonHelyei(e)) { const k = egyezmenyKoinonDarabKulcsa(az, kn.melyseg); if (!ki.includes(k)) ki.push(k); }
    // a gyökér ('') és a koinon kulcsa nem szelet: oda a darabjuk viszi (fent)
    for (const h of bejelentesHelyei(e)) if (h !== '' && h !== KOINON_KULCS && !ki.includes(h)) ki.push(h);
    return ki;
  };
}

/** Amit ez a készülék hirdet: a gyökér-darabja és (a beállítás szerint) néhány vállalt szelete. */
async function sajatHirdetendoTemak() {
  const { allapot } = await kepetKeszit();
  const v = await sajatVallalasa(allapot);
  const tablaKulcs = await tablaKulcsBiztositasa();
  const vallalt = [...v.pontok.entries()].filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const gy = await gyokerMelysegem();
  const { szeletHirdetes } = await cimjegyzekBeallitas();
  // ⭐⭐ D124 ⑤: minden téma minden élő változatában (`temak` — az átmenet alatt kettő; a `tema` a legújabb)
  const valtozatok = eloAlakok('tema');
  const temak = hirdetendoTemak({ koino: KOINO, alairo: tablaKulcs.alairoNyilvanos, legfelsoDarab: gy.becsles,
    melyseg: gy.melyseg, vallaltSzeletek: vallalt, szeletHirdetes, valtozatok });
  // ⭐⭐ D107 L2 (a kereső-réteg ③c): a kereső-régióm témája is — a régió tartói ezen találják meg egymást (és a ④-ben a
  // felajánló is). Vakított, mint a többi (a koino a só — D91).
  const kr = await keresoRegioim();
  const [kd] = sajatKeresoRegioi(tablaKulcs.alairoNyilvanos, kr.melyseg, 1);
  temak.push(temaValtozatokkal('kereso', kr.melyseg + ':' + kd.toString(16), (n) => keresoRegioTemaja(KOINO, kr.melyseg, kd, n),
    valtozatok));
  // ⭐⭐ D130 (④a — KO11 (A)): a koinon kosaraim (a 0. mélységen nincs mit: egy darab van, azt minden tag tartja). A `szelet` fajtán —
  // a párját a kör a többivel együtt figyeli, így a kosár kérője eléri a tartót.
  // ⭐⭐ D130 (④d1): a segítő kosarat csak akkor, ha van belőle eseményem (a többi vár — `varo`: az őrjárat figyeli, mikor jön meg)
  const hk = await koinonHirdetettKosaraim();
  temak.push(...koinonHirdetendoTemak({ koino: KOINO, kosarak: hk.hirdetett, valtozatok }));
  return { temak, legfelso: gy.becsles, melyseg: gy.melyseg, sajatMelyseg: gy.sajat, tanultMelyseg: gy.tanult, szeletHirdetes,
    varoKosarak: hk.varo, hirdetettKosarak: hk.hirdetett };
}

/**
 * ⭐⭐ D130 (④b — KO14 (A), KO17 (A)): A KOSARAIM TARTÓINAK SZÁMLÁLÁSA — a hirdetés saját keresésének találatából (`eredmeny[].tarsak`,
 * többlet-forgalom nélkül): kosaranként a látott tartók (`koinonLatottTartok` — címenként egyszer, a saját címeim helyett egyszer
 * én), és ha a látott cél (`koinonLatottCel` — a `koinonPeldany` 1,25-szöröse) alatt van, egy MÁSODIK PILLANTÁS a szülő-kosár témájára
 * (egy keresés, csak hiány esetén — a sekélyebb tartó az enyémet is egészében tartja). Az eredmény a helyi jegyzékbe
 * (`koinonTartokTarolo` — a `vallalas` ebből mondja ki; a ④c pótlása ebből indul). ⚠️ A szám tájékoztató, nem bizonyíték (3. szabály).
 * ⭐⭐ D130 KO22 (A) (Csaba, 2026-12-06 — a 100. mérés után): a szám most a MEGERŐSÍTETT tartóké — én + a készülékek, amelyek egy
 * kérdésre (`felkeres` + `kerdes`) az utolsó órában „már tartom”-mal feleltek (`koinonMegerositettSzamlalas`); a DHT címei és a
 * kötéseim csak a kérdezendők (`kerdezendoCimek` — a kötéseim előbb: az egy NAT mögötti tartó a közös külső cím nélkül is felel). A
 * kérdés egy függő kérelem (`szamlalas` jellel — a válasz a `szamlalasValaszFeljegyzese`-be megy). Az átmenetben (az első kérdés után
 * fél óráig) a régi, cím szerinti szám is számít.
 * @param {Object} kliens - a nyitott DHT-kliens
 * @param {Array<{fajta: string, kulcs: string, tarsak?: Array}>} eredmeny - a hirdetés eredménye témánként
 * @param {{kulso?: {cim: string}|null}} [b] - a mért külső címem (az is a sajátom)
 * @returns {Promise<Array<{kulcs: string, latott: number, cel: number, szulovel: boolean, ido: number}>>}
 */
async function kosaraimSzamlalasa(kliens, eredmeny, { kulso = null } = {}) {
  const kosarak = eredmeny.filter((e) => e.fajta === 'szelet' && koinonDarabBol(e.kulcs));
  if (!kosarak.length) return [];
  const cel = koinonLatottCel((await koinonMelysegem()).r);
  const sajatCimek = [...(await sajatOsszesCim()), ...(kulso?.cim ? [kulso.cim] : [])];
  const tarolo = koinonTartokTarolo(KOINO);
  const regi = (await tarolo.olvas()).kosarak;
  // ⭐⭐ D130 (④c4 — KO18 (C)): az örökölt kosaraim (a kettéválásból) — ezeknél az ellenőrzés sora is (átadom, ha nélkülem is megvan)
  const orokoltek = new Set(Object.entries((await koinonSzerepTarolo(KOINO).olvas()).segito).filter(([, y]) => y?.orokolt).map(([k]) => k));
  const jegyzek = {};
  const ki = [];
  const terepSzamlalasok = [];
  const tarsai = async (k) => (await temakKeresese(kliens, temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', k, n)))).tarsak;
  // ⭐⭐ D130 KO22 (A): a megerősítések, a saját aláíróm és cím:portjaim, és a kötéseim (a mostani címükkel és a tábla-aláírójukkal)
  const most = Date.now();
  const megerTar = koinonMegerositesTarolo(KOINO);
  let mj = megerositesekAlakja(await megerTar.olvas());
  const sajatAlairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
  const sajatCimPortok = await sajatJeloltCimek({ kulso });
  let kotesJeloltek = [];
  try {
    kotesJeloltek = kotesLista(await kotesTaram().olvas()).slice(0, KOINON_KERDES_KOTES_KORLAT)
      .map((kk) => { const c = kotesCimei(kk)[0]; return c ? { cim: c.hoszt, port: Number(c.port), alairo: kk.alairo } : null; })
      .filter(Boolean);
  } catch { /* a kötés-jegyzék segédeszköz */ }
  const kerdesek = [];
  for (const e of kosarak) {
    // ⚠️ Ha egyetlen DHT-gép sem felelt, a szám semmit nem mondana (csak magamat látnám): a régi számlálás marad
    if (!(e.probalt > 0)) { if (regi[e.kulcs]) jegyzek[e.kulcs] = regi[e.kulcs]; continue; }
    // a régi, cím szerinti szám csak az átmenethez és a naplóhoz; a szám a megerősítésekből (KO22 (A))
    const szamol = (fole) => koinonMegerositettSzamlalas({ jegyzek: mj, kulcs: e.kulcs, most, sajatAlairo, varas: KOINON_VARAS,
      regiLatott: koinonLatottTartok({ tarsak: e.tarsak, szuloTarsak: fole, sajatCimek }) });
    let sz = szamol([]);
    let latott = sz.latott;
    let szulovel = false, nagyszulovel = false;
    const orokolt = orokoltek.has(e.kulcs);
    // az örökölt kosárnál a „nélkülem” számít: a pillantás addig, amíg nélkülem is el nem éri a célt
    const hatar = orokolt ? cel + 1 : cel;
    const [, szulo, nagyszulo] = koinonKeresoKulcsai(e.kulcs);
    const fole = [];
    try {
      if (latott < hatar && szulo) {
        fole.push(...await tarsai(szulo));
        sz = szamol(fole);
        latott = sz.latott;
        szulovel = true;
      }
      // ⭐⭐ D130 (④c4 — KO19 (A)): ha a szülővel együtt is kevés, a NAGYSZÜLŐ is (egy keresés — a kettéválás átmenetében a durvább
      // szerepek ott vannak)
      if (latott < hatar && nagyszulo) {
        fole.push(...await tarsai(nagyszulo));
        sz = szamol(fole);
        latott = sz.latott;
        nagyszulovel = true;
      }
    } catch { /* a DHT segédeszköz — az eddigi szám marad */ }
    // ⭐⭐ KO22 (A): a kérdés — a kötéseim előbb, aztán a kosár (és a fölötte lévők) DHT-hirdetői; a saját cím:portjaim, a nemrég
    // kérdezettek és a néma címek (a zaj) nélkül
    const celok = kerdezendoCimek({ jegyzek: mj, jeloltek: [...kotesJeloltek, ...(e.tarsak ?? []), ...fole], sajat: sajatCimPortok, most });
    if (celok.length) { kerdesek.push({ kulcs: e.kulcs, celok }); mj = kerdesFeljegyzese(mj, { kulcs: e.kulcs, celok, most }); }
    const x = { kulcs: e.kulcs, latott, cel, szulovel, ...(nagyszulovel ? { nagyszulovel } : {}), megerositett: sz.megerositett.size,
      ...(sz.atmenet ? { atmenet: true } : {}), kerdezett: celok.length, ido: Date.now() };
    if (orokolt) Object.assign(x, { orokolt: true, ...orokoltEllenorzese({ sor: regi[e.kulcs]?.sor, sorIdo: regi[e.kulcs]?.sorIdo, latott, cel }) });
    jegyzek[e.kulcs] = x;
    ki.push(x);
    // ⭐⭐ D130 (⑤a): a terep számlálás-naplójába — ugyanazok a címek, amiket a számlálás számolt (`koinonLatottCimek`), lenyomatként
    const d = koinonDarabBol(e.kulcs);
    terepSzamlalasok.push(szamlalasBejegyzes({ most: x.ido, jel: d.melyseg + ':' + d.darab, latott, cel, szulovel, nagyszulovel,
      cimek: koinonLatottCimek({ tarsak: e.tarsak, szuloTarsak: fole, sajatCimek }), koino: KOINO,
      megerositett: [...sz.megerositett], kerdezett: celok.length }));
  }
  // ⭐⭐ KO22 (A): a kérdések — a jegyzékbe (újraolvasva, a zár alatt: a válaszok közben is íródhatnak) és függő kérelemként
  if (kerdesek.length) {
    try {
      await megerositesModositasa(async () => {
        let j = megerositesekAlakja(await megerTar.olvas());
        for (const q of kerdesek) j = kerdesFeljegyzese(j, { kulcs: q.kulcs, celok: q.celok, most });
        await megerTar.ir(j);
        let ny = await kerelmekOlvasasa();
        for (const q of kerdesek) {
          ny = kerelemFelvetele(ny, { fajta: 'felkeres', kulcs: q.kulcs, kerdes: true, szamlalas: true, hatter: true, kopogtatok: [],
            celok: q.celok.map((c) => ({ hoszt: c.cim, port: c.port, ...(c.alairo ? { alairo: c.alairo } : {}) })) }, most, randomUUID())
            .nyilvantartas;
        }
        await kerelmekIrasa(ny);
      });
    } catch (hiba) { console.warn('a számlálás kérdései most nem mentek ki', { ok: hiba.message }); }
  }
  if (terepSzamlalasok.length) {
    await terepNaploba((n) => { for (const b of terepSzamlalasok) n.szamlalas = hozzafuz(n.szamlalas, b, SZAMLALAS_KORLAT); });
  }
  // a jegyzékben csak a mostani kosaraim (egy kettéválás után a régi kosár kiesik)
  try { await tarolo.ir({ kosarak: jegyzek }); }
  catch (hiba) { console.warn('a kosaraim tartóinak jegyzéke nem íródott', { ok: hiba.message }); }
  return ki;
}

/**
 * ⭐⭐ D130 (④c4 — KO18 (C)): AZ ÁTADÁS — az örökölt kosaraim közül azok, amelyeknél nélkülem is megvolt a látott cél
 * `KOINON_ATADAS_SOR` egymás utáni ellenőrzésen (`orokoltEllenorzese` — a számlálás jelölte): a szerepet leadom (nem hirdetem tovább,
 * a tömörítés elengedi). Csaba szabályának („leadni csak a megtelt készülék ad le”) egyetlen kivétele: az örökölt fél nem az enyém
 * volt, csak a kettéválás hagyta nálam.
 * @param {Array<Object>} kosarak - a számlálás eredménye
 * @returns {Promise<Array<Object>>} az átadottak (a számlálásukkal)
 */
async function koinonAtadasok(kosarak) {
  const atadando = kosarak.filter((x) => x.orokolt && x.atad);
  if (!atadando.length) return [];
  const t = koinonSzerepTarolo(KOINO);
  const j = await t.olvas();
  const ki = atadando.filter((x) => j.segito[x.kulcs]?.orokolt);
  for (const x of ki) delete j.segito[x.kulcs];
  if (ki.length) await t.ir(j);
  return ki;
}

/** Hirdetés most — a megadott (külső) porttal. */
async function cimjegyzekHirdetese(port) {
  const { temak } = await sajatHirdetendoTemak();
  const kliens = await tablaKliens();
  try {
    const eredmeny = [];
    for (const t of temak) {
      const be = await temakBejelentese(kliens, t.temak, port);
      eredmeny.push({ fajta: t.fajta, kulcs: t.kulcs, tarolta: be.tarolta, probalt: be.probalt, tarsak: be.tarsak });
    }
    // ⭐⭐ D130 (④b): a kosaraim tartói (a hirdetés találatából); ⭐⭐ ④c4 (KO18 (C)): és az örökölt kosarak átadása
    const kosarak = await kosaraimSzamlalasa(kliens, eredmeny);
    const atadott = await koinonAtadasok(kosarak);
    await dhtIsmertekMentese(kliens);
    return { eredmeny, kosarak, atadott, forgalom: kliens.forgalom() };
  } finally {
    kliens.bezar();
  }
}

/** Egy kopogtató téma (a nyilvántartás alakjából): a készüléké, vagy egy hirdetett téma párja (`n`: a témák változata — D124 ⑤). */
function kopogtatoTemaBuffer(k, n = 1) {
  return k.fajta === 'keszulek' ? keszulekKopogtatoTemaja(KOINO, k.kulcs, n) : temaKopogtatoja(KOINO, k.fajta, k.kulcs, n);
}

/**
 * ⭐⭐ D91/3 + D92/1: AZ ŐRJÁRAT CÍMJEGYZÉK-KÖRE — egy DHT-munkamenetben: (1) a hirdetés (a gyökér-darabom, és a
 * beállítás szerinti szeletek); (2) a RÁNÉZÉS a kopogtató témáimra (a készülékemé és minden hirdetett témám párjáé) —
 * akik ott bejelentették a címüket, azok kérnek tőlem, és a következő körben feléjük is kopogok; (3) a függő
 * kérelmeim kopogtató témáin az ÚJRA-BEJELENTÉS (a háló 30–60 perc alatt felejt — 58. mérés).
 * @returns {Promise<{eredmeny: Array, kopogtatok: Array<{cim: string, port: number}>, bejelentve: number, forgalom: Object}>}
 */
/** ⭐ D107 L2 (③c): egy címjegyzék-körben legfeljebb ennyi régió-társat veszünk a kör céljai közé. */
const REGIO_TARS_KORLAT = 4;

async function cimjegyzekKor(port, { kulso = null, kapuPort = null } = {}) {
  const { temak, varoKosarak = [], hirdetettKosarak = [] } = await sajatHirdetendoTemak();
  const tablaKulcs = await tablaKulcsBiztositasa();
  const kliens = await tablaKliens();
  try {
    const eredmeny = [];
    for (const t of temak) {
      const be = await temakBejelentese(kliens, t.temak, port);
      eredmeny.push({ fajta: t.fajta, kulcs: t.kulcs, tarolta: be.tarolta, probalt: be.probalt, tarsak: be.tarsak });
    }
    // ⭐⭐ D130 (④b): a kosaraim tartói — a hirdetés találatából (és hiány esetén a szülő-kosáréból)
    let kosarak = [];
    try { kosarak = await kosaraimSzamlalasa(kliens, eredmeny, { kulso }); }
    catch (hiba) { console.warn('a kosaraim tartóit most nem számoltam', { ok: hiba.message }); }
    // ⭐⭐ D130 (④c4 — KO18 (C)): az örökölt kosarak átadása (ha nélkülem is megvolt 12 egymás utáni ellenőrzésen), és az utolsó kettéválás
    let atadott = [], kettevalas = null;
    try { atadott = await koinonAtadasok(kosarak); kettevalas = (await koinonSzerepTarolo(KOINO).olvas()).kettevalas ?? null; }
    catch (hiba) { console.warn('az örökölt kosarakat most nem néztem meg', { ok: hiba.message }); }
    // ⭐⭐ D130 (④c2): a keret fölött a legújabb segítő szerepeim leadása, és a függő felkérések megnézése (a hiány a DHT-n)
    let leadott = [], felkeresek = [];
    try { leadott = await koinonLeadasKeretSzerint(); }
    catch (hiba) { console.warn('a keret szerinti leadás most nem ment', { ok: hiba.message }); }
    try { felkeresek = await koinonFelkeresekFeldolgozasa(kliens, { kulso }); }
    catch (hiba) { console.warn('a felkéréseket most nem néztem meg', { ok: hiba.message }); }
    // ⭐⭐ D130 (④c3): a pótlás — a cél alatti kosaraimon a sorsolás, vagy a folyó pótlás döntése. ⚠️ A függő kopogtatók bejelentése
    // ELŐTT (lent): a kérdezés kopogtató témáján (a minta párján) még ebben a körben jelentkezem.
    let potlas = {};
    try { potlas = await koinonPotlasKor(kliens, kosarak, eredmeny, { kulso, portok: [port, kapuPort] }); }
    catch (hiba) { console.warn('a pótlás most nem ment', { ok: hiba.message }); }
    const kopogtatok = new Map();
    for (const f of figyelendoKopogtatok({ koino: KOINO, alairo: tablaKulcs.alairoNyilvanos, hirdetett: temak,
      valtozatok: eloAlakok('tema') })) {
      const k = await temakKeresese(kliens, f.temak);
      for (const t of k.tarsak) kopogtatok.set(t.cim + ':' + t.port, { cim: t.cim, port: t.port });
    }
    // ⭐⭐ D107 L2 (③c): a régióm TÖBBI TARTÓJA — a régió témáján (név nélküli címek; a kör céljai közé kerülnek, mint a
    // kopogtatók). Mindkét fél megtalálja a másikat, ezért a buliban egymásra kopognak (D33) — kopogtató pár nem kell.
    const regioTarsak = new Map();
    for (const t of temak.filter((x) => x.fajta === 'kereso')) {
      const k = await temakKeresese(kliens, t.temak);
      for (const x of k.tarsak.slice(0, REGIO_TARS_KORLAT)) regioTarsak.set(x.cim + ':' + x.port, { cim: x.cim, port: x.port });
    }
    // ⭐⭐ D107 L4 (④c): a felajánlás — a még fel nem ajánlott bejegyzéseim régiónként függő kérelembe (a régió témájának
    // hirdetői a célok); a kopogtatóikat lent, a többivel együtt jelentem be.
    let felajanlas = { regiok: 0, celok: 0 };
    try { felajanlas = await felajanlasKor(kliens); } catch (hiba) { console.warn('a felajánlás most nem ment', { ok: hiba.message }); }
    let bejelentve = 0;
    const bejelentett = [];
    const bejelentesek = [];   // ⭐ M7: témánként, hány gép tárolta (a belépő lapja ebből mondja ki a jelentkezést)
    for (const k of fuggoKopogtatok(await kerelmekOlvasasa())) {
      const be = await temakBejelentese(kliens, temaValtozatai((n) => kopogtatoTemaBuffer(k, n)), port);
      bejelentett.push(k.fajta + ':' + k.kulcs);
      bejelentesek.push({ kulcs: k.fajta + ':' + k.kulcs, tarolta: be.tarolta ?? 0 });
      if (be.tarolta > 0) bejelentve++;
    }
    // ⭐⭐ M8: ha egy meghívóval léptem be, és még nem vagyok tag — a címeim a meghívó rekeszébe (BEP 44; a meghívó gépe ezt nézi)
    let rekesz = null;
    try { rekesz = await belepoRekeszKiirasa(kliens, { kulso, kapuPort }); }
    catch (hiba) { console.warn('a meghívó rekeszébe most nem írtam', { ok: hiba.message }); }
    await dhtIsmertekMentese(kliens);
    // ⭐⭐ D130 (④d1 — a „megjött segítő kosár sem vár 20 percet” hézaga, 2026-12-02): a kör KÖZBEN lett segítő kosaraim (a felkérést
    // ebben a körben vállaltam, és a szelete akár ugyanitt meg is jött) a kör elején még nem voltak a kosaraim között — se a
    // hirdetésben, se a váróban. A váróba kerülnek: ha az adat már megvan, a következő házimunka előre hozza a kört. ⛔ Nélküle a
    // hirdetésük a 20 perces körre várt (a ④d1 próbája egy üres gépen így bukott: a felkérés, a vállalás és a szelet egy körbe esett).
    let varoKosaraim = varoKosarak;
    try {
      const vege = await koinonHirdetettKosaraim();
      const elejen = new Set([...hirdetettKosarak, ...varoKosarak]);
      varoKosaraim = [...varoKosarak, ...[...vege.varo, ...vege.hirdetett].filter((k) => !elejen.has(k))];
    } catch (hiba) { console.warn('a kör közben lett kosaraimat most nem néztem meg', { ok: hiba.message }); }
    return { eredmeny, kosarak, atadott, kettevalas, varoKosarak: varoKosaraim, leadott, felkeresek, potlas, kopogtatok: [...kopogtatok.values()], regioTarsak: [...regioTarsak.values()], bejelentve, bejelentett,
      bejelentesek, rekesz, felajanlas, forgalom: kliens.forgalom() };
  } finally {
    kliens.bezar();
  }
}

/**
 * Kik hirdették a témát — címek, név nélkül; bizalom nem jár velük (3. szabály). ⭐ D124 ⑤: a téma élő változatainak listája (egy
 * lenyomat is jó — a régi hívók).
 */
async function cimjegyzekKeresese(tema) {
  const kliens = await tablaKliens();
  try {
    const k = await temakKeresese(kliens, Array.isArray(tema) ? tema : [tema]);
    await dhtIsmertekMentese(kliens);
    return k.tarsak;
  } finally {
    kliens.bezar();
  }
}

/**
 * „Itt az új címem" — kiírjuk MINDEN kötésünk rekeszébe.
 *
 * ⭐ Eseményre, nem órára (Csaba döntése): csak akkor írunk, ha a címünk MEGVÁLTOZOTT.
 * *Egy nyugodt napon a tábla forgalma nulla.*
 *
 * ⭐⭐ D124 ⑤: a tábla MINDEN élő változatába (`eloAlakok('tabla')` — ma egy: az 1-es) — az átmenet alatt két rekeszbe, hogy a
 * régi társ a régit, az új az újat találja meg. Egy társ akkor „kiírva”, ha legalább egy változatba sikerült.
 */
async function tablaraKiiras(sajatKulcs, kotesJegyzek, cim, naplo = () => {}) {
  const celok = kotesLista(kotesJegyzek, 5).filter((k) => k.titkosito && k.alairo);
  if (!celok.length || !cim?.hoszt) return { kiirt: 0, tarolta: 0 };

  const kliens = await tablaKliens();
  const valtozatok = eloAlakok('tabla');
  try {
    let kiirt = 0, tarolta = 0;
    for (const k of celok) {
      let ennek = 0, sikeres = 0, utolsoHiba = null;
      for (const n of valtozatok) {
        try {
          const bejegyzes = await cimBejegyzes(sajatKulcs,
            { alairo: k.alairo, titkosito: k.titkosito }, cim, Date.now(), await csaladomKulcsa(), n);
          const e = await kliens.kozzetesz(bejegyzes);
          sikeres++;
          ennek += e.tarolta ?? 0;
        } catch (hiba) {
          utolsoHiba = hiba;
        }
      }
      if (sikeres) {
        kiirt++;
        tarolta += ennek;
        naplo({ mi: 'KIIRVA', tars: k.alairo.slice(0, 8), tarolta: ennek, valtozatok: sikeres });
      } else {
        naplo({ mi: 'KIIRAS-BUKOTT', tars: k.alairo.slice(0, 8), ok: utolsoHiba?.message ?? 'ismeretlen' });
      }
    }
    await dhtIsmertekMentese(kliens);
    return { kiirt, tarolta };
  } finally {
    kliens.bezar();
  }
}

/**
 * „Hol van most a társam?" — a NÉMA kötések rekeszét olvassuk ki.
 *
 * ⭐⭐ D124 ⑤: a tábla élő változatain a legújabbtól (`eloAlakok('tabla')`) — az első olvasható rekesz dönt (egy új társ az
 * újba, egy régi a régibe ír; az átmenet alatt egy régi társért egy kereséssel több megy).
 *
 * @returns {Promise<Array<{alairo: string, hoszt: string, port: number}>>}
 */
async function tablarolOlvasas(sajatKulcs, nemak, naplo = () => {}) {
  if (!nemak.length) return [];

  const kliens = await tablaKliens();
  const valtozatok = eloAlakok('tabla');
  try {
    const talaltak = [];
    for (const k of nemak) {
      if (!k.titkosito || !k.alairo) continue;
      try {
        let cim = null, valtozat = null, kerdes = 0, valasz = 0, olvashatatlan = false;
        for (const n of valtozatok) {
          const rekesz = await tarsRekesze(sajatKulcs, { alairo: k.alairo, titkosito: k.titkosito }, await csaladomKulcsa(), n);
          const e = await kliens.keres(rekesz.kulcs, rekesz.so);
          kerdes += e.kereses?.kerdes ?? 0;
          valasz += e.kereses?.valasz ?? 0;
          if (!e.legjobb) continue;
          const ertek = Buffer.from(e.legjobb.ertek).toString('utf8');
          cim = await cimBejegyzesbol(sajatKulcs, { alairo: k.alairo, titkosito: k.titkosito }, ertek, n);
          if (cim) { valtozat = n; break; }
          olvashatatlan = true;
        }
        if (!cim && olvashatatlan) { naplo({ mi: 'OLVASHATATLAN', tars: k.alairo.slice(0, 8) }); continue; }
        if (!cim) {
          // ⛔⛔ A „NINCS RAJTA" ÉS A „NEM TUDTAM MEGNÉZNI" KÉT KÜLÖN DOLOG (40. mérés,
          // 2026-09-24). Terepen egy mobilnet nélküli telefon azt írta, hogy *„egy néma
          // társ nincs a táblán"* — pedig egyetlen DHT-gép sem felelt neki. ⭐ Ha senki nem
          // felelt, a keresés nem mondhat semmit a rekeszről: az a hálózat híre, nem a
          // társé (D19). *Ugyanaz a hibafajta, mint a `felfedez` „már ismerős" felirata.*
          naplo({ mi: valasz ? 'NINCS-A-TABLAN' : 'TABLA-NEM-ELERHETO',
            tars: k.alairo.slice(0, 8), kerdes, valasz });
          continue;
        }
        talaltak.push({ alairo: k.alairo, titkosito: k.titkosito, ...cim });
        // ⚠️ A `mikor` a TÁRS órája — tájékoztatás, nem döntés (lásd `tabla.js`): a címet
        // frissként jegyezzük be akkor is, ha a bejegyzés órákkal ezelőtti.
        naplo({ mi: 'MEGVAN-A-TABLAN', tars: k.alairo.slice(0, 8), alairo: k.alairo,
          hoszt: cim.hoszt, port: cim.port, mikor: cim.mikor, valtozat });
      } catch (hiba) {
        naplo({ mi: 'OLVASAS-BUKOTT', tars: k.alairo.slice(0, 8), ok: hiba.message });
      }
    }
    await dhtIsmertekMentese(kliens);
    return talaltak;
  } finally {
    kliens.bezar();
  }
}

// ===================================
// ⭐⭐⭐ A BULI UDP-ÁGA (2026-09-20)
// ===================================
//
// ⛔⛔ MIÉRT KELL, ÉS MIÉRT ÉPP MOST: a 36/d. mérés szerint **a mobil NAT nem engedi be az
// idegent** — rést csak a KÖLCSÖNÖS kopogás nyit. Egy csak-mobilos közösségben tehát a
// „nyitva tartom a kaput" (postaláda) senkinek nem elég: a kapcsolatot **mindkét félnek
// egyszerre** kell kezdeményeznie. Ezt adja a buli (percfordulós ablak, 30. mérés).
//
// ⭐ EGY FOGLALAT, TÖBB TÁRS — mert a NAT-leképezés a foglalathoz tartozik: így egyetlen
// külső címünk van, amit mindenkinek bemondhatunk (és később a hirdetőtáblára kiírhatunk).
//
// ⚠️⚠️ A KOPOGÁS ADAT-ÁRA (D35) — és ezért nem kopogunk az egész ablakon át: egy kopogás
// ~60 bájt, egy „nincs újdonság" csere-kör 334. ⭐ **A korlát ebből következik, nem
// tippből:** annyit kopogunk, amennyi nagyságrendben belefér EGY csere-kör árába — a
// terepmérés szerint amúgy is **190 ms** (17.) és **76 ms** (19.) alatt megnyílik a rés,
// ha a másik fél ott van. *Aki nincs ott, azt nem a kitartás hozza vissza, hanem a
// következő buli.*
const KOPOGAS_ARA_KORONKENT = 6;      // kopogás/társ — ~360 bájt, egy csere-kör nagyságrendje
// ⭐ A kopogás saját üteme (80. mérés): ha a kör legfeljebb ennyivel csúszott túl a saját ablaka végén, a következő kör
// azonnal indul (a társ a fordulótól még `KOPOGAS_ARA_KORONKENT` mp-ig kopog) — nem a következő percfordulón.
const ABLAK_KESES_TURES = 3000;

// ⭐ Ablakonként ennyi ISMERETLEN bekopogót veszünk fel célnak (2026-09-25). Nem varázsszám,
// hanem a kötés-korlát (legfeljebb 5 kötés, jellemzően 3) nagyságrendje: annyi társ lehet,
// akinek nálunk nincs kopogható címe. *Egy idegen se kösse le a foglalatot végtelen munkával.*
const BEKOPOGO_KORLAT = 3;

/**
 * ⭐ A TELEFON ÉBREN TARTÁSA (42. mérés, 2026-09-25).
 *
 * ⛔ MIÉRT: a szomszéd wifijén a telefon körei 15–20 percesek lettek (14:08 → 14:27 →
 * 14:42), miközben a laptopé percre pontos maradt. Az Android a zsebben, sötét képernyővel
 * altatja a Termuxot — és egy alvó őrjárat nem kopog, nem ír a táblára, nem cserél. A
 * kézi „Acquire wakelock" gomb megoldja, de **elfelejthető** (a 40. és a 42. mérésen is).
 * ⭐ Ezért Termuxban az őrjárat maga kéri (`termux-wake-lock`), és kilépéskor elengedi.
 * ⚠️ Ha nem sikerül, kimondjuk (D19) — a kézi út marad. `KOINO_EBRENTARTAS=nem` kikapcsolja.
 *
 * @returns {Promise<{termux: boolean, kert: boolean}>}
 */
async function ebrenTartas() {
  const termux = Boolean(process.env.TERMUX_VERSION) || /com\.termux/.test(process.env.PREFIX ?? '');
  if (!termux || process.env.KOINO_EBRENTARTAS === 'nem') return { termux, kert: false };
  const { spawn, spawnSync } = await import('node:child_process');
  const sikerult = await new Promise((kesz) => {
    const folyamat = spawn('termux-wake-lock', [], { stdio: 'ignore' });
    folyamat.on('error', () => kesz(false));
    folyamat.on('exit', (kod) => kesz(kod === 0));
  });
  if (sikerult) {
    const elenged = () => {
      try { spawnSync('termux-wake-unlock', [], { stdio: 'ignore' }); } catch { /* már nincs mit */ }
    };
    process.once('exit', elenged);
    for (const jel of ['SIGINT', 'SIGTERM']) {
      process.once(jel, () => { elenged(); process.exit(130); });
    }
  }
  return { termux, kert: sikerult };
}

/**
 * A tükör (STUN-kiszolgáló), amitől a saját külső címünket kérdezzük — `KOINO_TUKOR=cím:port`.
 *
 * ⭐ Ugyanaz az elv, mint a `KOINO_DHT_BELEPOK`-nál: a segédeszköz cserélhető (2. szabály) —
 * ha egy hálózat a megszokott tükröt tiltja, egy másikat meg lehet adni. És ettől mérhető
 * próbában is, mi történik, ha a tükör NEM felel (40. mérés).
 * Beállítás nélkül a `kulsoCimFoglalaton` alapértéke szól.
 */
function tukorBeallitas() {
  const env = process.env.KOINO_TUKOR;
  if (!env) return {};
  const hatar = env.lastIndexOf(':');
  const port = parseInt(env.slice(hatar + 1), 10);
  if (hatar <= 0 || !Number.isInteger(port)) return {};
  return { tukorSzerver: env.slice(0, hatar).replace(/^\[|\]$/g, ''), tukorPort: port };
}

// ⭐ A BULI UDP-ÁGA 2026-09-25 óta az ÁLLANDÓ UDP-KAPUN fut (`js/csere/udpKapu.js`, D69/3):
// egyetlen foglalat a teljes futásra. A résen végzett munka (csere + fájl-randevú) az őrjárat
// `resMunka` függvénye — ott érhető el a körönként frissülő állapot (fájl-kérelem, hirdetett
// címek, a saját külső címünk). *A régi `udpBuli` körönként nyitott és zárt foglalatot; a 42.
// mérés mutatta meg, mibe kerül ez: „nyitva van, de nem szolgál ki".*

/**
 * Egy friss külső UDP-cím feljegyzése a NÉVTELEN jegyzékbe — erre kopogunk a következő bulin.
 *
 * ⚠️ 2026-09-21-ig ezt a függvényt `sajatUdpCimJegyzese`-nek hívták, és a fejléce azt írta,
 * hogy *„a SAJÁT külső UDP-címünk"* — ⛔ közben a tábla-ág a TÁRS címét írja be vele.
 * ⭐ A jegyzék szándékosan névtelen (nem mondja meg, melyik cím kié), tehát a működés
 * helyes volt; a NÉV hazudott. *A párja a `frissUdpCimek` — az olvas, ez ír.*
 */
async function frissUdpCimJegyzese(jegyzekTarolo, cim, port, elevules = UDP_CIM_ELEVULES) {
  if (!cim || !Number.isInteger(port)) return;
  const most = Date.now();
  // ⛔⛔ ITT BUKOTT KI AZ ELVESZETT ÍRÁS (2026-09-21): a saját külső címünket KÉT forrásból
  // tanuljuk meg — a tükörtől és a TÁRSTÓL (`latlak`) —, és a kettő ezredmásodpercen belül
  // érkezhet. A régi, külön `olvas()` + `ir()` páros ilyenkor az egyiket eldobta. ⭐ A
  // társtól tanult cím a fontosabb: a CLAUDE.md szerint *„a végleges tükör a társ"*.
  await jegyzekTarolo.modosit((lista) =>
    udpJegyzekTakaritasa(udpCimMegjegyzese(lista, cim, port, most), most, elevules));
}

/**
 * A készülék ÖSSZES saját címe — ehhez mérjük, mi a „mi vagyunk".
 *
 * ⚠️ MIÉRT AZ ÖSSZES, ÉS NEM CSAK A TÜKÖR? Mert egy készüléknek több címe van (IPv4 a
 * wifin, több IPv6, esetleg vezetékes), és a társak BÁRMELYIKET hirdethetik rólunk.
 * Mérve (2026-08-30): a laptop saját IPv6-címe így került a listájára, majd a cserén
 * TOVÁBB is terjedt a telefonra — a tükör (IPv4) alapján szűrő ezt nem fogta meg.
 *
 * ⛔⛔ ÉS A TÜKÖR 2026-09-22 ÓTA NINCS BENNE EBBEN A LISTÁBAN. Ezek a címek a saját
 * GÉPÜNKÉI — rajtuk senki mással nem osztozunk, tehát a port nem számít. A tükör-cím
 * (amit NAT mögül mutatunk kifelé) MÁS: azon egy háztartás, CGNAT alatt idegenek ezrei
 * osztoznak, és csak a port különbözteti meg őket. *Egy listába téve a kettőt, a port
 * kérdése eldönthetetlen volt: vagy az IPv6-unk csúszott át, vagy a szomszéd esett ki.*
 * A tükröt ezért a `sajatCimekKiszurese` kapja külön, cím+port párként.
 */
async function sajatOsszesCim() {
  const halozat = (await import('node:os')).networkInterfaces();
  const cimek = [];
  for (const lista of Object.values(halozat)) {
    for (const cim of lista ?? []) cimek.push(cim.address);
  }
  return cimek;
}

/**
 * A cserén kapott címeket felvesszük a listánkra — de sosem írjuk felül a sajátunkat.
 *
 * ⚠️ ÉS ÖNMAGUNKAT SEM VESSZÜK FEL. A társak MINKET is hirdetnek egymásnak — ez így
 * helyes, sőt ez a terjedő címjegyzék lényege (D36–D39) —, de a HÍVÁSI listára a saját
 * címünk nem való: a készülék önmagát hívogatná minden körben.
 *
 * ⭐ KÉT KÜLÖN DOLOG, ami eddig egy fájlban élt: „kit hívjak" (ez a lista) és „kiről
 * meséljek" (a hirdetés). A sajátunkat TOVÁBBRA IS elmondjuk másoknak — csak nem hívjuk.
 *
 * ⭐⭐ ÉS MEGMONDJA, MIT SZŰRT KI — HÁROM SZÁM, NEM EGY (2026-09-22). A kapott címek
 * háromfelé mennek, és a három **különböző dolgot jelent**: ÚJ társ · **már ismerős** ·
 * ⛔ **a SAJÁT címünk**. ⚠️ A `felfedez` korábban a második kettőt egybemosta, és
 * mindkettőre azt írta, hogy *„már ismerős volt"* — a terepen (39. mérés) ez tíz percnyi
 * rossz diagnózist okozott. *A réteg mindig is megmondta (`kihagyott`); a hívó dobta el.*
 *
 * ⛔⛔ ÉS A TÜKÖR CÍM+PORT PÁRKÉNT SZŰR (2026-09-22, Csaba döntése — a „B" út). Korábban
 * a tükör-címet beolvasztottuk a gép saját címei közé, és ott a port nem számított — így
 * **minden velünk egy NAT-on lévő társ kiesett**: a testvér-telefon (D22) és CGNAT alatt
 * egy vadidegen társ is, akinek a helyi felfedezés nem tartalék útja. *A NAT mögött a
 * címen osztozunk; csak a port mondja meg, ki kicsoda.*
 *
 * @param {Object} tarolo
 * @param {Array} kapott
 * @param {{cim: string, port: number}} [sajat] - aminek a másik LÁT minket (a tükör)
 * @returns {Promise<{hozzajott: number, ismeros: number, mienk: number}>}
 */
async function kapottCimekBeolvasztasa(tarolo, kapott, sajat = null) {
  if (!kapott?.length) return { hozzajott: 0, ismeros: 0, mienk: 0 };
  const { cimek: idegenek, kihagyott } =
    sajatCimekKiszurese(kapott, await sajatOsszesCim(), sajat);

  // ⭐⭐ AZ ŐR A RÉTEGBEN (2026-09-21, kiterjesztve a társ-listára 2026-09-22): a
  // beolvas → módosít → kiír egyetlen oszthatatlan lépés, különben két egyidejű tanulás
  // közül az egyik némán elvész.
  let hozzajott = 0;
  await tarolo.modosit((lista) => {
    const elotte = lista.length;
    let uj = lista;
    for (const c of idegenek) {
      try { uj = tarsHozzaadasa(uj, { hoszt: c.hoszt, port: c.port }); } catch { /* rossz cím: kihagyjuk */ }
    }
    hozzajott = uj.length - elotte;
    return uj;
  });
  return { hozzajott, ismeros: idegenek.length - hozzajott, mienk: kihagyott };
}

// ===================================
// ⭐⭐⭐ A RÉSEN VÉGZETT MUNKA — EGY GÉPEZET, MINDEN ÚTNAK (D69/2, 2026-09-26)
// ===================================
//
// ⛔ MIÉRT KÖZÖS: 2026-09-26-ig a résen végzett munka az őrjárat belsejében élt (`resMunka`),
// a `figyel` és a kézi `csere` pedig TCP-n dolgozott, saját tanulási ágakkal. A D69/2 óta
// nincs TCP a készülékek között — tehát MINDEN út a kapun megy, és mind ugyanazt a munkát
// kell elvégezze: csere, kötés, tanulás (saját cím · UDP-címek · DHT-gépek · fájl-tanulság),
// fájl-randevú. *Egy problémára egy gépezet — a három ág eddig háromszor tanulta ugyanazt,
// és a napló kilencszer felsorolja, mi lesz az ilyenből.*

/**
 * A munka állapota: amit a résen végzett munka olvas, és amit a hívó (az őrjárat köre)
 * közben frissít. *Egy doboz, nem változók szétszórva — így a munka bármikor futhat.*
 *
 * @param {Object} beallitas
 * @param {number} [beallitas.udpElevules] - meddig friss egy UDP-cím (az őrjárat az ablakát adja)
 * @returns {Promise<Object>}
 */
async function resAllapotKeszites({ udpElevules = UDP_CIM_ELEVULES } = {}) {
  const udpTarolo = udpCimTarolo();
  const sajatTablaKulcsTeljes = await tablaKulcsBiztositasa();
  return {
    udpTarolo, udpElevules,
    kotesTar: kotesTaram(),
    sajatTablaKulcsTeljes,
    sajatTablaKulcs: nyilvanosResz(sajatTablaKulcsTeljes),
    frissUdp: await frissUdpCimek(udpTarolo, udpElevules),
    hirdetendoDhtGepek: gepekHirdetese(await dhtIsmertek()),
    // ⭐ A SAJÁT KÜLSŐ UDP-CÍMÜNK, ahogy legutóbb mértük — az őrjárat tölti ki.
    sajatKulsoUdp: null,
    // ⭐ A kör fájl-része (körönként egyszer állítjuk össze); `null` = a munka maga számolja.
    korFajlok: null,
    // ⚠️ ÁLLANDÓ-E A KAPU PORTJA? Ha a kézi parancs a rendszer adta portra szorult (mert az
    // alap-portot egy futó őrjárat fogja), a társtól tanult saját címünk ÁLÉ: azt a portot a
    // parancs végén elengedjük. Ilyenkor nem jegyezzük fel — különben halott címet terjesztene.
    allando: true,
    // ⭐ D97/2: a raj a körben — a változott szeletek és a forgatás (memória; az őrjárat életében).
    rajKor: rajKorAllapot()
  };
}

/**
 * ⭐ D97/2: a kör raj-céljai — a szigorú (b) alatt (a „mindent” módban nem kell: ott minden társsal mindent egyeztetek).
 * Előbb a saját új eseményeim szeleteit is a változottak közé veszem (a láncom vége óta), aztán a `rajKor.js` dönt.
 * @returns {Promise<Array<{hoszt: string, port: number, alairo: string|null}>>}
 */
async function rajKorCeljaim(res) {
  const kf = await ketFokAllapota();
  const reszvetel = await reszvetelHalmazom(kf);
  if (!reszvetel) return [];
  const lanc = (await sajatLancEsemenyei(tar, KESZULEK)).filter((e) => esemenyKoinoja(e) === KOINO);
  const utolso = lanc.length ? lanc[lanc.length - 1].sorszam : 0;
  if (res.rajKor.sajatUtolso !== null && utolso > res.rajKor.sajatUtolso) {
    valtozottFeljegyzese(res.rajKor, lanc.filter((e) => e.sorszam > res.rajKor.sajatUtolso).map((e) => szelet(e))
      .filter((k) => reszvetel.has(k)));
  }
  res.rajKor.sajatUtolso = utolso;
  const sajatAlairo = res.sajatTablaKulcs?.alairo ?? null;
  // ⭐ D107 L2 (③c): a kereső-régióim is a raj kör szeletei közé (a forgatás és a változott régió tartói).
  const szeletek = new Set([...reszvetel, ...(await keresoRegioim()).regiok.map((r) => r.kulcs)]);
  return rajKorCeljai(res.rajKor, { szeletek, jegyzek: await szeletJegyzekTarolo().olvas(),
    kizart: (c) => !!sajatAlairo && c.alairo === sajatAlairo });
}

/**
 * A résen végzett munka — ezt kapja az állandó UDP-kapu (`udpKapuNyitasa`), bármelyik út nyitja.
 *
 * @param {Object} allapot - a `resAllapotKeszites` doboza
 * @returns {(halo: Object, tars: {cim: string, port: number}) => Promise<Object>}
 */
/**
 * ⭐⭐ AZ ÉSZLELÉS ÉS A BEJELENTÉS (D82 sorrend ①) — a most beérkezett események körül: amit a nálunk
 * lévő eseményekből be lehet bizonyítani, azt bejelentjük a vádolt azonosság-szeletébe (ismétlés
 * nélkül). A csere, a kézi út (`behoz`) és az `ellenoriz` parancs közös útja.
 * ⚠️ A hibája nem dönti el a kört: az észlelés kényelem, nem előfeltétel (a kézi `ellenoriz` pótolja).
 *
 * @param {Array<string>} azonositok
 * @returns {Promise<{leletek: number, bejelentve: number, marVolt: number, nincsHorgony: number}>}
 */
async function eszlelesEsBejelentes(azonositok) {
  try {
    const esemenyek = [];
    for (const a of azonositok ?? []) {
      const e = await tar.esemeny(a);
      if (e) esemenyek.push(e);
    }
    const leletek = await ellentmondasokKeresese(tar, KOINO, esemenyek);
    if (!leletek.length) return { leletek: 0, bejelentve: 0, marVolt: 0, nincsHorgony: 0 };
    const b = await ellentmondasokBejelentese(kornyezet, leletek);
    if (b.bejelentve) {
      kiir(SZIN.nem + '  ⚠ ' + b.bejelentve + ' bizonyított ellentmondást jelentettem be (D80/D82)' + SZIN.vege
        + SZIN.halvany + (b.nincsHorgony ? ' · ' + b.nincsHorgony + ' vádoltnak nincs nálunk horgonya' : '') + SZIN.vege);
    }
    return { leletek: leletek.length, ...b };
  } catch (hiba) {
    console.warn('eszlelesEsBejelentes - nem sikerült (a kör megy tovább)', { hiba: hiba.message });
    return { leletek: 0, bejelentve: 0, marVolt: 0, nincsHorgony: 0 };
  }
}

// ===================================
// ⭐⭐ D98/2–4: A LÁNC-ELLENŐRZÉS A CSERÉBEN (az A hátralévői)
// ===================================
//
// A szigorú (b) alatt egy szerző teljes láncát csak ő tartja: a csere végén a társ láncáról (és a most kapott események
// szerzőiéről) kérdezünk (`lancEllenorzes.js`), és ha a válaszból bizonyíték lesz (elágazás, negatív levél), bejelentjük
// a vádolt azonosság-szeletébe — ugyanazon az úton, mint az észlelő leleteit. A hallgatás nem vád: függőben marad.

/**
 * ⭐ A ház (D100): a tartott (vállalt) szeleteim — vagy null, ha „mindent” módban minden szeletet tartok. A lap ezzel
 * számolja a D14-et és a hierarchikus pakli forrás-jelöléseit (`pakli.js`).
 */
async function tartottSzeleteim() {
  try {
    if ((await kiszolgalasBeallitas()).mindent) return null;
    const v = (await ketFokAllapota()).vallalas;
    // ⭐⭐ D129 (③): a kézikönyv-bejegyzések pontjai a koinon darabjában ismertek — a pakli ne mutasson „?”-et rajtuk. ⭐⭐ D130 (③e):
    // csak a darabomba esőkön (`kezikonyvBejegyzeseim`); a többi nem tartott (a közösség módosítása kérésre jön — KO9 (A))
    return new Set([...v.szeletek, ...(await kezikonyvBejegyzeseim())]);
  } catch {
    return null;
  }
}

/**
 * ⭐⭐ D92/1: EGY FÜGGŐ KÉRELEM FELVÉTELE — a `kerelem` parancs (cím nélkül) és a felület (D100, H1) közös útja: a célok a
 * G tartói (a raj, készülék-azonosítóval; ha `dht`, a DHT hirdetői is) és az induló címek; a kopogtató témák (a készüléké, a
 * szeleté vagy a gyökér darabjaié). ⛔ Önmagunkat nem kérdezzük. ⭐ A felület `dht: false`-szal hívja: a DHT-n keresni és
 * jelentkezni az őrjárat címjegyzék-köre úgyis megteszi (új függőnél azonnal) — egy lapletöltés ne kerüljön KB-okba.
 * @param {{fajta: string, kulcs: string, n?: number, m?: boolean, utan?: {p: number, az: string}}} k
 * ⭐ D121 MH6 (A): `kopogtatok` — további kopogtató témák (a meghívó készüléke: `{ fajta: 'keszulek', kulcs: <tábla-aláíró> }`).
 * @param {{cimek?: Array<Object>, dht?: boolean, kopogtatok?: Array<Object>}} [b]
 * @returns {Promise<{r: Object, kopogtatok: Array<Object>, kp: number}>}
 */
async function fuggoKerelemFelvetele(k, { cimek = null, dht = false, kopogtatok: tovabbiKopogtatok = [] } = {}) {
  const induloCelok = [...(cimek ?? tarsakSorrendje(await tarsakTarolo().olvas()).map((c) => ({ hoszt: c.hoszt, port: Number(c.port) })))];
  const celok = [];
  const kopogtatok = [];
  if (k.kulcs !== GYOKER_KULCS) {
    // ⭐ D102 (J4): X tartói közül ELŐRE az, aki X ágából a legtöbbet tartja (a raj-jegyzékből) — az ő legjobb-először
    // válasza hozza a legtöbb szintet. A rang a lista sorrendje (`tarshozIllo` ebből választ).
    const jegyzek = await szeletJegyzekTarolo().olvas();
    const tartoi = szeletCimei(jegyzek, k.kulcs);
    const agban = await agSzeleteiTartonkent(jegyzek, k.kulcs, tartoi);
    tartoi.sort((a, b) => (agban.get(b.alairo) ?? 0) - (agban.get(a.alairo) ?? 0));
    for (const c of tartoi) {
      celok.push({ hoszt: c.hoszt, port: Number(c.port), ...(c.alairo ? { alairo: c.alairo } : {}) });
      if (c.alairo) kopogtatok.push({ fajta: 'keszulek', kulcs: c.alairo });
    }
    // ⭐ D111 (K11): a keresésből jött TARTÓ-TIPP — a felajánló (tulajdonos) készüléke; címe nincs, a saját kopogtató
    // témáján jelentkezünk (a D92 fő útja): a címjegyzék-körében meglát, és felém kopog — a NAT mögött is.
    const sajatTabla = (await tablaKulcsBiztositasa()).alairoNyilvanos;
    for (const a of await tartoTippjei(k.kulcs)) {
      if (a !== sajatTabla && !kopogtatok.some((x) => x.fajta === 'keszulek' && x.kulcs === a)) kopogtatok.push({ fajta: 'keszulek', kulcs: a });
    }
    // ⭐⭐ D130 (④a): egy koinon-darab kérelme a SZÜLŐ-darab témáján is (a sekélyebb tartó az egészet tartja — `koinonKeresoKulcsai`);
    // minden más kulcs a saját témáján.
    const keresoKulcsok = koinonDarabBol(k.kulcs) ? koinonKeresoKulcsai(k.kulcs) : [k.kulcs];
    for (const kk of keresoKulcsok) kopogtatok.push({ fajta: 'szelet', kulcs: kk });
    if (dht) {
      for (const kk of keresoKulcsok) {
        try {
          for (const t of await cimjegyzekKeresese(temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', kk, n)))) {
            if (!celok.some((x) => x.hoszt === t.cim && Number(x.port) === Number(t.port))) celok.push({ hoszt: t.cim, port: t.port });
          }
        } catch { /* a DHT segédeszköz */ }
      }
    }
  } else {
    // A gyökér: a darab a saját tudásomból (egy friss készüléknél 0), és a szomszédos mélységek (D91/3).
    const m = (await gyokerMelysegem()).melyseg;
    const darabok = [[m, 0], ...(m > 0 ? [[m - 1, 0]] : []), ...(m < GYOKER_MAX_MELYSEG ? [[m + 1, 0], [m + 1, 1]] : [])];
    for (const [mm, dd] of darabok) {
      kopogtatok.push({ fajta: 'gyoker', kulcs: mm + ':' + dd });
      if (dht) {
        try {
          for (const t of await cimjegyzekKeresese(temaValtozatai((n) => gyokerDarabTemaja(KOINO, mm, dd, n)))) {
            celok.push({ hoszt: t.cim, port: t.port });
          }
        } catch { /* a DHT segédeszköz */ }
      }
    }
  }
  // ⭐ A ⑦ terepi próba lelete: a KÖTÉSEIM (a rendszeres társaim, a MOSTANI címükkel és a tábla-aláírójukkal) a raj tartói után
  // — az induló cím a felvétel pillanatában áll, és nem követi a társ címváltását; a kötés igen (és a továbbadás is rajta megy).
  try {
    for (const kk of kotesLista(await kotesTaram().olvas())) {
      const c = kotesCimei(kk)[0];
      if (c && !celok.some((x) => x.hoszt === c.hoszt && Number(x.port) === Number(c.port))) {
        celok.push({ hoszt: c.hoszt, port: Number(c.port), alairo: kk.alairo });
      }
    }
  } catch { /* a kötés-jegyzék segédeszköz */ }
  // Az induló címek a raj tartói UTÁN (a raj tartója biztosan tartja X-et; az induló cím nem feltétlenül).
  celok.push(...induloCelok.filter((c) => !celok.some((x) => x.hoszt === c.hoszt && Number(x.port) === Number(c.port))));
  for (const t of tovabbiKopogtatok) {
    if (t && typeof t.fajta === 'string' && typeof t.kulcs === 'string'
      && !kopogtatok.some((x) => x.fajta === t.fajta && x.kulcs === t.kulcs)) kopogtatok.unshift({ fajta: t.fajta, kulcs: t.kulcs });
  }
  // ⛔ ÖNMAGUNKAT NEM KÉRDEZZÜK: a saját gyökér-darabunkat mi is hirdetjük, a DHT a mi címünket is visszaadja
  // (a gép címe + a futó kapu portja — a 42. mérés tanulsága: a készülék önmagát hívogatta).
  const sajatGep = await sajatOsszesCim();
  const kp = await kapuPortja();
  const idegenCelok = celok.filter((c) => !(sajatCimE(c.hoszt, sajatGep) && Number(c.port) === kp));
  const r = kerelemFelvetele(await kerelmekOlvasasa(), { fajta: k.fajta, kulcs: k.kulcs, n: k.n ?? 20, m: k.m === true,
    ...(k.utan ? { utan: k.utan } : {}), hatter: k.hatter === true, celok: idegenCelok, kopogtatok,
    ...(Number.isFinite(k.meddig) ? { meddig: k.meddig } : {}) }, Date.now(), randomUUID());
  await kerelmekIrasa(r.nyilvantartas);
  return { r, kopogtatok, kp };
}

/**
 * ⭐ D102 (J4): X tartói közül ki mennyit tart X ÁGÁBÓL — a raj-jegyzék szerint, az ág ismert szeletein (X és a helyben
 * ismert leszármazottai, legfeljebb `AG_SZAMLALAS_KORLAT` — a 9. szabály: a terhe korlátos).
 * @returns {Promise<Map<string, number>>} tábla-aláíró → hány ág-szeletnél tartóként jegyezve
 */
const AG_SZAMLALAS_KORLAT = 500;
async function agSzeleteiTartonkent(jegyzek, kulcs, tartoi) {
  const ki = new Map();
  const keresett = new Set(tartoi.map((c) => c.alairo).filter(Boolean));
  if (!keresett.size) return ki;
  let entitasok;
  try { entitasok = (await kepetKeszit()).allapot.entitasok; } catch { return ki; }
  const gyerekek = new Map();
  for (const e of entitasok.values()) {
    if (!e.szulo) continue;
    if (!gyerekek.has(e.szulo)) gyerekek.set(e.szulo, []);
    gyerekek.get(e.szulo).push(e.azonosito);
  }
  const sor = [kulcs];
  const latott = new Set(sor);
  for (let i = 0; i < sor.length && i < AG_SZAMLALAS_KORLAT; i++) {
    for (const c of szeletCimei(jegyzek, sor[i])) if (c.alairo && keresett.has(c.alairo)) ki.set(c.alairo, (ki.get(c.alairo) ?? 0) + 1);
    for (const g of gyerekek.get(sor[i]) ?? []) if (!latott.has(g)) { latott.add(g); sor.push(g); }
  }
  return ki;
}

/**
 * ⭐⭐ A HÁZ (D100, H1): a lap hiányzó részeinek elkérése — legfeljebb `LAP_KERES_KORLAT` függő kérelem egy lekéréskor (a
 * függők jegyzéke korlátos — 16 —, egy lap ne töltse meg), az őrjárat hozza. Visszaadja, hány függ még ezekből (a lap
 * addig „betöltés…”-t mutat, és újrakérdez).
 * @param {Array<{fajta: string, kulcs: string, d?: number}>} hianyzik - a `pakliHierarchia` listája
 */
// ⭐ D102: 16 (a bejáró előre kér — a 74. mérés; a függők korlátja 64).
const LAP_KERES_KORLAT = 16;

/**
 * ⭐ D101: a lapos pakli megjegyzése — a lista határa (M2) és az ág-szűrés tudás-határa (D19); a lap az állapot-sorba írja.
 * @param {{nemEldontheto: number}} oldal - a `pakliOldal` válasza
 * @param {{fuggo: number, celos: number}} keres - a `lapHianyzoinakElkerese` válasza
 * @param {boolean} szigoru - a szigorú (b) alatt („alap” kiszolgálás) — a lista ilyenkor a koino töredéke
 * @returns {string|null}
 */
/**
 * ⭐ D101 ③: a Struktúra megjegyzése — mire épül a fa (a készüléken ismert rész, a keret), meddig biztos a sorrend, és
 * mit kértem el (D19, M2). A lap a folyamatjelző és a súgó alá írja (`koinoModalok.js`).
 */
/**
 * ⭐ D101 ④: a Síkidom megjegyzése — EGY mondat a nézet egészéről (nem síkidomonként: a lap a vászon tetejére írja). A
 * gyerekek válaszán: mire épül a nézet, és ha kérés úton van a hiányzóért, hogy magától megjelenik; az ős-lánc válaszán:
 * ha egy felmenő nincs meg (D19, M2).
 */
function sikidomMegjegyzes(r, allas) {
  if (Array.isArray(r.oslanc)) {
    return r.oslanc.length && !r.teljesLanc
      ? 'A felmenői közül nem ismerek mindet — elkértem; addig a legfelső ismert felmenőtől látszik.' : null;
  }
  if (r.mindentTart && allas.fuggo === 0) return null;
  return 'A síkidom a készülékeden ismert részből épül' + (allas.fuggo > 0
    ? ' — ' + allas.fuggo + ' kérés úton van a hiányzó ágakért; ' + (allas.celos > 0
      ? 'ami megjön, magától megjelenik.' : 'a tartóikat keresem.')
    : '.');
}

/**
 * ⭐ D101 ⑤: a Keresés megjegyzése — hol kerestem (a készüléken ismert entitások címében); ⭐ a kereső-réteg ⑦: a hálózati
 * keresés állása (`h` — fut, kész: hány tartót kérdeztem, hány felelt, hány találat jött) és a NAT mögötti tartókhoz függő
 * kérelemként ment kérdés (`fa` — `keresesFuggoAllasa`; és hogy az őrjárat fut-e, ami viszi); ág-szűrésnél, hánynál nem
 * tudom eldönteni, hogy az ágban van-e (D19, M2). Üres kérdésre nincs mit mondani.
 */
function keresesMegjegyzes(r, keres, h = null, fa = null, orjaratFut = true) {
  if (r.ismert === 0 && !r.talalatok.length && r.nemEldontheto === 0 && !h) return null;
  const reszek = ['A keresés a készülékeden ismert ' + r.ismert + ' entitás címében keresett' + (h ? '' : '.')];
  // ⭐ A kereső-réteg ⑦: a hálózati keresés állása (a háttérben fut; a találatai az átmeneti tárba, onnan a helyi listába).
  if (h?.fut) reszek[0] += ' — és a hálózaton is keresem (a kereső-réteg)…';
  else if (h?.kesz) {
    const e = h.eredmeny;
    if (h.hiba || !e) reszek[0] += '; a hálózati keresés most nem sikerült' + (h.hiba ? ': ' + h.hiba : '') + '.';
    else if (!e.kerdezett) reszek[0] += '; a hálózaton most nem találtam a kérdéshez tartót (a régió tartói nem hirdetnek).';
    else if (!e.valaszolt) reszek[0] += '; a hálózaton ' + e.kerdezett + ' tartót kérdeztem, egy sem válaszolt (NAT mögött lehetnek).';
    else {
      reszek[0] += '; a hálózatról ' + e.talalatok.length + ' találat jött (a kereső-réteg, ' + e.valaszolt + ' tartótól'
        + (e.minta ? '; a szó nagyon gyakori — a válasz minta' : '') + ').';
      if (e.tagsagNelkul) reszek.push(e.tagsagNelkul + ' hálózati találatot kihagytam: a szerzők tagsága nem ellenőrizhető.');
    }
    // ⭐ ⑦b: a NAT mögötti tartókhoz a kérdés függő kérelemként ment (az őrjárat viszi tovább).
    if (fa?.megjott) reszek.push('Az őrjárat a NAT mögötti tartóktól ' + fa.talalat + ' találatot hozott.');
    if (fa?.fuggo) {
      reszek.push(orjaratFut
        ? 'A kérdést az őrjárat viszi tovább a NAT mögötti tartókhoz (' + fa.fuggo + ' hely) — a válasz percek múlva is jöhet; ez az ablak addig figyel.'
        : 'A kérdés a NAT mögötti tartókhoz függő kérelemként vár (' + fa.fuggo + ' hely) — de az őrjárat nem fut, így most nem megy tovább.');
    }
  }
  if (r.nemEldontheto > 0) {
    reszek.push(r.nemEldontheto + ' találatról nem tudom eldönteni, ebben az ágban van-e (egy felmenője nincs meg)'
      + (keres.fuggo > 0 ? ' — elkértem.' : '.'));
  }
  return reszek.join(' ');
}

// ===================================
// ⭐⭐ D101 ⑥: A POSTAFIÓK — a készüléken, két pillanatkép különbségéből (`ertesites.js`)
// ===================================
//
// A felület ÉS az őrjárat számol (D103 óta — hogy zárt lapnál is jöjjön a készülék értesítése): a felület a postafiók
// kérdésére mindig, a kártyák számlálójához legfeljebb fél percenként; az őrjárat percenként legfeljebb egyszer. ⛔ A
// műveletek egy folyamaton belül SORBAN mennek (`postafiokSor`), a folyamatok közt egy ZÁR alatt (`ertesitesTarolo` `zar`):
// egy olvasott-jelölés különben elveszhetne egy közben futó (másik folyamatbeli) számolás írása alatt.

/** A kártyák számlálója legfeljebb ennyi időnként számol újra (a postafiók kérdése mindig). */
const POSTAFIOK_SZAMLALO_SZUNET = 30 * 1000;
/** ⭐ D103: az őrjárat legfeljebb ennyi időnként számolja a postafiókot (a készülék értesítéséhez). */
const POSTAFIOK_ORJARAT_SZUNET = 60 * 1000;
let postafiokSor = Promise.resolve();

/** Egy postafiók-művelet a sor végére és a koino zárja alá (a hibája nem akasztja meg a többit). */
function postafiokMuvelet(koino, fn) {
  const fut = postafiokSor.then(() => ertesitesTarolo(koino).zar(fn), () => ertesitesTarolo(koino).zar(fn));
  postafiokSor = fut.catch(() => {});
  return fut;
}

/**
 * ⭐ A postafiók frissítése: a mostani pillanatkép az előzőhöz képest (az első az alapvonal — semmit nem jelez), az új
 * tételek a postafiók elejére. ⭐ D103: és a készülék értesítése a globális beállítás szerint (`keszulekErtesitesei` — mit
 * kell jelezni; a kiküldés a zár UTÁN megy, a hibája feljegyezve). Visszaadja a postafiókot és a kép entitásait.
 * @param {Object} k - { tar, koino, nezet, bemondasok, szerzo, szunet }
 */
async function postafiokFrissitese({ tar: t, koino, nezet, bemondasok: b, szerzo: en, szunet = 0 }) {
  const ki = await postafiokMuvelet(koino, async () => {
    const tarolo = ertesitesTarolo(koino);
    const pf = postafiokAlakja(await tarolo.postafiokOlvas());
    const most = Date.now();
    if (szunet > 0 && pf.kep && most - (pf.frissitve ?? 0) < szunet) return { pf, entitasok: null, uzenetek: [] };
    const beallitasok = beallitasokAlakja(await tarolo.beallitasOlvas());
    const { kep, entitasok } = await ertesitesiKep(t, koino, { szerzo: en, nezet, bemondasok: b, most });
    const ujak = ertesitesekSzamitasa(pf.kep, kep, { beallitasok, entitasok, en, most });
    const uj = postafiokBovitese(pf, ujak, kep, most);
    const k = keszulekErtesitesei(ujak, beallitasok.globalis, uj.kezbesites, most, (az) => entitasok.get(az)?.cim ?? null);
    uj.kezbesites = k.kezbesites;
    await tarolo.postafiokIr(uj);
    return { pf: uj, entitasok, uzenetek: k.uzenetek };
  });
  if (ki.uzenetek?.length) {
    const r = await keszulekErtesitese(ki.uzenetek);
    ki.kuldve = r.kuldve;
    if ((r.hiba ?? null) !== (ki.pf.kezbesites?.hiba ?? null)) {
      await postafiokModositasa(koino, (pf) => { pf.kezbesites = { ...pf.kezbesites, hiba: r.hiba }; });
      ki.pf.kezbesites = { ...ki.pf.kezbesites, hiba: r.hiba };
    }
  }
  return ki;
}

/** Egy olvasott-jelölés vagy törlés a postafiókban (sorban és zár alatt). @returns {Promise<any>} a `fn` eredménye */
async function postafiokModositasa(koino, fn) {
  return postafiokMuvelet(koino, async () => {
    const tarolo = ertesitesTarolo(koino);
    const pf = postafiokAlakja(await tarolo.postafiokOlvas());
    const eredmeny = fn(pf);
    await tarolo.postafiokIr(pf);
    return eredmeny;
  });
}

/** ⭐ D103: az őrjárat köre — a postafiók és a készülék értesítése (percenként legfeljebb egyszer). */
let orjaratNezete = null;

// ===================================
// ⭐⭐ D112 ③: A FELDERÍTÉS — a háttérben futó, rögzített Struktúra (D108/1)
// ===================================
//
// Egy felderítés egy ág egyszeri pillanatképe: az ág legjobb K csomópontja (a Struktúra sorrendje, legfeljebb d szint
// mélyen — `pakli.js` `felderitesAllasa`), az átmeneti tárba, RÖGZÍTVE (`atmenetiTar.js` `rogzites` — a böngészés nem söpri
// ki, a bemondott össz-pontjai is megmaradnak: `korlatosBemondasok`). Az őrjárat körönként lép (`felderitesKor`): a látható
// csomópontok szeleteit rögzíti, a hiányzót függő kérelemként elkéri — HÁTTÉR-kérésként (F6: egy társnál a lap kérései
// előbb mennek), körönként legfeljebb a beállított számot, és csak ha a függő kérelmek közt van hely a lapnak is
// (`FELDERITES_FUGGO_HATAR`). Kész, ha a sorrend az első K-ig biztos; megáll a beállított méretnél; 30 nap után a
// rögzítése feloldódik. A jegyzék helyi (`<koino>/felderitesek.json`).
const FELDERITES_FUGGO_HATAR = 48;
/** ⭐ Egy függő kérelem ugyanannál a társnál legfeljebb ennyi időnként próbálkozik újra (a próbák: `KOINO_KERELEM_UJRAPROBA` ms). */
const KERELEM_UJRAPROBA = kornyezetSzam('KOINO_KERELEM_UJRAPROBA', 2 * 60 * 1000);
const felderitesFajl = () => join(alapHely(), KOINO, 'felderitesek.json');
async function felderitesJegyzekOlvasasa() {
  try { return felderitesJegyzekAlakja(JSON.parse(await readFile(felderitesFajl(), 'utf8'))); } catch { return uresFelderitesJegyzek(); }
}
async function felderitesJegyzekIrasa(j) {
  await mkdir(dirname(felderitesFajl()), { recursive: true });
  const ideiglenes = felderitesFajl() + '.' + process.pid + '.uj';
  await writeFile(ideiglenes, JSON.stringify(felderitesJegyzekAlakja(j)), 'utf8');
  await rename(ideiglenes, felderitesFajl());
}

/**
 * ⭐ A felderítés köre (az őrjárat minden körében, és a `felderites` parancs indításkor): az elévültek feloldása, és minden
 * futó felderítés egy lépése. @returns {Promise<{fut: number, kert: number, lezart: string[]}>}
 */
async function felderitesKor() {
  let j = await felderitesJegyzekOlvasasa();
  const most = Date.now();
  let valtozott = false;
  for (const az of elevultFelderitesek(j, most)) {
    await atmeneti.rogzitesFeloldasa(az);
    j = felderitesTorlese(j, az);
    valtozott = true;
  }
  const futok = j.felderitesek.filter((f) => f.allapot === 'fut');
  if (!futok.length) {
    if (valtozott) await felderitesJegyzekIrasa(j);
    return { fut: 0, kert: 0, lezart: [] };
  }
  await atmeneti.frissit();
  orjaratNezete ??= ujPakliNezet({ osszegzesek: ellenorzottOsszegzesek, tartott: tartottSzeleteim });
  let hely = Math.max(0, FELDERITES_FUGGO_HATAR - ((await kerelmekOlvasasa())?.fuggo?.length ?? 0));
  let kert = 0;
  const lezart = [];
  for (const f of futok) {
    const a = await felderitesAllasa(ketTarNezet(tar, atmeneti), KOINO, { agazat: f.ag === GYOKER_AG ? null : f.ag, keret: f.k,
      maxMelyseg: f.melyseg, nezet: orjaratNezete, bemondasok: await bemondasok(), fejlecTudas: await fejlecTudas() });
    // A rögzítés: a látható csomópontok szeletei (és maga az ág, ha az átmenetiben van) — ami még nincs meg, azt a
    // következő kör rögzíti, amikor megjött.
    await atmeneti.rogzites([...a.latszik, ...(f.ag !== GYOKER_AG ? [f.ag] : [])], f.az);
    let bajt = atmeneti.rogzitesAllasa(f.az).bajt;
    // ⭐ D112 ④: A TÖRZS-FÁZIS — a látható csomópontok szöveg-darabja és fájljai (csak a vállaló adja — D84/1); ami megvan,
    // a felderítés méretébe számít (és a fájl-tár takarítása védettnek látja — a rögzítés miatt).
    // ⚠️ A törzs állását a fejléc-fázisban is számoljuk (ha a törzs kell): amikor a fejlécek elkészülnek, a törzs-kérések UGYANABBAN
    // a körben indulnak — különben a következő kör cseréje (a randevú) előbb hozná, és a felderítés egy kört várna (mérve).
    let torzsHianyzik = null;
    const torzsKerendo = [];
    if (f.torzs) {
      const blob = fajlBlobTarolo(KOINO);
      const meretek = new Map((await blob.allapot()).map((x) => [x.lenyomat, x.meret]));
      for (const az of a.latszik) {
        const e = a.entitasok.get(az);
        if (!e) continue;
        let hianyzik = false;
        for (const l of await torzsLenyomatai(e, (x) => blob.olvas(x), kodOlvasoKeszites(blob))) {
          if (meretek.has(l)) bajt += meretek.get(l); else hianyzik = true;
        }
        if (hianyzik) torzsKerendo.push({ fajta: 'torzs', kulcs: az });
      }
      torzsHianyzik = torzsKerendo.length;
    }
    const { f: uj, kerj } = felderitesLepese(f, { ismert: a.ismert, latszik: a.latszik.length, biztos: a.biztos,
      hianyzik: a.hianyzik.length, agIsmert: a.agIsmert, bajt, torzsHianyzik, agOsszes: a.agOsszes,
      agOsszesLegalabb: a.agOsszesLegalabb }, most);
    const db = Math.min(kerj, hely);
    // ⚠️ Ha az ág gyökere még nem ismert, a bejáró csak a GYEREKEIT kéri (a fejléc-kérdés X alatt felel) — magát az ágat a
    // szelete hozza (különben a felderítés soha nem lenne kész).
    const kerendok = uj.fazis === 'torzs' ? torzsKerendo
      : (a.agIsmert ? a.hianyzik : [{ fajta: 'szelet', kulcs: f.ag }, ...a.hianyzik]);
    if (db > 0 && kerendok.length) {
      const r = await lapHianyzoinakElkerese(kerendok, { korlat: db, hatter: true });
      uj.kerelmek += r.kert;
      kert += r.kert;
      hely -= r.kert;
    }
    if (uj.allapot !== 'fut') lezart.push(uj.az);
    j.felderitesek = j.felderitesek.map((x) => (x.az === uj.az ? uj : x));
  }
  await felderitesJegyzekIrasa(j);
  return { fut: futok.length - lezart.length, kert, lezart };
}
async function orjaratErtesitesei() {
  orjaratNezete ??= ujPakliNezet({ osszegzesek: ellenorzottOsszegzesek, tartott: tartottSzeleteim });
  const ki = await postafiokFrissitese({ tar: ketTarNezet(tar, atmeneti), koino: KOINO, nezet: orjaratNezete,
    bemondasok: await bemondasok(), szerzo, szunet: POSTAFIOK_ORJARAT_SZUNET });
  // ⭐⭐ D122: az automatikus meghívás (a csere után is fut — itt az, ami azóta érett meg: a belépése vagy a profilja megjött)
  try {
    const r = await automatikusMeghivas();
    if (r.kuldve) ki.kuldve = (ki.kuldve ?? 0) + r.kuldve;
  } catch (hiba) {
    console.warn('orjaratErtesitesei - az automatikus meghívás nem ment', { ok: hiba.message });
  }
  return ki;
}

/**
 * ⭐⭐ D122: AZ AUTOMATIKUS MEGHÍVÁS és a híre — az igazolt meghívók belépőinek meghívása (`igazoltMeghivasokAlairasa`), a naplósor,
 * és a készülék értesítése (D103, ha a beállítás engedi): „X belépett a meghívóddal”. A csere után és az őrjárat háztartásában.
 * @returns {Promise<{kesz: Array<Object>, kuldve: number}>}
 */
async function automatikusMeghivas(jel = '') {
  const kesz = await igazoltMeghivasokAlairasa();
  let kuldve = 0;
  if (!kesz.length) return { kesz, kuldve };
  for (const m of kesz) {
    kiir(SZIN.jo + '  ✉️ ' + ora() + ' ' + jel + 'meghívtam: ' + m.nev + ' (' + rovidAzonosito(m.horgony)
      + ') — a meghívómmal lépett be' + SZIN.vege);
  }
  try {
    const beallitasok = beallitasokAlakja(await ertesitesTarolo(KOINO).beallitasOlvas());
    if (beallitasok.globalis?.emailErtesites) {
      kuldve = (await keszulekErtesitese([{ cim: 'koino — meghívtam',
        szoveg: kesz.map((m) => m.nev).join(', ') + ' belépett a meghívóddal — tag lett.' }])).kuldve;
    }
  } catch (hiba) {
    console.warn('automatikusMeghivas - az értesítés nem ment', { ok: hiba.message });
  }
  return { kesz, kuldve };
}

/**
 * ⭐ D101 ⑥: a postafiók megjegyzése — hol számolódik, és mit nem tudhat (D19, M3/A). A szigorú (b) alatt csak abból, amit
 * a készülék tart.
 */
function postafiokMegjegyzes(szigoru) {
  return 'A postafiókod a készülékeden számolódik, abból, ami ide megérkezett'
    + (szigoru ? ' — csak ahol tudatpontod van (amit a készüléked tart); egy mélyebb ágról, ahol nincs pontod, nem tudok.' : '.');
}

/** Hány fejléc- és szelet-kérelem vár (és hánynak van célja) — a nézetek megjegyzéséhez. */
async function fuggoKerelmekAllasa() {
  const f = ((await kerelmekOlvasasa())?.fuggo ?? []).filter((x) => x.fajta === 'fejlecek' || x.fajta === 'szelet');
  return { fuggo: f.length, celos: f.filter((x) => (x.celok ?? []).length > 0).length };
}

function strukturaMegjegyzes(d, keres) {
  const elkertem = keres.fuggo > 0 ? (keres.celos > 0 ? ' — elkértem, az őrjárat hozza (nyisd meg újra később).'
    : ' — elkértem, a tartóit keresem.') : '.';
  const reszek = ['A fa a készülékeden ismert részből épül: ' + d.ismert + ' entitás'
    + (d.ismert > d.latszik ? ', ebből a legerősebb ' + d.latszik + ' látszik (keret: ' + d.keret + ')' : '') + '.'];
  if (d.biztos < d.latszik) {
    // ⭐ (Csaba, 2026-10-23: „(B) Az első 200-at”): a Struktúra magától csak az első `kerHatar`-ig kér — ezen túl a felderítést
    // ajánlja (a „+N” jelek mutatják, hol van még).
    const tovabb = Number.isInteger(d.kerHatar) && d.biztos >= d.kerHatar
      ? ' — a Struktúra magától az első ' + d.kerHatar + '-ig kér; a többit egy felderítés hozza el (a kártya menüjéből, vagy a'
        + ' fő menü „Az egész koino felderítése…” pontjából), a „+N” jelek mutatják, hol van még.'
      : elkertem;
    reszek.push((d.biztos > 0 ? 'Az első ' + d.biztos + ' biztos; utána hiányozhat egy-egy ág, amit még nem ismerek'
      : 'Még hiányozhat egy-egy ág, amit nem ismerek') + tovabb);
  } else if (d.hianyzik.some((h) => h.fajta === 'fejlecek')) {
    reszek.push('A fa folytatódhat azzal, amit még nem ismerek' + elkertem);
  }
  if (d.nemEldontheto > 0) {
    reszek.push(d.nemEldontheto + ' entitásról nem tudom eldönteni, ebben az ágban van-e (egy felmenője nincs meg).');
  }
  return reszek.join(' ');
}

function laposMegjegyzes(oldal, keres, szigoru) {
  const reszek = [];
  // ⭐ D102: az ágazati pont szerint csökkenő sor biztos előtagja — utána még hiányozhat, amit nem ismerek.
  const elkertem = keres.fuggo > 0 ? (keres.celos > 0 ? ' — elkértem, az őrjárat hozza.' : ' — elkértem, a tartóit keresem.') : '.';
  if (Number.isInteger(oldal.biztos) && oldal.biztos < oldal.osszes) {
    reszek.push((oldal.biztos > 0 ? 'Az első ' + oldal.biztos + ' biztos sorrendben; utána még hiányozhat, amit nem ismerek'
      : 'A sorrend még nem biztos: bármelyik elé kerülhet, amit még nem ismerek') + elkertem);
  } else if (Number.isInteger(oldal.biztos) && oldal.hianyzik?.some((h) => h.fajta === 'fejlecek')) {
    // ⭐ Amit látok, az biztos sorrendben áll — de a sor folytatódhat azzal, amit még nem ismerek (a bejáró elkérte).
    reszek.push('Amit látsz, az biztos sorrendben áll, de a sor folytatódhat azzal, amit még nem ismerek' + elkertem);
  }
  // ⭐ D101/M2: a lapos rendezés (az időrend, a saját pont, a növekvő irány — és amíg a bejáró nincs meg, az ágazati is)
  // a HELYBEN ismert entitásokból áll. A szigorú (b) alatt ez a koino töredéke — kimondjuk, végleges alakként.
  if (szigoru) reszek.push('A lista a készülékeden ismert entitásokból áll — ami nincs ezen a készüléken, abban nem.');
  if (oldal.nemEldontheto > 0) {
    reszek.push(oldal.nemEldontheto + ' entitásról nem tudom eldönteni, ebben az ágban van-e: egy felmenője nincs meg '
      + 'ezen a készüléken' + (keres.fuggo > 0 ? (keres.celos > 0 ? ' — elkértem, az őrjárat hozza'
        : ' — elkértem, a tartóit keresem') : '') + '.');
  }
  return reszek.length ? reszek.join(' ') : null;
}

/**
 * ⭐ D101: a Tudatpontok modál megjegyzése — a tudás határa (D19), a lap a lista alá írja (`koinoModalok.js`).
 * @param {{data: Array, osszes: number, nemEldontheto: number}} lista - a `sajatHozzarendelesek` válasza
 * @param {{fuggo: number, celos: number}} keres - a `lapHianyzoinakElkerese` válasza
 * @returns {string|null} null, ha nincs mit mondani
 */
function hozzarendelesMegjegyzes(lista, keres) {
  const reszek = [];
  if (lista.nemEldontheto > 0) {
    reszek.push(lista.nemEldontheto + ' hozzárendelésedről még nem tudom eldönteni, ebben az ágban van-e: egy '
      + 'felmenője nincs meg ezen a készüléken'
      + (keres.fuggo > 0 ? (keres.celos > 0 ? ' — elkértem, az őrjárat hozza (nyisd meg újra később)'
        : ' — elkértem, a tartóit keresem') : '') + '.');
  }
  if (lista.osszes > lista.data.length) {
    // ⭐ (2026-10-23) lapozva: a többit a „További” gomb hozza (a lap a lista alá teszi)
    reszek.push('Összesen ' + lista.osszes + ' hozzárendelésed van — a legutóbb rendezettek elöl, egyszerre legfeljebb '
      + HOZZARENDELES_KORLAT + '; a többit a „További” gomb hozza.');
  }
  return reszek.length ? reszek.join(' ') : null;
}
/**
 * ⭐ (Csaba, 2026-11-20) a Részletes adatok megjegyzése — a tudás határa (D19): ha az entitás szeletét nem tartom, amit az ablak
 * mutat, az a készüléken ismert rész — és ha elkértem, ki hozza. A lap az ablak listája alá írja (`koinoModalok.js`).
 * @param {boolean} nemTartom - az entitás szeletét nem tartom (a szigorú (b) alatt)
 * @param {{fuggo: number, celos: number}} keres - a `lapHianyzoinakElkerese` válasza
 * @returns {string|null} null, ha nincs mit mondani (a szeletet tartom)
 */
function reszletekMegjegyzes(nemTartom, keres) {
  if (!nemTartom) return null;
  if (keres.fuggo > 0) {
    return keres.celos > 0
      ? '⏳ Ennek az entitásnak a szeletét nem tartom: a pontjai, a küszöbei és a szavazatai a tartójánál vannak. Elkértem — az '
        + 'őrjárat hozza, és az ablak magától frissül. Addig amit látsz, a készüléken ismert rész.'
      : '🔎 Ennek az entitásnak a szeletét nem tartom, és nem ismerek társat, aki tartaná — elkértem, a tartóit keresem. Amit látsz, '
        + 'a készüléken ismert rész.';
  }
  return 'Ennek az entitásnak a szeletét nem tartom — amit látsz, a tartójától nemrég elkért másolat.';
}

/**
 * ⭐⭐ D130 (③e, KO9 (A)) a kézikönyv-bejegyzés megjegyzése (a buborék alá): ha a bejegyzés nem a koinon-darabomba esik, a közösség
 * módosításait a darab tartói őrzik — amit a buborék mutat, az a program szövege (vagy ami már megjött), és ha elkértem, ki hozza.
 * @param {boolean} nemTartom - a bejegyzés nem a darabomba esik (a szigorú (b) alatt)
 * @param {{fuggo: number, celos: number}} keres - a `lapHianyzoinakElkerese` válasza
 * @returns {string|null} null, ha a darabomba esik (a közösség szövegét magam őrzöm)
 */
function kezikonyvMegjegyzes(nemTartom, keres) {
  if (!nemTartom) return null;
  if (keres.fuggo > 0) {
    return keres.celos > 0
      ? '⏳ Ennek a bejegyzésnek a közösségi módosításait nem a készüléked őrzi (a koinon egy másik darabjában vannak). Elkértem — az '
        + 'őrjárat hozza, és a buborék magától frissül. Addig a program szövegét látod.'
      : '🔎 Ennek a bejegyzésnek a közösségi módosításait nem a készüléked őrzi, és nem ismerek társat, aki tartaná — elkértem, a '
        + 'tartóit keresem. Addig a program szövegét látod.';
  }
  return 'Ennek a bejegyzésnek a közösségi módosításait nem a készüléked őrzi — amit látsz, a tartójától nemrég elkért másolat.';
}

// ⭐ Amit a kérelem nemrég elhozott, azt ennyi ideig nem kérjük újra (a nem tartott ág gyerekeit a lekérdezés soha nem
// tekinti BIZTOSNAK — e nélkül a lap minden lekérésnél újra kérne, és örökké „betöltés”-t mutatna; próba mérte).
const LAP_FRISSESSEG = 10 * 60 * 1000;
async function lapHianyzoinakElkerese(hianyzik, { korlat = LAP_KERES_KORLAT, hatter = false } = {}) {
  const kertek = [];
  const eddig = await kerelmekOlvasasa();
  // ⭐ D102: a folytatás (`utan`) külön kérelem — a nemrég elhozott ELEJE nem tiltja a folytatást.
  const nemregKesz = (fajta, kulcs, utan) => (eddig?.kesz ?? []).some((x) => x.fajta === fajta && x.kulcs === kulcs
    && (x.utan?.az ?? null) === (utan?.az ?? null)
    && String(x.eredmeny).startsWith('megjött') && Date.now() - (x.ido ?? 0) < LAP_FRISSESSEG);
  for (const h of (Array.isArray(hianyzik) ? hianyzik : []).slice(0, korlat)) {
    const kulcs = h.kulcs === '' ? GYOKER_KULCS : h.kulcs;
    if (nemregKesz(h.fajta, kulcs, h.utan)) continue;
    const k = { fajta: h.fajta, kulcs, n: 50, m: h.m === true, ...(h.utan ? { utan: h.utan } : {}), ...(hatter ? { hatter: true } : {}) };
    try { await fuggoKerelemFelvetele(k, { dht: false }); kertek.push(h); }
    catch (hiba) { console.warn('a lap kérelme nem vehető fel', { ok: hiba.message }); }
  }
  const ny = await kerelmekOlvasasa();
  const fuggok = (ny?.fuggo ?? []).filter((x) => kertek.some((h) => x.fajta === h.fajta && x.kulcs === (h.kulcs === '' ? GYOKER_KULCS : h.kulcs)
    && (x.utan?.az ?? null) === (h.utan?.az ?? null)));
  // ⭐ Van-e kitől kérni (egy ismert tartó vagy induló cím)? Ha nincs, a kérelem csak kopogtat (a G témáin) — a lap ezt
  // kimondja, nem ígér „betöltést”, ami egy társ nélküli készüléken soha nem érkezne meg.
  // ⭐ D111: a tartó-tipp (a készülék kopogtató témája) is „kitől” — a tipp készüléke a címjegyzék-körében felém kopog.
  const celos = fuggok.filter((x) => (x.celok ?? []).length > 0 || (x.kopogtatok ?? []).some((k) => k.fajta === 'keszulek')).length;
  return { kert: kertek.length, fuggo: fuggok.length, celos };
}

let lancKiszolgaloPeldany = null;
/** A lánc-kör kiszolgálója (folyamatonként egy — a részfa-gyorsítótára így megmarad). */
function lancKiszolgaloja() {
  lancKiszolgaloPeldany ??= lancKiszolgalo({ tar, koino: KOINO });
  return lancKiszolgaloPeldany;
}

/** A kérdéseim egy cserében: a társ ismert szerzői kulcsa elöl, aztán a most kapott események szerzői. */
async function lancKerdeseim(ujak, tarsAlairo) {
  const tarolo = lancEllenorzesTarolo(KOINO);
  const jeloltek = [];
  // ⭐⭐ D128: a kérdés egy LÁNCRÓL szól (a készülékéről): a társ azonosságának nálam ismert láncai, és a kapott események láncai.
  const ismert = tarsAlairo ? await lancTarsSzerzoje(tarolo, tarsAlairo) : null;
  if (ismert) {
    for (const e of (await azonossagEsemenyei(tar, ismert)).slice(0, 4096)) {
      if (esemenyKoinoja(e) === KOINO && typeof e.keszulek === 'string' && !jeloltek.includes(e.keszulek)) jeloltek.push(e.keszulek);
    }
  }
  for (const az of Array.isArray(ujak) ? ujak.slice(0, 512) : []) {
    const e = await tar.esemeny(az);
    if (typeof e?.keszulek === 'string') jeloltek.push(e.keszulek);
  }
  return lancKerdesek({ tar, koino: KOINO, tarolo, sajat: KESZULEK }, jeloltek);
}

/** A válaszok feldolgozása és a bizonyítékok bejelentése (ismétlés nélkül — `ellentmondasokBejelentese`). */
async function lancValaszokFogadasa(kerdesek, valaszok) {
  const r = await lancValaszokFeldolgozasa({ tar, koino: KOINO, tarolo: lancEllenorzesTarolo(KOINO) }, kerdesek, valaszok);
  if (r.leletek.length) {
    const b = await ellentmondasokBejelentese(kornyezet, r.leletek);
    if (b.bejelentve) {
      kiir(SZIN.nem + '  ⚠ a lánc-ellenőrzés ' + b.bejelentve + ' bizonyított ellentmondást talált és jelentett be (D98, D82/D80)'
        + SZIN.vege + SZIN.halvany + (b.nincsHorgony ? ' · ' + b.nincsHorgony + ' vádoltnak nincs nálunk horgonya' : '') + SZIN.vege);
    }
    return { ...r, ...b };
  }
  return r;
}

// ===================================
// ⭐⭐ D92: A KÉRELEM KISZOLGÁLÁSA ÉS A BEMONDOTT ÖSSZ-PONTOK
// ===================================
//
// A tartó a kapu munkájában szolgálja ki a kérelmet (a `parbeszed` a kívülről kapott kiszolgálót hívja — a vonal
// semmit nem tud a koinoról). A fejlécek a két tárból számolt állapotból jönnek; a részfa-fák egy folyamatonként
// megmaradó karbantartóban élnek (a fa egy változása < 1 ms, a nulláról építés nagy részfánál másodpercek — 62.
// mérés). ⛔ A törzset csak a vállalt szeletre adjuk, és csak azt, ami tényleg megvan (D84/1).

const kerelemKarbantarto = reszfaKarbantarto();

/** A bemondott össz-pontok helye (helyi gyorsítótár, nem esemény, nem terjed). */
function bemondasFajl() {
  return join(alapHely(), KOINO, 'osszpontok.json');
}
const BEMONDAS_KORLAT = kornyezetSzam('KOINO_BEMONDAS_KORLAT', 10000);

/**
 * ⭐ A bemondott össz-pontok a számításnak — a fájlbeliek, és D95/1 óta az összegezve tartott (nagy) szeleteim ellenőrzött
 * gyökere (`osszegzett` jellel: a szelet tartott, de csak összegezve — `osszPont.js`). ⚠️ Ez utóbbi nem kerül a fájlba.
 */
async function bemondasok() {
  const m = await bemondasokFajlbol();
  const t = await osszegzesTarolo(KOINO).olvas();
  for (const [k, x] of Object.entries(t.szeletek)) {
    if (x?.fok === 'osszegzo' && Number.isSafeInteger(x.osszPont) && x.osszPont >= 0) {
      // ⭐ D116: a tárolt gyökér a darabot is hozza (a D116 előtti egy összegű gyökér nem — akkor „nem tudom”).
      const ad = x.gyoker?.o?.length === RESZFA_HOSSZ ? x.gyoker.o[RESZFA_DARAB] : null;
      m.set(k, { osszPont: x.osszPont, ido: x.ellenorizve ?? 0, ellenorzott: true, osszegzett: true,
        ...(Number.isSafeInteger(ad) && ad >= 0 ? { alatta: ad } : {}) });
    }
  }
  return m;
}

/** A bemondott össz-pontok a fájlból: azonosító → { osszPont, ido, ellenorzott }. */
async function bemondasokFajlbol() {
  try {
    const b = JSON.parse(await readFile(bemondasFajl(), 'utf8'));
    return new Map(Object.entries(b && typeof b === 'object' ? b : {})
      .filter(([, x]) => x && Number.isSafeInteger(x.osszPont) && x.osszPont >= 0));
  } catch {
    return new Map();
  }
}

/** Új bemondások beírása (a legrégebbiek esnek ki a korlátnál). */
async function bemondasokBeirasa(ujak) {
  if (!ujak.size) return;
  const m = await bemondasokFajlbol();
  for (const [az, x] of ujak) { m.delete(az); m.set(az, x); }
  await writeFile(bemondasFajl(), JSON.stringify(Object.fromEntries(korlatosBemondasok(m))), 'utf8');
}

/**
 * ⭐ D112 ② (F2): a bemondások és a fejléc-tudás korlátja (`BEMONDAS_KORLAT`, a legrégebbi esik ki) a RÖGZÍTETT
 * (felderített) entitásokét megtartja — különben egy későbbi böngészés a pillanatkép össz-pontjait kiszorítaná, és a kártyái
 * „? pont”-tal maradnának.
 */
function korlatosBemondasok(m) {
  const rogzitettek = atmeneti.rogzitettKulcsok?.() ?? new Set();
  const lista = [...m.entries()].sort((a, b) => (a[1].ido ?? 0) - (b[1].ido ?? 0));
  const rog = lista.filter(([az]) => rogzitettek.has(az));
  const tobbi = lista.filter(([az]) => !rogzitettek.has(az));
  return [...tobbi.slice(Math.max(0, tobbi.length - Math.max(0, BEMONDAS_KORLAT - rog.length))), ...rog];
}

/** Egy esemény a két tárból (a tartósból, aztán az átmenetiből). */
async function esemenyKetTarbol(az) {
  return (await esemenyLekerese(tar, az)) ?? (await atmeneti.esemeny(az)) ?? null;
}

/**
 * ⭐ D92/1: hol figyel a futó kapu (az őrjáraté vagy a postaládáé) — a kopogtató témán EZT a portot jelentjük be, mert
 * a kopogásra a kapu felel, nem a kézi parancs. Helyi feljegyzés; ha nincs (vagy hibás), az alapport.
 */
function kapuFajl() {
  return join(alapHely(), KOINO, 'kapu.json');
}
async function kapuPortjaFeljegyzese(kapuPort) {
  try { await writeFile(kapuFajl(), JSON.stringify({ port: kapuPort, ido: Date.now() }), 'utf8'); } catch { /* nem végzetes */ }
}
/**
 * ⛔ A FELJEGYZETT kapu-port — `null`, ha ennek a koinonak ezen a gépen még nem futott őrjárata (vagy postaládája): akkor nem tudjuk,
 * hol fog figyelni. ⭐ A kézi parancsok CSAK ezzel jelentkeznek a DHT-n (2026-12-01, a D111-próba lelete — Csaba: „Igen, javítsd”):
 * az alapporttal egy SAJÁT kapu nélküli gép a 7373-at hirdette, és ahol azt egy másik adat-mappa őrjárata foglalja (a laptopon a terep),
 * ott a kopogás oda ment. Az őrjárat az első körében (és minden új kopogtatónál — D92/1) úgyis bejelenti a saját portjával.
 * @returns {Promise<number|null>}
 */
async function feljegyzettKapuPort() {
  try {
    const p = JSON.parse(await readFile(kapuFajl(), 'utf8'))?.port;
    return Number.isInteger(p) && p > 0 && p < 65536 ? p : null;
  } catch {
    return null;
  }
}
/** A kapu portja — a feljegyzett, különben az alapport (a saját cím szűréséhez és a meghívó címeihez: ott egy becslés is kell). */
async function kapuPortja() {
  return (await feljegyzettKapuPort()) ?? ALAP_PORT;
}

/**
 * ⭐ AZ ALSÓ SÁV (Csaba, 2026-10-15): a csere állapota a lapnak (`csereAllapot.js`) — az őrjárat köre és az utolsó csere,
 * egy helyi feljegyzésben (`<koino>/csere.json`). Folyamatonként egy tároló (a módosítások sorban mennek).
 */
const csereAllapotTarolok = new Map();
function csereAllapota(koino = KOINO) {
  if (!csereAllapotTarolok.has(koino)) csereAllapotTarolok.set(koino, csereAllapotTarolo(koino, alapHely(), csereAllapotAlakja));
  return csereAllapotTarolok.get(koino);
}

/** A függő kérelmek nyilvántartása (`fuggoKerelmek.js` — helyi, nem esemény). */
function kerelmekFajl() {
  return join(alapHely(), KOINO, 'kerelmek.json');
}
async function kerelmekOlvasasa() {
  try { return nyilvantartasAlakja(JSON.parse(await readFile(kerelmekFajl(), 'utf8'))); } catch { return ujNyilvantartas(); }
}
async function kerelmekIrasa(ny) {
  await writeFile(kerelmekFajl(), JSON.stringify(ny), 'utf8');
}

/**
 * ⭐ A FEJLÉC-VÁLASZ FELDOLGOZÁSA — a parancs és az őrjárat közös útja: az ellenőrzés (`fejlecekEllenorzese`), ami
 * átment, annak létrehozója és a minták pont-eseményei az ÁTMENETI tárba (ugyanazon a kapun — 3. szabály), az
 * össz-pontja a bemondások közé.
 * @returns {Promise<{e: Object, tetelek: Array, jok: number, bevett: number}>}
 */
async function fejlecValaszFeldolgozasa(r) {
  // ⭐ D102: a folytatás tételeinek szülője egy KORÁBBI oldalon állhat — amit a két tárban már ismerek, oda illesztem.
  let ismertek = new Map();
  try { ismertek = (await kepetKeszit()).allapot.entitasok; } catch { /* a kép nélkül csak a válaszon belül illeszt */ }
  const e = await fejlecekEllenorzese({ valasz: r.valasz, kert: r.kert, mintak: r.mintak, esemenyek: r.esemenyek,
    ismert: (az) => ismertek.has(az) });
  const tetelek = Array.isArray(r.valasz?.lista) ? r.valasz.lista : [];
  const ujBemondasok = new Map();
  const ujTudas = new Map();
  // ⭐ D102: A LEVÁGÁS HATÁRA. Ha a lista kifogyott (`teljes`), a válaszoló tartott csomópontjainak (és a kérdezettnek, ha
  // tartja) minden gyereke benne van; ha nem, a kimaradtak mind az utolsó (rendben lévő) tétel UTÁN jönnének a sorrendben.
  const rendben = tetelek.filter((t) => e.tetelek.get(t.az)?.rendben);
  const utolso = rendben.at(-1);
  const levag = r.valasz?.teljes === true && rendben.length === tetelek.length ? 'teljes'
    : (utolso ? { p: utolso.osszPont, az: utolso.az } : null);
  let bevett = 0, jok = 0;
  for (const t of rendben) {
    const ered = e.tetelek.get(t.az);
    jok++;
    const m = await esemenyMentese(atmeneti, t.letrehozo);
    if (m.mentve && !m.marMegvolt) bevett++;
    // ⭐ D116: az alatta lévők száma is (és ha a tartó maga sem tudta pontosan — `adb`); a darab-minták száma, ha volt.
    ujBemondasok.set(t.az, { osszPont: t.osszPont, ido: Date.now(), ellenorzott: ered.mintazott ? ered.minta.ellenorzott : 0,
      ...(Number.isSafeInteger(ered.ad) ? { alatta: ered.ad, ...(ered.adb ? { alattaBizonytalan: ered.adb } : {}),
        ...(ered.mintazott && ered.minta.darabEllenorzott ? { alattaEllenorzott: ered.minta.darabEllenorzott } : {}) } : {}) });
    // ⭐ J2: a gyerekszám (csak ha a válaszoló tartja), és vele a levágás — ⚠️ a levágás a tétel gyerekeire CSAK mély
    // válaszban igaz (ott a válaszoló a tartott tételek gyerekeit is bejárta); egy szinten csak a kérdezettre.
    if (Number.isSafeInteger(ered.gy)) {
      ujTudas.set(t.az, { gy: ered.gy, ...(levag && r.valasz?.m === true ? { levag } : {}), ido: Date.now() });
    }
  }
  // A kérdezett maga: a gyerekszáma (ha a válaszoló tartja) és a levágás — a folytatás innen tudja, hol tart.
  const kulcs = r.valasz?.kulcs;
  if (typeof kulcs === 'string' && (Number.isSafeInteger(r.valasz?.gy) || levag) && rendben.length === tetelek.length) {
    // ⭐ D116: és a kérdezett alatt lévők száma (a gyökérnél: a koino, amennyit a tartó ismer) — a felderítés „N / összes”-éhez.
    const ad = Number.isSafeInteger(r.valasz.ad) && r.valasz.ad >= 0 ? r.valasz.ad : null;
    ujTudas.set(kulcs, { ...(Number.isSafeInteger(r.valasz.gy) ? { gy: r.valasz.gy } : {}), ...(levag ? { levag } : {}),
      ...(ad !== null ? { ad, ...(Number.isSafeInteger(r.valasz.adb) && r.valasz.adb > 0 ? { adb: r.valasz.adb } : {}) } : {}),
      m: r.valasz.m === true, ido: Date.now() });
  }
  // ⛔ D116: csak a pont-események — a darab-minták gyerekeinek születése BIZONYÍTÉK, nem tudás: ha a tárba kerülne, a gyerek
  // „ismert” lenne pont és fejléc nélkül (a felderítetlen rész kisebbnek látszana, és a bejáró egy csomópontot teljesnek
  // venne, aminek a gyerekei össz-pontját nem ismeri — a D102 biztos előtagja hibásan nőne). A bekötés-próba mérte.
  for (const pe of r.esemenyek) {
    if (pe?.tipus !== 'TudatpontRendezes') continue;
    const m = await esemenyMentese(atmeneti, pe);
    if (m.mentve && !m.marMegvolt) bevett++;
  }
  await bemondasokBeirasa(ujBemondasok);
  await fejlecTudasBeirasa(ujTudas);
  return { e, tetelek, jok, bevett };
}

// ===================================
// ⭐ D102: A FEJLÉC-TUDÁS — mit tudok egy csomópont gyerekeiről (a gyerekszám és a levágás határa)
// ===================================
//
// Helyi feljegyzés (nem esemény, nem terjed — 3. szabály), mint a bemondott össz-pontok: a bejáró (`pakli.js`) ebből tudja,
// mikor ismeri egy csomópont összes gyerekét (a helyben ismert gyerekek száma ≥ a bemondott gyerekszám), és ha nem,
// mekkora lehet egy még nem ismert gyerek (a levágás határa). Korlátos, mint a bemondások.
function fejlecTudasFajl() {
  return join(alapHely(), KOINO, 'fejlectudas.json');
}
/** A fejléc-tudás: azonosító (vagy `GYOKER_KULCS`) → { gy?, levag?: 'teljes' | { p, az }, m?, ido }. */
async function fejlecTudas() {
  try {
    const b = JSON.parse(await readFile(fejlecTudasFajl(), 'utf8'));
    return new Map(Object.entries(b && typeof b === 'object' ? b : {}).filter(([, x]) => x && typeof x === 'object'));
  } catch {
    return new Map();
  }
}
async function fejlecTudasBeirasa(ujak) {
  if (!ujak.size) return;
  const m = await fejlecTudas();
  for (const [az, x] of ujak) { m.delete(az); m.set(az, x); }
  await writeFile(fejlecTudasFajl(), JSON.stringify(Object.fromEntries(korlatosBemondasok(m))), 'utf8');
}

/**
 * ⭐⭐ D92/1: A FÜGGŐ KÉRELEM MUNKÁJA — a rés megnyílt egy társsal, akitől egy függő kérelmet várunk (a célja ő, vagy
 * egy ismeretlen bekopogó, miközben kopogtatunk). A csere helyett a kérelem fut; ha megjött, a kérelem lezárul, ha
 * nem, a próbálkozás feljegyződik (és ezt a társat ezzel a kérelemmel `KERELEM_UJRAPROBA` ideig nem kérdezzük újra).
 */
async function fuggoKerelemMunkaja(allapot, halo, tars, fk) {
  allapot.kerelemProbaltak.set(fk.az + '|' + tars.cim + ':' + tars.port, Date.now());
  // ⭐ D92/3: a kérő UGRAS_MAX-ot küld (és az azonosítót) — így a társ, ha nem tartja, továbbadhatja.
  const tovabb = { az: fk.az, htl: UGRAS_MAX };
  const k = { fajta: fk.fajta, kulcs: fk.kulcs, n: fk.n, m: fk.m === true, ...(fk.utan ? { utan: fk.utan } : {}), ...tovabb };
  const vege = { uj: 0, kuldott: 0, korok: 1, bajt: 0, alairo: null, kerelem: fk.fajta };
  let r;
  // ⭐ D107 L4 (④c): a felajánlás terhe a küldés pillanatában (a mai bejegyzéseim, a mai megújítással), a régió csoportjából.
  let felajanlott = null;
  if (fk.fajta === 'felajanlas') {
    const { csoportok } = await felajanlasCsoportjai(false);
    felajanlott = (csoportok.get(fk.kulcs)?.bejegyzesek ?? []).slice(0, FELAJANLAS_KORLAT);
    if (!felajanlott.length) {
      await kerelmekIrasa(kerelemLezarasa(await kerelmekOlvasasa(), fk.az, 'nincs mit felajánlani', Date.now()));
      return vege;
    }
  }
  // ⭐ A ⑦ lelete: ha a társ is kérelemmel nyit, és az övé megy elöl, kiszolgáljuk (`utkozesKiszolgaloja`).
  const utkozesben = utkozesKiszolgaloja();
  try {
    r = fk.fajta === 'szelet'
      ? await szeletUdpResen(halo, tars.cim, tars.port, atmenetiCel, KOINO, fk.kulcs, { tovabb, ...await azonossagBeallitasa(), utkozesben })
      : fk.fajta === 'felajanlas'
      ? await kerelemUdpResen(halo, tars.cim, tars.port, KOINO,
        { fajta: 'felajanlas', kulcs: fk.kulcs, bejegyzesek: felajanlott, kiserok: await bejegyzesekKiseroi(felajanlott) },
        { ...await azonossagBeallitasa(), utkozesben })
      // ⭐ A kereső-réteg ⑦b: a kérdés a NAT mögötti tartóhoz (a hely és a kérdés a függő kérelemből).
      : fk.fajta === 'kereses'
      ? await kerelemUdpResen(halo, tars.cim, tars.port, KOINO,
        { fajta: 'kereses', kulcs: fk.kulcs, ...fk.ker, n: KERESES_TALALAT_KORLAT }, { ...await azonossagBeallitasa(), utkozesben })
      // ⭐⭐ D130 (④c3): a pótló felkérése — a kérdezés (`kerdes`) vagy az igazi; a válasz a társ nyitó jelével jön (a terhe)
      : fk.fajta === 'felkeres'
      ? await kerelemUdpResen(halo, tars.cim, tars.port, KOINO,
        { fajta: 'felkeres', kulcs: fk.kulcs, ...(fk.kerdes ? { kerdes: true } : {}) }, { ...await azonossagBeallitasa(), utkozesben })
      : await kerelemUdpResen(halo, tars.cim, tars.port, KOINO, k, {
        ...await azonossagBeallitasa(), utkozesben,
        mintaValaszto: (valasz) => mintaKeres(valasz),
        megvan: (await kepetKeszit()).esemenyek.map((e) => e.azonosito).slice(-5000),
        blob: fajlBlobTarolo(KOINO), korlat: FAJL_KORLAT, torzsElvart: torzsElvartja, torzsSzabaly: torzsSzabalya,
        // ⭐ D114 (T1): a törzs fájljai a közös munkán (ha egy randevú épp ugyanazt hozza, csatlakozunk).
        kozosMunka: fajlMunkak, forras: tars.cim + ':' + tars.port });
    if (fk.fajta === 'torzs') await torzsTulNagyai(r);   // ⭐ D120
  } catch (hiba) {
    kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a függő kérelem nem ment át: ' + hiba.message + SZIN.vege);
    await kerelmekIrasa(probalkozas(await kerelmekOlvasasa(), fk.az));
    return vege;
  }
  // ⭐ M7: ha a kérelem a meghívóm készülékénél ment le (az ütközés is kapcsolat), a lap sávja kimondja.
  await kerelemKapcsolata(fk, tars);
  if (r.utkozes) {
    // ⭐ A ⑦: nem bukott próbálkozás — a társ kérelme ment elöl; a miénk a következő munkában (a kétperces jel nélkül).
    allapot.kerelemProbaltak.delete(fk.az + '|' + tars.cim + ':' + tars.port);
    kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a társ is kért (' + fk.fajta + ' '
      + fk.kulcs.slice(0, 8) + '…): az övé ment elöl, a miénk a következő munkában' + SZIN.vege);
    return { ...vege, bajt: (r.bajtKuldott ?? 0) + (r.bajtKapott ?? 0) };
  }
  if (felajanlott) r.felajanlott = felajanlott;
  vege.uj = await fuggoEredmenyFeldolgozasa(fk, r, tars);
  vege.bajt = (r.bajtKuldott ?? 0) + (r.bajtKapott ?? 0);
  return vege;
}

/** ⭐⭐ D130 KO22 (A): az átmenet hossza — a próbáknak `KOINO_KOINON_VARAS` (ms; 0: az első kérdés után már csak a megerősítés). */
const KOINON_VARAS = Number.isInteger(Number.parseInt(process.env.KOINO_KOINON_VARAS ?? '', 10))
  && Number.parseInt(process.env.KOINO_KOINON_VARAS, 10) >= 0 ? Number.parseInt(process.env.KOINO_KOINON_VARAS, 10) : KOINON_VALASZ_VARAS;

/** ⭐⭐ D130 KO22 (A): a megerősítések jegyzékének írása egy sorban (a számlálás és a válaszok ugyanazt a fájlt írják). */
let megerositesZar = Promise.resolve();
function megerositesModositasa(fn) {
  const p = megerositesZar.then(fn);
  megerositesZar = p.catch(() => {});
  return p;
}

/**
 * ⭐⭐ D130 KO22 (A): A SZÁMLÁLÁS KÉRDÉSÉNEK VÁLASZA (a rés-munkából): ha a társ kiszolgálta, és „már tartom” volt, a nyitó jelében
 * megnevezett készüléke (`r.jel.alairo`) a kosár megerősített tartója; ha bármit felelt, a címe nem néma. A felelt cím kikerül a
 * kérelem céljai közül (az utolsóval a kérelem lezárul). Ha a társ most nem szolgál ki (a kerete), a cél marad — később újra.
 */
async function szamlalasValaszFeljegyzese(fk, r, tars) {
  const tartja = r?.kiszolgalta === true && r.felkeres?.allapot === 'mar';
  const kesobb = r?.kiszolgalta !== true && !!r?.kesobb;
  await megerositesModositasa(async () => {
    const t = koinonMegerositesTarolo(KOINO);
    await t.ir(valaszFeljegyzese(await t.olvas(), { kulcs: fk.kulcs, alairo: r?.jel?.alairo ?? null, cim: tars.cim, port: tars.port,
      tartja, most: Date.now() }));
  });
  if (!kesobb) {
    let ny = celKivetele(await kerelmekOlvasasa(), fk.az, tars.cim, tars.port);
    if (!(ny.fuggo.find((x) => x.az === fk.az)?.celok.length)) ny = kerelemLezarasa(ny, fk.az, 'a számlálás kérdése lezárult', Date.now());
    await kerelmekIrasa(ny);
  }
  const d = koinonDarabBol(fk.kulcs);
  kiir(SZIN.halvany + '  🧺 ' + ora() + ' számlálás (' + (d ? d.melyseg + ':' + d.darab : '?') + '): ' + tars.cim + ':' + tars.port + ' — '
    + (tartja ? 'tartja (megerősítve)' : kesobb ? 'most nem szolgál ki — később újra' : 'nem tartja') + SZIN.vege);
}

/**
 * Egy függő kérelem eredménye — a lezárás vagy a próbálkozás, és a kiírás (az egyes és a sorozatos munka közös útja).
 * @returns {Promise<number>} hány új esemény jött
 */
async function fuggoEredmenyFeldolgozasa(fk, r, tars) {
  // ⭐⭐ D130 KO22 (A): a számlálás kérdése — a válasz a megerősítések jegyzékébe (a pótlástól függetlenül)
  if (fk.fajta === 'felkeres' && fk.kerdes && fk.szamlalas) {
    await szamlalasValaszFeljegyzese(fk, r, tars);
    return 0;
  }
  // ⭐⭐ D130 (④c3): a pótló kérdezése nem zárul le egy válasszal — a jelöltek válaszait gyűjti (és a kimerüléskor dönt)
  if (fk.fajta === 'felkeres' && fk.kerdes) {
    await potlasValaszFeljegyzese(fk, r, tars);
    return 0;
  }
  let siker = false, osszegzes = '', uj = 0;
  if (fk.fajta === 'szelet') {
    siker = (r.kapott ?? 0) > 0; uj = r.uj ?? 0; osszegzes = (r.kapott ?? 0) + ' esemény';
  }
  else if (fk.fajta === 'fejlecek' && r.kiszolgalta) {
    const f = await fejlecValaszFeldolgozasa(r);
    // ⭐ A ház (D100): az ÜRES, de kiszolgált válasz is válasz — az entitásnak nincs (ismert) gyereke. ⛔ Ha jöttek tételek,
    // de egy sem állta ki az ellenőrzést, az nem siker (a következő tartó próbálkozik).
    siker = f.jok > 0 || f.tetelek.length === 0; uj = f.bevett; osszegzes = f.jok + ' fejléc';
  } else if (fk.fajta === 'torzs' && r.kiszolgalta) {
    const megjott = r.fajlok.filter((x) => x.kesz).length;
    siker = megjott > 0; osszegzes = megjott + ' fájl';
    // ⭐ D112 ①: a nem vállalt törzs a fájl-tár keretén belül (ritkítva; a most érkezett friss, nem megy).
    try { await fajlTarTakaritasa(); } catch { /* a takarítás hibája nem dönti el a kérelmet */ }
  } else if (fk.fajta === 'kereses' && r.kiszolgalta && r.kereses) {
    // ⭐ A kereső-réteg ⑦b: ugyanaz az ellenőrzés, mint a közvetlen kérdésnél (a kísérők a kapun, a tagság, az átmeneti tár);
    // az osztódott fiók mintáját újabb függő kérelemként (a mélyebb hely régiójának párján) kérem.
    const ker = fk.ker;
    const f = await keresesValaszFeldolgozasa(ker.kerdes, kerdesHelye(ker.k, ker.s, BigInt('0x' + ker.darab)), r.kereses);
    if (r.kereses.osztodott > ker.s) {
      const melyseg = (await keresoRegioim()).melyseg;
      for (const d of osztottMinta(r.kereses.osztodott, () => randomInt(0, 2 ** 31) / 2 ** 31)) {
        await keresesFuggoFelvetele({ k: ker.k, s: r.kereses.osztodott, darab: d.toString(16), kerdes: ker.kerdes }, melyseg);
      }
    }
    siker = true;
    osszegzes = f.jok.length + ' találat' + (f.tagsagNelkul ? ' (' + f.tagsagNelkul + ' kihagyva: a tagság nem ellenőrizhető)' : '');
  } else if (fk.fajta === 'felajanlas' && r.kiszolgalta && r.felajanlas) {
    // ⭐ D107 L4 (④c): a tartó felvette (vagy már tudta) — feljegyzem; az osztódott fiókot a mélyebb darab régiójába viszem.
    await felajanlasEredmenye(r.felajanlott ?? [], r.felajanlas);
    siker = true;
    osszegzes = r.felajanlas.felvett + ' bejegyzést vett fel' + (r.felajanlas.osztodott.length ? ', ' + r.felajanlas.osztodott.length
      + ' fiók osztódott' : '');
  } else if (fk.fajta === 'felkeres' && r.kiszolgalta && r.felkeres) {
    // ⭐⭐ D130 (④c3): az igazi felkérés — a kiválasztott jelölt felelt (megnézi / már tartja / nem vállalja); a kérelem lezárul
    await potlasFelkeresEredmenye(fk, r.felkeres);
    siker = true;
    osszegzes = 'felkérés: ' + (r.felkeres.allapot === 'megnezem' ? 'megnézi' : r.felkeres.allapot === 'mar' ? 'már tartja'
      : 'nem vállalja — ' + (r.felkeres.ok ?? '?'));
  }
  if (!siker && r.kesobb) {
    // ⭐ D109 (KK6): a tartó kiszolgálási kerete most nem enged — nem az ő hibája, és nem elbukott próbálkozás: addig nem
    // hívjuk, a kérelem a raj másik tartójánál próbálkozik.
    kesobbFeljegyzese(tars, r.kesobb);
    kiir(SZIN.halvany + '  ⏸ ' + ora() + ' függő kérelem (' + fk.fajta + ' ' + fk.kulcs.slice(0, 8) + '…) ' + tars.cim + ':'
      + tars.port + ' — a tartó most nem szolgál ki (a kiszolgálási kerete betelt), ' + r.kesobb + ' mp múlva újra' + SZIN.vege);
    return uj;
  }
  if (!siker && r.atvette) {
    // ⭐ A társ nem tartja, de továbbadja — a válasz később, `VALASZ`-ként jön (D87: lépésenként).
    kiir(SZIN.halvany + '  ↪ ' + ora() + ' függő kérelem (' + fk.fajta + ' ' + fk.kulcs.slice(0, 8) + '…) ' + tars.cim + ':'
      + tars.port + ' — nem tartja, de továbbadja; a válasz később jön' + SZIN.vege);
    await kerelmekIrasa(probalkozas(await kerelmekOlvasasa(), fk.az));
    return uj;
  }
  const ny = await kerelmekOlvasasa();
  await kerelmekIrasa(siker ? kerelemLezarasa(ny, fk.az, 'megjött: ' + osszegzes + ' (' + tars.cim + ':' + tars.port + ')', Date.now())
    : probalkozas(ny, fk.az));
  kiir((siker ? SZIN.jo + '  ✓ ' : SZIN.halvany + '  · ') + ora() + ' függő kérelem (' + fk.fajta + ' '
    + fk.kulcs.slice(0, 8) + '…) ' + tars.cim + ':' + tars.port + ' — ' + (siker ? 'megjött: ' + osszegzes : 'nem szolgálta ki')
    + SZIN.vege);
  return uj;
}

/**
 * ⭐⭐ D102 (J3): A FÜGGŐ KÉRELMEK SOROZATA egy társnál — a fejléc- és törzs-kérelmek, amelyek hozzá szólnak (rang
 * szerint, legfeljebb `SOROZAT_KORLAT`), EGY védett résen, egy kapcsolaton, egymás után. A 74. mérés pótlása: egy jól
 * ellátott tartónál (a kis, családi koino) a kapcsolatonkénti egy kérelem mindent sorba állított.
 */
async function fuggoKerelemSorozatMunkaja(allapot, halo, tars, fks) {
  for (const fk of fks) allapot.kerelemProbaltak.set(fk.az + '|' + tars.cim + ':' + tars.port, Date.now());
  const kerelmek = fks.map((fk) => ({ fajta: fk.fajta, kulcs: fk.kulcs, n: fk.n, m: fk.m === true,
    ...(fk.utan ? { utan: fk.utan } : {}), az: fk.az, htl: UGRAS_MAX }));
  const vege = { uj: 0, kuldott: 0, korok: 1, bajt: 0, alairo: null, kerelem: 'sorozat:' + fks.length };
  let eredmenyek;
  try {
    eredmenyek = await kerelemSorozatUdpResen(halo, tars.cim, tars.port, KOINO, kerelmek, {
      ...await azonossagBeallitasa(), utkozesben: utkozesKiszolgaloja(),
      mintaValaszto: (valasz) => mintaKeres(valasz),
      megvan: (await kepetKeszit()).esemenyek.map((e) => e.azonosito).slice(-5000),
      blob: fajlBlobTarolo(KOINO), korlat: FAJL_KORLAT, torzsElvart: torzsElvartja, torzsSzabaly: torzsSzabalya,
      kozosMunka: fajlMunkak, forras: tars.cim + ':' + tars.port });
    for (const e of eredmenyek ?? []) await torzsTulNagyai(e);   // ⭐ D120
  } catch (hiba) {
    kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a kérelem-sorozat (' + fks.length + ') nem ment át: '
      + hiba.message + SZIN.vege);
    let ny = await kerelmekOlvasasa();
    for (const fk of fks) ny = probalkozas(ny, fk.az);
    await kerelmekIrasa(ny);
    return vege;
  }
  // ⭐ A ⑦: az ütközésben a társ kérelme ment elöl — a sorozatunk nem bukott, a következő munkában jön (a kétperces jel nélkül).
  if (eredmenyek?.[0]?.utkozes) {
    for (const fk of fks) allapot.kerelemProbaltak.delete(fk.az + '|' + tars.cim + ':' + tars.port);
    kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a társ is kért: az övé ment elöl, a kérelem-sorozatunk ('
      + fks.length + ') a következő munkában' + SZIN.vege);
    return vege;
  }
  for (let i = 0; i < fks.length; i++) {
    const r = eredmenyek[i];
    // A meg sem kérdezett (a sorozat egy tiltásnál megállt): próbálkozás, a következő tartónál újra.
    if (!r) { await kerelmekIrasa(probalkozas(await kerelmekOlvasasa(), fks[i].az)); continue; }
    vege.uj += await fuggoEredmenyFeldolgozasa(fks[i], r, tars);
  }
  const utolso = eredmenyek.at(-1);
  vege.bajt = (utolso?.bajtKuldott ?? 0) + (utolso?.bajtKapott ?? 0);
  return vege;
}

// ===================================
// ⭐⭐ D92/1 (c), D92/2–3: A TOVÁBBADÁS — a kötés-hálón, 2–3 ugrásig
// ===================================
//
// Aki egy továbbadható kérelmet nem tud kiszolgálni, ÁTVESZI (ha a Freenet-féle számláló enged, és nem kapta már meg —
// azonosító: nincs kétszeres továbbadás), a saját munkáiban továbbadja, és a választ annak viszi vissza, akitől kapta
// (`VALASZ`, lépésenként — D87). ⛔ K2: mindez CSAK A MEMÓRIÁBAN, időkorláttal és darabkorláttal; a válasz nem kerül a
// tárba, és senkinek más nem szolgáljuk ki. ⚠️ A továbbadott fejlécnél a szúrópróba nem megy (az interaktív — a
// kérdező a gyökerek után választ): ott a létrehozó események aláírása ellenőrizhető, az össz-pont bemondás marad.

const TOVABBITAS_KORLAT = 32;
const TOVABBITAS_ELEVULES = 15 * 60 * 1000;
const tovabbitasok = new Map();     // az → { fajta, kulcs, n, d, htl, honnan, lejar, kuldtuk: Set, valasz }

function tovabbitasokTakaritasa() {
  for (const [az, t] of tovabbitasok) if (t.lejar < Date.now()) tovabbitasok.delete(az);
}

/** A VÁLASZ tartalma egy kérelem-eredményből (a továbbító ezt viszi vissza). */
function valaszTartalma(fajta, r, blob) {
  if (fajta === 'szelet') return { esemenyek: r.esemenyek ?? [] };
  if (fajta === 'fejlecek') return { valasz: r.valasz ?? null, esemenyek: r.esemenyek ?? [] };
  return { fajlok: (blob?.mind() ?? []).map((f) => ({ lenyomat: f.lenyomat, adat: Buffer.from(f.bajtok).toString('base64') })) };
}

/**
 * ⭐ A VÁLASZ FOGADÁSA (a `parbeszed` hívja): ha a SAJÁT függő kérelmem válasza, feldolgozom (a kapun át, az átmeneti
 * tárba); ha egy általam továbbadotté, megőrzöm a visszaútra (csak a memóriában).
 */
async function valaszFogadasa(v, honnan) {
  const ny = await kerelmekOlvasasa();
  const sajat = ny.fuggo.find((x) => x.az === v.az);
  if (sajat) {
    let osszegzes = '';
    if (v.fajta === 'szelet') {
      let uj = 0;
      for (const e of v.esemenyek) { const m = await esemenyMentese(atmeneti, e); if (m.mentve && !m.marMegvolt) uj++; }
      osszegzes = v.esemenyek.length + ' esemény (' + uj + ' új)';
    } else if (v.fajta === 'fejlecek' && v.valasz) {
      const f = await fejlecValaszFeldolgozasa({ valasz: v.valasz, kert: {}, mintak: {}, esemenyek: v.esemenyek });
      osszegzes = f.jok + ' fejléc (bemondás — továbbadva nincs szúrópróba)';
    } else if (v.fajta === 'torzs') {
      const blob = fajlBlobTarolo(KOINO);
      let jo = 0;
      for (const f of v.fajlok) {
        const bajtok = new Uint8Array(Buffer.from(f.adat, 'base64'));
        // ⛔ A NÉV A BIZONYÍTÉK: a bájtok lenyomata az legyen, aminek mondják (különben nem kerül be).
        try { const r = await blob.ir(bajtok); if (r.lenyomat === f.lenyomat) jo++; } catch { /* túl nagy */ }
      }
      osszegzes = jo + ' fájl';
    }
    await kerelmekIrasa(kerelemLezarasa(ny, sajat.az, 'megjött továbbadva: ' + osszegzes + ' (' + honnan.cim + ':' + honnan.port + ')',
      Date.now()));
    kiir(SZIN.jo + '  ✓ ' + ora() + ' függő kérelem (' + sajat.fajta + ' ' + sajat.kulcs.slice(0, 8) + '…) — megjött TOVÁBBADVA: '
      + osszegzes + SZIN.vege);
    return true;
  }
  const t = tovabbitasok.get(v.az);
  if (t && !t.valasz && v.fajta === t.fajta && v.kulcs === t.kulcs) {
    t.valasz = { esemenyek: v.esemenyek, valasz: v.valasz, fajlok: v.fajlok };
    kiir(SZIN.halvany + '  ↩ ' + ora() + ' továbbadott kérelem válasza megjött — visszaviszem annak, akitől kaptam' + SZIN.vege);
    return true;
  }
  return false;
}

/** ⭐ A kérelem-kiszolgáló: a fejlécek (mintákkal) és a törzs — a `parbeszed` hívja. */
// ===================================
// ⭐⭐ D109 (KK2–KK6): A KISZOLGÁLÁSI KERET — folyamatonként egy
// ===================================
//
// ⭐ KK6, a kérő oldala: aki „később”-t mondott, azt a kör (és a függő kérelem) addig nem hívja — a raj más tartójához
// fordulunk. Helyi, a memóriában, korlátos.
// (a `kesobbTarsak` készülék-szintű — a gyár előtt, D119 ④a)
function kesobbFeljegyzese(tars, mp) {
  if (!tars?.cim) return;
  kesobbTarsak.delete(tars.cim + ':' + tars.port);
  kesobbTarsak.set(tars.cim + ':' + tars.port, Date.now() + Math.max(KESOBB_MIN, Number.isInteger(mp) ? mp : KESOBB_MIN) * 1000);
  while (kesobbTarsak.size > 256) kesobbTarsak.delete(kesobbTarsak.keys().next().value);
}
function kesobbHivando(cim, port) {
  const ig = kesobbTarsak.get(cim + ':' + port);
  if (!ig) return true;
  if (ig <= Date.now()) { kesobbTarsak.delete(cim + ':' + port); return true; }
  return false;
}
//
// A valódi védelem a kiszolgálónál van (D108): minden kérés előtt az ítélet (`keretItelete`), utána a könyvelés (a kiküldött
// bájt és egy kérés). A határ a beállításból: „alap” 20 MB + 600 kérés, „mindent” 100 MB + 3000 óránként (KK5); a próbák a
// környezetből szűkíthetik (`KOINO_KERET` = „bájt,kérés”). Az osztály (KK4): a KÖTÉSEM (a tábla-kulcsa a kötés-jegyzékemben
// — a saját cserém, nem kerül a keret alá), egy bizonyított TAG (zárt koinoban), különben IDEGEN.

// (a keret példánya és a kiírás jegyzéke készülék-szintű — a gyár előtt, D119 ④a: a családban egy keret)

async function kiszolgalasiKeretHatara() {
  const k = String(process.env.KOINO_KERET ?? '').split(',').map((x) => Number.parseInt(x, 10));
  if (k.length === 2 && k.every((x) => Number.isInteger(x) && x > 0)) return { bajt: k[0], keres: k[1] };
  const b = await kiszolgalasBeallitas();
  return b.keret ?? (b.mindent ? KERET_MINDENT : KERET_ALAP);
}

// ⭐ D109 (⑤): a keret ÁLLÁSA fájlban is (`<koino>/keret.json`) — a keret a kiszolgáló folyamat memóriájában él, a
// `kiszolgalas` parancs (és később a felderítés panelje) innen látja, mennyit vitt el az elmúlt óra. Minden feljegyzés után,
// de egyszerre egy írás: ha közben új jött, a futó írás után még egyszer (így a fájl a legutolsót mutatja, és az írások
// száma a kiszolgált kérésekével korlátos — a keret maga fogja meg).
const keretFajl = () => join(alapHely(), KOINO, 'keret.json');
let keretIrasFut = false;
let keretIrasKell = false;
async function keretAllasIrasa(keret) {
  keretIrasKell = true;
  if (keretIrasFut) return;
  keretIrasFut = true;
  try {
    while (keretIrasKell) {
      keretIrasKell = false;
      try {
        await mkdir(dirname(keretFajl()), { recursive: true });
        await writeFile(keretFajl(), JSON.stringify({ ...keretAllasa(keret), ido: Date.now(), pid: process.pid }), 'utf8');
      } catch { /* nem végzetes */ }
    }
  } finally {
    keretIrasFut = false;
  }
}

// ⭐ D119 (④a): a családban EGY keret, EGY határral és EGY feljegyzéssel — a fő koinoé (a készülék kiszolgálója az ő nevén fut,
// a `kiszolgalas keret` is azt állítja, és a `kiszolgalas` az ő `keret.json`-jét olvassa). ⛔ Különben a határt mindig az a
// családtag szabná meg, amelyik épp kérdez: a gyermek kiinduló kerete a szülőre beállított szűk keretet felülírná.
async function kiszolgalasiKeretem() {
  const hatar = await (csaladFo?.kiszolgalasiKeretHatara ?? kiszolgalasiKeretHatara)();
  if (!kiszolgalasiKeretPeldany) kiszolgalasiKeretPeldany = ujKeret(hatar);
  else keretHatara(kiszolgalasiKeretPeldany, hatar);
  return kiszolgalasiKeretPeldany;
}

/**
 * A társ osztálya a keretben: a KÖTÉSEM, egy bizonyított tag, vagy idegen. ⛔ A kötés a három LEGRENDSZERESEBB a jegyzékből
 * (`kotesek.js` `kotesek` — a találkozások száma szerint), nem a jegyzék bármely tagja (abban a legutóbbi öt találkozás
 * áll — egy idegen egyetlen csere után bekerülne), és csak ha a rendszeresség meg is van (`keretKotesE`: ≥ 3 találkozás,
 * az első ≥ egy keretnyi ideje). Így legfeljebb három társ cserél keret nélkül, és azok a rendszeresek (D108: a saját
 * cserém). A próbák a kor-feltételt a környezetből szűkíthetik (`KOINO_KERET_KOTES_KOR`, mp).
 */
async function keretOsztalya({ tabla = null, tag = false }) {
  if (tabla) {
    const k = Number.parseInt(process.env.KOINO_KERET_KOTES_KOR ?? '', 10);
    const minKor = Number.isInteger(k) && k >= 0 ? k * 1000 : KOTES_MIN_KOR;
    try {
      const kotes = kotesLista(await kotesTaram().olvas()).find((x) => x.alairo === tabla);
      if (keretKotesE(kotes, { minKor })) return 'kotes';
    } catch { /* nincs jegyzék */ }
  }
  return tarsOsztalya({ tag });
}

/**
 * ⭐ KK3: a társ kulcsa EGY HELYEN (a kérelem és a csere ugyanazt a számlálót kapja): zárt koinoban a SZEMÉLY (a kérelemben
 * bizonyított, vagy a cserében a tábla-kulcsához megjegyzett — `azonossagok.json`, a zárt kapu tölti), egyébként a
 * TÁBLA-KULCS, végső esetben a cím. ⚠️ Nyílt koinoban a személyes aláírás nem tagság — ott a tábla-kulcs a kulcs (különben a
 * kérelem a személy, a csere a tábla-kulcs alatt számolna, és ugyanaz a társ két külön keretet kapna — mérve).
 */
async function keretTarsa(t) {
  const szuletes = await koinoSzuletese();
  // ⛔ D131: minden koino zárt (a régi, `zart: false` születésű is) — a társ kulcsa a személy, ha ismert.
  const zart = !!szuletes;
  let szemely = null;
  if (zart) {
    szemely = t.szemely ?? null;
    if (!szemely && typeof t.tabla === 'string') {
      const k = (await azonossagokOlvasasa())[t.tabla];
      if (k && typeof k.sz === 'string') szemely = k.sz;
    }
  }
  return tarsKulcsa({ szemely, tabla: t.tabla ?? null, cim: t.cim ?? null });
}

/** A vonalnak (`parbeszed` — `beallitas.kiszolgalasiKeret`): az ítélet és a könyvelés. A vonal a számokat nem ismeri. */
function kiszolgalasiKeretKapcsolo() {
  return {
    async itelet(t) {
      const keret = await kiszolgalasiKeretem();
      const tars = await keretTarsa(t);
      const osztaly = await keretOsztalya(t);
      const it = keretItelete(keret, { tars, osztaly });
      if (!it.szabad && Date.now() - (keretKiirva.get(tars) ?? 0) > 10 * 60 * 1000) {
        keretKiirva.set(tars, Date.now());
        while (keretKiirva.size > 256) keretKiirva.delete(keretKiirva.keys().next().value);
        kiir(SZIN.halvany + '  ⏸ ' + ora() + ' a kiszolgálási keret most nem enged (' + it.ok + ', ' + osztaly + ') — „később”, '
          + it.kesobb + ' mp' + SZIN.vege);
      }
      return { ...it, tars, osztaly };
    },
    async feljegyez(t) {
      const keret = await kiszolgalasiKeretem();
      keretFeljegyzes(keret, { tars: await keretTarsa(t), osztaly: await keretOsztalya(t), bajt: t.bajt ?? 0, keres: t.keres ?? 0 });
      await (csaladFo?.keretAllasIrasa ?? keretAllasIrasa)(keret);
    }
  };
}

// ===================================
// ⭐⭐ D109 (KK1): A KISZOLGÁLÓ KÉPE — egy kérés ára ne nőjön a tárral
// ===================================
//
// A 76. mérés: minden fejléc-kérelem a TELJES állapotot újraszámolta (`kepetKeszit`), és a válasz maga is a teljes
// entitás-halmazon számolt össz-pontot és gyerek-jegyzéket — egy „mindent” tartónál 125 000 eseménynél ~1,1 s CPU
// kérésenként. ⭐ Itt egyszer számol: a kép (az állapot, a tartott-kérdés, a bemondások, és a fejléc-válasz képe —
// `fejlecKepe`) addig él, amíg a tár állása, az átmeneti tár változása, a vállalás és a bemondások nem változnak, és
// legfeljebb `KISZOLGALO_KEP_ELETTARTAM`-ig (a döntés lezárása idő kérdése — egy lejárt határidő a képet is elavítja).
// Így egy kérés ára a válasz hosszával arányos; a teljes újraszámolás változásonként egyszer történik, nem kérésenként.
// ⚠️ Csak a kiszolgálás használja (a kérelem fejléc- és törzs-útja); a többi hívó a mai `kepetKeszit`-et kéri.

const KISZOLGALO_KEP_ELETTARTAM = 60 * 1000;
let kiszolgaloKepEmlek = null;

/** A bemondások jele (darab, összeg, a legfrissebb idő) — ha egy bemondás változik, a kép is újra készül. */
function bemondasJele(m) {
  let osszeg = 0, ido = 0;
  for (const x of m.values()) { osszeg += x?.osszPont ?? 0; ido = Math.max(ido, x?.ido ?? 0); }
  return m.size + ':' + osszeg + ':' + ido;
}

/**
 * @returns {Promise<{allapot: Object, tartott: Function, bemondasok: Map, fejlec: Object}>}
 */
async function kiszolgaloKepe() {
  await tar.frissit?.();
  await atmeneti.frissit?.();
  const a = tar.allas?.() ?? { n: -1, g: -1 };
  const tartottak = await tartottSzeleteim();
  const bem = await bemondasok();
  const jel = a.n + ':' + a.g + '|' + (atmeneti.valtozas?.() ?? -1) + '|' + (tartottak ? tartottak.size : 'm') + '|'
    + bemondasJele(bem);
  const most = Date.now();
  if (kiszolgaloKepEmlek && kiszolgaloKepEmlek.jel === jel && most - kiszolgaloKepEmlek.ido < KISZOLGALO_KEP_ELETTARTAM) {
    return kiszolgaloKepEmlek;
  }
  const { allapot } = await kepetKeszit();
  // ⭐ A ház (D100): tartom-e az entitást (akkor a gyerekeit teljesen ismerem — az üres lista is válasz). A gyökeret csak
  // „mindent” módban tartom egészében. ⭐ D102: ugyanez dönti el, hol jár be mélyen a válasz (J1), és kinek mondom be a
  // gyerekszámát (J2).
  const tartott = (az) => (az === GYOKER_KULCS ? !tartottak : (tartottak ? tartottak.has(az) : allapot.entitasok.has(az)));
  const fejlec = fejlecKepe(allapot, osszPontokSzamitasa(allapot.entitasok, bem, (az) => tartott(az)));
  kiszolgaloKepEmlek = { jel, ido: most, allapot, tartott, bemondasok: bem, fejlec };
  return kiszolgaloKepEmlek;
}

function kerelemKiszolgaloja() {
  return {
    /** ⭐ D75/3 (a bekapcsolás): a szelet a két tárból — amit csak láttam (az átmenetiben), azt is kiszolgálom. */
    async szelet(kulcs) {
      return egyeztetettEsemenyek(ketTarNezet(tar, atmeneti), KOINO, kulcs);
    },
    /** ⭐ D95/2: a szelet döntési eseményei szerzőinek tagsági kísérői (a `hozd` és a kérelem kérőjének). */
    async kiserok(esemenyek) {
      return tagsagiKiserok(tar, KOINO, [...new Set(esemenyek.filter((e) => TAGSAG_KELL.has(e.tipus)).map((e) => e.szerzo))],
        { koinoSzuletes: await koinoSzuletese(), szerzoKorlat: 64, korlat: 1024 });
    },
    /**
     * ⭐⭐ D107 L4 (④c): A FELAJÁNLÁS — a tulajdonos bejegyzései a régióimba: előbb a szerzők tagsági kísérői (csak a lánc-típusú
     * események és a csomagok, ugyanazon a kapun), aztán a bejegyzések a kereső-tár kapuján (csak ami a régióimba esik); és az
     * OSZTÓDÁS (K7): ahol egy hely nálam lévő része meghaladja a célt, kimondom a mélyebb darabot.
     */
    /**
     * ⭐⭐ A kereső-réteg ⑤: A KÉRDÉS — a kért hely (a fiók, az osztódás, a darab) indexelt bejegyzései közül a teljes kérdésre
     * illők (a legfrissebbek elöl), a szerzőik tagsági kísérőivel, a hely méretével, és ha a cél fölött van, az osztódással.
     * ⚠️ A próbák a kísérőket visszatarthatják (`KOINO_KERESES_KISEROK=0` — a kérdező tagság-ellenőrzésének rontás-próbája).
     */
    async kereses(k) {
      await keresoTar.frissit();
      const hely = kerdesHelye(k.k, k.s, BigInt('0x' + k.darab));
      const talalatok = helyTalalatai(keresoTar.helyBejegyzesei(hely), { kerdes: k.kerdes, n: k.n, koino: KOINO,
        osok: await koinoOsei() });
      const meret = keresoTar.helyMerete(hely);
      const cel = Number(process.env.KOINO_KERESO_FIOK_CEL) > 0 ? Number(process.env.KOINO_KERESO_FIOK_CEL) : KERESO_FIOK_CEL;
      const t = osztodasMelysege(meret, cel);
      const kiserok = process.env.KOINO_KERESES_KISEROK === '0' ? [] : await bejegyzesekKiseroi(talalatok);
      // ⭐ D111 (K11): gondolatonként a tartó-tippek (a felajánló készülékek tábla-aláírója, cím nélkül) — a kérdező így
      // éri el a gondolat többi részét. A próbák visszatarthatják (`KOINO_KERESES_TIPPEK=0` — a bekötés rontás-próbája).
      const tippek = {};
      if (process.env.KOINO_KERESES_TIPPEK !== '0') {
        for (const b of talalatok) {
          if (tippek[b.g]) continue;
          const t2 = (await keresoTar.tippek(b.g)).slice(0, TIPP_VALASZ).map((x) => x.a);
          if (t2.length) tippek[b.g] = t2;
        }
      }
      return { talalatok, kiserok: kiserok.slice(0, 1024), meret, osztodott: t > 0 ? k.s + t : null, tippek };
    },
    async felajanlas(k, { tabla = null } = {}) {
      await keresoTar.frissit();
      const kr = await keresoRegioim();
      const kiseroBe = (k.kiserok ?? []).filter((e) => e && typeof e === 'object' && esemenyKoinoja(e) === KOINO
        && (e.tipus === TAGSAGI_CSOMAG || LANC_TIPUSOK.has(e.tipus)));
      if (kiseroBe.length) await beolvasztas(tar, kiseroBe, KOINO);
      let felvett = 0, fuggo = 0, megvolt = 0, elutasitott = 0;
      const helyek = new Map();
      const gondolatok = new Set();
      for (const nyers of (k.bejegyzesek ?? []).slice(0, FELAJANLAS_KORLAT)) {
        const b = bejegyzesAlakja(nyers);
        if (!b || !regiobaEsoBejegyzes(b, kr.regiok)) { elutasitott++; continue; }
        const r = await bejegyzesBefogadasa(keresoTar, b);
        if (r.uj) { felvett++; if (r.fuggo) fuggo++; } else if (r.azonosito) megvolt++; else { elutasitott++; continue; }
        gondolatok.add(b.g);
        const hely = bejegyzesHelye(b.k, b.g, b.s);
        helyek.set(b.k + '|' + b.s + '|' + hely, { k: b.k, s: b.s, hely });
      }
      // ⭐ D111 (K11): a felajánló készüléke (a kérelem ELLENŐRZÖTT tábla-kulcsa) tartó-tipp a gondolatai mellé.
      if (tabla) for (const g of gondolatok) await keresoTar.tippFeljegyzese(g, [tabla]);
      const cel = Number(process.env.KOINO_KERESO_FIOK_CEL) > 0 ? Number(process.env.KOINO_KERESO_FIOK_CEL) : KERESO_FIOK_CEL;
      const osztodott = [];
      for (const x of helyek.values()) {
        const t = osztodasMelysege(keresoTar.helyMerete(x.hely), cel);
        if (t > 0) osztodott.push({ k: x.k, s: x.s + t });
      }
      if (felvett) kiir(SZIN.halvany + '  🔍 ' + ora() + ' felajánlás: ' + felvett + ' új kereső-bejegyzés a régiómba'
        + (fuggo ? ' (' + fuggo + ' függő)' : '') + (osztodott.length ? ' · ' + osztodott.length + ' fiók osztódott' : '') + SZIN.vege);
      return { felvett, fuggo, megvolt, elutasitott, osztodott };
    },
    /**
     * ⭐⭐ D130 (④c2): A FELKÉRÉS — egy kosár tartója (a ④c pótlása) megkér, hogy tartsam a kosarát. A GYORS ellenőrzés most (a
     * csere nem várhat egy DHT-keresésre): a koinon egy darab-e (akkor mindent tartok); a kosár érvényes-e a mélységemen (±1); tartom-e
     * már (a saját vagy egy segítő kosaramban); a nyitó jel határa; a keretem; a függő felkérések határa. Ha átment, FELJEGYZEM (a
     * felkérő címével — onnan kérem el, ha vállalom), és a címjegyzék-köröm maga is megnézi a hiányt (`koinonFelkeresekFeldolgozasa`).
     * @returns {Promise<{allapot: 'megnezem'|'mar'|'elutasitva', ok: string|null}>}
     */
    async felkeres(k, { tabla = null, honnan = null } = {}) {
      const kn = await koinonMelysegem();
      const d = koinonDarabBol(k.kulcs);
      const jel = d ? d.melyseg + ':' + d.darab : '?';
      // ⭐⭐ D130 (④c3): a KÉRDEZÉS (a pótló próba-felkérése) — ugyanaz a gyors ellenőrzés, de nem jegyzem fel: a pótló a válaszomból és
      // a nyitó jelemből (a terhem) választ, és az igazit csak a legkevesebbet őrző kapja.
      const kerdes = k.kerdes === true;
      const valasz = (allapot, ok = null) => {
        kiir(SZIN.halvany + '  🤝 ' + ora() + ' ' + (kerdes ? 'kérdezés (egy pótló jelöltet keres)' : 'felkérés') + ' a ' + jel + ' kosárra: '
          + (allapot === 'megnezem' ? (kerdes ? 'vállalnám (nem jegyzem fel — az igazit a kiválasztott jelölt kapja; D130 ④c3)'
            : 'megnézem (a címjegyzék-köröm maga is megnézi a hiányt — D130 ④c2)') : allapot === 'mar' ? 'már tartom (' + ok + ')'
            : 'nem vállalom — ' + ok) + SZIN.vege);
        return { allapot, ok };
      };
      if (kn.melyseg === 0) return valasz('mar', 'a koinon egy darab — az egészét tartom');
      if (!d || Math.abs(d.melyseg - kn.melyseg) > 1) return valasz('elutasitva', 'nem kosár a mélységemen (az enyém a ' + kn.melyseg + '.)');
      if ([koinonDarabBol(kn.darab), ...kn.segitok].some((x) => kosarTartalmazza(x, d))) return valasz('mar', 'a saját vagy egy segítő kosaramban');
      if (kn.segitok.length >= KOINON_KOSAR_JEL_KORLAT) return valasz('elutasitva', 'már ' + KOINON_KOSAR_JEL_KORLAT + ' segítő kosaram van');
      const keret = await koinonKeretem();
      if ((await koinonTerhem()).ossz >= keret * 1024 * 1024) return valasz('elutasitva', 'a keretem betelt (' + keret + ' MB)');
      const tarolo = koinonSzerepTarolo(KOINO);
      const j = await tarolo.olvas();
      for (const [kk, x] of Object.entries(j.fuggo)) if (Date.now() - (x?.ido ?? 0) > KOINON_FUGGO_ELEVULES) delete j.fuggo[kk];
      if (!j.fuggo[k.kulcs] && Object.keys(j.fuggo).length >= KOINON_FUGGO_KORLAT) {
        return valasz('elutasitva', 'már ' + KOINON_FUGGO_KORLAT + ' függő felkérésem van');
      }
      if (kerdes) return valasz('megnezem');
      j.fuggo[k.kulcs] ??= { ido: Date.now(), tabla: typeof tabla === 'string' ? tabla : null,
        honnan: typeof honnan?.cim === 'string' && Number.isInteger(honnan.port) ? { cim: honnan.cim, port: honnan.port } : null };
      await tarolo.ir(j);
      return valasz('megnezem');
    },
    async fejlecek(k) {
      // ⭐ D109 (KK1): a kiszolgáló képe a gyorsítótárból (a tartott-kérdés és a fejléc-kép is) — egy kérés ára a lista hossza.
      const { allapot, tartott, bemondasok: bem, fejlec } = await kiszolgaloKepe();
      const tartja = tartott(k.kulcs);
      // ⭐⭐ D128: a válasz eseményei a készülékük tanúsítványával utaznak (a kérdező egyenként ellenőrzi, a láncuk nélkül).
      const ad = kiseroAdo(atmenetiCel, { minden: true });
      const kiseroOlvas = async (az) => ad(await esemenyKetTarbol(az));
      const { valasz, fak, letrehozoAz, listazott } = await fejlecekValasza({ allapot, kulcs: k.kulcs, n: k.n, m: k.m === true,
        utan: k.utan ?? null, tartott, karbantarto: kerelemKarbantarto, esemenyOlvas: kiseroOlvas, bemondasok: bem, kep: fejlec });
      return { valasz, tartja,
        mintak: (kert, megvan) => mintakValasza({ fak, kert, megvan, esemenyOlvas: kiseroOlvas, letrehozoAz, listazott }) };
    },
    /** ⭐ D92/1 (c): átveszem-e továbbadásra? (nem kaptam már meg, a számláló enged, van hely) */
    async atvesz(k, honnan) {
      tovabbitasokTakaritasa();
      if (tovabbitasok.has(k.az) || tovabbitasok.size >= TOVABBITAS_KORLAT) return false;
      if ((await kerelmekOlvasasa()).fuggo.some((x) => x.az === k.az)) return false;     // a saját kérelmem jött vissza
      const htl = tovabbiUgras(k.htl);
      if (htl <= 0) return false;
      tovabbitasok.set(k.az, { fajta: k.fajta, kulcs: k.kulcs, n: k.n, m: k.m === true, ...(k.utan ? { utan: k.utan } : {}), htl, honnan,
        lejar: Date.now() + TOVABBITAS_ELEVULES, kuldtuk: new Set([honnan.cim + ':' + honnan.port]), valasz: null });
      kiir(SZIN.halvany + '  ↪ ' + ora() + ' kérelmet vettem át továbbadásra (' + k.fajta + ' ' + k.kulcs.slice(0, 8) + '…)' + SZIN.vege);
      return true;
    },
    async torzs(k, { maradekBajt = Infinity } = {}) {
      const { allapot } = await kiszolgaloKepe();
      const v = await sajatVallalasa(allapot);
      if (!v.szeletek.has(k.kulcs)) return [];
      const blob = fajlBlobTarolo(KOINO);
      const ki = [];
      // ⭐ D109 (KK6): a fájlok a keret maradékáig (a base64 miatt a fájl ~4/3-a utazik) — a többire „később”.
      let osszeg = 0;
      let kimaradt = false;
      for (const l of await torzsLenyomatai(allapot.entitasok.get(k.kulcs), (x) => blob.olvas(x), kodOlvasoKeszites(blob))) {
        if (!(await blob.van(l))) continue;
        if (Number.isFinite(maradekBajt)) {
          const bajtok = await blob.olvas(l);
          const ara = Math.ceil((bajtok?.length ?? 0) * 4 / 3) + 200;
          if (osszeg + ara > maradekBajt) { kimaradt = true; continue; }
          osszeg += ara;
        }
        ki.push(l);
      }
      return kimaradt ? { lenyomatok: ki, kesobb: KESOBB_MIN } : ki;
    }
  };
}

// ===================================
// ⭐⭐ D95/1, D95/3: A KÉT FOKÚ VÁLLALÁS — a nagy szelet összegezve, a saját eseményeim a csak küldő úton
// ===================================
//
// A vállalt szelet KICSI → egészében tartom (a csere halmazként egyezteti); NAGY (a küszöb fölött) → csak összegezve: a
// gyökér és a minták, a rá vonatkozó lezárási összegzések, és a saját eseményeim (`ketFok.js`, `osszegzoTartas.js`). A
// „mindent” beállítású készülék (D83/2 — helyi) mindent egészében tart: ő az önkéntes, aki a nagy szelet döntéseit összegzi.
// ⚠️ A küszöböt a próbák a környezetből kicsinyítik (`KOINO_KETFOK_KUSZOB`, `KOINO_KETFOK_VISSZA`).

const KETFOK = {
  kuszob: Number(process.env.KOINO_KETFOK_KUSZOB) > 0 ? Number(process.env.KOINO_KETFOK_KUSZOB) : KETFOK_KUSZOB,
  vissza: Number(process.env.KOINO_KETFOK_VISSZA) > 0 ? Number(process.env.KOINO_KETFOK_VISSZA) : KETFOK_VISSZA
};
/** A lezárási összegzések építői (a lezárás bemenete befagyott — egyszer épül; korlátos). */
const lezarasEpitoGyorsitotar = new Map();
const kiszolgalasFajl = () => join(alapHely(), KOINO, 'kiszolgalas.json');

/** ⭐ D83/2: a készülékenkénti kiszolgálási beállítás (helyi, nem esemény, nem terjed). */
async function kiszolgalasBeallitas() {
  try {
    const j = JSON.parse(await readFile(kiszolgalasFajl(), 'utf8'));
    // ⭐ D109 (⑤): a kiszolgálási keret saját határa (ha az e-ember megadta — különben az alap / „mindent” kiinduló száma).
    const keret = j?.keret && Number.isInteger(j.keret.bajt) && j.keret.bajt > 0 && Number.isInteger(j.keret.keres) && j.keret.keres > 0
      ? { bajt: j.keret.bajt, keres: j.keret.keres } : null;
    return { mindent: j?.mindent === true, keret };
  } catch {
    // ⚠️ Ha a készüléken nincs beállítás, a környezet adhat alapértéket (`KOINO_KISZOLGALAS` = mindent | alap) — a
    // parancssor-próbák így futnak a „mindent” (a mai, mindent egyeztető) módban; a szigorú esetek kifejezetten „alap”-pal.
    return { mindent: process.env.KOINO_KISZOLGALAS === 'mindent' };
  }
}

// ===================================
// ⭐⭐ A BEKAPCSOLÁS (D97, a bekapcsolás átvizsgálásának 7. pontja): A RÉSZVÉTEL A VÁLLALÁSBÓL
// ===================================
//
// A szigorú (b): a csere csak abban vesz részt, amit vállalok — a pozitív pontú szeleteimben (a javaslatok és a töredékek
// is), az azonosság-szeletemben; ⛔ a koino születésének SZELETÉBEN csak az alapító (D96 — az esemény mindenkihez eljut a
// vonal születés-kulcsán); az összegzett nagy szeletben nem (a két fokú vállalás); és a töredék-részvétel (D85 T3): a
// töredék-szelet, amelyik érintettjét vállalom, és amelyik saját része valamikor igent mondott. A gyökér a darabjaival
// megy (D95/4). A „mindent” beállítás (D83/2) részvétele „minden” (null) — a mai mód. A tár eseményszáma szerint
// gyorsítótárazva (a töredék-részvételhez a javaslatok állapota kell).
let reszvetelEmlek = null;

/** @returns {Promise<Set<string>|null>} a részvételi halmazom (null = „minden”) */
async function reszvetelHalmazom(kf) {
  if ((await kiszolgalasBeallitas()).mindent) return null;
  const fokJel = [...kf.fokok].filter(([, f]) => f === 'osszegzo').map(([k]) => k).sort().join(',');
  const valtozat = (tar.mutatoAllapota?.()?.esemeny ?? 0) + '|' + kf.vallalas.szeletek.size + '|' + fokJel;
  if (reszvetelEmlek?.valtozat === valtozat) return reszvetelEmlek.p;
  const p = new Set();
  for (const k of kf.vallalas.szeletek) {
    if (kf.fokok.get(k) === 'osszegzo') continue;
    if (k === kf.vallalas.koinoSzuletes && !kf.vallalas.azonossag.includes(k)) continue;
    p.add(k);
  }
  // ⭐ A töredék-részvétel (D85 T3): a töredékek a javaslatok számított entitásai, a saját érintettjük gyerekei.
  const { allapot, javaslatok } = await kepetKeszit();
  for (const e of allapot.entitasok.values()) {
    if (!e.toredek?.csoport || !e.szulo || !p.has(e.szulo)) continue;
    const resz = javaslatok.get(e.toredek.csoport)?.reszek?.find((r) => r.entitas === e.szulo);
    if (resz?.valahaTeljesult) p.add(e.azonosito);
  }
  reszvetelEmlek = { valtozat, p };
  return p;
}

/** A vállalt szeletek foka (a változást a tárolóba írja), és a jegyzék (szelet → az ismert eseményszám). */
async function ketFokAllapota(allapot = null) {
  // ⚠️ A teljes állapot nélkül (a csere minden munkájában fut): a koino születését a tagsági láncom adja.
  const szuletes = allapot?.koino?.azonosito ?? (await koinoSzuletese())?.azonosito ?? null;
  const sajatLancom = await sajatLancomNezete();
  const horgony = await sajatHorgonyom();   // ⭐⭐ D128 (⑤): az azonosságom horgonya (bármelyik készülékem írta)
  const szabalyok = await koinomSzabalyai(kornyezet);
  const vallalas = vallalasSzamitasa(sajatLancom.lanc,
    { koinoSzuletes: szuletes, ...kifutasBeallitas(), tudatpontKeret: szabalyok.tudatpontKeret,
      azonossagHorgonyai: horgony ? [horgony] : [],
      koino: KOINO, szamit: sajatLancom.szamit });   // ⭐ D118 (⑤a): a hozott pontjaimmal
  const tarolo = osszegzesTarolo(KOINO);
  const t = await tarolo.olvas();
  const jegyzek = new Map((await tar.szeletek()).map((x) => [x.szelet, x.db + x.bejelentes]));
  const meretek = new Map();
  for (const k of vallalas.szeletek) {
    meretek.set(k, Math.max(jegyzek.get(k) ?? 0, t.szeletek[k]?.fok === 'osszegzo' ? (t.szeletek[k].darab ?? 0) : 0));
  }
  const fokok = szeletFokai({ szeletek: vallalas.szeletek, meretek,
    mindigTeljes: [...vallalas.azonossag, vallalas.koinoSzuletes].filter(Boolean),
    elozo: new Map(Object.entries(t.szeletek).map(([k, x]) => [k, x?.fok])),
    mindent: (await kiszolgalasBeallitas()).mindent, kuszob: KETFOK.kuszob, vissza: KETFOK.vissza });
  let valtozott = false;
  for (const [k, f] of fokok) {
    if ((t.szeletek[k]?.fok ?? 'teljes') !== f) { t.szeletek[k] = { ...(t.szeletek[k] ?? {}), fok: f }; valtozott = true; }
  }
  if (valtozott) await tarolo.ir(t);
  return { fokok, vallalas, jegyzek, tarolo };
}

// ===================================
// ⭐⭐ D75/1, D73 (a bekapcsolás): A VISSZAVETT VÁLLALÁS ÉS A TÁR TÖMÖRÍTÉSE
// ===================================
//
// A szigorú (b) alatt a tartós tár a vállalásomat tartja; ami kiesett belőle (a visszavont pontú szelet, az összegezve
// tartott nagy szelet idegen eseményei), az az ÁTMENETI tárba kerül — a tartós tár ritka újraírásával (mint a `git gc`;
// `fajlTar.js` `ujrairas`, csak az író). MARAD: a saját eseményeim (D86/2), a koino születése, a részvételi halmazom
// szeleteinek eseményei és a hozzájuk bejelentettek, a vállalt szeletek születése, a gyökér-darabjaim születései, a
// tagsági láncok (a kísérők), a lezárási összegzések a javaslataikkal, és ⭐⭐ D130 (③c) a koinon-darabom eseményei (a döntés
// tömör alakja és az állásfoglalások — KO6 (A): csak a saját mélységemen). ⛔ Az összegzett szeletből csak akkor veszünk
// ki, ha az ellenőrzött gyökere megvan — különben a két fokú vállalás mérete leesne, a szelet teljesre váltana, és a csere
// mindent visszahozna. A „mindent” beállítás nem tömörít.

const TOMORITES_KOZ = 24 * 3600 * 1000;
const tomoritesFajl = () => join(alapHely(), KOINO, 'tomorites.json');

/** A megtartás szabálya (null: „mindent” — nincs tömörítés). */
async function tomoritesSzabalya() {
  const kf = await ketFokAllapota();
  const p = await reszvetelHalmazom(kf);
  if (!p) return null;
  const gy = await gyokerMelysegem();
  const darabok = [...gy.darabok].map(gyokerDarabBol).filter(Boolean);
  const kn = await koinonMelysegem();
  const szuletes = await koinoSzuletese();
  const t = await osszegzesTarolo(KOINO).olvas();
  const lezarasJavaslatok = new Set(Object.keys(t.lezarasok).map((k) => k.split('|')[0]));
  // ⭐⭐ D130 (③d): a koinon ellenőrzött tömör alakjainak javaslatai (a tárba mentve — a képem ezekből ismeri az egyezményt)
  for (const x of Object.values((await koinonTarolo(KOINO).olvas()).ellenorzott)) if (x?.rendben && x.javaslat) lezarasJavaslatok.add(x.javaslat);
  const osszegzettKesz = (k) => t.szeletek[k]?.fok === 'osszegzo' && !!t.szeletek[k]?.gyoker;
  return (e) => {
    if (esemenyKoinoja(e) !== KOINO || e.szerzo === szerzo) return true;
    if (szuletes && e.azonosito === szuletes.azonosito) return true;
    const s = szelet(e);
    if (p.has(s) || kf.vallalas.szeletek.has(e.azonosito)) return true;
    if (kf.vallalas.szeletek.has(s) && !osszegzettKesz(s)) return true;
    const helyek = bejelentesHelyei(e);
    if (helyek.some((k) => p.has(k))) return true;
    if (helyek.includes('')) {
      const h = gyokerLenyomata(e.azonosito);
      if (darabok.some((d) => darabbaEsik(h, d.melyseg, d.darab))) return true;
    }
    if (kn.tartja(e)) return true;
    if (LANC_TIPUSOK.has(e.tipus) || e.tipus === TAGSAGI_CSOMAG) return true;
    if (e.tipus === LEZARASI_OSSZEGZES || lezarasJavaslatok.has(e.azonosito)) return true;
    return false;
  };
}

/**
 * A tömörítés: a tartós tárból kivett események az átmenetibe (D75/1). ⛔ Csak az író (ha nem az, és most senki nem az,
 * azzá válik; ha más az író — pl. a futó őrjárat —, ő végzi a saját körében).
 * @param {{proba?: boolean}} [b] - `proba`: csak számol, nem ír
 * @returns {Promise<{ok: string, megtartva?: number, kivett?: number}>}
 */
async function tomoritesFuttatasa({ proba = false } = {}) {
  const megtart = await tomoritesSzabalya();
  if (!megtart) return { ok: '„mindent” beállítás — nincs tömörítés' };
  if (proba) {
    const mind = await koinoEsemenyei(tar, KOINO);
    const kivett = mind.filter((e) => !megtart(e)).length;
    return { ok: 'próba', megtartva: mind.length - kivett, kivett };
  }
  if (!tar.iroE?.() && !(await tar.iroLeszek?.())) return { ok: 'egy másik folyamat az író — a tömörítést az ő köre végzi' };
  const r = await tar.tomorites(megtart);
  let atkerult = 0;
  for (const e of r.kivett) {
    try { await esemenyMentese(atmeneti, e); atkerult++; } catch { /* az átmeneti tár eldobható */ }
  }
  try { await writeFile(tomoritesFajl(), JSON.stringify({ utolso: Date.now(), kivett: r.kivett.length }), 'utf8'); } catch { /* nem végzetes */ }
  return { ok: 'kész', megtartva: r.megtartva, kivett: r.kivett.length, atkerult };
}

/** Az őrjárat: naponta egyszer (a „mindent” módban soha). */
async function tomoritesEsedekesE() {
  try { return Date.now() - (JSON.parse(await readFile(tomoritesFajl(), 'utf8'))?.utolso ?? 0) >= TOMORITES_KOZ; }
  catch { return true; }
}

/**
 * Az ellenőrzött lezárási összegzések a döntés-számításnak ('javaslat|entitás' → { osszegzes, allas }) — ⚠️ csak a MOST
 * összegezve tartott szeletekéi: ahol a szeletet (újra) egészében tartom, a teljes bemenet dönt.
 */
async function ellenorzottOsszegzesek() {
  const t = await osszegzesTarolo(KOINO).olvas();
  const ki = new Map(Object.entries(t.lezarasok)
    .filter(([k, x]) => x?.osszegzes && x?.allas && t.szeletek[k.split('|')[1]]?.fok === 'osszegzo')
    .map(([k, x]) => [k, { osszegzes: x.osszegzes, allas: x.allas }]));
  // ⭐⭐ D130 (③d): a koinon ellenőrzött tömör alakjai — ugyanez az út (D95/1), ott, ahol a rész szeletét NEM tartom egészében
  // (ahol igen, a teljes bemenet dönt — mint a két fokú tartásnál). Ha egy javaslathoz több érvényes van, a legkisebb azonosítójú
  // esemény számít (KO8 (A)) — a tartalmuk úgyis ugyanaz.
  const kn = await koinonTarolo(KOINO).olvas();
  const bejegyzesek = Object.entries(kn.ellenorzott).filter(([, x]) => x?.rendben && Array.isArray(x.dontesek))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, x]) => x);
  if (bejegyzesek.length) {
    const kf = await ketFokAllapota();
    const egeszben = (k) => kf.vallalas.szeletek.has(k) && kf.fokok.get(k) !== 'osszegzo';
    for (const x of bejegyzesek) {
      for (const d of x.dontesek) {
        const kulcs = x.javaslat + '|' + d.entitas;
        if (!ki.has(kulcs) && d?.osszegzes && d?.allas && !egeszben(d.entitas)) ki.set(kulcs, { osszegzes: d.osszegzes, allas: d.allas });
      }
    }
  }
  return ki;
}

/** ⭐ A csere beállításai a két fokú vállaláshoz és a csak küldő részvételhez (a `parbeszed` hívja őket). */
async function ketFokBeallitasai(allapot = null) {
  const kf = await ketFokAllapota(allapot);
  const osszegzok = async () => [...kf.fokok].filter(([, f]) => f === 'osszegzo').map(([k]) => k);
  const kerdo = osszegzoKerdo({ tarolo: kf.tarolo, szeletek: osszegzok,
    // A minták szerzőinek tagsága a táramból (D95/2): ha nem derül ki, „nem ellenőrizhető” (nem hiba — D19), és a szerző a
    // függők közé kerül — ugyanennek a cserének a tagsági köre kéri a csomagját.
    tagE: (sz) => tagsagKerdes.tagE(sz),
    esemenyMentes: (e) => esemenyMentese(tar, e),
    alapKuszobok: (await koinomSzabalyai(kornyezet)).alapKuszobok });   // ⭐ D118/2
  let kepEmlek = null;
  const tarto = teljesTarto({
    teljesE: async (k) => kf.fokok.get(k) !== 'osszegzo' && (kf.jegyzek.get(k) ?? 0) > 0,
    // A kép a munkán belül egyszer készül (a minták ugyanarra a gyökérre jönnek, amit bemondtunk).
    kep: async () => {
      if (!kepEmlek) {
        const { allapot: a } = await kepetKeszit();
        kepEmlek = { allapot: a, szamitok: a.szamitok, bemondasok: await bemondasok() };
      }
      return kepEmlek;
    },
    karbantarto: kerelemKarbantarto,
    // ⭐⭐ D128: a minták eseményei a készülékük tanúsítványával utaznak (az összegző egyenként ellenőrzi).
    esemenyOlvas: (() => { const ad = kiseroAdo(tar, { minden: true }); return async (az) => ad(await esemenyLekerese(tar, az)); })(),
    // ⭐⭐ D128: az összegzés és a javaslata is a készülék tanúsítványával utazik (az összegző egyenként ellenőrzi).
    lezarasiEsemenyek: async (k) => { const ad = kiseroAdo(tar, { minden: true });
      return Promise.all((await tar.bejelentesek(k)).filter((e) => e.tipus === LEZARASI_OSSZEGZES).map(ad)); },
    epitoGyorsitotar: lezarasEpitoGyorsitotar
  });
  if (lezarasEpitoGyorsitotar.size > 256) lezarasEpitoGyorsitotar.clear();
  // ⭐ D95/3: a csak küldő út minden olyan szeletre, amit nem egyeztetek halmazként (nem vállalom, vagy csak összegezve
  // tartom) — a még nem kézbesített, friss saját eseményeimmel.
  // ⭐ D95/4: a gyökér-darabjaim is egészében tartott „szeletek” (a csak küldő út ott nem kell, és ott fogadok).
  const gy = await gyokerMelysegem();
  // ⭐⭐ D130 (③c): a koinon-darabom is egészében tartott „szelet” (a darabom és a két fele).
  const kn = await koinonMelysegem();
  // ⭐ A bekapcsolás: a részvételi halmazom (null = „minden” — akkor a vállalt, nem összegzett szelet).
  const reszvetel = await reszvetelHalmazom(kf);
  const egeszbenTartom = async (k) => (gyokerDarabBol(k) ? gy.darabok.has(k) : koinonDarabBol(k) ? kn.reszvetel.has(k)
    : reszvetel ? reszvetel.has(k) : kf.vallalas.szeletek.has(k) && kf.fokok.get(k) !== 'osszegzo');
  const kuldo = sajatKuldo({ tar, koino: KOINO, szerzo, halmazkent: egeszbenTartom, kulcsai: kuldoKulcsai(gy, kn),
    kezbesitett: async () => new Set(Object.keys((await kezbesitesTarolo(KOINO).olvas()).kezbesitve)) });
  const fogado = kuldoFogado({ tar, fogadhato: egeszbenTartom });
  return {
    // ⭐⭐ A BEKAPCSOLÁS: csak a részvételi halmazomban (a „mindent” beállítással mindenben, az összegzett kivételével).
    reszvesz: (k) => (reszvetel ? reszvetel.has(k) : kf.fokok.get(k) !== 'osszegzo'),
    // ⭐ D95/4: a gyökér darabonként (a vonal a mélységből és a tábla-aláíróból számolja a darabjaimat).
    gyokerMelyseg: gy.melyseg,
    // ⭐⭐ D130 (③c): a koinon-darabom (a vonal a mélységből és a tábla-aláíróból számolja — KO6 (A): átfedés nélkül).
    koinonMelyseg: kn.melyseg,
    // ⭐⭐ D130 (④c1): a segítő kosaraim (a NYITÁS `knk` jele — a többi tartójukkal is egyeztetődnek)
    koinonSegitok: kn.segitok.map((s) => ({ melyseg: s.melyseg, darab: s.darab })),
    // ⭐⭐ D97/1: a közös halmaz — a társak halmazát a tábla-aláírójuk alatt jegyezzük meg (`halmazok.json`); a nyitó
    // lenyomat a két részvételi halmaz metszetén fut.
    reszvetelHalmaz: async () => reszvetel,
    halmazTar: halmazTarolo(KOINO, alapHely(), naploFrissitese),
    // ⭐⭐ D98/1 (F): a társankénti emlékezet — a csere végén a tárom állása a társ alatt (`emlekezet.json`); a következő
    // cserén csak a változott közös szeletekről szólunk (az első szint helyett — 70. mérés).
    emlekezetTar: emlekezetTarolo(KOINO, alapHely()),
    // ⭐⭐ D98/2–4: A LÁNC-KÖR — a szerzők lánca a cserében (`lancEllenorzes.js`): a saját kulcsom (a társ ebből tudja, kit
    // kérdezzen), a kérdéseim (a társ ismert szerzői kulcsa és a most kapott események szerzői), a válaszom (a saját — és
    // „mindent” módban a nálam épen meglévő — láncokról), és a válaszok feldolgozása (a bizonyíték bejelentése).
    sajatSzerzo: szerzo,
    lancKerdesek: (ujak, tarsAlairo) => lancKerdeseim(ujak, tarsAlairo),
    lancValasz: (kerdesek) => lancKiszolgaloja().valasz(kerdesek),
    lancFogadas: (kerdesek, valaszok) => lancValaszokFogadasa(kerdesek, valaszok),
    lancTars: (alairo, sz) => lancTarsFeljegyzese(lancEllenorzesTarolo(KOINO), alairo, sz),
    // ⭐ D96: a koino születése mint ESEMÉNY — mindenkihez eljut (a szelete csak az alapítóé).
    koinoSzuletes: await koinoSzuletese(),
    // ⭐⭐ D118 (②a): …és a születések LÁNCA a gyökértől (a gyermek kapuja a szülőjét csak így ellenőrizheti).
    koinoSzuletesLanc: await koinoSzuletesLanca(),
    osszegzoSzeletek: kerdo.lista, osszegzesMintaKerdesek: kerdo.mintaKerdesek, osszegzesFogadas: kerdo.fogadas,
    osszegzesValasz: tarto.valasz, osszegzesMintak: tarto.mintak,
    kuldoSzeletek: (szabad) => kuldo.lista(szabad), kuldoKerem: fogado.kerem
  };
}

/**
 * ⭐ D95/3: a csak küldő úton kézbesített saját eseményeim feljegyzése (többé nem ajánlom fel őket). A régi bejegyzések
 * kiesnek — a felajánlás amúgy is csak a `KULDES_ELETTARTAM`-nál frissebb eseményekre megy.
 * @param {Array<string>} azonositok
 */
async function kezbesitesFeljegyzese(azonositok) {
  if (!Array.isArray(azonositok) || !azonositok.length) return;
  const tarolo = kezbesitesTarolo(KOINO);
  const t = await tarolo.olvas();
  const most = Date.now();
  for (const az of azonositok) if (typeof az === 'string') t.kezbesitve[az] = most;
  for (const [az, mikor] of Object.entries(t.kezbesitve)) if (!(most - mikor < KULDES_ELETTARTAM)) delete t.kezbesitve[az];
  await tarolo.ir(t);
}

/**
 * ⭐ D95/1: a NAGY szelet teljes tartója (az önkéntes) kiadja a lezárt döntések összegzését — érintettenként egyszer.
 * @returns {Promise<number>} hányat adott ki
 */
async function lezarasiOsszegzesekKiadasa() {
  // ⭐ Olcsó előszűrő: ha egyetlen nagy szeletet sem tartok egészében (a „mindent” nélkül ez a rendes eset), nincs mit adni.
  const elo = await ketFokAllapota();
  if (![...elo.fokok].some(([k, f]) => f === 'teljes' && (elo.jegyzek.get(k) ?? 0) > KETFOK.kuszob)) return 0;
  const { allapot, javaslatok } = await kepetKeszit();
  const kf = await ketFokAllapota(allapot);
  const kiadott = new Set((await azonossagEsemenyei(tar, szerzo))
    .filter((e) => esemenyKoinoja(e) === KOINO && e.tipus === LEZARASI_OSSZEGZES)
    .map((e) => e.adat?.javaslat + '|' + e.adat?.entitas));
  let db = 0;
  for (const [az, j] of javaslatok) {
    if (j.statusz !== 'elfogadva' && j.statusz !== 'elvetve') continue;
    for (const k of new Set((j.reszek ?? []).map((r) => r.entitas))) {
      if (kf.fokok.get(k) === 'osszegzo' || (kf.jegyzek.get(k) ?? 0) <= KETFOK.kuszob || kiadott.has(az + '|' + k)) continue;
      // ⭐⭐ D129: a kézikönyv-entitás döntését nem összegezzük — a kézikönyv szeletét mindenki egészében tartja (és a küszöbe is más)
      if (allapot.entitasok.get(k)?.rendszer !== undefined) continue;
      const je = await esemenyLekerese(tar, az);
      const ep = je ? await lezarasiOsszegzesEpitese(allapot.szamitok, je, k) : null;
      if (!ep) continue;
      await lezarasiOsszegzesKiadasa(kornyezet, ep.osszegzes);
      kiadott.add(az + '|' + k);
      db++;
    }
  }
  return db;
}

/**
 * ⭐⭐ D130 (③b, KO8 (A) — Csaba: „elfogadom, a javaslataidat”): A DÖNTÉS TÖMÖR ALAKJÁNAK KIADÁSA (`KoinonOsszegzes`) — az
 * elfogadott ÁLTALÁNOS egyezményekről (a jelen rétegből), bárki adja ki, aki a döntés TELJES bemenetét tartja: a javaslat szeletét és
 * minden érintettjéét egészében (a vállalásomban, nem csak összegezve — ⛔ egy hiányzó szavazattal hamis összegzés születne, és azt a
 * minta nem mindig veszi észre). Kihagyja, ahol már én kiadtam, vagy ahol a javaslat szeletében már van ÉRVÉNYES (bárkitől — a
 * tartalmuk úgyis ugyanaz). A kiadás előtt a saját csomagját is ellenőrzi (ha a tárból egy minta-esemény hiányzik, nem ad ki).
 * @returns {Promise<number>} hányat adott ki
 */
async function koinonOsszegzesekKiadasa() {
  const { allapot, javaslatok } = await kepetKeszit();
  // ⭐⭐ D134 (K5–K6): csak a koinonra kerülők — a támogatóik a koino létszámának legalább `koinonTamogatas` %-a; a létszám
  // nélkül (az ET-8 hozza) egy sem
  const letszam = koinoLetszama();
  const arany = (await koinomSzabalyai(kornyezet)).koinonTamogatas;
  const jelolt = [...javaslatok].filter(([, j]) => !j.mult && koinonraKerul(j, letszam, arany));
  if (!jelolt.length) return 0;
  const kf = await ketFokAllapota(allapot);
  const egeszben = (k) => kf.vallalas.szeletek.has(k) && kf.fokok.get(k) !== 'osszegzo';
  const sajat = new Set((await azonossagEsemenyei(tar, szerzo))
    .filter((e) => esemenyKoinoja(e) === KOINO && e.tipus === KOINON_OSSZEGZES).map((e) => e.adat?.javaslat));
  const ad = kiseroAdo(tar, { minden: true });
  const olvas = async (az) => ad(await esemenyLekerese(tar, az));
  // ⭐ D118/2: a koino születésének alap-küszöbei (a tartóéval EGY forrásból — `koinonEllenorzesKuszobei`)
  const alapKuszobok = await koinonEllenorzesKuszobei();
  let db = 0;
  for (const [az, j] of jelolt) {
    if (sajat.has(az) || koinonOsszegzettek.has(az)) continue;
    const reszek = [...new Set((j.reszek ?? []).map((r) => r.entitas))];
    if (!egeszben(az) || !reszek.length || !reszek.every(egeszben)) continue;
    if (reszek.some((k) => allapot.entitasok.get(k)?.rendszer !== undefined)) continue;   // a kézikönyvé nem (MA7 — nem is lehet)
    // ⭐ KO8 (A): ha a szeletben már van ÉRVÉNYES (bárkitől), nem adunk ki újat
    let vanErvenyes = false;
    for (const e of (await tar.szeletEsemenyei(az)).filter((x) => x.tipus === KOINON_OSSZEGZES && x.adat?.javaslat === az)) {
      if ((await koinonOsszegzesEllenorzese(e, { alapKuszobok })).rendben) { vanErvenyes = true; break; }
    }
    if (vanErvenyes) { koinonOsszegzettek.add(az); continue; }
    const je = await esemenyLekerese(tar, az);
    const cs = je ? await koinonCsomagEpitese(allapot.szamitok, je, olvas) : null;
    if (!cs || !(await koinonCsomagEllenorzese(cs, { alapKuszobok })).rendben) continue;
    await koinonOsszegzesKiadasa(kornyezet, koinonOsszegzesAdata(cs));
    koinonOsszegzettek.add(az);
    db++;
  }
  return db;
}
/** ⭐ D130 (③b): a javaslatok, amelyekhez már láttam érvényes tömör alakot (a folyamat élete alatt — újra nem ellenőrizzük). */
const koinonOsszegzettek = new Set();

/**
 * ⭐ D130 (③b, ③d), D118/2: A TÖMÖR ALAK ELLENŐRZÉSÉNEK ALAP-KÜSZÖBEI — a koino SZÜLETÉSÉBŐL (ahol egy gondolatnak nincs érték
 * javaslata, a lezárás ezekkel számolt). EGY forrás a kiadónak (a saját csomagja és a tárban lévő), a tartónak (a kapott) és a
 * `koinon` parancsnak. ⛔ 2026-11-28-ig csak a tartó adta át: a kiadó a program alapértékével (1 mp – 7 nap) ellenőrzött, és egy
 * koino, aminek a születése más döntési időt adott, soha nem adott ki tömör alakot („egy rész: üres naplóhoz nem alapérték” — a
 * ⑤b próba-futása, a menüből született terep-gyermekben).
 * @returns {Promise<Object>} a `koinoSzabalyok.js` `alapKuszobok`-ja
 */
async function koinonEllenorzesKuszobei() {
  return (await koinomSzabalyai(kornyezet)).alapKuszobok;
}

/**
 * ⭐⭐ D130 (③d): A TARTÓ DÖNTÉSE — a tárban lévő (a koinon-darabomból kapott, vagy a saját) `KoinonOsszegzes` események
 * ellenőrzése (önmagukból — a beágyazott táblákból), és ha rendben: a javaslat eseménye a tárba (a képem így ismeri), a részek
 * döntése a jegyzékbe (`koinonTarolo`) — onnan a döntés kapja (`ellenorzottOsszegzesek`): elfogadva → a koinon pontja (D130 ①) →
 * az általános egyezmény él a tartónál is, a helye nélkül is (a sosem látott szülőt a számítás nem bántja — D19). Az
 * állásfoglalások jogát a tartó nem ítéli meg, ha a helyet nem ismeri: „nem ellenőrizhető” (KO10 (A) — `szabalyok.js`).
 * Körönként legfeljebb 16 új (az ellenőrzés a minták aláírásait nézi).
 * @returns {Promise<number>} hányat ellenőrzött
 */
async function koinonOsszegzesekFelvetele() {
  const tarolo = koinonTarolo(KOINO);
  const t = await tarolo.olvas();
  const ujak = (await tar.bejelentesek(KOINON_KULCS))
    .filter((e) => esemenyKoinoja(e) === KOINO && e.tipus === KOINON_OSSZEGZES && !t.ellenorzott[e.azonosito])
    .sort((a, b) => (a.azonosito < b.azonosito ? -1 : 1)).slice(0, 16);
  if (!ujak.length) return 0;
  const alapKuszobok = await koinonEllenorzesKuszobei();
  for (const e of ujak) {
    const v = await koinonOsszegzesEllenorzese(e, { tagE: (sz) => tagsagKerdes.tagE(sz), alapKuszobok });
    if (v.rendben) {
      if (v.javaslat && !(await esemenyLekerese(tar, v.javaslat.azonosito))) {
        try { await esemenyMentese(tar, v.javaslat); } catch (hiba) { console.warn('a koinon javaslata nem került a tárba', { ok: hiba.message }); }
      }
      t.ellenorzott[e.azonosito] = { javaslat: e.adat.javaslat, rendben: true, elfogadva: v.elfogadva, dontesek: v.dontesek,
        ido: Date.now() };
    } else {
      t.ellenorzott[e.azonosito] = { javaslat: e.adat?.javaslat ?? null, rendben: false, ok: v.ok ?? null, ido: Date.now() };
    }
  }
  await tarolo.ir(t);
  return ujak.length;
}

// ===================================
// ⭐⭐ D93/3: A ZÁRT KOINO KAPUJA — a személy a kézfogásban
// ===================================
//
// A zárt koino tartalmát a készülék csak (ellenőrzött) tagnak adja ki. A tag a kézfogásban bizonyítja magát: a
// SZEMÉLYES kulcsával aláírja a kézfogás átiratát (a koinoval együtt) és megnevezi a horgonyát; ha nálunk nem
// ellenőrizhető, a tagsági csomagját is küldi (D93/2 — a lánca az alapítóig, önmagában ellenőrizhető). Aki nem tag (vagy
// nem ellenőrizhető), annak csak a koino születése, a SAJÁT azonosság-szelete és a MIÉNK jár — a belépéshez ennyi kell (a
// meghívása az ő szeletébe kerül; a mi láncunkat a bizonyításhoz úgyis odaadjuk). Nyílt koinoban nincs kapu.
// ⭐ A tábla-kulcs és a személy kötését megjegyezzük: akit egyszer így láttunk, a következő cserén nem kell újra
// bizonyítania — a hétköznapi csere nem drágul (6. szabály). ⚠️ Helyi feljegyzés, nem terjed, és korlátos.

/** A személyes kulcs titkos fele (JWK) — a kézfogás aláírásához, szinkron (`node:crypto`). */
// ⚠️ D128: a kézfogás ma még az AZONOSSÁG kulcsával bizonyít (a ③ teszi át a készülékkulcsra, a tanúsítvánnyal).
// ⭐⭐ D128 (③, 10. pont): a hálózaton a KÉSZÜLÉK kulcsa ír alá (a kézfogás, a kereső megújítása) — a tanúsítványa köti az azonossághoz.
const keszulekJwk = (await kulcsparLeirasa(kulcspar)).privatKulcs;
const AZONOSSAG_KORLAT = 256;
const azonossagFajl = () => join(alapHely(), KOINO, 'azonossagok.json');
/** Akit a folyamat életében tagnak láttunk (szerző → igaz) — a tagság nem vész el. */
const tagEmlek = new Map();
let koinoSzuletesEmlek = null;

async function azonossagokOlvasasa() {
  try {
    const j = JSON.parse(await readFile(azonossagFajl(), 'utf8'));
    return j && typeof j === 'object' && !Array.isArray(j) ? j : {};
  } catch {
    return {};
  }
}

/**
 * A tábla-kulcs (aláírója) ↔ személy kötés megjegyzése — a legutóbb látott `AZONOSSAG_KORLAT` darab marad. ⭐⭐ D128 (③c): a
 * társ KÉSZÜLÉKÉNEK kulcsa is (a bizonyításban benne van) — ebből tudja a csere, hogy a társ a saját készülékem, és melyik.
 * ⭐ És ha a társ a SAJÁT készülékem, a tanúsítványát (a kézfogás ellenőrizte) a tárba veszem: egy új telefon még semmit nem írt
 * (kerete sincs) — a tanúsítványa nélkül nem ismerném el, és nem adhatnék neki keretet.
 */
async function sajatKeszulekTanusitvanya(ki) {
  if (ki?.sz !== szerzo || typeof ki.k !== 'string' || ki.k === KESZULEK || !ki.t || ki.t.keszulek !== ki.k) return;
  if (await tarTanusitvanya(tar, ki.k)) return;
  try { await tar.tanusitvanyFelvetele?.(ki.t); } catch (hiba) { console.warn('a saját készülék tanúsítványa nem vehető fel', hiba.message); }
}

/** ⭐⭐ D128 (③d): a társ (a tábla-aláírója szerint) a SAJÁT készülékem-e — a kapu kötése: az én nevem és egy másik készülékem (a kulcsa). */
async function sajatKeszulekKotese(alairo) {
  const k = typeof alairo === 'string' ? (await azonossagokOlvasasa())[alairo] : null;
  return k?.sz === szerzo && typeof k.k === 'string' && k.k !== KESZULEK ? k.k : null;
}

/** ⭐⭐ D128 (③d): a saját készülékem koino-listája a cserében — csak tőle fogadom el (a kötés szerint), és megjegyzem. */
async function tarsKoinoListaja(alairo, kl) {
  const k = await sajatKeszulekKotese(alairo);
  const lista = k ? koinoListaAlakja(kl) : null;
  if (!lista) return;
  await sajatKeszulekekModositasa((j) => ({ ...j, [k]: { ...(j[k] ?? {}), koinok: lista, ido: Date.now() } }));
}

async function azonossagKotese(alairo, sz, h, k = null) {
  const j = await azonossagokOlvasasa();
  if (j[alairo]?.sz === sz && j[alairo]?.h === h && (j[alairo]?.k ?? null) === k) return;
  j[alairo] = { sz, h, ...(typeof k === 'string' ? { k } : {}), ido: Date.now() };
  const lista = Object.entries(j).sort((a, b) => (b[1]?.ido ?? 0) - (a[1]?.ido ?? 0)).slice(0, AZONOSSAG_KORLAT);
  try { await writeFile(azonossagFajl(), JSON.stringify(Object.fromEntries(lista)), 'utf8'); } catch { /* nem végzetes */ }
}

/**
 * A koino születése (`KoinoLetrehozas`) — a kapu ebből tudja, zárt-e, és ez a megengedett szeletek egyike. A saját
 * tagsági láncom végén van (a terhe a láncom hossza, nem a koino mérete); ha még nem vagyok tag, a táramban keresem
 * (a nem tag készülék tára kicsi: a zárt koino csak a születést és az azonosság-szeleteket adja neki).
 */
async function koinoSzuletese() {
  if (koinoSzuletesEmlek?.esemeny) return koinoSzuletesEmlek.esemeny;
  // ⭐ D118/2: a lenyomat-nevű koino születése egy kérdés — az azonosítója maga a név.
  if (azonositoAlaku(KOINO)) {
    const e = (await tar.esemeny(KOINO)) ?? null;
    if (e && koinoSzuleteseE(e, KOINO)) {
      koinoSzuletesEmlek = { esemeny: e, ido: Date.now(), n: tar.allas?.()?.n ?? null };
      return e;
    }
  }
  // ⚠️ A „nincs” is emlék (10 percig): a táras keresés drága, és a születés ritkán érkezik. ⛔ DE CSAK AMÍG A TÁR NEM
  // VÁLTOZOTT (2026-10-09, a 72. mérés terepen): a hosszan futó őrjárat különben a cserében megkapott születést 10 percig
  // nem vette figyelembe — a társ minden körben újraküldte (~6 KB körönként).
  const most = tar.allas?.()?.n ?? null;
  if (koinoSzuletesEmlek && Date.now() - koinoSzuletesEmlek.ido < 600_000 && koinoSzuletesEmlek.n === most) return null;
  let k = null;
  const h = await sajatHorgonyom();
  if (h) {
    const lanc = await tagsagiEsemenyekGyujtese(tar, KOINO, h);
    // ⭐ D118/2: EGY szabállyal (`koinoSzuleteseE` / `koinoSzuleteseListabol`) — lenyomat-nevű koinonál csak az az
    // esemény, amelyiknek az azonosítója maga a név.
    k = lanc.find((e) => koinoSzuleteseE(e, KOINO))
      ?? lanc.flatMap((e) => (e.tipus === TAGSAGI_CSOMAG && Array.isArray(e.adat?.lanc) ? e.adat.lanc : []))
        .find((e) => koinoSzuleteseE(e, KOINO))
      ?? null;
  }
  if (!k) k = koinoSzuleteseListabol(await koinoEsemenyei(tar, KOINO), KOINO);
  koinoSzuletesEmlek = { esemeny: k, ido: Date.now(), n: tar.allas?.()?.n ?? null };
  return k;
}

/** ⭐⭐ D118 (②a): a koino születéseinek lánca a GYÖKÉRTŐL a koinoig (a tárból; ami még hiányzik, az nincs benne). */
async function koinoSzuletesLanca() {
  if (!azonositoAlaku(KOINO)) {
    const k = await koinoSzuletese();
    return k ? [k] : [];
  }
  return [...(await szuletesLanc(tar, KOINO)).lanc].reverse();
}

/**
 * ⭐⭐ A KAPU ÍTÉLETE (a vonal hívja: a nyitás után a tábla-kulccsal, a bizonyítás után a személlyel és a csomaggal).
 * ⭐ D109 (KK5): a `tag` jel CSAK akkor igaz, ha a társ tagságát ellenőriztük — a kiszolgálási keret ebből tesz különbséget
 * az ismert tag és az idegen között. ⛔ A `szabad` nem tagság: nyílt koinoban mindenki szabad (mérve — a keret így mindenkit
 * tagnak vett, és az idegenek felének a korlátja soha nem fogott).
 * @returns {Promise<{szabad: boolean, tag?: boolean, kell?: boolean, szeletek?: Array<string>, ok: string}>}
 */
async function tarsKapuja({ tabla = null, ki = null, csomag = null, meghivo = null } = {}) {
  // ⭐⭐ D122: a társ a személy-körben egy meghívóm bizonyítékát mutatta be — ha stimmel, „igazolt” (a meghívást az őrjárat írja alá).
  // ⭐ (2026-12-10): ha a meghívó már nem élő, és egy MÁSIK ember mutatja be („elfogyott”), az elutasítás ezt meg is mondja neki
  let elfogyott = false;
  if (meghivo && ki) {
    try { elfogyott = (await meghivoIgazolasa(meghivo, ki)) === 'elfogyott'; }
    catch (hiba) { console.warn('tarsKapuja - a meghívó igazolása nem sikerült', { ok: hiba.message }); }
  }
  const v = await tarsKapujaItelete({ tabla, ki, csomag });
  return elfogyott && !v.szabad ? { ...v, meghivoElfogyott: true } : v;
}

/** A kapu ítélete a meghívó igazolása UTÁN (a `tarsKapuja` törzse). */
async function tarsKapujaItelete({ tabla = null, ki = null, csomag = null } = {}) {
  const szuletes = await koinoSzuletese();
  // ⚠️ Ha a koino születését nem ismerjük, nincs mit betartatnunk: egy tag mindig ismeri (a tagsági lánca végén van), tehát
  // ilyenkor a készülék vagy még nem tag (a saját belépésén kívül nincs mit adnia), vagy egy születés nélküli, régi koinot tart —
  // azt nem zárhatjuk be utólag úgy, hogy senki ne kaphasson belőle.
  if (!szuletes) return { szabad: true, ok: 'a koino születése ismeretlen' };
  // ⛔⛔ D131 (Csaba, 2026-11-28: „hadjuk el a nyitottat”): MINDEN KOINO ZÁRT — a nyílt ág (a D109 KK5 és a D121 MH7 nyílt kapuja)
  // megszűnt. Egy régi, `zart: false` születésű koinot is zártként kezelünk (D131/3: a zártság csak azt dönti el, kinek adja ki a
  // készülék a tartalmat — a számítás nem használja).
  // A társ személye: a most bizonyított, vagy a tábla-kulcsához kötött.
  let szemely = ki;
  if (!szemely && typeof tabla?.alairo === 'string') {
    const k = (await azonossagokOlvasasa())[tabla.alairo];
    // ⭐⭐ D128 (③c): a saját nevemhez kötött, de készülék nélküli (a ③c előtti) kötés nem ismert — egyszer újra kérjük.
    if (k && typeof k.sz === 'string' && (k.sz !== szerzo || typeof k.k === 'string')) {
      szemely = { sz: k.sz, h: typeof k.h === 'string' ? k.h : null };
    }
  }
  const sajatH = await sajatHorgonyom();
  const szeletek = [...new Set([szuletes?.azonosito, szemely?.h, sajatH].filter((x) => typeof x === 'string'))];
  if (!szemely) return { szabad: false, kell: true, szeletek, ok: 'ismeretlen társ' };
  if (ki && typeof tabla?.alairo === 'string') await azonossagKotese(tabla.alairo, ki.sz, ki.h ?? null, ki.k ?? null);
  await sajatKeszulekTanusitvanya(ki);
  const r = await tagsagItelete(szemely, csomag);
  if (r.igen) return { szabad: true, tag: true, ok: r.ok };
  // ⭐ Ha csomagot még nem láttunk tőle, kérjük (a következő kör, vagy a kérelemben a `KELL`).
  return { szabad: false, kell: !csomag, szeletek, ok: r.ok };
}

/**
 * Tag-e a társ (a személye, a horgonyával)? A láncát a táramból gyűjtöm (a horgonyától), és ha hozott csomagot, azzal együtt.
 * ⛔ A koino születése (a MIÉNK) az első: egy hamis koino-létrehozás a csomagban így nem ad tagságot; és a szerző horgonyai
 * közül csak az számít, amit ő maga írt alá (`szerzoTagsaga`) — más horgonyát megnevezni nem elég. Az igazolt tagot
 * megjegyzi (`tagEmlek`).
 * @returns {Promise<{igen: boolean, ok: string}>}
 */
async function tagsagItelete(szemely, csomag = null) {
  if (!szemely || typeof szemely.sz !== 'string') return { igen: false, ok: 'nincs személy' };
  if (tagEmlek.has(szemely.sz)) return { igen: true, ok: 'tag' };
  const szuletes = await koinoSzuletese();
  const lista = szuletes ? [szuletes] : [];
  if (typeof szemely.h === 'string') lista.push(...await tagsagiEsemenyekGyujtese(tar, KOINO, szemely.h));
  // ⭐⭐ D128: a csomag a lánca és a saját készülékének tanúsítványát is hozza (`tanusitvanyok`), a tár is tudhatja.
  const csomagKereso = async () => tanusitvanyKereso(Array.isArray(csomag?.adat?.lanc) ? csomag.adat.lanc : [], tar,
    Array.isArray(csomag?.adat?.tanusitvanyok) ? csomag.adat.tanusitvanyok : []);
  if (csomag && csomag.tipus === TAGSAGI_CSOMAG && csomag.szerzo === szemely.sz && esemenyKoinoja(csomag) === KOINO
    && (await esemenyEllenorzese(csomag, { tanusitvany: await csomagKereso() })).rendben
    && (await tagsagiCsomagEllenorzese(csomag, tar)).rendben
    && (await bekapcsolodasokEllenorzese(csomag.adat?.lanc, tar)).rendben) {   // ⛔ D118 (④a)
    lista.push(csomag);
  }
  // ⭐ D118 (a kézi próba 4. lelete): a bekapcsolódó a BEKAPCSOLÓDÁSÁT mutatja fel (a horgonya — csomagot nem ad ki) — ugyanaz az
  // ellenőrzés, mint a csomagban utazóé: hiteles, az övé, ennek a koinonak a bekapcsolódása, és a koino és a szülő születésével
  // igazolt (a tagsága a szülőben — D132: bármikori).
  if (csomag && csomag.tipus === 'Bekapcsolodas' && csomag.szerzo === szemely.sz && csomag.azonosito === szemely.h
    && esemenyKoinoja(csomag) === KOINO && (await esemenyEllenorzese(csomag, { tanusitvany: (k) => tar.tanusitvany(k) })).rendben
    && (await bekapcsolodasokEllenorzese([csomag], tar)).rendben) {
    lista.push(csomag);
  }
  const r = szerzoTagsaga(tagsagiIndex(lista, KOINO), szemely.sz);
  if (r.igen) tagEmlek.set(szemely.sz, true);
  return { igen: !!r.igen, ok: r.ok };
}

/** A tagsági csomagom a bizonyításhoz — ha tag vagyok és még nincs (vagy rövidebb láncot kaptam), most adom ki. */
async function sajatTagsagiCsomagja() {
  const h = await sajatHorgonyom();
  if (!h) return null;
  const r = await tagsagiCsomagKiadasa(kornyezet).catch(() => null);
  if (r?.esemeny) return r.esemeny;
  // ⭐ D118 (a kézi próba 4. lelete, 2026-10-25): a BEKAPCSOLÓDÓ nem ad ki tagsági csomagot (a horgonya maga a bizonyíték) — a
  // kapunak a BEKAPCSOLÓDÁSÁT mutatja fel, a társ a koino és a szülő születésével ellenőrzi (`tagsagItelete`). Különben a zárt
  // gyermek kapuja a bekapcsolódás utáni első cserén nem tagnak látta (a bekapcsolódás épp abban a cserében érkezett), és csak az
  // azonosság-szelete ment át — a hozott gondolatai a következő cserén.
  const horgonyEsemeny = await tar.esemeny(h);
  if (horgonyEsemeny?.tipus === 'Bekapcsolodas' && horgonyEsemeny.szerzo === szerzo) return horgonyEsemeny;
  const sajat = (await entitasEsemenyei(tar, KOINO, h))
    .filter((e) => e.tipus === TAGSAGI_CSOMAG && e.szerzo === szerzo)
    .sort((a, b) => b.sorszam - a.sorszam);
  return sajat[0] ?? null;
}

/**
 * ⭐ A SZEMÉLYEM A MUNKÁHOZ: a személyes aláíró (a rés-réteg hívja a kézfogás átiratával), a tagsági csomagom és a kapu.
 * Minden munka (csere, szelet, kérelem) ezt viszi.
 */
async function azonossagBeallitasa() {
  const h = await sajatHorgonyom();
  // ⭐ D109 (KK3): a tábla-kulcs is — a kérelemben a kiszolgáló ebből tudja, hogy a kötése vagyok-e (a kiszolgálási kerethez).
  const tabla = await tablaKulcsBiztositasa();
  return {
    tablaKulcs: nyilvanosResz(tabla),
    tablaAlairo: (atirat) => kezfogasAlairasa(tabla, atirat),
    // ⭐⭐ D128 (③): a készülékem írja alá, a tanúsítványa (az azonosság kulcsától) köti a személyemhez.
    szemelyesAlairo: (atirat) => ({ sz: szerzo, k: KESZULEK, t: kulcspar.tanusitvany, ...(h ? { h } : {}),
      a: szemelyesKezfogasAlairasa(keszulekJwk, KOINO, atirat) }),
    tagsagiCsomag: sajatTagsagiCsomagja,
    // ⭐⭐ D122: a meghívóm bizonyítéka a kapu személy-körébe (ha egy meghívóval léptem be, és még nem vagyok tag)
    meghivoBizonyitek: meghivoBizonyitekom,
    zartKapu: tarsKapuja,
    // ⭐⭐ D128 (③d): a koino-lista — csak a saját készülékemnek, és csak tőle
    sajatKeszulekE: sajatKeszulekKotese, koinoLista: sajatKoinoListam, koinoListaFogadasa: tarsKoinoListaja,
    // ⭐ (2026-12-10): a meghívó gépe szerint a meghívóm már elfogyott — feljegyzem (a lap és a `tagsag` kimondja)
    meghivoElfogyott: meghivoElfogyottFeljegyzese
  };
}

/**
 * ⭐⭐ D95/2: A TAGSÁGI KÍSÉRŐK — akinek a tagságát a vállalt szeleteimben nem tudom, annak a csomagját a cserében kérem
 * (`tagsagKisero.js`); a kapott csomag ugyanazon a kapun megy be. A jegyzék (`tagsagfuggo.json`) helyi, korlátos, lejár.
 * ⭐ Az `ismert` a kapu tag-emléke: amit az egyik bizonyított, azt a másik is tudja.
 */
const tagsagKerdes = tagsagKerdo({ tar, koino: KOINO, tarolo: tagsagFuggoTarolo(KOINO), koinoSzuletes: koinoSzuletese,
  mentes: (lista) => beolvasztas(tar, lista, KOINO), ismert: tagEmlek, sajatSzerzo: szerzo });

/** A csere beállításai a tagsági kísérőkhöz (a `parbeszed` hívja őket). */
function tagsagBeallitasai() {
  return {
    tagsagFuggo: () => tagsagKerdes.fuggoDarab(),
    tagsagKerdesek: (ujak) => tagsagKerdes.kerdesek(ujak),
    tagsagValasz: async (szerzok) => tagsagiKiserok(tar, KOINO, szerzok, { koinoSzuletes: await koinoSzuletese() }),
    tagsagFogadas: (esemenyek, kert) => tagsagKerdes.fogadas(esemenyek, kert)
  };
}

// ===================================
// ⭐⭐ D99 (a D71 (iii) — Csaba: „legyen az (A)”, 2026-10-10): TÁRSANKÉNT EGY CSERE A FÉL KÖRÖN BELÜL, HA NINCS ÚJDONSÁGOM
// ===================================
//
// Terepen (72. mérés) egy társpár között percenként KÉT csere ment (mindkét gép a saját körében hívta a másikat — ~6,5 MB/nap
// „nincs újdonságra”), és ha a két kör egy másodpercre járt egymástól, a második csere az első végébe csúszott, és 10 mp-re
// elakadt. ⭐ A szabály: ha egy társsal a legutóbbi fél körön belül már lement egy sikeres csere (bárki kezdte), és azóta
// NÁLAM nem változott semmi (a társankénti emlékezet feljegyzése óta a táramba nem került esemény — D98/1), a saját körömben
// nem hívom. Akinek van mondanivalója, az hív (a 47. mérés: így a hír nem lassul). ⚠️ Csak a tábla-aláíróval ismert társra
// (kötés, raj); a névtelen cím (friss, induló) a régi módon.

/** Tábla-aláíró → a legutóbbi sikeres csere vége (a folyamat memóriájában; újraindításkor üres — akkor a régi mód). */
const utolsoCsereTarssal = new Map();

/** Kihagyható-e a társ ebben a körben (D99)? */
async function csereKihagyhato(alairo, felKor) {
  if (typeof alairo !== 'string') return false;
  const ido = utolsoCsereTarssal.get(alairo);
  if (!ido || Date.now() - ido > felKor) return false;
  try {
    const f = await emlekezetTarolo(KOINO, alapHely()).olvas(alairo);
    const a = tar.allas?.();
    if (!f || !a || f.g !== a.g || !Number.isSafeInteger(f.n) || f.n > a.n) return false;
    // ⭐ Egyetlen új esemény is „van mondanivalóm” (a korlát 0: a tár vége óta egy sem).
    return !!tar.valtozottSzeletek?.(f.n, 0);
  } catch {
    return false;
  }
}

/**
 * ⭐ A FÜGGŐ KÉRELEM választása egy társhoz — a munka elején (`resMunka`; D119 ④c óta külön függvény: a család közös koinoinak
 * munkája is ezzel kezd, a saját állapotával). Semmit nem ír.
 * @returns {Promise<{fk?: Object, sorozat?: Array<Object>}|null>}
 */
async function fuggoKerelemValasztasa(allapot, tars) {
  // ⭐⭐ D92/1: FÜGGŐ KÉRELEM ehhez a társhoz? — a célja ez a cím, vagy egy ismeretlen bekopogó, miközben
  // kopogtatunk (a tartó a kopogtató témáján látta, hogy kérünk tőle). Akkor a csere helyett a kérelem fut.
  // ⚠️ (2026-10-19, a ⑦b próba megnevezett bukása): a „már próbáltuk” jel IDŐRE szól, nem a futás végéig — egy
  // átmenetileg néma tartó (épp indul, terhelt: „a másik fél nem válaszol”) különben a kérelem lejáratáig (két óra) nem
  // kapna újra esélyt ettől a futó őrjárattól. Ugyanazt a társat ugyanazzal a kérelemmel legfeljebb kétpercenként.
  allapot.kerelemProbaltak ??= new Map();
  const ny = await kerelmekOlvasasa();
  // ⭐⭐ D130 (④c3): a pótló kérdezése egy jelöltnek egyszer szól — aki már felelt (a pótlás jegyzékében), azt nem kérdezzük újra
  let kerdezettek = null;
  if (ny.fuggo.some((x) => x.fajta === 'felkeres' && x.kerdes)) {
    try { kerdezettek = new Set(Object.keys((await koinonPotlasTarolo(KOINO).olvas()).folyik?.jeloltek ?? {})); } catch { kerdezettek = null; }
  }
  const nemProbalt = (x) => !(x.fajta === 'felkeres' && x.kerdes && kerdezettek?.has(tars.cim + ':' + tars.port))
    && ujraProbalhato(allapot.kerelemProbaltak, x.az + '|' + tars.cim + ':' + tars.port, Date.now(), KERELEM_UJRAPROBA);
  // ⭐ A ⑦ terepi próba lelete: a társ a KÖTÉSE szerint is (ha ez a cím egy kötésem címe) — a kérelem célja lehet a régi címe.
  const kotes = await tarsKotese(tars);
  // ⭐ D102 (J4): a társ azt viszi, amelyiknek a céllistáján ő áll a legelöl (a már próbáltakat kihagyva).
  let fk = tarshozIllo(ny, tars.cim, tars.port, (x) => !nemProbalt(x), kotes);
  // ⭐ D102 (J3): ha több fejléc- vagy törzs-kérelem is hozzá szól, egy SOROZATBAN megy (egy kapcsolaton).
  const sorozatba = (x) => x.fajta === 'fejlecek' || x.fajta === 'torzs';
  if (fk && sorozatba(fk)) {
    const sorozat = tarshozIllok(ny, tars.cim, tars.port, (x) => !nemProbalt(x) || !sorozatba(x), SOROZAT_KORLAT, kotes);
    if (sorozat.length > 1) return { sorozat };
  }
  // ⭐ A ház (D100): a „miközben kopogtatunk” pontosan — a kérelem egy kopogtató témáján TÉNYLEG jelentkeztünk (az
  // őrjárat címjegyzék-köre: `bejelentettKopogtatok`). A lap magától ír be kérelmet; e nélkül minden új bekopogó (egy
  // csatlakozó készülék kézi cseréje is) a csere helyett egy kérelmet kapna, amit nem tud kiszolgálni (mérve).
  const kopogtattunk = (x) => x.kopogtatok.some((k) => allapot.bejelentettKopogtatok?.has(k.fajta + ':' + k.kulcs));
  // ⭐⭐ D130 (④c3): az igazi felkérés csak a kiválasztott jelöltnek — egy bekopogó csak az ő IP-jéről lehet ő (a NAT portot válthat);
  // a kérdezés bárkinek, aki a minta párján meglátott (ő a minta egy hirdetője)
  if (!fk && tars.bekopogo) fk = ny.fuggo.find((x) => kopogtattunk(x) && nemProbalt(x)
    && (x.fajta !== 'felkeres' || x.kerdes === true || x.celok.some((c) => c.hoszt === tars.cim))) ?? null;
  return fk ? { fk } : null;
}

/**
 * ⭐ A ⑦ terepi próba lelete (2026-11-01): a társ KÖTÉSE, ha ez a cím egy kötésem (legfeljebb `KOTES_CIM_KORLAT`) címe — a
 * tábla-aláírója és az ismert címei —, különben null. A függő kérelem célja így a régi címén is illik rá (a kötés követi a
 * címváltást, a kérelem célja nem).
 * @returns {Promise<{alairo: string, cimek: Array<{hoszt: string, port: number}>}|null>}
 */
async function tarsKotese(tars) {
  let jegyzek;
  try { jegyzek = await kotesTaram().olvas(); } catch { return null; }
  const k = (jegyzek ?? []).find((x) => typeof x?.alairo === 'string'
    && kotesCimei(x).some((c) => c.hoszt === tars.cim && Number(c.port) === Number(tars.port)));
  return k ? { alairo: k.alairo, cimek: kotesCimei(k).map((c) => ({ hoszt: c.hoszt, port: Number(c.port) })) } : null;
}

/**
 * ⭐⭐ D119 (④b): A KÖR KOINO-SZINTŰ CÉLJAI — a raj (D97/2), a befejezetlen fájlok további tartói (D114), a függő kérelmek
 * céljai és a kopogtatók (D92/1), a továbbított kérelmek válaszának címzettjei (D92/1 (c)). A családi őrjárat a család minden
 * példányától elkéri (a készülék-szintű célok — a kötések, a friss és az induló címek — egyszer, az őrjáratban).
 * @param {Object} allapot - a példány munka-állapota
 * @param {Array<{hoszt: string, port: number, alairo: string|null}>} celok - a kör eddigi céljai (a fájl-források korlátjához)
 * @returns {Promise<{celok: Array<{hoszt: string, port: number, alairo: string|null}>, fajlForrasok: Set<string>}>}
 */
async function korCeljaim(allapot, celok) {
  const kk = allapot.koinoJel ?? '';
  const ki = [];
  const fajlForrasok = new Set();
  // ⭐⭐ D97/2: A RAJ A KÖRBEN — a szigorú (b) alatt a vállalt szeleteim tartói (előbb a változottaké, aztán a forgatás).
  try {
    for (const c of await rajKorCeljaim(allapot)) ki.push({ hoszt: c.hoszt, port: c.port, alairo: c.alairo });
  } catch (hiba) { console.warn('a raj-célok összeállítása nem sikerült', { ok: hiba.message }); }
  // ⭐⭐ D114 (T2 (B) — Csaba: „Aktívan, korlátosan”): a BEFEJEZETLEN (több szeletes) hiányzó fájlok további ismert
  // tartói — körönként legfeljebb kettő, egy fájlhoz a körben lévőkkel együtt legfeljebb három. A randevújuk a közös
  // munkán ugyanazt a fájlt hozza: a fájl több forrásból jön, és a teher a tartók között oszlik meg.
  try {
    const aktiv = await aktivFajlForrasCeljai([...celok, ...ki]);
    for (const c of aktiv) { ki.push({ hoszt: c.cim, port: c.port, alairo: c.alairo }); fajlForrasok.add(c.alairo); }
    if (aktiv.length) {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + kk + aktiv.length + ' fájl-forrást is hívok — egy befejezetlen fájl további'
        + ' tartói (D114)' + SZIN.vege);
    }
  } catch (hiba) { console.warn('a fájl-források összeállítása nem sikerült', { ok: hiba.message }); }
  // ⭐⭐ D92/1: a FÜGGŐ KÉRELMEIM céljai (a tartók, akiktől kérek) — és a KOPOGTATÓK (akik a kopogtató
  // témáimon jelezték, hogy tőlem kérnek): mindkét fél kopog, így a rés két NAT között is megnyílik.
  const ny = lejartakKivetele(await kerelmekOlvasasa(), Date.now());
  await kerelmekIrasa(ny);
  for (const c of fuggoCelok(ny)) ki.push({ hoszt: c.hoszt, port: c.port, alairo: c.alairo ?? null });
  // ⭐ D92/1 (c): akinek egy továbbadott kérelem válaszát viszem vissza.
  tovabbitasokTakaritasa();
  for (const t of tovabbitasok.values()) if (t.valasz) ki.push({ hoszt: t.honnan.cim, port: Number(t.honnan.port), alairo: null });
  for (const [kulcs, k] of allapot.kopogtatok ?? new Map()) {
    if (k.lejar < Date.now()) { allapot.kopogtatok.delete(kulcs); continue; }
    ki.push({ hoszt: k.cim, port: k.port, alairo: null });
  }
  return { celok: ki, fajlForrasok };
}

/**
 * ⭐⭐ D119 (④d): A KOINO HÁZTARTÁSA az őrjárat háttér-munkájában — a címjegyzék-kör (a hirdetés, a kopogtatók), a
 * felszabadítás, az előléptetés, a csomagok, a tömörítés, a kereső-tár, a felderítés, a fájl-tár és a postafiók. A
 * családi őrjárat a család minden példányára sorban lefuttatja (a saját munka-állapotával — a kopogtatói ott élnek).
 * @param {Object} allapot - a példány munka-állapota (a fő koinoé az őrjárat `res`-e)
 * @param {{port: number, sikeres: number}} kor - a kapu portja és a kör eredménye (a felszabadításhoz)
 */
async function orjaratHazimunkaja(allapot, { port, sikeres }) {
  const kk = allapot.koinoJel ?? '';   // a napló a nem fő koino sorait megjelöli
  // ⭐⭐ D130 (⑤a): a terep fent-szakasza (csak a `terep be` után — a külső címem lenyomatával)
  await terepFent(allapot.sajatKulsoUdp ?? null);
  // ⭐⭐ D91/3: A CÍMJEGYZÉK HIRDETÉSE — ~20 percenként (a háló 30–60 perc alatt felejt, 58. mérés): a saját
  // gyökér-darabom, és a beállítás szerint néhány vállalt szeletem. ⚠️ Segédeszköz: a hibája nem dönti el a kört.
  // ⚠️ A HÁTTÉRBEN: egy bejelentés 7–17 mp (58. mérés) — a kört nem tarthatja fel, és egyszerre egy fut.
  // ⭐ D92/1: ha egy függő kérelem kopogtató témáján még nem jelentkeztünk, nem várunk 20 percet.
  // ⭐⭐ D130 (④d3): a pótlás közvetlen próbája — ha kevés jelölt felelt, most jelentkezik a minta párján (lent a kör ezért előre jön)
  try {
    const p = await potlasKozvetlenKor(allapot);
    if (p) {
      const d = koinonDarabBol(p.kulcs);
      kiir(SZIN.halvany + '  🧺 ' + ora() + ' ' + kk + 'pótlás (' + d.melyseg + ':' + d.darab + '): a közvetlen kopogásra ' + p.felelt
        + ' jelölt felelt a ' + p.kozvetlen + '-ből (' + KOINON_KOZVETLEN_KOROK + ' kör) — a minta párján is jelentkezem (a ' + p.minta
        + ' gyökér-darab hirdetői; a NAT mögöttiek ott látnak meg — D130 ④d3)' + SZIN.vege);
    }
  } catch (hiba) { console.warn('a pótlás közvetlen próbája most nem ment', { ok: hiba.message }); }
  if (!allapot.hirdetesFut) {
    const kellene = fuggoKopogtatok(await kerelmekOlvasasa()).map((k) => k.fajta + ':' + k.kulcs);
    if (kellene.some((k) => !(allapot.bejelentettKopogtatok ?? new Set()).has(k))) allapot.utolsoHirdetes = 0;
    // ⭐⭐ D130 (④d1 — `koinon_atvizsgalas.md` 13., 1. pont): egy ÚJ felkérés (a hiányt a címjegyzék-kör nézi meg) és egy MEGJÖTT segítő
    // kosár (a kör hirdeti) sem vár 20 percet — a D92/1 szabályának párja: egyszer, egy DHT-kör felkérésenként
    try {
      allapot.latottFelkeresek ??= new Set();
      const ujak = Object.entries((await koinonSzerepTarolo(KOINO).olvas()).fuggo).map(([k, x]) => k + '|' + (x?.ido ?? 0))
        .filter((k) => !allapot.latottFelkeresek.has(k));
      if (ujak.length) { for (const k of ujak) allapot.latottFelkeresek.add(k); allapot.utolsoHirdetes = 0; }
    } catch { /* a szerep-jegyzék segédeszköz */ }
    // a még nem hirdetett segítő kosaraim (a legutóbbi címjegyzék-körből): ha valamelyikből már van eseményem a TÁRAMBAN (a függő kérelem
    // az átmeneti tárba hozza, a fő tárba a csere vagy az előléptetés — ezért nem a kérelem megjöttét figyelem), a kör előre jön
    if (allapot.varoKosarak?.length) {
      try {
        const { kosaronkent } = await koinonTerhem();
        if (allapot.varoKosarak.some((k) => (kosaronkent.get(k) ?? 0) > 0)) { allapot.varoKosarak = []; allapot.utolsoHirdetes = 0; }
      } catch { /* a teher segédeszköz */ }
    }
  }
  if (!allapot.hirdetesFut && Date.now() - (allapot.utolsoHirdetes ?? 0) >= HIRDETES_KOZ) {
    allapot.utolsoHirdetes = Date.now();
    allapot.hirdetesFut = cimjegyzekKor(allapot.sajatKulsoUdp?.port ?? port, { kulso: allapot.sajatKulsoUdp ?? null, kapuPort: port })
      .then(async (h) => {
        // ⚠️ A „nem értem el a DHT-t" és a „senki nem tárolta" két külön dolog (a 40. mérés tanulsága).
        const tarolt = h.eredmeny.filter((e) => e.tarolta > 0).length;
        const elerte = h.eredmeny.some((e) => e.probalt > 0);
        kiir(SZIN.halvany + '  📇 ' + ora() + ' ' + kk + 'címjegyzék: ' + (elerte
          ? tarolt + '/' + h.eredmeny.length + ' téma a DHT-n (' + ((h.forgalom.ki + h.forgalom.be) / 1024)
            .toFixed(1) + ' KB)'
          : 'a DHT most nem érhető el (egyetlen gép sem felelt) — a raj ettől még működik') + SZIN.vege);
        // ⭐⭐ D130 (④b): a kosaraim tartói (csak ha a DHT felelt — különben a szám semmit nem mondana)
        if (elerte) {
          for (const x of h.kosarak ?? []) {
            const d = koinonDarabBol(x.kulcs);
            kiir((x.latott < x.cel ? SZIN.nem : SZIN.halvany) + '  🧺 ' + ora() + ' ' + kk + 'a koinon-kosaram (' + d.melyseg + ':'
              + d.darab + '): ' + kosarSzamlalasSzovege(x) + SZIN.vege);
          }
        }
        // ⭐⭐ D130 (④d1): a még nem hirdetett segítő kosaraim — a házimunka figyeli, mikor jön meg az adatuk
        allapot.varoKosarak = h.varoKosarak ?? [];
        // ⭐⭐ D130 (④c4 — KO18 (C)): a kettéválás (egyszer mondja ki) és az örökölt kosarak átadása
        if (h.kettevalas && h.kettevalas.ido > (allapot.kimondottKettevalas ?? 0) && Date.now() - h.kettevalas.ido < 24 * 3600 * 1000) {
          allapot.kimondottKettevalas = h.kettevalas.ido;
          kiir(SZIN.halvany + '  🧺 ' + ora() + ' ' + kk + kettevalasSzovege(h.kettevalas) + SZIN.vege);
        }
        for (const x of h.atadott ?? []) {
          const d = koinonDarabBol(x.kulcs);
          kiir(SZIN.halvany + '  🧺 ' + ora() + ' ' + kk + 'az örökölt ' + d.melyseg + ':' + d.darab + ' kosarat átadtam: nélkülem is a cél'
            + ' látszott ' + KOINON_ATADAS_SOR + ' egymás utáni ellenőrzésen (most ' + kosarSzamlalasSzovege(x) + '; KO18 (C))' + SZIN.vege);
        }
        // ⭐⭐ D130 (④c2): a leadott szerepek (a keret fölött) és a felkérések sorsa
        for (const k of h.leadott ?? []) {
          const d = koinonDarabBol(k);
          kiir(SZIN.nem + '  🧺 ' + ora() + ' ' + kk + 'a keretem fölött: a ' + d.melyseg + ':' + d.darab + ' segítő szerepét leadtam'
            + ' (D130 ④c2)' + SZIN.vege);
        }
        for (const x of h.felkeresek ?? []) {
          kiir((x.eredmeny === 'vallaltam' ? SZIN.jo : SZIN.halvany) + '  🤝 ' + ora() + ' ' + kk + felkeresEredmenySzovege(x) + SZIN.vege);
        }
        // ⭐⭐ D130 (④c3): a pótlás — a sorsolás (ha nem én pótolok, halványan), az indulás, és a folyó pótlás döntése
        const pj = (k) => { const d = koinonDarabBol(k); return d ? d.melyseg + ':' + d.darab : '?'; };
        for (const s of (h.potlas?.sorsolt ?? []).filter((y) => !y.nyert)) {
          kiir(SZIN.halvany + '  🧺 ' + ora() + ' ' + kk + 'pótlás (' + pj(s.kulcs) + '): ' + s.latott + ' tartó látszik (a cél ' + s.cel
            + '), sorsoltam (1/' + Math.max(1, s.latott) + ') — most nem én pótolok' + SZIN.vege);
        }
        if (h.potlas?.indult) {
          kiir((h.potlas.indult.eredmeny === 'indult' ? SZIN.jo : SZIN.halvany) + '  🧺 ' + ora() + ' ' + kk + 'pótlás ('
            + pj(h.potlas.indult.kulcs) + '): ' + potlasIndulasSzovege(h.potlas.indult) + SZIN.vege);
        }
        if (h.potlas?.dontes) {
          kiir((h.potlas.dontes.valasztott ? SZIN.jo : SZIN.nem) + '  🧺 ' + ora() + ' ' + kk + 'pótlás (' + pj(h.potlas.dontes.kulcs) + '): '
            + potlasEredmenySzovege(h.potlas.dontes) + SZIN.vege);
        }
        // ⭐⭐ D92/1: akik a kopogtató témáimon jelezték, hogy tőlem kérnek — a következő körökben feléjük is
        // kopogok (30 percig). A saját címemet kihagyom.
        allapot.bejelentettKopogtatok = new Set(h.bejelentett);
        allapot.kopogtatok ??= new Map();
        allapot.kopogtatoTiltott ??= new Map();
        const sajat = allapot.sajatKulsoUdp ? allapot.sajatKulsoUdp.cim + ':' + allapot.sajatKulsoUdp.port : null;
        // ⭐⭐ M3 (a): a 3 kör óta néma kopogtató címek 6 óráig tiltottak (a DHT zaja) — se nem cél, se nem „kérő vár rám”
        let ujKopogtato = 0, kiszurt = 0;
        for (const k of h.kopogtatok) {
          const kulcs = k.cim + ':' + k.port;
          if (kulcs === sajat || ((/^127\./.test(k.cim) || k.cim === '::1') && k.port === port)) continue;
          const r = kopogtatoFelvetele(allapot.kopogtatok, allapot.kopogtatoTiltott,
            { cim: k.cim, port: k.port, lejar: Date.now() + KOPOGTATO_ELEVULES, forras: 'dht' }, Date.now());
          if (r === 'uj') ujKopogtato++;
          else if (r === 'tiltott') kiszurt++;
        }
        if (ujKopogtato || h.bejelentve || kiszurt) {
          kiir(SZIN.halvany + '  🚪 ' + ora() + ' ' + kk + 'kopogtatás: ' + [ujKopogtato ? ujKopogtato + ' kérő vár rám' : '',
            h.bejelentve ? h.bejelentve + ' témán jelentkeztem' : '',
            kiszurt ? kiszurt + ' néma címet kihagytam (3 kör óta nem nyílt rés — zaj)' : ''].filter(Boolean).join(' · ') + SZIN.vege);
        }
        // ⭐ D107 L2 (③c): a régióm többi tartója ugyanígy a kör céljai közé (a csere a közös régiót egyezteti).
        // ⛔ A kopogtatók UTÁN (mérve — a D92/1 kopogtatás-próba): ha előbb jön, egy kérő, aki a régiómnak is
        // tartója, már ismertnek látszik, és a „kérő vár rám” jelzés elmarad.
        let ujRegioTars = 0;
        for (const k of h.regioTarsak ?? []) {
          const kulcs = k.cim + ':' + k.port;
          if (kulcs === sajat || ((/^127\./.test(k.cim) || k.cim === '::1') && k.port === port)) continue;
          if (kopogtatoFelvetele(allapot.kopogtatok, allapot.kopogtatoTiltott,
            { cim: k.cim, port: k.port, lejar: Date.now() + KOPOGTATO_ELEVULES, forras: 'dht' }, Date.now()) === 'uj') ujRegioTars++;
        }
        if (ujRegioTars) {
          kiir(SZIN.halvany + '  🔍 ' + ora() + ' ' + kk + 'a kereső-régióm ' + ujRegioTars + ' további tartója a DHT-n — a kör'
            + ' céljai közé' + SZIN.vege);
        }
        // ⭐⭐ M8: a meghívóm rekesze
        if (h.rekesz) {
          kiir(SZIN.halvany + '  📮 ' + ora() + ' ' + kk + 'a meghívóm rekeszébe kiírtam a címeimet ('
            + (h.rekesz.tarolta > 0 ? h.rekesz.tarolta + ' gép tárolta' : 'egyetlen gép sem tárolta — a DHT most nem érhető el')
            + ')' + SZIN.vege);
        }
        // ⭐ M7: ha jelentkeztem (a rekeszben vagy a meghívóm készülék-témáján), a lap sávja kimondja
        await belepesJelentkezesFeljegyzese(h.bejelentesek, h.rekesz);
      })
      .catch((hiba) => {
        kiir(SZIN.halvany + '  ⚠ ' + kk + 'a címjegyzék hirdetése most nem sikerült: ' + hiba.message + SZIN.vege);
      })
      .finally(() => { allapot.hirdetesFut = null; });
  }

  // ⭐⭐ M8 (+ M2): A MEGHÍVÓIM REKESZEI — az élő meghívóim közül, amelyiké esedékes (az első órában 2, az első napban 5, utána 10
  // percenként), a rekeszét megnézem (BEP 44, a háttérben — egy keresés ~16 mp, 87. mérés); ha a belépője kiírta a címeit, a kör
  // céljai közé veszem őket (30 percig, mint a kopogtatókat). B5 (a): a „Meghívóim” ebből mondja, hogy jelentkezett.
  try { await meghivoRekeszekKore(allapot, port, kk); }
  catch (hiba) { kiir(SZIN.halvany + '  ⚠ ' + kk + 'a meghívóim rekeszét most nem néztem meg: ' + hiba.message + SZIN.vege); }

  // ⭐⭐ D132 (①c (A)): a halasztott bekapcsolódás — ha a meghívóm bekapcsolódásra szólt, és a gyermek születése azóta megjött.
  try { await halasztottBekapcsolodas(kk); }
  catch (hiba) { kiir(SZIN.halvany + '  ⚠ ' + kk + 'a halasztott bekapcsolódás most nem ment: ' + hiba.message + SZIN.vege); }

  // ⭐⭐ M7: a belépés követése — ha egy meghívóval léptem be ide, és közben tag lettem: a lap „bent vagy”-a és az értesítés.
  try { await belepesKovetese(kk); }
  catch (hiba) { kiir(SZIN.halvany + '  ⚠ ' + kk + 'a belépés követése most nem sikerült: ' + hiba.message + SZIN.vege); }

  // ⭐⭐ ÉS A HÁZTARTÁS: az elakadt tudatpontok visszavétele (2026-09-07).
  // A készülék magától könyvel — de csak megülepedés után, mert egy késve érkező,
  // határidőn belüli szavazat még visszafordíthatja a törlést. ⚠️ A csere UTÁN
  // fut, nem előtte: így a friss események már beleszámítanak a döntésbe.
  try {
    // ⭐ A KÖR EREDMÉNYE DÖNTI EL, HOGY VOLT-E BULI: ha egyetlen társ sem felelt, ez
    // a kör nem bizonyít semmit — a néma kör nem buli.
    await elakadtPontokFelszabaditasa(true, MEGULEPEDES_BULIK, sikeres);
  } catch (hiba) {
    // Best-effort: a könyvelés hibája NE akassza meg az őrjáratot.
    kiir(SZIN.halvany + '  ⚠ a felszabadítás most nem sikerült: ' + hiba.message + SZIN.vege);
  }

  // ⭐ B/2: az előléptetés (ami az átmenetiben van, de már vállalom) — körönként.
  try { await atmenetiElolepetese(); } catch (hiba) {
    kiir(SZIN.halvany + '  ⚠ az előléptetés most nem sikerült: ' + hiba.message + SZIN.vege);
  }
  // ⭐⭐ D128 (②e3): a segítő készüléke — a várakozás utáni véglegesítés és a teljes helyreállítás bevitele — körönként.
  try {
    const g = await helyreallitasokGondozasa(kornyezet, { most: Date.now() + (Number.parseInt(process.env.KOINO_ORAELTOLAS ?? '0', 10) || 0) });
    if (g.veglegesitettek.length || g.bevittek.length) {
      kiir('  helyreállítás: ' + g.veglegesitettek.length + ' véglegesítve, ' + g.bevittek.length + ' bevíve a koinoba');
    }
  } catch (hiba) {
    kiir(SZIN.halvany + '  ⚠ a helyreállítások gondozása most nem sikerült: ' + hiba.message + SZIN.vege);
  }
  // ⭐⭐ D128 (③c): a nekem szóló keret-átadások átvétele — körönként.
  try {
    const a = await keretAtvetelekGondozasa(kornyezet);
    if (a.atvetelek.length) kiir('  ' + kk + 'keret: ' + a.atvetelek.length + ' átadást átvettem egy másik készülékemtől');
  } catch (hiba) {
    kiir(SZIN.halvany + '  ⚠ a keret átvétele most nem sikerült: ' + hiba.message + SZIN.vege);
  }
  // ⭐⭐ D128 (③b — 9.12): az azonosságom kezelése (a kulcscsere, a kizárások) ebbe a koinoba — körönként (a családi őrjárat a család
  // minden koinojába; amit egy másik koinoban látott, azt a kezelés-jegyzékből hozza).
  try {
    const r = await kezelesGondozasaItt(kornyezet);
    if (r.lanc || r.kizarasok.length) {
      kiir('  ' + kk + 'kezelés: ' + (r.lanc ? 'a kulcscsere' : '') + (r.lanc && r.kizarasok.length ? ' és ' : '')
        + (r.kizarasok.length ? r.kizarasok.length + ' kizárás' : '') + ' bekerült ebbe a koinoba');
    }
    for (const h of r.hibak) kiir(SZIN.halvany + '  ⚠ ' + kk + 'a kezelés bevitele ide nem sikerült — ' + h + SZIN.vege);
  } catch (hiba) {
    kiir(SZIN.halvany + '  ⚠ a kezelés gondozása most nem sikerült: ' + hiba.message + SZIN.vege);
  }

  // ⭐⭐ D85 T3: A SAJÁT LEZÁRT, TÖBB ÉRINTETTES JAVASLATAIM DÖNTÉSI CSOMAGJA (a (B): a töredékekbe).
  // ⚠️ A csere UTÁN, mint a felszabadítás: a friss események már beleszámítanak. Ismételhető — ha
  // minden ott van már, nem ír semmit.
  try {
    // ⭐ D93/2: a tagsági csomagom (ha tag lettem, vagy rövidebb láncot kaptam) — a saját azonosság-szeletembe.
    try {
      const tc = await tagsagiCsomagKiadasa(kornyezet);
      if (tc.kiadva) kiir(SZIN.halvany + '  🪪 ' + ora() + ' ' + kk + 'tagsági csomag kiadva (' + tc.melyseg + '. szint)' + SZIN.vege);
      // ⭐ D94: a 2. lépcső bemondása (ha 2. lépcsős lettem, vagy új érvényes tanúsítást kaptam).
      const lb = await lepcsoBemondasKiadasa(kornyezet);
      if (lb.kiadva) kiir(SZIN.halvany + '  🪪 ' + ora() + ' ' + kk + '2. lépcső-bemondás: ' + lb.ok + SZIN.vege);
    } catch (hiba) { console.warn('a tagsági csomag kiadása nem sikerült', { ok: hiba.message }); }
    const { kiadva } = await dontesiCsomagokKiadasa(kornyezet, { csakSajat: true });
    if (kiadva.length) {
      kiir(SZIN.halvany + '  📦 ' + ora() + ' ' + kk + '' + kiadva.length + ' döntési csomag a töredékekbe'
        + ' (a lezárt, több érintettes szerkesztési és általános javaslataimhoz)' + SZIN.vege);
    }
    // ⭐ D95/1: a nagy szelet teljes tartójaként (a „mindent” beállítással) a lezárt döntések összegzése.
    const lo = await lezarasiOsszegzesekKiadasa();
    if (lo) kiir(SZIN.halvany + '  📦 ' + ora() + ' ' + kk + '' + lo + ' lezárási összegzés a nagy szeletű döntésekhez' + SZIN.vege);
    // ⭐⭐ D130 (③b): az elfogadott általános egyezmények tömör alakja (ahol a döntés teljes bemenetét tartom, és még nincs érvényes).
    try {
      const ko = await koinonOsszegzesekKiadasa();
      if (ko) kiir(SZIN.halvany + '  📜 ' + ora() + ' ' + kk + ko + ' általános egyezmény tömör alakja a koinonnak' + SZIN.vege);
    } catch (hiba) { console.warn('a tömör alak kiadása nem sikerült', { ok: hiba.message }); }
    // ⭐⭐ D130 (③d): a kapott tömör alakok ellenőrzése (a koinon-darabom tartójaként) — a döntésük a képembe
    try {
      const kf = await koinonOsszegzesekFelvetele();
      if (kf) kiir(SZIN.halvany + '  📜 ' + ora() + ' ' + kk + kf + ' tömör alakot ellenőriztem (a koinon darabjából)' + SZIN.vege);
    } catch (hiba) { console.warn('a tömör alakok ellenőrzése nem sikerült', { ok: hiba.message }); }
    // ⭐ D75/1, D73: naponta egyszer a tár tömörítése (a szigorú (b) alatt; csak az író — az őrjárat az).
    if (tar.iroE?.() && await tomoritesEsedekesE()) {
      const t = await tomoritesFuttatasa();
      if (t.kivett) kiir(SZIN.halvany + '  🗜 ' + ora() + ' ' + kk + 'tömörítés: ' + t.kivett + ' esemény az átmeneti tárba (amit már nem vállalok)' + SZIN.vege);
    }
    // ⭐ D107 L3 (④a, a ⑥ magja): óránként a kereső-tár tömörítése (a lejárt és a régióimon kívül eső kiesik).
    if (Date.now() - (allapot.keresoTomorites ?? 0) >= KERESO_TOMORITES_KOZ) {
      allapot.keresoTomorites = Date.now();
      const kt = await keresoTarTomoritese();
      if (kt) kiir(SZIN.halvany + '  🗜 ' + ora() + ' ' + kk + 'kereső-tár: ' + kt + ' bejegyzés kiesett (lejárt, vagy a régióimon kívül)' + SZIN.vege);
    }
    // ⭐ D112 ③: a felderítés köre — a futó felderítések egy lépése (rögzítés, háttér-kérések).
    try {
      const fk = await felderitesKor();
      if (fk.kert || fk.lezart.length) {
        kiir(SZIN.halvany + '  📷 ' + ora() + ' ' + kk + 'felderítés: ' + (fk.kert ? fk.kert + ' kérés' : '')
          + (fk.kert && fk.lezart.length ? ' · ' : '') + (fk.lezart.length ? fk.lezart.length + ' lezárult' : '') + SZIN.vege);
      }
    } catch (hiba) { console.warn('a felderítés köre most nem ment', { ok: hiba.message }); }
    // ⭐ D112 ① (F3): a fájl-tár kerete (ritkítva — `FAJL_TAKARITAS_KOZ`).
    try {
      const ft = await fajlTarTakaritasa();
      if (ft?.torolt) kiir(SZIN.halvany + '  🗜 ' + ora() + ' ' + kk + 'fájl-tár: ' + ft.torolt + ' nem vállalt fájl kiesett ('
        + adatMennyiseg({ bajtKuldott: ft.felszabadult }) + ' — újra elhozható)' + SZIN.vege);
    } catch (hiba) { console.warn('a fájl-tár takarítása most nem ment', { ok: hiba.message }); }
    // ⭐ D103: a postafiók és a készülék saját értesítése (zárt lapnál is — a felülettel zár alatt váltják egymást).
    try {
      const e = await orjaratErtesitesei();
      if (e.kuldve) kiir(SZIN.halvany + '  🔔 ' + ora() + ' ' + kk + '' + e.kuldve + ' értesítés a készüléken' + SZIN.vege);
    } catch (hiba) { console.warn('a postafiók most nem számolható', { ok: hiba.message }); }
  } catch (hiba) {
    kiir(SZIN.halvany + '  ⚠ a döntési csomag most nem ment ki: ' + hiba.message + SZIN.vege);
  }
}

// ⭐ D119 (③): a munka-készítő a családi (`csaladMunkaKeszito`, a gyár után): a kézfogás munkánként egy (D89/1 — a csere és a
// randevú ugyanazon a VÉDETT résen megy, az egyszeri kulcs a munka végén elvész), és a fő példány munkája után a család közös
// koinoié jön, ugyanazon a résen.

/**
 * ⭐⭐ D119 (③): a családom TÖBBI koinoja ebben a folyamatban (a nyitás `cs` jele) — a megnyitott példányok, ennek a koinonak a
 * nélkül, rendezve, korlátosan. A társ ebből (és a nyitott koinomból) tudja, mely koinoink közösek.
 */
function csaladTobbiKoinoja() {
  return [...csaladPeldanyok.keys()].filter((k) => k !== KOINO).sort().slice(0, CSALAD_KORLAT);
}

/**
 * ⭐⭐ D119 (③): A CSALÁD MÁSIK KOINOJÁNAK SZÓLÓ KÉRÉS ÁTVÉTELE — egy másik példány cseréje olvasta el az első üzenetet (a
 * kérelmet vagy egy továbbadott kérelem válaszát, ennek a koinonak a nevével), és átadja: ugyanazon a kapcsolaton, az
 * üzenetsorával, ennek a koinonak a tárából és beállításaival szolgáljuk ki (a kézfogás hitelesítése is erre a koinora).
 * @param {Object} u - az első üzenet
 * @param {{kapcsolat: Object, sor: Object, kezfogas?: Function}} x
 */
async function kerelemAtvetele(u, x) {
  await tar.frissit?.();
  const fajlok = await fajlResz();
  const b = {
    ...await azonossagBeallitasa(), ...await ketFokBeallitasai(), ...tagsagBeallitasai(),
    kerelemKiszolgalo: kerelemKiszolgaloja(), kiszolgalasiKeret: kiszolgalasiKeretKapcsolo(), valaszFogado: valaszFogadasa,
    keresoTar, fajlOlvas: fajlok.olvas
  };
  const r = await parbeszed(x.kapcsolat, tar, KOINO, { ...b, sor: x.sor, elsoUzenet: u,
    ...(typeof x.kezfogas === 'function' ? { kezfogas: x.kezfogas(KOINO, b) } : {}) });
  // ⭐ M5 (a belépő megtalálása — a 2026-11-04-i terep lelete): ezen az úton is lefut a belépő útja — az ütközésben a meghívó
  // enged és kiszolgál, a belépő itt bizonyítja a meghívóját; e nélkül a meghívás a következő rendes cserére várt.
  await belepoUtjaFuttatasa(r?.tarsAzonossaga, { cim: x.kapcsolat?.remoteAddress, port: x.kapcsolat?.remotePort });
  return r;
}

/**
 * ⭐⭐ D121 MH7 (A), D122: A BELÉPŐ ÚTJA — ha a társ ebben a munkában bizonyította a személyét (a cserében VAGY egy kérelem
 * `KELL` → `TAGSAG` körében), és nem tag: a belépését elkérem (ha még nincs nálam — a következő munka hozza, az átmeneti
 * tárba), és az igazolt meghívók belépőit meghívom (ha a belépésük már nálam van). A munka (`resMunka`) és a kiszolgálás közös
 * útja (`kerelemAtvetele` — a családi átadás és az ütközés, M5) hívja.
 * @param {{h?: string}|null} tarsAzonossaga - a társ bizonyított személye (a horgonyával)
 * @param {{cim?: string, port?: number}} tars
 */
async function belepoUtjaFuttatasa(tarsAzonossaga, tars, jel = '') {
  if (tarsAzonossaga?.h) {
    try { await belepoSzeleteKerese(tarsAzonossaga, tars); }
    catch (hiba) { console.warn('a belépő szeletének kérése nem sikerült', { ok: hiba.message }); }
  }
  try { await automatikusMeghivas(jel); }
  catch (hiba) { console.warn('az automatikus meghívás most nem ment', { ok: hiba.message }); }
}

/**
 * ⭐ A ⑦ terepi próba lelete (2026-11-01 — `vonal.js` `kerelemUtkozes`): ha egy munkában a társ is KÉRELEMMEL nyit, és az övé
 * megy elöl, ugyanazon a kapcsolaton kiszolgáljuk — a kérelem koinojának példányával (ez a koino, vagy a családom másik koinoja:
 * a családi átadás útja). Ismeretlen koinonál null (a kérő `KESZ`-t mond, a társ nem vár).
 */
function utkozesKiszolgaloja() {
  return (u, x) => (u?.koino === KOINO ? kerelemAtvetele(u, x) : kerelemAtadasa()(u, x));
}

/** A munka a VÉDETT résen (`csaladMunkaKeszito` — koinonként): csere, kötés, tanulás, randevú. */
function resMunka(allapot, halo, tars) {
  return (async () => {
    // ⛔⛔ ÉS A TÁR IS FRISS (2026-09-26, 43. mérés): amit a futás közben MÁSIK folyamat írt
    // (a második ablak `gondolat` parancsa, a felület), azt is adjuk tovább. Enélkül a futó
    // őrjárat négy körön át „küldtem 0"-t mondott egy percekkel korábban írt gondolatra.
    await tar.frissit?.();
    // ⭐⭐ D92/1 (c): VÁLASZT VISZEK VISSZA ennek a társnak? (aki tőlem kérte — lehet a kérdező vagy egy továbbító)
    tovabbitasokTakaritasa();
    for (const [az, t] of tovabbitasok) {
      if (!t.valasz || t.honnan.cim !== tars.cim || Number(t.honnan.port) !== Number(tars.port)) continue;
      try {
        await valaszUdpResen(halo, tars.cim, tars.port, KOINO, { az, fajta: t.fajta, kulcs: t.kulcs, ...t.valasz });
        tovabbitasok.delete(az);
        kiir(SZIN.halvany + '  ↩ ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a továbbadott kérelem válaszát visszavittem'
          + SZIN.vege);
      } catch (hiba) {
        kiir(SZIN.halvany + '  · ' + ora() + ' a válasz visszavitele nem sikerült: ' + hiba.message + SZIN.vege);
      }
      return { uj: 0, kuldott: 0, korok: 1, bajt: 0, alairo: null, valaszVisszavive: az };
    }
    // ⭐⭐ D92/1 (c): TOVÁBBADOK egy átvett kérelmet ennek a társnak? (akitől jött, annak nem; akinek már adtam, annak sem)
    for (const [az, t] of tovabbitasok) {
      const kulcs = tars.cim + ':' + tars.port;
      if (t.valasz || t.kuldtuk.has(kulcs)) continue;
      t.kuldtuk.add(kulcs);
      const tovabb = { az, htl: t.htl };
      const memoria = t.fajta === 'torzs' ? memoriaBlobTarolo() : null;
      try {
        const utkozesben = utkozesKiszolgaloja();   // ⭐ A ⑦: a társ is kérhet tőlünk ugyanebben a munkában
        const r = t.fajta === 'szelet'
          ? await szeletUdpResen(halo, tars.cim, tars.port, null, KOINO, t.kulcs, { tovabb, ...await azonossagBeallitasa(), utkozesben })
          : await kerelemUdpResen(halo, tars.cim, tars.port, KOINO, { fajta: t.fajta, kulcs: t.kulcs, n: t.n, m: t.m === true,
            ...(t.utan ? { utan: t.utan } : {}), ...tovabb },
            { ...await azonossagBeallitasa(), mintaValaszto: (valasz) => mintaKeres(valasz), blob: memoria, korlat: FAJL_KORLAT,
              utkozesben });
        const kiszolgalta = t.fajta === 'szelet' ? (r.kapott ?? 0) > 0
          : r.kiszolgalta && (t.fajta !== 'torzs' || (memoria?.mind().length ?? 0) > 0)
            && (t.fajta !== 'fejlecek' || (r.valasz?.lista?.length ?? 0) > 0);
        if (kiszolgalta) {
          t.valasz = valaszTartalma(t.fajta, r, memoria);
          kiir(SZIN.halvany + '  ↪ ' + ora() + ' ' + kulcs + ' kiszolgálta a továbbadott kérelmet — visszaviszem' + SZIN.vege);
        } else if (r.atvette) {
          kiir(SZIN.halvany + '  ↪ ' + ora() + ' ' + kulcs + ' tovább adja a kérelmet' + SZIN.vege);
        } else if (r.utkozes) {
          t.kuldtuk.delete(kulcs);   // ⭐ A ⑦: a társ kérelme ment elöl — a továbbadás a következő munkában
        }
      } catch (hiba) {
        kiir(SZIN.halvany + '  · ' + ora() + ' a továbbadás nem sikerült: ' + hiba.message + SZIN.vege);
      }
      return { uj: 0, kuldott: 0, korok: 1, bajt: 0, alairo: null, tovabbadva: az };
    }
    {
      // ⭐⭐ D92/1: FÜGGŐ KÉRELEM ehhez a társhoz? (`fuggoKerelemValasztasa`)
      const v = await fuggoKerelemValasztasa(allapot, tars);
      if (v?.sorozat) return await fuggoKerelemSorozatMunkaja(allapot, halo, tars, v.sorozat);
      if (v?.fk) return await fuggoKerelemMunkaja(allapot, halo, tars, v.fk);
    }
    // ⭐ A FRISS LISTA MINDEN MUNKA ELEJÉN: a postaláda hosszan fut, és a jegyzék elévül.
    allapot.frissUdp = await frissUdpCimek(allapot.udpTarolo, allapot.udpElevules);
    const fajlok = allapot.korFajlok ?? await fajlResz();
    // ⭐ MEGJEGYEZZÜK, MIT KÉRHETNEK TŐLÜNK: ha semmit, a randevú kiszolgáló fázisát
    // nem kell kivárni (a társ sem fog kérni — ugyanezt a listát látja).
    let adhatok = 0;
    // ⭐⭐ D91: A RAJ — a csere előtt a vállalásom és a jegyzékem: az eltérő szeletek közül a vállaltakat mondom
    // be, néhány ismert tartójukkal (a megnézettet soha — D75/3).
    const rajVallalas = await sajatVallalasa(null);
    const rajJegyzek = await szeletJegyzekTarolo().olvas();
    const uzenetMeres = process.env.KOINO_UZENETMERES === '1' ? new Map() : null;
    // ⭐⭐ D107 L2 (a kereső-réteg ③b): a kereső-régióim a cserében — a kereső-tárat más folyamat is írhatja (a kézi
    // `kereso behoz`), ezért előbb beolvassuk, amit azóta hozzáfűztek.
    await keresoTar.frissit();
    const keresoRegioimMost = await keresoRegioim();
    const keresoMelysegem = keresoRegioimMost.melyseg;
    const keresoKulcsaim = new Set(keresoRegioimMost.regiok.map((r) => r.kulcs));
    let csere;
    try {
    csere = await csereUdpResen(halo, tars.cim, tars.port, tar, KOINO, {
      // ⭐⭐ D93/3: a személyem (a kézfogás átiratára), a tagsági csomagom és a zárt koino kapuja.
      ...await azonossagBeallitasa(),
      // ⭐⭐ D95/1, D95/3: a két fokú vállalás (a nagy szelet összegezve) és a csak küldő részvétel.
      ...await ketFokBeallitasai(),
      // ⭐⭐ D95/2: a szerzők tagsági kísérői.
      ...tagsagBeallitasai(),
      raj: (kulcsok) => {
        // ⭐ D107 L2 (③c): a kereső-régióimat is vállalom (a társ tartónak jegyez — a raj kör ebből keres fel).
        const vallal = kulcsok.filter((k) => rajVallalas.szeletek.has(k) || keresoKulcsaim.has(k));
        return { vallal, tippek: rajAjanlat(rajJegyzek, vallal) };
      },
      udpCimek: allapot.frissUdp,
      sajatUdpCim: allapot.sajatKulsoUdp
        ? { hoszt: allapot.sajatKulsoUdp.cim, port: allapot.sajatKulsoUdp.port } : null,
      tablaKulcs: allapot.sajatTablaKulcs,
      // ⭐ D89/1: a tábla-kulcs a kézfogásra tett aláírásával utazik (ettől nem bemondás).
      tablaAlairo: allapot.sajatTablaKulcsTeljes
        ? (atirat) => kezfogasAlairasa(allapot.sajatTablaKulcsTeljes, atirat) : null,
      dhtGepek: allapot.hirdetendoDhtGepek,
      // ⭐⭐ D92: a kérelem (fejlécek, törzs) kiszolgálása — ha a társ ezzel nyit; és a továbbadott kérelem válasza.
      kerelemKiszolgalo: kerelemKiszolgaloja(),
      // ⭐⭐ D109: a kiszolgálási keret (az ítélet és a könyvelés kérésenként).
      kiszolgalasiKeret: kiszolgalasiKeretKapcsolo(),
      // ⭐⭐ D107 L2: a kereső-régióim (a NYITÁS `kd` jele, a régió egyeztetése, a `BEJEGYZES` átadás).
      keresoTar,
      keresoMelyseg: keresoMelysegem,
      valaszFogado: valaszFogadasa,
      // ⭐⭐ D119 (③): a családom többi koinoja (a nyitás `cs` jele — a társ ebből tudja, mi közös), és a családom másik
      // koinojának szóló kérés átadása annak a példányának.
      csalad: csaladTobbiKoinoja(),
      atadas: kerelemAtadasa(),
      fajlKerelem: fajlok.kerelem,
      fajlValasz: async (kertek) => {
        const van = await fajlok.valasz(kertek);
        adhatok += Array.isArray(van) ? van.length : 0;
        return van;
      },
      fajlOlvas: fajlok.olvas,
      // ⭐ A terepi mérés műszere (`KOINO_UZENETMERES=1`): a SAJÁT kiküldött üzeneteim nyílt bájtjai típusonként.
      ...(uzenetMeres ? { uzenetMeres } : {})
    });
    } catch (hiba) {
      // ⭐ D109 (KK6): a társ kiszolgálási kerete most nem enged — nem hiba, és nem találkozás (kötés sem lesz belőle).
      if (hiba?.kod !== 'KESOBB') throw hiba;
      kiir(SZIN.halvany + '  ⏸ ' + ora() + ' ' + tars.cim + ':' + tars.port + ' most nem szolgál ki (a kiszolgálási kerete betelt)'
        + (hiba.kesobb ? ' — ' + hiba.kesobb + ' mp múlva' : '') + SZIN.vege);
      kesobbFeljegyzese(tars, hiba.kesobb);
      return { uj: 0, kuldott: 0, korok: 1, bajt: 0, alairo: null, kesobb: hiba.kesobb ?? null };
    }
    // ⭐⭐ D110: a társ bemondott mélységei (a NYITÁS jeleiből — hitelesített tábla-kulccsal) a tanult mélységhez.
    if (csere.tarsMelysegei && ervenyesTablaKulcs(csere.kapottTablaKulcs)) {
      await tarsMelysegeiFeljegyzese(csere.kapottTablaKulcs.alairo, csere.tarsMelysegei);
    }
    // ⭐ D109 (KK6): MI mondtunk „később”-t (a kiszolgálási keretünk nem enged) — nem találkozás: se kötés, se raj, se tanulás.
    if (csere.kesobbMondtam) {
      return { uj: 0, kuldott: 0, korok: 1, bajt: (csere.bajtKuldott ?? 0) + (csere.bajtKapott ?? 0), alairo: null,
        kesobbMondtam: csere.kesobbMondtam };
    }
    const bajt = (csere.bajtKuldott ?? 0) + (csere.bajtKapott ?? 0);
    // ⭐ D95/3: amit egy tartó a csak küldő úton átvett (vagy már tudott), azt többé nem ajánlom fel.
    await kezbesitesFeljegyzese(csere.kezbesitve);
    // ⭐⭐ KIVEL DOLGOZTUNK? (D71) — a társ tábla-aláírója, ha érvényes tábla-kulcsot hozott. A
    // kopogás-kör ebből erősíti meg (vagy veti el) a hozzárendelést: a cím csak feltevés, ez a név.
    const alairo = ervenyesTablaKulcs(csere.kapottTablaKulcs) ? csere.kapottTablaKulcs.alairo : null;
    const alap = { uj: csere.uj ?? 0, kuldott: csere.kuldott ?? 0, korok: csere.korok ?? 0,
      bajt, masKoino: csere.masKoino ?? null, kivulrolIgyLatszom: csere.kivulrolIgyLatszom ?? null,
      szeletKiszolgalva: csere.szeletKiszolgalva ?? null, alairo,
      // ⭐ D124 ④ (⑦): a csere közös nyelve (a családi munka-készítő ebből jegyzi, ha a társ csak a régit beszéli)
      nyelv: Number.isSafeInteger(csere.nyelv) ? csere.nyelv : null,
      // ⭐⭐ D119 (③): a társ családja (a nyitásából) — a családi munka ebből számolja a közös koinokat (csak a lement vagy a
      // MÁSIK koinos nyitásnál; a „később” és a kérelem nem hozza — a két fél így ugyanott áll meg).
      tarsCsalad: csere.tarsCsalad ?? null };

    // ⭐⭐ D121 MH7 (A), D122: A BELÉPŐ ÚTJA — ha a társ ebben a munkában bizonyította a személyét (a cserében VAGY egy kérelem
    // `KELL` → `TAGSAG` körében), és nem tag: a belépését elkérem (ha még nincs nálam — a következő munka hozza, az átmeneti
    // tárba), és az igazolt meghívók belépőit meghívom (ha a belépésük már nálam van). ⭐ A nem tag kérelme után is (a kiszolgált
    // szelet-kérelem és az elutasított kérelem): két hálózat között a belépő első munkája a jelentkezés (MH6), és a lapja is kér
    // (a gyökér fejléceit) — ha csak a csere után néznénk, a meghívás a következő résre (vagy körre) várna.
    const belepoUtja = () => belepoUtjaFuttatasa(csere.tarsAzonossaga, tars, allapot.koinoJel ?? '');

    // ⚠️ MÁSIK KOINO: nincs miről beszélni, és tanulni sem tanulunk tőle — kimondjuk (D19).
    if (csere.masKoino) {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — MÁSIK koinoé ('
        + csere.masKoino + '), nem cseréltünk' + SZIN.vege);
      return alap;
    }
    // ⭐ M7: ha a társ a meghívóm készüléke, a belépés útján megvan a kapcsolat (a lap sávja: „a meghívód most fogad be”).
    await belepesKapcsolatFeljegyzese(alairo);
    // ⭐ Ha a társ csak EGY szeletet kért (`hozd`), az nem csere — nincs mit tanulni belőle.
    if (csere.szeletKiszolgalva) {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port
        + ' egy szeletet kért tőlem (' + csere.kuldott + ' esemény)' + SZIN.vege);
      await belepoUtja();
      return alap;
    }
    // ⭐ D92: egy kérelem (fejlécek, törzs) — szintén nem csere. ⛔ A ki NEM szolgált kérelem sem (tiltott, „később”, ismeretlen
    // fajta): mérve — a „később”-t kapott kérelem után a munka cserét könyvelt (az alsó sáv „csere”-ideje, a keret egy
    // csere-tétele, a D99 ideje).
    if (csere.kerelemKiszolgalva) {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' kérelem: '
        + csere.kerelemKiszolgalva.fajta + ' (' + String(csere.kerelemKiszolgalva.kulcs).slice(0, 8) + '…)' + SZIN.vege);
      await belepoUtja();
      return { ...alap, kerelemKiszolgalva: csere.kerelemKiszolgalva };
    }
    if (csere.kerelem) {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' kérelem — nem szolgáltam ki ('
        + (csere.kerelemTiltva ? 'zárt koino, nem tag' : csere.kerelemKesobb ? '„később”, a kiszolgálási keret' : 'nincs mit adnom')
        + ')' + SZIN.vege);
      await belepoUtja();
      return { ...alap, kerelemKiszolgalva: null };
    }

    // ⭐ D99: a sikeres csere ideje a társ tábla-aláírója alatt (a kör ebből tudja, hogy ebben a fél körben már beszéltünk).
    if (alairo) utolsoCsereTarssal.set(alairo, Date.now());
    // ⭐⭐ D121 MH7 (A), D122: a belépő útja (fent) — a csere épp hozhatta a belépését
    await belepoUtja();
    // ⭐⭐ D128 (③c — 9.12, KH1 (A)): A SAJÁT KÉSZÜLÉKEM A CSERÉBEN — ha a társ tábla-aláírója az én nevemhez és egy készülékemhez
    // kötött (a kapu kötése), a nekem szóló átadásait átveszem, és ha nálam több a szabad pont, a határig átadok (a következő csere
    // viszi át). ⚠️ A hibája nem dönti el a munkát.
    if (alairo) {
      try {
        const kot = (await azonossagokOlvasasa())[alairo];
        if (kot?.sz === szerzo && typeof kot.k === 'string' && kot.k !== KESZULEK) {
          // ⭐⭐ (④c) a személyes határ, ha beállítottam (a fogadó készülékre); különben az alapérték (a keret 20%-a)
          const szemelyes = (await sajatKeszulekekOlvasasa())[kot.k]?.hatar;
          const s = await sajatKeszulekTalalkozasa(kornyezet, kot.k, Number.isSafeInteger(szemelyes) ? { hatar: szemelyes } : {});
          if (s.atvetelek.length || s.merteke) {
            kiir('  ' + (allapot.koinoJel ?? '') + 'a saját készülékem (' + rovidAzonosito(kot.k) + '): '
              + (s.atvetelek.length ? s.atvetelek.length + ' átvétel' : '') + (s.atvetelek.length && s.merteke ? ', ' : '')
              + (s.merteke ? s.merteke + ' pontot adtam át (a határig)' : ''));
          }
        }
      } catch (hiba) {
        kiir(SZIN.halvany + '  ⚠ a saját készülékkel a keret most nem rendeződött: ' + hiba.message + SZIN.vege);
      }
    }
    // ⭐ Az alsó sáv (2026-10-15): a lap ebből mondja ki a csere idejét, és ha újat hozott, frissül (a bekopogó cseréje is).
    await csereAllapota().modosit((a) => csereFeljegyzese(a, { uj: alap.uj, kuldott: alap.kuldott, most: Date.now() }));
    // ⭐ D109 (KK4): a csere is kiszolgálás — a kiküldött bájtok a társ osztálya szerint könyvelődnek (a kötés csak könyvelődik).
    await kiszolgalasiKeretKapcsolo().feljegyez({ tabla: alairo, cim: tars.cim, bajt: csere.bajtKuldott ?? 0, keres: 1 });
    // ⭐ ④b: ha a csere tagsági köre szerzők tagságát hozta, a függő kereső-bejegyzések az indexbe kerülhetnek.
    if (keresoTar.fuggoDarab()) await keresoTar.fuggokFrissitese();
    if (csere.ujBejegyzesek) {
      kiir(SZIN.halvany + '  🔍 ' + ora() + ' ' + csere.ujBejegyzesek + ' új kereső-bejegyzés a régiómba (' + tars.cim + ':'
        + tars.port + ')' + SZIN.vege);
      // ⭐ D97/2: a régióm VÁLTOZOTT — a raj kör a régió többi tartóját is sorra felkeresi.
      if (allapot.rajKor) valtozottFeljegyzese(allapot.rajKor, [...keresoKulcsaim]);
    }
    if (csere.keretMiattKimaradt) {
      kiir(SZIN.halvany + '  ⏸ ' + ora() + ' ' + csere.keretMiattKimaradt + ' eseményt a kiszolgálási keret miatt most nem küldtem'
        + ' (a következő csere folytatja)' + SZIN.vege);
    }
    kiir(SZIN.jo + '  ✓ ' + ora() + ' csere a résen ' + tars.cim + ':' + tars.port
      + SZIN.vege + SZIN.halvany + ' — ' + alap.uj + ' új esemény, küldtem '
      + alap.kuldott + ' (' + alap.korok + ' kör, '
      + adatMennyiseg({ bajtKuldott: bajt }) + ')' + SZIN.vege);
    if (uzenetMeres?.size) {
      kiir(SZIN.halvany + '      (nyíltan küldtem: ' + [...uzenetMeres.entries()].sort((x, y) => y[1] - x[1])
        .map(([k, b]) => k + ' ' + b + ' B').join(', ') + ')' + SZIN.vege);
    }

    // ⭐ D95/2: a tagsági kísérők köre — kimondjuk, ha valakinek a tagsága most derült ki.
    if (csere.tagsagEredmeny?.megtudott) {
      kiir(SZIN.halvany + '  🪪 ' + ora() + ' ' + csere.tagsagEredmeny.megtudott + ' szerző tagsága kiderült (a tagsági csomagjából)'
        + (csere.tagsagEredmeny.fuggo ? ' · ' + csere.tagsagEredmeny.fuggo + ' még függőben' : '') + SZIN.vege);
    }

    // ⭐ D82: amit most kaptunk, annak a környékén keresünk bizonyítható ellentmondást.
    if (alap.uj > 0) await eszlelesEsBejelentes(csere.ujAzonositok);

    // ⭐ D97/2: amit most kaptunk, abban a szeletben VÁLTOZÁS van — a raj tartóit a következő körökben sorra felkeressük.
    if (alap.uj > 0 && allapot.rajKor) {
      const szeletek = [];
      for (const az of (csere.ujAzonositok ?? []).slice(0, 4096)) { const e = await tar.esemeny(az); if (e) szeletek.push(szelet(e)); }
      valtozottFeljegyzese(allapot.rajKor, szeletek);
    }

    // ⭐⭐ ÉS ITT SZÜLETIK A KÖTÉS: akivel összeértünk, azt feljegyezzük a tábla-kulcsa
    // alatt — a cím változhat, ez nem. *A kötés nem megállapodás, hanem tény.*
    await kotesFeljegyzese(allapot.kotesTar, csere.kapottTablaKulcs,
      { hoszt: tars.cim, port: tars.port });

    // ⭐⭐ D91: A RAJ TANULSÁGA — a társ tartó azokra a szeletekre, amiket ő vállal ÉS engem is érdekelnek
    // (vállalom, vagy az átmeneti táramban van); a tippjeit a saját vállalt szeleteimhez olvasztom be. A társ
    // neve a hitelesített tábla-aláírója (D89/1) — név nélkül, csak készülék (D6).
    if (csere.kapottRaj) {
      const atmenetiKulcsok = new Set(atmeneti.szeletek().map((x) => x.kulcs));
      const tarsAlairo = ervenyesTablaKulcs(csere.kapottTablaKulcs) ? csere.kapottTablaKulcs.alairo : null;
      let j = await szeletJegyzekTarolo().olvas();
      let valtozott = false;
      for (const k of csere.kapottRaj.vallal) {
        if (rajVallalas.szeletek.has(k) || atmenetiKulcsok.has(k) || keresoKulcsaim.has(k)) {
          j = szeletCimMegjegyzese(j, k, tars.cim, tars.port, Date.now(), tarsAlairo);
          valtozott = true;
        }
      }
      for (const [k, tippek] of Object.entries(csere.kapottRaj.tippek)) {
        if (rajVallalas.szeletek.has(k)) { j = rajTippekBeolvasztasa(j, k, tippek); valtozott = true; }
      }
      if (valtozott) await szeletJegyzekTarolo().ir(szeletJegyzekTakaritasa(j));
    }

    // ⭐⭐ A LEGJOBB FORRÁS A SAJÁT CÍMÜNKRE A TÁRS (Csaba, 2026-09-17): nem egy tükör
    // mondja meg, hanem az, akivel épp beszélünk — arról a résről, ami tényleg él.
    // ⚠️ Csak ha a kapu portja állandó (lásd `allando`).
    if (csere.kivulrolIgyLatszom && allapot.allando) {
      await frissUdpCimJegyzese(allapot.udpTarolo,
        csere.kivulrolIgyLatszom.cim, csere.kivulrolIgyLatszom.port, allapot.udpElevules);
    }
    const udpTanult = await udpCimeketTanul(allapot.udpTarolo, csere.kapottUdpCimek,
      allapot.udpElevules);
    if (await dhtGepeketTanul(csere.kapottDhtGepek)) {
      allapot.hirdetendoDhtGepek = gepekHirdetese(await dhtIsmertek());
    }
    const kerhetok = Array.isArray(csere.fajlokNala) ? csere.fajlokNala : [];
    // ⭐ D114 (T5): a társ neve a jegyzetben a hitelesített tábla-aláírója — a mobil NAT portja foglalatonként más.
    const fajlForras = (ervenyesTablaKulcs(csere.kapottTablaKulcs) ? csere.kapottTablaKulcs.alairo : null)
      ?? (tars.cim + ':' + tars.port);
    const fajlTanult = kerhetok.length
      ? await fajlTanulsag(fajlForras, kerhetok, tars.cim + ':' + tars.port) : 0;
    allapot.frissUdp = await frissUdpCimek(allapot.udpTarolo, allapot.udpElevules);
    if (udpTanult || fajlTanult) {
      kiir(SZIN.halvany + '    '
        + [udpTanult ? '+' + udpTanult + ' friss UDP-cím' : null,
          fajlTanult ? fajlTanult + ' fájlról tudom meg, hogy nála megvan' : null]
          .filter(Boolean).join(' · ') + SZIN.vege);
    }

    // ⭐ ÉS A BÁJTOK IS A RÉSEN JÖNNEK — épp ezért van a randevú (5.7).
    const randevu = await fajlRandevu(halo, tars.cim, tars.port, {
      sajatCim: csere.kivulrolIgyLatszom
        ? csere.kivulrolIgyLatszom.cim + ':' + csere.kivulrolIgyLatszom.port
        : null,
      kerhetok,
      blob: fajlBlobTarolo(KOINO),
      tar, koino: KOINO,
      // ⛔ D93/3: a zárt koino nem szabad társának fájlt nem adunk.
      fajlOlvas: csere.tarsKorlatozva ? null : (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat),
      korlat: FAJL_KORLAT,
      kiszolgalasKell: !csere.tarsKorlatozva && adhatok > 0,
      ujKerhetok: szovegKepeiKeresre(fajlBlobTarolo(KOINO)),
      // ⭐ D114: a közös munka (több forrás egy fájlra), ennek a társnak a neve, és a forrás-tudás.
      kozosMunka: fajlMunkak, forras: fajlForras, fajlForrasok: fajlForrasTudas(fajlForras),
      // ⭐ D109 (KK4): a fájl is kiszolgálás — a kiküldött bájtok a kereten (eddig csak a csere könyvelődött).
      kiszolgalasiKeret: kiszolgalasiKeretKapcsolo(), keretTars: { tabla: alairo, cim: tars.cim },
      // ⭐ D120: a korlát fájlonként (a nem vállalt elem a törzs-határig)
      fajlKorlat: fajlok.fajlKorlat ?? null
    });
    // ⭐ D109 (KK6): ha a tartó a fájlra „később”-t mondott, a kör addig nem hívja.
    if (randevu.kesobb) kesobbFeljegyzese(tars, randevu.kesobb);
    // ⭐ D120: a határ fölötti fájlok mérete a jegyzékbe (a lap kérhetőként mutatja, a fájl-igény nem kéri újra)
    if (await tulNagyokFeljegyzese(randevu.tulNagyok)) {
      kiir(SZIN.halvany + '    ' + randevu.tulNagyok.length + ' fájl a törzs-határ fölött (' + adatMennyiseg({ bajtKuldott:
        randevu.tulNagyok.reduce((o, p) => o + p[1], 0) }) + ') — kérésre jön: node koino.js torzs' + SZIN.vege);
    }
    if (randevu.kesz || randevu.kiszolgalt || randevu.bukott) {
      kiir(SZIN.jo + '  ✓ ' + ora() + ' fájlok a résen: ' + randevu.kesz
        + ' megjött' + (randevu.bajt ? ' (' + adatMennyiseg({ bajtKuldott: randevu.bajt }) + ')' : '')
        + ', ' + randevu.kiszolgalt + ' elment'
        + (randevu.bukott ? ', ' + randevu.bukott + ' nem jött át' : '')
        // ⭐ A korlát miatt kimaradtat kimondjuk (D19) — nem veszett el, a következő kör hozza.
        + (randevu.korlatElerve ? ' · a többi a következő körben (kérés-korlát)' : '') + SZIN.vege);
    }
    return { ...alap, fajlMegjott: randevu.kesz ?? 0 };
  })();
}

/**
 * A kapu jelzései a naplóba — minden út ugyanúgy mondja ki, mi történik a kapun (D19).
 */
function kapuJelzesKiiro() {
  return (e) => {
    if (e.mi === 'ATFURVA') {
      kiir(SZIN.jo + '  ⭐ ' + ora() + ' rés nyílt: ' + e.cim + ':' + e.port + SZIN.vege
        + (e.eltelt === null ? '' : SZIN.halvany + ' (' + e.eltelt + ' ms)' + SZIN.vege));
    }
    // ⭐ A bekopogót is megnevezzük: terepen ebből látszik, hogy a rés melyik
    // oldalról indult, és hogy a másik fél ismert-e minket.
    if (e.mi === 'BEKOPOGO-CEL') {
      kiir(SZIN.halvany + '  · ' + ora() + ' ismeretlen kopogott be (' + e.cim + ':'
        + e.port + ') — visszakopogok, és vele is cserélek' + SZIN.vege);
    }
    if (e.mi === 'BEKOPOGO-ELUTASITVA') {
      kiir(SZIN.halvany + '  · ' + ora() + ' ismeretlen kopogott be (' + e.cim + ':'
        + e.port + '), de most annyi bekopogóval dolgozom, amennyit vállalok — később'
        + SZIN.vege);
    }
    // ⛔⛔ A RÉS MEGNYÍLT, DE A MUNKA RAJTA ELBUKOTT — ezt 2026-09-25-ig SEMMI nem mondta
    // ki (41. mérés). *Két mobil között csak ez az út van.*
    if (e.mi === 'ATFURT-MUNKA-BUKOTT') {
      kiir(SZIN.nem + '  ✗ ' + ora() + ' rés nyílt (' + e.cim + ':' + e.port
        + '), de a csere a résen elbukott: ' + e.ok + SZIN.vege);
    }
    // ⭐⭐ D71: A PORTVÁLTÁS CSAK FELTEVÉS — a tábla-kulcs dönt (44. mérés). Terepen ebből látszik
    // a mobil NAT portváltása is, és az is, ha egy azonos IP-jű MÁS készülék jelentkezett.
    if (e.mi === 'PORTVALTAS-MEGEROSITVE') {
      kiir(SZIN.jo + '  ⭐ ' + ora() + ' egy kötésem új porton jelentkezett (' + e.cim + ':' + e.port
        + ', eddig ' + e.cel + ') — a tábla-kulcsa megerősítette' + SZIN.vege);
    }
    if (e.mi === 'MAS-JELENTKEZETT') {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + e.cim + ':' + e.port + ' nem az a kötésem, akit a '
        + e.cel + ' címen vártam (más a tábla-kulcsa) — őt hívom tovább' + SZIN.vege);
    }
    if (e.mi === 'MAS-FELELT') {
      kiir(SZIN.halvany + '  · ' + ora() + ' a ' + e.cim + ':' + e.port + ' címen most MÁS felel, nem a'
        + ' kötésem (más a tábla-kulcsa) — ott nem értem el' + SZIN.vege);
    }
    if (e.mi === 'FOGLALT') {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + e.cim + ':' + e.port + ' foglalt — épp'
        + ' egy korábbi munkán dolgozik velem; újra kopogok' + SZIN.vege);
    }
    // ⭐⭐ D124 ②: a társ felelt, de nincs közös szállításunk — a kézfogás el sem indul; az irány és a teendő a mondatban.
    if (e.mi === 'NINCS-KOZOS-SZALLITAS') {
      kiir(SZIN.nem + '  ✗ ' + ora() + ' ' + e.cim + ':' + e.port + ' — ' + e.ok + SZIN.vege);
    }
    if (e.mi === 'HIBAS-SZALLITASJEL') {
      kiir(SZIN.nem + '  ✗ ' + ora() + ' ' + e.cim + ':' + e.port + ' — ' + e.ok + SZIN.vege);
    }
    // ⚠️ A UDP-kapu ma IPv4-es: egy IPv6-os célt nem hallgatunk el, kimondjuk (D19).
    if (e.mi === 'CEL-KIHAGYVA') {
      kiir(SZIN.nem + '  ✗ ' + ora() + ' ' + e.cim + ' kihagyva: ' + e.ok + SZIN.vege);
    }
    if (e.mi === 'JEGYZEK-TELE') {
      kiir(SZIN.nem + '  ✗ ' + ora() + ' a kapu társ-jegyzéke tele (' + e.korlat
        + ') — új idegen feladónak most nem felelek' + SZIN.vege);
    }
    if (e.mi === 'KAPU-HIBA') {
      kiir(SZIN.nem + '  ✗ ' + ora() + ' a UDP-kapu hibát jelzett: ' + e.ok + SZIN.vege);
    }
  };
}

// ⭐ Egy kézi parancs ennyi ideig kopog a célra (ms). A kézi út nem ablakhoz kötött, de véges:
// ha a túloldal 10 mp alatt nem felel, nincs ott (vagy a portása nem enged be — D19).
const KEZI_KOPOGAS_MS = 10000;

/**
 * ⭐ A KÉZI PARANCSOK KAPUJA (D69/2): egy UDP-kapu a parancs idejére.
 *
 * ⭐ AZ ALAP-PORTON NYÍLIK, HA SZABAD: így a túloldal ugyanazt a címet jegyzi fel rólunk,
 * amin a készülék őrjárata is hallgat — a kézi csere után a kötés címe tartós. ⚠️ Ha egy
 * őrjárat vagy postaláda már fogja a portot, a rendszer adta portra lépünk (`allando: false`).
 *
 * @param {Function} munka - a résen végzendő munka
 * @returns {Promise<{kapu: Object, allando: boolean}>}
 */
async function keziKapuNyitasa(munka) {
  // ⚠️ Idegen bekopogót a kézi kapu nem szolgál ki (0): a parancs a végén bezárja a kaput,
  // és egy félbehagyott munka rosszabb, mint egy őszinte „foglalt".
  const beallitas = { munka, bekopogoKorlat: 0, jelez: kapuJelzesKiiro() };
  try {
    return { kapu: await udpKapuNyitasa({ ...beallitas, port: ALAP_PORT }), allando: true };
  } catch (hiba) {
    if (hiba.code !== 'EADDRINUSE') throw hiba;
    return { kapu: await udpKapuNyitasa({ ...beallitas, port: 0 }), allando: false };
  }
}

/**
 * ⭐ KÉZI CSERE A KAPUN (D69/2) — a `csere` és a `tukor` közös útja: kapu a parancs idejére,
 * kopogás a célokra, a munka a közös gépezet (`csaladMunkaKeszito`), a végén zárás.
 *
 * @param {Array<{hoszt: string, port: number}>} celok
 * @returns {Promise<{kor: Object, allando: boolean, kapuPort: number}>}
 */
async function keziCsere(celok) {
  const res = await resAllapotKeszites();
  // ⭐⭐ D119 (③): a kézi csere a CSALÁDOT cseréli — a család koinoi ezen a készüléken (példányként), egy munkában társanként.
  await csaladMegnyitasa();
  const { kapu, allando } = await keziKapuNyitasa(csaladMunkaKeszito(res));
  res.allando = allando;
  try {
    // ⭐ EGYSZER állítjuk össze a fájl-kérelmet, és minden társnak ugyanazt adjuk.
    res.korFajlok = await fajlResz();
    const kor = await kapu.kopog(celok.map((c) => ({ cim: c.hoszt, port: c.port })),
      { idokorlat: KEZI_KOPOGAS_MS });
    return { kor, allando, kapuPort: kapu.port };
  } finally {
    kapu.zar();
  }
}

/**
 * Egy kézi kopogás bukásának szövege — MI történt, nem csak az, hogy „nem sikerült" (D19).
 * ⚠️ A „nem felelt" nem vád: a túloldalon nem fut koino, vagy a portása nem enged be.
 */
function keziHibaSzovege(e, cim, port) {
  const hol = cim + ':' + port;
  if (!e) return 'Erre a címre nem tudok kopogni (' + hol + ') — a UDP-kapu ma IPv4-es';
  if (e.hiba === 'nem felelt') {
    return 'A társ nem felelt ' + (KEZI_KOPOGAS_MS / 1000) + ' mp alatt (' + hol + ') — nem fut'
      + ' ott koino, vagy a portása nem enged be (NAT mögött a `pajzsfuro` az út, mindkét oldalon)';
  }
  if (e.hiba === 'foglalt') return 'A társ foglalt volt (' + hol + ') — egy korábbi munkán dolgozik velem';
  return 'A csere nem sikerült (' + hol + '): ' + e.hiba;
}

// ⭐ A kopogás könyvelése a `tarsak.js`-ben él (`kopogasMegfigyelesei`) — próbával mérve.

const adatMennyiseg = (eredmeny) => {
  const bajt = (eredmeny.bajtKuldott ?? 0) + (eredmeny.bajtKapott ?? 0);
  return bajt < 1024 ? bajt + ' bájt' : (bajt / 1024).toFixed(1) + ' KB';
};

async function allapotKiirasa(napokMulva) {
  const { allapot, javaslatok, esemenyek } = await kepetKeszit(napokMulva);
  const vallalas = await sajatVallalasa(allapot);

  if (!allapot.koino.nev) {
    kiir('Még nincs koinod. Hozd létre:');
    kiir('  node koino.js koino "A koino neve"');
    return;
  }

  kiir(SZIN.vastag + allapot.koino.nev + SZIN.vege
    + SZIN.halvany + '   (zárt · te: '
    + rovidAzonosito(szerzo) + ')' + SZIN.vege);
  kiir(SZIN.halvany + 'tudatpontjaid: ' + szetosztottPontok(allapot, szerzo) + ' / '
    + (allapot.koino?.szabalyok?.tudatpontKeret ?? TUDATPONT_KERET)   // ⭐ D118/2: a koino kerete
    + ' · eseményeid: ' + (await azonossagEsemenyei(tar, szerzo)).filter((e) => esemenyKoinoja(e) === KOINO).length
    + ' · esemény összesen: ' + esemenyek.length
    + (napokMulva ? ' · NÉZET: ' + napokMulva + ' nap múlva' : '') + SZIN.vege);

  // ----- ⭐⭐ AZ AZONOSSÁG (2026-09-12) -----
  //
  // ⛔ Eddig SEHOL nem látszott: a két lépcsős beléptető kiszámolt mindent, de az állapot
  // egy szót sem szólt róla. ⚠️ A CLAUDE.md szerint *„a gépi segítség értéke az
  // ÉSZREVÉTELBEN van, nem a döntésben"* — az észrevételhez viszont **látszania kell**.
  //
  // ⭐ HÁROM KÉRDÉS, ugyanazzal a vázzal (D56): TAG ← meghívás · TANÚSÍTHAT ← felhatalmazás ·
  // 2. LÉPCSŐS ← tanúsítás. ⚠️ A „nem" kétféle: **nincs meg** vagy **nem ellenőrizhető** (a
  // lánc egy része hiányzik) — és ezt a kettőt sosem mossuk össze (D19).
  const sajatBelepes = await sajatHorgonyom();
  kiir();
  kiir(SZIN.vastag + 'AZONOSSÁG' + SZIN.vege);
  if (!sajatBelepes) {
    kiir(SZIN.halvany + '  Még nincs horgonyod ebben a koinoban: node koino.js belep'
      + SZIN.vege);
  } else {
    const nezet = ujIdentitasNezet();
    const kerdesek = [
      ['tag', await tagE(tar, KOINO, sajatBelepes, nezet), '1. lépcső: minden mehet'],
      ['tanúsíthat', await tanusithatE(tar, KOINO, sajatBelepes, nezet), 'a tanúsítás megbízása'],
      ['2. lépcsős', await lepcso2E(tar, KOINO, sajatBelepes, nezet), 'a pénztárca (D11)']
    ];
    kiir('  ' + SZIN.halvany + 'horgonyod: ' + sajatBelepes.slice(0, 8) + SZIN.vege);
    for (const [nev, valasz, mire] of kerdesek) {
      // ⚠️ Három jel, nem kettő: ✔ igen · ✘ nem · ? nem ellenőrizhető (hiány, nem vád).
      const jel = valasz.igen ? SZIN.jo + '✔' : (valasz.ellenorizheto ? SZIN.nem + '✘' : SZIN.halvany + '?');
      kiir('  ' + jel + SZIN.vege + ' ' + nev.padEnd(12)
        + SZIN.halvany + valasz.ok + ' — ' + mire + SZIN.vege);
    }
    // ⭐⭐ D128 (②d — 17. pont): a 2. lépcsőn a papír visszavonása — amíg meg nem történik, itt szólunk.
    if (kerdesek[2][1].igen && papirEl(azonossagKulcspar)) kiir('  ' + SZIN.nem + PAPIR_INTELEM + SZIN.vege);
    // ⭐⭐ D128 (②e3): ha valaki az ÉN helyreállításomat kezdte (és még megállítható), szólunk — a megállítás parancsával.
    for (const a of await helyreallitasokAllapota(tar, KOINO, sajatBelepes)) {
      if (!a.elindult || a.teljes || a.javaslat.kor !== 1) continue;
      kiir('  ' + SZIN.nem + '⚠ Valaki az azonosságod HELYREÁLLÍTÁSÁT kezdte: ' + a.kezdok.size + ' segítő ('
        + (a.ut === 'ismeros' ? 'a régi ismerős útján' : 'a bemutatkozók útján') + ', ' + a.varakozasNap + ' nap várakozás). Ha nem te'
        + ' kérted: node koino.js megallit ' + a.jel + SZIN.vege);
    }

    // ⭐ MEGBÍZÁS, NEM PONTSZÁM (D60): „hányan bízták rá a tanúsítást" — soha nem
    // „becsületesség: N". A különbség nem szépészeti: egy jellem-szám hírnév-rendszerré
    // romlik (D18/1, D49/b), ez viszont TÉNY, és nem rólam szól, hanem arról, amit MÁSOK tettek.
    const megbizas = await megbizasAllapota(tar, KOINO, sajatBelepes);
    kiir('  ' + SZIN.halvany + megbizas.felhatalmazasok + '-en bízták rád a tanúsítást'
      + (megbizas.visszavontak ? ' (' + megbizas.visszavontak + ' visszavonva)' : '')
      + ' · ' + megbizas.tanusitasok + ' tanúsításod van'
      + (megbizas.ellenorizheto ? '' : ' · ⚠️ nem ellenőrizhető') + SZIN.vege);

    // ⭐⭐ A BEMUTATKOZÁSOK — KÖLCSÖNÖSEN, VAGY SEHOGY (D62, bekötve 2026-09-22).
    //
    // ⛔ A `bemutatkoz` parancs eddig is kiírta, hogy *„csak KÖLCSÖNÖSEN számít"* — de
    // hogy a kölcsönösség TELJESÜLT-e, azt a program sehol nem mondta meg. A számítás
    // megvolt (7 önpróbával), **éles hívó nélkül**. *Egy feltétel, amiről hallgatunk,
    // nem feltétel, csak felirat.*
    //
    // ⚠️ ÉS A FÜGGŐBEN LÉVŐT KÜLÖN NEVEZZÜK MEG (D19): az egyoldalú bemutatkozás nem
    // hiba és nem vád — a másik fél még nem ért ide. *De tudni kell róla, különben az
    // ember azt hiszi, elintézte.*
    //
    // ⛔ ÉS A „NEM ELLENŐRIZHETŐ" KÜLÖN SOR (2026-09-23): ilyenkor a számítás 0/0-t ad,
    // tehát a számok szerinti feltétel mögé téve ez a felirat SOHA nem jelent meg —
    // épp arról hallgatott, amiről szólnia kellett. *A „nincs" és a „nem tudjuk" nem
    // ugyanaz (D19).*
    const talalkozasok = await bemutatkozasok(tar, KOINO, sajatBelepes);
    if (!talalkozasok.ellenorizheto) {
      kiir('  ' + SZIN.halvany + 'bemutatkozásaid: ⚠️ nem ellenőrizhető' + SZIN.vege);
    } else if (talalkozasok.kolcsonos || talalkozasok.egyoldalu) {
      // ⭐⭐ A FÜGGŐBEN LÉVŐ KÉT IRÁNYA KÜLÖN (2026-09-23): ami RÁM vár, az teendő; ami a
      // MÁSIKRA, az csak tény. *Egy összeg a kettőből nem mondja meg, kell-e lépnem.*
      kiir('  ' + SZIN.halvany + talalkozasok.kolcsonos + ' kölcsönös bemutatkozásod van'
        + (talalkozasok.radVar ? ' · ' + talalkozasok.radVar + ' FÜGGŐBEN, rád vár' : '')
        + (talalkozasok.masikraVar
          ? ' · ' + talalkozasok.masikraVar + ' FÜGGŐBEN, a másik félre vár' : '')
        + SZIN.vege);
      // ⭐ A kézi út kéznél (4. szabály): amit viszonozhatok, azt parancsként mondjuk meg.
      // ⚠️ Csak ELLENŐRZÖTT horgonyra (lásd a `bemutatkozasok` fejlécét) — ha találkoztatok.
      for (const h of talalkozasok.radVarHorgonyok) {
        kiir('    ' + SZIN.halvany + 'ha találkoztatok, viszonozd: node koino.js bemutatkoz '
          + h.slice(0, 8) + SZIN.vege);
      }
    }

    // ⭐⭐⭐ A VALÓDI VÉDELEM: a kontraszt-jelzés. *„Hány olyan embert tanúsítottál, akinek
    // nincs önálló élete a közösségben?"* — a becsületes alapvonal 0,3, a megvett tanúsítóé
    // több száz. ⛔ Ez SOHA nem ítél: szám, nem vád, és a döntés-réteg nem is látja.
    const torlodas = await tanusitoiTorlodas(tar, KOINO, sajatBelepes);
    if (torlodas.tanusitott) {
      kiir('  ' + SZIN.halvany + 'akiket tanúsítottál: ' + torlodas.tanusitott
        + ' · ebből önálló élet nélkül: ' + torlodas.magukbanAllok
        + (torlodas.ellenorizheto ? '' : ' · ⚠️ nem ellenőrizhető') + SZIN.vege);
      kiir('  ' + SZIN.halvany + '⚠️ Ez SZÁM, nem ítélet — a koino bejelent, nem bíráskodik (D19).'
        + SZIN.vege);
    }
  }

  // ----- ⭐ ELAKADT TUDATPONT (2026-09-07) -----
  // A törölt gondolatra tett pontom a keretemben marad, amíg vissza nem veszem. ⚠️ Ezt
  // KI KELL ÍRNI, különben a szám (`tudatpontjaid`) érthetetlen: „miért van 300-am
  // kiosztva, ha csak két gondolatot látok?" *A koino bejelent, nem hallgat (D19).*
  const elakadt = elakadtPontok(allapot, szerzo);
  if (elakadt.length) {
    const osszeg = elakadt.reduce((s, e) => s + e.pont, 0);
    kiir(SZIN.halvany + '↩ ebből ' + osszeg + ' pont törölt gondolaton áll ('
      + elakadt.length + ' db) — a készülék magától visszaveszi, vagy: felszabadit'
      + SZIN.vege);
  }

  // ----- ELLENTMONDÁSOK (D19: bejelent, nem büntet) -----
  if (allapot.ellentmondasok.length || allapot.idoEllentmondasok.length || allapot.kivetelek.length) {
    kiir();
    if (allapot.ellentmondasok.length) {
      kiir(SZIN.nem + '⚠ ' + allapot.ellentmondasok.length + ' elágazás (két aláírás ugyanarról a pontról)' + SZIN.vege);
    }
    if (allapot.idoEllentmondasok.length) {
      kiir(SZIN.nem + '⚠ ' + allapot.idoEllentmondasok.length + ' visszafelé lépő idő a saját láncban' + SZIN.vege);
    }
    for (const k of allapot.kivetelek) {
      kiir(SZIN.nem + '⚠ nem számít: ' + k.tipus + ' — ' + k.ok + SZIN.vege);
    }
  }
  // ⭐ D93/1: ami a szerzője tagsága miatt vár (nem vád — a bizonyíték hiányzik; amint megjön, számít).
  if (allapot.tagsagFuggoben?.length) {
    const szerzok = new Set(allapot.tagsagFuggoben.map((k) => k.szerzo));
    kiir(SZIN.halvany + '⏳ ' + allapot.tagsagFuggoben.length + ' esemény nem számít, amíg a szerzője tagsága nem'
      + ' ellenőrizhető (' + szerzok.size + ' szerző' + (szerzok.has(szerzo) ? ', köztük te' : '') + ' — D93/1)' + SZIN.vege);
  }

  // ----- GONDOLATOK -----
  kiir();
  kiir(SZIN.vastag + 'GONDOLATOK' + SZIN.vege);
  if (allapot.entitasok.size === 0) {
    kiir(SZIN.halvany + '  (még nincs)' + SZIN.vege);
  }
  // A MEGJELENÍTÉS sorrendje: a legtöbb tudatpontot kapott elöl (holtversenynél az
  // azonosító dönt, hogy két gép ugyanazt lássa). ⚠️ Ez a felület döntése, nem a
  // számításé — az állapot maga determinisztikus sorrendben áll elő (allapotSzamitas.js).
  const rangsor = [...allapot.entitasok.values()].sort((a, b) =>
    b.osszesPont - a.osszesPont || (a.azonosito < b.azonosito ? -1 : 1));

  for (const e of rangsor) {
    const sajat = e.hozzajarulok.get(szerzo)?.pont ?? 0;
    kiir('  ' + SZIN.halvany + e.azonosito.slice(0, 8) + SZIN.vege + '  ' + e.cim);
    kiir('      ' + SZIN.halvany + e.meret + ' bájt · összes pont: ' + e.osszesPont
      + ' · a tiéd: ' + sajat + ' · hozzájárulók: ' + e.hozzajarulok.size
      // ⭐ B/1–B/2 (D75/4): amit nem vállalok, az „nem tartod”; ami csak az átmenetiben van, és a pontjait
      // nem ismerem, az nem tűnt el (a D14 csak a tartósra vonatkozik) — kimondjuk.
      + (e.pontokIsmeretlenek ? ' · ⚠ a pontjai ismeretlenek (nem tartom a szeletét — csak a születését láttam)' : '')
      + (vallalas.szeletek.has(e.azonosito) ? '' : ' · nem tartod') + SZIN.vege);
    if (e.szoveg) {
      // ⭐ D72: a szöveg külön darab lehet — a fájl-tárból oldjuk fel; ha még nincs meg, kimondjuk.
      const f = await szovegFeloldasa(e.szoveg, (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat));
      kiir('      ' + SZIN.halvany + (f.hianyzik
        ? '(a szöveg még nem érkezett meg — külön darab: ' + f.lenyomat.slice(0, 8) + '…)'
        : szovegKifele(f.szoveg)) + SZIN.vege);
    }
  }

  // ----- JAVASLATOK -----
  //
  // ⭐⭐ KÉT FEJLÉC, mert KÉT FAJTA VAN (D27, és a CLAUDE.md névszabálya: „a javaslat szó
  // önmagában gyűjtőnév"). A számok és a rész-sorok ugyanazok — a **gépezet ugyanaz** —,
  // csak a következmény más, ezért egy rajzoló szolgálja ki mindkettőt.
  const folyamatban = [...javaslatok.values()];
  // ⭐ (2026-11-20): a művelet neve magyarul — a nyers „Modositas”, „Allaspont” helyett (az általános javaslaté az álláspont)
  const MUVELET_NEVE = { Modositas: 'Módosítás', Athelyezes: 'Áthelyezés', Torles: 'Törlés', Egyesites: 'Egyesítés', Csomag: 'Csomag',
    Allaspont: 'Álláspont' };
  const muveletNeve = (m) => MUVELET_NEVE[m] ?? m;
  const javaslatKiirasa = (j) => {
    const kik = j.erintettek ?? [];
    const szin = j.statusz === 'elfogadva' ? SZIN.jo : j.statusz === 'elvetve' ? SZIN.nem : '';
    // ⭐ D85 T3: a „nem ismert” két szó (és nem hajtódik végre semmi — D19).
    const felirat = j.statusz === 'nemIsmert' ? 'NEM ISMERT' : j.statusz.toUpperCase();
    kiir('  ' + SZIN.halvany + j.azonosito.slice(0, 8) + SZIN.vege
      + '  ' + szin + felirat + SZIN.vege
      + '  ' + (kik.length > 1 ? kik.length + ' entitás' : muveletNeve(j.muvelet) + ': „' + (j.valtozas?.cim ?? '—') + '"'));
    // ⭐⭐ MINDEN ÉRINTETT SORONKÉNT, A SAJÁT DÖNTÉSÉVEL — a művelet entitásonkénti, ÉS a
    // döntés is: minden résznek teljesítenie kell a SAJÁT küszöbeit (töredék-modell).
    // Ezért nem lehet egyetlen sorral összefoglalni; a rész-sorok mutatják meg, MELYIK
    // rész buktatja el az egészet.
    for (const r of (j.reszek ?? [])) {
      // ⭐ D85 T3: a nem ismert rész jele „?” — a számai a nálunk lévő töredékből jönnek, nem a döntésből.
      const jel = r.ismert === false ? SZIN.halvany + '?' : r.kuszobTeljesul ? SZIN.jo + '✔' : SZIN.nem + '✘';
      // ⚠️ KÉTFÉLE HIÁNY, KÉTFÉLE SZÓ: amit ismertünk és eltűnt (törlés vagy felejtés),
      // az „már nincs"; amiről sosem hallottunk, az „ismeretlen". A kettő összemosása
      // pont azt a különbséget tüntetné el, amit a D19 véd.
      const cel = allapot.entitasok.get(r.entitas)?.cim
        ?? (allapot.elfelejtettek.includes(r.entitas) ? '— már nincs —' : 'ismeretlen');
      kiir('      ' + SZIN.halvany + '↳ ' + jel + SZIN.vege + SZIN.halvany + ' ' + muveletNeve(r.muvelet) + ': '
        + '„' + cel + '"'
        + (r.valtozas?.cim ? ' → „' + r.valtozas.cim + '"' : '')
        + '  👍 ' + r.tamogatok + ' 👎 ' + r.ellenzok + ' 🤷 ' + r.tartozkodok
        + ' (' + r.szavazok + '/' + r.nevezo + ')'
        + ' · ' + szazalek(r.tamogatottsagEzrelek) + SZIN.vege);
    }
    // ⭐ D85 T3: ha a döntés nem ismert, kimondjuk, miért — és ha az ismert rész(ek) egyszer sem mondtak
    // igent, azt is: akkor az entitás biztosan nem változott (az ÉS miatt), csak a címke kérdéses.
    if (j.ismeretlenReszek?.length) {
      const ismertek = (j.reszek ?? []).filter((r) => r.ismert);
      kiir('      ' + SZIN.halvany + j.ismeretlenReszek.length + ' rész bemenetét nem ismerem'
        + ' (a döntési csomag hozza el, vagy a szelete)'
        + (ismertek.length && !ismertek.some((r) => r.valahaTeljesult)
          ? ' · az ismert rész eddig nem mondott igent' : '') + SZIN.vege);
    }
    kiir('      ' + SZIN.halvany
      + 'bizonyosság ' + szazalek(j.bizonyossagiMutato) + SZIN.vege);
    kiir('      ' + SZIN.halvany + (j.statusz === 'folyamatban' ? 'zárul: ' : 'lezárult: ')
      + new Date(j.lezarasIdeje).toLocaleString('hu-HU')
      + ' (döntési idő ' + Math.round(j.dontesiIdo / 3600) + ' óra)'
      + (j.kesoiSzavazatok ? ' · ' + j.kesoiSzavazatok + ' késői szavazat nem számít' : '')
      + SZIN.vege);
    const enyem = sajatSzavazat(allapot.szamitok, j.azonosito, szerzo);
    if (enyem) kiir('      ' + SZIN.halvany + 'a szavazatod: ' + enyem + SZIN.vege);
  };

  const szerkesztesiek = folyamatban.filter((j) => j.fajta !== 'altalanos');
  const altalanosak = folyamatban.filter((j) => j.fajta === 'altalanos');

  kiir();
  kiir(SZIN.vastag + 'SZERKESZTÉSI JAVASLATOK' + SZIN.vege);
  if (!szerkesztesiek.length) kiir(SZIN.halvany + '  (még nincs)' + SZIN.vege);
  for (const j of szerkesztesiek) javaslatKiirasa(j);

  // ⭐⭐⭐ ÁLTALÁNOS JAVASLATOK (D27) — a közösség álláspontja. ⚠️ Ha elfogadják, **semmi
  // nem hajtódik végre**; az egyezmény MAGA az álláspont, és él tovább (állásfoglalások).
  if (altalanosak.length) {
    kiir();
    kiir(SZIN.vastag + 'ÁLTALÁNOS JAVASLATOK' + SZIN.vege);
    for (const j of altalanosak) javaslatKiirasa(j);
  }

  // ----- ⭐ KÜLÖNVÁLÁSOK (2026-09-08) -----
  // *„Aki elmegy, viszi a súlyát."* Ez nem mellékes esemény: egy gondolat kettévált, és
  // mindkét ág él tovább. ⚠️ Ki kell írni, különben a pakliban csak egy „új" gondolat
  // bukkanna fel magyarázat nélkül.
  if (allapot.kulonvalasok?.length) {
    kiir();
    kiir(SZIN.vastag + 'KÜLÖNVÁLÁSOK' + SZIN.vege);
    for (const kv of allapot.kulonvalasok) {
      const foag = allapot.entitasok.get(kv.foag);
      const ag = allapot.entitasok.get(kv.kulonvaltAg);
      kiir('  ⑂ ' + SZIN.halvany + kv.foag.slice(0, 8) + SZIN.vege
        + ' „' + (foag?.cim ?? '—') + '"'
        + SZIN.halvany + '  ⟶  ' + SZIN.vege
        + SZIN.halvany + kv.kulonvaltAg.slice(0, 8) + SZIN.vege
        + ' „' + (ag?.cim ?? '—') + '"');
      kiir('      ' + SZIN.halvany + kv.atvittEmberek + ' ember vitte a régi változatot, '
        + kv.atvittPontok + ' tudatponttal' + SZIN.vege);
    }
  }

  // ----- EGYEZMÉNYEK -----
  const egyezmenyKiirasa = (j) => {
    const e = j.egyezmeny;
    const p = e.pillanatkep;
    const kik = e.erintettek ?? [];
    kiir('  ' + SZIN.jo + '📜 '
      + (kik.length > 1
        ? kik.map((r) => muveletNeve(r.muvelet) + ' „' + (allapot.entitasok.get(r.entitas)?.cim
            ?? (allapot.elfelejtettek.includes(r.entitas) ? '— már nincs —' : '?')) + '"').join(' + ')
        : muveletNeve(e.muvelet) + ': „' + (e.valtozas?.cim ?? '—') + '"') + SZIN.vege);
    kiir('      ' + SZIN.halvany + j.azonosito.slice(0, 8)
      + ' · megszületett: ' + new Date(e.megszuletett).toLocaleString('hu-HU')
      // ⭐ D134 (ET-2/6): a támogatottság az állást foglalók (igen + nem) között — a tartózkodó külön, a részvételben számít
      + ' · ' + p.tamogatok + '/' + (p.tamogatok + p.ellenzok) + ' támogató (' + szazalek(p.tamogatottsagEzrelek) + ')'
      + (p.tartozkodok ? ' · ' + p.tartozkodok + ' tartózkodó' : '')
      + ' · részvétel ' + szazalek(p.reszveteliEzrelek) + SZIN.vege);

    // ⭐⭐ AZ ÉLŐ ÁLLÁS — csak az ÁLTALÁNOSNÁL van (D27, D134 10.). *A TÉNY örök (fent, a pillanatképben), az ÁLLÁS viszont
    // ÉL: hányan állnak mögötte MOST.* A csatlakozás és a tiltakozás szavazat (ET-1/4); címke nincs, csak a számok (ET-1/6).
    if (e.eloAllas) {
      const a = e.eloAllas;
      kiir('      ' + SZIN.halvany + 'most: ' + SZIN.vege
        + SZIN.jo + '👍 ' + a.tamogatok + SZIN.vege + SZIN.halvany + ' támogat · ' + SZIN.vege
        + SZIN.nem + '👎 ' + a.ellenzok + SZIN.vege + SZIN.halvany + ' ellenez · '
        + '🤷 ' + a.tartozkodok + ' tartózkodik · 🤐 ' + a.nemak + ' néma'
        + ' (támogatottság ' + szazalek(a.tamogatottsagEzrelek) + ', részvétel ' + szazalek(a.reszveteliEzrelek) + ')' + SZIN.vege);
      kiir('      ' + SZIN.halvany + '⚠️ Ebből semmi nem következik automatikusan (D27/6) — '
        + 'csak látszik, hányan állnak mögötte. A szavazatod bármikor megváltoztathatod.' + SZIN.vege);
    } else if (e.eloAllasIsmert === false) {
      // ⭐ D134: a döntés az ellenőrzött összegzésből jött — a mostani szavazatokat ez a készülék nem látja (nem nulla: nem ismert)
      kiir('      ' + SZIN.halvany + 'most: — ez a készülék a hely szeletét nem tartja egészében: a mostani állást nem ismeri '
        + '(a döntés az ellenőrzött összegzésből ismert)' + SZIN.vege);
    }
  };

  const szerkesztesiEgyezmenyek = szerkesztesiek.filter((j) => j.egyezmeny);
  const altalanosEgyezmenyek = altalanosak.filter((j) => j.egyezmeny);

  kiir();
  kiir(SZIN.vastag + 'SZERKESZTÉSI EGYEZMÉNYEK' + SZIN.vege);
  if (!szerkesztesiEgyezmenyek.length) {
    kiir(SZIN.halvany + '  (még nincs — akkor születik, ha egy szerkesztési javaslatot elfogadnak)' + SZIN.vege);
  }
  for (const j of szerkesztesiEgyezmenyek) egyezmenyKiirasa(j);

  if (altalanosEgyezmenyek.length) {
    kiir();
    kiir(SZIN.vastag + 'ÁLTALÁNOS EGYEZMÉNYEK' + SZIN.vege);
    for (const j of altalanosEgyezmenyek) egyezmenyKiirasa(j);
    kiir(SZIN.halvany + '  Csatlakozni vagy tiltakozni szavazattal: node koino.js szavaz <általános egyezmény> '
      + 'tamogat|ellenez|tartozkodik' + SZIN.vege);
  }
}

return {
  ABLAK_KESES_TURES, BEKOPOGO_KORLAT, FAJL_TAKARITAS_KOZ, KERESO_TOMORITES_KOZ, KETFOK, KEZI_KOPOGAS_MS, KOPOGAS_ARA_KORONKENT,
  KOPOGTATO_ELEVULES, POSTAFIOK_SZAMLALO_SZUNET, PROGRAM_GYOKER, SZELET_HIRDETES_KORLAT, adatMennyiseg, aktivFajlForrasCeljai,
  allapotKiirasa, allitasAdatai, atmeneti, atmenetiCel, atmenetiElolepetese, azonossagBeallitasa, behozandoKoinoja,
  bejegyzesekKiseroi, bemondasok, cimjegyzekBeallitasFajl, cimjegyzekHirdetese, cimjegyzekKeresese, cimjegyzekKor,
  csereAllapota, csereKihagyhato, dhtIsmertekMentese, dontesAzonositoja, ebrenTartas, elakadtPontokFelszabaditasa,
  ellenorzottOsszegzesek, eszlelesEsBejelentes, fajlForrasTudas, fajlMunkak, fajlResz, fajlTanulsag, fajlTarTakaritasa,
  fejlecTudas, fejlecValaszFeldolgozasa, felajanlasCsoportjai, felajanlasEredmenye, felajanlasKor, felderitesJegyzekIrasa,
  felderitesJegyzekOlvasasa, felderitesKor, feloldas, frissUdpCimJegyzese, frissUdpCimek, fuggoKerelemFelvetele,
  fuggoKerelmekAllasa, gyokerMelysegem, koinonMelysegem, koinonKosaraim, koinonKeretem, koinonKeretFajl, koinonTerhem, koinonLeadasKeretSzerint, koinonFelkeresekFeldolgozasa, felkeresEredmenySzovege, koinonPotlasKezzel, koinonHirdetettKosaraim, kezikonyvBejegyzeseim, halozatiKereses, horgonyok, hozzarendelesMegjegyzes, reszletekMegjegyzes, kezikonyvMegjegyzes,
  kapottCimekBeolvasztasa,
  feljegyzettKapuPort, kapuJelzesKiiro, kapuPortja, kapuPortjaFeljegyzese, kartyaKodjanakKiirasa, kepetKeszit, kerelmekIrasa, kerelmekOlvasasa, kereses,
  keresesFuggoAllasa, keresesMegjegyzes, keresoRegioim, keresoTar, keresoTarTomoritese, keretFajl, kesobbHivando,
  ketFokAllapota, keziCsere, keziHibaSzovege, keziKapuNyitasa, kiszolgalasBeallitas, kiszolgalasFajl, kiszolgalasiKeretHatara,
  keretAllasIrasa, kiszolgalasiKeretKapcsolo, kodOlvasoKeszites, koinoErvei, koinoSzuletese, koinoVerzioElonezete, koinoVerzioKeszitese, programFrissitesFeltoltese,
  koinoVerzioKiirasa, bekapcsolodasElonezete, bekapcsolodasVegrehajtasa, kopogtatoTemaBuffer, kornyezet, kornyezetSzam, kotesFeljegyzese,
  kuldoKulcsai, lapHianyzoinakElkerese, laposMegjegyzes, lezarasiOsszegzesekKiadasa, koinonOsszegzesekKiadasa, koinonOsszegzesekFelvetele, koinonEllenorzesKuszobei, meghivottProfilja, ora,
  orjaratErtesitesei, postafiokFrissitese, postafiokMegjegyzes, postafiokModositasa, programVerzioja, rajKorCeljaim,
  resAllapotKeszites, reszvetelHalmazom, sajatBejegyzesek, sajatHirdetendoTemak, sajatHorgonyom,
  sajatOsszesCim, sajatVallalasa, sikidomMegjegyzes, strukturaMegjegyzes, szabalyokSzovege, szovegKepeiKeresre,
  szovegOlvasoKeszites, tablaKliens, tablaKulcsBiztositasa, tablaraKiiras, tablarolOlvasas, tagsagFigyelmeztetes, tagsagKerdes,
  tar, tartottSzeleteim, terKartyaGyermekei, tomoritesEsedekesE, tomoritesFuttatasa, torzsElvartja, torzsElemKerese, torzsKerhetoi, torzsHatarBeallitasa,
  korCeljaim, orjaratHazimunkaja, kotesTaram, koinoCsatlakozas,
  // ⭐⭐ D121: a meghívás a lapon
  belepesHaNincs, meghivomOlvasasa, meghivoKiadasa, kiadottMeghivok, meghivoVisszavonasa, meghivasVegrehajtasa, tagsagAllapotom, helyiCimeim,
  profilomAllapota, igazoltMeghivasokAlairasa,
  // ⭐⭐ D125: a telepítés a kártyáról
  telepitesElonezete,
  // ⭐⭐ D126: a közösség feltöltött nézetei
  nezetFeltoltese, nezetKartyai, nezetKartyaja, nezetKodSzovege, nezetBekapcsolasaKeszuleken, nezetKikapcsolasaKeszuleken, nezetKerete,
  // ⭐⭐ D135: az alapértelmezett nézet és a nézetek képe (a programmal jöttekkel)
  alapNezetBeallitasaKeszuleken, nezetekKepe,
  // ⭐⭐ D137 ②: a nézetek könyvtára
  modulBekapcsolasaKeszuleken, sajatNezetFelvetele, modulTorleseKeszuleken, konyvtarKepe, modulKepe,
  tovabbitasok,
  tovabbitasokTakaritasa, tukorBeallitas, ujKoinoSzuletese,
  // ⭐ D119 (③): a családi munkának (a parancsok nem használják)
  resMunka, kerelemAtvetele,
  // ⭐⭐ D129 MA9 (B): a létrehozó küszöb-javaslata (a lap új gondolat / kategória / gondolattípus ablaka)
  letrehozoKuszobJavaslata
};
}

// ⭐⭐ D119 (②): a FŐ PÉLDÁNY — a becenév koinoja; a parancsok ennek a nevein futnak (mint a gyár előtt a modul-szintű nevein).
// ⭐ D119 (③): és a család első példánya (a hálózati parancsok a család többi koinoját is megnyitják — `csaladMegnyitasa`).
const foPeldany = await koinoPeldanyEgyszer(KOINO);
csaladPeldanyok.set(KOINO, foPeldany);
csaladFo = foPeldany;
const {
  ABLAK_KESES_TURES, BEKOPOGO_KORLAT, FAJL_TAKARITAS_KOZ, KERESO_TOMORITES_KOZ, KETFOK, KEZI_KOPOGAS_MS, KOPOGAS_ARA_KORONKENT,
  KOPOGTATO_ELEVULES, POSTAFIOK_SZAMLALO_SZUNET, PROGRAM_GYOKER, SZELET_HIRDETES_KORLAT, adatMennyiseg, aktivFajlForrasCeljai,
  allapotKiirasa, allitasAdatai, atmeneti, atmenetiCel, atmenetiElolepetese, azonossagBeallitasa, behozandoKoinoja,
  bejegyzesekKiseroi, bemondasok, cimjegyzekBeallitasFajl, cimjegyzekHirdetese, cimjegyzekKeresese, cimjegyzekKor,
  csereAllapota, csereKihagyhato, dhtIsmertekMentese, dontesAzonositoja, ebrenTartas, elakadtPontokFelszabaditasa,
  ellenorzottOsszegzesek, eszlelesEsBejelentes, fajlForrasTudas, fajlMunkak, fajlResz, fajlTanulsag, fajlTarTakaritasa,
  fejlecTudas, fejlecValaszFeldolgozasa, felajanlasCsoportjai, felajanlasEredmenye, felajanlasKor, felderitesJegyzekIrasa,
  felderitesJegyzekOlvasasa, felderitesKor, feloldas, frissUdpCimJegyzese, frissUdpCimek, fuggoKerelemFelvetele,
  fuggoKerelmekAllasa, gyokerMelysegem, koinonMelysegem, koinonKosaraim, koinonKeretem, koinonKeretFajl, koinonTerhem, koinonLeadasKeretSzerint, koinonFelkeresekFeldolgozasa, felkeresEredmenySzovege, koinonPotlasKezzel, koinonHirdetettKosaraim, kezikonyvBejegyzeseim, halozatiKereses, horgonyok, hozzarendelesMegjegyzes, reszletekMegjegyzes, kezikonyvMegjegyzes,
  kapottCimekBeolvasztasa,
  feljegyzettKapuPort, kapuJelzesKiiro, kapuPortja, kapuPortjaFeljegyzese, kartyaKodjanakKiirasa, kepetKeszit, kerelmekIrasa, kerelmekOlvasasa, kereses,
  keresesFuggoAllasa, keresesMegjegyzes, keresoRegioim, keresoTar, keresoTarTomoritese, keretFajl, kesobbHivando,
  ketFokAllapota, keziCsere, keziHibaSzovege, keziKapuNyitasa, kiszolgalasBeallitas, kiszolgalasFajl, kiszolgalasiKeretHatara,
  keretAllasIrasa, kiszolgalasiKeretKapcsolo, kodOlvasoKeszites, koinoErvei, koinoSzuletese, koinoVerzioElonezete, koinoVerzioKeszitese, programFrissitesFeltoltese,
  koinoVerzioKiirasa, bekapcsolodasElonezete, bekapcsolodasVegrehajtasa, kopogtatoTemaBuffer, kornyezet, kornyezetSzam, kotesFeljegyzese,
  kuldoKulcsai, lapHianyzoinakElkerese, laposMegjegyzes, lezarasiOsszegzesekKiadasa, koinonOsszegzesekKiadasa, koinonOsszegzesekFelvetele, koinonEllenorzesKuszobei, meghivottProfilja, ora,
  orjaratErtesitesei, postafiokFrissitese, postafiokMegjegyzes, postafiokModositasa, programVerzioja, rajKorCeljaim,
  resAllapotKeszites, reszvetelHalmazom, sajatBejegyzesek, sajatHirdetendoTemak, sajatHorgonyom,
  sajatOsszesCim, sajatVallalasa, sikidomMegjegyzes, strukturaMegjegyzes, szabalyokSzovege, szovegKepeiKeresre,
  szovegOlvasoKeszites, tablaKliens, tablaKulcsBiztositasa, tablaraKiiras, tablarolOlvasas, tagsagFigyelmeztetes, tagsagKerdes,
  tar, tartottSzeleteim, terKartyaGyermekei, tomoritesEsedekesE, tomoritesFuttatasa, torzsElvartja, torzsElemKerese, torzsKerhetoi, torzsHatarBeallitasa,
  korCeljaim, orjaratHazimunkaja, kotesTaram, koinoCsatlakozas,
  // ⭐⭐ D121: a meghívás a lapon
  belepesHaNincs, meghivomOlvasasa, meghivoKiadasa, kiadottMeghivok, meghivoVisszavonasa, meghivasVegrehajtasa, tagsagAllapotom, helyiCimeim,
  profilomAllapota, igazoltMeghivasokAlairasa,
  // ⭐⭐ D125: a telepítés a kártyáról
  telepitesElonezete,
  // ⭐⭐ D126: a közösség feltöltött nézetei
  nezetFeltoltese, nezetKartyai, nezetKartyaja, nezetKodSzovege, nezetBekapcsolasaKeszuleken, nezetKikapcsolasaKeszuleken, nezetKerete,
  // ⭐⭐ D135: az alapértelmezett nézet és a nézetek képe (a programmal jöttekkel)
  alapNezetBeallitasaKeszuleken, nezetekKepe,
  // ⭐⭐ D137 ②: a nézetek könyvtára
  modulBekapcsolasaKeszuleken, sajatNezetFelvetele, modulTorleseKeszuleken, konyvtarKepe, modulKepe,
  tovabbitasok,
  tovabbitasokTakaritasa, tukorBeallitas, ujKoinoSzuletese
} = foPeldany;

// ===================================
// ⭐⭐ D119 (③): A CSALÁDI MUNKA — egy társsal EGY munka (CS2 (A)), a közös koinok sorban ugyanazon a védett résen
// ===================================
//
// A csere nyitása a családomat is viszi (`cs`): a két fél a nyitott koinoja és a társáé alapján ugyanazt a közös listát számolja
// (rendezve — a két oldal sorrendje így ugyanaz). Ha a két nyitott koino egyezik, az a csere lement, utána a többi közös; ha
// nem („MÁSIK koino”), mind sorban. A más koinonak szóló kérést a fő példány átadja (`kerelemAtadasa`). A régi program nem
// küldi a családját — akkor csak a nyitott koino cseréje fut (mint eddig).

// Egy folyamatban legfeljebb ennyi családtag-példány (a terhe a készülék koinoival nő, amiket ő választott — 9. szabály).
const CSALAD_PELDANY_KORLAT = 16;

/** Egy koino családja: a születések láncának legfelső eleme (a gyökér); régi alakú koinonál maga a koino. */
async function koinoCsaladGyokere(k) {
  if (!azonositoAlaku(k)) return k;
  const { lanc } = await szuletesLanc(await koinoTaraEgyszer(k), k);
  return lanc.at(-1)?.azonosito ?? k;
}

/**
 * ⭐⭐ D119 (③): A CSALÁD MEGNYITÁSA — a készüléken ismert koinok közül, amelyik a fő koino családjába tartozik (közös gyökér —
 * CS1), példányként (korlátosan). A hálózati parancsok hívják (a kézi csere, a postaláda, az őrjárat). Az `iro`: a hosszan futó
 * folyamat a család tárainak írója is lesz (mint a fő koinoénak).
 */
async function csaladMegnyitasa({ iro = false } = {}) {
  if (!azonositoAlaku(KOINO)) return csaladPeldanyok;
  const gyoker = await koinoCsaladGyokere(KOINO);
  for (const k of await ismertKoinok(alapHely())) {
    if (csaladPeldanyok.size >= CSALAD_PELDANY_KORLAT) break;
    if (csaladPeldanyok.has(k) || !azonositoAlaku(k)) continue;
    try {
      if (!(await (await koinoTaraEgyszer(k)).esemeny(k))) continue;   // a születése még nincs a készüléken
      if ((await koinoCsaladGyokere(k)) !== gyoker) continue;           // független család (CS4 — másik őrjárat)
      const p = await koinoPeldanyEgyszer(k);   // ⭐ FL1: ha a felület már megnyitotta, ugyanaz
      if (iro) await p.tar.iroLeszek?.();
      csaladPeldanyok.set(k, p);
    } catch (hiba) {
      kiir(SZIN.halvany + '  · a család egy koinoja nem nyitható (' + rovidAzonosito(k) + '): ' + hiba.message + SZIN.vege);
    }
  }
  return csaladPeldanyok;
}

/**
 * ⭐⭐ D119 (⑥): A CSALÁD ÚJ KOINOI egy hosszan futó folyamatban — az őrjárat minden körében (a postaláda percenként) újra
 * megnyitja a családot: ami közben született (egy koino-verzió a lapról), bekapcsolódott (a bekapcsolódás) vagy csatlakozott (a
 * kártyáról), azt felveszi — újraindítás nélkül. A terhe a készülék koinoival nő, amiket ő választott (9. szabály).
 * @returns {Promise<Array<string>>} az újonnan felvett koinok
 */
async function csaladUjKoinoi() {
  const elotte = new Set(csaladPeldanyok.keys());
  await csaladMegnyitasa({ iro: true });
  const ujak = [...csaladPeldanyok.keys()].filter((k) => !elotte.has(k));
  for (const k of ujak) {
    const sz = await csaladPeldanyok.get(k).tar.esemeny(k).catch(() => null);
    kiir(SZIN.halvany + '  · a családból új koino: ' + rovidAzonosito(k) + (sz?.adat?.nev ? ' („' + sz.adat.nev + '”)' : '')
      + ' — mostantól ez az őrjárat cseréli' + SZIN.vege);
  }
  return ujak;
}

/** ⭐ D119 (⑥): az őrjárat köre a CSALÁD minden koinojának feljegyzésébe (`<koino>/csere.json`) — a lap koinonként látja, fut-e. */
async function csaladKorFeljegyzese(fn) {
  await Promise.all([...csaladPeldanyok.values()].map((p) => p.csereAllapota().modosit(fn)));
}

// ⭐ D119 (⑥): ennyi portot nézünk végig egy új őrjárat portjának (a 7373-tól kettesével — a páratlan a régi kézi próbáké).
const ORJARAT_PORT_KERESES = 64;
// ⭐ (2026-12-03 — egy második teszt koino a terep mellett): a keresés kezdete a beállított őrjárat-port (`KOINO_ORJARAT_PORT` — az
// indítók is ezt adják a `sajat` őrjáratának), különben az alapport. ⛔ Eddig a felület indította őrjárat mindig a 7373-tól keresett:
// egy második adat-mappa koinoja a terep (7373, 7375) mellett a 7377-et kapta — azt a próbák is használják.
const ORJARAT_KERESES_KEZDETE = (() => {
  const p = Number.parseInt(process.env.KOINO_ORJARAT_PORT ?? '', 10);
  return Number.isInteger(p) && p > 0 && p < 65536 ? p : ALAP_PORT;
})();

/**
 * ⭐⭐ D119 (⑥): A KOINO ŐRJÁRATÁNAK INDÍTÓ PARANCSA — a lap ezt írja ki, ha egy koinonak nincs futó őrjárata (CS5 (A): két külön
 * indítás marad). A becenévvel (ha van — a `sajat` az alap, az elhagyható), az adat-mappával (ha nem az alap), a platform
 * héjának alakjában (a felület ugyanazon a készüléken fut, mint az őrjárat lesz).
 */
async function orjaratInditoParancsa(k, port, perc) {
  const becenevek = await koinoBecenevei(k);
  const becenev = becenevek.includes('sajat') ? 'sajat'
    : (becenevek.sort((a, b) => a.length - b.length || (a < b ? -1 : 1))[0] ?? k);
  const valtozok = [];
  // ⭐ A telefonos indító (`termux/indit.sh` — `KOINO_INDITO=koino`) mellett a `koino` parancs a program parancsait is
  // futtatja, ugyanazzal az adattal (a 2026-11-02-i terepi próba: a `node koino.js …` a Termux mappájából el sem indult).
  const indito = process.env.KOINO_INDITO === 'koino';
  const alapAdat = indito && process.env.KOINO_ADAT === join(homedir(), 'koino-adat');
  if (process.env.KOINO_ADAT && !alapAdat) valtozok.push(['KOINO_ADAT', process.env.KOINO_ADAT]);
  if (becenev !== 'sajat') valtozok.push(['KOINO_AZONOSITO', becenev]);
  const parancs = (indito ? 'koino' : 'node koino.js') + ' orjarat ' + perc + ' ' + port;
  if (process.platform === 'win32') {
    return valtozok.map(([n, v]) => '$env:' + n + " = '" + String(v).replace(/'/g, "''") + "'; ").join('') + parancs;
  }
  const idez = (v) => (/^[A-Za-z0-9_./:@%+=-]+$/.test(v) ? v : "'" + String(v).replace(/'/g, "'\\''") + "'");
  return valtozok.map(([n, v]) => n + '=' + idez(v) + ' ').join('') + parancs;
}

/**
 * ⭐⭐ D119 (⑥): A KOINOK ŐRJÁRATAI (CS5 (A): a lap kimondja, ha egy koinonak nincs futó őrjárata) — koinonként: fut-e (a saját
 * feljegyzéséből: a családi őrjárat a családja minden koinojába írja a körét), és ha még nem írt bele, a családjának fut-e
 * őrjárata (az a következő körében felveszi — `csaladUjKoinoi`); ha egyik sem, az indító parancs egy szabad porttal.
 * @param {Array<string>} koinok
 * @returns {Promise<Map<string, {fut: boolean, port: number|null, perc: number|null, csaladbol: boolean, parancs: string|null}>>}
 */
async function koinokOrjaratai(koinok) {
  const most = Date.now();
  const allas = new Map();
  for (const k of koinok) {
    const a = await csereAllapota(k).olvas();
    const kep = csereAllapotKepe(a, most, { el: folyamatEl });
    allas.set(k, { fut: kep.orjarat.fut, port: a.kor?.port ?? null, perc: kep.orjarat.perc,
      csalad: await koinoCsaladGyokere(k).catch(() => k) });
  }
  const futok = [...allas.values()].filter((x) => x.fut);
  const foglalt = new Set(futok.map((x) => x.port).filter(Boolean));
  // ⭐ CS4 (A): családonként EGY őrjárat — a család minden koinoja ugyanazt a parancsot kapja (a fő koinoé, ha a családban van;
  // különben a gyökéré, ha a készüléken van; különben az elsőé), egy porttal.
  const csaladParancsa = new Map();
  const ki = new Map();
  // ⚠️ (D138 ④ — a próba lelete): a szabad portot ÁLLANDÓ sorrendben osztjuk ki (a család, majd a koino azonosítója szerint), nem a hívóéban — a
  // tér a koinókat a rendezése szerint adja, és a rendezés így átírta, melyik koino melyik portot kapja a javasolt parancsban (aki két
  // sorrendben másolt parancsot, két őrjáratot ugyanarra a portra indíthatott volna)
  const sorrendben = [...allas].sort(([ka, a], [kb, b]) => (a.csalad < b.csalad ? -1 : a.csalad > b.csalad ? 1 : ka < kb ? -1 : ka > kb ? 1 : 0));
  for (const [k, x] of sorrendben) {
    const csaladi = x.fut ? null : futok.find((y) => y.csalad === x.csalad) ?? null;
    let parancs = null;
    if (!x.fut && !csaladi) {
      if (!csaladParancsa.has(x.csalad)) {
        const tagok = [...allas.keys()].filter((m) => allas.get(m).csalad === x.csalad).sort();   // (a sorrend itt sem a hívóé)
        const kepviselo = tagok.includes(KOINO) ? KOINO : tagok.includes(x.csalad) ? x.csalad : tagok[0];
        const kx = allas.get(kepviselo);
        let port = kx.port && !foglalt.has(kx.port) ? kx.port : null;
        for (let i = 0; port == null && i < ORJARAT_PORT_KERESES; i++) if (!foglalt.has(ORJARAT_KERESES_KEZDETE + 2 * i)) port = ORJARAT_KERESES_KEZDETE + 2 * i;
        foglalt.add(port);
        const perc = futok[0]?.perc ?? kx.perc ?? 5;
        csaladParancsa.set(x.csalad, { parancs: await orjaratInditoParancsa(kepviselo, port, perc), indito: { koino: kepviselo, port, perc } });
      }
      parancs = csaladParancsa.get(x.csalad).parancs;
    }
    ki.set(k, { fut: x.fut || !!csaladi, port: x.fut ? x.port : csaladi?.port ?? null, perc: x.fut ? x.perc : csaladi?.perc ?? null,
      csaladbol: !!csaladi, parancs, csalad: x.csalad,
      // ⭐⭐ D132 (③a — KV5): a felület folyamatában a nem futó család őrjáratát a felület maga indítja (a lap ezt mondja ki)
      ...(parancs ? { indito: csaladParancsa.get(x.csalad).indito, feluletInditja: feluletIndult !== null } : {}) });
  }
  return ki;
}

// ===================================
// ⭐⭐ D132 (③a — KV5, CS5 (B)): A FELÜLET INDÍTJA A HIÁNYZÓ ŐRJÁRATOKAT
// ===================================
//
// Csaba (2026-11-30, a ③ ajánlásai): a felület MAGÁTÓL indítja — az indulása után (egy várakozással: a telefonos és a windowsos
// indító a fő őrjáratot a felület UTÁN indítja, és két őrjárat ugyanarra a családra két porton duplán cserélne) és egy új koino
// vagy csatlakozás után —, minden családnak, amelyiknek nincs futó őrjárata (az életjel szerint: `koinokOrjaratai`); amit indított,
// az vele együtt áll le (a PID-jét az őrjárat figyeli — egy „kemény” leállítás után is), és ha a családjának közben egy másik
// őrjárata is fut, a sajátját leállítja. ⚠️ Kimondott határ: minden további őrjárat egy újabb folyamat a készüléken (akku, adat).

/** család (gyökér) → { folyamat, koino, port, becenev, indult } — amit ez a felület indított. */
const feluletOrjaratai = new Map();
/** A felület indulásának ideje (null: ez a folyamat nem felület). */
let feluletIndult = null;
/** Az első nézés előtti várakozás (ms) — a próbák rövidebbet adnak. */
const ORJARAT_INDITAS_KESES = Number.parseInt(process.env.KOINO_ORJARAT_KESES ?? '', 10) || 30000;
/** Milyen gyakran néz rá (ms). */
const ORJARAT_NEZES_KOZ = Number.parseInt(process.env.KOINO_ORJARAT_NEZES ?? '', 10) || 60000;

/** Egy koino becenevéből az őrjárat környezete (a `sajat`-nál nincs `KOINO_AZONOSITO`) — ugyanaz a választás, mint a parancsé. */
async function orjaratBecenevee(k) {
  const becenevek = await koinoBecenevei(k);
  return becenevek.includes('sajat') ? 'sajat'
    : (becenevek.sort((a, b) => a.length - b.length || (a < b ? -1 : 1))[0] ?? k);
}

let orjaratNezesFut = null;
/**
 * ⭐⭐ D132 (③a): A HIÁNYZÓ ŐRJÁRATOK — a fölöslegessé vált sajátot leállítja, a hiányzót elindítja (családonként egyet).
 * @returns {Promise<Array<{becenev: string, port: number, pid: number}>>} amit most indított
 */
function hianyzoOrjaratokInditasa() {
  if (!orjaratNezesFut) orjaratNezesFut = hianyzoOrjaratok().finally(() => { orjaratNezesFut = null; });
  return orjaratNezesFut;
}
async function hianyzoOrjaratok() {
  if (feluletIndult === null || Date.now() - feluletIndult < ORJARAT_INDITAS_KESES) return [];
  const allas = await koinokOrjaratai((await ismertKoinok(alapHely())).filter(azonositoAlaku));
  // ----- 1. a sajátom, ha fölösleges: a családjának egy MÁSIK porton is fut őrjárata (pl. a halasztott bekapcsolódás után) -----
  for (const [gy, x] of feluletOrjaratai) {
    if (x.folyamat.exitCode !== null) { feluletOrjaratai.delete(gy); continue; }
    const csalad = await koinoCsaladGyokere(x.koino).catch(() => x.koino);
    const masik = [...allas.values()].some((y) => y.csalad === csalad && y.fut && !y.csaladbol && y.port && y.port !== x.port);
    if (masik) {
      try { x.folyamat.kill(); } catch { /* már nem fut */ }
      feluletOrjaratai.delete(gy);
      kiir(SZIN.halvany + '↻ ' + ora() + ' a(z) „' + x.becenev + '” őrjáratát leállítottam — a családjának egy másik őrjárata fut' + SZIN.vege);
    }
  }
  // ----- 2. a hiányzók: családonként egy -----
  const indult = [];
  const foglalt = new Set([...allas.values()].map((y) => y.port).filter(Boolean));
  for (const y of allas.values()) {
    if (y.fut || !y.indito || feluletOrjaratai.has(y.csalad)) continue;
    const { koino, perc } = y.indito;
    // ⛔ A port a készüléken MÁS adat-mappa folyamatáé is lehet (a laptopon a terep őrjáratai a 7373-on és a 7375-ön) — a
    // `koinokOrjaratai` csak ezt a mappát látja; ha a port foglalt, az őrjárat el sem indulna, és a felület percenként újrapróbálná.
    const port = await szabadUdpPort(y.indito.port, foglalt);
    if (port === null) {
      kiir(SZIN.nem + '⚠ ' + ora() + ' nincs szabad port a(z) „' + koino.slice(0, 8) + '…” őrjáratának' + SZIN.vege);
      continue;
    }
    foglalt.add(port);
    const becenev = await orjaratBecenevee(koino);
    const env = { ...process.env, KOINO_FELULET_PID: String(process.pid) };
    if (becenev === 'sajat') delete env.KOINO_AZONOSITO; else env.KOINO_AZONOSITO = becenev;
    const { spawn } = await import('node:child_process');
    const { openSync, closeSync } = await import('node:fs');
    const naplo = join(alapHely(), 'orjarat-' + String(becenev).replace(/[^\p{L}\p{N}_-]/gu, '_') + '.log');
    const fd = openSync(naplo, 'w');
    let folyamat;
    try {
      folyamat = spawn(process.execPath, [join(PROGRAM_GYOKER, 'koino.js'), 'orjarat', String(perc), String(port)],
        { env, stdio: ['ignore', fd, fd], windowsHide: true });
    } finally {
      closeSync(fd);
    }
    const bejegyzes = { folyamat, koino, port, becenev, indult: Date.now() };
    feluletOrjaratai.set(y.csalad, bejegyzes);
    folyamat.on('exit', () => { if (feluletOrjaratai.get(y.csalad) === bejegyzes) feluletOrjaratai.delete(y.csalad); });
    kiir(SZIN.halvany + '↻ ' + ora() + ' elindítottam a(z) „' + becenev + '” őrjáratát (' + port + '-es port, pid ' + folyamat.pid
      + ', a naplója: ' + naplo + ')' + SZIN.vege);
    indult.push({ becenev, port, pid: folyamat.pid });
  }
  return indult;
}

/**
 * ⭐ D132 (③a): egy SZABAD UDP-port a megadottól (kettesével, mint az őrjárat-parancs választása) — kipróbálva: megnyitja és
 * bezárja. A `foglalt` a már kiosztottak (ebben a mappában).
 * @returns {Promise<number|null>}
 */
async function szabadUdpPort(kezdo, foglalt = new Set()) {
  const dgram = await import('node:dgram');
  for (let i = 0; i < ORJARAT_PORT_KERESES; i++) {
    const p = kezdo + 2 * i;
    if (foglalt.has(p) || p > 65535) continue;
    const szabad = await new Promise((kesz) => {
      const s = dgram.createSocket('udp4');
      s.once('error', () => { try { s.close(); } catch { /* — */ } kesz(false); });
      s.bind(p, () => s.close(() => kesz(true)));
    });
    if (szabad) return p;
  }
  return null;
}

/** ⭐ D132 (③a): amit a felület indított, vele együtt áll le. */
function feluletOrjaratainakLeallitasa() {
  for (const x of feluletOrjaratai.values()) { try { x.folyamat.kill(); } catch { /* már nem fut */ } }
  feluletOrjaratai.clear();
}

/** ⭐ D132 (③a): egy új koino vagy csatlakozás után — egy kis várakozással (az indító közben a sajátját elindíthatja). */
function orjaratNezesHamarosan() {
  if (feluletIndult === null) return;
  setTimeout(() => { hianyzoOrjaratokInditasa().catch(() => {}); }, Math.min(15000, ORJARAT_INDITAS_KESES)).unref?.();
}

/**
 * ⭐⭐ D119 (⑥): A TÁRS FELVÉTELE az induló címek közé (készülék-szintű; a futó őrjárat minden körében újraolvassa) — a parancs
 * (`tars`) és a lap („Társ felvétele…”) ugyanezt hívja. A saját címet nem tiltjuk, csak kimondjuk (két példány egy gépen).
 * @returns {Promise<{sajat: boolean}>}
 */
async function tarsFelvetele({ hoszt, port = ALAP_PORT, nev = null }) {
  const sajat = sajatCimE(hoszt, await sajatOsszesCim());
  await tarsakTarolo().modosit((lista) => tarsHozzaadasa(lista, { hoszt, port, nev: nev || undefined }));
  return { sajat };
}

/** ⭐ D119 (⑥): egy társ levétele az induló címek közül (a parancs és a lap). @returns {Promise<number>} hányat vettünk le */
async function tarsLevetele(hoszt, port) {
  let torolt = 0;
  await tarsakTarolo().modosit((lista) => {
    const eredmeny = tarsTorlese(lista, hoszt, port);
    torolt = eredmeny.torolt;
    return eredmeny.lista;
  });
  return torolt;
}

/**
 * ⭐ (2026-12-10): VAN-E MÁR E-EMBER EZEN A KÉSZÜLÉKEN a meghívó koinojában (belépéssel) — és nem ugyanazzal a meghívóval jött-e.
 * null, ha nincs (vagy ugyanaz a meghívó jött újra); különben { tag, nev (a profilja szerint), regiMeghivottNev (akinek a régi
 * meghívója szólt) }. A koinot nem nyitja meg, ha a készülék nem ismeri (a mappája nincs meg).
 * @param {{koino: string, azonosito: string}} m - az olvasott meghívó
 */
async function keszulekEembere(m) {
  if (!azonositoAlaku(m?.koino) || !existsSync(join(alapHely(), m.koino))) return null;
  const p = await koinoPeldanyEgyszer(m.koino);
  const a = await p.profilomAllapota();
  if (!a.belepve) return null;
  const regi = await p.meghivomOlvasasa();
  if (regi?.i === m.azonosito) return null;
  return { tag: !!a.tag, nev: a.mezok?.nev ?? null, regiMeghivottNev: regi?.nev ?? null };
}

/** ⭐ (2026-12-10): a kimondás, ha a készülék e-embere már tag — a meghívót nem használtuk fel (a parancs és a lap is ezt mondja). */
function marTagSzovege(e) {
  return 'Ezen a készüléken ebben a koinoban már van egy tag e-ember' + (e.nev ? ' („' + e.nev + '”)' : '') + ' — ezt a meghívót („'
    + (e.meghivottNev ?? '?') + '”) NEM használtam fel. Ha másnak szól, neki saját készülék (vagy külön Windows-fiók) kell — ott '
    + 'futtassa a telepítő sort; ha nem kell, aki kiállította, visszavonhatja (✉️ Meghívóim).';
}

/** ⭐ (2026-12-10): a kérdés szövege, ha a készüléken ebben a koinoban már belépett valaki (még nem tag) — egy másik meghívóval. */
function ugyanazKerdesSzovege(e) {
  return 'Ezen a készüléken ebben a koinoban már belépett valaki' + (e.regiMeghivottNev ? ' — „' + e.regiMeghivottNev + '” meghívójával'
    : '') + (e.nev && e.nev !== e.regiMeghivottNev ? ' (a profilja szerint: „' + e.nev + '”)' : '') + '. Te voltál? Ha igen, az új '
    + 'meghívód ezt a belépést viszi tovább (a neved a profilodban javíthatod). Ha nem: egy másik e-emberhez saját készülék (vagy '
    + 'külön Windows-fiók) kell — itt semmit nem írok felül.';
}

/**
 * ⭐⭐ D121 (②): A MEGHÍVÓ ELFOGADÁSA — a belépő oldala (MH4 (A): a beillesztés után minden magától): a csatlakozás (a megadott
 * becenévvel — a lapon a felületé, ha szabad), a meghívó készülékének címei társnak (a megnevezésével), és a belépés a koinoba.
 * A `csatlakoz <meghívó>` parancs és a lap („🔗 Csatlakozás”) ugyanezt hívja. Az ellenőrző kódot adja vissza (MH3): ezt mondja
 * be a belépő a meghívójának.
 * @param {string} szoveg - a beillesztett meghívó (a körülötte lévő szöveggel együtt is)
 * @param {{becenev?: string|null, felulir?: boolean, peldany?: Object}} [b]
 */
/**
 * ⭐⭐ D132 (①c (A) — Csaba, 2026-11-30: „bekapcsolódjon”): a meghívó egy GYERMEK koinoé (a szülőjét megnevezi), és én a szülő tagja
 * vagyok, a gyermekben pedig még nincs horgonyom — akkor belépés helyett bekapcsolódom (a szülőbeli múltam és a pontjaim jönnek).
 * Különben null (a mai út: belépés — vagy ha már van horgonyom, a meghívó arra szól).
 * @returns {Promise<{szulo: string, szuloNev: string|null}|null>}
 */
async function meghivoBekapcsolodasa(m) {
  if (!azonositoAlaku(m?.szulo)) return null;
  const ismert = await ismertKoinok(alapHely());
  if (!ismert.includes(m.szulo)) return null;
  if (ismert.includes(m.koino) && (await (await koinoPeldanyEgyszer(m.koino)).tagsagAllapotom()).horgony) return null;
  const Pp = await koinoPeldanyEgyszer(m.szulo);
  if (!(await Pp.tagsagAllapotom()).tag) return null;
  return { szulo: m.szulo, szuloNev: (await Pp.koinoSzuletese())?.adat?.nev ?? null };
}

async function meghivoElfogadasa(szoveg, { becenev = null, felulir = false, peldany = foPeldany, bekapcsolodas = null,
  ugyanaz = null } = {}) {
  const r = meghivoOlvasasa(szoveg);
  if (!r.meghivo) throw new Error('A meghívó nem olvasható: ' + r.hiba + '.');
  const m = r.meghivo;
  // ⭐ (2026-12-10 — Csaba: „azt sem szeretném, hogy ha ugyan azt az eszközt használná, több e-ember is, akkor azzok szabotálják
  // egymást”): EZEN A KÉSZÜLÉKEN EBBEN A KOINOBAN MÁR VAN E-EMBER — egy adatmappa egy azonosság, egy e-ember. Ha egy MÁSIK meghívót
  // másolnak be, mint amivel ő jött: ha már tag, nem használjuk fel (kimondva — a meghívó másnak szólhat); ha még vár, előbb a
  // kérdés: „te léptél be itt korábban?” (amíg nincs igen, semmi nem íródik — különben egy másik ember meghívója az első e-embert
  // léptetné be). Ugyanaz a meghívó újra (a telepítő sor ismét — a frissítés) a régi úton megy.
  const elozo = await keszulekEembere(m);
  if (elozo?.tag) {
    return { marTag: true, koino: m.koino, nev: elozo.nev, meghivottNev: m.meghivottNev };
  }
  if (elozo && ugyanaz !== true) {
    return { kerdes: 'ugyanaz', koino: m.koino, nev: elozo.nev, regiMeghivottNev: elozo.regiMeghivottNev, meghivottNev: m.meghivottNev };
  }
  // ⭐⭐ D132 (①c (A)): a szülő tagja — előbb a kérdés (a lap kimondja és megkérdezi; a parancs `bekapcsolodas: true`-val hív),
  // és amíg nincs igen, semmi nem íródik (a csatlakozás sem)
  const bk = await meghivoBekapcsolodasa(m);
  if (bk && bekapcsolodas !== true) {
    return { kerdes: 'bekapcsolodas', koino: m.koino, szulo: bk.szulo, szuloNev: bk.szuloNev, meghivottNev: m.meghivottNev };
  }
  const cs = await peldany.koinoCsatlakozas(m.koino, { becenev, felulir });
  const tarsak = [];
  for (const c of m.cimek) {
    const t = await tarsFelvetele({ hoszt: c.hoszt, port: c.port, nev: 'meghívó' });
    tarsak.push({ ...c, ...(t.sajat ? { sajat: true } : {}) });
  }
  const p = await koinoPeldanyEgyszer(m.koino);
  // ⭐⭐ D132 (①c (A)): bekapcsolódás a belépés helyett — ha a gyermek születése megvan (a tárában vagy a szülő kártyáján), most;
  // ha még nincs, a bekapcsolódás megvárja (az első csere hozza — `halasztottBekapcsolodas`), és addig belépés sem íródik
  let b;
  let bekapcsolodasa = null;
  if (bk) {
    const Pp = await koinoPeldanyEgyszer(bk.szulo);
    const g = (await Pp.bekapcsolodasElonezete()).gyermekek.find((x) => x.azonosito === m.koino) ?? null;
    if (g && !g.lehet) {
      throw new Error('A bekapcsolódás nem megy: ' + g.ok + ' — a szülőben, a téren a gyermek kártyájának ☰ „🌿 Bekapcsolódom ide…”'
        + ' pontjával (vagy a bekapcsolodas paranccsal) intézd el; utána a meghívód a bekapcsolódásodra szól.');
    }
    if (g) {
      const k = await Pp.bekapcsolodasVegrehajtasa(m.koino);
      b = { horgony: k.bek.azonosito, uj: false };
      bekapcsolodasa = { ...bk, halasztva: false, hozottOsszeg: k.hozottOsszeg, hianyzoMezok: k.hianyzoMezok };
    } else {
      b = { horgony: null, uj: false };
      bekapcsolodasa = { ...bk, halasztva: true };
    }
  } else {
    b = await p.belepesHaNincs();
  }
  // ⭐⭐ D122: a meghívóm (az azonosító és a titok — a bizonyítékhoz; a meghívó által beírt név — a profil-űrlap előtöltéséhez)
  const elfogadva = Date.now();
  // ⭐ M7: a meghívó címei is (a kérelem útján a társ tábla-kulcsát nem kapjuk meg — a címéről ismerjük fel a meghívó gépét)
  await writeFile(join(alapHely(), m.koino, 'meghivom.json'), JSON.stringify({ i: m.azonosito, s: m.titok, nev: m.meghivottNev,
    alairo: m.alairo, lejar: m.lejarat, profilMezok: m.profilMezok, ido: elfogadva,
    cimek: m.cimek.map((c) => c.hoszt + ':' + c.port),
    ...(bekapcsolodasa ? { bekapcsolodas: { szulo: bekapcsolodasa.szulo, ...(bekapcsolodasa.halasztva ? {} : { kesz: elfogadva }) } } : {}) }),
    'utf8');
  // ⭐ M7: a belépés útja innen indul — a lap sávja azonnal kimondja (az őrjárat még el sem indult)
  try { await p.csereAllapota().modosit((a) => belepesKezdete(a, { elfogadva, lejar: m.lejarat ?? null })); }
  catch (hiba) { console.warn('meghivoElfogadasa - a belépés feljegyzése nem ment', { ok: hiba.message }); }
  // ⭐⭐ D121 MH6 (A): A JELENTKEZÉS KÉT HÁLÓZAT KÖZÖTT — függő kérelem a koino születésére, CÉL NÉLKÜL, csak a meghívó
  // készülékének kopogtatójával: az őrjáratom a DHT-n jelentkezik a meghívó készülék-témáján (D92/1), a meghívó őrjárata
  // visszakopog, és a rés megnyílik. Ugyanazon a wifin nem zavar: ott a csere a felvett címen megy (a cél nélküli kérelmet a
  // munka csak egy ismeretlen bekopogónál választja — amikor épp kopogtatunk).
  let jelentkezes = false;
  try {
    // ⭐ M4 (B4 (a)): a jelentkezés a meghívó lejáratáig él (nem két óráig) — a tagsággal lezárul (`belepesKovetese`)
    await p.fuggoKerelemFelvetele({ fajta: 'szelet', kulcs: m.koino, meddig: m.lejarat }, { cimek: [], dht: false,
      kopogtatok: [{ fajta: 'keszulek', kulcs: m.alairo }] });
    jelentkezes = true;
  } catch (hiba) {
    console.warn('meghivoElfogadasa - a jelentkezés (a kopogtató) nem vehető fel', { ok: hiba.message });
  }
  return { koino: m.koino, meghivottNev: m.meghivottNev, alairo: m.alairo, tarsak, horgony: b.horgony, ujBelepes: b.uj,
    profilMezok: m.profilMezok, csatlakozas: cs, jelentkezes, bekapcsolodas: bekapcsolodasa };
}

/** ⭐⭐ D119 (③): a családom másik koinojának szóló kérés átadása annak a példányának (null, ha nincs ilyen példány). */
function kerelemAtadasa() {
  return async (u, x) => {
    const p = csaladPeldanyok.get(u?.koino);
    return p ? p.kerelemAtvetele(u, x) : null;
  };
}

/**
 * ⭐⭐ D119 (④a): A D99 A CSALÁDRA — a társ akkor hagyható ki ebben a körben, ha a VELE legutóbb közösen cserélt koinok
 * mindegyikében (a családi munka jegyzi — `csaladKozosTarssal`; ha még nem cseréltünk, a fő koino) nincs mondanivalóm.
 * @param {string|null} alairo
 * @param {number} felKor - ms
 */
async function csaladCsereKihagyhato(alairo, felKor) {
  if (typeof alairo !== 'string') return false;
  const koinok = csaladKozosTarssal.get(alairo) ?? [KOINO];
  if (!koinok.length) return false;
  for (const k of koinok) {
    const p = csaladPeldanyok.get(k);
    if (!p || !(await p.csereKihagyhato(alairo, felKor))) return false;
  }
  return true;
}

/**
 * ⭐ D119 (④b): egy családi koino munka-állapota — a fő koinoé a megadott (`fo`); a többié egyszer készül
 * (`resAllapotKeszites`), és a készülék-szintű tudást (a friss címek, a saját külső cím) a fő állapotból veszi át.
 */
async function csaladAllapota(k, fo) {
  if (k === KOINO) return fo;
  if (!csaladAllapotok.has(k)) {
    const a = await csaladPeldanyok.get(k).resAllapotKeszites({ udpElevules: fo.udpElevules });
    a.koinoJel = '[' + rovidAzonosito(k) + '] ';
    csaladAllapotok.set(k, a);
  }
  const a = csaladAllapotok.get(k);
  a.frissUdp = fo.frissUdp;
  a.sajatKulsoUdp = fo.sajatKulsoUdp;
  a.allando = fo.allando;
  a.hirdetendoDhtGepek = fo.hirdetendoDhtGepek;
  return a;
}

/** ⭐⭐ D119 (③): a családi munka eredménye — az első (a nyitott koino) és a többi közös koino munkája együtt. */
function csaladEredmenye(elso, tobbi, kozos) {
  if (!tobbi.length) return elso;
  const osszeg = (m) => [elso, ...tobbi].reduce((s, r) => s + (Number.isFinite(r?.[m]) ? r[m] : 0), 0);
  return { ...elso, uj: osszeg('uj'), kuldott: osszeg('kuldott'), bajt: osszeg('bajt'), korok: osszeg('korok'),
    // ⭐ ha a nyitott koinoink eltértek, de a család közös koinoi lementek, az elérés — nem „MÁSIK koino”
    masKoino: null, alairo: elso.alairo ?? tobbi.find((r) => r?.alairo)?.alairo ?? null, csaladKoinok: kozos };
}

/**
 * ⭐⭐ D119 (③): A CSALÁDI MUNKA-KÉSZÍTŐ — a kapu munkája (a kézi csere, a postaláda, az őrjárat): egy kézfogás, a fő példány
 * munkája (a nyitásban a családommal), aztán a társsal KÖZÖS többi koino munkája sorban, ugyanazon a védett résen.
 */
function csaladMunkaKeszito(allapot) {
  return async (nyersHalo, tars) => {
    // ⭐ D119 (④c): a család másik koinojának FÜGGŐ KÉRELME nem kíván külön utat — a közös koino munkája (lent) a saját
    // állapotával fut, és a munka eleje ott is megnézi, van-e kérelme ehhez a társhoz (`fuggoKerelemValasztasa`). Mérve (a
    // D119 ④ parancssor-próbája): a gyermek kérelme így lemegy — egy külön választás a munka előtt fölösleges volt.
    const halo = await kezfogasUdpResen(nyersHalo, tars.cim, tars.port);
    let elso;
    try {
      elso = await foPeldany.resMunka(allapot, halo, tars);
    } finally {
      halo.zar();
    }
    // ⭐⭐ D124 ③: a munka lement — közös a szállításunk és a nyelvünk; ha a társat „nem értettük”, már értjük (a bekopogó is törli:
    // ha ő frissített, és ő kopog be, nem kell kivárnunk a szünetünket).
    await ertjukEgymast(elso?.alairo ?? null, tars, { nyelv: elso?.nyelv ?? null, szallitas: tars?.szallitas ?? null });
    // ⭐ D119 (⑤): ha a társ egy MÁSIK koino-n felelt, és közös koinonk sincs vele (egy független család kapuja, vagy a régi
    // program), ez a címe nem az, ahol keressük — a kör nem veszi elértnek (`masutt`), és a társ többi címét hívja.
    if (!Array.isArray(elso?.tarsCsalad)) return elso?.masKoino ? { ...elso, masutt: true } : elso;
    const kesz = elso.masKoino ? null : KOINO;
    const kozos = elso.tarsCsalad.filter((k) => k !== kesz && csaladPeldanyok.has(k)).sort();
    const tobbi = [], lement = [];
    let bukas = null;
    for (const k of kozos) {
      try {
        // ⛔ Koinonként ÚJ kézfogás (új védett rés) — mérve: a két fél az előző munka végét nem egyszerre éri el (a fájl-randevú
        // kiszolgálója a tétlenségi óráig vár), és egy még nyitott (vagy utóhangban figyelő) kapcsolat a következő munka első
        // darabját a SAJÁT ismétlésének nézi (nyugtázza, és elvész — mindkét fél a másikra vár). A más kulcsú csomagot a régi rés
        // eldobja, a régi rés a lezárt beszélgetés után kézfogásra nem felel, és a korábban végző fél kivárja a lassabbat
        // (`UTOLAGOS_KEZFOGAS_IDO`).
        const haloK = await kezfogasUdpResen(nyersHalo, tars.cim, tars.port, { varakozasiIdo: UTOLAGOS_KEZFOGAS_IDO });
        try {
          // ⚠️ A koino saját fájl-része (nem a fő koinoé) — a kör egyszer összeállított fájl-kérelme a fő koinoé.
          // ⭐ D119 (④b): a koino a SAJÁT munka-állapotával (a kopogtatói, a raj-köre, a próbált kérelmei — `csaladAllapota`)
          tobbi.push(await csaladPeldanyok.get(k).resMunka(await csaladAllapota(k, allapot), haloK, tars));
          lement.push(k);
        } finally {
          haloK.zar();
        }
      } catch (hiba) {
        // ⭐ A nyitott koino cseréje már lement — az áll; a többi közös a következő munkában (a társ valószínűleg elment).
        bukas = { koino: k, ok: hiba.message };
        break;
      }
    }
    if (lement.length) {
      kiir(SZIN.halvany + '  ⛬ ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a család közös koinoi is: '
        + lement.map((k) => rovidAzonosito(k)).join(', ') + SZIN.vege);
    }
    if (bukas) {
      kiir(SZIN.halvany + '  · ' + ora() + ' ' + tars.cim + ':' + tars.port + ' — a család ' + rovidAzonosito(bukas.koino)
        + ' koinojának cseréje elmaradt: ' + bukas.ok + SZIN.vege);
    }
    // ⭐ D119 (④a): a D99 a családra — mely koinoink mentek le ezzel a társsal (a következő kör ebből dönt a kihagyásról)
    const alairo = elso.alairo ?? tobbi.find((r) => r?.alairo)?.alairo ?? null;
    if (alairo) {
      csaladKozosTarssal.delete(alairo);
      csaladKozosTarssal.set(alairo, [...(elso.masKoino ? [] : [KOINO]), ...lement]);
      while (csaladKozosTarssal.size > 512) csaladKozosTarssal.delete(csaladKozosTarssal.keys().next().value);
    }
    return { ...csaladEredmenye(elso, tobbi, lement), ...(bukas ? { csaladBukas: bukas } : {}),
      ...(elso.masKoino && !lement.length ? { masutt: true } : {}) };
  };
}

if (ujE || szuletettE) {
  kiir(SZIN.vastag + (ujE ? 'Új kulcs készült — ez mostantól a személyazonosságod.'
    : 'A kulcsod születést kapott (D128) — a neved ezzel új.') + SZIN.vege);
  kiir('  ' + rovidAzonosito(szerzo));
  kiir(SZIN.halvany + '  A kulcs helye: ' + tarolo.fajl + SZIN.vege);
  kiir(SZIN.halvany + '  Mentsd el: node koino.js mentes <fájl>' + SZIN.vege);
  kiir();
}
// ⭐⭐ D128 (②a — KC3 (A)): amíg a csere-kulcs a gépen van, szólunk.
// ⚠️ A standard hibakimenetre — a parancsok kimenetét (pl. a JSON-t) nem zavarja.
if (existsSync(CSERE_KULCS_FAJL)) {
  process.stderr.write('⚠ A CSERE-KULCSOD még a gépen van: ' + CSERE_KULCS_FAJL + '\n'
    + '  Ezzel szerezheted vissza az azonosságodat, ha a kulcsod elveszik vagy ellopják. Vidd el a gépről (papírra'
    + ' vagy pendrive-ra), és utána töröld innen — egy ellopott gépen ne legyen.\n'
    + '  Papírra: node koino.js papir — ha leírtad, a `papir kesz <a leírt kód>` ellenőrzi, és törli a fájlt.\n');
}

try {
  // ⭐ B/2: a vállalttá vált átmeneti szeletek a tartós tárba (pl. ha az előző parancs pontot tett rájuk).
  await atmenetiElolepetese();
  // ⭐⭐ D128 (②e3 — Csaba: „a segítők EGYSZER cselekszenek”): a segítő készüléke magától véglegesít a várakozás után, és a teljes
  // helyreállítást a bizonyítékkal beviszi — minden parancs elején is (nem csak az őrjáratban). ⚠️ A hibája nem akasztja meg a parancsot.
  try {
    const g = await helyreallitasokGondozasa(kornyezet, { most: Date.now() + (Number.parseInt(process.env.KOINO_ORAELTOLAS ?? '0', 10) || 0) });
    if (g.veglegesitettek.length || g.bevittek.length) {
      process.stderr.write('helyreállítás: ' + g.veglegesitettek.length + ' véglegesítve, ' + g.bevittek.length + ' bevíve a koinoba\n');
    }
  } catch (hiba) {
    process.stderr.write('⚠ a helyreállítások gondozása most nem sikerült: ' + hiba.message + '\n');
  }
  // ⭐⭐ D128 (③c — 9.12): a nekem szóló keret-átadások átvétele (egy másik készülékemtől — a cserével jött). ⚠️ A hibája nem akaszt.
  try {
    const a = await keretAtvetelekGondozasa(kornyezet);
    if (a.atvetelek.length) process.stderr.write('keret: ' + a.atvetelek.length + ' átadást átvettem egy másik készülékemtől\n');
  } catch (hiba) {
    process.stderr.write('⚠ a keret átvétele most nem sikerült: ' + hiba.message + '\n');
  }
  // ⭐⭐ D128 (③b — 9.12): az azonosságom kezelése (a kulcscsere, a kizárások) ebbe a koinoba, ha valamelyik koinomban már láttam,
  // itt még nincs — minden parancs elején is. ⚠️ A hibája nem akasztja meg a parancsot.
  try {
    const r = await kezelesGondozasaItt(kornyezet);
    if (r.lanc || r.kizarasok.length) {
      process.stderr.write('kezelés: ' + (r.lanc ? 'a kulcscsere' : '') + (r.lanc && r.kizarasok.length ? ' és ' : '')
        + (r.kizarasok.length ? r.kizarasok.length + ' kizárás' : '') + ' bekerült ebbe a koinoba\n');
    }
    for (const h of r.hibak) process.stderr.write('⚠ a kezelés bevitele ide nem sikerült — ' + h + '\n');
  } catch (hiba) {
    process.stderr.write('⚠ a kezelés gondozása most nem sikerült: ' + hiba.message + '\n');
  }
  switch (parancs) {

    case undefined:
    case 'allapot': {
      // Előre nézés: `allapot 3` = mi lesz 3 nap múlva (a döntési idő napokban mérhető)
      await allapotKiirasa(parseInt(ervek[0], 10) || 0);
      break;
    }

    case 'kulcs': {
      kiir('Az azonosságod (a nyilvános kulcsod):');
      kiir('  ' + szerzo);
      kiir(SZIN.halvany + 'A kulcs fájlja: ' + tarolo.fajl + SZIN.vege);
      kiir(SZIN.halvany + 'Az adat helye:  ' + alapHely() + SZIN.vege);
      break;
    }

    // ⭐⭐ D128 (②b — 7. pont, KC2 (A)): A KULCSCSERE — ha a kezelő kulcsod elveszett vagy ellopták: a csere-kulcs (a mentésből)
    // aláírja az új kezelő kulcsot, az új lekötést és a megmaradó készülékeket (alapból EZ a készülék). A név marad; a koinoba a
    // csere bekerül (a régi kulccsal felvett, nem felsorolt készülékek eseményei nem számítanak); az új csere-kulcs kiadásra megy.
    case 'kulcscsere': {
      if (!ervek[0]) {
        throw new Error('Melyik a csere-kulcsod? node koino.js kulcscsere <csere-kulcs.json | a papír kódja> [a megmaradó készülékek kulcsai…]');
      }
      // ⭐⭐ (②c) a fájl helyett a PAPÍR kódja is jó (egyben, vagy a csoportjai külön szavakként)
      const { leiras, honnan, tobbi } = await csereKulcsBeolvasasa(ervek);
      const marado = tobbi.length ? tobbi : [KESZULEK];
      const r = await kulcscsereVegrehajtasa(tarolo, leiras, marado);
      await writeFile(CSERE_KULCS_FAJL, JSON.stringify(await csereKulcsKiadasa(r.csere, r.nev), null, 2));
      // ⭐ (②c) ELŐBB a gépen történt csere (az már megvan: a régi csere-kulcs elhasználódott), UTÁNA a koinoba vitel — egy ott
      // felmerülő hiba így nem rejti el, hogy a kulcs kicserélődött, és hol az új csere-kulcs.
      kiir(SZIN.jo + 'Kulcscsere kész (a ' + r.kulcscsere.sorszam + '.) — a neved ugyanaz: ' + rovidAzonosito(r.nev) + SZIN.vege);
      kiir('  Megmaradó készülékek: ' + r.kulcscsere.keszulekek.map((k) => rovidAzonosito(k)).join(', '));
      kiir(SZIN.nem + '  Az ÚJ csere-kulcsod: ' + CSERE_KULCS_FAJL + ' — papírra: node koino.js papir; utána töröld innen. A régi ('
        + honnan + ') már nem jó semmire.' + SZIN.vege);
      // ⭐⭐ D128 (③b): MINDEN koinomba, ahol az azonosságomnak szelete van (a kezelés-jegyzéken át — a többi készülékem is innen viszi tovább).
      azonossagKulcspar.cserek = r.cserek;
      // ⭐⭐ D128 (③f — KH3 (A)): az EZEN a készüléken kiadott kizárásaimat az új kulccsal újra aláírom — a kulcscsere után csak a mostani
      // kulccsal aláírt kizárás számít, és a vágása megtartja a kizárt készülék múltját. ⛔ A más készülékről gyűjtött kizárásokat NEM
      // (egy tolvaj régi kulccsal aláírt kizárása így nem lesz érvényes); és a megmaradónak felsoroltakét sem.
      const jegyzekMost = kezelesJegyzekBetoltese(await kezelesJegyzekTar.olvas(), szerzo);
      const legutobbi = new Map();
      for (const k of jegyzekMost.kizarasok) {
        if (!jegyzekMost.sajat.includes(k.alairas) || r.kulcscsere.keszulekek.includes(k.keszulek) || k.keszulek === KESZULEK) continue;
        if (!legutobbi.has(k.keszulek) || k.ido > legutobbi.get(k.keszulek).ido) legutobbi.set(k.keszulek, k);
      }
      const ujraAlairt = [];
      for (const k of legutobbi.values()) ujraAlairt.push(await kizarasKeszitese(r.kulcspar, k.keszulek, k.koinok));
      if (ujraAlairt.length) {
        kiir('  A kizárásaidat (' + ujraAlairt.length + ') az új kulccsal újra aláírtam — a kizárt készülékek múltja a vágásig megmarad.');
      }
      // ⭐⭐ D128 (③d — KH2 (A)): a fel nem sorolt készülékeim listáinak koinoi, amelyek itt nincsenek — csatlakozom (a bevitelhez)
      const kcsCsatlakozasok = await listakKoinoiCsatlakozasa(Object.keys(await sajatKeszulekekOlvasasa())
        .filter((k) => !r.kulcscsere.keszulekek.includes(k)));
      kezelesEredmenyKiirasa(await kezelesMindenKoinomba({ tudas: { lanc: { szuletes: r.kulcspar.szuletes, cserek: r.cserek, bizonyitekok: {} },
        kizarasok: ujraAlairt, sajatKizarasok: ujraAlairt.map((k) => k.alairas) } }), (x) => x.lanc);
      listakCsatlakozasaKiirasa(kcsCsatlakozasok);
      break;
    }

    // ⭐⭐ D129 (②c): A KÉZIKÖNYV. `kezikonyv` — a kézikönyv bejegyzései (az alap-tartalom és a közösség módosításai): honnan jön a
    // szöveg (a programé, vagy a közösség módosította), a rajta lévő pontok, és ha a program azóta új szöveget mond (MA5 (A)).
    // `kezikonyv javasol <név>` — a program által megírt javaslat elindítása (a program mai szövege, módosító javaslatként).
    case 'kezikonyv': {
      const { allapot, javaslatok, esemenyek } = await kepetKeszit();
      if (!kezikonyvesE(allapot.koino.szabalyok)) {
        kiir('Ennek a koinonak nincs kézikönyve (a születése előtti programmal jött létre — D129).');
        break;
      }
      const index = programAlapTartalma();
      const esemenyTerkep = new Map((esemenyek ?? allapot.szamitok).map((e) => [e.azonosito, e]));
      const ajanlatok = programJavaslatai({ allapot, javaslatok, esemenyek: esemenyTerkep, index });
      if (ervek[0] === 'javasol') {
        const nev = ervek[1];
        const a = ajanlatok.find((x) => x.nev === nev);
        if (!a) {
          throw new Error(index.nevSzerint.has(nev)
            ? 'Ehhez a programnak nincs új szövege (a közösség nem módosította, vagy a program azóta sem mondott mást).'
            : 'Nincs ilyen kézikönyv-név: ' + nev);
        }
        const az = feloldas(nev, []);
        if (!((allapot.entitasok.get(az)?.hozzajarulok.get(szerzo)?.pont ?? 0) > 0)) {
          throw new Error('Szerkesztési javaslatot csak az tehet, aki tudatpontot tett rá — előbb: node koino.js pont ' + nev + ' 1');
        }
        const e = await javaslatLetrehozasa(kornyezet, {
          fajta: 'szerkesztesi',
          erintettek: [{ entitas: az, muvelet: 'Modositas', valtozas: { cim: a.cim, szoveg: a.szoveg } }],
          indoklas: 'A program új szövege ehhez a magyarázathoz (D129, MA5).',
          pont: KEZDO_PONT,
          programJavaslata: true
        });
        kiir('A program által megírt szerkesztési javaslat elindítva: ' + e.azonosito.slice(0, 8) + ' (' + nev + ')');
        break;
      }
      const ajanlatNevek = new Set(ajanlatok.map((a) => a.nev));
      const sorok = [];
      const latott = new Set();
      // ⭐⭐ a közösség pontjai (a koinon 1 pontja nélkül — az minden bejegyzésen ott van)
      const kozossegi = (e) => Math.max(0, (e?.osszesPont ?? 0) - (e?.hozzajarulok?.get(KOINON)?.pont ?? 0));
      for (const b of index.bejegyzesek) {
        latott.add(b.nev);
        const e = allapot.entitasok.get(b.azonosito);
        sorok.push({ nev: b.nev, sz: kezikonyvSzovege(e ?? { rendszer: b.nev, cim: null, szoveg: null }, index), pont: kozossegi(e) });
      }
      // a közösség által megérintett, de a programban (már vagy még) nem szereplő nevek
      for (const e of allapot.entitasok.values()) {
        if (e.rendszer === undefined || latott.has(e.rendszer)) continue;
        sorok.push({ nev: e.rendszer, sz: kezikonyvSzovege(e, index), pont: kozossegi(e) });
      }
      kiir(SZIN.vastag + 'A KÉZIKÖNYV (' + sorok.length + ' bejegyzés)' + SZIN.vege);
      for (const s of sorok) {
        const forras = !s.sz.ismert ? 'a programod nem ismeri' : s.sz.modositott ? 'a közösség módosította' : 'a program szövege';
        kiir('  ' + s.nev + SZIN.halvany + '  „' + (s.sz.cim ?? '—') + '” · ' + forras + (s.pont ? ' · ' + s.pont + ' pont' : '')
          + (ajanlatNevek.has(s.nev) ? ' · ⭐ a program új szöveget javasol: node koino.js kezikonyv javasol ' + s.nev : '') + SZIN.vege);
      }
      break;
    }

    // ⭐⭐ D128 (③b — 9.12, KU7 (A)): A KÉSZÜLÉK KIZÁRÁSA. `kizar` — a készülékeim, ahogy a koinoimban látszanak (koinonként a láncuk
    // vége); `kizar <készülék> [orokos <készülék>]` — a kizárás: koinonként a VÁGÁS a kizárt lánc vége, ameddig ez a készülék ismeri (ami
    // utána jön, nem számít), az ÖRÖKÖS ez a készülék (vagy a megnevezett — az folytatja a kizárt láncát); a fel nem sorolt koinokban a
    // kizárt minden eseménye kiesik. A kizárás minden koinomba bekerül, ahol az azonosságomnak szelete van.
    case 'kizar': {
      if (!ervek[0]) {
        await keszulekekKiirasa();
        break;
      }
      const oi = ervek.indexOf('orokos');
      const r = await keszulekKizarasaItt(ervek[0], oi >= 0 ? (ervek[oi + 1] ?? '') : null);
      kiir(SZIN.jo + 'A készüléket kizártad: ' + rovidAzonosito(r.kizart) + (r.nev ? ' (' + r.nev + ')' : '') + SZIN.vege);
      for (const x of r.kizaras.koinok) {
        kiir('  ' + koinoFelirata(x.koino, r.koinoNevek.get(x.koino)) + ': a láncából ' + x.vagas + ' esemény marad (ami utána jön, nem számít),'
          + ' a folytatása: ' + rovidAzonosito(x.orokos) + (x.orokos === KESZULEK ? ' (ez a készülék)' : ''));
      }
      kiir(SZIN.halvany + '  A többi koinoban a kizárt készülék egyetlen eseménye sem számít.' + SZIN.vege);
      kezelesEredmenyKiirasa(r.eredmenyek, (x) => x.kizarasok.some((e) => e.adat?.kizaras?.alairas === r.kizaras.alairas));
      listakCsatlakozasaKiirasa(r.csatlakozasok);
      break;
    }

    // ⭐⭐ D128 (④a — KF1 (A), ET-3/4 (A)): ÚJ KÉSZÜLÉK FELVÉTELE — `keszulek felvesz`: a párosító kód és a QR (a címeim, a tábla-
    // aláíróm, egy egyszeri titok); a kapu nyitva vár (legfeljebb 10 percig), amíg az új készülék (`keszulek csatlakoz <kód>`) a titok
    // bizonyításával kopog — akkor az azonosság kulcsával aláírom a tanúsítványát, és mindketten kiírjuk az ellenőrző kódot.
    case 'keszulek': {
      // ⭐⭐ D128 (④c — KH1: „ezek az értékek, személyre szabhatók lesznek majd”): `keszulek hatar <készülék> <pont | alap>` — a
      // saját készülékemnek magától legfeljebb ennyi pontot adok (a része legfeljebb eddig nőhet); az `alap` a keret 20%-a. ⭐ A határ az
      // ADÓ szabálya (KU1 (a)): itt állítom, ezen a készüléken él.
      if (ervek[0] === 'hatar') {
        if (!ervek[1] || ervek[2] === undefined) {
          throw new Error('node koino.js keszulek hatar <készülék — a neve vagy a kulcsa eleje> <pont | alap>');
        }
        const { keszulekek } = await keszulekeim();
        const k = keszulekFeloldasa(ervek[1], keszulekek);
        const alap = ervek[2] === 'alap';
        const pont = alap ? null : Number(ervek[2]);
        if (!alap && (!Number.isSafeInteger(pont) || pont < 0)) throw new Error('A határ egy nemnegatív egész (pont), vagy: alap');
        await szemelyesHatarBeallitasa(k, pont);
        kiir(SZIN.jo + (alap ? 'A határ az alapérték (a keret 20%-a)' : 'A határ: ' + pont + ' pont') + SZIN.vege + ' — ennyit adok magától a '
          + rovidAzonosito(k) + (keszulekek.get(k)?.nev ? ' („' + keszulekek.get(k).nev + '”)' : '') + ' készülékednek (fölötte nem; a koino'
          + ' keretén túl sem).');
        break;
      }
      if (ervek[0] !== 'felvesz') {
        throw new Error('node koino.js keszulek felvesz [hatar=<pont>]   (az új készüléken utána: node koino.js keszulek csatlakoz <a párosító kód>)'
          + '   ·   node koino.js keszulek hatar <készülék> <pont | alap>');
      }
      // ⭐ (Csaba, 2026-12-06 — „Kérdezze meg”): a határ a felvételkor is megadható (`hatar=<pont>`; nélküle az alap, a keret 20%-a) —
      // ugyanaz, mint a lap mezője (`felveteliHatar`)
      const felveteliPont = felveteliHatar(ervek.find((x) => typeof x === 'string' && x.startsWith('hatar='))?.slice(6) ?? null);
      const ido = Number(process.env.KOINO_PAROSITAS_VARAKOZAS) > 0 ? Number(process.env.KOINO_PAROSITAS_VARAKOZAS) : PAROSITAS_ELETTARTAM;
      const p = await parositasInditasa({ varakozas: ido });
      kiir(SZIN.vastag + 'ÚJ KÉSZÜLÉK FELVÉTELE (D128)' + SZIN.vege + ' — a telefonon EGY sor a Termuxba (a QR ezt hordozza — a kamera'
        + ' szöveggé olvassa):');
      kiir();
      kiir('  ' + p.telepitoSor);
      kiir();
      for (const sor of qrTerminalra(qrKeszitese(p.telepitoSor), { szinesen: Boolean(process.stdout.isTTY) })) kiir('  ' + sor);
      kiir();
      kiir(SZIN.halvany + '  Windowson (PowerShellben): ' + p.windowsSor + SZIN.vege);
      kiir(SZIN.halvany + '  Ha a koino már telepítve van ott (azonosság nélkül):' + SZIN.vege);
      kiir('  node koino.js keszulek csatlakoz ' + p.szoveg);
      kiir();
      kiir(SZIN.halvany + '  Várok (legfeljebb ' + Math.round(ido / 60000) + ' percig) — a két gép ugyanazon a hálózaton legyen.' + SZIN.vege);
      const felvett = await p.kesz;
      if (!felvett) {
        kiir(SZIN.nem + 'A párosítás lejárt — új készülék nem jelentkezett. Újra: node koino.js keszulek felvesz' + SZIN.vege);
        break;
      }
      kiir(SZIN.jo + 'Felvettem: „' + felvett.nev + '” (' + rovidAzonosito(felvett.keszulek) + ')' + SZIN.vege);
      if (felveteliPont !== null) {
        await szemelyesHatarBeallitasa(felvett.keszulek, felveteliPont);
        kiir('  A határa: ' + felveteliPont + ' pont — ennyit adok neki magától (utólag: node koino.js keszulek hatar …).');
      }
      kiir('  Az ellenőrző kód: ' + SZIN.vastag + felvett.ellenorzo + SZIN.vege + '  — az új készüléken ugyanezt kell látnod.'
        + ' Ha nem egyezik: node koino.js kizar ' + felvett.keszulek.slice(0, 8));
      break;
    }

    // ⭐⭐ D128 (②f — 17. pont): A SEGÍTŐ — `segit <horgony> <kérelem> <ellenőrző kód> [masodik <a megállított javaslat jele>]`: a
    // kérelem ellenőrző kódját a két ember szóban összeveti (a gép csak egyezőnél hagy jóvá); a javaslat a meglévő (ha más segítő már
    // kezdte), vagy új (a lánc helye a tárból; a 2. lépcsőn papír nélkül). `segit visszavon <horgony> <jel>` — a jóváhagyás
    // visszavonása (a véglegesítés előtt); `segit kiad <horgony> <fájl>` — a TELJES helyreállítás eseménye az új készüléknek.
    case 'segit': {
      if (ervek[0] === 'visszavon' || ervek[0] === 'kiad') {
        if (!ervek[1] || !ervek[2]) {
          throw new Error(ervek[0] === 'kiad' ? 'node koino.js segit kiad <a helyreállított horgonya> <fájl>'
            : 'node koino.js segit visszavon <a helyreállítandó horgonya> <a helyreállítási kérelem jele>');
        }
        const adatok = await allitasAdatai(ervek[1]);
        const allasok = await helyreallitasokAllapota(tar, KOINO, adatok.horgonya);
        if (ervek[0] === 'visszavon') {
          const a = allasok.find((x) => x.jel === ervek[2]);
          if (!a) throw new Error('Nincs ilyen helyreállítás erről a horgonyról: ' + ervek[2]);
          await helyreallitasJovahagyasa(kornyezet, adatok, a.javaslat, 'visszavonas');
          kiir(SZIN.jo + 'Visszavontad a jóváhagyásodat (a véglegesítés előtt ez számít; utána már nem).' + SZIN.vege);
          break;
        }
        const keszJelek = new Set(allasok.filter((a) => a.teljes).map((a) => a.jel));
        const kiadhato = (await tar.kezelesEsemenyei(adatok.kit)).filter((e) => e.tipus === 'Kulcscsere'
          && e.adat.cserek.some((c) => keszJelek.has(c.jel)));
        if (!kiadhato.length) {
          throw new Error('A helyreállítás még nincs bent a koinoban (a várakozás után a segítők készüléke viszi be) — később.');
        }
        await writeFile(ervek[2], JSON.stringify(kiadhato[kiadhato.length - 1]), 'utf8');
        kiir(SZIN.jo + 'Kiadva: ' + ervek[2] + SZIN.vege + ' — az új készüléken: node koino.js helyreallitas befejez ' + ervek[2]);
        break;
      }
      const [horgonyErv, kerelemErv, kodErv] = ervek;
      if (!horgonyErv || !kerelemErv || !kodErv) {
        throw new Error('node koino.js segit <a helyreállítandó horgonya> <a kérelme> <az ellenőrző kód, amit szóban mond>'
          + ' [masodik <a megállított helyreállítási kérelem jele>]');
      }
      const kerelem = kerelemSzovegbol(kerelemErv);
      const kod = await kerelemEllenorzoKodja(kerelem);
      if (ellenorzoKodTisztitasa(kodErv) !== ellenorzoKodTisztitasa(kod)) {
        throw new Error('Az ellenőrző kód NEM egyezik — ne hagyd jóvá (a kérelmet útközben kicserélhették). A te gépeden: ' + kod);
      }
      const adatok = await allitasAdatai(horgonyErv);
      const mi = ervek.indexOf('masodik');
      const { javaslat, uj } = await javaslatKerelembol(tar, KOINO, adatok.horgonya, kerelem,
        mi >= 0 ? { kor: 2, elozo: ervek[mi + 1] ?? null } : {});
      await helyreallitasJovahagyasa(kornyezet, adatok, javaslat, 'kezdes');
      const jel = await helyreallitasJele(javaslat);
      const a = (await helyreallitasokAllapota(tar, KOINO, adatok.horgonya)).find((x) => x.jel === jel);
      kiir(SZIN.jo + 'Jóváhagytad a helyreállítást' + (uj ? ' (új helyreállítási kérelem).' : ' (a meglévő helyreállítási kérelemhez csatlakoztál).') + SZIN.vege);
      kiir('  a helyreállítási kérelem jele: ' + jel);
      kiir(a?.elindult
        ? '  Elindult: ' + a.kezdok.size + ' segítő; a várakozás ' + a.varakozasNap + ' nap — utána a készüléked magától véglegesít.'
        : '  Még nem indult el: ' + (a?.kezdok.size ?? 1) + ' segítő hagyta jóvá (egy régi ismerős és két élő tanúsító kell — vagy tíz'
          + ' bemutatkozó és két élő tanúsító).');
      break;
    }

    // ⭐⭐ D128 (②e3 — 17. pont): A HELYREÁLLÍTÁS MEGÁLLÍTÁSA — „ezt nem én kértem”. Az 1. kört érvényteleníti (a 2. kör — 5 segítő,
    // kétszeres várakozás — nem állítható meg). A jelét az állapot írja ki.
    case 'megallit': {
      if (!ervek[0]) throw new Error('Melyik helyreállítást? node koino.js megallit <a helyreállítási kérelem jele> (az állapot kiírja)');
      // ⛔ Csak egy, az ÉN azonosságomról szóló javaslatot (egy elírt jelre ne írjunk alá semmit).
      const horgonyom = await sajatHorgonyom();
      const ismert = horgonyom ? (await helyreallitasokAllapota(tar, KOINO, horgonyom)).some((a) => a.jel === ervek[0]) : false;
      if (!ismert) throw new Error('Nincs ilyen helyreállítás az azonosságodról ebben a koinoban: ' + ervek[0] + ' (az állapot kiírja a jelét)');
      const e = await helyreallitasMegallitasa(kornyezet, ervek[0]);
      kiir(SZIN.jo + 'Megállítottad a helyreállítást — ha valóban te kérted, a segítőid újrakezdhetik (5 segítővel, kétszeres várakozással).'
        + SZIN.vege);
      kiir('  ' + rovidAzonosito(e.azonosito));
      break;
    }

    // ⭐⭐ D128 (②c — 15–16. pont, KC3 (A), KC4 (A)): A CSERE-KULCS PAPÍRRA — 14 betűcsoport (az utolsó 3 jel az ellenőrzés) és a QR.
    // A `papir kesz <kód>` a LEÍRT kódot összeveti a gépen lévő fájléval, és ha egyezik, a fájlt törli: a csere-kulcs így csak a
    // papíron marad (egy ellopott gép nem viheti), és a törlés előtt kiderül, ha a leírásba hiba csúszott.
    case 'papir': {
      // ⭐⭐ D128 (②d — 17. pont, 9.13 5. pont): `papir visszavon <a papír kódja | csere-kulcs.json>` — a papír utolsó aláírása (a
      // kezelő kulcs marad, senki nem esik ki), utána csere-kulcs nem ír alá; a helyreállítás a segítőké. A koinoba is bekerül (a
      // papír tolvajának ugyanarra a helyre írt cseréje ellen ez az erősebb — `azonossag.js` `lancErosebbE`).
      if (ervek[0] === 'visszavon') {
        if (!ervek[1]) {
          throw new Error('A papír kódjával (vagy a fájllal): node koino.js papir visszavon <a papír kódja | csere-kulcs.json>');
        }
        if (azonossagKulcspar.kezeloNelkul) {
          throw new Error('A papír visszavonása a kezelő készülékeden megy (ahol az azonosságod kulcsa van).');
        }
        const { leiras } = await csereKulcsBeolvasasa(ervek.slice(1));
        const r = await papirVisszavonasa(tarolo, leiras);
        azonossagKulcspar.cserek = r.cserek;
        if (existsSync(CSERE_KULCS_FAJL)) {
          const fajlbol = JSON.parse(await readFile(CSERE_KULCS_FAJL, 'utf8').catch(() => 'null'));
          if (fajlbol?.privatKulcs?.d === leiras.privatKulcs.d) await rm(CSERE_KULCS_FAJL);
        }
        kiir(SZIN.jo + 'A papírodat visszavontad — ezentúl a csere-kulcs nem ír alá; a helyreállítás a segítőidé (D128 17. pont).'
          + SZIN.vege);
        kiir('  A papírt megsemmisítheted: már semmit nem ér.');
        // ⭐⭐ D128 (③b): MINDEN koinomba (a kezelés-jegyzéken át)
        kezelesEredmenyKiirasa(await kezelesMindenKoinomba({ tudas: { lanc: { szuletes: r.kulcspar.szuletes, cserek: r.cserek, bizonyitekok: {} } } }),
          (x) => x.lanc);
        break;
      }
      if (!papirEl(azonossagKulcspar)) {
        throw new Error('A papírodat már visszavontad (D128 17. pont) — a csere-kulcs nem ír alá többé; a helyreállítás a segítőidé.');
      }
      if (ervek[0] === 'kesz') {
        if (!existsSync(CSERE_KULCS_FAJL)) throw new Error('A csere-kulcs fájlja már nincs a gépen: ' + CSERE_KULCS_FAJL);
        const fajlbol = JSON.parse(await readFile(CSERE_KULCS_FAJL, 'utf8'));
        const leirt = await csereKodbol(ervek.slice(1).join(''));
        if (leirt.privatKulcs.d !== fajlbol.privatKulcs?.d) {
          throw new Error('A leírt kód egy MÁSIK csere-kulcsé, nem a gépen lévőé (egy régebbi papír?) — a fájlt nem törlöm.');
        }
        await rm(CSERE_KULCS_FAJL);
        kiir(SZIN.jo + 'A papírod jó — a csere-kulcs fájlját töröltem. Mostantól csak a papíron van: tedd el biztos helyre.' + SZIN.vege);
        break;
      }
      const honnan = ervek[0] ?? CSERE_KULCS_FAJL;
      if (!existsSync(honnan)) throw new Error('Nincs csere-kulcs fájl: ' + honnan + (ervek[0] ? '' : ' (már elvitted a gépről?)'));
      const kod = csereKodja(JSON.parse(await readFile(honnan, 'utf8')).privatKulcs);
      const csoportok = kod.split('-');
      kiir(SZIN.vastag + 'A CSERE-KULCSOD papírra (D128):' + SZIN.vege);
      kiir();
      for (let i = 0; i < csoportok.length; i += 4) kiir('    ' + csoportok.slice(i, i + 4).join('  '));
      kiir();
      for (const sor of qrTerminalra(csereKodQrja(kod), { szinesen: Boolean(process.stdout.isTTY) })) kiir('  ' + sor);
      kiir();
      kiir('  Írd le a 14 csoportot (a QR ugyanezt hordozza), és tedd el biztos helyre — elírásnál a program szól.');
      kiir('  Ezzel szerezheted vissza az azonosságodat, ha a kulcsod elveszik vagy ellopják: node koino.js kulcscsere <a kód>');
      if (!ervek[0]) kiir(SZIN.nem + '  Ha leírtad: node koino.js papir kesz <a leírt kód> — ha egyezik, a fájlt törlöm a gépről.' + SZIN.vege);
      const intelem = await papirIntelme();
      if (intelem) kiir(SZIN.nem + '  ' + intelem + SZIN.vege);
      break;
    }

    case 'mentes': {
      const hova = ervek[0];
      if (!hova) throw new Error('Hova mentsem? node koino.js mentes <fájl>');
      await writeFile(hova, await kulcsparKimentese(azonossagKulcspar), 'utf8');   // ⭐⭐ D128: az azonosság kulcsa
      kiir('Elmentve: ' + hova);
      kiir(SZIN.nem + 'Aki ezt a fájlt megszerzi, a nevedben tud aláírni. Őrizd biztos helyen.' + SZIN.vege);
      // ⭐ ÉS MEGMONDJUK, MIRE JÓ. Egy mentés, amiről nem tudod, hogyan hozható vissza,
      // nem mentés, hanem hamis biztonságérzet — a visszatöltés parancsa 2026-09-15-ig
      // hiányzott is, pedig a réteg tudta.
      kiir(SZIN.halvany + 'Visszahozni így lehet — egy ÚJ készüléken, mielőtt bármi mást'
        + ' csinálnál rajta:' + SZIN.vege);
      kiir(SZIN.halvany + '  node koino.js visszatolt ' + hova + SZIN.vege);
      break;
    }

    // ===================================
    // ⛔⛔ A KÉZI ÚT: FÁJLBA VINNI, FÁJLBÓL HOZNI (4. szabály)
    // ===================================
    //
    // *„Ha egy funkció csak online tud működni, az fojtópont."* A koinonak eddig öt
    // hálózati útja volt és **egy sem** kézi — a kézi út az adat-fájl másolása volt, amit
    // nem a program kínált, és ami semmit nem ellenőrzött.
    //
    // ⭐ A kivitt fájl alakja UGYANAZ, mint a táré (`esemenyek.jsonl`), tehát a lemásolt
    // adat-fájl is behozható — a régi kézi út nem veszett el, hanem ellenőrzötté vált.

    case 'kivisz': {
      const hova = ervek[0];
      if (!hova) {
        throw new Error('Hova vigyem? node koino.js kivisz <fájl> [mind|sajat|<azonosító>]');
      }

      const { szoveg, darab, hatokor, bajt, szovegDarabok, hianyzoDarabok, kiserok } = await kivitelSzovege(
        tar, KOINO, {
          hatokor: ervek[1] ?? 'mind',
          szerzo,
          // ⭐ D72: a szöveg külön darab — a kézi út azt is viszi.
          darabOlvas: (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat),
          // ⭐ D95/2: egy entitás kivitele a döntési események szerzőinek tagsági kísérőit is viszi (a csere párja —
          // 4. szabály): a túloldalon a pontjaik és szavazataik csak így számítanak.
          kiserok: async (esemenyek) => tagsagiKiserok(tar, KOINO,
            [...new Set(esemenyek.filter((e) => TAGSAG_KELL.has(e.tipus)).map((e) => e.szerzo))],
            { koinoSzuletes: await koinoSzuletese(), szerzoKorlat: 256, korlat: 4096, bajtKorlat: Infinity })
        });

      if (darab === 0) {
        // ⚠️ NEM ÍRUNK ÜRES FÁJLT ÉS NEM HALLGATUNK: ha semmi nem jött ki, azt a hatókör
        // magyarázza (elgépelt azonosító, üres lánc) — mondjuk meg, ne kelljen kitalálni.
        kiir(SZIN.nem + 'Nincs mit kivinni ebben a hatókörben: ' + hatokor + SZIN.vege);
        break;
      }

      await writeFile(hova, szoveg, 'utf8');
      kiir('Kivíve: ' + hova);
      kiir('  ' + darab + ' esemény · ' + szovegDarabok + ' szöveg-darab · ' + bajt + ' bájt · hatókör: '
        + hatokor + (kiserok ? ' · ebből ' + kiserok + ' tagsági kísérő (a szerzők tagsága — D95/2)' : ''));
      // ⚠️ Amit nálunk sincs meg, azt nem visszük — és kimondjuk (D19).
      if (hianyzoDarabok) {
        kiir(SZIN.nem + '  ' + hianyzoDarabok + ' szöveg-darab nálam sincs meg — a fájlban csak a'
          + ' hivatkozása utazik' + SZIN.vege);
      }
      kiir(SZIN.halvany
        + 'Vidd át bárhogyan (pendrive, e-mail, üzenet), és ott: behoz <fájl>.' + SZIN.vege);
      // ⚠️ A 6. SZABÁLY az ADAT-csomagra kemény — ezért mondjuk meg a bájtot, és ezért
      // van hatóköre a kivitelnek. A „saját lánc" a D21 ~1 KB/fő újjáépítési magja.
      if (hatokor === 'mind') {
        kiir(SZIN.halvany
          + 'Csak a saját láncod: kivisz <fájl> sajat — egy entitásé: kivisz <fájl> <azonosító>'
          + SZIN.vege);
      }
      break;
    }

    case 'csomag': {
      // ===== ⭐⭐ D85 T3: A DÖNTÉSI CSOMAG KIADÁSA =====
      //
      // Egy több érintettes javaslat (egyesítés, csomag) döntéséhez a G1 tartóinak a G2-es rész bemenete
      // is kell (az ÉS és a közös lezárás miatt). A lezárás után ez egy aláírt csomagban jut el — a (B)
      // szerint a rész TÖREDÉKÉNEK szeletébe, és csak az, ami onnan hiányzik. Az őrjárat a SAJÁT
      // javaslataimra magától kiadja; ezzel a paranccsal bárki kiadhatja (vagy pótolhatja), akinél a
      // bemenet megvan. Ismételhető: ha már minden ott van, nem ír semmit.
      const { kiadva, javaslatok } = await dontesiCsomagokKiadasa(kornyezet, { javaslat: ervek[0] ?? null });
      if (!javaslatok) {
        kiir(SZIN.halvany + (ervek[0]
          ? 'Ehhez a szerkesztési vagy általános javaslathoz most nem jár csomag (nincs meg, nem számít, egy érintettes, vagy még nyitva).'
          : 'Nincs lezárt, több érintettes szerkesztési vagy általános javaslat.') + SZIN.vege);
        break;
      }
      const esemenyDarab = kiadva.reduce((n, e) => n + e.adat.esemenyek.length - 1, 0);
      kiir((kiadva.length ? SZIN.jo : SZIN.halvany) + javaslatok + ' lezárt döntés · ' + kiadva.length
        + ' új csomag (' + esemenyDarab + ' esemény a töredékekbe)' + SZIN.vege
        + (kiadva.length ? '' : SZIN.halvany + ' — minden ott van már' + SZIN.vege));
      break;
    }

    case 'felderites': {
      // ===== ⭐⭐ D112 ③: A FELDERÍTÉS — egy ág egyszeri pillanatképe (D108/1) =====
      //
      // node koino.js felderites                                — a felderítések és az állásuk
      // node koino.js felderites <ág|gyoker> [K] [mélység|-] [torzs] [MB]  — új (vagy újra) — az őrjárat viszi
      // node koino.js felderites torol <azonosító>              — a rögzítés feloldása, ki a jegyzékből
      const al = ervek[0];
      if (al === 'torol') {
        const j = await felderitesJegyzekOlvasasa();
        const f = j.felderitesek.find((x) => x.az === ervek[1] || x.az.startsWith(ervek[1] ?? '\u0000'));
        if (!f) throw new Error('Nincs ilyen felderítés: ' + (ervek[1] ?? '(add meg az azonosítóját)'));
        await atmeneti.rogzitesFeloldasa(f.az);
        await felderitesJegyzekIrasa(felderitesTorlese(j, f.az));
        kiir('Felderítés törölve: ' + f.az + SZIN.halvany + ' — a pillanatképe a böngészés kiszorításába került vissza' + SZIN.vege);
        break;
      }
      if (al) {
        let ag = GYOKER_AG;
        if (al !== GYOKER_AG) {
          const { allapot } = await kepetKeszit();
          try { ag = feloldas(al, allapot.entitasok.keys()); } catch (hiba) {
            if (/^[A-Za-z0-9_-]{43}$/.test(al)) ag = al; else throw hiba;
          }
        }
        const k = parseInt(ervek[1], 10);
        const melyseg = parseInt(ervek[2], 10);
        const mb = parseInt(ervek[4], 10);
        const { jegyzek, felderites: f, ujra } = ujFelderites(await felderitesJegyzekOlvasasa(), {
          ag, k: Number.isInteger(k) ? k : undefined, melyseg: Number.isInteger(melyseg) ? melyseg : undefined,
          torzs: ervek[3] === 'torzs', mb: Number.isInteger(mb) ? mb : undefined }, Date.now(), 'f-' + randomUUID().slice(0, 8));
        await felderitesJegyzekIrasa(jegyzek);
        const kor = await felderitesKor();
        kiir(SZIN.vastag + (ujra ? 'ÚJRAFELDERÍTÉS: ' : 'FELDERÍTÉS: ') + SZIN.vege + (ag === GYOKER_AG ? 'az egész koino' : ag.slice(0, 12) + '…')
          + ' — a legjobb ' + f.k + (f.melyseg !== null ? ', legfeljebb ' + f.melyseg + ' szint' : '') + ', ' + (f.torzs ? 'a törzzsel' : 'csak fejléc')
          + ', ' + f.mb + ' MB, körönként ' + f.keresKor + ' kérés (' + f.az + ')');
        kiir(SZIN.halvany + '  ' + kor.kert + ' kérés indult; az őrjárat viszi tovább (az állás: node koino.js felderites).'
          + ' Pillanatkép: nem frissül, értesítést nem ad — a követés eszköze a tudatpont.' + SZIN.vege);
        break;
      }
      const j = await felderitesJegyzekOlvasasa();
      kiir(SZIN.vastag + 'FELDERÍTÉSEK: ' + j.felderitesek.length + SZIN.vege + SZIN.halvany + '  (pillanatképek — az alapérték: K = '
        + FELDERITES_ALAP.k + ', ' + FELDERITES_ALAP.mb + ' MB; egyszerre ≤ ' + FELDERITES_HATAR.aktiv + ' fut)' + SZIN.vege);
      const allapotNeve = { fut: 'fut', kesz: 'kész', keret: 'megállt (méret)', elakadt: 'elakadt', megallitva: 'megállítva' };
      const fazisNeve = (f) => (f.allapot === 'fut' && f.torzs ? (f.fazis === 'torzs' ? ' (a törzs: ' + (f.torzsHianyzik ?? '?')
        + ' csomópontnak hiányzik)' : ' (a fejlécek)') : '');
      for (const f of j.felderitesek) {
        const r = atmeneti.rogzitesAllasa(f.az);
        kiir('  ' + f.az + '  ' + (f.ag === GYOKER_AG ? 'az egész koino' : f.ag.slice(0, 12) + '…') + '  ' + allapotNeve[f.allapot]
          + fazisNeve(f)
          + ' · ' + f.latszik + '/' + f.k + ' csomópont (biztos ' + f.biztos + ') · ' + r.szeletek + ' szelet rögzítve, '
          + adatMennyiseg({ bajtKuldott: r.bajt }) + ' / ' + f.mb + ' MB · ' + f.kerelmek + ' kérés'
          + (f.ok ? SZIN.halvany + ' — ' + f.ok + SZIN.vege : ''));
      }
      break;
    }

    case 'tomorit': {
      // ===== ⭐ D75/1, D73: A TÁR TÖMÖRÍTÉSE — ami kiesett a vállalásomból, az átmeneti tárba =====
      // node koino.js tomorit [proba]
      const r = await tomoritesFuttatasa({ proba: ervek[0] === 'proba' });
      if (r.ok === 'próba') {
        kiir('Tömörítés (próba): ' + r.megtartva + ' esemény marad a tartós tárban, ' + r.kivett + ' kerülne az átmenetibe');
      } else if (r.ok === 'kész') {
        kiir(SZIN.jo + 'Tömörítve: ' + r.megtartva + ' esemény maradt a tartós tárban, ' + r.kivett + ' az átmenetibe került'
          + SZIN.vege + SZIN.halvany + ' (D75/1 — amit nem vállalok, azt csak láttam)' + SZIN.vege);
      } else {
        kiir(SZIN.halvany + 'Nincs tömörítés: ' + r.ok + SZIN.vege);
      }
      // ⭐ D112 ① (F3): és a fájl-tár kerete — a nem vállalt törzs (a legrégebben érintett) a keret fölött kiesik.
      const ft = await fajlTarTakaritasa({ kenyszer: true, proba: ervek[0] === 'proba' });
      if (ft?.mindent) kiir(SZIN.halvany + 'Fájl-tár: a „mindent” készülék mindent tart.' + SZIN.vege);
      else if (ft) {
        kiir('Fájl-tár: a nem vállalt törzs ' + adatMennyiseg({ bajtKuldott: ft.atmenetiMeret }) + ' (a keret '
          + adatMennyiseg({ bajtKuldott: kornyezetSzam('KOINO_FAJL_ATMENETI', FAJL_ATMENETI_KORLAT) }) + ')'
          + (ervek[0] === 'proba' ? ' — ' + ft.terv.torlendo.length + ' fájl esne ki'
            : ft.torolt ? ' — ' + SZIN.jo + ft.torolt + ' fájl kiesett' + SZIN.vege + ' (' + adatMennyiseg({ bajtKuldott: ft.felszabadult })
              + ', újra elhozható)' : ''));
      }
      break;
    }

    case 'kereso': {
      // ===== ⭐⭐ A KERESŐ-TÁR (D107 L1 — a kereső-réteg ③): mit tartok a régióimban, és a kézi út (4. szabály) =====
      //
      // `kereso` — a régióim és a bejegyzéseim · `kereso felajanl <fájl>` — a gondolataim bejegyzései fájlba (a ④ előtt ez a
      // felajánlás útja) · `kereso behoz <fájl>` — bejegyzések fájlból, UGYANAZON A KAPUN · `kereso kivisz <fájl>` — a
      // kereső-táram fájlba (egy másik tartónak — a ③b cseréjének kézi párja).
      const al = ervek[0] ?? '';
      const fajlNeve = ervek[1];
      // ⭐ ④b: a fájl a szerzők TAGSÁGI KÍSÉRŐIT is viszi (`{ kisero: esemény }` sorok — a csomagjuk, vagy a tagsági láncuk,
      // D95/2): a befogadó ezekből ellenőrzi a tagságukat (K3), különben a bejegyzés nála függő maradna.
      // ⭐ D111 (K11): és a TARTÓ-TIPPEKET (`{ tipp: { g, t: [{ a, t }] } }` sorok — a felajánlónál a saját készüléke).
      const sorokba = async (lista, tippForras) => {
        const szerzok = [...new Set(lista.flatMap((b) => bejegyzesSzerzoi(b)))];
        const kiserok = szerzok.length ? await tagsagiKiserok(tar, KOINO, szerzok,
          { koinoSzuletes: await koinoSzuletese(), szerzoKorlat: 256, korlat: 4096, bajtKorlat: Infinity }) : [];
        const tippSorok = [];
        for (const g of new Set(lista.map((b) => b.g))) {
          const t = await tippForras(g);
          if (t.length) tippSorok.push(JSON.stringify({ tipp: { g, t } }));
        }
        return { szoveg: [...lista.map((b) => JSON.stringify(b)), ...kiserok.map((e) => JSON.stringify({ kisero: e })), ...tippSorok]
          .map((x) => x + '\n').join(''), kiserok: kiserok.length };
      };
      const sajatTippForras = async () => [{ a: (await tablaKulcsBiztositasa()).alairoNyilvanos, t: Date.now() }];
      if (al === 'kivisz') {
        if (!fajlNeve) throw new Error('Hova írjam? node koino.js kereso kivisz <fájl>');
        const lista = keresoTar.bejegyzesek();
        const f = await sorokba(lista, (g) => keresoTar.tippek(g));
        await writeFile(fajlNeve, f.szoveg, 'utf8');
        kiir('Kivittem a kereső-táram ' + lista.length + ' bejegyzését (' + f.kiserok + ' tagsági kísérővel): ' + fajlNeve);
        break;
      }
      if (al === 'felajanl' && ervek[1] && Number.isInteger(Number(ervek[2]))) {
        // ⭐ D107 L4 (④c): KÖZVETLENÜL egy tartónak (`kereso felajanl <cím> <port>`) — minden bejegyzésem egy kérelemben (≤ 64;
        // a tartó azt veszi fel, ami a régióiba esik), a kísérőkkel; az osztódást feljegyzem.
        const { csoportok } = await felajanlasCsoportjai(false);
        const lista = [...csoportok.values()].flatMap((c) => c.bejegyzesek).slice(0, FELAJANLAS_KORLAT);
        if (!lista.length) { kiir('Nincs mit felajánlanom (nincs legalább két tulajdonosú gondolatom).'); break; }
        const kiserok = await bejegyzesekKiseroi(lista);
        const azonossag = await azonossagBeallitasa();
        const { kapu } = await keziKapuNyitasa((halo, t) => kerelemUdpResen(halo, t.cim, t.port, KOINO,
          { fajta: 'felajanlas', kulcs: GYOKER_KULCS, bejegyzesek: lista, kiserok }, { ...azonossag }));
        let kor;
        try {
          kor = await kapu.kopog([{ cim: ervek[1], port: Number(ervek[2]) }], { idokorlat: KEZI_KOPOGAS_MS });
        } finally {
          kapu.zar();
        }
        const siker = kor.eredmenyek.find((e) => e.ok && e.eredmeny?.felajanlas);
        if (!siker) {
          const kesobb = kor.eredmenyek.find((e) => e.ok && e.eredmeny?.kesobb);
          kiir(kesobb ? SZIN.halvany + '⏸ A tartó most nem szolgál ki (a kiszolgálási kerete betelt) — ' + kesobb.eredmeny.kesobb
            + ' mp múlva újra.' + SZIN.vege : SZIN.nem + 'A tartó nem vette át a felajánlást' + SZIN.vege);
          break;
        }
        const v = siker.eredmeny.felajanlas;
        await felajanlasEredmenye(lista, v);
        kiir('Felajánlva: ' + lista.length + ' bejegyzés (' + kiserok.length + ' tagsági kísérővel) → ' + ervek[1] + ':' + ervek[2]);
        kiir('  ' + SZIN.jo + v.felvett + ' felvett' + SZIN.vege + ' (' + v.fuggo + ' függő) · ' + v.megvolt + ' már megvolt · '
          + v.elutasitott + ' elutasítva (nem a régiójába esik, vagy hibás)'
          + (v.osztodott.length ? ' · ' + SZIN.vastag + v.osztodott.length + ' fiók osztódott' + SZIN.vege + ' ('
            + v.osztodott.map((o) => o.k + '→' + o.s).join(', ') + ') — a következő felajánlás a mélyebb darabba viszi' : ''));
        break;
      }
      if (al === 'felajanl' && !fajlNeve) {
        // ⭐ D107 L4 (④c): AUTOMATIKUSAN — a régiók tartóit a DHT-n keresem, és függő kérelmeket veszek fel (az őrjárat viszi).
        const kliens = await tablaKliens();
        let r;
        // ⛔ csak a feljegyzett porttal (`feljegyzettKapuPort` — nélküle az alapport egy másik mappa őrjáratáé is lehet)
        const kp = await feljegyzettKapuPort();
        try {
          r = await felajanlasKor(kliens);
          if (kp) {
            for (const k of fuggoKopogtatok(await kerelmekOlvasasa())) {
              try { await temakBejelentese(kliens, temaValtozatai((n) => kopogtatoTemaBuffer(k, n)), kp); } catch { /* segédeszköz */ }
            }
          }
          await dhtIsmertekMentese(kliens);
        } finally {
          kliens.bezar();
        }
        kiir('Felajánlás: ' + r.regiok + ' régió, ' + r.celok + ' tartó a DHT-n' + SZIN.halvany
          + ' — függő kérelmekként; az őrjárat a következő buliban viszi (az állás: node koino.js kerelem)' + SZIN.vege);
        if (!kp) kiir(SZIN.halvany + '  ' + KOPOGTATO_NINCS_PORT + SZIN.vege);
        break;
      }
      if (al === 'felajanl') {
        if (!fajlNeve) throw new Error('Hova írjam? node koino.js kereso felajanl <fájl>');
        const { allapot } = await kepetKeszit();
        const lista = await sajatBejegyzesek(allapot);
        const f = await sorokba(lista, sajatTippForras);
        await writeFile(fajlNeve, f.szoveg, 'utf8');
        kiir('A gondolataim ' + lista.length + ' bejegyzése (a legalább két tulajdonosúaké, a cím minden kulcsa alatt; ' + f.kiserok
          + ' tagsági kísérővel): ' + fajlNeve + SZIN.halvany + ' — a kereső tartói `kereso behoz`-zal veszik fel' + SZIN.vege);
        break;
      }
      if (al === 'behoz') {
        if (!fajlNeve) throw new Error('Honnan hozzam? node koino.js kereso behoz <fájl>');
        const sorok = (await readFile(fajlNeve, 'utf8')).split('\n').filter((x) => x.trim());
        let uj = 0, megvolt = 0, fuggo = 0;
        const elutasitva = [];
        const bejegyzesek = [];
        const kiserok = [];
        const tippSorok = [];
        for (const [i, sor] of sorok.entries()) {
          let j;
          try { j = JSON.parse(sor); } catch { elutasitva.push({ sor: i + 1, ok: 'nem értelmezhető' }); continue; }
          if (j && typeof j === 'object' && j.kisero && typeof j.kisero === 'object') kiserok.push(j.kisero);
          else if (j && typeof j === 'object' && j.tipp && typeof j.tipp === 'object') tippSorok.push(j.tipp);
          else bejegyzesek.push({ sor: i + 1, b: j });
        }
        // ⭐ ④b: előbb a tagsági kísérők — CSAK a lánc-típusú események és a tagsági csomagok, ugyanazon a kapun (a tartós tárba;
        // a koino állapotában gondolat nem lesz belőlük).
        const kiseroBe = kiserok.filter((e) => esemenyKoinoja(e) === KOINO && (e.tipus === TAGSAGI_CSOMAG || LANC_TIPUSOK.has(e.tipus)));
        const k = kiseroBe.length ? await beolvasztas(tar, kiseroBe, KOINO) : { uj: 0 };
        for (const x of bejegyzesek) {
          const r = await bejegyzesBefogadasa(keresoTar, x.b);
          if (r.uj) { uj++; if (r.fuggo) fuggo++; }
          else if (r.azonosito) megvolt++;
          else elutasitva.push({ sor: x.sor, ok: r.ok });
        }
        const emelt = await keresoTar.fuggokFrissitese();
        // ⭐ D111: a tartó-tippek — csak a nálam lévő gondolatokhoz (puha, ellenőrizetlen tipp).
        const nalam = new Set(keresoTar.bejegyzesek().map((b) => b.g));
        for (const t of tippSorok.slice(0, 4096)) if (typeof t.g === 'string' && nalam.has(t.g)) await keresoTar.tippFeljegyzese(t.g, t.t);
        kiir('Behozva a kereső-tárba: ' + fajlNeve);
        kiir('  ' + SZIN.jo + uj + ' új bejegyzés' + SZIN.vege + ' · ' + megvolt + ' már megvolt (vagy van frissebb) · '
          + kiserok.length + ' tagsági kísérő (' + k.uj + ' új esemény) · ' + sorok.length + ' sor a fájlban');
        if (fuggo - emelt > 0 || emelt) {
          kiir(SZIN.halvany + '  ' + Math.max(0, fuggo - emelt) + ' függő (a szerzők tagsága még nem ellenőrzött — K3)'
            + (emelt ? ' · ' + emelt + ' az indexbe emelve' : '') + SZIN.vege);
        }
        if (elutasitva.length) {
          kiir(SZIN.nem + '  ' + elutasitva.length + ' bejegyzés ELUTASÍTVA:' + SZIN.vege);
          for (const el of elutasitva.slice(0, 5)) kiir(SZIN.halvany + '    ' + el.sor + '. sor: ' + el.ok + SZIN.vege);
        }
        break;
      }
      if (al === 'keres') {
        // ⭐⭐ A kereső-réteg ⑤: A KÉRDÉS — `kereso keres "<kérdés>" [cím port]` (cím nélkül a DHT-n keresem a tartókat).
        const kerdes = ervek[1];
        if (!kerdes || !kerdesTerve(kerdes).length) throw new Error('Mit keressek? node koino.js kereso keres "<legalább 3 betűs szó>" [cím port]');
        const r = await kereses(kerdes, ervek[2] && Number.isInteger(Number(ervek[3])) ? { cim: ervek[2], port: Number(ervek[3]) } : {});
        kiir(SZIN.vastag + 'KERESÉS a hálózaton: „' + kerdes + '”' + SZIN.vege + SZIN.halvany + ' — ' + r.kerdezett + ' tartót kérdeztem, '
          + r.valaszolt + ' válaszolt' + (r.minta ? ' · a fiók osztódott: a válasz MINTA (K7)' : '') + SZIN.vege);
        for (const t of r.talalatok) {
          kiir('  ' + rovidAzonosito(t.g) + '  ' + t.cim + (t.cimForrasa === 'javaslat' ? SZIN.halvany + '  (javasolt cím — K9)' + SZIN.vege : '')
            + (t.tippek?.length ? SZIN.halvany + '  · ' + t.tippek.length + ' tartó-tipp (a részletei a kopogtatással jönnek)' + SZIN.vege : ''));
        }
        kiir((r.talalatok.length ? SZIN.jo + r.talalatok.length + ' találat' + SZIN.vege : SZIN.halvany + 'nincs találat' + SZIN.vege)
          + (r.tagsagNelkul ? SZIN.halvany + ' · ' + r.tagsagNelkul + ' kihagyva: a szerzők tagsága nem ellenőrizhető (K3)' + SZIN.vege : '')
          + SZIN.halvany + ' — a találatok az átmeneti tárban (a kártya megnyitható)' + SZIN.vege);
        break;
      }
      if (al) throw new Error('Mit tegyek? node koino.js kereso [felajanl [<fájl> | <cím> <port>] | keres "<kérdés>" [cím port] | behoz <fájl> | kivisz <fájl>]');
      const r = await keresoRegioim();
      const kb = (x) => (x / 1024).toFixed(1).replace('.', ',') + ' KB';
      await keresoTar.fuggokFrissitese();
      const fuggoDb = keresoTar.fuggoDarab();
      kiir(SZIN.vastag + 'KERESŐ-TÁR: ' + keresoTar.darab() + ' bejegyzés (' + (keresoTar.darab() - fuggoDb) + ' az indexben'
        + (fuggoDb ? ' · ' + fuggoDb + ' függő — a szerzők tagsága még nem ellenőrzött' : '') + '), ' + kb(keresoTar.meret())
        + SZIN.vege + SZIN.halvany
        + ' (a korlát ' + Math.round(KERESO_KORLAT / 1024 / 1024) + ' MB; puha állapot — a koino állapotába nem számít)' + SZIN.vege);
      kiir('  a régióim (' + r.melyseg + '. mélység' + (r.tanult && r.melyseg > r.sajat
        ? ' — a társaimtól tanulva (' + r.tanult.tarsak + ' friss társ mediánja ' + r.tanult.median + '; a saját becslésem '
          + r.sajat + ')' : '') + '; a saját becslés ~' + r.becsles + ' bejegyzés a koinoban):');
      for (const g of r.regiok) {
        kiir('    ' + g.melyseg + ':' + g.darab.toString(16) + ' — ' + keresoTar.regioHalmaza(g.melyseg, g.darab).length + ' bejegyzés');
      }
      kiir(SZIN.halvany + '  a régió tartói a cserében egyeztetnek (a közös régiójukat); ⏸ a felajánlás ma a kézi úton megy'
        + ' (kereso felajanl → kereso behoz), a hirdetés és a raj a ③c-ben' + SZIN.vege);
      break;
    }

    case 'kiszolgalas': {
      // ===== ⭐ D83/2: A KÉSZÜLÉKENKÉNTI KISZOLGÁLÁS — „mindent” vagy az alap (helyi beállítás, nem esemény) =====
      // node koino.js kiszolgalas [mindent|alap]
      // ⭐ D95/1: a „mindent” beállítású készülék a nagy szeleteket is EGÉSZÉBEN tartja (ő az önkéntes, aki a többinek
      // összegzi őket); az alap a küszöb fölött összegezve tart.
      // ⭐ D109 (⑤): `kiszolgalas keret <MB> <kérés>` — a kiszolgálási keret óránként (a „mindent” / alap kiinduló száma
      // helyett); `kiszolgalas keret alap` — vissza a kiinduló számra.
      const regiBeallitas = await kiszolgalasBeallitas();
      const iras = async (j) => {
        await mkdir(dirname(kiszolgalasFajl()), { recursive: true });
        await writeFile(kiszolgalasFajl(), JSON.stringify(j), 'utf8');
      };
      if (ervek[0] === 'mindent' || ervek[0] === 'alap') {
        await iras({ mindent: ervek[0] === 'mindent', ...(regiBeallitas.keret ? { keret: regiBeallitas.keret } : {}) });
      } else if (ervek[0] === 'keret') {
        if (ervek[1] === 'alap') {
          await iras({ mindent: regiBeallitas.mindent });
        } else {
          const mb = Number.parseFloat(String(ervek[1] ?? '').replace(',', '.'));
          const keres = Number.parseInt(ervek[2] ?? '', 10);
          if (!(mb > 0) || !(keres > 0)) throw new Error('Mekkora legyen a keret? node koino.js kiszolgalas keret <MB> <kérés> (óránként) — vagy: keret alap');
          await iras({ mindent: regiBeallitas.mindent, keret: { bajt: Math.round(mb * 1024 * 1024), keres } });
        }
      } else if (ervek[0]) {
        throw new Error('Mit állítsak? node koino.js kiszolgalas [mindent|alap|keret <MB> <kérés>|keret alap]');
      }
      const b = await kiszolgalasBeallitas();
      kiir('Kiszolgálás: ' + (b.mindent ? SZIN.jo + '„mindent”' + SZIN.vege
        + SZIN.halvany + ' — a nagy szeleteket is egészében tartom, és a lezárt döntéseikről összegzést adok' + SZIN.vege
        : 'alap' + SZIN.halvany + ' — csak abban veszek részt, amit vállalok (a szigorú (b)); a ' + KETFOK.kuszob
          + ' eseménynél nagyobb vállalt szeletet összegezve tartom' + SZIN.vege));
      const h = await kiszolgalasiKeretHatara();
      const mbSzoveg = (x) => (x / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
      kiir('A kiszolgálási keret: óránként ' + mbSzoveg(h.bajt) + ' és ' + h.keres + ' kérés' + SZIN.halvany
        + (b.keret ? ' (saját beállítás)' : ' (a kiinduló szám)') + ' — egy társ legfeljebb a negyedét, az idegenek együtt legfeljebb'
        + ' a felét vihetik; a kötéseim cseréje nem kerül alá (D109)' + SZIN.vege);
      try {
        const a = JSON.parse(await readFile(keretFajl(), 'utf8'));
        const kor = Math.round((Date.now() - (a.ido ?? 0)) / 60000);
        kiir(SZIN.halvany + '  az elmúlt órában (' + (kor < 1 ? 'most' : kor + ' perce') + ' írva): mások ' + mbSzoveg(a.osszes?.bajt ?? 0)
          + ' és ' + (a.osszes?.keres ?? 0) + ' kérés (ebből idegen ' + mbSzoveg(a.idegen?.bajt ?? 0) + ', ' + (a.idegen?.keres ?? 0)
          + ' kérés) · a kötéseim ' + mbSzoveg(a.kotes?.bajt ?? 0) + ', ' + (a.kotes?.keres ?? 0) + ' kérés' + SZIN.vege);
      } catch {
        kiir(SZIN.halvany + '  (még nincs feljegyzés — a kiszolgálást az őrjárat vagy a postaláda könyveli)' + SZIN.vege);
      }
      break;
    }

    case 'terep': {
      // ===== ⭐⭐ D130 (⑤a — `koinon_atvizsgalas.md` 14.): A TEREP MŰSZEREI =====
      // node koino.js terep               — az állapot: be van-e kapcsolva, és mennyi gyűlt
      // node koino.js terep be | ki       — a naplók be- és kikapcsolása (helyi beállítás; a gyűjtött adat a `ki` után is marad)
      // node koino.js terep kivisz <fájl> — a három napló egy fájlban (az elemzés: node meres/terepElemzes.js <fájlok…>)
      // ⭐ A fájlba nyers IP-cím nem kerül: a cím lenyomata a koino sójával (a terep készülékei így is párosítják egymást).
      const t = terepTarolo(KOINO);
      const al = ervek[0] ?? '';
      if (al === 'be' || al === 'ki') {
        const j = await t.olvas();
        j.be = al === 'be';
        await t.ir({ be: j.be, fent: fentAlakja(j.fent) });
        kiir(SZIN.jo + '✓ a terep műszerei ' + (j.be ? 'BEKAPCSOLVA' : 'kikapcsolva') + SZIN.vege + SZIN.halvany + (j.be
          ? ' — az őrjárat fél percen belül ír: a fent-szakaszok, a kosaraim számlálása és a pótlások (helyi, nem esemény; D130 ⑤a)'
          : ' — a gyűjtött adat megmarad (`terep kivisz <fájl>`)') + SZIN.vege);
        break;
      }
      if (al === 'kivisz') {
        if (!ervek[1]) throw new Error('Hová írjam? node koino.js terep kivisz <fájl>');
        const j = await t.olvas();
        const n = naploAlakja(await t.naploOlvas());
        const alairo = (await tablaKulcsBiztositasa()).alairoNyilvanos;
        const kivitel = { fajta: TEREP_FAJTA, koino: KOINO, keszulek: keszulekLenyomata(KOINO, alairo), ido: Date.now(),
          fent: fentAlakja(j.fent), ...n };
        await writeFile(resolve(ervek[1]), JSON.stringify(kivitel), 'utf8');
        kiir(SZIN.jo + '✓ a terep naplói kivive: ' + resolve(ervek[1]) + SZIN.vege + SZIN.halvany + ' — ' + kivitel.fent.length
          + ' fent-szakasz, ' + n.szamlalas.length + ' számlálás, ' + n.potlas.length + ' pótlás-esemény (az elemzés: node meres/terepElemzes.js'
          + ' <a készülékek fájljai>)' + SZIN.vege);
        break;
      }
      if (al) throw new Error('Mit tegyek? node koino.js terep [be|ki|kivisz <fájl>]');
      const j = await t.olvas();
      const n = naploAlakja(await t.naploOlvas());
      const fent = fentAlakja(j.fent);
      const fentPerc = fent.reduce((a, s) => a + (s[1] - s[0]) / 60000, 0);
      kiir(SZIN.vastag + 'A TEREP MŰSZEREI: ' + (j.be ? 'BE' : 'ki') + SZIN.vege + SZIN.halvany + '  (D130 ⑤a — helyi, nem esemény)' + SZIN.vege);
      kiir('  fent-szakaszok: ' + fent.length + (fent.length ? ' — összesen ~' + Math.round(fentPerc) + ' perc, '
        + new Date(fent[0][0]).toLocaleString('hu-HU') + ' óta' : ''));
      kiir('  a kosaraim számlálásai: ' + n.szamlalas.length + ' · pótlás-események: ' + n.potlas.length);
      if (!j.be) kiir(SZIN.halvany + '  (bekapcsolás: node koino.js terep be)' + SZIN.vege);
      break;
    }

    case 'koinon': {
      // ===== ⭐⭐ D130 (④c1): A KOSARAIM — a saját és a segítő kosaraim; egy segítő szerep vállalása és leadása kézzel =====
      // node koino.js koinon kosarak          — a tartott kosaraim (a saját és a segítők), a látott tartóikkal
      // node koino.js koinon segit <m:d>      — egy kosár segítő tartója leszek (pl. 2:3 — a 2. mélység 3. kosara)
      // node koino.js koinon lead <m:d>       — egy segítő szerepet leadok
      // ⭐ A szerep helyi feljegyzés (nem esemény — `koinon-szerepek.json`): a cserében a nyitó jel viszi (a társ a közös kosarakat
      // egyezteti), és a címjegyzék-kör hirdeti. A ④c pótlása ugyanide ír; kézzel egy bekapcsolva hagyott gép önként is vállalhat.
      // ⭐⭐ D130 (④c2): A FELKÉRÉS ÉS A KERET kézzel
      // node koino.js koinon felker <m:d> <cím> <port>  — megkérek egy készüléket, hogy tartsa a kosarat (a ④c3 pótlása is ezt küldi)
      // node koino.js koinon felkeresek                 — a hozzám jött felkérések megnézése most (az őrjárat címjegyzék-köre is)
      // node koino.js koinon keret [MB]                 — amennyit a koinonnak adok (fölötte a legújabb segítő szerepeim leadom)
      // ⭐⭐ D130 (④c3): A PÓTLÁS kézzel
      // node koino.js koinon potol <m:d>                — egy kosaram pótlása most (a sorsolás és az óránkénti ütem nélkül): a minta
      //                                                    a DHT-ről, a kérdezést és a döntést az őrjárat viszi tovább
      const alParancs = ervek[0] ?? '';
      /** Egy kosár a parancssorból: `mélység:sorszám`. */
      const kosarErv = (s) => {
        const m = /^(\d{1,3}):(\d{1,44})$/.exec(String(s ?? ''));
        if (!m) throw new Error('Melyik kosár? A mélysége és a sorszáma, kettősponttal (a `vallalas` így mutatja):'
          + '\n  node koino.js koinon ' + alParancs + ' <mélység:sorszám>' + (alParancs === 'felker' ? ' <cím> <port>' : '') + '   (pl. 2:3)');
        const melyseg = parseInt(m[1], 10);
        const darab = BigInt(m[2]);
        if (melyseg < 1 || melyseg > DARAB_MAX_MELYSEG || darab >= (1n << BigInt(melyseg))) {
          throw new Error('Nincs ilyen kosár: a mélység 1 és ' + DARAB_MAX_MELYSEG + ' között, a sorszám 0 és 2^mélység − 1 között'
            + ' (a 0. mélységen egy darab van — azt mindenki tartja).');
        }
        return { melyseg, darab, kulcs: koinonDarabKulcsa(melyseg, darab) };
      };
      if (alParancs === 'felker') {
        const { melyseg, darab, kulcs } = kosarErv(ervek[1]);
        if (!ervek[2] || !Number.isInteger(Number(ervek[3]))) throw new Error('Kit kérjek fel? node koino.js koinon felker <m:d> <cím> <port>');
        const azonossag = await azonossagBeallitasa();
        const { kapu } = await keziKapuNyitasa((halo, t) => kerelemUdpResen(halo, t.cim, t.port, KOINO,
          { fajta: 'felkeres', kulcs }, { ...azonossag }));
        let kor;
        try { kor = await kapu.kopog([{ cim: ervek[2], port: Number(ervek[3]) }], { idokorlat: KEZI_KOPOGAS_MS }); }
        finally { kapu.zar(); }
        const v = kor.eredmenyek.find((e) => e.ok && e.eredmeny?.felkeres)?.eredmeny.felkeres ?? null;
        kiir(!v ? SZIN.nem + 'A felkérést nem fogadta (nem felelt, vagy a programja nem ismeri — D130 ④c2)' + SZIN.vege
          : (v.allapot === 'megnezem' ? SZIN.jo : SZIN.halvany) + 'Felkérés a ' + melyseg + ':' + darab + ' kosárra → ' + ervek[2] + ':'
            + ervek[3] + ': ' + (v.allapot === 'megnezem' ? 'megnézi (a címjegyzék-körében maga is megnézi a hiányt, és ha valódi, vállalja)'
              : v.allapot === 'mar' ? 'már tartja' + (v.ok ? ' (' + v.ok + ')' : '') : 'nem vállalja — ' + (v.ok ?? '?')) + SZIN.vege);
        break;
      }
      if (alParancs === 'potol') {
        const { melyseg, darab, kulcs } = kosarErv(ervek[1]);
        const kn = await koinonMelysegem();
        if (!kn.kosarak.includes(kulcs)) {
          throw new Error('A ' + melyseg + ':' + darab + ' kosarat nem tartom — pótolni a kosár egy tartója pótol (a kosaraim: node koino.js koinon kosarak).');
        }
        const kliens = await tablaKliens();
        let x;
        try { x = await koinonPotlasKezzel(kliens, kulcs); await dhtIsmertekMentese(kliens); } finally { kliens.bezar(); }
        kiir((x.eredmeny === 'indult' ? SZIN.jo : SZIN.halvany) + '🧺 pótlás (' + melyseg + ':' + darab + '): ' + potlasIndulasSzovege(x) + SZIN.vege
          + (x.eredmeny === 'indult' ? SZIN.halvany + '\n  a kérdezést és a döntést az őrjárat viszi tovább (a `koinon kosarak` mutatja, hol tart)' + SZIN.vege : ''));
        break;
      }
      if (alParancs === 'felkeresek') {
        const kliens = await tablaKliens();
        let ki = [];
        try { ki = await koinonFelkeresekFeldolgozasa(kliens); await dhtIsmertekMentese(kliens); } finally { kliens.bezar(); }
        if (!ki.length) kiir(SZIN.halvany + 'Nincs függő felkérésem.' + SZIN.vege);
        for (const x of ki) kiir((x.eredmeny === 'vallaltam' ? SZIN.jo : SZIN.halvany) + '🤝 ' + felkeresEredmenySzovege(x) + SZIN.vege);
        break;
      }
      if (alParancs === 'keret') {
        if (ervek[1] !== undefined) {
          const mb = Number(ervek[1]);
          if (!Number.isFinite(mb) || mb < 0) throw new Error('Hány MB-ot adjak a koinonnak? node koino.js koinon keret <MB>  (alapból ' + KOINON_KERET_ALAP_MB + ')');
          await mkdir(dirname(koinonKeretFajl()), { recursive: true });
          await writeFile(koinonKeretFajl(), JSON.stringify({ mb }), 'utf8');
          const le = await koinonLeadasKeretSzerint();
          for (const k of le) { const d = koinonDarabBol(k); kiir(SZIN.nem + '🧺 a keretem fölött: a ' + d.melyseg + ':' + d.darab + ' segítő szerepét leadtam' + SZIN.vege); }
        }
        const t = await koinonTerhem();
        kiir('A koinon kerete ezen a készüléken: ' + (await koinonKeretem()) + ' MB' + SZIN.halvany + '  · a terhem most '
          + (t.ossz / 1024 / 1024).toFixed(2) + ' MB (helyi beállítás — nem esemény; D130 ④c2)' + SZIN.vege);
        break;
      }
      if (['kosarak', 'segit', 'lead'].includes(alParancs)) {
        const szerepek = koinonSzerepTarolo(KOINO);
        const kn0 = await koinonMelysegem();
        if (alParancs !== 'kosarak') {
          const { melyseg, darab, kulcs } = kosarErv(ervek[1]);
          const j = await szerepek.olvas();
          if (alParancs === 'segit') {
            if (kn0.melyseg === 0) throw new Error('A koinon most egy darab (' + kn0.tagok + ' ismert tag, r = ' + kn0.r + ') — azt minden tag tartja, segítő nem kell.');
            if (kulcs === kn0.darab) throw new Error('Ez a saját kosaram — azt úgyis tartom.');
            if (!j.segito[kulcs] && Object.keys(j.segito).length >= KOINON_KOSAR_JEL_KORLAT) {
              throw new Error('Már ' + KOINON_KOSAR_JEL_KORLAT + ' segítő kosaram van — ennél többet a nyitó jel nem visz (9. szabály).');
            }
            // ⭐⭐ D130 (④c4): egy örökölt szerepet a `segit` véglegesít (nem adom át magától)
            j.segito[kulcs] = j.segito[kulcs]?.orokolt ? { ido: j.segito[kulcs].ido ?? Date.now(), ok: 'kézzel' }
              : j.segito[kulcs] ?? { ido: Date.now(), ok: 'kézzel' };
          } else {
            if (!j.segito[kulcs]) throw new Error('A ' + melyseg + ':' + darab + ' kosárnak nem vagyok segítő tartója.');
            delete j.segito[kulcs];
          }
          await szerepek.ir(j);
          kiir(SZIN.jo + '✓ ' + (alParancs === 'segit' ? 'a ' + melyseg + ':' + darab + ' kosár segítő tartója vagyok'
            : 'a ' + melyseg + ':' + darab + ' kosár segítő szerepét leadtam') + SZIN.vege + SZIN.halvany
            + '  (helyi feljegyzés — nem esemény; a cserében a nyitó jel viszi, a címjegyzék-kör hirdeti; D130 ④c1)' + SZIN.vege);
        }
        const kn = await koinonMelysegem();
        const szamlalt = (await koinonTartokTarolo(KOINO).olvas()).kosarak;
        const sz = await szerepek.olvas();
        kiir(SZIN.vastag + 'A KOSARAIM: ' + kn.kosarak.length + SZIN.vege + SZIN.halvany + '  (a koinon ' + kn.melyseg + '. mélysége, '
          + kn.tagok + ' ismert tag, r = ' + kn.r + ')' + SZIN.vege);
        for (const k of kn.kosarak) {
          const d = koinonDarabBol(k);
          const x = szamlalt[k];
          kiir('  ' + d.melyseg + ':' + d.darab + SZIN.halvany + '  · ' + (k === kn.darab ? 'a sajátom (a tábla-aláírásomból)'
            // ⭐⭐ D130 (④c4 — KO18 (C)): az örökölt szerep (a kettéválásból) — átadom, ha nélkülem is megvan
            : sz.segito[k]?.orokolt ? 'örökölt (a kettéválásból — átadom, ha nélkülem is megvan: ' + (x?.sor ?? 0) + '/' + KOINON_ATADAS_SOR
              + ' ellenőrzés)'
            : 'segítő' + (sz.segito[k]?.ok ? ' (' + sz.segito[k].ok + ')' : ''))
            + (x && Number.isFinite(x.latott) ? ' · ' + kosarSzamlalasSzovege(x) : '') + SZIN.vege);
        }
        if (sz.kettevalas) {
          kiir(SZIN.halvany + '  az utolsó ' + Math.max(0, Math.round((Date.now() - (sz.kettevalas.ido ?? 0)) / 60000)) + ' perce: '
            + kettevalasSzovege(sz.kettevalas) + SZIN.vege);
        }
        // ⭐⭐ D130 (④c2): a függő felkérések és a keret
        for (const [k, x] of Object.entries(sz.fuggo)) {
          const d = koinonDarabBol(k);
          if (d) kiir(SZIN.halvany + '  ' + d.melyseg + ':' + d.darab + '  · felkérés vár (' + Math.max(0, Math.round((Date.now() - (x?.ido ?? 0)) / 60000))
            + ' perce jött — a címjegyzék-köröm megnézi a hiányt)' + SZIN.vege);
        }
        // ⭐⭐ D130 (④c3): a pótlás — a folyó, vagy az utolsó eredménye
        const P = await koinonPotlasTarolo(KOINO).olvas();
        const perce = (t0) => Math.max(0, Math.round((Date.now() - (t0 ?? 0)) / 60000));
        const pd = (k) => { const x = koinonDarabBol(k); return x ? x.melyseg + ':' + x.darab : '?'; };
        if (P.folyik) {
          kiir(SZIN.halvany + '  pótlás folyik: a ' + pd(P.folyik.kulcs) + ' kosárra (' + perce(P.folyik.ido) + ' perce indult) — '
            + Object.keys(P.folyik.jeloltek).length + ' jelölt felelt (legfeljebb ' + Math.min(KOINON_JELOLT_KORLAT, P.folyik.meret)
            + '; a minta: a ' + P.folyik.minta + ' gyökér-darab hirdetői' + (P.folyik.parjan ? '; a minta párján is jelentkeztem — ④d3'
              : '; egyelőre csak közvetlenül kopogok') + ')' + SZIN.vege);
        } else if (P.eredmeny) {
          kiir(SZIN.halvany + '  az utolsó pótlás (' + pd(P.eredmeny.kulcs) + ', ' + perce(P.eredmeny.dontes ?? P.eredmeny.ido) + ' perce): '
            + potlasEredmenySzovege(P.eredmeny) + SZIN.vege);
        }
        const t = await koinonTerhem();
        kiir(SZIN.halvany + '  a keretem ' + (await koinonKeretem()) + ' MB, a terhem ' + (t.ossz / 1024 / 1024).toFixed(2) + ' MB' + SZIN.vege);
        break;
      }
      // ===== ⭐⭐ D130 (③b): A KOINON — az elfogadott általános egyezmények tömör alakja (KoinonOsszegzes) =====
      // node koino.js koinon
      // Az őrjárat magától kiadja (ahol a döntés teljes bemenetét tartom, és még nincs érvényes); ezzel kézzel is. Utána a koino
      // elfogadott általános egyezményei, és hogy van-e mindegyikhez érvényes tömör alak a tárban.
      const db = await koinonOsszegzesekKiadasa();
      // ⭐⭐ D130 (③d): és a kapott tömör alakok ellenőrzése (a tartó döntése) — utána a kép már ezekből is tudja
      const felvett = await koinonOsszegzesekFelvetele();
      const { javaslatok } = await kepetKeszit();
      // ⭐⭐ D134 (K5–K6): a koinonra csak a koino többsége által támogatott általános egyezmény kerül — a létszámmal
      const letszam = koinoLetszama();
      const arany = (await koinomSzabalyai(kornyezet)).koinonTamogatas;
      const elfogadottak = [...javaslatok].filter(([, j]) => j.fajta === 'altalanos' && j.statusz === 'elfogadva' && !j.mult);
      const egyezmenyek = elfogadottak.filter(([, j]) => koinonraKerul(j, letszam, arany));
      kiir((db ? SZIN.jo : SZIN.halvany) + db + ' új tömör alak kiadva' + SZIN.vege + SZIN.halvany + ' · ' + elfogadottak.length
        + ' elfogadott általános egyezmény, ebből a koinonon ' + egyezmenyek.length
        + (felvett ? ' · ' + felvett + ' kapott tömör alak ellenőrizve' : '') + SZIN.vege);
      if (letszam === null) {
        kiir(SZIN.halvany + '  A koinonra az az általános egyezmény kerül, amelyet a koino létszámának legalább ' + arany
          + '%-a támogat — a létszámot még semmi nem mondja ki (az ET-8 napi köre hozza), ezért ma egy sem.' + SZIN.vege);
      }
      const alapKuszobok = await koinonEllenorzesKuszobei();   // ⭐ D118/2: a koino születéséből (mint a kiadónál és a tartónál)
      for (const [az, j] of egyezmenyek) {
        let ervenyes = 0;
        for (const e of (await tar.szeletEsemenyei(az)).filter((x) => x.tipus === KOINON_OSSZEGZES && x.adat?.javaslat === az)) {
          if ((await koinonOsszegzesEllenorzese(e, { alapKuszobok })).rendben) ervenyes++;
        }
        kiir('  ' + az.slice(0, 8) + '  ' + (j.erintettek?.[0]?.entitas ?? j.erintett ?? '').slice(0, 8) + '  '
          + (ervenyes ? SZIN.jo + '📜 tömör alak: ' + ervenyes + ' érvényes' : SZIN.halvany + '— még nincs tömör alak') + SZIN.vege);
      }
      break;
    }

    case 'osszegzes': {
      // ===== ⭐ D95/1: A LEZÁRÁSI ÖSSZEGZÉSEK — kiadás (a nagy szelet teljes tartójaként) és a kapott, ellenőrzöttek =====
      // node koino.js osszegzes
      // Az őrjárat magától kiadja; ezzel kézzel is (ismételhető: érintettenként egyszer ad).
      const db = await lezarasiOsszegzesekKiadasa();
      const t = await osszegzesTarolo(KOINO).olvas();
      const kapott = Object.entries(t.lezarasok);
      kiir((db ? SZIN.jo : SZIN.halvany) + db + ' új lezárási összegzés kiadva' + SZIN.vege
        + SZIN.halvany + ' · ' + kapott.length + ' ellenőrzött összegzés a tárolóban' + SZIN.vege);
      for (const [k, x] of kapott) {
        const [j, e] = k.split('|');
        kiir('  ' + SZIN.halvany + j.slice(0, 8) + '… → ' + e.slice(0, 8) + '…' + SZIN.vege + '  '
          + (x.allas?.kuszobTeljesul ? SZIN.jo + 'teljesült' : SZIN.nem + 'nem teljesült') + SZIN.vege
          + SZIN.halvany + ' · ' + (x.osszegzes?.szamok?.tamogatok ?? '?') + ' támogató, '
          + (x.osszegzes?.szamok?.ellenzok ?? '?') + ' ellenző · lezárva ' + new Date(x.osszegzes?.lezaras ?? 0)
            .toLocaleString('hu-HU') + SZIN.vege);
      }
      break;
    }

    // ⭐⭐ D82: A KÉZI ÉSZLELÉS — a TÁR MINDEN eseménye körül (a kézi út párja az automatikusnak).
    case 'ellenoriz': {
      const osszes = (await koinoEsemenyei(tar, KOINO)).map((x) => x.azonosito);
      const e = await eszlelesEsBejelentes(osszes);
      kiir('Ellenőrizve: ' + osszes.length + ' esemény · ' + e.leletek + ' bizonyítható ellentmondás · '
        + e.bejelentve + ' új bejelentés · ' + e.marVolt + ' már be volt jelentve'
        + (e.nincsHorgony ? ' · ' + e.nincsHorgony + ' vádoltnak nincs nálunk horgonya' : ''));
      // ⭐ D98/2–3: a lánc-ellenőrzés állása (a cserében kérdeztük a szerzőket). ⚠️ A függés NEM vád (D19): a szerző
      // még nem igazolta (nem találkoztunk, vagy nem felelt) — ami ellentmondott, az már bejelentés lett.
      const lancok = await lancEllenorzesAllasa(lancEllenorzesTarolo(KOINO));
      if (lancok.length) {
        const fuggok = lancok.filter((x) => x.fuggoOta !== null);
        const legregebbi = fuggok.length ? Math.min(...fuggok.map((x) => x.fuggoOta)) : null;
        kiir('Lánc-ellenőrzés (D98): ' + lancok.filter((x) => x.ellenorzott !== null && x.fuggoOta === null).length
          + ' szerző lánca ellenőrizve · ' + fuggok.length + ' függőben'
          + (legregebbi ? SZIN.halvany + ' (a legrégebbi ' + Math.floor((Date.now() - legregebbi) / 86400000)
            + ' napja — nem vád: még nem igazolta)' + SZIN.vege : ''));
      }
      break;
    }

    case 'behoz': {
      const honnan = ervek[0];
      if (!honnan) throw new Error('Honnan hozzam? node koino.js behoz <fájl>');

      const szoveg = await readFile(honnan, 'utf8');
      // ⭐⭐ D118/2: ha a becenév még nem jegyzett koinoé, és a fájl EGYÉRTELMŰEN egy (lenyomat-nevű) koinoé, a becenév
      // mostantól azé — a fájlt a felhasználó maga választotta (kimondott szándék). A tár induláskor nyílik, ezért a
      // behozatal az új koinoban fut le újra (ugyanazzal a paranccsal).
      if (!azonositoAlaku(KOINO)) {
        const fajlKoinoja = behozandoKoinoja(szoveg);
        if (fajlKoinoja) {
          await koinoBecenevKijelolese(KOINO_BECENEV, fajlKoinoja);
          kiir(SZIN.halvany + 'A „' + KOINO_BECENEV + '” becenév mostantól ennek a koinonak a neve ezen a készüléken: '
            + rovidAzonosito(fajlKoinoja) + SZIN.vege);
          const { spawnSync } = await import('node:child_process');
          const ujra = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: process.env });
          process.exit(ujra.status ?? 1);
        }
      }
      const e = await behozatalSzovegbol(tar, KOINO, szoveg, {
        // ⭐ D72: a szöveg-darabok a fájl-tárba (a lenyomatuk ellenőrzése után).
        darabIr: (bajtok) => fajlBlobTarolo(KOINO).ir(bajtok)
      });

      kiir('Behozva: ' + honnan);
      // ⭐ D82: a kézi úton jöttek környékén is keresünk (ugyanaz, mint a csere után).
      if (e.uj > 0) await eszlelesEsBejelentes(e.ujAzonositok);
      kiir('  ' + SZIN.jo + e.uj + ' új esemény' + SZIN.vege
        + ' · ' + e.marMegvolt + ' már megvolt · ' + e.szovegDarabok + ' szöveg-darab · '
        + e.sorok + ' sor a fájlban');
      if (e.hibasDarabok?.length) {
        kiir(SZIN.nem + '  ' + e.hibasDarabok.length + ' szöveg-darab NEM az, aminek a neve mondja'
          + ' — kihagyva' + SZIN.vege);
      }

      // ⭐⭐ ÉS AMIT NEM HALLGATUNK EL (D19). Mind a négy lista MEGNEVEZI, mi történt —
      // különben a „behozva" szó elfedné, hogy a fájl fele ki sem nyílt.
      if (e.idegen > 0) {
        kiir(SZIN.nem + '  ' + e.idegen + ' esemény MÁSIK koinoé — kihagyva.' + SZIN.vege);
      }
      if (e.hibasSorok.length > 0) {
        kiir(SZIN.nem + '  ' + e.hibasSorok.length + ' sor nem volt értelmezhető:' + SZIN.vege);
        for (const h of e.hibasSorok.slice(0, 5)) {
          kiir(SZIN.halvany + '    ' + h.sorszam + '. sor: ' + h.eleje + '…' + SZIN.vege);
        }
      }
      if (e.elutasitva.length > 0) {
        kiir(SZIN.nem + '  ' + e.elutasitva.length + ' esemény ELUTASÍTVA a kapunál:' + SZIN.vege);
        for (const el of e.elutasitva.slice(0, 5)) {
          kiir(SZIN.halvany + '    ' + rovidAzonosito(el.azonosito) + ': ' + el.ok + SZIN.vege);
        }
      }
      // ⚠️ AZ ELÁGAZÁS NEM HIBA, HANEM BIZONYÍTÉK (D17/D19): valaki két eseményt írt alá
      // ugyanarról a pontról. Mindkettő bent marad — együtt ők a bizonyíték.
      if (e.elagazasok.length > 0) {
        kiir(SZIN.nem + '  ⚠️ ' + e.elagazasok.length
          + ' ELÁGAZÁS derült ki (valaki két eseményt írt alá ugyanarról a pontról):' + SZIN.vege);
        for (const ag of e.elagazasok.slice(0, 5)) {
          kiir(SZIN.halvany + '    ' + rovidAzonosito(ag.szerzo)
            + ' · ' + ag.sorszam + '. esemény' + SZIN.vege);
        }
      }
      break;
    }

    case 'koino': {
      const nev = ervek[0];
      if (!nev) {
        // ⭐ D118/2: argumentum nélkül a koino NEVE (a lenyomat) — ezt adja meg a többieknek, akik csatlakoznak.
        if (!azonositoAlaku(KOINO)) {
          kiir('A „' + KOINO_BECENEV + '” becenév még nem koinoé (régi alak vagy üres). Új koino: koino "<név>" ·'
            + ' csatlakozás: csatlakoz <a koino neve>');
        } else {
          kiir('A koino neve (ezt add meg annak, aki csatlakozik): ' + KOINO);
          // ⭐ D118 (②a): a szülő (ha van) — a születések láncából
          const { lanc: osok } = await szuletesLanc(tar, KOINO);
          if (osok[0]?.adat?.szulo) {
            const p = osok[1];
            kiir('A szülője: ' + osok[0].adat.szulo + (p ? ' („' + (p.adat?.nev ?? '?') + '”)' : ' (a születése még nem jött meg)')
              + ' · nemzedék: ' + osok.length);
          }
          // ⭐ D118/2 (①b): a szabályai a születéséből (ha még nem jött meg, a mai értékek)
          kiir('A szabályai: ' + szabalyokSzovege(await koinomSzabalyai(kornyezet)));
          // ⭐⭐ D119 (①a): a programja (a születésből) és a futó program — ha eltér, kimondjuk (nem tiltjuk)
          const pv = await programVerzioja();
          // ⭐⭐ D123 (PR3): két szinten — a mag (a számítás) dönt, a teljes program csak tájékoztat
          if (pv.mag.koinoe) {
            kiir('A számítás magja: ' + pv.mag.koinoe.lenyomat + (pv.mag.egyezik ? ' — ezen a készüléken is ez fut'
              : SZIN.nem + ' — ⚠ ezen a készüléken MÁS SZÁMÍTÁS fut: ' + pv.mag.sajat.lenyomat + ' (a koino képe itt eltérhet a'
                + ' többiekétől)' + SZIN.vege));
          } else {
            kiir(SZIN.halvany + 'A születése nem nevez meg magot (a D123 előtti) · ezen a készüléken a mag: ' + pv.mag.sajat.lenyomat
              + SZIN.vege);
          }
          if (pv.koinoe) {
            kiir('A programja: ' + pv.koinoe.lenyomat + (pv.egyezik ? ' — ezen a készüléken is ez fut'
              : pv.szint === 'program' ? SZIN.halvany + ' — ezen a készüléken más (a számítás ugyanaz; a felület, a protokoll vagy a'
                + ' helyi viselkedés eltér): ' + pv.sajat.lenyomat + SZIN.vege
                : SZIN.nem + ' — ⚠ ezen a készüléken MÁS verzió fut: ' + pv.sajat.lenyomat + SZIN.vege));
          } else {
            kiir(SZIN.halvany + 'A születése nem nevez meg teljes programot (gyökér-koino, vagy a D119 előtti) · ezen a készüléken: '
              + pv.sajat.lenyomat + SZIN.vege);
          }
          // ⭐⭐ D124 ③: a protokoll — a készülék nyelve és szállítása, és akivel nem értjük egymást (a teendővel)
          const ny = sajatNyelv(), sz = sajatSzallitas();
          const valtozat = (p) => (p[0] === p[1] ? String(p[0]) : p[0] + '–' + p[1]);
          const nyelvKep = await nyelvekMostaniKepe();
          kiir('A protokoll ezen a készüléken: nyelv ' + valtozat(ny) + ', szállítás ' + valtozat(sz)
            + (nyelvKep.mondatok.length ? SZIN.nem + ' — ⚠ ' + nyelvKep.mondatok.join('; ') + SZIN.vege
              : SZIN.halvany + ' — minden ismert társammal közös' + SZIN.vege));
          // ⭐⭐ D124 ⑤: a kiírt alakok változatai (az átmenet alatt „1–2”: mindkét alakot írja és olvassa)
          kiir(SZIN.halvany + 'A kiírt alakok: ' + kiirtAlakokKepe() + SZIN.vege);
          kiir(SZIN.halvany + 'Ezen a készüléken a becenév: ' + KOINO_BECENEV + ' · a másik készüléken: csatlakoz ' + KOINO
            + SZIN.vege);
        }
        break;
      }
      if (azonositoAlaku(KOINO)) {
        throw new Error('A „' + KOINO_BECENEV + '” becenév már egy koinoé (' + rovidAzonosito(KOINO) + ') — új koinohoz'
          + ' adj más becenevet: KOINO_AZONOSITO=<becenév> node koino.js koino "<név>"');
      }
      // ⭐ D89/2, ⛔ D131: minden koino ZÁRT (a „nyilt” szót a `koinoErvei` kimondott hibával utasítja el)
      const tobbi = ervek.slice(1);
      const { profil, szabalyok, leiras, pont } = koinoErvei(tobbi);
      // ⭐⭐ D118 (②a), D119 (①a): szulo=<a szülő neve vagy becenéve> — a GYERMEK születése (a szülő szabályaival,
      // zártságával), a szülőben egy koino-verzió kártyával (a kódjával) — ugyanaz, mint a szülőben a `koinoverzio`.
      const szuloErv = tobbi.find((x) => x.startsWith('szulo='));
      if (szuloErv) {
        const v = await koinoVerzioKeszitese(szuloErv.slice(6), { nev, leiras, profil, szabalyok, pont });
        await koinoBecenevKijelolese(KOINO_BECENEV, v.szuletes.azonosito);
        if (profil.length) kiir(SZIN.halvany + 'Kötelező profil-mezők: ' + profil.join(', ') + ' (a meghívó tanúsítja — D28/2)' + SZIN.vege);
        koinoVerzioKiirasa(v, KOINO_BECENEV);
        break;
      }
      const szuletes = await ujKoinoSzuletese(nev, leiras, { zart: true, profil, szabalyok });
      await koinoBecenevKijelolese(KOINO_BECENEV, szuletes.azonosito);
      if (profil.length) kiir(SZIN.halvany + 'Kötelező profil-mezők: ' + profil.join(', ') + ' (a meghívó tanúsítja — D28/2)' + SZIN.vege);
      kiir('A koino létrejött: ' + nev + ' (ZÁRT — a tartalmát csak tagnak adjuk ki; D131: minden koino zárt)');
      kiir('  A koino neve: ' + szuletes.azonosito);
      kiir('  A szabályai: ' + szabalyokSzovege(szuletes.adat.szabalyok));
      // ⭐⭐ D123 (PR1): a számítás magja — ezt kell a koino minden tagjának futtatnia
      kiir(SZIN.halvany + '  A számítás magja: ' + szuletes.adat.mag?.lenyomat + SZIN.vege);
      kiir(SZIN.halvany + '  Ezen a készüléken a „' + KOINO_BECENEV + '” becenév; a másik készüléken: csatlakoz '
        + szuletes.azonosito + SZIN.vege);
      break;
    }

    // ⭐⭐ D118/2: CSATLAKOZÁS egy koinohoz a nevével (a lenyomatával) — a becenév mostantól azé; a születését és a
    // többit a következő csere hozza (vagy a `behoz`). ⚠️ Egy már jegyzett becenevet csak kimondva írunk felül.
    // ⭐⭐ D127 (a bekapcsolódás: a szülőben megmaradsz): A BEKAPCSOLÓDÁS — ebből a koinoból (a szülő) a gyermekébe is: itt
    // megmaradok a teljes súlyommal (itt semmi nem íródik), a gyermekben a bekapcsolódás, és közben a láncom a vágás előtti utolsó eseményemig és a hozott szeleteim múltja a gyermek tárába (az első kitöltés — a terhe a
    // vállalásommal arányos). A szülőbeli tagság kell (D132: bármikori — aki a vágás után lépett be, annak a gyermekbeli lánca
    // elölről indul); ha a hozott pontjaim nem férnek a gyermek keretébe, el kell
    // hagynom belőlük (KZ3 (A): `elhagy=<az>,…`). A kézi út: a gyermekbe vitt események fájlba is.
    // ⭐⭐ D119 (①a): A KOINO-VERZIÓ — egy gyermek születése a MOSTANI koinoban (a szülőben): a futó program kódja a kártyára,
    // a gyermek születése a kód nevével, a kártya és a pont rá (a feltöltő a születésével bekapcsolódik). A `becenev=` a gyermek
    // helyi beceneve ezen a készüléken (nem kötelező — a gyermek mappája a neve).
    case 'koinoverzio': {
      const nev = ervek[0];
      if (!nev) {
        throw new Error('Mi legyen a gyermek neve? node koino.js koinoverzio "<név>" [leírás] [szabályok…]'
          + ' [pont=N] [becenev=<b>]');
      }
      if (!azonositoAlaku(KOINO)) throw new Error('A koino-verzió egy új alakú koino gyermeke — a „' + KOINO_BECENEV + '” nem az.');
      const e = koinoErvei(ervek.slice(1));
      if (e.becenev && (azonositoAlaku(e.becenev) || azonositoAlaku(await koinoBecenevFeloldasa(e.becenev)))) {
        throw new Error('A „' + e.becenev + '” becenév már egy koinoé (vagy maga egy koino neve) — válassz másikat.');
      }
      const v = await koinoVerzioKeszitese(KOINO, { nev, ...e });
      if (e.becenev) await koinoBecenevKijelolese(e.becenev, v.szuletes.azonosito);
      koinoVerzioKiirasa(v, e.becenev);
      break;
    }

    // ===== ⭐⭐ D132 (④d — KV7 (A)): A PROGRAMFRISSÍTÉS — a futó program kódja egy kártyára, gyermek nélkül (ha a mag ugyanaz) =====
    //   programfrissites "<cím>" [leírás] [pont=N]
    case 'programfrissites': {
      const cim = ervek[0];
      if (!cim) throw new Error('Mi legyen a címe? node koino.js programfrissites "<cím>" [leírás] [pont=N]');
      const pontErv = ervek.find((x) => x.startsWith('pont='));
      const leiras = ervek.slice(1).filter((x) => !x.startsWith('pont=')).join(' ').trim() || null;
      const p = await programFrissitesFeltoltese({ cim, leiras, pont: pontErv ? Number(pontErv.slice(5)) : KEZDO_PONT });
      kiir(SZIN.jo + '✓ A programfrissítés kártyán: „' + cim + '” (' + rovidAzonosito(p.kartya.azonosito) + ')' + SZIN.vege
        + ' — a kód: ' + rovidAzonosito(p.kod.lenyomat) + ', ' + p.kodFajlok + ' fájl, ' + (p.kodBajt / 1024).toFixed(1) + ' KB · '
        + p.pont + ' pont rajta');
      kiir(SZIN.halvany + '  A többiek a kártyáról telepítenek (telepit <kártya>), és ebben a koinoban maradnak — gyermek nem születik.'
        + SZIN.vege);
      break;
    }

    // ===== ⭐⭐ D126 (D123 PR4): A KÖZÖSSÉG FELTÖLTÖTT NÉZETEI — a kézi út (a lap ugyanezt hívja: `/api/nezet…`) =====
    //   nezet                                         — a nézetek: a programmal jöttek, a könyvtárad (D137 ②), a koino nézet-kártyái
    //   nezet uj <fájl> ["<cím>"] [pont=N] [leiras=…] — egy HTML-fájl feltöltése nézet-kártyaként (a pont rá — D14); a cím alapból a
    //                                                   nyilatkozat neve (⭐ D137 ③: nyilatkozat nélkül egy fájl nem nézet)
    //   nezet kod <kártya>                            — a nézet kódja (a HTML), ahogy a kártya szövegében csatolva van
    //   nezet be <kártya|modul> [igen]                — mit lát a nézet és mit nem; `igen`-nel: a kártya kódja a könyvtáradba kerül, és
    //                                                   ebben a koinoban bekapcsol (egy könyvtárban élő modul: csak bekapcsol)
    //   nezet ki <kártya|modul>                       — kikapcsolja ebben a koinoban (a könyvtárban marad)
    //   nezet sajat <fájl> ["<cím>"]                  — ⭐ D137 ②: a saját (akár AI-val írt) nézet a könyvtárba, kártya nélkül, bekapcsolva itt
    //   nezet leiras                                  — ⭐ D137 ③: a nézet-felület leírása és a minta nézet (egy AI-nak is bemásolható)
    //   nezet torol <modul>                           — ⭐ D137 ②: törli a könyvtárból (minden koinoban kikapcsol)
    //   nezet alap [pakli|sikidom]                    — ⭐ D135: az alapértelmezett nézet ebben a koinoban (a lap ezzel nyílik; D137 5.: csak beépített)
    //   ⚠️ A rajzot a parancssor nem tudja: a nézet egy rajzoló (7. szabály — a böngésző a rajzolója); a parancssor a feltöltést, a
    //   kódot és a be/kikapcsolást tudja.
    case 'nezet': {
      const mit = ervek[0] ?? '';
      const ALLAS_SZOVEG = { be: SZIN.jo + '🧩 bekapcsolva' + SZIN.vege, ki: SZIN.halvany + 'kikapcsolva' + SZIN.vege,
        ujabb: SZIN.nem + '⚠ a kártyán újabb kód van — nálad a korábbi fut (az új: nezet be <kártya>)' + SZIN.vege };
      const kartyaNeve = async (r) => {
        const { allapot } = await kepetKeszit();
        return feloldas(r, [...allapot.entitasok.values()].filter((e) => e.tipus === NEZET_TIPUS).map((e) => e.azonosito));
      };
      // ⭐⭐ D137 ②: egy kártya (ebben a koinoban) vagy egy modul (a könyvtárban) — a rövid nevével is; előbb a kártya
      const kartyaVagyModul = async (r) => {
        try { return { kartya: await kartyaNeve(r) }; } catch (h) {
          const modulok = Object.keys((await nezetKonyvtar().olvas()).modulok);
          try { return { modul: feloldas(r, modulok) }; } catch { throw h; }
        }
      };
      const forrasSzovege = (m) => (m.forras.fajta === 'fajl' ? 'saját fájl' : 'kártyáról' + (m.itteni ? ' (ebben a koinoban)' : ' (másik koinoban)'));
      // ⭐⭐ D137 ③: mit kérdez a nézet — a nyilatkozata szerint (mást nem kérdezhet)
      const kerdesekKiirasa = (ny) => {
        kiir('  Mit kérdez (a nyilatkozata szerint — mást nem kérdezhet; a nézet-felület ' + ny.felulet + '. változata):'
          + (ny.kerdesek.length ? '' : ' semmit.'));
        for (const k of ny.kerdesek) kiir('    · ' + NEZET_KERDES_SZOVEGE[k] + SZIN.halvany + ' (' + k + ')' + SZIN.vege);
      };
      // a cím a fájl után — ha nem `pont=`/`leiras=` (a cím nélkül a nyilatkozat neve)
      const cimErv = (x) => (typeof x === 'string' && !/^(pont|leiras)=/.test(x) ? x : null);
      if (mit === 'leiras') {
        process.stdout.write((await nezetLeirasa()).szoveg);
        break;
      }
      if (mit === 'uj') {
        const fajl = ervek[1];
        const cim = cimErv(ervek[2]);
        if (!fajl) throw new Error('Melyik fájl? node koino.js nezet uj <fájl.html> ["<cím>"] [pont=N] [leiras=…]');
        const pontErv = ervek.find((x) => /^pont=\d+$/.test(x));
        const leirasErv = ervek.find((x) => x.startsWith('leiras='));
        const n = await nezetFeltoltese({ cim, leiras: leirasErv ? leirasErv.slice(7) : null,
          pont: pontErv ? Number(pontErv.slice(5)) : KEZDO_PONT, nev: basename(fajl), bajtok: new Uint8Array(await readFile(fajl)) });
        kiir('A nézet feltöltve: „' + n.cim + '” — egy nézet-kártyával (' + rovidAzonosito(n.kartya) + ', ' + n.pont + ' tudatpontod rajta).');
        kiir('  A kódja: ' + n.kod.nev + ' — ' + (n.kod.bajt / 1024).toFixed(1) + ' KB (' + n.kod.lenyomat + ')');
        kerdesekKiirasa(n.nyilatkozat);
        kiir(SZIN.halvany + '  A kártya a pakliban van; a többiek a cserével kapják. Bekapcsolni (ezen a készüléken): nezet be '
          + n.kartya.slice(0, 8) + SZIN.vege);
        break;
      }
      if (mit === 'kod') {
        if (!ervek[1]) throw new Error('Melyik nézet kódja? node koino.js nezet kod <kártya>');
        const { n, szoveg } = await nezetKodSzovege(await kartyaNeve(ervek[1]));
        kiir(SZIN.vastag + '🧩 „' + n.cim + '” — a kódja: ' + n.kod.nev + SZIN.vege + SZIN.halvany + ' (' + n.kod.lenyomat + ')' + SZIN.vege);
        process.stdout.write(szoveg.endsWith('\n') ? szoveg : szoveg + '\n');
        break;
      }
      if (mit === 'ki') {
        if (!ervek[1]) throw new Error('Melyik nézetet kapcsoljam ki? node koino.js nezet ki <kártya|modul>');
        let cel;
        try { cel = await kartyaVagyModul(ervek[1]); } catch { cel = { kartya: ervek[1] }; }   // már nincs a képben — a teljes nevével is
        const k = await nezetKikapcsolasaKeszuleken(cel);
        kiir('A nézet kikapcsolva ebben a koinoban ezen a készüléken (' + rovidAzonosito(cel.modul ?? cel.kartya) + ')'
          + (k.modulok.length ? '' : SZIN.halvany + ' — nem volt bekapcsolva' + SZIN.vege) + '. A könyvtáradban marad (törlés: nezet torol <modul>).');
        break;
      }
      if (mit === 'sajat') {
        const fajl = ervek[1];
        if (!fajl) throw new Error('Melyik fájl? node koino.js nezet sajat <fájl.html> ["<cím>"] (a nézet-felület: nezet leiras)');
        const m = await sajatNezetFelvetele({ cim: cimErv(ervek[2]), nev: basename(fajl), bajtok: new Uint8Array(await readFile(fajl)) });
        kiir(SZIN.jo + '✓ A saját nézet a könyvtáradban: „' + m.cim + '” (' + rovidAzonosito(m.modul) + ', ' + (m.bajt / 1024).toFixed(1)
          + ' KB) — és bekapcsolva ebben a koinoban.' + SZIN.vege);
        kiir('  Senki nem nézte át (a programmal együtt sem).');
        kerdesekKiirasa(m.nyilatkozat);
        kiir('  Mit nem: ' + NEZET_KIMONDAS.nemLatja + '.');
        kiir('  ' + SZIN.nem + '⚠ ' + NEZET_KIMONDAS.hamisRajz + SZIN.vege);
        kiir(SZIN.halvany + '  A lapon: a fő menü „🧩 Nézetek…”. Más koinoban: nezet be ' + m.modul.slice(0, 8) + ' igen' + SZIN.vege);
        break;
      }
      if (mit === 'torol') {
        if (!ervek[1]) throw new Error('Melyik nézetet töröljem a könyvtárból? node koino.js nezet torol <modul>');
        const modul = feloldas(ervek[1], Object.keys((await nezetKonyvtar().olvas()).modulok));
        await modulTorleseKeszuleken(modul);
        kiir('A nézet törölve a könyvtáradból (' + rovidAzonosito(modul) + ') — minden koinoban kikapcsolt.');
        break;
      }
      if (mit === 'be') {
        if (!ervek[1]) throw new Error('Melyik nézetet kapcsoljam be? node koino.js nezet be <kártya|modul> [igen]');
        const cel = await kartyaVagyModul(ervek[1]);
        if (cel.modul) {
          // ⭐⭐ D137 ②: egy könyvtárban élő modul — ebben a koinoban (a koino közös képét fogja látni)
          const m = await modulKepe(cel.modul);
          kiir(SZIN.vastag + '🧩 „' + m.cim + '”' + SZIN.vege + ' — a könyvtáradból (' + rovidAzonosito(m.modul) + ', ' + forrasSzovege(m) + ')');
          kiir('  Ebben a koinoban ezt kérdezi:');
          kerdesekKiirasa(m.nyilatkozat);
          kiir('  Mit nem: ' + NEZET_KIMONDAS.nemLatja + '.');
          kiir('  ' + SZIN.nem + '⚠ ' + NEZET_KIMONDAS.hamisRajz + SZIN.vege);
          kiir('  Most: ' + (m.be ? ALLAS_SZOVEG.be : ALLAS_SZOVEG.ki) + ' ebben a koinoban');
          if (ervek[2] === 'igen') {
            await modulBekapcsolasaKeszuleken(m.modul);
            kiir(SZIN.jo + '✓ Bekapcsolva ebben a koinoban ezen a készüléken. A lapon: a fő menü „🧩 Nézetek…”.' + SZIN.vege);
          } else if (!m.be) {
            kiir(SZIN.halvany + 'A bekapcsolás: nezet be ' + ervek[1] + ' igen' + SZIN.vege);
          }
          break;
        }
        const n = await nezetKartyaja(cel.kartya);
        kiir(SZIN.vastag + '🧩 „' + n.cim + '”' + SZIN.vege + ' — feltöltött nézet (' + rovidAzonosito(n.azonosito) + ')');
        kiir('  Feltette: ' + rovidAzonosito(n.szerzo) + ' · ' + n.pont + ' tudatpont rajta (' + n.hozzajarulok + ' e-embertől)');
        kiir('  A kódja: ' + (n.kod ? n.kod.nev + (n.kod.bajt != null ? ' — ' + (n.kod.bajt / 1024).toFixed(1) + ' KB' : '') + ' (' + n.kod.lenyomat + ')'
          + (n.megvan ? '' : SZIN.nem + ' — még nincs meg ezen a készüléken' + SZIN.vege) : SZIN.nem + 'nincs (a szövegében nincs csatolt fájl)' + SZIN.vege));
        // ⭐⭐ D137 ③: a kérdései a kód nyilatkozatából (ha a kód megvan) — egy hibás nyilatkozatú kód nem kapcsolható be
        if (n.nyilatkozat) kerdesekKiirasa(n.nyilatkozat);
        else if (n.nyilatkozatHiba) kiir('  ' + SZIN.nem + '⛔ ' + n.nyilatkozatHiba + SZIN.vege);
        else kiir('  Mit kérdez: a kód nyilatkozata mondja meg — a kóddal jön.');
        kiir('  Mit nem: ' + NEZET_KIMONDAS.nemLatja + '.');
        kiir('  ' + SZIN.nem + '⚠ ' + NEZET_KIMONDAS.hamisRajz + SZIN.vege);
        kiir('  Most: ' + ALLAS_SZOVEG[n.allas]);
        if (ervek[2] === 'igen') {
          await nezetBekapcsolasaKeszuleken(n.azonosito, n.kod?.lenyomat ?? null);
          kiir(SZIN.jo + '✓ A kód a könyvtáradba került, és bekapcsolva ebben a koinoban ezen a készüléken — ha a kártya kódja később '
            + 'változik, nálad ez fut tovább (a lap szól, ha újabb van). A lapon: a fő menü „🧩 Nézetek…”.' + SZIN.vege);
        } else if (n.allas !== 'be') {
          kiir(SZIN.halvany + 'A bekapcsolás: nezet be ' + ervek[1] + ' igen' + SZIN.vege);
        }
        break;
      }
      if (mit === 'alap') {
        // ⭐⭐ D135 (3.): az alapértelmezett nézet — egy beépített neve. ⭐ D137 5.: egy kártya (a rövid nevével is) megnevezve elutasítva.
        if (ervek[1]) {
          let nezet = ervek[1];
          if (!BEEPITETT_NEZETEK.some((n) => n.azonosito === nezet)) {
            const cel = await kartyaVagyModul(nezet);   // egy kártya vagy egy modul — a beállítás megnevezve elutasítja (D137 5.)
            nezet = cel.kartya ?? cel.modul;
          }
          const { alap } = await alapNezetBeallitasaKeszuleken(nezet);
          kiir(SZIN.jo + '✓ Az alapértelmezett nézet ebben a koinoban ezen a készüléken: ' + alap + SZIN.vege
            + SZIN.halvany + ' — a lap ezzel nyílik meg (induláskor és ha ebbe a koinoba lépsz).' + SZIN.vege);
          break;
        }
        const { alap } = await nezetekKepe();
        kiir('Az alapértelmezett nézet ebben a koinoban ezen a készüléken: ' + SZIN.vastag + alap + SZIN.vege);
        kiir(SZIN.halvany + '  Más: nezet alap <' + BEEPITETT_NEZETEK.filter((n) => n.kesz).map((n) => n.azonosito).join('|')
          + '> (csak a programmal jöttek közül — egy kártyáról jött nézet nem lehet alapértelmezett)' + SZIN.vege);
        break;
      }
      if (mit) {
        throw new Error('Ismeretlen: nezet ' + mit + ' — nezet · nezet uj <fájl> ["<cím>"] [pont=N] · nezet kod <kártya> · nezet be|ki <kártya|modul>'
          + ' · nezet sajat <fájl> ["<cím>"] · nezet torol <modul> · nezet alap [név] · nezet leiras');
      }
      const { alap, konyvtar, kartyak: lista } = await nezetekKepe();
      // ⭐⭐ D135 (1.): a programmal jöttek is — egyenrangúan, honnan jött kimondva
      kiir(SZIN.vastag + 'A NÉZETEK' + SZIN.vege + SZIN.halvany + '  (az alapértelmezett ebben a koinoban: ' + alap + ' — nezet alap <név>)' + SZIN.vege);
      kiir(SZIN.halvany + '  a programmal jöttek:' + SZIN.vege);
      for (const n of BEEPITETT_NEZETEK) {
        kiir('  ' + n.ikon + ' ' + n.azonosito + '  „' + n.cim + '”' + (n.kesz ? '' : SZIN.halvany + ' — készül' + SZIN.vege)
          + (n.azonosito === alap ? SZIN.jo + ' · alapértelmezett' + SZIN.vege : ''));
      }
      // ⭐⭐ D137 ②: a könyvtárad — a készüléken, bármelyik koinoban bekapcsolható
      kiir(SZIN.halvany + '  a könyvtáradban (a készüléken — bármelyik koinoban bekapcsolható; olvasnak, nem írnak):' + SZIN.vege);
      if (!konyvtar.length) kiir(SZIN.halvany + '  (üres — egy kártyáról: nezet be <kártya> igen · a sajátod: nezet sajat <fájl.html> · hogyan: nezet leiras)'
        + SZIN.vege);
      for (const m of konyvtar) {
        kiir('  📦 ' + m.modul.slice(0, 8) + '  „' + m.cim + '” · ' + forrasSzovege(m) + ' · ' + (m.bajt / 1024).toFixed(1) + ' KB · '
          + (m.be ? ALLAS_SZOVEG.be + ' itt' : SZIN.halvany + 'itt kikapcsolva' + SZIN.vege)
          + (m.koinokban > (m.be ? 1 : 0) ? SZIN.halvany + ' (' + m.koinokban + ' koinoban bekapcsolva)' + SZIN.vege : ''));
      }
      kiir(SZIN.halvany + '  kártyáról (a koino polca — a közösség feltöltött nézetei, pont szerint):' + SZIN.vege);
      if (!lista.length) kiir(SZIN.halvany + '  (még nincs — feltölteni: nezet uj <fájl.html> "<cím>" [pont=N])' + SZIN.vege);
      for (const n of lista) {
        kiir('  🧩 ' + n.azonosito.slice(0, 8) + '  „' + n.cim + '” · ' + n.pont + ' pont · ' + (n.kod ? n.kod.nev
          + (n.megvan ? '' : ' (a kód még nincs meg)') : 'nincs kódja') + ' · ' + ALLAS_SZOVEG[n.allas]);
      }
      if (lista.length) kiir(SZIN.halvany + '  A kód: nezet kod <kártya> · bekapcsolás: nezet be <kártya> · a lapon: „🧩 Nézetek…”' + SZIN.vege);
      break;
    }

    // ===== ⭐⭐ D125 (D123 PR5): A TELEPÍTÉS A KÁRTYÁRÓL — a kézi út (a lap ugyanezt hívja: `/api/telepites`) =====
    //   telepit                    — a futó program, a visszaút (megvan-e a régi), az utolsó telepítés feljegyzése
    //   telepit <kártya>           — az ELŐNÉZET (semmit nem ír): ki tette fel, a pont, rétegenként mi változik, a mag koinonként
    //   telepit <kártya> kiir      — csak a kiírás a régi mellé (`<mappa>-uj`), ellenőrizve — csere nélkül
    //   telepit <kártya> igen      — a kiírás ÉS a csere (a futó program leáll, a régi a `-regi`-be, az új indul — TK1, TK5)
    //   telepit vissza             — vissza az előző programra (a `-regi`)
    case 'telepit': {
      const mit = ervek[0] ?? '';
      // ⭐⭐ D132 (④c — KV6 (A)): a gyors próbák a fejlesztési másolatban
      if (mit === 'proba') {
        kiir(SZIN.halvany + 'A gyors próbák a fejlesztési másolatban (node meres/mind.js gyors)…' + SZIN.vege);
        const p = await gyorsProbaInditasa({ megvar: true });
        kiir((p.allapot === 'zold' ? SZIN.jo + '✓ ' : SZIN.nem + '⚠ ') + p.sikeres + '/' + p.osszes + ' próba zöld' + SZIN.vege
          + SZIN.halvany + ' (a kimenet: ' + join(alapHely(), 'proba-valogatas.log') + ')' + SZIN.vege);
        for (const b of p.bukottak) kiir(SZIN.nem + '  ✗ ' + b + SZIN.vege);
        break;
      }
      // ⭐⭐ D132 (④c — KV6 (A)): a kipróbálás — az előnézet, és az „igen”-nel a csere (a gyors próbák a mag változásakor alapból)
      if (mit === 'kiprobal') {
        const k = await kiprobalasElonezete();
        if (!k.van) { kiir('Nincs fejlesztési másolat — előbb: telepit masolat'); break; }
        const e = k.elonezet;
        kiir(SZIN.vastag + 'A KIPRÓBÁLÁS' + SZIN.vege + SZIN.halvany + '  (a fejlesztési másolat: ' + k.hova + ')' + SZIN.vege);
        if (e.ugyanaz) { kiir('  A fejlesztési másolat ugyanaz, mint a futó program — nincs mit kipróbálni.'); break; }
        kiir('  a mag: ' + (e.mag.hiba ? SZIN.nem + '⚠ nem olvasható: ' + e.mag.hiba + SZIN.vege
          : e.mag.egyezik ? 'ugyanaz' : SZIN.nem + '⚠ MÁS — ez új számítás: megosztani csak új koino-verzióként lehet' + SZIN.vege)
          + ' · változik: a mag ' + e.retegek.mag.length + ', a felület ' + e.retegek.felulet.length + ', a többi ' + e.retegek.tobbi.length
          + ' fájl (' + e.retegek.ugyanaz + ' változatlan)');
        if (!e.hely.lehet) { kiir(SZIN.nem + '  ⚠ a csere ezen a készüléken nem megy: ' + e.hely.ok + SZIN.vege); break; }
        if (ervek[1] !== 'igen') {
          kiir(SZIN.halvany + '  Kipróbálás: telepit kiprobal igen  (a gyors próbák: ' + (e.mag.egyezik ? 'alapból kimaradnak — proba=be'
            : 'alapból futnak — proba=ki') + ')' + SZIN.vege);
          break;
        }
        const probaKell = ervek.includes('proba=be') || (!e.mag.egyezik && !ervek.includes('proba=ki'));
        if (probaKell) {
          kiir(SZIN.halvany + '  a gyors próbák a másolatban…' + SZIN.vege);
          const p = await gyorsProbaInditasa({ megvar: true });
          kiir('  ' + (p.allapot === 'zold' ? SZIN.jo + '✓ ' : SZIN.nem + '⚠ ') + p.sikeres + '/' + p.osszes + ' próba zöld' + SZIN.vege);
          for (const b of p.bukottak) kiir(SZIN.nem + '    ✗ ' + b + SZIN.vege);
        }
        const c = await kiprobalas({ mindenkepp: ervek.includes('mindenkepp') });
        kiir(SZIN.jo + 'A csere elindult' + SZIN.vege + ' — ' + c.mondat);
        kiir(SZIN.halvany + '  Az eredeti megmarad (↩ vissza: telepit vissza); a változat forrása: ' + k.hova + SZIN.vege);
        break;
      }
      // ⭐⭐ D132 (④a — KV6 (A)): a fejlesztési másolat
      if (mit === 'masolat') {
        const m = await fejlesztesiMasolatKeszitese({ uj: ervek.includes('uj') });
        if (!m.keszult) {
          kiir('A fejlesztési másolat már megvan: ' + m.hova + SZIN.halvany + ' (nem írom felül — új másolat: telepit masolat uj;'
            + ' ⚠ a benne lévő változtatások elvesznek)' + SZIN.vege);
        } else {
          kiir(SZIN.jo + '✓ A fejlesztési másolat elkészült: ' + m.hova + SZIN.vege + SZIN.halvany + ' (' + m.fajl + ' fájl)' + SZIN.vege);
        }
        kiir(SZIN.vastag + 'Az AI-nak:' + SZIN.vege);
        kiir('  ' + m.mondat);
        break;
      }
      if (!mit) {
        const a = await telepitesAllapota();
        kiir(SZIN.vastag + 'A PROGRAM ezen a készüléken' + SZIN.vege + SZIN.halvany + '  (' + a.hely.mappa + ')' + SZIN.vege);
        kiir('  a kódja: ' + a.sajat.lenyomat + ' · a magja: ' + a.mag.lenyomat);
        kiir('  ' + (a.regiVan ? '↩ az előző program megvan (' + a.hely.regi + ') — vissza: telepit vissza'
          : SZIN.halvany + 'előző program nincs (a visszaút a következő csere után lesz)' + SZIN.vege));
        if (a.utolso) kiir(SZIN.halvany + '  az utolsó telepítés: ' + a.utolso.mondat + SZIN.vege);
        if (!a.hely.lehet) kiir(SZIN.nem + '  ⚠ a csere ezen a készüléken nem megy: ' + a.hely.ok + SZIN.vege);
        kiir(SZIN.halvany + '  Egy koino-verzió kártyáról: telepit <kártya> (előnézet) · telepit <kártya> igen (telepítés)' + SZIN.vege);
        break;
      }
      if (mit === 'vissza') {
        const c = await programCsereje({ vissza: true });
        kiir(c.mondat);
        break;
      }
      const { allapot } = await kepetKeszit();
      const kartya = feloldas(mit, [...allapot.entitasok.values()].filter((e) => e.koinoVerzio).map((e) => e.azonosito));
      const el = await telepitesElonezete(kartya);
      telepitesElonezetKiirasa(el);
      if (ervek[1] === 'kiir' || ervek[1] === 'igen') {
        if (el.ugyanaz) { kiir(SZIN.jo + '✓ Ez a program már fut ezen a készüléken — nincs mit telepíteni.' + SZIN.vege); break; }
        // ⭐⭐ D132 (④d — KV7 (A)): egy programfrissítés más maggal nem települ (az új számítás csak koino-verzió lehet)
        if (el.frissitesMasMag) {
          throw new Error('Ez a programfrissítés-kártya MÁS magú kódot hoz, mint ennek a koinonak a magja — nem telepítem (az új'
            + ' számítás csak koino-verzióként osztható meg).');
        }
        const k = await kartyaKodjanakKiirasa(kartya);
        kiir(SZIN.jo + '✓ A kártya kódja kiírva: ' + k.hova + ' (' + k.fajl + ' fájl, ' + (k.bajt / 1024).toFixed(1)
          + ' KB — mind a lenyomata szerint, és a mappa a kártya kódját nevezi meg)' + SZIN.vege);
        if (ervek[1] === 'igen') {
          const c = await programCsereje({ kod: k.kod, kartya });
          kiir(c.mondat);
        } else {
          kiir(SZIN.halvany + '  A csere: telepit ' + mit + ' igen' + SZIN.vege);
        }
      } else if (!el.ugyanaz) {
        kiir(SZIN.halvany + 'A telepítés: telepit ' + mit + ' igen' + SZIN.vege);
      }
      break;
    }

    case 'bekapcsolodas': {
      // ⭐ D118 (④b, ⑥): a parancs és a felület (`/api/bekapcsolodas`) ugyanazt hívja (`bekapcsolodasVegrehajtasa`).
      const elhagyErv = ervek.find((x) => x.startsWith('elhagy='));
      const elhagy = elhagyErv ? elhagyErv.slice(7).split(',').map((x) => x.trim()).filter(Boolean) : [];
      const fajl = ervek.slice(1).find((x) => !x.startsWith('elhagy=')) ?? null;
      const k = await bekapcsolodasVegrehajtasa(ervek[0], elhagy, fajl);
      kiir('Bekapcsolódtál a gyermekébe (' + rovidAzonosito(k.K) + ' — „' + (k.ksz.adat?.nev ?? '?') + '”) — ebben a koinoban is'
        + ' megmaradsz, a teljes súlyoddal: a kettő párhuzamos.');
      kiir('  a lánc-pontod: ' + (k.c ? 'a ' + k.c.sorszam + '. eseményed (a gyermek születése előtti utolsó)'
        : 'nincs (a gyermek születése után léptél a szülőbe — a gyermekbeli láncod elölről indul)') + ' · a hozott pontjaid: ' + k.hozottOsszeg
        + ' (' + k.hozott.length + ' entitáson' + (k.elhagy.length ? ', elhagyva ' + k.elhagy.length : '') + ')'
        + (k.ujraRendezes.length ? ' — a mostaniak (D132: ' + k.ujraRendezes.length + ' entitáson a gyermek születése óta változott)' : '')
        + ' · a gyermekbe vitt múlt: ' + k.be.uj + ' új esemény');
      if (fajl) kiir(SZIN.halvany + '  A gyermekbe vitt események fájlban is: ' + fajl + ' (a másik készüléken: behoz <fájl>)' + SZIN.vege);
      // ⭐⭐ D132 (KV8 (A)): ha a gyermek olyan profil-mezőt kér, amit a szülő nem, a tagsághoz egy gyermekbeli tag tanúsítása kell
      if (k.hianyzoMezok.length) {
        kiir(SZIN.nem + '⚠️ A gyermek profilt kér (' + k.hianyzoMezok.join(', ') + '), amit a szülő nem — a tagságodhoz egy gyermekbeli'
          + ' tagnak tanúsítania kell.' + SZIN.vege);
        kiir(SZIN.halvany + '  Add meg ott a profilodat (KOINO_AZONOSITO=<a gyermek beceneve> node koino.js profil '
          + k.hianyzoMezok.map((m) => m + '=…').join(' ') + '), és kérj egy gyermekbeli tagtól meghívót: ha beilleszted (csatlakoz'
          + ' <meghívó>), a meghívás a bekapcsolódásodra szól, és tanúsítja a profilodat.' + SZIN.vege);
      }
      break;
    }

    case 'csatlakoz': {
      const cel = ervek[0];
      // ⭐⭐ D121 (②): MEGHÍVÓVAL — a csatlakozás, a meghívó társnak, a belépés; és az ellenőrző kód (ezt mondd be a meghívódnak).
      if (meghivoE(cel)) {
        const becenevM = ervek.find((x) => typeof x === 'string' && x.startsWith('becenev='))?.slice(8) || KOINO_BECENEV;
        // ⭐⭐ D132 (①c (A)): ha a szülő tagja vagyok, a parancs a bekapcsolódást választja (kimondja; a lap előbb megkérdezi)
        let e = await meghivoElfogadasa(cel, { becenev: becenevM, felulir: ervek.includes('felulir'), bekapcsolodas: true,
          ugyanaz: ervek.includes('en-voltam') });
        // ⭐ (2026-12-10): ezen a készüléken ebben a koinoban már van e-ember — tag: nem használtuk fel; még vár: a kérdés (a
        // terminálban megkérdezzük — a telepítő sor ablaka ilyen —, különben kimondjuk, hogyan válaszolhat)
        if (e.marTag) { kiir(SZIN.nem + '⚠ ' + marTagSzovege(e) + SZIN.vege); break; }
        if (e.kerdes === 'ugyanaz') {
          kiir(SZIN.vastag + '⚠ ' + ugyanazKerdesSzovege(e) + SZIN.vege);
          let igen = false;
          if (process.stdin.isTTY) {
            const rl = (await import('node:readline/promises')).createInterface({ input: process.stdin, output: process.stdout });
            try { igen = ['i', 'igen'].includes((await rl.question('  Te voltál? (i/n) ')).trim().toLowerCase()); }
            finally { rl.close(); }
          }
          if (!igen) {
            kiir(SZIN.halvany + (process.stdin.isTTY ? 'Rendben — semmit nem írtam felül.'
              : 'Semmit nem írtam felül. Ha te voltál: csatlakoz <a meghívó> en-voltam — vagy a lapon („🔗 Csatlakozás egy koinohoz…”).')
              + SZIN.vege);
            break;
          }
          e = await meghivoElfogadasa(cel, { becenev: becenevM, felulir: ervek.includes('felulir'), bekapcsolodas: true, ugyanaz: true });
        }
        kiir('Csatlakoztál — a meghívó neked szól: „' + e.meghivottNev + '” (a koino: ' + rovidAzonosito(e.koino)
          + ', a becenév: „' + becenevM + '”)');
        if (e.bekapcsolodas) {
          kiir(SZIN.vastag + 'Ez a koino a(z) „' + (e.bekapcsolodas.szuloNev ?? rovidAzonosito(e.bekapcsolodas.szulo)) + '” gyermeke, aminek'
            + ' tagja vagy — belépés helyett ' + (e.bekapcsolodas.halasztva
              ? 'bekapcsolódsz: a gyermek születése még nincs meg ezen a készüléken — az első csere hozza, utána az őrjárat magától'
                + ' bekapcsolódik (addig belépés sem íródik).'
              : 'bekapcsolódtál (a szülőbeli múltad és a pontjaid jönnek: ' + e.bekapcsolodas.hozottOsszeg + ' pont).') + SZIN.vege);
          if ((e.bekapcsolodas.hianyzoMezok ?? []).length) {
            kiir(SZIN.halvany + '  A gyermek profilt kér (' + e.bekapcsolodas.hianyzoMezok.join(', ') + '), amit a szülő nem — add meg'
              + ' ott (profil …): a meghívód a bekapcsolódásodra szól, és tanúsítja.' + SZIN.vege);
          }
          if (!e.bekapcsolodas.halasztva && !(e.bekapcsolodas.hianyzoMezok ?? []).length) {
            kiir(SZIN.halvany + 'A gyermekben a bekapcsolódásoddal már tag vagy — a meghívóra nincs szükség.' + SZIN.vege);
          }
          break;
        }
        kiir(SZIN.halvany + (e.tarsak.length ? 'A meghívód készülékét társnak vettem (' + e.tarsak.map((c) => c.hoszt + ':' + c.port
          + (c.sajat ? ' — ez a gép saját címe' : '')).join(', ') + ').' : 'A meghívóban nem volt elérhető cím.') + ' ' + (e.ujBelepes ? 'Beléptél' : 'A belépésed már megvolt')
          + ' — a horgonyod: ' + rovidAzonosito(e.horgony) + SZIN.vege);
        kiir(SZIN.vastag + 'A meghívód gépe a következő cserénél magától meghív' + SZIN.vege + ' (ehhez az ő gépén is futnia kell'
          + ' a koinonak) — utána tag vagy.');
        kiir(SZIN.halvany + 'Az őrjárat (orjarat) cseréli a meghívóddal; a telefonon a „koino” parancs indítja.' + SZIN.vege);
        break;
      }
      // ⭐ D119 (⑥): `becenev=<b>` — a lap alakja: a mostani becenév marad a mostani koinoé, az új koino a megadott becenevet
      // kapja (a mostani koino kártyáiról ismert gyermek így a kártyából nyílik meg, és a család őrjárata felveszi).
      const becenevErv = ervek.find((x) => typeof x === 'string' && x.startsWith('becenev='))?.slice(8) || null;
      const felulir = ervek.includes('felulir');
      const becenev = becenevErv ?? KOINO_BECENEV;
      if (!azonositoAlaku(cel)) {
        throw new Error('Melyik koinohoz? node koino.js csatlakoz <a koino neve — 43 jel> [becenev=<b>] [felulir]');
      }
      if (azonositoAlaku(becenev)) throw new Error('A becenév maga egy koino neve — csatlakozni más becenévvel lehet.');
      if (!becenevErv && azonositoAlaku(KOINO) && KOINO !== cel && !felulir) {
        throw new Error('A „' + KOINO_BECENEV + '” becenév már egy másik koinoé (' + rovidAzonosito(KOINO) + ') — ha mégis:'
          + ' csatlakoz <név> felulir (vagy más becenév: csatlakoz <név> becenev=<b>)');
      }
      // ⭐ D119 (⑥): a lap („Csatlakozás egy koinohoz…”) ugyanezt hívja — a kártyáról ismert gyermek születése is a tárába kerül.
      const cs = await koinoCsatlakozas(cel, { becenev, felulir });
      kiir('Csatlakoztál: a „' + becenev + '” becenév mostantól ennek a koinonak a neve ezen a készüléken: '
        + rovidAzonosito(cel) + (cs.nev ? ' („' + cs.nev + '”)' : ''));
      if (cs.kartyarol) {
        kiir(SZIN.halvany + 'A születése a koino-verzió kártyájáról megvan — a családod őrjárata a következő körében felveszi'
          + ' (külön őrjárat nem kell).' + SZIN.vege);
      } else {
        kiir(SZIN.halvany + 'A koino születését és a többit a következő csere hozza (tars <cím> [port] · csere), vagy egy'
          + ' fájl (behoz <fájl>). Utána: belep — és add meg a horgonyodat annak, aki meghív.' + SZIN.vege);
      }
      break;
    }

    // ===== ⭐⭐ D121: A MEGHÍVÓ SZÖVEGE és A BELÉPŐK (a lap „➕ Meghívás…” és „👋 Belépők” ablaka ugyanezt hívja) =====
    // ⭐⭐ D122: `meghivo "<a meghívott teljes neve>" kijelentem` — a meghívó kiállítása (a nyilatkozattal: a meghívott valódi
    // személy, és tudomásom szerint még nem csatlakozott ehhez a koinohoz); `meghivo visszavon <azonosító>`
    case 'meghivo': {
      if (ervek[0] === 'visszavon') {
        if (!ervek[1]) throw new Error('Melyiket? node koino.js meghivo visszavon <azonosító> (a lista: meghivok)');
        kiir((await meghivoVisszavonasa(ervek[1])) ? 'A meghívót visszavontad — többé nem használható.'
          : 'Nincs ilyen aktív meghívó (' + ervek[1] + ') — a lista: meghivok');
        break;
      }
      const kijelentem = ervek.includes('kijelentem');
      const nev = ervek.filter((x) => x !== 'kijelentem').join(' ').trim();
      if (!nev || !kijelentem) {
        throw new Error('Kinek, és a nyilatkozatoddal? node koino.js meghivo "<a meghívott teljes neve>" kijelentem\n'
          + '  (a „kijelentem”: a meghívott valódi személy, és tudomásod szerint még nem csatlakozott ehhez a koinohoz)');
      }
      const m = await meghivoKiadasa({ nev, nyilatkozat: true });
      kiir('A meghívó elkészült ide (' + rovidAzonosito(KOINO) + '): ' + nev + ' — egy hónapig érvényes, egyszer használható.');
      kiir('Küldd el neki az egyik sort — ha nála már fut a koino, a lapon is beilleszthető (mindkettőben ugyanaz a meghívó).');
      kiir();
      kiir(SZIN.vastag + '📱 Telefonon a Termuxba:' + SZIN.vege);
      kiir(m.szoveg);
      kiir();
      kiir(SZIN.vastag + '💻 Windowson a PowerShellbe vagy a parancssorba:' + SZIN.vege);
      kiir(m.windowsSzoveg);
      kiir();
      kiir(SZIN.halvany + 'A címeid benne: ' + (m.cimek.map((c) => c.hoszt + ':' + c.port).join(', ') || '(nincs)')
        + '. Amikor az első cserében bizonyítja, hogy nála a meghívó, a géped magától meghívja (meghivok — az állása).' + SZIN.vege);
      if (!m.orjarat.fut) kiir(SZIN.nem + '⚠️ Nem fut az őrjáratod — a meghívott csak akkor ér el, ha fut (orjarat).' + SZIN.vege);
      break;
    }

    case 'meghivok': {
      const lista = await kiadottMeghivok();
      if (!lista.length) { kiir('Még nem állítottál ki meghívót ebben a koinoban: meghivo "<név>" kijelentem'); break; }
      const FELIRAT = { aktiv: 'aktív', igazolt: 'igazolt — a belépése még nem jött meg', felhasznalt: 'felhasznált',
        visszavont: 'visszavont', lejart: 'lejárt' };
      kiir(SZIN.vastag + 'A MEGHÍVÓIM' + SZIN.vege);
      for (const x of lista) {
        kiir('  ' + x.azonosito + '  ' + x.nev + ' · ' + (FELIRAT[x.allapot] ?? x.allapot)
          + (x.felhasznalta ? ' → ' + (x.felhasznalta.nev ?? rovidAzonosito(x.felhasznalta.horgony)) : '')
          + (x.allapot === 'aktiv' ? ' · lejár: ' + new Date(x.lejar).toLocaleDateString('hu-HU') : '')
          // ⭐ M8 / B5 (a): a belépő jelentkezett a rekeszben
          + (x.allapot === 'aktiv' && x.rekesz ? ' · jelentkezett (' + new Date(x.rekesz.talalt).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })
            + ') — kopogok rá: ' + x.rekesz.kopogas + ' próbálkozás' : '')
          // ⭐ (2026-12-10): egy MÁSIK belépő is ezzel a (már nem élő) meghívóval próbálkozott — küldj neki sajátot
          + (x.masokProbaltak ? ' · ⚠ ' + x.masokProbaltak + ' másik belépő is ezzel próbálkozott — küldj neki SAJÁT meghívót' : ''));
      }
      break;
    }

    // ===================================
    // ⭐ A BELÉPŐ TÉR (5.6) — a koinok, amiket ez a készülék ismer
    // ===================================
    //
    // ⭐ A 4. SZABÁLY: a parancs a funkcióval EGYÜTT jön, nem utána. Kétszer is megtörtént
    // már (2026-09-10, 09-12), hogy egy megépült réteghez nem vezetett kézi út.

    // ===================================
    // ⭐ MELY FÁJLOK HIÁNYOZNAK? (5.7 / a szállítás első fele)
    // ===================================
    //
    // ⭐ A 4. SZABÁLY: a parancs a funkcióval EGYÜTT jön. És itt külön haszna is van —
    // *ez az egyetlen hely, ahol ma LÁTNI lehet, mi hiányzik a készülékről.*

    // ===== ⭐⭐⭐ A HIRDETŐTÁBLA KÉZI ÚTJA (2026-09-20, 4. szabály) =====
    //
    // ⛔ MIÉRT KELL KÉZI ÚT: *„minden automatikus cseréhez tartozzon kézi út"* — enélkül a
    // tábla egy doboz lenne, amibe nem látunk bele. ⭐ Így megnézhető, mi van a rekeszben,
    // és kiírható a cím akkor is, ha az őrjárat épp nem fut.
    case 'tabla': {
      const mit = (ervek[0] ?? 'allapot').toLowerCase();
      const kulcs = await tablaKulcsBiztositasa();
      const kotesTar = kotesTaram();
      const jegyzek = await kotesTar.olvas();

      kiir(SZIN.vastag + 'A HIRDETŐTÁBLA' + SZIN.vege + SZIN.halvany
        + '   (a rekeszem neve: ' + kulcs.alairoNyilvanos.slice(0, 12) + '… — ⛔ NEM az'
        + ' azonosságod)' + SZIN.vege);
      kiir(SZIN.halvany + '  ' + jegyzek.length + ' kötés a jegyzékben' + SZIN.vege);
      kiir();

      if (mit === 'kiir') {
        // A címet a hívó adja meg, vagy a saját friss jegyzékünkből vesszük.
        const hoszt = ervek[1];
        const port = parseInt(ervek[2], 10);
        let cim = hoszt && Number.isInteger(port) ? { hoszt, port } : null;
        if (!cim) {
          const frissek = await frissUdpCimek(udpCimTarolo());
          cim = frissek.length ? { hoszt: frissek[0].hoszt, port: frissek[0].port } : null;
        }
        if (!cim) {
          kiir(SZIN.nem + '⚠ Nincs mit kiírni: nem tudom a külső UDP-címemet.' + SZIN.vege);
          kiir(SZIN.halvany + '  Fúrj egyet (`pajzsfuro`), vagy add meg kézzel:'
            + ' tabla kiir <cím> <port>' + SZIN.vege);
          break;
        }
        kiir(SZIN.halvany + '  Kiírom: ' + cim.hoszt + ':' + cim.port + SZIN.vege);
        const e = await tablaraKiiras(kulcs, jegyzek, cim, (esemeny) => {
          if (esemeny.mi === 'KIIRVA') {
            kiir(SZIN.jo + '  ✓ ' + esemeny.tars + '… rekeszébe ('
              + esemeny.tarolta + ' tároló gép' + (esemeny.valtozatok > 1 ? ', ' + esemeny.valtozatok + ' változatban' : '') + ')'
              + SZIN.vege);
          }
          if (esemeny.mi === 'KIIRAS-BUKOTT') {
            kiir(SZIN.nem + '  ✗ ' + esemeny.tars + '…: ' + esemeny.ok + SZIN.vege);
          }
        });
        kiir();
        kiir(e.kiirt ? SZIN.jo + '⭐ ' + e.kiirt + ' rekeszbe kiírva' + SZIN.vege
          : SZIN.nem + '⚠ Egyetlen rekeszbe sem sikerült kiírni' + SZIN.vege);
        break;
      }

      if (mit === 'olvas') {
        if (!jegyzek.length) {
          kiir(SZIN.halvany + 'Nincs kötésem — nincs kinek a rekeszét megnézni.' + SZIN.vege);
          kiir(SZIN.halvany + 'A kötés a bulin születik: `orjarat`.' + SZIN.vege);
          break;
        }
        // ⭐ D124 ⑤: az átmenet alatt (több élő tábla-változat) azt is kimondjuk, melyik rekeszben találtuk
        const tobbValtozat = eloAlakok('tabla').length > 1;
        const talaltak = await tablarolOlvasas(kulcs, kotesLista(jegyzek, 5), (esemeny) => {
          if (esemeny.mi === 'MEGVAN-A-TABLAN') {
            kiir(SZIN.jo + '  ⭐ ' + esemeny.tars + '… → ' + esemeny.hoszt + ':'
              + esemeny.port + SZIN.vege + (tobbValtozat ? SZIN.halvany + ' (a tábla ' + esemeny.valtozat + '. rekeszében)'
                + SZIN.vege : ''));
          }
          if (esemeny.mi === 'NINCS-A-TABLAN') {
            kiir(SZIN.halvany + '  · ' + esemeny.tars + '… nincs a táblán (nem írt ki'
              + ' semmit, vagy már elévült — ' + esemeny.valasz + ' DHT-gép felelt)' + SZIN.vege);
          }
          if (esemeny.mi === 'TABLA-NEM-ELERHETO') {
            kiir(SZIN.nem + '  ✗ ' + esemeny.tars + '…: a tábla NEM ÉRHETŐ EL ('
              + esemeny.kerdes + ' kérdés, egyik DHT-gép sem felelt) — nem tudom, kint'
              + ' van-e' + SZIN.vege);
          }
          if (esemeny.mi === 'OLVASAS-BUKOTT') {
            kiir(SZIN.nem + '  ✗ ' + esemeny.tars + '…: az olvasás elbukott ('
              + esemeny.ok + ')' + SZIN.vege);
          }
          if (esemeny.mi === 'OLVASHATATLAN') {
            kiir(SZIN.nem + '  ✗ ' + esemeny.tars + '… bejegyzése nem bontható ki'
              + SZIN.vege);
          }
        });
        kiir();
        kiir(SZIN.halvany + talaltak.length + ' társ címe jött meg a tábláról' + SZIN.vege);
        break;
      }

      // ===== `tabla` (állapot) =====
      for (const k of kotesLista(jegyzek, 5)) {
        const kor = Math.round((Date.now() - (k.utoljara ?? 0)) / 1000);
        // ⭐ A kötés ÖSSZES ismert címe (D71 (ii)) — a legutóbbi elöl: terepen ebből látszik, hogy
        // a gép tudja-e, hogy a helyi és a nyilvános út ugyanaz a társ.
        const cimek = kotesCimei(k).map((c) => c.hoszt + ':' + c.port);
        kiir('  ' + k.alairo.slice(0, 12) + '…' + SZIN.halvany
          + '  ' + (cimek.length ? cimek.join(' · ') : '?')
          + ' · ' + k.talalkozasok + ' találkozás · ' + kor + ' mp-e hallottam'
          + SZIN.vege);
      }
      if (!jegyzek.length) {
        kiir(SZIN.halvany + '  (még nincs kötés — a bulin születik: `orjarat`)' + SZIN.vege);
      }
      kiir();
      kiir(SZIN.halvany + 'Kiírás:  node koino.js tabla kiir [cím] [port]' + SZIN.vege);
      kiir(SZIN.halvany + 'Olvasás: node koino.js tabla olvas' + SZIN.vege);
      break;
    }

    // ⭐⭐ D120: A TÖRZS-HATÁR — mi nem jön magától (a határ fölötti elemek), és a kérésük (a következő csere hozza el)
    case 'torzs': {
      const { allapot } = await kepetKeszit();
      if (!ervek[0]) {
        const t = await torzsKerhetoi();
        kiir(SZIN.vastag + 'KÉRHETŐ TÖRZS-ELEMEK' + SZIN.vege + SZIN.halvany + '  (a határ: ' + adatMennyiseg({ bajtKuldott: t.hatar })
          + ' — e fölött a nem vállalt elem csak kérésre jön; amire pontot tettem, az mindig teljesen)' + SZIN.vege);
        if (t.mindent) kiir(SZIN.halvany + '  a „mindent” készülék mindent hoz — nincs határ' + SZIN.vege);
        else if (!t.kerhetok.length) kiir(SZIN.halvany + '  nincs — amit látok, az a határ alatt van, vagy megvan' + SZIN.vege);
        for (const k of t.kerhetok) {
          const e = allapot.entitasok.get(k.entitas);
          kiir('  ' + rovidAzonosito(k.entitas) + '  ' + (e?.cim ?? '') + SZIN.halvany + '  · '
            + (k.kod ? 'a kód-csomag (' + k.fajlok + ' fájl, ' + k.hianyzik + ' hiányzik)' : 'fájl ' + k.elem.slice(0, 8) + '…') + ' · '
            + (Number.isSafeInteger(k.meret) ? adatMennyiseg({ bajtKuldott: k.meret }) : 'a mérete nem ismert') + SZIN.vege);
        }
        if (t.kertek.length) kiir(SZIN.halvany + '  kérve: ' + t.kertek.length + ' elem' + SZIN.vege);
        if (t.kerhetok.length) {
          kiir(SZIN.halvany + 'Kérés: node koino.js torzs <entitás> [<lenyomat>|kod] — a következő csere hozza el' + SZIN.vege);
        }
        break;
      }
      const entitas = feloldas(ervek[0], allapot.entitasok.keys());
      const r = await torzsElemKerese(entitas, ervek[1] ?? null);
      if (r.nincs) {
        kiir(SZIN.halvany + 'Ennek az entitásnak nincs kérhető (határ fölötti) eleme — ami kell, magától jön.' + SZIN.vege);
        break;
      }
      kiir(SZIN.jo + 'Kérve: ' + r.kulcsok.length + ' elem' + SZIN.vege + SZIN.halvany + ' (' + rovidAzonosito(entitas)
        + ') — a következő csere hozza el, határ nélkül' + (r.fuggo ? '; függő törzs-kérelem is indult' : '') + SZIN.vege);
      break;
    }

    case 'fajlok': {
      const { allapot, javaslatok } = await kepetKeszit();
      const blob = fajlBlobTarolo(KOINO);
      // ⭐ D120: a törzs-határ szerint — ami csak kérésre jön, az külön (a `torzs` parancs)
      const fajlMindent = (await kiszolgalasBeallitas()).mindent;
      const { hianyzok: nyersHianyzok, megvan, osszes, kerhetok: torzsKerhetok } = await fajlIgenyek(allapot,
        (l) => blob.van(l), { szerzo, javaslatok, szovegOlvas: szovegOlvasoKeszites(blob), kodOlvas: kodOlvasoKeszites(blob),
          ...(fajlMindent ? {} : await torzsHatarBeallitasa()) });
      const torzsNagyok = (torzsKerhetok ?? []).length;

      // ⭐ A RITKÁBBAT ELŐBB (Csaba döntése) — és a `birtokosok` szám innentől látszik is.
      const jegyzet = await fajlJegyzekTarolo(KOINO).olvas();
      const hianyzok = ritkasagSzerint(nyersHianyzok, jegyzet);

      kiir(SZIN.vastag + 'FÁJLOK' + SZIN.vege
        + '  (' + megvan + ' / ' + osszes + ' megvan)');

      if (!osszes) {
        kiir(SZIN.halvany + '  Ebben a koinoban még nincs kép vagy fájl.' + SZIN.vege);
        break;
      }
      if (torzsNagyok) {
        kiir(SZIN.halvany + '  ' + torzsNagyok + ' elem a törzs-határ fölött — kérésre jön: node koino.js torzs' + SZIN.vege);
      }
      if (!hianyzok.length) {
        kiir(SZIN.jo + '  Minden hivatkozott fájl megvan ezen a készüléken' + (torzsNagyok ? ' (a kérhetőkön kívül).' : '.') + SZIN.vege);
        break;
      }

      kiir();
      kiir(SZIN.nem + '  ' + hianyzok.length + ' fájl hiányzik:' + SZIN.vege);
      for (const h of hianyzok) {
        // ⭐ A TUDATPONT TÁROLÁSI VÁLLALÁS IS (D3): amire pontot tettem, az az ÉN dolgom.
        const jel = h.vallaltam ? SZIN.nem + '!' : SZIN.halvany + '·';
        const cimek = h.entitasok
          .map((a) => allapot.entitasok.get(a)?.cim ?? a.slice(0, 8))
          .join(', ');
        // ⭐ KITŐL LEHET KÉRNI? — amit a bulikon tanultunk (helyi feljegyzés, 3. szabály).
        // ⚠️ A NULLA NEM VÁD, hanem hiány: lehet, hogy csak még nem kérdeztünk rá senkitől.
        const hol = h.birtokosok > 0
          ? SZIN.jo + h.birtokosok + ' társnál megvan' + SZIN.vege
          : SZIN.halvany + 'még nem tudom, kinél van meg' + SZIN.vege;
        kiir('  ' + jel + SZIN.vege + ' ' + h.lenyomat.slice(0, 12) + '…'
          + SZIN.halvany + '  ' + cimek + SZIN.vege + '  — ' + hol);
      }
      kiir();
      kiir(SZIN.halvany
        + '  ! = tudatpontot tettél rá, tehát VÁLLALTAD a tárolását (D3)' + SZIN.vege);
      // ⚠️ A HIÁNY NEM HIBA (D19) — megmondjuk azt is, miért van, és mi lesz vele.
      //
      // ⛔ EZ A SZÖVEG 2026-09-15-IG HAZUDOTT: azt írta, hogy *„a bájtok szállítása még nem
      // épült meg"* — pedig 2026-09-13 óta megvan (felderítés → kérelem → átvitel →
      // randevú), és az őrjárat azóta magától is elhozza. *Ugyanaz a csapda, amit az
      // `Allaspont`-nál kimondtunk: ahol egy felirat mást mond, mint amit a kód tesz, ott
      // előbb-utóbb valaki a feliratot hiszi el.*
      kiir(SZIN.halvany
        + '  A bájtok a következő bulikon megérkeznek (a felderítés egy körrel előbb jár),'
        + SZIN.vege);
      kiir(SZIN.halvany
        + '  vagy magától: node koino.js orjarat.  Kézi út: a koino-adat/' + KOINO
        + '/fajlok/ mappa másolása.' + SZIN.vege);
      break;
    }

    case 'ter': {
      const { kartyak, koinok, csakAmitIsmerunk } = await terKartyai(alapHely(), {
        szerzo,
        rendezes: ervek[0] || undefined,
        irany: ervek[1] || undefined,
        kartyaGyermekek: await terKartyaGyermekei()   // ⭐ D119 (①b)
      });

      kiir(SZIN.vastag + 'A BELÉPŐ TÉR' + SZIN.vege + '  (' + koinok + ' koino)');

      // ⛔⛔ A HATÁR KIMONDVA (D19). A kereső-réteg nélkül ez nem a világ összes koinoja —
      // és a hallgatás itt teljességet ígérne, amit nem tudunk tartani.
      if (csakAmitIsmerunk) {
        kiir(SZIN.halvany
          + 'Csak amit EZ A KÉSZÜLÉK ismer — idegen koinok böngészéséhez kereső-réteg kell.'
          + SZIN.vege);
      }
      kiir();

      // ⭐⭐ D119 (⑥): koinonként, fut-e az őrjárata (CS5 (A)) — a lap ugyanezt mutatja.
      const orjaratok = await koinokOrjaratai(kartyak.map((k) => k.azonosito));
      for (const k of kartyak) {
        // ⚠️ A név hiányozhat: ha az eseményeket fájlból hoztam be, lehet, hogy a koino
        // gondolatait ismerem, a SZÜLETÉSÉT nem. Nem találunk ki nevet (D19).
        const nev = k.nev ?? SZIN.halvany + '(nem ismerem a születését)' + SZIN.vege;
        const jel = k.enTagVagyok ? SZIN.jo + '✔' : SZIN.halvany + '·';
        kiir('  ' + jel + SZIN.vege + ' ' + nev
          + SZIN.halvany + '   [' + k.azonosito + ']' + SZIN.vege);

        // ⭐⭐ HÁROM SZÁM, NEM EGY — a létszám SÚLYA a különbségükben van. Egy koino, ahol
        // 900-an beléptek, de csak 12-nek van visszavezethető meghívási lánca, ránézésre
        // más, mint ahol 900-ból 900.
        let sor = '      ' + k.tagok + ' tag';
        if (k.nemEllenorizhetok > 0) sor += ' · ' + k.nemEllenorizhetok + ' nem ellenőrizhető';
        sor += ' · ' + k.belepok + ' belépő · ' + k.esemenyek + ' esemény';
        kiir(SZIN.halvany + sor + SZIN.vege);

        if (k.letrehozva) {
          kiir(SZIN.halvany + '      létrehozva: ' + new Date(k.letrehozva).toLocaleString('hu-HU')
            + ' (a szerző órája)' + SZIN.vege);
        }
        if (!k.enTagVagyok) {
          kiir(SZIN.halvany + '      ' + k.miert + SZIN.vege);
        }
        const o = orjaratok.get(k.azonosito);
        if (o?.fut) {
          kiir(SZIN.halvany + '      ↻ az őrjárata fut (' + o.port + '-es port' + (o.csaladbol
            ? ', a családjáé — a következő körében felveszi' : '') + ')' + SZIN.vege);
        } else if (o?.parancs) {
          kiir(SZIN.halvany + '      ⚠ nem fut őrjárata — indítás: ' + o.parancs + SZIN.vege);
        }
      }

      if (koinok === 0) {
        kiir(SZIN.halvany + '  Még egy koinot sem ismersz. Indíts egyet: koino <név>'
          + SZIN.vege);
      }
      break;
    }

    // ===================================
    // KATEGÓRIA ÉS GONDOLATTÍPUS (5.4)
    // ===================================
    //
    // ⭐ A 4. SZABÁLY: amit a lapon meg lehet csinálni, azt a parancssorból is. Ha a
    // böngésző egyszer nem elérhető, a koino ettől még teljes.
    case 'kategoria':
    case 'gondolattipus': {
      const [nev, ikon, leiras] = ervek;
      if (!nev) throw new Error('Mi legyen a neve?');

      const kategoriaE = parancs === 'kategoria';
      const esemeny = await (kategoriaE ? kategoriaLetrehozasa : gondolatTipusLetrehozasa)(
        kornyezet, { nev, ikon, leiras });

      // ⭐ Tudatpont nélkül ez sem létezne (D14) — ugyanaz a szabály, mint a gondolatnál.
      const { allapot } = await kepetKeszit();
      await tudatpontRendezese(kornyezet, esemeny.azonosito, KEZDO_PONT, 'aktiv',
        szetosztottPontok(allapot, szerzo));

      kiir((kategoriaE ? 'Kategória' : 'Gondolattípus') + ' létrejött: '
        + esemeny.azonosito.slice(0, 8) + '  ' + (ikon ? ikon + ' ' : '') + '„' + nev + '"');
      kiir(SZIN.halvany + 'Az ikon lehet emoji vagy kép-cím; mindkettőt kezeli a kártya.'
        + SZIN.vege);
      break;
    }

    case 'gondolat': {
      const [cim, szoveg, tipusToredek, ...kategoriaToredekek] = ervek;
      if (!cim) throw new Error('Mi legyen a gondolat címe?');

      // ⭐ A besorolás elhagyható, és rövidítéssel is megadható — mint minden azonosító.
      let gondolatTipus = null;
      const kategoriak = [];
      if (tipusToredek || kategoriaToredekek.length) {
        const { allapot: kep } = await kepetKeszit();
        const besorolasok = [...kep.entitasok.values()]
          .filter((e) => e.tipus === 'Kategoria' || e.tipus === 'GondolatTipus')
          .map((e) => e.azonosito);

        if (tipusToredek) gondolatTipus = feloldas(tipusToredek, besorolasok);
        for (const t of kategoriaToredekek) kategoriak.push(feloldas(t, besorolasok));
      }

      const esemeny = await gondolatLetrehozasa(kornyezet,
        { cim, szoveg, gondolatTipus, kategoriak });
      // Rögtön tudatpontot is rendelünk hozzá — enélkül nem is létezne (D14)
      const { allapot } = await kepetKeszit();
      await tudatpontRendezese(kornyezet, esemeny.azonosito, KEZDO_PONT, 'aktiv',
        szetosztottPontok(allapot, szerzo));

      kiir('Létrejött: ' + esemeny.azonosito.slice(0, 8) + '  „' + cim + '"');
      kiir(SZIN.halvany + 'Kapott ' + KEZDO_PONT + ' tudatpontot tőled — enélkül a koino elfelejtené.' + SZIN.vege);
      break;
    }

    case 'pont': {
      const { allapot } = await kepetKeszit();
      const azonosito = feloldas(ervek[0] ?? '', allapot.entitasok.keys());
      const pont = parseInt(ervek[1], 10);
      if (!Number.isInteger(pont)) throw new Error('Hány tudatpontot rendelsz hozzá?');
      const szerep = ervek[2] === 'passziv' ? 'passziv' : 'aktiv';

      let masholt = 0;
      for (const e of allapot.entitasok.values()) {
        if (e.azonosito !== azonosito) masholt += e.hozzajarulok.get(szerzo)?.pont ?? 0;
      }
      await tudatpontRendezese(kornyezet, azonosito, pont, szerep, masholt);
      kiir(pont === 0
        ? 'Elvetted a tudatpontodat. Ha senki másnak nincs rajta, a gondolat eltűnik.'
        : 'Tudatpont beállítva: ' + pont + ' (' + szerep + ')');
      await tagsagFigyelmeztetes();   // ⭐ D93/1
      break;
    }

    // ⭐ HÁROM PARANCS, EGY ÚT. A `javaslat`, a `torol` és az `athelyez` ugyanazt teszi —
    // csak a MŰVELET más az érintetten. ⚠️ A 4. szabály miatt kell mindháromnak kézi út:
    // ami csak a felületről indítható, az fojtópont.
    // ⭐ A KÉZI ÚT a felszabadításhoz (4. szabály): ami magától megy, azt kézzel is
    // el lehessen indítani — és lássam, mi van még várakozáson.
    // ⭐ A KÜSZÖBÖK KÉZI ÚTJA (4. szabály). ⚠️ Ez eddig HIÁNYZOTT: az érték javaslatot
    // csak a felület tudta beadni (`POST /api/ertekJavaslat`) — vagyis a küszöb-állítás
    // böngésző-függő volt, pedig *„ha egy funkció csak online tud működni, az fojtópont"*.
    // A hiányra a felszabadítás próbája világított rá: rövid döntési időt akartam
    // beállítani, és nem volt mivel.
    case 'ertek': {
      const { allapot } = await kepetKeszit();
      const entitas = feloldas(ervek[0] ?? '', allapot.entitasok.keys());

      const szam = (ertek, nev) => {
        const n = Number(ertek);
        if (!Number.isInteger(n) || n < 0) throw new Error(nev + ': egész szám kell (kaptam: ' + ertek + ')');
        return n;
      };
      if (ervek.length < 5) {
        throw new Error('ertek <azonosító> <elfogadási%> <részvételi%> <min mp> <max mp> '
          + '[<általános elfogadási%> <általános részvételi%> <szavazási idő mp>]');
      }

      const ertekek = {
        elfogadasiKuszob: szam(ervek[1], 'elfogadási küszöb'),
        reszveteliKuszob: szam(ervek[2], 'részvételi küszöb'),
        minimumDontesiIdo: szam(ervek[3], 'minimum döntési idő'),
        maximumDontesiIdo: szam(ervek[4], 'maximum döntési idő')
      };
      // ⭐⭐ D134 (11–12.): egy érték javaslat az ÁLTALÁNOS javaslat küszöbeire is mondhat értéket — a három szám együtt, a végén
      if (ervek.length >= 8) {
        ertekek.altalanosElfogadasiKuszob = szam(ervek[5], 'általános elfogadási küszöb');
        ertekek.altalanosReszveteliKuszob = szam(ervek[6], 'általános részvételi küszöb');
        ertekek.szavazasiIdo = szam(ervek[7], 'szavazási idő');
        if (ertekek.szavazasiIdo < 1) throw new Error('A szavazási idő legalább 1 másodperc.');
      } else if (ervek.length > 5) {
        throw new Error('Az általános javaslat küszöbei hármasával: <általános elfogadási%> <általános részvételi%> <szavazási idő mp>');
      }
      if (ertekek.maximumDontesiIdo < ertekek.minimumDontesiIdo) {
        throw new Error('A maximum döntési idő nem lehet kisebb a minimumnál.');
      }

      await ertekJavaslat(kornyezet, entitas, ertekek);
      kiir('Érték javaslat beadva: ' + rovidAzonosito(entitas));
      kiir(SZIN.halvany + '⚠️ Ez ÉRTÉK JAVASLAT, nem parancs: az érvényes küszöb a tulajdonosok '
        + 'érték javaslatainak MEDIÁNJA (D4).' + SZIN.vege);
      break;
    }

    // ⭐⭐ D134 (ET-1/4, ET-1/5): az ÁLLÁSFOGLALÁS megszűnt — a csatlakozás és a tiltakozás SZAVAZAT a meglévő általános
    // egyezményre (az élő állásba számít), az ütközést egy gondolat mondja ki. A régi parancs megmondja, mi lett belőle.
    case 'allast': {
      throw new Error('Az állásfoglalás megszűnt (D134): egy általános egyezményhez csatlakozni vagy tiltakozni szavazattal '
        + 'lehet — node koino.js szavaz <általános egyezmény> tamogat|ellenez|tartozkodik (bármikor megváltoztathatod). '
        + 'Az ütközést egy gondolat mondja ki, az egyik egyezmény alatt.');
    }

    case 'felszabadit': {
      // ⭐ A KÉZI ÚT TÜRELMETLENEBB LEHET, ÉS EZ SZÁNDÉKOS: az automata azért vár néhány
      // bulit, mert nem tudhatja, megérkezett-e már minden szavazat. Aki KIMONDJA, hogy
      // most, az tudja, mit vállal — ezért a buli-szám itt megadható (0 = azonnal).
      const kert = ervek[0] === undefined ? null : parseInt(ervek[0], 10);
      const kellBuli = kert === null || Number.isNaN(kert) ? MEGULEPEDES_BULIK : Math.max(0, kert);
      const felszabadult = await elakadtPontokFelszabaditasa(true, kellBuli);
      if (!felszabadult) {
        kiir(SZIN.halvany + 'Most nincs felszabadítható pont.'
          + (kert === null ? ' (Türelmetlenül: felszabadit 0)' : '') + SZIN.vege);
      }
      break;
    }

    // ===================================
    // ⭐⭐ A SZAKASZ 4 HÉT PARANCSA (2026-09-12) — a kézi út, 4. szabály
    // ===================================

    // ⭐ BELÉPÉS: megnyitom a saját azonosság-szeletemet. Ez még NEM tagság — csak annyit
    // mond: „ide szeretnék tartozni." A tagság ebből és a kapott meghívásokból SZÁMÍTÓDIK.
    case 'belep': {
      const meglevo = await sajatHorgonyom();
      if (meglevo) {
        kiir('Már van horgonyod ebben a koinoban: ' + meglevo.slice(0, 8));
        kiir(SZIN.halvany + 'A teljes azonosítója (ezt add meg annak, aki behív):' + SZIN.vege);
        kiir('  ' + meglevo);
        break;
      }
      // ⭐ Az alapító a `KoinoLetrehozas`-ára hivatkozik — ő a rekurzió alapesete (D56).
      const e = await belepes(kornyezet, ervek[0]);
      kiir('Beléptél — a horgonyod: ' + e.azonosito.slice(0, 8));
      kiir(SZIN.halvany + 'A teljes azonosítója (ezt add meg annak, aki behív):' + SZIN.vege);
      kiir('  ' + e.azonosito);
      kiir(SZIN.halvany + '⚠️ Ez még NEM tagság: ahhoz kell egy meghívás egy tagtól.' + SZIN.vege);
      break;
    }

    // ⭐ A NÉGY ÁLLÍTÁS MÁSRÓL — ugyanaz az alak (`allitokRola`), más a jelentés.
    // ⚠️ Mindegyik a MÁSIK szeletébe kerül, és hozza a saját horgonyomat.
    case 'meghiv':
    case 'felhatalmaz':
    case 'tanusit':
    case 'bemutatkoz':
    case 'visszavon': {
      // ⭐ A kézi meghívás a horgonnyal (a 4. szabály kézi útja — D122 óta a lapon a meghívó magától hív meg); ⭐ D93/5: ha a
      // koino profilt vár, a meghívás a meghívott profiljának lenyomatát is tanúsítja (`meghivasVegrehajtasa`).
      if (parancs === 'meghiv') {
        const r = await meghivasVegrehajtasa(ervek[0]);
        kiir('Meghívtad — ezzel az 1. lépcsőn (tagság) segítetted át. (' + r.horgony.slice(0, 8) + ')');
        break;
      }
      const adatok = await allitasAdatai(ervek[0]);

      const muvelet = {
        meghiv: meghivas,
        felhatalmaz: felhatalmazas,
        tanusit: tanusitas,
        bemutatkoz: bemutatkozas,
        visszavon: felhatalmazasVisszavonasa
      }[parancs];

      await muvelet(kornyezet, adatok);

      const mondat = {
        meghiv: 'Meghívtad — ezzel az 1. lépcsőn (tagság) segítetted át.',
        felhatalmaz: 'Rábíztad a tanúsítást (D60: MEGBÍZÁS, nem pontszám).',
        tanusit: 'Tanúsítottad: „létező, külön ember" — ez a 2. lépcső (pénztárca, D11).',
        bemutatkoz: 'Feljegyezted, hogy találkoztatok (D62: csak KÖLCSÖNÖSEN számít).',
        visszavon: 'Visszavontad a felhatalmazásodat — ez CSAK ELŐRE hat (D47).'
      }[parancs];
      kiir(mondat + ' (' + adatok.horgonya.slice(0, 8) + ')');

      if (parancs === 'tanusit') {
        kiir(SZIN.halvany + '⚠️ A tanúsítás állítás a MÚLTRÓL — nem vonható vissza (D46). '
          + 'Amit vissza lehet venni, az a felhatalmazás.' + SZIN.vege);
      }
      if (parancs === 'visszavon') {
        kiir(SZIN.halvany + 'A már kiadott tanúsításai érvényben maradnak (D47) — különben '
          + 'néhány ember összebeszélve tömegektől venné el a pénztárcát.' + SZIN.vege);
      }
      break;
    }

    // ⭐⭐ „ESZERINT LÁTOK" — a buli-elismerés (D61). A saját láncomban van sorrend, ezért
    // minden KÉSŐBBI eseményem bizonyíthatóan ezután keletkezett — globális óra nélkül.
    case 'lattam': {
      const sajatBelepes = await sajatHorgonyom();
      if (!sajatBelepes) throw new Error('Előbb lépj be: node koino.js belep');
      await lattam(kornyezet, sajatBelepes);
      kiir('Elismerted, meddig látsz a saját szeletedben.');
      kiir(SZIN.halvany + 'Aki SOHA nem ír alá ilyet, nem szeg szabályt — de kilóg a '
        + 'ritmusból, és ezt a jelzés mutatja, nem a szabály (D19).' + SZIN.vege);
      break;
    }

    // ⭐⭐⭐ ÁLTALÁNOS JAVASLAT (D27) — a KÖZÖSSÉG ÁLLÁSPONTJA, nem entitás-változtatás.
    //
    // ⚠️⚠️ EZ EGY 4. SZABÁLY-HIÁNY VOLT (megtalálva 2026-09-10, kód-átnézéssel): megépült az
    // általános egyezmény élő hatálya és az `allast` parancs, de **nem volt mivel létrehozni
    // azt az egyezményt, amiről állást lehet foglalni** — a `koino.js` mindkét javaslat-útja
    // beégetve `fajta: 'szerkesztesi'`-t küldött. *„Legyen mindig kézi út."*
    //
    // ⛔ A HELY KÖTELEZŐ, és ez nem szigor, hanem a D27/4: **a hely határozza meg a
    // hatókört** — az foglalhat állást, akinek tudatpontja van azon az entitáson, ami alatt
    // az egyezmény áll, vagy annak bármely leszármazottján. Hely nélkül nem lenne kör, aki
    // dönt róla; a javaslat szülője amúgy is az érintett entitás.
    case 'altalanos': {
      const { allapot } = await kepetKeszit();
      const cim = ervek[0];
      if (!cim) throw new Error('Mi az álláspont? altalanos <cím> <hely> [indoklás]');
      if (!ervek[1]) {
        throw new Error('Hol álljon? (azonosító) — a hely határozza meg, kik dönthetnek '
          + 'róla és kik foglalhatnak állást (D27/4).');
      }
      const hely = feloldas(ervek[1], allapot.entitasok.keys());

      const e = await javaslatLetrehozasa(kornyezet, {
        fajta: 'altalanos',
        erintettek: [{ entitas: hely, muvelet: ALLASPONT_MUVELET, valtozas: { cim } }],
        indoklas: ervek[2] ?? null,
        // ⭐ A javaslat is entitás (D27/5) — a kezdő pontot a művelet teszi fel, a szavazat előtt (D85).
        pont: KEZDO_PONT
      });

      kiir('Általános javaslat beadva: ' + e.azonosito.slice(0, 8));
      kiir(SZIN.halvany + 'Helye: „' + (allapot.entitasok.get(hely)?.cim ?? '?')
        + '" — a tulajdonosai szavazhatnak, és az általános küszöbei döntenek (a szavazási idő végén, vagy ha a körben '
        + 'mindenki szavazott).' + SZIN.vege);
      kiir(SZIN.halvany + '⚠️ Ha elfogadják, SEMMI nem hajtódik végre — az általános egyezmény MAGA '
        + 'az álláspont, és ÉL: a szavazatok utána is változhatnak, látszik, hányan állnak mögötte most (D134).'
        + SZIN.vege);
      kiir(SZIN.halvany + 'Most szavazhatsz rá: node koino.js szavaz '
        + e.azonosito.slice(0, 8) + ' tamogat' + SZIN.vege);
      break;
    }

    case 'javaslat':
    case 'torol':
    case 'egyesit':
    case 'besorol':
    case 'athelyez': {
      const { allapot } = await kepetKeszit();

      // ⭐⭐ AZ EGYESÍTÉS AZ EGYETLEN, AMI TÖBB ENTITÁST NEVEZ MEG — vesszővel elválasztva.
      // ⚠️ Az ELSŐ a különleges: ő az, aki a többit BEOLVASZTJA (megtartja az azonosítóját,
      // és ő veszi fel az egyesített címet). Csaba döntése, 2026-09-07.
      if (parancs === 'egyesit') {
        const azonositok = (ervek[0] ?? '').split(',').map((x) => x.trim()).filter(Boolean);
        if (azonositok.length < 2) throw new Error('Melyik kettőt (vagy többet) egyesítsük? <az1>,<az2>');
        const ujCim = ervek[1];
        if (!ujCim) throw new Error('Mi legyen az egyesített gondolat címe?');

        const feloldva = azonositok.map((a) => feloldas(a, allapot.entitasok.keys()));
        // ⭐⭐ D133 (8. — Csaba, 2026-12-05: „Csak gondolat”): már itt szólunk — a szabály-réteg az elfogadáskor is kivételnek veszi
        const nemGondolat = feloldva.map((az) => allapot.entitasok.get(az)).find((x) => x && !egyesithetoTipus(x.tipus));
        if (nemGondolat) {
          throw new Error('Egyesíteni csak gondolatot lehet — „' + (nemGondolat.cim ?? nemGondolat.azonosito.slice(0, 8)) + '” '
            + nemGondolat.tipus + ' (D133: a kategória és a gondolattípus nem egyesíthető).');
        }
        const e = await javaslatLetrehozasa(kornyezet, {
          fajta: 'szerkesztesi',
          erintettek: feloldva.map((entitas, i) => ({
            entitas, muvelet: 'Egyesites', valtozas: i === 0 ? { cim: ujCim } : null
          })),
          indoklas: ervek[2] ?? null,
          // ⭐ D85/5: több érintettnél a kezdő pont a TÖREDÉKEKRE oszlik (a művelet teszi fel).
          pont: KEZDO_PONT
        });

        kiir('Szerkesztési javaslat beadva (Egyesites, ' + feloldva.length + ' forrás): '
          + e.azonosito.slice(0, 8));
        kiir(SZIN.halvany + 'Ha elfogadják, az ELSŐ gondolat („'
          + (allapot.entitasok.get(feloldva[0])?.cim ?? '?') + '") olvasztja be a többit — '
          + 'megtartja az azonosítóját, és a rá mutató hivatkozások megmaradnak.' + SZIN.vege);
        kiir(SZIN.halvany + 'Most szavazhatsz rá: node koino.js szavaz '
          + e.azonosito.slice(0, 8) + ' tamogat' + SZIN.vege);
        break;
      }

      const erintett = feloldas(ervek[0] ?? '', allapot.entitasok.keys());

      let muvelet, valtozas, indoklas;
      if (parancs === 'javaslat') {
        if (!ervek[1]) throw new Error('Mi legyen az új cím?');
        muvelet = 'Modositas';
        valtozas = { cim: ervek[1] };
        indoklas = ervek[2] ?? null;
      } else if (parancs === 'torol') {
        muvelet = 'Torles';
        valtozas = null;
        indoklas = ervek[1] ?? null;
      } else if (parancs === 'besorol') {
        // ⭐⭐ D133 (7.): a gondolat besorolása — `tipus=<azonosító|nincs>`, `kategoriak=<a,b,c|nincs>` (rövid azonosító is jó);
        // a többi érv az indoklás. Csak ami meg van nevezve; az érvényességet a beküldés előtt nézzük (mint a lapon).
        muvelet = 'Modositas';
        valtozas = {};
        const tobbi = [];
        for (const x of ervek.slice(1)) {
          if (x.startsWith('tipus=')) {
            const t = x.slice(6);
            valtozas.gondolatTipus = t === 'nincs' || t === '' ? null : feloldas(t, allapot.entitasok.keys());
          } else if (x.startsWith('kategoriak=')) {
            const k = x.slice(11);
            valtozas.kategoriak = k === 'nincs' || k === '' ? [] : k.split(',').map((y) => feloldas(y.trim(), allapot.entitasok.keys()));
          } else tobbi.push(x);
        }
        if (!besorolastValtoztat(valtozas)) {
          throw new Error('Mit változtassak? node koino.js besorol <gondolat> [tipus=<azonosító|nincs>] [kategoriak=<a,b,c|nincs>] ["indoklás"]');
        }
        const hiba = besorolasHibaja(allapot.entitasok, allapot.entitasok.get(erintett) ?? null, valtozas);
        if (hiba) throw new Error('A besorolás nem javasolható: ' + hiba);
        indoklas = tobbi.join(' ') || null;
      } else {
        // ⭐ A „gyoker" szó a gyökérre helyezést jelenti — a `null` szülőt a parancssorban
        // nem lehet leírni, és az üres érv félreérthető lenne.
        const hova = ervek[1];
        if (!hova) throw new Error('Hova helyezzük? (azonosító vagy „gyoker")');
        muvelet = 'Athelyezes';
        valtozas = { szulo: hova === 'gyoker' ? null : feloldas(hova, allapot.entitasok.keys()) };
        indoklas = ervek[2] ?? null;
      }

      const e = await javaslatLetrehozasa(kornyezet, {
        fajta: 'szerkesztesi',
        erintettek: [{ entitas: erintett, muvelet, valtozas }],
        indoklas,
        // ⭐ A JAVASLAT IS ENTITÁS (Csaba, 2026-09-06) — tudatpont nélkül a D14 szerint NEM
        // LÉTEZNE. A pontot a művelet teszi fel, a támogató szavazat ELŐTT (D85).
        pont: KEZDO_PONT
      });

      kiir('Szerkesztési javaslat beadva (' + muvelet + '): ' + e.azonosito.slice(0, 8));
      kiir(SZIN.halvany + 'Kapott ' + KEZDO_PONT + ' tudatpontot tőled — a szerkesztési javaslat is '
        + 'entitás, enélkül a koino elfelejtené.' + SZIN.vege);
      if (muvelet === 'Torles') {
        // ⚠️ A KÉZI ÚT KIMONDVA: a koino nem veheti vissza más nevében a pontokat.
        kiir(SZIN.halvany + 'Ha elfogadják, a gondolat megszűnik létezni — a rátett '
          + 'tudatpontodat te magad veheted vissza: pont <azonosító> 0' + SZIN.vege);
      }
      kiir(SZIN.halvany + 'Most szavazhatsz rá: node koino.js szavaz '
        + e.azonosito.slice(0, 8) + ' tamogat' + SZIN.vege);
      break;
    }

    case 'szavaz': {
      const { javaslatok } = await kepetKeszit();
      const javaslat = feloldas(ervek[0] ?? '', javaslatok.keys());
      const valasztas = { tamogat: 'Tamogat', ellenez: 'Ellenez', tartozkodik: 'Tartozkodik' }[
        (ervek[1] ?? '').toLowerCase()];
      if (!valasztas) throw new Error('Hogyan szavazol? tamogat | ellenez | tartozkodik');

      // ⭐⭐ A KÜLÖNVÁLÁSI IGÉNY: „ha a döntés nem a te álláspontodat követi, kérsz külön
      // ágat?" ⛔ Tartózkodásnál a művelet úgyis hamisra állítja — egy helyen dől el.
      const kulonAg = (ervek[2] ?? '').toLowerCase() === 'kulonag';

      await szavazas(kornyezet, javaslat, valasztas, kulonAg);
      kiir('Szavazat leadva: ' + valasztas + SZIN.halvany
        + ' (bármikor megváltoztathatod, az utolsó számít)' + SZIN.vege);
      if (kulonAg && valasztas !== 'Tartozkodik') {
        kiir(SZIN.halvany + '⑂ Külön ágat kértél: ha a döntés ellened megy, a SAJÁT '
          + 'változatoddal léphetsz külön ágra — a tudatpontoddal együtt.' + SZIN.vege);
      } else if (kulonAg) {
        kiir(SZIN.halvany + '⚠️ Tartózkodásnál nincs külön ág: aki nem foglal állást, '
          + 'a főágon marad.' + SZIN.vege);
      }
      await tagsagFigyelmeztetes();   // ⭐ D93/1
      break;
    }

    case 'kapu': {
      // ⭐ Megkérdezi a routert, hajlandó-e MAGÁTÓL beengedni a kapcsolatot. Ha igen, nem
      // kell kézzel szabályt írni a router felületén — ami a legtöbb e-embernek úgyis
      // leküzdhetetlen akadály lenne.
      // ⚠️ SEGÉDESZKÖZ, NEM ELŐFELTÉTEL: ha a router nemet mond, a koino ugyanúgy működik.
      const port = parseInt(ervek[0], 10) || ALAP_PORT;
      const atjaro = ervek[1];
      const en = sajatIPv6();

      if (!en) {
        kiir(SZIN.nem + 'Nincs globális IPv6-címed — így nincs mit kinyittatni.' + SZIN.vege);
        break;
      }
      kiir(SZIN.halvany + 'A saját címed: ' + en.cim + '  (' + en.kartya + ')' + SZIN.vege);

      if (!atjaro) {
        kiir();
        kiir('Add meg a router helyi IPv6-címét is:');
        kiir('  node koino.js kapu ' + port + ' fe80::…');
        kiir(SZIN.halvany + 'Windowson így kérdezhető le:' + SZIN.vege);
        kiir(SZIN.halvany + '  Get-NetRoute -DestinationPrefix ::/0 | Select NextHop' + SZIN.vege);
        break;
      }

      // ----- MI VAN A HÁLÓZATON? Mindhárom szabványt megkérdezzük -----
      const upnp = await upnpKorkerdes();
      kiir();
      kiir(SZIN.vastag + 'UPnP' + SZIN.vege);
      if (!upnp.talalt) {
        kiir('  ✗ nincs UPnP-átjáró a hálózaton');
      } else {
        kiir('  ✓ van átjáró' + SZIN.halvany + ' — ' + (upnp.szolgaltatasok?.length ?? 0)
          + ' szolgáltatás' + SZIN.vege);
        kiir(upnp.ipv6Tuzfal
          ? SZIN.jo + '  ✓ TUD IPv6 tűzfal-rést nyitni' + SZIN.vege
          : SZIN.nem + '  ✗ nincs IPv6 tűzfal-vezérlés (WANIPv6FirewallControl)' + SZIN.vege);
      }

      kiir();
      kiir(SZIN.vastag + 'PCP' + SZIN.vege);
      const eredmeny = await pcpKapuKerese({
        atjaro, szakasz: en.szakasz, sajatCim: en.cim, port
      });

      if (eredmeny.sikeres) {
        kiir(SZIN.jo + '✓ A router kinyitotta a ' + (eredmeny.port ?? port) + '-es UDP-kaput'
          + SZIN.vege + SZIN.halvany + ' — ' + eredmeny.elettartam + ' másodpercre' + SZIN.vege);
        // ⚠️ KIMONDJUK A HATÁRT (D19): a rés IPv6-os, a koino UDP-kapuja ma IPv4-es — amíg a
        // kapu IPv6-ot is nem hall, ezen a résen nem jön forgalom (D69/2, 2026-09-26).
        kiir(SZIN.nem + '⚠ A koino UDP-kapuja ma még IPv4-es — ezen az IPv6-os résen addig nem'
          + ' jön forgalom, amíg a kapu IPv6-ot is nem hall.' + SZIN.vege);
      } else {
        kiir(SZIN.nem + '✗ Nem sikerült: ' + eredmeny.ok + SZIN.vege);
        kiir();
        kiir(SZIN.halvany + 'Ez nem baj — a koino enélkül is működik, csak nem tud kaput' + SZIN.vege);
        kiir(SZIN.halvany + 'nyitni. Ilyenkor TE kezdeményezel kifelé (csere), vagy kézzel' + SZIN.vege);
        kiir(SZIN.halvany + 'nyitsz portot a routeren.' + SZIN.vege);
      }
      break;
    }

    case 'cimek': {
      // ⭐ MIÉRT KELL EZ? Hogy tudd, milyen címet adj meg a másik készüléknek. (A Szakasz 2 /
      // 4. lépésénél ez még a GLOBÁLIS IPv6 volt — a D69/2 óta a kapu IPv4-es.) Androidon a szokásos
      // rendszer-parancsok (`ip addr`) nem mindig adnak választ, mert a rendszer korlátozza
      // őket; a program viszont a SAJÁT címeit mindig ismeri.
      //
      // ⚠️ Ez NEM a nyilvános cím felderítése. IPv6-nál nincs is rá szükség (nincs NAT):
      // a globális cím maga a nyilvános cím. Épp ezt a mérést akarjuk elvégezni.
      const halozat = (await import('node:os')).networkInterfaces();
      const csoportok = { globalis: [], helyi: [], negyes: [] };

      for (const [nev, cimek] of Object.entries(halozat)) {
        for (const cim of cimek ?? []) {
          if (cim.internal) continue;
          if (cim.family === 'IPv6') {
            const eleje = cim.address.slice(0, 2).toLowerCase();
            const globalisE = eleje.startsWith('2') || eleje.startsWith('3');
            (globalisE ? csoportok.globalis : csoportok.helyi).push({ nev, cim: cim.address });
          } else {
            csoportok.negyes.push({ nev, cim: cim.address });
          }
        }
      }

      // ⚠️ 2026-09-26 ÓTA AZ IPv4 ÁLL ELÖL (D69/2): a koino UDP-kapuja ma IPv4-es, tehát a
      // társ az IPv4-címen éri el — a wifin a helyi címen, NAT mögül a külsőn (azt a
      // `kulsoport` vagy a `tukor` mondja meg). Az IPv6-címek tájékoztatásul maradnak.
      kiir(SZIN.vastag + 'HELYI HÁLÓZAT (IPv4)' + SZIN.vege + SZIN.halvany
        + '   ← egy wifin EZT add meg a másik készüléknek' + SZIN.vege);
      if (!csoportok.negyes.length) kiir(SZIN.nem + '  (nincs)' + SZIN.vege);
      for (const { nev, cim } of csoportok.negyes) {
        kiir('  ' + cim + SZIN.halvany + '   (' + nev + ')' + SZIN.vege);
      }

      kiir();
      kiir(SZIN.halvany + 'Globális IPv6: '
        + (csoportok.globalis.map((c) => c.cim).join(', ') || '—')
        + ' (a UDP-kapu ma IPv4-es — IPv6-on még nem ér el senki)' + SZIN.vege);
      kiir(SZIN.halvany + 'Csak-link IPv6 (fe80…, nem használható kívülről): '
        + csoportok.helyi.length + ' db' + SZIN.vege);
      kiir(SZIN.halvany + 'Két hálózat között a KÜLSŐ címed kell: node koino.js kulsoport'
        + SZIN.vege);
      kiir();
      kiir(SZIN.halvany + 'A másik készüléken:  node koino.js csere <a fenti cím> 7373'
        + SZIN.vege);
      break;
    }

    case 'ujjlenyomat': {
      // ⭐ „Ugyanazt látjuk-e?" — két készülék EGYETLEN SZÖVEG összehasonlításával.
      // Ez kell majd a Szakasz 2 / 4. lépéséhez, ahol nincs közös program, ami összevesse
      // a két gépet: a két ujjlenyomatot szemmel is össze lehet olvasni.
      //
      // ===== ⭐⭐⭐ ÉS HA NEM EGYEZIK? — A KÉZI ÚT (2026-09-21) =====
      //
      // ⛔ Eddig itt ért véget: megtudtad, hogy eltértek, de azt nem, hogy MIBEN. Az
      // `elteresek` (osszehasonlitas.js) ezt végig tudta — **egyetlen éles hívó nélkül**.
      // ⭐ A hiányzó darab az ÁTVITEL volt: az összevetéshez a másik gép összefoglalója
      // kell. A vonalra nem tesszük (6. szabály), a 4. szabály útja viszont ingyen van:
      //
      //   A gépen:      node koino.js ujjlenyomat kiment lap.json
      //   …átviszed (pendrive, e-mail, bármi — nem titok, de a te adatod)
      //   A másikon:    node koino.js ujjlenyomat osszevet lap.json
      //
      // ⚠️ FEJLESZTŐI MŰSZER, nem koino-funkció: az összefoglaló MINDEN entitást tartalmaz
      // (a `betolt()` alakja), tehát a koino mai méretéig használható — a 9. szabály
      // szerint ez nem a végleges válasz, csak láthatóvá teszi, ami eddig is így volt.
      const alparancs = (ervek[0] ?? '').toLowerCase();

      if (alparancs === 'kiment' || alparancs === 'osszevet') {
        const fajl = ervek[1];
        if (!fajl) {
          kiir(SZIN.nem + 'Melyik fájlba/fájlból? ' + SZIN.vege
            + 'ujjlenyomat ' + alparancs + ' <fájl> [napok]');
          break;
        }
        // ⚠️ A NAPOK ITT IS SZÁMÍT: a lap egy PILLANATRA szól. Ha a másik gépen más
        // értékkel futtatod, jogosan mást kapsz — ezért a lap hordozza is.
        const napokMulva = parseInt(ervek[2], 10) || 0;
        const pillanat = Date.now();
        const { allapot, javaslatok } = await kepetKeszit(napokMulva);

        if (alparancs === 'kiment') {
          const lapSzoveg = await ujjlenyomatLap(allapot, javaslatok,
            { koino: KOINO, szerzo, pillanat, napokMulva });
          await writeFile(fajl, lapSzoveg, 'utf8');

          kiir(SZIN.jo + '✓ A lap kiírva: ' + fajl + SZIN.vege);
          kiir(SZIN.halvany + '  ' + lapSzoveg.length + ' bájt · ' + allapot.entitasok.size
            + ' entitás · ' + javaslatok.size + ' szerkesztési és általános javaslat' + SZIN.vege);
          kiir(SZIN.halvany + '  ujjlenyomat: '
            + await allapotUjjlenyomata(allapot, javaslatok) + SZIN.vege);
          kiir();
          kiir(SZIN.halvany + 'A másik készüléken:  node koino.js ujjlenyomat osszevet '
            + fajl + (napokMulva ? ' ' + napokMulva : '') + SZIN.vege);
          break;
        }

        // ----- ÖSSZEVETÉS -----
        const lap = await ujjlenyomatLapBol(await readFile(fajl, 'utf8'));

        // ⛔ ELSŐ ŐR: ugyanarról a koinoról beszélünk-e? *Két különböző koino állapota
        // nem „eltér", hanem nincs is mihez hasonlítani* — ugyanaz az elv, mint a csere
        // `LENYOMAT`-jánál, ami idegen koinonál azonnal, tisztán véget ér.
        if (lap.koino && lap.koino !== KOINO) {
          kiir(SZIN.nem + '⛔ Ez a lap MÁSIK koinoról szól: ' + lap.koino + SZIN.vege);
          kiir(SZIN.halvany + '  Ez a készülék most ebben van: ' + KOINO + SZIN.vege);
          break;
        }

        const mienk = allapotOsszefoglaloja(allapot, javaslatok);
        const eltero = elteresek(mienk, lap.osszefoglalo);

        kiir(SZIN.vastag + 'ÖSSZEVETÉS' + SZIN.vege + SZIN.halvany + '   (' + fajl + ')'
          + SZIN.vege);
        kiir(SZIN.halvany + '  ő: ' + (lap.szerzo ? rovidAzonosito(lap.szerzo) : '—')
          + ' · én: ' + rovidAzonosito(szerzo) + SZIN.vege);

        // ⚠️⚠️ AZ IDŐ-RÉS KIMONDVA (D19), MÉG MIELŐTT AZ EREDMÉNYT ELHINNÉD: az állapot
        // ujjlenyomata időfüggő. Ha a két lap percekkel eltérő pillanatra készült, egy
        // közben lezárult döntés ELTÉRÉSNEK látszik, pedig mindkét gép jól számol.
        // *Egy műszer, ami nem mondja meg a saját hibahatárát, félrevezet.*
        const resMp = Math.round(Math.abs(pillanat - (lap.pillanat ?? pillanat)) / 1000);
        if (lap.napokMulva !== napokMulva) {
          kiir(SZIN.nem + '  ⚠ MÁS IDŐPONTRA készült: ő ' + (lap.napokMulva ?? 0)
            + ' nap múlvára, te ' + napokMulva + '-ra — az eltérés ettől is lehet.'
            + SZIN.vege);
        } else if (resMp > 60) {
          kiir(SZIN.halvany + '  ⚠ A két lap ' + resMp
            + ' másodperc különbséggel készült — egy közben lezárult döntés eltérésnek'
            + ' látszik. Ha gyanús, futtassátok újra egyszerre.' + SZIN.vege);
        }
        kiir();

        if (!eltero.length) {
          kiir(SZIN.jo + '✓ UGYANAZT LÁTJUK — mind a ' + Object.keys(mienk).length
            + ' szakasz egyezik.' + SZIN.vege);
          break;
        }

        kiir(SZIN.nem + '⛔ ELTÉRÜNK — ' + eltero.length + ' szakaszban:' + SZIN.vege);
        for (const szakasz of eltero) {
          // ⭐ Nem csak a szakasz nevét mondjuk, hanem a MÉRETÉT is a két oldalon: a
          // „nálam 12, nála 11 entitás" rögtön megmondja, hogy hiányzó eseményről van-e
          // szó (azt a csere megoldja), vagy másképp SZÁMOLUNK (az komolyabb).
          const meret = (ertek) => (Array.isArray(ertek) ? ertek.length + ' elem'
            : ertek === undefined ? 'HIÁNYZIK (más program-változat?)' : 'eltérő tartalom');
          kiir('  · ' + szakasz + SZIN.halvany + '   nálam: ' + meret(mienk[szakasz])
            + ' · nála: ' + meret(lap.osszefoglalo[szakasz]) + SZIN.vege);
        }
        kiir();
        kiir(SZIN.halvany + 'Ha a TUDÁS tér el (nem ugyanazokat az eseményeket ismeritek),'
          + ' egy csere kiegyenlíti. Ha a tudás egyezik és az állapot mégsem, az a'
          + ' komoly eset: más programot futtattok (D66).' + SZIN.vege);
        break;
      }

      const napokMulva = parseInt(ervek[0], 10) || 0;
      const { allapot, javaslatok } = await kepetKeszit(napokMulva);
      // ⭐ 2026-09-27 ÓTA (a C 7–8. pontja): a TUDÁS a csere NYITÓ lenyomata — a szeletek
      // „szelet:lenyomat" párjainak lenyomata. Pontosan ezt veti össze a csere: ha a kettőé egyezik,
      // egyetlen nyitás-csere a kör. *(Előtte a szerzőnkénti ÁLLÁS lenyomata volt.)*
      const parok = await szeletParok(tar, KOINO);

      kiir(SZIN.vastag + 'TUDÁS' + SZIN.vege + SZIN.halvany
        + '     (mely eseményeket ismerem — ezt egyenlíti ki a csere)' + SZIN.vege);
      kiir('  ' + await halmazLenyomata(parok));
      kiir(SZIN.halvany + '  ' + parok.length + ' szelet · '
        + (await koinoEsemenyei(tar, KOINO)).length + ' esemény' + SZIN.vege);

      kiir();
      kiir(SZIN.vastag + 'ÁLLAPOT' + SZIN.vege + SZIN.halvany
        + '   (ami ebből következik — ennek is egyeznie kell)' + SZIN.vege);
      kiir('  ' + await allapotUjjlenyomata(allapot, javaslatok));
      kiir(SZIN.halvany + '  ' + allapot.entitasok.size + ' entitás · '
        + javaslatok.size + ' szerkesztési és általános javaslat' + SZIN.vege);
      kiir();
      kiir(SZIN.halvany + '⚠ Az ÁLLAPOT ujjlenyomata IDŐFÜGGŐ (a döntések lezárulnak),'
        + ' ezért csak azonos pillanatra hasonlítható össze.' + SZIN.vege);
      // ⭐ ÉS HA NEM EGYEZIK: a kézi út megmondja, MIBEN. *Egy műszer, ami csak „nem"-et
      // mond, félkész — a parancsnak magának kell elárulnia, hol a folytatás.*
      kiir(SZIN.halvany + '  Ha a másikéval nem egyezik:  ujjlenyomat kiment lap.json'
        + '  →  a másik gépen:  ujjlenyomat osszevet lap.json' + SZIN.vege);
      break;
    }

    // ===== A CSERE: két készülék között (Szakasz 2) =====

    case 'figyel': {
      // ===== A POSTALÁDA-SZEREP (D34) — 2026-09-26 óta az állandó UDP-kapun (D69/2) =====
      //
      // ⭐ AKI FOGADNI TUD, AZ POSTALÁDA. Nem élő továbbító: nem kell egyszerre online
      // tartania két felet (ez a TURN drágasága, és a koino épp ezt úszhatja meg). Elég,
      // ha ÁTVESZI, ELTÁROLJA, és a következő beszélgetésnél TOVÁBBADJA.
      //
      // ⭐ A KAPU A RÉGI TCP-KAPU HELYÉN: bármikor felel a kopogásra, a bekopogóra visszakopog,
      // és vele ugyanazt a munkát végzi, mint az őrjárat (`csaladMunkaKeszito`). ⚠️ Ő maga nem
      // kopog senkire — ezért kívülről csak az éri el, aki átjut a portásán: a wifin bárki,
      // nyilvános címen bárki, NAT mögött az, akire ő is kiszólt (vagy akinek a `kapu`
      // paranccsal állandó szabályt kért a routertől).
      const port = parseInt(ervek[0], 10) || ALAP_PORT;
      // ⭐ D70: a postaláda a futása végéig tartja az író-szerepet, ha most senki nem író —
      // a kézi parancsok ilyenkor NEKI adják át az eseményt, és a lánc vége egy helyen dől el.
      await tar.iroLeszek();
      // ⭐⭐ D119 (③): a postaláda a CSALÁDOT szolgálja — a család koinoi ezen a készüléken (példányként, az író-szereppel is).
      await csaladMegnyitasa({ iro: true });
      const res = await resAllapotKeszites();
      const kapu = await udpKapuNyitasa({
        port, munka: csaladMunkaKeszito(res), bekopogoKorlat: BEKOPOGO_KORLAT,
        jelez: kapuJelzesKiiro()
      });
      await kapuPortjaFeljegyzese(kapu.port);

      // ⭐ ÉS FELELÜNK A HELYI KIÁLTÁSOKRA (F. lépés). Aki ugyanezen a wifin a `felfedez`-t
      // futtatja, cím beírása nélkül megtalál minket. ⚠️ Nem kiáltunk magunktól, csak
      // válaszolunk — és ha nem megy, a postaláda ettől még dolgozik.
      const valaszolo = await felfedezoValaszolo({ koino: KOINO, sajatPort: kapu.port });
      // ⭐⭐ D119 (⑥): a család új koinoi a postaládának is (percenként — körei nincsenek).
      setInterval(() => { csaladUjKoinoi().catch(() => {}); }, 60 * 1000);

      kiir(SZIN.vastag + 'POSTALÁDA' + SZIN.vege + SZIN.halvany
        + '   (a UDP-kapu nyitva a ' + kapu.port + '-es porton)' + SZIN.vege);
      kiir(valaszolo.mukodik
        ? SZIN.halvany + 'A helyi hálózaton felfedezhető vagyok (felfedez)' + SZIN.vege
        : SZIN.halvany + '⚠ A helyi felfedezésre nem tudok felelni — a kézi `tars` út marad'
          + SZIN.vege);
      kiir(SZIN.halvany + 'Te: ' + rovidAzonosito(szerzo) + ' · adat: ' + alapHely() + SZIN.vege);
      kiir();
      kiir(SZIN.halvany + 'Amit ez a készülék csinál: átveszi mások eseményeit, eltárolja,'
        + SZIN.vege);
      kiir(SZIN.halvany + 'és a következő beszélgetésnél továbbadja — így két olyan e-ember'
        + SZIN.vege);
      kiir(SZIN.halvany + 'is elér egymáshoz, akik egymást közvetlenül nem érik el.' + SZIN.vege);
      kiir();
      kiir(SZIN.halvany + 'A másik készüléken: node koino.js csere <ez a cím> '
        + kapu.port + SZIN.vege);
      kiir(SZIN.halvany + 'Kilépés: Ctrl+C' + SZIN.vege);
      // Nem lépünk ki: a nyitott kapu életben tartja a folyamatot.
      break;
    }

    case 'cimjegyzek': {
      // ===== ⭐⭐ D91/3: A CÍMJEGYZÉK — mit hirdetek a DHT-n, és ki tartja, amit keresek =====
      //
      // A fő út a fa és a raj (a csere viszi); ez a hash-elhelyezés: a saját gyökér-darabom (mindig) és a
      // beállítás szerinti néhány vállalt szeletem. ⚠️ Segédeszköz (2. szabály), a cím név nélküli (D6).
      const mit = ervek[0] ?? '';
      if (mit === 'hirdetes') {
        const n = parseInt(ervek[1], 10);
        if (!Number.isInteger(n) || n < 0) {
          throw new Error('Hány vállalt szeletet hirdessen ez a készülék? (0 = csak a gyökér-darabot)'
            + '\n  node koino.js cimjegyzek hirdetes <0..' + SZELET_HIRDETES_KORLAT + '>');
        }
        const ertek = Math.min(n, SZELET_HIRDETES_KORLAT);
        await writeFile(cimjegyzekBeallitasFajl(), JSON.stringify({ szeletHirdetes: ertek }), 'utf8');
        kiir(SZIN.jo + '✓ ez a készülék ' + (ertek ? ertek + ' vállalt szeletet is hirdet' : 'csak a gyökér-darabját hirdeti')
          + SZIN.vege + SZIN.halvany + '  (helyi beállítás — nem esemény, nem terjed; egy téma ~0,65 MB/nap)'
          + SZIN.vege);
        break;
      }
      if (mit === 'hirdet') {
        const port = parseInt(ervek[1], 10) || ALAP_PORT;
        const h = await cimjegyzekHirdetese(port);
        kiir(SZIN.vastag + 'HIRDETÉS a DHT-n (port ' + port + ')' + SZIN.vege);
        for (const e of h.eredmeny) {
          // ⭐⭐ D130 (④a): a koinon kosara a mélységével és a sorszámával (a kulcsa csupa nulla elöl — abból semmi nem látszana)
          const kd = e.fajta === 'szelet' ? koinonDarabBol(e.kulcs) : null;
          // ⭐⭐ D130 (④b): a kosár látott tartói (a hirdetés találatából)
          const ksz = kd ? (h.kosarak ?? []).find((x) => x.kulcs === e.kulcs) : null;
          // ⭐⭐ D130 (④c4): az örökölt kosárnál az átadás sora is
          kiir('  ' + (e.tarolta > 0 ? SZIN.jo + '✓' : SZIN.nem + '✗') + SZIN.vege + ' '
            + (kd ? 'koinon-kosár ' + kd.melyseg + ':' + kd.darab + (ksz ? ' (' + kosarSzamlalasSzovege(ksz)
              + (ksz.orokolt ? '; örökölt — nélkülem is megvolt ' + ksz.sor + '/' + KOINON_ATADAS_SOR + ' ellenőrzésen' : '') + ')' : '')
              : e.fajta + ' ' + (e.fajta === 'szelet' ? e.kulcs.slice(0, 12) + '…' : e.kulcs)) + SZIN.halvany + '  · ' + e.tarolta
            + '/' + e.probalt + ' gép tárolta' + SZIN.vege);
        }
        for (const x of h.atadott ?? []) {
          const d = koinonDarabBol(x.kulcs);
          kiir(SZIN.jo + '  🧺 az örökölt ' + d.melyseg + ':' + d.darab + ' kosarat átadtam: nélkülem is a cél látszott ' + KOINON_ATADAS_SOR
            + ' egymás utáni ellenőrzésen (KO18 (C))' + SZIN.vege);
        }
        if (!h.eredmeny.some((e) => e.probalt > 0)) {
          kiir(SZIN.nem + '  A DHT most nem érhető el — egyetlen gép sem felelt (ez nem azt jelenti, hogy senki nem'
            + ' tárolná).' + SZIN.vege);
        }
        kiir(SZIN.halvany + '  forgalom: ' + ((h.forgalom.ki + h.forgalom.be) / 1024).toFixed(1) + ' KB' + SZIN.vege);
        break;
      }
      if (mit === 'keres' || mit === 'gyoker') {
        // A keresendő témák: egy szelet, vagy a gyökér egy darabja (a szomszédos mélységekkel együtt — a
        // mélység a legfelső szintű gondolatok számából jön, és ez két gépen eltérhet).
        let probak;
        if (mit === 'keres') {
          const az = ervek[1];
          if (!az) throw new Error('Melyik szelet tartóit keressem?\n  node koino.js cimjegyzek keres <azonosító>');
          probak = [{ cimke: 'szelet ' + az.slice(0, 12) + '…', tema: temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', az, n)) }];
        } else {
          const m = (await gyokerMelysegem()).melyseg;
          const sajat = sajatGyokerDarabjai((await tablaKulcsBiztositasa()).alairoNyilvanos, m, 1)[0];
          // ⭐ D106: a darab száma BigInt (a mélység a koino saját határáig mehet — `GYOKER_MAX_MELYSEG`).
          const d = ervek[1] === undefined ? sajat : /^\d+$/.test(ervek[1]) ? BigInt(ervek[1]) : -1n;
          const darabSzam = 1n << BigInt(m);
          if (d < 0n || d >= darabSzam) {
            throw new Error('A gyökér-darab sorszáma 0 és ' + (darabSzam - 1n) + ' között (mélység: ' + m + ')');
          }
          const parok = [[m, d]];
          if (m > 0) parok.push([m - 1, d >> 1n]);
          if (m < GYOKER_MAX_MELYSEG) parok.push([m + 1, d * 2n], [m + 1, d * 2n + 1n]);
          probak = parok.map(([mm, dd]) => ({ cimke: 'gyökér ' + mm + ':' + dd,
            tema: temaValtozatai((n) => gyokerDarabTemaja(KOINO, mm, dd, n)) }));
        }
        kiir(SZIN.vastag + 'KERESÉS a DHT-n' + SZIN.vege);
        for (const pr of probak) {
          const tarsak = await cimjegyzekKeresese(pr.tema);
          kiir('  ' + pr.cimke + ': ' + (tarsak.length ? SZIN.jo + tarsak.length + ' hirdető' + SZIN.vege
            : SZIN.halvany + 'senki' + SZIN.vege));
          for (const t of tarsak) kiir('    ' + t.cim + ' ' + t.port);
          if (tarsak.length) break;
        }
        kiir(SZIN.halvany + '  (a cím csak jelölt: név nélküli, bizalom nem jár vele — a csere kapuja dönt)' + SZIN.vege);
        break;
      }
      if (mit) throw new Error('Ismeretlen: cimjegyzek ' + mit
        + '\n  node koino.js cimjegyzek [hirdet [port] | keres <azonosító> | gyoker [darab] | hirdetes <n>]');
      const { temak, legfelso, melyseg: gyM, sajatMelyseg: gyS, tanultMelyseg: gyT, szeletHirdetes } = await sajatHirdetendoTemak();
      kiir(SZIN.vastag + 'CÍMJEGYZÉK (D91)' + SZIN.vege + SZIN.halvany + '  — a fő út a fa és a raj; ez a DHT-rész'
        + SZIN.vege);
      kiir('  legfelső szintű gondolatok (becslés a darabomból — D95/4): ' + legfelso + ' → a gyökér-darab mélysége: ' + gyM
        + (gyT && gyM > gyS ? ' (a társaimtól tanulva — D110: ' + gyT.tarsak + ' friss társ mediánja ' + gyT.median
          + '; a saját becslésem ' + gyS + ')' : ''));
      kiir('  szeletenkénti hirdetés (helyi beállítás): ' + szeletHirdetes);
      kiir('  amit ' + Math.round(HIRDETES_KOZ / 60000) + ' percenként hirdetek (az őrjárat):');
      for (const t of temak) {
        kiir('    ' + t.fajta + ' ' + (t.fajta === 'szelet' ? t.kulcs.slice(0, 12) + '…' : t.kulcs));
      }
      break;
    }

    case 'kerelem': {
      // ===== ⭐⭐ D92/6: A KÉRELEM — fejlécek (mintákkal ellenőrizve) vagy törzs, egy társtól =====
      //
      // node koino.js kerelem fejlecek <azonosító|gyoker> [cím] [port] [n] [d]
      // node koino.js kerelem torzs <azonosító> [cím] [port]
      // node koino.js kerelem                       — a függő és a kész kérelmek
      // ⭐ Ami jön, ugyanazon a kapun megy be (3. szabály), az ÁTMENETI tárba (B/2); a bemondott össz-pont a helyi
      // gyorsítótárba (a nem tartott entitások rendezéséhez). ⭐⭐ D92/1: CÍM NÉLKÜL a kérelem FÜGGŐ lesz — a tartóit a
      // G adja (a raj, a DHT), a kopogtató témáikon bejelentkezünk, és az őrjárat a következő buliban kéri.
      if (!ervek[0]) {
        const ny = lejartakKivetele(await kerelmekOlvasasa(), Date.now());
        await kerelmekIrasa(ny);
        kiir(SZIN.vastag + 'FÜGGŐ KÉRELMEK: ' + ny.fuggo.length + SZIN.vege + SZIN.halvany
          + '  (az őrjárat a célokra kopog; a tartók a kopogtató témáikon látják, hogy kérünk)' + SZIN.vege);
        for (const x of ny.fuggo) {
          kiir('  ' + x.fajta + ' ' + (x.kulcs === GYOKER_KULCS ? 'gyökér' : x.kulcs.slice(0, 12) + '…') + SZIN.halvany + '  · '
            + x.celok.length + ' cél · ' + x.kopogtatok.length + ' kopogtató téma · ' + x.probalt + ' próba · '
            + new Date(x.ido).toLocaleTimeString('hu-HU') + SZIN.vege);
        }
        kiir(SZIN.vastag + 'KÉSZ (legutóbbiak): ' + ny.kesz.length + SZIN.vege);
        for (const x of ny.kesz.slice(-10)) {
          kiir('  ' + x.fajta + ' ' + (x.kulcs === GYOKER_KULCS ? 'gyökér' : String(x.kulcs).slice(0, 12) + '…') + SZIN.halvany
            + '  · ' + x.eredmeny + ' · ' + new Date(x.ido).toLocaleTimeString('hu-HU') + SZIN.vege);
        }
        break;
      }
      const fajta = ervek[0];
      const kulcsErv = ervek[1];
      const kulcs = kulcsErv === 'gyoker' ? GYOKER_KULCS : kulcsErv;
      // ⭐ D102: az 5. érv `mely` (vagy `m`, `1`) — a tartó maga jár be (a régi `d` helyett).
      const k = kerelemAlakja({ fajta, kulcs, n: parseInt(ervek[4], 10), m: ['mely', 'm', '1'].includes(String(ervek[5] ?? '')) });
      // ⚠️ A szelet címmel a `hozd` (az közvetlen); cím NÉLKÜL a szelet is függő kérelem lehet (továbbadható — D92/1 (c)).
      if (!k || (k.fajta === 'szelet' && ervek[2])) {
        throw new Error('Mit kérjek, és miről?'
          + '\n  node koino.js kerelem fejlecek <azonosító|gyoker> [cím] [port] [n] [mely]'
          + '\n  node koino.js kerelem torzs <azonosító> [cím] [port]'
          + '\n  node koino.js kerelem szelet <azonosító>   (cím nélkül: függő, továbbadható)'
          + '\n  (egy szelet eseményei egy címről: node koino.js hozd <azonosító> <cím> [port])');
      }
      const cimek = ervek[2]
        ? [{ hoszt: ervek[2], port: parseInt(ervek[3], 10) || ALAP_PORT }]
        : tarsakSorrendje(await tarsakTarolo().olvas()).map((c) => ({ hoszt: c.hoszt, port: Number(c.port) }));
      if (!ervek[2]) {
        // ===== ⭐⭐ D92/1: CÍM NÉLKÜL — a függő kérelem a G tartóival, és a kopogtatás =====
        // A célok: a raj (a tartók készülék-azonosítóval — a kopogtató témájuk ebből számítható), a DHT hirdetői (csak
        // cím — nekik a hirdetett téma párján jelentkezünk), és az induló címek. ⚠️ A port a futó kapué (`kapu.json`): a
        // kopogásra az őrjárat felel — és a saját körében újra be is jelenti magát. ⛔ Feljegyzett port nélkül NEM jelentkezünk
        // (`feljegyzettKapuPort` — az alapport egy másik mappa őrjáratáé is lehet; 2026-12-01).
        const { r, kopogtatok } = await fuggoKerelemFelvetele(k, { cimek, dht: true });
        const bejelentoPort = await feljegyzettKapuPort();
        // A kopogtató témákon most is bejelentkezünk (az őrjárat ~20 percenként megismétli).
        let bejelentve = 0;
        if (bejelentoPort) {
          try {
            const kliens = await tablaKliens();
            try {
              for (const kt of kopogtatok) {
                if ((await temakBejelentese(kliens, temaValtozatai((n) => kopogtatoTemaBuffer(kt, n)), bejelentoPort)).tarolta > 0) bejelentve++;
              }
              await dhtIsmertekMentese(kliens);
            } finally { kliens.bezar(); }
          } catch { /* a DHT segédeszköz */ }
        }
        const fuggo = r.nyilvantartas.fuggo.find((x) => x.az === r.az);
        kiir(SZIN.vastag + 'FÜGGŐ KÉRELEM: ' + k.fajta + ' ' + (k.kulcs === GYOKER_KULCS ? 'a gyökér' : k.kulcs.slice(0, 12) + '…')
          + SZIN.vege + SZIN.halvany + (r.uj ? '' : '  (már függött — kiegészítve)') + SZIN.vege);
        kiir('  ' + fuggo.celok.length + ' cél · ' + fuggo.kopogtatok.length + ' kopogtató téma ('
          + (bejelentoPort ? bejelentve + ' témán jelentkeztem a DHT-n, a ' + bejelentoPort + '-es porttal' : 'a DHT-n most nem jelentkeztem') + ')');
        if (!bejelentoPort) kiir(SZIN.halvany + '  ' + KOPOGTATO_NINCS_PORT + SZIN.vege);
        kiir(SZIN.halvany + '  Az őrjárat a következő buliban kéri; a tartó a kopogtató témáján látja, hogy kérünk, és ő is'
          + ' kopog. Az állás: node koino.js kerelem' + SZIN.vege);
        break;
      }
      const megvan = k.fajta === 'fejlecek' ? (await kepetKeszit()).esemenyek.map((e) => e.azonosito).slice(-5000) : [];
      const azonossag = await azonossagBeallitasa();
      const { kapu } = await keziKapuNyitasa((halo, t) => kerelemUdpResen(halo, t.cim, t.port, KOINO, k, {
        ...azonossag,
        mintaValaszto: (valasz) => mintaKeres(valasz), megvan,
        blob: fajlBlobTarolo(KOINO), korlat: FAJL_KORLAT, torzsElvart: (k) => torzsElvartja(k, true),   // ⭐ D120: a kimondott kérés a teljes törzs
        kozosMunka: fajlMunkak, forras: t.cim + ':' + t.port
      }));
      let kor;
      try {
        kor = await kapu.kopog(cimek.map((c) => ({ cim: c.hoszt, port: c.port })), { idokorlat: KEZI_KOPOGAS_MS });
      } finally {
        kapu.zar();
      }
      const siker = kor.eredmenyek.find((e) => e.ok && e.eredmeny?.kiszolgalta);
      for (const e of kor.eredmenyek) if (!e.ok) kiir(SZIN.halvany + '  · ' + e.cel.cim + ' ' + e.cel.port + ' — ' + e.hiba + SZIN.vege);
      if (!siker) {
        // ⭐ D109 (KK6): a tartó kerete most nem enged — ezt kimondja (nem „nem tartja”).
        const kesobb = kor.eredmenyek.find((e) => e.ok && e.eredmeny?.kesobb);
        if (kesobb) {
          kiir(SZIN.halvany + '⏸ A tartó most nem szolgál ki (a kiszolgálási kerete betelt) — próbáld újra '
            + kesobb.eredmeny.kesobb + ' mp múlva, vagy egy másik tartónál.' + SZIN.vege);
          break;
        }
        kiir(SZIN.nem + 'Senki nem szolgálta ki a kérelmet' + SZIN.vege + SZIN.halvany
          + ' (nem érhető el, vagy nem tartja — kívülről a kettő nem különböztethető meg).' + SZIN.vege);
        break;
      }
      const r = siker.eredmeny;
      const adat = adatMennyiseg({ bajtKuldott: (r.bajtKuldott ?? 0) + (r.bajtKapott ?? 0) });

      if (k.fajta === 'torzs') {
        const megjott = r.fajlok.filter((f) => f.kesz).length;
        kiir(SZIN.vastag + 'TÖRZS: ' + kulcs.slice(0, 12) + '…' + SZIN.vege + SZIN.halvany + '  (' + siker.cim + ', ' + adat + ')'
          + SZIN.vege);
        if (!r.lenyomatok.length) {
          kiir(SZIN.nem + '  A társ nem adta ki a törzset' + SZIN.vege + SZIN.halvany
            + ' (D84/1: csak a vállaló adja — ő nem vállalja, vagy nincs meg nála).' + SZIN.vege);
        } else {
          kiir('  ' + megjott + '/' + r.lenyomatok.length + ' fájl megvan' + SZIN.halvany
            + (r.fajlok.some((f) => f.megvolt) ? ' (ebből ' + r.fajlok.filter((f) => f.megvolt).length + ' már megvolt)' : '')
            + SZIN.vege);
        }
        // ⭐ D112 ①: a nem vállalt törzs a fájl-tár keretén belül (a most érkezett friss, nem megy).
        try { await fajlTarTakaritasa(); } catch { /* nem dönti el a kérelmet */ }
        break;
      }

      // ----- FEJLÉCEK: az ellenőrzés, és ami átment, az átmeneti tárba + a bemondások közé (a közös út) -----
      const { e, bevett } = await fejlecValaszFeldolgozasa(r);

      kiir(SZIN.vastag + 'FEJLÉCEK: ' + (kulcs === GYOKER_KULCS ? 'a gyökér' : kulcs.slice(0, 12) + '…') + SZIN.vege
        + SZIN.halvany + '  (' + siker.cim + ', ' + adat + ' · ' + bevett + ' esemény az átmeneti tárba)' + SZIN.vege);
      const sor = (t, behuz) => {
        const ered = e.tetelek.get(t.az);
        const jel = !ered?.rendben ? SZIN.nem + '✗ ' + (ered?.ok ?? 'hibás') + SZIN.vege
          // ⭐ D116: az ellenőrzött minták a pont-eseményesek ÉS a darab-minták (a gyerek születésével) együtt
          : ered.mintazott ? SZIN.jo + '✓ ellenőrizve (' + (ered.minta.ellenorzott + (ered.minta.darabEllenorzott ?? 0))
            + ' minta)' + SZIN.vege
            : SZIN.halvany + (t.forras === 'bemondott' ? 'bemondás (a tartója sem tartja)' : 'bemondás') + SZIN.vege;
        const cim = t.letrehozo?.adat?.cim ?? (t.letrehozo?.tipus === 'Javaslat' ? (t.letrehozo?.adat?.fajta === 'altalanos' ? '(általános javaslat)' : '(szerkesztési javaslat)') : '');
        // ⭐ D116: és hány entitás van alatta (a tartó szerint; „+”, ha ő maga sem tudja pontosan)
        kiir(behuz + SZIN.halvany + t.az.slice(0, 8) + SZIN.vege + '  ' + cim + SZIN.halvany + '  · össz-pont ' + t.osszPont
          + (Number.isSafeInteger(t.ad) ? ' · alatta ' + t.ad + (t.adb ? '+' : '') : '')
          + (t.felkerult ? ' · felkerült' : '') + SZIN.vege + '  ' + jel);
      };
      // ⭐ D102: egy lista, össz-pont szerint csökkenően; a mélyebb tételt a szülője alá húzzuk be.
      const melyseg = new Map([[kulcs, 0]]);
      for (const t of r.valasz?.lista ?? []) {
        const mm = (melyseg.get(t.sz ?? GYOKER_KULCS) ?? 0) + 1;
        melyseg.set(t.az, mm);
        sor(t, '  ' + '    '.repeat(Math.max(0, mm - 1)));
      }
      if (r.valasz && r.valasz.teljes === false) {
        kiir(SZIN.halvany + '  … a lista folytatható (a következő az utolsó tétel után jönne)' + SZIN.vege);
      }
      if (e.hibas) kiir(SZIN.nem + '  ' + e.hibas + ' tétel nem ment át az ellenőrzésen — nem vettük be.' + SZIN.vege);
      break;
    }

    case 'profil': {
      // ===== ⭐⭐ D93/5: A PROFIL (D28 a D88 alakjában) — a darab sózva a fájl-tárba, az esemény csak a lenyomatot =====
      // node koino.js profil nev="Kovács Anna" telepules=Pécs
      const mezok = {};
      for (const e of ervek) {
        const i = e.indexOf('=');
        if (i > 0) mezok[e.slice(0, i)] = e.slice(i + 1);
      }
      const { allapot } = await kepetKeszit();
      const varja = allapot.koino?.profil ?? [];
      const hianyzik = varja.filter((m) => !mezok[m]);
      if (!Object.keys(mezok).length || hianyzik.length) {
        throw new Error('Mit írjak a profilodba?' + (varja.length ? ' (a koino ezeket várja: ' + varja.join(', ') + ')' : '')
          + '\n  node koino.js profil ' + (varja.length ? varja : ['nev']).map((m) => m + '=...').join(' '));
      }
      const e = await profilMegadasa(kornyezet, mezok);
      kiir('A profilod megvan — a lenyomata: ' + e.adat.lenyomat.slice(0, 12) + '…');
      kiir(SZIN.halvany + 'Az esemény csak a sózott lenyomatot hordozza (D88); a név és a település a fájl-táradban él,'
        + ' és törölhető. A meghívód ezt a lenyomatot tanúsítja (D28/2).' + SZIN.vege);
      break;
    }

    case 'tagsag': {
      // ===== ⭐⭐ D93: A TAGSÁGOM — a láncom mélysége, és a tagsági csomag kiadása (a saját azonosság-szeletembe) =====
      const h = await sajatHorgonyom();
      const hb = h ? null : (await meghivomOlvasasa())?.bekapcsolodas;
      if (azonositoAlaku(hb?.szulo)) {
        // ⭐⭐ D132 (①c (A)): a meghívóm bekapcsolódásra szól — a koino születésére vár (vagy nem ment: kimondva)
        kiir(hb.hiba ? SZIN.nem + 'A bekapcsolódás nem ment: ' + hb.hiba + SZIN.vege
          : SZIN.halvany + 'A bekapcsolódásod a koino születésére vár — az első csere hozza, utána az őrjárat magától bekapcsolódik.' + SZIN.vege);
        break;
      }
      if (!h) { kiir(SZIN.nem + 'Még nincs belépésed: node koino.js belep' + SZIN.vege); break; }
      const r = await tagE(tar, KOINO, h);
      kiir((r.igen ? SZIN.jo + '✔ tag' : (r.ellenorizheto ? SZIN.nem + '✘ nem tag' : SZIN.halvany + '? nem ellenőrizhető'))
        + SZIN.vege + SZIN.halvany + '  ' + r.ok + SZIN.vege);
      // ⭐ (2026-12-10): a meghívóm már elfogyott (a meghívó gépe mondta) — mit tegyek
      const mf = r.igen ? null : await meghivomOlvasasa();
      if (mf?.elfogyott) {
        kiir(SZIN.nem + '  ⚠ A meghívódat már más felhasználta (vagy visszavonták) — kérj SAJÁT meghívót attól, aki meghívott, '
          + 'és azt másold be: a mostani belépésed és az azonosságod megmarad' + SZIN.vege);
      }
      if (r.igen) {
        const c = await tagsagiCsomagKiadasa(kornyezet);
        kiir(SZIN.halvany + '  tagsági csomag: ' + c.ok + (c.kiadva ? ' — a saját azonosság-szeletedben; aki elkéri, az ősök'
          + ' szeletei nélkül is ellenőrizhet (D93/2)' : '') + SZIN.vege);
      }
      // ⭐ D94: ha 2. lépcsős vagyok, a tanúsításaim bemondása (a szúrópróba csak a bemondottat követi).
      const l = await lepcso2E(tar, KOINO, h);
      if (l.igen) {
        const b = await lepcsoBemondasKiadasa(kornyezet);
        kiir(SZIN.halvany + '  2. lépcső: ' + l.ok + ' · bemondás: ' + b.ok + SZIN.vege);
      }
      // ⭐ D95/2: akiknek a tagságát a szeleteimben még nem tudom (a cserében kérem a csomagjukat).
      const fuggo = await tagsagKerdes.fuggoDarab();
      if (fuggo) kiir(SZIN.halvany + '  ' + fuggo + ' szerző tagsága függőben — a következő cserében kérem a csomagjukat' + SZIN.vege);
      break;
    }

    case 'jelzes': {
      // ===== ⭐⭐ D93/6 (E6): A KONTRASZT-JELZÉS KÉRÉSRE — bárkiről, a szeleteiből =====
      // node koino.js jelzes [horgony]
      // Aki a felhatalmazásáról dönt, ebből látja, kiket tanúsított, és azoknak van-e önálló életük — a tanúsító
      // azonosság-szeletéből (a hozzá bejelentett tanúsításai) és a tanúsítottak szeleteiből. Ami nincs meg, azt
      // megnevezi (a `hozd` elhozza). ⛔ SZÁM, nem ítélet (D19, D46): a döntés emberi.
      const nezoTar = ketTarNezet(tar, atmeneti);
      let h = null;
      if (ervek[0] && /^[A-Za-z0-9_-]{43}$/.test(ervek[0])) h = ervek[0];
      else if (ervek[0]) h = feloldas(ervek[0], await horgonyok());
      else h = await sajatHorgonyom();
      if (!h) throw new Error('Kiről? node koino.js jelzes <horgony> (vagy belep, és a sajátodról)');
      const szal = await onalloSzalak(nezoTar, KOINO, h);
      kiir(SZIN.vastag + 'JELZÉS' + SZIN.vege + SZIN.halvany + '   ' + h.slice(0, 8) + '…' + SZIN.vege);
      if (!szal.ellenorizheto) {
        kiir(SZIN.halvany + '  ? nem ellenőrizhető — a horgonya nincs meg: node koino.js hozd ' + h + SZIN.vege);
        break;
      }
      kiir('  önálló szálai: ' + szal.osszes + SZIN.halvany + '  (róla: ' + szal.rolam + ' · tőle: ' + szal.tole
        + ' · kölcsönös bemutatkozás: ' + szal.bemutatkozas + ') · legalább ' + szal.aktivitas + ' eseménye' + SZIN.vege);
      const m = await megbizasAllapota(nezoTar, KOINO, h);
      kiir('  megbízás: ' + m.felhatalmazasok + '-en bízták rá a tanúsítást' + SZIN.halvany
        + (m.visszavontak ? ' (' + m.visszavontak + ' visszavonva)' : '') + ' · ' + m.tanusitasok + ' tanúsítást adott · '
        + m.elismeresek + ' buli-elismerés' + SZIN.vege);
      const t = await tanusitoiTorlodas(nezoTar, KOINO, h);
      if (t.tanusitott) {
        kiir('  akiket tanúsított: ' + t.tanusitott + ' · ebből önálló élet nélkül: ' + t.magukbanAllok
          + (t.hianyzoSzeletek.length ? SZIN.halvany + ' · ' + t.hianyzoSzeletek.length + ' szelete hiányzik (nem számolva):'
            + SZIN.vege : ''));
        for (const az of t.hianyzoSzeletek.slice(0, 5)) {
          kiir('    ' + SZIN.halvany + 'node koino.js hozd ' + az + SZIN.vege);
        }
        if (t.hianyzoSzeletek.length > 5) kiir('    ' + SZIN.halvany + '… és még ' + (t.hianyzoSzeletek.length - 5) + SZIN.vege);
      }
      kiir(SZIN.halvany + '  ⚠️ Ez SZÁM, nem ítélet — a koino bejelent, nem bíráskodik (D19); a megbízásról ember dönt (D46).'
        + SZIN.vege);
      break;
    }

    case 'vallalas': {
      // ===== ⭐ B/1–B/2: MIT TARTOK — a vállalásom és az átmeneti tár (4. szabály: bele lehet látni) =====
      const { allapot } = await kepetKeszit();
      const v = await sajatVallalasa(allapot);
      const pontosak = [...v.pontok.entries()].filter(([, p]) => p > 0);
      // ⭐ D95/1: a két fok — melyiket tartom egészében, melyiket összegezve.
      const kf = await ketFokAllapota(allapot);
      const osszT = await kf.tarolo.olvas();
      const osszegzoDb = [...kf.fokok.values()].filter((f) => f === 'osszegzo').length;
      // ⭐ D97: a részvételem a cserében (a szigorú (b) — vagy „mindent”).
      const reszvetel = await reszvetelHalmazom(kf);
      kiir(SZIN.vastag + 'VÁLLALOM (tartós tár): ' + v.szeletek.size + ' szelet' + SZIN.vege);
      kiir(SZIN.halvany + '  ' + pontosak.length + ' tudatpontos · ' + v.azonossag.length + ' azonosság-szelet'
        + (v.koinoSzuletes ? ' · a koino születése' : '')
        + (v.kifuto.size ? ' · ' + v.kifuto.size + ' kifutó (a pontomat levettem, de még követem — D104)' : '')
        + ' · ' + osszegzoDb + ' összegezve (nagy, a küszöb: '
        + KETFOK.kuszob + ' esemény)' + ((await kiszolgalasBeallitas()).mindent ? ' · „mindent” beállítás (D83/2)' : '')
        + SZIN.vege);
      kiir(SZIN.halvany + '  a cserében: ' + (reszvetel ? reszvetel.size + ' szeletben veszek részt (a szigorú (b) — D97)'
        : 'mindenben részt veszek („mindent”)') + SZIN.vege);
      // ⭐⭐ D130 (③c): a koinon darabom — a mélysége az ismert tagokból, és amit belőle tartok.
      const knV = await koinonMelysegem();
      const koinonbol = (await tar.bejelentesek(KOINON_KULCS)).filter((e) => esemenyKoinoja(e) === KOINO && knV.tartja(e));
      // ⭐⭐ D130 (③f): az `r` a koino születéséből (a szabályai között: koinonPeldany)
      kiir(SZIN.halvany + '  a koinon darabja: ' + knV.melyseg + '. mélység (' + knV.tagok + ' ismert tag, r = ' + knV.r
        + (knV.melyseg ? ' — 2^' + knV.melyseg + ' darabból egy' : ' — egy darab: az egész koinon') + ') · '
        + new Set(koinonbol.filter((e) => KOINON_TIPUSOK.has(e.tipus)).map((e) => szelet(e))).size + ' általános egyezmény, '
        + koinonbol.filter((e) => KOINON_TIPUSOK.has(e.tipus)).length + ' esemény · '
        // ⭐⭐ D130 (③e): a kézikönyv is a darabokban — a darabomba eső bejegyzések és az eseményeik
        + (await kezikonyvBejegyzeseim()).length + ' kézikönyv-bejegyzés, ' + koinonbol.filter((e) => !KOINON_TIPUSOK.has(e.tipus)).length
        + ' kézikönyv-esemény (D130)' + SZIN.vege);
      // ⭐⭐ D130 (④a): a kosaraim a DHT-n — a kosár kérője így a társaim nélkül is eléri
      // ⭐⭐ D130 (④d1): a még üres segítő kosarat nem hirdetem (kimondva, hogy vár)
      const knHK = await koinonHirdetettKosaraim();
      const knHirdetes = koinonHirdetendoTemak({ koino: KOINO, kosarak: knHK.hirdetett });
      const knVaro = koinonHirdetendoTemak({ koino: KOINO, kosarak: knHK.varo });
      const knJel = (t) => { const d = koinonDarabBol(t.kulcs); return d.melyseg + ':' + d.darab; };
      kiir(SZIN.halvany + '  a koinon a DHT-n: ' + (knHirdetes.length
        ? knHirdetes.length + ' kosaramat hirdetem (' + knHirdetes.map(knJel).join(', ') + ' — az őrjárat címjegyzék-körében, ~20 percenként; D130 ④a)'
        : 'nem hirdetem — egy darab van (az egész koinon), azt minden tag tartja')
        + (knVaro.length ? ' · ' + knVaro.length + ' segítő kosaram még nem (' + knVaro.map(knJel).join(', ') + ' — még nincs belőle eseményem; D130 ④d1)' : '')
        + SZIN.vege);
      // ⭐⭐ D130 (④b): a kosaraim tartói — a legutóbbi számlálás (az őrjárat címjegyzék-köre, vagy a `cimjegyzek hirdet` írja)
      if (knHirdetes.length) {
        const szamlalt = (await koinonTartokTarolo(KOINO).olvas()).kosarak;
        for (const t of knHirdetes) {
          const d = koinonDarabBol(t.kulcs);
          const x = szamlalt[t.kulcs];
          kiir(SZIN.halvany + '    ' + d.melyseg + ':' + d.darab + (t.kulcs === knV.darab ? '' : x?.orokolt ? ' (örökölt — D130 ④c4)'
            : ' (segítő — D130 ④c1)') + ': ' + (x && Number.isFinite(x.latott) && Number.isFinite(x.cel)
            ? kosarSzamlalasSzovege(x) + ' (' + Math.max(0, Math.round((Date.now() - (x.ido ?? 0)) / 60000)) + ' perce számoltam; D130 ④b)'
            : 'a tartóit még nem számoltam — az őrjárat címjegyzék-köre számolja (D130 ④b)') + SZIN.vege);
        }
      }
      for (const [az, p] of pontosak.sort((a, b) => b[1] - a[1])) {
        const o = kf.fokok.get(az) === 'osszegzo' ? osszT.szeletek[az] : null;
        kiir('  ' + SZIN.halvany + az.slice(0, 8) + SZIN.vege + '  ' + (allapot.entitasok.get(az)?.cim ?? '(ismeretlen)')
          + SZIN.halvany + '  · ' + p + ' pont'
          + (kf.fokok.get(az) === 'osszegzo'
            ? ' · összegezve' + (o?.gyoker ? ' (ellenőrzött gyökér: ' + o.osszPont + ' össz-pont, ' + o.darab + ' levél)'
              : ' (még nincs ellenőrzött gyökér)')
            : ' · ' + (kf.jegyzek.get(az) ?? 0) + ' esemény')
          + SZIN.vege);
      }
      // ⭐ D104: a kifutó szeletek — meddig követem még őket.
      for (const [az, lejar] of [...v.kifuto.entries()].sort((a, b) => a[1] - b[1])) {
        kiir('  ' + SZIN.halvany + az.slice(0, 8) + SZIN.vege + '  ' + (allapot.entitasok.get(az)?.cim ?? '(már nem látszik)')
          + SZIN.halvany + '  · kifut: a pontomat levettem, még követem eddig: ' + new Date(lejar).toLocaleString('hu-HU')
          + SZIN.vege);
      }
      // ⭐ D95/3: a saját eseményeim a nem egészében tartott szeletekben, amiket még egy tartó sem vett át (csak küldő út).
      const gyV = await gyokerMelysegem();
      const varo = await (sajatKuldo({ tar, koino: KOINO, szerzo, kulcsai: kuldoKulcsai(gyV, knV),
        halmazkent: async (k) => (gyokerDarabBol(k) ? gyV.darabok.has(k) : koinonDarabBol(k) ? knV.reszvetel.has(k)
          : v.szeletek.has(k) && kf.fokok.get(k) !== 'osszegzo'),
        kezbesitett: async () => new Set(Object.keys((await kezbesitesTarolo(KOINO).olvas()).kezbesitve)) })).lista();
      const varoDb = varo.reduce((n, x) => n + x.sajat.length, 0);
      if (varoDb) {
        kiir(SZIN.halvany + '  ' + varoDb + ' saját eseményem vár kézbesítésre ' + varo.length + ' szeletben (amit nem tartok'
          + ' egészében — a cserében felajánlom, amíg egy tartó át nem veszi; D95/3)' + SZIN.vege);
      }
      const atm = atmeneti.szeletek().sort((a, b) => (b.megnezve ?? 0) - (a.megnezve ?? 0));
      kiir();
      kiir(SZIN.vastag + 'ÁTMENETI TÁR (csak láttam — eldobható): ' + atm.length + ' szelet, '
        + (atmeneti.meret() / 1024).toFixed(1) + ' KB' + SZIN.vege);
      for (const s of atm) {
        kiir('  ' + SZIN.halvany + (s.kulcs || '(gyökér)').slice(0, 8) + SZIN.vege + '  '
          + (allapot.entitasok.get(s.kulcs)?.cim ?? '(nem gondolat-szelet)') + SZIN.halvany + '  · ' + s.darab
          + ' esemény · megnézve: ' + (s.megnezve ? new Date(s.megnezve).toLocaleString('hu-HU') : '—') + SZIN.vege);
      }
      break;
    }

    case 'tarsak': {
      // ⭐ D33: nem az a kérdés, hogy egy adott gépet elérünk-e, hanem hogy a hálózat
      // összefüggő marad-e. ⭐ A D69/2 óta ez az INDULÓ CÍMEK listája: amit te adtál meg
      // (`tars`) vagy a helyi felfedezés talált — az első találkozáshoz. Más készüléktől
      // tanult cím nem kerül ide (azt a friss UDP-jegyzék és a kötések viszik).
      const tarolo = tarsakTarolo();
      const lista = tarsakSorrendje(await tarolo.olvas());

      kiir(SZIN.vastag + 'TÁRSAK' + SZIN.vege + SZIN.halvany
        + '   (az induló címeid — ezekre kopog a `csere` és az őrjárat, UDP-n)' + SZIN.vege);
      if (!lista.length) {
        kiir(SZIN.halvany + '  (üres) — vegyél fel egyet: node koino.js tars <cím> [port] [név]'
          + SZIN.vege);
      }
      // ⭐ MEGJELÖLJÜK A SAJÁT CÍMÜNKET. Az új kód már nem TANULJA meg magát, de a régebben
      // felvett bejegyzés ott marad — és magától nem tűnik el (4. szabály: törölni csak
      // kézzel lehet). Enélkül a gazdájának esélye sincs észrevenni, hogy a készülék
      // minden körben önmagát hívogatja.
      const sajatak = await sajatOsszesCim();
      let sajatDb = 0;

      for (const t of lista) {
        const mienk = sajatCimE(t.hoszt, sajatak);
        if (mienk) sajatDb++;
        const allapotSzoveg = t.utoljara
          ? SZIN.jo + 'sikerült ' + new Date(t.utoljara).toLocaleString('hu-HU') + SZIN.vege
          : (t.sikertelen
            ? SZIN.nem + t.sikertelen + '× nem sikerült' + SZIN.vege
            : SZIN.halvany + 'még nem próbáltuk' + SZIN.vege);
        kiir('  ' + t.hoszt + ' ' + t.port
          + (t.nev ? SZIN.halvany + '  „' + t.nev + '"' + SZIN.vege : '')
          + '  ' + allapotSzoveg
          + (mienk ? SZIN.nem + '  ⚠ EZ TE VAGY' + SZIN.vege : ''));
      }

      if (sajatDb) {
        kiir();
        kiir(SZIN.nem + '⚠ ' + sajatDb + ' bejegyzés a SAJÁT címed — a készülék önmagát hívja.'
          + SZIN.vege);
        kiir(SZIN.halvany + '  Levétel: node koino.js tars torol <cím> <port>' + SZIN.vege);
      }
      kiir();
      kiir(SZIN.halvany + 'A fájl kézzel is szerkeszthető: ' + tarolo.fajl + SZIN.vege);
      break;
    }

    case 'tars': {
      // ⚠️ MINDEN ÍRÁS A `modosit()`-ON ÁT (2026-09-23) — a kézi utak is. Ma külön
      // folyamatban futnak, tehát a sor nem véd itt semmit; ⭐ de *ha a hívóra bíznánk,
      // az egyik út megtenné, a másik elfelejtené* — és egy későbbi átszervezés csendben
      // egy folyamatba hozhatja őket az őrjárattal.
      // ⭐ D119 (⑥): a lap („Társ felvétele…”) ugyanezt hívja — `tarsFelvetele`, `tarsLevetele`.
      if (ervek[0] === 'torol') {
        const cim = ervek[1];
        if (!cim) throw new Error('Kit vegyek le? node koino.js tars torol <cím> [port]');
        const port = parseInt(ervek[2], 10) || ALAP_PORT;
        const torolt = await tarsLevetele(cim, port);
        kiir(torolt
          ? SZIN.jo + 'Levéve: ' + cim + ' ' + port + SZIN.vege
          : SZIN.nem + 'Nem volt a listán: ' + cim + ' ' + port + SZIN.vege);
        break;
      }

      const cim = ervek[0];
      if (!cim) throw new Error('Kit vegyek fel? node koino.js tars <cím> [port] [név]');
      const port = parseInt(ervek[1], 10) || ALAP_PORT;

      // ⚠️ SZÓLUNK, HA MAGADAT VESZED FEL. Így csúszott be a hiba, ami napokig ott ült:
      // a laptop saját IPv6-címe felkerült a listára, és a készülék minden körben ÖNMAGÁVAL
      // cserélt (707 bájt, 0 esemény) — sőt a lista élére került, mert mindig „sikerült".
      // ⭐ Nem TILTJUK, csak szólunk: lehet, hogy szándékos (két példány egy gépen, más
      // adat-mappával). A tiltás itt hazugság lenne, a hallgatás viszont csapda.
      const { sajat } = await tarsFelvetele({ hoszt: cim, port, nev: ervek[2] });
      if (sajat) {
        kiir(SZIN.nem + '⚠ Ez a SAJÁT címed.' + SZIN.vege);
        kiir(SZIN.halvany + '  A készülék így önmagát fogja hívogatni minden körben.'
          + SZIN.vege);
        kiir(SZIN.halvany + '  (Ha két példányt futtatsz egy gépen külön KOINO_ADAT-tal,'
          + SZIN.vege);
        kiir(SZIN.halvany + '   akkor ez rendben van — akkor a PORT különbözteti meg őket.)'
          + SZIN.vege);
      }

      kiir(SZIN.jo + 'Felvéve: ' + cim + ' ' + port + (ervek[2] ? ' („' + ervek[2] + '")' : '')
        + SZIN.vege);
      kiir(SZIN.halvany + 'Csere mindenkivel: node koino.js csere' + SZIN.vege);
      break;
    }

    case 'orjarat': {
      // ===== A KÉSZÜLÉK MAGÁTÓL DOLGOZIK =====
      //
      // ⭐ MIÉRT KELL? Csaba vette észre: eddig MINDEN csere kézi indítású volt — pedig a
      // D33 egész terve arra épül, hogy a készülékek maguktól, időnként végigpróbálják a
      // társaikat. Egy koino-készüléknek nem szabad arra várnia, hogy valaki parancsot
      // gépeljen be.
      //
      // Két dolgot csinál egyszerre, mert egy valódi készülék is ezt teszi:
      //   1. NYITVA TARTJA A KAPUT (postaláda, D34) — aki tud, az bekopoghat,
      //   2. IDŐNKÉNT KISZÓL mindenkinek, akit ismer (D33).
      //
      // ⭐⭐ 2026-09-26 ÓTA MINDKETTŐ EGYETLEN UDP-KAPUN (D69/2, Csaba döntése): nincs TCP-kör
      // és nincs TCP-postaláda. *A kettősség drága volt — két címjegyzék, két kör, két
      // hibahely —, és a TCP-kör ELREJTETTE a UDP-út hibáját (40. mérés).*
      //
      // ⚠️ EZ NEM „folyamatos kapcsolat" (5. szabály). A készülék a kör végén elenged
      // mindent, és alszik a következőig. Épp ez a különbség a postaláda és az élő
      // továbbító között.
      //
      // ⭐ ÉS EZÉRT KELLETT ELŐBB A B. LÉPÉS: egy „nincs újdonság" kör 931 bájt, tehát
      // sűrűn is mehet anélkül, hogy egy mobilos e-ember számláját megterhelné (D35).
      const perc = parseFloat(ervek[0]) || 5;
      const port = parseInt(ervek[1], 10) || ALAP_PORT;
      // ⭐ AZ INDULÓ CÍMEK (D69/2): amit a `tars` és a `felfedez` vett fel — az első találkozáshoz.
      const tarolo = tarsakTarolo();
      // ⭐⭐ A FRISS UDP-CÍMEK ELÉVÜLÉSE MAGA AZ ABLAK (2026-09-18): ha az e-ember 2 perces
      // bulit kér, a cím 2 percig érdekes. *Nincs varázsszám (9. szabály): a határ abból
      // következik, ami amúgy is adott.*
      const udpElevules = Math.max(60000, Math.round(perc * 60 * 1000));
      // ⭐ A RÉSEN VÉGZETT MUNKA ÁLLAPOTA — a kör frissíti, a munka olvassa (`csaladMunkaKeszito`).
      // Benne a tábla-kulcs (⛔ nem az azonosságunk, D6), a kötések és a friss UDP-címek.
      const res = await resAllapotKeszites({ udpElevules });
      const kotesTar = res.kotesTar;
      const udpTarolo = res.udpTarolo;
      const sajatTablaKulcsTeljes = res.sajatTablaKulcsTeljes;
      // ⛔ A SAJÁT MAGUNKKAL KÖTÖTT KÖTÉS KIESIK (42. mérés, 2026-09-25): a telefon a
      // társlistáján álló SAJÁT címét is felhívta, és a „társ" tábla-kulcsa a sajátja volt —
      // a kötés-jegyzékbe így önmaga került, és minden körben önmagát kereste a táblán.
      // ⭐ Az új kötés ilyet már nem jegyez fel (`kotesFeljegyzese`); a régit itt takarítjuk.
      await kotesTar.modosit((jegyzek) =>
        jegyzek.filter((k) => k.alairo !== sajatTablaKulcsTeljes.alairoNyilvanos));
      // ⭐ Amit utoljára kiírtunk a táblára — ebből tudjuk, hogy VÁLTOZOTT-e a címünk.
      let tablaraKiirtCim = null;
      // ⚠️ Bukik-e most a külső cím mérése? Csak a VÁLTOZÁST írjuk ki (40. mérés): egy
      // mobilnet nélküli telefonon körönként ugyanaz a sor csak zaj volna.
      let sajatCimMeresBukik = false;
      // (D91/3: a címjegyzék hirdetésének ideje és futása a példány munka-állapotában — D119 ④d)
      // ⭐ A KOPOGÁS SAJÁT ÜTEME (80. mérés): a tábla és a házimunka háttér-munkája (egyszerre egy), és hány kör óta fut.
      let hatterMunka = null;
      let hatterKimaradt = 0;

      // ===== ⭐⭐⭐ AZ ÁLLANDÓ UDP-KAPU (D69/3, 2026-09-25) — és 2026-09-26 óta AZ EGYETLEN =====
      //
      // ⛔ Eddig minden kör új foglalatot nyitott és zárt — ebből lett a 42. mérés „nyitva van,
      // de nem szolgál ki" esete, a 41. mérés egyidejűségi kényszere, és a körönként változó
      // külső port. ⭐ Most EGY foglalat szolgál a teljes futásra: a kopogásra bármikor felel,
      // a bekopogóval munka indul, és társanként egyszerre egy munka fut (lásd `udpKapu.js`).
      // ⭐ D70: az őrjárat a futása végéig tartja az író-szerepet, ha most senki nem író —
      // a kézi parancsok ilyenkor NEKI adják át az eseményt, és a lánc vége egy helyen dől el.
      await tar.iroLeszek();
      // ⭐⭐ D119 (③): az őrjárat munkája a CSALÁDOT cseréli (a közös koinok egy munkában, társanként) — a kör céljai még a fő
      // koinoéi (a ④ teszi a családra).
      await csaladMegnyitasa({ iro: true });
      const kapu = await udpKapuNyitasa({
        port,
        munka: csaladMunkaKeszito(res),
        bekopogoKorlat: BEKOPOGO_KORLAT,
        jelez: kapuJelzesKiiro()
      });
      await kapuPortjaFeljegyzese(kapu.port);

      // ⭐ Felelünk a helyi kiáltásokra is (F. lépés) — így egy ugyanezen a wifin induló
      // készülék cím beírása nélkül megtalál. Nem kiáltunk magunktól.
      const orValaszolo = await felfedezoValaszolo({ koino: KOINO, sajatPort: kapu.port });

      kiir(SZIN.vastag + 'ŐRJÁRAT' + SZIN.vege + SZIN.halvany
        + '   (UDP-kapu nyitva a ' + kapu.port + '-en · kör ' + perc + ' percenként'
        + (orValaszolo.mukodik ? ' · helyben felfedezhető' : '') + ')' + SZIN.vege);
      kiir(SZIN.halvany + 'Te: ' + rovidAzonosito(szerzo) + ' · koino: ' + KOINO + SZIN.vege);
      kiir(SZIN.halvany + 'Kilépés: Ctrl+C' + SZIN.vege);
      // ⭐⭐ D132 (③a — KV5): ha a felület indított, vele együtt állok le — a PID-jét figyelem (egy „kemény” leállítása után is)
      const feluletPid = Number.parseInt(process.env.KOINO_FELULET_PID ?? '', 10);
      if (Number.isSafeInteger(feluletPid) && feluletPid > 0) {
        kiir(SZIN.halvany + 'A felület indított (pid ' + feluletPid + ') — vele együtt állok le.' + SZIN.vege);
        setInterval(() => {
          try { process.kill(feluletPid, 0); } catch (hiba) {
            if (hiba?.code === 'EPERM') return;   // él, csak nem a miénk
            kiir(SZIN.halvany + '↻ ' + ora() + ' a felület leállt — az őrjárat is.' + SZIN.vege);
            process.exit(0);
          }
        }, 3000).unref();
      }
      // ⭐ A telefon ne aludjon el közben (42. mérés) — lásd `ebrenTartas`.
      const ebren = await ebrenTartas();
      if (ebren.termux) {
        kiir(ebren.kert
          ? SZIN.halvany + 'Ébren tartást kértem (termux-wake-lock) — a telefon sötét képernyővel'
            + ' is dolgozik; kilépéskor elengedem.' + SZIN.vege
          : SZIN.nem + '✗ Az ébren tartás nem sikerült — kapcsold be kézzel: a Termux'
            + ' értesítésében „Acquire wakelock".' + SZIN.vege);
      }
      kiir();

      // Vég nélküli kör. Az induló címeket MINDEN körben újraolvassuk, hogy egy közben
      // felvett társ azonnal beleférjen (a `tars` parancs egy másik ablakban futhat).
      for (;;) {
        // ⭐⭐ D119 (⑥): a család új koinoi (a lapról született gyermek, egy bekapcsolódás, egy csatlakozás) — újraindítás nélkül.
        await csaladUjKoinoi();
        const induloLista = await tarolo.olvas();
        let sikeresEbbenAKorben = 0;    // ⭐ hányan feleltek — ettől lesz a körből BULI
        // ⭐ Az alsó sáv (2026-10-15): a kör eredménye a lapnak (hány címre kopogtunk, hány új esemény jött).
        // ⭐ D119 (⑥): a család minden koinojába — a lap koinonként látja, fut-e az őrjárata (CS5 (A)).
        let korCelok = 0, korUj = 0;
        await csaladKorFeljegyzese((a) => korKezdete(a, { perc, port: kapu.port, most: Date.now(), pid: process.pid }));

        // ⭐⭐⭐ AZ ABLAK VÉGE: ebből jön a menetek korlátja ÉS a kopogásé is (30. mérés).
        const kozMs = Math.max(1, Math.round(perc * 60 * 1000));
        const korKezdetIdo = Date.now();
        const ablakVege = Math.ceil((korKezdetIdo + 1) / kozMs) * kozMs;

        // ===== ⭐⭐⭐ KIRE KOPOGUNK? — HÁROM FORRÁS, EGY KAPU (D69/2) =====
        //
        // ⭐ A KÖTÉSEK ELŐL: az ő utolsó ismert címük akkor is megvan, ha a névtelen
        // jegyzékből már elévült (31. mérés: a leképezés percek alatt elhal). *A kötés épp
        // ezért nem címhez kötődik, hanem tábla-kulcshoz.* Utánuk a FRISS UDP-CÍMEK
        // (a kötésen kívüli találkozás tartja egyben a hálót, 34. mérés), végül az INDULÓ
        // CÍMEK — a te listád, az első találkozáshoz.
        //
        // ⛔⛔ A SAJÁT MAGUNK KISZŰRÉSE CÍM **ÉS** PORT EGYÜTT (2026-09-20, próbából): a
        // hurok-címen a két készülék ugyanazt az IP-t használja — és ez nem próba-műtermék:
        // **két telefon ugyanazon a wifin ugyanazt a külső IP-t mutatja**, csak a portjuk más.
        // ⛔ ÉS ÖNMAGUNKAT NEM HÍVJUK (42. mérés): a telefon társlistáján a SAJÁT wifis címe
        // állt, és minden körben felhívta — „bejött valaki" lett belőle, önmagától.
        const sajatCimek = await sajatOsszesCim();
        res.frissUdp = await frissUdpCimek(udpTarolo, udpElevules);
        const kotesJegyzek = await kotesTar.olvas();
        const celok = [];
        const volt = new Set();
        // ⭐ A kötés célja a VÁRT TÁRSAT is hordozza (D71): a kör a munka végén ebből tudja, hogy
        // tényleg őt érte-e el. A friss és az induló cím névtelen.
        const felvesz = (hoszt, cport, alairo = null) => {
          if (!hoszt || !Number.isInteger(cport)) return;
          const kulcs = hoszt + ':' + cport;
          if (volt.has(kulcs)) return;
          volt.add(kulcs);
          celok.push({ hoszt, port: cport, alairo });
        };
        for (const c of kopogasCeljai(kotesJegyzek, res.frissUdp)) felvesz(c.cim, c.port, c.alairo);
        // ⭐⭐ D119 (④b): a KOINO-SZINTŰ célok (a raj, a befejezetlen fájlok forrásai, a függő kérelmek, a továbbítások, a
        // kopogtatók) a család minden példányából (a fő elöl), a saját munka-állapotukkal — címre és tábla-kulcsra összefésülve
        // (egy társnak egy munka: a kapu az azonos aláírójú címeket egy csoportként hívja).
        const fajlForrasCelok = new Set();
        for (const [k, pk] of csaladPeldanyok) {
          try {
            const kc = await pk.korCeljaim(await csaladAllapota(k, res), celok);
            for (const c of kc.celok) felvesz(c.hoszt, c.port, c.alairo ?? null);
            for (const a of kc.fajlForrasok) fajlForrasCelok.add(a);
          } catch (hiba) {
            console.warn('a kör céljai nem állnak össze', { koino: k, ok: hiba.message });
          }
        }
        // ⭐ Az induló címek NEM esnek a kopogás-korlát alá: a listát te töltöd, rövid marad.
        for (const t of induloLista) felvesz(t.hoszt, Number(t.port));
        // ⭐⭐ D99: akivel a legutóbbi fél körön belül már cseréltünk, és azóta nincs újdonságom, azt most nem hívom.
        tar.frissit?.();
        let kihagyott = 0;
        for (let i = celok.length - 1; i >= 0; i--) {
          // ⚠️ D114: a fájl-forrást a fájl miatt hívjuk, nem az újdonságért — a D99 kihagyása rá nem vonatkozik.
          if (fajlForrasCelok.has(celok[i].alairo)) continue;
          if (await csaladCsereKihagyhato(celok[i].alairo, kozMs / 2)) { celok.splice(i, 1); kihagyott++; }   // ⭐ D119 (④a)
        }
        if (kihagyott) {
          kiir(SZIN.halvany + '  · ' + ora() + ' ' + kihagyott + ' társat most nem hívok — ebben a fél körben már cseréltünk, és'
            + ' azóta nincs újdonságom (D99)' + SZIN.vege);
        }
        // ⭐ D109 (KK6): aki „később”-t mondott (a kiszolgálási kerete betelt), azt addig nem hívjuk.
        for (let i = celok.length - 1; i >= 0; i--) if (!kesobbHivando(celok[i].hoszt, celok[i].port)) celok.splice(i, 1);
        // ⭐⭐ D124 ③: akivel 3 kör óta nincs közös nyelvünk (vagy szállításunk), azt a szünete alatt nem hívjuk — a kapu a
        // kopogására közben is felel (ha ő frissített, a munka lemegy, és a bejegyzés törlődik).
        const nyelvek = await nyelvJegyzek().olvas();
        const nemErtett = new Set();
        for (let i = celok.length - 1; i >= 0; i--) {
          const k = nemErtjukKulcsa({ alairo: celok[i].alairo, cim: celok[i].hoszt, port: celok[i].port });
          if (!hivhatoE(nyelvek, k, Date.now())) { nemErtett.add(k); celok.splice(i, 1); }
        }
        if (nemErtett.size) {
          kiir(SZIN.halvany + '  · ' + ora() + ' ' + nemErtett.size + ' társat most nem hívok — nincs közös nyelvünk ('
            + nyelvekKepe(nyelvek, Date.now()).mondatok.join('; ') + ')' + SZIN.vege);
        }
        const udpCelok = celok.filter((c) => {
          // A saját, épp mért külső címünk — pontos pár szerint.
          if (res.sajatKulsoUdp && sajatCimE(c.hoszt, [res.sajatKulsoUdp.cim])
            && c.port === res.sajatKulsoUdp.port) return false;
          // A saját gépünk valamelyik címe + a SAJÁT kapu-portunk = mi magunk vagyunk.
          if (sajatCimE(c.hoszt, sajatCimek) && c.port === port) return false;
          return true;
        });

        if (!udpCelok.length) {
          if (!kihagyott) {
            kiir(SZIN.halvany + '  ' + ora() + ' nincs kire kopognom (se kötés, se friss cím,'
              + ' se induló cím) — csak a kaput tartom nyitva' + SZIN.vege);
          }
        } else {
          // ⭐ A résen végzett munka EBBŐL a körből dolgozik — a bekopogóké is.
          res.korFajlok = await fajlResz();
          // ⭐ A kopogás ára korlátos (D35), de az ABLAKON soha nem lóg túl.
          const kopogasIdo = () => Math.max(0, Math.min(KOPOGAS_ARA_KORONKENT * 1000,
            ablakVege - Date.now()));

          // ⭐ A SAJÁT KÜLSŐ CÍMÜNK — EZEN az állandó foglalaton mérve, tehát ez a mondható
          // szám, és a futás alatt nem változik foglalatcserétől. ⚠️ A hurok-címen nincs mit
          // mérni: ha minden cél a saját gépen van, a tükör-kérdés a hálózatra menne feleslegesen.
          const csakHelyben = udpCelok.every((c) => /^127\./.test(c.hoszt) || c.hoszt === '::1');
          const meres = csakHelyben ? Promise.resolve() : kapu.sajatCim(tukorBeallitas()).then(
            (cim) => {
              frissUdpCimJegyzese(udpTarolo, cim.cim, cim.port, udpElevules)
                .catch((hiba) => console.warn('a saját UDP-cím feljegyzése nem sikerült',
                  { ok: hiba.message }));
              res.sajatKulsoUdp = { cim: cim.cim, port: cim.port };
              if (sajatCimMeresBukik) {
                sajatCimMeresBukik = false;
                kiir(SZIN.jo + '  · ' + ora() + ' a saját külső címem mérése újra megy: '
                  + cim.cim + ':' + cim.port + SZIN.vege);
              }
            },
            // ⛔⛔ A KIMARADT LÉPÉS MEGNEVEZI MAGÁT (40. mérés): e nélkül a tábla-írás
            // csendben elmaradt, és a társ csak a RÉGI címünket találta meg.
            (hiba) => {
              if (sajatCimMeresBukik) return;
              sajatCimMeresBukik = true;
              kiir(SZIN.nem + '  ✗ ' + ora() + ' nem tudom megmérni a saját külső címemet ('
                + hiba.message + ') — amíg ez így van, új címet sem írhatok a táblára' + SZIN.vege);
            });

          // ===== ⭐⭐⭐ A KÖR ISMÉTLŐDIK, AMÍG VAN ÚJDONSÁG (a buli 3. darabja, 30. mérés) =====
          //
          // ⛔ MIÉRT: egy menet alatt a hír **egy lépést** tesz a láncban — amit az egyik
          // társtól kaptam, arról a többi még nem tud. ⭐ Ha újra kopogunk azokra, akikkel a
          // munka sikerült, a tudás az ablakon belül **nemzedékenként** terjed.
          //
          // ⭐⭐ MÉRVE (30. mérés): **az ismétlés ÖNMAGÁBAN semmit nem ér** (8,9 → 8,6 perc), az
          // **igazítással együtt viszont ×30** (8,9 → 0,3 perc), ritka gráfon pedig a működés
          // feltétele. *Egyik a másik előfeltétele — nem két javítás, hanem egy szerkezet két fele.*
          //
          // ⭐ 2026-09-26 ÓTA A KAPUN (D69/2): a társ kapuja bármikor fogad — ha épp a korábbi
          // munkánkon dolgozik, `FOGLALT`-at mond, és a kopogás addig ismétlődik.
          //
          // ⚠️ HÁROM OK ÁLLÍTHATJA MEG, ÉS MINDHÁROM MÁST MOND:
          //   · nincs újdonság → **készen vagyunk** (a szokásos eset: EGY menet);
          //   · elfogyott az ablak → a következő buli folytatja (a méret-független korlát);
          //   · a plafon → a legvégső szelep, ha valaki nulla ablakot adott meg.
          const sikeresCimek = new Set();
          let menetek = 0, osszesUj = 0, elso = null;
          let menetCeljai = udpCelok;
          for (;;) {
            menetek++;
            const udp = await kapu.kopog(menetCeljai.map((c) => ({ cim: c.hoszt, port: c.port,
              alairo: c.alairo ?? null })),
              { idokorlat: kopogasIdo() });
            if (!elso) { elso = udp; await meres; }
            const sikeresek = udp.eredmenyek.filter((e) => e.ok);
            for (const e of sikeresek) sikeresCimek.add(e.cim + ':' + e.port);
            const uj = sikeresek.reduce((o, e) => o + (e.eredmeny?.uj ?? 0), 0);
            osszesUj += uj;
            if (!uj || !sikeresek.length || Date.now() >= ablakVege
              || menetek >= MENET_PLAFON) break;
            // ⭐ Az ismételt menet már tudja, kivel beszélt — a munka aláíróját viszi tovább (D71).
            menetCeljai = sikeresek.map((e) => ({ hoszt: e.cim, port: e.port,
              alairo: e.eredmeny?.alairo ?? null }));
          }
          // ⭐⭐ A BULI MÉRCÉJE: ahány KÜLÖNBÖZŐ társsal ebben a körben végigment a munka.
          // ⛔ 2026-09-26-ig itt egy hiba ült: a UDP-sikereket a TCP-kör száma FELÜLÍRTA, tehát
          // egy csak-UDP-s kör „néma" körnek számított a felszabadításnál.
          sikeresEbbenAKorben = sikeresCimek.size;
          korCelok = elso.celok;
          korUj = osszesUj;

          // ⭐⭐ M3 (a): A KOPOGTATÓK KUDARC-SZÁMLÁLÓJA — az első menet eredményei a család minden példányának kopogtatóira (a
          // sikeres nulláz, a sikertelen nő; 3 egymás utáni kudarc után 6 órára tiltott — a DHT zaja). A rekesz címe kivétel.
          try {
            let tiltott = 0;
            for (const [k] of csaladPeldanyok) {
              const a = await csaladAllapota(k, res);
              if (!a.kopogtatok?.size) continue;
              a.kopogtatoTiltott ??= new Map();
              tiltott += kopogtatoEredmenyek(a.kopogtatok, a.kopogtatoTiltott, elso.eredmenyek, Date.now()).length;
            }
            if (tiltott) {
              kiir(SZIN.halvany + '  🚫 ' + ora() + ' ' + tiltott + ' kopogtató címen 3 kör óta nem nyílt rés — 6 óráig nem hívom'
                + ' (a DHT zaja)' + SZIN.vege);
            }
          } catch (hiba) { console.warn('a kopogtatók könyvelése nem sikerült', { ok: hiba.message }); }

          // ⭐⭐ D124 ③: AKIVEL NEM ÉRTJÜK EGYMÁST — az első menet eredményei: a „nincs közös” (a szállítás a kopogásban, a nyelv a
          // munka első üzenetében) társanként egy megfigyelés; 3 egymás utáni kör után 6 óráig nem hívjuk. A siker törli.
          try {
            const alairok = new Map(udpCelok.map((c) => [c.hoszt + ':' + c.port, c.alairo ?? null]));
            const kulcsa = (e) => nemErtjukKulcsa({ alairo: alairok.get(e.cel.cim + ':' + e.cel.port) ?? null,
              cim: e.cel.cim, port: e.cel.port });
            let szunetre = [];
            const uj = await nyelvJegyzek().modosit((j) => {
              const m = korMegfigyelesei(j, elso.eredmenyek, kulcsa, Date.now());
              szunetre = m.szunetre;
              return m.jegyzek;
            });
            if (szunetre.length && uj) {
              kiir(SZIN.nem + '  🚫 ' + ora() + ' ' + szunetre.length + ' társsal ' + NEM_ERTJUK_HATAR + ' kör óta nincs közös nyelvünk'
                + ' — ' + Math.round(NEM_ERTJUK_SZUNET / 3600000) + ' óráig nem hívom: ' + nyelvekKepe(uj, Date.now()).mondatok.join('; ')
                + SZIN.vege);
            }
          } catch (hiba) { console.warn('a nem értett társak könyvelése nem sikerült', { ok: hiba.message }); }

          // ⭐ A KÖNYVELÉS: az induló címek közül ki felelt, ki nem — csak az ELSŐ menetből
          // (a többi menet csak az ott sikereseket ismételte). ⚠️ A `modosit()`-on át, és
          // RÁVEZETVE, nem ráírva (2026-09-22): amit a kéz közben felvett, az megmarad.
          const megfigyelesek = kopogasMegfigyelesei(induloLista, elso.eredmenyek);
          if (megfigyelesek.length) {
            await tarolo.modosit((friss) => megfigyelesekRavezetese(friss, megfigyelesek));
          }

          if (elso.sikeres) {
            kiir(SZIN.jo + '  ✓ ' + ora() + ' ' + sikeresEbbenAKorben + '/' + elso.celok
              + ' társ' + SZIN.vege + SZIN.halvany + ' — ' + osszesUj + ' új esemény'
              + (menetek > 1 ? ', ' + menetek + ' menet' : '') + SZIN.vege);
          } else if (elso.celok) {
            // ⚠️ A HIÁNYT IS KIMONDJUK (D19) — és pontosan: a nem nyílt rés, a megnyílt, de
            // elbukott csere, és a „foglalt" (a társ épp egy korábbi munkán dolgozik velünk)
            // három különböző dolog (41. mérés).
            kiir(SZIN.halvany + '  · ' + ora() + ' ' + elso.celok + ' címre kopogtam, '
              + (elso.atfurt
                ? elso.atfurt + ' rés nyílt meg, de a csere egyiken sem ment végig'
                : elso.foglalt
                  ? elso.foglalt + ' társ foglalt volt (egy korábbi munkán dolgozik velem)'
                  // ⭐ D124 ②: a társ felelt, de nincs közös szállításunk — nem „nem nyílt meg”
                  : elso.nincsKozos
                    ? elso.nincsKozos + ' társsal nincs közös szállításunk (lásd fent)'
                    : 'egyik rés sem nyílt meg') + SZIN.vege);
          }
        }

        // ⭐ Az alsó sáv (2026-10-15): a kör CSERE része kész — a lap innen a következő ablakot mutatja, nem „csere most”-ot
        // (a tábla, a címjegyzék és a házimunka még tart, de az már nem csere). A kör végén a feljegyzés újra frissül.
        {
          const korUtan = Date.now() + (Number.parseInt(process.env.KOINO_ORAELTOLAS ?? '0', 10) || 0);
          const kovetkezo = Math.ceil((korUtan + 1) / kozMs) * kozMs - (korUtan - Date.now());
          // ⭐ M7: és ha egy belépés még keresi az első kapcsolatot, ez a kör egy próbálkozás volt (ha volt célja)
          await csaladKorFeljegyzese((a) => belepesKopogasa(korVege(a, { perc, port: kapu.port, kulso: res.sajatKulsoUdp ?? null,
            kovetkezo, sikeres: sikeresEbbenAKorben, celok: korCelok, uj: korUj, most: Date.now(), pid: process.pid }), { celok: korCelok, most: Date.now() }));
        }

        // ===== ⭐⭐⭐ A KOPOGÁS SAJÁT ÜTEME (41., 45., 80. mérés — 2026-10-19) =====
        //
        // ⛔ MI VOLT A BAJ: a tábla (DHT-művelet — egy néma kötés keresése 4–22 mp, az új cím kiírása akár 68 mp) és a
        // házimunka a kopogás UTÁN, SORBAN futott — és ha túlnyúlt a következő percfordulón, az az ablak KIMARADT (41.: a kör
        // 90–97 mp, a kopogás csak minden második percben; 45.: egy 68 mp-es tábla-írás egy egész ablakot elvitt). A rés pedig
        // csak EGYIDEJŰ kopogásra nyílik (36/d): két készülék, ha az egyik páros, a másik páratlan percben kopog, soha nem
        // találkozik — és épp akkor, amikor a legnagyobb szükség van rá (hálózatváltás után a társ néma, ettől hosszú a kör).
        //
        // ⭐ MOSTANTÓL A HÁTTÉRBEN, EGYSZERRE EGY: a tábla és a házimunka egy háttér-munka, a kör nem várja meg — a
        // következő percfordulón a kopogás akkor is indul, ha a háttér még dolgozik (ilyenkor a HÁTTÉR köre marad ki, nem a
        // kopogás). *Ami egyidejűséget kíván, az az óra szerint megy; ami nem, az ráér.* ⚠️ A háttér a kör eredményét
        // (`sikeresEbbenAKorben` — a felszabadításhoz) a saját körétől kapja; amit a tábla talál, az a következő kör céljai
        // közé kerül (`res.frissUdp`, a kötések).
        if (hatterMunka) {
          hatterKimaradt++;
        } else {
          if (hatterKimaradt) {
            kiir(SZIN.halvany + '  · ' + ora() + ' a háttér (tábla, házimunka) ' + hatterKimaradt
              + ' körön át dolgozott — a kopogás közben a percfordulón ment (80. mérés)' + SZIN.vege);
            hatterKimaradt = 0;
          }
          hatterMunka = (async () => {
            // ⭐ A MÉRÉS KAPCSOLÓJA (80. mérés): `KOINO_HATTER_KESLELTETES` (ms) egy lassú hátteret utánoz (terepen egy 68 mp-es
            // tábla-írás — 45. mérés) — a próba ezzel méri, hogy a kopogás nem várja meg. Élesben 0.
            const kesleltetes = Number.parseInt(process.env.KOINO_HATTER_KESLELTETES ?? '0', 10) || 0;
            if (kesleltetes > 0) await new Promise((t) => setTimeout(t, kesleltetes));
            // ===== ⭐⭐⭐ A HIRDETŐTÁBLA (2026-09-20) =====
            //
            // ⛔ MIÉRT A KÖR VÉGÉN: a kopogásnak a percfordulóra kell esnie (36/d: rést csak a
            // KÖLCSÖNÖS kopogás nyit), a tábla viszont ráér — a DHT-művelet ~20 mp, az ablak 5
            // perc. *Ami egyidejűséget kíván, az megy elöl; ami nem, az utána.*
            try {
              const kotesJegyzekMost = await kotesTar.olvas();

              // (1) OLVASÁS: akiről egy ablak óta nem hallottunk, azt a tábláról keressük — ⭐ a régóta hallgatót visszalépő
              // ütemben (72. mérés: percenként keresett egy rég eltűnt kötést, a mobilneten).
              const nemak = tablanKeresendok(kotesJegyzekMost, kozMs);
              if (nemak.length) {
                const talaltak = await tablarolOlvasas(sajatTablaKulcsTeljes, nemak, (e) => {
                  if (e.mi === 'MEGVAN-A-TABLAN') {
                    // ⚠️ A kor a TÁRS órájából jön (idegen óra), ezért csak tájékoztatás —
                    // a címet frissként jegyezzük be, mert a táblán a MOSTANI címe áll.
                    const perce = e.mikor ? Math.round((Date.now() - e.mikor) / 60000) : null;
                    const kora = perce === null ? ''
                      : SZIN.halvany + ' (az ő órája szerint ' + perce + ' perce írta ki)' + SZIN.vege;
                    // ⭐ (a terep lelete, 2026-11-05): ha a táblán az a cím áll, amit már ismerünk, az nem „új cím” — a
                    // társ azóta nem írt ki újat (lehet, hogy le van állítva).
                    const kotes = nemak.find((n) => n.alairo === e.alairo);
                    const ismert = kotesCimei(kotes).some((c) => c.hoszt === e.hoszt && c.port === e.port);
                    if (ismert) {
                      kiir(SZIN.halvany + '  · ' + ora() + ' egy néma társ (' + e.tars + '…) címe a táblán a régi: '
                        + e.hoszt + ':' + e.port + SZIN.vege + kora);
                    } else {
                      kiir(SZIN.jo + '  ⭐ ' + ora() + ' a táblán megvan egy néma társ új címe: '
                        + e.hoszt + ':' + e.port + SZIN.vege + kora);
                    }
                  }
                  // ⭐ A TÁRSAT IS MEGNEVEZZÜK (40. mérés): két néma kötésnél a napló eddig
                  // nem mondta meg, melyikük hiányzik — utólag kellett kikövetkeztetni.
                  if (e.mi === 'NINCS-A-TABLAN') {
                    kiir(SZIN.halvany + '  · ' + ora() + ' egy néma társ (' + e.tars
                      + '…) nincs a táblán (' + e.valasz + ' DHT-gép felelt)' + SZIN.vege);
                  }
                  // ⛔⛔ ÉS HA SENKI NEM FELELT, AZ NEM „NINCS A TÁBLÁN" (40. mérés).
                  if (e.mi === 'TABLA-NEM-ELERHETO') {
                    kiir(SZIN.nem + '  ✗ ' + ora() + ' a tábla NEM ÉRHETŐ EL (' + e.kerdes
                      + ' kérdés, egyik DHT-gép sem felelt) — nem tudom, hol van ' + e.tars
                      + '…' + SZIN.vege);
                  }
                  if (e.mi === 'OLVASAS-BUKOTT') {
                    kiir(SZIN.nem + '  ✗ ' + ora() + ' a táblaolvasás elbukott (' + e.tars
                      + '…: ' + e.ok + ')' + SZIN.vege);
                  }
                });
                // ⭐ A TALÁLT CÍM A FRISS JEGYZÉKBE ÉS A KÖTÉS CÍMEI KÖZÉ KERÜL — a következő buli már rá kopog.
                // ⛔ De NEM találkozás (a terep lelete, 2026-11-05 — `tablaCimFeljegyzese`): a kötés hallgatása marad, így
                // a visszalépő ütem (72. mérés) és a takarítás áll; ha a cím él, az első csere jegyzi a találkozást.
                for (const t of talaltak) {
                  await frissUdpCimJegyzese(udpTarolo, t.hoszt, t.port, udpElevules);
                  await kotesTar.modosit((jegyzek) => tablaCimFeljegyzese(jegyzek,
                    { alairo: t.alairo, titkosito: t.titkosito }, { hoszt: t.hoszt, port: t.port }));
                }
                if (talaltak.length) res.frissUdp = await frissUdpCimek(udpTarolo, udpElevules);
              }

              // (2) ÍRÁS: csak akkor, ha a CÍMÜNK MEGVÁLTOZOTT (Csaba: eseményre, nem órára).
              const mostiCim = res.sajatKulsoUdp
                ? { hoszt: res.sajatKulsoUdp.cim, port: res.sajatKulsoUdp.port } : null;
              const valtozott = mostiCim && (!tablaraKiirtCim
                || tablaraKiirtCim.hoszt !== mostiCim.hoszt || tablaraKiirtCim.port !== mostiCim.port);
              if (valtozott) {
                const e = await tablaraKiiras(sajatTablaKulcsTeljes,
                  await kotesTar.olvas(), mostiCim);
                // ⭐ A 2026-09-21-i nyitott kérdés („a 0 tárolós kiírás is kiírtnak számít, és
                // nincs újrapróbálkozás") a 42. mérésen mért kárt okozott — lent javítva.
                // ⛔⛔ A NYITOTT KÉRDÉS MEGVÁLASZOLVA — A MÉRÉS DÖNTÖTT (42. mérés, 2026-09-25).
                // A telefon a szomszéd wifijén kiírta az új címét, de **0 tároló** vette át (a
                // DHT abban a percben nem felelt). A program ezt kiírtnak vette, és nem próbálta
                // újra — a laptop 2 és fél órán át a RÉGI címét olvasta, és a rés meg sem nyílt.
                // ⭐ Ezért kiírtnak csak az számít, amit legalább EGY tároló átvett; a 0 tárolós
                // kiírást a következő kör újra megpróbálja. *Egy kiírás, amit senki nem őriz, nem
                // kiírás.*
                if (e.kiirt && e.tarolta > 0) {
                  tablaraKiirtCim = mostiCim;
                  kiir(SZIN.jo + '  ⭐ ' + ora() + ' az új címemet kiírtam a táblára ('
                    + e.kiirt + ' társ rekeszébe, ' + e.tarolta + ' tároló)' + SZIN.vege);
                } else if (e.kiirt) {
                  kiir(SZIN.nem + '  ✗ ' + ora() + ' az új címem kiírása nem ért célba: egyetlen'
                    + ' DHT-gép sem vette át — a következő körben újra próbálom' + SZIN.vege);
                }
              }
            } catch (hiba) {
              // ⚠️ A TÁBLA SEGÉDESZKÖZ (2. szabály): ha nem megy, a koino megy tovább.
              kiir(SZIN.halvany + '  · ' + ora() + ' a tábla most nem elérhető ('
                + hiba.message + ')' + SZIN.vege);
            }

            // ⚠️ A BÁJTOK 2026-09-26 ÓTA A RÉSEN JÖNNEK, a munkán belül (randevú): a kör utáni
            // TCP-s elhozás kikerült (D69/2). *A buli után fenntartott kapcsolat (Csaba,
            // 2026-09-12) most maga a rés — ugyanazon a foglalaton, amin a csere ment.*

            // ⭐⭐ D119 (④d): A HÁZTARTÁS KOINONKÉNT — a család minden példánya a saját munka-állapotával (a fő elöl).
            for (const [k, pk] of csaladPeldanyok) {
              try {
                await pk.orjaratHazimunkaja(await csaladAllapota(k, res), { port, sikeres: sikeresEbbenAKorben });
              } catch (hiba) {
                kiir(SZIN.halvany + '  ⚠ a(z) ' + rovidAzonosito(k) + ' koino háztartása most nem ment végig: ' + hiba.message
                  + SZIN.vege);
              }
            }
          })()
            .catch((hiba) => kiir(SZIN.halvany + '  ⚠ a háttér (tábla, házimunka) most nem ment végig: ' + hiba.message + SZIN.vege))
            .finally(() => { hatterMunka = null; });
        }

        // ===== ⭐⭐⭐ A KÖVETKEZŐ ABLAK A FAL ÓRÁJÁHOZ IGAZODIK (a buli 1. darabja) =====
        //
        // ⛔ MI VOLT A BAJ: a `setTimeout(perc * 60 * 1000)` a kör UTÁN indult, tehát az
        // ébredés fázisát az szabta meg, **ki mikor kapcsolta be a készülékét** — és a kör
        // ideje minden alkalommal hozzáadódott. Két készülék így csak véletlenül találkozott.
        //
        // ⭐ A MEGOLDÁS ÜZENETVÁLTÁS NÉLKÜL MŰKÖDIK: mindenki ugyanahhoz a **külső ponthoz**
        // igazodik — az epoch szerinti percfordulóhoz. Nem kell megbeszélni, nem kell
        // jelzőpont (2. szabály), és nincs „ki az óra" kérdés. *Ugyanaz a szerkezet, amit
        // az `ebredesProba.js res` üzemmódja már mér: „a fal órájához igazított ablakok".*
        //
        // ⭐⭐ MÉRVE (30. mérés): **ritka gráfon (3 társ) ez a működés feltétele** — igazítás
        // nélkül a hír a futások 97%-ában SOHA nem ért körbe, és ahol igen, ott 10 óra alatt.
        // Sűrű gráfon (14 társ) „csak" gyorsítás, mert ott a sodródás elvégzi helyette —
        // ⚠️ *lassan és kiszámíthatatlanul, amire a randevú nem építhet.*
        //
        // ⚠️ AZ ÓRÁRA TÁMASZKODUNK, ÉS EZT KIMONDJUK: ha két készülék órája percekkel eltér,
        // az ablakaik nem fednek át. A koino ettől nem romlik el (a sodródás marad, mint ma),
        // csak nem élvezi az igazítás hasznát — *romlás, nem törés* (D19).
        // (a `kozMs` a kör elején számolódott — ugyanaz az ütem szabja meg az ablakot
        //  és az alvást; két külön számítás előbb-utóbb szétcsúszna)
        // ⭐ A MÉRÉS KAPCSOLÓJA (72. mérés): `KOINO_ORAELTOLAS` (ms) egy elcsúszott órát utánoz — terepen a telefon órája
        // ~1 mp-cel tért el, és a két kör ettől ütközött. Élesben 0.
        const oraEltolas = Number.parseInt(process.env.KOINO_ORAELTOLAS ?? '0', 10) || 0;
        const most = Date.now() + oraEltolas;
        // ⛔⛔ A KOPOGÁS SAJÁT ÜTEME, 2. rész (80. mérés): ha a kör a saját ablaka végén ÉPP túlcsúszott a percfordulón (a
        // kopogás az ablak végéig tart — egy fordulóhoz közel induló első kör, vagy egy forgalmas kör ismételt menetei), az a
        // forduló eddig elveszett: a következő ablak a következő percre esett. ⭐ Ha a csúszás kicsi (≤ `ABLAK_KESES_TURES`, az
        // ablak felénél nem több), azonnal indulunk — a társ kopogása a fordulótól még másodpercekig tart, a rés még nyílhat.
        const sajatAblakVege = Math.ceil((korKezdetIdo + oraEltolas + 1) / kozMs) * kozMs;
        const keses = most - sajatAblakVege;
        const kovetkezoAblak = keses < 0 ? sajatAblakVege
          : keses <= Math.min(ABLAK_KESES_TURES, kozMs / 2) ? most
          : Math.ceil((most + 1) / kozMs) * kozMs;
        // ⭐ Az alsó sáv (2026-10-15): a kör vége és a következő ablak (a saját óránkon — a lap ugyanezen a gépen fut).
        await csaladKorFeljegyzese((a) => korVege(a, { perc, port: kapu.port, kulso: res.sajatKulsoUdp ?? null, kovetkezo: kovetkezoAblak - oraEltolas,
          sikeres: sikeresEbbenAKorben, celok: korCelok, uj: korUj, most: Date.now(), pid: process.pid }));
        await new Promise((teljesites) => setTimeout(teljesites, Math.max(0, kovetkezoAblak - (Date.now() + oraEltolas))));
      }
      // ide nem jutunk el; a kaput a folyamat vége zárja
    }

    case 'felfedez': {
      // ===== HELYI FELFEDEZÉS (F. lépés) — „ki van még ezen a wifin?" =====
      //
      // ⭐ MIT VÁLT KI? A kézi cím-beírást. Egy háztartáson belül fölösleges címeket
      // olvasgatni: a két készülék ugyanazon a hálózaton van, elég egy kiáltás.
      //
      // ⚠️ KÉNYELEM, NEM ELŐFELTÉTEL (2. és 4. szabály). Ha a wifi tiltja a kliensek közti
      // forgalmat, ez üres kézzel tér vissza — és a koino ugyanúgy működik tovább a `tars`
      // paranccsal. Ezért nem is fut magától: külön parancs, te indítod.
      const masodperc = parseFloat(ervek[0]) || 2;
      const sajatPort = parseInt(ervek[1], 10) || ALAP_PORT;
      const tarolo = tarsakTarolo();

      kiir(SZIN.vastag + 'HELYI FELFEDEZÉS' + SZIN.vege + SZIN.halvany
        + '   (kiáltok a hálózatra, és ' + masodperc + ' mp-ig hallgatózom)' + SZIN.vege);
      kiir(SZIN.halvany + 'Azt hirdetem, hogy a ' + sajatPort + '-on hallgatok · koino: '
        + KOINO + SZIN.vege);
      kiir();

      const masAlakuak = new Set();   // ⭐ D124 ⑤: a nem olvasott alakú kiáltók — címenként egyszer kimondva
      const eredmeny = await helyiFelfedezes({
        koino: KOINO, sajatPort, idokorlat: masodperc * 1000,
        esemenyre: (e) => {
          if (e.mi === 'KIALTOTTAM') {
            kiir(SZIN.halvany + '  → kikiáltottam ide: ' + e.cel + SZIN.vege);
          } else if (e.mi === 'KIALTAS-BUKOTT') {
            kiir(SZIN.nem + '  ✗ ide nem ment ki (' + e.cel + '): ' + e.ok + SZIN.vege);
          } else if ((e.mi === 'KOPOGOK-ERKEZETT' || e.mi === 'ITT-VAGYOK-ERKEZETT') && e.uj) {
            // ⚠️ CSAK AZ ÚJAT ÍRJUK KI. Ugyanaz a készülék többször is felel (a kiáltást
            // ismételjük, és a válasz több úton jön) — mérve: EGY laptop 18 sort írt a
            // telefon képernyőjére. Az információ ettől nem lett több.
            kiir(SZIN.jo + '  ← ' + e.tars.hoszt + ':' + e.tars.port + SZIN.vege
              + SZIN.halvany + ' (' + e.mi.replace('-ERKEZETT', '') + ')' + SZIN.vege);
          } else if (e.mi === 'ELDOBVA' && e.ok === 'mas-koino') {
            kiir(SZIN.halvany + '  · ' + e.honnan + ' — MÁSIK koino, nem ránk tartozik'
              + SZIN.vege);
          } else if (e.mi === 'ELDOBVA' && (e.ok === 'ujabb-alak' || e.ok === 'regebbi-alak')
            && !masAlakuak.has(e.honnan + '|' + e.ok)) {
            // ⭐⭐ D124 ⑤: egy kiáltás, aminek az ALAKJÁT nem olvasom — megnevezve (egyszer címenként: a kiáltás ismétlődik).
            // A koinoját nem tudom (a rejtett jelét a más alak más számmal számolja): lehet a miénk, lehet másé.
            masAlakuak.add(e.honnan + '|' + e.ok);
            kiir(SZIN.nem + '  ⚠ ' + e.honnan + ' — ' + (e.ok === 'ujabb-alak'
              ? 'egy ÚJABB program kiált (a kiáltás ' + e.valtozat + '. alakja) — ha a koinodé, frissítsd a programot (a telepítő sorral)'
              : 'egy RÉGEBBI program kiált (a kiáltás ' + e.valtozat + '. alakja, amit ez a program már nem olvas) — ha a koinodé, '
                + 'frissítenie kell') + SZIN.vege);
          }
        }
      });

      kiir();
      if (!eredmeny.tarsak.length) {
        kiir(SZIN.nem + '✗ Nem találtam senkit ' + eredmeny.eltelt + ' ms alatt.' + SZIN.vege);
        // ⚠️ MŰSZER, NEM VIGASZ: a néma eredménynek több oka lehet, és a különbség számít.
        kiir(SZIN.halvany + '  Ez háromfélét jelenthet, és nem mindegy, melyiket:'
          + SZIN.vege);
        kiir(SZIN.halvany + '   · nem fut másik koino ezen a hálózaton (ez a leggyakoribb);'
          + SZIN.vege);
        kiir(SZIN.halvany + '   · fut, de MÁSIK koinoé — akkor fentebb kiírtam volna;'
          + SZIN.vege);
        kiir(SZIN.halvany + '   · a wifi tiltja a kliensek közti forgalmat (vendéghálózat,'
          + SZIN.vege);
        kiir(SZIN.halvany + '     „AP isolation") — ilyenkor a kézi út marad: tars <cím> <port>'
          + SZIN.vege);
        if (!eredmeny.kialtasok) {
          kiir(SZIN.nem + '  ⚠ Egyetlen kiáltás sem ment ki — a hálózat már itt megállított.'
            + SZIN.vege);
        }
        break;
      }

      kiir(SZIN.jo + '⭐ ' + eredmeny.tarsak.length + ' készüléket találtam '
        + eredmeny.eltelt + ' ms alatt.' + SZIN.vege
        + SZIN.halvany + ' (' + eredmeny.kialtasok + ' kiáltás, '
        + eredmeny.kapottUzenetek + ' válasz)' + SZIN.vege);

      // ⭐ ÉS FEL IS ÍRJUK ŐKET — különben a felfedezés csak látvány lenne. Ez ugyanaz a
      // kapu, mint a terjedő címjegyzéké: cím kerül a listára, nem bizalom (3. szabály).
      const felirat = await kapottCimekBeolvasztasa(tarolo, eredmeny.tarsak);
      // ⭐⭐ HÁROM DOLOG, HÁROM SZÓ (2026-09-22). A felirat korábban mindenre, ami nem
      // volt új, azt mondta: *„már ismerős volt"* — ⛔ holott a leggyakoribb eset a
      // hálózaton az, hogy **magunkat találtuk meg** (a `felfedez` a saját kiáltásunkra
      // érkező választ is látja). A 39. mérés terepen ezen bukott el tíz percre.
      const reszletek = [
        felirat.ismeros ? felirat.ismeros + ' már ismerős volt' : null,
        felirat.mienk ? felirat.mienk + '-et kiszűrtem, mert a SAJÁT címem' : null
      ].filter(Boolean);
      kiir(SZIN.jo + '  + ' + felirat.hozzajott + ' új társ a listán' + SZIN.vege
        + SZIN.halvany + (reszletek.length ? ' (' + reszletek.join(' · ') + ')' : '')
        + SZIN.vege);
      kiir();
      kiir(SZIN.halvany + 'Most már mehet: node koino.js csere' + SZIN.vege);
      break;
    }

    case 'tukor': {
      // ===== „KÍVÜLRŐL HOGY LÁTSZOM?" =====
      //
      // ⭐ MIÉRT KELL? Mert IPv4-en a router ÁTÍRJA a portot, tehát a készülék NEM ISMERI
      // a saját külső címét — így nem tudja megmondani a másiknak, hova kopogjon. Ezt
      // szokás STUN-nal megtudni.
      //
      // ⭐ DE ITT NINCS KÜLÖN SZOLGÁLTATÁS: bármelyik társ, akivel a kapun összeérünk, a
      // csere első üzenetében visszamondja, honnan lát. Bárki lehet tükör — tehát nem múlik
      // egyetlen címen (2. szabály), és semmilyen bizalom nem következik belőle (3. szabály):
      // ez megfigyelés, nem igazság.
      //
      // ⛔⛔ 2026-09-26 ÓTA UDP-N (D69/2) — és ez nem formaság: a router a UDP-nek és a
      // TCP-nek KÜLÖN leképezést ad (egy futáson belül UDP 39471, TCP 63495). A régi, TCP-s
      // tükör tehát olyan számot mondott, amire a UDP-kapun senki nem kopoghatott.
      const cim = ervek[0];
      if (!cim) throw new Error('Kitől kérdezzem meg? node koino.js tukor <cím> [port]');
      const port = parseInt(ervek[1], 10) || ALAP_PORT;

      const { kor, kapuPort } = await keziCsere([{ hoszt: cim, port }]);
      const e = kor.eredmenyek[0];
      if (!e?.ok) throw new Error(keziHibaSzovege(e, cim, port));

      kiir(SZIN.vastag + 'KÍVÜLRŐL ÍGY LÁTSZOL (UDP-n)' + SZIN.vege);
      const lat = e.eredmeny?.kivulrolIgyLatszom;
      if (lat) {
        kiir('  ' + SZIN.jo + lat.cim + '  port: ' + lat.port + SZIN.vege);
        kiir(SZIN.halvany + '  (ezt látta rólad ' + cim + ', a helyi ' + kapuPort
          + '-es portodról)' + SZIN.vege);
        if (lat.port !== kapuPort) {
          kiir(SZIN.halvany + '⚠ A port nem a helyi portod — a router átírta. Ezt a külső'
            + ' portot kell megadni a másiknak.' + SZIN.vege);
        }
      } else {
        kiir(SZIN.nem + '  (nem mondta meg — régi verziót futtat a másik oldal?)' + SZIN.vege);
      }
      break;
    }

    case 'kulsoport': {
      // ===== MILYEN CÍMEN ÉS PORTON LÁTSZOM KÍVÜLRŐL? =====
      //
      // ⭐ MIÉRT KELL? Mérve a fejlesztő vonalán: a helyi 7373 kívülről az 51967-esen
      // látszik. Ha a másik a 7373-ra kopog, ott NINCS SEMMI — ezért nem ért célba
      // egyetlen csomag sem. IPv6-on ez a lépés nem létezik (nincs port-átírás).
      //
      // ⚠️ Segédeszköz, nem előfeltétel (D38): a kiszolgáló paraméter, tehát cserélhető,
      // és bizalom nem jár vele — egy portszámot mond, nem igazságot.
      const helyiPort = parseInt(ervek[0], 10) || ALAP_PORT;
      const szerver = ervek[1];
      const szerverPort = parseInt(ervek[2], 10) || undefined;

      const elso = await kulsoCim(helyiPort, szerver, szerverPort);
      kiir(SZIN.vastag + 'KÍVÜLRŐL ÍGY LÁTSZOL' + SZIN.vege);
      kiir('  ' + SZIN.jo + elso.cim + ':' + elso.port + SZIN.vege
        + SZIN.halvany + '   (a helyi ' + helyiPort + '-esről)' + SZIN.vege);
      kiir();

      if (elso.port === helyiPort) {
        kiir(SZIN.jo + '⭐ A PORT MEGMARADT — a másik a ' + helyiPort + '-esre kopoghat.'
          + SZIN.vege);
      } else {
        kiir(SZIN.nem + '⚠ A PORT ÁTÍRVA (' + helyiPort + ' → ' + elso.port + ')'
          + SZIN.vege);
        kiir(SZIN.halvany + '  Ez normális IPv4-en. A másiknak a KÜLSŐ portra kell'
          + ' kopognia:' + SZIN.vege);
        kiir('  ' + SZIN.vastag + 'node koino.js pajzsfuro ' + elso.cim + ' '
          + elso.port + ' ' + ALAP_PORT + SZIN.vege);
      }
      break;
    }

    case 'pajzsfuro': {
      // ===== PAJZSFÚRÁS (E. lépés) =====
      //
      // ⭐ A NÉV CSABÁTÓL: nem kívülről törünk át semmit, hanem MINDKÉT OLDAL BELÜLRŐL
      // fúr — a saját routerén nyit rést, kifelé indulva —, és a két rés a közepén
      // találkozik. Ezért pajzsfúró, nem „lyukfúró".
      //
      // ⚠️ VÉG NÉLKÜL FÚR (2026-08-29, Csaba észrevétele nyomán). Az első változat 60
      // másodperc után feladta — de a két oldal nem indul egyszerre, és eddig SOHA nem
      // futott mindkettőn egyszerre. Ha viszont mindkettő folyamatosan fúr, az átfedés
      // előbb-utóbb garantált, közös óra nélkül is. Leállítani Ctrl+C-vel lehet.
      const cim = ervek[0];
      if (!cim) {
        throw new Error('Kihez kopogjak?'
          + '\n  node koino.js pajzsfuro <cím> <távoli port> [helyi port]');
      }
      const port = parseInt(ervek[1], 10) || ALAP_PORT;
      // ⚠️ A HELYI ÉS A TÁVOLI PORT KÜLÖNBÖZHET — és IPv4-en általában KÜLÖNBÖZIK is,
      // mert a NAT átírja. A helyi portot MI választjuk (ezen fogadunk), a távolit a
      // másik KÜLSŐ portja adja (oda kopogunk). A `kulsoport` parancs mondja meg.
      const helyiPort = parseInt(ervek[2], 10) || ALAP_PORT;

      // ⚠️ ITT ÁLLT 2026-09-26-IG A TCP-VÁLTOZAT (`pajzsfuro <cím> <port> tcp`, 17–19. mérés). A
      // D69/2 óta nincs TCP a készülékek között: a TCP-fúrás a router célfüggetlenségén állt,
      // a UDP a foglalat-modellen (Csaba döntése, 2026-09-13 és 2026-09-25).

      kiir(SZIN.vastag + 'PAJZSFÚRÓ' + SZIN.vege + SZIN.halvany
        + '   (a helyi ' + helyiPort + '-esről a ' + cim + ':' + port
        + '-re, másodpercenként)' + SZIN.vege);
      kiir(SZIN.halvany + 'A másik készüléken UGYANEZT kell futtatni, a te címedre.'
        + SZIN.vege);
      kiir(SZIN.halvany + 'Vég nélkül fúr, amíg össze nem ér. Kilépés: Ctrl+C' + SZIN.vege);
      kiir();

      const eredmeny = await pajzsfuras(helyiPort, cim, port, {
        idokorlat: 0,                 // 0 = vég nélkül
        tartsdNyitva: true,           // siker után a résen AZONNAL cserélünk
        utana: (e) => {
          // ⚠️ MŰSZER A NÉMA NEM-ESEMÉNYRE. Az első változat CSAK a sikeres kopogást írta
          // ki — ezért amikor a telefonon a küldés elbukott, a képernyő egyszerűen ÜRES
          // maradt, és órákig azt hihettük volna, hogy „fúr". Ami nem történik meg, azt
          // is ki kell írni, különben nem mérés, csak remény.
          if (e.mi === 'INDUL') {
            kiir(SZIN.halvany + '  ' + ora() + ' a fúró elindult (' + e.port + '-es port)'
              + SZIN.vege);
          }
          // ⭐ EZ A SZÁM AZ, AMIT BE KELL MONDANI A MÁSIKNAK — és mostantól ANNAK a
          // foglalatnak a portja, ami tényleg fúr. A `kulsoport` parancs külön foglalatot
          // nyit, tehát MÁS portot mérhet; 2026-08-30-án csak a NAT jóindulatán múlt,
          // hogy a bemondott szám stimmelt.
          if (e.mi === 'SAJAT-KULSO-CIM') {
            // ⭐ FELJEGYEZZÜK A SAJÁT FRISS UDP-CÍMÜNKET (2026-09-18) — innentől ez terjed
            // a cserén, és ettől tud egy társ a KÖVETKEZŐ bulin ide kopogni.
            // ⚠️ Csak a fúró foglalatáé érvényes: a leképezés a foglalathoz tartozik.
            frissUdpCimJegyzese(udpCimTarolo(), e.cim, e.port)
              .catch((hiba) => console.warn('a saját UDP-cím feljegyzése nem sikerült',
                { ok: hiba.message }));
            kiir(SZIN.jo + '  ⭐ KÍVÜLRŐL ÍGY LÁTSZOM: ' + e.cim + ':' + e.port + SZIN.vege);
            kiir(SZIN.vastag + '     EZT MONDD BE A MÁSIKNAK:' + SZIN.vege + SZIN.halvany
              + ' node koino.js pajzsfuro ' + e.cim + ' ' + e.port + ' 7373'
              + SZIN.vege);
          }
          if (e.mi === 'SAJAT-CIM-NEM-MEGY') {
            // ⚠️ Nem végzetes: a fúrás megy tovább, csak nem tudjuk kiírni a számot.
            kiir(SZIN.halvany + '  (a saját külső címemet nem tudtam megmérni: '
              + e.ok + ')' + SZIN.vege);
          }
          if (e.mi === 'KULDES-BUKOTT' && e.hanyadik % 15 === 1) {
            kiir(SZIN.nem + '  ' + ora() + ' ✗ a KÜLDÉS bukott (' + e.hanyadik + '.): '
              + e.ok + SZIN.vege);
            kiir(SZIN.halvany + '    A csomag el sem indult — ez NEM a másik fél hibája.'
              + SZIN.vege);
          }
          if (e.mi === 'HIBA') {
            kiir(SZIN.nem + '  ' + ora() + ' ✗ hiba: ' + e.ok + SZIN.vege);
          }
          // 15 másodpercenként egy sor — hogy látszódjon, hogy él, de ne árassza el.
          if (e.mi === 'KOPOGTAM' && e.hanyadik % 15 === 1) {
            kiir(SZIN.halvany + '  ' + ora() + ' … fúrok (' + e.hanyadik + '. kopogás)'
              + SZIN.vege);
          }
          if (e.mi === 'KOPOG-ERKEZETT') {
            kiir(SZIN.jo + '  ← MEGJÖTT AZ Ő KOPOGÁSA (' + e.honnan + ')' + SZIN.vege);
          }
          if (e.mi === 'HALLAK-ERKEZETT') {
            kiir(SZIN.jo + '  ✓ ŐK IS HALLANAK MINKET (' + e.honnan + ')' + SZIN.vege);
          }
          // ⭐⭐ D124 ④: a társ kopogásából kiderült, hogy nincs közös szállításunk (vagy hibás a jele) — kimondva
          if (e.mi === 'NINCS-KOZOS-SZALLITAS' || e.mi === 'HIBAS-SZALLITASJEL') {
            kiir(SZIN.nem + '  ✗ ' + ora() + ' ' + e.ok + SZIN.vege);
          }
        }
      });

      kiir();
      if (eredmeny.mindketIrany) {
        kiir(SZIN.jo + '⭐ A PAJZS ÁTFÚRVA — mindkét irány működik.' + SZIN.vege);
        kiir(SZIN.halvany + '  ' + eredmeny.kuldott + ' kopogás, ' + eredmeny.kapott
          + ' válasz, ' + eredmeny.eltelt + ' ms alatt' + SZIN.vege);

        // ⭐ ÉS ITT A JUTALOM: a megnyílt résen AZONNAL megy a csere. Ugyanaz a
        // `parbeszed` fut, mint az őrjárat kapuján — csak a foglalat más (1. szabály).
        kiir();
        kiir(SZIN.vastag + 'CSERE A RÉSEN' + SZIN.vege);
        // ⚠️ A TCP-CÍMJEGYZÉK (`hirdetettCimek`) 2026-09-26 óta nem utazik (D69/2): a
        // címeket a friss UDP-jegyzék terjeszti.
        const fajlok = await fajlResz();
        const csere = await csereUdpResen(eredmeny.halo, cim, port, tar, KOINO, {
          ...await azonossagBeallitasa(),
          // ⭐⭐ A FÁJL-KÖR A RÉSEN IS MEGY (5.7) — enélkül nem tudnánk meg, mi van nála.
          fajlKerelem: fajlok.kerelem,
          fajlValasz: fajlok.valasz,
          fajlOlvas: fajlok.olvas
        });

        kiir(SZIN.jo + '  ✓ kaptam ' + csere.uj + ' új eseményt, küldtem ' + csere.kuldott
          + SZIN.vege + SZIN.halvany + ' (' + csere.korok + ' kör, '
          + adatMennyiseg({ bajtKuldott: csere.bajtKuldott, bajtKapott: csere.bajtKapott })
          + ')' + SZIN.vege);
        if (csere.kivulrolIgyLatszom) {
          // ⭐⭐ EZ A LEGJOBB FORRÁS A SAJÁT CÍMÜNKRE: nem egy tükör mondja, hanem a TÁRS,
          // arról a résről, amin épp beszélünk (2026-09-18). *A végleges tükör a társ.*
          await frissUdpCimJegyzese(udpCimTarolo(),
            csere.kivulrolIgyLatszom.cim, csere.kivulrolIgyLatszom.port);
          kiir(SZIN.halvany + '  Kívülről így látszol: ' + csere.kivulrolIgyLatszom.cim
            + ':' + csere.kivulrolIgyLatszom.port + SZIN.vege);
        }

        // ===== ⭐⭐⭐ ÉS A BÁJTOK IS ÁTJÖNNEK A RÉSEN (2026-09-14) =====
        //
        // ⛔ EDDIG ITT AZONNAL BEZÁRTUK A FOGLALATOT. A `fajlUdpResen` 2026-09-13 óta kész
        // volt és mérve is — de **egyetlen éles hívó nélkül**: a fájlokat csak a
        // `fajlokElhozasa` hozta, az pedig TCP-t nyit. *Vagyis épp abban a helyzetben, amiért
        // a pajzsfúrás létezik (két zárt router), a kép soha nem jött át.*
        //
        // ⭐ A CSERE MONDJA MEG, MIT LEHET KÉRNI TŐLE: a fájl-kör válasza (`fajlokNala`) az
        // a lista, amit kértem és nála megvan. *Nem kell új kérdezősködés — ugyanaz az elv,
        // mint az `ALLAS`-nál.*
        const kerhetok = Array.isArray(csere.fajlokNala) ? csere.fajlokNala : [];
        const fajlForras = (ervenyesTablaKulcs(csere.kapottTablaKulcs) ? csere.kapottTablaKulcs.alairo : null) ?? (cim + ':' + port);
        if (kerhetok.length) {
          await fajlTanulsag(fajlForras, kerhetok, cim + ':' + port);
        }

        kiir();
        kiir(SZIN.vastag + 'FÁJLOK A RÉSEN' + SZIN.vege + SZIN.halvany
          + '   (' + kerhetok.length + ' kérhető tőle)' + SZIN.vege);

        const randevu = await fajlRandevu(eredmeny.halo, cim, port, {
          // ⭐ A SZEREPHEZ A SAJÁT KÜLSŐ CÍMEM KELL — és azt épp az imént mondta meg a csere.
          sajatCim: csere.kivulrolIgyLatszom
            ? csere.kivulrolIgyLatszom.cim + ':' + csere.kivulrolIgyLatszom.port
            : null,
          kerhetok,
          blob: fajlBlobTarolo(KOINO),
          tar, koino: KOINO,
          // ⛔ D93/3: a zárt koino nem szabad társának fájlt nem adunk.
          fajlOlvas: csere.tarsKorlatozva ? null : (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat),
          korlat: FAJL_KORLAT,
          ujKerhetok: szovegKepeiKeresre(fajlBlobTarolo(KOINO)),
          // ⭐ D114: a közös munka és a forrás-tudás a kézi csere randevúján is.
          kozosMunka: fajlMunkak, forras: fajlForras, fajlForrasok: fajlForrasTudas(fajlForras),
          kiszolgalasiKeret: kiszolgalasiKeretKapcsolo(),
          keretTars: { tabla: ervenyesTablaKulcs(csere.kapottTablaKulcs) ? csere.kapottTablaKulcs.alairo : null, cim },
          utana: (e) => {
            if (e.mi === 'SZEREP' && e.szerep === 'nem-tudom') {
              // ⚠️ A HIÁNYT KIMONDJUK (D19) — különben csak annyi látszana, hogy „nem jött".
              kiir(SZIN.nem + '  ⚠ Nem tudom, melyikünk kérdezzen előbb' + SZIN.vege
                + SZIN.halvany + ' (a társ nem mondta meg, hogyan lát kívülről) —'
                + ' ezért csak kiszolgálok.' + SZIN.vege);
            }
            if (e.mi === 'MEGJOTT') {
              kiir(SZIN.jo + '  ✓ megjött egy fájl' + SZIN.vege + SZIN.halvany
                + ' (' + adatMennyiseg({ bajtKuldott: e.bajt }) + ')' + SZIN.vege);
            }
            if (e.mi === 'NEM-JOTT') {
              kiir(SZIN.halvany + '  · egy fájl nem jött át: ' + (e.ok ?? 'ismeretlen ok')
                + SZIN.vege);
            }
          }
        });

        if (randevu.kesz || randevu.bukott || randevu.kiszolgalt) {
          kiir(SZIN.halvany + '  ' + randevu.kesz + ' megérkezett · ' + randevu.bukott
            + ' nem sikerült · ' + randevu.kiszolgalt + ' fájlt adtam neki'
            + (randevu.korlatElerve ? ' · a többi a következő körben (kérés-korlát)' : '')
            + SZIN.vege);
        }

        // ⛔ A FOGLALATOT CSAK MOST ZÁRJUK — a fájlok utolsó szelete után.
        eredmeny.halo.close();
      } else if (eredmeny.nincsKozos) {
        // ⭐⭐ D124 ④: a rés megnyílt (a kopogása átjött), de a kézfogás nem indulhat — a teendő a fenti mondatban.
        kiir(SZIN.nem + '✗ A rés megnyílt, de nincs közös szállításunk — nem fogunk kezet: ' + eredmeny.nincsKozos.uzenet + SZIN.vege);
      } else if (eredmeny.sikerult) {
        // ⚠️ FÉL SIKER: az ő csomagjai átjönnek, a mieink nem. Ez is mérés, nem hiba.
        kiir(SZIN.nem + '⚠ FÉL SIKER: az ő kopogása átjött, a miénk nem.' + SZIN.vege);
        kiir(SZIN.halvany + '  Vagyis a MI routerünk enged befelé, az övék nem.' + SZIN.vege);
      } else {
        kiir(SZIN.nem + '✗ Nem jött át semmi (' + eredmeny.kuldott + ' kopogás, '
          + eredmeny.eltelt + ' ms).' + SZIN.vege);
        kiir(SZIN.halvany + '  Vagy nem futott a másik oldalon, vagy mindkét router zár.'
          + SZIN.vege);
      }
      break;
    }

    case 'hozd': {
      // ===== ⭐ BÖNGÉSZŐ-LEKÉRÉS: „add ide EZT az egy entitást" =====
      //
      // ⭐ MIÉRT KELL, HA VAN CSERE? Csaba észrevétele: *„böngészés közben az összes
      // entitásnak elérhetőnek kell lennie."* A rendes csere MINDENT áthoz, amit a másik
      // tud és mi nem — böngészéskor viszont EGYETLEN entitás kell, most azonnal. A
      // periodikus csere erre elvileg alkalmatlan: hiába ér körbe minden esemény öt perc
      // alatt, ha egy nem tárolt entitást akarok megnyitni.
      //
      // ⭐ 2026-09-26 ÓTA A KAPUN (D69/2): minden jelöltre EGYSZERRE kopogunk, és akinél
      // megnyílik a rés, attól kérjük a szeletet (`szeletUdpResen`). ⚠️ A túloldalon a
      // rendes csere-munka áll — az első üzenetünkből látja, hogy csak egy szeletet kérünk.
      const entitas = ervek[0];
      if (!entitas) {
        throw new Error('Melyik entitást hozzam?'
          + '\n  node koino.js hozd <azonosító> [cím] [port]');
      }

      const jegyzekTarolo = szeletJegyzekTarolo();
      const tarolo = tarsakTarolo();

      // ----- KIT KÉRDEZZÜNK MEG? -----
      // 1. akit megadtak · 2. akinél KORÁBBAN LÁTTUK ezt az entitást · 3. az induló címek
      let cimek;
      if (ervek[1]) {
        cimek = [{ hoszt: ervek[1], port: parseInt(ervek[2], 10) || ALAP_PORT }];
      } else {
        const jegyzek = await jegyzekTarolo.olvas();
        const ismertek = szeletCimei(jegyzek, entitas);
        const tarsak = tarsakSorrendje(await tarolo.olvas());
        // ⭐ D91/3: ha a raj nem ismer tartót, a KÖZVETLEN KERESÉS a DHT-n (gyorsító, elhagyható — ~3 KB):
        // akik ezt a szeletet hirdetik (a vakított témán). ⚠️ Bizalom nem jár vele (3. szabály).
        let dhtTalalt = [];
        if (!ismertek.length) {
          try {
            dhtTalalt = (await cimjegyzekKeresese(temaValtozatai((n) => cimjegyzekTema(KOINO, 'szelet', entitas, n))))
              .map((t) => ({ hoszt: t.cim, port: t.port }));
          } catch { /* a DHT segédeszköz: ha nem elérhető, a társak maradnak */ }
          if (dhtTalalt.length) {
            kiir(SZIN.halvany + '  📇 a DHT-n ' + dhtTalalt.length + ' hirdető ennél a szeletnél' + SZIN.vege);
          }
        }
        // A szelet-jegyzék ELÖL: ott biztosan megvolt egyszer; utána a hirdetők, végül az induló címek.
        const volt = new Set();
        cimek = [...ismertek, ...dhtTalalt, ...tarsak]
          .map((c) => ({ hoszt: c.hoszt, port: Number(c.port) }))
          .filter((c) => !volt.has(c.hoszt + ':' + c.port) && volt.add(c.hoszt + ':' + c.port));
      }

      if (!cimek.length) {
        kiir(SZIN.nem + 'Nincs kit megkérdezni.' + SZIN.vege);
        kiir(SZIN.halvany + 'Adj meg egy címet, vagy vegyél fel társat: node koino.js tars <cím>'
          + SZIN.vege);
        break;
      }

      kiir(SZIN.vastag + 'HOZOM: ' + entitas.slice(0, 12) + '…' + SZIN.vege
        + SZIN.halvany + '   (' + cimek.length + ' címre kopogok egyszerre)' + SZIN.vege);

      // ⭐⭐ B/2 (D75): amit nem vállalok, az az ÁTMENETI tárba kerül (eldobható) — ugyanazon a kapun át.
      const vallalas = await sajatVallalasa((await kepetKeszit()).allapot);
      const celTar = vallalas.szeletek.has(entitas) ? tar : atmenetiCel;
      const azonossag = await azonossagBeallitasa();
      const { kapu } = await keziKapuNyitasa((halo, t) =>
        szeletUdpResen(halo, t.cim, t.port, celTar, KOINO, entitas, azonossag));
      let kor;
      try {
        kor = await kapu.kopog(cimek.map((c) => ({ cim: c.hoszt, port: c.port })),
          { idokorlat: KEZI_KOPOGAS_MS });
      } finally {
        kapu.zar();
      }

      // ⚠️ EGY ELÉRHETETLEN CÍM NEM HIBA, HANEM A NORMÁLIS MŰKÖDÉS (D33) — megnevezzük, megyünk tovább.
      let siker = null;
      for (const e of kor.eredmenyek) {
        if (e.ok && !siker) {
          siker = { ...e.eredmeny, cim: { hoszt: e.cim, port: e.port } };
          kiir(SZIN.jo + '  ✓ ' + e.cim + ' — ' + e.eredmeny.kapott + ' esemény, ebből ÚJ: '
            + e.eredmeny.uj + SZIN.vege + SZIN.halvany + ' (' + adatMennyiseg(e.eredmeny) + ')'
            + SZIN.vege);
        } else if (!e.ok) {
          kiir(SZIN.halvany + '  · ' + e.cel.cim + ' ' + e.cel.port + ' — ' + e.hiba + SZIN.vege);
        }
      }

      if (!siker) {
        // ⭐ EZ NEM HIBA, HANEM ÁLLAPOT (D21 mintája): „jelenleg nem elérhető". A koino
        // bejelent, nem bíráskodik (D19).
        kiir();
        kiir(SZIN.nem + 'Ez az entitás JELENLEG NEM ELÉRHETŐ.' + SZIN.vege);
        kiir(SZIN.halvany + 'Vagy senki sem tartja már (D14: ami senkinek nem kell, elfelejtődik),'
          + ' vagy a tartói épp alszanak. Kívülről a kettő nem különböztethető meg.' + SZIN.vege);
        break;
      }

      // ⭐ B/2: hova került — és a megnézése (a „megnézett” ettől marad tovább az átmeneti tárban).
      if (celTar === atmenetiCel) {
        await atmeneti.megnezve(entitas);
        kiir(SZIN.halvany + '  → az átmeneti tárba (nem vállalod — ha kell a hely, ez megy el elsőként,'
          + ' ha rég nem nézted meg)' + SZIN.vege);
      }

      // ----- ⭐ MEGJEGYEZZÜK, KINÉL VOLT MEG -----
      // Név nélkül: csak cím, port és idő (D6). A döntéshez soha nem kell KONKRÉT embert
      // elérni, csak valakit, akinél megvan.
      if (siker.kapott > 0) {
        const jegyzek = await jegyzekTarolo.olvas();
        await jegyzekTarolo.ir(szeletJegyzekTakaritasa(
          szeletCimMegjegyzese(jegyzek, entitas, siker.cim.hoszt, siker.cim.port)
        ));
      }

      kiir();
      kiir(SZIN.halvany + 'Az állapot: node koino.js' + SZIN.vege);
      break;
    }

    case 'csere': {
      // ⭐ 2026-09-26 ÓTA A KAPUN (D69/2): a kézi csere ugyanazt a munkát végzi, mint az
      // őrjárat és a postaláda (`csaladMunkaKeszito`) — csere, kötés, tanulás, fájl-randevú.
      // *Ami csak az őrjáratban megy, arról nem tudjuk, hogy kézzel is működik-e — és fordítva.*
      const tarolo = tarsakTarolo();
      const kezdet = Date.now();

      // ===== EGY MEGADOTT CÍM =====
      // Marad, mert kell: az első társat valahonnan meg kell adni (kézzel átvitt címmel),
      // és a mérésekhez is ez a legrövidebb út. ⚠️ NAT mögött csak akkor megy át, ha a
      // másik is kopog ránk (vagy a wifin vagytok) — két idegen router között a
      // `pajzsfuro` az út, mindkét oldalon.
      if (ervek[0]) {
        const cim = ervek[0];
        const port = parseInt(ervek[1], 10) || ALAP_PORT;
        const { kor, allando, kapuPort } = await keziCsere([{ hoszt: cim, port }]);
        const e = kor.eredmenyek[0];
        if (!e?.ok) throw new Error(keziHibaSzovege(e, cim, port));
        const eredmeny = e.eredmeny;

        // ⚠️ MÁSIK KOINO: ez NEM hiba, csak nincs miről beszélni. Ki kell mondani, mert
        // különben a „kaptam 0, küldtem 0" úgy néz ki, mintha minden rendben lenne.
        if (eredmeny.masKoino) {
          kiir(SZIN.nem + 'Ez a készülék egy MÁSIK koinoé: ' + eredmeny.masKoino + SZIN.vege);
          kiir(SZIN.halvany + 'A tiéd: ' + KOINO + ' — nem cseréltünk semmit, és ez így helyes.'
            + SZIN.vege);
          kiir(SZIN.halvany + 'Ha ugyanabban a koinoban akartok lenni, a KOINO_AZONOSITO'
            + ' változónak kell egyeznie.' + SZIN.vege);
          break;
        }

        kiir(SZIN.jo + 'Csere kész' + SZIN.vege + SZIN.halvany
          + ' — kaptam ' + eredmeny.uj + ' új eseményt, küldtem ' + eredmeny.kuldott
          + ' (' + eredmeny.korok + ' kör, ' + (Date.now() - kezdet) + ' ms, '
          + adatMennyiseg({ bajtKuldott: eredmeny.bajt }) + ')' + SZIN.vege);
        if (!allando) {
          kiir(SZIN.halvany + '  (a ' + ALAP_PORT + '-es portot egy futó őrjárat vagy postaláda'
            + ' fogja — a ' + kapuPort + '-esről kopogtam)' + SZIN.vege);
        }

        // Akivel egyszer sikerült, azt megjegyezzük — különben minden cserénél újra kézzel
        // kellene beírni a címet. ⚠️ A `modosit()`-on át, mint a lista minden más írása.
        let volt = false;
        await tarolo.modosit((lista) => {
          volt = lista.some((t) => t.hoszt.toLowerCase() === cim.toLowerCase()
            && Number(t.port) === port);
          return tarsHozzaadasa(lista, { hoszt: cim, port }).map((t) =>
            (t.hoszt.toLowerCase() === cim.toLowerCase() && Number(t.port) === port)
              ? { ...t, utoljara: Date.now(), sikertelen: 0 } : t);
        });
        if (!volt) kiir(SZIN.halvany + 'Felvettem a társak közé (levenni: tars torol '
          + cim + ' ' + port + ')' + SZIN.vege);

        kiir(SZIN.halvany + 'Az állapot: node koino.js' + SZIN.vege);
        break;
      }

      // ===== MINDENKI A LISTÁRÓL — egyszerre, a kapun =====
      const lista = await tarolo.olvas();
      if (!lista.length) {
        throw new Error('Nincs egyetlen társ sem. Vegyél fel egyet:'
          + '\n  node koino.js tars <cím> [port] [név]'
          + '\nvagy adj meg most egy címet:  node koino.js csere <cím> [port]');
      }

      kiir(SZIN.vastag + 'CSERE ' + lista.length + ' társsal' + SZIN.vege);

      const { kor } = await keziCsere(lista.map((t) => ({ hoszt: t.hoszt, port: Number(t.port) })));
      const nevek = new Map(lista.map((t) => [t.hoszt + ':' + Number(t.port), t.nev]));
      let osszUj = 0, osszKuldott = 0, osszBajt = 0;
      for (const e of kor.eredmenyek) {
        const nev = nevek.get(e.cel.cim + ':' + e.cel.port);
        const cimke = nev ? nev : e.cel.cim + ' ' + e.cel.port;
        if (e.ok && e.eredmeny?.masKoino) {
          kiir(SZIN.halvany + '  · ' + cimke + ' — egy MÁSIK koinoé (' + e.eredmeny.masKoino
            + '), nincs mit cserélni' + SZIN.vege);
          continue;
        }
        if (e.ok) {
          osszUj += e.eredmeny.uj; osszKuldott += e.eredmeny.kuldott; osszBajt += e.eredmeny.bajt;
          kiir(SZIN.jo + '  ✓ ' + cimke + SZIN.vege + SZIN.halvany
            + ' — kaptam ' + e.eredmeny.uj + ', küldtem ' + e.eredmeny.kuldott
            + ' (' + e.eredmeny.korok + ' kör, ' + adatMennyiseg({ bajtKuldott: e.eredmeny.bajt })
            + ')' + SZIN.vege);
        } else {
          kiir(SZIN.halvany + '  · ' + cimke + ' — nem érhető el: ' + e.hiba + SZIN.vege);
        }
      }
      // ⭐ A KÖR MEGFIGYELÉSEI A FRISS LISTÁRA — ugyanaz az őr, mint az őrjáratnál.
      // ⚠️ *Ha a hívóra bíznánk, az egyik út megtenné, a másik elfelejtené.*
      await tarolo.modosit((friss) =>
        megfigyelesekRavezetese(friss, kopogasMegfigyelesei(lista, kor.eredmenyek)));

      kiir();
      // ⚠️ A NULLA SIKER SEM HIBA: a koino ettől még működik, csak most nem terjedt.
      // Ezért nem `throw`, és ezért nem 1-es kilépési kód (2. szabály).
      kiir((kor.sikeres ? SZIN.jo : SZIN.nem) + kor.sikeres + '/' + kor.eredmenyek.length
        + ' társ vette fel' + SZIN.vege + SZIN.halvany
        + ' — összesen ' + osszUj + ' új esemény, ' + osszKuldott + ' küldött'
        + ' (' + (Date.now() - kezdet) + ' ms, ' + adatMennyiseg({ bajtKuldott: osszBajt })
        + ')' + SZIN.vege);
      if (!kor.sikeres) {
        kiir(SZIN.halvany + 'Egy társ sem válaszolt. Ez nem hiba — később újra megy;'
          + ' addig is minden művelet mehet tovább helyben.' + SZIN.vege);
      }

      kiir(SZIN.halvany + 'Az állapot: node koino.js' + SZIN.vege);
      break;
    }

    // ===================================
    // A FELÜLET (Szakasz 5 / 5.1) — a helyi kapu
    // ===================================
    //
    // ⚠️ NE KEVERD a `kapu` paranccsal: az a ROUTERT kéri meg, hogy engedjen be kívülről;
    // ez itt a SAJÁT GÉPEN nyit egy ajtót a böngészőnek. A kettőnek semmi köze egymáshoz.
    //
    // ⭐ A 4. SZABÁLY ITT LÁTSZIK: ez a parancs KÉNYELEM. Amit a lapon meg lehet csinálni,
    // azt a parancssorból is meg lehet — ha a böngésző egyszer nem elérhető, a koino
    // ugyanúgy működik, csak kevésbé kényelmesen.
    case 'felulet': {
      const port = parseInt(ervek[0], 10) || FELULET_PORT;

      // ⭐ A KEZELŐ ITT SZÜLETIK, NEM A KAPUBAN. A kapu semmit nem tud a koinoról; a
      // domain-tudás mind ezen az egy függvényen megy át. Ez tartja a nyilat
      // „felület → program" irányba (felulet_terv 3. pont).
      //
      // ⏸️ MA KÉT VÉGPONT VAN (5.1: `en`, 5.2: `pakli`). A többi a `szakasz5_terv.md`
      // térképe szerint jön — de a LÉNYEG már itt eldőlt: a lap SOSE kérhet „mindent".
      //
      // ===================================
      // ⭐⭐ A FELÜLET AKTÍV KOINOJA (5.6) — futás közben váltható
      // ===================================
      //
      // ⛔ A PARANCSSOR EGY KOINORA SZÓL, A FELÜLET NEM. Egy `node koino.js gondolat …`
      // hívás egyetlen koinoban dolgozik, és ez helyes: a `KOINO_AZONOSITO` indításkor
      // eldől. A **belépő tér** viszont a koinok FÖLÖTT áll — a lap onnan lép be az
      // egyikbe, majd vissza, majd egy másikba, **újraindítás nélkül**.
      //
      // ⭐ Ezért tart a felület koinonként egy **nyitott állapotot**: a koino PÉLDÁNYA (FL1 — a tár, az
      // átmeneti tár, a környezet az íráshoz, a kérelmek, a felderítés, a postafiók, a bekapcsolódás) és saját
      // pakli-nézet. ⚠️ A **kulcs közös** — a D15 szerint a személyazonosság a készüléké, nem a koinoé; a
      // *tagság* az, ami koino-helyi.
      //
      // ⚠️ A pakli-nézet KOINONKÉNT külön: a horgony „az első N esemény" képe, és az
      // eseményhalmaz koinonként más. Egy közös nézet a váltás után **másik koino képét**
      // adná vissza a gyorsítótárból.
      // ⭐ D70: a felület a futása végéig tartja az író-szerepet, ha most senki nem író.
      await tar.iroLeszek();
      const nyitottKoinok = new Map();
      // ⭐ (2026-12-02 — a ④ kézi próbájának lelete, Csaba: „Igen, javítsd”): A LAP UTOLSÓ KOINOJA. A lap választását (a téren — `ter/valt`
      // —, egy meghívó elfogadása után) eddig csak ez a folyamat tartotta: egy újraindulás után (kipróbálás, telepítés, visszaállás, egy
      // leállítás) a lap a becenév koinojában nyílt meg — a lapról létrehozott koino a saját becenevét kapja, így az üres „sajat”-ban.
      // Most a választás egy helyi feljegyzésbe kerül (`felulet-koino.json` — nem esemény, nem terjed), és induláskor a lap ott nyílik meg,
      // ha a koino még megvan ezen a készüléken. ⛔ A kifejezetten megadott becenév (`KOINO_AZONOSITO`) nyer — az indítók maguktól nem adják.
      const utolsoKoinoFajl = join(alapHely(), 'felulet-koino.json');
      const aktivKoinoMentese = async (k) => {
        try { await writeFile(utolsoKoinoFajl, JSON.stringify({ koino: k, ido: Date.now() }), 'utf8'); } catch { /* nem végzetes */ }
      };
      let aktivKoino = KOINO;
      if (process.env.KOINO_AZONOSITO == null) {
        try {
          const utolso = JSON.parse(await readFile(utolsoKoinoFajl, 'utf8'))?.koino;
          if (azonositoAlaku(utolso) && utolso !== KOINO && (await ismertKoinok(alapHely())).includes(utolso)) {
            aktivKoino = utolso;
            kiir(SZIN.halvany + '  A lap az utoljára választott koinoban nyílik meg: ' + rovidAzonosito(utolso) + SZIN.vege);
          }
        } catch { /* nincs feljegyzés — a becenév koinoja */ }
        // ⭐ (2026-12-07 — a párosítás utáni terepi lelet): ha nincs választás, és a becenév SEM egy ismert koinóé — a párosított
        // telefon a koinót a kezelő becenevével kapja („koino-teszt3”), „sajat” nincs; a fel nem oldott becenév egy üres álkoinó
        // lenne (a lap 10 000 pontot, „még nem volt csere”-t és üres paklit mutatott, miközben a valódi koino ott volt és cserélt) —,
        // a lap a készüléken ismert koinók közül a LEGUTÓBB ÍRTBAN nyílik meg (az eseményei fájlja szerint). Egy koinónál az az egy.
        if (aktivKoino === KOINO && !azonositoAlaku(KOINO)) {
          const ismertek = (await ismertKoinok(alapHely()).catch(() => [])).filter(azonositoAlaku);
          let legutobbi = null;
          for (const k of ismertek) {
            const ido = (await stat(join(alapHely(), k, 'esemenyek.jsonl')).catch(() => null))?.mtimeMs ?? 0;
            if (!legutobbi || ido > legutobbi.ido) legutobbi = { k, ido };
          }
          if (legutobbi) {
            aktivKoino = legutobbi.k;
            kiir(SZIN.halvany + '  A lap a készülék koinojában nyílik meg: ' + rovidAzonosito(legutobbi.k) + SZIN.vege);
          }
        }
      }

      // ===================================
      // ⭐⭐ FL1 (Csaba, 2026-10-31: (B)): A BELÉPETT KOINO A SAJÁT PÉLDÁNYÁVAL
      // ===================================
      //
      // Ugyanaz a gyár, amivel a család őrjárata dolgozik (`koinoPeldanyEgyszer`): a koino átmeneti tára, a bemondásai, a függő
      // kérelmei, a felderítése, a postafiókja, a bekapcsolódása. ⛔ Eddig csak az indításkori koino dolgozott teljesen, a többiben a
      // lap nézett és írt — mérve: a gyermekben semmit nem kért el (a nézet tartott szeletek nélkül mindent tartottnak vett), így
      // a bekapcsolódott e-ember a gyermekben újraindításig csak a helyi tudást látta. A lap kéréseit a koino CSALÁDJÁNAK őrjárata
      // viszi (D119 ④ — a család minden példányának kérelmeit és háztartását); ha nem fut, a lap kimondja (CS5 (A)).
      function aktivAllapot() {
        const k = aktivKoino;
        if (!nyitottKoinok.has(k)) {
          const a = (async () => {
            const p = await koinoPeldanyEgyszer(k);
            // ⭐ D70: a felület a futása végéig tartja az író-szerepet (ha most senki nem író) — minden belépett koinoban.
            await p.tar.iroLeszek();
            // ⭐ D95/1: a lap is az ellenőrzött lezárási összegzésekből dönt; ⭐ a ház (D100): a szigorú (b) alatt csak a tartott
            // szeletre alkalmazza a D14-et (72. mérés) — FL1 óta minden koinoban a sajátjaival.
            return { koino: k, peldany: p, pakliNezet: ujPakliNezet({ osszegzesek: p.ellenorzottOsszegzesek, tartott: p.tartottSzeleteim }) };
          })();
          nyitottKoinok.set(k, a);
          a.catch(() => nyitottKoinok.delete(k));
        }
        return nyitottKoinok.get(k);
      }

      /** ⭐ FL1: a felület megnyitott koinoinak példányai (a fő mindig köztük) — a tér ezek kártyáiról ismert gyermekeit mutatja. */
      async function feluletPeldanyai() {
        const ki = [foPeldany];
        for (const a of nyitottKoinok.values()) {
          const x = await a.catch(() => null);
          if (x && !ki.includes(x.peldany)) ki.push(x.peldany);
        }
        return ki;
      }

      const kezelo = async ({ modszer, utvonal, kereses, test }) => {

        // ⚠️⚠️ SZÁNDÉKOS ÁRNYÉKOLÁS, és ez a kulcsa az egésznek. A kezelő MINDEN sora az
        // **aktív** koinora vonatkozik, nem az indításkorira — a nevek viszont ugyanazok
        // maradnak, ezért egyetlen végpont kódját sem kellett átírni a váltás miatt.
        // ⭐ FL1: a koino-szintű nevek a belépett koino PÉLDÁNYÁÉI (a gyár nevei — ugyanazok, mint a parancsoké).
        const aktiv = await aktivAllapot();
        const KOINO = aktiv.koino;
        const pakliNezet = aktiv.pakliNezet;
        const {
          tar, kornyezet, atmeneti, bemondasok, csereAllapota, dontesAzonositoja, fejlecTudas, felderitesJegyzekIrasa,
          felderitesJegyzekOlvasasa, felderitesKor, fuggoKerelmekAllasa, halozatiKereses, hozzarendelesMegjegyzes, reszletekMegjegyzes, kezikonyvMegjegyzes, kepetKeszit,
          keresesFuggoAllasa, keresesMegjegyzes, kiszolgalasBeallitas, koinoVerzioElonezete, koinoVerzioKeszitese, programFrissitesFeltoltese,
          bekapcsolodasElonezete, bekapcsolodasVegrehajtasa, lapHianyzoinakElkerese, laposMegjegyzes, postafiokFrissitese,
          postafiokMegjegyzes, postafiokModositasa, programVerzioja, sikidomMegjegyzes, strukturaMegjegyzes, torzsElemKerese,
          torzsKerhetoi, meghivoKiadasa, kiadottMeghivok, meghivoVisszavonasa, tagsagAllapotom, profilomAllapota,
          telepitesElonezete, kartyaKodjanakKiirasa,
          // ⭐⭐ D126: a közösség feltöltött nézetei (a belépett koinoé — NZ2)
          nezetFeltoltese, nezetKartyai, nezetKartyaja, nezetBekapcsolasaKeszuleken, nezetKikapcsolasaKeszuleken, nezetKerete, koinoSzuletese,
          // ⭐⭐ D135: az alapértelmezett nézet és a nézetek képe
          alapNezetBeallitasaKeszuleken, nezetekKepe,
          // ⭐⭐ D137 ②: a nézetek könyvtára
          modulBekapcsolasaKeszuleken, sajatNezetFelvetele, modulTorleseKeszuleken,
          // ⭐⭐ D129 MA9 (B)
          letrehozoKuszobJavaslata,
          // ⭐⭐ D130 (③e, KO9 (A)): a kézikönyv-bejegyzés koinon-darabja (a nem tartott bejegyzés közösségi módosításának kéréséhez)
          koinonMelysegem
        } = aktiv.peldany;
        // ⭐ B/2: az olvasók (a pakli) a két tár nézetét kapják — FL1 óta minden koinoban (a koino átmeneti tára is látszik).
        const olvasoTar = ketTarNezet(tar, atmeneti);

        // ===================================
        // ⭐⭐ ÍRÁS (5.5) — itt születik esemény a lapról
        // ===================================
        //
        // ⚠️ MINDEN ÍRÁS EGY MŰVELET a `js/muveletek.js`-ből, ami EGY ALÁÍRT ESEMÉNYT hoz
        // létre. Nincs „mentés az adatbázisba", és a felület nem kerülhet meg semmit: az
        // esemény ugyanazon az `esemenyMentese` kapun megy be, mint a hálózatról érkező
        // (3. szabály). ⭐ A szabályokat a SZÁMÍTÁS őrzi — ha a lap szabálysértőt küld, az
        // esemény létrejön, de nem fog számítani. *A felület nem véd, és nem is kell.*
        // ===================================
        // ⭐⭐ D101 ⑥: AZ ÉRTESÍTÉSEK — a postafiók és a beállítások (helyi feljegyzés, nem esemény)
        // ===================================
        //
        // A prototípus útvonalai és alakja (`ErtesitesekModal`, `ErtesitesiBeallitasModal`, a kártyák számlálója). Itt
        // nincs szerver, ami írna: a postafiókot a készülék számolja (`postafiokFrissitese`), a beállítás helyi fájl.
        if (utvonal === '/api/ertesitesek' || utvonal.startsWith('/api/ertesitesek/')
          || utvonal === '/api/ertesitesi-beallitasok' || utvonal.startsWith('/api/ertesitesi-beallitasok/')) {
          const kozos = { tar: olvasoTar, koino: KOINO, nezet: pakliNezet, bemondasok: await bemondasok(), szerzo };
          const tarolo = ertesitesTarolo(KOINO);
          const reszek = utvonal.split('/').slice(2);           // ['ertesitesek', …] | ['ertesitesi-beallitasok', …]
          let szigoru = false;
          try { szigoru = !(await kiszolgalasBeallitas()).mindent; } catch { szigoru = false; }

          if (reszek[0] === 'ertesitesek') {
            if (modszer === 'GET' && reszek.length === 1) {
              const { pf, entitasok } = await postafiokFrissitese(kozos);
              const lap = postafiokLapja(pf, { lap: parseInt(kereses.get('lap'), 10), lapMeret: parseInt(kereses.get('lapMeret'), 10),
                agazat: kereses.get('agEntitasId') || null });
              lap.ertesitesek = lap.ertesitesek.map((t) => ({ ...t, entitasCim: entitasok?.get(t.entitasId)?.cim ?? null }));
              return { adat: { success: true, adatok: lap, koinoMegjegyzes: postafiokMegjegyzes(szigoru) } };
            }
            if (modszer === 'GET' && reszek[1] === 'olvasatlan-szam') {
              const { pf } = await postafiokFrissitese({ ...kozos, szunet: POSTAFIOK_SZAMLALO_SZUNET });
              return { adat: { success: true, adatok: { olvasatlan: pf.tetelek.filter((t) => !t.olvasva).length } } };
            }
            if (modszer === 'PATCH' && reszek[1] === 'mind-olvasott') {
              const db = await postafiokModositasa(KOINO, (pf) => olvasottnakJelol(pf, { agazat: kereses.get('agEntitasId') || null }));
              return { adat: { success: true, adatok: { modositottDarab: db } } };
            }
            if (modszer === 'PATCH' && reszek[2] === 'olvasott' && reszek[1]) {
              const t = await postafiokModositasa(KOINO, (pf) => {
                olvasottnakJelol(pf, { id: reszek[1] });
                return pf.tetelek.find((x) => x._id === reszek[1]) ?? null;
              });
              return t ? { adat: { success: true, adatok: t } } : { allapot: 404, adat: { success: false, message: 'Az értesítés nem található' } };
            }
            if (modszer === 'DELETE' && reszek.length === 2) {
              const t = await postafiokModositasa(KOINO, (pf) => {
                const i = pf.tetelek.findIndex((x) => x._id === reszek[1]);
                return i < 0 ? null : pf.tetelek.splice(i, 1)[0];
              });
              return t ? { adat: { success: true, adatok: t } } : { allapot: 404, adat: { success: false, message: 'Az értesítés nem található' } };
            }
          } else {
            const beallitasok = beallitasokAlakja(await tarolo.beallitasOlvas());
            if (reszek[1] === 'globalis') {
              if (modszer === 'PUT') {
                const uj = globalisMentese(beallitasok, test ?? {});
                await tarolo.beallitasIr(uj);
                return { adat: { success: true, adatok: uj.globalis } };
              }
              if (modszer === 'GET') {
                const pf = postafiokAlakja(await tarolo.postafiokOlvas());
                return { adat: { success: true, adatok: beallitasok.globalis,
                  koinoMegjegyzes: 'A koinoban a levél helyett a készüléked saját értesítése jön (felugró értesítés):'
                    + ' ugyanazokról, amiket kipipáltál, amikor a koino fut (a felület vagy az őrjárat).'
                    + (pf.kezbesites.hiba ? ' ⚠️ Legutóbb nem sikerült: ' + pf.kezbesites.hiba + '.' : '') } };
              }
            }
            if (modszer === 'GET' && reszek.length === 1) {
              return { adat: { success: true, adatok: Object.values(beallitasok.entitasok).map((b) => ({ ...b, _id: b.entitasId })) } };
            }
            if (modszer === 'PUT' && reszek.length === 1) {
              const az = typeof test?.entitasId === 'string' ? test.entitasId : '';
              if (!azonositoAlaku(az)) return { allapot: 400, adat: { success: false, message: 'Hiányzó vagy hibás entitás azonosító' } };
              const uj = beallitasMentese(beallitasok, az, test);
              await tarolo.beallitasIr(uj);
              return { adat: { success: true, adatok: { ...uj.entitasok[az], _id: az } } };
            }
            if (modszer === 'GET' && (reszek[1] === 'ervenyes' || reszek[1] === 'entitas') && reszek[3]) {
              const az = decodeURIComponent(reszek[3]);
              if (reszek[1] === 'entitas') {
                const b = beallitasok.entitasok[az];
                return { adat: { success: true, adatok: b ? { ...b, _id: az } : null } };
              }
              const { entitasok } = await ertesitesiKep(olvasoTar, KOINO, { szerzo, nezet: pakliNezet, bemondasok: kozos.bemondasok });
              return { adat: { success: true, adatok: ervenyesBeallitas(beallitasok, entitasok, az) } };
            }
            if (modszer === 'DELETE' && reszek.length === 2) {
              const az = decodeURIComponent(reszek[1]);
              if (!beallitasok.entitasok[az]) return { allapot: 404, adat: { success: false, message: 'A beállítás nem található' } };
              delete beallitasok.entitasok[az];
              await tarolo.beallitasIr(beallitasok);
              return { adat: { success: true, adatok: { _id: az } } };
            }
          }
          return { allapot: 404, adat: { success: false, message: 'ismeretlen értesítés-útvonal' } };
        }

        if (modszer === 'POST' || modszer === 'PUT' || modszer === 'PATCH') {

          // ===================================
          // ⭐⭐ D112 ⑤: A FELDERÍTÉS — indítás (vagy újra) és törlés a lapról
          // ===================================
          //
          // A lap csak kéri (7. szabály): a beállítás határait a program szabja (`felderites.js`), a felderítést az őrjárat
          // végzi; itt az első lépés fut (a kérések felvétele). FL1 óta bármelyik belépett koinoban (a koino családjának őrjárata
          // viszi tovább).
          // ===================================
          // ⭐⭐ D119 (①b): AZ ÚJ KOINO-VERZIÓ A LAPRÓL — ugyanaz a függvény, mint a `koinoverzio` parancsé (a kód-csomag a kártyára, a
          // gyermek születése a kód nevével, a kártya és a pont). ⚠️ Visszavonhatatlan: a lap előbb megerősítést kér.
          // ===================================
          // ⭐⭐ D120: A KÉRÉS (a „kattintás”) — egy határ fölötti elem (`elem`: a fájl lenyomata vagy `kod` — a kártya kódja) vagy
          // egy entitás minden kérhető eleme; a következő csere hozza el. A parancs (`torzs`) és a lap ugyanazt hívja.
          if (utvonal === '/api/torzs') {
            try {
              let entitas = typeof test?.entitas === 'string' && test.entitas ? test.entitas : null;
              const elem = typeof test?.elem === 'string' && test.elem ? test.elem : null;
              // a lap egy képnél csak a lenyomatot tudja — az entitást a kérhetők listájából keressük
              if (!entitas && elem) entitas = (await torzsKerhetoi()).kerhetok.find((k) => k.elem === elem)?.entitas ?? null;
              if (!entitas) return { allapot: 404, adat: { hiba: 'Nincs ilyen kérhető (határ fölötti) elem ezen a készüléken.' } };
              return { adat: { success: true, ...(await torzsElemKerese(entitas, elem)) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ⭐⭐ D136 (②): A TÖRLÉS INDÍTÁSA — a terv itt készül újra (a lapé csak kérés), a válasz (a csere-kulcs nyugtázása, a
          // csomagok) ellenőrizve. A szkript a felületet is leállítja: a lap ezután nem kap választ (ezt előre kimondja).
          if (utvonal === '/api/eltavolitas') {
            try {
              const koino = typeof test?.koino === 'string' && test.koino ? test.koino : null;
              if (koino && !azonositoAlaku(koino)) return { allapot: 400, adat: { hiba: 'A koino neve egy lenyomat (43 jel).' } };
              const terv = await eltavolitasTerve(koino);
              const { eltavolitasInditasa } = await import('./js/telepites/eltavolitas.js');
              const r = await eltavolitasInditasa(terv, { nyugta: test?.nyugta === true,
                csomagok: Array.isArray(test?.csomagok) ? test.csomagok.filter((x) => typeof x === 'string') : [] },
              { tmp: tmpdir(), kimenet: process.env.KOINO_TTY || null, rejtett: process.env.KOINO_ELTAVOLITAS_REJTETT === 'igen' });
              return { adat: { success: true, mondat: r.mondat, kor: terv.kor, rendszer: terv.rendszer } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ⭐⭐ D125 (TK1, TK4): A TELEPÍTÉS A KÁRTYÁRÓL — a kiírás (csak a teljes, ellenőrzött kóddal) és a csere indítása (a
          // futó program — ez is — leáll, az új indul; a lap kulcsa indításonként új: az új program a saját lapját nyitja meg).
          if (utvonal === '/api/telepites') {
            try {
              const kartya = typeof test?.kartya === 'string' ? test.kartya : '';
              const el = await telepitesElonezete(kartya);
              if (el.ugyanaz) return { allapot: 400, adat: { hiba: 'Ezen a készüléken már ez a program fut.' } };
              // ⭐⭐ D132 (④d — KV7 (A)): egy programfrissítés más maggal nem települ
              if (el.frissitesMasMag) {
                return { allapot: 400, adat: { hiba: 'Ez a programfrissítés-kártya más magú kódot hoz, mint ennek a koinonak a magja — nem'
                  + ' telepítem (az új számítás csak koino-verzióként osztható meg).' } };
              }
              if (!el.hely.lehet) return { allapot: 400, adat: { hiba: 'A csere ezen a készüléken nem megy: ' + el.hely.ok } };
              if (!el.teljes) {
                return { allapot: 400, adat: { hiba: 'A kártya kódjából még nincs meg minden fájl (' + el.megvan + '/' + (el.osszes ?? '?')
                  + ') — előbb kérd el (a „Kód” fül).' } };
              }
              const k = await kartyaKodjanakKiirasa(kartya);
              const c = await programCsereje({ kod: k.kod, kartya, port });
              return { adat: { success: true, mondat: c.mondat, fajl: k.fajl } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message, kod: hiba.kod ?? null } };
            }
          }
          // ⭐⭐ D132 (④a — KV6 (A)): A FEJLESZTÉSI MÁSOLAT — ugyanaz, mint a `telepit masolat [uj]` parancsé (④ (A): a meglévőt csak
          // kifejezett kérésre írja felül).
          if (utvonal === '/api/program/masolat') {
            try {
              return { adat: { success: true, ...(await fejlesztesiMasolatKeszitese({ uj: test?.uj === true })) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D132 (④d — KV7 (A)): A PROGRAMFRISSÍTÉS — ugyanaz, mint a `programfrissites` parancsé (csak azonos maggal)
          if (utvonal === '/api/programfrissites') {
            try {
              const p = await programFrissitesFeltoltese({ cim: test?.cim, leiras: typeof test?.leiras === 'string' && test.leiras.trim()
                ? test.leiras.trim() : null, pont: Number.isSafeInteger(test?.pont) ? test.pont : KEZDO_PONT });
              return { adat: { success: true, kartya: p.kartya.azonosito, kod: p.kod, kodFajlok: p.kodFajlok, pont: p.pont } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D132 (④c — KV6 (A)): A GYORS PRÓBÁK a fejlesztési másolatban (a lap nem várja meg: az állást a `/api/telepites` mondja)
          if (utvonal === '/api/program/proba') {
            try {
              return { adat: { success: true, ...(await gyorsProbaInditasa()) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D132 (④c — KV6 (A)): A KIPRÓBÁLÁS — ugyanaz, mint a `telepit kiprobal igen` parancsé (a futó program leáll, a változat
          // indul; az eredeti megmarad — ④ (A))
          if (utvonal === '/api/program/kiprobal') {
            try {
              const c = await kiprobalas({ mindenkepp: test?.mindenkepp === true, port });
              return { adat: { success: true, mondat: c.mondat } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D125 (TK5): A VISSZAÚT — az előző program (a `-regi`) kerül a helyére.
          if (utvonal === '/api/telepites/vissza') {
            try {
              const c = await programCsereje({ vissza: true, port });
              return { adat: { success: true, mondat: c.mondat } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ===================================
          // ⭐⭐ D126 (D123 PR4): A KÖZÖSSÉG FELTÖLTÖTT NÉZETEI — a feltöltés, a be- és kikapcsolás, és a nézet kérdései
          // ===================================
          //
          // A feltöltés ugyanaz a függvény, mint a `nezet uj` parancsé (a fájl base64-ben, mint a `/api/feltoltes/fajl`-nál). A
          // bekapcsolás a lap kimondott lenyomatával (amit az e-ember látott — NZ1); a nézet kérdéseit a lap EGY úton adja tovább, és csak
          // a bekapcsolt nézetét: a válasz a nézet-felület alakja (`nezetFelulet.js` — NZ3, NZ4), nem a lap belső útjaié.
          if (utvonal === '/api/nezet') {
            try {
              if (typeof test?.adat !== 'string' || !test.adat) return { allapot: 400, adat: { hiba: 'Melyik HTML-fájl a nézet? (nincs mit feltölteni)' } };
              const bajtok = new Uint8Array(Buffer.from(test.adat, 'base64'));
              const n = await nezetFeltoltese({ cim: test?.cim, leiras: typeof test?.leiras === 'string' && test.leiras.trim() ? test.leiras.trim() : null,
                pont: Number.isSafeInteger(test?.pont) ? test.pont : KEZDO_PONT, nev: typeof test?.nev === 'string' ? test.nev : null, bajtok });
              pakliNezet.horgony = null;      // a kép elavult
              return { adat: { success: true, ...n } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D137 ②: a bekapcsolás egy kártyáról (a kód a könyvtárba — `{kartya, lenyomat}`), vagy egy könyvtárban élő modulé
          // ebben a koinoban (`{modul}`)
          if (utvonal === '/api/nezet/be') {
            try {
              if (typeof test?.modul === 'string' && test.modul) {
                return { adat: { success: true, modul: await modulBekapcsolasaKeszuleken(test.modul) } };
              }
              const lenyomat = typeof test?.lenyomat === 'string' && test.lenyomat ? test.lenyomat : null;
              if (!lenyomat) return { allapot: 400, adat: { hiba: 'A bekapcsoláshoz a kód lenyomata kell (amit láttál).' } };
              return { adat: { success: true, nezet: await nezetBekapcsolasaKeszuleken(test?.kartya, lenyomat) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message, kod: hiba.kod ?? null } };
            }
          }
          if (utvonal === '/api/nezet/ki') {
            try {
              return { adat: { success: true, ...(await nezetKikapcsolasaKeszuleken({ kartya: test?.kartya ?? null, modul: test?.modul ?? null })) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D137 ②: a saját nézet — egy HTML-fájl a könyvtárba (base64-ben, mint a feltöltés), és bekapcsolva ebben a koinoban
          if (utvonal === '/api/nezet/sajat') {
            try {
              if (typeof test?.adat !== 'string' || !test.adat) return { allapot: 400, adat: { hiba: 'Melyik HTML-fájl a nézet? (nincs mit felvenni)' } };
              const bajtok = new Uint8Array(Buffer.from(test.adat, 'base64'));
              return { adat: { success: true, modul: await sajatNezetFelvetele({ cim: test?.cim, nev: typeof test?.nev === 'string' ? test.nev : null,
                bajtok }) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D137 ③: egy fájl NYILATKOZATA (az ablak a fájl kiválasztása után mondja meg, mit fog kérdezni) — semmit nem ír
          if (utvonal === '/api/nezet/nyilatkozat') {
            try {
              if (typeof test?.adat !== 'string' || !test.adat) return { allapot: 400, adat: { hiba: 'Melyik HTML-fájl? (nincs mit megnézni)' } };
              return { adat: { nyilatkozat: nyilatkozatKodbol(new Uint8Array(Buffer.from(test.adat, 'base64'))), kerdesSzoveg: NEZET_KERDES_SZOVEGE } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message, kod: hiba.kod ?? null } };
            }
          }
          // ⭐⭐ D137 ②: egy modul törlése a könyvtárból (minden koinoban kikapcsol)
          if (utvonal === '/api/nezet/torol') {
            try {
              return { adat: { success: true, ...(await modulTorleseKeszuleken(test?.modul)) } };
            } catch (hiba) {
              return { allapot: hiba.kod === 'NINCS' ? 404 : 400, adat: { hiba: hiba.message } };
            }
          }
          // ⭐⭐ D135 (3.): az alapértelmezett nézet ebben a koinoban ezen a készüléken
          if (utvonal === '/api/nezet/alap') {
            try {
              return { adat: { success: true, ...(await alapNezetBeallitasaKeszuleken(test?.nezet)) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          if (utvonal === '/api/nezet/kerdes') {
            try {
              // ⭐⭐ D137 ②: a kérdező a MODUL (a könyvtárban él, ebben a koinoban bekapcsolva)
              const modul = typeof test?.modul === 'string' ? test.modul : '';
              const m = (await nezetKonyvtar().olvas()).modulok[modul];
              if (!m || !bekapcsoltModul(await nezetJegyzek().olvas(), KOINO, modul)) {
                return { allapot: 403, adat: { hiba: 'Ez a nézet nincs bekapcsolva ebben a koinoban ezen a készüléken.' } };
              }
              // ⭐⭐ D137 ③: csak azt kérdezheti, amit a nyilatkozata kimond (a bekapcsolás ablaka ezt mondta) — a változata szerint
              if (!m.nyilatkozat.kerdesek.includes(test?.kerdes)) {
                return { allapot: 403, adat: { hiba: 'Ezt a kérdést a nézet nem mondta ki a nyilatkozatában: ' + String(test?.kerdes).slice(0, 40)
                  + ' (a kimondottak: ' + (m.nyilatkozat.kerdesek.join(', ') || 'egy sem') + ').' } };
              }
              const k = nezetKerdesAlakja(test?.kerdes, test?.adat, m.nyilatkozat.felulet);
              if (k.hiba) return { allapot: 400, adat: { hiba: k.hiba } };
              if (k.kerdes === 'koino') {
                const sz = await koinoSzuletese();
                // ⚠️ a nézet-felület 1 alakja: a `kartya` marad (egy saját fájlnál null), a `modul` új mező (D137 8.: a régi nem változik)
                return { adat: { valasz: { azonosito: KOINO, nev: sz?.adat?.nev ?? null, szabalyok: koinoSzabalyai(sz), felulet: m.nyilatkozat.felulet,
                  nezet: { kartya: m.forras.kartya ?? null, modul, cim: m.cim } } } };
              }
              if (k.kerdes === 'en') return { adat: { valasz: { kulcs: szerzo } } };
              const darabOlvas = (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat);
              if (k.kerdes === 'szoveg') {
                const t = await entitasSzovege(olvasoTar, KOINO, k.adat.azonosito, { nezet: pakliNezet, darabOlvas });
                if (!t) return { allapot: 404, adat: { hiba: 'Nincs ilyen entitás ezen a készüléken.' } };
                return { adat: { valasz: { azonosito: t.azonosito, szoveg: t.szoveg ?? null, hianyzik: t.szovegHianyzik === true } } };
              }
              // ⭐⭐ D137 ④ (D137 7.): a síkidom kérdése — UGYANAZ a gyűjtés: a szülő gyerekei a küszöb fölött, és ha nem ismerem mind,
              // a program elkéri őket (a síkidom útja); a válasz a nézet alakjában (a pakli kártyáiból)
              if (k.kerdes === 'gyerekek') {
                const r = await sikidomGyerekek(olvasoTar, KOINO, { szerzo, nezet: pakliNezet, bemondasok: await bemondasok(),
                  fejlecTudas: await fejlecTudas(), szulo: k.adat.szulo, minPont: k.adat.minPont, kurzor: k.adat.kurzor, darab: k.adat.darab,
                  kartyaval: true });
                const keres = r.hianyzik.length ? await lapHianyzoinakElkerese(r.hianyzik) : { fuggo: 0 };
                return { adat: { valasz: { szulo: k.adat.szulo, gyerekek: (r.kartyak ?? []).map(nezetEntitasa),
                  osszesGyerekPont: Number.isFinite(r.osszesGyerekPont) ? r.osszesGyerekPont : null,
                  kovetkezo: r.vanTovabb ? gyerekKurzor(r.kurzor) : null, teljes: r.teljes === true, ismert: r.ismert ?? 0,
                  betoltes: keres.fuggo > 0 } } };
              }
              // entitasok — egy oldal a közös képből (a pakli lapos útja, a nézet alakjában). ⭐⭐ D137 ④: a szűrőkkel (az ág, a típus, a
              // gondolattípus, a kategória, a pontküszöb), és ami hiányzik (az ág-szűréshez egy felmenő, a pont szerinti sorhoz a bejáró
              // kérése), azt a program elkéri — mint a paklinál (`/api/pakli`)
              const oldal = await pakliOldal(olvasoTar, KOINO, { rendezes: k.adat.rendezes, irany: k.adat.irany,
                kurzor: k.adat.kurzor ?? undefined, darab: k.adat.darab, szerzo, nezet: pakliNezet, darabOlvas,
                agazat: k.adat.ag ?? undefined, szuro: k.adat.szuro,
                bemondasok: await bemondasok(), fejlecTudas: await fejlecTudas() });
              const keres = oldal.hianyzik?.length ? await lapHianyzoinakElkerese(oldal.hianyzik) : { fuggo: 0 };
              return { adat: { valasz: { entitasok: (oldal.kartyak ?? []).map(nezetEntitasa), kovetkezo: oldal.kovetkezoKurzor ?? null,
                osszes: Number.isSafeInteger(oldal.osszes) ? oldal.osszes : null, betoltes: keres.fuggo > 0 } } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          if (utvonal === '/api/koinoverzio') {
            try {
              const nev = typeof test?.nev === 'string' ? test.nev.trim() : '';
              if (!nev) return { allapot: 400, adat: { hiba: 'Mi legyen a gyermek (a koino-verzió) neve?' } };
              const szabalyok = test?.szabalyok && typeof test.szabalyok === 'object' && !Array.isArray(test.szabalyok)
                ? test.szabalyok : {};
              const szabalyHiba = szabalyokAlakiHibaja(Object.keys(szabalyok).length ? szabalyok : undefined);
              if (szabalyHiba) return { allapot: 400, adat: { hiba: 'A gyermek szabályai: ' + szabalyHiba } };
              const v = await koinoVerzioKeszitese(KOINO, { nev,
                leiras: typeof test?.leiras === 'string' && test.leiras.trim() ? test.leiras.trim() : null,
                szabalyok, pont: Number.isSafeInteger(test?.pont) ? test.pont : KEZDO_PONT });
              pakliNezet.horgony = null;
              return { adat: { success: true, gyermek: v.szuletes.azonosito, nev, kartya: v.kv.azonosito, kod: v.kod, pont: v.pont,
                hozottOsszeg: v.hozottOsszeg, fajlok: v.kodFajlok, bajt: v.kodBajt } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ===================================
          // ⭐⭐ D122: A MEGHÍVÓ KIÁLLÍTÁSA ÉS VISSZAVONÁSA — a prototípus „Meghívóim” ablakának útvonalain (a lap a prototípus
          // `MeghivoModal`-ját futtatja bájtra változatlanul): a meghívott teljes neve és a nyilatkozat kötelező; ugyanaz a
          // függvény, mint a `meghivo "<név>" kijelentem` parancsé.
          // ===================================
          if (utvonal === '/api/meghivo') {
            try {
              const m = await meghivoKiadasa({ nev: test?.meghivottNev, nyilatkozat: test?.tanusitva === true });
              return { adat: { data: { _id: m.azonosito, kod: m.szoveg, statusz: 'Aktiv' } } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          {
            const v = utvonal.match(/^\/api\/meghivo\/([A-Za-z0-9_-]{16,64})\/visszavonas$/);
            if (v) {
              return (await meghivoVisszavonasa(v[1])) ? { adat: { data: { _id: v[1], statusz: 'Visszavont' } } }
                : { allapot: 400, adat: { hiba: 'Ez a meghívó már nem aktív (felhasználták, lejárt vagy visszavontad).' } };
            }
          }
          // ⭐⭐ D122: A PROFILOM a lapról (az első megnyitáskor felkínált űrlap, és a fő menü „eember beállítások” pontja): a
          // teljes név, a becenév, az ország, a régió, a település — mind nem kötelező, ha a koino nem várja; ugyanaz, mint a
          // `profil` parancsé.
          if (utvonal === '/api/profil') {
            const nyers = test?.mezok && typeof test.mezok === 'object' ? test.mezok : {};
            const mezok = {};
            for (const k of ['nev', 'becenev', 'orszag', 'regio', 'telepules']) {
              if (typeof nyers[k] === 'string' && nyers[k].trim()) mezok[k] = nyers[k].trim().slice(0, 120);
            }
            const kotelezo = (await profilomAllapota()).kotelezo;
            const hianyzik = kotelezo.filter((k) => !mezok[k]);
            if (hianyzik.length) return { allapot: 400, adat: { hiba: 'A koino ezeket kéri: ' + hianyzik.join(', ') + '.' } };
            if (!Object.keys(mezok).length) return { allapot: 400, adat: { hiba: 'Üres profilt nem mentek — vagy hagyd ki.' } };
            try {
              await profilMegadasa(kornyezet, mezok);
              return { adat: await profilomAllapota() };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ===================================
          // ⭐⭐ D127: A BEKAPCSOLÓDÁS A LAPRÓL — ugyanaz a függvény, mint a `bekapcsolodas` parancsé (az első kitöltés, a
          // bekapcsolódás a gyermekben; a szülőben semmi nem íródik). ⚠️ Visszavonhatatlan: a lap előbb megerősítést kér.
          // ===================================
          if (utvonal === '/api/bekapcsolodas') {
            try {
              const elhagy = Array.isArray(test?.elhagy) ? test.elhagy.filter((x) => typeof x === 'string') : [];
              const k = await bekapcsolodasVegrehajtasa(test?.gyermek, elhagy);
              return { adat: { success: true, gyermek: k.K, nev: k.ksz.adat?.nev ?? null, lancPont: k.c?.sorszam ?? null,
                hozottOsszeg: k.hozottOsszeg, hozott: k.hozott.length, elhagyva: k.elhagy.length, vitt: k.be.uj,
                hianyzoMezok: k.hianyzoMezok } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          if (utvonal === '/api/felderites' || utvonal === '/api/felderites/torol') {
            try {
              if (utvonal === '/api/felderites/torol') {
                const j = await felderitesJegyzekOlvasasa();
                const f = j.felderitesek.find((x) => x.az === test?.az);
                if (!f) return { allapot: 404, adat: { hiba: 'Nincs ilyen felderítés.' } };
                await atmeneti.rogzitesFeloldasa(f.az);
                await felderitesJegyzekIrasa(felderitesTorlese(j, f.az));
                return { adat: { success: true, torolve: f.az } };
              }
              const szam = (v) => (Number.isInteger(v) ? v : undefined);
              const { jegyzek, felderites: f, ujra } = ujFelderites(await felderitesJegyzekOlvasasa(), {
                ag: test?.ag, k: szam(test?.k), melyseg: szam(test?.melyseg), torzs: test?.torzs === true, mb: szam(test?.mb)
              }, Date.now(), 'f-' + randomUUID().slice(0, 8));
              await felderitesJegyzekIrasa(jegyzek);
              const kor = await felderitesKor();
              return { adat: { success: true, felderites: f, ujra, kert: kor.kert } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ===================================
          // ⭐⭐ FÁJL FELTÖLTÉSE (5.7) — a tartalom-címzett tárba
          // ===================================
          //
          // ⚠️ BASE64 EGY JSON TESTBEN, NEM `multipart/form-data` — és ez szándékos.
          // Az 5.5 harmadik őre szerint a kapu **csak `application/json` testet** fogad el,
          // mert a JSON tartalomtípus **kötelezővé teszi** a böngésző előellenőrzését, amit
          // a kapunk nem enged át — *így a böngésző maga állítja meg az idegen írást.*
          // ⛔ Egy `multipart` feltöltés ezt az őrt kerülné meg; a base64 ára (+33% egy
          // HELYI kérésen, hálózat nélkül) ennél sokkal olcsóbb.
          //
          // ⭐ A VÁLASZ `{ url }`, mert az örökölt `FeltoltesKezelo` ezt várja — és az `url`
          // a fájl LENYOMATÁRA mutat, ami egyben az ellenőrzés kulcsa is.
          if (utvonal === '/api/feltoltes/kep' || utvonal === '/api/feltoltes/fajl') {
            const { adat: base64, nev } = test ?? {};
            if (typeof base64 !== 'string' || !base64) {
              return { allapot: 400, adat: { hiba: 'nincs mit feltölteni' } };
            }

            let bajtok;
            try {
              bajtok = new Uint8Array(Buffer.from(base64, 'base64'));
            } catch {
              return { allapot: 400, adat: { hiba: 'a fájl nem értelmezhető' } };
            }

            try {
              const { lenyomat, meret, mar } = await fajlBlobTarolo(KOINO).ir(bajtok);
              return {
                adat: {
                  // ⭐ A NÉV A LENYOMAT — ugyanaz a kép kétszer beszúrva EGY fájl a lemezen.
                  url: '/api/fajl/' + lenyomat,
                  lenyomat, meret, mar,
                  nev: typeof nev === 'string' ? nev : null
                }
              };
            } catch (hiba) {
              // ⚠️ A méret-korlát ŐSZINTE hiba, nem néma csonkítás.
              return { allapot: 413, adat: { hiba: hiba.message } };
            }
          }

          // ----- ⭐⭐ KOINO-VÁLTÁS (5.6) — belépés a térről egy koinoba -----
          //
          // ⚠️ EZ NEM ÍR ESEMÉNYT, és ez fontos. A D15 szerint nincs bejelentkezés: a
          // személyazonosság a készülék kulcsa, ami MINDEN koinoban ugyanaz. Amit itt
          // váltunk, az csak annyi: **melyik koinot nézi most ez a lap**. Semmi nem terjed,
          // semmi nem dől el tőle a koinoban (3. szabály).
          //
          // ⛔ CSAK LÉTEZŐRE VÁLTHATUNK. Az `esemenyTarNyitasa` LÉTREHOZNÁ a mappát, ha nem
          // létezik — vagyis egy elgépelt név némán új, üres koinot csinálna a téren.
          if (utvonal === '/api/ter/valt') {
            if (typeof test?.koino !== 'string' || !test.koino) {
              return { allapot: 400, adat: { hiba: 'melyik koinora váltsak?' } };
            }
            // ⭐ D118/2: a koino neve (a lenyomat) — vagy egy helyi becenév, amit a jegyzék felold.
            const kert = await koinoBecenevFeloldasa(test.koino);
            const ismertek = await ismertKoinok(alapHely());
            if (!ismertek.includes(kert)) {
              return { allapot: 404, adat: { hiba:
                'Ezt a koinot nem ismeri ez a készülék: ' + kert
                + ' — a téren csak azok szerepelnek, amiknek megvan az adata.' } };
            }

            aktivKoino = kert;
            await aktivKoinoMentese(aktivKoino);
            return { adat: { data: { aktiv: aktivKoino } } };
          }

          // ----- ⭐⭐ D132 (③b — KV4 (A)): „🌱 ÚJ KOINO…” a tér sávján — egy FÜGGETLEN koino (új család, üres múlt) -----
          //
          // Csaba: „zárt/független attól, amit lemásól koino-hoz, szerintem egy külön opció kéne, mert ahoz nem is kell tudatpont, meg
          // semmi, csak elindít egy újat, amibe azt hív meg, akit akar.” A név, a leírás, a becenév (a lap a névből javasolja — átírható),
          // és egy jelölő: a belépőktől a teljes nevet és a települést kéri (a kötelező profil-mezők — alapból nem); a szabályok az
          // alapértékek, a koino zárt (D131), tudatpont és kártya nélkül — ugyanaz a születés, mint a `koino "<név>"` parancsé. A lap
          // utána belép (`ter/valt`), és felkínálja a meghívást; az őrjáratát a felület magától elindítja (③a).
          if (utvonal === '/api/ujkoino' && modszer === 'POST') {
            try {
              const nev = typeof test?.nev === 'string' ? test.nev.replace(/\p{Cc}/gu, ' ').trim() : '';
              if (!nev) return { allapot: 400, adat: { hiba: 'A koino neve kötelező.' } };
              if (nev.length > 200) return { allapot: 400, adat: { hiba: 'A koino neve legfeljebb 200 jel lehet.' } };
              const leiras = typeof test?.leiras === 'string' && test.leiras.trim() ? test.leiras.trim() : null;
              const becenev = typeof test?.becenev === 'string' ? test.becenev.trim() : '';
              if (!/^[\p{L}\p{N}_-]{1,32}$/u.test(becenev) || azonositoAlaku(becenev)) {
                return { allapot: 400, adat: { hiba: 'A becenév legfeljebb 32 betű, szám, aláhúzás vagy kötőjel lehet (szóköz nélkül).' } };
              }
              if (azonositoAlaku(await koinoBecenevFeloldasa(becenev))) {
                return { allapot: 400, adat: { hiba: 'A „' + becenev + '” becenév már egy másik koinoé ezen a készüléken — adj másikat.' } };
              }
              const profil = test?.profil === true ? ['nev', 'telepules'] : [];
              const szuletes = await foPeldany.ujKoinoSzuletese(nev, leiras, { zart: true, profil, szabalyok: {} });
              await koinoBecenevKijelolese(becenev, szuletes.azonosito);
              orjaratNezesHamarosan();   // ⭐ D132 (③a): az új család őrjárata
              return { adat: { success: true, koino: szuletes.azonosito, nev, becenev, profil } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ----- ⭐⭐ D119 (⑥): CSATLAKOZÁS EGY KOINOHOZ a téren — ugyanaz, mint a `csatlakoz` parancsé (`koinoCsatlakozas`) -----
          //
          // A koino a nevével (a lenyomatával — beillesztve, vagy a tér kártyájáról, ha egy koino-verzió kártyáról ismert gyermek),
          // és egy nem kötelező becenévvel (azzal indítható az őrjárata). ⚠️ Esemény nem születik: a koino attól lesz ismert, hogy
          // a tára megnyílik; a születését és a többit a csere hozza. A válasz azt is kimondja, fut-e az őrjárata (CS5 (A)).
          if (utvonal === '/api/csatlakozas') {
            const k = typeof test?.koino === 'string' ? test.koino.trim() : '';
            const becenev = typeof test?.becenev === 'string' && test.becenev.trim() ? test.becenev.trim() : null;
            // ⭐⭐ D121 (②), D122: MEGHÍVÓVAL — a csatlakozás, a meghívó készüléke társnak, a belépés (minden magától); a meghívó gépe a
            // következő cserénél magától meghív. Ugyanaz a függvény, mint a `csatlakoz <meghívó>` parancsé.
            const meghivoSz = typeof test?.meghivo === 'string' ? test.meghivo : (meghivoE(k) ? k : null);
            if (meghivoSz != null) {
              if (becenev != null && !/^[\p{L}\p{N}_-]{1,32}$/u.test(becenev)) {
                return { allapot: 400, adat: { hiba: 'A becenév legfeljebb 32 betű, szám, aláhúzás vagy kötőjel lehet (szóköz nélkül).' } };
              }
              try {
                const regi = await koinoBecenevFeloldasa(KOINO_BECENEV);
                const e = await meghivoElfogadasa(meghivoSz, { becenev: becenev ?? KOINO_BECENEV, peldany: foPeldany,
                  bekapcsolodas: test?.bekapcsolodas === true, ugyanaz: test?.ugyanaz === true });
                // ⭐ (2026-12-10): a készülék e-embere ebben a koinoban már tag — a meghívót nem használtuk fel (kimondva)
                if (e.marTag) return { allapot: 400, adat: { hiba: marTagSzovege(e) } };
                // ⭐⭐ D132 (①c (A)): a szülő tagja — a lap előbb megkérdezi (semmi nem íródott); az igennel újra hívja.
                // ⭐ (2026-12-10): ugyanígy, ha a készüléken ebben a koinoban már belépett valaki („te voltál?” — `ugyanaz`)
                if (e.kerdes) {
                  return { adat: { kerdes: e.kerdes, koino: e.koino, szulo: e.szulo, szuloNev: e.szuloNev, meghivottNev: e.meghivottNev,
                    ...(e.kerdes === 'ugyanaz' ? { szoveg: ugyanazKerdesSzovege(e) } : {}) } };
                }
                // ⭐ MH4 (A): a lap magától az új koinoba lép (a belépő ott várja a meghívást — a kódjával).
                aktivKoino = e.koino;
                await aktivKoinoMentese(aktivKoino);
                const o = (await koinokOrjaratai(await ismertKoinok(alapHely()))).get(e.koino) ?? null;
                const ujraindit = (becenev ?? KOINO_BECENEV) === KOINO_BECENEV && regi !== e.koino;
                if (ujraindit && o && !o.fut) {
                  const r = (await csereAllapota(regi).olvas()).kor;
                  o.parancs = await orjaratInditoParancsa(e.koino, r?.port ?? ALAP_PORT, r?.perc ?? 5);
                }
                orjaratNezesHamarosan();   // ⭐ D132 (③a)
                return { adat: { ...e.csatlakozas, meghivo: { meghivottNev: e.meghivottNev, tarsak: e.tarsak }, horgony: e.horgony,
                  ujBelepes: e.ujBelepes, orjarat: o, ujraindit, aktiv: aktivKoino, bekapcsolodas: e.bekapcsolodas } };
              } catch (hiba) {
                return { allapot: 400, adat: { hiba: hiba.message } };
              }
            }
            if (!azonositoAlaku(k)) {
              return { allapot: 400, adat: { hiba: 'A koino neve egy 43 jeles lenyomat — másold be annak a lapjáról, aki meghív.' } };
            }
            if (becenev != null && !/^[\p{L}\p{N}_-]{1,32}$/u.test(becenev)) {
              return { allapot: 400, adat: { hiba: 'A becenév legfeljebb 32 betű, szám, aláhúzás vagy kötőjel lehet (szóköz nélkül).' } };
            }
            try {
              // ⭐ A felület becenevét (a friss készüléken — `GET /api/csatlakozas`) az újraindítás után a felület és az
              // őrjárat is ezzel nyitja: az indító parancs ilyenkor a régi őrjárat portját kapja (azt kell újraindítani).
              const regi = await koinoBecenevFeloldasa(KOINO_BECENEV);
              // ⭐ FL1: a kártyáról ismert gyermeket az a példány nyitja meg, amelyik koinojának a kártyáján van (a tér a felület
              // minden megnyitott koinojának kártyáit mutatja); különben a fő.
              let ismero = foPeldany;
              for (const p of await feluletPeldanyai()) {
                const gy = await p.terKartyaGyermekei().catch(() => new Map());
                if ([...gy.values()].some((l) => l.some((x) => x.azonosito === k))) { ismero = p; break; }
              }
              const cs = await ismero.koinoCsatlakozas(k, { becenev });
              const o = (await koinokOrjaratai(await ismertKoinok(alapHely()))).get(k) ?? null;
              const ujraindit = becenev === KOINO_BECENEV && regi !== k;
              if (ujraindit && o && !o.fut) {
                const r = (await csereAllapota(regi).olvas()).kor;
                o.parancs = await orjaratInditoParancsa(k, r?.port ?? ALAP_PORT, r?.perc ?? 5);
              }
              orjaratNezesHamarosan();   // ⭐ D132 (③a)
              return { adat: { ...cs, orjarat: o, ujraindit } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ----- ⭐⭐ D119 (⑥): A TÁRSAK a téren — a felvétel és a levétel (ugyanaz, mint a `tars` parancsé) -----
          //
          // Az induló címek készülék-szintűek (minden koinoé), és a futó őrjárat minden körében újraolvassa őket — a felvett
          // társat a következő kör már hívja. ⚠️ A saját címet nem tiltjuk, csak kimondjuk (két példány egy gépen).
          // ⭐⭐ D128 (④b): a „📱 Készülékeim” — a felvétel (a párosítás a lap folyamatában vár), a határ, a kizárás
          if (utvonal === '/api/keszulek/felvetel' || utvonal === '/api/keszulek/felvetel/megse') {
            try {
              if (utvonal === '/api/keszulek/felvetel/megse') {
                if (folyoParositas?.allapot === 'var') {
                  folyoParositas.megszakitva = true;
                  folyoParositas.megszakit();
                  await folyoParositas.kesz;   // a lezárásig (a kapu bezárul, az állás „megszakítva” lesz) — különben a lap még „vár”-t kapna
                }
                return { adat: folyoParositasAllapota() };
              }
              return { adat: await parositasLaprol({ hatar: test?.hatar ?? null }) };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          if (utvonal === '/api/keszulek/hatar') {
            try {
              const { keszulekek } = await keszulekeim();
              const k = keszulekFeloldasa(typeof test?.keszulek === 'string' ? test.keszulek : '', keszulekek);
              const pont = test?.hatar === null || test?.hatar === undefined || test?.hatar === '' ? null : Number(test.hatar);
              await szemelyesHatarBeallitasa(k, pont);
              return { adat: { keszulek: k, hatar: pont } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          if (utvonal === '/api/keszulek/kizar') {
            try {
              const r = await keszulekKizarasaItt(typeof test?.keszulek === 'string' ? test.keszulek : '');
              return { adat: { kizart: r.kizart, nev: r.nev,
                koinok: r.kizaras.koinok.map((x) => ({ koino: x.koino, nev: r.koinoNevek.get(x.koino) ?? null, vagas: x.vagas })),
                csatlakozasok: r.csatlakozasok.map((c) => c.koino),
                hibak: r.eredmenyek.flatMap((x) => x.hibak.map((h) => koinoFelirata(x.koino, x.nev) + ': ' + h)) } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }
          if (utvonal === '/api/tarsak' || utvonal === '/api/tarsak/torol') {
            const hoszt = typeof test?.hoszt === 'string' ? test.hoszt.trim() : '';
            const port = test?.port == null || test.port === '' ? ALAP_PORT : Number(test.port);
            if (!hoszt || hoszt.length > 255 || /\s/.test(hoszt)) {
              return { allapot: 400, adat: { hiba: 'Mi a társ címe? (egy IP-cím vagy egy gépnév, szóköz nélkül)' } };
            }
            if (!Number.isInteger(port) || port < 1 || port > 65535) {
              return { allapot: 400, adat: { hiba: 'A port 1 és 65535 közötti egész szám legyen.' } };
            }
            try {
              if (utvonal === '/api/tarsak/torol') return { adat: { torolt: await tarsLevetele(hoszt, port) } };
              const nev = typeof test?.nev === 'string' && test.nev.trim() ? test.nev.trim().slice(0, 64) : null;
              const { sajat } = await tarsFelvetele({ hoszt, port, nev });
              return { adat: { felveve: { hoszt, port, nev }, sajat } };
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
          }

          // ===================================
          // ⭐⭐ GONDOLAT LÉTREHOZÁSA A LAPRÓL (5.7)
          // ===================================
          //
          // ⛔ EDDIG EZ A LAPRÓL NEM MENT. A pakli mutatta a gondolatokat, de újat csak a
          // parancssorból lehetett létrehozni — a `GondolatModal` a szövegszerkesztőre várt,
          // az pedig az 5.7-re. *A 4. szabály fordítottja: itt a kéz volt meg, a lap nem.*
          //
          // ⭐ HÁROM ALÁÍRT ESEMÉNY, nem egy „mentés". A prototípusban egy POST hozta létre
          // a gondolatot, a kezdő tudatpontot és a küszöbeit; a koinoban ez **három külön
          // esemény**, mert három külön állítás — és mindegyik ugyanazon az
          // `esemenyMentese` kapun megy be (3. szabály).
          if (utvonal === '/api/gondolat') {
            const { cim, szoveg, gondolatTipusId, kategoriaIds, szuloId, kezdoTudatpont } = test ?? {};
            if (typeof cim !== 'string' || !cim.trim()) {
              return { allapot: 400, adat: { hiba: 'Mi legyen a gondolat címe?' } };
            }

            // 1. A GONDOLAT
            const esemeny = await gondolatLetrehozasa(kornyezet, {
              cim: cim.trim(),
              // ⚠️ A szerkesztő BLOKKOK tömbjét adja, nem szöveget — a koino ezt tárolja
              // (`szoveg[].tartalom`), ahogy a prototípus is.
              szoveg: Array.isArray(szoveg) && szoveg.length ? szoveg : null,
              szulo: typeof szuloId === 'string' ? szuloId : null,
              gondolatTipus: typeof gondolatTipusId === 'string' ? gondolatTipusId : null,
              kategoriak: Array.isArray(kategoriaIds) ? kategoriaIds : []
            });

            // 2. A KEZDŐ TUDATPONT — ⛔ enélkül a koino EL IS FELEJTENÉ (D14).
            const pont = Number.isInteger(kezdoTudatpont) && kezdoTudatpont > 0
              ? kezdoTudatpont : KEZDO_PONT;
            const { allapot } = await kepetKeszit(0, tar, KOINO);
            await tudatpontRendezese(kornyezet, esemeny.azonosito, pont, 'aktiv',
              szetosztottPontok(allapot, szerzo));

            // 3. A KÜSZÖBÖK — csak ha a lap küldött. ⚠️ A medián (D4) egyetlen beadott
            // javaslattal is értelmes: a létrehozóé lesz az első szavazat a küszöbökről.
            const ertekek = kuszobokBefele(test);
            await letrehozoKuszobJavaslata(esemeny.azonosito, ertekek);   // ⭐⭐ D129 MA9 (B)

            pakliNezet.horgony = null;      // a kép elavult
            return { adat: { data: { _id: esemeny.azonosito, cim: cim.trim() } } };
          }

          // ===================================
          // ⭐ D101 (az I. csoport): KATEGÓRIA ÉS GONDOLATTÍPUS LÉTREHOZÁSA A LAPRÓL
          // ===================================
          //
          // ⛔ EDDIG EZ CSAK A PARANCSSORBÓL MENT (`kategoria`, `gondolattipus`) — a művelet kész volt
          // (`besorolasLetrehozasa`: szülővel, a leírás szöveg-darabként, ikonnal), a kapun nem volt írási útja.
          // ⭐ Ugyanaz a három aláírt esemény, mint a gondolatnál: a létrehozás, a kezdő tudatpont (D14), és ha a lap
          // küldte, a küszöbök. A rakomány a prototípus modáljaié (`KategoriaModal`, `GondolatTipusModal` — bájtra
          // változatlanul): a `FormData`-t a lap JSON-ra fordította (`apiHelper.js` `formDataJsonna`), az ikon a
          // feltöltésen át a fájl lenyomat-címe lett; minden mező szöveg, a számokat itt olvassuk ki.
          if (utvonal === '/api/kategoria' || utvonal === '/api/gondolatTipus') {
            const kategoriaE = utvonal === '/api/kategoria';
            const { nev, leiras, ikon, kezdoTudatpont, szuloId } = test ?? {};
            if (typeof nev !== 'string' || !nev.trim()) {
              return { allapot: 400, adat: { hiba: 'Mi legyen a neve?' } };
            }
            // A leírás a szerkesztő BLOKK-tömbje, szövegként (a FormData csak szöveget visz).
            let blokkok = null;
            if (typeof leiras === 'string' && leiras.trim()) {
              try { blokkok = JSON.parse(leiras); } catch { blokkok = null; }
            } else if (Array.isArray(leiras)) blokkok = leiras;
            if (!Array.isArray(blokkok) || !blokkok.length) blokkok = null;

            let esemeny;
            try {
              esemeny = await (kategoriaE ? kategoriaLetrehozasa : gondolatTipusLetrehozasa)(kornyezet, {
                nev: nev.trim(),
                leiras: blokkok,
                ikon: typeof ikon === 'string' && ikon.trim() ? ikon.trim() : null,
                // ⭐ Alkategória: a szülő a kategória-kártyáé. A gondolattípusnak nincs szülője (a prototípusban sem).
                szulo: kategoriaE && typeof szuloId === 'string' && szuloId ? szuloId : null
              });
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }

            // ⛔ A KEZDŐ TUDATPONT — enélkül a koino el is felejtené (D14).
            const kert = parseInt(kezdoTudatpont, 10);
            const pont = Number.isInteger(kert) && kert > 0 ? kert : KEZDO_PONT;
            const { allapot } = await kepetKeszit(0, tar, KOINO);
            await tudatpontRendezese(kornyezet, esemeny.azonosito, pont, 'aktiv', szetosztottPontok(allapot, szerzo));

            // A KÜSZÖBÖK — a FormData szövegként hozta őket; a kanonikus alak csak egész számot tűr.
            const egeszek = { ...test };
            for (const n of ['javaslatElfogadasiKuszob', 'reszveteliAranyKuszob', 'minimumDontesiIdo', 'maximumDontesiIdo',
              'altalanosElfogadasiKuszob', 'altalanosReszveteliKuszob', 'szavazasiIdo']) {   // ⭐⭐ D134: az általános három is
              if (typeof egeszek[n] === 'string' && /^\d+$/.test(egeszek[n].trim())) egeszek[n] = parseInt(egeszek[n], 10);
            }
            const ertekek = kuszobokBefele(egeszek);
            await letrehozoKuszobJavaslata(esemeny.azonosito, ertekek);   // ⭐⭐ D129 MA9 (B)

            pakliNezet.horgony = null;      // a kép elavult
            // A prototípus válaszának alakja (a modál az `onSiker`-nek adja tovább).
            const letrejott = { _id: esemeny.azonosito, id: esemeny.azonosito, nev: nev.trim(), ikon: esemeny.adat?.ikon ?? null };
            return { adat: { success: true, ...(kategoriaE ? { kategoria: letrejott } : { gondolatTipus: letrejott }) } };
          }

          // ===================================
          // ⭐⭐⭐ SZERKESZTÉSI JAVASLAT A LAPRÓL (5.8) — a `JavaslatModal` végpontja
          // ===================================
          //
          // ⛔ EDDIG A LAPRÓL CSAK SZAVAZNI LEHETETT, javasolni nem. A gépezet mögötte
          // teljes volt (négy művelet, töredék-modell, különválás, egyesítés) — csak a
          // felület hiányzott. *Ugyanaz a fajta rés, mint az „Új gondolat" volt.*
          //
          // ⚠️ A RAKOMÁNY A PROTOTÍPUS ALAKJA (`erintettEntitasok`, `modositasAdatok`), mert
          // az örökölt modal így küldi — a fordítás ITT történik, egy helyen. *A hívó a
          // régi; a válasz alkalmazkodik hozzá, nem fordítva.*
          // ⭐⭐ D134 (②c, K4 (A) — Csaba, 2026-12-07): AZ ÁLTALÁNOS JAVASLAT A LAPRÓL — a gondolat kártyájának menüjéből („📢 Általános
          // javaslat létrehozása”). Ugyanaz, mint az `altalanos` parancs: a hely a gondolat, a művelet az álláspont, a kezdő pont a
          // javaslaton (D14 — pont nélkül a koino elfelejtené). A kör (a hely tulajdonosai), az általános küszöbök és a szavazási idő a
          // helytől jönnek — a számítás dolga (D134).
          if (utvonal === '/api/altalanos') {
            const { helyId, allaspont, indoklas, kezdoTudatpont } = test ?? {};
            if (typeof helyId !== 'string' || !azonositoAlaku(helyId)) {
              return { allapot: 400, adat: { hiba: 'hol álljon az általános javaslat? (a gondolat azonosítója hiányzik)' } };
            }
            const cim = typeof allaspont === 'string' ? allaspont.trim() : '';
            if (!cim) return { allapot: 400, adat: { hiba: 'mi az álláspont? (üres)' } };
            if (cim.length > 200) return { allapot: 400, adat: { hiba: 'az álláspont legfeljebb 200 jel' } };
            const { allapot: most } = await kepetKeszit(0, tar, KOINO);
            if (!most.entitasok.has(helyId)) return { allapot: 400, adat: { hiba: 'ezt a gondolatot a készülék nem ismeri' } };
            let e;
            try {
              e = await javaslatLetrehozasa(kornyezet, {
                fajta: 'altalanos',
                erintettek: [{ entitas: helyId, muvelet: ALLASPONT_MUVELET, valtozas: { cim } }],
                indoklas: typeof indoklas === 'string' && indoklas.trim() ? indoklas.trim() : null,
                pont: Number.isInteger(kezdoTudatpont) && kezdoTudatpont > 0 ? kezdoTudatpont : KEZDO_PONT
              });
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }
            pakliNezet.horgony = null;
            return { adat: { javaslat: { _id: e.azonosito }, cim } };
          }

          if (utvonal === '/api/javaslat') {
            const { erintettEntitasok, indoklas, kezdoTudatpont } = test ?? {};
            if (!Array.isArray(erintettEntitasok) || !erintettEntitasok.length) {
              return { allapot: 400, adat: { hiba: 'melyik entitást érinti a szerkesztési javaslat?' } };
            }

            // ----- A FORDÍTÁS: a prototípus alakja → a koino `erintettek`-je -----
            const erintettek = [];
            for (const r of erintettEntitasok) {
              if (typeof r?.entitasId !== 'string') {
                return { allapot: 400, adat: { hiba: 'egy érintett entitásnak nincs azonosítója' } };
              }
              const muvelet = r.muvelet ?? 'Modositas';
              const m = r.modositasAdatok ?? {};

              let valtozas = null;
              if (muvelet === 'Modositas') {
                valtozas = {};
                // ⚠️ A koinoban a név MINDEN típusnál a `cim` (5.4) — a modal a
                // gondolatnál `cim`-et, egyébként `nev`-et küld.
                const ujCim = typeof m.cim === 'string' ? m.cim : m.nev;
                if (typeof ujCim === 'string' && ujCim.trim()) valtozas.cim = ujCim.trim();
                // ⭐ A szöveg BLOKK-TÖMB a szerkesztőből (5.7) — a végrehajtás ezt is érti.
                // ⛔ A modal a kategóriánál és a gondolattípusnál a leírást `szovegMezo`-ként küldi (a prototípus
                // mezőneve) — ezt a fordító eddig nem olvasta, és az új leírás NÉMÁN elveszett (a nagy ⓘ-bővítés C2
                // felmérése találta, 2026-12-04). A koinoban minden típusnál a `szoveg` a mező.
                const ujSzoveg = Array.isArray(m.szoveg) ? m.szoveg : m.szovegMezo;
                if (Array.isArray(ujSzoveg)) valtozas.szoveg = ujSzoveg.length ? ujSzoveg : null;
                // ⭐⭐ D133 (2.): a típus és a kategóriák. A lap (a prototípus kódja) MINDIG küldi őket, a mostanival kitöltve — a
                // szerkesztési javaslatba csak az kerül, ami a gondolat mostani besorolásától ELTÉR (egy puszta címjavítás így nem
                // hordoz besorolást). A kategóriáknál a halmaz számít (a sorrend nem). Az érvényességet lent, a beküldéskor nézzük.
                // ⛔ D133 (2026-12-05): a mostani besorolásból a NEM LÉTEZŐ (törölt, elfelejtett, beolvadt) azonosító nem számít —
                // a kártya sem mutatja (`pakli.js` `besorolas`), így a lap sem küldi vissza; nélküle egy puszta címjavítás
                // besorolás-változásnak látszott volna (a halott azonosító „kivétele”).
                if ('gondolatTipusId' in m || 'kategoriaIds' in m) {
                  const { allapot: most } = await kepetKeszit(0, tar, KOINO);
                  const g = most.entitasok.get(r.entitasId);
                  const el = (az) => typeof az === 'string' && most.entitasok.has(az);
                  if ('gondolatTipusId' in m) {
                    const t = typeof m.gondolatTipusId === 'string' && m.gondolatTipusId ? m.gondolatTipusId : null;
                    if (t !== (el(g?.gondolatTipus) ? g.gondolatTipus : null)) valtozas.gondolatTipus = t;
                  }
                  if ('kategoriaIds' in m) {
                    const k = m.kategoriaIds;
                    const regi = new Set((g?.kategoriak ?? []).filter(el));
                    const ugyanaz = Array.isArray(k) && k.length === regi.size && k.every((x) => regi.has(x));
                    if (!ugyanaz) valtozas.kategoriak = k;
                  }
                }
                if (!Object.keys(valtozas).length) {
                  return { allapot: 400, adat: { hiba: 'a módosítás nem nevezett meg mezőt' } };
                }
              } else if (muvelet === 'Athelyezes') {
                // ⚠️ A gyökérre helyezés `null` — nem hiányzó mező, hanem kimondott érték.
                valtozas = { szulo: typeof m.ujSzuloId === 'string' ? m.ujSzuloId : null };
              } else if (muvelet === 'Egyesites') {
                // ⭐ Az ELSŐ érintett viszi a nevet (a többi beleolvad) — lásd `egyesit`.
                const ujAdat = test?.egyesitesAdatok?.ujEntitasAdatok;
                const ujCim = ujAdat?.cim ?? ujAdat?.nev;
                if (erintettek.length === 0) {
                  valtozas = {};
                  if (typeof ujCim === 'string' && ujCim.trim()) valtozas.cim = ujCim.trim();
                  // ⭐ A nagy ⓘ-bővítés C2 (2026-12-04): a lap „szülő” mezője eddig nem jutott át — az egyesített entitás
                  // mindig a legközelebbi közös ős alá került. A végrehajtás érti (`valtozas.szulo`), és az elfogadáskor
                  // is ellenőrzi; üresen nem küldjük (akkor a közös ős a hely).
                  if (typeof ujAdat?.szuloId === 'string' && ujAdat.szuloId) valtozas.szulo = ujAdat.szuloId;
                  if (!Object.keys(valtozas).length) valtozas = null;
                }
              }

              erintettek.push({ entitas: r.entitasId, muvelet, valtozas });
            }

            // ⭐ AZ EGYESÍTÉS HELYE — már a beküldéskor ugyanaz az ellenőrzés, mint az elfogadáskor
            // (`egyesitesHelyenekHibaja`): ami most rossz, azt ne kelljen napokig szavazni. ⚠️ A döntő ellenőrzés a
            // végrehajtásé (addig a fa változhat) — ez csak korábban szól.
            const egyesitesHelye = erintettek[0]?.muvelet === 'Egyesites' ? erintettek[0].valtozas?.szulo : undefined;
            if (egyesitesHelye !== undefined) {
              const { allapot } = await kepetKeszit(0, tar, KOINO);
              const hiba = egyesitesHelyenekHibaja(allapot.entitasok, egyesitesHelye, new Set(erintettek.map((r) => r.entitas)));
              if (hiba) return { allapot: 400, adat: { hiba: hiba.replace(/^⛔ /, '') } };
            }
            // ⭐⭐ D133 (8. — Csaba, 2026-12-05: „Csak gondolat”): egyesíteni csak gondolatot — már a beküldéskor (a lap nem
            // is kínálja; a szabály-réteg az elfogadáskor kivételnek veszi). A még nem ismert entitás hiány, nem vád (D19).
            if (erintettek.some((r) => r.muvelet === 'Egyesites')) {
              const { allapot } = await kepetKeszit(0, tar, KOINO);
              const nemGondolat = erintettek.map((r) => r.muvelet === 'Egyesites' ? allapot.entitasok.get(r.entitas) : null)
                .find((x) => x && !egyesithetoTipus(x.tipus));
              if (nemGondolat) {
                return { allapot: 400, adat: { hiba: 'egyesíteni csak gondolatot lehet (a kategória és a gondolattípus nem egyesíthető)' } };
              }
            }
            // ⭐⭐ D133 (4.): A BESOROLÁS — már a beküldéskor ugyanaz az ellenőrzés, mint az elfogadáskor (`besorolasHibaja`)
            if (erintettek.some((r) => r.muvelet === 'Modositas' && besorolastValtoztat(r.valtozas))) {
              const { allapot } = await kepetKeszit(0, tar, KOINO);
              for (const r of erintettek) {
                if (r.muvelet !== 'Modositas') continue;
                const hiba = besorolasHibaja(allapot.entitasok, allapot.entitasok.get(r.entitas) ?? null, r.valtozas);
                if (hiba) return { allapot: 400, adat: { hiba } };
              }
            }

            // ⚠️ AZ `egyezmenyTarhelyId`-T SZÁNDÉKOSAN NEM HASZNÁLJUK. A prototípusban külön
            // meg kellett mondani, hova kerül az egyezmény; a koinoban ez **következmény**:
            // az egyezmény azonosítója AZONOS a javaslatéval (D17), a javaslat szülője
            // pedig az érintett entitás. *A jó szerkezet elvette a mező dolgát.*

            let e;
            try {
              // ⛔ A JAVASLAT IS ENTITÁS — tudatpont nélkül a koino elfelejtené (D14). A kezdő
              // pontot a művelet teszi fel, a szavazat előtt; több érintettnél a töredékekre oszlik (D85).
              e = await javaslatLetrehozasa(kornyezet, {
                erintettek,
                indoklas: (Array.isArray(indoklas) && indoklas.length) ? indoklas : null,
                fajta: 'szerkesztesi',
                pont: Number.isInteger(kezdoTudatpont) && kezdoTudatpont > 0 ? kezdoTudatpont : KEZDO_PONT
              });
            } catch (hiba) {
              return { allapot: 400, adat: { hiba: hiba.message } };
            }

            pakliNezet.horgony = null;
            // ⭐ A modal `eredmeny?.javaslat`-ot olvas — a válasz ehhez igazodik.
            return { adat: { javaslat: { _id: e.azonosito } } };
          }

          // ===================================
          // ⭐⭐ A SZERKESZTÉS: JAVASLAT, NEM KÖZVETLEN ÁTÍRÁS
          // ===================================
          //
          // ⚠️⚠️ EZT ELŐSZÖR ELRONTOTTAM (Csaba helyreigazítása, 2026-09-12). Azt hittem, a
          // prototípusban a szerző **közvetlenül** átírhatta a gondolatát, és ezért a
          // végpontot őszinte 400-zal zártam le. ⭐ **A prototípusban is javaslat →
          // egyezmény mentén megy a szerkesztés** — csak ha a szerző az EGYETLEN
          // tudatpont-tulajdonos, akkor 100% támogatottság mellett **azonnal megtörténik**.
          //
          // ⭐ Vagyis nincs itt kivétel és nincs külön út: ugyanaz a gépezet fut, csak
          // egytagú választókörrel. *A modell nem szigorúbb a prototípusnál — a látszólagos
          // szigor az én hibám volt.*
          //
          // ⚠️ AMI NEM AZONNAL LESZ: a `minimumDontesiIdo`. Ha a gondolatnak nincs 0-s
          // minimuma, a saját szerkesztésed is kivárja azt az időt — a koino alapértéke
          // **1 nap**, a prototípusé **0** volt. *(Ez egy nyitott különbség, és nem itt
          // dől el: az `ALAP_KUSZOBOK` a hat állapot-befolyásoló állandó egyike — D66.)*
          if (modszer === 'PATCH' && utvonal.startsWith('/api/gondolat/')) {
            const azonosito = utvonal.split('/')[3];
            const { cim, szoveg } = test ?? {};
            if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik gondolatot?' } };

            const valtozas = {};
            if (typeof cim === 'string' && cim.trim()) valtozas.cim = cim.trim();
            if (Array.isArray(szoveg)) valtozas.szoveg = szoveg.length ? szoveg : null;
            if (!Object.keys(valtozas).length) {
              return { allapot: 400, adat: { hiba: 'mi változzon a gondolaton?' } };
            }

            // ⭐ A javaslattevő TÁMOGATÓ SZAVAZATÁT a művelet maga adja le
            // (`muveletek.js`) — enélkül a saját szerkesztésed 0%-kal, ELVETVE zárna.
            // ⛔ A JAVASLAT IS ENTITÁS (2026-09-06), tehát tudatpont nélkül a koino elfelejtené
            // (D14) — a kezdő pontot a művelet teszi fel, a szavazat előtt (D85).
            const e = await javaslatLetrehozasa(kornyezet, {
              erintett: azonosito, muvelet: 'Modositas', valtozas, fajta: 'szerkesztesi',
              pont: KEZDO_PONT
            });

            pakliNezet.horgony = null;
            return { adat: { data: { _id: e.azonosito, javaslat: true } } };
          }

          // ----- TUDATPONT-RENDEZÉS -----
          if (utvonal === '/api/tudatpont/hozzarendeles') {
            const { entitasId, pontok, szerep } = test ?? {};
            if (typeof entitasId !== 'string' || !Number.isInteger(pontok)) {
              return { allapot: 400, adat: { hiba: 'melyik entitásra hány tudatpont?' } };
            }

            // ⭐ A D42 BEMONDOTT ÖSSZEGE: a művelet a saját láncból számolja, de a
            // jelenlegi képet meg kell kapnia — ezért kell a friss állapot.
            const { allapot } = await kepetKeszit(0, tar, KOINO);
            await tudatpontRendezese(kornyezet, entitasId, pontok,
              szerep === 'passziv' ? 'passziv' : 'aktiv', szetosztottPontok(allapot, szerzo));

            pakliNezet.horgony = null;      // a kép elavult: a következő kérés újraszámol
            return { adat: { data: { entitasId, pontok } } };
          }

          // ----- RÉSZVÉTELI SZEREP -----
          if (utvonal.startsWith('/api/tudatpont/szerep/')) {
            const azonosito = utvonal.split('/')[5];
            const szerep = test?.szerep === 'passziv' ? 'passziv' : 'aktiv';
            if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik entitáson?' } };

            // ⚠️ A szerep-váltás NEM nyúl a pontokhoz: a jelenlegit írjuk vissza, csak más
            // szereppel. Ezért kell kiolvasni, mennyi van most rajta.
            const { allapot } = await kepetKeszit(0, tar, KOINO);
            const entitas = allapot.entitasok.get(azonosito);
            const mostani = entitas?.hozzajarulok.get(szerzo)?.pont ?? 0;
            if (mostani <= 0) {
              return { allapot: 400, adat: { hiba: 'nincs tudatpontod ezen az entitáson' } };
            }

            await tudatpontRendezese(kornyezet, azonosito, mostani, szerep,
              szetosztottPontok(allapot, szerzo));

            pakliNezet.horgony = null;
            return { adat: { data: { entitasId: azonosito, szerep } } };
          }

          // ----- ÉRTÉK JAVASLAT (küszöbök) -----
          if (utvonal === '/api/ertekJavaslat') {
            const { entitasId, ...ertekek } = test ?? {};
            if (typeof entitasId !== 'string') {
              return { allapot: 400, adat: { hiba: 'melyik entitás küszöbei?' } };
            }
            // ⚠️ A prototípus `entitasTipus`-t is küld; a koinoban az azonosító elég.
            delete ertekek.entitasTipus;

            // ⛔⛔ D101 (2026-10-11, mérve): eddig a lap mezői FORDÍTÁS NÉLKÜL kerültek az eseménybe — a prototípus nevei
            // (`javaslatElfogadasiKuszob`, `reszveteliAranyKuszob`) a számításnak ismeretlenek, így a lapon beállított
            // elfogadási és részvételi küszöb némán elveszett (csak a két idő ment át, mert annak a neve egyezik).
            // ⭐ Most a közös fordítón át, és a hiányos négyes nem lesz esemény (egy félkész javaslat rosszabb a semminél).
            // ⚠️ A már kiírt régi események ugyanígy olvasódnak tovább (egy tárolt esemény más olvasata két készülék
            // állapotát hasítaná szét — D66); aki így adta be, az újra beadhatja.
            const belso = kuszobokBefele(ertekek);
            if (!belso) {
              return { allapot: 400, adat: { hiba: 'A négy küszöb (elfogadási, részvételi, minimum és maximum döntési idő) '
                + 'mind kell, egész számként.' } };
            }
            await ertekJavaslat(kornyezet, entitasId, belso);
            pakliNezet.horgony = null;
            return { adat: { data: { entitasId } } };
          }

          // ----- ⭐ SZAVAZAT (5.5) — ezzel zárul be a kör a felületen -----
          if (utvonal === '/api/javaslat/szavazat') {
            const { javaslatId, szavazatTipus, kulonvalasIgeny } = test ?? {};
            if (typeof javaslatId !== 'string'
                || !['Tamogat', 'Ellenez', 'Tartozkodik'].includes(szavazatTipus)) {
              return { allapot: 400, adat: { hiba: 'melyik szerkesztési vagy általános javaslatra hogyan szavazol?' } };
            }
            // ⚠️⚠️ A kulonvalasIgeny MOST ELVESZIK — de NEM azért, mert nincs megfelelője.
            // *(2026-09-06-án ezt írtam ide, és tévedtem.)*
            //
            // A KÜLÖNVÁLÁS a prototípus egyik legkidolgozottabb mechanizmusa
            // (`megismeres/18-kulonvalas.md` + `javaslatVegrehajtasiService.js` 3.A–3.E):
            // aki ellenezte a javaslatot ÉS kérte a külön ágat, az a döntés után a saját
            // álláspontja szerinti változattal él tovább — **a tudatpontjait és az érték
            // javaslatait is magával viszi**. ⭐ *„Aki elmegy, viszi a súlyát."*
            //
            // ⛔ A koinoban ez MÉG NINCS MEGÉPÍTVE (leltár: `docs/javaslat_atultetes.md`
            // 2.1). Amíg nincs, a szavazat nem hordozza a kérést — de ez **hiány, nem
            // döntés**. A régi megjegyzés azt sugallta, hogy a kérdés le van zárva.

            // ⭐ D85/5: a töredék-kártya a SAJÁT azonosítóját küldi, a szavazat viszont a CSOPORTRA
            // (a javaslatra) szól — a döntés ott van, és egy szavazat minden jogosult részre számít.
            const { allapot: kepMost } = await kepetKeszit(0, tar, KOINO);
            const csoport = dontesAzonositoja(kepMost, javaslatId);
            await szavazas(kornyezet, csoport, szavazatTipus, kulonvalasIgeny === true);
            pakliNezet.horgony = null;
            return { adat: { data: { javaslatId, szavazatTipus } } };
          }

          return { allapot: 404, adat: { hiba: 'nincs ilyen írás-végpont' } };
        }

        // ⛔ A SZAVAZAT VISSZAVONÁSA — a koinoban NINCS ilyen művelet, és ez döntés (5.4).
        //
        // A meggondolást az „utolsó nyer" fedi (szavazz újra), a semleges állást pedig a
        // Tartozkodik. Egy harmadik, „mégsem szavaztam" állapot csak a részvételi arányt
        // tenné kétértelművé. ⚠️ A prototípus gombja megmaradt a fülön — ezért NEM némán
        // nyeljük el, hanem megmondjuk, mit tegyen helyette.
        if (modszer === 'DELETE' && utvonal === '/api/javaslat/szavazat') {
          return { allapot: 400, adat: { hiba:
            'A koinoban a szavazat nem vonható vissza, csak megváltoztatható. '
            + 'Ha nem akarsz állást foglalni: szavazz Tartózkodom-ra.' } };
        }

        if (modszer !== 'GET') return { allapot: 405, adat: { hiba: 'nem támogatott művelet' } };

        // ⭐⭐ D119 (①b): AZ ÚJ KOINO-VERZIÓ ŰRLAPJA — a kiindulás (`koinoVerzioElonezete`: a szülő szabályai, a szabad pont, a futó
        // program, és hogy létrehozhatok-e). Semmit nem ír.
        if (utvonal === '/api/koinoverzio') {
          try {
            return { adat: await koinoVerzioElonezete() };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        // ⭐⭐ D119 (①b): A KÁRTYA „KÓD” FÜLE — a koino-verzió jegyzéke (ha megvan a készüléken), hány fájlja van meg, és a futó
        // program neve (egyezik-e a kártyáéval). Egy fájl tartalma a meglévő `/api/fajl/<lenyomat>` úton jön.
        // ⭐⭐ D126 (NZ5): A KOINO NÉZETEI — a nézet-kártyák (pont szerint, korlátosan, a bekapcsoltak elöl), egy kártya (a „Kód” fül és a
        // bekapcsolás előtt), és a keret tartalma egy bekapcsolt nézethez (a CSP, az őr, a kliens és a kód). ⭐⭐ D137 ②: a könyvtár is, és
        // a keret a modult (a kód lenyomatát) kéri — csak ha ebben a koinoban be van kapcsolva. Semmit nem ír.
        if (utvonal === '/api/nezetek') {
          try {
            // ⭐⭐ D137 ②: a kimondás is (a saját nézet ablaka mondja el, mit lát egy nézet, mielőtt felveszed)
            return { adat: { ...(await nezetekKepe()), felulet: NEZET_FELULET, kimondas: NEZET_KIMONDAS, kerdesSzoveg: NEZET_KERDES_SZOVEGE } };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }
        if (utvonal === '/api/nezet') {
          try {
            return { adat: { ...(await nezetKartyaja(kereses.get('kartya'))), kimondas: NEZET_KIMONDAS, felulet: NEZET_FELULET,
              kerdesSzoveg: NEZET_KERDES_SZOVEGE } };
          } catch (hiba) {
            return { allapot: hiba.kod === 'NINCS' ? 404 : 400, adat: { hiba: hiba.message, kod: hiba.kod ?? null } };
          }
        }
        // ⭐⭐ D137 ③: a nézet-felület leírása és a minta nézet (egy AI-nak is bemásolható)
        if (utvonal === '/api/nezet/leiras') {
          try {
            return { adat: await nezetLeirasa() };
          } catch (hiba) {
            return { allapot: 500, adat: { hiba: 'A leírás most nem olvasható: ' + hiba.message } };
          }
        }
        if (utvonal === '/api/nezet/keret') {
          try {
            return { adat: await nezetKerete(kereses.get('modul')) };
          } catch (hiba) {
            return { allapot: hiba.kod === 'KI' ? 403 : hiba.kod === 'NINCS' ? 404 : 400,
              adat: { hiba: hiba.message, kod: hiba.kod ?? null } };
          }
        }

        if (utvonal === '/api/kod') {
          const { allapot } = await kepetKeszit();
          const e = allapot.entitasok.get(kereses.get('kartya') ?? '');
          const kod = e?.koinoVerzio?.kod;
          if (!kod) return { allapot: 404, adat: { hiba: 'Nincs ilyen koino-verzió kártya ezen a készüléken.' } };
          const blob = fajlBlobTarolo(KOINO);
          const jegyzek = await kodJegyzekOlvasasa(kod, (l) => blob.olvas(l));
          let megvan = 0;
          for (const f of jegyzek?.fajlok ?? []) if (await blob.van(f[1])) megvan++;
          const sajat = (await sajatKodCsomag(PROGRAM_GYOKER)).hivatkozas;
          // ⭐⭐ D123 (PR3): a kártya kódjának MAGJA (ha a mag fájljai megvannak) és a futó programé — a lap két szinten szól
          const kartyaMag = jegyzek ? await kodJegyzekMagja(jegyzek, blob) : null;
          const sajatMagja = (await sajatMag(PROGRAM_GYOKER)).hivatkozas;
          return { adat: { kartya: e.azonosito, gyermek: e.koinoVerzio.gyermek, kod, jegyzek: jegyzek?.fajlok ?? null, megvan,
            sajat, egyezik: sajat.lenyomat === kod.lenyomat,
            mag: { kartyae: kartyaMag?.hivatkozas ?? null, sajat: sajatMagja, utak: kartyaMag?.utak ?? null,
              egyezik: kartyaMag ? kartyaMag.hivatkozas.lenyomat === sajatMagja.lenyomat : null } } };
        }

        // ⭐⭐ D136 (②): A TÖRLÉS TERVE — mi törlődik, mi marad, a csomagok kérdése, a csere-kulcs (egy koinoé: `koino=`)
        if (utvonal === '/api/eltavolitas') {
          try {
            const koino = kereses.get('koino') || null;
            if (koino && !azonositoAlaku(koino)) return { allapot: 400, adat: { hiba: 'A koino neve egy lenyomat (43 jel).' } };
            const terv = await eltavolitasTerve(koino);
            const { csereKulcsSorai } = await import('./js/telepites/eltavolitas.js');
            return { adat: { ...terv, csereKulcsSorai: terv.nyugtaKell ? csereKulcsSorai(terv.azonossag) : [] } };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        // ⭐⭐ D125: A TELEPÍTÉS — kártyával az ELŐNÉZET (TK2–TK4; semmit nem ír), kártya nélkül a program ezen a készüléken (a
        // kódja, az utolsó telepítés — a lap betöltéskor ebből mondja ki az eredményt —, a visszaút).
        if (utvonal === '/api/telepites') {
          try {
            const a = await telepitesAllapota();
            const kozos = { utolso: a.utolso, regiVan: a.regiVan };
            if (kereses.get('kartya')) return { adat: { ...(await telepitesElonezete(kereses.get('kartya'))), ...kozos } };
            return { adat: { sajat: a.sajat, mag: a.mag, hely: { lehet: a.hely.lehet, ok: a.hely.ok, platform: a.hely.platform,
              mappa: a.hely.mappa, regi: a.hely.regi }, ...kozos,
              // ⭐⭐ D132 (④a, ④c — KV6 (A)): a fejlesztési másolat állása, a kipróbálás előnézete és a gyors próbák („🛠 A saját változatod”)
              fejlesztes: await kiprobalasElonezete(),
              // ⭐⭐ D132 (④d — KV7 (A)): a futó program a koinoéhoz képest — ha csak a mag ugyanaz, a program más: programfrissítés lehet
              verzio: await programVerzioja().then((v) => ({ szint: v.szint, magEgyezik: v.mag.egyezik, egyezik: v.egyezik }), () => null) } };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        // ⭐⭐ D120: A KÉRHETŐ TÖRZS-ELEMEK — ami a határ miatt nem jön magától (a méretével), egy entitásra (`entitas`) vagy egy
        // fájlra (`lenyomat`) szűkítve; és a határ, a kért elemek. A lap ebből rajzolja a „kattints” helyét.
        if (utvonal === '/api/torzs') {
          const t = await torzsKerhetoi(kereses.get('entitas') || null);
          const l = kereses.get('lenyomat');
          return { adat: { hatar: t.hatar, mindent: t.mindent, kertek: t.kertek,
            kerhetok: l ? t.kerhetok.filter((k) => k.elem === l) : t.kerhetok } };
        }

        // ⭐⭐ D119 (①b): A PROGRAM VERZIÓJA — a koino születésének programja és a futó programé (a lap kimondja, ha más).
        if (utvonal === '/api/program') {
          return { adat: await programVerzioja() };
        }

        // ⭐⭐ D122: A MEGHÍVÓIM — a prototípus „Meghívóim” ablakának alakjában (a kód a meghívottnak küldendő szöveg: a telepítő sor a
        // meghívóval; a felhasználónál a profil-neve, ha a darabja nálam van). A titok nem megy ki.
        if (utvonal === '/api/meghivo/sajat') {
          const STATUSZ = { aktiv: 'Aktiv', igazolt: 'Felhasznalt', felhasznalt: 'Felhasznalt', visszavont: 'Visszavont', lejart: 'Lejart' };
          const lista = await kiadottMeghivok();
          // a `kod` a prototípus rövid kódjának helyén a meghívó azonosítójából (nem titok — a bizonyítékkal utazik; a listában és a
          // visszavonás kérdésében ez látszik), a `szoveg` a meghívottnak küldendő egész sor (a 📋 ezt másolja — a Termuxba), a
          // `windowsSzoveg` ugyanez Windowsra (a 💻 — elágazás 232)
          const rovidKod = (az) => String(az ?? '').slice(0, 12).replace(/(.{4})(?=.)/g, '$1-');
          return { adat: { meghivok: lista.map((x) => ({ _id: x.azonosito, kod: rovidKod(x.azonosito), szoveg: x.szoveg ?? '',
            windowsSzoveg: x.windowsSzoveg ?? '', meghivottNev: x.nev,
            statusz: STATUSZ[x.allapot] ?? x.allapot, letrehozva: x.letrehozva, lejar: x.lejar,
            // ⭐ M8 / B5 (a): a belépés állása (a lap a prototípus sora mellé írja — `koinoMeghivas.js`)
            koinoBelepes: { allapot: x.allapot, jelentkezett: x.rekesz?.talalt ?? null, kopogas: x.rekesz?.kopogas ?? 0,
              ...(x.masokProbaltak ? { masokProbaltak: x.masokProbaltak } : {}) },   // ⭐ (2026-12-10): egy másik belépő is ezzel
            ...(x.felhasznalta ? { felhasznaloEemberId: { eemberNev: x.felhasznalta.nev ?? x.nev } } : {}) })) } };
        }
        // ⭐ A koinoban a tagsághoz mindig meghívás kell (D56) — a prototípus tájékoztató sávja ebből szól.
        if (utvonal === '/api/meghivo/kotelezo') {
          return { adat: { kotelezo: true } };
        }
        // ⭐⭐ D122: A PROFILOM (a lap első megnyitásakor ebből dönti el, felkínálja-e az űrlapot; az előtöltés a meghívóból).
        if (utvonal === '/api/profil') {
          return { adat: await profilomAllapota() };
        }
        // ⭐⭐ D129 (③): EGY KÉZIKÖNYV-BEJEGYZÉS — az ⓘ buborékja kéri (a név szerint): a megjelenítendő szöveg, honnan jön, az
        // entitás (a „📖 A kézikönyvben” gombhoz), a pontok, és ha a program azóta új szöveget mond (MA5 (A)).
        // ⭐⭐ D129 MA9 (B): a koino alap-küszöbei a lap ablakainak (az új gondolat, kategória, gondolattípus), a prototípus neveivel
        // (ahogy a modál a saját javaslatot kitölti — `kuszobMezokKitoltese`). Semmit nem ír.
        if (utvonal === '/api/koino/alapkuszobok') {
          return { adat: kuszobokKifele((await koinomSzabalyai(kornyezet)).alapKuszobok ?? {}, 'javaslat') };
        }
        if (utvonal === '/api/kezikonyv/bejegyzes') {
          const b = await kezikonyvBejegyzese(olvasoTar, KOINO, { nev: kereses.get('nev') ?? '', szerzo, nezet: pakliNezet,
            darabOlvas: (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat) });
          if (!b) {
            // ⭐ (2026-12-05 — a koino nélküli készülék próbájának lelete): koino nélkül (a friss készüléken, az első ablakokban) — vagy
            // egy kézikönyv nélküli koinoban — eddig MINDEN ⓘ „Ehhez még nincs magyarázat”-ot mondott, pont ott, ahol a legjobban kell.
            // Most a program saját szövege (a buborék kimondja: a közösség itt nem módosíthatta; kártya és pont nincs hozzá).
            const nev = kereses.get('nev') ?? '';
            const alap = programAlapTartalma();
            const p = alap.nevSzerint.get(nev);
            if (!p) return { allapot: 404, adat: { hiba: 'nincs ilyen kézikönyv-bejegyzés (vagy ennek a koinonak nincs kézikönyve)' } };
            return { adat: { nev, azonosito: null, cim: p.cim, szoveg: p.szoveg, forras: 'program', ismert: true, kezikonyvNelkul: true,
              osszesPont: 0, sajatPont: 0, koinonPont: 0, programJavaslat: null,
              gyerekek: alap.bejegyzesek.filter((x) => x.szulo === nev).map((x) => ({ nev: x.nev, cim: x.cim })) } };
          }
          // ⭐⭐ D130 (③e, KO9 (A)): ha a bejegyzés nem a koinon-darabomba esik, a közösség módosításait a darab tartói őrzik — elkérjük
          // (a DARABOT: a döntés minden eseményét hordja), a megjegyzés kimondja, és a buborék újrakérdez, amíg úton van.
          const tartottSzeletek = typeof pakliNezet.tartott === 'function' ? await pakliNezet.tartott() : null;
          const nemTartom = !!tartottSzeletek && !tartottSzeletek.has(b.azonosito);
          const keres = nemTartom
            ? await lapHianyzoinakElkerese([{ fajta: 'szelet', kulcs: (await koinonMelysegem()).darabja(b.azonosito),
              ok: 'a kézikönyv-bejegyzés közösségi módosításaihoz' }])
            : { kert: 0, fuggo: 0, celos: 0 };
          return { adat: { ...b, betoltes: keres.fuggo > 0, kitolKerni: keres.celos,
            koinoMegjegyzes: kezikonyvMegjegyzes(nemTartom, keres) } };
        }
        // ⭐⭐ D121 (②): A TAGSÁGOM — a belépő lapja ebből mondja: „várakozás a meghívásra — a kódod: …”, vagy „✅ tag vagy”.
        if (utvonal === '/api/tagsagom') {
          const o = (await koinokOrjaratai(await ismertKoinok(alapHely()))).get(KOINO) ?? null;
          return { adat: { ...(await tagsagAllapotom()), orjarat: o } };
        }

        // ⭐ D112 ⑤: a felderítések és az állásuk (a rögzített rész mérete az átmeneti tárból), és a beállítás határai.
        // ⭐⭐ D118 (⑥), D127: A BEKAPCSOLÓDÁS ELŐNÉZETE — a saját koinom ismert gyermekei, és mindegyiknél: bekapcsolódhatok-e (ha nem, miért), a
        // kerete, a hozott pontjaim. Semmit nem ír (`bekapcsolodasElonezete` — a parancs előkészítése, KZ3 nélkül).
        if (utvonal === '/api/bekapcsolodas') {
          try {
            return { adat: await bekapcsolodasElonezete() };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        if (utvonal === '/api/felderitesek') {
          await atmeneti.frissit();
          const j = await felderitesJegyzekOlvasasa();
          const { allapot } = await kepetKeszit();
          return { adat: {
            felderitesek: j.felderitesek.map((f) => ({ ...f, agCim: f.ag === GYOKER_AG ? null : (allapot.entitasok.get(f.ag)?.cim ?? null),
              rogzitettSzelet: atmeneti.rogzitesAllasa(f.az).szeletek })).reverse(),
            alap: FELDERITES_ALAP, hatar: FELDERITES_HATAR } };
        }

        // ⭐⭐ D119 (⑥): A CSATLAKOZÁS ELŐNÉZETE — a felület becenevét (`KOINO_AZONOSITO`, alapból `sajat`) a lap felkínálja, ha még
        // szabad (egy friss készüléken: nincs koinoja, és nincs mögötte esemény) — így az újraindított felület és a sima
        // `orjarat` parancs is az új koinot nyitja.
        if (utvonal === '/api/csatlakozas') {
          const most = await koinoBecenevFeloldasa(KOINO_BECENEV);
          let ures = !azonositoAlaku(most);
          if (ures) {
            try { ures = (await stat(join(alapHely(), most, 'esemenyek.jsonl'))).size === 0; } catch { ures = true; }
          }
          return { adat: { sajatBecenev: KOINO_BECENEV, szabad: !azonositoAlaku(KOINO_BECENEV) && ures } };
        }

        // ⭐⭐ D119 (⑥): A TÁRSAK — az induló címek (készülék-szintű), a sikerük helyi megfigyelésével (sosem terjed).
        // ⭐⭐ D128 (④b): a „📱 Készülékeim” adatai, és a lapról indított párosítás állása
        // ⭐ (2026-12-06): a felvétel határ-mezőjének alapértéke — a belépett koino keretének 20%-a (`atfolyasHatarAlap`)
        if (utvonal === '/api/keszulekek') {
          const keret = (await koinomSzabalyai(kornyezet).catch(() => null))?.tudatpontKeret;
          return { adat: { ...await keszulekekLapja(), alapHatar: Number.isSafeInteger(keret) ? atfolyasHatarAlap(keret) : null } };
        }
        if (utvonal === '/api/keszulek/felvetel') return { adat: folyoParositasAllapota() };

        if (utvonal === '/api/tarsak') {
          const lista = await tarsakTarolo().olvas();
          return { adat: { tarsak: lista.map((t) => ({ hoszt: t.hoszt, port: t.port, nev: t.nev ?? null,
            utoljara: t.utoljara ?? null, sikertelen: t.sikertelen ?? 0 })), alapPort: ALAP_PORT } };
        }

        if (utvonal === '/api/en') {
          // Ki vagyok? Ez O(1): a helyi kulcs, számítás nélkül.
          return { adat: { azonosito: szerzo, rovid: rovidAzonosito(szerzo), koino: KOINO } };
        }

        // ===================================
        // ⭐⭐ A BELÉPŐ TÉR (5.6) — a koinok FÖLÖTTI nézet
        // ===================================
        //
        // ⚠️ EZ AZ EGYETLEN VÉGPONT, AMI NEM EGY KOINORÓL SZÓL. Ezért nem az aktív tárat
        // kapja, hanem az **adat-mappát** — a tér a mappák fölött lát.
        if (utvonal === '/api/ter') {
          try {
            const ter = await terKartyai(alapHely(), {
              szerzo,
              rendezes: kereses.get('rendezes') ?? undefined,
              irany: kereses.get('irany') ?? undefined,
              // ⭐ D119 (①b): a kártyákról ismert gyermekek is — FL1 óta a felület minden megnyitott koinojának kártyáiról
              kartyaGyermekek: new Map((await Promise.all((await feluletPeldanyai()).map((p) => p.terKartyaGyermekei()
                .catch(() => new Map())))).flatMap((m) => [...m]))
            });
            // ⭐⭐ D119 (⑥): koinonként, fut-e az őrjárata (CS5 (A)) — ha nem, az indító parancs.
            const orjaratok = await koinokOrjaratai(ter.kartyak.map((k) => k.azonosito));
            for (const k of ter.kartyak) k.orjarat = orjaratok.get(k.azonosito) ?? null;
            // ⭐ A lap tudni akarja, MELYIK koinoban áll éppen — a tér ebből emeli ki az
            // aktív kártyát.
            return { adat: { ...ter, aktiv: aktivKoino } };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        // ⭐⭐ A LAP HORGONYA — ezt hozza vissza minden kártya-kérés (2026-09-12).
        //
        // A lap a `/api/pakli` válaszából kapja (`horgony` + `most`), és visszaadja, amikor
        // egy kártya részleteit kéri. ⛔ Enélkül a kártya a MOSTANI állapotból számolna,
        // vagyis **átlépné a lap horgonyát**: mást mondana, mint a lista, amiből
        // megnyitották — és a gyorsítótár sem találna, tehát minden kattintás újraszámolná
        // az egész koinot.
        //
        // ⚠️ A szemetet nem „javítjuk ki" némán: ami nem egész szám, az nincs (a `lapKepe`
        // olyankor a mostani állapotot adja — a parancssornak és a többi kliensnek ez a jó).
        const horgonyPar = parseInt(kereses.get('horgony'), 10);
        const mostPar = parseInt(kereses.get('most'), 10);
        const lapHorgonya = {
          horgony: Number.isInteger(horgonyPar) ? horgonyPar : undefined,
          most: Number.isInteger(mostPar) ? mostPar : undefined
        };

        // ⛔⛔ A PAKLI — EGY OLDAL, SOHA NEM AZ EGÉSZ (9. szabály).
        // A `darab` felülről korlátos, a lapozás kurzoros, a szövegek nincsenek benne.
        // ===================================
        // ⭐⭐ A HÁZ (D100): A HIERARCHIKUS PAKLI — „láncos-testvéres”, és a hiányzó részek elkérése (H1)
        // ===================================
        //
        // A kiválasztott köré a felmenők, a bogár és a testvérek, a helyi tudásból (`pakli.js` `pakliHierarchia`); amit nem
        // tudunk (a nem tartott ágak gyerekei, a gyökér szintje, egy ismeretlen felmenő, a megnyitott kártya szövege), azt
        // függő kérelemként beírjuk — az őrjárat hozza —, és a válasz `betoltes` jele mondja meg a lapnak, hogy érdemes
        // újrakérdeznie. ⚠️ A hálózathoz a felület nem nyúl (H1/A): egy kapu van, az őrjáraté.
        // ===================================
        // ⭐⭐ D101 ③: A STRUKTÚRA NÉZET — a fa a legerősebb ágaktól kifelé, egy keretig (a bejáró sorrendjéből)
        // ===================================
        //
        // A prototípus útvonalai és alakja (`StrukturaModal`, M5/A): a darabszám (`{ osszesDarab, agDarab }`) és a lapok
        // (`{ sorok, kovetkezoKurzor }`). ⚠️ A modál a lapokat nyers `fetch`-csel kéri (`Authorization: Bearer` — a kapu
        // elfogadja). A darabszámnál a hiányzót a ház útján elkérjük, és kimondjuk, mire épül a fa (D101/M2).
        // ===================================
        // ⭐⭐ D101 ④: A SÍKIDOM NÉZET — egy szülő gyerekei egy küszöb fölött (kurzorral), és az ős-lánc
        // ===================================
        //
        // A prototípus útvonalai és alakja (`SikidomModal`, M5/A). ⚠️ A kép mindig a tár mai vége (a lap horgonyát nem
        // vesszük át): a nézet újrakérdez, és a közben megjött gyerekeket látnia kell. A hiányzót a ház útján elkérjük, és
        // kimondjuk, mire épül a nézet (D101/M2); a `betoltes` jel mondja meg a lapnak, hogy érdemes újrakérdezni.
        if (utvonal === '/api/sikidom/gyerekek' || utvonal === '/api/sikidom/oslanc') {
          const kozos = { szerzo, nezet: pakliNezet,
            bemondasok: await bemondasok(),
            fejlecTudas: await fejlecTudas() };
          const szam = (x) => { const n = parseFloat(x); return Number.isFinite(n) ? n : null; };
          let r;
          if (utvonal === '/api/sikidom/gyerekek') {
            const kurzorPont = szam(kereses.get('kurzorPont'));
            r = await sikidomGyerekek(olvasoTar, KOINO, { ...kozos,
              szulo: kereses.get('szulo') || null,
              minPont: szam(kereses.get('minPont')) ?? 0,
              kurzor: kurzorPont !== null && kereses.get('kurzorId') ? { pont: kurzorPont, id: kereses.get('kurzorId') } : null,
              darab: parseInt(kereses.get('darab'), 10),
              osszesKell: kereses.get('osszesKell') !== '0' });
          } else {
            if (!kereses.get('entitas')) return { allapot: 400, adat: { success: false, message: 'Hiányzó entitás azonosító' } };
            r = await sikidomOslanc(olvasoTar, KOINO, { ...kozos, entitas: kereses.get('entitas') });
          }
          const keres = r.hianyzik.length ? await lapHianyzoinakElkerese(r.hianyzik)
            : { kert: 0, fuggo: 0, celos: 0 };
          return { adat: { success: true, ...r, betoltes: keres.fuggo > 0, kitolKerni: keres.celos,
            koinoMegjegyzes: sikidomMegjegyzes(r, await fuggoKerelmekAllasa()) } };
        }

        if (utvonal === '/api/struktura/darabszam') {
          const d = await strukturaDarabszam(olvasoTar, KOINO, {
            szerzo, nezet: pakliNezet, agazat: kereses.get('agEntitasId') || null,
            bemondasok: await bemondasok(),
            fejlecTudas: await fejlecTudas()
          });
          const keres = d.hianyzik.length ? await lapHianyzoinakElkerese(d.hianyzik)
            : { kert: 0, fuggo: 0, celos: 0 };
          return { adat: { ...d, betoltes: keres.fuggo > 0, kitolKerni: keres.celos,
            koinoMegjegyzes: strukturaMegjegyzes(d, keres) } };
        }
        if (utvonal === '/api/struktura') {
          const lapMeret = parseInt(kereses.get('lapMeret'), 10);
          try {
            return { adat: await strukturaLap(olvasoTar, KOINO, {
              szerzo, nezet: pakliNezet, agazat: kereses.get('agEntitasId') || null,
              kurzor: kereses.get('kurzor') || undefined,
              lapMeret: Number.isInteger(lapMeret) ? lapMeret : undefined,
              bemondasok: await bemondasok(),
              fejlecTudas: await fejlecTudas()
            }) };
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        /** ⭐ D101 ⑥: a kártyák számlálója — a postafiók (legfeljebb fél percenként újraszámolva) olvasatlanjai entitásonként. */
        async function kartyaSzamlalo() {
          try {
            const { pf } = await postafiokFrissitese({ tar: olvasoTar, koino: KOINO, nezet: pakliNezet,
              bemondasok: await bemondasok(), szerzo, szunet: POSTAFIOK_SZAMLALO_SZUNET });
            return olvasatlanTerkep(pf);
          } catch (hiba) {
            console.warn('a kártyák számlálója nem számolható', { ok: hiba.message });
            return new Map();
          }
        }

        if (utvonal === '/api/pakli/hierarchikus') {
          const h = await pakliHierarchia(olvasoTar, KOINO, {
            entitas: kereses.get('entitas') || null,
            szerzo,
            nezet: pakliNezet,
            bemondasok: await bemondasok(),
            // ⭐ D116: a bemondott gyerekszámok — a kártyák „még nem ismert” jeléhez
            fejlecTudas: await fejlecTudas(),
            darabOlvas: (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat)
          });
          const keres = h.hianyzik.length ? await lapHianyzoinakElkerese(h.hianyzik)
            : { kert: 0, fuggo: 0, celos: 0 };
          // ⭐ D101 ⑥: a kártyák számlálója — az ága alatti olvasatlan értesítések (a postafiók ős-láncaiból)
          const olvasatlan = await kartyaSzamlalo();
          // ⭐ D112 ⑤: és ha egy felderítés pillanatképe (rögzítve) — mikor (a kártya „📷” jele)
          const szamlal = (lista) => (lista ?? []).map((k) => ({ ...k, olvasatlanErtesitesek: olvasatlan.get(k.azonosito) ?? 0,
            ...(atmeneti.rogzitesIdeje?.(k.azonosito) ? { rogzitve: atmeneti.rogzitesIdeje(k.azonosito) } : {}) }));
          return { adat: { ...h, pakli: szamlal(h.pakli), testverek: szamlal(h.testverek),
            betoltes: keres.fuggo > 0, kitolKerni: keres.celos, kertKerelmek: keres.kert } };
        }

        if (utvonal === '/api/pakli') {
          const darab = parseInt(kereses.get('darab'), 10);
          try {
            const oldal = await pakliOldal(olvasoTar, KOINO, {
              rendezes: kereses.get('rendezes') ?? undefined,
              irany: kereses.get('irany') ?? undefined,
              kurzor: kereses.get('kurzor') ?? undefined,
              darab: Number.isInteger(darab) ? darab : undefined,
              szerzo,          // ⭐ hogy a kártya a SAJÁT tudatpontodat is mutathassa
              nezet: pakliNezet,
              // ⭐ D72: a javaslat-kártyák szöveg-hivatkozása innen oldódik fel
              darabOlvas: (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat),
              // ⭐ D92/5: a nem tartott entitások bemondott össz-pontja (a kérelmek válaszaiból)
              bemondasok: await bemondasok(),
              // ⭐ D101: a kártya menüjének Rendezése — csak az ág
              agazat: kereses.get('agazat') || undefined,
              // ⭐ D102: a bejáróhoz — mit tudok a csomópontok gyerekeiről (a gyerekszám és a levágás)
              fejlecTudas: await fejlecTudas()
            });
            // ⭐ D101: az ág-szűréshez hiányzó felmenőket a ház útján elkérjük; és kimondjuk a lista határát (M2).
            const keres = oldal.hianyzik.length ? await lapHianyzoinakElkerese(oldal.hianyzik)
              : { kert: 0, fuggo: 0, celos: 0 };
            let szigoru = false;
            try { szigoru = !(await kiszolgalasBeallitas()).mindent; } catch { szigoru = false; }
            const olvasatlan = await kartyaSzamlalo();
            return { adat: { ...oldal,
              kartyak: (oldal.kartyak ?? []).map((k) => ({ ...k, olvasatlanErtesitesek: olvasatlan.get(k.azonosito) ?? 0 })),
              betoltes: keres.fuggo > 0, kitolKerni: keres.celos,
              koinoMegjegyzes: laposMegjegyzes(oldal, keres, szigoru && !Number.isInteger(oldal.biztos)) } };
          } catch (hiba) {
            // ⚠️ A rossz KÉRÉS nem a program hibája — 400, és mondjuk meg, mi a baj.
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
        }

        // ===================================
        // ⭐ A BESOROLÁSOK LISTÁJA (5.7) — a GondolatModal lenyílóihoz
        // ===================================
        //
        // ⚠️ A VÁLASZ A PROTOTÍPUS ALAKJÁT BESZÉLI (`_id`, `nev`, `szuloId`), mert az
        // örökölt modal így olvassa — ugyanaz a döntés, mint a tudatpont-végpontnál (5.5):
        // *a hívó a régi; a válasz alkalmazkodik hozzá, nem fordítva.* ⭐ A koinoban a név
        // a `cim` mezőben van (5.4), a fordítás itt történik, egy helyen.
        //
        // ⚠️⚠️ ÉS EGY ŐSZINTE KORLÁT: ez a két lista **teljes**, nem lapozott. Egy lenyíló
        // menü ma ilyen — de ez ugyanaz az alak, amit a 9. szabály tilt, csak kicsiben.
        // Amíg a besorolások száma egy koino-n belül kicsi, ez rendben van; ha egyszer nem
        // lesz az, ide **kereső** kell (Szakasz 6), nem nagyobb lista.
        if (utvonal === '/api/gondolatTipus' || utvonal === '/api/kategoria') {
          const kategoriaE = utvonal === '/api/kategoria';
          const keresett = kategoriaE ? 'Kategoria' : 'GondolatTipus';

          const { allapot } = await kepetKeszit(0, tar, KOINO);
          const lista = [...allapot.entitasok.values()]
            .filter((e) => e.tipus === keresett)
            .map((e) => ({
              _id: e.azonosito,
              nev: e.cim,                  // ⭐ a koinoban `cim`; a modal `nev`-et olvas
              ikon: e.ikon ?? null,
              szuloId: e.szulo ?? null     // a kategória-fa behúzásához
            }))
            .sort((a, b) => (a.nev ?? '') < (b.nev ?? '') ? -1 : 1);

          return { adat: kategoriaE ? { kategoriak: lista } : { gondolatTipusok: lista } };
        }

        // ⭐ EGY ENTITÁS AZONOSÍTÓ SZERINT (a nagy ⓘ-bővítés C2, 2026-12-04) — az örökölt kereső-mező (`EntitasKeresoMezo`
        // `setErtek` → `entitasKeresoHelper.js` `entitasEllenorzes`) így ellenőrzi az előre kitöltött azonosítót: a szerkesztési
        // javaslat csomagjának első tétele a kártya maga. ⛔ Ez a végpont eddig nem volt: a mező a saját kártyára „✗ Nem található
        // entitás”-t mutatott, és a csomag a kártyával nem volt beküldhető (a C böngészős próbája fogta meg). Csak olvas. A válasz
        // a prototípus alakja (`{ gondolat: { _id, cim } }`, a kategóriánál és a gondolattípusnál `nev`); csak a három cím-viselő típus.
        const egyEntitas = utvonal.match(/^\/api\/(gondolat|kategoria|gondolatTipus)\/([A-Za-z0-9_-]+)$/);
        if (egyEntitas) {
          const [, ut, az] = egyEntitas;
          const keresett = { gondolat: 'Gondolat', kategoria: 'Kategoria', gondolatTipus: 'GondolatTipus' }[ut];
          const { allapot } = await kepetKeszit(0, tar, KOINO);
          const e = allapot.entitasok.get(az);
          if (!e || e.tipus !== keresett) return { allapot: 404, adat: { hiba: 'nincs ilyen entitás ezen a koinon' } };
          return { adat: { [ut]: { _id: e.azonosito, ...(keresett === 'Gondolat' ? { cim: e.cim } : { nev: e.cim }) } } };
        }

        // ===================================
        // ⭐⭐ EGY FÁJL KISZOLGÁLÁSA (5.7) — a lenyomata alapján
        // ===================================
        //
        // ⭐ A NÉV MAGA A BIZONYÍTÉK: a tár **újra lenyomatolja** a bájtokat olvasáskor, és
        // ha nem egyeznek, nem adja ki őket. *A csatornát nem kell megbízhatóvá tenni*
        // (3. szabály) — ez ma a lemez, holnap a hálózat.
        //
        // ⚠️ A HIÁNY ITT NEM HIBA (D19): egy kép **csak azon a készüléken van meg, ahol
        // beszúrták**, amíg a tartalmi réteg szállítása meg nem épül. A 404 tehát azt
        // mondja: *„ezt a fájlt nem ismerem"* — nem azt, hogy nem létezik.
        if (utvonal.startsWith('/api/fajl/')) {
          const lenyomat = utvonal.slice('/api/fajl/'.length);

          let bajtok;
          try {
            bajtok = await fajlBlobTarolo(KOINO).olvas(decodeURIComponent(lenyomat));
          } catch (hiba) {
            return { allapot: 400, adat: { hiba: hiba.message } };
          }
          if (!bajtok) {
            return { allapot: 404, adat: { hiba: 'ezt a fájlt nem ismeri ez a készülék' } };
          }
          // ⭐ D112 ① (F3): a megmutatott fájl megérintése — a fájl-tár keretében a legrégebben érintett megy előbb.
          await fajlBlobTarolo(KOINO).erintes(decodeURIComponent(lenyomat));

          // ⛔ A típus a BÁJTOKBÓL, nem a kérésből — lásd `fajlTipus`.
          return { nyers: Buffer.from(bajtok), tipus: fajlTipus(bajtok) };
        }

        // ===================================
        // ⚠️ ENTITÁS-KERESÉS (5.8) — a JavaslatModal mezőihez
        // ===================================
        //
        // ⛔⛔ EZ A KERESŐ-RÉTEG (Szakasz 6) ELŐFUTÁRA, ÉS SZÁNDÉKOSAN KICSI. Az áthelyezés
        // („hova?") és az egyesítés („mivel?") nem megy anélkül, hogy meg tudnám nevezni a
        // másik entitást — azt pedig keresni kell.
        //
        // ⚠️ A MAI MEGVALÓSÍTÁS VÉGIGNÉZ MINDEN ENTITÁST, és ezt kimondjuk: ez ugyanaz a
        // korlát, ami a `koinoEsemenyei` mögött áll. ⭐ De az ILLESZTÉS már milliárdos:
        // a hívó **kifejezést és korlátot** ad, nem „mindent" — tehát a kereső-réteg
        // (ami hálózatot is kíván, és elhagyható) **a hívó változtatása nélkül** léphet a
        // helyére. *Pontosan úgy, ahogy a 3.2-ben a tár-illesztő.*
        // ===================================
        // ⭐⭐ D101 ⑤: A KERESÉS — a helyi alja (M4): a készüléken ismert entitások címében, ág-szűrve
        // ===================================
        //
        // A prototípus útvonala és alakja (`KeresesModal`, `EntitasKeresoMezo`): `q`, `tipusok`, `limit` (típusonként,
        // alapból 10, legfeljebb 50), `agEntitasId`. ⛔ A TALÁLAT-SZÁM FELÜLRŐL KORLÁTOS — egy kereső, ami „mindent” adhat
        // vissza, nem kereső. A két tárból keres (amit tartok és amit láttam), és kimondja, hogy a hálózati keresés (a
        // kereső-réteg) még nincs; ág-szűrésnél a hiányzó felmenőt elkéri (D19, M2).
        if (utvonal === '/api/kereses') {
          const limit = parseInt(kereses.get('limit'), 10);
          // ⭐ A kereső-réteg ⑦: a hálózati keresés a háttérben (kérdésenként egyszerre egy); a találatai az átmeneti tárba
          // kerülnek, így a lap újrakérdezésére (a `betoltes` jel) a helyi listában is ott vannak.
          const halozat = await halozatiKereses(kereses.get('q'));
          // ⭐ ⑦b: a kérdés függő kérelmei (a NAT mögötti tartókhoz — az őrjárat viszi): amíg függnek, a lap figyel.
          const fa = halozat && !halozat.fut ? await keresesFuggoAllasa(halozat.kulcs, halozat.kezdet) : null;
          const orjaratFut = fa?.fuggo ? csereAllapotKepe(await csereAllapota(KOINO).olvas(), Date.now(), { el: folyamatEl }).orjarat.fut : true;
          const r = await keresesHelyben(olvasoTar, KOINO, {
            q: kereses.get('q') ?? '',
            tipusok: (kereses.get('tipusok') ?? '').split(',').map((t) => t.trim()).filter(Boolean),
            limit: Number.isInteger(limit) ? limit : undefined,
            agazat: kereses.get('agEntitasId') || null,
            nezet: pakliNezet,
            bemondasok: await bemondasok()
          });
          const keres = r.hianyzik.length ? await lapHianyzoinakElkerese(r.hianyzik)
            : { kert: 0, fuggo: 0, celos: 0 };
          return { adat: { talalatok: r.talalatok, ismert: r.ismert, nemEldontheto: r.nemEldontheto,
            betoltes: keres.fuggo > 0 || !!halozat?.fut || (fa?.fuggo > 0 && orjaratFut),
            koinoMegjegyzes: keresesMegjegyzes(r, keres, halozat, fa, orjaratFut) } };
        }

        // ⭐ EGY entitás szövege (5.3). A lista szándékosan nem hozza (9. szabály), ezért
        // a kártya külön kéri el — kártyánként, amikor tényleg kell.
        if (utvonal.startsWith('/api/pakli/szoveg/')) {
          const reszek = utvonal.split('/');            // ['', 'api', 'pakli', 'szoveg', tipus, id]
          const azonosito = reszek[5];
          if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik entitás szövege?' } };

          const talalat = await entitasSzovege(olvasoTar, KOINO, decodeURIComponent(azonosito),
            { ...lapHorgonya, nezet: pakliNezet,
              darabOlvas: (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat) });
          if (!talalat) return { allapot: 404, adat: { hiba: 'nincs ilyen entitás' } };
          return { adat: talalat };
        }

        // ⭐ EGY entitás tudatpont-képe — a kártya ebből dönti el, hogy a tudatpont-függő
        // menüpontok elérhetők-e (aki nem tett rá pontot, nem tehet rá javaslatot sem).
        if (utvonal.startsWith('/api/tudatpont/entitas/')) {
          const reszek = utvonal.split('/');       // ['', 'api', 'tudatpont', 'entitas', tipus, id]
          const azonosito = reszek[5];
          if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik entitás?' } };

          const talalat = await entitasTudatpontja(olvasoTar, KOINO, decodeURIComponent(azonosito),
            { ...lapHorgonya, szerzo, nezet: pakliNezet });
          if (!talalat) return { allapot: 404, adat: { hiba: 'nincs ilyen entitás' } };
          return { adat: talalat };
        }

        // ----- ⭐ A SAJÁT SZAVAZATOM (5.5) — a SzavazasFul kéri megnyitáskor -----
        if (utvonal.startsWith('/api/javaslat/') && utvonal.endsWith('/sajat-szavazat')) {
          const javaslatId = utvonal.split('/')[3];

          // ⚠️ EGYSZER kérjük el a képet, nem kétszer. A `kepetKeszit` **teljes**
          // állapot-számítás (nincs mögötte gyorsítótár), és 2026-09-12-ig ez a kezelő
          // kétszer hívta meg — ugyanarra a kérdésre, ugyanabban a kérésben.
          const { allapot: kep, javaslatok } = await kepetKeszit(0, tar, KOINO);
          // ⭐ D85/5: töredék-kártyáról a csoport szavazatát kérdezzük.
          const csoport = dontesAzonositoja(kep, javaslatId);
          if (!javaslatok.has(csoport)) {
            return { allapot: 404, adat: { hiba: 'nincs ilyen szerkesztési vagy általános javaslat' } };
          }
          // ⚠️ NULL, ha még nem szavaztam — a fül ebből tudja, hogy egyik gomb sem aktív.
          //
          // ⭐ A koinoban a szavazat SOSEM tűnik el, csak felülíródik („az utolsó nyer"),
          // ezért a `sajatSzavazat` mindig a jelenlegi állásomat adja — nem kell külön
          // nyilvántartás róla.
          const enyem = sajatSzavazat(kep.szamitok, csoport, szerzo);
          return { adat: { data: enyem ? { szavazatTipus: enyem } : null } };
        }

        // ----- HIÁNYZÓ FELMENŐK (5.5) — a TudatpontModal kéri megnyitáskor -----
        if (utvonal.startsWith('/api/tudatpont/hianyzo-felmenok/')) {
          const azonosito = utvonal.split('/')[5];
          if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik entitás felmenői?' } };

          const talalat = await hianyzoFelmenok(olvasoTar, KOINO, decodeURIComponent(azonosito),
            { ...lapHorgonya, szerzo, nezet: pakliNezet });
          if (!talalat) return { allapot: 404, adat: { hiba: 'nincs ilyen entitás' } };
          // ⭐ (Csaba, 2026-12-06 — „A készülék sajátját”): az „Elérhető egyenleged” is EZEN A KÉSZÜLÉKEN — mint az alsó sáv 🌟-ja
          // (lent, `/api/eember/sajat-adatok`); ha nem számolható, a pakli (az e-ember egészéé) marad.
          const egyenleg = await szabadTudatpontjaim(kornyezet).catch(() => null);
          return { adat: egyenleg === null || !talalat.data ? talalat
            : { ...talalat, data: { ...talalat.data, eemberEgyenleg: egyenleg } } };
        }

        // ===================================
        // ⭐ D101 (az I. csoport): A TUDATPONTOK MODÁL — a saját aktív hozzárendeléseim, és a saját adataim
        // ===================================
        //
        // ⭐ A prototípus útvonalai és alakja (`TudatpontokModal`, M5/A): a lista a SAJÁT láncomból (`pakli.js`
        // `sajatHozzarendelesek`), ág-szűrve a felmenő-láncon (`agHelyzete`). Ha egy felmenő nincs meg, a tétel „nem
        // eldönthető” — a hiányzó felmenőt a ház útján elkérjük (függő kérelem, az őrjárat hozza).
        if (utvonal === '/api/tudatpont/aktiv-hozzarendelesek') {
          const limit = parseInt(kereses.get('limit'), 10);
          const lista = await sajatHozzarendelesek(olvasoTar, KOINO, {
            ...lapHorgonya, szerzo, nezet: pakliNezet,
            ag: kereses.get('agEntitasId') || null,
            limit: Number.isInteger(limit) ? limit : undefined,
            // ⭐ (Csaba, 2026-10-23): a következő oldal (a „További” gomb)
            kurzor: kereses.get('kurzor') || undefined
          });
          const keres = lista.hianyzik.length ? await lapHianyzoinakElkerese(lista.hianyzik)
            : { kert: 0, fuggo: 0, celos: 0 };
          return { adat: { success: true, ...lista, betoltes: keres.fuggo > 0, kitolKerni: keres.celos,
            koinoMegjegyzes: hozzarendelesMegjegyzes(lista, keres) } };
        }

        // ⭐ A prototípus `eember/sajat-adatok`-ja: a Tudatpontok fejléce a szabad pontot olvassa belőle. ⚠️ Ami a
        // prototípusban fiók-adat volt (e-mail, valódi név, lokáció), az itt nincs (D15: nincs fiók) — null, nem kitalált.
        if (utvonal === '/api/eember/sajat-adatok') {
          const lista = await sajatHozzarendelesek(olvasoTar, KOINO, { ...lapHorgonya, szerzo, nezet: pakliNezet, limit: 1 });
          // ⭐ D122 (Csaba, a terepi próbán): az alsó sáv a profilom BECENEVÉT mutatja, ha van — különben a kulcsom rövid alakját
          const profil = await profilomAllapota().catch(() => null);
          const becenev = typeof profil?.mezok?.becenev === 'string' ? profil.mezok.becenev.trim() : '';
          // ⭐ (Csaba, 2026-12-06 — „A készülék sajátját”; a párosítás utáni terepi lelet): a szabad pont EZEN A KÉSZÜLÉKEN — a láncom
          // kerete (az alap, ha ez a készülék írta az azonosság horgonyát, + amit a többi készülékemtől átvettem) − a kiosztottam:
          // UGYANAZ a számítás, amivel a művelet a kiosztást ellenőrzi (`szabadTudatpontjaim`). Az e-ember egészéé (`lista.szabad`)
          // félrevezetett: egy felvett telefon 10 000-et mutatott, de csak az átvett keretét oszthatja ki (a kézikönyv is ezt mondja).
          // Ha nem számolható (pl. még nincs koino), az e-emberé marad.
          const szabad = await szabadTudatpontjaim(kornyezet).catch(() => lista.szabad);
          return { adat: {
            success: true, eemberNev: becenev || rovidAzonosito(szerzo), nev: profil?.mezok?.nev ?? null, email: null,
            emailMegerositve: false,
            lokacio: null, tudatpontok: szabad
          } };
        }

        // ===================================
        // ⭐ AZ ALSÓ SÁV (Csaba, 2026-10-15) — a prototípus statisztikája és a csere állapota
        // ===================================
        //
        // ⛔ A prototípus `platform/statisztika`-ja a PLATFORM számait adta (hány e-ember, hány gondolat). A koino egészét
        // senki nem számolja meg (9. szabály: egy készülék terhe nem függhet a koino méretétől) — itt a KÉSZÜLÉKEN ismert
        // rész számai állnak, a prototípus alakjában, és a program kimondja, mit jelentenek.
        if (utvonal === '/api/platform/statisztika') {
          // ⭐ (2026-10-23) a bemondások és a fejléc-tudás a nem ismert entitások számához
          const st = await helyiStatisztika(olvasoTar, KOINO, { ...lapHorgonya, nezet: pakliNezet,
            bemondasok: await bemondasok(), fejlecTudas: await fejlecTudas() });
          return { adat: { success: true, ...st,
            koinoMegjegyzes: 'A készüléken ismert rész: a koino egészét senki nem számolja meg — az e-emberek száma azoké, '
              + 'akiknek eseménye nálam van.' } };
        }
        // ⭐ A csere állapota: a lap ebből mondja ki, mikor cserélt utoljára a készülék és mikor jön a következő kör — és ha
        // egy csere újat hozott, csendben frissül. Az őrjárat írja (egy másik folyamat — `csereAllapot.js`).
        if (utvonal === '/api/csere-allapot') {
          // ⭐ D119 (⑥): a lap koinojáé (a családi őrjárat a család minden koinojába írja a körét); ha nem fut, az indító parancs.
          const kep = csereAllapotKepe(await csereAllapota(KOINO).olvas(), Date.now(), { el: folyamatEl });
          if (!kep.orjarat.fut) {
            const o = (await koinokOrjaratai([...new Set([...(await ismertKoinok(alapHely())), KOINO])])).get(KOINO);
            kep.orjarat.inditas = o?.parancs ?? null;
            kep.orjarat.csaladbol = o?.csaladbol ?? false;
          }
          // ⭐ (Csaba, 2026-10-23: „csere után az alsó sáv számai nem frissülnek”): a készülék TUDÁSÁNAK változata — a tartós
          // tár állása és az átmeneti tár változása. Ami kérelemmel jön (böngészés, felderítés), az nem csere: az `utolsoUj`
          // nem lép tőle — a lap ebből tudja, hogy frissítsen.
          await tar.frissit?.();
          await atmeneti.frissit();
          const a = tar.allas?.();
          const tudas = (a ? a.n + ':' + a.g : '') + ':' + atmeneti.valtozas();
          // ⭐⭐ D124 ③: akivel nem értjük egymást — a sáv kimondja (hány társ fut régebbi / újabb programot, és mi a teendő)
          const nyelvek = await nyelvekMostaniKepe();
          // ⭐⭐ D138 ⑤: a futó felderítések röviden (a haladásuk a program becslése — `felderites.js` `felderitesHaladasa`) — amíg egy
          // fut, az alsó sáv kiírja; egy kis helyi fájl, a koino képe nélkül
          const felderitesek = futoFelderitesek(await felderitesJegyzekOlvasasa());
          return { adat: { success: true, adatok: { ...kep, tudas, nyelvek, felderitesek, most: Date.now() } } };
        }

        // ----- EGY ENTITÁS RÉSZLETEI (5.5) — a ReszletekModal kéri -----
        // ⚠️ A prototípus típusonként külön útvonalat használ
        // (/api/gondolat/:id/reszletek, /api/kategoria/:id/reszletek, …). A koinoban az
        // azonosító egyértelmű, tehát a típus-előtagot nem is nézzük — de az útvonal
        // alakját megtartjuk, hogy az örökölt modal változatlanul működjön.
        if (utvonal.endsWith('/reszletek') && !utvonal.startsWith('/api/ertekJavaslat/')) {
          const reszek = utvonal.split('/');       // ['', 'api', <tipus>, <id>, 'reszletek']
          const azonosito = reszek[3];
          if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik entitás?' } };

          // ⭐ B/2: a megnyitott kártya „megnézett” — ha az átmeneti tárban van, ettől marad tovább.
          await atmeneti.megnezve(decodeURIComponent(azonosito));
          const talalat = await entitasReszletei(olvasoTar, KOINO, decodeURIComponent(azonosito),
            { ...lapHorgonya, szerzo, nezet: pakliNezet,
              darabOlvas: (lenyomat) => fajlBlobTarolo(KOINO).olvas(lenyomat), bemondasok: await bemondasok() });
          if (!talalat) return { allapot: 404, adat: { hiba: 'nincs ilyen entitás' } };
          // ⭐ (Csaba, 2026-11-20: „megnyitáskor, még csak a kérelem történne meg, és a csere/cserék hozná el, a friss adatokat, és
          // ezt a modal jelezné”): ha az entitás szeletét nem tartom, a pontjai, a küszöbei (az érték javaslatok) és a szavazatai a
          // tartójánál vannak — elkérjük (függő kérelem: az őrjárat hozza, a társ-csere is), a válasz kimondja, és a lap újrakérdez,
          // amíg úton van. A nemrég megjött szeletet 10 percig nem kérjük újra (`lapHianyzoinakElkerese`).
          const tartottSzeletek = typeof pakliNezet.tartott === 'function' ? await pakliNezet.tartott() : null;
          const nemTartom = !!tartottSzeletek && !tartottSzeletek.has(decodeURIComponent(azonosito));
          // ⭐⭐ D130 (③e, KO9 (A)): a kézikönyv-bejegyzés döntése (a szavazatokkal) a koinon-DARABJÁBAN él — azt kérjük, nem a szeletét
          const kerendo = talalat.data?.rendszer
            ? (await koinonMelysegem()).darabja(decodeURIComponent(azonosito)) : decodeURIComponent(azonosito);
          const keres = nemTartom
            ? await lapHianyzoinakElkerese([{ fajta: 'szelet', kulcs: kerendo, ok: 'a részletes adataihoz' }])
            : { kert: 0, fuggo: 0, celos: 0 };
          return { adat: { ...talalat, betoltes: keres.fuggo > 0, kitolKerni: keres.celos,
            koinoMegjegyzes: reszletekMegjegyzes(nemTartom, keres) } };
        }

        // ----- A KÜSZÖBÖK (5.5) — az ErtekJavaslatModal és a ReszletekModal kéri -----
        if (utvonal.startsWith('/api/ertekJavaslat/reszletek/')
            || utvonal.startsWith('/api/ertekJavaslat/aktualis/')) {
          const reszek = utvonal.split('/');       // ['', 'api', 'ertekJavaslat', <mi>, <tipus>, <id>]
          const azonosito = reszek[5];
          if (!azonosito) return { allapot: 400, adat: { hiba: 'melyik entitás küszöbei?' } };

          const talalat = await entitasKuszobei(olvasoTar, KOINO, decodeURIComponent(azonosito),
            { ...lapHorgonya, szerzo, nezet: pakliNezet });
          if (!talalat) return { allapot: 404, adat: { hiba: 'nincs ilyen entitás' } };
          return { adat: talalat };
        }

        return null;   // nincs ilyen végpont → a kapu 404-et ad
      };

      // ⭐⭐ A FÁJL-FELTÖLTÉS NAGYOBB TESTET KÍVÁN (5.7). A kapu alapértelmezése 256 KB —
      // egy szavazatnak bőven elég, egy képnek nem. ⚠️ A base64 miatt a test ~4/3-a a
      // fájlnak, és hagyunk egy kis fejléc-tartalékot.
      //
      // ⛔ A JSON-ŐR ÉRINTETLEN: a nagyobb test is `application/json` kell hogy legyen,
      // tehát az 5.5 harmadik őre (a böngésző előellenőrzése) továbbra is véd.
      const feltoltesKorlat = Math.ceil(FAJL_KORLAT * 4 / 3) + 64 * 1024;

      const felulet = await kapuNyitasa({
        // ⭐⭐ D126: a nézet feltöltése is (a HTML-fájl base64-ben, a cím, a leírás és a pont mellett)
        testKorlat: (ut) => (ut.startsWith('/api/feltoltes/') || ['/api/nezet', '/api/nezet/sajat', '/api/nezet/nyilatkozat'].includes(ut))
          ? feltoltesKorlat : undefined,
        // ⛔⛔ EGYETLEN JELSZÓ-MENTES ÚT: a fájl-kiszolgálás. Egy `<img src>` nem küld
        // fejlécet, a címébe pedig **tilos** jelszót tenni — az a cím a gondolat
        // ESEMÉNYÉBEN van eltárolva, tehát a jelszó a láncra kerülne és szétterjedne.
        // ⭐ Helyébe a **lenyomat** lép jogosultságként: 43 karakter, kitalálhatatlan, és
        // aki nem látta az eseményt (ahhoz jelszó kell), nem tudja, mit kérjen.
        jelszoMentes: (ut) => ut.startsWith('/api/fajl/'),
        // ⚠️ A program MELLETT lakik a felület, nem a futtatás helyén — különben másik
        // mappából indítva üres lapot adnánk. (`fileURLToPath`: Windowson is helyes út.)
        mappa: join(dirname(fileURLToPath(import.meta.url)), 'felulet'),
        kezelo,
        port
      });

      kiir(SZIN.vastag + 'A felület fut. Nyisd meg ezt a címet:' + SZIN.vege);
      kiir('  ' + SZIN.jo + felulet.cim + SZIN.vege);
      kiir(SZIN.halvany + 'A jelszó minden indításkor ÚJ, és sehol nincs eltárolva.' + SZIN.vege);
      kiir(SZIN.halvany + 'Csak erről a gépről érhető el (127.0.0.1). Kilépés: Ctrl+C' + SZIN.vege);

      // ⭐⭐ D132 (③a — KV5): a hiányzó őrjáratok — az első nézés egy várakozás után, aztán rendszeresen; amit indítok, velem áll le.
      // ⚠️ `KOINO_ORJARAT_INDITAS=ki`: nem indít (a próbák felülete — ahol nem ezt mérik, egy váratlan őrjárat a próbát zavarná).
      if (process.env.KOINO_ORJARAT_INDITAS !== 'ki') {
        feluletIndult = Date.now();
        setTimeout(() => { hianyzoOrjaratokInditasa().catch(() => {}); }, ORJARAT_INDITAS_KESES + 100).unref?.();
        setInterval(() => { hianyzoOrjaratokInditasa().catch(() => {}); }, ORJARAT_NEZES_KOZ).unref?.();
        process.on('exit', feluletOrjaratainakLeallitasa);
        process.on('SIGTERM', () => { feluletOrjaratainakLeallitasa(); process.exit(0); });
      }

      process.on('SIGINT', async () => {
        kiir('\nA felület bezárt.');
        feluletOrjaratainakLeallitasa();
        await felulet.zar();
        process.exit(0);
      });
      await new Promise(() => {});   // fut, amíg meg nem szakítják
      break;
    }

    default:
      kiir('Ismeretlen parancs: ' + parancs);
      kiir('Használat: allapot [napok] · kulcs · mentes <fájl> · visszatolt <fájl> [felulir]');
    kiir('           koino <név> [leírás] · gondolat <cím> [szöveg]');
      kiir('           koinoverzio <név> [leírás] [pont=N] [becenev=…] · bekapcsolodas <gyermek> [elhagy=…] [fájl]   (D119, D118)');
      kiir('           nezet [uj <fájl> ["<cím>"] [pont=N] | kod <kártya> | be|ki <kártya|modul> | sajat <fájl> | torol <modul> | alap [név]'
        + ' | leiras]   (D126, D137: a nézetek)');
      kiir('           pont <azonosító> <pont> [passziv] · javaslat <azonosító> <új cím> [indoklás]');
      kiir('           kezikonyv [javasol <név>]   (D129: a kézikönyv — az ⓘ jelek; a pont, a javaslat és az athelyez parancs a nevet is: kezikonyv/menu/…)');
      kiir('           torol <azonosító> [indoklás] · athelyez <mit> <hova|gyoker> [indoklás]');
      kiir('           egyesit <az1>,<az2>[,...] <egyesített cím> [indoklás]');
      kiir('           ertek <azonosító> <elfogadási%> <részvételi%> <min mp> <max mp> [<ált. elfogadási%> <ált. részvételi%> <szavazási idő mp>]');
      kiir('           belep [alapítás] · meghiv|felhatalmaz|tanusit|bemutatkoz|visszavon <horgony>');
      kiir('           lattam   (az AZONOSSÁG szakasz mutatja, hol tartasz)');
      kiir('           altalanos <álláspont> <hely> [indoklás]  (ÁLTALÁNOS javaslat — D27, D134)');
      kiir('           felszabadit [buli]  (a törölt gondolatokra tett pontod visszavétele)');
      kiir('           szavaz <szerkesztési vagy általános javaslat> tamogat|ellenez|tartozkodik [kulonag]');
      kiir('           kivisz <fájl> [mind|sajat|<azonosító>] · behoz <fájl>   (a KÉZI ÚT)');
      kiir('           kereso [felajanl <fájl> | behoz <fájl> | kivisz <fájl>]   (a KERESŐ-TÁR — a kereső-réteg ③)');
      kiir('           ter [letrehozva|eloszorLattam|nev] [csokkeno|novekvo]  (A BELÉPŐ TÉR)');
      kiir('           fajlok   (mely képek/fájlok hiányoznak erről a készülékről)');
      kiir('           orjarat [perc] [port] · figyel [port] · csere [cím] [port]   (mind UDP-n)');
      kiir('           hozd <azonosító> [cím] [port]   (EGY entitás elhozása)');
      kiir('           cimjegyzek [hirdet [port] | keres <az> | gyoker [darab] | hirdetes <n>]   (D91 — a DHT-n)');
      kiir('           kerelem fejlecek <az|gyoker> [cím] [port] [n] [d] · kerelem torzs <az> [cím] [port]   (D92)');
      kiir('           profil nev=... [telepules=...] · tagsag   (D93: a profil, a tagságom és a tagsági csomag; D94: a 2. lépcső bemondása)');
      kiir('           jelzes [horgony]   (D93/6: a kontraszt-jelzés kérésre — kiket tanúsított, van-e önálló életük)');
      kiir('           csomag [szerkesztési vagy általános javaslat]   (a lezárt, több érintettes döntés csomagja — D85 T3)');
      kiir('           kiszolgalas [mindent|alap] · osszegzes   (D95/1: a két fokú vállalás — a nagy szelet összegezve)');
      kiir('           koinon   (D130: az elfogadott általános egyezmények tömör alakja — kiadja, ahol a döntést egészében tartom, és listáz)');
      kiir('           pajzsfuro <cím> [port] [helyi port] · tukor <cím> [port] · kulsoport [port]');
      kiir('           felfedez [mp] [port] · ujjlenyomat [napok] · cimek · kapu');
      kiir('           ujjlenyomat kiment|osszevet <fájl> [napok]   (…és MIBEN térünk el)');
      kiir('           tabla [kiir [cím] [port] | olvas]   (A HIRDETŐTÁBLA — a kötéseim)');
      kiir('           kategoria <név> [ikon] [leírás] · gondolattipus <név> [ikon] [leírás]');
      kiir('           gondolat <cím> [szöveg] [típus] [kategória...] · felulet [port]');
      kiir('           tarsak · tars <cím> [port] [név] · tars torol <cím> [port]');
      process.exit(2);
  }
} catch (hiba) {
  kiir(SZIN.nem + 'Nem sikerült: ' + hiba.message + SZIN.vege);
  if (process.env.KOINO_NAPLO) naplo(hiba);
  process.exit(1);
}
