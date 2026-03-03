import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell, ChevronDown, LogOut } from "lucide-react";
import { STOCKS } from "../data/mockStocks";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

function MarketTicker() {
  return (
    <div className="hidden lg:flex items-center gap-1 overflow-hidden h-6 flex-1 max-w-md">
      <div className="flex gap-4 animate-ticker whitespace-nowrap">
        {STOCKS.slice(0, 8).map((s) => (
          <span
            key={s.ticker}
            className="flex items-center gap-1.5 text-xs font-mono shrink-0"
          >
            <span className="font-semibold text-foreground/70">{s.ticker}</span>
            <span className="text-foreground">${s.price.toFixed(2)}</span>
            <span className={s.change >= 0 ? "text-profit" : "text-loss"}>
              {s.change >= 0 ? "+" : ""}
              {s.changePct.toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

type Props = {
  title?: string;
};

export function AppHeader({ title }: Props) {
  const { identity, clear } = useInternetIdentity();

  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-4)}`
    : "User";

  const initials = shortPrincipal.slice(0, 2).toUpperCase();

  return (
    <header className="h-14 border-b border-border flex items-center px-4 gap-4 bg-background/80 backdrop-blur-sm sticky top-0 z-30">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />

      {title && (
        <h1 className="font-display font-semibold text-sm text-foreground hidden sm:block">
          {title}
        </h1>
      )}

      <MarketTicker />

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground h-8 w-8"
        >
          <Bell className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 h-8 px-2 text-sm hover:bg-accent"
            >
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-primary/20 text-primary text-[10px] font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="font-mono text-xs text-muted-foreground hidden sm:block">
                {shortPrincipal}
              </span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-2 py-1.5">
              <p className="text-xs font-medium text-foreground">
                Logged in as
              </p>
              <p className="text-[10px] font-mono text-muted-foreground truncate mt-0.5">
                {principal || "Anonymous"}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={clear}
              className="text-destructive focus:text-destructive cursor-pointer gap-2"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
