# windows/indit.ps1

# Felelősség: A KOINO EGY PARANCCSAL WINDOWSON — a `termux/indit.sh` párja (2026-11-04, elágazás 232): a két folyamat (az őrjárat és
# a felület) indítása, a lap megnyitása a böngészőben, és a leállítás egy Ctrl+C-vel vagy az ablak bezárásával. Az első indításkor a
# `telepit.ps1` hívja, utána az asztali „koino” ikon (és a `koino.cmd`).
#
# ⭐ A program szerkezete nem változik (CS5 (A): két külön folyamat, a felület nem indít őrjáratot) — ez csak a windowsos indítás
# kényelme.
#
# ⭐ HA MÉG NINCS KOINO: csak a felület indul; a lapon csatlakozol egy koinohoz („🔗 Csatlakozás egy koinohoz…”), és amint a becenév
# a koino nevére mutat, az őrjárat magától elindul. ⚠️ Előbb nem: a jegyzetlen becenévvel az őrjárat egy üres, régi alakú koinot
# nyitna (a ⑦ terepi próba 2. lelete).
#
# ⭐ ARGUMENTUMMAL a program parancsa fut, ugyanazzal az adat-mappával: `koino.cmd belep`, `koino.cmd ter`.
# ⭐⭐ D122: ha az első argumentum egy MEGHÍVÓ (`koino-meghivo:2:…` — a windowsos telepítő sor vége), előbb elfogadja (csatlakozás, a
# meghívó készüléke társnak, belépés), aztán indul: a lap már a koinoban nyílik, és a következő csere után tag vagy.
#
# ⭐ A két folyamat UGYANABBAN a konzolban fut (`-NoNewWindow`): a Ctrl+C és az ablak bezárása őket is leállítja — egy rejtett
# ablakban indított folyamat bezáráskor tovább futna, és a következő indítás foglalt portot találna.
#
# Beállítható (környezet): KOINO_ADAT (alapból %USERPROFILE%\koino-adat — a program mappáján KÍVÜL, hogy a program újratelepítése
# ne vigye el a kulcsot), KOINO_AZONOSITO (a becenév, alapból sajat), KOINO_ORJARAT_PORT (7373), KOINO_FELULET_PORT (7499),
# KOINO_KOR (az őrjárat köre percben, 5 — a felület is ezt indítja), KOINO_BONGESZO (üres: a lap magától megnyílik; `kattintasra`: csak kiírja, ha a cím
# kattintható — a telepítő sor után; `nem`: soha — a próbáknak).
# ⚠️ UTF-8 BOM-mal mentve: a Windows PowerShell 5.1 a BOM nélküli szkriptet ANSI-ként olvasná (a magyar betűk elromlanának) — a
# meghívó-próba őrzi.

# Ha a kimenet át van irányítva (fájlba, csőbe), UTF-8 legyen — különben a PowerShell a konzol kódlapján írná, és a magyar betűk
# elromlanának (mérve: „fel�let”). A konzolban nem változtatunk semmin (ott a betűk úgyis jók).
if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }

$KONYVTAR = Split-Path -Parent $PSScriptRoot
$PROGRAM = Join-Path $KONYVTAR 'koino.js'
if (-not $env:KOINO_ADAT) { $env:KOINO_ADAT = Join-Path $HOME 'koino-adat' }
$BECENEV = 'sajat'; if ($env:KOINO_AZONOSITO) { $BECENEV = $env:KOINO_AZONOSITO }
$ORJARAT_PORT = '7373'; if ($env:KOINO_ORJARAT_PORT) { $ORJARAT_PORT = $env:KOINO_ORJARAT_PORT }
$FELULET_PORT = '7499'; if ($env:KOINO_FELULET_PORT) { $FELULET_PORT = $env:KOINO_FELULET_PORT }
$KOR = '5'; if ($env:KOINO_KOR) { $KOR = $env:KOINO_KOR }

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host '⚠ A Node.js nincs a gépen. Telepítsd a https://nodejs.org oldalról (az LTS-t), vagy másold be újra a meghívó windowsos sorát.'
  exit 1
}
$NODE = $node.Source

# ===== ⭐ D122: A MEGHÍVÓ (az első argumentum) =====
$ervek = @($args)
$meghivo = $null
if ($ervek.Count -gt 0 -and ([string]$ervek[0]) -like '*koino-meghivo:*') {
  $meghivo = [string]$ervek[0]
  $ervek = @($ervek | Select-Object -Skip 1)
}
# ⭐⭐ D128 (④b — KF1 (A)): a PÁROSÍTÓ KÓD (koino-parosit.1.… — a kezelő készülék adja): ez a készülék a kezelőtől kapja a tanúsítványát.
$parosito = $null
if ($ervek.Count -gt 0 -and ([string]$ervek[0]) -like 'koino-parosit.1.*') {
  $parosito = [string]$ervek[0]
  $ervek = @($ervek | Select-Object -Skip 1)
}

# ===== ARGUMENTUMMAL: a program parancsa =====
if ($ervek.Count -gt 0) {
  & $NODE $PROGRAM @ervek
  exit $LASTEXITCODE
}

New-Item -ItemType Directory -Force -Path $env:KOINO_ADAT | Out-Null
if ($parosito) {
  # ⭐ HA MÁR VAN AZONOSSÁG (Csaba, 2026-12-06 — a `termux/indit.sh` párja; a kérdésre: „Kérdezzen rá”): a program egy meglévő
  # azonosságot (`kulcs.json`) csak kimondva ír felül. Igennél a régi adat-mappát FÉLRETESSZÜK (átnevezve, nem törölve), és üres
  # mappával párosítunk; nemnél semmihez nem nyúlunk, és kilépünk. Ha nincs, aki feleljen (-NonInteractive), az „nem”.
  if (Test-Path -LiteralPath (Join-Path $env:KOINO_ADAT 'kulcs.json')) {
    Write-Host ('· Ezen a készüléken már van egy korábbi koino-azonosság (' + $env:KOINO_ADAT + ').')
    Write-Host '  A párosításhoz félre kell tenni: a mappát átnevezem, nem törlöm — a régi koinoidban ez a készülék nem fut tovább.'
    $valasz = ''
    try { $valasz = Read-Host '  Félreteszem? (i/n)' } catch { $valasz = '' }
    if (@('i', 'igen') -contains ([string]$valasz).Trim().ToLower()) {
      $regiAdat = $env:KOINO_ADAT + '-regi-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
      try {
        Rename-Item -LiteralPath $env:KOINO_ADAT -NewName (Split-Path -Leaf $regiAdat) -ErrorAction Stop
      } catch {
        Write-Host ('⚠ A mappát nem sikerült átnevezni (' + $_.Exception.Message + ') — semmihez nem nyúltam.')
        exit 1
      }
      New-Item -ItemType Directory -Force -Path $env:KOINO_ADAT | Out-Null
      Write-Host ('✓ Félretéve: ' + $regiAdat)
    } else {
      Write-Host ''
      Write-Host '· Rendben, a régi azonosságod a helyén maradt — a párosítás elmaradt. (Indítás a régivel: az asztali ikon)'
      exit 0
    }
  }
  Write-Host '· A párosítás: ez a készülék a kezelő készülékedtől kapja a tanúsítványát…'
  & $NODE $PROGRAM keszulek csatlakoz $parosito
  # ⛔ Ha nem sikerül, NEM indulunk tovább: az indulás egy új azonosságot szülne.
  if ($LASTEXITCODE -ne 0) {
    Write-Host '⚠ A párosítás most nem sikerült — a kezelő készülékeden kérj új kódot (📱 Készülékeim → Új készülék), és futtasd újra a sort.'
    exit 1
  }
}
if ($meghivo) {
  Write-Host '· A meghívó: csatlakozás és belépés…'
  & $NODE $PROGRAM csatlakoz $meghivo
  if ($LASTEXITCODE -ne 0) {
    Write-Host '⚠ A meghívót most nem sikerült elfogadni — a lapon is beillesztheted („🔗 Csatlakozás egy koinohoz…”).'
  }
}

# ===== A KÉT FOLYAMAT =====

# Egy program-folyamat ugyanebben a konzolban, a kimenete a naplóba (a hibakimenete külön fájlba — a Start-Process kéri így).
function Inditas([string]$nev, [string[]]$parancs) {
  $lista = @('"' + $PROGRAM + '"') + $parancs
  Start-Process -FilePath $NODE -ArgumentList $lista -NoNewWindow -PassThru `
    -RedirectStandardOutput (Join-Path $env:KOINO_ADAT ($nev + '.log')) `
    -RedirectStandardError (Join-Path $env:KOINO_ADAT ($nev + '.hiba.log'))
}

# Egy folyamat naplójának vége (ha leállt, ebből látszik, miért).
function NaploVege([string]$nev) {
  foreach ($f in @(($nev + '.log'), ($nev + '.hiba.log'))) {
    $ut = Join-Path $env:KOINO_ADAT $f
    if (Test-Path $ut) { Get-Content -Path $ut -Tail 5 -Encoding UTF8 | ForEach-Object { Write-Host ('  ' + $_) } }
  }
}

# Van-e már koino a becenév alatt? (a `koino`, a `csatlakoz` és a lap csatlakozása jegyzi — `becenevek.json`)
function VanKoino {
  $f = Join-Path $env:KOINO_ADAT 'becenevek.json'
  if (-not (Test-Path $f)) { return $false }
  $t = Get-Content -Path $f -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
  return [bool]($t -and $t.Contains('"' + $BECENEV + '"'))
}

# ⭐ Van-e koino MÁS becenév alatt? (Csaba, 2026-12-06 — a `termux/indit.sh` párja: a lap „🌱 Új koino…”-ja és a párosítás a koino
# nevét adja becenévnek, nem a `sajat`-ot.) Ezek őrjáratát a felület indítja (D132 ③a — fél perccel az indulása után).
function VanMasKoino {
  $f = Join-Path $env:KOINO_ADAT 'becenevek.json'
  if (-not (Test-Path $f)) { return $false }
  $t = Get-Content -Path $f -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
  return [bool]($t -and $t -match '"[A-Za-z0-9_-]{43}"')
}

function OrjaratIndul {
  $p = Inditas 'orjarat' @('orjarat', $KOR, $ORJARAT_PORT)
  Write-Host ('✓ Az őrjárat fut (' + $ORJARAT_PORT + '-es kapu, ' + $KOR + ' percenként) — a naplója: ' + (Join-Path $env:KOINO_ADAT 'orjarat.log'))
  return $p
}

# ===== AZ INDÍTÁS — és a leállítás (a Ctrl+C a `finally`-t is lefuttatja) =====
$felulet = $null
$orjarat = $null
try {
  $felulet = Inditas 'felulet' @('felulet', $FELULET_PORT)
  $cim = $null
  $naplo = Join-Path $env:KOINO_ADAT 'felulet.log'
  for ($i = 0; $i -lt 60 -and -not $cim; $i++) {
    Start-Sleep -Milliseconds 500
    $t = $null
    if (Test-Path $naplo) { $t = Get-Content -Path $naplo -Raw -Encoding UTF8 -ErrorAction SilentlyContinue }
    if ($t -and $t -match ('http://127\.0\.0\.1:' + $FELULET_PORT + '/\?kulcs=[A-Za-z0-9_-]*')) { $cim = $Matches[0] }
    if ($felulet.HasExited) { break }
  }
  if (-not $cim) {
    Write-Host '⚠ A felület nem indult el (fut már egy koino? — akkor elég a böngészőben a régi lap). A naplója:'
    NaploVege 'felulet'
    exit 1
  }
  # ⭐ A CÍM KÜLÖN SORBAN, ZÖLDEN (Csaba, 2026-12-14 — mint a `koino.js felulet` kiírása; a Termux indítója ugyanígy).
  Write-Host '✓ A felület fut. Nyisd meg ezt a címet:'
  Write-Host '  ' -NoNewline
  Write-Host $cim -ForegroundColor Green
  # ⭐ A LAP MEGNYITÁSA (Csaba, 2026-12-06: „az első telepítéskor még se nyissa meg a böngészőt automatikusan, hanem csak ha
  # rákattintanak a linkre”): a telepítő `KOINO_BONGESZO=kattintasra`-val hív — ha az ablak a címet kattinthatóvá teszi (a Windows
  # Terminal: Ctrl + kattintás; a benne futó parancsoknak a WT_SESSION-t adja), csak kiírjuk, és megmondjuk, hogyan nyílik. A régi
  # konzolablakban (Windows 10) a cím nem kattintható — ott megnyitjuk, különben másolni kellene. Az asztali ikon (üres) mindig
  # megnyitja; `nem`: soha (a próbáknak).
  if ($env:KOINO_BONGESZO -eq 'kattintasra' -and $env:WT_SESSION) {
    Write-Host '  Megnyitás: Ctrl + kattintás a címre.'
  } elseif ($env:KOINO_BONGESZO -ne 'nem') {
    Start-Process $cim
  }

  if (VanKoino) {
    $orjarat = OrjaratIndul
  } elseif (VanMasKoino) {
    Write-Host '· A koinod őrjáratát a lap indítja el, fél perc múlva.'
  } else {
    Write-Host '· Még nincs koinod: a lapon csatlakozz egyhez („🔗 Csatlakozás egy koinohoz…”) — az őrjárat utána magától indul.'
  }
  Write-Host 'Leállítás: Ctrl+C (vagy az ablak bezárása)'

  # ===== A FIGYELÉS — a csatlakozásra vár, és kimondja, ha egy folyamat leállt =====
  while ($true) {
    Start-Sleep -Seconds 2
    if (-not $orjarat -and (VanKoino)) { $orjarat = OrjaratIndul }
    if ($felulet.HasExited) {
      Write-Host '⚠ A felület leállt. A naplója:'
      NaploVege 'felulet'
      exit 1
    }
    if ($orjarat -and $orjarat.HasExited) {
      Write-Host '⚠ Az őrjárat leállt. A naplója:'
      NaploVege 'orjarat'
      exit 1
    }
  }
} finally {
  foreach ($p in @($felulet, $orjarat)) {
    if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
  }
  Write-Host ''
  Write-Host 'A koino leállt.'
}
