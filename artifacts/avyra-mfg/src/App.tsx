import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import RfqList from "@/pages/rfqs/index";
import NewRfq from "@/pages/rfqs/new";
import RfqDetail from "@/pages/rfqs/detail";
import ManufacturerList from "@/pages/manufacturers/index";
import ManufacturerDetail from "@/pages/manufacturers/detail";
import MyQuotes from "@/pages/quotes/my";
import Settings from "@/pages/settings";
import AppLayout from "@/components/layout/AppLayout";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">Loading...</div>
      </div>
    );
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  return <Component />;
}

function AppRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <AppLayout>
      <ProtectedRoute component={Component} />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <AppRoute component={Dashboard} />
      </Route>
      <Route path="/rfqs/new">
        <AppRoute component={NewRfq} />
      </Route>
      <Route path="/rfqs/:id">
        <AppRoute component={RfqDetail} />
      </Route>
      <Route path="/rfqs">
        <AppRoute component={RfqList} />
      </Route>
      <Route path="/manufacturers/:id">
        <AppRoute component={ManufacturerDetail} />
      </Route>
      <Route path="/manufacturers">
        <AppRoute component={ManufacturerList} />
      </Route>
      <Route path="/quotes/my">
        <AppRoute component={MyQuotes} />
      </Route>
      <Route path="/settings">
        <AppRoute component={Settings} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
