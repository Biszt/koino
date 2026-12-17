# windows/telepit.ps1

# Felelősség: AZ ELSŐ INDÍTÁS WINDOWSON — a `termux/telepit.sh` párja (2026-11-04, a terepi lelet: a Termux-sor egy windowsos laptop
# parancssorában az első szónál megállt; elágazás 232). A meghívó windowsos sora (`js/csere/meghivo.js` `WINDOWS_TELEPITO_SOR`) a
# letöltés után ezt hívja: ha nincs Node, a `winget`-tel telepíti (a Windows engedélyt kér rá), ellenőrzi, hogy a Node tud-e
# Ed25519-et (a koino minden műveletet aláír — ha ez nincs meg, semmi más nem számít), az asztalra tesz egy „koino” ikont (a további
# indításhoz), beírja a koinot a Windows „Alkalmazások” listájába (⭐ D136 ③ — onnan is törölhető), és elindítja (`indit.ps1`, a
# meghívóval). ⭐⭐ D136 (④): mindez CSAK ENGEDÉLLYEL — a letöltött program telepítője a csere előtt egy ablakban megmutatja a
# programot (mappák, fájlok), hogy mit tesz a gépre és hogyan használja a gépet (frissítéskor csak a változást), és csak igennel megy
# tovább (`windows/engedely.ps1` — lent, „AZ ENGEDÉLY”).
#
# A windowsos sor (a „Meghívóim” ablak 💻 gombja és a `meghivo` parancs adja — a végén a meghívó):
#   powershell -NoProfile -ExecutionPolicy Bypass -Command "cd ~; Remove-Item … koino-uj, koino.zip …; curl.exe … main.zip;
#   if (Test-Path koino.zip) { Expand-Archive koino.zip koino-uj; … }; & { if (<az új telepítő megvan>) { & <az új> @args }
#   else { & .\koino\windows\telepit.ps1 @args } }" koino-meghivo:2:…
#
# ⭐ 2026-11-06: a P2P koino saját tárban él (`Biszt/koino`, a program a tár gyökere) — a gépen `%USERPROFILE%\koino`. A régi helyről
# (`%USERPROFILE%\koino_1.1\koino`) futó koinot is leállítja (a költözés); a régi mappát nem bántja.
#
# ⭐⭐ D123 (PR7): a sor a már telepített programot FRISSÍTI is — lent, „A FRISSÍTÉS”.
# ⚠️ A program magától nem frissül (csak ha a sort bemásolod): hogy melyik kódot futtatja egy koino, az a közösség dolga (a
# koino-verzió kártya, D119 — és ha a gépeden más a számítás magja, mint amivel a koino létrejött, a lap kimondja: D123).
# ⚠️ UTF-8 BOM-mal mentve: a Windows PowerShell 5.1 a BOM nélküli szkriptet ANSI-ként olvasná (a magyar betűk elromlanának) — a
# meghívó-próba őrzi.

# Átirányított kimenetnél UTF-8 (a konzol kódlapján a magyar betűk elromlanának — az `indit.ps1` ugyanígy).
if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }

if ($env:OS -ne 'Windows_NT') {
  Write-Host 'Ez a telepítő Windowsra készült. Telefonon (Termux): sh termux/telepit.sh — más gépen: node koino.js felulet'
  exit 1
}

# ===== ⭐⭐ D123 (PR7): A FRISSÍTÉS — a sor az új változatot a régi MELLÉ tölti, ez a szkript cserél =====
#
# A windowsos sor minden bemásoláskor letölti a programot a `koino-uj` mappába, és ha a kicsomagolás sikerült, az ott lévő (ÚJ)
# telepítőt hívja — ezt. Az új telepítő megnézi, hogy a csomag teljes-e; leállítja a régi mappából futó koinot (a node és az indító —
# mérve: amíg egy folyamat munkakönyvtára a mappában áll, a mappa nem nevezhető át, és különben a régi kód futna tovább); a régit
# `koino-regi`-nek nevezi (a következő frissítésig megmarad — ha valami a program mappájában volt, ott megtalálod); az újat a
# helyére teszi; és a helyén lévő (új) telepítőt hívja. ⛔ Egy git-tárat (`koino\.git`) nem cserél le — azt git-tel frissítsd.
# Ha a csere nem sikerül (egy másik program fogja a régi mappát), a régi marad, és a régi program indul — kimondva.
# ⚠️ Az adat (`%USERPROFILE%\koino-adat`) a program mappáján kívül van: a csere nem érinti.
# ⭐ Ha nem frissítés (a meglévő telepítő fut — pl. nincs hálózat), a futó koinot akkor is leállítja és újraindítja: a felület
# különben foglalt portot találna. `KOINO_INDITAS=nem`: a telepítő csak frissít és leállít, a programot nem indítja (a próbáknak).
# ⭐ A KÖLTÖZÉS (2026-11-06): a régi tárból telepített program (`koino_1.1\koino`) folyamatait is leállítja — a régi mappát nem
# nevezi át és nem törli (az a régi tár; ha már nem kell, kézzel törölhető). A régi sor LETÖLTÉSÉT (`koino_1.1-uj`) viszont
# eltakarítja (lent): a régi sor a régi tárat oda tölti, és az ottani (fagyasztott) telepítő hív ide — utána nincs rá szükség.

$GYOKER = Split-Path -Parent $PSScriptRoot   # a program gyökere: …\koino — vagy a letöltött: …\koino-uj\koino-main
$UJ_NEV = 'koino-uj'
$ZIP_NEV = 'koino-main'
$REGI_TAR_UJ_NEV = 'koino_1.1-uj'   # a RÉGI tár (`koino_1.1`) windowsos sorának letöltése — a költözés maradéka
$UJBOL = ((Split-Path -Leaf $GYOKER) -eq $ZIP_NEV) -and ((Split-Path -Leaf (Split-Path -Parent $GYOKER)) -eq $UJ_NEV)

# A csomag teljes-e: ezek nélkül a program nem indulhat. (A zip a `windows` mappát a program többi része UTÁN hozza — ha a
# telepítő megvan, a többi is; ez a vizsga a biztonság kedvéért.)
$LENYEGES = @('koino.js', 'js\esemeny\esemeny.js', 'felulet\index.html', 'windows\indit.ps1', 'windows\telepit.ps1',
  'windows\engedely.ps1', 'js\telepites\engedelySzoveg.json')

# ===== ⭐⭐ D136 (④): AZ ENGEDÉLY — a telepítés előtt =====
#
# Csaba (2026-12-10): „a meghívó bemásolása, és a telepítés közé, is szeretném ha egy ablakban megmutatná a teljes programot(mappák
# fájlok) és elmondja hogy telepítés után hogyan és mennyire fogja használni az eszközt, és csak engedéllyel telepűlne.” A sor a
# programot a `koino-uj` mappába tölti (az átmeneti mappa — semmi nem települt, nem indult); az ott lévő (új) telepítő a csere, a
# leállítás, a Node.js és minden más ELŐTT kérdez: az első telepítésnél a teljes kép, frissítéskor csak a változás (TE5 (B)); ha
# semmi nem változott, nem kérdez. Nemmel: a letöltés törlődik — az első telepítésnél nem marad semmi, frissítéskor a mostani
# változat indul. Egy kézzel letöltött program (nem a sor helyén) első futása is kérdez — ott a „nem” semmit nem töröl.
# `KOINO_ENGEDELY=megadva`: ebben a futásban már igent mondtál (a helyére tett telepítő így folytat) — nincs újabb kérdés.
function EngedelyKerese([string]$program, [string]$regi, [string]$cel, [switch]$helyben) {
  if ($env:KOINO_ENGEDELY -eq 'megadva') { return $true }
  $adat = $(if ($env:KOINO_ADAT) { $env:KOINO_ADAT } else { Join-Path $HOME 'koino-adat' })
  $global:LASTEXITCODE = 1
  try {
    & (Join-Path $program 'windows\engedely.ps1') -Program $program -Regi $regi -Cel $cel -Adat $adat -Helyben:$helyben
  } catch {
    Write-Host ('⚠ Az engedély-kérdés elakadt: ' + $_.Exception.Message)
    return $false
  }
  if ($LASTEXITCODE -eq 0) { $env:KOINO_ENGEDELY = 'megadva'; return $true }
  return $false
}

# A közös szöveg (a „nem” üzenetéhez is — egy forrás); ha nem olvasható, null.
function EngedelySzovege([string]$program) {
  try { return (Get-Content -LiteralPath (Join-Path $program 'js\telepites\engedelySzoveg.json') -Raw -Encoding UTF8 -ErrorAction Stop | ConvertFrom-Json) }
  catch { return $null }
}

# Egy program-mappából futó koino leállítása: a node (`…\koino.js`) és az indító (`…\windows\indit.ps1`) — ezt a folyamatot
# kivéve. Visszaadja, hány folyamatot állított le.
function FutoKoinoLeallitasa([string]$programGyoker) {
  $elotag = $programGyoker.TrimEnd('\') + '\'
  $mintak = @(($elotag + 'koino.js'), ($elotag + 'windows\indit.ps1'))
  $futok = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    $sor = $_.CommandLine
    $_.ProcessId -ne $PID -and $sor -and @($mintak | Where-Object { $sor.IndexOf($_, [StringComparison]::OrdinalIgnoreCase) -ge 0 }).Count
  })
  foreach ($p in $futok) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
  foreach ($p in $futok) { Wait-Process -Id $p.ProcessId -Timeout 10 -ErrorAction SilentlyContinue }
  return $futok.Count
}

# A program helye és a régi tár programja (a költözés) — mindkettőből leállít.
function FutoKoinokLeallitasa([string]$helye) {
  $regiTar = Join-Path (Split-Path -Parent $helye) 'koino_1.1\koino'
  return (FutoKoinoLeallitasa $helye) + (FutoKoinoLeallitasa $regiTar)
}

if ($UJBOL) {
  $ujMappa = Split-Path -Parent $GYOKER
  $otthon = Split-Path -Parent $ujMappa
  $helye = Join-Path $otthon 'koino'
  $regi = Join-Path $otthon 'koino-regi'
  $hiany = @($LENYEGES | Where-Object { -not (Test-Path -LiteralPath (Join-Path $GYOKER $_)) })
  $baj = $null
  $elutasitva = $false
  if ($hiany.Count) {
    $baj = 'a letöltött csomag nem teljes (hiányzik: ' + ($hiany -join ', ') + ')'
  } elseif (Test-Path -LiteralPath (Join-Path $helye '.git')) {
    $baj = 'a ' + $helye + ' egy git-tár — azt nem cserélem le; frissítsd git-tel (git pull)'
  } elseif (-not (EngedelyKerese $GYOKER $(if (Test-Path -LiteralPath $helye) { $helye } else { '' }) $helye)) {
    $elutasitva = $true   # ⭐ D136 (④): nem kérted — semmihez nem nyúlunk (a letöltés lent törlődik)
    $sz = EngedelySzovege $GYOKER   # (az üzenet a letöltésből — még a törlése előtt)
  } else {
    $leallitva = FutoKoinokLeallitasa $helye
    if ($leallitva) { Write-Host ('· A futó koinot leállítottam (' + $leallitva + ' folyamat) — az új programmal indul újra.') }
    $atnevezve = $false
    try {
      if (Test-Path -LiteralPath $helye) {
        if (Test-Path -LiteralPath $regi) { Remove-Item -LiteralPath $regi -Recurse -Force -ErrorAction Stop }
        Rename-Item -LiteralPath $helye 'koino-regi' -ErrorAction Stop
        $atnevezve = $true
      }
      Move-Item -LiteralPath $GYOKER $helye -ErrorAction Stop
    } catch {
      $baj = 'a csere nem sikerült: ' + $_.Exception.Message
      if ($atnevezve -and -not (Test-Path -LiteralPath $helye)) { Rename-Item -LiteralPath $regi 'koino' -ErrorAction SilentlyContinue }
    }
  }
  Remove-Item -LiteralPath $ujMappa -Recurse -Force -ErrorAction SilentlyContinue
  $telepito = Join-Path $helye 'windows\telepit.ps1'
  if ($elutasitva) {
    if (-not (Test-Path -LiteralPath $telepito)) {
      Write-Host ('· ' + $(if ($sz) { $sz.telepites.elutasitva } else { 'Nem telepítettem semmit — a letöltött programot töröltem.' }))
      exit 0
    }
    Write-Host ('· ' + $(if ($sz) { $sz.frissites.elutasitva } else { 'Nem frissítettem — a mostani változat indul.' }) + ' (A letöltött újat töröltem.)')
    $env:KOINO_ENGEDELY = 'megadva'
    $global:LASTEXITCODE = 0   # (a kérdés kódja — 3 — ne a régi telepítőé legyen)
    & $telepito @args
    exit $LASTEXITCODE
  }
  if ($baj) {
    Write-Host ('⚠ A program most nem frissült: ' + $baj)
    if (-not (Test-Path -LiteralPath $telepito)) { exit 1 }
    Write-Host '  A meglévő program indul.'
  } else {
    if ($atnevezve) { Write-Host ('✓ A program frissült: ' + $helye + ' — a régi a következő frissítésig: ' + $regi) }
    else { Write-Host ('✓ A program letöltve: ' + $helye) }
  }
  # a helyén lévő telepítő (frissítés után már az új) folytatja — a meghívóval
  & $telepito @args
  exit $LASTEXITCODE
}

# ⭐⭐ D136 (④): egy kézzel letöltött program első futása (nem a sor hozta — még nincs telepítve: se feljegyzés, se azonosság) is
# kérdez; a „nem” itt semmit nem töröl (nem mi töltöttük le).
$adatHelye = $(if ($env:KOINO_ADAT) { $env:KOINO_ADAT } else { Join-Path $HOME 'koino-adat' })
if (-not (Test-Path -LiteralPath (Join-Path $adatHelye 'telepitesi-feljegyzes.json')) -and -not (Test-Path -LiteralPath (Join-Path $adatHelye 'kulcs.json'))) {
  if (-not (EngedelyKerese $GYOKER '' $GYOKER -helyben)) {
    $sz = EngedelySzovege $GYOKER
    Write-Host ('· ' + $(if ($sz) { $sz.telepites.elutasitvaHelyben.Replace('{program}', $GYOKER) } else { 'Nem telepítettem semmit.' }))
    exit 0
  }
}

# Egy korábbi, félbemaradt letöltés maradéka (a sor a következő bemásoláskor amúgy is eltávolítja).
Remove-Item -LiteralPath (Join-Path (Split-Path -Parent $GYOKER) $UJ_NEV) -Recurse -Force -ErrorAction SilentlyContinue
# ⭐ A költözés maradéka: a régi sor letöltése (a régi telepítő, ami ide hívott, onnan fut — a PowerShell a szkriptet előre
# beolvassa, a mappát nem fogja; a meghívó-próba ezt a hívási láncot méri). Csak a letöltés mappája: a régi program
# (`koino_1.1\koino`) marad.
Remove-Item -LiteralPath (Join-Path (Split-Path -Parent $GYOKER) $REGI_TAR_UJ_NEV) -Recurse -Force -ErrorAction SilentlyContinue
# Ha egy korábbi ablakban fut a koino (innen vagy a régi tár helyéről), leállítjuk: a felület különben foglalt portot találna.
$leallitva = FutoKoinokLeallitasa $GYOKER
if ($leallitva) { Write-Host ('· A futó koinot leállítottam (' + $leallitva + ' folyamat) — most újraindul.') }
if ($env:KOINO_INDITAS -eq 'nem') {
  Write-Host ('✓ A program a helyén: ' + $GYOKER + ' (KOINO_INDITAS=nem — nem indítom el)')
  exit 0
}

# A winget után a mostani folyamat még a régi PATH-t látja — a gépé és a felhasználóé újra a rendszerből.
function NodeKeresese {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  Get-Command node -ErrorAction SilentlyContinue
}

# ===== A NODE — ha nincs, a winget hozza =====
$node = Get-Command node -ErrorAction SilentlyContinue
$nodeKoino = $false   # ⭐⭐ D136 (①): a Node.js-t most a koino teszi-e fel (a winget ága)
if (-not $node) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host '· A Node.js nincs a gépen — telepítem (winget). A Windows engedélyt kér rá: válaszolj igennel.'
    winget install -e --id OpenJS.NodeJS.LTS --source winget
    $node = NodeKeresese
    if ($node) { $nodeKoino = $true }
  }
  if (-not $node) {
    Write-Host '⚠ A Node.js nincs a gépen, és most nem sikerült telepíteni. Telepítsd a https://nodejs.org oldalról (az LTS-t),'
    Write-Host '  aztán másold be újra ugyanazt a sort.'
    exit 1
  }
}
$NODE = $node.Source

# ⭐⭐ D136 (①): A TELEPÍTÉS FELJEGYZÉSE (`koino-adat\telepitesi-feljegyzes.json`) — a Node.js-t a koino tette-e fel: a törlés ebből mondja meg a
# kérdésében (a Node.js-t sosem törli magától — más program is használhatja). Az adat-mappa ugyanaz, mint az indítóé. Még az
# Ed25519-próba előtt: ha az elbukik, a winget-telepítés akkor is feljegyezve marad. A hibája a telepítést nem állítja meg.
if (-not $env:KOINO_ADAT) { $env:KOINO_ADAT = Join-Path $HOME 'koino-adat' }
$KOINO_JS = Join-Path $GYOKER 'koino.js'
& $NODE $KOINO_JS telepites feljegyez rendszer=windows ('node=' + $(if ($nodeKoino) { 'koino' } else { 'elotte' }))

# ===== A VIZSGA: tud-e a Node Ed25519-et? =====
& $NODE -e 'crypto.subtle.generateKey({name:''Ed25519''},true,[''sign'',''verify'']).then(()=>process.exit(0),()=>process.exit(1))'
if ($LASTEXITCODE -ne 0) {
  Write-Host ('⚠ A Node (' + (& $NODE -v) + ') nem tud Ed25519-aláírást — a koino így nem futhat. Frissítsd:')
  Write-Host '  winget upgrade -e --id OpenJS.NodeJS.LTS  (vagy a https://nodejs.org oldalról), aztán másold be újra a sort.'
  exit 1
}
Write-Host ('✓ A Node tud Ed25519-et (' + (& $NODE -v) + ')')

# ===== AZ ASZTALI IKON — a következő indításhoz =====
#
# ⭐ Közvetlenül a PowerShellt indítja (nem a `koino.cmd`-t: a cmd a Ctrl+C után még egy „Terminate batch job?” kérdést tenne fel),
# `-NoExit`-tel: ha valami nem indul el, az ablak nyitva marad, és a hiba olvasható.
$indito = Join-Path $PSScriptRoot 'indit.ps1'
try {
  $asztal = [Environment]::GetFolderPath('Desktop')
  # (mérve: egy kicserélt USERPROFILE mellett a Windows üres asztal-mappát ad — akkor nincs hova tenni az ikont)
  if (-not $asztal) { throw 'a Windows nem mondta meg, hol az asztal' }
  $ikon = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $asztal 'koino.lnk'))
  $ikon.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
  $ikon.Arguments = '-NoProfile -ExecutionPolicy Bypass -NoExit -File "' + $indito + '"'
  $ikon.WorkingDirectory = $HOME
  $ikon.Description = 'A koino indítása (a lap és az őrjárat)'
  # ⭐ A koino saját ikonja (Csaba, 2026-12-06: „nekem a D tetszik” — a közös metszet; `js/ikon/koinoIkon.js`) — enélkül a
  # PowerShellé látszana. Ha a csomagból hiányzik (egy régebbi program), marad a PowerShellé.
  $ikonFajl = Join-Path $PSScriptRoot 'koino.ico'
  if (Test-Path -LiteralPath $ikonFajl) { $ikon.IconLocation = $ikonFajl + ',0' }
  $ikon.Save()
  & $NODE $KOINO_JS telepites feljegyez rendszer=windows ('ikon=' + $ikon.FullName) | Out-Null   # ⭐ D136 (①): az ikon helye
  Write-Host '✓ Telepítve. A következő indításhoz elég az asztalon a „koino” ikon.'
} catch {
  Write-Host ('✓ Telepítve. (Az asztali ikon nem készült el: ' + $_.Exception.Message + ')')
  Write-Host ('  A következő indítás: ' + (Join-Path $PSScriptRoot 'koino.cmd'))
}

# ===== ⭐⭐ D136 (③ — TE6 (A)): A WINDOWS „ALKALMAZÁSOK” LISTÁJA — onnan is törölhető, mint bármely program =====
# (`alkalmazas.ps1` — a felhasználó bejegyzése, rendszergazda nélkül; az „Eltávolítás” gombja a `windows/eltavolito.ps1`). A hibája a
# telepítést nem állítja meg.
$alkalmazas = Join-Path $PSScriptRoot 'alkalmazas.ps1'
if (Test-Path -LiteralPath $alkalmazas) { & $alkalmazas -Program $GYOKER }
Write-Host ''

# ⭐ Csaba (2026-12-06): „az első telepítéskor még se nyissa meg a böngészőt automatikusan, hanem csak ha rákattintanak a linkre” —
# a telepítő sor után az indító csak kiírja a címet, ha az ablak kattinthatóvá teszi (`indit.ps1`, „A LAP MEGNYITÁSA”); az asztali
# ikon megnyitja. (A sor saját PowerShell-folyamatban fut — a beállítás vele együtt elmúlik.)
$env:KOINO_BONGESZO = 'kattintasra'
# ⭐ D122: a meghívó (ha a telepítő sor végén ott van) az indítóhoz megy — az fogadja el
& $indito @args
exit $LASTEXITCODE
