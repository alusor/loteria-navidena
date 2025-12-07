class PlayerBoard {
  constructor(gameManager, boardData) {
    this.gm = gameManager;
    this.playerId = boardData.playerId;
    this.cardIds = boardData.cards;
    this.markedPositions = new Set(boardData.markedPositions || []);

    this.cols = 4;
    this.rows = 4;
    this.cardWidth = 85;
    this.cardHeight = 120;
    this.gap = 8;

    this.recalculatePositions();
    this.markAnimations = new Map();
  }

  recalculatePositions() {
    const totalWidth = this.cols * this.cardWidth + (this.cols - 1) * this.gap;
    const totalHeight = this.rows * this.cardHeight + (this.rows - 1) * this.gap;

    this.x = (width - totalWidth) / 2;
    this.y = height - totalHeight - 30;
  }

  updateMarkedPositions(positions) {
    this.markedPositions = new Set(positions);
  }

  update() {
    for (const [pos, anim] of this.markAnimations) {
      anim.update();
      if (anim.isComplete()) {
        this.markAnimations.delete(pos);
      }
    }
  }

  render() {
    // Fondo del tablero
    push();
    fill(101, 67, 33);
    noStroke();
    const padding = 15;
    rect(
      this.x - padding,
      this.y - padding,
      this.cols * this.cardWidth + (this.cols - 1) * this.gap + padding * 2,
      this.rows * this.cardHeight + (this.rows - 1) * this.gap + padding * 2,
      12
    );

    // Borde decorativo
    noFill();
    stroke(139, 90, 43);
    strokeWeight(3);
    rect(
      this.x - padding + 5,
      this.y - padding + 5,
      this.cols * this.cardWidth + (this.cols - 1) * this.gap + padding * 2 - 10,
      this.rows * this.cardHeight + (this.rows - 1) * this.gap + padding * 2 - 10,
      8
    );
    pop();

    // Renderizar cada carta
    for (let i = 0; i < 16; i++) {
      const col = i % this.cols;
      const row = Math.floor(i / this.cols);
      const cardX = this.x + col * (this.cardWidth + this.gap);
      const cardY = this.y + row * (this.cardHeight + this.gap);

      this.renderCard(i, cardX, cardY);
    }
  }

  renderCard(position, x, y) {
    const cardId = this.cardIds[position];
    const cardData = this.gm.cards.get(cardId);
    const isMarked = this.markedPositions.has(position);

    push();

    // Sombra
    fill(0, 0, 0, 40);
    noStroke();
    rect(x + 3, y + 3, this.cardWidth, this.cardHeight, 6);

    // Carta
    if (cardData && cardData.image) {
      image(cardData.image, x, y, this.cardWidth, this.cardHeight);
    } else {
      // Placeholder
      fill(240, 235, 220);
      rect(x, y, this.cardWidth, this.cardHeight, 6);
      fill(100);
      textSize(10);
      textAlign(CENTER, CENTER);
      text(cardData ? cardData.nameEs : `#${cardId}`, x + this.cardWidth / 2, y + this.cardHeight / 2);
    }

    // Borde
    noFill();
    stroke(60);
    strokeWeight(1.5);
    rect(x, y, this.cardWidth, this.cardHeight, 6);

    // Marcador (frijol navideño)
    if (isMarked) {
      this.renderMarker(x, y);
    }

    // Animacion de marcado
    const anim = this.markAnimations.get(position);
    if (anim) {
      anim.render(x + this.cardWidth / 2, y + this.cardHeight / 2);
    }

    pop();
  }

  renderMarker(x, y) {
    const centerX = x + this.cardWidth / 2;
    const centerY = y + this.cardHeight / 2;

    // Sombra del frijol
    fill(0, 0, 0, 80);
    noStroke();
    ellipse(centerX + 2, centerY + 2, 35, 25);

    // Frijol principal (rojo navideño)
    fill(180, 30, 30);
    ellipse(centerX, centerY, 35, 25);

    // Brillo
    fill(255, 255, 255, 80);
    ellipse(centerX - 6, centerY - 4, 10, 7);
  }

  handleClick(mx, my) {
    for (let i = 0; i < 16; i++) {
      const col = i % this.cols;
      const row = Math.floor(i / this.cols);
      const cardX = this.x + col * (this.cardWidth + this.gap);
      const cardY = this.y + row * (this.cardHeight + this.gap);

      if (mx >= cardX && mx <= cardX + this.cardWidth &&
          my >= cardY && my <= cardY + this.cardHeight) {
        this.tryMarkCard(i);
        break;
      }
    }
  }

  tryMarkCard(position) {
    if (this.markedPositions.has(position)) return;

    const cardId = this.cardIds[position];

    this.gm.socket.markCard(cardId, (response) => {
      if (response.success) {
        this.markedPositions.add(position);
        this.markAnimations.set(position, new CardMarkAnimation());
        // Sonido de marcar
        if (this.gm.sounds.mark) {
          this.gm.sounds.mark.play();
        }
      }
    });
  }
}
