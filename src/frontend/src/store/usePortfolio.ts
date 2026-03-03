import { useCallback, useEffect, useState } from "react";
import { STOCKS } from "../data/mockStocks";

export type Holding = {
  ticker: string;
  name: string;
  shares: number;
  avgCost: number;
};

export type Order = {
  id: string;
  ticker: string;
  name: string;
  type: "BUY" | "SELL";
  shares: number;
  price: number;
  total: number;
  date: string;
};

const INITIAL_CASH = 50000;

const INITIAL_HOLDINGS: Holding[] = [
  { ticker: "AAPL", name: "Apple Inc.", shares: 10, avgCost: 180 },
  { ticker: "MSFT", name: "Microsoft Corp.", shares: 5, avgCost: 400 },
  { ticker: "NVDA", name: "NVIDIA Corp.", shares: 3, avgCost: 800 },
];

const INITIAL_WATCHLIST = ["GOOGL", "TSLA", "META"];

const INITIAL_ORDERS: Order[] = [
  {
    id: "order-1",
    ticker: "AAPL",
    name: "Apple Inc.",
    type: "BUY",
    shares: 10,
    price: 180.0,
    total: 1800.0,
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "order-2",
    ticker: "MSFT",
    name: "Microsoft Corp.",
    type: "BUY",
    shares: 5,
    price: 400.0,
    total: 2000.0,
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "order-3",
    ticker: "NVDA",
    name: "NVIDIA Corp.",
    type: "BUY",
    shares: 3,
    price: 800.0,
    total: 2400.0,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export type PortfolioStore = {
  cash: number;
  holdings: Holding[];
  orders: Order[];
  watchlist: string[];
  buy: (ticker: string, shares: number, price: number) => string | null;
  sell: (ticker: string, shares: number, price: number) => string | null;
  addToWatchlist: (ticker: string) => void;
  removeFromWatchlist: (ticker: string) => void;
  getHolding: (ticker: string) => Holding | undefined;
  getTotalValue: () => number;
  getPortfolioValue: () => number;
  getDayPnL: () => number;
  getTotalReturn: () => number;
  getTotalInvested: () => number;
};

let globalCash = loadFromStorage("portfolio_cash", INITIAL_CASH);
let globalHoldings = loadFromStorage("portfolio_holdings", INITIAL_HOLDINGS);
let globalOrders = loadFromStorage("portfolio_orders", INITIAL_ORDERS);
let globalWatchlist = loadFromStorage("portfolio_watchlist", INITIAL_WATCHLIST);

// Listeners for cross-component sync
type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notifyListeners() {
  for (const l of listeners) {
    l();
  }
}

export function usePortfolio(): PortfolioStore {
  const [, forceUpdate] = useState(0);

  // Register listener for updates
  useEffect(() => {
    const update = () => forceUpdate((n) => n + 1);
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);

  const buy = useCallback(
    (ticker: string, shares: number, price: number): string | null => {
      const total = shares * price;
      if (total > globalCash) return "Insufficient funds";
      if (shares <= 0) return "Invalid quantity";

      const stock = STOCKS.find((s) => s.ticker === ticker);
      if (!stock) return "Stock not found";

      globalCash -= total;

      const existingIdx = globalHoldings.findIndex((h) => h.ticker === ticker);
      if (existingIdx >= 0) {
        const existing = globalHoldings[existingIdx];
        const newShares = existing.shares + shares;
        const newAvgCost =
          (existing.shares * existing.avgCost + total) / newShares;
        globalHoldings = [
          ...globalHoldings.slice(0, existingIdx),
          {
            ...existing,
            shares: newShares,
            avgCost: Number.parseFloat(newAvgCost.toFixed(4)),
          },
          ...globalHoldings.slice(existingIdx + 1),
        ];
      } else {
        globalHoldings = [
          ...globalHoldings,
          { ticker, name: stock.name, shares, avgCost: price },
        ];
      }

      const order: Order = {
        id: `order-${Date.now()}`,
        ticker,
        name: stock.name,
        type: "BUY",
        shares,
        price,
        total,
        date: new Date().toISOString(),
      };
      globalOrders = [order, ...globalOrders];

      saveToStorage("portfolio_cash", globalCash);
      saveToStorage("portfolio_holdings", globalHoldings);
      saveToStorage("portfolio_orders", globalOrders);
      notifyListeners();
      return null;
    },
    [],
  );

  const sell = useCallback(
    (ticker: string, shares: number, price: number): string | null => {
      if (shares <= 0) return "Invalid quantity";
      const stock = STOCKS.find((s) => s.ticker === ticker);
      if (!stock) return "Stock not found";

      const existingIdx = globalHoldings.findIndex((h) => h.ticker === ticker);
      if (existingIdx < 0) return "No shares to sell";

      const existing = globalHoldings[existingIdx];
      if (shares > existing.shares) return "Insufficient shares";

      const total = shares * price;
      globalCash += total;

      if (shares === existing.shares) {
        globalHoldings = [
          ...globalHoldings.slice(0, existingIdx),
          ...globalHoldings.slice(existingIdx + 1),
        ];
      } else {
        globalHoldings = [
          ...globalHoldings.slice(0, existingIdx),
          { ...existing, shares: existing.shares - shares },
          ...globalHoldings.slice(existingIdx + 1),
        ];
      }

      const order: Order = {
        id: `order-${Date.now()}`,
        ticker,
        name: stock.name,
        type: "SELL",
        shares,
        price,
        total,
        date: new Date().toISOString(),
      };
      globalOrders = [order, ...globalOrders];

      saveToStorage("portfolio_cash", globalCash);
      saveToStorage("portfolio_holdings", globalHoldings);
      saveToStorage("portfolio_orders", globalOrders);
      notifyListeners();
      return null;
    },
    [],
  );

  const addToWatchlist = useCallback((ticker: string) => {
    if (!globalWatchlist.includes(ticker)) {
      globalWatchlist = [...globalWatchlist, ticker];
      saveToStorage("portfolio_watchlist", globalWatchlist);
      notifyListeners();
    }
  }, []);

  const removeFromWatchlist = useCallback((ticker: string) => {
    globalWatchlist = globalWatchlist.filter((t) => t !== ticker);
    saveToStorage("portfolio_watchlist", globalWatchlist);
    notifyListeners();
  }, []);

  const getHolding = useCallback((ticker: string): Holding | undefined => {
    return globalHoldings.find((h) => h.ticker === ticker);
  }, []);

  const getPortfolioValue = useCallback((): number => {
    return globalHoldings.reduce((sum, h) => {
      const stock = STOCKS.find((s) => s.ticker === h.ticker);
      return sum + (stock ? stock.price * h.shares : 0);
    }, 0);
  }, []);

  const getTotalValue = useCallback((): number => {
    return getPortfolioValue() + globalCash;
  }, [getPortfolioValue]);

  const getDayPnL = useCallback((): number => {
    return globalHoldings.reduce((sum, h) => {
      const stock = STOCKS.find((s) => s.ticker === h.ticker);
      return sum + (stock ? stock.change * h.shares : 0);
    }, 0);
  }, []);

  const getTotalInvested = useCallback((): number => {
    return globalHoldings.reduce((sum, h) => sum + h.shares * h.avgCost, 0);
  }, []);

  const getTotalReturn = useCallback((): number => {
    const invested = getTotalInvested();
    if (invested === 0) return 0;
    const currentValue = getPortfolioValue();
    return ((currentValue - invested) / invested) * 100;
  }, [getTotalInvested, getPortfolioValue]);

  return {
    cash: globalCash,
    holdings: globalHoldings,
    orders: globalOrders,
    watchlist: globalWatchlist,
    buy,
    sell,
    addToWatchlist,
    removeFromWatchlist,
    getHolding,
    getTotalValue,
    getPortfolioValue,
    getDayPnL,
    getTotalReturn,
    getTotalInvested,
  };
}
