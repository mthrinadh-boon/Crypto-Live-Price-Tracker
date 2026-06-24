const API_URL = "https://api.coingecko.com/api/v3/coins/markets";
const DEFAULT_IDS = ["bitcoin", "ethereum", "tether", "binancecoin", "ripple"];
const CURRENCY = "usd";

const marketGrid = document.getElementById("marketGrid");
const refreshIntervalElement = document.getElementById("refreshInterval");
const refreshNowButton = document.getElementById("refreshNow");
const lastUpdated = document.getElementById("lastUpdated");
const errorMessage = document.getElementById("errorMessage");

let pollTimer = null;
let currentInterval = Number(refreshIntervalElement.value);

async function fetchCryptoPrices(ids) {
  const params = new URLSearchParams({
    vs_currency: CURRENCY,
    ids: ids.join(","),
    order: "market_cap_desc",
    per_page: ids.length.toString(),
    page: "1",
    sparkline: "false",
    price_change_percentage: "24h"
  });

  const response = await fetch(`${API_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`CoinGecko request failed (${response.status})`);
  }

  return await response.json();
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 2
  }).format(value);
}

function formatChange(value) {
  const formatted = `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
  const className = value >= 0 ? "positive" : "negative";
  return `<span class="price-change ${className}">${formatted}</span>`;
}

function renderCards(coins) {
  marketGrid.innerHTML = coins
    .map((coin) => {
      const price = formatCurrency(coin.current_price);
      const change = coin.price_change_percentage_24h ?? 0;
      return `
      <article class="card">
        <div class="card-header">
          <div>
            <p class="coin-name">${coin.name}</p>
            <p class="coin-symbol">${coin.symbol}</p>
          </div>
          <img src="${coin.image}" alt="${coin.name} logo" width="40" height="40" />
        </div>
        <p class="price">${price}</p>
        <p>${formatChange(change)}</p>
      </article>
    `;
    })
    .join("");
}

function updateStatus(message) {
  lastUpdated.textContent = message;
}

function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = "";
}

async function refreshPrices() {
  try {
    clearError();
    updateStatus("Loading prices...");
    const coins = await fetchCryptoPrices(DEFAULT_IDS);
    renderCards(coins);
    updateStatus(`Last updated: ${new Date().toLocaleTimeString()}`);
  } catch (error) {
    showError(error.message);
    updateStatus("Failed to update prices.");
  }
}

function startPolling(interval) {
  if (pollTimer) {
    clearInterval(pollTimer);
  }
  pollTimer = setInterval(refreshPrices, interval);
}

refreshNowButton.addEventListener("click", () => {
  refreshPrices();
});

refreshIntervalElement.addEventListener("change", (event) => {
  const selectedValue = Number(event.target.value);
  if (!Number.isNaN(selectedValue) && selectedValue > 0) {
    currentInterval = selectedValue;
    startPolling(currentInterval);
  }
});

window.addEventListener("load", () => {
  refreshPrices();
  startPolling(currentInterval);
});
