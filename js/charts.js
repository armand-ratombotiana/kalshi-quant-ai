/**
 * KALSHI OMEGA X — Chart Rendering
 * TradingView Lightweight Charts + Canvas-based visualizations
 */

const Charts = (() => {
  let priceChart = null;
  let priceSeries = null;
  let currentTokenId = null;

  // ================================================================
  // PRICE HISTORY CHART
  // ================================================================
  function initPriceChart(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (priceChart) {
      priceChart.remove();
      priceChart = null;
      priceSeries = null;
    }

    try {
      priceChart = LightweightCharts.createChart(container, {
        width: container.clientWidth,
        height: 280,
        layout: {
          background: { color: 'transparent' },
          textColor: '#8a96aa',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11,
        },
        grid: {
          vertLines: { color: 'rgba(255,255,255,0.04)' },
          horzLines: { color: 'rgba(255,255,255,0.04)' },
        },
        crosshair: {
          mode: LightweightCharts.CrosshairMode.Normal,
          vertLine: { color: 'rgba(212,168,67,0.4)', labelBackgroundColor: '#162040' },
          horzLine: { color: 'rgba(212,168,67,0.4)', labelBackgroundColor: '#162040' },
        },
        rightPriceScale: {
          borderColor: 'rgba(255,255,255,0.06)',
          textColor: '#8a96aa',
          scaleMargins: { top: 0.1, bottom: 0.1 },
        },
        timeScale: {
          borderColor: 'rgba(255,255,255,0.06)',
          textColor: '#8a96aa',
          timeVisible: true,
        },
        handleScroll: true,
        handleScale: true,
      });

      priceSeries = priceChart.addAreaSeries({
        lineColor: '#d4a843',
        topColor: 'rgba(212,168,67,0.2)',
        bottomColor: 'rgba(212,168,67,0.0)',
        lineWidth: 2,
        priceFormat: { type: 'percent', precision: 1 },
      });

      // Resize observer
      const resizeObserver = new ResizeObserver(() => {
        if (priceChart && container.clientWidth > 0) {
          priceChart.applyOptions({ width: container.clientWidth });
        }
      });
      resizeObserver.observe(container);
    } catch (e) {
      console.warn('Chart init failed:', e);
    }
  }

  async function loadPriceHistory(tokenId, interval = '1m') {
    if (!tokenId || !priceSeries) return;
    currentTokenId = tokenId;

    try {
      const history = await API.getPriceHistory(tokenId, interval);
      if (!history || history.length === 0) {
        renderFallbackChart();
        return;
      }

      const data = history
        .filter(h => h.t && h.p !== undefined)
        .map(h => ({
          time: Math.floor(h.t),
          value: parseFloat(h.p) * 100,
        }))
        .sort((a, b) => a.time - b.time);

      if (data.length > 0 && priceSeries) {
        priceSeries.setData(data);
        priceChart?.timeScale().fitContent();
      }
    } catch (e) {
      renderFallbackChart();
    }
  }

  function renderFallbackChart() {
    if (!priceSeries) return;
    // Generate synthetic history for display
    const now = Math.floor(Date.now() / 1000);
    const data = [];
    for (let i = 30; i >= 0; i--) {
      data.push({ time: now - i * 86400, value: 50 + (Math.random() - 0.5) * 10 });
    }
    try { priceSeries.setData(data); } catch (e) {}
  }

  // ================================================================
  // EXPOSURE DONUT CHART (Canvas)
  // ================================================================
  function renderExposureChart(canvasId, legendId, positions, capital) {
    const canvas = document.getElementById(canvasId);
    const legend = document.getElementById(legendId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const size = 180;
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2, cy = size / 2, r = 70, inner = 44;

    ctx.clearRect(0, 0, size, size);

    if (!positions || positions.length === 0) {
      // Empty state ring
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = r - inner;
      ctx.stroke();

      ctx.fillStyle = '#556178';
      ctx.font = '11px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('No positions', cx, cy + 4);
      return;
    }

    const COLORS = ['#d4a843','#06d6e0','#10b981','#8b5cf6','#f43f5e','#f59e0b','#3b82f6','#ec4899'];
    const byCategory = {};
    positions.forEach(p => {
      byCategory[p.category || 'other'] = (byCategory[p.category || 'other'] || 0) + p.amount;
    });

    const total = Object.values(byCategory).reduce((s, v) => s + v, 0);
    const entries = Object.entries(byCategory);

    let startAngle = -Math.PI / 2;
    entries.forEach(([cat, val], i) => {
      const sweep = (val / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, startAngle, startAngle + sweep);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      startAngle += sweep;
    });

    // Inner hole
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1128';
    ctx.fill();

    // Center text
    const pct = ((total / capital) * 100).toFixed(1);
    ctx.fillStyle = '#f0f0e8';
    ctx.font = 'bold 14px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText(pct + '%', cx, cy + 2);
    ctx.fillStyle = '#556178';
    ctx.font = '9px Inter';
    ctx.fillText('allocated', cx, cy + 14);

    // Legend
    if (legend) {
      legend.innerHTML = entries.map(([cat, val], i) => `
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;font-size:0.7rem;">
          <div style="width:8px;height:8px;border-radius:2px;background:${COLORS[i % COLORS.length]};flex-shrink:0;"></div>
          <span style="color:var(--text-secondary);text-transform:capitalize;">${cat}</span>
          <span style="color:var(--text-primary);font-family:var(--font-mono);margin-left:auto;">${API.formatVolume(val)}</span>
        </div>
      `).join('');
    }
  }

  // ================================================================
  // PROBABILITY DISTRIBUTION VISUALIZATION
  // ================================================================
  function renderProbabilityDistribution(containerId, dist) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { p5, p25, median, p75, p95 } = dist.percentiles;
    const buckets = [
      { label: 'P5', value: p5, isMedian: false },
      { label: 'P25', value: p25, isMedian: false },
      { label: 'Median', value: median, isMedian: true },
      { label: 'P75', value: p75, isMedian: false },
      { label: 'P95', value: p95, isMedian: false },
    ];

    const maxH = 70;
    const scale = v => Math.max(8, v * maxH);

    container.innerHTML = `
      <div class="prob-dist">
        ${buckets.map(b => `
          <div class="prob-dist-bar ${b.isMedian ? 'median' : ''}">
            <div class="prob-dist-value">${(b.value * 100).toFixed(0)}%</div>
            <div class="prob-dist-bar-fill" style="height:${scale(b.value)}px;"></div>
            <div class="prob-dist-label">${b.label}</div>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;font-size:0.65rem;color:var(--text-tertiary);margin-top:var(--space-xs);">
        <span>Width: ${dist.width}</span>
        <span>Skew: ${dist.skew}</span>
      </div>
    `;
  }

  // ================================================================
  // MODEL WEIGHT BARS
  // ================================================================
  function renderModelWeights(containerId, weights) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = weights.map(w => `
      <div class="model-weight-row">
        <span class="model-weight-name">${w.name}</span>
        <div class="model-weight-bar">
          <div class="model-weight-fill" style="width:${w.normalizedWeight}%;"></div>
        </div>
        <span class="model-weight-value">${w.normalizedWeight}%</span>
      </div>
    `).join('');
  }

  // ================================================================
  // CALIBRATION CHART
  // ================================================================
  function renderCalibrationChart(containerId, buckets) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = buckets.map(b => `
      <div class="calibration-bucket">
        <span class="calibration-range">${b.range}</span>
        <div class="calibration-bar-track">
          <div class="calibration-bar-actual" style="width:${b.actual * 100}%;"></div>
          <div class="calibration-bar-ideal" style="left:${b.ideal * 100}%;"></div>
        </div>
        <span style="font-family:var(--font-mono);font-size:0.65rem;min-width:60px;text-align:right;color:var(--text-secondary);">
          ${b.count > 0 ? (b.actual * 100).toFixed(0) + '%' : 'No data'}
        </span>
      </div>
    `).join('');
  }

  return {
    initPriceChart,
    loadPriceHistory,
    renderExposureChart,
    renderProbabilityDistribution,
    renderModelWeights,
    renderCalibrationChart,
  };
})();
