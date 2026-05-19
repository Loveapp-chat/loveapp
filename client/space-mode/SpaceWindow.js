class SpaceWindow {
  constructor({ id, type, title, icon }) {
    this.id = id;
    this.type = type;
    this.title = title;
    this.icon = icon || '';
    this.isMinimized = false;
    this._isDragging = false;
    this._dragOffset = { x: 0, y: 0 };
    this._defaultPosition = { x: 60, y: 50 };

    this._onFocusRequest = null;
    this._onMinimizeRequest = null;

    this._createDOM();
  }

  _createDOM() {
    this.el = document.createElement('div');
    this.el.className = 'space-window';
    this.el.dataset.windowId = this.id;
    this.el.dataset.type = this.type;

    this.el.style.width = '800px';
    this.el.style.height = '550px';
    this.el.style.left = this._defaultPosition.x + 'px';
    this.el.style.top = this._defaultPosition.y + 'px';

    this.el.innerHTML = `
      <div class="space-window-titlebar">
        <div class="space-window-titlebar-left">
          ${this.icon ? `<span class="space-window-titlebar-icon">${this.icon}</span>` : ''}
          <span class="space-window-titlebar-text">${this.title}</span>
        </div>
        <div class="space-window-titlebar-right">
          <button class="space-window-btn space-window-btn-minimize" title="Свернуть">_</button>
        </div>
      </div>
      <div class="space-window-content"></div>
    `;

    this._titlebar = this.el.querySelector('.space-window-titlebar');
    this._content = this.el.querySelector('.space-window-content');
    this._minimizeBtn = this.el.querySelector('.space-window-btn-minimize');

    this._bindDrag();
    this._bindMinimize();
    this._bindFocusOnClick();
  }

  _bindDrag() {
    this._titlebar.addEventListener('mousedown', (e) => {
      if (e.target.closest('.space-window-btn')) return;
      if (this._onFocusRequest) this._onFocusRequest();

      this._isDragging = true;
      this._dragOffset.x = e.clientX - this.el.offsetLeft;
      this._dragOffset.y = e.clientY - this.el.offsetTop;
      this.el.style.cursor = 'grabbing';
      this.el.style.transition = 'none';
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!this._isDragging) return;
      const x = e.clientX - this._dragOffset.x;
      const y = e.clientY - this._dragOffset.y;
      this._applySafePosition(x, y);
    });

    document.addEventListener('mouseup', () => {
      if (!this._isDragging) return;
      this._isDragging = false;
      this.el.style.cursor = '';
      this.el.style.transition = '';
    });
  }

  _applySafePosition(x, y) {
    const panelHeight = 60;
    const margin = 10;
    const maxX = window.innerWidth - 800 - margin;
    const maxY = window.innerHeight - 550 - panelHeight - margin;

    this.el.style.left = Math.max(margin, Math.min(x, maxX)) + 'px';
    this.el.style.top = Math.max(margin, Math.min(y, maxY)) + 'px';
  }

  _bindMinimize() {
    this._minimizeBtn.addEventListener('click', () => {
      if (this._onMinimizeRequest) this._onMinimizeRequest();
    });
  }

  _bindFocusOnClick() {
    this.el.addEventListener('mousedown', (e) => {
      if (e.target.closest('.space-window-btn') || e.target.closest('.space-window-titlebar')) return;
      if (this._onFocusRequest) this._onFocusRequest();
    });
  }

  focus() {
    this.el.classList.add('space-window-active');
    this.el.classList.remove('space-window-bg');
  }

  blur() {
    this.el.classList.remove('space-window-active');
  }

  minimize() {
    this.isMinimized = true;
    this.el.classList.add('space-window-minimized');
    this.el.classList.remove('space-window-bg');
  }

  restore() {
    this.isMinimized = false;
    this.el.classList.remove('space-window-minimized');
    this._ensureVisible();
  }

  _ensureVisible() {
    const rect = this.el.getBoundingClientRect();
    if (rect.left < 0 || rect.top < 0 || rect.left > window.innerWidth - 200) {
      this.el.style.left = this._defaultPosition.x + 'px';
      this.el.style.top = this._defaultPosition.y + 'px';
    }
  }

  setContent(html) {
    this._content.innerHTML = html;
  }

  getContentEl() {
    return this._content;
  }

  remove() {
    this.el.remove();
  }
}
