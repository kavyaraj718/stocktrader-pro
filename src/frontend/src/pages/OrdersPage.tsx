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
import { ClipboardList } from "lucide-react";
import { motion } from "motion/react";
import { usePortfolio } from "../store/usePortfolio";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} ${d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;
}

export function OrdersPage() {
  const portfolio = usePortfolio();
  const orders = portfolio.orders;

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
              Order History
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {orders.length} order{orders.length !== 1 ? "s" : ""} executed
            </p>
          </div>
        </div>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-sm font-semibold text-foreground/80">
              All Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            {orders.length === 0 ? (
              <div
                data-ocid="orders.empty_state"
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <ClipboardList className="h-10 w-10 text-muted-foreground/30 mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No orders yet
                </p>
                <p className="text-sm text-muted-foreground">
                  Orders will appear here once you start trading.
                </p>
              </div>
            ) : (
              <Table data-ocid="orders.table">
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent bg-background/50">
                    <TableHead className="text-xs text-muted-foreground px-5 py-3">
                      Date
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground py-3">
                      Stock
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground py-3">
                      Type
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground text-right py-3">
                      Shares
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground text-right py-3">
                      Price
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground text-right pr-5 py-3">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order, idx) => (
                    <TableRow
                      key={order.id}
                      data-ocid={`orders.row.${idx + 1}`}
                      className="border-border/30 hover:bg-accent/20 transition-colors"
                    >
                      <TableCell className="px-5 py-3">
                        <span className="text-xs font-mono text-muted-foreground">
                          {formatDate(order.date)}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <div>
                          <p className="font-mono font-bold text-sm text-foreground">
                            {order.ticker}
                          </p>
                          <p className="text-xs text-muted-foreground truncate max-w-[120px]">
                            {order.name}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="py-3">
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-mono font-semibold px-2 ${
                            order.type === "BUY"
                              ? "border-profit/30 bg-profit-subtle text-profit"
                              : "border-loss/30 bg-loss-subtle text-loss"
                          }`}
                        >
                          {order.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right py-3">
                        <span className="font-mono text-sm text-foreground">
                          {order.shares}
                        </span>
                      </TableCell>
                      <TableCell className="text-right py-3">
                        <span className="font-mono text-sm text-foreground">
                          ${order.price.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right pr-5 py-3">
                        <span className="font-mono text-sm font-semibold text-foreground">
                          $
                          {order.total.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
