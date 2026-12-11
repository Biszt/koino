# windows/engedely.ps1

# Felelősség: ⭐⭐ D136 (④): AZ ENGEDÉLY-ABLAK a telepítés előtt — TE4 (A): Windowson valódi ablak (a szöveg, a fájl-fa és két gomb).
# Csaba (2026-12-10): „a meghívó bemásolása, és a telepítés közé, is szeretném ha egy ablakban megmutatná a teljes programot(mappák
# fájlok) és elmondja hogy telepítés után hogyan és mennyire fogja használni az eszközt, és csak engedéllyel telepűlne.”
#   · A SZÖVEG EGY forrásból: `js\telepites\engedelySzoveg.json` (a Termux-kérdésé is — `js/telepites/engedely.js`). Itt a PowerShell
#     olvassa: a kérdés idején a gépen még nincs Node.js (a telepítés tenné fel).
#   · Az első telepítésnél a teljes kép: mi kerül a gépre, hogyan használja a gépet, és a program mappái (a fában — kibontva a teljes
#     lista). ⭐ TE5 (B): frissítéskor (`-Regi`: a mostani program) csak a változás — mi új, mi lett nagyobb, mi kisebb vagy más, mi
#     törlődik; ha semmi nem változott, nem kérdez.
#   · A szöveget a konzolba is kiírja (ott marad, mire mondtál igent).
# Használja: `windows/telepit.ps1` (a letöltött új telepítő, a csere ELŐTT; és egy kézzel letöltött program első futása).
# A kilépési kód: 0 — igen (vagy nincs mit kérdezni), 3 — nem; minden más hiba (a telepítő nemnek veszi).
# `KOINO_ENGEDELY`: `igen`/`nem` — a szöveget kiírja, és ablak nélkül így válaszol (a próbáknak, egy szkriptnek); `ablakproba` — az
# ablakot felépíti, de nem mutatja (a próba így nézi, hogy felépül-e), és kiírja, mi van benne.
# Ha ablak nem nyitható (nincs asztal), a konzolban kérdez; ha ott sem lehet (átirányított bemenet), a válasz: nem.
# ⚠️ UTF-8 BOM-mal mentve (a Windows PowerShell 5.1 a BOM nélkülit ANSI-ként olvasná).

param(
  [Parameter(Mandatory = $true)] [string]$Program,   # a letöltött (új) program gyökere — ezt mutatja
  [string]$Regi = '',                                # a mostani program (frissítéskor) — a változást ehhez méri
  [string]$Cel = '',                                 # ahová a program kerül (alapból ahol van)
  [string]$Adat = '',                                # az adat-mappa (a szövegbe)
  [switch]$Helyben                                   # a programot nem a telepítő sor töltötte le (a bevezetés más)
)

if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }

# ===== A SZÖVEG ÉS A SEGÉDEK =====

try {
  $Program = (Resolve-Path -LiteralPath $Program -ErrorAction Stop).ProviderPath.TrimEnd('\')
  $sz = Get-Content -LiteralPath (Join-Path $Program 'js\telepites\engedelySzoveg.json') -Raw -Encoding UTF8 -ErrorAction Stop | ConvertFrom-Json
} catch {
  Write-Host ('⚠ Az engedély szövege nem olvasható: ' + $_.Exception.Message)
  exit 1
}
if (-not $Cel) { $Cel = $Program }
if (-not $Adat) { $Adat = Join-Path $HOME 'koino-adat' }

# Egy méret emberi alakban (KB/MB, magyar tizedesvesszővel) — a `js/telepites/eltavolitas.js` `meretSzovege`-je.
function MeretSzovege([double]$b) {
  $inv = [Globalization.CultureInfo]::InvariantCulture
  if ($b -lt 1024) { return ([string][int64]$b) + ' bájt' }
  if ($b -lt 1048576) { return ($b / 1024).ToString('0.0', $inv).Replace('.', ',') + ' KB' }
  return ($b / 1048576).ToString('0.0', $inv).Replace('.', ',') + ' MB'
}

# Egy sor a Windowsnak: a szöveg maga (mindkét rendszeré), vagy a `{windows, termux}` közül a `windows` (null: kimarad).
function RendszerSora($x) {
  if ($x -is [string]) { return $x }
  if ($null -ne $x -and $x.PSObject.Properties['windows']) { return $x.windows }
  return $null
}

# A {kapcsos} helyek kitöltése.
function Kitoltes([string]$s, [hashtable]$e) {
  foreach ($k in $e.Keys) { if ($null -ne $e[$k]) { $s = $s.Replace('{' + $k + '}', [string]$e[$k]) } }
  return $s
}

# A program fájljai: az útjuk `/`-rel (a gyökérhez képest), a méretük és a teljes útjuk.
function FajlLista([string]$gyoker) {
  $g = $gyoker.TrimEnd('\')
  return @(Get-ChildItem -LiteralPath $g -Recurse -File -Force -ErrorAction SilentlyContinue | ForEach-Object {
    [pscustomobject]@{ Ut = $_.FullName.Substring($g.Length + 1).Replace('\', '/'); Meret = [int64]$_.Length; Teljes = $_.FullName }
  } | Sort-Object Ut)
}

function Osszeg($lista) { $o = [int64]0; foreach ($f in $lista) { $o += $f.Meret }; return $o }

# ===== A KÉP: a teljes (első telepítés) vagy a változás (frissítés) =====

$lista = FajlLista $Program
$frissites = $false
if ($Regi -and (Test-Path -LiteralPath $Regi)) {
  $frissites = $true
  $regiLista = FajlLista (Resolve-Path -LiteralPath $Regi).ProviderPath
  $r = @{}   # (a PowerShell hasítótáblája kis- és nagybetűre érzéketlen — mint a Windows útjai)
  foreach ($f in $regiLista) { $r[$f.Ut] = $f }
  $v = @{ uj = @(); nagyobb = @(); mas = @(); torolt = @() }
  foreach ($f in $lista) {
    $e = $r[$f.Ut]
    if ($null -eq $e) { $v.uj += $f; continue }
    $r.Remove($f.Ut)
    $x = [pscustomobject]@{ Ut = $f.Ut; Meret = $f.Meret; Elotte = $e.Meret }
    if ($f.Meret -gt $e.Meret) { $v.nagyobb += $x }
    elseif ($f.Meret -lt $e.Meret) { $v.mas += $x }
    elseif ((Get-FileHash -LiteralPath $f.Teljes -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $e.Teljes -Algorithm SHA256).Hash) { $v.mas += $x }
  }
  $v.torolt = @($r.Values | Sort-Object Ut)
  if (($v.uj.Count + $v.nagyobb.Count + $v.mas.Count + $v.torolt.Count) -eq 0) {
    Write-Host ('· ' + $sz.frissites.valtozatlan)
    exit 0
  }
}

function Kulonbseg([int64]$elotte, [int64]$utana) {
  $d = $utana - $elotte
  return $(if ($d -ge 0) { '+' } else { '−' }) + (MeretSzovege ([math]::Abs($d)))
}

$sorok = New-Object System.Collections.Generic.List[string]
$mappaSorok = New-Object System.Collections.Generic.List[string]
if ($frissites) {
  $t = $sz.frissites
  $e = @{ hely = $Program; uj = $v.uj.Count; nagyobb = $v.nagyobb.Count; mas = $v.mas.Count; torolt = $v.torolt.Count
    regiMeret = (MeretSzovege (Osszeg $regiLista)); ujMeret = (MeretSzovege (Osszeg $lista)) }
  $sorok.Add($t.cim); $sorok.Add(''); $sorok.Add((Kitoltes (RendszerSora $t.bevezetes) $e)); $sorok.Add(''); $sorok.Add((Kitoltes $t.osszegzes $e))
  foreach ($cs in @(@($t.ujCim, $v.uj, 'uj'), @($t.nagyobbCim, $v.nagyobb, 'nagyobb'), @($t.masCim, $v.mas, 'mas'), @($t.toroltCim, $v.torolt, 'torolt'))) {
    if (-not $cs[1].Count) { continue }
    $mappaSorok.Add(''); $mappaSorok.Add($cs[0] + ' (' + $cs[1].Count + '):')
    foreach ($f in $cs[1]) {
      $s = '  ' + $f.Ut
      if ($cs[2] -eq 'uj') { $s += ' — ' + (MeretSzovege $f.Meret) }
      elseif ($cs[2] -eq 'nagyobb') { $s += ' — ' + (MeretSzovege $f.Meret) + ' (' + (Kulonbseg $f.Elotte $f.Meret) + ')' }
      elseif ($cs[2] -eq 'mas') { $s += ' — ' + (MeretSzovege $f.Meret) + $(if ($f.Meret -ne $f.Elotte) { ' (' + (Kulonbseg $f.Elotte $f.Meret) + ')' } else { '' }) }
      $mappaSorok.Add($s)
    }
  }
} else {
  $t = $sz.telepites
  $node = Get-Command node -ErrorAction SilentlyContinue
  if ($node) {
    $verzio = '?'
    try { $verzio = & $node.Source -v } catch { }
    $nodeSzoveg = Kitoltes $t.node.van @{ verzio = $verzio }
  } elseif (Get-Command winget -ErrorAction SilentlyContinue) { $nodeSzoveg = $t.node.winget } else { $nodeSzoveg = $t.node.nincs }
  $e = @{ hely = $Program; program = $Cel; adat = $Adat; node = $nodeSzoveg; fajlok = $lista.Count; meret = (MeretSzovege (Osszeg $lista)) }
  $sorok.Add($t.cim); $sorok.Add('')
  $sorok.Add((Kitoltes (RendszerSora $(if ($Helyben) { $t.bevezetesHelyben } else { $t.bevezetes })) $e)); $sorok.Add('')
  $sorok.Add($t.mitCim + ':')
  foreach ($x in $t.mit) { $s = RendszerSora $x; if ($null -ne $s) { $sorok.Add('  · ' + (Kitoltes $s $e)) } }
  $sorok.Add(''); $sorok.Add($t.hasznalatCim + ':')
  foreach ($x in $t.hasznalat) { $s = RendszerSora $x; if ($null -ne $s) { $sorok.Add('  · ' + (Kitoltes $s $e)) } }
  $mappaSorok.Add(''); $mappaSorok.Add($t.mappakCim + ':')
  foreach ($g in @($lista | Group-Object { $i = $_.Ut.IndexOf('/'); if ($i -lt 0) { '' } else { $_.Ut.Substring(0, $i) } } | Sort-Object Name)) {
    $mappaSorok.Add('  ' + $(if ($g.Name) { $g.Name + '/' } else { $t.gyoker }) + ' — ' + $g.Count + ' fájl, ' + (MeretSzovege (Osszeg $g.Group)))
  }
}

# a konzolba is — ott marad, mire mondtál igent
Write-Host ''
foreach ($s in $sorok) { Write-Host $s }
foreach ($s in $mappaSorok) { Write-Host $s }
Write-Host ''
Write-Host $t.kerdes

# ===== A VÁLASZ ABLAK NÉLKÜL (a próbáknak, egy szkriptnek) =====

if ($env:KOINO_ENGEDELY -eq 'igen' -or $env:KOINO_ENGEDELY -eq 'nem') {
  Write-Host ('(KOINO_ENGEDELY=' + $env:KOINO_ENGEDELY + ')')
  if ($env:KOINO_ENGEDELY -eq 'igen') { exit 0 } else { exit 3 }
}

# ===== AZ ABLAK (TE4 (A)) =====

# A fa: első telepítésnél a program mappái (mappánként a fájlok száma és mérete, kibontva a fájlok), frissítéskor a változás
# csoportjai.
function FaFelepitese($fa) {
  $fa.BeginUpdate()
  if ($frissites) {
    foreach ($cs in @(@($t.ujCim, $v.uj, $true, 'uj'), @($t.nagyobbCim, $v.nagyobb, $true, 'nagyobb'), @($t.masCim, $v.mas, $false, 'mas'),
        @($t.toroltCim, $v.torolt, $false, 'torolt'))) {
      if (-not $cs[1].Count) { continue }
      $n = $fa.Nodes.Add($cs[0] + ' (' + $cs[1].Count + ')')
      foreach ($f in $cs[1]) {
        $s = $f.Ut.Replace('/', '\')
        if ($cs[3] -ne 'torolt') {
          $s += ' — ' + (MeretSzovege $f.Meret)
          if ($f.PSObject.Properties['Elotte'] -and $f.Meret -ne $f.Elotte) { $s += ' (' + (Kulonbseg $f.Elotte $f.Meret) + ')' }
        }
        [void]$n.Nodes.Add($s)
      }
      if ($cs[2]) { $n.Expand() }
    }
  } else {
    $osszesito = @{}   # mappa → fájlok, bájtok
    foreach ($f in $lista) {
      $reszek = $f.Ut.Split('/')
      $ut = ''
      for ($i = 0; $i -lt $reszek.Length - 1; $i++) {
        $ut = $(if ($ut) { $ut + '/' + $reszek[$i] } else { $reszek[$i] })
        if (-not $osszesito.ContainsKey($ut)) { $osszesito[$ut] = [pscustomobject]@{ F = 0; B = [int64]0 } }
        $osszesito[$ut].F++
        $osszesito[$ut].B += $f.Meret
      }
    }
    $gyoker = $fa.Nodes.Add((Split-Path -Leaf $Cel) + ' — ' + $lista.Count + ' fájl, ' + (MeretSzovege (Osszeg $lista)))
    $csomopontok = @{ '' = $gyoker }
    foreach ($f in $lista) {
      $i = $f.Ut.LastIndexOf('/')
      $mappa = $(if ($i -lt 0) { '' } else { $f.Ut.Substring(0, $i) })
      if (-not $csomopontok.ContainsKey($mappa)) {
        # a hiányzó ősök felülről lefelé
        $reszek = $mappa.Split('/')
        $ut = ''
        foreach ($resz in $reszek) {
          $szulo = $csomopontok[$ut]
          $ut = $(if ($ut) { $ut + '/' + $resz } else { $resz })
          if (-not $csomopontok.ContainsKey($ut)) {
            $o = $osszesito[$ut]
            $csomopontok[$ut] = $szulo.Nodes.Add($resz + ' — ' + $o.F + ' fájl, ' + (MeretSzovege $o.B))
          }
        }
      }
      [void]$csomopontok[$mappa].Nodes.Add($f.Ut.Substring($i + 1) + ' — ' + (MeretSzovege $f.Meret))
    }
    $gyoker.Expand()
  }
  $fa.EndUpdate()
}

function AblakFelepitese {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  try {
    Add-Type -Name Dpi -Namespace KoinoEngedely -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();' -ErrorAction Stop
    [void][KoinoEngedely.Dpi]::SetProcessDPIAware()
  } catch { }
  [System.Windows.Forms.Application]::EnableVisualStyles()
  $f = New-Object System.Windows.Forms.Form
  $f.Text = $t.cim
  $f.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Dpi
  $f.Font = New-Object System.Drawing.Font('Segoe UI', 10)
  $f.ClientSize = New-Object System.Drawing.Size(900, 680)
  $f.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterScreen
  $f.MinimizeBox = $false
  $f.TopMost = $true
  $ikon = Join-Path $Program 'windows\koino.ico'
  if (Test-Path -LiteralPath $ikon) { try { $f.Icon = New-Object System.Drawing.Icon($ikon) } catch { } }

  $doboz = New-Object System.Windows.Forms.TextBox
  $doboz.Multiline = $true
  $doboz.ReadOnly = $true
  $doboz.BackColor = [System.Drawing.SystemColors]::Window
  $doboz.ScrollBars = [System.Windows.Forms.ScrollBars]::Vertical
  $doboz.Dock = [System.Windows.Forms.DockStyle]::Fill
  $doboz.Text = ($sorok -join "`r`n")

  $fa = New-Object System.Windows.Forms.TreeView
  $fa.Dock = [System.Windows.Forms.DockStyle]::Fill
  FaFelepitese $fa

  $oszto = New-Object System.Windows.Forms.SplitContainer
  $oszto.Dock = [System.Windows.Forms.DockStyle]::Fill
  $oszto.Orientation = [System.Windows.Forms.Orientation]::Horizontal
  $oszto.Panel1.Controls.Add($doboz)
  $oszto.Panel2.Controls.Add($fa)

  $also = New-Object System.Windows.Forms.FlowLayoutPanel
  $also.Dock = [System.Windows.Forms.DockStyle]::Bottom
  $also.FlowDirection = [System.Windows.Forms.FlowDirection]::RightToLeft
  $also.AutoSize = $true
  $also.Padding = New-Object System.Windows.Forms.Padding(8)
  $nem = New-Object System.Windows.Forms.Button
  $nem.Text = $t.nem
  $nem.AutoSize = $true
  $nem.DialogResult = [System.Windows.Forms.DialogResult]::No
  $igen = New-Object System.Windows.Forms.Button
  $igen.Text = $t.igen
  $igen.AutoSize = $true
  $igen.DialogResult = [System.Windows.Forms.DialogResult]::Yes
  $cimke = New-Object System.Windows.Forms.Label
  $cimke.Text = $t.kerdes
  $cimke.AutoSize = $true
  $cimke.Font = New-Object System.Drawing.Font('Segoe UI', 10, [System.Drawing.FontStyle]::Bold)
  $cimke.Margin = New-Object System.Windows.Forms.Padding(3, 8, 16, 3)
  $also.Controls.Add($nem)
  $also.Controls.Add($igen)
  $also.Controls.Add($cimke)

  # (a kitöltő elemet ELŐBB: a Windows Forms a később felvettet dokkolja előbb — így az alsó sáv a helyén marad)
  $f.Controls.Add($oszto)
  $f.Controls.Add($also)
  # ⭐ A „nem” az alap: az Enter és az Esc nem telepít — csak a kimondott igen.
  $f.CancelButton = $nem
  # (`GetNewClosure`: az esemény a függvényen kívül fut — a helyi változókat így viszi magával)
  $f.Add_Shown({ $oszto.SplitterDistance = [int]($oszto.Height * 0.55); $f.Activate(); [void]$nem.Focus() }.GetNewClosure())
  return @{ ablak = $f; fa = $fa; igen = $igen; nem = $nem }
}

try {
  $a = AblakFelepitese
  if ($env:KOINO_ENGEDELY -eq 'ablakproba') {
    $csomopontok = 0
    $sor = New-Object System.Collections.Queue
    foreach ($n in $a.fa.Nodes) { $sor.Enqueue($n) }
    $utak = New-Object System.Collections.Generic.List[string]
    while ($sor.Count) { $n = $sor.Dequeue(); $csomopontok++; $utak.Add($n.FullPath); foreach ($m in $n.Nodes) { $sor.Enqueue($m) } }
    Write-Host ('ablakproba: [' + $a.ablak.Text + '] [' + $a.igen.Text + '|' + $a.nem.Text + '] fa=' + $csomopontok + ' elso=[' + $a.fa.Nodes[0].Text + ']')
    foreach ($u in $utak) { Write-Host ('ablakproba-csomopont: ' + $u) }
    $a.ablak.Dispose()
    exit 0
  }
  Write-Host '· Az engedély-ablak nyitva — ott dönthetsz (ha nem látod, nézd meg a tálcán).'
  $valasz = $a.ablak.ShowDialog()
  $a.ablak.Dispose()
  if ($valasz -eq [System.Windows.Forms.DialogResult]::Yes) { Write-Host ('✓ ' + $t.igen + ' — igen.'); exit 0 }
  exit 3
} catch {
  Write-Host ('· Az ablak nem nyílt meg (' + $_.Exception.Message + ') — itt kérdezem.')
}

# ===== A KONZOL (ha ablak nem nyitható) =====

if ([Console]::IsInputRedirected) {
  Write-Host '⚠ Itt nem tudok kérdezni (a bemenet átirányítva) — engedély nélkül nem megyek tovább.'
  exit 3
}
$v = Read-Host ($t.kerdes + ' (i/N)')
if ($v -match '^(i|igen)$') { exit 0 }
exit 3
