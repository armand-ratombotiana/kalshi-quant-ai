/**
 * KALSHI OMEGA X — Governance & Accountability
 *
 * Implements:
 * - Investment Committee (6-member vote)
 * - Forecast Grade Engine
 * - Decision Quality Engine
 * - Forecast Accountability Engine
 * - Meta Reasoning Engine
 * - Red Team Review
 */

const Governance = (() => {

  const ACCOUNTABILITY_KEY = 'omega_x_accountability';
  let forecastCounter = 0;

  // ================================================================
  // INVESTMENT COMMITTEE
  // ================================================================
  function runInvestmentCommittee(executiveAnalysis, riskAgent, marketAgent, bayesian, contrarianAgent, blackSwanAgent, settings = {}) {
    const threshold = settings.committeeThreshold || 4;
    const edge = Math.abs(executiveAnalysis.edge || 0);
    const confidence = executiveAnalysis.confidence || 0;

    // 6 Committee Members
    const members = [
      {
        name: 'Research',
        vote: confidence >= 60 && edge >= 0.05 ? 'APPROVE' : 'REJECT',
        rationale: confidence >= 60 ? 'Evidence meets minimum threshold' : 'Insufficient evidence quality',
      },
      {
        name: 'Macro',
        vote: riskAgent.riskLevel <= 3 ? 'APPROVE' : 'REJECT',
        rationale: riskAgent.riskLevel <= 3 ? 'Macro risk acceptable' : 'Elevated macro risk',
      },
      {
        name: 'Risk',
        vote: riskAgent.overallScore < 65 && marketAgent.liquidityScore >= 25 ? 'APPROVE' : 'REJECT',
        rationale: riskAgent.overallScore < 65 ? 'Risk within tolerance' : 'Risk exceeds tolerance',
      },
      {
        name: 'Execution',
        vote: marketAgent.liquidityScore >= 30 && marketAgent.manipulationScore < 60 ? 'APPROVE' : 'REJECT',
        rationale: marketAgent.liquidityScore >= 30 ? 'Execution conditions acceptable' : 'Poor execution conditions',
      },
      {
        name: 'Contrarian',
        vote: contrarianAgent.confidencePenalty < 30 ? 'APPROVE' : 'REJECT',
        rationale: contrarianAgent.confidencePenalty < 30 ? 'Thesis withstands scrutiny' : 'Significant thesis weaknesses found',
      },
      {
        name: 'Black Swan',
        vote: parseFloat(blackSwanAgent.totalTailProbability) < 15 ? 'APPROVE' : 'REJECT',
        rationale: parseFloat(blackSwanAgent.totalTailProbability) < 15 ? 'Tail risk acceptable' : 'Elevated tail risk',
      },
    ];

    const approvals = members.filter(m => m.vote === 'APPROVE').length;
    const approved = approvals >= threshold;

    return {
      engine: 'Investment Committee',
      members,
      approvals,
      threshold,
      approved,
      result: approved ? `APPROVED (${approvals}/${members.length})` : `REJECTED (${approvals}/${members.length})`,
    };
  }

  // ================================================================
  // FORECAST GRADE ENGINE
  // ================================================================
  function runForecastGrade(evidenceQuality, confidence, riskLevel) {
    // Grade based on evidence quality primarily
    let grade, gradeClass;

    if (evidenceQuality >= 90 && confidence >= 80) { grade = 'A+'; gradeClass = 'grade-a-plus'; }
    else if (evidenceQuality >= 75 && confidence >= 70) { grade = 'A'; gradeClass = 'grade-a'; }
    else if (evidenceQuality >= 60 && confidence >= 55) { grade = 'B'; gradeClass = 'grade-b'; }
    else if (evidenceQuality >= 40 && confidence >= 40) { grade = 'C'; gradeClass = 'grade-c'; }
    else if (evidenceQuality >= 25) { grade = 'D'; gradeClass = 'grade-d'; }
    else { grade = 'F'; gradeClass = 'grade-f'; }

    // Risk penalty
    if (riskLevel >= 4 && grade === 'A+') { grade = 'A'; gradeClass = 'grade-a'; }
    if (riskLevel >= 4 && grade === 'A') { grade = 'B'; gradeClass = 'grade-b'; }

    const tradeable = ['A+', 'A', 'B'].includes(grade);

    return {
      engine: 'Forecast Grade',
      grade,
      gradeClass,
      tradeable,
      evidenceQuality,
      note: tradeable ? 'Grade meets minimum threshold for trading' : `Grade ${grade} below minimum (B) — NO TRADE`,
    };
  }

  // ================================================================
  // DECISION QUALITY ENGINE
  // ================================================================
  function runDecisionQuality(evidenceQuality, confidence, riskLevel, marketAgent, committee) {
    const scores = {
      evidenceQuality: Math.min(100, evidenceQuality),
      calibration: Math.min(100, confidence),
      riskManagement: Math.max(0, 100 - riskLevel * 20),
      executionQuality: Math.min(100, marketAgent.liquidityScore),
      portfolioImpact: 80, // Baseline
      tailRisk: Math.max(0, 100 - marketAgent.manipulationScore),
      governanceQuality: committee.approved ? 90 : 40,
    };

    const overall = Math.round(
      scores.evidenceQuality * 0.20 +
      scores.calibration * 0.15 +
      scores.riskManagement * 0.20 +
      scores.executionQuality * 0.10 +
      scores.portfolioImpact * 0.10 +
      scores.tailRisk * 0.10 +
      scores.governanceQuality * 0.15
    );

    return {
      engine: 'Decision Quality',
      scores,
      overall,
      rating: overall >= 80 ? 'Excellent' : overall >= 60 ? 'Good' : overall >= 40 ? 'Fair' : 'Poor',
    };
  }

  // ================================================================
  // META REASONING ENGINE
  // ================================================================
  function runMetaReasoning(market, bayesian, riskAgent) {
    const { yesPrice } = API.parseOutcomePrices(market);

    const questions = [
      {
        question: 'What assumptions would need to be false for this forecast to fail?',
        answer: `Market price of ${API.formatPct(yesPrice)} reflects efficient aggregation. If hidden information exists that we cannot access, our estimate may be wrong.`,
      },
      {
        question: 'What evidence would rapidly change the forecast?',
        answer: 'Official announcement directly resolving the question, major breaking news, regulatory action, or unexpected outcome in a prerequisite event.',
      },
      {
        question: 'What unknowns matter most?',
        answer: `Information gap between market participants and our analysis. We lack real-time news feeds, social media data, and insider knowledge.`,
      },
      {
        question: 'What does the market know that we may not?',
        answer: `With $${API.formatVolume(market.volumeNum || 0)} in volume, the market aggregates many independent opinions. The market may reflect insider information or expert knowledge not available to our model.`,
      },
    ];

    return {
      engine: 'Meta Reasoning',
      questions,
    };
  }

  // ================================================================
  // RED TEAM REVIEW
  // ================================================================
  function runRedTeamReview(riskAgent, contrarianAgent, blackSwanAgent, marketAgent) {
    return {
      engine: 'Red Team Review',
      strongestFailure: contrarianAgent.challenges[0] || 'No specific failure scenario identified',
      largestBlindSpot: 'No access to real-time news, social media sentiment, or insider information',
      largestModelRisk: riskAgent.modelRisk + ` (score: ${riskAgent.modelRiskScore}/100)`,
      largestInformationRisk: riskAgent.informationRisk + ` (score: ${riskAgent.informationRiskScore}/100)`,
    };
  }

  // ================================================================
  // FORECAST ACCOUNTABILITY ENGINE
  // ================================================================
  function createAccountabilityRecord(market, analysis) {
    forecastCounter++;

    const record = {
      forecastId: `OX-${Date.now().toString(36).toUpperCase()}-${forecastCounter}`,
      timestamp: new Date().toISOString(),
      modelVersion: 'OMEGA X v15.0',
      marketId: market.id || market.conditionId,
      marketQuestion: market.question,
      probability: analysis.bayesian.posterior,
      confidence: analysis.executive.confidence,
      evidenceQuality: analysis.evidenceHierarchy.evidenceQuality,
      expectedValue: analysis.ev.rawEV,
      grade: analysis.forecastGrade.grade,
      decision: analysis.executive.decision,
      outcome: 'PENDING',
      forecastGrade: analysis.forecastGrade.grade,
      decisionQuality: analysis.decisionQuality.overall,
      brierScore: null,
    };

    // Store in localStorage
    try {
      const records = JSON.parse(localStorage.getItem(ACCOUNTABILITY_KEY) || '[]');
      records.push(record);
      // Keep last 100 records
      if (records.length > 100) records.splice(0, records.length - 100);
      localStorage.setItem(ACCOUNTABILITY_KEY, JSON.stringify(records));
    } catch (e) { /* ignore */ }

    return record;
  }

  function getAccountabilityRecords() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTABILITY_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  // ================================================================
  // UNCERTAINTY REGISTER
  // ================================================================
  function buildUncertaintyRegister(market, analysis) {
    const register = [];

    // Facts
    register.push({ classification: 'FACT', statement: `Market price: ${API.formatPct(analysis.bayesian.prior)}` });
    register.push({ classification: 'FACT', statement: `Volume: ${API.formatVolume(market.volumeNum || 0)}` });
    register.push({ classification: 'FACT', statement: `Liquidity: ${API.formatVolume(market.liquidityNum || 0)}` });

    // Assumptions
    register.push({ classification: 'ASSUMPTION', statement: 'Market price reflects efficient aggregation of available information' });
    register.push({ classification: 'ASSUMPTION', statement: 'Historical patterns are predictive of future outcomes' });

    // Inferences
    register.push({ classification: 'INFERENCE', statement: `Estimated probability: ${API.formatPct(analysis.bayesian.posterior)} (Bayesian update from ${analysis.bayesian.signals.length} signals)` });
    register.push({ classification: 'INFERENCE', statement: `Edge: ${analysis.ev.rawEdge} (${analysis.ev.direction})` });

    // Speculations
    if (analysis.newsAgent.impactScore > 30) {
      register.push({ classification: 'SPECULATION', statement: 'Recent price/volume anomaly may indicate unreported event' });
    }

    // Unknowns
    register.push({ classification: 'UNKNOWN', statement: 'Real-time news sentiment not available' });
    register.push({ classification: 'UNKNOWN', statement: 'Insider information status unknown' });
    register.push({ classification: 'UNKNOWN', statement: 'Cross-market arbitrage opportunities not verified' });

    return register;
  }

  // ================================================================
  // FULL EXECUTIVE ANALYSIS
  // ================================================================
  function runExecutiveAnalysis(market, allAgents, allEngines, settings = {}) {
    const { bayesian, marketAgent, riskAgent, contrarianAgent, blackSwanAgent, portfolioAgent } = allAgents;
    const { evidenceHierarchy, informationDecay } = allEngines;

    const edge = bayesian.posterior - bayesian.prior;
    const absEdge = Math.abs(edge);
    const minConfidence = settings.minConfidence || 70;
    const minEdge = (settings.minEdge || 8) / 100;

    // Calculate composite confidence
    let confidence = 50;
    confidence += bayesian.evidenceWeight * 15;
    confidence += Math.min(marketAgent.liquidityScore / 5, 10);
    if (absEdge > 0.05) confidence += Math.min(absEdge * 100, 15);
    confidence -= contrarianAgent.confidencePenalty;
    if (riskAgent.riskLevel >= 3) confidence -= 10;
    if (riskAgent.riskLevel >= 4) confidence -= 10;
    confidence += bayesian.evidenceConsistency * 10;

    // Meta-uncertainty penalty
    const metaUncertainty = Forecast.runMetaUncertainty(bayesian, evidenceHierarchy, informationDecay);
    confidence -= metaUncertainty.confidencePenalty;

    confidence = Math.max(5, Math.min(95, Math.round(confidence)));

    // Calibration
    const calibrated = Forecast.runConfidenceCalibration(confidence, evidenceHierarchy.evidenceQuality);

    // Forecast grade
    const forecastGrade = runForecastGrade(evidenceHierarchy.evidenceQuality, calibrated.calibratedConfidence, riskAgent.riskLevel);

    // EV Analysis
    const ev = Risk.runExpectedValue(market, bayesian, riskAgent);

    // No Trade check
    const noTrade = Risk.runNoTradeEngine(calibrated.calibratedConfidence, evidenceHierarchy.evidenceQuality, riskAgent, marketAgent, informationDecay, bayesian);

    // Committee
    const executive = {
      edge,
      confidence: calibrated.calibratedConfidence,
    };

    const committee = runInvestmentCommittee(executive, riskAgent, marketAgent, bayesian, contrarianAgent, blackSwanAgent, settings);

    // DECISION LOGIC
    let decision, rationale;
    const edgePct = (absEdge * 100).toFixed(1);

    if (noTrade.shouldReject) {
      decision = 'NO TRADE';
      rationale = `No Trade Engine rejected: ${noTrade.rejections.map(r => r.reason).join(', ')}.`;
    } else if (!forecastGrade.tradeable) {
      decision = 'NO TRADE';
      rationale = `Forecast grade ${forecastGrade.grade} below minimum (B) for trading.`;
    } else if (!committee.approved) {
      decision = 'NO TRADE';
      rationale = `Investment Committee rejected (${committee.approvals}/${committee.members.length}, need ${committee.threshold}).`;
    } else if (calibrated.calibratedConfidence >= minConfidence && absEdge >= minEdge && riskAgent.riskLevel <= 3 && marketAgent.liquidityScore >= 25) {
      if (edge > 0) {
        decision = 'BUY YES';
        rationale = `Estimated ${API.formatPct(bayesian.posterior)} exceeds market ${API.formatPct(bayesian.prior)} by ${edgePct}pp. Confidence: ${calibrated.calibratedConfidence}%. Risk: ${riskAgent.riskRating}. Committee: ${committee.result}.`;
      } else {
        decision = 'BUY NO';
        rationale = `Market overvalues YES at ${API.formatPct(bayesian.prior)}. Estimated ${API.formatPct(bayesian.posterior)} gives ${edgePct}pp negative edge. Committee: ${committee.result}.`;
      }
    } else if (absEdge >= minEdge && calibrated.calibratedConfidence >= minConfidence * 0.8) {
      decision = 'HOLD';
      rationale = `Edge of ${edgePct}pp detected but conditions borderline. Confidence ${calibrated.calibratedConfidence}% or risk ${riskAgent.riskRating} suggests waiting.`;
    } else {
      decision = 'NO TRADE';
      const reasons = [];
      if (calibrated.calibratedConfidence < minConfidence) reasons.push(`confidence ${calibrated.calibratedConfidence}% < ${minConfidence}%`);
      if (absEdge < minEdge) reasons.push(`edge ${edgePct}pp < ${(minEdge * 100).toFixed(0)}pp`);
      if (riskAgent.riskLevel >= 4) reasons.push(`risk: ${riskAgent.riskRating}`);
      if (marketAgent.liquidityScore < 25) reasons.push('insufficient liquidity');
      rationale = `No trade: ${reasons.join(', ')}.`;
    }

    // Position sizing
    const positionSizing = Risk.runPositionSizing(ev, riskAgent, bayesian, marketAgent, { capital: settings.capital || 10000 });

    // Decision quality
    const decisionQuality = runDecisionQuality(evidenceHierarchy.evidenceQuality, calibrated.calibratedConfidence, riskAgent.riskLevel, marketAgent, committee);

    // Bull/Bear cases
    const bullCase = generateBullCase(market, bayesian, marketAgent);
    const bearCase = generateBearCase(market, bayesian, marketAgent);

    // Triggers
    const triggers = generateTriggers(market, bayesian, riskAgent);

    // Meta reasoning
    const metaReasoning = runMetaReasoning(market, bayesian, riskAgent);

    // Red team
    const redTeam = runRedTeamReview(riskAgent, contrarianAgent, blackSwanAgent, marketAgent);

    return {
      decision,
      rationale,
      confidence: calibrated.calibratedConfidence,
      calibrated,
      edge,
      edgePct: edgePct + 'pp',
      ev,
      positionSizing,
      forecastGrade,
      committee,
      decisionQuality,
      metaUncertainty,
      metaReasoning,
      redTeam,
      noTrade,
      bullCase,
      bearCase,
      triggers,
    };
  }

  function generateBullCase(market, bayesian, marketAgent) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const cases = [];

    if (bayesian.posterior > yesPrice) {
      cases.push(`Bayesian model estimates ${API.formatPct(bayesian.posterior)} vs market ${API.formatPct(yesPrice)} — ${((bayesian.posterior - yesPrice) * 100).toFixed(1)}pp upside`);
    }
    if (marketAgent.volumeMomentum > 0.2) {
      cases.push(`Volume trending up (${(marketAgent.volumeMomentum * 100).toFixed(0)}% above weekly avg) — growing conviction`);
    }
    if (marketAgent.bookImbalance > 0.1) {
      cases.push(`Order book skewed bullish (${marketAgent.bookImbalanceFormatted} bid-weighted)`);
    }
    const priceChange1w = market.oneWeekPriceChange || 0;
    if (priceChange1w > 0.02) {
      cases.push(`Positive price momentum over past week (+${(priceChange1w * 100).toFixed(1)}%)`);
    }
    if (marketAgent.liquidityScore >= 70) {
      cases.push(`High liquidity (${API.formatVolume(marketAgent.liquidity)}) — efficient price discovery`);
    }
    if (cases.length === 0) cases.push('Limited bullish signals. Market appears fairly priced.');
    return cases;
  }

  function generateBearCase(market, bayesian, marketAgent) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const cases = [];

    if (bayesian.posterior < yesPrice) {
      cases.push(`Bayesian model estimates ${API.formatPct(bayesian.posterior)} vs market ${API.formatPct(yesPrice)} — ${((yesPrice - bayesian.posterior) * 100).toFixed(1)}pp overpriced`);
    }
    if (marketAgent.volumeMomentum < -0.2) {
      cases.push(`Volume declining (${(marketAgent.volumeMomentum * 100).toFixed(0)}% below weekly avg) — interest fading`);
    }
    if (marketAgent.bookImbalance < -0.1) {
      cases.push(`Order book skewed bearish (${marketAgent.bookImbalanceFormatted} ask-weighted)`);
    }
    const priceChange1w = market.oneWeekPriceChange || 0;
    if (priceChange1w < -0.02) {
      cases.push(`Negative price momentum (${(priceChange1w * 100).toFixed(1)}%) — downtrend`);
    }
    if (marketAgent.manipulationScore > 40) {
      cases.push(`Elevated manipulation risk (${marketAgent.manipulationRisk})`);
    }
    if (cases.length === 0) cases.push('Limited bearish signals. Market appears fairly priced.');
    return cases;
  }

  function generateTriggers(market, bayesian, riskAgent) {
    return {
      up: [
        'Official announcement confirming the predicted outcome',
        'Major news coverage supporting the YES thesis',
        'Significant volume surge with price appreciation',
      ],
      down: [
        'Official announcement contradicting the predicted outcome',
        'Key stakeholder reversal or unexpected development',
        'Sharp volume decline or large sell orders',
      ],
      alert: [
        'Sudden price move >10% in either direction',
        `Resolution date approaching (${bayesian.daysToResolution} days remaining)`,
        ...(riskAgent.riskLevel >= 3 ? [`Risk level elevated to ${riskAgent.riskRating}`] : []),
      ],
    };
  }

  return {
    runInvestmentCommittee,
    runForecastGrade,
    runDecisionQuality,
    runMetaReasoning,
    runRedTeamReview,
    runExecutiveAnalysis,
    createAccountabilityRecord,
    getAccountabilityRecords,
    buildUncertaintyRegister,
  };
})();
