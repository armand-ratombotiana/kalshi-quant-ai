/**
 * KALSHI OMEGA X — Calibration Engine
 * Brier scores, log loss, calibration curves, forecast history.
 */

const Calibration = (() => {
  const CAL_KEY = 'omega_x_calibration';

  let records = [];

  // ================================================================
  // INIT
  // ================================================================
  function init() {
    loadRecords();
    render();
  }

  function loadRecords() {
    try { records = JSON.parse(localStorage.getItem(CAL_KEY) || '[]'); } catch (e) { records = []; }
  }

  function saveRecords() {
    try { localStorage.setItem(CAL_KEY, JSON.stringify(records)); } catch (e) {}
  }

  // ================================================================
  // RECORD A RESOLVED FORECAST
  // ================================================================
  function addResolvedForecast(forecastId, probability, outcome) {
    const brier = Math.pow(probability - outcome, 2);
    const logLoss = outcome === 1
      ? -Math.log(Math.max(probability, 1e-7))
      : -Math.log(Math.max(1 - probability, 1e-7));

    records.push({ forecastId, probability, outcome, brier, logLoss, resolvedAt: new Date().toISOString() });
    saveRecords();
    render();
  }

  // ================================================================
  // METRICS
  // ================================================================
  function computeMetrics() {
    if (records.length === 0) return null;
    const n = records.length;

    // Brier Score
    const brierScore = records.reduce((s, r) => s + r.brier, 0) / n;

    // Log Loss
    const logLoss = records.reduce((s, r) => s + r.logLoss, 0) / n;

    // Calibration Error (expected calibration error via buckets)
    const buckets = buildBuckets();
    const calError = buckets
      .filter(b => b.count > 0)
      .reduce((s, b) => s + (b.count / n) * Math.abs(b.actual - b.ideal), 0);

    // Sharpness (avg deviation of probabilities from 0.5)
    const sharpness = records.reduce((s, r) => s + Math.abs(r.probability - 0.5), 0) / n;

    // Discrimination (correlation between probability and outcome)
    const outcomes = records.map(r => r.outcome);
    const probs = records.map(r => r.probability);
    const meanOutcome = outcomes.reduce((a, b) => a + b, 0) / n;
    const meanProb = probs.reduce((a, b) => a + b, 0) / n;
    const cov = probs.reduce((s, p, i) => s + (p - meanProb) * (outcomes[i] - meanOutcome), 0) / n;
    const stdP = Math.sqrt(probs.reduce((s, p) => s + Math.pow(p - meanProb, 2), 0) / n);
    const stdO = Math.sqrt(outcomes.reduce((s, o) => s + Math.pow(o - meanOutcome, 2), 0) / n);
    const discrimination = (stdP > 0 && stdO > 0) ? (cov / (stdP * stdO)).toFixed(3) : '—';

    return { brierScore, logLoss, calError, sharpness, discrimination, n };
  }

  function buildBuckets() {
    const ranges = [[0, 0.1], [0.1, 0.2], [0.2, 0.3], [0.3, 0.4], [0.4, 0.5], [0.5, 0.6], [0.6, 0.7], [0.7, 0.8], [0.8, 0.9], [0.9, 1.01]];
    return ranges.map(([lo, hi]) => {
      const inBucket = records.filter(r => r.probability >= lo && r.probability < hi);
      const count = inBucket.length;
      const actual = count > 0 ? inBucket.reduce((s, r) => s + r.outcome, 0) / count : 0;
      const ideal = (lo + Math.min(hi, 1.0)) / 2;
      return { range: `${Math.round(lo * 100)}–${Math.round(Math.min(hi, 1) * 100)}%`, lo, hi, count, actual, ideal };
    });
  }

  // ================================================================
  // RENDER
  // ================================================================
  function render() {
    const metrics = computeMetrics();
    renderStats(metrics);
    renderBuckets();
    renderHistory();
    renderGovernanceStats();
  }

  function renderStats(m) {
    setText('calTotalForecasts', records.length);
    if (!m) {
      ['calBrierScore', 'calLogLoss', 'calCalibrationError', 'calSharpness', 'calDiscrimination'].forEach(id => setText(id, '—'));
      return;
    }
    setText('calBrierScore', m.brierScore.toFixed(4));
    setText('calLogLoss', m.logLoss.toFixed(4));
    setText('calCalibrationError', (m.calError * 100).toFixed(1) + '%');
    setText('calSharpness', m.sharpness.toFixed(3));
    setText('calDiscrimination', m.discrimination);
  }

  function renderBuckets() {
    const container = document.getElementById('calibrationBuckets');
    if (!container) return;
    const buckets = buildBuckets();

    if (records.length === 0) {
      container.innerHTML = `
        <div style="text-align:center;padding:var(--space-xl);color:var(--text-tertiary);font-size:0.8rem;">
          Calibration data will appear after forecasts resolve.
        </div>
        <div style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:0 var(--space-md) var(--space-md);">
          ${buckets.map(b => `
            <div style="text-align:center;">
              <div style="height:60px;background:var(--glass-bg);border-radius:var(--radius-sm);border:1px solid var(--border-primary);display:flex;align-items:flex-end;overflow:hidden;">
                <div style="width:100%;background:rgba(212,168,67,0.15);height:${(b.ideal*100).toFixed(0)}%;"></div>
              </div>
              <div style="font-size:0.55rem;color:var(--text-tertiary);margin-top:2px;">${b.range}</div>
            </div>`).join('')}
        </div>`;
      return;
    }

    Charts.renderCalibrationChart(container.id, buckets);
  }

  function renderHistory() {
    const container = document.getElementById('forecastHistory');
    if (!container) return;

    if (records.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-text">No resolved forecasts yet.</div></div>';
      return;
    }

    container.innerHTML = `
      <table class="data-table">
        <thead><tr>
          <th>Forecast ID</th><th>Probability</th><th>Outcome</th><th>Brier</th><th>Resolved</th>
        </tr></thead>
        <tbody>
          ${records.slice(-20).reverse().map(r => `
            <tr>
              <td style="font-family:var(--font-mono);font-size:0.7rem;">${r.forecastId}</td>
              <td>${(r.probability * 100).toFixed(1)}%</td>
              <td style="color:${r.outcome === 1 ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">${r.outcome === 1 ? 'YES' : 'NO'}</td>
              <td style="font-family:var(--font-mono);">${r.brier.toFixed(4)}</td>
              <td style="font-size:0.7rem;color:var(--text-tertiary);">${new Date(r.resolvedAt).toLocaleDateString()}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  function renderGovernanceStats() {
    const records = Governance.getAccountabilityRecords();
    setText('govActiveForecasts', records.filter(r => r.outcome === 'PENDING').length);
    setText('govAccountabilityCount', records.length);
    setText('govDecisionQuality', records.length > 0 ? (records.reduce((s, r) => s + (r.decisionQuality || 0), 0) / records.length).toFixed(0) + '/100' : '—');

    const logContainer = document.getElementById('accountabilityLog');
    if (logContainer) {
      if (records.length === 0) {
        logContainer.innerHTML = '<div class="empty-state"><div class="empty-state-text">No accountability records yet.</div></div>';
      } else {
        logContainer.innerHTML = records.slice(-10).reverse().map(r => `
          <div style="padding:var(--space-sm);background:var(--glass-bg);border-radius:var(--radius-sm);margin-bottom:var(--space-xs);border:1px solid var(--border-primary);">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
              <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-gold);">${r.forecastId}</span>
              <span class="grade-badge ${`grade-${(r.forecastGrade || 'f').toLowerCase().replace('+','-plus')}`}">${r.forecastGrade || '?'}</span>
            </div>
            <div style="font-size:0.72rem;color:var(--text-secondary);">${(r.marketQuestion || '').substring(0, 60)}…</div>
            <div style="display:flex;gap:var(--space-md);margin-top:4px;font-size:0.65rem;color:var(--text-tertiary);">
              <span>Prob: ${(r.probability * 100).toFixed(1)}%</span>
              <span>Conf: ${r.confidence}%</span>
              <span>Decision: ${r.decision}</span>
              <span>DQ: ${r.decisionQuality}/100</span>
            </div>
          </div>`).join('');
      }
    }
  }

  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  return { init, addResolvedForecast, render, computeMetrics };
})();
