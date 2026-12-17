#!/bin/sh
# termux/telepit.sh

# Felelősség: AZ ELSŐ INDÍTÁS a telefonon (Termux) — a bemásolt egy sor a letöltés után ezt hívja: ellenőrzi, hogy a Node tud-e
# Ed25519-et (a koino minden műveletet aláír — ha ez nincs meg, semmi más nem számít), a Termux PATH-jára teszi a `koino`
# parancsot (a további indításhoz és a program parancsaihoz), és elindítja (`indit.sh`).
#
# A bemásolandó sor (docs/telepites_telefon.md, „A legegyszerűbb út”; ⭐ D122: a meghívó a végén — a lap „Meghívóim” ablaka adja):
#   yes | pkg upgrade && pkg install -y nodejs git procps && { if [ -d ~/koino ]; then git -C ~/koino fetch --depth 1
#   origin main && git -C ~/koino reset --hard FETCH_HEAD || echo …; else git clone --depth 1
#   https://github.com/Biszt/koino.git ~/koino; fi; } && sh ~/koino/termux/telepit.sh
#
# ⭐ 2026-11-06: a P2P koino saját tárban él (`Biszt/koino`, a program a tár gyökere), a telefonon a `~/koino` mappában. A régi
# helyről (`~/koino_1.1/koino`) futó koinot is leállítja (a költözés), és a `koino` parancs ezután az új helyre mutat; a régi
# mappát nem bántja (ha már nem kell: rm -rf ~/koino_1.1).
#
# ⭐⭐ D123 (PR7): a sor a már telepített programot FRISSÍTI is (a git a program mappáját a legújabbra állítja — az adat a
# `~/koino-adat`-ban, a mappán kívül: nem érinti), és ez a szkript már az új kód: ha egy másik Termux-ablakban még a régi koino fut,
# leállítja (lent, „A FUTÓ KOINO LEÁLLÍTÁSA”). `KOINO_INDITAS=nem`: a telepítő nem indítja el a programot (a próbáknak).
# ⚠️ A program magától nem frissül (csak ha a sort bemásolod): hogy melyik kódot futtatja egy koino, az a közösség dolga (a
# koino-verzió kártya, D119 — és ha a gépeden más a számítás magja, mint amivel a koino létrejött, a lap kimondja: D123).

KONYVTAR=$(cd "$(dirname "$0")/.." && pwd)

if [ -z "$PREFIX" ] || [ ! -d "$PREFIX/bin" ]; then
  echo "Ez a telepítő a Termuxnak készült (a \$PREFIX nincs beállítva). Számítógépen: node koino.js felulet"
  exit 1
fi

# ===== A VIZSGA: tud-e a Node Ed25519-et? =====
if ! node -e "crypto.subtle.generateKey({name:'Ed25519'},true,['sign','verify']).then(()=>process.exit(0),()=>process.exit(1))"; then
  echo "⚠ A telefon Node-ja nem tud Ed25519-aláírást — a koino így nem futhat. Frissítsd: pkg upgrade nodejs"
  exit 1
fi
echo "✓ A Node tud Ed25519-et ($(node -v))"

# ===== ⭐⭐ D136 (④): AZ ENGEDÉLY — a telepítő minden további lépése előtt =====
#
# Csaba (2026-12-10): „a meghívó bemásolása, és a telepítés közé, is szeretném ha … megmutatná a teljes programot(mappák fájlok) és
# elmondja hogy telepítés után hogyan és mennyire fogja használni az eszközt, és csak engedéllyel telepűlne.” Termuxon a terminálban
# (TE4 (A) — nincs ablak): a program kiírja a képet (a szöveg EGY forrásból: `js/telepites/engedelySzoveg.json` — a Windows-ablaké
# is), és a kódjával mondja, kell-e kérdezni: 10 — a teljes kép (egy friss letöltés), 11 — csak a változás (TE5 (B): frissítéskor,
# a legutóbb engedélyezett változathoz képest), 0 — nincs mit kérdezni (ugyanaz a változat, amit már engedélyeztél).
# ⚠️ A telepítő sor a csomagokat (nodejs, git, procps) és a programot a kérdés ELŐTT teszi fel (a sor nem változik — a régi
# meghívókban is ez van). Nemmel: egy friss letöltésnél a program törlődik (csak a sor helyén, a `~/koino`-ban), és a csomagokra,
# amiket a koino sora tett fel, rákérdez (TE3 — alapból maradnak); egy frissítésnél a mostani változat áll vissza, és az indul.
# `KOINO_ENGEDELY`: `igen`/`nem` — a képet kiírja, és kérdés nélkül így válaszol (a próbáknak, egy szkriptnek); `megadva` — már
# megkérdeztük (a visszaállított változat telepítője így folytat).
# ⛔ Egy függvényben (a végén `exec`/`exit`): a sh a szkriptet menet közben olvassa — a visszaállítás után a fájl már a régi
# változaté, de a függvény teste addigra be van olvasva.
engedely_kerdese() {
  [ "$KOINO_ENGEDELY" = "megadva" ] && return 0
  KOINO_ADAT="${KOINO_ADAT:-$HOME/koino-adat}" node "$KONYVTAR/koino.js" telepites engedely
  kor=$?
  [ "$kor" = 0 ] && return 0
  if [ "$kor" != 10 ] && [ "$kor" != 11 ]; then
    echo "⚠ Az engedély-kérdés nem jelent meg (kód: $kor) — nem telepítek. Másold be újra a sort."
    exit 1
  fi
  valasz=""
  case "$KOINO_ENGEDELY" in igen|nem) valasz="$KOINO_ENGEDELY"; echo "(KOINO_ENGEDELY=$valasz)" ;; esac
  while [ -z "$valasz" ]; do
    if [ "$kor" = 10 ]; then printf '(i = igen, n = nem, l = a teljes lista) '; else printf '(i = igen, n = nem) '; fi
    v=""
    read -r v </dev/tty 2>/dev/null || echo
    case "$v" in
      i|I|igen|Igen) valasz=igen ;;
      l|L) if [ "$kor" = 10 ]; then KOINO_ADAT="${KOINO_ADAT:-$HOME/koino-adat}" node "$KONYVTAR/koino.js" telepites engedely lista; else valasz=nem; fi ;;
      *) valasz=nem ;;
    esac
  done
  if [ "$valasz" = "igen" ]; then
    KOINO_ENGEDELY=megadva
    export KOINO_ENGEDELY
    return 0
  fi
  # ----- a „nem” -----
  csomagok=""
  [ "$kor" = 10 ] && csomagok=$(node "$KONYVTAR/koino.js" telepites csomagok 2>/dev/null)
  KOINO_ADAT="${KOINO_ADAT:-$HOME/koino-adat}" node "$KONYVTAR/koino.js" telepites elutasitas
  if [ $? = 20 ]; then
    # a mostani változat állt vissza — annak a telepítője folytat (a meghívóval)
    KOINO_ENGEDELY=megadva
    export KOINO_ENGEDELY
    exec sh "$KONYVTAR/termux/telepit.sh" "$@"
  fi
  torlendo=""
  for cs in $csomagok; do
    printf 'A(z) %s csomagot a koino telepítő sora tette fel — más program is használhatja. Törlöm? (i/N) ' "$cs"
    v=""
    read -r v </dev/tty 2>/dev/null || echo
    case "$v" in i|I|igen|Igen) torlendo="$torlendo $cs" ;; esac
  done
  # shellcheck disable=SC2086
  [ -n "$torlendo" ] && pkg uninstall -y $torlendo
  exit 0
}
engedely_kerdese "$@"

# ⭐⭐ D136 (①): A TELEPÍTÉS FELJEGYZÉSE (`koino-adat/telepitesi-feljegyzes.json`) — a nodejs, git, procps csomagot a koino tette-e fel: a
# meghívó egysoros parancsa telepíti őket, e telepítő ELŐTT, ezért a csomagkezelő naplója mondja meg. A törlés ebből mondja meg a
# kérdésében (a csomagokat sosem törli magától — más is használhatja). A hibája a telepítést nem állítja meg.
KOINO_ADAT="${KOINO_ADAT:-$HOME/koino-adat}" node "$KONYVTAR/koino.js" telepites feljegyez rendszer=termux || true

# ===== ⭐ D123 (PR7): A FUTÓ KOINO LEÁLLÍTÁSA =====
#
# Ha egy másik Termux-ablakban még fut a koino (ebből a mappából), az a régi kódot futtatja, és a felület portját is fogja — ezért
# leállítjuk: az indítót és a két folyamatot TERM-mel (az indító csapdája a sajátjait is leállítja, és az ébren tartást elengedi),
# ami 10 mp után is fut, azt erővel. A `pkill` a `procps` csomagé (a telepítő sor hozza); ha nincs, a felület induláskor kimondja,
# hogy egy koino már fut. ⭐ A költözés: a régi tár helyéről (`~/koino_1.1/koino`) futót is.
futo_koino_leallitasa() {
  if pgrep -f "$1/koino.js" >/dev/null 2>&1 || pgrep -f "$1/termux/indit.sh" >/dev/null 2>&1; then
    pkill -TERM -f "$1/termux/indit.sh" 2>/dev/null
    pkill -TERM -f "$1/koino.js" 2>/dev/null
    i=0
    while pgrep -f "$1/koino.js" >/dev/null 2>&1 && [ "$i" -lt 20 ]; do
      sleep 0.5
      i=$((i + 1))
    done
    pkill -KILL -f "$1/koino.js" 2>/dev/null
    echo "· A futó koinot leállítottam ($1) — az új programmal indul újra."
  fi
}
if command -v pkill >/dev/null 2>&1; then
  futo_koino_leallitasa "$KONYVTAR"
  [ "$KONYVTAR" != "$HOME/koino_1.1/koino" ] && futo_koino_leallitasa "$HOME/koino_1.1/koino"
fi

# ===== A `koino` PARANCS =====
cat > "$PREFIX/bin/koino" <<EOF
#!$PREFIX/bin/sh
exec sh "$KONYVTAR/termux/indit.sh" "\$@"
EOF
chmod 700 "$PREFIX/bin/koino"
echo "✓ Telepítve. A következő indításhoz elég ennyi: koino  (a futó program lapja: koino lap)"

# ===== ⭐ A KEZDŐKÉPERNYŐ „koino” GOMBJA (Csaba, 2026-12-15: „a telefonon, nem hozott, létre ikont.” → „Termux:Widget-tel”) =====
#
# A Termux a ~/.shortcuts mappa parancsfájljait a kezdőképernyőre teheti (Termux:Widget — a Google Play-es Termuxban beépítve, máshol
# a Termux:Widget alkalmazás): a „koino” gomb megnyitja a futó koino lapját, vagy ha nem fut, elindítja — mint Windowson az asztali ikon.
# A fájl második sora a programot nevezi meg: a törlés (`eltavolitas`) erről ismeri fel, hogy a miénk.
# ⚠️ (2026-12-15 este, Csaba: „a telefonon, nem jött létre az ikon”) A Widgetek között a Termux alatt NEM „koino” áll, hanem két elem:
# „Widget” (a parancsfájlok listája) és „Shortcut” (egy ikon — a forrás: termux-play-store/termux-apps, TermuxCreateShortcutActivity);
# a „Shortcut” letételekor nyílik a lista, abból a „koino”. Az útmutatás ezt mondja ki.
if mkdir -p "$HOME/.shortcuts" && chmod 700 "$HOME/.shortcuts"; then
  cat > "$HOME/.shortcuts/koino" <<EOF
#!$PREFIX/bin/sh
# koino — a kezdőképernyő gombja (a telepítő írta: $KONYVTAR/termux/telepit.sh)
"$PREFIX/bin/koino" lap >/dev/null 2>&1 || exec "$PREFIX/bin/koino"
EOF
  chmod 700 "$HOME/.shortcuts/koino"
  echo "✓ A kezdőképernyőre tehetsz egy „koino” ikont: tartsd nyomva a kezdőképernyő egy üres helyét → Widgetek → Termux → a „Shortcut”"
  echo "  elemet húzd a kezdőképernyőre → a listában koppints a „koino”-ra (ha a telefon kérdezi: Hozzáadás)."
fi

# ===== ⭐ A KATTINTHATÓ CÍMEK (Csaba, 2026-11-09: „tudjuk őket kattínthatóvá tenni, hogy ne keljen kimásólni?”) =====
#
# A Termux a kiírt címet koppintásra megnyitja, ha a beállításaiban `terminal-onclick-url-open = true` (Termux 0.118 óta) — e nélkül
# csak hosszú nyomás → „More…” → „Select URL”. Ha a beállítás még nincs a fájlban, felvesszük; ha valaki kimondta (akár `false`-ra),
# nem nyúlunk hozzá.
TULAJDONSAGOK="$HOME/.termux/termux.properties"
if ! grep -q "^[[:space:]]*terminal-onclick-url-open" "$TULAJDONSAGOK" 2>/dev/null; then
  if mkdir -p "$HOME/.termux" \
      && printf '\n# koino (2026-11-09): a kiírt címek koppintásra megnyílnak\nterminal-onclick-url-open = true\n' >> "$TULAJDONSAGOK"; then
    echo "✓ A Termuxban a kiírt címek mostantól koppintásra megnyílnak."
    command -v termux-reload-settings >/dev/null 2>&1 && termux-reload-settings
  fi
fi
echo
if [ "$KOINO_INDITAS" = "nem" ]; then
  echo "(KOINO_INDITAS=nem — nem indítom el)"
  exit 0
fi

# ⭐ Csaba (2026-12-06): „az első telepítéskor még se nyissa meg a böngészőt automatikusan, hanem csak ha rákattintanak a linkre” —
# a telepítő sor után az indító csak kiírja a címet (koppintásra nyílik — fent bekapcsoltuk); a későbbi indítások (`koino`) megnyitják.
KOINO_BONGESZO=kattintasra
export KOINO_BONGESZO
# ⭐ D122: a meghívó (ha a telepítő sor végén ott van) az indítóhoz megy — az fogadja el
exec sh "$KONYVTAR/termux/indit.sh" "$@"
