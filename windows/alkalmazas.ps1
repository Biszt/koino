# windows/alkalmazas.ps1

# Felelősség: ⭐⭐ D136 (③ — TE6 (A)) — A KOINO A WINDOWS „ALKALMAZÁSOK” LISTÁJÁBAN: a telepítő (`telepit.ps1`) minden futáskor ezt
# hívja, és ez beírja (vagy frissíti) a bejegyzést — így a koino ott is megjelenik, és onnan is törölhető, mint bármely program. Az
# „Eltávolítás” gomb a `windows/eltavolito.ps1`-et indítja: ugyanaz a törlés, mint a lapé és az `eltavolitas` parancsé (D136 ②).
#
# A bejegyzés a FELHASZNÁLÓÉ (`HKCU` — nem kell hozzá rendszergazda, és csak ennek a felhasználónak látszik): a neve, a kiadója, a
# program helye (`InstallLocation` — a törlés ebből tudja, hogy a bejegyzés EZT a programot mondja), az ikonja, a telepítés napja, a
# program mérete (az adat nélkül — az a koinokkal nő), és az eltávolítás parancsa. A módosítás és a javítás gombja nincs.
# Hívás: powershell -File alkalmazas.ps1 -Program <a program mappája> [-Kulcs <a bejegyzés kulcsa>]   (a `-Kulcs` a próbáké)
# ⚠️ UTF-8 BOM-mal mentve: a Windows PowerShell 5.1 a BOM nélküli szkriptet ANSI-ként olvasná — a próba őrzi.

param(
  [Parameter(Mandatory = $true)][string]$Program,
  [string]$Kulcs = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\koino'
)

if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }

$Program = (Resolve-Path -LiteralPath $Program).Path
$eltavolito = Join-Path $Program 'windows\eltavolito.ps1'
$ikon = Join-Path $Program 'windows\koino.ico'
$meret = (Get-ChildItem -LiteralPath $Program -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum
$szovegek = [ordered]@{
  DisplayName     = 'koino'
  Publisher       = 'a koino közössége'
  InstallLocation = $Program
  InstallDate     = (Get-Date -Format 'yyyyMMdd')
  UninstallString = ('powershell.exe -NoProfile -ExecutionPolicy Bypass -File "' + $eltavolito + '"')
}
if (Test-Path -LiteralPath $ikon) { $szovegek.DisplayIcon = $ikon }

try {
  if (-not (Test-Path -LiteralPath $Kulcs)) { New-Item -Path $Kulcs -Force | Out-Null }
  foreach ($k in $szovegek.Keys) {
    New-ItemProperty -LiteralPath $Kulcs -Name $k -Value $szovegek[$k] -PropertyType String -Force | Out-Null
  }
  # a méret KB-ban (a Windows így várja); a módosítás és a javítás gombja nincs
  New-ItemProperty -LiteralPath $Kulcs -Name 'EstimatedSize' -Value ([int][Math]::Ceiling($meret / 1KB)) -PropertyType DWord -Force | Out-Null
  foreach ($k in @('NoModify', 'NoRepair')) { New-ItemProperty -LiteralPath $Kulcs -Name $k -Value 1 -PropertyType DWord -Force | Out-Null }
  Write-Host '✓ A koino a Windows „Alkalmazások” listájában is ott van — onnan is törölhető.'
  exit 0
} catch {
  Write-Host ('· Az „Alkalmazások” bejegyzés most nem készült el: ' + $_.Exception.Message)
  exit 1
}
