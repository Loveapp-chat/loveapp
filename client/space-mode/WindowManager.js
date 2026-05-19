class WindowManager {
  constructor() {
    this._windows = {};
    this._activeId = null;
    this._focusHistory = [];
    this._container = null;
    this._maxWindows = 5;
    this._onStateChange = null;
  }

  init(containerEl) {
    this._container = containerEl;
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

    Object.values(this._windows).forEach(w => w.blur());

    win.focus();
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
    this._notify();
  }

  getWindows() {
    return Object.values(this._windows);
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
        windows: this.getWindows().map(w => ({
          id: w.id,
          type: w.type,
          title: w.title,
          isMinimized: w.isMinimized
        })),
        activeId: this._activeId
      });
    }
  }
}
