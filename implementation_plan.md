# KALSHI OMEGA X — Constitutional Institutional Forecasting OS v15.0

Build a next-generation institutional forecasting platform that implements the full KALSHI OMEGA X constitutional framework. This system upgrades the existing Polymarket Quant AI into a far more comprehensive, multi-engine forecasting operating system.

## Architecture Overview

```mermaid
graph TB
    subgraph "Data Layer"
        A[Kalshi API] --> B[API Service]
        C[Polymarket API] --> B
        B --> D[Cache Engine]
    end
    
    subgraph "Analysis Engines"
        D --> E[Contract Governance]
        E --> F[Event Decomposition]
        F --> G[Evidence Hierarchy]
        G --> H[Source Audit]
        H --> I[Information Decay]
    end
    
    subgraph "Agent Framework (11 Agents)"
        I --> J[Market Microstructure]
        I --> K[Macro Agent]
        I --> L[Political Agent]
        I --> M[Weather Agent]
        I --> N[Sports Agent]
        I --> O[News Agent]
        I --> P[Social Intelligence]
        I --> Q[Contrarian Agent]
        I --> R[Black Swan Agent]
    end
    
    subgraph "Forecast Pipeline"
        J & K & L & M & N & O & P & Q & R --> S[Bayesian Engine]
        S --> T[Multi-Model Engine]
        T --> U[Dynamic Model Weighting]
        U --> V[Regime Engine]
        V --> W[Probability Distribution]
    end
    
    subgraph "Decision Pipeline"
        W --> X[EV Engine]
        X --> Y[Position Sizing]
        Y --> Z[Portfolio Risk]
        Z --> AA[Investment Committee]
        AA --> AB[Final Decision]
    end
    
    subgraph "Governance"
        AB --> AC[Forecast Accountability]
        AC --> AD[Calibration DB]
        AD --> AE[Post-Mortem Engine]
    end
```

## Proposed Changes

### Overview

The system will be built as a **static HTML/CSS/JS application** (no framework) with a premium dark-mode institutional dashboard aesthetic. It will use the Polymarket Gamma API for live market data (since Kalshi's API requires authentication), and implement all 26 engines, 11 agents, and 29 output sections from the constitutional specification.

---

### Design System — [NEW] `styles.css`

#### [NEW] [styles.css](file:///c:/Users/jratombo-adm/Desktop/kalshi/styles.css)

Complete redesigned design system with:
- **Color palette**: Deep navy/midnight theme with gold/amber primary accents (distinguishing from the cyan-themed Polymarket version)
- **Typography**: Inter + JetBrains Mono for data, with premium hierarchy
- **Components**: Cards, panels, tables, agent avatars, probability bars, regime indicators, gauge charts, vote panels, kill-switch alerts
- **Animations**: Subtle pulse effects for live data, smooth transitions for panel expansions, glow effects for critical alerts
- **Layout**: Wider sidebar with collapsible engine sections, main content with tabbed sub-views
- **New UI elements**: 
  - Investment Committee voting panel with 6-member visual vote display
  - Probability distribution visualization (5th/25th/50th/75th/95th percentiles)
  - Forecast grade badges (A+ through F)
  - Regime classification indicator with color-coded states
  - Kill Switch alert banner
  - Evidence hierarchy tier visualization
  - Calibration gauges
  - Meta-uncertainty level indicators

---

### Application Shell — [NEW] `index.html`

#### [NEW] [index.html](file:///c:/Users/jratombo-adm/Desktop/kalshi/index.html)

Single-page application with 7 views:

1. **Command Center** (Dashboard) — Overview with live stats, regime indicator, active alerts, top opportunities
2. **Market Scanner** — Enhanced scanner with evidence quality scores, forecast grades, committee votes
3. **Deep Analysis** — Full 29-section OMEGA X output for a selected market/contract
4. **Portfolio** — Position tracking, risk constraints, exposure analysis, drawdown monitoring
5. **Calibration** — Historical accuracy tracking, Brier scores, calibration curves
6. **Governance** — Model version tracking, forecast accountability records, post-mortem log
7. **Settings** — All constitutional parameters configurable

---

### JavaScript Modules

#### [NEW] [js/api.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/api.js)

Enhanced API layer:
- Polymarket Gamma API integration (reused from previous project)
- Caching with configurable TTL
- Rate limiting (5 concurrent requests)
- Market categorization for Kalshi-relevant categories (politics, economics, weather, sports, entertainment, science, crypto)
- Market data normalization

---

#### [NEW] [js/engines.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/engines.js)

Implements all constitutional engines:
- **Contract Governance Engine**: Contract wording analysis, resolution criteria, settlement confidence, ambiguity scoring
- **Event Decomposition Engine**: Primary/secondary/noise driver decomposition with weights and sensitivities
- **Evidence Hierarchy Engine**: Tier 1-4 classification with weight allocation
- **Source Reliability Audit**: Composite source scoring (1-10 scale)
- **Information Decay Engine**: Fresh/Relevant/Aging/Stale/Obsolete classification with weight multipliers
- **Forecast Memory Engine**: Historical analog tracking, memory reliability scoring
- **Causal Reasoning Engine**: Cause/effect identification, confounder detection, causal confidence scoring

---

#### [NEW] [js/agents.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/agents.js)

Full 11-agent framework (expanded from 6):
- **Market Microstructure Agent**: Liquidity, depth, spread, volume, momentum, volatility, order book imbalance, whale activity, spoofing/wash trading risk
- **Macro Agent**: Fed policy analysis, inflation signals, GDP, employment, treasury/currency indicators
- **Weather Agent**: Weather probability modeling for weather-related contracts
- **Political Agent**: Political probability modeling with polling, incumbency, historical patterns
- **Sports Agent**: Sports probability modeling with form, matchup, injury, venue factors
- **News Agent**: Event impact assessment with recency weighting
- **Social Intelligence Agent**: Sentiment analysis, narrative tracking, manipulation detection
- **Contrarian Agent**: Systematic thesis attack, counter-thesis generation
- **Black Swan Agent**: Low-probability high-impact scenario identification, tail risk analysis
- **Portfolio Agent**: Correlation, exposure, allocation with full constraint checking
- **Executive Committee**: 6-member vote (Research, Macro, Risk, Execution, Contrarian, Black Swan) with 4/6 approval threshold

---

#### [NEW] [js/forecast.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/forecast.js)

Complete forecast pipeline:
- **Bayesian Engine**: Prior construction, likelihood estimation, posterior calculation, stress testing
- **Multi-Model Engine**: 9 models (Historical Analog, Market Implied, Economic, Event, News, Sentiment, ML, LLM Reasoning, Ensemble)
- **Dynamic Model Weighting**: Weight assignment based on accuracy, regime performance, stability
- **Market Regime Engine**: Classify Risk-On/Off, Inflationary/Deflationary, Election Cycle, Crisis, Event-Driven, Volatility states
- **Consensus Divergence Engine**: Compare across prediction markets, polls, expert surveys
- **Reflexivity Engine**: Detect market self-fulfilling/defeating prophecy dynamics
- **Probability Distribution Engine**: Generate full distribution (5th/25th/50th/75th/95th percentiles)
- **Meta-Uncertainty Engine**: Assess and penalize forecast uncertainty
- **Confidence Calibration Engine**: Map scores to reliability categories, enforce evidence quality ceiling

---

#### [NEW] [js/risk.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/risk.js)

Risk and decision engines:
- **Arbitrage Engine**: Cross-market comparison, mispricing detection, relative value scoring
- **Edge Classification Engine**: Identify information/behavioral/liquidity/timing/structural/model edges
- **Expected Value Engine**: Full EV calculation with risk adjustment
- **Position Sizing Engine**: Kelly-criterion-inspired sizing with multiple risk inputs
- **Portfolio Risk Engine**: Position limits (5%), theme (20%), correlated (15%), tail (10%), daily drawdown (2%), monthly drawdown (8%)
- **Forecast Stability Engine**: 24h/7d/30d drift monitoring with auto-review triggers
- **No Trade Engine**: Automatic rejection logic for 8 rejection criteria
- **Forecast Kill Switch**: Breaking news, data revision, market halt detection

---

#### [NEW] [js/governance.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/governance.js)

Governance and accountability:
- **Investment Committee**: 6-member vote simulation with configurable approval threshold
- **Forecast Grade Engine**: Evidence quality → grade mapping (A+ through F), grade-B minimum for trades
- **Decision Quality Engine**: Multi-factor quality scoring (0-100)
- **Forecast Accountability Engine**: Full audit trail with IDs, timestamps, model versions
- **Calibration Database**: Track hit rates, Brier scores, log loss by probability bucket
- **Post-Mortem Engine**: Outcome analysis, error measurement, lesson extraction
- **Model Governance**: Version tracking, assumption logging, weakness documentation

---

#### [NEW] [js/charts.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/charts.js)

Chart rendering using TradingView Lightweight Charts:
- Price history candlestick/area charts
- Probability distribution visualization (fan chart)
- Calibration curve (predicted vs actual)
- Portfolio exposure donut chart (canvas)
- Regime timeline visualization
- Model weight comparison bars

---

#### [NEW] [js/scanner.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/scanner.js)

Enhanced market scanner:
- Live market loading with pagination
- Category filtering (All, Politics, Crypto, Sports, Entertainment, Economics, Science, Weather)
- Sorting by edge, confidence, volume, liquidity, forecast grade
- Quick analysis with forecast grade badges
- Investment committee quick-vote indicators
- Auto-refresh with configurable interval

---

#### [NEW] [js/analysis.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/analysis.js)

Full deep analysis view implementing all 29 output sections:
1. Executive Summary
2. Contract Governance Review
3. Resolution Risk Analysis
4. Event Decomposition
5. Evidence Quality Assessment
6. Source Audit
7. Market Regime Analysis
8. Consensus Analysis
9. Market Microstructure
10. Forecast (with multi-model breakdown)
11. Probability Distribution
12. Meta Uncertainty
13. Bull Case
14. Bear Case
15. Contrarian Analysis
16. Black Swan Analysis
17. Causal Analysis
18. Arbitrage Analysis
19. Edge Analysis
20. Expected Value Analysis
21. Portfolio Impact
22. Decision Scorecard
23. Investment Committee Vote
24. Trade Decision
25. Position Sizing
26. Execution Plan
27. Reassessment Triggers
28. Uncertainty Register
29. Forecast Accountability Record

---

#### [NEW] [js/portfolio.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/portfolio.js)

Enhanced portfolio with:
- Full risk constraint monitoring (all 6 limits from constitution)
- Drawdown tracking
- Position management
- Exposure analysis with canvas-drawn donut

---

#### [NEW] [js/calibration.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/calibration.js)

Calibration tracking view:
- Probability bucket tracking (50-60%, 60-70%, 70-80%, 80-90%, 90-100%)
- Brier score calculation
- Log loss tracking
- Calibration curve visualization
- Sharpness and discrimination metrics

---

#### [NEW] [js/app.js](file:///c:/Users/jratombo-adm/Desktop/kalshi/js/app.js)

Application orchestrator:
- Hash-based routing for 7 views
- Settings management with localStorage persistence
- Boot sequence with loading animation
- Toast notification system
- Global state management
- Panel toggle system

---

## User Review Required

> [!IMPORTANT]
> **Data Source**: The system will use the **Polymarket Gamma API** (public, no auth required) for live market data. Kalshi's official API requires API keys and authentication. Should I:
> - Use Polymarket data only (as in the previous build)?
> - Add Kalshi API support with a settings field for API key entry?
> - Use both simultaneously for cross-market arbitrage analysis?

> [!IMPORTANT]
> **Scope**: The constitutional spec defines ~26 engines, ~11 agents, and 29 output sections. The full implementation is substantial (~15,000+ lines). Should I:
> - Build the **complete system** in one pass (recommended — it will take a while but produces the full vision)?
> - Build a **phased MVP** starting with the core engines, then adding governance/calibration in a follow-up?

## Verification Plan

### Manual Verification
- Serve the application locally with `npx http-server`
- Navigate all 7 views to confirm rendering
- Click through a market analysis to verify all 29 output sections render
- Verify Investment Committee vote panel displays correctly
- Test filter/sort/search in Market Scanner
- Test portfolio position add/remove
- Verify settings persistence across page refresh
- Screenshot the final UI for walkthrough artifact

### Automated Tests
- Browser console: no errors on load
- API calls: successful market data fetch
- All navigation routes resolve
