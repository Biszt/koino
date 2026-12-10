#!/bin/sh
# termux/eltavolitas.sh

# Felelősség: ⭐⭐ D136 (②) — A KOINO TÖRLÉSE A TELEFONON (Termux) — a `windows/eltavolitas.ps1` párja. A futó program (`koino.js` —
# az `eltavolitas` parancs vagy a lap) az átmeneti mappába (`$TMPDIR`) másolja ezt a szkriptet és mellé a TERVÉT
# (`js/telepites/eltavolitas.js` `tervSzovege` — soronként `<mi>`TAB`<érték>`), és elindítja: a parancsból az előtérben (a
# terminálban látod), a lapról a háttérben (a kimenete a Termux-ablakba, ahol a koino futott — az indító adja: `KOINO_TTY`).
#
# A MENET:
#   1. vár egy kicsit (a hívó felület még válaszol a lapnak), és leállítja a program mappájából futó koinot (az indító és a node —
#      mint a `telepit.sh`; a `kivetel` folyamatot nem: a parancs, ami az előtérben vár rá);
#   2. TÖRÖL: a terv mappáit és fájljait; a `termux.properties`-ből a koino sorát (a saját megjegyzése azonosítja — és az utána
#      álló beállítást);
#   3. ⭐ a csomagokat CSAK ha a tervben vannak (TE3 — a kérdésre igent mondtál): `pkg uninstall`;
#   4. egy koino törlése után ÚJRAINDÍTJA a programot (a háttérben — mint a `csere.sh`);
#   5. kimondja, mi történt, és a tervét és magát is törli.
# Hívás: sh eltavolitas.sh <a terv fájlja>. Csak POSIX sh (a Termux `sh`-ja dash). ⚠️ `pkill` nélkül (a `procps` hiányában) a futó
# koinot nem tudja leállítani — kimondja.

TERV="$1"
TAB=$(printf '\t')
[ -f "$TERV" ] || { echo "⚠ A törlés terve nincs meg: $TERV"; exit 1; }

# A terv egy fajtájú értékei (a második mezőtől)
ertekek() {
  grep "^$1$TAB" "$TERV" | cut -f2-
}

KOR=$(ertekek kor | head -n 1)
PROGRAM=$(ertekek leallit | head -n 1)
KIVETEL=$(ertekek kivetel | head -n 1)
HIBAK=0

echo
if [ "$KOR" = koino ]; then echo "EGY KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL"; else echo "A KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL"; fi
echo

# ===== 1. a leállítás =====
sleep "${KOINO_ELTAVOLITAS_VARAKOZAS:-4}"
futok() {
  { pgrep -f "$PROGRAM/termux/indit.sh"; pgrep -f "$PROGRAM/koino.js"; } 2>/dev/null | while read -r p; do
    [ "$p" = "$KIVETEL" ] || [ "$p" = "$$" ] || echo "$p"
  done
}
if [ -n "$PROGRAM" ]; then
  if command -v pgrep >/dev/null 2>&1; then
    LISTA=$(futok)
    if [ -n "$LISTA" ]; then
      for p in $LISTA; do kill -TERM "$p" 2>/dev/null; done
      i=0
      while [ "$i" -lt 20 ] && [ -n "$(futok)" ]; do
        sleep 0.5
        i=$((i + 1))
      done
      for p in $(futok); do kill -KILL "$p" 2>/dev/null; done
      echo "· A futó koinot leállítottam."
    fi
  else
    echo "· pgrep nélkül a futó koinot nem tudom leállítani (pkg install procps) — ha fut, a mappája most törlődik alóla."
  fi
fi

# ===== 2. a törlés =====
ertekek mappa > "$TERV.torol"
ertekek fajl >> "$TERV.torol"
while IFS= read -r UT; do
  [ -n "$UT" ] || continue
  [ -e "$UT" ] || [ -L "$UT" ] || continue
  rm -rf -- "$UT" 2>/dev/null
  if [ -e "$UT" ]; then
    HIBAK=$((HIBAK + 1))
    echo "⚠ Nem sikerült törölni: $UT"
  else
    echo "✓ Törölve: $UT"
  fi
done < "$TERV.torol"
rm -f "$TERV.torol"

# A `termux.properties` koino-sora: a megjegyzés (a terv harmadik mezője), az utána álló beállítás, és az előttük álló üres sor —
# ahogy a telepítő írta. Más sorhoz nem nyúlunk.
ertekek termux-sor | while IFS="$TAB" read -r FAJL JEL; do
  [ -f "$FAJL" ] || continue
  awk -v jel="$JEL" '
    kihagy { kihagy = 0; if ($0 ~ /^[[:space:]]*terminal-onclick-url-open[[:space:]]*=/) next }
    $0 == jel { kihagy = 1; ures = 0; next }
    { if (ures) print ""; ures = 0 }
    $0 == "" { ures = 1; next }
    { print }
    END { if (ures) print "" }
  ' "$FAJL" > "$FAJL.koino-uj" && mv "$FAJL.koino-uj" "$FAJL" && echo "✓ A Termux beállításából a koino sora kivéve: $FAJL"
  command -v termux-reload-settings >/dev/null 2>&1 && termux-reload-settings
done

# ===== 3. a csomagok — csak ha kérted (TE3) =====
CSOMAGOK=$(ertekek csomag | cut -f1 | tr '\n' ' ')
if [ -n "$(echo "$CSOMAGOK" | tr -d ' ')" ]; then
  echo "· A csomagok törlése: $CSOMAGOK"
  # shellcheck disable=SC2086
  yes | pkg uninstall $CSOMAGOK
  for c in $CSOMAGOK; do
    if dpkg -s "$c" >/dev/null 2>&1; then
      HIBAK=$((HIBAK + 1))
      echo "⚠ A(z) $c megmaradt — később: pkg uninstall $c"
    else
      echo "✓ Törölve: a(z) $c csomag"
    fi
  done
fi

# ===== 4. egy koino után: az újraindítás =====
ertekek inditas | while IFS= read -r P; do
  if [ -f "$P/termux/indit.sh" ]; then
    echo "· A koino újraindul a háttérben — a lapja: koino lap"
    nohup sh "$P/termux/indit.sh" > /dev/null 2>&1 &
  else
    echo "⚠ Az indító nincs meg — a koinot így indíthatod: koino"
  fi
done

# ===== 5. a vége =====
echo
if [ "$HIBAK" -gt 0 ]; then
  echo "A törlés véget ért — $HIBAK dolog maradt (fent)."
elif [ "$KOR" = koino ]; then
  echo "✓ A koino törölve erről a készülékről."
else
  echo "✓ A koino törölve erről a készülékről. Köszönjük, hogy itt voltál."
fi
rm -f "$TERV" "$0"
[ "$HIBAK" -gt 0 ] && exit 1
exit 0
