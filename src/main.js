import Phaser from "phaser";

let gameInstance;
let score = 0;
let snake = [];
let direction = "RIGHT";
let gameRunning = false;
let sceneRef;

// --- Comunicación con la plataforma ---
function sendMessage(type, payload = {}) {
  window.parent.postMessage({ type, payload }, "*");
}

// --- Recepción de mensajes desde la plataforma ---
window.addEventListener("message", (event) => {
  const { type } = event.data;

  switch (type) {
    case "START_GAME":
      startGame();
      break;
    case "PAUSE_GAME":
      pauseGame();
      break;
    case "RESET_GAME":
      resetGame();
      break;
  }
});

function startGame() {
  if (!gameRunning) {
    gameRunning = true;
    sendMessage("GAME_READY");
  }
}

function pauseGame() {
  gameRunning = false;
}

function resetGame() {
  score = 0;
  gameRunning = false;
  direction = "RIGHT";
  snake = []; // 🧠 vaciar completamente la serpiente
  if (sceneRef) {
    sceneRef.scene.restart();
  }
}

// --- Phaser Config ---
const config = {
  type: Phaser.AUTO,
  width: 400,
  height: 400,
  parent: "game-container",
  backgroundColor: "#1d1d1d",
  scene: {
    preload,
    create,
    update,
  },
};

gameInstance = new Phaser.Game(config);

function preload() {}

function create() {
  sceneRef = this;
  // 🧠 crear serpiente nueva cada vez que se carga la escena
  const startX = 200;
  const startY = 200;
  snake = [this.add.rectangle(startX, startY, 20, 20, 0x00ff00)];
  direction = "RIGHT";
  score = 0;

  this.input.keyboard.on("keydown", (e) => {
    if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
    if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
    if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
    if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  });

  this.time.addEvent({
    delay: 150,
    loop: true,
    callback: () => {
      if (gameRunning) moveSnake(this);
    },
  });

  sendMessage("GAME_READY");
}

function moveSnake(scene) {
  const head = snake[0];
  const x =
    head.x + (direction === "LEFT" ? -20 : direction === "RIGHT" ? 20 : 0);
  const y =
    head.y + (direction === "UP" ? -20 : direction === "DOWN" ? 20 : 0);

  // --- Verificar colisiones con bordes ---
  if (x < 0 || y < 0 || x >= 400 || y >= 400) {
    return gameOver();
  }

  // --- Verificar colisión consigo misma ---
  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === x && snake[i].y === y) {
      return gameOver();
    }
  }

  const newHead = scene.add.rectangle(x, y, 20, 20, 0x00ff00);
  snake.unshift(newHead);

  // eliminar la cola
  const tail = snake.pop();
  tail.destroy();

  score += 10;
  sendMessage("SCORE_UPDATE", { score });
}

function gameOver() {
  gameRunning = false;
  sendMessage("GAME_OVER", { score });
}
function update(){}