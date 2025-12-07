let gameManager;
let socketClient;

function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent('game-container');

  // Inicializar cliente de socket
  socketClient = new SocketClient();

  // Inicializar gestor del juego
  gameManager = new GameManager(socketClient);

  // Configurar UI
  gameManager.setupUI();

  // Cargar cartas
  gameManager.loadCards();
}

function draw() {
  gameManager.update();
  gameManager.render();
}

function mousePressed() {
  gameManager.handleMousePressed(mouseX, mouseY);
}

function mouseReleased() {
  gameManager.handleMouseReleased(mouseX, mouseY);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  gameManager.handleResize();
}

function keyPressed() {
  // ESC para volver
  if (keyCode === ESCAPE) {
    if (gameManager.state === 'LOGIN' || gameManager.state === 'LOBBY') {
      gameManager.goBack();
    }
  }
}
