import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { AppHeader } from "./components/AppHeader";
import { AppSidebar } from "./components/AppSidebar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { DashboardPage } from "./pages/DashboardPage";
import { LandingPage } from "./pages/LandingPage";
import { MarketPage } from "./pages/MarketPage";
import { OrdersPage } from "./pages/OrdersPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { StockDetailPage } from "./pages/StockDetailPage";
import { WatchlistPage } from "./pages/WatchlistPage";

// ─── Auth Guard ──────────────────────────────────────────────────────────────
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isInitializing && !identity) {
      void navigate({ to: "/" });
    }
  }, [identity, isInitializing, navigate]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!identity) return null;
  return <>{children}</>;
}

// ─── Authenticated Layout ─────────────────────────────────────────────────────
function AuthLayout() {
  return (
    <AuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="flex flex-col min-h-screen">
          <AppHeader />
          <main className="flex-1 overflow-auto bg-background">
            <Outlet />
          </main>
          <footer className="border-t border-border/30 py-3 px-6 text-center">
            <p className="text-[11px] text-muted-foreground/50">
              © {new Date().getFullYear()}. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary/60 hover:text-primary transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </footer>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  );
}

// ─── Routes ──────────────────────────────────────────────────────────────────
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "bg-card border-border text-foreground font-sans",
            title: "text-foreground font-medium",
            description: "text-muted-foreground text-xs",
            success: "border-l-2 border-l-profit",
            error: "border-l-2 border-l-destructive",
          },
        }}
      />
    </>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const authLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "auth-layout",
  component: AuthLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const marketRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/market",
  component: MarketPage,
});

const stockDetailRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/stock/$ticker",
  component: StockDetailPage,
});

const portfolioRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/portfolio",
  component: PortfolioPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/orders",
  component: OrdersPage,
});

const watchlistRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/watchlist",
  component: WatchlistPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authLayoutRoute.addChildren([
    dashboardRoute,
    marketRoute,
    stockDetailRoute,
    portfolioRoute,
    ordersRoute,
    watchlistRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
