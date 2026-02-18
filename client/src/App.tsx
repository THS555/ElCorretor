import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/BottomNav";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import MapPage from "@/pages/MapPage";
import PropertiesPage from "@/pages/PropertiesPage";
import PropertyDetailPage from "./pages/PropertyDetailPage";
import ClientsPage from "@/pages/ClientsPage";
import FinancingPage from "@/pages/FinancingPage";
import LeadsPage from "@/pages/LeadsPage";
import ScrapingPage from "@/pages/ScrapingPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import ScheduleVisitPage from "@/pages/ScheduleVisitPage";
import SentimentAnalysisPage from "@/pages/SentimentAnalysisPage";
import PredictiveMatchingPage from "@/pages/PredictiveMatchingPage";
import ClientsManagementPage from "@/pages/ClientsManagementPage";
import PropertiesManagementPage from "@/pages/PropertiesManagementPage";
import MapWithFiltersPage from "@/pages/MapWithFiltersPage";
import MCMVSimulatorPage from "@/pages/MCMVSimulatorPage";
import GoalsAndCommissionsPage from "@/pages/GoalsAndCommissionsPage";
import CinemaPresentation from './pages/CinemaPresentation';
import PremiumAutomotivePresentation from './pages/PremiumAutomotivePresentation';
import ARPropertyViewer from './pages/ARPropertyViewer';
import MapARIntegration from './pages/MapARIntegration';
import ARVirtualTour from './pages/ARVirtualTour';
import PropertyLandingPage from "./pages/PropertyLandingPage";
import MarketingPage from "./pages/MarketingPage";
import LoginPage from "@/pages/LoginPage";
import WhatsAppConfigPage from "@/pages/WhatsAppConfigPage";
import NotificationsConfigPage from "@/pages/NotificationsConfigPage";
import AutomationManagerPage from "@/pages/AutomationManagerPage";
import ConfigPage from "@/pages/ConfigPage";
import SketchUpIntegration from "@/pages/SketchUpIntegration";
import KenloImportPage from "@/pages/KenloImportPage";
import ScrapedPropertiesPage from "@/pages/ScrapedPropertiesPage";
import OfflineSettingsPage from "@/pages/OfflineSettingsPage";
import MyDocumentsPage from "@/pages/MyDocumentsPage";
import VideoExportPage from "@/pages/VideoExportPage";
import VideoTemplatesPage from "@/pages/VideoTemplatesPage";
import VideoFilesManagerPage from "@/pages/VideoFilesManagerPage";
import VisionCameraPage from "@/pages/VisionCameraPage";
import MeasureLandWithGPSPage from "@/pages/MeasureLandWithGPSPage";
import DashboardVGV from "@/pages/DashboardVGV";
import ScheduledSearchesPage from "@/pages/ScheduledSearchesPage";
import SearchHistoryDashboardPage from "@/pages/SearchHistoryDashboardPage";
import ApiConfigurationPage from "@/pages/ApiConfigurationPage";
import LeadPerformanceDashboard from "@/pages/LeadPerformanceDashboard";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

/**
 * Design: Dark Mode Luxuoso - Esmeralda + Coral
 * - Bottom navigation para acesso rápido
 * - Dark theme por padrão
 * - Tipografia: Montserrat (títulos) + Roboto (corpo)
 */
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/login"} component={LoginPage} />
      <Route path={"/imovel/venda/:id"} component={PropertyLandingPage} />
      <Route path={"/"} component={Home} />
      <Route path={"/mapa"} component={MapPage} />
      <Route path="/marketing" component={MarketingPage} />
      <Route path={"/imoveis"} component={PropertiesPage} />
      <Route path={"/imovel/:id"} component={PropertyDetailPage} />
      <Route path={"/clientes"} component={ClientsPage} />
      <Route path={"/leads"} component={LeadsPage} />
      <Route path={"/scraping"} component={ScrapingPage} />
      <Route path={"/scheduled-searches"} component={ScheduledSearchesPage} />
      <Route path={"/search-history"} component={SearchHistoryDashboardPage} />
      <Route path={"/api-config"} component={ApiConfigurationPage} />
      <Route path={"/performance"} component={LeadPerformanceDashboard} />
      <Route path={"/schedule-visit"} component={ScheduleVisitPage} />
      <Route path={"/sentiment"} component={SentimentAnalysisPage} />
      <Route path={"/predictive"} component={PredictiveMatchingPage} />
      <Route path={"/clients-management"} component={ClientsManagementPage} />
      <Route path={"/properties-management"} component={PropertiesManagementPage} />
      <Route path={"/map-filters"} component={MapWithFiltersPage} />
      <Route path={"/mcmv-simulator"} component={MCMVSimulatorPage} />
      <Route path={"/goals-commissions"} component={GoalsAndCommissionsPage} />
      <Route path="/cinema" component={CinemaPresentation} />
      <Route path="/premium-automotive" component={PremiumAutomotivePresentation} />
      <Route path="/ar-viewer" component={ARPropertyViewer} />
      <Route path="/map-ar" component={MapARIntegration} />
      <Route path="/ar-virtual-tour" component={ARVirtualTour} />
      <Route path="/sketchup" component={SketchUpIntegration} />
      <Route path="/kenlo-import" component={KenloImportPage} />
      <Route path="/imoveis-scraping" component={ScrapedPropertiesPage} />
      <Route path="/offline-settings" component={OfflineSettingsPage} />
      <Route path="/meus-documentos" component={MyDocumentsPage} />
      <Route path="/video-export" component={VideoExportPage} />
      <Route path="/video-templates" component={VideoTemplatesPage} />
      <Route path="/video-files" component={VideoFilesManagerPage} />
      <Route path="/vision-camera" component={VisionCameraPage} />
      <Route path="/measure-land-gps" component={MeasureLandWithGPSPage} />
      <Route path="/dashboard-vgv" component={DashboardVGV} />
      <Route path="/financiamento" component={FinancingPage} />
      <Route path={"/config"} component={ConfigPage} />
      <Route path={"/api-config"} component={ApiConfigurationPage} />
      <Route path={"/whatsapp-config"} component={WhatsAppConfigPage} />
      <Route path={"/notifications-config"} component={NotificationsConfigPage} />
      <Route path={"/automation-manager"} component={AutomationManagerPage} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const isPublicRoute = location.startsWith("/imovel/venda/");

  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
      // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
          {!isPublicRoute && <BottomNav />}
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
