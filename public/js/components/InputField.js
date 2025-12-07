class InputField {
  constructor(options) {
    this.x = options.x || 0;
    this.y = options.y || 0;
    this.w = options.w || 200;
    this.h = options.h || 40;
    this.placeholder = options.placeholder || '';
    this.value = options.value || '';
    this.maxLength = options.maxLength || 20;
    this.visible = true;

    // Crear input HTML real
    this.input = document.createElement('input');
    this.input.type = 'text';
    this.input.maxLength = this.maxLength;
    this.input.placeholder = this.placeholder;
    this.input.style.position = 'absolute';
    this.input.style.fontSize = '16px';
    this.input.style.padding = '10px 12px';
    this.input.style.border = '2px solid #666';
    this.input.style.borderRadius = '8px';
    this.input.style.outline = 'none';
    this.input.style.fontFamily = 'Georgia, serif';
    this.input.style.backgroundColor = '#fff';
    this.input.style.color = '#333';
    this.input.style.boxSizing = 'border-box';
    this.input.style.zIndex = '1000';

    this.input.addEventListener('focus', () => {
      this.input.style.borderColor = '#4a8';
    });

    this.input.addEventListener('blur', () => {
      this.input.style.borderColor = '#666';
    });

    this.input.addEventListener('input', () => {
      this.value = this.input.value;
    });

    document.body.appendChild(this.input);
    this.updatePosition();
  }

  updatePosition() {
    // Obtener la posición del canvas
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      this.input.style.left = (rect.left + this.x) + 'px';
      this.input.style.top = (rect.top + this.y) + 'px';
    } else {
      this.input.style.left = this.x + 'px';
      this.input.style.top = this.y + 'px';
    }
    this.input.style.width = this.w + 'px';
    this.input.style.height = this.h + 'px';
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.updatePosition();
  }

  setSize(w, h) {
    this.w = w;
    this.h = h;
    this.updatePosition();
  }

  getValue() {
    return this.input.value.trim();
  }

  setValue(val) {
    this.value = val;
    this.input.value = val;
  }

  show() {
    this.visible = true;
    this.input.style.display = 'block';
  }

  hide() {
    this.visible = false;
    this.input.style.display = 'none';
  }

  focus() {
    this.input.focus();
  }

  blur() {
    this.input.blur();
  }

  update() {
    this.value = this.input.value;
  }

  render() {
    // No renderizamos nada en el canvas, el input HTML se muestra encima
  }

  handleClick(mx, my) {
    // No necesario, el input HTML maneja sus propios clicks
    return false;
  }

  destroy() {
    if (this.input && this.input.parentNode) {
      this.input.parentNode.removeChild(this.input);
    }
  }
}
