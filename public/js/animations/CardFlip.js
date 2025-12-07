class CardFlipAnimation {
  constructor(duration = 500) {
    this.duration = duration;
    this.startTime = millis();
    this.progress = 0;
  }

  update() {
    const elapsed = millis() - this.startTime;
    this.progress = min(elapsed / this.duration, 1);
  }

  isComplete() {
    return this.progress >= 1;
  }

  getScale() {
    // Primera mitad: se encoge, segunda mitad: se expande
    if (this.progress < 0.5) {
      return cos(this.progress * PI);
    } else {
      return -cos(this.progress * PI);
    }
  }

  showFront() {
    return this.progress >= 0.5;
  }
}

class CardMarkAnimation {
  constructor(duration = 300) {
    this.duration = duration;
    this.startTime = millis();
    this.progress = 0;
  }

  update() {
    const elapsed = millis() - this.startTime;
    this.progress = min(elapsed / this.duration, 1);
  }

  isComplete() {
    return this.progress >= 1;
  }

  render(x, y) {
    if (this.isComplete()) return;

    const scale = 1 + sin(this.progress * PI) * 0.5;
    const alpha = 255 * (1 - this.progress);

    push();
    translate(x, y);
    noFill();
    stroke(255, 215, 0, alpha);
    strokeWeight(3);
    ellipse(0, 0, 60 * scale, 45 * scale);
    pop();
  }
}
