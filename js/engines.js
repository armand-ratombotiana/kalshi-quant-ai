/**
 * KALSHI OMEGA X — Constitutional Engines
 *
 * Implements the foundational analysis engines:
 * - Contract Governance Engine
 * - Event Decomposition Engine
 * - Evidence Hierarchy Engine
 * - Source Reliability Audit
 * - Information Decay Engine
 * - Forecast Memory Engine
 * - Causal Reasoning Engine
 */

const Engines = (() => {

  // ================================================================
  // CONTRACT GOVERNANCE ENGINE
  // ================================================================
  function runContractGovernance(market) {
    const question = market.question || '';
    const description = market.description || '';
    const endDate = market.endDate ? new Date(market.endDate) : null;
    const resolutionSource = market.resolutionSource || '';

    // Settlement confidence
    let settlementConfidence = 80;
    let ambiguityScore = 20;
    const edgeCases = [];
    const risks = [];

    // Check for clear resolution criteria
    if (description.length < 50) {
      settlementConfidence -= 20;
      ambiguityScore += 25;
      risks.push('Short description — resolution criteria may be unclear');
    }

    // Check for resolution source
    if (resolutionSource && resolutionSource.length > 0) {
      settlementConfidence += 5;
    } else {
      settlementConfidence -= 10;
      ambiguityScore += 10;
      risks.push('No explicit resolution source specified');
    }

    // Check for ambiguous language
    const ambiguousTerms = ['may', 'might', 'could', 'approximately', 'around', 'roughly', 'about', 'generally'];
    const foundAmbiguous = ambiguousTerms.filter(t => description.toLowerCase().includes(t));
    if (foundAmbiguous.length > 0) {
      ambiguityScore += foundAmbiguous.length * 5;
      risks.push(`Ambiguous language detected: "${foundAmbiguous.join('", "')}"`);
    }

    // Check for conditional language
    if (/if\s+(?:and\s+)?only\s+if/i.test(description)) {
      edgeCases.push('Conditional resolution criteria detected');
    }

    // Check for time-related edge cases
    if (/before|by|prior to/i.test(description) && endDate) {
      edgeCases.push('Time-dependent resolution — deadline matters');
    }

    // Multi-outcome check
    if (market.outcomes && JSON.parse(market.outcomes || '[]').length > 2) {
      edgeCases.push('Multi-outcome market — increased resolution complexity');
      ambiguityScore += 10;
    }

    // Resolution risk
    let resolutionRisk = 'Low';
    if (ambiguityScore > 50) resolutionRisk = 'High';
    else if (ambiguityScore > 30) resolutionRisk = 'Medium';

    settlementConfidence = Math.max(10, Math.min(100, settlementConfidence));
    ambiguityScore = Math.min(100, ambiguityScore);

    return {
      engine: 'Contract Governance',
      contractQuestion: question,
      resolutionSource: resolutionSource || 'Not specified',
      settlementConfidence,
      ambiguityScore,
      resolutionRisk,
      edgeCases: edgeCases.length > 0 ? edgeCases : ['No significant edge cases identified'],
      risks: risks.length > 0 ? risks : ['Contract appears well-defined'],
      endDate: endDate ? endDate.toISOString().split('T')[0] : 'Not specified',
      settlementAuthority: resolutionSource ? 'Specified' : 'Platform default',
    };
  }

  // ================================================================
  // EVENT DECOMPOSITION ENGINE
  // ================================================================
  function runEventDecomposition(market) {
    const category = API.categorizeMarket(market);
    const { yesPrice } = API.parseOutcomePrices(market);

    // Generate drivers based on category
    const drivers = {
      primary: [],
      secondary: [],
      noise: [],
    };

    switch (category) {
      case 'politics':
        drivers.primary = [
          { name: 'Polling data', weight: 0.35, impact: 'High', sensitivity: 0.8, confidence: 0.7 },
          { name: 'Historical precedent', weight: 0.25, impact: 'High', sensitivity: 0.6, confidence: 0.75 },
        ];
        drivers.secondary = [
          { name: 'Media narrative', weight: 0.15, impact: 'Medium', sensitivity: 0.5, confidence: 0.5 },
          { name: 'Economic conditions', weight: 0.10, impact: 'Medium', sensitivity: 0.4, confidence: 0.6 },
          { name: 'Endorsements', weight: 0.08, impact: 'Low', sensitivity: 0.3, confidence: 0.4 },
        ];
        drivers.noise = [
          { name: 'Social media sentiment', weight: 0.05, impact: 'Low', sensitivity: 0.2, confidence: 0.3 },
          { name: 'Individual polls', weight: 0.02, impact: 'Low', sensitivity: 0.7, confidence: 0.2 },
        ];
        break;
      case 'crypto':
        drivers.primary = [
          { name: 'Price action / technical', weight: 0.30, impact: 'High', sensitivity: 0.9, confidence: 0.5 },
          { name: 'Regulatory developments', weight: 0.25, impact: 'High', sensitivity: 0.7, confidence: 0.6 },
        ];
        drivers.secondary = [
          { name: 'Macro conditions', weight: 0.15, impact: 'Medium', sensitivity: 0.5, confidence: 0.6 },
          { name: 'On-chain metrics', weight: 0.15, impact: 'Medium', sensitivity: 0.4, confidence: 0.5 },
        ];
        drivers.noise = [
          { name: 'Social media hype', weight: 0.10, impact: 'Low', sensitivity: 0.8, confidence: 0.2 },
          { name: 'Celebrity endorsements', weight: 0.05, impact: 'Low', sensitivity: 0.3, confidence: 0.1 },
        ];
        break;
      case 'sports':
        drivers.primary = [
          { name: 'Team/player form', weight: 0.30, impact: 'High', sensitivity: 0.7, confidence: 0.7 },
          { name: 'Head-to-head record', weight: 0.20, impact: 'High', sensitivity: 0.5, confidence: 0.8 },
        ];
        drivers.secondary = [
          { name: 'Injuries / availability', weight: 0.20, impact: 'High', sensitivity: 0.8, confidence: 0.6 },
          { name: 'Home/away advantage', weight: 0.10, impact: 'Medium', sensitivity: 0.4, confidence: 0.7 },
          { name: 'Schedule fatigue', weight: 0.08, impact: 'Low', sensitivity: 0.3, confidence: 0.5 },
        ];
        drivers.noise = [
          { name: 'Fan sentiment', weight: 0.07, impact: 'Low', sensitivity: 0.6, confidence: 0.2 },
          { name: 'Media narratives', weight: 0.05, impact: 'Low', sensitivity: 0.3, confidence: 0.2 },
        ];
        break;
      case 'weather':
        drivers.primary = [
          { name: 'NOAA forecast models', weight: 0.40, impact: 'High', sensitivity: 0.6, confidence: 0.8 },
          { name: 'Historical weather patterns', weight: 0.25, impact: 'High', sensitivity: 0.4, confidence: 0.7 },
        ];
        drivers.secondary = [
          { name: 'Satellite/radar data', weight: 0.15, impact: 'Medium', sensitivity: 0.5, confidence: 0.7 },
          { name: 'Climate models', weight: 0.10, impact: 'Medium', sensitivity: 0.3, confidence: 0.6 },
        ];
        drivers.noise = [
          { name: 'Almanac predictions', weight: 0.05, impact: 'Low', sensitivity: 0.2, confidence: 0.2 },
          { name: 'Social media reports', weight: 0.05, impact: 'Low', sensitivity: 0.4, confidence: 0.2 },
        ];
        break;
      default:
        drivers.primary = [
          { name: 'Direct evidence', weight: 0.35, impact: 'High', sensitivity: 0.6, confidence: 0.6 },
          { name: 'Historical precedent', weight: 0.25, impact: 'High', sensitivity: 0.5, confidence: 0.7 },
        ];
        drivers.secondary = [
          { name: 'Expert commentary', weight: 0.15, impact: 'Medium', sensitivity: 0.4, confidence: 0.5 },
          { name: 'Market signals', weight: 0.15, impact: 'Medium', sensitivity: 0.5, confidence: 0.5 },
        ];
        drivers.noise = [
          { name: 'Social media', weight: 0.05, impact: 'Low', sensitivity: 0.7, confidence: 0.2 },
          { name: 'Anecdotal reports', weight: 0.05, impact: 'Low', sensitivity: 0.3, confidence: 0.2 },
        ];
    }

    // Calculate top drivers and risks
    const allDrivers = [...drivers.primary, ...drivers.secondary, ...drivers.noise];
    const topDrivers = allDrivers.sort((a, b) => b.weight - a.weight).slice(0, 5);
    const topRisks = allDrivers.filter(d => d.sensitivity > 0.6).map(d => `${d.name} (sensitivity: ${(d.sensitivity * 100).toFixed(0)}%)`);

    return {
      engine: 'Event Decomposition',
      category,
      drivers,
      topDrivers,
      topRisks: topRisks.length > 0 ? topRisks : ['No high-sensitivity drivers identified'],
      totalDrivers: allDrivers.length,
      dependencyNote: 'Drivers may interact. See Causal Analysis for dependencies.',
    };
  }

  // ================================================================
  // EVIDENCE HIERARCHY ENGINE
  // ================================================================
  function runEvidenceHierarchy(market) {
    const category = API.categorizeMarket(market);
    const liquidity = market.liquidityNum || 0;
    const volume = market.volumeNum || 0;
    const description = market.description || '';

    // Determine evidence allocation by tier
    let tier1Weight = 0, tier2Weight = 0, tier3Weight = 0, tier4Weight = 0;

    // Tier 1: Government, official data
    if (/government|official|federal|noaa|election|regulatory|sec|fda/.test(description.toLowerCase())) {
      tier1Weight = 40;
    } else if (category === 'politics' || category === 'weather' || category === 'economics') {
      tier1Weight = 30;
    } else {
      tier1Weight = 15;
    }

    // Tier 2: Academic, institutional
    if (volume > 100000) tier2Weight = 30;
    else if (volume > 20000) tier2Weight = 25;
    else tier2Weight = 20;

    // Tier 3: Media, industry
    tier3Weight = 25;

    // Tier 4: Social, unverified
    tier4Weight = 100 - tier1Weight - tier2Weight - tier3Weight;
    if (tier4Weight < 5) {
      tier4Weight = 5;
      // Redistribute
      const excess = tier1Weight + tier2Weight + tier3Weight + tier4Weight - 100;
      tier3Weight -= excess;
    }

    // Overall evidence quality score
    const evidenceQuality = Math.round(
      tier1Weight * 1.0 +
      tier2Weight * 0.8 +
      tier3Weight * 0.5 +
      tier4Weight * 0.2
    );

    return {
      engine: 'Evidence Hierarchy',
      tiers: {
        tier1: { label: 'Tier 1 (Official)', weight: tier1Weight, sources: 'Government, central banks, NOAA, election authorities' },
        tier2: { label: 'Tier 2 (Institutional)', weight: tier2Weight, sources: 'Academic research, institutional forecasts, professional models' },
        tier3: { label: 'Tier 3 (Media)', weight: tier3Weight, sources: 'Major media, industry research, expert commentary' },
        tier4: { label: 'Tier 4 (Social)', weight: tier4Weight, sources: 'Social media, rumors, anonymous sources' },
      },
      evidenceQuality: Math.min(100, evidenceQuality),
      allocation: `T1:${tier1Weight}% T2:${tier2Weight}% T3:${tier3Weight}% T4:${tier4Weight}%`,
    };
  }

  // ================================================================
  // SOURCE RELIABILITY AUDIT
  // ================================================================
  function runSourceAudit(market) {
    const category = API.categorizeMarket(market);
    const volume = market.volumeNum || 0;

    // Simulated source scores based on category and market maturity
    const sources = [];

    if (category === 'politics') {
      sources.push({ name: 'Polymarket consensus', reliability: 7, recency: 9, bias: 4, manipulation: 3, coverage: 8, transparency: 7 });
      sources.push({ name: 'Polling aggregates', reliability: 7, recency: 7, bias: 5, manipulation: 2, coverage: 8, transparency: 8 });
      sources.push({ name: 'Expert forecasts', reliability: 6, recency: 6, bias: 5, manipulation: 2, coverage: 6, transparency: 5 });
    } else if (category === 'crypto') {
      sources.push({ name: 'Polymarket consensus', reliability: 7, recency: 9, bias: 4, manipulation: 5, coverage: 8, transparency: 7 });
      sources.push({ name: 'Exchange data', reliability: 8, recency: 9, bias: 3, manipulation: 4, coverage: 9, transparency: 8 });
      sources.push({ name: 'On-chain analytics', reliability: 7, recency: 8, bias: 2, manipulation: 2, coverage: 6, transparency: 9 });
    } else if (category === 'sports') {
      sources.push({ name: 'Polymarket consensus', reliability: 7, recency: 9, bias: 4, manipulation: 3, coverage: 7, transparency: 7 });
      sources.push({ name: 'Sportsbook odds', reliability: 8, recency: 9, bias: 3, manipulation: 2, coverage: 9, transparency: 6 });
      sources.push({ name: 'Team statistics', reliability: 8, recency: 7, bias: 2, manipulation: 1, coverage: 8, transparency: 9 });
    } else {
      sources.push({ name: 'Polymarket consensus', reliability: 7, recency: 9, bias: 4, manipulation: 3, coverage: 7, transparency: 7 });
      sources.push({ name: 'News analysis', reliability: 6, recency: 8, bias: 5, manipulation: 3, coverage: 7, transparency: 6 });
      sources.push({ name: 'Expert opinion', reliability: 5, recency: 6, bias: 5, manipulation: 2, coverage: 5, transparency: 4 });
    }

    // Volume affects reliability of market consensus
    if (volume > 500000) {
      sources[0].reliability = Math.min(9, sources[0].reliability + 1);
    } else if (volume < 10000) {
      sources[0].reliability = Math.max(3, sources[0].reliability - 2);
      sources[0].manipulation += 2;
    }

    // Calculate composite scores
    sources.forEach(s => {
      s.composite = Math.round(
        (s.reliability * 0.3 + s.recency * 0.2 + (10 - s.bias) * 0.15 +
         (10 - s.manipulation) * 0.15 + s.coverage * 0.1 + s.transparency * 0.1)
      );
    });

    return {
      engine: 'Source Reliability Audit',
      sources,
      averageComposite: Math.round(sources.reduce((s, src) => s + src.composite, 0) / sources.length),
    };
  }

  // ================================================================
  // INFORMATION DECAY ENGINE
  // ================================================================
  function runInformationDecay(market) {
    const endDate = market.endDate ? new Date(market.endDate) : null;
    const now = new Date();
    const startDate = market.startDate ? new Date(market.startDate) : null;

    // Determine market age
    const marketAgeDays = startDate ? Math.floor((now - startDate) / (1000 * 60 * 60 * 24)) : 0;
    const daysToResolution = endDate ? Math.max(0, Math.floor((endDate - now) / (1000 * 60 * 60 * 24))) : 999;

    // Classify evidence freshness
    let freshness, multiplier;
    if (marketAgeDays <= 1) { freshness = 'Fresh'; multiplier = 1.00; }
    else if (marketAgeDays <= 7) { freshness = 'Relevant'; multiplier = 0.90; }
    else if (marketAgeDays <= 30) { freshness = 'Aging'; multiplier = 0.70; }
    else if (marketAgeDays <= 90) { freshness = 'Stale'; multiplier = 0.40; }
    else { freshness = 'Obsolete'; multiplier = 0.10; }

    // Recent activity boosts freshness
    const recentVolume = market.volume24hr || 0;
    if (recentVolume > 10000 && multiplier < 0.90) {
      multiplier = Math.min(1.0, multiplier + 0.15);
      freshness = 'Relevant (boosted by activity)';
    }

    // Price changes indicate fresh information
    const priceChange1h = Math.abs(market.oneHourPriceChange || 0);
    if (priceChange1h > 0.02) {
      multiplier = Math.min(1.0, multiplier + 0.10);
    }

    return {
      engine: 'Information Decay',
      marketAgeDays,
      daysToResolution,
      freshness,
      multiplier,
      decayScore: Math.round(multiplier * 100),
      note: multiplier < 0.5 ? 'Evidence may be outdated — use with caution' : 'Evidence freshness is acceptable',
    };
  }

  // ================================================================
  // FORECAST MEMORY ENGINE
  // ================================================================
  function runForecastMemory(market) {
    // Historical memory is stored in localStorage
    const MEMORY_KEY = 'omega_x_memory';
    let memory = {};

    try {
      memory = JSON.parse(localStorage.getItem(MEMORY_KEY) || '{}');
    } catch (e) { /* ignore */ }

    const marketId = market.id || market.conditionId;
    const pastForecasts = memory[marketId] || [];

    // Check for forecast drift
    let forecastDrift = 0;
    if (pastForecasts.length >= 2) {
      const latest = pastForecasts[pastForecasts.length - 1];
      const previous = pastForecasts[pastForecasts.length - 2];
      forecastDrift = Math.abs(latest.probability - previous.probability);
    }

    // Known failure modes based on category
    const category = API.categorizeMarket(market);
    const failureModes = [];
    if (category === 'politics') failureModes.push('Polling errors (historically ±3-5%)', 'Late-breaking events', 'Turnout surprises');
    if (category === 'crypto') failureModes.push('Black swan events', 'Regulatory surprises', 'Whale manipulation');
    if (category === 'sports') failureModes.push('Injury uncertainty', 'Referee decisions', 'Weather impact');
    if (category === 'weather') failureModes.push('Model divergence beyond 7 days', 'Rapid system development');

    return {
      engine: 'Forecast Memory',
      pastForecasts: pastForecasts.length,
      forecastDrift: forecastDrift > 0 ? (forecastDrift * 100).toFixed(1) + '%' : 'N/A',
      knownFailureModes: failureModes.length > 0 ? failureModes : ['No category-specific failure modes catalogued'],
      memoryReliability: pastForecasts.length > 5 ? 'High' : pastForecasts.length > 0 ? 'Medium' : 'None',
    };
  }

  /**
   * Store a forecast in memory for future reference.
   */
  function storeForecastMemory(marketId, probability, confidence) {
    const MEMORY_KEY = 'omega_x_memory';
    let memory = {};
    try { memory = JSON.parse(localStorage.getItem(MEMORY_KEY) || '{}'); } catch (e) { /* ignore */ }

    if (!memory[marketId]) memory[marketId] = [];
    memory[marketId].push({
      probability,
      confidence,
      timestamp: new Date().toISOString(),
    });

    // Keep only last 20 forecasts per market
    if (memory[marketId].length > 20) {
      memory[marketId] = memory[marketId].slice(-20);
    }

    try { localStorage.setItem(MEMORY_KEY, JSON.stringify(memory)); } catch (e) { /* ignore */ }
  }

  // ================================================================
  // CAUSAL REASONING ENGINE
  // ================================================================
  function runCausalReasoning(market, eventDecomp) {
    const drivers = eventDecomp.drivers;
    const allDrivers = [...drivers.primary, ...drivers.secondary];

    // Identify potential causal chains
    const causes = allDrivers.filter(d => d.weight > 0.15).map(d => d.name);
    const effects = ['Market price movement', 'Probability shift', 'Volume change'];

    // Identify potential confounders
    const confounders = [];
    if (drivers.noise.length > 0) {
      confounders.push(...drivers.noise.map(d => d.name));
    }

    // Identify feedback loops
    const feedbackLoops = [];
    if (market.volumeNum > 100000) {
      feedbackLoops.push('Market price → Media coverage → Public opinion → Market price');
    }
    if (API.categorizeMarket(market) === 'crypto') {
      feedbackLoops.push('Price action → Social sentiment → Buying pressure → Price action');
    }

    // Spurious correlations warning
    const spuriousRisks = [];
    if (drivers.noise.some(d => d.weight > 0.05)) {
      spuriousRisks.push('Noise variables may create false signal appearance');
    }

    // Causal confidence
    const primaryDriverConfidence = drivers.primary.reduce((s, d) => s + d.confidence, 0) / Math.max(drivers.primary.length, 1);
    const causalConfidence = Math.round(primaryDriverConfidence * 100);

    return {
      engine: 'Causal Reasoning',
      causes,
      effects,
      confounders: confounders.length > 0 ? confounders : ['No clear confounders identified'],
      feedbackLoops: feedbackLoops.length > 0 ? feedbackLoops : ['No significant feedback loops detected'],
      spuriousRisks: spuriousRisks.length > 0 ? spuriousRisks : ['Spurious correlation risk is low'],
      causalConfidence,
    };
  }

  return {
    runContractGovernance,
    runEventDecomposition,
    runEvidenceHierarchy,
    runSourceAudit,
    runInformationDecay,
    runForecastMemory,
    storeForecastMemory,
    runCausalReasoning,
  };
})();
