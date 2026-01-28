import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import type { UserType } from "@/types/api";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedUserTypes?: UserType[];
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  allowedUserTypes,
  redirectTo = "/login",
}: ProtectedRouteProps) {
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

  // Admins não deveriam acessar rotas de cliente/driver
  if (user.isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (allowedUserTypes && !allowedUserTypes.includes(user.userType)) {
    // Redireciona para o dashboard apropriado do tipo de usuário
    const userDashboard = user.userType === "driver" ? "/driver/dashboard" : "/client/dashboard";
    return <Navigate to={userDashboard} replace />;
  }

  return <>{children}</>;
}
