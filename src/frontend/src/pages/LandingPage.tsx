import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  BarChart2,
  Briefcase,
  Loader2,
  Shield,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const FEATURES = [
  {
    icon: BarChart2,
    title: "Real-Time Market Data",
    description:
      "Track live prices, volume, and market cap across thousands of stocks with sub-second updates.",
  },
  {
    icon: Briefcase,
    title: "Portfolio Management",
    description:
      "Monitor your holdings, track P&L, and manage your investment portfolio in one place.",
  },
  {
    icon: TrendingUp,
    title: "Interactive Charts",
    description:
      "Analyze price trends with professional-grade charts and technical indicators.",
  },
  {
    icon: Shield,
    title: "Secure Trading",
    description:
      "Execute buy and sell orders through a cryptographically secure authentication system.",
  },
];

const TICKERS = [
  { symbol: "AAPL", price: "$189.30", change: "+1.31%", up: true },
  { symbol: "MSFT", price: "$415.20", change: "-0.43%", up: false },
  { symbol: "NVDA", price: "$875.40", change: "+2.62%", up: true },
  { symbol: "TSLA", price: "$248.50", change: "+2.39%", up: true },
  { symbol: "GOOGL", price: "$172.15", change: "+1.89%", up: true },
  { symbol: "META", price: "$523.60", change: "-1.54%", up: false },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { identity, login, isInitializing, isLoggingIn } =
    useInternetIdentity();

  useEffect(() => {
    if (identity) {
      void navigate({ to: "/dashboard" });
    }
  }, [identity, navigate]);

  const isLoading = isInitializing || isLoggingIn;

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-chart-5/5 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, oklch(0.70 0.18 158) 1px, transparent 0)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Live ticker bar */}
      <div className="relative z-10 border-b border-border/50 bg-background/60 backdrop-blur-sm overflow-hidden h-9 flex items-center">
        <div className="flex gap-8 animate-ticker whitespace-nowrap px-4">
          {[...TICKERS, ...TICKERS].map((t, i) => (
            <span
              key={`${t.symbol}-${i}`}
              className="flex items-center gap-2 text-xs font-mono shrink-0"
            >
              <span className="font-semibold text-foreground/60">
                {t.symbol}
              </span>
              <span className="text-foreground">{t.price}</span>
              <span className={t.up ? "text-profit" : "text-loss"}>
                {t.change}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-glow-sm">
            <TrendingUp className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-foreground tracking-tight">
            StockTrader <span className="text-primary">Pro</span>
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={login}
          disabled={isLoading}
          className="border-border/60 text-foreground/80 hover:text-foreground hover:border-primary/50 hover:bg-primary/5 transition-all"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
          ) : null}
          Sign In
        </Button>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex flex-col items-center text-center px-6 pt-16 pb-24 md:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary px-3 py-1 rounded-full text-xs font-medium mb-6">
            <Zap className="h-3 w-3" />
            Powered by Internet Computer
          </div>

          <h1 className="font-display font-black text-5xl md:text-7xl text-foreground leading-[1.0] tracking-tight mb-6">
            Trade Smarter, <span className="text-primary">Not Harder</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
            Professional-grade trading tools. Real-time market data, portfolio
            analytics, and secure order execution — all in one sleek interface.
          </p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <Button
              size="lg"
              onClick={login}
              disabled={isLoading}
              data-ocid="auth.primary_button"
              className="h-12 px-8 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Connecting...
                </>
              ) : (
                "Connect with Internet Identity"
              )}
            </Button>
          </motion.div>

          <p className="text-xs text-muted-foreground mt-4 opacity-60">
            Secure, private, decentralized authentication
          </p>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-wrap justify-center gap-8 mt-16 mb-20"
        >
          {[
            { value: "12K+", label: "Active Traders" },
            { value: "$2.1B", label: "Volume Traded" },
            { value: "500+", label: "Stocks Covered" },
            { value: "99.9%", label: "Uptime" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display font-black text-3xl text-foreground">
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl w-full">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.4 }}
              className="group relative bg-card border border-border rounded-xl p-5 text-left hover:border-primary/30 transition-colors duration-300"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-4.5 w-4.5 text-primary" />
              </div>
              <h3 className="font-semibold text-sm text-foreground mb-1.5">
                {feature.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 py-6 px-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
