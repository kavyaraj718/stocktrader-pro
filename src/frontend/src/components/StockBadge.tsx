import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp } from "lucide-react";

type Props = {
  change: number;
  changePct: number;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function StockBadge({
  change,
  changePct,
  showIcon = true,
  size = "md",
  className,
}: Props) {
  const isPositive = change >= 0;

  const sizeClasses = {
    sm: "text-xs px-1.5 py-0.5 gap-0.5",
    md: "text-sm px-2 py-1 gap-1",
    lg: "text-base px-3 py-1.5 gap-1",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded font-mono font-medium transition-colors",
        sizeClasses[size],
        isPositive
          ? "bg-profit-subtle text-profit border border-profit/20"
          : "bg-loss-subtle text-loss border border-loss/20",
        className,
      )}
    >
      {showIcon &&
        (isPositive ? (
          <TrendingUp className="h-3 w-3 shrink-0" />
        ) : (
          <TrendingDown className="h-3 w-3 shrink-0" />
        ))}
      {isPositive ? "+" : ""}
      {change.toFixed(2)} ({isPositive ? "+" : ""}
      {changePct.toFixed(2)}%)
    </span>
  );
}
