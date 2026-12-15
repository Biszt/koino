#!/bin/sh
# termux/indit.sh

# Felelősség: A KOINO EGY PARANCCSAL A TELEFONON (Termux) — a két folyamat (az őrjárat és a felület) indítása, a lap
# megnyitása a böngészőben, és a leállítás egy Ctrl+C-vel. Csaba (2026-11-01): „a d30-as szabályt ne rugjuk fel. maradjon a
# termux. megtudjuk oldani, hogy 1 parancs csomag bemásolássával a termuxban elég legyen?”
#
# ⭐ A program szerkezete nem változik (CS5 (A): két külön folyamat, a felület nem indít őrjáratot) — ez csak a telefonos
# indítás kényelme: a `koino` parancs (a `telepit.sh` teszi a Termux PATH-jára) ezt hívja.
#
# ⭐ HA MÉG NINCS KOINO: csak a felület indul; a lapon csatlakozol egy koinohoz („🔗 Csatlakozás egy koinohoz…”, a felület
# saját becenevével), és amint a becenév a koino nevére mutat, az őrjárat magától elindul. ⚠️ Előbb nem: a jegyzetlen
# becenévvel az őrjárat egy üres, régi alakú koinot nyitna (a ⑦ terepi próba 2. lelete).
#
# ⭐ ARGUMENTUMMAL a program parancsa fut, ugyanazzal az adat-mappával: `koino belep`, `koino meghiv <horgony>`, `koino ter`.
# ⭐ `koino lap`: a futó program lapja (a címe a felület naplójából — egy csere után is), megnyitva.
# ⭐⭐ D122: ha az első argumentum egy MEGHÍVÓ (`koino-meghivo:2:…` — a meghívó telepítő sorának vége), előbb elfogadja (csatlakozás,
# a meghívó készüléke társnak, belépés), aztán indul: a lap már a koinoban nyílik, és a következő csere után tag vagy.
#
# Beállítható (környezet): KOINO_ADAT (alapból ~/koino-adat), KOINO_AZONOSITO (a becenév, alapból sajat), KOINO_ORJARAT_PORT
# (7373), KOINO_FELULET_PORT (7499), KOINO_KOR (az őrjárat köre percben, 5 — mint a laptopon: a felület is ezt indítja), KOINO_BONGESZO (üres: a lap magától megnyílik;
# `kattintasra`: csak kiírja, ha a cím koppintható — a telepítő sor után; `nem`: soha — a próbáknak).
# Csak POSIX sh (a Termux `sh`-ja dash). Hálózatot és rendszer-beállítást nem érint.

KONYVTAR=$(cd "$(dirname "$0")/.." && pwd)
PROGRAM="$KONYVTAR/koino.js"
KOINO_ADAT="${KOINO_ADAT:-$HOME/koino-adat}"
export KOINO_ADAT
# ⭐ A program ebből tudja, hogy a `koino` parancs indította — a lap a `koino …` alakú parancsot javasolja.
KOINO_INDITO=koino
export KOINO_INDITO
# ⭐⭐ D136 (②): a Termux-ablak (a terminál) — a lapról indított törlés ide írja ki, mi történt (a lap addigra leáll).
KOINO_TTY=$(tty 2>/dev/null) || KOINO_TTY=""
export KOINO_TTY
BECENEV="${KOINO_AZONOSITO:-sajat}"
ORJARAT_PORT="${KOINO_ORJARAT_PORT:-7373}"
FELULET_PORT="${KOINO_FELULET_PORT:-7499}"
KOR="${KOINO_KOR:-5}"   # ⭐ (Csaba, 2026-12-15: „5 perc mindenhol”) — a körök az órához igazodnak, egy ütemben

# ===== ⭐ D122: A MEGHÍVÓ (az első argumentum) =====
MEGHIVO=""
# ⭐⭐ D128 (④b — KF1 (A)): a PÁROSÍTÓ KÓD (`koino-parosit.1.…` — a kezelő készülék „📱 Készülékeim” ablaka vagy a `keszulek felvesz`
# adja a telepítő sor végén): ez a készülék a kezelőtől kapja a tanúsítványát — az azonosság kulcsa nélkül.
PAROSITO=""
case "$1" in
  *koino-meghivo:*) MEGHIVO="$1"; shift ;;
  koino-parosit.1.*) PAROSITO="$1"; shift ;;
esac

# ===== ⭐ `koino lap` — a FUTÓ program lapja (Csaba, 2026-11-09 — a PR5 terepi próbájának lelete) =====
#
# A lap jelszava indításonként új: egy csere (a kártyáról telepítés, a visszaút) után a régi fül nem jut tovább, és a háttérben
# induló program Androidon nem tud új fület nyitni (mérve: a füleid száma nem nőtt). Ez a parancs a futó felület naplójából veszi
# a címet, és megnyitja — ha a felület nem felel, kimondja.
if [ "$1" = "lap" ]; then
  CIM=$(grep -o "http://127.0.0.1:$FELULET_PORT/?kulcs=[A-Za-z0-9_-]*" "$KOINO_ADAT/felulet.log" 2>/dev/null | tail -n 1)
  if [ -z "$CIM" ] || ! node -e "require('net').connect($FELULET_PORT,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))" \
      >/dev/null 2>&1; then
    echo "⚠ A koino lapja most nem fut — indítás: koino"
    exit 1
  fi
  echo "A lap: $CIM"
  command -v termux-open-url >/dev/null 2>&1 && termux-open-url "$CIM"
  exit 0
fi

# ===== ARGUMENTUMMAL: a program parancsa =====
if [ $# -gt 0 ]; then
  exec node "$PROGRAM" "$@"
fi

mkdir -p "$KOINO_ADAT"
if [ -n "$PAROSITO" ]; then
  # ⭐ HA MÁR VAN AZONOSSÁG (Csaba, 2026-12-06 — a telefon a párosító kódot elutasította: „Ezen a készüléken már van azonosság”, és
  # az indító új kódot kért, ami nem segít; a kérdésre: „Kérdezzen rá”): a program egy meglévő azonosságot (`kulcs.json` — a program
  # is ezt nézi) csak kimondva ír felül. Itt megkérdezzük: igennél a régi adat-mappát FÉLRETESSZÜK (átnevezve, nem törölve — a régi
  # koinoidban ez a készülék nem fut tovább), és üres mappával párosítunk; nemnél semmihez nem nyúlunk, és kilépünk. Ha nincs, aki
  # feleljen (nem terminál), az „nem”.
  if [ -f "$KOINO_ADAT/kulcs.json" ]; then
    echo "· Ezen a készüléken már van egy korábbi koino-azonosság ($KOINO_ADAT)."
    echo "  A párosításhoz félre kell tenni: a mappát átnevezem, nem törlöm — a régi koinoidban ez a készülék nem fut tovább."
    printf "  Félreteszem? (i/n) "
    VALASZ=""
    read -r VALASZ || VALASZ=""
    case "$VALASZ" in
      i|I|igen|Igen|IGEN)
        REGI_ADAT="$KOINO_ADAT-regi-$(date +%Y%m%d-%H%M%S)"
        if ! mv "$KOINO_ADAT" "$REGI_ADAT"; then
          echo "⚠ A mappát nem sikerült átnevezni — semmihez nem nyúltam."
          exit 1
        fi
        mkdir -p "$KOINO_ADAT"
        echo "✓ Félretéve: $REGI_ADAT"
        ;;
      *)
        echo
        echo "· Rendben, a régi azonosságod a helyén maradt — a párosítás elmaradt. (Indítás a régivel: koino)"
        exit 0
        ;;
    esac
  fi
  echo "· A párosítás: ez a készülék a kezelő készülékedtől kapja a tanúsítványát…"
  # ⛔ Ha nem sikerül, NEM indulunk tovább: az indulás egy új azonosságot szülne (és a párosításhoz utána a felülírás kellene).
  if ! node "$PROGRAM" keszulek csatlakoz "$PAROSITO"; then
    echo "⚠ A párosítás most nem sikerült — a kezelő készülékeden kérj új kódot (📱 Készülékeim → Új készülék), és futtasd újra a sort."
    exit 1
  fi
fi
if [ -n "$MEGHIVO" ]; then
  echo "· A meghívó: csatlakozás és belépés…"
  node "$PROGRAM" csatlakoz "$MEGHIVO"     || echo "⚠ A meghívót most nem sikerült elfogadni — a lapon is beillesztheted („🔗 Csatlakozás egy koinohoz…”)."
fi
NAPLO_ORJARAT="$KOINO_ADAT/orjarat.log"
NAPLO_FELULET="$KOINO_ADAT/felulet.log"
ORJARAT=""
FELULET=""

# ===== A LEÁLLÍTÁS — mindkét folyamat, és az ébren tartás vége =====
#
# ⚠️ A háttérben indított folyamat egy nem interaktív héjban a Ctrl+C-t nem kapja meg (POSIX) — ezért a csapda állítja le.
leallitas() {
  [ -n "$ORJARAT" ] && kill "$ORJARAT" 2>/dev/null
  [ -n "$FELULET" ] && kill "$FELULET" 2>/dev/null
  command -v termux-wake-unlock >/dev/null 2>&1 && termux-wake-unlock
  echo
  echo "A koino leállt."
  exit "${1:-0}"
}
trap 'leallitas 0' INT TERM

# Van-e már koino a becenév alatt? (a `koino`, a `csatlakoz` és a lap csatlakozása jegyzi — `becenevek.json`)
van_koino() {
  grep -q "\"$BECENEV\"" "$KOINO_ADAT/becenevek.json" 2>/dev/null
}

# ⭐ Van-e koino MÁS becenév alatt? (Csaba, 2026-12-06 — a párosítás után a telefon „Még nincs koinod”-ot írt, pedig volt: a lap
# „🌱 Új koino…”-ja és a párosítás a koino nevét adja becenévnek, nem a `sajat`-ot.) Ezek őrjáratát a felület indítja (D132 ③a —
# az indulása után fél perccel), az indító csak kimondja.
van_mas_koino() {
  grep -q '"[A-Za-z0-9_-]\{43\}"' "$KOINO_ADAT/becenevek.json" 2>/dev/null
}

orjarat_indul() {
  node "$PROGRAM" orjarat "$KOR" "$ORJARAT_PORT" > "$NAPLO_ORJARAT" 2>&1 &
  ORJARAT=$!
  echo "✓ Az őrjárat fut ($ORJARAT_PORT-es kapu, $KOR percenként) — a naplója: $NAPLO_ORJARAT"
}

# ===== AZ INDÍTÁS =====

# Alvás közben a telefon a hálózatot és a programot is lelassítja — amíg a koino fut, ébren tartjuk.
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock

node "$PROGRAM" felulet "$FELULET_PORT" > "$NAPLO_FELULET" 2>&1 &
FELULET=$!
CIM=""
i=0
while [ -z "$CIM" ] && [ "$i" -lt 60 ]; do
  sleep 0.5
  i=$((i + 1))
  CIM=$(grep -o "http://127.0.0.1:$FELULET_PORT/?kulcs=[A-Za-z0-9_-]*" "$NAPLO_FELULET" 2>/dev/null | head -n 1)
  kill -0 "$FELULET" 2>/dev/null || break
done
if [ -z "$CIM" ]; then
  echo "⚠ A felület nem indult el (fut már egy koino? — akkor elég a böngészőben a régi lap). A naplója:"
  tail -n 5 "$NAPLO_FELULET"
  leallitas 1
fi
# ⭐ A CÍM KÜLÖN SORBAN, ZÖLDEN (Csaba, 2026-12-14: „korábban zőld vólt, ami tetszett” — a `koino.js felulet` így írja ki, de az
# indító a naplójába tereli, ezért itt mondjuk ki ugyanúgy). A szín csak terminálba megy (`-t 1`), a naplóba/próbába nem. A külön
# sor azért is kell, mert egy keskeny telefonon az előtag a címet két sorba törte.
echo "✓ A felület fut. Nyisd meg ezt a címet:"
if [ -t 1 ]; then printf '  \033[32m%s\033[0m\n' "$CIM"; else printf '  %s\n' "$CIM"; fi
# ⭐ A LAP MEGNYITÁSA (Csaba, 2026-12-06: „az első telepítéskor még se nyissa meg a böngészőt automatikusan, hanem csak ha
# rákattintanak a linkre”): a telepítő `KOINO_BONGESZO=kattintasra`-val hív — ha a Termux a kiírt címet koppintásra megnyitja (a
# `terminal-onclick-url-open` be van kapcsolva; a telepítő kapcsolja be), csak kiírjuk, és megmondjuk, hogyan nyílik. Ha nincs
# bekapcsolva (valaki `false`-ra állította), a cím nem koppintható — akkor megnyitjuk, különben másolni kellene. A `koino` parancs
# (üres) mindig megnyitja; `nem`: soha (a próbáknak).
if [ "$KOINO_BONGESZO" = "kattintasra" ] && grep -q "^[[:space:]]*terminal-onclick-url-open[[:space:]]*=[[:space:]]*true" \
    "$HOME/.termux/termux.properties" 2>/dev/null; then
  echo "  Megnyitás: koppints a címre."
elif [ "$KOINO_BONGESZO" != "nem" ]; then
  command -v termux-open-url >/dev/null 2>&1 && termux-open-url "$CIM"
fi

if van_koino; then
  orjarat_indul
elif van_mas_koino; then
  echo "· A koinod őrjáratát a lap indítja el, fél perc múlva."
else
  echo "· Még nincs koinod: a lapon csatlakozz egyhez („🔗 Csatlakozás egy koinohoz…”) — az őrjárat utána magától indul."
fi
echo "Leállítás: Ctrl+C"

# ===== A FIGYELÉS — a csatlakozásra vár, és kimondja, ha egy folyamat leállt =====
while :; do
  sleep 2
  if [ -z "$ORJARAT" ] && van_koino; then
    orjarat_indul
  fi
  if ! kill -0 "$FELULET" 2>/dev/null; then
    echo "⚠ A felület leállt. A naplója:"
    tail -n 5 "$NAPLO_FELULET"
    FELULET=""
    leallitas 1
  fi
  if [ -n "$ORJARAT" ] && ! kill -0 "$ORJARAT" 2>/dev/null; then
    echo "⚠ Az őrjárat leállt. A naplója:"
    tail -n 5 "$NAPLO_ORJARAT"
    ORJARAT=""
    leallitas 1
  fi
done
