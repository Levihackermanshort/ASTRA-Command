import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { MainLayout } from "./components/MainLayout";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";

// Pages
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import Hologram from "./pages/Hologram";
import Missions from "./pages/Missions";
import Telemetry from "./pages/Telemetry";
import Community from "./pages/Community";
import Research from "./pages/Research";
import Profile from "./pages/Profile";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ResetPassword from "./pages/auth/ResetPassword";

function Router() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/reset-password" component={ResetPassword} />
        <Route path="/missions" component={Missions} />
        <Route path="/telemetry" component={Telemetry} />
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  return (
    <MainLayout>
      <Switch>
        <Route path="/hologram" component={Hologram} />
        <Route path="/missions" component={Missions} />
        <Route path="/telemetry" component={Telemetry} />
        <Route path="/community" component={Community} />
        <Route path="/research" component={Research} />
        <Route path="/profile" component={Profile} />
        <Route path="/404" component={NotFound} />
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
