/**
 * KALSHI OMEGA X — Market Scanner v15.1
 * Improved opportunity detection, active alerts, WATCH signal support.
 */

const Scanner = (() => {
  let allMarkets = [];
  let filteredMarkets = [];
  let analysisCache = new Map();
  let refreshTimer = null;
  let currentCategory = 'all';
  let currentSort = 'edge';
  let currentSearch = '';
  let offset = 0;
  const PAGE_SIZE = 50;
  let lastRefreshTime = null;

  // ================================================================
  // INIT
  // ================================================================
  async function init() {
    bindFilters();
    await loadMarkets();
  }

  function bindFilters() {
    document.getElementById('searchInput')?.addEventListener('input', e => {
      currentSearch = e.target.value.toLowerCase();
      applyFilters();
    });

    document.getElementById('categoryFilters')?.addEventListener('click', e => {
      const chip = e.target.closest('[data-category]');
      if (!chip) return;
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.dataset.category;
      applyFilters();
    });

    document.getElementById('sortSelect')?.addEventListener('change', e => {
      currentSort = e.target.value;
      applyFilters();
    });

    document.getElementById('loadMoreBtn')?.addEventListener('click', () => {
      offset += PAGE_SIZE;
      loadMarkets(true);
    });
  }

  // ================================================================
  // LOAD MARKETS
  // ================================================================
  async function loadMarkets(append = false) {
    if (!append) { offset = 0; showTableLoading(); }

    const settings = App.getSettings();

    try {
      const markets = await API.getActiveMarkets({
        limit: PAGE_SIZE,
        offset,
        order: 'volume24hr',
        ascending: false,
        liquidity_num_min: settings.minLiquidity || 100,
        volume_num_min: settings.minVolume || 500,
      });

      if (!Array.isArray(markets)) throw new Error('Invalid API response');

      if (append) { allMarkets = [...allMarkets, ...markets]; }
      else { allMarkets = markets; analysisCache.clear(); }

      allMarkets.forEach(m => {
        if (!analysisCache.has(m.id)) {
          try { analysisCache.set(m.id, Agents.runQuickAnalysis(m)); }
          catch (e) { analysisCache.set(m.id, { signal: 'NO TRADE', confidence: 0, edge: 0, absEdge: 0, grade: 'F', marketProb: 0.5, estimatedProb: 0.5, category: 'other', evidenceQuality: 0, volume24h: 0, liquidity: 0, daysLeft: 999 }); }
        }
      });

      lastRefreshTime = new Date();
      const badge = document.getElementById('marketCount');
      if (badge) badge.textContent = allMarkets.length;

      applyFilters();
      updateScannerStats();
      updateLoadMoreBtn(markets.length);
      updateAlerts();

      // Sync last refresh across UI
      const refreshEl = document.getElementById('lastRefresh');
      if (refreshEl) refreshEl.textContent = lastRefreshTime.toLocaleTimeString();
      const sysEl = document.getElementById('sysLastRefresh');
      if (sysEl) sysEl.textContent = lastRefreshTime.toLocaleTimeString();

    } catch (e) {
      console.error('Failed to load markets:', e);
      App.showToast('Failed to fetch markets: ' + e.message, 'error');
      showTableError(e.message);
    }
  }

  // ================================================================
  // FILTERS & SORT
  // ================================================================
  function applyFilters() {
    let markets = [...allMarkets];

    if (currentCategory !== 'all') {
      markets = markets.filter(m => {
        const qa = analysisCache.get(m.id);
        return qa && qa.category === currentCategory;
      });
    }

    if (currentSearch) {
      markets = markets.filter(m => (m.question || '').toLowerCase().includes(currentSearch));
    }

    markets.sort((a, b) => {
      const qa = analysisCache.get(a.id) || {};
      const qb = analysisCache.get(b.id) || {};
      switch (currentSort) {
        case 'edge':       return (qb.absEdge || 0) - (qa.absEdge || 0);
        case 'confidence': return (qb.confidence || 0) - (qa.confidence || 0);
        case 'grade': {
          const order = { 'A+': 0, 'A': 1, 'B': 2, 'C': 3, 'D': 4, 'F': 5 };
          return (order[qa.grade] ?? 6) - (order[qb.grade] ?? 6);
        }
        case 'volume':      return (b.volume24hr || 0) - (a.volume24hr || 0);
        case 'liquidity':   return (b.liquidityNum || 0) - (a.liquidityNum || 0);
        case 'probability': return (b.lastTradePrice || 0) - (a.lastTradePrice || 0);
        default:            return (qb.absEdge || 0) - (qa.absEdge || 0);
      }
    });

    filteredMarkets = markets;
    renderTable(markets);
  }

  // ================================================================
  // RENDER TABLE
  // ================================================================
  function renderTable(markets) {
    const tbody = document.getElementById('marketsTableBody');
    if (!tbody) return;

    if (markets.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:var(--space-2xl);color:var(--text-tertiary);">No markets match current filters</td></tr>`;
      return;
    }

    tbody.innerHTML = markets.map(market => {
      const qa = analysisCache.get(market.id) || {};
      const { yesPrice } = API.parseOutcomePrices(market);
      const edge = qa.edge || 0;
      const absEdge = qa.absEdge || 0;
      const conf = qa.confidence || 0;
      const signal = qa.signal || 'NO TRADE';
      const grade = qa.grade || 'F';

      const edgeClass = absEdge > 0.05 ? (edge > 0 ? 'positive' : 'negative') : 'neutral';
      const edgeSign = edge > 0 ? '+' : '';
      const signalClass = signal === 'BUY YES' ? 'buy-yes' : signal === 'BUY NO' ? 'buy-no' : signal === 'HOLD' ? 'hold' : signal === 'WATCH' ? 'watch' : 'no-trade';
      const gradeClass = `grade-${grade.toLowerCase().replace('+', '-plus')}`;
      const confColor = conf >= 65 ? 'var(--accent-emerald)' : conf >= 50 ? 'var(--accent-gold)' : 'var(--text-tertiary)';
      const icon = market.icon || market.image || '';
      const question = (market.question || 'Unknown Market').substring(0, 80);
      const isOpportunity = signal === 'BUY YES' || signal === 'BUY NO' || signal === 'WATCH';

      return `
        <tr data-market-id="${market.id}" onclick="Scanner.selectMarket('${market.id}')" ${isOpportunity ? 'class="opportunity-row"' : ''}>
          <td>
            <div class="market-cell">
              ${icon ? `<img class="market-cell-icon" src="${icon}" alt="" onerror="this.style.display='none'">` : '<div class="market-cell-icon-placeholder"></div>'}
              <div class="market-cell-text">
                <div class="market-cell-name" title="${market.question || ''}">${question}</div>
                <div class="market-cell-meta">
                  <span class="market-cell-category">${qa.category || 'other'}</span>
                  ${qa.daysLeft <= 7 ? `<span class="expiry-badge">${qa.daysLeft}d left</span>` : ''}
                </div>
              </div>
            </div>
          </td>
          <td><span class="prob-cell">${(yesPrice * 100).toFixed(1)}%</span></td>
          <td><span class="prob-cell text-gold">${((qa.estimatedProb || yesPrice) * 100).toFixed(1)}%</span></td>
          <td><span class="edge-cell ${edgeClass}">${edgeSign}${(edge * 100).toFixed(1)}pp</span></td>
          <td>
            <div class="confidence-bar">
              <div class="confidence-bar-track">
                <div class="confidence-bar-fill" style="width:${Math.min(100, conf)}%;background:${confColor};"></div>
              </div>
              <span class="confidence-bar-value" style="color:${confColor};">${conf}%</span>
            </div>
          </td>
          <td><span class="grade-badge ${gradeClass}">${grade}</span></td>
          <td class="text-secondary" style="font-family:var(--font-mono);font-size:0.75rem;">${API.formatVolume(market.volume24hr || 0)}</td>
          <td><span class="decision-badge ${signalClass}">${signal}</span></td>
        </tr>`;
    }).join('');
  }

  // ================================================================
  // STATS & OPPORTUNITIES
  // ================================================================
  function updateScannerStats() {
    const analyses = [...analysisCache.values()];
    // Count BUY YES, BUY NO, and WATCH as opportunities
    const opportunities = analyses.filter(a => ['BUY YES', 'BUY NO', 'WATCH'].includes(a.signal)).length;
    const avgConf = analyses.length > 0 ? Math.round(analyses.reduce((s, a) => s + (a.confidence || 0), 0) / analyses.length) : 0;
    const totalVol = allMarkets.reduce((s, m) => s + (m.volume24hr || 0), 0);

    setText('statMarketsAnalyzed', allMarkets.length);
    setText('statOpportunities', opportunities);
    setText('statAvgConfidence', avgConf + '%');
    setText('statTotalVolume', API.formatVolume(totalVol));

    // Command center sync
    setText('cmdMarketsAnalyzed', allMarkets.length);
    setText('cmdOpportunities', opportunities);
    setText('cmdAvgConfidence', avgConf + '%');
    setText('sysCacheRate', API.getCacheStats().rate);
    setText('sysForecastCount', 0);

    renderTopOpportunities();
    updateCmdGrade(analyses);
  }

  function renderTopOpportunities() {
    const container = document.getElementById('topOpportunities');
    if (!container) return;

    const top = allMarkets
      .map(m => ({ market: m, qa: analysisCache.get(m.id) || {} }))
      .filter(({ qa }) => ['BUY YES', 'BUY NO', 'WATCH'].includes(qa.signal))
      .sort((a, b) => {
        // Rank: BUY > WATCH, then by absEdge
        const sigRank = { 'BUY YES': 0, 'BUY NO': 0, 'WATCH': 1 };
        const ra = sigRank[a.qa.signal] ?? 2, rb = sigRank[b.qa.signal] ?? 2;
        if (ra !== rb) return ra - rb;
        return (b.qa.absEdge || 0) - (a.qa.absEdge || 0);
      })
      .slice(0, 8);

    if (top.length === 0) {
      container.innerHTML = `
        <div style="padding:var(--space-xl);text-align:center;">
          <div style="font-size:2rem;margin-bottom:var(--space-sm);">🔍</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);font-weight:600;">Scanning for edges…</div>
          <div style="font-size:0.72rem;color:var(--text-tertiary);margin-top:4px;">No markets meet the minimum confidence and edge thresholds yet.</div>
        </div>`;
      return;
    }

    container.innerHTML = top.map(({ market, qa }, i) => {
      const edge = qa.edge || 0;
      const edgeSign = edge > 0 ? '+' : '';
      const color = qa.signal === 'BUY YES' ? 'var(--accent-emerald)' : qa.signal === 'BUY NO' ? 'var(--accent-rose)' : 'var(--accent-amber)';
      const sigClass = qa.signal === 'BUY YES' ? 'buy-yes' : qa.signal === 'BUY NO' ? 'buy-no' : 'watch';
      return `
        <div class="top-opportunity" onclick="Scanner.selectMarket('${market.id}')" style="cursor:pointer;">
          <span class="top-opportunity-rank">#${i + 1}</span>
          <div class="top-opportunity-info">
            <div class="top-opportunity-name">${(market.question || '').substring(0, 68)}…</div>
            <div style="display:flex;align-items:center;gap:6px;margin-top:3px;">
              <span style="font-size:0.6rem;color:var(--text-tertiary);text-transform:uppercase;">${qa.category}</span>
              <span class="decision-badge ${sigClass}" style="font-size:0.55rem;padding:1px 6px;">${qa.signal}</span>
              <span class="grade-badge grade-${(qa.grade || 'f').toLowerCase().replace('+','-plus')}" style="font-size:0.5rem;padding:0 4px;min-width:20px;height:16px;">${qa.grade}</span>
              <span style="font-size:0.65rem;color:var(--text-tertiary);">${qa.confidence}% conf</span>
            </div>
          </div>
          <span class="top-opportunity-edge" style="color:${color};">${edgeSign}${(edge * 100).toFixed(1)}pp</span>
        </div>`;
    }).join('');
  }

  function updateCmdGrade(analyses) {
    const gradeEl = document.getElementById('cmdAvgGrade');
    if (!gradeEl) return;
    const buys = analyses.filter(a => a.signal === 'BUY YES' || a.signal === 'BUY NO');
    if (buys.length === 0) { gradeEl.innerHTML = '<span style="color:var(--text-tertiary);">—</span>'; return; }
    const grades = buys.map(a => a.grade);
    const bestGrade = grades.reduce((best, g) => {
      const order = ['A+','A','B','C','D','F'];
      return order.indexOf(g) < order.indexOf(best) ? g : best;
    }, 'F');
    const cls = `grade-${bestGrade.toLowerCase().replace('+','-plus')}`;
    gradeEl.innerHTML = `<span class="grade-badge ${cls}">${bestGrade}</span>`;
  }

  // ================================================================
  // ACTIVE ALERTS
  // ================================================================
  function updateAlerts() {
    const alerts = [];

    // Price spike alerts
    allMarkets.forEach(m => {
      const priceChange1h = m.oneHourPriceChange || 0;
      if (Math.abs(priceChange1h) >= 0.05) {
        alerts.push({
          type: priceChange1h > 0 ? 'surge' : 'drop',
          icon: priceChange1h > 0 ? '📈' : '📉',
          text: `${(m.question || '').substring(0, 50)}… moved ${priceChange1h > 0 ? '+' : ''}${(priceChange1h * 100).toFixed(1)}% in 1h`,
          color: priceChange1h > 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)',
          marketId: m.id,
        });
      }
    });

    // New opportunity alerts
    const newOpps = [...analysisCache.values()].filter(a => a.signal === 'BUY YES' || a.signal === 'BUY NO');
    if (newOpps.length > 0) {
      alerts.push({
        type: 'opportunity',
        icon: '⚡',
        text: `${newOpps.length} BUY signal${newOpps.length > 1 ? 's' : ''} detected across ${[...new Set(newOpps.map(a => a.category))].join(', ')} markets`,
        color: 'var(--accent-gold)',
        marketId: null,
      });
    }

    // Volume anomaly alerts
    allMarkets.forEach(m => {
      const daily = (m.volume1wk || 0) / 7;
      if (daily > 0 && (m.volume24hr || 0) > daily * 3 && m.volume24hr > 20000) {
        alerts.push({
          type: 'volume',
          icon: '🔥',
          text: `Volume surge: ${(m.question || '').substring(0, 45)}… — ${(m.volume24hr / daily).toFixed(1)}x average`,
          color: 'var(--accent-amber)',
          marketId: m.id,
        });
      }
    });

    // Near expiry
    allMarkets.forEach(m => {
      const qa = analysisCache.get(m.id);
      if (qa && qa.daysLeft <= 3 && qa.daysLeft > 0 && (qa.signal === 'BUY YES' || qa.signal === 'BUY NO')) {
        alerts.push({
          type: 'expiry',
          icon: '⏰',
          text: `EXPIRING: ${(m.question || '').substring(0, 45)}… — ${qa.daysLeft}d left with ${qa.signal} signal`,
          color: 'var(--accent-rose)',
          marketId: m.id,
        });
      }
    });

    renderAlerts(alerts.slice(0, 8));
  }

  function renderAlerts(alerts) {
    const container = document.getElementById('activeAlerts');
    if (!container) return;

    if (alerts.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-text">No active alerts — all markets nominal</div></div>`;
      return;
    }

    container.innerHTML = alerts.map(a => `
      <div class="alert-item ${a.type}" ${a.marketId ? `onclick="Scanner.selectMarket('${a.marketId}');App.navigateTo('analysis');" style="cursor:pointer;"` : ''}>
        <span class="alert-icon">${a.icon}</span>
        <span class="alert-text" style="color:${a.color};">${a.text}</span>
      </div>`).join('');
  }

  // ================================================================
  // SELECT MARKET → ANALYSIS
  // ================================================================
  function selectMarket(marketId) {
    const market = allMarkets.find(m => m.id === marketId);
    if (!market) return;
    App.navigateTo('analysis');
    Analysis.analyze(market, analysisCache.get(marketId));
  }

  // ================================================================
  // AUTO-REFRESH
  // ================================================================
  function startAutoRefresh(intervalMs) {
    stopAutoRefresh();
    refreshTimer = setInterval(() => loadMarkets(), intervalMs);
  }

  function stopAutoRefresh() {
    if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
  }

  // ================================================================
  // HELPERS
  // ================================================================
  function showTableLoading() {
    const tbody = document.getElementById('marketsTableBody');
    if (tbody) tbody.innerHTML = `
      <tr><td colspan="8" style="text-align:center;padding:var(--space-2xl);">
        <div style="display:inline-flex;align-items:center;gap:var(--space-sm);color:var(--text-tertiary);font-size:0.8rem;">
          <div class="loading-spinner" style="width:20px;height:20px;border-width:2px;"></div>
          Scanning ${allMarkets.length > 0 ? allMarkets.length + ' markets' : 'live markets'}…
        </div>
      </td></tr>`;
  }

  function showTableError(msg) {
    const tbody = document.getElementById('marketsTableBody');
    if (tbody) tbody.innerHTML = `
      <tr><td colspan="8" style="text-align:center;padding:var(--space-2xl);color:var(--accent-rose);font-size:0.8rem;">
        ⚠ ${msg} — <button onclick="Scanner.loadMarkets()" style="background:none;border:none;color:var(--accent-gold);cursor:pointer;text-decoration:underline;">Retry</button>
      </td></tr>`;
  }

  function updateLoadMoreBtn(count) {
    const btn = document.getElementById('loadMoreBtn');
    if (btn) btn.style.display = count >= PAGE_SIZE ? 'inline-flex' : 'none';
  }

  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  function getMarkets() { return allMarkets; }
  function getAnalysisCache() { return analysisCache; }

  return { init, loadMarkets, selectMarket, startAutoRefresh, stopAutoRefresh, getMarkets, getAnalysisCache };
})();
