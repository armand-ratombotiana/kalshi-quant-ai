# KALSHI OMEGA X — Constitutional Institutional Forecasting OS v15.0
## Project Vision & Technical Specification

This document defines the unified vision, architectural flow, multi-agent frameworks, analytical engines, and user interface specifications for **KALSHI OMEGA X (Constitutional Institutional Forecasting OS v15.0)**.

---

## 1. Project Vision

**KALSHI OMEGA X** is a next-generation decision-support operating system designed for quantitative research, probability modeling, and trade governance in prediction markets. By integrating live public API market data, OMEGA X replaces ad-hoc forecasting with a rigorous, formal pipeline guided by a set of **Constitutional Directives**. 

The system treats forecasting not as a simple exercise in prediction, but as a systematic workflow of evidence hierarchy audit, market microstructure analysis, model weighting, contrarian friction, risk constraint validation, and consensus decision governance.

### Core Constitutional Directives
1. **Truth Over Narrative**: Evidence-based analysis must always override media bias or popular sentiment.
2. **Calibration Over Confidence**: Point probabilities must be calibrated against evidence quality; overconfidence is treated as a systemic risk.
3. **Expected Value Over Prediction Frequency**: High-EV opportunities are prioritized; no trade is always considered a valid, optimal decision.
4. **Capital Preservation**: Risk constraints (maximum single exposure, category limits, drawdown boundaries) are non-negotiable and strictly enforced.
5. **Evidence Quality Priority**: Disconfirming evidence is actively sought and weighted; points are deducted for stale or unverified sources.
6. **Accountability**: Every forecast must generate a tamper-evident audit record to track historical calibration and calculate Brier scores.

---

## 2. System Architecture

The OMEGA X system is modeled as a unidirectional pipeline processing raw market inputs into verified trade execution parameters:

```mermaid
graph TB
    subgraph "Data Layer"
        A[Gamma API Data] --> B[API Service]
        B --> C[Cache Engine]
    end
    
    subgraph "Analysis Engines"
        C --> D[Contract Governance]
        D --> E[Event Decomposition]
        E --> F[Evidence Hierarchy]
        F --> G[Source Audit]
        G --> H[Information Decay]
    end
    
    subgraph "Agent Framework (11 Agents)"
        H --> I[Market Microstructure]
        H --> J[Macro Agent]
        H --> K[Political Agent]
        H --> L[Weather Agent]
        H --> M[Sports Agent]
        H --> N[News Agent]
        H --> O[Social Intelligence]
        H --> P[Contrarian Agent]
        H --> Q[Black Swan Agent]
    end
    
    subgraph "Forecast Pipeline"
        I & J & K & L & M & N & O & P & Q --> R[Bayesian Engine]
        R --> S[Multi-Model Engine]
        S --> T[Dynamic Model Weighting]
        T --> U[Regime Engine]
        U --> V[Probability Distribution]
    end
    
    subgraph "Decision Pipeline"
        V --> W[EV Engine]
        W --> X[Position Sizing]
        X --> Y[Portfolio Risk]
        Y --> Z[Investment Committee]
        Z --> AA[Final Decision]
    end
    
    subgraph "Governance"
        AA --> AB[Forecast Accountability]
        AB --> AC[Calibration DB]
        AC --> AD[Post-Mortem Engine]
    end
```

---

## 3. UI Shell & Module Specifications

The application is structured as a single-page interface with aMidnight Blue/Navy aesthetic, gold and amber accents, and Inter & JetBrains Mono typography. Navigation supports hash-based routing across 7 specific modules:

1. **Command Center (Dashboard)**: Core overview with live stats (markets analyzed, current opportunities, average confidence, active regime, and Kill Switch status), constitutional alerts, and system health status.
2. **Market Scanner**: Live dashboard populated with Gamma API data. Supports real-time sorting (by Edge, Confidence, Forecast Grade, 24h Volume, Liquidity, and Probability) and category filters (Politics, Economics, Crypto, Sports, Weather, Science, Entertainment).
3. **Deep Analysis**: Focuses on a single selected market contract to compute and render the full **29-section output report**. Includes an order book depth display, a position size calculator, and interactive price history charts.
4. **Portfolio**: Tracks simulated holdings, categorizes thematic exposure with a dynamic donut chart, and monitors risk parameters against hard limits.
5. **Calibration**: Logs historical forecasting performance. Computes real-time accuracy metrics (Brier score, log loss, calibration error, sharpness, discrimination) and renders the calibration curve across probability buckets.
6. **Governance**: Displays system definitions, tracks current model version parameters, identifies model weaknesses, and lists audit trails and post-mortem logs.
7. **Settings**: Configures portfolio assets, minimum tradeable boundaries, exposure limits, and committee thresholds. Saved inputs persist locally using `localStorage`.

---

## 4. The 11-Agent Framework Specification

Each agent is modeled as an independent module processing market features:

1. **Market Microstructure Agent**: Evaluates spreads, depth, volume trends, order book imbalances, wash-trading patterns, and whale activity to calculate a unified Market Quality Score.
2. **Macro Agent**: Adjusts probability models based on global economic stances (Fed policy, inflation, employment).
3. **Political Agent**: Analyzes polling metrics, incumbency advantages, and historical errors in political contracts.
4. **Weather Agent**: Incorporates meteorological consensus models.
5. **Sports Agent**: Models matchup forms, injuries, and sportsbook overlays.
6. **News Agent**: Monitors price and volume anomalies to identify breaking news events.
7. **Social Intelligence Agent**: Approximates social media narrative strength and flags sentiment-driven manipulation.
8. **Contrarian Agent**: Attacks assumptions and reduces forecast confidence via skepticism penalties.
9. **Black Swan Agent**: Simulates low-probability, high-impact tail risks to recommend position scaling.
10. **Portfolio Agent**: Evaluates correlation bounds and theme exposure constraints.
11. **Executive Committee Agent**: Simulates a 6-member vote (Research, Macro, Risk, Execution, Contrarian, Black Swan) requiring a configurable threshold (e.g., 4/6) to approve positions.

---

## 5. Specification of the 26 Engines

The platform runs a 26-step pipeline of distinct analytical algorithms:

1. **Contract Governance Engine**: Audits resolution details, rules clarity, ambiguity scores, and settlement authority boundaries.
2. **Event Decomposition Engine**: Separates drivers into Primary, Secondary, and Noise categories.
3. **Evidence Hierarchy Engine**: Categorizes evidence into four tiers (T1 Official down to T4 Social/Unverified).
4. **Source Reliability Audit**: Evaluates sources across reliability, recency, bias, and manipulation metrics.
5. **Information Decay Engine**: Subtracts weight multipliers as information aging occurs.
6. **Forecast Memory Engine**: Computes historical analogy relevance and tracks forecast drift.
7. **Causal Reasoning Engine**: Outlines causes, effects, feedback loops, and confounder signals.
8. **Bayesian Forecast Engine**: Establishes prior probability states and updates posteriors based on evidence weight.
9. **Multi-Model Engine**: Combines 9 mathematical and heuristic sub-models (Historical Analog, Market Implied, Economic, Event, News, Sentiment, ML, LLM Reasoning, and Ensemble Meta).
10. **Dynamic Model Weighting Engine**: Redistributes ensemble weights according to accuracy and model stability.
11. **Market Regime Engine**: Classifies regime cycles (e.g., Election Cycle, Crisis, High Volatility).
12. **Consensus Divergence Engine**: Measures divergence between model posteriors and market consensus.
13. **Reflexivity Engine**: Analyzes if market prices influence the real-world event resolution.
14. **Probability Distribution Engine**: Models percentiles (5th, 25th, 50th, 75th, 95th) and distribution skewness.
15. **Meta-Uncertainty Engine**: Calculates confidence penalties based on lack of signals or stale data.
16. **Confidence Calibration Engine**: Limits raw confidence based on the evidence quality floor.
17. **Risk Agent Engine**: Computes overall risk scores across volatility, liquidity, event, tail, and resolution risks.
18. **Arbitrage Engine**: Inspects cross-market mispricing and relative asset value.
19. **Edge Classification Engine**: Identifies specific trade edges (Information, Behavioral, Structural, etc.).
20. **Expected Value Engine**: Computes raw and risk-adjusted EV metrics.
21. **Position Sizing Engine**: Recommends size limits based on a conservative quarter-Kelly criterion.
22. **Portfolio Risk Engine**: Automatically checks position limits (5%), theme (20%), correlated (15%), tail (10%), and drawdown limits.
23. **Forecast Stability Engine**: Identifies drift anomalies in historical forecasts.
24. **No Trade Engine**: Evaluates 8 rejection rules to block trades (e.g., confidence < 70, evidence quality < 70).
25. **Forecast Kill Switch**: Deploys emergency flags during extreme price spikes or liquidity drops.
26. **Forecast Grade Engine**: Map evidence quality and confidence to grades (A+ to F), enforcing a minimum Grade-B limit.

---

## 6. The 29 Deep Analysis Output Sections

The final generated deep analysis report renders 29 sequential output cards:

1. **Executive Summary**: Highlights final trade decision cards, confidence levels, edge margins, and committee votes.
2. **Contract Governance Review**: Details settlement authority, ambiguity, and contract edge cases.
3. **Resolution Risk Analysis**: Audits resolution, model, and information risk alongside forecast drift.
4. **Event Decomposition**: Displays primary/secondary drivers and high-sensitivity variables.
5. **Evidence Quality Assessment**: Identifies evidence quality scores, information decay, and Tier 1–4 allocations.
6. **Source Audit**: Lists reliability, recency, bias, and manipulation metrics for each active source.
7. **Market Regime Analysis**: Displays the active regime and transition risk ratings.
8. **Consensus Analysis**: Highlights consensus probability, model estimate divergence, and reflexivity.
9. **Market Microstructure**: Details volume, spread, volatility, whale activity, and book imbalance.
10. **Forecast**: Renders Bayesian updates, multi-model outputs, price history charts, and model weightings.
11. **Probability Distribution**: Features percentile distributions (5th, 25th, Median, 75th, 95th) and skewness.
12. **Meta Uncertainty**: Scores overall meta uncertainty (Low, Medium, High, Extreme) and penalty distributions.
13. **Bull Case**: Outlines positive thesis arguments, book skews, and upward momentum signals.
14. **Bear Case**: Outlines negative thesis arguments, ask-skews, and downward momentum signals.
15. **Contrarian Analysis**: Renders contrarian challenges, skepticism factors, and counter-thesis statements.
16. **Black Swan Analysis**: Summarizes tail risks, tail probabilities, and safety recommendations.
17. **Causal Analysis**: Lists causes, effects, confounders, feedback loops, and spurious correlation warnings.
18. **Arbitrage Analysis**: Examines relative values and arbitrage scores.
19. **Edge Analysis**: Classifies edges (e.g., Information, Behavioral, Timing) with confidence percentages.
20. **Expected Value Analysis**: Displays expected value calculations in cents and tradeability statuses.
21. **Portfolio Impact**: Evaluates category correlation, category exposure, and portfolio constraint checks.
22. **Decision Scorecard**: Outputs scores for evidence quality, risk, calibration, and execution.
23. **Investment Committee Vote**: Visualizes votes (Approve/Reject) and rationales for the 6 members.
24. **Trade Decision**: Final decision banner and No Trade engine details.
25. **Position Sizing**: Displays Kelly results, risk multipliers, recommended size, and capital at risk.
26. **Execution Plan**: Specifies trade type, entry orders, sizing parameters, and stop-loss boundaries.
27. **Reassessment Triggers**: Identifies upside/downside triggers, immediate alerts, and Red Team reports.
28. **Uncertainty Register**: A ledger of Facts, Assumptions, Inferences, Speculations, and Unknowns.
29. **Forecast Accountability Record**: Generates tamper-evident IDs, timestamp, and model specs.

---

## 7. Design System & Style Guidelines

The interface styling is managed in [styles.css](file:///c:/Users/jratombo-adm/Desktop/kalshi/styles.css) under a premium dark institutional theme:

- **Color Palette**:
  - Backgrounds: Midnight deep navy (`#090d16` to `#0f172a`).
  - Accents: Gold/Amber (`#d4af37` / `#f59e0b`) representing the constitutional framework.
  - Signal indicators: Emerald green (`#10b981`) for approvals, rose/red (`#f43f5e`) for rejections.
- **Typography**: Inter for primary UI elements and labels; JetBrains Mono for data displays, percentiles, and Brier metrics.
- **Layout Panels**: Glassmorphism cards with subtle borders, hover-glow elements, and smooth transition animations for sidebar expanding panels.
