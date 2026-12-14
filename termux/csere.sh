#!/bin/sh
# termux/csere.sh

# Felelősség: ⭐⭐ D125 (D123 PR5) — A PROGRAM CSERÉJE A TELEFONON (Termux): a kártyáról telepítés (TK1) és a visszaút (TK5) — a
# `windows/csere.ps1` párja. A FUTÓ program (`koino.js` `programCsereje`) egy ideiglenes másolatból, leválasztva hívja — nem a kártya
# telepítője (egy régebbi kártyáé nem tudna cserélni, és ez a visszafordítás sem volna benne — D125).
#
# A MENET:
#   1. vár egy kicsit (a hívó felület még válaszol a lapnak), és leállítja a program mappájából futó koinot (az indító és a node);
#   2. CSERÉL: telepítésnél a régi a `-regi`-be (az előző generáció ilyenkor törlődik), az új (`-uj`) a helyére; visszaútnál a
#      mostani és a `-regi` helyet cserél. ⭐ A `.git` MINDIG a helyén lévő programmal van (TK1): a `~/koino` a telepítő sor sekély
#      klónja — ha a git-tár a programmal megy, a sor később is a GitHubról frissít (`git reset` a legújabbra);
#   3. ELINDÍTJA a helyén lévőt a háttérben (`nohup … termux/indit.sh` — a régi Termux-ablakban a régi koino leállt; a lap
#      magától újratöltődik), és ⭐ VÁR, hogy feleljen (a felület portja, legfeljebb 30 mp — TK5); ha nem felel, a régit teszi vissza
#      (a nem induló a `-hibas`-ba), és azt indítja;
#   4. kimondja: a naplóba (`<adat>/telepites.log`) és az eredményt (`<adat>/telepites.json`).
#
# Hívás: sh csere.sh <helye> <uj> <regi> <adat> <port> telepites|vissza  (a kód és a kártya: KOINO_CSERE_KOD, KOINO_CSERE_KARTYA)
# Csak POSIX sh (a Termux `sh`-ja dash). ⚠️ `pkill` nélkül (a `procps` hiányában) a futó koinot nem tudja leállítani — kimondja.

HELYE="$1"
UJ="$2"
REGI="$3"
ADAT="$4"
PORT="${5:-7499}"
MOD="${6:-telepites}"
# a kód és a kártya neve a környezetből (a windowsos párjához igazodva)
KOD="${KOINO_CSERE_KOD:-}"
KARTYA="${KOINO_CSERE_KARTYA:-}"
VARAKOZAS="${KOINO_CSERE_VARAKOZAS:-30}"
NAPLO="$ADAT/telepites.log"
mkdir -p "$ADAT"

naplo() {
  echo "$(date '+%Y-%m-%d %H:%M:%S') $1" >> "$NAPLO"
  echo "$1"
}

# Az eredmény a lapnak és a parancsnak (JSON — a mondat idézőjelei és visszaperjelei védve).
eredmeny() {
  m=$(printf '%s' "$2" | sed 's/\\/\\\\/g; s/"/\\"/g')
  v=false
  [ "$MOD" = vissza ] && v=true
  printf '{"allapot":"%s","mondat":"%s","mikor":%s000,"kod":"%s","kartya":"%s","vissza":%s,"helye":"%s"}' \
    "$1" "$m" "$(date +%s)" "$KOD" "$KARTYA" "$v" "$HELYE" > "$ADAT/telepites.json"
  naplo "$2"
}

# A program mappájából futó koino leállítása: az indító és a node (a `telepit.sh` ugyanígy).
leallitas() {
  if ! command -v pkill >/dev/null 2>&1; then
    naplo "· pkill nélkül a futó koinot nem tudom leállítani (pkg install procps)"
    return 0
  fi
  pkill -TERM -f "$HELYE/termux/indit.sh" 2>/dev/null
  pkill -TERM -f "$HELYE/koino.js" 2>/dev/null
  i=0
  while [ "$i" -lt 20 ] && pgrep -f "$HELYE/koino.js" >/dev/null 2>&1; do
    sleep 0.5
    i=$((i + 1))
  done
  pkill -KILL -f "$HELYE/koino.js" 2>/dev/null
  return 0
}

# ⭐⭐ D132 (④ (A) — Csaba: a „↩ Vissza” több próba után is az EREDETIRE visz): a kipróbált változat (a fejlesztési másolatból —
# `telepit kiprobal`) a mappájában egy jelölőt hordoz. Ha a HELYÉN lévő program ilyen próba, egy új csere nem a `-regi`-be teszi
# (ott az eredeti marad), hanem félre, a `-probalt`-ba (a forrása a fejlesztési másolatban megvan); a visszaút egy próbáról a próbát
# teszi félre, és az eredetit a helyére. A `.git` mindig a legújabb NEM-próba programmal megy (a próba nem viszi — különben a futó
# próba a régi git-index szerint csomagolná a kódját, és az AI új fájljai kimaradnának a kártyáról).
PROBA_JEL=".koino-proba"
proba_e() {
  [ -f "$1/$PROBA_JEL" ]
}

# A `.git` a helyén lévő programmal megy (ha az egyiknél van, és a másiknál nincs).
git_atvitele() {
  if [ -d "$1/.git" ] && [ ! -e "$2/.git" ]; then mv "$1/.git" "$2/.git"; fi
}

# ⭐⭐ D139 (2026-12-14): a `.git` INDEXE a helyén lévő program fájljaihoz igazítva. A program a saját kódját a git-index szerint
# csomagolja (`js/tar/kodCsomag.js` `programFajljai`: `git ls-files`) — egy csere (a kártyáról, a GitHubról) után az index a RÉGI
# program fájljait sorolná, és az új fájlok kimaradnának a nevéből (a futó program „más”-nak látszana, mint ami a GitHubon van). A
# `git add -A` csak az indexet írja: a HEAD és a fájlok maradnak (a telepítő sor `git reset --hard`-ja később úgyis a GitHubéra
# állít). Git nélkül, vagy ha a `.git` nem git-tár, kimarad (kimondva a naplóban).
git_index_igazitasa() {
  if [ -d "$1/.git" ] && command -v git >/dev/null 2>&1; then
    git -C "$1" add -A >/dev/null 2>&1 || naplo "· ⚠ a git-index nem igazítható ($1)"
  fi
}

# Két mappa helyet cserél — egy átmeneti néven át (a `.git` a helyén maradó programmal).
helycsere() {
  git_atvitele "$1" "$2"
  rm -rf "$1-csere"
  mv "$1" "$1-csere" || return 1
  if ! mv "$2" "$1"; then mv "$1-csere" "$1"; return 1; fi
  mv "$1-csere" "$2" || return 1
  return 0
}

inditas() {
  nohup sh "$HELYE/termux/indit.sh" > "$ADAT/indit.log" 2>&1 &
}

# Felel-e a felület (a portja nyitva) — a Node kérdezi (a Termuxban mindig van; a curl nem biztos).
felel() {
  i=0
  while [ "$i" -lt $(( $1 * 2 )) ]; do
    if node -e "require('net').connect($PORT,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))" \
      >/dev/null 2>&1; then
      return 0
    fi
    sleep 0.5
    i=$((i + 1))
  done
  return 1
}

# ===== 1. a leállítás =====
# (a hívó felület előbb válaszol a lapnak — a windowsos párján mérve: 1,5 mp kevés volt)
sleep 4
if [ "$MOD" = vissza ]; then naplo "A csere kezdete (vissza az előző programra)"; else naplo "A csere kezdete (telepítés: $UJ)"; fi
leallitas
naplo "· a futó koino leállítva"

# ===== 2. a csere =====
FELRE="$HELYE-probalt"
VISSZA_PROBABOL=""
if [ "$MOD" = vissza ]; then
  if [ ! -d "$REGI" ]; then eredmeny bukott "⚠ A csere nem sikerült: nincs előző program ($REGI) — a mostani indul újra"; inditas; exit 1; fi
  if proba_e "$HELYE"; then
    # ⭐ D132 (④ (A)): vissza egy próbáról — a próba félre, az eredeti (a .git-tel) a helyére
    VISSZA_PROBABOL=1
    rm -rf "$FELRE"
    if ! mv "$HELYE" "$FELRE"; then eredmeny bukott "⚠ A csere nem sikerült — a mostani program indul újra"; inditas; exit 1; fi
    if ! mv "$REGI" "$HELYE"; then
      mv "$FELRE" "$HELYE"
      eredmeny bukott "⚠ A csere nem sikerült — a mostani program indul újra"; inditas; exit 1
    fi
  elif ! helycsere "$HELYE" "$REGI"; then eredmeny bukott "⚠ A csere nem sikerült — a mostani program indul újra"; inditas; exit 1; fi
else
  if [ ! -f "$UJ/koino.js" ]; then eredmeny bukott "⚠ A csere nem sikerült: az új program nincs meg ($UJ) — a régi indul újra"; inditas; exit 1; fi
  if proba_e "$HELYE"; then
    # ⭐ D132 (④ (A)): a helyén egy PRÓBA — félre (a -probalt-ba), a -regi-ben az eredeti marad; a nem-próba új a .git-et viszi
    rm -rf "$FELRE"
    proba_e "$UJ" || git_atvitele "$REGI" "$UJ"
    if ! mv "$HELYE" "$FELRE"; then
      proba_e "$UJ" || git_atvitele "$UJ" "$REGI"
      eredmeny bukott "⚠ A csere nem sikerült (a mostani mappa nem mozdult) — a mostani program indul újra"; inditas; exit 1
    fi
    if ! mv "$UJ" "$HELYE"; then
      mv "$FELRE" "$HELYE"
      proba_e "$UJ" || git_atvitele "$UJ" "$REGI"
      eredmeny bukott "⚠ A csere nem sikerült (az új nem került a helyére) — a mostani program indul újra"; inditas; exit 1
    fi
  else
    rm -rf "$REGI"
    # ⭐ D132 (④ (A)): a próba nem viszi a .git-et (az a -regi-be megy, az eredetivel)
    proba_e "$UJ" || git_atvitele "$HELYE" "$UJ"
    if ! mv "$HELYE" "$REGI"; then
      git_atvitele "$UJ" "$HELYE"
      eredmeny bukott "⚠ A csere nem sikerült (a régi mappa nem mozdult) — a régi program indul újra"; inditas; exit 1
    fi
    if ! mv "$UJ" "$HELYE"; then
      mv "$REGI" "$HELYE"
      git_atvitele "$UJ" "$HELYE"
      eredmeny bukott "⚠ A csere nem sikerült (az új nem került a helyére) — a régi program indul újra"; inditas; exit 1
    fi
  fi
fi
naplo "· a mappák kicserélve"
git_index_igazitasa "$HELYE"

# ===== 3. az indítás és a vizsga (TK5) =====
inditas
if felel "$VARAKOZAS"; then
  if [ -n "$VISSZA_PROBABOL" ]; then eredmeny kesz "✓ Visszaálltál az eredeti programra — a kipróbált változat félretéve: $FELRE (a forrása a fejlesztési másolatban)"
  elif [ "$MOD" = vissza ]; then eredmeny kesz "✓ Visszaálltál az előző programra — a mostani a következő cseréig: $REGI"
  elif proba_e "$HELYE"; then eredmeny kesz "✓ A kipróbált program fut — az eredeti megmaradt: $REGI (↩ Vissza: az eredetire)"
  # ⭐ D139: kártya nélkül (a GitHubról frissítés) nem „a kártyáról telepített”
  elif [ -z "$KARTYA" ]; then eredmeny kesz "✓ A frissített program fut — az előző a következő cseréig: $REGI"
  else eredmeny kesz "✓ A kártyáról telepített program fut — az előző a következő cseréig: $REGI"; fi
  exit 0
fi

naplo "⚠ Az új program $VARAKOZAS mp alatt nem felelt — visszateszem a régit"
leallitas
if [ -n "$VISSZA_PROBABOL" ]; then
  # ⭐ D132 (④ (A)): az eredeti nem indult — a próba vissza a helyére, az eredeti a -regi-be
  NEM_INDULO="$REGI"
  { mv "$HELYE" "$REGI" && mv "$FELRE" "$HELYE"; } || { eredmeny bukott "⚠ Az eredeti nem indult, és a próbát sem tudtam visszatenni"; exit 1; }
elif [ "$MOD" = vissza ]; then
  NEM_INDULO="$REGI"
  helycsere "$HELYE" "$REGI" || { eredmeny bukott "⚠ Az új program nem indult, és a régit sem tudtam visszatenni"; exit 1; }
else
  NEM_INDULO="$HELYE-hibas"
  rm -rf "$NEM_INDULO"
  git_atvitele "$HELYE" "$REGI"
  { mv "$HELYE" "$NEM_INDULO" && mv "$REGI" "$HELYE"; } || { eredmeny bukott "⚠ Az új program nem indult, és a régit sem tudtam visszatenni"; exit 1; }
fi
git_index_igazitasa "$HELYE"
inditas
if felel "$VARAKOZAS"; then
  eredmeny visszafordult "⚠ Az új program $VARAKOZAS mp alatt nem felelt — a régi fut újra (a nem induló: $NEM_INDULO; a felület naplója: $ADAT/felulet.log)"
  exit 2
fi
eredmeny bukott "⚠ Az új program nem felelt, és a visszatett régi sem — a felület naplója: $ADAT/felulet.log"
exit 1
