(function () {
  'use strict';

  if (window.spaceMode) return;

  let _wm = null;
  let _panel = null;
  let _appContainer = null;
  let _isEnabled = false;

  function createContainer() {
    const el = document.createElement('div');
    el.id = 'space-mode-app';
    document.body.appendChild(el);
    return el;
  }

  function enable() {
    if (_isEnabled) return;
    if (document.getElementById('space-mode-app')) {
      disable();
    }

    document.body.classList.add('space-mode');

    _appContainer = createContainer();

    // Scene overlay – dims background when windows are focused
    const overlay = document.createElement('div');
    overlay.id = 'space-mode-scene-overlay';
    _appContainer.appendChild(overlay);

    // Windows container
    const windowsContainer = document.createElement('div');
    windowsContainer.className = 'space-mode-windows';
    _appContainer.appendChild(windowsContainer);

    _wm = new WindowManager();
    _wm.init(windowsContainer);
    _wm.setSceneOverlay(overlay);

    _panel = new BottomPanel(_wm);
    _panel.init(_appContainer);

    _wm.onStateChange((state) => {
      _panel.updateState(state);
    });

    _isEnabled = true;
  }

  function disable() {
    if (!_isEnabled) return;

    if (_appContainer) {
      _appContainer.remove();
      _appContainer = null;
    }

    _wm = null;
    _panel = null;
    _isEnabled = false;

    document.body.classList.remove('space-mode');
  }

  window.spaceMode = {
    get enabled() { return _isEnabled; },
    enable,
    disable,
    toggle() {
      if (_isEnabled) disable();
      else enable();
    }
  };

  if (localStorage.getItem('space-mode') === 'true') {
    enable();
  }

})();
