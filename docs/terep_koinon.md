# A koinon terepe (D130 ⑤b) — a lépések

*Készült: 2026-11-28. A [koinon átvizsgálásának](koinon_atvizsgalas.md) 14. szakasza szerint: **KO20 (A)** (melyik koinoban fusson a
terep) — egy új terep-koino `koinonPeldany=1`-gyel; **KO21 (A)** (mely készülékek, és meddig) — a laptop és a telefon, a telefon
mobilneten, egy hétig.*

> ⚠️ **Ezt a mérést Csaba futtatja.** A program kész (⑤a, `dd6d7da`); ez a lap azt mondja meg, mit kell begépelni, mit fogsz látni,
> és mi kell a hét végén. A laptopos rész (a 3–4. és a 6. lépés) egy próba-mappában le van futtatva (2026-11-28) — a kiírások onnan
> valók.

## Mit mérünk

Egy hétig nézzük, hogyan dolgozik a valódi hálón a koinon fenntartó köre (D130 ④): mikor van fent a két készülék, mennyit késik a
DHT (a lekapcsolt tartó meddig látszik még), és hogyan megy a pótlás. A műszerek (⑤a) helyben gyűjtenek, és nyers IP-cím nem kerül a
fájlokba. **Használd a két készüléket úgy, ahogy szoktad** — épp a valódi elérhetőséget mérjük. Csak arra figyelj, hogy amikor
bekapcsolod őket, a terep-koino is fusson.

## Miért így

- **Mindkét készüléken külön adat-mappa** (`koino-adat-terep`): a terep-koino így semmiben nem keveredik a meglévő koinoiddal (a kulcs,
  a társak, a hirdetőtábla és a naplók is külön vannak), és a végén egy mappa törlésével eltűnik. A laptopon a fejlesztési koino
  (7373, 7600) és az én tagságom (7375) érintetlen marad; a terep a 7377-es és a 7601-es portot kapja (2026-11-28-án szabadok).
- **A telefon külön tagként lép be** (meghívóval, a saját próba-azonosságával), nem a laptop párosított készülékeként. A kosarak száma
  az ismert tagokból jön (`floor(log2(tagok / r))`): egy taggal egyetlen kosár volna, és a ④ semmit nem csinálna. Két taggal és r = 1-gyel
  két kosár lesz, a látott cél 2 (KO17 (A): az r 1,25-szöröse, felfelé kerekítve). ⚠️ A telefon mögött is te állsz, ezért a meghívó
  „kijelentem” nyilatkozata itt csak formaság. Egy teszt koinoban ez rendben van (mint az én tagságom a fejlesztési koinoban), egy
  valódi koinoban nem volna.
- **A laptopon egy külön letöltött program** (`koino-terep`), nem a `C:\koino`. Abban a héten is dolgozhatok, és egy újraindítás a hét
  közepén már más kódot indítana. A letöltés és a telefon frissítése ugyanazt a GitHub-állapotot hozza, így a két készülék ugyanazt a
  programot futtatja.
- **A telefon mobilneten** (KO21 (A)): ugyanazon a wifin a két készülék a DHT-n egy IPv4-címnek látszana, és a számlálás egy tartónak
  venné őket.

## A laptopon

### 1. A program letöltése (egyszer)

Egy PowerShell-ablakban:

```powershell
git clone --depth 1 https://github.com/Biszt/koino.git $HOME\koino-terep
```

### 2. A beállítás — minden új PowerShell-ablakban ez az első sor

```powershell
$env:KOINO_ADAT = "$HOME\koino-adat-terep"; $env:KOINO_ORJARAT_PORT = '7377'; $env:KOINO_FELULET_PORT = '7601'; cd $HOME\koino-terep
```

Ettől kezdve abban az ablakban minden `node koino.js …` parancs a terep-koinoé.

### 3. A terep-koino születése és a műszerek

```powershell
node koino.js koino "Terep" koinonPeldany=1
node koino.js terep be
```

Amit látsz:
- egy új kulcs: ez a laptop próba-azonossága a terep-koinoban;
- „A koino létrejött: Terep (ZÁRT …)”, a szabályai között `koinonPeldany=1`;
- „✓ a terep műszerei BEKAPCSOLVA”.

A létrehozó a születéssel már tag (van horgonya), a `belep` nem kell. ⚠️ Minden parancs előtt kiírja, hogy „A CSERE-KULCSOD még a
gépen van”. Ennél a próba-azonosságnál ezzel nem kell foglalkozni.

### 4. A tartalom: 8 általános egyezmény

Üres kosarat a program nem pótol (④d1), ezért a koinonba tartalom kell. Ez a blokk írja:
- egy gondolatot;
- rá egy perces döntési időt (érték javaslat);
- 8 általános javaslatot, és mindegyiket megszavazza.

Egyben bemásolható:

```powershell
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$g = [regex]::Match(((node koino.js gondolat "A terep" "a terep próba-gondolata") -join "`n"), 'Létrejött: (\S+)').Groups[1].Value
node koino.js ertek $g 51 0 60 60
$j = foreach ($i in 1..8) { [regex]::Match(((node koino.js altalanos "Terep álláspont $i" $g) -join "`n"), 'beadva: (\S+)').Groups[1].Value }
foreach ($x in $j) { node koino.js szavaz $x tamogat }
```

**Két perc múlva:**

```powershell
node koino.js koinon
```

Amit látsz: „8 új tömör alak kiadva · 8 elfogadott általános egyezmény”, alatta nyolc sor („📜 tömör alak: 1 érvényes”). Ha 0-t ír,
még nem zárultak le: a döntési idő az utolsó szavazattól számít, egy perc múlva próbáld újra. Hogy egy általános egyezmény melyik
kosárba esik, az véletlen (fele-fele). Nyolccal kb. 1% az esély, hogy az egyik kosár üres marad.

### 5. A koino indítása — ez az ablak ettől kezdve foglalt

```powershell
.\windows\koino.cmd
```

Amit látsz:
- „✓ A felület fut: http://127.0.0.1:7601/?kulcs=…”, és megnyílik a terep-koino lapja;
- „✓ Az őrjárat fut (7377-es kapu, 1 percenként)”.

Leállítás: Ctrl+C, vagy az ablak bezárása.

### 6. A meghívó a telefonnak — egy második PowerShell-ablakban

Előbb a 2. lépés sora, aztán:

```powershell
node koino.js meghivo "Csaba telefonja" kijelentem
```

Amit látsz:
- „📱 Telefonon a Termuxba:” alatt egy hosszú sor. Ezt kell a telefonra vinni (pl. e-mailben magadnak); a végén a
  `koino-meghivo:2:…` maga a meghívó (egy hónapig érvényes, egyszer használható).
- „A címeid benne:” sorában a **7377**-es portnak kell állnia. Ha 7373 áll benne, és alatta „⚠️ Nem fut az őrjáratod”, akkor az
  5. lépés ablaka nem fut. Indítsd el, és kérj új meghívót (a régit: `node koino.js meghivo visszavon <azonosító>`, a lista:
  `node koino.js meghivok`).

## A telefonon (Termux)

### 7. A frissítés és a belépés — még ugyanazon a wifin, mint a laptop

A belépés ugyanazon a wifin a legbiztosabb: a meghívóban a laptop helyi címe is benne van. A mobilnetre a 9. lépésben váltunk.

Egy Termux-ablakban (új ablak: balról behúzva → NEW SESSION) előbb ezt:

```sh
export KOINO_ADAT=$HOME/koino-adat-terep KOINO_ORJARAT_PORT=7375 KOINO_FELULET_PORT=7501
```

utána **ugyanebbe az ablakba** a 6. lépés 📱 sorát (az egészet).

Amit csinál:
- a programot a GitHub legújabbjára frissíti (`~/koino`): ez a telefon frissítése, a tereppel együtt;
- **leállítja a telefonon futó koinot**, mert az a régi kódot futtatja (a hét végén `koino`-val újraindíthatod);
- a meghívóval csatlakozik a terep-koinohoz;
- elindítja a felületet (7501) és az őrjáratot (7375), és a lap megnyílik.

### 8. A műszerek a telefonon — egy másik Termux-ablakban

```sh
KOINO_ADAT=$HOME/koino-adat-terep koino terep be
```

Amit látsz: „✓ a terep műszerei BEKAPCSOLVA”. Az őrjárat fél percen belül írni kezd.

### 9. A tagság, aztán a wifi ki

A laptop őrjárata a következő cserénél magától meghívja a telefont. A laptop második ablakában:

```powershell
node koino.js meghivok
node koino.js koinon kosarak
```

Amit látsz, ha megvan:
- a meghívónál „felhasznált → Csaba telefonja”;
- „A KOSARAIM: … (a koinon 1. mélysége, 2 ismert tag, r = 1)”.

A kettéválás után a laptop a saját kosara mellett a másik felet is tartja, „örökölt” szerepben (KO18 (C)). Hogy a telefon melyik
kosárba esik, az véletlen.

**Ezután kapcsold ki a telefonon a wifit**: a hét ettől számít, és mobilneten megy. Otthon is maradjon kikapcsolva. Az első nap végén
érdemes a telefon beállításaiban megnézni, mennyi mobiladatot visz a Termux.

## A héten

- **A laptopon** újraindítás vagy az ablak bezárása után egy sor indítja újra:

  ```powershell
  $env:KOINO_ADAT = "$HOME\koino-adat-terep"; $env:KOINO_ORJARAT_PORT = '7377'; $env:KOINO_FELULET_PORT = '7601'; cd $HOME\koino-terep; .\windows\koino.cmd
  ```

- **A telefonon**, ha újraindult, vagy a Termux leállt:

  ```sh
  KOINO_ADAT=$HOME/koino-adat-terep KOINO_ORJARAT_PORT=7375 KOINO_FELULET_PORT=7501 koino
  ```

- ⚠️ **A telefonon a héten ne indítsd el a megszokott koinodat** (a sima `koino`-t). Amikor leállítod, az ébren tartást
  (termux-wake-lock) a terep-koinótól is elveszi, és alvás közben a telefon lelassítaná.
- **Bármikor megnézheted, gyűlik-e:**
  - a laptopon a 2. lépés sora után: `node koino.js terep`;
  - a telefonon: `KOINO_ADAT=$HOME/koino-adat-terep koino terep`.

  A „fent-szakaszok” és „a kosaraim számlálásai” számának nőnie kell; a számlálás az őrjárat 20 percenkénti címjegyzék-körében jön.

## A hét végén

### 10. A kivitel

A laptopon (a 2. lépés sora után):

```powershell
node koino.js terep kivisz $HOME\terep-laptop.json
```

A telefonon:

```sh
KOINO_ADAT=$HOME/koino-adat-terep koino terep kivisz $HOME/terep-telefon.json
```

A telefon fájlját át kell hozni a laptopra. A Termuxból a Letöltések mappán át a legegyszerűbb:
1. `termux-setup-storage` (csak egyszer kell — az Android engedélyt kér);
2. `cp ~/terep-telefon.json ~/storage/downloads/`;
3. onnan USB-kábellel, vagy e-mailben magadnak.

A fájlban nyers IP-cím nincs, csak lenyomat.

### 11. Az elemzés (⑤c)

A két fájlt tedd a laptopon a saját mappádba (`$HOME`), és szólj Claude-nak. Az elemzés:

```powershell
node meres\terepElemzes.js $HOME\terep-laptop.json $HOME\terep-telefon.json
```

Ebből lesz egy új mérés a `meres/eredmenyek.md`-ben. Benne:
- a KO17 (A) ráhagyása (marad-e 1,25);
- a 97–99. mérés újra, a valódi elérhetőségi profillal;
- a közvetlen kopogás aránya és a kopogtató út terhe.

Ha kell, ebből új KO-kérdés lesz.

### 12. A leállítás

Ctrl+C mindkét készüléken. A telefonon a megszokott koinod újra: `koino`. A terep mappáit (laptop: `koino-terep`,
`koino-adat-terep`; telefon: `~/koino-adat-terep`) az elemzés után együtt döntjük el, hogy törölhetők-e.
