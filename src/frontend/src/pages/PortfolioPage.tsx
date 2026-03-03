import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { motion } from "motion/react";
import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";
import { STOCKS } from "../data/mockStocks";
import { usePortfolio } from "../store/usePortfolio";

const PIE_COLORS = [
  "oklch(0.70 0.18 158)",
  "oklch(0.75 0.15 200)",
  "oklch(0.82 0.17 80)",
  "oklch(0.65 0.20 290)",
  "oklch(0.78 0.12 230)",
  "oklch(0.63 0.22 25)",
];

type PieTooltipProps = {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { ticker: string } }>;
};

function CustomPieTooltip({ active, payload }: PieTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-mono font-bold text-foreground">
        {item.payload.ticker}
      </p>
      <p className="text-muted-foreground mt-0.5">
        ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

export function PortfolioPage() {
  const navigate = useNavigate();
  const portfolio = usePortfolio();

  const holdings = useMemo(() => {
    return portfolio.holdings
      .map((h) => {
        const stock = STOCKS.find((s) => s.ticker === h.ticker);
        if (!stock) return null;
        const currentValue = stock.price * h.shares;
        const costBasis = h.avgCost * h.shares;
        const pnl = currentValue - costBasis;
        const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        return { ...h, stock, currentValue, costBasis, pnl, pnlPct };
      })
      .filter(Boolean);
  }, [portfolio.holdings]);

  const totalValue = portfolio.getTotalValue();
  const totalInvested = portfolio.getTotalInvested();
  const totalReturn = portfolio.getTotalReturn();
  const cash = portfolio.cash;

  const pieData = useMemo(() => {
    const holdingData = holdings.map((h) => ({
      ticker: h!.ticker,
      name: h!.name,
      value: h!.currentValue,
    }));
    if (cash > 0) {
      holdingData.push({ ticker: "CASH", name: "Cash", value: cash });
    }
    return holdingData;
  }, [holdings, cash]);

  const handleQuickSell = (ticker: string, _shares: number, price: number) => {
    const err = portfolio.sell(ticker, 1, price);
    if (err) {
      toast.error(err);
    } else {
      toast.success(`Sold 1 share of ${ticker}`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="font-display font-bold text-2xl text-foreground mb-5">
          Portfolio
        </h2>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Total Value",
              value: `$${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            },
            {
              label: "Cash Balance",
              value: `$${cash.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            },
            {
              label: "Invested",
              value: `$${totalInvested.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            },
            {
              label: "Total Return",
              value: `${totalReturn >= 0 ? "+" : ""}${totalReturn.toFixed(2)}%`,
              colored: true,
              positive: totalReturn >= 0,
            },
          ].map((card) => (
            <Card key={card.label} className="bg-card border-border">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5">
                  {card.label}
                </p>
                <p
                  className={`font-mono font-bold text-xl ${
                    card.colored
                      ? card.positive
                        ? "text-profit"
                        : "text-loss"
                      : "text-foreground"
                  }`}
                >
                  {card.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Holdings Table */}
          <div className="xl:col-span-2">
            <Card className="bg-card border-border">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="text-sm font-semibold text-foreground/80">
                  Holdings ({holdings.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                {holdings.length === 0 ? (
                  <div
                    data-ocid="portfolio.empty_state"
                    className="flex flex-col items-center justify-center py-16 text-center px-6"
                  >
                    <div className="text-4xl mb-3">📊</div>
                    <p className="font-semibold text-foreground mb-1">
                      No holdings yet
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Start by browsing the market and placing your first order.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate({ to: "/market" })}
                    >
                      Browse Market
                    </Button>
                  </div>
                ) : (
                  <Table data-ocid="portfolio.table">
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent bg-background/50">
                        <TableHead className="text-xs text-muted-foreground px-5 py-2.5">
                          Ticker
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground py-2.5">
                          Shares
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground text-right py-2.5 hidden sm:table-cell">
                          Avg Cost
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground text-right py-2.5">
                          Value
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground text-right py-2.5">
                          P&L
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground text-right pr-5 py-2.5">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {holdings.map((h, idx) => {
                        if (!h) return null;
                        return (
                          <TableRow
                            key={h.ticker}
                            data-ocid={`portfolio.row.${idx + 1}`}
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
                                <p className="text-xs text-muted-foreground truncate max-w-[100px]">
                                  {h.name}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="font-mono text-sm text-foreground">
                                {h.shares}
                              </span>
                            </TableCell>
                            <TableCell className="text-right hidden sm:table-cell">
                              <span className="font-mono text-xs text-muted-foreground">
                                ${h.avgCost.toFixed(2)}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <span className="font-mono text-sm font-medium text-foreground">
                                $
                                {h.currentValue.toLocaleString("en-US", {
                                  minimumFractionDigits: 2,
                                })}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div>
                                <p
                                  className={`font-mono text-sm font-medium ${h.pnl >= 0 ? "text-profit" : "text-loss"}`}
                                >
                                  {h.pnl >= 0 ? "+" : ""}$
                                  {Math.abs(h.pnl).toFixed(2)}
                                </p>
                                <p
                                  className={`font-mono text-[10px] ${h.pnlPct >= 0 ? "text-profit" : "text-loss"} opacity-70`}
                                >
                                  {h.pnlPct >= 0 ? "+" : ""}
                                  {h.pnlPct.toFixed(2)}%
                                </p>
                              </div>
                            </TableCell>
                            <TableCell
                              className="text-right pr-5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleQuickSell(
                                    h.ticker,
                                    h.shares,
                                    h.stock.price,
                                  )
                                }
                                className="h-7 text-xs border-loss/30 text-loss hover:bg-loss-subtle hover:text-loss"
                              >
                                Sell
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Allocation Pie Chart */}
          <div>
            <Card className="bg-card border-border">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="text-sm font-semibold text-foreground/80">
                  Allocation
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-5">
                <div data-ocid="portfolio.chart_point">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        nameKey="ticker"
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={`cell-${entry.ticker}`}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {pieData.map((item, index) => {
                    const pct =
                      totalValue > 0 ? (item.value / totalValue) * 100 : 0;
                    return (
                      <div
                        key={item.ticker}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                PIE_COLORS[index % PIE_COLORS.length],
                            }}
                          />
                          <span className="font-mono text-xs text-foreground">
                            {item.ticker}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                          {pct.toFixed(1)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
