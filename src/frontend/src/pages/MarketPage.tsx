import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useNavigate } from "@tanstack/react-router";
import { Check, Plus, Search } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { STOCKS } from "../data/mockStocks";
import { usePortfolio } from "../store/usePortfolio";

export function MarketPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const portfolio = usePortfolio();

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return STOCKS;
    return STOCKS.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q),
    );
  }, [search]);

  const handleAddWatchlist = (e: React.MouseEvent, ticker: string) => {
    e.stopPropagation();
    if (portfolio.watchlist.includes(ticker)) {
      portfolio.removeFromWatchlist(ticker);
      toast.success(`Removed ${ticker} from watchlist`);
    } else {
      portfolio.addToWatchlist(ticker);
      toast.success(`Added ${ticker} to watchlist`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-bold text-2xl text-foreground">
              Market Overview
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {STOCKS.length} stocks · Live quotes
            </p>
          </div>
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <Input
              data-ocid="market.search_input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stocks, sectors..."
              className="pl-9 h-9 bg-card border-border text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <Table data-ocid="market.table">
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent bg-background/50">
                <TableHead className="text-xs text-muted-foreground font-medium px-5 py-3">
                  Symbol
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium">
                  Company
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium text-right">
                  Price
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium text-right">
                  Change
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium text-right hidden md:table-cell">
                  Volume
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium text-right hidden lg:table-cell">
                  Mkt Cap
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium hidden xl:table-cell">
                  Sector
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium text-right pr-5">
                  Watch
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-12 text-muted-foreground text-sm"
                  >
                    No stocks found for "{search}"
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((stock, idx) => {
                  const isWatching = portfolio.watchlist.includes(stock.ticker);
                  return (
                    <TableRow
                      key={stock.ticker}
                      data-ocid={`market.row.${idx + 1}`}
                      onClick={() =>
                        navigate({
                          to: "/stock/$ticker",
                          params: { ticker: stock.ticker },
                        })
                      }
                      className="border-border/30 cursor-pointer hover:bg-accent/20 transition-colors duration-100 group"
                    >
                      <TableCell className="px-5 py-3.5">
                        <span className="font-mono font-bold text-sm text-foreground">
                          {stock.ticker}
                        </span>
                      </TableCell>
                      <TableCell className="py-3.5">
                        <span className="text-sm text-foreground/80 group-hover:text-foreground transition-colors">
                          {stock.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-right py-3.5">
                        <span className="font-mono text-sm font-semibold text-foreground">
                          ${stock.price.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <span
                            className={`font-mono text-xs font-medium ${stock.change >= 0 ? "text-profit" : "text-loss"}`}
                          >
                            {stock.change >= 0 ? "+" : ""}
                            {stock.change.toFixed(2)}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-mono border px-1.5 py-0.5 ${
                              stock.changePct >= 0
                                ? "border-profit/30 bg-profit-subtle text-profit"
                                : "border-loss/30 bg-loss-subtle text-loss"
                            }`}
                          >
                            {stock.changePct >= 0 ? "+" : ""}
                            {stock.changePct.toFixed(2)}%
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right py-3.5 hidden md:table-cell">
                        <span className="font-mono text-xs text-muted-foreground">
                          {stock.volume}
                        </span>
                      </TableCell>
                      <TableCell className="text-right py-3.5 hidden lg:table-cell">
                        <span className="font-mono text-xs text-muted-foreground">
                          {stock.marketCap}
                        </span>
                      </TableCell>
                      <TableCell className="py-3.5 hidden xl:table-cell">
                        <Badge
                          variant="secondary"
                          className="text-[10px] font-medium bg-secondary/50 text-muted-foreground"
                        >
                          {stock.sector}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-5 py-3.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleAddWatchlist(e, stock.ticker)}
                          className={`h-7 w-7 p-0 ${
                            isWatching
                              ? "text-primary bg-primary/10 hover:bg-primary/20"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {isWatching ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </motion.div>
    </div>
  );
}
