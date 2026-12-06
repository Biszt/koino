# A koino telepítése Windowsra — egy bemásolt sor

*2026-11-04. Csaba anyukájának laptopján a meghívó sora nem működött: az a Termuxnak (a telefonnak) szólt, és a Windows
parancssora már az első szónál, a `yes`-nél megállt. A Windowsnak ezért saját sora van, ugyanazzal a meghívóval. A párja a
telefonos leírás: [`telepites_telefon.md`](telepites_telefon.md), „A legegyszerűbb út”. Elágazás 232.*

⭐ **2026-11-06: a koino saját tárba költözött** (`github.com/Biszt/koino`, a gépen a `koino` mappa). Ha a régi helyről (`koino_1.1`) futtattad, elég egyszer bemásolni az új sort: a régi helyről futó koinot leállítja, és az újjal indít; az adatod (`koino-adat`) marad. A régi `koino_1.1` mappa ezután törölhető. (Ha a régi sort másolod be, az is ide költözik; a régi sor letöltését — a `koino_1.1-uj` mappát — a telepítő maga eltakarítja.)

## Ha meghívót kaptál

A meghívód a lapján („✉️ Meghívóim”) két gombot lát a meghívód mellett: 📋 a telefonra (Termux), 💻 a Windowsra. A 💻 egy
ilyen sort másol (a `meghivo` parancs is kiírja mindkettőt):

```
powershell -NoProfile -ExecutionPolicy Bypass -Command "cd ~; Remove-Item -Recurse -Force koino-uj, koino.zip -ErrorAction Ignore; curl.exe -fL -o koino.zip https://github.com/Biszt/koino/archive/refs/heads/main.zip; if (Test-Path koino.zip) { Expand-Archive koino.zip koino-uj; Remove-Item koino.zip }; & { if (Test-Path koino-uj\koino-main\windows\telepit.ps1) { & .\koino-uj\koino-main\windows\telepit.ps1 @args } else { & .\koino\windows\telepit.ps1 @args } }" koino-meghivo:2:…
```

1. **Nyiss egy parancsablakot:** Start gomb, írd be, hogy `PowerShell` (vagy `cmd`), Enter. A sor mindkettőben ugyanúgy
   fut, a Windows Terminalban is.
2. **Illeszd be az egész sort** (jobb klikk vagy Ctrl+V), majd nyomj Entert.
3. Ha a gépen még nincs **Node.js**, a telepítő a `winget`-tel felteszi. A Windows ilyenkor engedélyt kér: válaszolj
   **Igen**-nel.
4. Amikor az őrjárat elindul, a Windows tűzfala megkérdezi, hogy a Node.js kommunikálhat-e. Nyomd meg az **Engedélyezés**
   gombot; a „Magánhálózatok” pipa elég.
5. Az ablak kiírja a lap címét: **Ctrl + kattintás** a címre, és a böngészőben megnyílik a lap, már a koinoban (a régi
   konzolablakban — Windows 10 — a cím nem kattintható, ott magától megnyílik). Az első megnyitáskor az adataidat kéri (nem kötelező). A következő
   cserénél a meghívód gépe magától tagnak hív meg; ehhez az ő gépén is futnia kell a koinonak.

**Az ablakot hagyd nyitva**, ebben fut a koino. Leállítás: Ctrl+C vagy az ablak bezárása.

⭐ **Ha a koino már fent van, ugyanez a sor FRISSÍTI** (2026-11-06, D123): letölti az újat a régi mellé, leállítja a futó régi
koinot, kicseréli, és az újjal indít. Az adatod marad. Frissíteni meghívó nélkül is lehet: ugyanez a sor a `koino-meghivo:…` rész
nélkül.

## Ezután

**Minden további indításhoz elég az asztalon a „koino” ikon** (a koino saját jele: három egymásba érő kör a zöldön). A telepítő
teszi oda. Ugyanazt indítja: a lapot és az
őrjáratot, egy ablakban.

A program parancsai ugyanazzal az adattal: `%USERPROFILE%\koino\windows\koino.cmd ter`, `… koino.cmd belep`, és
így tovább. Ez a Termux `koino <parancs>`-ának párja.

**⬇ Egy koino-verzió kártyáról is telepíthetsz** (D125): a kártya „🧬 Kód” fülén „⬇ Telepítés erre a készülékre…”. A lap előtte
megmutatja, ki tette fel, mi változik, és hogy a kód a kulcsaiddal fog futni. A régi program a `koino-regi`-ben marad, a fő menü
„🧬 A program ezen a készüléken…” ablakában visszaállhatsz rá; ha az új 30 mp alatt nem indul el, a régi magától visszakerül.

## Mit csinál a sor, lépésenként

- A `powershell` maga a parancs, a többi egy idézőjeles szöveg. Ezért fut a PowerShellben és a régi parancssorban is. A
  szövegben nincs olyan jel (`$`, `%`, `!`, belső idézőjel), amit az egyik vagy a másik héj a maga módján kibontana. A
  meghívó a záró idézőjel után jön, és a telepítő első argumentuma lesz.
- **A letöltés:** az otthoni mappádba (`C:\Users\<név>`) a GitHubról letölti a zip-et (~4,6 MB, a `curl.exe` a Windows része),
  és a meglévő program MELLÉ csomagolja ki, a `koino-uj` mappába (egy korábbi, félbemaradt letöltés maradékát előbb
  eltávolítja). Git nem kell. Ha a kicsomagolás sikerült, az ÚJ telepítő folytat; ha nem (például nincs hálózat), a meglévő.
- **A csere** (2026-11-06, D123): az új telepítő leállítja a régi mappából futó koinot (különben a mappa nem nevezhető át, és a
  régi kód futna tovább), a régit `koino-regi`-nek nevezi, az újat `koino`-ra, és onnan folytat. Egy git-tárat (ha a
  `koino`-ban `.git` mappa van) nem cserél le. Ha a csere nem sikerül (például egy parancsablak áll a régi
  mappában), kiírja, és a régi program indul.
- **A [`telepit.ps1`](../windows/telepit.ps1):** ha kell, hozza a Node-ot (`winget install OpenJS.NodeJS.LTS`).
  Megvizsgálja, hogy a Node tud-e Ed25519-et, mert a koino minden műveletet aláír. Az asztalra teszi a „koino” ikont (a
  [`koino.ico`](../windows/koino.ico)-val — ha a csomagból hiányzik, a PowerShellé marad), és
  átadja a meghívót az indítónak.
- **Az [`indit.ps1`](../windows/indit.ps1):** a meghívóval csatlakozik és belép, elindítja a felületet és (ha már van
  koino) az őrjáratot, ugyanabban az ablakban, és megnyitja a lapot — ⭐ a telepítő sor után nem (Csaba, 2026-12-06: *„az első
  telepítéskor még se nyissa meg a böngészőt automatikusan, hanem csak ha rákattintanak a linkre”*): ott csak kiírja, Ctrl +
  kattintásra nyílik (a Windows Terminal; a régi konzolablakban megnyitja). Ez a `termux/indit.sh` párja.

## Hol mi van

- **A program:** `%USERPROFILE%\koino`. Frissítés után az előző változat a `koino-regi` mappában marad, a következő
  frissítésig — ha valamit a program mappájában tartottál, ott megtalálod.
- **Az adat:** `%USERPROFILE%\koino-adat`, benne a kulcs, vagyis te magad. A naplók ugyanott vannak: `felulet.log`,
  `orjarat.log` és a `.hiba.log` párjaik.
- ⚠️ **Az adat szándékosan a program mappáján kívül van**, hogy a program törlése és újratelepítése ne vigye el a kulcsot.
  A kulcsot érdemes kimenteni: `koino.cmd mentes <fájl>`.

## Ha elakadsz

- **„'yes' is not recognized…”:** a telefonos (Termux) sort másoltad be. A 💻 gomb sorát kérd.
- **„A Node.js nincs a gépen, és most nem sikerült telepíteni”:** nincs `winget` (régebbi Windows 10). Telepítsd a Node.js
  LTS-t a https://nodejs.org oldalról, aztán másold be újra ugyanazt a sort.
- **„A felület nem indult el (fut már egy koino?)”:** egy korábbi ablak még fut (az asztali ikonról indítva; a telepítő sor
  a futó koinot magától leállítja). Elég a böngészőben a régi lap, vagy zárd be a régi ablakot.
- **„A program most nem frissült: a csere nem sikerült”:** egy program fogja a `koino` mappát (például egy parancsablak,
  ami abban a mappában áll). Zárd be, és másold be újra a sort.
- **Elalszik a gép:** alvás közben a koino sem fut. Amíg a meghívód gépe nem cserélt veled, maradjon ébren.
- **A szkripteket UTF-8 BOM-mal mentjük:** a Windows PowerShell 5.1 a BOM nélküli fájlt ANSI-ként olvasná, és a magyar
  idézőjel (`„`) ott idézőjelnek számítana, vagyis a szkript el sem indulna. A meghívó-próba őrzi.
