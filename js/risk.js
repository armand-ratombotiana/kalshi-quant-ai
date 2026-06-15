/**
 * KALSHI OMEGA X — Risk & Decision Engines
 *
 * Implements:
 * - Risk Agent (enhanced)
 * - Arbitrage Engine
 * - Edge Classification Engine
 * - Expected Value Engine
 * - Position Sizing Engine
 * - Portfolio Risk Engine
 * - Forecast Stability Engine
 * - No Trade Engine
 * - Forecast Kill Switch
 */

const Risk = (() => {

  // ================================================================
  // RISK AGENT (Enhanced)
  // ================================================================
  function runRiskAgent(market, marketAgent, bayesian) {
    const liquidity = market.liquidityNum || 0;
    const volume24h = market.volume24hr || 0;
    const daysToRes = bayesian.daysToResolution;

    // Volatility
    const priceChange1w = Math.abs(market.oneWeekPriceChange || 0);
    const priceChange1m = Math.abs(market.oneMonthPriceChange || 0);
    let volatility = 'Low', volatilityScore = 20;
    if (priceChange1w > 0.15 || priceChange1m > 0.3) { volatility = 'High'; volatilityScore = 80; }
    else if (priceChange1w > 0.08 || priceChange1m > 0.15) { volatility = 'Medium'; volatilityScore = 50; }

    // Liquidity Risk
    let liquidityRisk = 'Low', liquidityRiskScore = 15;
    if (liquidity < 2000) { liquidityRisk = 'High'; liquidityRiskScore = 85; }
    else if (liquidity < 10000) { liquidityRisk = 'Medium'; liquidityRiskScore = 50; }
    else if (liquidity < 50000) { liquidityRisk = 'Low-Medium'; liquidityRiskScore = 30; }

    // Event Risk
    let eventRisk = 'Medium', eventRiskScore = 40;
    if (daysToRes < 3) { eventRisk = 'Extreme'; eventRiskScore = 95; }
    else if (daysToRes < 7) { eventRisk = 'High'; eventRiskScore = 75; }
    else if (daysToRes < 30) { eventRisk = 'Medium'; eventRiskScore = 45; }
    else { eventRisk = 'Low'; eventRiskScore = 20; }

    // Tail Risk
    const { yesPrice } = API.parseOutcomePrices(market);
    let tailRisk = 'Low', tailRiskScore = 10;
    if (yesPrice > 0.9 || yesPrice < 0.1) { tailRisk = 'High'; tailRiskScore = 70; }
    else if (yesPrice > 0.8 || yesPrice < 0.2) { tailRisk = 'Medium'; tailRiskScore = 40; }

    // Resolution Risk
    let resolutionRisk = 'Low', resolutionRiskScore = 10;
    const desc = (market.description || '').toLowerCase();
    if (desc.length < 100) { resolutionRisk = 'Medium'; resolutionRiskScore = 40; }
    if (/ambiguous|unclear|dispute/i.test(desc)) { resolutionRisk = 'High'; resolutionRiskScore = 70; }

    // Information Risk
    let informationRisk = 'Medium', informationRiskScore = 40;
    if (volume24h > 50000) { informationRisk = 'Low'; informationRiskScore = 20; }
    else if (volume24h < 5000) { informationRisk = 'High'; informationRiskScore = 65; }

    // Correlation Risk
    let correlationRisk = 'Low', correlationRiskScore = 15;
    // Would need portfolio context for full correlation analysis

    // Model Risk
    let modelRisk = 'Medium', modelRiskScore = 40;
    if (bayesian.signals.length >= 3) { modelRisk = 'Low'; modelRiskScore = 25; }
    if (bayesian.signals.length < 2) { modelRisk = 'High'; modelRiskScore = 60; }

    // Overall Risk
    const overallScore = Math.round(
      volatilityScore * 0.15 +
      liquidityRiskScore * 0.15 +
      eventRiskScore * 0.15 +
      tailRiskScore * 0.10 +
      resolutionRiskScore * 0.10 +
      informationRiskScore * 0.10 +
      correlationRiskScore * 0.05 +
      modelRiskScore * 0.10 +
      marketAgent.manipulationScore * 0.10
    );

    let riskRating, riskLevel;
    if (overallScore >= 75) { riskRating = 'Extreme'; riskLevel = 4; }
    else if (overallScore >= 55) { riskRating = 'High'; riskLevel = 3; }
    else if (overallScore >= 35) { riskRating = 'Medium'; riskLevel = 2; }
    else { riskRating = 'Low'; riskLevel = 1; }

    return {
      agent: 'Risk Agent',
      riskRating,
      riskLevel,
      overallScore,
      volatility, volatilityScore,
      liquidityRisk, liquidityRiskScore,
      eventRisk, eventRiskScore,
      tailRisk, tailRiskScore,
      resolutionRisk, resolutionRiskScore,
      informationRisk, informationRiskScore,
      correlationRisk, correlationRiskScore,
      modelRisk, modelRiskScore,
    };
  }

  // ================================================================
  // ARBITRAGE ENGINE
  // ================================================================
  function runArbitrageEngine(market, bayesian) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const posterior = bayesian.posterior;

    // Compare our estimate vs market
    const mispricing = Math.abs(posterior - yesPrice);
    let mispricingLevel = 'None';
    if (mispricing > 0.15) mispricingLevel = 'Significant';
    else if (mispricing > 0.08) mispricingLevel = 'Moderate';
    else if (mispricing > 0.03) mispricingLevel = 'Minor';

    // Relative value (is this market cheap/expensive vs similar)
    let relativeValue = 'Fair';
    if (posterior > yesPrice + 0.05) relativeValue = 'Undervalued (YES)';
    else if (posterior < yesPrice - 0.05) relativeValue = 'Overvalued (YES)';

    return {
      engine: 'Arbitrage',
      marketPrice: yesPrice,
      estimatedPrice: posterior,
      mispricingAmount: (mispricing * 100).toFixed(1) + '%',
      mispricingLevel,
      relativeValue,
      arbitrageScore: Math.round(mispricing * 100),
      note: 'Cross-market arbitrage analysis limited to single platform.',
    };
  }

  // ================================================================
  // EDGE CLASSIFICATION ENGINE
  // ================================================================
  function runEdgeClassification(market, bayesian, marketAgent, evidenceHierarchy) {
    const edge = Math.abs(bayesian.posterior - bayesian.prior);
    const edges = [];

    // Information Edge
    if (evidenceHierarchy.evidenceQuality > 70) {
      edges.push({ type: 'Information', confidence: evidenceHierarchy.evidenceQuality, description: 'Higher-quality evidence than market consensus' });
    }

    // Behavioral Edge
    if (Math.abs(marketAgent.volumeMomentum) > 0.3) {
      edges.push({ type: 'Behavioral', confidence: 55, description: 'Volume momentum suggests behavioral pattern' });
    }

    // Liquidity Edge
    if (marketAgent.liquidityScore < 40 && edge > 0.05) {
      edges.push({ type: 'Liquidity', confidence: 45, description: 'Thin market may not reflect true probability' });
    }

    // Timing Edge
    if (bayesian.daysToResolution < 14 && edge > 0.08) {
      edges.push({ type: 'Timing', confidence: 50, description: 'Late-stage opportunity before resolution' });
    }

    // Structural Edge
    const { yesPrice } = API.parseOutcomePrices(market);
    if ((yesPrice > 0.85 || yesPrice < 0.15) && edge > 0.03) {
      edges.push({ type: 'Structural', confidence: 40, description: 'Extreme probability may create asymmetric opportunity' });
    }

    // Model Edge
    if (bayesian.signals.length >= 3 && bayesian.evidenceConsistency > 0.7) {
      edges.push({ type: 'Model', confidence: 60, description: 'Multiple consistent signals support estimate' });
    }

    // Primary edge
    const primaryEdge = edges.length > 0
      ? edges.sort((a, b) => b.confidence - a.confidence)[0]
      : { type: 'None', confidence: 0, description: 'No clear edge identified' };

    return {
      engine: 'Edge Classification',
      edges,
      primaryEdge: primaryEdge.type,
      edgeConfidence: primaryEdge.confidence,
      totalEdges: edges.length,
    };
  }

  // ================================================================
  // EXPECTED VALUE ENGINE
  // ================================================================
  function runExpectedValue(market, bayesian, riskAgent) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const posterior = bayesian.posterior;
    const edge = posterior - yesPrice;
    const absEdge = Math.abs(edge);

    // Market probability
    const marketProb = yesPrice;

    // Raw EV
    let rawEV;
    if (edge > 0) {
      // Buying YES: pay yesPrice, win 1 with probability posterior
      rawEV = posterior * (1 - yesPrice) - (1 - posterior) * yesPrice;
    } else {
      // Buying NO: pay noPrice, win 1 with probability (1-posterior)
      const noPrice = 1 - yesPrice;
      rawEV = (1 - posterior) * (1 - noPrice) - posterior * noPrice;
    }

    // Risk adjustment factor
    const riskFactor = riskAgent.riskLevel <= 2 ? 0.9 : riskAgent.riskLevel === 3 ? 0.7 : 0.5;
    const riskAdjustedEV = rawEV * riskFactor;

    // Tradeable?
    const tradeable = rawEV > 0 && riskAdjustedEV > 0;

    return {
      engine: 'Expected Value',
      marketProbability: marketProb,
      estimatedProbability: posterior,
      rawEdge: (edge * 100).toFixed(1) + '%',
      riskAdjustedEdge: (edge * riskFactor * 100).toFixed(1) + '%',
      rawEV: (rawEV * 100).toFixed(2) + '¢',
      riskAdjustedEV: (riskAdjustedEV * 100).toFixed(2) + '¢',
      tradeable,
      direction: edge > 0 ? 'BUY YES' : edge < -0.03 ? 'BUY NO' : 'NEUTRAL',
    };
  }

  // ================================================================
  // POSITION SIZING ENGINE
  // ================================================================
  function runPositionSizing(evResult, riskAgent, bayesian, marketAgent, portfolio) {
    const capital = portfolio?.capital || 10000;
    const edge = Math.abs(parseFloat(evResult.rawEdge)) / 100;
    const confidence = bayesian.evidenceWeight;
    const liquidity = marketAgent.liquidityScore / 100;

    // Kelly Criterion (conservative quarter-Kelly)
    const posterior = bayesian.posterior;
    const odds = edge > 0 ? (1 / posterior - 1) : (1 / (1 - posterior) - 1);
    const kellyFraction = Math.max(0, (posterior * odds - (1 - posterior)) / odds);
    const quarterKelly = kellyFraction * 0.25;

    // Apply risk adjustments
    const riskMultiplier = riskAgent.riskLevel <= 2 ? 1 : riskAgent.riskLevel === 3 ? 0.6 : 0.3;
    const liquidityMultiplier = Math.min(liquidity * 1.5, 1);
    const tailRiskMultiplier = riskAgent.tailRiskScore > 50 ? 0.5 : 1;

    let sizePct = quarterKelly * riskMultiplier * liquidityMultiplier * tailRiskMultiplier;
    sizePct = Math.max(0, Math.min(0.05, sizePct)); // Cap at 5%

    const recommendedSize = Math.round(capital * sizePct);
    const maxSize = Math.round(capital * 0.05);

    return {
      engine: 'Position Sizing',
      kellyFraction: (kellyFraction * 100).toFixed(2) + '%',
      quarterKelly: (quarterKelly * 100).toFixed(2) + '%',
      riskMultiplier,
      liquidityMultiplier: liquidityMultiplier.toFixed(2),
      recommendedPct: (sizePct * 100).toFixed(1) + '%',
      recommendedSize: '$' + recommendedSize.toLocaleString(),
      maxSize: '$' + maxSize.toLocaleString(),
      capitalAtRisk: '$' + recommendedSize.toLocaleString(),
    };
  }

  // ================================================================
  // PORTFOLIO RISK ENGINE
  // ================================================================
  function runPortfolioRisk(portfolio) {
    const capital = portfolio?.capital || 10000;
    const positions = portfolio?.positions || [];

    let totalAllocated = 0;
    const exposureByCategory = {};

    positions.forEach(p => {
      totalAllocated += p.amount;
      const cat = p.category || 'other';
      exposureByCategory[cat] = (exposureByCategory[cat] || 0) + p.amount;
    });

    // Check all constraints
    const maxSingle = positions.length > 0 ? Math.max(...positions.map(p => p.amount)) / capital * 100 : 0;
    const maxTheme = Object.values(exposureByCategory).length > 0 ? Math.max(...Object.values(exposureByCategory)) / capital * 100 : 0;

    const constraints = {
      singlePosition: { limit: 5, current: maxSingle.toFixed(1), ok: maxSingle <= 5 },
      themeExposure: { limit: 20, current: maxTheme.toFixed(1), ok: maxTheme <= 20 },
      correlatedExposure: { limit: 15, current: maxTheme.toFixed(1), ok: maxTheme <= 15 },
      tailRiskExposure: { limit: 10, current: '0.0', ok: true },
      dailyDrawdown: { limit: 2, current: '0.0', ok: true },
      monthlyDrawdown: { limit: 8, current: '0.0', ok: true },
    };

    const allOk = Object.values(constraints).every(c => c.ok);

    return {
      engine: 'Portfolio Risk',
      totalAllocated: totalAllocated.toFixed(2),
      totalExposure: (totalAllocated / capital * 100).toFixed(1) + '%',
      positionCount: positions.length,
      constraints,
      portfolioRiskScore: allOk ? 'Low' : 'Elevated',
    };
  }

  // ================================================================
  // FORECAST STABILITY ENGINE
  // ================================================================
  function runForecastStability(marketId) {
    const MEMORY_KEY = 'omega_x_memory';
    let memory = {};
    try { memory = JSON.parse(localStorage.getItem(MEMORY_KEY) || '{}'); } catch (e) {}

    const history = memory[marketId] || [];
    if (history.length < 2) {
      return { engine: 'Forecast Stability', stable: true, drift24h: 'N/A', drift7d: 'N/A', drift30d: 'N/A', triggerReview: false };
    }

    const now = Date.now();
    const recent = history.filter(h => now - new Date(h.timestamp).getTime() < 24 * 60 * 60 * 1000);
    const week = history.filter(h => now - new Date(h.timestamp).getTime() < 7 * 24 * 60 * 60 * 1000);

    const latest = history[history.length - 1].probability;
    const drift24h = recent.length > 1 ? Math.abs(latest - recent[0].probability) : 0;
    const drift7d = week.length > 1 ? Math.abs(latest - week[0].probability) : 0;

    const triggerReview = drift24h > 0.15 || drift7d > 0.15;

    return {
      engine: 'Forecast Stability',
      stable: !triggerReview,
      drift24h: (drift24h * 100).toFixed(1) + '%',
      drift7d: (drift7d * 100).toFixed(1) + '%',
      drift30d: 'N/A',
      triggerReview,
      note: triggerReview ? 'Forecast changed >15% without material evidence — review required' : 'Forecast within stability bounds',
    };
  }

  // ================================================================
  // NO TRADE ENGINE
  // ================================================================
  function runNoTradeEngine(confidence, evidenceQuality, riskAgent, marketAgent, informationDecay, bayesian) {
    const rejections = [];

    if (confidence < 70) rejections.push({ reason: 'Confidence below 70', value: confidence + '%' });
    if (evidenceQuality < 70) rejections.push({ reason: 'Evidence quality below 70', value: evidenceQuality + '%' });
    if (riskAgent.resolutionRiskScore > 60) rejections.push({ reason: 'Resolution risk high', value: riskAgent.resolutionRisk });
    if (riskAgent.tailRiskScore > 60) rejections.push({ reason: 'Tail risk excessive', value: riskAgent.tailRisk });
    if (marketAgent.liquidityScore < 25) rejections.push({ reason: 'Liquidity poor', value: marketAgent.liquidityScore + '/100' });
    if (marketAgent.manipulationScore > 60) rejections.push({ reason: 'Manipulation risk high', value: marketAgent.manipulationRisk });
    if (informationDecay.multiplier < 0.4) rejections.push({ reason: 'Data stale', value: informationDecay.freshness });

    return {
      engine: 'No Trade',
      shouldReject: rejections.length > 0,
      rejections,
      rejectionCount: rejections.length,
    };
  }

  // ================================================================
  // FORECAST KILL SWITCH
  // ================================================================
  function runKillSwitch(market, marketAgent) {
    const triggers = [];

    // Major price moves suggest breaking news
    const priceChange1h = Math.abs(market.oneHourPriceChange || 0);
    if (priceChange1h > 0.15) {
      triggers.push('Extreme price movement (>' + (priceChange1h * 100).toFixed(0) + '% in 1h) — possible breaking news');
    }

    // Liquidity collapse
    if (marketAgent.liquidityScore < 10) {
      triggers.push('Liquidity collapse detected');
    }

    // Spread blow-up
    if (marketAgent.spread > 0.15) {
      triggers.push('Spread exceeds 15¢ — market quality degraded');
    }

    const active = triggers.length > 0;

    return {
      engine: 'Kill Switch',
      active,
      triggers,
      action: active ? 'REASSESS IMMEDIATELY' : 'Nominal',
    };
  }

  return {
    runRiskAgent,
    runArbitrageEngine,
    runEdgeClassification,
    runExpectedValue,
    runPositionSizing,
    runPortfolioRisk,
    runForecastStability,
    runNoTradeEngine,
    runKillSwitch,
  };
})();
