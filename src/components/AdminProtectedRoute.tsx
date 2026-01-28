import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface AdminProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function AdminProtectedRoute({
  children,
  redirectTo = "/login",
}: AdminProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Verificar se é admin (consistente com o que fizemos no useAuth)
  const isAdminUser =
    !!user &&
    (user.isAdmin ||
      (user as any).role === "admin" ||
      (user as any).userType === "admin");

  if (!isAdminUser) {
    const userDashboard =
      user && user.userType === "driver" ? "/driver/dashboard" : "/client/dashboard";
    return <Navigate to={userDashboard} replace />;
  }

  return <>{children}</>;
}
