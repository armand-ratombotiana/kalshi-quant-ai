/**
 * KALSHI OMEGA X — Application Orchestrator v15.1
 * SPA routing, keyboard shortcuts, animated stats, settings, toasts.
 */

const App = (() => {
  const SETTINGS_KEY = 'omega_x_settings';

  const DEFAULT_SETTINGS = {
    capital: 10000, minConfidence: 65, minEdge: 5,
    maxPosition: 5, maxTheme: 20, maxCorrelated: 15,
    maxTailRisk: 10, maxDailyDD: 2, maxMonthlyDD: 8,
    refreshInterval: 60, minVolume: 500, minLiquidity: 100,
    maxMarkets: 100, committeeThreshold: 4, minGrade: 'B',
    stabilityThreshold: 15,
  };

  let settings = { ...DEFAULT_SETTINGS };
  let currentView = 'command';
  let regimeHistory = [];

  // ================================================================
  // BOOT
  // ================================================================
  async function boot() {
    loadSettings();
    applySettingsToInputs();
    initNav();
    initSettings();
    initKeyboardShortcuts();
    initSystemHealth();

    Portfolio.init();
    Calibration.init();

    if (typeof lucide !== 'undefined') lucide.createIcons();

    // Remove loading overlay with slight delay for effect
    setTimeout(() => {
      const overlay = document.getElementById('loadingOverlay');
      if (overlay) overlay.classList.add('hidden');
    }, 1000);

    // Start scanner
    await Scanner.init();
    Scanner.startAutoRefresh((settings.refreshInterval || 60) * 1000);

    // Wire up nav actions
    document.getElementById('backToScanner')?.addEventListener('click', () => navigateTo('scanner'));

    // Position calc
    document.getElementById('calcCapital')?.addEventListener('input', updateCalcResult);
    document.getElementById('calcMaxRisk')?.addEventListener('input', updateCalcResult);

    // Animate stats on load
    animateStatValue('cmdMarketsAnalyzed', 0, 0, 1000);

    // Kill switch init
    updateKillSwitchUI(false);

    // Start refresh display
    startRefreshDisplay();
  }

  // ================================================================
  // KEYBOARD SHORTCUTS
  // ================================================================
  function initKeyboardShortcuts() {
    const viewMap = {
      '1': 'command', '2': 'scanner', '3': 'analysis',
      '4': 'portfolio', '5': 'calibration', '6': 'governance', '7': 'settings',
    };

    document.addEventListener('keydown', e => {
      // Don't fire shortcuts when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      if (viewMap[e.key]) {
        e.preventDefault();
        navigateTo(viewMap[e.key]);
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        Scanner.loadMarkets();
        showToast('Refreshing markets…', 'info');
        return;
      }

      if (e.key === 'Escape' && currentView === 'analysis') {
        navigateTo('scanner');
        return;
      }

      if (e.key === '?') {
        showKeyboardHelp();
      }
    });
  }

  function showKeyboardHelp() {
    showToast('Shortcuts: 1-7 = views · R = refresh · Esc = back · ? = help', 'info');
  }

  // ================================================================
  // NAVIGATION
  // ================================================================
  function initNav() {
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        navigateTo(item.dataset.view);
      });
    });
  }

  function navigateTo(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const viewEl = document.getElementById('view-' + view);
    if (viewEl) viewEl.classList.add('active');
    const navEl = document.getElementById('nav-' + view);
    if (navEl) navEl.classList.add('active');

    currentView = view;

    if (view === 'portfolio') Portfolio.render();
    if (view === 'calibration') Calibration.render();
    if (view === 'settings') applySettingsToInputs();
  }

  // ================================================================
  // SETTINGS
  // ================================================================
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      settings = { ...DEFAULT_SETTINGS, ...saved };
    } catch (e) { settings = { ...DEFAULT_SETTINGS }; }
  }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }

  function getSettings() { return { ...settings }; }

  function applySettingsToInputs() {
    const map = {
      settingsCapital: 'capital', settingsMinConfidence: 'minConfidence',
      settingsMinEdge: 'minEdge', settingsMaxPosition: 'maxPosition',
      settingsMaxTheme: 'maxTheme', settingsMaxCorrelated: 'maxCorrelated',
      settingsMaxTailRisk: 'maxTailRisk', settingsMaxDailyDD: 'maxDailyDD',
      settingsMaxMonthlyDD: 'maxMonthlyDD', settingsRefresh: 'refreshInterval',
      settingsMinVolume: 'minVolume', settingsMinLiquidity: 'minLiquidity',
      settingsMaxMarkets: 'maxMarkets', settingsCommitteeThreshold: 'committeeThreshold',
      settingsStabilityThreshold: 'stabilityThreshold',
    };
    Object.entries(map).forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.value = settings[key];
    });
    const gradeEl = document.getElementById('settingsMinGrade');
    if (gradeEl) gradeEl.value = settings.minGrade;
  }

  function initSettings() {
    document.getElementById('saveSettingsBtn')?.addEventListener('click', () => {
      const map = {
        settingsCapital: 'capital', settingsMinConfidence: 'minConfidence',
        settingsMinEdge: 'minEdge', settingsMaxPosition: 'maxPosition',
        settingsMaxTheme: 'maxTheme', settingsMaxCorrelated: 'maxCorrelated',
        settingsMaxTailRisk: 'maxTailRisk', settingsMaxDailyDD: 'maxDailyDD',
        settingsMaxMonthlyDD: 'maxMonthlyDD', settingsRefresh: 'refreshInterval',
        settingsMinVolume: 'minVolume', settingsMinLiquidity: 'minLiquidity',
        settingsMaxMarkets: 'maxMarkets', settingsCommitteeThreshold: 'committeeThreshold',
        settingsStabilityThreshold: 'stabilityThreshold',
      };
      Object.entries(map).forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (el && el.value !== '') settings[key] = parseFloat(el.value);
      });
      const gradeEl = document.getElementById('settingsMinGrade');
      if (gradeEl) settings.minGrade = gradeEl.value;

      saveSettings();
      Portfolio.setCapital(settings.capital);
      Scanner.stopAutoRefresh();
      Scanner.startAutoRefresh(settings.refreshInterval * 1000);
      showToast('Settings saved ✓', 'success');
    });

    document.getElementById('resetSettingsBtn')?.addEventListener('click', () => {
      settings = { ...DEFAULT_SETTINGS };
      saveSettings();
      applySettingsToInputs();
      showToast('Settings reset to defaults', 'info');
    });
  }

  // ================================================================
  // SYSTEM HEALTH
  // ================================================================
  function initSystemHealth() {
    updateSystemHealth();
    setInterval(updateSystemHealth, 15000);
  }

  function updateSystemHealth() {
    const cacheStats = API.getCacheStats();
    setText('sysCacheRate', cacheStats.rate);
    setText('sysLastRefresh', new Date().toLocaleTimeString());
    const el = document.getElementById('sysApiStatus');
    if (el) { el.textContent = 'Online'; el.className = 'detail-value text-emerald'; }
  }

  // ================================================================
  // REFRESH DISPLAY
  // ================================================================
  function startRefreshDisplay() {
    let secondsSince = 0;
    setInterval(() => {
      secondsSince++;
      const el = document.getElementById('lastRefresh');
      if (el) {
        if (secondsSince < 60) el.textContent = secondsSince + 's ago';
        else el.textContent = Math.floor(secondsSince / 60) + 'm ago';
      }
    }, 1000);

    // Reset counter on market load
    const originalLoad = Scanner.loadMarkets;
  }

  // ================================================================
  // ANIMATED STAT COUNTER
  // ================================================================
  function animateStatValue(id, from, to, duration = 800) {
    const el = document.getElementById(id);
    if (!el || to === 0) return;
    const start = performance.now();
    const update = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * ease);
      el.textContent = current;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }

  // ================================================================
  // KILL SWITCH UI
  // ================================================================
  function updateKillSwitchUI(active, message) {
    const banner = document.getElementById('killSwitchBanner');
    const cmdEl = document.getElementById('cmdKillSwitch');
    if (banner) banner.classList.toggle('active', active);
    if (cmdEl) {
      cmdEl.textContent = active ? 'ACTIVE' : 'INACTIVE';
      cmdEl.className = 'stat-value ' + (active ? 'text-rose' : 'text-emerald');
    }
    if (message) setText('killSwitchMessage', message);
  }

  // ================================================================
  // POSITION CALCULATOR
  // ================================================================
  function updateCalcResult() {
    const capital = parseFloat(document.getElementById('calcCapital')?.value || 10000);
    const maxRisk = parseFloat(document.getElementById('calcMaxRisk')?.value || 5) / 100;
    const amount = capital * maxRisk;
    setText('calcPositionSize', '$' + amount.toFixed(2));
    setText('calcPositionPct', (maxRisk * 100).toFixed(1) + '% of capital');
  }

  // ================================================================
  // TOASTS
  // ================================================================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ'}</span><span class="toast-message">${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('visible'));
    });

    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 350);
    }, 4000);
  }

  // ================================================================
  // HELPERS
  // ================================================================
  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  // Global panel toggle for agent panels
  window.togglePanel = function(panelId) {
    const panel = document.getElementById(panelId);
    if (panel) panel.classList.toggle('expanded');
  };

  return { boot, navigateTo, getSettings, showToast, updateKillSwitchUI, animateStatValue };
})();

// ================================================================
// BOOT ON DOM READY
// ================================================================
document.addEventListener('DOMContentLoaded', () => {
  App.boot().catch(e => {
    console.error('Boot error:', e);
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.add('hidden');
    App.showToast('Boot error: ' + e.message, 'error');
  });
});
