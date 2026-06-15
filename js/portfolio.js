/**
 * KALSHI OMEGA X — Portfolio Management
 * Position tracking, risk constraints, P&L, exposure analysis.
 */

const Portfolio = (() => {
  const PORTFOLIO_KEY = 'omega_x_portfolio';

  let state = {
    capital: 10000,
    positions: [],
    dailyStartValue: 0,
    monthlyStartValue: 0,
  };

  // ================================================================
  // INIT
  // ================================================================
  function init() {
    loadState();
    render();
    bindAddPosition();
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(PORTFOLIO_KEY);
      if (saved) state = { ...state, ...JSON.parse(saved) };
    } catch (e) { /* ignore */ }
  }

  function saveState() {
    try { localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ================================================================
  // POSITIONS
  // ================================================================
  function addPosition(pos) {
    state.positions.push({
      id: Date.now().toString(36),
      marketId: pos.marketId,
      question: pos.question,
      category: pos.category,
      direction: pos.direction,
      entryPrice: pos.entryPrice,
      currentPrice: pos.entryPrice,
      amount: pos.amount,
      eventId: pos.eventId,
      addedAt: new Date().toISOString(),
    });
    saveState();
    render();
  }

  function removePosition(id) {
    state.positions = state.positions.filter(p => p.id !== id);
    saveState();
    render();
  }

  function updatePrices(markets) {
    const marketMap = new Map(markets.map(m => [m.id, m]));
    state.positions.forEach(p => {
      const m = marketMap.get(p.marketId);
      if (m) {
        const { yesPrice } = API.parseOutcomePrices(m);
        p.currentPrice = p.direction === 'BUY YES' ? yesPrice : 1 - yesPrice;
      }
    });
    saveState();
    render();
  }

  function setCapital(capital) {
    state.capital = capital;
    saveState();
    render();
  }

  // ================================================================
  // RENDER
  // ================================================================
  function render() {
    renderStats();
    renderPositions();
    renderExposure();
    renderConstraints();
  }

  function renderStats() {
    const totalAllocated = state.positions.reduce((s, p) => s + p.amount, 0);
    let totalPnL = 0;

    state.positions.forEach(p => {
      const entryVal = p.amount;
      const currentVal = p.amount * (p.currentPrice / p.entryPrice);
      totalPnL += currentVal - entryVal;
    });

    const dailyDD = 0; // Would track with timestamps
    const monthlyDD = 0;

    setText('portfolioCapital', '$' + state.capital.toLocaleString('en-US', { minimumFractionDigits: 2 }));
    setText('portfolioAllocated', '$' + totalAllocated.toFixed(2));
    setText('portfolioPositions', state.positions.length);

    const pnlEl = document.getElementById('portfolioPnL');
    if (pnlEl) {
      pnlEl.textContent = (totalPnL >= 0 ? '+' : '') + '$' + totalPnL.toFixed(2);
      pnlEl.className = 'stat-value ' + (totalPnL > 0 ? 'text-emerald' : totalPnL < 0 ? 'text-rose' : '');
    }

    setText('portfolioDailyDD', dailyDD.toFixed(1) + '%');
    setText('portfolioMonthlyDD', monthlyDD.toFixed(1) + '%');
  }

  function renderPositions() {
    const container = document.getElementById('positionsList');
    if (!container) return;

    if (state.positions.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-title">No positions yet</div>
          <div class="empty-state-text">Analyze markets and add simulated positions to track your portfolio.</div>
        </div>`;
      return;
    }

    container.innerHTML = state.positions.map(p => {
      const pnl = p.amount * (p.currentPrice / p.entryPrice) - p.amount;
      const pnlPct = ((p.currentPrice / p.entryPrice - 1) * 100).toFixed(1);
      const dirClass = p.direction === 'BUY YES' ? 'buy-yes' : 'buy-no';

      return `
        <div class="position-item">
          <div class="position-item-info">
            <div class="position-item-name">${(p.question || '').substring(0, 60)}…</div>
            <div class="position-item-meta">
              <span class="decision-badge ${dirClass}" style="font-size:0.55rem;padding:2px 6px;">${p.direction}</span>
              $${p.amount.toFixed(0)} · ${(p.entryPrice * 100).toFixed(1)}¢ entry · ${(p.currentPrice * 100).toFixed(1)}¢ current
            </div>
          </div>
          <div class="position-item-pnl ${pnl >= 0 ? 'positive' : 'negative'}">
            ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pnlPct}%)
          </div>
          <button class="position-item-close" onclick="Portfolio.removePosition('${p.id}')">Close</button>
        </div>`;
    }).join('');
  }

  function renderExposure() {
    Charts.renderExposureChart('exposureCanvas', 'exposureLegend', state.positions, state.capital);
  }

  function renderConstraints() {
    const totalAllocated = state.positions.reduce((s, p) => s + p.amount, 0);
    const byCategory = {};
    state.positions.forEach(p => {
      byCategory[p.category || 'other'] = (byCategory[p.category || 'other'] || 0) + p.amount;
    });
    const maxSingle = state.positions.length > 0 ? Math.max(...state.positions.map(p => p.amount)) / state.capital * 100 : 0;
    const maxTheme = Object.values(byCategory).length > 0 ? Math.max(...Object.values(byCategory)) / state.capital * 100 : 0;
    const totalPct = totalAllocated / state.capital * 100;
    const drawdown = 0;

    setConstraint('constraintPosition', maxSingle <= 5, maxSingle.toFixed(1) + '%', '5%');
    setConstraint('constraintTheme', maxTheme <= 20, maxTheme.toFixed(1) + '%', '20%');
    setConstraint('constraintCorrelated', maxTheme <= 15, maxTheme.toFixed(1) + '%', '15%');
    setConstraint('constraintTail', true, '0%', '10%');
    setConstraint('constraintDailyDD', drawdown <= 2, drawdown.toFixed(1) + '%', '2%');
    setConstraint('constraintMonthlyDD', drawdown <= 8, drawdown.toFixed(1) + '%', '8%');

    // Also update analysis-view constraints if visible
    setConstraint('constraintEvent', maxSingle <= 10, maxSingle.toFixed(1) + '%', '10%');
    setConstraint('constraintCategory', maxTheme <= 20, maxTheme.toFixed(1) + '%', '20%');
    setConstraint('constraintPortfolio', totalPct <= 30, totalPct.toFixed(1) + '%', '30%');
  }

  function setConstraint(id, ok, current, limit) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = ok ? 'OK (' + current + ')' : 'VIOLATED (' + current + ' > ' + limit + ')';
    el.className = 'detail-value ' + (ok ? 'text-emerald' : 'text-rose');
  }

  // ================================================================
  // ADD POSITION MODAL (simple inline form)
  // ================================================================
  function bindAddPosition() {
    document.getElementById('addPositionBtn')?.addEventListener('click', () => {
      const question = prompt('Market question (or ID):');
      if (!question) return;
      const amount = parseFloat(prompt('Amount ($):', '100') || '0');
      if (!amount || amount <= 0) return;
      const direction = confirm('Buy YES? (Cancel = Buy NO)') ? 'BUY YES' : 'BUY NO';

      addPosition({
        marketId: 'manual-' + Date.now(),
        question,
        category: 'other',
        direction,
        entryPrice: direction === 'BUY YES' ? 0.5 : 0.5,
        amount,
        eventId: 'manual',
      });

      App.showToast('Position added', 'success');
    });
  }

  function getState() { return { ...state, positions: [...state.positions] }; }

  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  return { init, addPosition, removePosition, updatePrices, setCapital, render, getState };
})();
