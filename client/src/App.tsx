import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Playbook from "./pages/Playbook";
import { Route, Switch } from "wouter";

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Switch><Route path="/" component={Home}/><Route path="/owner" component={Dashboard}/><Route path="/owner/playbook" component={Playbook}/><Route component={NotFound}/></Switch><Toaster/></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
