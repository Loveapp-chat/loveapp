class BottomPanel {
  constructor(windowManager) {
    this._wm = windowManager;
    this._el = null;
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

    this._el.innerHTML = '<div class="bottom-panel-sections"></div>';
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
        <div class="bottom-panel-btn-inner">
          <span class="bottom-panel-btn-icon">${section.icon}</span>
          <span class="bottom-panel-btn-label">${section.label}</span>
          <span class="bottom-panel-btn-dot"></span>
        </div>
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
    this._sections.forEach(section => {
      if (section.type === 'home') return;
      const btn = this._el.querySelector(`.bottom-panel-btn[data-type="${section.type}"]`);
      if (!btn) return;

      const win = state.windows.find(w => w.type === section.type);
      const dot = btn.querySelector('.bottom-panel-btn-dot');

      btn.classList.remove('has-window', 'window-open', 'active-window');

      if (win) {
        btn.classList.add('has-window');
        if (!win.isMinimized) {
          btn.classList.add('window-open');
          if (win.isActive) {
            btn.classList.add('active-window');
          }
        }
      }
    });
  }
}
