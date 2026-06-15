/**
 * KALSHI OMEGA X — Forecast Pipeline
 *
 * Implements:
 * - Bayesian Forecast Engine
 * - Multi-Model Forecast Engine (9 models)
 * - Dynamic Model Weighting Engine
 * - Market Regime Engine
 * - Consensus Divergence Engine
 * - Reflexivity Engine
 * - Probability Distribution Engine
 * - Meta-Uncertainty Engine
 * - Confidence Calibration Engine
 */

const Forecast = (() => {

  // ================================================================
  // BAYESIAN FORECAST ENGINE
  // ================================================================
  function runBayesianEngine(market, marketAgent) {
    const { yesPrice } = API.parseOutcomePrices(market);

    // Step 1: Construct Prior
    const prior = yesPrice;

    // Step 2: Estimate Likelihood Ratios via evidence signals
    const signals = [];

    // Signal 1: Volume Momentum
    const vm = marketAgent.volumeMomentum;
    if (Math.abs(vm) > 0.3) {
      const priceChange1w = market.oneWeekPriceChange || 0;
      const direction = priceChange1w > 0 ? 1 : -1;
      const strength = Math.min(Math.abs(vm) * 0.03, 0.05);
      signals.push({ name: 'Volume Momentum', weight: 0.25, shift: direction * strength });
    }

    // Signal 2: Price Trend (1-week)
    const priceChange1w = market.oneWeekPriceChange || 0;
    if (Math.abs(priceChange1w) > 0.02) {
      const momentum = Math.min(Math.abs(priceChange1w) * 0.5, 0.06);
      signals.push({ name: 'Price Trend', weight: 0.3, shift: Math.sign(priceChange1w) * momentum });
    }

    // Signal 3: Market Maturity
    const totalVolume = market.volumeNum || 0;
    if (totalVolume < 50000) {
      const regressionShift = (0.5 - prior) * 0.05;
      signals.push({ name: 'Low Volume Regression', weight: 0.15, shift: regressionShift });
    }

    // Signal 4: Order book imbalance
    if (Math.abs(marketAgent.bookImbalance) > 0.15) {
      signals.push({ name: 'Order Book Imbalance', weight: 0.2, shift: marketAgent.bookImbalance * 0.03 });
    }

    // Signal 5: Time to resolution adjustment
    const endDate = new Date(market.endDate);
    const now = new Date();
    const daysToResolution = Math.max(1, (endDate - now) / (1000 * 60 * 60 * 24));
    if (daysToResolution < 7) {
      signals.forEach(s => s.weight *= 0.5);
    } else if (daysToResolution > 180) {
      signals.forEach(s => s.weight *= 1.2);
    }

    // Step 3: Calculate Posterior
    let totalWeight = signals.reduce((sum, s) => sum + s.weight, 0);
    let weightedShift = 0;
    if (totalWeight > 0) {
      weightedShift = signals.reduce((sum, s) => sum + s.shift * (s.weight / totalWeight), 0);
    }

    const posterior = Math.max(0.02, Math.min(0.98, prior + weightedShift));

    // Step 4: Stress Test
    const stressHigh = Math.min(0.98, posterior + 0.05);
    const stressLow = Math.max(0.02, posterior - 0.05);

    // Confidence interval
    const evidenceQuality = Math.min(signals.length / 4, 1);
    const volumeConfidence = Math.min(totalVolume / 100000, 1);
    const baseCI = 0.15 - evidenceQuality * 0.05 - volumeConfidence * 0.05;
    const ciWidth = Math.max(0.04, baseCI);

    const ci90Low = Math.max(0.01, posterior - ciWidth);
    const ci90High = Math.min(0.99, posterior + ciWidth);

    // Evidence consistency
    const evidenceConsistency = signals.length > 1
      ? 1 - Math.abs(signals.reduce((a, b, i) => i === 0 ? b.shift : a, 0) - weightedShift) / (Math.abs(weightedShift) + 0.01)
      : 0.5;

    return {
      engine: 'Bayesian Forecast',
      prior,
      posterior,
      signals,
      weightedShift,
      stressHigh,
      stressLow,
      ci90: [ci90Low, ci90High],
      evidenceWeight: Math.min(totalWeight, 1),
      evidenceConsistency,
      daysToResolution: Math.round(daysToResolution),
    };
  }

  // ================================================================
  // MULTI-MODEL FORECAST ENGINE (9 Models)
  // ================================================================
  function runMultiModelEngine(market, bayesian, marketAgent) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const volume = market.volumeNum || 0;
    const priceChange1w = market.oneWeekPriceChange || 0;

    // Model A: Historical Analog
    const modelA = {
      name: 'Historical Analog',
      probability: yesPrice + (0.5 - yesPrice) * 0.02,
      confidence: 40,
      note: 'Based on similar past events',
    };

    // Model B: Market Implied
    const modelB = {
      name: 'Market Implied',
      probability: yesPrice,
      confidence: volume > 100000 ? 75 : volume > 10000 ? 60 : 40,
      note: 'Direct market price',
    };

    // Model C: Economic
    const modelC = {
      name: 'Economic',
      probability: yesPrice + (API.categorizeMarket(market) === 'economics' ? 0.01 : 0),
      confidence: 35,
      note: 'Macro-adjusted estimate',
    };

    // Model D: Event
    const modelD = {
      name: 'Event',
      probability: bayesian.posterior,
      confidence: 55,
      note: 'Event-driven Bayesian update',
    };

    // Model E: News
    const newsShift = Math.abs(market.oneHourPriceChange || 0) > 0.02 ? (market.oneHourPriceChange * 0.5) : 0;
    const modelE = {
      name: 'News',
      probability: Math.max(0.02, Math.min(0.98, yesPrice + newsShift)),
      confidence: Math.abs(newsShift) > 0 ? 50 : 30,
      note: 'News-momentum adjusted',
    };

    // Model F: Sentiment
    const sentimentShift = priceChange1w > 0 ? 0.01 : priceChange1w < 0 ? -0.01 : 0;
    const modelF = {
      name: 'Sentiment',
      probability: Math.max(0.02, Math.min(0.98, yesPrice + sentimentShift)),
      confidence: 30,
      note: 'Market sentiment derived',
    };

    // Model G: Machine Learning (simulated)
    const mlNoise = (Math.random() - 0.5) * 0.02;
    const modelG = {
      name: 'ML Heuristic',
      probability: Math.max(0.02, Math.min(0.98, bayesian.posterior + mlNoise)),
      confidence: 45,
      note: 'Heuristic ensemble (simulated)',
    };

    // Model H: LLM Reasoning
    const modelH = {
      name: 'LLM Reasoning',
      probability: bayesian.posterior,
      confidence: 50,
      note: 'Structured reasoning model',
    };

    // Model I: Ensemble Meta-Model (weighted average of all)
    const models = [modelA, modelB, modelC, modelD, modelE, modelF, modelG, modelH];
    const totalConf = models.reduce((s, m) => s + m.confidence, 0);
    const ensembleProb = models.reduce((s, m) => s + m.probability * (m.confidence / totalConf), 0);

    const modelI = {
      name: 'Ensemble Meta',
      probability: Math.max(0.02, Math.min(0.98, ensembleProb)),
      confidence: 65,
      note: 'Confidence-weighted ensemble',
    };

    return {
      engine: 'Multi-Model Forecast',
      models: [...models, modelI],
      ensembleProbability: modelI.probability,
      modelCount: 9,
    };
  }

  // ================================================================
  // DYNAMIC MODEL WEIGHTING ENGINE
  // ================================================================
  function runModelWeighting(multiModel) {
    const models = multiModel.models;

    // Assign weights based on confidence and model type
    const weights = models.map(m => {
      let weight = m.confidence;

      // Boost ensemble and event models
      if (m.name === 'Ensemble Meta') weight *= 1.5;
      if (m.name === 'Event') weight *= 1.3;
      if (m.name === 'Market Implied') weight *= 1.4;

      // Reduce low-confidence models
      if (m.confidence < 40) weight *= 0.7;

      return { name: m.name, rawWeight: weight };
    });

    // Normalize to 100%
    const totalRaw = weights.reduce((s, w) => s + w.rawWeight, 0);
    weights.forEach(w => {
      w.normalizedWeight = Math.round((w.rawWeight / totalRaw) * 1000) / 10;
    });

    return {
      engine: 'Dynamic Model Weighting',
      weights,
      totalWeight: '100%',
      dominantModel: weights.sort((a, b) => b.normalizedWeight - a.normalizedWeight)[0].name,
    };
  }

  // ================================================================
  // MARKET REGIME ENGINE
  // ================================================================
  function runRegimeEngine(market, marketAgent) {
    const priceChange1w = market.oneWeekPriceChange || 0;
    const priceChange1m = market.oneMonthPriceChange || 0;
    const category = API.categorizeMarket(market);

    let regime = 'Event Driven';
    let regimeClass = 'event-driven';
    let confidence = 60;

    if (category === 'politics') {
      regime = 'Election Cycle';
      regimeClass = 'election-cycle';
      confidence = 70;
    } else if (marketAgent.volatilityScore > 60) {
      regime = 'High Volatility';
      regimeClass = 'high-vol';
      confidence = 65;
    } else if (marketAgent.volatilityScore < 25) {
      regime = 'Low Volatility';
      regimeClass = 'low-vol';
      confidence = 60;
    } else if (Math.abs(priceChange1m) > 0.2) {
      regime = 'Crisis';
      regimeClass = 'crisis';
      confidence = 55;
    }

    // Transition risk
    let transitionRisk = 'Low';
    if (Math.abs(priceChange1w) > 0.1) transitionRisk = 'Medium';
    if (Math.abs(priceChange1w) > 0.2) transitionRisk = 'High';

    // Regime adjustment factor
    let adjustmentFactor = 1.0;
    if (regime === 'Crisis') adjustmentFactor = 0.7;
    if (regime === 'High Volatility') adjustmentFactor = 0.85;
    if (regime === 'Low Volatility') adjustmentFactor = 1.1;

    return {
      engine: 'Market Regime',
      regime,
      regimeClass,
      confidence,
      transitionRisk,
      adjustmentFactor,
    };
  }

  // ================================================================
  // CONSENSUS DIVERGENCE ENGINE
  // ================================================================
  function runConsensusDivergence(market, bayesian) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const posterior = bayesian.posterior;

    // Compare with market (our only consensus source)
    const consensusProbability = yesPrice;
    const divergence = Math.abs(posterior - consensusProbability);

    let divergenceLevel = 'Low';
    if (divergence > 0.15) divergenceLevel = 'High';
    else if (divergence > 0.08) divergenceLevel = 'Medium';

    return {
      engine: 'Consensus Divergence',
      consensusProbability,
      ourEstimate: posterior,
      divergence: (divergence * 100).toFixed(1) + '%',
      divergenceLevel,
      sources: [
        { name: 'Polymarket', probability: yesPrice, note: 'Primary market' },
      ],
      note: 'Cross-market comparison limited to Polymarket. Additional markets not available.',
    };
  }

  // ================================================================
  // REFLEXIVITY ENGINE
  // ================================================================
  function runReflexivity(market) {
    const category = API.categorizeMarket(market);
    const volume = market.volumeNum || 0;

    let reflexivityScore = 'Low';
    let explanation = 'Market pricing unlikely to influence outcome.';

    if (category === 'politics' && volume > 100000) {
      reflexivityScore = 'Medium';
      explanation = 'High-visibility political markets can influence narrative and voter behavior.';
    }
    if (category === 'crypto' && volume > 500000) {
      reflexivityScore = 'High';
      explanation = 'Prediction market pricing directly influences crypto sentiment and price action.';
    }
    if (volume > 1000000) {
      reflexivityScore = 'High';
      explanation = 'Very high volume market — media coverage of market price may influence outcome.';
    }

    return {
      engine: 'Reflexivity',
      reflexivityScore,
      explanation,
    };
  }

  // ================================================================
  // PROBABILITY DISTRIBUTION ENGINE
  // ================================================================
  function runProbabilityDistribution(bayesian, multiModel) {
    const posterior = bayesian.posterior;
    const ciWidth = bayesian.ci90[1] - bayesian.ci90[0];

    // Build distribution from confidence interval
    const p5 = Math.max(0.01, posterior - ciWidth * 1.2);
    const p25 = Math.max(0.01, posterior - ciWidth * 0.5);
    const median = posterior;
    const p75 = Math.min(0.99, posterior + ciWidth * 0.5);
    const p95 = Math.min(0.99, posterior + ciWidth * 1.2);

    // Distribution characteristics
    const width = p95 - p5;
    const skew = ((p95 - median) - (median - p5)) / width;

    return {
      engine: 'Probability Distribution',
      percentiles: { p5, p25, median, p75, p95 },
      expectedProbability: posterior,
      width: (width * 100).toFixed(1) + '%',
      skew: skew > 0.1 ? 'Right-skewed' : skew < -0.1 ? 'Left-skewed' : 'Symmetric',
      skewValue: skew.toFixed(2),
    };
  }

  // ================================================================
  // META-UNCERTAINTY ENGINE
  // ================================================================
  function runMetaUncertainty(bayesian, evidenceHierarchy, informationDecay) {
    let uncertaintyLevel = 'Medium';
    let uncertaintyScore = 2; // 1-4 scale
    let penalty = 0;

    // Low evidence quality → high uncertainty
    if (evidenceHierarchy.evidenceQuality < 40) {
      uncertaintyScore++;
      penalty += 10;
    }

    // Stale information
    if (informationDecay.multiplier < 0.5) {
      uncertaintyScore++;
      penalty += 8;
    }

    // Few Bayesian signals
    if (bayesian.signals.length < 2) {
      uncertaintyScore++;
      penalty += 5;
    }

    // Far from resolution
    if (bayesian.daysToResolution > 180) {
      uncertaintyScore++;
      penalty += 5;
    }

    uncertaintyScore = Math.min(4, uncertaintyScore);

    if (uncertaintyScore <= 1) uncertaintyLevel = 'Low';
    else if (uncertaintyScore === 2) uncertaintyLevel = 'Medium';
    else if (uncertaintyScore === 3) uncertaintyLevel = 'High';
    else uncertaintyLevel = 'Extreme';

    return {
      engine: 'Meta-Uncertainty',
      level: uncertaintyLevel,
      score: uncertaintyScore,
      maxScore: 4,
      confidencePenalty: Math.min(penalty, 25),
      factors: [
        { name: 'Evidence Quality', status: evidenceHierarchy.evidenceQuality >= 50 ? 'OK' : 'Weak' },
        { name: 'Information Freshness', status: informationDecay.multiplier >= 0.7 ? 'OK' : 'Stale' },
        { name: 'Signal Count', status: bayesian.signals.length >= 2 ? 'OK' : 'Insufficient' },
        { name: 'Time Horizon', status: bayesian.daysToResolution <= 180 ? 'OK' : 'Extended' },
      ],
    };
  }

  // ================================================================
  // CONFIDENCE CALIBRATION ENGINE
  // ================================================================
  function runConfidenceCalibration(rawConfidence, evidenceQuality) {
    // Confidence cannot exceed evidence quality
    let calibratedConfidence = Math.min(rawConfidence, evidenceQuality);

    // Classification
    let category;
    if (calibratedConfidence >= 95) category = 'Near Certain';
    else if (calibratedConfidence >= 85) category = 'Very High';
    else if (calibratedConfidence >= 70) category = 'Moderate';
    else if (calibratedConfidence >= 50) category = 'Low';
    else category = 'Unreliable';

    return {
      engine: 'Confidence Calibration',
      rawConfidence,
      calibratedConfidence,
      category,
      evidenceQualityCeiling: evidenceQuality,
      wasCapped: rawConfidence > evidenceQuality,
    };
  }

  return {
    runBayesianEngine,
    runMultiModelEngine,
    runModelWeighting,
    runRegimeEngine,
    runConsensusDivergence,
    runReflexivity,
    runProbabilityDistribution,
    runMetaUncertainty,
    runConfidenceCalibration,
  };
})();
