import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminProtectedRoute } from "@/components/AdminProtectedRoute";
import { DriverProtectedRoute } from "@/components/DriverProtectedRoute";
import { lazy, Suspense } from "react";

// Páginas principais (carregadas logo)
import Index from "./pages/Index";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Track from "./pages/Track";
import NotFound from "./pages/NotFound";

// Lazy load - Pages
const NewDelivery = lazy(() => import("./pages/NewDelivery"));
const Deliveries = lazy(() => import("./pages/Deliveries"));

// Lazy load - Client pages
const ClientDashboard = lazy(() => import("./pages/client/Dashboard"));
const ClientDeliveries = lazy(() => import("./pages/client/ClientDeliveries"));
const ClientOrderDetails = lazy(() => import("./pages/client/OrderDetails"));

// Lazy load - Driver pages
const DriverDashboard = lazy(() => import("./pages/driver/Dashboard"));
const AvailableDeliveries = lazy(() => import("./pages/driver/AvailableDeliveries"));
const DriverDeliveries = lazy(() => import("./pages/driver/DriverDeliveries"));
const DriverDocuments = lazy(() => import("./pages/driver/Documents"));

// Lazy load - Admin pages
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminUserDetails = lazy(() => import("./pages/admin/UserDetails"));
const DriverVerifications = lazy(() => import("./pages/admin/DriverVerifications"));
const AdminDriverDocuments = lazy(() => import("./pages/admin/DriverDocuments"));

// Loading component para lazy pages
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
      <p className="text-muted-foreground">Carregando...</p>
    </div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 10, // 10 minutos
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <ErrorBoundary>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/track" element={<Track />} />
          
          {/* Protected Client Routes */}
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute allowedUserTypes={["client"]}>
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/deliveries"
            element={
              <ProtectedRoute allowedUserTypes={["client"]}>
                <ClientDeliveries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/deliveries/:id"
            element={
              <ProtectedRoute allowedUserTypes={["client"]}>
                <ClientOrderDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/new-delivery"
            element={
              <ProtectedRoute allowedUserTypes={["client"]}>
                <NewDelivery />
              </ProtectedRoute>
            }
          />
          
          {/* Protected Driver Routes */}
          <Route
            path="/driver/dashboard"
            element={
              <ProtectedRoute allowedUserTypes={["driver"]}>
                <DriverProtectedRoute requireDocuments={true}>
                  <DriverDashboard />
                </DriverProtectedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/driver/available"
            element={
              <ProtectedRoute allowedUserTypes={["driver"]}>
                <DriverProtectedRoute requireDocuments={true}>
                  <AvailableDeliveries />
                </DriverProtectedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/driver/deliveries"
            element={
              <ProtectedRoute allowedUserTypes={["driver"]}>
                <DriverProtectedRoute requireDocuments={true}>
                  <DriverDeliveries />
                </DriverProtectedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/driver/documents"
            element={
              <ProtectedRoute allowedUserTypes={["driver"]}>
                <DriverDocuments />
              </ProtectedRoute>
            }
          />
          
          {/* Legacy routes - redirect to appropriate dashboard */}
          <Route
            path="/deliveries"
            element={
              <ProtectedRoute>
                <Navigate to="/client/deliveries" replace />
              </ProtectedRoute>
            }
          />
          
          {/* Protected Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminProtectedRoute>
                <AdminUsers />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/users/:id"
            element={
              <AdminProtectedRoute>
                <AdminUserDetails />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/drivers/pending"
            element={
              <AdminProtectedRoute>
                <DriverVerifications />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/drivers/documents"
            element={
              <AdminProtectedRoute>
                <AdminDriverDocuments />
              </AdminProtectedRoute>
            }
          />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
