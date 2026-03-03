# StockTrader Pro

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- User authentication (login/register via Internet Identity)
- Dashboard with market overview (simulated real-time stock data)
- Stock search and detail pages with interactive price charts
- Portfolio management: view holdings, total value, P&L
- Buy/Sell order execution with order history
- Watchlist for tracking favorite stocks
- Interactive candlestick/line charts for stock trends

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- User profile storage (linked to authenticated principal)
- Portfolio data model: holdings (ticker, shares, avg cost)
- Order model: buy/sell orders with timestamp, price, shares
- Watchlist model: list of tracked tickers per user
- Core functions:
  - getUserPortfolio / updatePortfolio
  - placeOrder (buy/sell) / getOrderHistory
  - addToWatchlist / removeFromWatchlist / getWatchlist
  - getStockQuote (simulated price data with mock volatility)
  - getMarketOverview (list of popular stocks with mock prices)

### Frontend (React + TypeScript)
- App shell with sidebar navigation
- Pages:
  - Dashboard: market movers, portfolio summary, mini charts
  - Market: searchable stock list with live-updating prices
  - Stock Detail: full chart (line/candlestick toggle), stats, buy/sell panel
  - Portfolio: holdings table, total value, P&L per stock
  - Orders: order history table
  - Watchlist: tracked stocks grid
- Interactive charts using recharts
- Buy/Sell modal with order form (shares quantity, order type)
- Authentication guard (redirect to login if not authenticated)
