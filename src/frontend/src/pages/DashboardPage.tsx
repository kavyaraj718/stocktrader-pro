import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { PriceChart } from "../components/PriceChart";
import { StockBadge } from "../components/StockBadge";
import { generatePriceHistory } from "../data/chartData";
import { STOCKS } from "../data/mockStocks";
import { usePortfolio } from "../store/usePortfolio";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  delay,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: "up" | "down" | "neutral";
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay ?? 0, duration: 0.4 }}
    >
      <Card className="bg-card border-border hover:border-border/80 transition-colors">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2">
                {title}
              </p>
              <p className="font-display font-bold text-2xl text-foreground price-display truncate">
                {value}
              </p>
              {subtitle && (
                <p
                  className={`text-xs mt-1 font-mono ${
                    trend === "up"
                      ? "text-profit"
                      : trend === "down"
                        ? "text-loss"
                        : "text-muted-foreground"
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ml-3 ${
                trend === "up"
                  ? "bg-profit-subtle"
                  : trend === "down"
                    ? "bg-loss-subtle"
                    : "bg-muted"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  trend === "up"
                    ? "text-profit"
                    : trend === "down"
                      ? "text-loss"
                      : "text-muted-foreground"
                }`}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const portfolio = usePortfolio();

  const totalValue = portfolio.getTotalValue();
  const portfolioValue = portfolio.getPortfolioValue();
  const dayPnL = portfolio.getDayPnL();
  const totalReturn = portfolio.getTotalReturn();
  const cash = portfolio.cash;

  const topMovers = useMemo(
    () =>
      [...STOCKS]
        .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
        .slice(0, 4),
    [],
  );

  const portfolioChartData = useMemo(() => {
    return generatePriceHistory(totalValue > 0 ? totalValue : 50000, 30);
  }, [totalValue]);

  const topHoldings = useMemo(() => {
    return portfolio.holdings
      .map((h) => {
        const stock = STOCKS.find((s) => s.ticker === h.ticker);
        if (!stock) return null;
        const currentValue = stock.price * h.shares;
        const costBasis = h.avgCost * h.shares;
        const pnl = currentValue - costBasis;
        const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        return { ...h, stock, currentValue, pnl, pnlPct };
      })
      .filter(Boolean)
      .slice(0, 3);
  }, [portfolio.holdings]);

  return (
    <div
      data-ocid="dashboard.section"
      className="p-6 space-y-6 max-w-7xl mx-auto"
    >
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Portfolio Value"
          value={`$${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`Holdings: $${portfolioValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
          trend="neutral"
          delay={0}
        />
        <StatCard
          title="Day's P&L"
          value={`${dayPnL >= 0 ? "+" : ""}$${Math.abs(dayPnL).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={dayPnL >= 0 ? "Profitable day" : "Down today"}
          icon={dayPnL >= 0 ? TrendingUp : TrendingDown}
          trend={dayPnL >= 0 ? "up" : "down"}
          delay={0.1}
        />
        <StatCard
          title="Cash Available"
          value={`$${cash.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle="Buying power"
          icon={Wallet}
          trend="neutral"
          delay={0.2}
        />
        <StatCard
          title="Total Return"
          value={`${totalReturn >= 0 ? "+" : ""}${totalReturn.toFixed(2)}%`}
          subtitle="Since inception"
          icon={Activity}
          trend={totalReturn >= 0 ? "up" : "down"}
          delay={0.3}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Portfolio Chart */}
        <motion.div
          className="xl:col-span-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className="bg-card border-border">
            <CardHeader className="pb-2 pt-5 px-5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground/80">
                  Portfolio Performance
                </CardTitle>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono border-border/60"
                >
                  30D
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-3 pb-4">
              <div data-ocid="dashboard.chart_point">
                <PriceChart
                  basePrice={totalValue}
                  days={30}
                  data={portfolioChartData}
                  height={220}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Market Movers */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className="bg-card border-border h-full">
            <CardHeader className="pb-3 pt-5 px-5">
              <CardTitle className="text-sm font-semibold text-foreground/80">
                Market Movers
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {topMovers.map((stock, idx) => (
                <button
                  type="button"
                  key={stock.ticker}
                  data-ocid={`market.item.${idx + 1}`}
                  onClick={() =>
                    navigate({
                      to: "/stock/$ticker",
                      params: { ticker: stock.ticker },
                    })
                  }
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50 cursor-pointer hover:border-primary/30 hover:bg-accent/20 transition-all duration-150 text-left"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-sm text-foreground">
                      {stock.ticker}
                    </p>
                    <p className="text-xs text-muted-foreground truncate max-w-[100px]">
                      {stock.name.split(" ")[0]}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <p className="font-mono text-sm font-semibold text-foreground">
                      ${stock.price.toFixed(2)}
                    </p>
                    <StockBadge
                      change={stock.change}
                      changePct={stock.changePct}
                      showIcon={false}
                      size="sm"
                    />
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Holdings */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <Card className="bg-card border-border">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-sm font-semibold text-foreground/80">
              Top Holdings
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table data-ocid="portfolio.table">
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-xs text-muted-foreground px-5">
                    Ticker
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground">
                    Shares
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground text-right">
                    Current Value
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground text-right pr-5">
                    P&L
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topHoldings.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground py-8 text-sm"
                    >
                      No holdings yet. Visit Market to start trading.
                    </TableCell>
                  </TableRow>
                ) : (
                  topHoldings.map((h) => {
                    if (!h) return null;
                    return (
                      <TableRow
                        key={h.ticker}
                        className="border-border/30 hover:bg-accent/20 cursor-pointer transition-colors"
                        onClick={() =>
                          navigate({
                            to: "/stock/$ticker",
                            params: { ticker: h.ticker },
                          })
                        }
                      >
                        <TableCell className="px-5 py-3">
                          <div>
                            <p className="font-mono font-bold text-sm text-foreground">
                              {h.ticker}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {h.name}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm text-foreground">
                            {h.shares}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono text-sm text-foreground">
                            $
                            {h.currentValue.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                            })}
                          </span>
                        </TableCell>
                        <TableCell className="text-right pr-5">
                          <span
                            className={`font-mono text-sm font-medium ${h.pnl >= 0 ? "text-profit" : "text-loss"}`}
                          >
                            {h.pnl >= 0 ? "+" : ""}${Math.abs(h.pnl).toFixed(2)}
                            <span className="text-xs ml-1 opacity-70">
                              ({h.pnlPct >= 0 ? "+" : ""}
                              {h.pnlPct.toFixed(2)}%)
                            </span>
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
