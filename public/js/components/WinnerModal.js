class WinnerModal {
  constructor(gameManager, winner, pattern) {
    this.gm = gameManager;
    this.winner = winner;
    this.pattern = pattern;
    this.celebration = new WinCelebration();

    // Sonido de victoria
    if (this.gm.sounds.winner) {
      this.gm.sounds.winner.play();
    }
  }

  update() {
    this.celebration.update();
  }

  render() {
    // Overlay oscuro
    push();
    fill(0, 0, 0, 150);
    noStroke();
    rect(0, 0, width, height);

    // Confetti
    this.celebration.render();

    // Modal
    const modalW = 400;
    const modalH = 250;
    const modalX = (width - modalW) / 2;
    const modalY = (height - modalH) / 2;

    // Fondo del modal
    fill(30, 80, 50);
    stroke(255, 215, 0);
    strokeWeight(4);
    rect(modalX, modalY, modalW, modalH, 20);

    // Decoracion superior
    fill(255, 215, 0);
    noStroke();
    for (let i = 0; i < 5; i++) {
      const starX = modalX + 50 + i * 75;
      this.drawStar(starX, modalY - 10, 15, 8, 5);
    }

    // Titulo
    fill(255, 215, 0);
    textSize(36);
    textAlign(CENTER, TOP);
    textStyle(BOLD);
    text('¡LOTERIA!', width / 2, modalY + 25);

    // Nombre del ganador
    fill(255);
    textSize(24);
    textStyle(NORMAL);
    text(this.winner.name, width / 2, modalY + 80);

    // Avatar
    fill(this.winner.avatarColor || '#888');
    noStroke();
    ellipse(width / 2, modalY + 140, 50, 50);

    // Corona sobre el avatar
    fill(255, 215, 0);
    this.drawCrown(width / 2, modalY + 110, 30);

    // Patron ganador
    fill(200);
    textSize(14);
    text(`Patron: ${this.getPatternName(this.pattern)}`, width / 2, modalY + 185);

    // Puntaje
    fill(255, 215, 0);
    textSize(16);
    text(`Puntaje: ${this.winner.score}`, width / 2, modalY + 210);

    pop();
  }

  drawStar(x, y, radius1, radius2, npoints) {
    let angle = TWO_PI / npoints;
    let halfAngle = angle / 2.0;
    beginShape();
    for (let a = -HALF_PI; a < TWO_PI - HALF_PI; a += angle) {
      let sx = x + cos(a) * radius1;
      let sy = y + sin(a) * radius1;
      vertex(sx, sy);
      sx = x + cos(a + halfAngle) * radius2;
      sy = y + sin(a + halfAngle) * radius2;
      vertex(sx, sy);
    }
    endShape(CLOSE);
  }

  drawCrown(x, y, size) {
    beginShape();
    vertex(x - size, y);
    vertex(x - size * 0.7, y - size * 0.5);
    vertex(x - size * 0.35, y - size * 0.2);
    vertex(x, y - size * 0.7);
    vertex(x + size * 0.35, y - size * 0.2);
    vertex(x + size * 0.7, y - size * 0.5);
    vertex(x + size, y);
    endShape(CLOSE);
  }

  getPatternName(pattern) {
    const names = {
      'ANY_LINE': 'Cualquier linea',
      'FULL_BOARD': 'Tablero completo',
      'CORNERS': 'Cuatro esquinas',
      'CENTER': 'Centro',
      'DIAGONAL_1': 'Diagonal'
    };
    return names[pattern] || pattern;
  }

  handleClick(mx, my) {
    // Click en cualquier parte para cerrar/continuar
    return true;
  }
}
