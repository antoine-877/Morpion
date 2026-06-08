import "./style.css";

// 🎯 POINT D’ENTRÉE DU DOM
// On récupère le conteneur principal de l’application
const app = document.querySelector("#app");

/* =========================================================
   🧠 ÉTAT GLOBAL (STATE DU JEU)
   → c’est la mémoire centrale du jeu
   → toute la logique dépend de ces variables
========================================================= */

let board = []; // 🎲 grille 3x3 (source de vérité)
let joueurActuel = ""; // 🔄 joueur dont c’est le tour
let winner = ""; // 🏆 gagnant (vide = partie en cours)

// 👤 Symboles fixes des joueurs
const Player1 = "X"; // joueur humain
const Player2 = "O"; // IA

/* =========================================================
   🧱 INITIALISATION DU JEU
========================================================= */

// 🧱 Crée une grille vide (reset complet du plateau)
function initialiserBoard() {
  return [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];
}

// 🎲 Détermine aléatoirement qui commence
// → introduit de l’imprévisibilité
function choisirPremierJoueur() {
  return Math.random() < 0.5 ? Player1 : Player2;
}

/* =========================================================
   🖥️ RENDU DU JEU (UI)
========================================================= */

// 🎨 Transforme le board (JS) → HTML visible
function afficherBoard(board) {
  const game = document.querySelector("#game");

  // ⚠️ On recrée tout le DOM à chaque coup
  // → simple mais coûteux (acceptable ici)
  game.innerHTML = `
    <div class="board-grid">

      <!-- Ligne 0 -->
      <div class="cellule" data-row="0" data-col="0">${board[0][0]}</div>
      <div class="cellule" data-row="0" data-col="1">${board[0][1]}</div>
      <div class="cellule" data-row="0" data-col="2">${board[0][2]}</div>

      <!-- Ligne 1 -->
      <div class="cellule" data-row="1" data-col="0">${board[1][0]}</div>
      <div class="cellule" data-row="1" data-col="1">${board[1][1]}</div>
      <div class="cellule" data-row="1" data-col="2">${board[1][2]}</div>

      <!-- Ligne 2 -->
      <div class="cellule" data-row="2" data-col="0">${board[2][0]}</div>
      <div class="cellule" data-row="2" data-col="1">${board[2][1]}</div>
      <div class="cellule" data-row="2" data-col="2">${board[2][2]}</div>

    </div>
  `;
}

/* =========================================================
   🔄 GESTION DES TOURS
========================================================= */

// 🔁 Alterne entre joueur humain et IA
function nextPlayer() {
  joueurActuel = joueurActuel === Player1 ? Player2 : Player1;
}

/* =========================================================
   🤖 OUTILS IA (LOGIQUE PURE)
   → fonctions “cervelles” sans DOM
========================================================= */

// 📦 récupère toutes les cases libres
function getEmptyCells() {
  let cells = [];

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] === "") {
        cells.push([r, c]);
      }
    }
  }

  return cells;
}

// 🧠 vérifie si un symbole gagne
// → logique indépendante du DOM
function checkWin(symbol) {
  // 🔹 lignes
  for (let r = 0; r < 3; r++) {
    if (
      board[r][0] === symbol &&
      board[r][1] === symbol &&
      board[r][2] === symbol
    )
      return true;
  }

  // 🔹 colonnes
  for (let c = 0; c < 3; c++) {
    if (
      board[0][c] === symbol &&
      board[1][c] === symbol &&
      board[2][c] === symbol
    )
      return true;
  }

  // 🔹 diagonale principale
  if (
    board[0][0] === symbol &&
    board[1][1] === symbol &&
    board[2][2] === symbol
  )
    return true;

  // 🔹 diagonale secondaire
  if (
    board[2][0] === symbol &&
    board[1][1] === symbol &&
    board[0][2] === symbol
  )
    return true;

  return false;
}

/* =========================================================
   🎯 ACTION IA (UNE ACTION CONCRÈTE)
========================================================= */

// 🎯 applique un coup IA proprement
function jouerCoup(r, c) {
  // 🧠 modification de l’état
  board[r][c] = Player2;

  // 🖥️ mise à jour UI
  afficherBoard(board);

  // 🔁 réattache les events (car DOM recréé)
  ecouteurCellules();

  // 🏆 vérifie victoire après coup
  victoire();

  // 🔄 passe au joueur suivant si jeu continue
  if (winner === "") {
    nextPlayer();
  }
}

/* =========================================================
   🤖 IA STRATÉGIQUE (SYSTÈME DE PRIORITÉ)
========================================================= */

function iaJoue() {
  // ⛔ stop si partie terminée
  if (winner !== "") return;

  let empty = getEmptyCells();

  /* 🔥 PRIORITÉ 1 : gagner immédiatement */
  for (let [r, c] of empty) {
    board[r][c] = Player2; // test coup

    if (checkWin(Player2)) return jouerCoup(r, c);

    board[r][c] = ""; // rollback
  }

  /* 🛑 PRIORITÉ 2 : bloquer le joueur */
  for (let [r, c] of empty) {
    board[r][c] = Player1; // simulation adversaire

    if (checkWin(Player1)) {
      board[r][c] = Player2;
      return jouerCoup(r, c);
    }

    board[r][c] = "";
  }

  /* 🎯 PRIORITÉ 3 : centre (case stratégique) */
  if (board[1][1] === "") return jouerCoup(1, 1);

  /* 🪨 PRIORITÉ 4 : coins (stabilité stratégique) */
  const coins = [
    [0, 0],
    [0, 2],
    [2, 0],
    [2, 2],
  ];

  for (let [r, c] of coins) {
    if (board[r][c] === "") return jouerCoup(r, c);
  }

  /* 🎲 PRIORITÉ 5 : hasard (fallback) */
  let emptyCells = getEmptyCells();
  let [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];

  jouerCoup(r, c);
}

/* =========================================================
   🖱️ INTERACTIONS UTILISATEUR
========================================================= */

function ecouteurCellules() {
  const cellules = document.querySelectorAll(".cellule");

  for (let i = 0; i < cellules.length; i++) {
    const cell = cellules[i];

    cell.addEventListener("click", (event) => {
      const row = event.currentTarget.getAttribute("data-row");
      const col = event.currentTarget.getAttribute("data-col");

      // ⚠️ sécurité : case libre + jeu actif
      if (board[row][col] === "" && winner === "") {
        board[row][col] = joueurActuel;

        afficherBoard(board);

        ecouteurCellules();

        victoire();

        if (winner !== "") return;

        nextPlayer();

        // 🤖 déclenche IA si c’est son tour
        if (joueurActuel === Player2) {
          setTimeout(() => iaJoue(), 300);
        }
      }
    });
  }
}

/* =========================================================
   🏆 DÉTECTION VICTOIRE + HIGHLIGHT
========================================================= */

function victoire() {
  // 🎨 met en surbrillance une ligne gagnante
  function highlight(cases) {
    cases.forEach(([r, c]) => {
      document
        .querySelector(`[data-row="${r}"][data-col="${c}"]`)
        .classList.add("winner");
    });
  }

  /* 🔹 LIGNES */
  for (let r = 0; r < 3; r++) {
    if (
      board[r][0] !== "" &&
      board[r][0] === board[r][1] &&
      board[r][1] === board[r][2]
    ) {
      winner = board[r][0];
      highlight([
        [r, 0],
        [r, 1],
        [r, 2],
      ]);
      afficherVainceur();
      return;
    }
  }

  /* 🔹 COLONNES */
  for (let c = 0; c < 3; c++) {
    if (
      board[0][c] !== "" &&
      board[0][c] === board[1][c] &&
      board[1][c] === board[2][c]
    ) {
      winner = board[0][c];
      highlight([
        [0, c],
        [1, c],
        [2, c],
      ]);
      afficherVainceur();
      return;
    }
  }

  /* 🔹 DIAGONALE ↘ */
  if (
    board[0][0] !== "" &&
    board[0][0] === board[1][1] &&
    board[2][2] === board[0][0]
  ) {
    winner = board[0][0];
    highlight([
      [0, 0],
      [1, 1],
      [2, 2],
    ]);
    afficherVainceur();
    return;
  }

  /* 🔹 DIAGONALE ↙ */
  if (
    board[2][0] !== "" &&
    board[2][0] === board[1][1] &&
    board[0][2] === board[2][0]
  ) {
    winner = board[2][0];
    highlight([
      [2, 0],
      [1, 1],
      [0, 2],
    ]);
    afficherVainceur();
    return;
  }
}

/* =========================================================
   📢 POPUP FIN DE PARTIE
========================================================= */

// 🪧 affiche le gagnant + bouton restart
function afficherVainceur() {
  const popup = document.createElement("div");

  popup.classList.add("popup");

  popup.innerHTML = `
    <div class="popup-content">
      <h2>Winner : ${winner}</h2>
      <button id="popup-restart">Restart</button>
    </div>
  `;

  document.body.appendChild(popup);

  // 🔁 restart depuis popup
  document.querySelector("#popup-restart").addEventListener("click", startGame);
}

/* =========================================================
   🚀 RESET / LANCEMENT PARTIE
========================================================= */

function startGame() {
  // 🧱 reset état
  board = initialiserBoard();
  winner = "";
  joueurActuel = choisirPremierJoueur();

  // 🧹 suppression popup si existant
  const popup = document.querySelector(".popup");
  if (popup) popup.remove();

  // 🖥️ rendu initial
  afficherBoard(board);

  // 🖱️ listeners joueur
  ecouteurCellules();

  // 🤖 si IA commence
  if (joueurActuel === Player2) {
    setTimeout(() => iaJoue(), 300);
  }
}

/* =========================================================
   🧩 INITIALISATION APPLICATION
========================================================= */

app.innerHTML = `
  <h1>Morpion</h1>
  <div id="game"></div>
  <div>
    <button id="restart">New Game</button>
  </div>
`;

// 🔁 restart manuel
document.querySelector("#restart").addEventListener("click", startGame);

// 🚀 lancement initial
startGame();
