/**
 * KALSHI OMEGA X — API Service Layer
 * Handles all communication with Polymarket Gamma and CLOB APIs.
 * Provides caching, rate limiting, and data normalization.
 */

const API = (() => {
  const GAMMA_BASE = 'https://gamma-api.polymarket.com';
  const CLOB_BASE = 'https://clob.polymarket.com';

  // In-memory cache
  const cache = new Map();
  const CACHE_TTL = 30_000; // 30s

  let cacheHits = 0;
  let cacheMisses = 0;

  function getCached(key) {
    const entry = cache.get(key);
    if (entry && Date.now() - entry.ts < CACHE_TTL) {
      cacheHits++;
      return entry.data;
    }
    cacheMisses++;
    return null;
  }

  function setCache(key, data) {
    cache.set(key, { data, ts: Date.now() });
  }

  function getCacheStats() {
    const total = cacheHits + cacheMisses;
    return {
      hits: cacheHits,
      misses: cacheMisses,
      rate: total > 0 ? ((cacheHits / total) * 100).toFixed(0) + '%' : '—',
    };
  }

  // Rate limiter: max 5 concurrent requests
  let activeRequests = 0;
  const requestQueue = [];

  function enqueue(fn) {
    return new Promise((resolve, reject) => {
      requestQueue.push({ fn, resolve, reject });
      processQueue();
    });
  }

  function processQueue() {
    while (activeRequests < 5 && requestQueue.length > 0) {
      const { fn, resolve, reject } = requestQueue.shift();
      activeRequests++;
      fn()
        .then(resolve)
        .catch(reject)
        .finally(() => {
          activeRequests--;
          processQueue();
        });
    }
  }

  async function fetchJSON(url) {
    const cached = getCached(url);
    if (cached) return cached;

    const data = await enqueue(async () => {
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
      return res.json();
    });

    setCache(url, data);
    return data;
  }

  /**
   * Fetch active markets from Gamma API.
   */
  async function getActiveMarkets(opts = {}) {
    const params = new URLSearchParams({
      active: 'true',
      closed: 'false',
      limit: String(opts.limit || 100),
      offset: String(opts.offset || 0),
    });

    if (opts.order) params.set('order', opts.order);
    if (opts.ascending !== undefined) params.set('ascending', String(opts.ascending));
    if (opts.volume_num_min) params.set('volume_num_min', String(opts.volume_num_min));
    if (opts.liquidity_num_min) params.set('liquidity_num_min', String(opts.liquidity_num_min));

    const url = `${GAMMA_BASE}/markets?${params.toString()}`;
    return fetchJSON(url);
  }

  /**
   * Fetch a single market by ID.
   */
  async function getMarket(id) {
    return fetchJSON(`${GAMMA_BASE}/markets/${id}`);
  }

  /**
   * Fetch order book from CLOB API.
   */
  async function getOrderBook(tokenId) {
    if (!tokenId) return null;
    try {
      return await fetchJSON(`${CLOB_BASE}/book?token_id=${tokenId}`);
    } catch (e) {
      console.warn('Order book fetch failed:', e.message);
      return null;
    }
  }

  /**
   * Fetch price history for a market.
   */
  async function getPriceHistory(tokenId, interval = '1d') {
    if (!tokenId) return [];
    try {
      const fidelity = interval === '1d' ? 1 : interval === '1w' ? 60 : interval === '1m' ? 60 : 360;
      const data = await fetchJSON(`${CLOB_BASE}/prices-history?market=${tokenId}&interval=all&fidelity=${fidelity}`);
      return data?.history || [];
    } catch (e) {
      console.warn('Price history fetch failed:', e.message);
      return [];
    }
  }

  // ---- Utility Functions ----

  /**
   * Parse outcome prices from market data.
   */
  function parseOutcomePrices(market) {
    let yesPrice = 0.5;
    let noPrice = 0.5;

    if (market.outcomePrices) {
      try {
        const prices = typeof market.outcomePrices === 'string'
          ? JSON.parse(market.outcomePrices)
          : market.outcomePrices;
        if (Array.isArray(prices) && prices.length >= 2) {
          yesPrice = parseFloat(prices[0]) || 0.5;
          noPrice = parseFloat(prices[1]) || 0.5;
        }
      } catch (e) {
        // fallback
      }
    }

    // Fallback to lastTradePrice or bestBid/bestAsk
    if (yesPrice === 0.5 && market.lastTradePrice) {
      yesPrice = parseFloat(market.lastTradePrice);
      noPrice = 1 - yesPrice;
    }

    return { yesPrice, noPrice };
  }

  /**
   * Get the first CLOB token ID from a market.
   */
  function getTokenId(market) {
    if (market.clobTokenIds) {
      try {
        const ids = typeof market.clobTokenIds === 'string'
          ? JSON.parse(market.clobTokenIds)
          : market.clobTokenIds;
        return ids[0] || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  /**
   * Categorize a market by question keywords.
   */
  function categorizeMarket(market) {
    const q = (market.question || '').toLowerCase();
    const desc = (market.description || '').toLowerCase();
    const combined = q + ' ' + desc;

    if (/trump|biden|election|vote|senate|congress|president|governor|democrat|republican|political|poll|electoral/.test(combined)) return 'politics';
    if (/bitcoin|ethereum|crypto|btc|eth|solana|nft|blockchain|defi|token/.test(combined)) return 'crypto';
    if (/nba|nfl|mlb|nhl|soccer|football|basketball|baseball|tennis|ufc|boxing|sport|game|match|championship|super bowl|world cup|olympics/.test(combined)) return 'sports';
    if (/movie|album|oscar|grammy|emmy|tv|show|music|artist|song|celebrity|entertainment|rihanna|taylor|beyonce/.test(combined)) return 'entertainment';
    if (/fed|inflation|gdp|unemployment|interest rate|recession|economy|stock|s&p|nasdaq|treasury|cpi|jobs|trade|tariff/.test(combined)) return 'economics';
    if (/hurricane|tornado|earthquake|weather|temperature|climate|noaa|storm|flood|heat|cold|snow/.test(combined)) return 'weather';
    if (/science|ai|space|nasa|research|discovery|technology|launch|satellite/.test(combined)) return 'science';
    return 'other';
  }

  /**
   * Format a probability as a percentage.
   */
  function formatPct(val) {
    return (val * 100).toFixed(1) + '%';
  }

  /**
   * Format a large number (volume, liquidity).
   */
  function formatVolume(val) {
    if (val >= 1_000_000) return '$' + (val / 1_000_000).toFixed(1) + 'M';
    if (val >= 1_000) return '$' + (val / 1_000).toFixed(1) + 'K';
    return '$' + val.toFixed(0);
  }

  /**
   * Format a number with commas.
   */
  function formatNumber(val) {
    return val.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }

  return {
    getActiveMarkets,
    getMarket,
    getOrderBook,
    getPriceHistory,
    parseOutcomePrices,
    getTokenId,
    categorizeMarket,
    formatPct,
    formatVolume,
    formatNumber,
    getCacheStats,
  };
})();
