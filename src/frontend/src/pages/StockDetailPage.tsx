import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Activity, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PriceChart } from "../components/PriceChart";
import { StockBadge } from "../components/StockBadge";
import { generatePriceHistory } from "../data/chartData";
import { STOCKS } from "../data/mockStocks";
import { usePortfolio } from "../store/usePortfolio";

type TimeRange = "1W" | "1M" | "3M";

export function StockDetailPage() {
  const { ticker } = useParams({ from: "/auth-layout/stock/$ticker" });
  const navigate = useNavigate();
  const portfolio = usePortfolio();

  const stock = STOCKS.find((s) => s.ticker === ticker);

  const [timeRange, setTimeRange] = useState<TimeRange>("1M");
  const [orderType, setOrderType] = useState<"BUY" | "SELL">("BUY");
  const [sharesInput, setSharesInput] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const daysMap: Record<TimeRange, number> = { "1W": 7, "1M": 30, "3M": 90 };

  const chartData = useMemo(() => {
    if (!stock) return [];
    return generatePriceHistory(stock.price, daysMap[timeRange]);
  }, [stock, timeRange]);

  if (!stock) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <p className="text-lg font-medium">Stock not found: {ticker}</p>
        <Button
          variant="ghost"
          onClick={() => navigate({ to: "/market" })}
          className="mt-4"
        >
          Back to Market
        </Button>
      </div>
    );
  }

  const shares = Number.parseFloat(sharesInput) || 0;
  const estimatedTotal = shares * stock.price;
  const holding = portfolio.getHolding(stock.ticker);
  const availableShares = holding?.shares ?? 0;
  const canTrade =
    shares > 0 &&
    (orderType === "BUY"
      ? estimatedTotal <= portfolio.cash
      : shares <= availableShares);

  const handlePlaceOrder = () => {
    if (!canTrade) return;
    setShowConfirm(true);
  };

  const handleConfirmOrder = () => {
    const err =
      orderType === "BUY"
        ? portfolio.buy(stock.ticker, shares, stock.price)
        : portfolio.sell(stock.ticker, shares, stock.price);

    setShowConfirm(false);
    setSharesInput("");

    if (err) {
      toast.error(err);
    } else {
      toast.success(
        `${orderType === "BUY" ? "Bought" : "Sold"} ${shares} share${shares > 1 ? "s" : ""} of ${stock.ticker}`,
        {
          description: `Total: $${estimatedTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
        },
      );
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-5"
      >
        {/* Back + Header */}
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate({ to: "/market" })}
            className="text-muted-foreground hover:text-foreground mt-0.5 h-8 w-8 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="font-display font-black text-3xl text-foreground">
                {stock.ticker}
              </h1>
              <span className="text-muted-foreground text-lg">
                {stock.name}
              </span>
              <Badge variant="secondary" className="text-[10px]">
                {stock.sector}
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-4xl text-foreground price-display">
                ${stock.price.toFixed(2)}
              </span>
              <StockBadge
                change={stock.change}
                changePct={stock.changePct}
                size="lg"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Chart */}
          <div className="xl:col-span-2 space-y-4">
            <Card className="bg-card border-border">
              <CardHeader className="pb-2 pt-4 px-5">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-primary" />
                    Price History
                  </CardTitle>
                  <div className="flex gap-1">
                    {(["1W", "1M", "3M"] as TimeRange[]).map((range) => (
                      <Button
                        key={range}
                        variant={timeRange === range ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setTimeRange(range)}
                        data-ocid="stock.tab"
                        className={`h-7 px-2.5 text-xs font-mono ${
                          timeRange === range
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {range}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-3 pb-4">
                <div data-ocid="stock.chart_point">
                  <PriceChart
                    basePrice={stock.price}
                    days={daysMap[timeRange]}
                    data={chartData}
                    height={280}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "52W High", value: `$${stock.high52.toFixed(2)}` },
                { label: "52W Low", value: `$${stock.low52.toFixed(2)}` },
                { label: "Volume", value: stock.volume },
                { label: "Mkt Cap", value: stock.marketCap },
              ].map((stat) => (
                <Card key={stat.label} className="bg-card border-border">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">
                      {stat.label}
                    </p>
                    <p className="font-mono font-semibold text-foreground">
                      {stat.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Trade Panel */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <Card className="bg-card border-border">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="text-sm font-semibold text-foreground/80">
                  Place Order
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <Tabs
                  value={orderType}
                  onValueChange={(v) => setOrderType(v as "BUY" | "SELL")}
                >
                  <TabsList
                    className="w-full h-9 bg-background border border-border mb-5"
                    data-ocid="stock.tab"
                  >
                    <TabsTrigger
                      value="BUY"
                      className="flex-1 text-xs font-semibold data-[state=active]:bg-profit data-[state=active]:text-background"
                    >
                      BUY
                    </TabsTrigger>
                    <TabsTrigger
                      value="SELL"
                      className="flex-1 text-xs font-semibold data-[state=active]:bg-loss data-[state=active]:text-white"
                    >
                      SELL
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="BUY" className="mt-0 space-y-4">
                    <TradeForm
                      price={stock.price}
                      sharesInput={sharesInput}
                      onSharesChange={setSharesInput}
                      estimatedTotal={estimatedTotal}
                      availableLabel="Cash Available"
                      availableValue={`$${portfolio.cash.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
                      canTrade={canTrade}
                      onSubmit={handlePlaceOrder}
                      orderType="BUY"
                    />
                  </TabsContent>

                  <TabsContent value="SELL" className="mt-0 space-y-4">
                    <TradeForm
                      price={stock.price}
                      sharesInput={sharesInput}
                      onSharesChange={setSharesInput}
                      estimatedTotal={estimatedTotal}
                      availableLabel="Shares Owned"
                      availableValue={`${availableShares} shares`}
                      canTrade={canTrade}
                      onSubmit={handlePlaceOrder}
                      orderType="SELL"
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="sm:max-w-sm" data-ocid="trade.dialog">
          <DialogHeader>
            <DialogTitle className="font-display">
              Confirm {orderType === "BUY" ? "Purchase" : "Sale"}
            </DialogTitle>
            <DialogDescription>
              Review your order before confirming.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Stock</span>
              <span className="font-mono font-bold text-foreground">
                {stock.ticker}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Order Type</span>
              <Badge
                className={
                  orderType === "BUY"
                    ? "bg-profit-subtle text-profit border-profit/30"
                    : "bg-loss-subtle text-loss border-loss/30"
                }
                variant="outline"
              >
                {orderType}
              </Badge>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Shares</span>
              <span className="font-mono font-semibold text-foreground">
                {shares}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">
                Price per Share
              </span>
              <span className="font-mono text-foreground">
                ${stock.price.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-semibold text-foreground">
                Total
              </span>
              <span className="font-mono font-bold text-lg text-foreground">
                $
                {estimatedTotal.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirm(false)}
              data-ocid="trade.cancel_button"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmOrder}
              data-ocid="trade.confirm_button"
              className={`flex-1 ${
                orderType === "BUY"
                  ? "bg-profit text-background hover:bg-profit/90"
                  : "bg-loss text-white hover:bg-loss/90"
              }`}
            >
              Confirm {orderType}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TradeForm({
  price,
  sharesInput,
  onSharesChange,
  estimatedTotal,
  availableLabel,
  availableValue,
  canTrade,
  onSubmit,
  orderType,
}: {
  price: number;
  sharesInput: string;
  onSharesChange: (v: string) => void;
  estimatedTotal: number;
  availableLabel: string;
  availableValue: string;
  canTrade: boolean;
  onSubmit: () => void;
  orderType: "BUY" | "SELL";
}) {
  return (
    <div className="space-y-4">
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block">
          Number of Shares
        </Label>
        <Input
          data-ocid="stock.input"
          type="number"
          min="1"
          step="1"
          value={sharesInput}
          onChange={(e) => onSharesChange(e.target.value)}
          placeholder="0"
          className="bg-background border-border font-mono"
        />
      </div>

      <div className="space-y-2 rounded-lg bg-background/50 border border-border/50 p-3">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Market Price</span>
          <span className="font-mono text-foreground">${price.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">{availableLabel}</span>
          <span className="font-mono text-foreground">{availableValue}</span>
        </div>
        <div className="border-t border-border/50 pt-2 flex justify-between">
          <span className="text-xs text-muted-foreground">Est. Total</span>
          <span className="font-mono font-bold text-sm text-foreground">
            $
            {estimatedTotal.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
          </span>
        </div>
      </div>

      <Button
        data-ocid="stock.primary_button"
        onClick={onSubmit}
        disabled={!canTrade}
        className={`w-full font-semibold ${
          orderType === "BUY"
            ? "bg-profit text-background hover:bg-profit/90 disabled:opacity-40"
            : "bg-loss text-white hover:bg-loss/90 disabled:opacity-40"
        }`}
      >
        Place {orderType} Order
      </Button>
    </div>
  );
}
