class Cantor {
  constructor(gameManager) {
    this.gm = gameManager;
    this.currentCard = null;
    this.previousCards = [];
    this.maxPreviousCards = 5;

    this.flipAnimation = null;
    this.isAnimating = false;
    this.hasSpoken = false;

    this.x = 30;
    this.y = 30;
    this.cardWidth = 140;
    this.cardHeight = 200;

    // Text-to-Speech
    this.speechEnabled = true;
    this.speechVoice = null;
    this.initSpeech();
  }

  initSpeech() {
    if (!('speechSynthesis' in window)) {
      this.speechEnabled = false;
      return;
    }

    const loadVoices = () => {
      const voices = speechSynthesis.getVoices();
      this.speechVoice = voices.find(v => v.lang === 'es-MX') ||
                         voices.find(v => v.lang.startsWith('es')) ||
                         null;
    };

    if (speechSynthesis.getVoices().length > 0) {
      loadVoices();
    } else {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  speak(text) {
    if (!this.speechEnabled || !text) return;
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.speechVoice) utterance.voice = this.speechVoice;
    utterance.lang = 'es-MX';
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
  }

  announceCard(cardData) {
    if (!cardData) return;
    let text = cardData.nameEs;
    if (cardData.audioPhrase) text += `. ${cardData.audioPhrase}`;
    this.speak(text);
  }

  showCard(cardData) {
    if (this.currentCard) {
      this.previousCards.unshift(this.currentCard);
      if (this.previousCards.length > this.maxPreviousCards) {
        this.previousCards.pop();
      }
    }

    this.currentCard = cardData;
    this.flipAnimation = new CardFlipAnimation(400);
    this.isAnimating = true;
    this.hasSpoken = false;

    // Sonido de carta
    if (this.gm.sounds.flip) {
      this.gm.sounds.flip.play();
    }
  }

  update() {
    if (this.flipAnimation) {
      this.flipAnimation.update();
      if (this.flipAnimation.isComplete()) {
        this.isAnimating = false;
        if (!this.hasSpoken && this.currentCard) {
          this.hasSpoken = true;
          this.announceCard(this.currentCard);
        }
      }
    }
  }

  toggleSpeech() {
    this.speechEnabled = !this.speechEnabled;
    return this.speechEnabled;
  }

  render() {
    // Titulo
    push();
    textSize(22);
    textAlign(LEFT, TOP);
    fill(255, 215, 0);
    textStyle(BOLD);
    text('EL CANTOR', this.x, this.y);
    pop();

    const cardY = this.y + 35;

    if (this.currentCard) {
      const cardData = this.gm.cards.get(this.currentCard.id);

      push();

      if (this.flipAnimation && this.isAnimating) {
        const scaleX = this.flipAnimation.getScale();
        translate(this.x + this.cardWidth / 2, cardY + this.cardHeight / 2);
        scale(abs(scaleX), 1);
        translate(-this.cardWidth / 2, -this.cardHeight / 2);

        if (!this.flipAnimation.showFront()) {
          this.renderCardBack(0, 0);
        } else {
          this.renderCardFront(0, 0, cardData);
        }
      } else {
        this.renderCardFront(this.x, cardY, cardData);
      }

      pop();

      // Nombre de la carta
      push();
      textSize(16);
      textAlign(CENTER, TOP);
      fill(255);
      textStyle(BOLD);
      text(
        this.currentCard.nameEs,
        this.x + this.cardWidth / 2,
        cardY + this.cardHeight + 10
      );

      // Frase del cantor
      if (this.currentCard.audioPhrase) {
        textSize(12);
        textStyle(ITALIC);
        fill(200);
        text(
          `"${this.currentCard.audioPhrase}"`,
          this.x + this.cardWidth / 2,
          cardY + this.cardHeight + 32
        );
      }
      pop();
    } else {
      this.renderCardBack(this.x, cardY);
    }

    // Cartas anteriores
    this.renderPreviousCards();
  }

  renderCardFront(x, y, cardData) {
    // Sombra
    fill(0, 0, 0, 60);
    noStroke();
    rect(x + 5, y + 5, this.cardWidth, this.cardHeight, 8);

    // Imagen de la carta
    if (cardData && cardData.image) {
      image(cardData.image, x, y, this.cardWidth, this.cardHeight);
    } else {
      fill(240, 235, 220);
      rect(x, y, this.cardWidth, this.cardHeight, 8);
      fill(80);
      textSize(14);
      textAlign(CENTER, CENTER);
      text(cardData ? cardData.nameEs : 'Carta', x + this.cardWidth / 2, y + this.cardHeight / 2);
    }

    // Borde dorado
    noFill();
    stroke(255, 215, 0);
    strokeWeight(3);
    rect(x, y, this.cardWidth, this.cardHeight, 8);
  }

  renderCardBack(x, y) {
    // Sombra
    fill(0, 0, 0, 60);
    noStroke();
    rect(x + 5, y + 5, this.cardWidth, this.cardHeight, 8);

    // Fondo rojo navideño
    fill(139, 20, 20);
    rect(x, y, this.cardWidth, this.cardHeight, 8);

    // Patron decorativo
    fill(255, 215, 0, 60);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 6; j++) {
        ellipse(
          x + 20 + i * 35,
          y + 20 + j * 30,
          12, 12
        );
      }
    }

    // Texto central
    fill(255, 215, 0);
    textSize(16);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    text('LOTERIA', x + this.cardWidth / 2, y + this.cardHeight / 2);

    // Borde
    noFill();
    stroke(255, 215, 0);
    strokeWeight(2);
    rect(x, y, this.cardWidth, this.cardHeight, 8);
  }

  renderPreviousCards() {
    if (this.previousCards.length === 0) return;

    const miniWidth = 50;
    const miniHeight = 70;
    const startX = this.x + this.cardWidth + 25;
    const startY = this.y + 35;

    push();
    textSize(12);
    textAlign(LEFT, TOP);
    fill(200);
    text('Anteriores:', startX, startY - 18);

    for (let i = 0; i < this.previousCards.length; i++) {
      const card = this.previousCards[i];
      const cardData = this.gm.cards.get(card.id);
      const x = startX + i * (miniWidth + 8);
      const alpha = 255 - i * 35;

      tint(255, alpha);

      if (cardData && cardData.image) {
        image(cardData.image, x, startY, miniWidth, miniHeight);
      } else {
        noTint();
        fill(200, 200, 200, alpha);
        rect(x, startY, miniWidth, miniHeight, 4);
      }

      noTint();

      // Borde
      noFill();
      stroke(100, 100, 100, alpha);
      strokeWeight(1);
      rect(x, startY, miniWidth, miniHeight, 4);
    }
    pop();
  }
}
