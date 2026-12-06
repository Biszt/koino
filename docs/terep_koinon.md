# A koinon terepe (D130 ⑤b) — a lépések

*Készült: 2026-11-28. A [koinon átvizsgálásának](koinon_atvizsgalas.md) 14. szakasza szerint: **KO20 (A)** (melyik koinoban fusson a
terep) — egy új koino `koinonPeldany=1`-gyel; **KO21 (A)** (mely készülékek, és meddig) — a laptop és a telefon, a telefon mobilneten,
egy hétig.*

*Átírva ugyanaznap. Csaba: „a fejlesztési, koinot, nem tudjuk mutáltatni?” → „Igen, így”. Az új koino a **fejlesztési koino
gyermeke**, és **a menükből** születik. Az első változat egy külön adat-mappás, parancssoros út volt (a git-történetben megvan,
`c695ccc`).*

> ⚠️ **Ezt a mérést Csaba futtatja.** A program kész (⑤a, `dd6d7da`). Ez a lap azt mondja meg, mit kell begépelni vagy kattintani,
> mit fogsz látni, és mi kell a hét végén. A teljes út egy próba-mappában le van futtatva (2026-11-28, három álkészülékkel, DHT
> nélkül), a kiírások onnan valók. ⛔ A próba-futás egy hibát talált, és az javítva van (lásd a „Miért így” végén).

## Mit mérünk

Egy hétig nézzük, hogyan dolgozik a valódi hálón a koinon fenntartó köre (D130 ④): mikor van fent a két készülék, mennyit késik a
DHT (a lekapcsolt tartó meddig látszik még), és hogyan megy a pótlás. A műszerek (⑤a) helyben gyűjtenek, és nyers IP-cím nem kerül a
fájlokba. **Használd a két készüléket úgy, ahogy szoktad** — épp a valódi elérhetőséget mérjük. Csak arra figyelj, hogy amikor
bekapcsolod őket, a koino is fusson.

> ⛔ **2026-11-29, a terep indulásakor: a telefonon nincs mobilnet** — a két készülék a közös otthoni wifin fut (KO21 módosítva). Csaba:
> *„el kell fogadnunk, hogy nem tudjuk teljes körüen letesztelni a valóságban, mivel p2p, és sok készülék kéne hozzá. szóval inkább
> haladjunk, és majd ki lessz mondva, hogy élesbe nem tudtunk mindent letesztelni.”* **Kimondva, mit mér így a terep:**
> - **teljesen:** a valódi elérhetőséget (mikor van fent a laptop és a telefon, napszak szerint) és a pótlást a valódi DHT-n;
> - **részben:** a DHT késését és a közvetlen kopogást — otthon a két készülék kifelé egy nyilvános címnek látszik, és helyben is
>   megtalálja egymást; tisztán csak abból az időből, amikor a telefon más hálózaton van (a műszer a külső cím váltását jegyzi);
> - **élesben nem:** a koinon sok tartóval, több hálózaton, NAT mögötti tartókkal — azt a modellek (95–99. mérés) és a próbák mérik.
>
> A 8. lépés „wifi ki” része ezért elmarad. A terep 2026-11-29 ~01:36-kor indult (a műszerek a laptopon, a telefonon és Claude
> tagságában is be vannak kapcsolva).

## Miért így

- **A fejlesztési koino mutációja egy gyermek.** A meglévő koinok a ③f (a példányszám a születésben, 11-26) előtt születtek, a
  koinon őrzőinek száma bennük 20. Két-három taggal ez egyetlen kosár, és a ④ semmit nem csinálna. Egy koino szabályai a születéséből
  jönnek, és utólag nem változnak. A mutáció ezért a **koino-verzió**: a gyermek a szülőre épül, de a saját szabályaival. A „🧬 Új
  koino-verzió (gyermek)…” űrlapján ott van „A koinon őrzői darabonként” mező (20 → 1) és a döntési idő is. A futó őrjárat a
  gyermeket újraindítás nélkül felveszi, és a koinont, a műszereket is viszi benne.
- **A laptopon semmi új nem indul.** A fejlesztési koino (7373, 7600) és az én tagságom (7375) viszi a gyermeket is. Csak egyszer
  újra kell indítani a három folyamatot, mert november 23-i kódot futtatnak (az 1. lépés).
- **A tagok:**
  - te, a fejlesztési azonosságoddal: a létrehozó;
  - én: bekapcsolódom, mert a születésekor a szülőben tag vagyok;
  - a telefon: meghívóval, a saját (fő) azonosságával, harmadik tagként.

  Két-három taggal és 1 őrzővel két kosár lesz, a látott cél 2 (KO17 (A): az r 1,25-szöröse, felfelé kerekítve). ⚠️ A telefon mögött
  is te állsz, ezért a meghívó nyilatkozata itt csak formaság. Egy teszt koinoban ez rendben van, egy valódiban nem volna.
- **A telefon a héten a terep-koinót futtatja** (`KOINO_AZONOSITO=terep koino`). A november 17-i kis koinod addig pihen. Így egyetlen
  indító fut a telefonon, és az ébren tartás nem veszhet el.
- **A telefon mobilneten** (KO21 (A)): ugyanazon a wifin a két készülék a DHT-n egy IPv4-címnek látszana, és a számlálás egy tartónak
  venné őket.
- **A program a héten:** a laptop a `C:\koino`-ból fut. A héten nem nyúlok a programhoz, csak a leírásokhoz, így egy újraindítás is
  ugyanazt a kódot indítja, amit a telefon a GitHubról hoz.
- **Ami nem menü:**
  - általános javaslatot a felületen ma nem lehet tenni, csak szerkesztésit. A 8 általános javaslatot ezért én írom meg és szavazom
    meg, parancssorból;
  - a műszerek kapcsolója (`terep be`) és a kivitel (`terep kivisz`) is parancs.
- ⛔ **A próba-futás lelete, javítva:** a tömör alak (`KoinonOsszegzes`) kiadója a saját csomagját a program alap-küszöbeivel
  ellenőrizte (1 mp – 7 nap), nem a koino születésében megadottakkal. Ezért egy koino, amelynek a születése más döntési időt adott,
  soha nem adott ki tömör alakot („egy rész: üres naplóhoz nem alapérték”). A tartó oldal jól csinálta, a kiadó és a `koinon` parancs
  számlálása nem. Most mind a négy hely egy forrásból kapja (`koinonEllenorzesKuszobei`). Próba: `parancssorProba.js`, két rontással.
  Az első változatban ez azért nem jött elő, mert ott érték javaslattal állítottuk be a döntési időt.

## A laptopon

### 1. A három folyamat újraindítása (egyszer — a mai kóddal)

A három folyamat (a te őrjáratod a 7373-on, a felületed a 7600-on, az én őrjáratom a 7375-ön) november 23-án indult. A ③f, a ④ és
a ⑤a előtt volt, tehát nem ismerik az őrzők számát, a fenntartó kört és a műszereket.

Leállítás: Ctrl+C az ablakaikban. Ha nem tudod, hol futnak, ez a sor pontosan ezt a hármat állítja le:

```powershell
Get-CimInstance Win32_Process -Filter "name='node.exe'" | Where-Object { $_.CommandLine -match 'orjarat 1 (7373|7375)$|felulet 7600$' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
```

Utána három PowerShell-ablak, mindegyikben egy sor:

```powershell
$env:KOINO_ADAT = "$HOME\koino-adat-kezikonyv-proba"; cd C:\koino; node koino.js orjarat 1 7373
```

```powershell
$env:KOINO_ADAT = "$HOME\koino-adat-kezikonyv-proba"; cd C:\koino; node koino.js felulet 7600
```

```powershell
$env:KOINO_ADAT = "$HOME\koino-adat-claude"; cd C:\koino; node koino.js orjarat 1 7375
```

A második kiírja a lap címét (`http://127.0.0.1:7600/?kulcs=…`). Azt nyisd meg, minden induláskor új jelszóval jön. A harmadik az én
tagságom őrjárata. A héten ennek is futnia kell, mert én vagyok a második tag.

### 2. A gyermek születése — a menüből

A 7600-as lapon a fő menüben (☰) a **„🧬 Új koino-verzió (gyermek)…”** pont. Az űrlapon:
- **A gyermek neve:** `Terep`;
- **Leírás:** nem kötelező (pl. „a koinon terepe — D130 ⑤b”);
- **Tudatpont a kártyára:** maradhat, ami áll benne;
- **nyílt:** le van tiltva, mert a szülő zárt (a D131 óta minden koino zárt — a jelölő a terep után eltűnik);
- **A szabályai:**
  - „A koinon őrzői darabonként”: **1** (20 helyett);
  - „Legrövidebb döntési idő (mp)”: **60**;
  - „Leghosszabb döntési idő (mp)”: **60**;
  - a többi marad.

Aztán „Létrehozom…”, majd „Igen, létrehozom”.

Amit látsz:
- a lapon: „✅ Megszületett: **Terep** (…)”;
- az őrjárat ablakában egy percen belül: „a családból új koino: … („Terep”) — mostantól ez az őrjárat cseréli”.

### 3. Szólj nekem — bekapcsolódom, és megírom a tartalmat

Én ezt csinálom (a saját tagságommal, parancssorból):
- **bekapcsolódom** a Terepbe. Ehhez az én őrjáratomnak előbb meg kell kapnia a Terep kártyáját a szülő cseréjével, ez egy-két perc;
- **a tartalom:** egy gondolat, rá 8 általános javaslat, és mindegyiket megszavazom. Üres kosarat a program nem pótol (④d1), ezért
  kell tartalom. Hogy egy általános egyezmény melyik kosárba esik, az véletlen. Nyolccal kb. 1% az esély, hogy az egyik kosár üres
  marad.

Az utolsó szavazat után egy perccel a 8 javaslat lezárul, és az én őrjáratom magától kiadja a tömör alakjukat. A kosaraik tartói (a
laptop és a telefon is) a cserével megkapják. A próba-futásban ezt írta: „8 új tömör alak kiadva · 8 elfogadott általános egyezmény”.

### 4. A meghívó a telefonnak — a menüből

A 7600-as lapon:
1. ☰ → **„🌐 A tér — a koinoim”** → a Terep kártyáján a **„Belépek”** gomb (a lap a Terepbe vált);
2. ☰ → **„✉️ Meghívóim”** → új meghívó: a meghívott neve `Csaba telefonja`, és a nyilatkozat;
3. a 📋 gomb kimásolja a sort. Ezt kell a telefonra vinni, pl. e-mailben magadnak. A meghívó egy hónapig érvényes, egyszer
   használható.

⚠️ A meghívó a futó őrjárat portját viszi (7373). Ezért csak az 1. lépés után adj meghívót.

## A telefonon (Termux) — még ugyanazon a wifin, mint a laptop

A belépés ugyanazon a wifin a legbiztosabb: a meghívóban a laptop helyi címe is benne van. A mobilnetre a 8. lépésben váltunk.

### 5. A frissítés

A Termuxba ez az egy sor (ugyanaz, mint a [telepítési leírásban](telepites_telefon.md)):

```sh
yes | pkg upgrade && pkg install -y nodejs git procps && { if [ -d ~/koino ]; then git -C ~/koino fetch --depth 1 origin main && git -C ~/koino reset --hard FETCH_HEAD || echo ⚠ a program most nem frissült — a meglévő indul; else git clone --depth 1 https://github.com/Biszt/koino.git ~/koino; fi; } && sh ~/koino/termux/telepit.sh
```

Ez:
- a programot a GitHub legújabbjára frissíti. Ez a telefon frissítése, a tereppel együtt;
- leállítja a telefonon futó régi koinót;
- a megszokott koinódat indítja, és megnyitja a lapját.

⭐ *Ha a meghívó 📱 sorát futtatod (2026-11-29 így történt):* az is ugyanígy frissít és indít, de a végén ezt írja: „Nem sikerült: A
„sajat” becenév már egy másik koinoé … ⚠ A meghívót most nem sikerült elfogadni — a lapon is beilleszthető”. Ez rendben van: a
telefon megszokott koinója a „sajat”, a meghívót a 6. lépés fogadja el a lapon, a `terep` becenévvel.

### 6. A belépés — a menüből

A telefon lapján:
1. ☰ → **„🌐 A tér — a koinoim”** → **„🔗 Csatlakozás egy koinohoz…”**;
2. beilleszted a meghívót (a teljes sor is jó, a lap kiveszi belőle);
3. becenévnek: `terep`;
4. „Csatlakozom”.

Amit látsz: a lap a Terepbe lép, és kiírja, hogy ennek a koinónak még nem fut őrjárata (egy paranccsal). ⚠️ Azt a parancsot ne
futtasd, helyette jön a 7. lépés.

### 7. A terep-koino indítása

A Termuxban Ctrl+C (ez leállítja a megszokott koinót), aztán:

```sh
KOINO_AZONOSITO=terep koino
```

Amit látsz, egy-két percen belül:
- a telefonon: „✅ bent vagyok a koinoban — a meghívóm befogadott (tag lettem)”;
- a laptop őrjárat-ablakában: „[…] meghívtam: Csaba telefonja (…) — a meghívómmal lépett be”.

### 8. A műszerek, aztán a wifi ki

**A telefonon**, egy másik Termux-ablakban (balról behúzva → NEW SESSION):

```sh
KOINO_AZONOSITO=terep koino terep be
```

**A laptopon**, egy új PowerShell-ablakban. Az első sor kikeresi a Terep teljes nevét, a második bekapcsolja:

```powershell
$env:KOINO_ADAT = "$HOME\koino-adat-kezikonyv-proba"; cd C:\koino; $env:KOINO_AZONOSITO = [regex]::Match(((node koino.js ter) -join "`n"), 'Terep.*?\[([A-Za-z0-9_-]{43})\]').Groups[1].Value; $env:KOINO_AZONOSITO
```

```powershell
node koino.js terep be
```

Amit látsz: mindkét helyen „✓ a terep műszerei BEKAPCSOLVA”. Ha az első sor üreset ír, a `node koino.js ter` listájában keresd meg a
Terep sorát, és a szögletes zárójelben álló nevet tedd be kézzel: `$env:KOINO_AZONOSITO = '<a név>'`.

Ugyanebben a laptop-ablakban nézd meg a kosarakat:

```powershell
node koino.js koinon kosarak
```

Amit látsz: „A KOSARAIM: … (a koinon 1. mélysége, 2 ismert tag, r = 1)”. ⚠️ Három tag mellett is 2-t ír (a próba-futás lelete, lent).
A mélység ettől ugyanaz: 2 és 3 tag is 1. mélység, két kosár. Hogy a telefon melyik kosárba esik, az véletlen.

**Ezután kapcsold ki a telefonon a wifit**: a hét ettől számít, és mobilneten megy. Otthon is maradjon kikapcsolva. Az első nap végén
érdemes a telefon beállításaiban megnézni, mennyi mobiladatot visz a Termux.

## A héten

- **A laptopon a három folyamat 2026-11-29 01:50 óta egy RÖGZÍTETT MÁSOLATBÓL fut** (`C:\Users\Csabika\koino-terep`, a `dc51a00`
  állapot, LF sorvéggel — ugyanaz a program, mint a telefoné: `TkVMvuGxFh2d…`), hogy a `C:\koino`-ban a héten fejleszthessünk.
  Újraindítás után ezért ez a három sor (a három ablak — az 1. lépés sorai, a `cd` más):

  ```powershell
  $env:KOINO_ADAT = "$HOME\koino-adat-kezikonyv-proba"; cd $HOME\koino-terep; node koino.js orjarat 1 7373
  ```

  ```powershell
  $env:KOINO_ADAT = "$HOME\koino-adat-kezikonyv-proba"; cd $HOME\koino-terep; node koino.js felulet 7600
  ```

  ```powershell
  $env:KOINO_ADAT = "$HOME\koino-adat-claude"; cd $HOME\koino-terep; node koino.js orjarat 1 7375
  ```

  ⛔ *A másolat lelete:* egy friss windowsos `git clone` (a Windows alapbeállítása, `core.autocrlf=true`) a `windows/koino.cmd`-t CRLF
  sorvéggel írta ki, és a program neve más lett (`wwy88-1X8KZI…`) — a kód-csomag a sorvéget csak a szöveges típusoknál egyenlíti ki
  (`kodCsomag.js` `SZOVEGES`), a `.cmd` nincs köztük. A másolat ezért `core.autocrlf=false`-szal, LF sorvéggel van kiírva. ✅ Javítva a
  `C:\koino`-ban (2026-11-29: a `.cmd` és a `.bat` a szövegesek közé, próbával) — a terep rögzített másolatát nem érinti.
- **A telefonon**, ha újraindult, vagy a Termux leállt:

  ```sh
  KOINO_AZONOSITO=terep koino
  ```

- ⚠️ **A telefonon a héten ne indítsd el a megszokott koinódat** (a sima `koino`-t). Amikor leállítod, az ébren tartást
  (termux-wake-lock) a terep-koinótól is elveszi, és alvás közben a telefon lelassítaná.
- **Bármikor megnézheted, gyűlik-e:**
  - a laptopon a 8. lépés első sora után: `node koino.js terep`;
  - a telefonon: `KOINO_AZONOSITO=terep koino terep`.

  A „fent-szakaszok” és „a kosaraim számlálásai” számának nőnie kell. A számlálás az őrjárat 20 percenkénti címjegyzék-körében jön.
- ⛔ **A laptop SZÜNETE (a ⑤c-ben számolni vele):** a Windows Update **2026-12-01 04:44-kor újraindította a laptopot**
  (`MoUsoCoreWorker` — a rendszernapló 1074-es eseménye), és a három folyamat leállt. **2026-12-02 21:21-kor** indultak újra (Csaba:
  „Igen, indítsd” — a fenti három sor, a Terminal panelen), vagyis a laptop oldala kb. **40,5 órán át nem futott**. Hogy a telefon közben
  végig futott-e, azt a ⑤c a telefon fent-naplójából mondja meg (nem néztem meg); a laptop fent-szakaszai és számlálásai ebben a
  szakaszban hiányoznak. Az újraindulás után a két őrjárat azonnal cserélt egymással és a család egy társával (a közös wifin a
  192.168.1.144:7373-on és kívülről a 31.46.251.189-en), „0 új esemény”: a hiányt a csere nem mutatja, csak a fent-napló. ⏭️ A
  ⑤c-ben: a szünetet külön szakaszként kezelni, ne a laptop elérhetőségének átlagába.
- ⛔ **A laptop MÁSODIK SZÜNETE:** a három folyamat **2026-12-04 06:19 körül leállt** (a két adat-mappa utolsó írása; a laptop nem
  indult újra — a rendszer 12-01 04:44 óta fut —, a Terminal panel fülei eltűntek: valószínűleg az app újraindulása vitte el őket).
  **2026-12-04 23:07-kor** indultak újra (Csaba kért egy futó koinót, hogy megmutassa egy barátjának) — a fenti három sor, de most
  **külön, kis méretre tett PowerShell-ablakokban** („koino terep – …” címmel), hogy az app újraindulása ne állítsa le őket. A
  kiesés kb. **16,8 óra**; a ⑤c-ben ezt is külön szakaszként.
- ⛔ **A laptop HARMADIK SZÜNETE:** a három folyamat **2026-12-05 12:58:06-kor** leállt (a két adat-mappa utolsó írása), és a Claude
  app **12:58:31-kor** indult újra — a laptop nem (a rendszer 12-01 04:44 óta fut). ⭐ Mérve: a Claude app a gyerek-folyamatait egy
  közös munka-csoportban (Windows „job object”) futtatja, és a `Start-Process`-szel nyitott külön ablak is ebbe tartozott — az app
  újraindulása így a „koino terep – …” ablakokat is bezárta (a második szünet oka is ez lehetett). **2026-12-05 18:51-kor** indultak
  újra (a fenti három sor, kis méretre tett ablakokban), most a Windows WMI-szolgáltatásán át (`Win32_Process.Create` — a szülőjük a
  `WmiPrvSE`, és mérve NINCSENEK az app munka-csoportjában), így az app újraindulása nem állítja le őket. A kiesés kb. **5,9 óra**;
  a ⑤c-ben ezt is külön szakaszként. ⭐ Ha kézzel kell újraindítani: a fenti három sor egy **saját** PowerShell-ablakban (a Start
  menüből nyitva) — az sem az app gyereke.

## A hét végén

### 9. A kivitel

A laptopon (a 8. lépés első sora után):

```powershell
node koino.js terep kivisz $HOME\terep-laptop.json
```

A telefonon:

```sh
KOINO_AZONOSITO=terep koino terep kivisz $HOME/terep-telefon.json
```

A telefon fájlját át kell hozni a laptopra. A Termuxból a Letöltések mappán át a legegyszerűbb:
1. `termux-setup-storage` (csak egyszer kell — az Android engedélyt kér);
2. `cp ~/terep-telefon.json ~/storage/downloads/`;
3. onnan USB-kábellel, vagy e-mailben magadnak.

A fájlban nyers IP-cím nincs, csak lenyomat.

⭐ *2026-11-29: az én tagságomban (a laptopon, 7375) is be vannak kapcsolva a műszerek* — a Terep születése után az első pótlás az én
kosaramé volt (1:0: 1 tartó látszott, a laptopod lett a segítője), és a pótlás naplóját a pótló írja. A harmadik fájlt
(`$HOME\terep-claude.json`) én viszem ki, és az elemzés mindhármat kapja.

### 10. Az elemzés (⑤c)

A két fájlt tedd a laptopon a saját mappádba (`$HOME`), és szólj Claude-nak. Az elemzés:

```powershell
node meres\terepElemzes.js $HOME\terep-laptop.json $HOME\terep-telefon.json
```

Ebből lesz egy új mérés a `meres/eredmenyek.md`-ben. Benne:
- a KO17 (A) ráhagyása (marad-e 1,25);
- a 97–99. mérés újra, a valódi elérhetőségi profillal;
- a közvetlen kopogás aránya és a kopogtató út terhe.

Ha kell, ebből új KO-kérdés lesz.

### 11. A leállítás

A műszerek kikapcsolása: a laptopon (a 8. lépés első sora után) `node koino.js terep ki`, a telefonon
`KOINO_AZONOSITO=terep koino terep ki`. A telefonon Ctrl+C, aztán a megszokott koinód újra: `koino`. A Terep a fejlesztési koino
családjában marad; hogy kell-e még, az elemzés után együtt döntjük el.

## ✅ A lezárás (2026-12-06)

Csaba: *„Lezárjuk most”*. A kivitel: `$HOME	erep-laptop.json` (7 fent-szakasz, 704 számlálás, 129 pótlás-esemény),
`$HOME	erep-claude.json` (7 / 698 / 128) — a rögzített másolatból, 15:41-kor —, és a telefonról `$HOME	erep-telefon.json` (21 / 628 /
115, 15:36-kor). ⛔ *A telefonon a Letöltések nézet nem mutatta a Termuxból `cp`-vel másolt fájlt* (a nézet csak a nyilvántartott
letöltéseket listázza) — a fájlt Csaba így is áthozta. A laptopon a műszerek kikapcsolva (`terep ki` mindkét tagságban), a három
folyamat leállítva. ⏭️ A telefonon (Csabáé): `KOINO_AZONOSITO=terep koino terep ki`, a terep-ablakban Ctrl+C, aztán a megszokott
koinó: `koino`. ⚠️ A telefon terep-őrjárata **12-03 22:04 óta nem futott** (a fent-napló és a számlálások ott érnek véget) — az oka
nyitott. Az elemzés: **a 100. mérés** (`meres/eredmenyek.md`) és a `koinon_atvizsgalas.md` 15. szakasza (benne a KO22).

## A próba-futás (2026-11-28)

Egy próba-mappában, három álkészülékkel (a laptop, az én tagságom és a telefon; mindegyik külön adat-mappával és porttal, DHT nélkül,
a valódi folyamatokhoz nem nyúlva). A menü lépéseit a lap kapu-útvonalain (amiket a menü hív):
- a „🧬 Új koino-verzió” űrlap kiindulása a szülő szabályait adja, benne „A koinon őrzői darabonként” = 20. A születés 1-gyel és
  60/60 mp-cel ment, és a futó őrjárat felvette;
- a bekapcsolódásom rendben („a szülő vágáskori tagja”);
- a térben a Terepre váltva a „Meghívóim” a Terep meghívóját adta ki, a futó őrjárat portjával;
- a telefon a lapján a meghívóval és a `terep` becenévvel csatlakozott. A lap kimondta, hogy az őrjárata még nem fut. Az elindított
  őrjárat egy percen belül tag lett („a család közös koinoi is: …”);
- a 8 általános egyezmény lezárult. ⛔ A tömör alak nem jött ki (a fenti hiba). A javítás után „8 új tömör alak kiadva”, és a
  laptop és a telefon is ellenőrizte a kosara 6 tömör alakját;
- a műszerek mindkét álkészüléken gyűjtöttek, a kivitel és az elemzés rendben.

⏸️ **Lelet, nyitva (a ⑤c-hez):** a bekapcsolódó tag a többi készüléken az ÁTMENETI tárba kerül (a horgonya csak kísérőként jön), a
koinon mélységének tagszáma viszont csak a fő tárat számolja. Ezért a laptop és a telefon nem számol engem, én pedig nem számolom a
telefont: mindenki 2 tagot lát a 3-ból. Ez alulbecslés, a ③c szerint a biztonságos irány (sekélyebb mélység, nagyobb kosár). A
terepen a mélységet nem változtatja (2 és 3 tag is 1. mélység). Egy nagy koinoban viszont a bekapcsolódással született gyermekek
tagszámát erősen alábecsülhetné — ezt a ⑤c-ben megnézzük.
