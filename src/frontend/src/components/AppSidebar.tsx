import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import {
  BarChart2,
  Briefcase,
  ClipboardList,
  LayoutDashboard,
  Star,
  TrendingUp,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  { label: "Market", icon: BarChart2, to: "/market" },
  { label: "Portfolio", icon: Briefcase, to: "/portfolio" },
  { label: "Orders", icon: ClipboardList, to: "/orders" },
  { label: "Watchlist", icon: Star, to: "/watchlist" },
] as const;

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-glow-sm">
            <TrendingUp className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-display font-bold text-sm text-sidebar-foreground tracking-tight leading-none">
              StockTrader
            </p>
            <p className="text-[10px] text-sidebar-foreground/50 tracking-widest uppercase mt-0.5">
              Pro
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarSeparator className="mx-0 opacity-50" />

      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        "gap-3 h-10 rounded-lg transition-all duration-150",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-foreground font-medium"
                          : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
                      )}
                    >
                      <Link
                        to={item.to}
                        data-ocid={`nav.${item.label.toLowerCase()}.link`}
                      >
                        <item.icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive ? "text-primary" : "opacity-70",
                          )}
                        />
                        <span className="text-sm">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="pb-4 px-4">
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/30 px-3 py-2.5">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1.5 w-1.5 rounded-full bg-profit animate-pulse" />
            <p className="text-[10px] text-sidebar-foreground/50 tracking-widest uppercase font-medium">
              Market Status
            </p>
          </div>
          <p className="text-xs font-medium text-sidebar-foreground">
            NYSE Open
          </p>
          <p className="text-[10px] text-sidebar-foreground/50 mt-0.5 font-mono">
            9:30 AM – 4:00 PM ET
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
