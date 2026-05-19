class BottomPanel {
  constructor(windowManager) {
    this._wm = windowManager;
    this._el = null;
    this._miniWindows = {};
    this._sections = [
      { type: 'home', label: 'Home', icon: '\u2764' },
      { type: 'dm', label: 'Messages', icon: '\uD83D\uDCE8' },
      { type: 'servers', label: 'Servers', icon: '\uD83C\uDFE0' },
      { type: 'settings', label: 'Settings', icon: '\u2699' }
    ];

    this._typeIcons = {};
    this._sections.forEach(s => { this._typeIcons[s.type] = s.icon; });
  }

  init(containerEl) {
    this._el = document.createElement('div');
    this._el.className = 'bottom-panel';

    this._el.innerHTML = `
      <div class="bottom-panel-left">
        <div class="bottom-panel-sections"></div>
      </div>
      <div class="bottom-panel-right">
        <div class="bottom-panel-mini-windows"></div>
      </div>
    `;

    containerEl.appendChild(this._el);
    this._renderSections();
  }

  _renderSections() {
    const container = this._el.querySelector('.bottom-panel-sections');
    this._sections.forEach(section => {
      const btn = document.createElement('button');
      btn.className = 'bottom-panel-btn';
      btn.dataset.type = section.type;
      btn.innerHTML = `
        <span class="bottom-panel-btn-icon">${section.icon}</span>
        <span class="bottom-panel-btn-label">${section.label}</span>
        <span class="bottom-panel-btn-indicator"></span>
      `;
      btn.addEventListener('click', () => this._onSectionClick(section.type));
      container.appendChild(btn);
    });
  }

  _onSectionClick(type) {
    if (type === 'home') return;
    this._wm.createWindow(type, this._getTitle(type), { icon: this._getIcon(type) });
  }

  _getTitle(type) {
    const map = { dm: 'Messages', servers: 'Servers', settings: 'Settings', home: 'Home' };
    return map[type] || type;
  }

  _getIcon(type) {
    return this._typeIcons[type] || '';
  }

  updateState(state) {
    if (!this._el) return;
    this._updateDock(state);
    this._updateMiniWindows(state.windows);
  }

  _updateDock(state) {
    this._sections.forEach(section => {
      if (section.type === 'home') return;
      const btn = this._el.querySelector(`.bottom-panel-btn[data-type="${section.type}"]`);
      if (!btn) return;

      const win = state.windows.find(w => w.type === section.type);

      btn.classList.remove('has-window', 'active-window', 'minimized-window');

      if (win) {
        btn.classList.add('has-window');

        if (win.isActive) {
          btn.classList.add('active-window');
        } else if (win.isMinimized) {
          btn.classList.add('minimized-window');
        }
      }
    });
  }

  _updateMiniWindows(windows) {
    const container = this._el.querySelector('.bottom-panel-mini-windows');
    if (!container) return;

    Object.keys(this._miniWindows).forEach(id => {
      if (!windows.find(w => w.id === id)) {
        this._miniWindows[id].remove();
        delete this._miniWindows[id];
      }
    });

    windows.filter(w => w.isMinimized).forEach(win => {
      if (this._miniWindows[win.id]) return;
      const mini = document.createElement('button');
      mini.className = 'bottom-panel-mini';
      mini.dataset.windowId = win.id;
      mini.innerHTML = `<span class="bottom-panel-mini-icon">${this._getIcon(win.type) || ''}</span><span class="bottom-panel-mini-label">${win.title}</span>`;
      mini.addEventListener('click', () => this._wm.restoreWindow(win.id));
      container.appendChild(mini);
      this._miniWindows[win.id] = mini;
    });
  }
}
