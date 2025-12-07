class WinCelebration {
  constructor() {
    this.confetti = [];
    this.duration = 5000;
    this.startTime = millis();

    const colors = [
      [255, 0, 0],      // Rojo
      [0, 128, 0],      // Verde
      [255, 215, 0],    // Dorado
      [255, 255, 255]   // Blanco
    ];

    for (let i = 0; i < 150; i++) {
      const c = random(colors);
      this.confetti.push({
        x: random(width),
        y: random(-height, 0),
        size: random(5, 12),
        speedY: random(2, 5),
        speedX: random(-1.5, 1.5),
        rotation: random(TWO_PI),
        rotationSpeed: random(-0.1, 0.1),
        color: color(c[0], c[1], c[2])
      });
    }
  }

  isComplete() {
    return millis() - this.startTime > this.duration;
  }

  update() {
    for (const c of this.confetti) {
      c.y += c.speedY;
      c.x += c.speedX + sin(frameCount * 0.05) * 0.5;
      c.rotation += c.rotationSpeed;

      if (c.y > height + 20) {
        c.y = -20;
        c.x = random(width);
      }
    }
  }

  render() {
    for (const c of this.confetti) {
      push();
      translate(c.x, c.y);
      rotate(c.rotation);
      fill(c.color);
      noStroke();
      rectMode(CENTER);
      rect(0, 0, c.size, c.size * 0.6);
      pop();
    }
  }
}
