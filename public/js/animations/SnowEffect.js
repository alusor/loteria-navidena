class SnowEffect {
  constructor() {
    this.snowflakes = [];
    this.maxSnowflakes = 80;

    for (let i = 0; i < this.maxSnowflakes; i++) {
      this.snowflakes.push(this.createSnowflake());
    }
  }

  createSnowflake() {
    return {
      x: random(width),
      y: random(-100, height),
      size: random(2, 5),
      speed: random(0.5, 2),
      wind: random(-0.3, 0.3),
      opacity: random(100, 200)
    };
  }

  update() {
    for (const flake of this.snowflakes) {
      flake.y += flake.speed;
      flake.x += flake.wind + sin(frameCount * 0.02 + flake.x * 0.01) * 0.3;

      if (flake.y > height + 10) {
        flake.y = -10;
        flake.x = random(width);
      }

      if (flake.x < -10) flake.x = width + 10;
      if (flake.x > width + 10) flake.x = -10;
    }
  }

  render() {
    noStroke();
    for (const flake of this.snowflakes) {
      fill(255, 255, 255, flake.opacity);
      ellipse(flake.x, flake.y, flake.size);
    }
  }
}
