class GameManager {
  constructor(socketClient) {
    this.socket = socketClient;
    this.state = 'MENU'; // MENU, LOGIN, LOBBY, PLAYING, FINISHED
    this.cards = new Map();
    this.room = null;
    this.player = null;

    // Componentes visuales
    this.lobby = new Lobby(this);
    this.playerBoard = null;
    this.cantor = new Cantor(this);
    this.snowEffect = new SnowEffect();
    this.winnerModal = null;

    // UI
    this.buttons = {};
    this.inputs = {};
    this.sounds = {};

    this.message = '';
    this.messageTimer = 0;

    this.setupSocketListeners();
  }

  async loadCards() {
    try {
      const response = await fetch('/api/cards');
      const data = await response.json();

      for (const cardData of data.cards) {
        this.cards.set(cardData.id, {
          ...cardData,
          image: null
        });

        // Cargar imagen si existe
        loadImage(cardData.image, (img) => {
          const card = this.cards.get(cardData.id);
          if (card) card.image = img;
        }, () => {
          // Error al cargar imagen - mantener null
        });
      }

      console.log(`[Game] Loaded ${this.cards.size} cards`);
    } catch (error) {
      console.error('[Game] Error loading cards:', error);
    }
  }

  setupUI() {
    const centerX = width / 2;
    const centerY = height / 2;

    // Botones del menu principal
    this.buttons.create = new Button({
      x: centerX - 160,
      y: centerY + 50,
      w: 150,
      h: 50,
      label: 'Crear Sala',
      color: color(180, 50, 50),
      onClick: () => this.showLogin('create')
    });

    this.buttons.join = new Button({
      x: centerX + 10,
      y: centerY + 50,
      w: 150,
      h: 50,
      label: 'Unirse',
      color: color(50, 120, 80),
      onClick: () => this.showLogin('join')
    });

    // Input para nombre (solo crear si no existe)
    if (!this.inputs.name) {
      this.inputs.name = new InputField({
        x: centerX - 125,
        y: centerY - 30,
        w: 250,
        h: 45,
        placeholder: 'Tu nombre...',
        maxLength: 15
      });
    } else {
      this.inputs.name.setPosition(centerX - 125, centerY - 30);
    }

    // Input para codigo de sala (solo crear si no existe)
    if (!this.inputs.roomCode) {
      this.inputs.roomCode = new InputField({
        x: centerX - 75,
        y: centerY + 30,
        w: 150,
        h: 45,
        placeholder: 'Codigo...',
        maxLength: 6
      });
    } else {
      this.inputs.roomCode.setPosition(centerX - 75, centerY + 30);
    }

    // Ocultar inputs inicialmente
    this.hideAllInputs();

    // Boton confirmar login
    this.buttons.confirm = new Button({
      x: centerX - 75,
      y: centerY + 100,
      w: 150,
      h: 45,
      label: 'Confirmar',
      color: color(50, 150, 80),
      onClick: () => this.confirmLogin()
    });

    // Boton volver
    this.buttons.back = new Button({
      x: 20,
      y: 20,
      w: 100,
      h: 40,
      label: 'Volver',
      color: color(100),
      fontSize: 14,
      onClick: () => this.goBack()
    });

    // Boton ready
    this.buttons.ready = new Button({
      x: centerX - 75,
      y: height / 2 + 130,
      w: 150,
      h: 45,
      label: 'Listo',
      color: color(50, 150, 80),
      onClick: () => this.toggleReady()
    });

    // Boton iniciar (solo host)
    this.buttons.start = new Button({
      x: centerX - 75,
      y: height / 2 + 185,
      w: 150,
      h: 45,
      label: 'Iniciar',
      color: color(180, 50, 50),
      onClick: () => this.startGame()
    });

    // Boton loteria
    this.buttons.loteria = new Button({
      x: width - 170,
      y: height - 80,
      w: 150,
      h: 55,
      label: '¡LOTERIA!',
      color: color(180, 50, 50),
      fontSize: 20,
      onClick: () => this.callLoteria()
    });

    // Boton reiniciar
    this.buttons.restart = new Button({
      x: centerX - 75,
      y: height / 2 + 100,
      w: 150,
      h: 45,
      label: 'Jugar de nuevo',
      color: color(50, 150, 80),
      onClick: () => this.restartGame()
    });

    this.loginMode = null;
  }

  setupSocketListeners() {
    this.socket.on('game:board-assigned', (data) => {
      this.playerBoard = new PlayerBoard(this, data.board);
    });

    this.socket.on('game:started', (data) => {
      this.room = data.room;
      this.state = 'PLAYING';
      this.hideAllInputs();
      this.showMessage('¡El juego ha comenzado!');
    });

    this.socket.on('game:card-drawn', (data) => {
      if (data.card) {
        this.cantor.showCard(data.card);
      } else if (data.deckEmpty) {
        this.showMessage('¡Se acabaron las cartas!');
      }
    });

    this.socket.on('game:winner', (data) => {
      this.state = 'FINISHED';
      this.room = data.room;
      this.winnerModal = new WinnerModal(this, data.winner, data.pattern);
    });

    this.socket.on('room:joined', (data) => {
      this.room = data.room;
      this.lobby.setRoom(data.room);
      this.state = 'LOBBY';
    });

    this.socket.on('room:updated', (data) => {
      this.room = data.room;
      this.lobby.setRoom(data.room);
    });

    this.socket.on('room:player-joined', (data) => {
      this.room = data.room;
      this.lobby.setRoom(data.room);
      this.showMessage(`${data.player.name} se unio`);
    });

    this.socket.on('room:player-left', (data) => {
      this.room = data.room;
      this.lobby.setRoom(data.room);
      this.showMessage(`${data.playerName} salio`);
    });

    this.socket.on('player:ready-changed', (data) => {
      if (this.room) {
        const player = this.room.players.find(p => p.id === data.playerId);
        if (player) player.isReady = data.isReady;
        this.lobby.setRoom(this.room);
      }
    });

    this.socket.on('game:player-marked', (data) => {
      this.showMessage(`${data.playerName}: ${data.markedCount} marcadas`);
    });
  }

  hideAllInputs() {
    if (this.inputs.name) this.inputs.name.hide();
    if (this.inputs.roomCode) this.inputs.roomCode.hide();
  }

  showLogin(mode) {
    this.loginMode = mode;
    this.state = 'LOGIN';
    this.inputs.name.setValue('');
    this.inputs.roomCode.setValue('');

    // Mostrar inputs necesarios
    this.inputs.name.show();
    if (mode === 'join') {
      this.inputs.roomCode.show();
    } else {
      this.inputs.roomCode.hide();
    }
  }

  confirmLogin() {
    const name = this.inputs.name.getValue();
    if (!name || name.length < 2) {
      this.showMessage('Nombre muy corto');
      return;
    }

    this.socket.joinServer(name, (response) => {
      if (!response.success) {
        this.showMessage('Error al unirse');
        return;
      }

      this.player = response.player;

      if (this.loginMode === 'create') {
        this.socket.createRoom({}, (res) => {
          if (res.success) {
            this.room = res.room;
            this.lobby.setRoom(res.room);
            this.state = 'LOBBY';
            this.hideAllInputs();
          } else {
            this.showMessage('Error al crear sala');
          }
        });
      } else {
        const code = this.inputs.roomCode.getValue().toUpperCase();
        if (!code || code.length < 4) {
          this.showMessage('Codigo invalido');
          return;
        }

        this.socket.joinRoom(code, (res) => {
          if (res.success) {
            this.room = res.room;
            this.lobby.setRoom(res.room);
            this.state = 'LOBBY';
            this.hideAllInputs();
          } else {
            this.showMessage(res.error === 'ROOM_NOT_FOUND' ? 'Sala no encontrada' : 'Error al unirse');
          }
        });
      }
    });
  }

  goBack() {
    if (this.state === 'LOGIN') {
      this.state = 'MENU';
      this.hideAllInputs();
    } else if (this.state === 'LOBBY') {
      this.socket.leaveRoom(() => {
        this.room = null;
        this.player = null;
        this.state = 'MENU';
        this.hideAllInputs();
      });
    }
  }

  toggleReady() {
    if (!this.player) return;
    const newReady = !this.player.isReady;
    this.socket.setReady(newReady, (res) => {
      if (res.success) {
        this.player.isReady = res.isReady;
        this.buttons.ready.label = res.isReady ? 'No listo' : 'Listo';
        this.buttons.ready.color = res.isReady ? color(150, 100, 50) : color(50, 150, 80);
      }
    });
  }

  startGame() {
    this.socket.startGame((res) => {
      if (!res.success) {
        this.showMessage(res.error === 'CANNOT_START' ? 'No todos estan listos' : 'Error al iniciar');
      }
    });
  }

  callLoteria() {
    this.socket.callLoteria((res) => {
      if (res.success && !res.isWinner) {
        this.showMessage('¡Aun no tienes el patron!');
      }
    });
  }

  restartGame() {
    this.socket.restartGame((res) => {
      if (res.success) {
        this.winnerModal = null;
        this.playerBoard = null;
        this.cantor.currentCard = null;
        this.cantor.previousCards = [];
        this.state = 'LOBBY';
      }
    });
  }

  showMessage(msg) {
    this.message = msg;
    this.messageTimer = 180; // 3 segundos a 60fps
  }

  update() {
    this.snowEffect.update();

    if (this.messageTimer > 0) {
      this.messageTimer--;
    }

    // Actualizar botones
    for (const btn of Object.values(this.buttons)) {
      btn.update();
    }

    // Actualizar inputs
    for (const input of Object.values(this.inputs)) {
      input.update();
    }

    if (this.state === 'LOBBY') {
      this.lobby.update();
    }

    if (this.state === 'PLAYING') {
      this.cantor.update();
      if (this.playerBoard) {
        this.playerBoard.update();
      }
    }

    if (this.state === 'FINISHED' && this.winnerModal) {
      this.winnerModal.update();
    }
  }

  render() {
    // Fondo navideño
    background(26, 58, 42);
    this.snowEffect.render();

    switch (this.state) {
      case 'MENU':
        this.renderMenu();
        break;
      case 'LOGIN':
        this.renderLogin();
        break;
      case 'LOBBY':
        this.renderLobby();
        break;
      case 'PLAYING':
        this.renderGame();
        break;
      case 'FINISHED':
        this.renderGame();
        if (this.winnerModal) {
          this.winnerModal.render();
        }
        break;
    }

    // Mensaje temporal
    if (this.messageTimer > 0 && this.message) {
      this.renderMessage();
    }
  }

  renderMenu() {
    // Titulo
    push();
    textSize(48);
    textAlign(CENTER, CENTER);
    fill(255, 215, 0);
    textStyle(BOLD);
    text('LOTERIA NAVIDENA', width / 2, height / 3);

    // Subtitulo
    textSize(18);
    fill(200);
    textStyle(NORMAL);
    text('Juego multijugador en tiempo real', width / 2, height / 3 + 45);
    pop();

    // Botones
    this.buttons.create.render();
    this.buttons.join.render();

    // Decoracion navideña
    this.renderChristmasDecor();
  }

  renderLogin() {
    push();
    // Panel
    const panelW = 350;
    const panelH = 280;
    const panelX = (width - panelW) / 2;
    const panelY = (height - panelH) / 2;

    fill(30, 60, 45, 230);
    stroke(255, 215, 0);
    strokeWeight(2);
    rect(panelX, panelY, panelW, panelH, 15);

    // Titulo
    fill(255, 215, 0);
    textSize(24);
    textAlign(CENTER, TOP);
    textStyle(BOLD);
    text(this.loginMode === 'create' ? 'Crear Sala' : 'Unirse a Sala', width / 2, panelY + 20);

    // Labels
    fill(255);
    textSize(14);
    textAlign(LEFT, BOTTOM);
    text('Tu nombre:', this.inputs.name.x, this.inputs.name.y - 5);

    if (this.loginMode === 'join') {
      text('Codigo de sala:', this.inputs.roomCode.x, this.inputs.roomCode.y - 5);
    }
    pop();

    // Inputs
    this.inputs.name.render();
    if (this.loginMode === 'join') {
      this.inputs.roomCode.render();
    }

    // Botones
    this.buttons.confirm.render();
    this.buttons.back.render();
  }

  renderLobby() {
    this.lobby.render();

    // Botones
    this.buttons.ready.render();
    this.buttons.back.render();

    // Boton iniciar solo para host
    if (this.player && this.room && this.room.hostId === this.player.id) {
      this.buttons.start.enabled = this.room.players.every(p => p.isReady) && this.room.players.length >= 2;
      this.buttons.start.render();
    }
  }

  renderGame() {
    // Cantor
    this.cantor.render();

    // Tablero del jugador
    if (this.playerBoard) {
      this.playerBoard.render();
    }

    // Boton de loteria
    if (this.state === 'PLAYING') {
      this.buttons.loteria.render();
    }

    // Info del juego
    this.renderGameInfo();
  }

  renderGameInfo() {
    if (!this.room) return;

    push();
    // Panel de info
    const x = width - 180;
    const y = 30;

    fill(30, 60, 45, 200);
    noStroke();
    rect(x - 10, y - 10, 170, 120, 10);

    fill(255);
    textSize(14);
    textAlign(LEFT, TOP);
    text(`Sala: ${this.room.id}`, x, y);
    text(`Cartas: ${this.room.drawnCardsCount}/54`, x, y + 22);

    // Jugadores
    let py = y + 50;
    textSize(12);
    fill(200);
    text('Jugadores:', x, py);
    py += 18;

    for (const p of this.room.players) {
      fill(p.id === this.player?.id ? color(255, 215, 0) : color(180));
      text(`${p.name}: ${p.markedCount}`, x, py);
      py += 16;
    }
    pop();
  }

  renderMessage() {
    push();
    const alpha = min(255, this.messageTimer * 3);

    fill(0, 0, 0, alpha * 0.5);
    noStroke();
    rectMode(CENTER);
    rect(width / 2, 80, textWidth(this.message) + 40, 40, 10);

    fill(255, 255, 255, alpha);
    textSize(16);
    textAlign(CENTER, CENTER);
    text(this.message, width / 2, 80);
    pop();
  }

  renderChristmasDecor() {
    // Copos decorativos grandes
    push();
    fill(255, 255, 255, 30);
    for (let i = 0; i < 8; i++) {
      const x = 100 + i * (width - 200) / 7;
      const y = height - 50 + sin(frameCount * 0.02 + i) * 10;
      ellipse(x, y, 20 + sin(frameCount * 0.05 + i) * 5);
    }
    pop();
  }

  handleMousePressed(mx, my) {
    switch (this.state) {
      case 'MENU':
        this.buttons.create.handleClick(mx, my);
        this.buttons.join.handleClick(mx, my);
        break;
      case 'LOGIN':
        this.inputs.name.handleClick(mx, my);
        if (this.loginMode === 'join') {
          this.inputs.roomCode.handleClick(mx, my);
        }
        this.buttons.confirm.handleClick(mx, my);
        this.buttons.back.handleClick(mx, my);
        break;
      case 'LOBBY':
        this.lobby.handleClick(mx, my);
        this.buttons.ready.handleClick(mx, my);
        this.buttons.back.handleClick(mx, my);
        if (this.player && this.room && this.room.hostId === this.player.id) {
          this.buttons.start.handleClick(mx, my);
        }
        break;
      case 'PLAYING':
        if (this.playerBoard) {
          this.playerBoard.handleClick(mx, my);
        }
        this.buttons.loteria.handleClick(mx, my);
        break;
      case 'FINISHED':
        if (this.winnerModal) {
          this.winnerModal.handleClick(mx, my);
        }
        if (this.player && this.room && this.room.hostId === this.player.id) {
          this.buttons.restart.handleClick(mx, my);
        }
        break;
    }
  }

  handleMouseReleased(mx, my) {
    for (const btn of Object.values(this.buttons)) {
      btn.handleRelease();
    }
  }

  handleResize() {
    this.setupUI();
    if (this.playerBoard) {
      this.playerBoard.recalculatePositions();
    }
  }
}
