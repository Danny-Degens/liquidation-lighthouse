const positions = [
  {
    id: "eth-aave-long",
    chain: "Ethereum",
    protocol: "Aave",
    pair: "ETH / stETH",
    side: "Long",
    leverage: "8.2x",
    oi: "$184M",
    liqDistance: "4.3%",
    pressure: 92,
    funding: "+0.041%",
    crowding: "Crowded longs keep leaning on looped collateral.",
    trigger: "A fast ETH wick under the stETH basis pocket forces loop deleveraging.",
    blurb:
      "Ethereum is carrying the cleanest cascade setup on the board. The same looping trade is packed into a narrow liquidation band, so a small downside shove can turn a funding squeeze into forced selling almost instantly.",
    dominoes: [
      "ETH drifts into the lower collateral shelf and weak hands start topping up.",
      "The stETH basis widens, shrinking usable collateral faster than traders expect.",
      "Aave keepers sweep the first wave, pushing spot lower and dragging perp sentiment with it."
    ]
  },
  {
    id: "sol-drift-long",
    chain: "Solana",
    protocol: "Drift",
    pair: "SOL / USDC",
    side: "Long",
    leverage: "12.4x",
    oi: "$97M",
    liqDistance: "3.1%",
    pressure: 88,
    funding: "+0.058%",
    crowding: "Perp longs are chasing momentum into a thin weekend book.",
    trigger: "One sharp pullback during low liquidity hours knocks over overlevered breakout longs.",
    blurb:
      "Solana is the fastest tape here, which makes the unwind nastier. The book is crowded with breakout longs and the liquidation ladder is short enough that a single failed push can flip the whole move into a liquidation sprint.",
    dominoes: [
      "Momentum buyers stop defending the round-number breakout.",
      "Liquidation bots hit into shallow bids and enlarge the candle body.",
      "The perp basis collapses and copy-traders cut manually into the forced flow."
    ]
  },
  {
    id: "btc-hlx-short",
    chain: "Hyperliquid",
    protocol: "Hyperliquid",
    pair: "BTC / USD",
    side: "Short",
    leverage: "15.1x",
    oi: "$126M",
    liqDistance: "2.8%",
    pressure: 84,
    funding: "-0.031%",
    crowding: "Late shorts keep stacking above the same reclaim zone.",
    trigger: "A squeeze through local highs forces market-buy coverage into thin offers.",
    blurb:
      "Hyperliquid is carrying a classic short squeeze shelf. If BTC reclaims the local highs, the clustered short exposure can buy back into itself and turn a routine breakout into a vertical move.",
    dominoes: [
      "BTC tags the overhead range where late shorts anchored risk.",
      "Fast liquidations remove nearby offers and lift mark price higher.",
      "Breakout traders pile in after the squeeze starts, extending the move beyond the first trigger."
    ]
  },
  {
    id: "arb-gmx-long",
    chain: "Arbitrum",
    protocol: "GMX",
    pair: "ARB / USDC",
    side: "Long",
    leverage: "10.8x",
    oi: "$61M",
    liqDistance: "5.2%",
    pressure: 76,
    funding: "+0.036%",
    crowding: "Dip buyers are stacked around a single support shelf.",
    trigger: "A break below support trips the usual bounce trade and empties nearby bids.",
    blurb:
      "Arbitrum looks less violent than Ethereum or Solana, but the setup is still fragile. The long crowd is using the same bounce level, so once that shelf cracks the unwind should travel quickly through a familiar path.",
    dominoes: [
      "Spot loses the support shelf that most dip buyers defended.",
      "Longs get clipped in sequence as the market walks down the same range.",
      "Liquidity providers fade risk, letting the sell path stay slippery for longer."
    ]
  },
  {
    id: "bnb-venus-long",
    chain: "BNB Chain",
    protocol: "Venus",
    pair: "BNB / FDUSD",
    side: "Long",
    leverage: "7.6x",
    oi: "$72M",
    liqDistance: "6.4%",
    pressure: 67,
    funding: "+0.019%",
    crowding: "Carry traders are leaning into a slower but thick leverage shelf.",
    trigger: "BNB breaks trend support and collateral confidence drops across looped vaults.",
    blurb:
      "BNB Chain is a slower-burn candidate. The liquidation band is wider, but the notional is dense enough that a trend break could still spill across lending loops and perp hedges in waves.",
    dominoes: [
      "Trend support gives way and hedged carry stops looking stable.",
      "Vault managers unwind looped positions to protect collateral ratios.",
      "Perp hedges close into falling spot, reinforcing the slide."
    ]
  },
  {
    id: "base-morpho-long",
    chain: "Base",
    protocol: "Morpho",
    pair: "cbBTC / ETH",
    side: "Long",
    leverage: "6.9x",
    oi: "$54M",
    liqDistance: "5.8%",
    pressure: 71,
    funding: "+0.022%",
    crowding: "Cross-margin borrowers are leaning on correlated collateral.",
    trigger: "A correlated drop in ETH and BTC pinches both sides of the collateral stack.",
    blurb:
      "Base is more correlation-sensitive than reflexive. If ETH and BTC both lean lower together, the cbBTC collateral crowd could lose room all at once and create a slower, cleaner unwind.",
    dominoes: [
      "The correlated pair move reduces cushion across the same borrowers.",
      "Risk dashboards flash yellow and manual deleveraging begins.",
      "That selling opens room for liquidators to clean the remaining stressed accounts."
    ]
  }
];

const state = {
  chain: "All",
  selectedId: positions.reduce((top, current) => (current.pressure > top.pressure ? current : top)).id
};

const elements = {
  clock: document.querySelector("#clock"),
  summaryMetrics: document.querySelector("#summary-metrics"),
  chainFilters: document.querySelector("#chain-filters"),
  heatLanes: document.querySelector("#heat-lanes"),
  mapCount: document.querySelector("#map-count"),
  positionsGrid: document.querySelector("#positions-grid"),
  positionsCount: document.querySelector("#positions-count"),
  selectedRisk: document.querySelector("#selected-risk"),
  selectedTitle: document.querySelector("#selected-title"),
  selectedLede: document.querySelector("#selected-lede"),
  selectedFacts: document.querySelector("#selected-facts"),
  dominoList: document.querySelector("#domino-list"),
  positionTemplate: document.querySelector("#position-template")
};

function getFilteredPositions() {
  if (state.chain === "All") {
    return positions;
  }
  return positions.filter((position) => position.chain === state.chain);
}

function ensureSelection(filtered) {
  if (!filtered.some((position) => position.id === state.selectedId)) {
    state.selectedId = filtered[0]?.id ?? positions[0].id;
  }
}

function createMetric(label, value) {
  return `
    <div class="signal">
      <span class="signal-label">${label}</span>
      <span class="signal-value">${value}</span>
    </div>
  `;
}

function renderSummary(filtered) {
  const highestPressure = Math.max(...filtered.map((position) => position.pressure));
  const closestLiq = filtered.reduce((closest, position) => {
    return parseFloat(position.liqDistance) < parseFloat(closest.liqDistance) ? position : closest;
  }, filtered[0]);
  const totalOi = filtered.reduce((sum, position) => sum + Number(position.oi.replace(/[$M]/g, "")), 0);

  elements.summaryMetrics.innerHTML = [
    createMetric("Crowded shelves", String(filtered.length).padStart(2, "0")),
    createMetric("Peak pressure", `${highestPressure}/100`),
    createMetric("Open interest at risk", `$${totalOi.toFixed(0)}M`),
    createMetric("Closest liquidation", closestLiq.liqDistance)
  ].join("");
}

function renderFilters() {
  const chains = ["All", ...new Set(positions.map((position) => position.chain))];
  elements.chainFilters.innerHTML = "";

  chains.forEach((chain) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chip${chain === state.chain ? " active" : ""}`;
    button.textContent = chain;
    button.addEventListener("click", () => {
      state.chain = chain;
      render();
    });
    elements.chainFilters.appendChild(button);
  });
}

function renderHeatLanes(filtered) {
  elements.mapCount.textContent = `${filtered.length} lanes watched`;
  elements.heatLanes.innerHTML = filtered
    .sort((a, b) => b.pressure - a.pressure)
    .map((position) => {
      return `
        <div class="lane">
          <div class="lane-header">
            <div>
              <div class="lane-label">${position.chain} · ${position.protocol}</div>
              <div class="lane-meta">${position.pair} · ${position.side} bias</div>
            </div>
            <strong>${position.pressure}/100</strong>
          </div>
          <div class="lane-track">
            <div class="lane-fill" style="width: ${position.pressure}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderPositions(filtered) {
  elements.positionsCount.textContent = `${filtered.length} setups in view`;
  elements.positionsGrid.innerHTML = "";

  filtered
    .sort((a, b) => b.pressure - a.pressure)
    .forEach((position) => {
      const fragment = elements.positionTemplate.content.cloneNode(true);
      const button = fragment.querySelector(".position-tile");
      button.classList.toggle("active", position.id === state.selectedId);
      button.addEventListener("click", () => {
        state.selectedId = position.id;
        render();
      });

      fragment.querySelector(".tile-chain").textContent = `${position.chain} · ${position.protocol}`;
      fragment.querySelector(".tile-risk").textContent = `${position.pressure}/100 pressure`;
      fragment.querySelector(".tile-title").textContent = position.pair;
      fragment.querySelector(".tile-copy").textContent = position.crowding;

      const metrics = [
        `Lev ${position.leverage}`,
        `OI ${position.oi}`,
        `Liq ${position.liqDistance}`,
        `Funding ${position.funding}`
      ];

      const metricsContainer = fragment.querySelector(".tile-metrics");
      metrics.forEach((metric) => {
        const pill = document.createElement("span");
        pill.className = "metric-pill";
        pill.textContent = metric;
        metricsContainer.appendChild(pill);
      });

      elements.positionsGrid.appendChild(fragment);
    });
}

function renderNarrative(filtered) {
  const selected = filtered.find((position) => position.id === state.selectedId) ?? filtered[0];
  const riskLabel = selected.pressure >= 85 ? "High cascade risk" : selected.pressure >= 72 ? "Elevated cascade risk" : "Moderate cascade risk";

  elements.selectedRisk.textContent = riskLabel;
  elements.selectedTitle.textContent = `${selected.chain} · ${selected.pair}`;
  elements.selectedLede.textContent = selected.blurb;
  elements.selectedFacts.innerHTML = [
    ["Protocol", selected.protocol],
    ["Bias", `${selected.side} ${selected.leverage}`],
    ["Liquidation shelf", selected.liqDistance],
    ["Stress trigger", selected.trigger]
  ]
    .map(
      ([label, value]) => `
        <div class="fact">
          <span class="fact-label">${label}</span>
          <span class="fact-value">${value}</span>
        </div>
      `
    )
    .join("");

  elements.dominoList.innerHTML = selected.dominoes.map((item) => `<li>${item}</li>`).join("");
}

function renderClock() {
  const now = new Date();
  elements.clock.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function wireHeroActions() {
  document.querySelectorAll("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(button.getAttribute("data-jump"));
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function render() {
  const filtered = getFilteredPositions();
  ensureSelection(filtered);
  renderFilters();
  renderSummary(filtered);
  renderHeatLanes(filtered);
  renderPositions(filtered);
  renderNarrative(filtered);
}

wireHeroActions();
render();
renderClock();
setInterval(renderClock, 1000);
