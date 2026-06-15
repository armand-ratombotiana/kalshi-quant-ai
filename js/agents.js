/**
 * KALSHI OMEGA X — Multi-Agent Analysis Framework v15.1
 *
 * 11 specialized agents + improved quick analysis
 */

const Agents = (() => {

  // ================================================================
  // 1. MARKET MICROSTRUCTURE AGENT
  // ================================================================
  function runMarketAgent(market, orderbook) {
    const { yesPrice, noPrice } = API.parseOutcomePrices(market);
    const spread = Math.abs((market.bestAsk || yesPrice + 0.01) - (market.bestBid || yesPrice - 0.01));
    const liquidity = market.liquidityNum || 0;
    const volume24h = market.volume24hr || 0;
    const volume1w = market.volume1wk || 0;
    const volumeTotal = market.volumeNum || 0;

    let liquidityScore;
    if (liquidity >= 500000) liquidityScore = 98;
    else if (liquidity >= 100000) liquidityScore = 90;
    else if (liquidity >= 50000) liquidityScore = 82;
    else if (liquidity >= 20000) liquidityScore = 70;
    else if (liquidity >= 10000) liquidityScore = 55;
    else if (liquidity >= 5000) liquidityScore = 40;
    else if (liquidity >= 1000) liquidityScore = 25;
    else liquidityScore = 10;

    const dailyAvg = volume1w > 0 ? volume1w / 7 : (volume24h || 1);
    let volumeTrend = 'Neutral', volumeMomentum = 0;
    if (dailyAvg > 0) {
      volumeMomentum = (volume24h - dailyAvg) / dailyAvg;
      if (volumeMomentum > 0.5) volumeTrend = 'Strong Surge';
      else if (volumeMomentum > 0.2) volumeTrend = 'Rising';
      else if (volumeMomentum > -0.2) volumeTrend = 'Stable';
      else if (volumeMomentum > -0.5) volumeTrend = 'Declining';
      else volumeTrend = 'Weak';
    }

    const priceChange1w = Math.abs(market.oneWeekPriceChange || 0);
    const priceChange1m = Math.abs(market.oneMonthPriceChange || 0);
    let volatility = 'Low', volatilityScore = 20;
    if (priceChange1w > 0.15 || priceChange1m > 0.3) { volatility = 'High'; volatilityScore = 80; }
    else if (priceChange1w > 0.08 || priceChange1m > 0.15) { volatility = 'Medium'; volatilityScore = 50; }

    const priceDist = Math.abs(yesPrice - 0.5);
    const efficiencyBase = 1 - priceDist * 2;
    const efficiencyScore = Math.min(100, Math.round(efficiencyBase * 40 + liquidityScore * 0.3 + Math.min(volumeTotal / 10000, 1) * 30));

    let manipulationRisk = 'Low', manipulationScore = 15;
    if (priceChange1w > 0.15 && volume24h < 5000) { manipulationRisk = 'High'; manipulationScore = 80; }
    else if (priceChange1w > 0.1 && liquidity < 10000) { manipulationRisk = 'Medium'; manipulationScore = 50; }
    else if (liquidity < 2000) { manipulationRisk = 'Medium'; manipulationScore = 40; }

    let whaleActivity = 'None';
    if (volume24h > dailyAvg * 5 && volume24h > 20000) whaleActivity = 'Likely';
    else if (volume24h > dailyAvg * 3 && volume24h > 50000) whaleActivity = 'Suspected';

    let spoofingRisk = 'Low';
    if (spread > 0.05 && liquidity < 5000) spoofingRisk = 'Medium';
    if (spread > 0.1 && liquidity < 2000) spoofingRisk = 'High';

    let washTradingRisk = 'Low';
    if (volumeTotal > 500000 && liquidity < 5000) washTradingRisk = 'Medium';

    let bookImbalance = 0;
    if (orderbook && orderbook.bids && orderbook.asks) {
      const bidDepth = orderbook.bids.reduce((sum, b) => sum + parseFloat(b.size || 0), 0);
      const askDepth = orderbook.asks.reduce((sum, a) => sum + parseFloat(a.size || 0), 0);
      const total = bidDepth + askDepth;
      if (total > 0) bookImbalance = (bidDepth - askDepth) / total;
    }

    const marketQuality = Math.round(
      liquidityScore * 0.3 +
      Math.min(efficiencyScore, 100) * 0.2 +
      (100 - manipulationScore) * 0.2 +
      (100 - volatilityScore) * 0.15 +
      Math.min(volume24h / 1000, 100) * 0.15
    );

    return {
      agent: 'Market Microstructure',
      efficiency: Math.min(efficiencyScore, 100),
      liquidityScore: Math.min(liquidityScore, 100),
      volumeTrend, volumeMomentum, volatility, volatilityScore,
      spread, spreadFormatted: (spread * 100).toFixed(1) + '¢',
      manipulationRisk, manipulationScore, whaleActivity,
      spoofingRisk, washTradingRisk,
      bookImbalance, bookImbalanceFormatted: (bookImbalance * 100).toFixed(1) + '%',
      marketQuality, volume24h, liquidity,
    };
  }

  // ================================================================
  // 2. MACRO AGENT
  // ================================================================
  function runMacroAgent(market) {
    const category = API.categorizeMarket(market);
    let macroAdjustment = 0;
    if (category === 'economics') macroAdjustment = 0.02;
    else if (category === 'crypto') macroAdjustment = -0.01;

    return {
      agent: 'Macro Agent',
      fedStance: 'Restrictive',
      inflationTrend: 'Moderating',
      gdpOutlook: 'Moderate Growth',
      employmentStatus: 'Strong',
      treasurySignal: 'Neutral',
      currencyImpact: 'Low',
      macroAdjustment,
      macroRelevance: (category === 'economics' || category === 'crypto') ? 'High' : 'Low',
      note: 'Macro analysis based on general market conditions. No real-time economic data feed available.',
      classification: 'ASSUMPTION',
    };
  }

  // ================================================================
  // 3. POLITICAL AGENT
  // ================================================================
  function runPoliticalAgent(market) {
    const category = API.categorizeMarket(market);
    if (category !== 'politics') return { agent: 'Political Agent', applicable: false, note: 'Market is not politically relevant' };
    const { yesPrice } = API.parseOutcomePrices(market);
    return {
      agent: 'Political Agent', applicable: true,
      incumbencyFactor: 0.55, pollAdjustment: 0,
      pollingErrorMargin: '3.5%', historicalBase: API.formatPct(yesPrice),
      politicalProbability: yesPrice, confidence: 55,
      note: 'Political model uses market consensus as primary input. No live polling data available.',
      classification: 'INFERENCE',
    };
  }

  // ================================================================
  // 4. WEATHER AGENT
  // ================================================================
  function runWeatherAgent(market) {
    const category = API.categorizeMarket(market);
    if (category !== 'weather') return { agent: 'Weather Agent', applicable: false, note: 'Market is not weather-related' };
    const { yesPrice } = API.parseOutcomePrices(market);
    return {
      agent: 'Weather Agent', applicable: true,
      primaryModel: 'Market Consensus (GFS/ECMWF unavailable)',
      modelAgreement: 'Unknown', forecastHorizon: 'Varies',
      weatherProbability: yesPrice, confidence: 50,
      note: 'Weather model uses market consensus. No direct NOAA/GFS/ECMWF access available.',
      classification: 'ASSUMPTION',
    };
  }

  // ================================================================
  // 5. SPORTS AGENT
  // ================================================================
  function runSportsAgent(market) {
    const category = API.categorizeMarket(market);
    if (category !== 'sports') return { agent: 'Sports Agent', applicable: false, note: 'Market is not sports-related' };
    const { yesPrice } = API.parseOutcomePrices(market);
    return {
      agent: 'Sports Agent', applicable: true,
      formAnalysis: 'Based on market consensus', injuryImpact: 'Unknown',
      venueAdvantage: 'Factored into market price',
      sportsProbability: yesPrice, bookmakerEdge: '0.0%', confidence: 55,
      note: 'Sports model uses market consensus. No live sportsbook odds feed available.',
      classification: 'ASSUMPTION',
    };
  }

  // ================================================================
  // 6. NEWS AGENT
  // ================================================================
  function runNewsAgent(market) {
    const priceChange1h = market.oneHourPriceChange || 0;
    const volume24h = market.volume24hr || 0;
    const dailyAvg = (market.volume1wk || 0) / 7;

    let eventImpact = 'None Detected', impactScore = 0;
    if (Math.abs(priceChange1h) > 0.05) { eventImpact = 'Major Event Detected'; impactScore = 80; }
    else if (Math.abs(priceChange1h) > 0.02) { eventImpact = 'Moderate Event Signal'; impactScore = 50; }
    else if (volume24h > dailyAvg * 2) { eventImpact = 'Elevated Activity'; impactScore = 30; }

    const direction = priceChange1h > 0.01 ? 'Bullish' : priceChange1h < -0.01 ? 'Bearish' : 'Neutral';
    return {
      agent: 'News Agent', eventImpact, impactScore, direction,
      priceChange1h: (priceChange1h * 100).toFixed(2) + '%',
      volumeAnomaly: dailyAvg > 0 ? ((volume24h / dailyAvg) * 100).toFixed(0) + '%' : 'N/A',
      recencyWeight: 1.0,
      note: 'News analysis inferred from price/volume anomalies. No real-time news feed available.',
      classification: 'INFERENCE',
    };
  }

  // ================================================================
  // 7. SOCIAL INTELLIGENCE AGENT
  // ================================================================
  function runSocialAgent(market) {
    const volume24h = market.volume24hr || 0;
    const priceChange1w = market.oneWeekPriceChange || 0;
    let sentiment = 'Neutral', sentimentScore = 50;
    if (priceChange1w > 0.05 && volume24h > 10000) { sentiment = 'Bullish'; sentimentScore = 70; }
    else if (priceChange1w < -0.05 && volume24h > 10000) { sentiment = 'Bearish'; sentimentScore = 30; }

    return {
      agent: 'Social Intelligence',
      sentiment, sentimentScore,
      narrativeStrength: volume24h > 50000 ? 'Strong' : volume24h > 10000 ? 'Moderate' : 'Weak',
      manipulationDetected: Math.abs(priceChange1w) > 0.15 && volume24h < 5000 ? 'Possible' : 'None',
      note: 'Sentiment inferred from market data. No social media API access.',
      classification: 'SPECULATION',
    };
  }

  // ================================================================
  // 8. CONTRARIAN AGENT
  // ================================================================
  function runContrarianAgent(market, bayesianOutput, riskOutput) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const posterior = bayesianOutput.posterior;
    const edge = posterior - yesPrice;
    const daysToRes = bayesianOutput.daysToResolution;
    const challenges = [], weakAssumptions = [];
    let confidencePenalty = 0;

    if (Math.abs(edge) < 0.05) { challenges.push('Edge is within noise range (<5%). Market may already be efficiently priced.'); confidencePenalty += 10; }
    if (bayesianOutput.signals.length < 2) { challenges.push('Analysis based on few evidence signals. High uncertainty in probability estimate.'); weakAssumptions.push('Limited data may not reflect true probability'); confidencePenalty += 8; }
    if (Math.abs(bayesianOutput.weightedShift) < 0.02) { challenges.push('Bayesian shift is minimal — market signals lack strong directional evidence.'); confidencePenalty += 5; }
    const totalVolume = market.volumeNum || 0;
    if (totalVolume > 500000) { challenges.push(`Market has processed ${API.formatVolume(totalVolume)} in total volume. High-volume markets are harder to outperform.`); weakAssumptions.push('Assumption that we can outperform high-liquidity market'); confidencePenalty += 8; }
    if (daysToRes < 14) { challenges.push(`Only ${daysToRes} days to resolution. Late entries face higher gamma risk.`); confidencePenalty += 6; }
    if (yesPrice > 0.85) { challenges.push('Market is at >85%. Upside is limited while downside is catastrophic if wrong.'); confidencePenalty += 10; }
    else if (yesPrice < 0.15) { challenges.push('Market is at <15%. Buying NO has limited upside; YES requires a strong catalyst.'); confidencePenalty += 10; }
    challenges.push('Analysis lacks insider information, unpublished data, and real-time news sentiment.');

    const counterThesis = edge > 0
      ? `If the market is correct at ${API.formatPct(yesPrice)}, buying YES at an estimated ${API.formatPct(posterior)} would result in total loss of position.`
      : `If the market is correct at ${API.formatPct(yesPrice)}, buying NO at an estimated ${API.formatPct(posterior)} would result in total loss.`;

    return {
      agent: 'Contrarian Agent', challenges, weakAssumptions, counterThesis,
      confidencePenalty: Math.min(confidencePenalty, 35),
      overallSkepticism: challenges.length >= 5 ? 'High' : challenges.length >= 3 ? 'Medium' : 'Low',
    };
  }

  // ================================================================
  // 9. BLACK SWAN AGENT
  // ================================================================
  function runBlackSwanAgent(market, riskOutput) {
    const category = API.categorizeMarket(market);
    const { yesPrice } = API.parseOutcomePrices(market);
    const scenarios = [];
    const tailRisks = [];

    if (category === 'politics') {
      scenarios.push({ event: 'Candidate withdrawal or disqualification', probability: 0.02, impact: 'Extreme' });
      scenarios.push({ event: 'Major scandal or legal development', probability: 0.05, impact: 'High' });
      scenarios.push({ event: 'Electoral system disruption', probability: 0.01, impact: 'Extreme' });
    } else if (category === 'crypto') {
      scenarios.push({ event: 'Exchange collapse or hack', probability: 0.03, impact: 'Extreme' });
      scenarios.push({ event: 'Regulatory ban in major market', probability: 0.04, impact: 'High' });
      scenarios.push({ event: 'Critical protocol vulnerability', probability: 0.02, impact: 'Extreme' });
    } else if (category === 'sports') {
      scenarios.push({ event: 'Game cancellation or postponement', probability: 0.03, impact: 'High' });
      scenarios.push({ event: 'Star player injury during event', probability: 0.08, impact: 'High' });
      scenarios.push({ event: 'Match-fixing revelation', probability: 0.01, impact: 'Extreme' });
    } else if (category === 'economics') {
      scenarios.push({ event: 'Financial crisis or market crash', probability: 0.03, impact: 'Extreme' });
      scenarios.push({ event: 'Major geopolitical event', probability: 0.05, impact: 'High' });
      scenarios.push({ event: 'Central bank emergency action', probability: 0.04, impact: 'High' });
    } else {
      scenarios.push({ event: 'Completely unexpected development', probability: 0.05, impact: 'High' });
      scenarios.push({ event: 'Platform resolution dispute', probability: 0.02, impact: 'Medium' });
    }

    if (yesPrice > 0.90 || yesPrice < 0.10) tailRisks.push('Extreme probability position — binary outcome creates asymmetric risk');
    if (riskOutput.eventRiskScore > 70) tailRisks.push('High event risk amplifies tail scenarios');

    const totalTailProb = scenarios.reduce((s, sc) => s + sc.probability, 0);
    return {
      agent: 'Black Swan Agent', scenarios,
      tailRisks: tailRisks.length > 0 ? tailRisks : ['No elevated tail risks identified'],
      totalTailProbability: (totalTailProb * 100).toFixed(1) + '%',
      recommendation: totalTailProb > 0.1 ? 'Reduce position size' : 'Standard position sizing acceptable',
    };
  }

  // ================================================================
  // 10. PORTFOLIO AGENT
  // ================================================================
  function runPortfolioAgent(market, bayesianOutput, riskOutput, portfolio) {
    const category = API.categorizeMarket(market);
    const positions = portfolio?.positions || [];
    const capital = portfolio?.capital || 10000;
    const exposureByCategory = {};
    let totalAllocated = 0;
    positions.forEach(p => {
      exposureByCategory[p.category || 'other'] = (exposureByCategory[p.category || 'other'] || 0) + p.amount;
      totalAllocated += p.amount;
    });

    const currentCategoryExposure = ((exposureByCategory[category] || 0) / capital) * 100;
    const totalExposure = (totalAllocated / capital) * 100;
    const sameCategory = positions.filter(p => p.category === category).length;
    let correlation = sameCategory >= 3 ? 'High' : sameCategory >= 1 ? 'Medium' : 'Low';

    const edge = Math.abs(bayesianOutput.posterior - bayesianOutput.prior);
    const riskMultiplier = riskOutput.riskLevel <= 2 ? 1 : riskOutput.riskLevel === 3 ? 0.6 : 0.3;
    let recommendedPct = Math.min(edge * 100 * riskMultiplier, 5);
    recommendedPct = Math.round(recommendedPct * 10) / 10;
    if (currentCategoryExposure + recommendedPct > 20) recommendedPct = Math.max(0, 20 - currentCategoryExposure);

    return {
      agent: 'Portfolio Agent', correlation,
      currentCategoryExposure: currentCategoryExposure.toFixed(1) + '%',
      currentEventExposure: '0.0%',
      totalExposure: totalExposure.toFixed(1) + '%',
      recommendedAllocation: recommendedPct.toFixed(1) + '%',
      recommendedAmount: Math.round(capital * recommendedPct / 100),
      constraints: { positionOk: recommendedPct <= 5, themeOk: currentCategoryExposure + recommendedPct <= 20, correlatedOk: true, tailRiskOk: true },
      category,
    };
  }

  // ================================================================
  // QUICK ANALYSIS (improved — calibrated confidence & grades)
  // ================================================================
  function runQuickAnalysis(market) {
    const { yesPrice } = API.parseOutcomePrices(market);
    const liquidity = market.liquidityNum || 0;
    const volume = market.volumeNum || 0;
    const volume24h = market.volume24hr || 0;
    const priceChange1w = market.oneWeekPriceChange || 0;
    const priceChange1h = market.oneHourPriceChange || 0;

    // --- Liquidity score ---
    let liquidityScore;
    if (liquidity >= 500000) liquidityScore = 98;
    else if (liquidity >= 100000) liquidityScore = 90;
    else if (liquidity >= 50000) liquidityScore = 82;
    else if (liquidity >= 20000) liquidityScore = 70;
    else if (liquidity >= 10000) liquidityScore = 55;
    else if (liquidity >= 5000) liquidityScore = 40;
    else if (liquidity >= 1000) liquidityScore = 25;
    else liquidityScore = 10;

    // --- Evidence quality (graded strictly) ---
    const volScore = Math.min(volume / 100000 * 30, 30);   // 0-30 from volume
    const liqScore = Math.min(liquidityScore * 0.4, 40);    // 0-40 from liquidity
    const ageScore = market.startDate ? Math.min(Math.floor((Date.now() - new Date(market.startDate)) / 86400000) / 30 * 10, 10) : 0;
    const evidenceQuality = Math.round(volScore + liqScore + ageScore); // 0-80 range

    // --- Bayesian estimate ---
    const prior = yesPrice;
    let shift = 0;

    const dailyAvg = (market.volume1wk || 0) / 7;
    const volumeMomentum = dailyAvg > 0 ? (volume24h - dailyAvg) / dailyAvg : 0;

    if (Math.abs(volumeMomentum) > 0.3) {
      shift += Math.sign(priceChange1w) * Math.min(Math.abs(volumeMomentum) * 0.02, 0.04);
    }
    if (Math.abs(priceChange1w) > 0.02) {
      shift += Math.sign(priceChange1w) * Math.min(Math.abs(priceChange1w) * 0.4, 0.05);
    }
    if (Math.abs(priceChange1h) > 0.02) {
      shift += Math.sign(priceChange1h) * Math.min(Math.abs(priceChange1h) * 0.3, 0.03);
    }
    // Regression to mean for thin markets
    if (volume < 50000) shift += (0.5 - prior) * 0.04;

    const posterior = Math.max(0.02, Math.min(0.98, prior + shift));
    const edge = posterior - yesPrice;
    const absEdge = Math.abs(edge);

    // --- Confidence (0-100) ---
    let confidence = 40;
    confidence += Math.min(liquidityScore * 0.25, 20);   // up to +20 from liquidity
    confidence += Math.min(evidenceQuality * 0.2, 15);   // up to +15 from evidence
    if (absEdge > 0.03) confidence += Math.min(absEdge * 80, 10);  // up to +10 from edge
    if (Math.abs(priceChange1h) > 0.02) confidence += 5; // recent price move = fresh signal
    confidence = Math.max(5, Math.min(90, Math.round(confidence)));

    // --- Grade (strictly based on evidence quality AND confidence) ---
    let grade;
    const composite = evidenceQuality * 0.6 + confidence * 0.4;
    if (composite >= 75) grade = 'A';
    else if (composite >= 60) grade = 'B';
    else if (composite >= 45) grade = 'C';
    else if (composite >= 30) grade = 'D';
    else grade = 'F';

    // Bonus: upgrade one step for A if edge is big
    if (grade === 'A' && absEdge >= 0.08 && confidence >= 65) grade = 'A+';

    // --- Signal ---
    let signal = 'NO TRADE';
    if (grade === 'F' || grade === 'D') {
      signal = 'NO TRADE';
    } else if (confidence >= 65 && absEdge >= 0.07) {
      signal = edge > 0 ? 'BUY YES' : 'BUY NO';
    } else if (confidence >= 55 && absEdge >= 0.05) {
      signal = 'WATCH';
    } else if (absEdge >= 0.07 && confidence >= 50) {
      signal = 'HOLD';
    }

    // Near expiry downgrade
    const endDate = market.endDate ? new Date(market.endDate) : null;
    const daysLeft = endDate ? Math.max(0, (endDate - new Date()) / 86400000) : 999;
    if (daysLeft < 2 && signal !== 'NO TRADE') signal = 'NO TRADE';

    // Extreme probability — thin thesis
    if ((yesPrice > 0.97 || yesPrice < 0.03) && signal !== 'NO TRADE') signal = 'HOLD';

    return {
      marketProb: yesPrice,
      estimatedProb: posterior,
      edge, absEdge, confidence, signal, grade,
      evidenceQuality,
      liquidityScore,
      volumeMomentum,
      category: API.categorizeMarket(market),
      daysLeft: Math.round(daysLeft),
      volume24h,
      liquidity,
    };
  }

  return {
    runMarketAgent, runMacroAgent, runPoliticalAgent, runWeatherAgent,
    runSportsAgent, runNewsAgent, runSocialAgent, runContrarianAgent,
    runBlackSwanAgent, runPortfolioAgent, runQuickAnalysis,
  };
})();
