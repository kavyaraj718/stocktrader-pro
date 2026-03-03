import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useNavigate } from "@tanstack/react-router";
import { Plus, Search, Star, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { StockBadge } from "../components/StockBadge";
import { STOCKS } from "../data/mockStocks";
import { usePortfolio } from "../store/usePortfolio";

export function WatchlistPage() {
  const navigate = useNavigate();
  const portfolio = usePortfolio();
  const [showAddModal, setShowAddModal] = useState(false);
  const [addSearch, setAddSearch] = useState("");

  const watchlistStocks = STOCKS.filter((s) =>
    portfolio.watchlist.includes(s.ticker),
  );

  const availableToAdd = STOCKS.filter(
    (s) => !portfolio.watchlist.includes(s.ticker),
  ).filter((s) => {
    const q = addSearch.toLowerCase();
    return (
      !q ||
      s.ticker.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q)
    );
  });

  const handleRemove = (ticker: string) => {
    portfolio.removeFromWatchlist(ticker);
    toast.success(`Removed ${ticker} from watchlist`);
  };

  const handleAdd = (ticker: string) => {
    portfolio.addToWatchlist(ticker);
    toast.success(`Added ${ticker} to watchlist`);
    setShowAddModal(false);
    setAddSearch("");
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-bold text-2xl text-foreground">
              Watchlist
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {watchlistStocks.length} stock
              {watchlistStocks.length !== 1 ? "s" : ""} tracked
            </p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            data-ocid="watchlist.open_modal_button"
            size="sm"
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stock
          </Button>
        </div>

        {watchlistStocks.length === 0 ? (
          <div
            data-ocid="watchlist.empty_state"
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <Star className="h-12 w-12 text-muted-foreground/20 mb-4" />
            <p className="font-semibold text-foreground mb-1">
              Your watchlist is empty
            </p>
            <p className="text-sm text-muted-foreground mb-5">
              Add stocks to track their performance at a glance.
            </p>
            <Button
              onClick={() => setShowAddModal(true)}
              variant="outline"
              className="gap-2"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Your First Stock
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {watchlistStocks.map((stock, idx) => (
                <motion.div
                  key={stock.ticker}
                  data-ocid={`watchlist.item.${idx + 1}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  layout
                >
                  <Card className="bg-card border-border hover:border-primary/30 transition-colors duration-200 group">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <button
                          type="button"
                          className="flex-1 min-w-0 cursor-pointer text-left"
                          onClick={() =>
                            navigate({
                              to: "/stock/$ticker",
                              params: { ticker: stock.ticker },
                            })
                          }
                        >
                          <p className="font-mono font-black text-xl text-foreground group-hover:text-primary transition-colors">
                            {stock.ticker}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {stock.name}
                          </p>
                        </button>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-ocid={`watchlist.delete_button.${idx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(stock.ticker);
                          }}
                          className="h-7 w-7 text-muted-foreground/40 hover:text-loss hover:bg-loss-subtle shrink-0 ml-2 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <button
                        type="button"
                        className="w-full cursor-pointer text-left"
                        onClick={() =>
                          navigate({
                            to: "/stock/$ticker",
                            params: { ticker: stock.ticker },
                          })
                        }
                      >
                        <p className="font-mono font-bold text-2xl text-foreground price-display mb-1.5">
                          ${stock.price.toFixed(2)}
                        </p>
                        <StockBadge
                          change={stock.change}
                          changePct={stock.changePct}
                          size="sm"
                        />
                        <div className="flex justify-between mt-3 pt-3 border-t border-border/50">
                          <div>
                            <p className="text-[10px] text-muted-foreground">
                              Volume
                            </p>
                            <p className="font-mono text-xs text-foreground mt-0.5">
                              {stock.volume}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-muted-foreground">
                              Mkt Cap
                            </p>
                            <p className="font-mono text-xs text-foreground mt-0.5">
                              {stock.marketCap}
                            </p>
                          </div>
                        </div>
                      </button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Add Stock Dialog */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="sm:max-w-md" data-ocid="watchlist.dialog">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="font-display">
                Add to Watchlist
              </DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                data-ocid="watchlist.close_button"
                onClick={() => {
                  setShowAddModal(false);
                  setAddSearch("");
                }}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <Input
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                placeholder="Search by ticker or name..."
                className="pl-9 bg-background border-border text-sm"
                autoFocus
              />
            </div>

            <div className="max-h-[320px] overflow-y-auto space-y-1 -mx-1 px-1">
              {availableToAdd.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-6">
                  {addSearch
                    ? `No results for "${addSearch}"`
                    : "All stocks are already in your watchlist"}
                </p>
              ) : (
                availableToAdd.map((stock) => (
                  <button
                    type="button"
                    key={stock.ticker}
                    onClick={() => handleAdd(stock.ticker)}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-accent/30 transition-colors text-left group"
                  >
                    <div>
                      <p className="font-mono font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                        {stock.ticker}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {stock.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-mono text-sm font-semibold text-foreground">
                          ${stock.price.toFixed(2)}
                        </p>
                        <p
                          className={`text-xs font-mono ${stock.changePct >= 0 ? "text-profit" : "text-loss"}`}
                        >
                          {stock.changePct >= 0 ? "+" : ""}
                          {stock.changePct.toFixed(2)}%
                        </p>
                      </div>
                      <Plus className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
