# windows/eltavolito.ps1

# Felelősség: ⭐⭐ D136 (③ — TE6 (A)) — A WINDOWS „ALKALMAZÁSOK” LISTÁJÁNAK „ELTÁVOLÍTÁS” GOMBJA ezt indítja (a bejegyzést az
# `alkalmazas.ps1` írja). Ugyanaz a törlés, mint a lapé és az `eltavolitas` parancsé (D136 ②): a program megmutatja, mi törlődik és mi
# marad, rákérdez (a Node.js-re — alapból marad —, a csere-kulcsra, ha ez a kezelő, és a törlésre), és ha igen, a törlő szkriptet ebben
# az ablakban futtatja, a program kilépése után (az `atadas` fájl adja át — így a program nem fogja a mappáját, és egy ablak marad).
#
# ⭐ Az adat-mappa ugyanaz, mint az indítóé (`%USERPROFILE%\koino-adat`, ha nincs megadva) — a Windows ezt a szkriptet nem a koino
# mappájából indítja, és a program a munkakönyvtár `koino-adat`-ját nézné.
# A paraméterek a programnak mennek (a próbák így válaszolnak: `igen nyugtazom`); az „Alkalmazások” gombja paraméter nélkül hívja.
# ⚠️ UTF-8 BOM-mal mentve: a Windows PowerShell 5.1 a BOM nélküli szkriptet ANSI-ként olvasná — a próba őrzi.

if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }

$GYOKER = Split-Path -Parent $PSScriptRoot
if (-not $env:KOINO_ADAT) { $env:KOINO_ADAT = Join-Path $HOME 'koino-adat' }

# A végén megvárjuk, hogy elolvasd (a Windows különben bezárná az ablakot) — ha van, aki olvassa.
function Varakozas {
  if (-not [Console]::IsInputRedirected) {
    Write-Host ''
    Read-Host 'Nyomj Entert az ablak bezárásához' | Out-Null
  }
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host '⚠ A Node.js nincs a gépen, ezért a koino törlője nem fut. Kézzel törölheted:'
  Write-Host ('  · a programot: ' + $GYOKER)
  Write-Host ('  · az adatot: ' + $env:KOINO_ADAT + ' — ⚠ benne az azonosságod kulcsa és a csere-kulcsod, ha még ott van')
  Write-Host '  · az asztali „koino” ikont'
  Write-Host '  Vagy telepítsd újra a Node.js-t (https://nodejs.org — az LTS), és kattints újra az Eltávolításra.'
  Varakozas
  exit 1
}

$atadas = Join-Path ([IO.Path]::GetTempPath()) ('koino-eltavolito-' + $PID + '.txt')
Remove-Item -LiteralPath $atadas -Force -ErrorAction SilentlyContinue
$env:KOINO_ELTAVOLITAS_ATADAS = $atadas
# ⛔ a program ne a saját mappájából fusson (a munkakönyvtár a mappát fogná, és nem törlődne)
Set-Location -LiteralPath $HOME
[Environment]::CurrentDirectory = $HOME
& $node.Source (Join-Path $GYOKER 'koino.js') eltavolitas @args
$kilepes = $LASTEXITCODE

if (Test-Path -LiteralPath $atadas) {
  $sor = (Get-Content -LiteralPath $atadas -Encoding UTF8 -TotalCount 1) -split "`t"
  Remove-Item -LiteralPath $atadas -Force -ErrorAction SilentlyContinue
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $sor[0] -Terv $sor[1]
  $kilepes = $LASTEXITCODE
}
Varakozas
exit $kilepes
