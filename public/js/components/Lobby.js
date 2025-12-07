class Lobby {
  constructor(gameManager) {
    this.gm = gameManager;
    this.room = null;
    this.players = [];
    this.copyFeedback = null; // Para mostrar "¡Copiado!"
    this.copyButton = { x: 0, y: 0, w: 80, h: 28 };
  }

  setRoom(room) {
    this.room = room;
    this.players = room.players || [];
  }

  update() {
    // Limpiar feedback después de 2 segundos
    if (this.copyFeedback && Date.now() - this.copyFeedback > 2000) {
      this.copyFeedback = null;
    }
  }

  async copyRoomCode() {
    if (!this.room) return;
    try {
      await navigator.clipboard.writeText(this.room.id);
      this.copyFeedback = Date.now();
    } catch (err) {
      // Fallback para navegadores que no soportan clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = this.room.id;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      this.copyFeedback = Date.now();
    }
  }

  handleClick(mx, my) {
    // Verificar si se hizo clic en el botón de copiar
    const btn = this.copyButton;
    if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
      this.copyRoomCode();
      return true;
    }
    return false;
  }

  render() {
    if (!this.room) return;

    push();

    // Panel central
    const panelW = 500;
    const panelH = 400;
    const panelX = (width - panelW) / 2;
    const panelY = (height - panelH) / 2;

    // Fondo del panel
    fill(30, 60, 45, 240);
    stroke(255, 215, 0);
    strokeWeight(3);
    rect(panelX, panelY, panelW, panelH, 15);

    // Titulo
    fill(255, 215, 0);
    textSize(28);
    textAlign(CENTER, TOP);
    textStyle(BOLD);
    text('SALA DE ESPERA', width / 2, panelY + 20);

    // Codigo de sala con botón de copiar
    fill(255);
    textSize(18);
    textAlign(CENTER, TOP);
    const codeText = `Código: ${this.room.id}`;
    const codeX = width / 2 - 40;
    text(codeText, codeX, panelY + 60);

    // Botón de copiar
    const btnX = codeX + textWidth(codeText) / 2 + 15;
    const btnY = panelY + 58;
    const btnW = 80;
    const btnH = 28;
    this.copyButton = { x: btnX, y: btnY, w: btnW, h: btnH };

    // Hover effect
    const isHover = mouseX >= btnX && mouseX <= btnX + btnW && mouseY >= btnY && mouseY <= btnY + btnH;

    if (this.copyFeedback) {
      // Mostrar feedback de copiado
      fill(100, 200, 100);
      stroke(80, 180, 80);
    } else if (isHover) {
      fill(80, 120, 100);
      stroke(255, 215, 0);
    } else {
      fill(60, 100, 80);
      stroke(200, 200, 200);
    }
    strokeWeight(2);
    rect(btnX, btnY, btnW, btnH, 5);

    // Texto del botón
    fill(255);
    textSize(12);
    textAlign(CENTER, CENTER);
    if (this.copyFeedback) {
      text('¡Copiado!', btnX + btnW / 2, btnY + btnH / 2);
    } else {
      text('📋 Copiar', btnX + btnW / 2, btnY + btnH / 2);
    }

    // Patron de victoria
    fill(200);
    textSize(14);
    text(`Patron: ${this.getPatternName(this.room.winPattern)}`, width / 2, panelY + 85);

    // Lista de jugadores
    const listX = panelX + 30;
    let listY = panelY + 120;

    fill(255, 215, 0);
    textSize(16);
    textAlign(LEFT, TOP);
    text('Jugadores:', listX, listY);
    listY += 25;

    for (const player of this.players) {
      // Avatar
      fill(player.avatarColor || '#888');
      noStroke();
      ellipse(listX + 15, listY + 12, 24, 24);

      // Nombre
      fill(255);
      textSize(16);
      textAlign(LEFT, CENTER);
      text(player.name, listX + 35, listY + 12);

      // Estado (host / ready)
      if (player.isHost) {
        fill(255, 215, 0);
        textSize(12);
        text('(Host)', listX + 35 + textWidth(player.name) + 10, listY + 12);
      }

      // Indicador de listo
      if (player.isReady) {
        fill(100, 200, 100);
        ellipse(panelX + panelW - 40, listY + 12, 16, 16);
        fill(255);
        textSize(10);
        textAlign(CENTER, CENTER);
        text('✓', panelX + panelW - 40, listY + 12);
      } else {
        fill(200, 100, 100);
        ellipse(panelX + panelW - 40, listY + 12, 16, 16);
      }

      listY += 35;
    }

    // Contador de jugadores
    fill(180);
    textSize(14);
    textAlign(CENTER, BOTTOM);
    text(
      `${this.players.length}/${this.room.maxPlayers} jugadores`,
      width / 2,
      panelY + panelH - 80
    );

    pop();
  }

  getPatternName(pattern) {
    const names = {
      'ANY_LINE': 'Cualquier linea',
      'FULL_BOARD': 'Tablero completo',
      'CORNERS': 'Cuatro esquinas',
      'CENTER': 'Centro',
      'DIAGONAL_1': 'Diagonal',
      'ROW_1': 'Primera fila'
    };
    return names[pattern] || pattern;
  }
}
