import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { type PricePoint, generatePriceHistory } from "../data/chartData";

type Props = {
  basePrice: number;
  days?: number;
  data?: PricePoint[];
  color?: string;
  height?: number;
  showGrid?: boolean;
  showAxes?: boolean;
};

type TooltipProps = {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
};

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const price = payload[0].value;
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-muted-foreground mb-1">{label}</p>
      <p className="font-mono font-semibold text-foreground text-sm">
        ${price.toFixed(2)}
      </p>
    </div>
  );
}

export function PriceChart({
  basePrice,
  days = 90,
  data,
  color = "oklch(0.70 0.18 158)",
  height = 240,
  showGrid = true,
  showAxes = true,
}: Props) {
  const chartData = useMemo(
    () => data ?? generatePriceHistory(basePrice, days),
    [data, basePrice, days],
  );

  const firstPrice = chartData[0]?.price ?? basePrice;
  const isPositive =
    (chartData[chartData.length - 1]?.price ?? basePrice) >= firstPrice;
  const lineColor = isPositive ? "oklch(0.70 0.18 158)" : "oklch(0.63 0.22 25)";
  const effectiveColor = color !== "oklch(0.70 0.18 158)" ? color : lineColor;

  const minPrice = Math.min(...chartData.map((d) => d.price)) * 0.998;
  const maxPrice = Math.max(...chartData.map((d) => d.price)) * 1.002;

  const gradientId = `gradient-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart
        data={chartData}
        margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={effectiveColor} stopOpacity={0.3} />
            <stop offset="95%" stopColor={effectiveColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="oklch(0.30 0.02 264)"
            strokeOpacity={0.5}
            vertical={false}
          />
        )}
        {showAxes && (
          <>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "oklch(0.60 0.01 264)" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[minPrice, maxPrice]}
              tick={{
                fontSize: 10,
                fill: "oklch(0.60 0.01 264)",
                fontFamily: "Geist Mono",
              }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `$${v.toFixed(0)}`}
              width={52}
            />
          </>
        )}
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine
          y={firstPrice}
          stroke="oklch(0.30 0.02 264)"
          strokeDasharray="4 4"
          strokeOpacity={0.6}
        />
        <Line
          type="monotone"
          dataKey="price"
          stroke={effectiveColor}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: effectiveColor, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
