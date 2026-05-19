class WindowManager {
  constructor() {
    this._windows = {};
    this._activeId = null;
    this._focusHistory = [];
    this._container = null;
    this._maxWindows = 5;
    this._onStateChange = null;
    this._sceneOverlay = null;
  }

  init(containerEl) {
    this._container = containerEl;
  }

  setSceneOverlay(el) {
    this._sceneOverlay = el;
  }

  onStateChange(cb) {
    this._onStateChange = cb;
  }

  createWindow(type, title, options = {}) {
    const existing = Object.values(this._windows).find(w => w.type === type);
    if (existing) {
      if (existing.isMinimized) {
        this.restoreWindow(existing.id);
      } else if (this._activeId === existing.id) {
        this.minimizeWindow(existing.id);
      } else {
        this.focusWindow(existing.id);
      }
      return existing;
    }

    const openWindows = Object.values(this._windows).filter(w => !w.isMinimized);
    if (openWindows.length >= this._maxWindows) {
      const lrfId = this._findLRF();
      if (lrfId) this.minimizeWindow(lrfId);
    }

    const id = 'sw_' + type + '_' + Date.now();
    const win = new SpaceWindow({
      id,
      type,
      title: title || type,
      icon: options.icon || ''
    });

    win._onFocusRequest = () => this.focusWindow(id);
    win._onMinimizeRequest = () => this.minimizeWindow(id);

    if (options.content) win.setContent(options.content);

    this._windows[id] = win;
    if (this._container) this._container.appendChild(win.el);

    this.focusWindow(id);
    this._notify();

    return win;
  }

  focusWindow(id) {
    const win = this._windows[id];
    if (!win) return;

    // Show scene overlay if at least one window is open
    if (this._sceneOverlay) this._sceneOverlay.classList.add('visible');

    // Dim all windows, then highlight the active one
    Object.values(this._windows).forEach(w => {
      if (w.id === id) {
        w.focus();
      } else {
        w.blur();
        w.el.classList.add('space-window-bg');
      }
    });

    this._activeId = id;

    this._focusHistory = this._focusHistory.filter(fid => fid !== id);
    this._focusHistory.push(id);

    this._notify();
  }

  minimizeWindow(id) {
    const win = this._windows[id];
    if (!win) return;

    win.minimize();

    if (this._activeId === id) {
      this._activeId = null;
      this._focusLRFNonMinimized();
    }

    // Hide overlay if no windows are open
    if (this._sceneOverlay) {
      const openCount = Object.values(this._windows).filter(w => !w.isMinimized).length;
      if (openCount === 0) {
        this._sceneOverlay.classList.remove('visible');
      }
    }

    this._notify();
  }

  restoreWindow(id) {
    const win = this._windows[id];
    if (!win) return;

    win.restore();
    this.focusWindow(id);
  }

  closeWindow(id) {
    const win = this._windows[id];
    if (!win) return;

    win.remove();
    delete this._windows[id];
    this._focusHistory = this._focusHistory.filter(fid => fid !== id);

    if (this._activeId === id) {
      this._activeId = null;
      this._focusLRFNonMinimized();
    }

    if (this._sceneOverlay) {
      const openCount = Object.values(this._windows).filter(w => !w.isMinimized).length;
      if (openCount === 0) {
        this._sceneOverlay.classList.remove('visible');
      }
    }

    this._notify();
  }

  getWindows() {
    return Object.values(this._windows);
  }

  getAllWindowInfo() {
    return Object.values(this._windows).map(w => ({
      id: w.id,
      type: w.type,
      title: w.title,
      isMinimized: w.isMinimized,
      isActive: w.id === this._activeId
    }));
  }

  getActiveId() {
    return this._activeId;
  }

  _findLRF() {
    for (let i = 0; i < this._focusHistory.length; i++) {
      const wid = this._focusHistory[i];
      const w = this._windows[wid];
      if (w && !w.isMinimized && wid !== this._activeId) return wid;
    }
    return null;
  }

  _focusLRFNonMinimized() {
    for (let i = this._focusHistory.length - 1; i >= 0; i--) {
      const wid = this._focusHistory[i];
      const w = this._windows[wid];
      if (w && !w.isMinimized) {
        this.focusWindow(wid);
        return;
      }
    }
  }

  _notify() {
    if (this._onStateChange) {
      this._onStateChange({
        windows: this.getAllWindowInfo(),
        activeId: this._activeId
      });
    }
  }
}
