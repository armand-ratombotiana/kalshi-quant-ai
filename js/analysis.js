/**
 * KALSHI OMEGA X — Deep Analysis View
 * Renders all 29 output sections from the constitutional spec.
 */

const Analysis = (() => {
  let currentMarket = null;
  let currentAnalysis = null;
  let chartInterval = '1m';

  // ================================================================
  // MAIN ENTRY POINT
  // ================================================================
  async function analyze(market, quickAnalysis) {
    currentMarket = market;
    setText('analysisTitle', market.question || 'Unknown Market');
    const icon = document.getElementById('analysisIcon');
    if (icon) { icon.src = market.icon || market.image || ''; icon.style.display = market.icon ? '' : 'none'; }

    const { yesPrice } = API.parseOutcomePrices(market);
    const daysLeft = market.endDate ? Math.max(0, Math.round((new Date(market.endDate) - new Date()) / 86400000)) : '?';
    setText('analysisMeta', `${API.categorizeMarket(market).toUpperCase()} · ${API.formatPct(yesPrice)} YES · Resolves ${market.endDate ? new Date(market.endDate).toLocaleDateString() : 'Unknown'} · ${daysLeft}d remaining`);

    // Show loading state in main content
    const main = document.getElementById('analysisMainContent');
    if (main) {
      main.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:var(--space-2xl);gap:var(--space-lg);">
          <div class="loading-spinner"></div>
          <div style="color:var(--text-secondary);font-size:0.8rem;">Running 26-step OMEGA X execution pipeline…</div>
          <div style="color:var(--text-tertiary);font-size:0.7rem;">11 agents · 26 engines · 29 output sections</div>
        </div>`;
    }

    // Fetch orderbook
    const tokenId = API.getTokenId(market);
    const [orderbook] = await Promise.all([
      API.getOrderBook(tokenId).catch(() => null),
    ]);

    const settings = App.getSettings();
    const portfolio = Portfolio.getState();

    // ── Run all engines ──
    const contractGovernance = Engines.runContractGovernance(market);
    const eventDecomp = Engines.runEventDecomposition(market);
    const evidenceHierarchy = Engines.runEvidenceHierarchy(market);
    const sourceAudit = Engines.runSourceAudit(market);
    const informationDecay = Engines.runInformationDecay(market);
    const forecastMemory = Engines.runForecastMemory(market);

    // ── Run agents ──
    const marketAgent = Agents.runMarketAgent(market, orderbook);
    const macroAgent = Agents.runMacroAgent(market);
    const politicalAgent = Agents.runPoliticalAgent(market);
    const weatherAgent = Agents.runWeatherAgent(market);
    const sportsAgent = Agents.runSportsAgent(market);
    const newsAgent = Agents.runNewsAgent(market);
    const socialAgent = Agents.runSocialAgent(market);

    // ── Bayesian & forecast ──
    const bayesian = Forecast.runBayesianEngine(market, marketAgent);
    const multiModel = Forecast.runMultiModelEngine(market, bayesian, marketAgent);
    const modelWeights = Forecast.runModelWeighting(multiModel);
    const regime = Forecast.runRegimeEngine(market, marketAgent);
    const consensus = Forecast.runConsensusDivergence(market, bayesian);
    const reflexivity = Forecast.runReflexivity(market);
    const probDist = Forecast.runProbabilityDistribution(bayesian, multiModel);
    const metaUncertainty = Forecast.runMetaUncertainty(bayesian, evidenceHierarchy, informationDecay);

    const causalReasoning = Engines.runCausalReasoning(market, eventDecomp);

    // ── Risk agents ──
    const riskAgent = Risk.runRiskAgent(market, marketAgent, bayesian);
    const contrarianAgent = Agents.runContrarianAgent(market, bayesian, riskAgent);
    const blackSwanAgent = Agents.runBlackSwanAgent(market, riskAgent);
    const portfolioAgent = Agents.runPortfolioAgent(market, bayesian, riskAgent, portfolio);

    // ── Risk engines ──
    const arbitrage = Risk.runArbitrageEngine(market, bayesian);
    const edgeClass = Risk.runEdgeClassification(market, bayesian, marketAgent, evidenceHierarchy);
    const ev = Risk.runExpectedValue(market, bayesian, riskAgent);
    const positionSizing = Risk.runPositionSizing(ev, riskAgent, bayesian, marketAgent, portfolio);
    const killSwitch = Risk.runKillSwitch(market, marketAgent);
    const stability = Risk.runForecastStability(market.id);

    // ── Governance ──
    const allAgents = { bayesian, marketAgent, riskAgent, contrarianAgent, blackSwanAgent, portfolioAgent };
    const allEngines = { evidenceHierarchy, informationDecay };
    const executive = Governance.runExecutiveAnalysis(market, allAgents, allEngines, settings);
    const committee = executive.committee;
    const forecastGrade = executive.forecastGrade;
    const decisionQuality = executive.decisionQuality;
    const metaReasoning = executive.metaReasoning;
    const redTeam = executive.redTeam;
    const noTrade = executive.noTrade;

    // Uncertainty register
    const uncertaintyRegister = Governance.buildUncertaintyRegister(market, {
      bayesian, evidenceHierarchy, ev, newsAgent,
    });

    // Accountability record
    const accountability = Governance.createAccountabilityRecord(market, {
      bayesian, executive, forecastGrade, decisionQuality, evidenceHierarchy, ev,
    });

    // Store forecast memory
    Engines.storeForecastMemory(market.id, bayesian.posterior, executive.confidence);

    // Kill switch
    if (killSwitch.active) {
      const banner = document.getElementById('killSwitchBanner');
      if (banner) { banner.classList.add('active'); setText('killSwitchMessage', killSwitch.triggers[0] + ' — REASSESS IMMEDIATELY'); }
      App.showToast('⚠ Kill Switch: ' + killSwitch.triggers[0], 'warning');
    }

    // Update regime
    const regimeEl = document.getElementById('sidebarRegime');
    if (regimeEl) regimeEl.textContent = 'REGIME: ' + regime.regime.toUpperCase();

    currentAnalysis = { market, bayesian, marketAgent, riskAgent, contrarianAgent, blackSwanAgent, portfolioAgent, executive, committee, forecastGrade, decisionQuality, ev, positionSizing, probDist, multiModel, modelWeights, regime, consensus, reflexivity, metaUncertainty, metaReasoning, redTeam, noTrade, evidenceHierarchy, sourceAudit, informationDecay, causalReasoning, arbitrage, edgeClass, contractGovernance, eventDecomp, forecastMemory, stability, uncertaintyRegister, accountability, killSwitch, macroAgent, politicalAgent, weatherAgent, sportsAgent, newsAgent, socialAgent, orderbook };

    // Render
    renderAgentPanels(currentAnalysis);
    renderOrderbook(orderbook);
    renderMainAnalysis(currentAnalysis);
    updatePositionCalc(executive, portfolio);

    // Price chart
    Charts.initPriceChart('priceChart');
    await Charts.loadPriceHistory(tokenId, chartInterval);
  }

  // ================================================================
  // RENDER 29 SECTIONS
  // ================================================================
  function renderMainAnalysis(a) {
    const { market, bayesian, marketAgent, riskAgent, contrarianAgent, blackSwanAgent, portfolioAgent, executive, committee, forecastGrade, decisionQuality, ev, positionSizing, probDist, multiModel, modelWeights, regime, consensus, reflexivity, metaUncertainty, metaReasoning, redTeam, noTrade, evidenceHierarchy, sourceAudit, informationDecay, causalReasoning, arbitrage, edgeClass, contractGovernance, eventDecomp, forecastMemory, stability, uncertaintyRegister, accountability, killSwitch, newsAgent, socialAgent } = a;
    const { yesPrice } = API.parseOutcomePrices(market);
    const decClass = executive.decision === 'BUY YES' ? 'buy-yes' : executive.decision === 'BUY NO' ? 'buy-no' : executive.decision === 'HOLD' ? 'hold' : 'no-trade';

    const main = document.getElementById('analysisMainContent');
    if (!main) return;

    main.innerHTML = `

      <!-- S1: Executive Summary -->
      ${section(1, 'Executive Summary', `
        <div class="decision-card ${decClass} mb-md">
          <div class="decision-label">Investment Committee Decision</div>
          <div class="decision-action">${executive.decision}</div>
          <div class="decision-rationale">${executive.rationale}</div>
          <div class="decision-meta">
            <div class="decision-meta-item"><div class="decision-meta-label">Confidence</div><div class="decision-meta-value text-gold">${executive.confidence}%</div></div>
            <div class="decision-meta-item"><div class="decision-meta-label">Edge</div><div class="decision-meta-value">${executive.edgePct}</div></div>
            <div class="decision-meta-item"><div class="decision-meta-label">Grade</div><div class="decision-meta-value"><span class="grade-badge ${forecastGrade.gradeClass}">${forecastGrade.grade}</span></div></div>
            <div class="decision-meta-item"><div class="decision-meta-label">Committee</div><div class="decision-meta-value">${committee.approvals}/6</div></div>
          </div>
        </div>
      `)}

      <!-- S2: Contract Governance -->
      ${section(2, 'Contract Governance Review', `
        ${row('Resolution Source', contractGovernance.resolutionSource)}
        ${row('Settlement Authority', contractGovernance.settlementAuthority)}
        ${row('Settlement Confidence', contractGovernance.settlementConfidence + '%')}
        ${row('Ambiguity Score', contractGovernance.ambiguityScore + '/100', scoreColor(contractGovernance.ambiguityScore, true))}
        ${row('Resolution Risk', contractGovernance.resolutionRisk, riskColor(contractGovernance.resolutionRisk))}
        ${row('Resolution Date', contractGovernance.endDate)}
        <div class="section-divider"></div>
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Edge Cases</div>
        ${list(contractGovernance.edgeCases)}
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin:var(--space-sm) 0 var(--space-xs);">Risks</div>
        ${list(contractGovernance.risks)}
      `)}

      <!-- S3: Resolution Risk -->
      ${section(3, 'Resolution Risk Analysis', `
        ${row('Resolution Risk', riskAgent.resolutionRisk, riskColor(riskAgent.resolutionRisk))}
        ${row('Resolution Risk Score', riskAgent.resolutionRiskScore + '/100')}
        ${row('Information Risk', riskAgent.informationRisk, riskColor(riskAgent.informationRisk))}
        ${row('Model Risk', riskAgent.modelRisk, riskColor(riskAgent.modelRisk))}
        ${row('Forecast Stability', stability.stable ? 'Stable' : 'UNSTABLE', stability.stable ? 'var(--accent-emerald)' : 'var(--accent-rose)')}
        ${row('24h Drift', stability.drift24h)}
        ${row('7d Drift', stability.drift7d)}
        ${stability.triggerReview ? `<div style="margin-top:var(--space-sm);padding:var(--space-sm);background:var(--accent-rose-dim);border-radius:var(--radius-sm);border:1px solid rgba(244,63,94,0.2);font-size:0.75rem;color:var(--accent-rose);">⚠ Forecast drift exceeds 15% — review triggered</div>` : ''}
      `)}

      <!-- S4: Event Decomposition -->
      ${section(4, 'Event Decomposition', `
        <div style="margin-bottom:var(--space-sm);">
          <div style="font-size:0.7rem;color:var(--accent-gold);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Primary Drivers</div>
          ${eventDecomp.drivers.primary.map(d => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:3px 0;border-bottom:1px solid var(--border-primary);">
              <span style="font-size:0.75rem;color:var(--text-secondary);">${d.name}</span>
              <span style="font-family:var(--font-mono);font-size:0.7rem;">${(d.weight * 100).toFixed(0)}% wt · ${(d.sensitivity * 100).toFixed(0)}% sens</span>
            </div>`).join('')}
        </div>
        <div style="margin-bottom:var(--space-sm);">
          <div style="font-size:0.7rem;color:var(--text-secondary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Secondary Drivers</div>
          ${eventDecomp.drivers.secondary.map(d => `
            <div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid var(--border-primary);">
              <span style="font-size:0.75rem;color:var(--text-secondary);">${d.name}</span>
              <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-tertiary);">${(d.weight * 100).toFixed(0)}%</span>
            </div>`).join('')}
        </div>
        <div style="font-size:0.7rem;color:var(--text-tertiary);margin-top:var(--space-xs);">Top Risks: ${eventDecomp.topRisks.slice(0,3).join(' · ')}</div>
      `)}

      <!-- S5: Evidence Quality -->
      ${section(5, 'Evidence Quality Assessment', `
        ${row('Evidence Quality Score', evidenceHierarchy.evidenceQuality + '/100', scoreColor(evidenceHierarchy.evidenceQuality))}
        ${row('Allocation', evidenceHierarchy.allocation)}
        ${row('Information Decay', informationDecay.freshness)}
        ${row('Decay Score', informationDecay.decayScore + '%')}
        ${row('Market Age', informationDecay.marketAgeDays + ' days')}
        <div class="evidence-tiers" style="margin-top:var(--space-md);">
          ${['tier1','tier2','tier3','tier4'].map((t,i) => {
            const tier = evidenceHierarchy.tiers[t];
            return `<div class="evidence-tier tier-${i+1}">
              <span class="evidence-tier-label">${tier.label.split(' ')[0]} T${i+1}</span>
              <div class="evidence-tier-bar"><div class="evidence-tier-fill" style="width:${tier.weight}%;"></div></div>
              <span class="evidence-tier-value">${tier.weight}%</span>
            </div>`;
          }).join('')}
        </div>
      `)}

      <!-- S6: Source Audit -->
      ${section(6, 'Source Reliability Audit', `
        ${sourceAudit.sources.map(s => `
          <div style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border-primary);">
            <div style="display:flex;justify-content:space-between;margin-bottom:3px;">
              <span style="font-size:0.78rem;font-weight:600;">${s.name}</span>
              <span style="font-family:var(--font-mono);font-size:0.78rem;color:${s.composite >= 7 ? 'var(--accent-emerald)' : s.composite >= 5 ? 'var(--accent-gold)' : 'var(--accent-rose)'};">${s.composite}/10</span>
            </div>
            <div style="display:flex;gap:var(--space-md);font-size:0.65rem;color:var(--text-tertiary);">
              <span>Reliability: ${s.reliability}/10</span>
              <span>Recency: ${s.recency}/10</span>
              <span>Bias: ${s.bias}/10</span>
              <span>Manipulation: ${s.manipulation}/10</span>
            </div>
          </div>`).join('')}
        ${row('Average Source Score', sourceAudit.averageComposite + '/10')}
      `)}

      <!-- S7: Market Regime -->
      ${section(7, 'Market Regime Analysis', `
        <div style="margin-bottom:var(--space-md);">
          <span class="regime-indicator ${regime.regimeClass}" style="font-size:0.75rem;padding:6px 14px;">
            <span class="regime-dot"></span> ${regime.regime}
          </span>
        </div>
        ${row('Regime Confidence', regime.confidence + '%')}
        ${row('Transition Risk', regime.transitionRisk, riskColor(regime.transitionRisk))}
        ${row('Adjustment Factor', regime.adjustmentFactor + 'x')}
      `)}

      <!-- S8: Consensus Analysis -->
      ${section(8, 'Consensus Analysis', `
        ${row('Market Consensus', API.formatPct(consensus.consensusProbability))}
        ${row('Our Estimate', API.formatPct(consensus.ourEstimate), 'var(--accent-gold)')}
        ${row('Divergence', consensus.divergence)}
        ${row('Divergence Level', consensus.divergenceLevel, riskColor(consensus.divergenceLevel))}
        <div style="margin-top:var(--space-sm);padding:var(--space-sm);background:var(--glass-bg);border-radius:var(--radius-sm);font-size:0.7rem;color:var(--text-tertiary);">${consensus.note}</div>
        <div style="margin-top:var(--space-sm);">
          ${row('Reflexivity Score', reflexivity.reflexivityScore, reflexivity.reflexivityScore === 'High' ? 'var(--accent-rose)' : reflexivity.reflexivityScore === 'Medium' ? 'var(--accent-amber)' : 'var(--accent-emerald)')}
          <div style="font-size:0.7rem;color:var(--text-tertiary);margin-top:4px;">${reflexivity.explanation}</div>
        </div>
      `)}

      <!-- S9: Market Microstructure -->
      ${section(9, 'Market Microstructure', `
        ${row('Market Quality Score', marketAgent.marketQuality + '/100', scoreColor(marketAgent.marketQuality))}
        ${row('Liquidity Score', marketAgent.liquidityScore + '/100')}
        ${row('Liquidity', API.formatVolume(marketAgent.liquidity))}
        ${row('Spread', marketAgent.spreadFormatted)}
        ${row('Volume (24h)', API.formatVolume(marketAgent.volume24h))}
        ${row('Volume Trend', marketAgent.volumeTrend)}
        ${row('Volatility', marketAgent.volatility, riskColor(marketAgent.volatility))}
        ${row('Order Book Imbalance', marketAgent.bookImbalanceFormatted)}
        ${row('Whale Activity', marketAgent.whaleActivity)}
        ${row('Spoofing Risk', marketAgent.spoofingRisk, riskColor(marketAgent.spoofingRisk))}
        ${row('Wash Trading Risk', marketAgent.washTradingRisk, riskColor(marketAgent.washTradingRisk))}
        ${row('Manipulation Risk', marketAgent.manipulationRisk, riskColor(marketAgent.manipulationRisk))}
      `)}

      <!-- S10: Forecast -->
      ${section(10, 'Forecast', `
        ${row('Prior (Market)', API.formatPct(bayesian.prior))}
        ${row('Bayesian Posterior', API.formatPct(bayesian.posterior), 'var(--accent-gold)')}
        ${row('Ensemble Probability', API.formatPct(multiModel.ensembleProbability), 'var(--accent-cyan)')}
        ${row('90% CI', API.formatPct(bayesian.ci90[0]) + ' – ' + API.formatPct(bayesian.ci90[1]))}
        ${row('Bayesian Shift', (bayesian.weightedShift * 100).toFixed(2) + 'pp')}
        ${row('Evidence Weight', (bayesian.evidenceWeight * 100).toFixed(0) + '%')}
        ${row('Signal Count', bayesian.signals.length)}
        ${row('Days to Resolution', bayesian.daysToResolution)}
        <div class="section-divider"></div>
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Multi-Model Estimates</div>
        ${multiModel.models.map(m => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:3px 0;border-bottom:1px solid var(--border-primary);">
            <span style="font-size:0.72rem;color:var(--text-secondary);">${m.name}</span>
            <span style="font-family:var(--font-mono);font-size:0.72rem;">${API.formatPct(m.probability)} <span style="color:var(--text-tertiary);">(${m.confidence}% conf)</span></span>
          </div>`).join('')}
        <div class="section-divider"></div>
        <div id="modelWeightsChart" style="margin-top:var(--space-sm);"></div>
        <div style="margin-top:var(--space-md);">
          <div class="chart-container">
            <div class="chart-header">
              <h2 class="chart-title">Price History</h2>
              <div class="chart-controls" id="chartControls">
                <button class="chart-control-btn" data-interval="1d">1D</button>
                <button class="chart-control-btn" data-interval="1w">1W</button>
                <button class="chart-control-btn active" data-interval="1m">1M</button>
                <button class="chart-control-btn" data-interval="all">ALL</button>
              </div>
            </div>
            <div id="priceChart" style="height:300px;"></div>
          </div>
        </div>
      `)}

      <!-- S11: Probability Distribution -->
      ${section(11, 'Probability Distribution', `
        <div id="probDistChart"></div>
        ${row('5th Percentile', API.formatPct(probDist.percentiles.p5))}
        ${row('25th Percentile', API.formatPct(probDist.percentiles.p25))}
        ${row('Median', API.formatPct(probDist.percentiles.median), 'var(--accent-gold)')}
        ${row('75th Percentile', API.formatPct(probDist.percentiles.p75))}
        ${row('95th Percentile', API.formatPct(probDist.percentiles.p95))}
        ${row('Distribution Width', probDist.width)}
        ${row('Probability Skew', probDist.skew)}
      `)}

      <!-- S12: Meta Uncertainty -->
      ${section(12, 'Meta Uncertainty', `
        <div style="display:flex;align-items:center;gap:var(--space-md);margin-bottom:var(--space-md);">
          <div class="meta-uncertainty">
            <div class="meta-uncertainty-dots">
              ${[1,2,3,4].map(i => `<div class="meta-uncertainty-dot ${i <= metaUncertainty.score ? 'active' : ''}"></div>`).join('')}
            </div>
            <span class="meta-uncertainty-label" style="color:${metaUncertainty.level === 'Low' ? 'var(--accent-emerald)' : metaUncertainty.level === 'Extreme' ? 'var(--accent-rose)' : 'var(--accent-amber)'}">${metaUncertainty.level}</span>
          </div>
        </div>
        ${row('Uncertainty Level', metaUncertainty.level)}
        ${row('Confidence Penalty', '-' + metaUncertainty.confidencePenalty + '%')}
        ${metaUncertainty.factors.map(f => row(f.name, f.status, f.status === 'OK' ? 'var(--accent-emerald)' : 'var(--accent-rose)')).join('')}
      `)}

      <!-- S13: Bull Case -->
      ${section(13, 'Bull Case', `<ul class="agent-list">${executive.bullCase.map(c => `<li>${c}</li>`).join('')}</ul>`)}

      <!-- S14: Bear Case -->
      ${section(14, 'Bear Case', `<ul class="agent-list">${executive.bearCase.map(c => `<li style="color:var(--accent-rose-dim,var(--text-secondary));">${c}</li>`).join('')}</ul>`)}

      <!-- S15: Contrarian Analysis -->
      ${section(15, 'Contrarian Analysis', `
        ${row('Overall Skepticism', contrarianAgent.overallSkepticism, riskColor(contrarianAgent.overallSkepticism))}
        ${row('Confidence Penalty', '-' + contrarianAgent.confidencePenalty + '%')}
        <div class="section-divider"></div>
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Challenges</div>
        <ul class="agent-list">${contrarianAgent.challenges.map(c => `<li>${c}</li>`).join('')}</ul>
        <div style="margin-top:var(--space-sm);padding:var(--space-sm);background:var(--accent-amber-dim);border-radius:var(--radius-sm);font-size:0.75rem;color:var(--accent-amber);border:1px solid rgba(245,158,11,.2);">${contrarianAgent.counterThesis}</div>
      `)}

      <!-- S16: Black Swan Analysis -->
      ${section(16, 'Black Swan Analysis', `
        ${row('Total Tail Probability', blackSwanAgent.totalTailProbability, parseFloat(blackSwanAgent.totalTailProbability) > 10 ? 'var(--accent-rose)' : 'var(--accent-emerald)')}
        ${row('Recommendation', blackSwanAgent.recommendation)}
        <div class="section-divider"></div>
        ${blackSwanAgent.scenarios.map(s => `
          <div style="padding:var(--space-xs) 0;border-bottom:1px solid var(--border-primary);">
            <div style="display:flex;justify-content:space-between;">
              <span style="font-size:0.75rem;color:var(--text-secondary);">${s.event}</span>
              <span style="font-family:var(--font-mono);font-size:0.7rem;color:${s.impact === 'Extreme' ? 'var(--accent-rose)' : 'var(--accent-amber)'};">${(s.probability*100).toFixed(1)}% · ${s.impact}</span>
            </div>
          </div>`).join('')}
        ${blackSwanAgent.tailRisks.length > 0 ? `<div style="margin-top:var(--space-sm);"><ul class="agent-list">${blackSwanAgent.tailRisks.map(r => `<li>${r}</li>`).join('')}</ul></div>` : ''}
      `)}

      <!-- S17: Causal Analysis -->
      ${section(17, 'Causal Analysis', `
        ${row('Causal Confidence', a.causalReasoning.causalConfidence + '%', scoreColor(a.causalReasoning.causalConfidence))}
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin:var(--space-sm) 0 var(--space-xs);">Causes</div>
        ${list(a.causalReasoning.causes)}
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin:var(--space-sm) 0 var(--space-xs);">Confounders</div>
        ${list(a.causalReasoning.confounders)}
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin:var(--space-sm) 0 var(--space-xs);">Feedback Loops</div>
        ${list(a.causalReasoning.feedbackLoops)}
        ${row('Spurious Risk', a.causalReasoning.spuriousRisks[0])}
      `)}

      <!-- S18: Arbitrage Analysis -->
      ${section(18, 'Arbitrage Analysis', `
        ${row('Market Price', API.formatPct(arbitrage.marketPrice))}
        ${row('Estimated Price', API.formatPct(arbitrage.estimatedPrice), 'var(--accent-gold)')}
        ${row('Mispricing', arbitrage.mispricingAmount)}
        ${row('Mispricing Level', arbitrage.mispricingLevel, riskColor(arbitrage.mispricingLevel === 'None' ? 'Low' : arbitrage.mispricingLevel === 'Significant' ? 'High' : 'Medium'))}
        ${row('Relative Value', arbitrage.relativeValue)}
        ${row('Arbitrage Score', arbitrage.arbitrageScore + '/100')}
        <div style="margin-top:var(--space-sm);font-size:0.7rem;color:var(--text-tertiary);">${arbitrage.note}</div>
      `)}

      <!-- S19: Edge Analysis -->
      ${section(19, 'Edge Analysis', `
        ${row('Primary Edge Source', edgeClass.primaryEdge, edgeClass.totalEdges > 0 ? 'var(--accent-gold)' : 'var(--text-tertiary)')}
        ${row('Edge Confidence', edgeClass.edgeConfidence + '%')}
        ${row('Total Edge Types', edgeClass.totalEdges)}
        <div class="section-divider"></div>
        ${edgeClass.edges.length > 0 ? edgeClass.edges.map(e => `
          <div style="padding:var(--space-xs) 0;border-bottom:1px solid var(--border-primary);">
            <div style="display:flex;justify-content:space-between;">
              <span style="font-size:0.75rem;font-weight:600;color:var(--accent-gold);">${e.type} Edge</span>
              <span style="font-family:var(--font-mono);font-size:0.7rem;">${e.confidence}%</span>
            </div>
            <div style="font-size:0.7rem;color:var(--text-tertiary);">${e.description}</div>
          </div>`).join('') : '<div style="font-size:0.75rem;color:var(--text-tertiary);">No clear edge identified</div>'}
      `)}

      <!-- S20: Expected Value Analysis -->
      ${section(20, 'Expected Value Analysis', `
        ${row('Market Probability', API.formatPct(ev.marketProbability))}
        ${row('Estimated Probability', API.formatPct(ev.estimatedProbability), 'var(--accent-gold)')}
        ${row('Raw Edge', ev.rawEdge, parseFloat(ev.rawEdge) > 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)')}
        ${row('Risk-Adjusted Edge', ev.riskAdjustedEdge)}
        ${row('Expected Value', ev.rawEV, parseFloat(ev.rawEV) > 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)')}
        ${row('Risk-Adjusted EV', ev.riskAdjustedEV)}
        ${row('Direction', ev.direction)}
        <div style="margin-top:var(--space-sm);padding:var(--space-sm);background:${ev.tradeable ? 'var(--accent-emerald-dim)' : 'var(--accent-rose-dim)'};border-radius:var(--radius-sm);font-size:0.75rem;font-weight:600;color:${ev.tradeable ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">
          EV ${ev.tradeable ? '> 0 — Tradeable' : '≤ 0 — NOT TRADEABLE'}
        </div>
      `)}

      <!-- S21: Portfolio Impact -->
      ${section(21, 'Portfolio Impact', `
        ${row('Category Correlation', portfolioAgent.correlation, riskColor(portfolioAgent.correlation))}
        ${row('Category Exposure', portfolioAgent.currentCategoryExposure)}
        ${row('Event Exposure', portfolioAgent.currentEventExposure)}
        ${row('Total Portfolio Exposure', portfolioAgent.totalExposure)}
        ${row('Recommended Allocation', portfolioAgent.recommendedAllocation, 'var(--accent-gold)')}
        ${row('Recommended Amount', '$' + portfolioAgent.recommendedAmount?.toLocaleString())}
        ${row('Position Constraint', portfolioAgent.constraints.positionOk ? 'OK' : 'VIOLATED', portfolioAgent.constraints.positionOk ? 'var(--accent-emerald)' : 'var(--accent-rose)')}
        ${row('Theme Constraint', portfolioAgent.constraints.themeOk ? 'OK' : 'VIOLATED', portfolioAgent.constraints.themeOk ? 'var(--accent-emerald)' : 'var(--accent-rose)')}
      `)}

      <!-- S22: Decision Scorecard -->
      ${section(22, 'Decision Scorecard', `
        <div style="display:flex;align-items:center;gap:var(--space-md);margin-bottom:var(--space-md);">
          <div style="font-size:2rem;font-weight:800;font-family:var(--font-mono);color:${decisionQuality.overall >= 70 ? 'var(--accent-emerald)' : decisionQuality.overall >= 50 ? 'var(--accent-gold)' : 'var(--accent-rose)'};">${decisionQuality.overall}</div>
          <div>
            <div style="font-size:0.85rem;font-weight:700;">${decisionQuality.rating}</div>
            <div style="font-size:0.65rem;color:var(--text-tertiary);">Decision Quality Score</div>
          </div>
        </div>
        <div class="scorecard-grid">
          ${Object.entries(decisionQuality.scores).map(([k, v]) => `
            <div class="scorecard-item">
              <div class="scorecard-item-label">${k.replace(/([A-Z])/g,' $1').trim()}</div>
              <div class="scorecard-item-value" style="color:${v >= 70 ? 'var(--accent-emerald)' : v >= 50 ? 'var(--accent-gold)' : 'var(--accent-rose)'};">${v}</div>
            </div>`).join('')}
        </div>
      `)}

      <!-- S23: Investment Committee Vote -->
      ${section(23, 'Investment Committee Vote', `
        <div class="committee-panel">
          <div class="committee-title">
            <i data-lucide="users" style="width:16px;height:16px;"></i>
            Investment Committee — ${committee.threshold} of 6 Required
          </div>
          <div class="committee-votes">
            ${committee.members.map(m => `
              <div class="committee-vote ${m.vote === 'APPROVE' ? 'approve' : 'reject'}">
                <div class="committee-vote-icon">${m.vote === 'APPROVE' ? '✓' : '✗'}</div>
                <div class="committee-vote-name">${m.name}</div>
                <div class="committee-vote-status">${m.vote}</div>
              </div>`).join('')}
          </div>
          <div class="committee-result ${committee.approved ? 'approved' : 'rejected'}">
            ${committee.result}
          </div>
        </div>
      `)}

      <!-- S24: Trade Decision -->
      ${section(24, 'Trade Decision', `
        <div class="decision-card ${decClass}">
          <div class="decision-label">Final Decision</div>
          <div class="decision-action">${executive.decision}</div>
          <div class="decision-rationale">${executive.rationale}</div>
        </div>
        ${noTrade.shouldReject ? `
          <div style="margin-top:var(--space-md);">
            <div style="font-size:0.7rem;color:var(--accent-rose);font-weight:600;margin-bottom:var(--space-xs);">NO TRADE ENGINE REJECTIONS</div>
            ${noTrade.rejections.map(r => `<div style="font-size:0.75rem;color:var(--text-secondary);padding:2px 0;">⊘ ${r.reason} (${r.value})</div>`).join('')}
          </div>` : ''}
        ${row('Forecast Grade', forecastGrade.grade, `var(--accent-${forecastGrade.grade === 'A+' || forecastGrade.grade === 'A' ? 'emerald' : forecastGrade.grade === 'B' ? 'cyan' : forecastGrade.grade === 'C' ? 'amber' : 'rose'})`)}
        ${row('Grade Tradeable', forecastGrade.tradeable ? 'YES' : 'NO', forecastGrade.tradeable ? 'var(--accent-emerald)' : 'var(--accent-rose)')}
      `)}

      <!-- S25: Position Sizing -->
      ${section(25, 'Position Sizing', `
        ${row('Kelly Fraction', positionSizing.kellyFraction)}
        ${row('Quarter-Kelly', positionSizing.quarterKelly)}
        ${row('Risk Multiplier', positionSizing.riskMultiplier + 'x')}
        ${row('Liquidity Multiplier', positionSizing.liquidityMultiplier + 'x')}
        ${row('Recommended Size', positionSizing.recommendedSize, 'var(--accent-gold)')}
        ${row('Recommended %', positionSizing.recommendedPct)}
        ${row('Maximum Size (5%)', positionSizing.maxSize)}
        ${row('Capital at Risk', positionSizing.capitalAtRisk)}
        <div style="margin-top:var(--space-md);">
          <button class="btn btn-primary" onclick="Analysis.addToPortfolio()">
            + Add to Portfolio
          </button>
        </div>
      `)}

      <!-- S26: Execution Plan -->
      ${section(26, 'Execution Plan', `
        ${row('Action', executive.decision)}
        ${row('Entry', executive.decision.includes('BUY') ? 'Market order at current price' : 'N/A')}
        ${row('Size', positionSizing.recommendedSize)}
        ${row('Current Market Price', API.formatPct(API.parseOutcomePrices(market).yesPrice))}
        ${row('Target Exit', executive.decision.includes('YES') ? '>90% resolution probability' : '<10% resolution probability')}
        ${row('Stop Loss', 'Exit if confidence drops below 55%')}
        ${row('Monitoring Frequency', 'Daily minimum, 4h during key events')}
      `)}

      <!-- S27: Reassessment Triggers -->
      ${section(27, 'Reassessment Triggers', `
        <div style="font-size:0.7rem;color:var(--accent-emerald);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Upside Triggers</div>
        ${executive.triggers.up.map(t => `<div class="trigger-item up">${t}</div>`).join('')}
        <div style="font-size:0.7rem;color:var(--accent-rose);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin:var(--space-sm) 0 var(--space-xs);">Downside Triggers</div>
        ${executive.triggers.down.map(t => `<div class="trigger-item down">${t}</div>`).join('')}
        <div style="font-size:0.7rem;color:var(--accent-amber);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin:var(--space-sm) 0 var(--space-xs);">Immediate Alert Triggers</div>
        ${executive.triggers.alert.map(t => `<div class="trigger-item alert">${t}</div>`).join('')}
        <div class="section-divider"></div>
        <div style="font-size:0.7rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:var(--space-xs);">Meta Reasoning</div>
        ${metaReasoning.questions.map(q => `
          <div style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border-primary);">
            <div style="font-size:0.72rem;font-weight:600;color:var(--text-secondary);margin-bottom:3px;">Q: ${q.question}</div>
            <div style="font-size:0.72rem;color:var(--text-tertiary);">A: ${q.answer}</div>
          </div>`).join('')}
        <div style="margin-top:var(--space-md);padding:var(--space-sm);background:var(--accent-rose-dim);border-radius:var(--radius-sm);border:1px solid rgba(244,63,94,0.2);">
          <div style="font-size:0.7rem;font-weight:700;color:var(--accent-rose);margin-bottom:3px;">RED TEAM REVIEW</div>
          <div style="font-size:0.72rem;color:var(--text-secondary);">Strongest Failure: ${redTeam.strongestFailure}</div>
          <div style="font-size:0.72rem;color:var(--text-secondary);">Blind Spot: ${redTeam.largestBlindSpot}</div>
        </div>
      `)}

      <!-- S28: Uncertainty Register -->
      ${section(28, 'Uncertainty Register', `
        ${uncertaintyRegister.map(item => `
          <div class="uncertainty-item">
            <span class="uncertainty-tag ${item.classification.toLowerCase()}">${item.classification}</span>
            <span class="uncertainty-text">${item.statement}</span>
          </div>`).join('')}
      `)}

      <!-- S29: Forecast Accountability Record -->
      ${section(29, 'Forecast Accountability Record', `
        <div class="accountability-record">ID:        ${accountability.forecastId}
Timestamp: ${accountability.timestamp}
Model:     ${accountability.modelVersion}
Market:    ${(accountability.marketQuestion || '').substring(0,60)}
Prob:      ${(accountability.probability * 100).toFixed(1)}%
Confidence:${accountability.confidence}%
Ev.Quality:${accountability.evidenceQuality}%
Grade:     ${accountability.forecastGrade}
Decision:  ${accountability.decision}
Exp.Value: ${accountability.expectedValue}
D.Quality: ${accountability.decisionQuality}/100
Outcome:   ${accountability.outcome}
Brier:     ${accountability.brierScore ?? 'PENDING'}</div>
      `)}
    `;

    // Re-init icons and charts
    if (typeof lucide !== 'undefined') lucide.createIcons();
    Charts.renderProbabilityDistribution('probDistChart', probDist);
    Charts.renderModelWeights('modelWeightsChart', modelWeights.weights);
    bindChartControls();
    Charts.initPriceChart('priceChart');
    API.getTokenId(market) && Charts.loadPriceHistory(API.getTokenId(market), chartInterval);
  }

  // ================================================================
  // HELPERS
  // ================================================================
  function section(num, title, content) {
    return `
      <div class="card mb-md">
        <div class="section-header">
          <span class="section-number">${num}</span>
          <span class="section-title">${title}</span>
        </div>
        ${content}
      </div>`;
  }

  function row(label, value, color) {
    return `<div class="detail-row">
      <span class="detail-label">${label}</span>
      <span class="detail-value" style="${color ? `color:${color};` : ''}">${value ?? '—'}</span>
    </div>`;
  }

  function list(items) {
    if (!items || items.length === 0) return '<div style="font-size:0.75rem;color:var(--text-tertiary);">None</div>';
    return `<ul class="agent-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
  }

  function scoreColor(val, invert = false) {
    if (invert) return val > 50 ? 'var(--accent-rose)' : val > 30 ? 'var(--accent-amber)' : 'var(--accent-emerald)';
    return val >= 70 ? 'var(--accent-emerald)' : val >= 40 ? 'var(--accent-gold)' : 'var(--accent-rose)';
  }

  function riskColor(val) {
    if (typeof val === 'string') {
      const v = val.toLowerCase();
      if (['high','extreme','significant','possible','likely','suspected'].some(s => v.includes(s))) return 'var(--accent-rose)';
      if (['medium','moderate','low-medium'].some(s => v.includes(s))) return 'var(--accent-amber)';
      return 'var(--accent-emerald)';
    }
    return '';
  }

  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  // ================================================================
  // AGENT PANELS
  // ================================================================
  function renderAgentPanels(a) {
    const container = document.getElementById('agentPanels');
    if (!container) return;

    const panels = [
      { id: 'market', label: 'Market Microstructure', avatar: 'market', conf: a.marketAgent.marketQuality + '/100',
        rows: [['Liquidity Score', a.marketAgent.liquidityScore + '/100'], ['Volume Trend', a.marketAgent.volumeTrend], ['Volatility', a.marketAgent.volatility], ['Spread', a.marketAgent.spreadFormatted], ['Manipulation', a.marketAgent.manipulationRisk]] },
      { id: 'bayesian', label: 'Bayesian Engine', avatar: 'bayesian', conf: (a.bayesian.posterior * 100).toFixed(1) + '%',
        rows: [['Prior', API.formatPct(a.bayesian.prior)], ['Posterior', API.formatPct(a.bayesian.posterior)], ['Shift', (a.bayesian.weightedShift * 100).toFixed(2) + 'pp'], ['90% CI', API.formatPct(a.bayesian.ci90[0]) + ' – ' + API.formatPct(a.bayesian.ci90[1])], ['Signals', a.bayesian.signals.length]] },
      { id: 'risk', label: 'Risk Agent', avatar: 'risk', conf: a.riskAgent.overallScore + '/100',
        rows: [['Risk Rating', a.riskAgent.riskRating], ['Volatility', a.riskAgent.volatility], ['Liquidity Risk', a.riskAgent.liquidityRisk], ['Event Risk', a.riskAgent.eventRisk], ['Tail Risk', a.riskAgent.tailRisk]] },
      { id: 'contrarian', label: 'Contrarian Agent', avatar: 'contrarian', conf: a.contrarianAgent.overallSkepticism,
        text: a.contrarianAgent.challenges.slice(0, 2).join(' • ') },
      { id: 'blackswan', label: 'Black Swan Agent', avatar: 'blackswan', conf: a.blackSwanAgent.totalTailProbability,
        text: 'Tail prob: ' + a.blackSwanAgent.totalTailProbability + ' · ' + a.blackSwanAgent.recommendation },
      { id: 'portfolio', label: 'Portfolio Agent', avatar: 'portfolio', conf: a.portfolioAgent.recommendedAllocation,
        rows: [['Correlation', a.portfolioAgent.correlation], ['Category Exp.', a.portfolioAgent.currentCategoryExposure], ['Recommended', a.portfolioAgent.recommendedAllocation]] },
    ];

    container.innerHTML = panels.map((p, idx) => `
      <div class="agent-panel ${idx === 0 ? 'expanded' : ''}" id="panel-${p.id}">
        <div class="agent-panel-header" onclick="togglePanel('panel-${p.id}')">
          <div class="agent-avatar ${p.avatar}">${p.label[0]}</div>
          <div class="agent-panel-title">${p.label}</div>
          <span class="agent-panel-confidence">${p.conf}</span>
          <i data-lucide="chevron-down" class="agent-panel-toggle" style="width:16px;height:16px;"></i>
        </div>
        <div class="agent-panel-body">
          ${p.rows ? `<div class="agent-panel-body-inner">${p.rows.map(r => `<div class="agent-output-row"><span class="agent-output-label">${r[0]}</span><span class="agent-output-value">${r[1]}</span></div>`).join('')}</div>` : ''}
          ${p.text ? `<div class="agent-text">${p.text}</div>` : ''}
        </div>
      </div>
    `).join('');

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderOrderbook(orderbook) {
    const bidsEl = document.getElementById('orderbookBids');
    const asksEl = document.getElementById('orderbookAsks');
    if (!bidsEl || !asksEl) return;

    const bidHeader = '<div style="font-size:0.65rem;color:var(--accent-emerald);margin-bottom:4px;text-align:center;">BIDS</div>';
    const askHeader = '<div style="font-size:0.65rem;color:var(--accent-rose);margin-bottom:4px;text-align:center;">ASKS</div>';

    if (!orderbook || !orderbook.bids || !orderbook.asks) {
      bidsEl.innerHTML = bidHeader + '<div style="font-size:0.7rem;color:var(--text-tertiary);text-align:center;">No data</div>';
      asksEl.innerHTML = askHeader + '<div style="font-size:0.7rem;color:var(--text-tertiary);text-align:center;">No data</div>';
      return;
    }

    const bids = orderbook.bids.slice(0, 6);
    const asks = orderbook.asks.slice(0, 6);
    const maxBid = Math.max(...bids.map(b => parseFloat(b.size || 0)));
    const maxAsk = Math.max(...asks.map(a => parseFloat(a.size || 0)));

    bidsEl.innerHTML = bidHeader + bids.map(b => {
      const size = parseFloat(b.size || 0);
      const pct = maxBid > 0 ? (size / maxBid) * 100 : 0;
      return `<div class="orderbook-row bid">
        <div class="orderbook-row-depth" style="width:${pct}%;"></div>
        <span>${parseFloat(b.price || 0).toFixed(3)}</span>
        <span>${size.toFixed(0)}</span>
      </div>`;
    }).join('');

    asksEl.innerHTML = askHeader + asks.map(a => {
      const size = parseFloat(a.size || 0);
      const pct = maxAsk > 0 ? (size / maxAsk) * 100 : 0;
      return `<div class="orderbook-row ask">
        <div class="orderbook-row-depth" style="width:${pct}%;"></div>
        <span>${parseFloat(a.price || 0).toFixed(3)}</span>
        <span>${size.toFixed(0)}</span>
      </div>`;
    }).join('');
  }

  function updatePositionCalc(executive, portfolio) {
    const capital = portfolio?.capital || 10000;
    const pct = parseFloat(executive.positionSizing?.recommendedPct) || 0;
    const amt = (capital * pct / 100);
    setText('calcPositionSize', '$' + amt.toFixed(2));
    setText('calcPositionPct', pct.toFixed(1) + '% of capital');
  }

  function bindChartControls() {
    document.querySelectorAll('[data-interval]').forEach(btn => {
      btn.addEventListener('click', async () => {
        document.querySelectorAll('[data-interval]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        chartInterval = btn.dataset.interval;
        if (currentMarket) {
          const tokenId = API.getTokenId(currentMarket);
          Charts.initPriceChart('priceChart');
          await Charts.loadPriceHistory(tokenId, chartInterval);
        }
      });
    });
  }

  function addToPortfolio() {
    if (!currentMarket || !currentAnalysis) { App.showToast('No market selected', 'error'); return; }
    const exec = currentAnalysis.executive;
    if (exec.decision === 'NO TRADE') { App.showToast('Decision is NO TRADE — cannot add', 'warning'); return; }
    const capital = App.getSettings().capital || 10000;
    const pct = parseFloat(exec.positionSizing?.recommendedPct) || 1;
    const amount = capital * pct / 100;
    Portfolio.addPosition({
      marketId: currentMarket.id,
      question: currentMarket.question,
      category: API.categorizeMarket(currentMarket),
      direction: exec.decision,
      entryPrice: API.parseOutcomePrices(currentMarket).yesPrice,
      amount,
      eventId: currentMarket.events?.[0]?.id || currentMarket.id,
    });
    App.showToast(`Position added: ${exec.decision} $${amount.toFixed(0)}`, 'success');
    App.navigateTo('portfolio');
  }

  function initChartControls() { /* Bound after render */ }

  return { analyze, initChartControls, addToPortfolio };
})();
