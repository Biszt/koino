# windows/eltavolitas.ps1

# Felelősség: ⭐⭐ D136 (②) — A KOINO TÖRLÉSE WINDOWSON: a futó program (`koino.js` — az `eltavolitas` parancs vagy a lap) az
# átmeneti mappába másolja ezt a szkriptet és mellé a TERVÉT (`js/telepites/eltavolitas.js` `tervSzovege` — soronként
# `<mi>`TAB`<érték>`), és egy saját ablakban indítja: a futó program a saját fájljait nem törölheti (a használt fájl zárolt).
#
# A MENET:
#   1. vár egy kicsit (a hívó felület még válaszol a lapnak), és leállítja a program mappájából futó koinot (a node és az indító —
#      mint a `telepit.ps1` és a `csere.ps1`);
#   2. TÖRÖL: a terv mappáit és fájljait (ha egy még foglalt, néhányszor újrapróbálja; ami így sem megy, azt kimondja);
#   2b. ⭐ D136 (③): a Windows „Alkalmazások” bejegyzését — csak ha minden törlődött (különben onnan újra próbálhatod);
#   3. ⭐ a Node.js-t CSAK ha a tervben van (TE3 — a kérdésre igent mondtál): a `winget`-tel, egy rendszergazdai PowerShellben (a
#      Windows engedélyt kér), és vele a tűzfal Node.js-engedélyeit (a Windows az első figyelő indításkor kérdezte meg — a node.exe-é);
#   4. egy koino törlése után ÚJRAINDÍTJA a programot (az indítójával, egy új ablakban — mint az asztali ikon);
#   5. kimondja, mi történt (ebben az ablakban), és a tervét és magát is törli.
# Hívás: powershell -File eltavolitas.ps1 -Terv <a terv fájlja> [-Rejtett]   (a `-Rejtett` a próbáké: az újraindítás rejtve)
# ⚠️ UTF-8 BOM-mal mentve: a Windows PowerShell 5.1 a BOM nélküli szkriptet ANSI-ként olvasná — a próba őrzi.

param(
  [Parameter(Mandatory = $true)][string]$Terv,
  [switch]$Rejtett
)

if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }

# ===== A TERV =====
$sorok = @(Get-Content -LiteralPath $Terv -Encoding UTF8 | Where-Object { $_ } | ForEach-Object { , ($_ -split "`t") })
function Ertekek([string]$mi) { return @($sorok | Where-Object { $_[0] -eq $mi } | ForEach-Object { $_[1] }) }
$kor = (Ertekek 'kor') | Select-Object -First 1
$program = (Ertekek 'leallit') | Select-Object -First 1
$varakozas = 4
if ($env:KOINO_ELTAVOLITAS_VARAKOZAS) { $varakozas = [int]$env:KOINO_ELTAVOLITAS_VARAKOZAS }

Write-Host ''
if ($kor -eq 'koino') { Write-Host 'EGY KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL' } else { Write-Host 'A KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL' }
Write-Host ''

# Egy program-mappából futó koino leállítása: a node (`…\koino.js`) és az indító (`…\windows\indit.ps1`) — ezt a folyamatot kivéve
# (a `telepit.ps1` és a `csere.ps1` ugyanígy).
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

# ===== 1. a leállítás =====
Start-Sleep -Seconds $varakozas
$leallitva = 0
if ($program) { $leallitva = FutoKoinoLeallitasa $program }
if ($leallitva) { Write-Host ('· A futó koinot leállítottam (' + $leallitva + ' folyamat).') }

# ===== 2. a törlés =====
$hibak = 0
foreach ($s in $sorok) {
  if ($s[0] -ne 'mappa' -and $s[0] -ne 'fajl') { continue }
  $ut = $s[1]
  if (-not (Test-Path -LiteralPath $ut)) { continue }
  $uzenet = ''
  for ($i = 0; $i -lt 10 -and (Test-Path -LiteralPath $ut); $i++) {
    try { Remove-Item -LiteralPath $ut -Recurse -Force -ErrorAction Stop }
    catch { $uzenet = $_.Exception.Message; Start-Sleep -Milliseconds 500 }
  }
  if (Test-Path -LiteralPath $ut) {
    $hibak++
    Write-Host ('⚠ Nem sikerült törölni: ' + $ut + ' (' + $uzenet + ')')
    Write-Host '  Egy program még használja? Zárd be (pl. egy ablakot, ami abban a mappában áll), és töröld kézzel.'
  } else {
    Write-Host ('✓ Törölve: ' + $ut)
  }
}

# ===== ⭐ D136 (③): az „Alkalmazások” bejegyzés — csak ha minden törlődött (különben onnan újra próbálhatod) =====
foreach ($s in $sorok) {
  if ($s[0] -ne 'bejegyzes') { continue }
  if ($hibak) { Write-Host '· A bejegyzés a Windows „Alkalmazások” listájában marad — onnan újra próbálhatod a törlést.'; continue }
  Remove-Item -LiteralPath $s[1] -Recurse -Force -ErrorAction SilentlyContinue
  if (Test-Path -LiteralPath $s[1]) { $hibak++; Write-Host ('⚠ Az „Alkalmazások” bejegyzés megmaradt: ' + $s[1]) }
  else { Write-Host '✓ Kivéve a Windows „Alkalmazások” listájából.' }
}

# ===== 3. a Node.js — csak ha kérted (TE3) =====
foreach ($s in $sorok) {
  if ($s[0] -ne 'csomag' -or $s[1] -ne 'node') { continue }
  $nodeUt = $null
  if ($s.Count -gt 2) { $nodeUt = $s[2] }
  Write-Host '· A Node.js törlése: a Windows engedélyt kér rá (rendszergazdaként) — válaszolj igennel.'
  # A tűzfal engedélyei a node.exe-é (a Windows az első figyelő indításkor kérdezte meg) — a Node.js-szel együtt mennek.
  $tuzfal = ''
  if ($nodeUt) {
    $tuzfal = "; Get-NetFirewallApplicationFilter -ErrorAction SilentlyContinue | Where-Object { `$_.Program -eq '" + $nodeUt.Replace("'", "''") +
      "' } | Get-NetFirewallRule | Remove-NetFirewallRule"
  }
  $parancs = 'winget uninstall -e --id OpenJS.NodeJS.LTS --source winget --accept-source-agreements; ' +
    'if ($LASTEXITCODE -ne 0) { winget uninstall -e --id OpenJS.NodeJS --source winget --accept-source-agreements }' + $tuzfal
  try {
    Start-Process -FilePath powershell.exe -Verb RunAs -Wait -ErrorAction Stop -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass',
      '-EncodedCommand', [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($parancs)))
  } catch {
    Write-Host ('⚠ A Node.js törlése elmaradt: ' + $_.Exception.Message)
  }
  if ($nodeUt -and (Test-Path -LiteralPath $nodeUt)) {
    $hibak++
    Write-Host '⚠ A Node.js megmaradt — törölheted a Gépházban: Alkalmazások → Telepített alkalmazások → Node.js.'
  } else {
    Write-Host '✓ A Node.js törölve.'
  }
  if ($nodeUt) {
    $maradt = @(Get-NetFirewallApplicationFilter -ErrorAction SilentlyContinue | Where-Object { $_.Program -eq $nodeUt }).Count
    if ($maradt) { Write-Host ('⚠ A tűzfalban ' + $maradt + ' Node.js-engedély maradt (Windows Defender tűzfal → Speciális beállítások).') }
  }
}

# ===== 4. egy koino után: az újraindítás =====
foreach ($s in $sorok) {
  if ($s[0] -ne 'inditas') { continue }
  $indito = Join-Path $s[1] 'windows\indit.ps1'
  if (-not (Test-Path -LiteralPath $indito)) { Write-Host '⚠ Az indító nincs meg — a koinot az asztali ikonnal indíthatod.'; continue }
  Write-Host '· A koino újraindul (egy új ablakban).'
  if ($Rejtett) {
    Start-Process powershell -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "' + $indito + '"') -WindowStyle Hidden `
      -WorkingDirectory $HOME | Out-Null
  } else {
    Start-Process powershell -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -NoExit -File "' + $indito + '"') -WorkingDirectory $HOME |
      Out-Null
  }
}

# ===== 5. a vége =====
Write-Host ''
if ($hibak) { Write-Host ('A törlés véget ért — ' + $hibak + ' dolog maradt (fent).') }
elseif ($kor -eq 'koino') { Write-Host '✓ A koino törölve erről a készülékről.' }
else { Write-Host '✓ A koino törölve erről a készülékről. Köszönjük, hogy itt voltál.' }
Remove-Item -LiteralPath $Terv -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $PSCommandPath -Force -ErrorAction SilentlyContinue
if (-not $Rejtett) { Write-Host 'Ezt az ablakot bezárhatod.' }
if ($hibak) { exit 1 }
exit 0
