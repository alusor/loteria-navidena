class Button {
  constructor(options) {
    this.x = options.x || 0;
    this.y = options.y || 0;
    this.w = options.w || 150;
    this.h = options.h || 50;
    this.label = options.label || 'Button';
    this.color = options.color || color(200, 50, 50);
    this.hoverColor = options.hoverColor || color(230, 80, 80);
    this.textColor = options.textColor || color(255);
    this.onClick = options.onClick || (() => {});
    this.enabled = options.enabled !== undefined ? options.enabled : true;
    this.visible = options.visible !== undefined ? options.visible : true;
    this.fontSize = options.fontSize || 18;
    this.cornerRadius = options.cornerRadius || 10;

    this.isHovered = false;
    this.isPressed = false;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  contains(mx, my) {
    return mx >= this.x && mx <= this.x + this.w &&
           my >= this.y && my <= this.y + this.h;
  }

  update() {
    if (!this.enabled || !this.visible) {
      this.isHovered = false;
      return;
    }
    this.isHovered = this.contains(mouseX, mouseY);
  }

  render() {
    if (!this.visible) return;

    push();

    // Sombra
    noStroke();
    fill(0, 0, 0, 50);
    rect(this.x + 4, this.y + 4, this.w, this.h, this.cornerRadius);

    // Fondo del boton
    if (!this.enabled) {
      fill(100);
    } else if (this.isPressed) {
      fill(red(this.color) * 0.8, green(this.color) * 0.8, blue(this.color) * 0.8);
    } else if (this.isHovered) {
      fill(this.hoverColor);
    } else {
      fill(this.color);
    }

    rect(this.x, this.y, this.w, this.h, this.cornerRadius);

    // Borde brillante arriba
    if (this.enabled && !this.isPressed) {
      fill(255, 255, 255, 50);
      rect(this.x, this.y, this.w, this.h / 3, this.cornerRadius, this.cornerRadius, 0, 0);
    }

    // Texto
    fill(this.enabled ? this.textColor : color(150));
    textAlign(CENTER, CENTER);
    textSize(this.fontSize);
    textStyle(BOLD);
    text(this.label, this.x + this.w / 2, this.y + this.h / 2);

    pop();
  }

  handleClick(mx, my) {
    if (!this.enabled || !this.visible) return false;

    if (this.contains(mx, my)) {
      this.onClick();
      return true;
    }
    return false;
  }

  handlePress(mx, my) {
    if (!this.enabled || !this.visible) return;
    if (this.contains(mx, my)) {
      this.isPressed = true;
    }
  }

  handleRelease() {
    this.isPressed = false;
  }
}
