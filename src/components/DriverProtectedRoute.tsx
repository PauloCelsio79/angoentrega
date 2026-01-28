import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ReactNode } from "react";

interface DriverProtectedRouteProps {
  children: ReactNode;
  requireDocuments?: boolean; // Se true, requer que os documentos tenham sido submetidos
}

/**
 * Componente de proteção para rotas de entregadores
 * Verifica se o usuário é autenticado e é um driver
 * Opcionalmente verifica se os documentos foram submetidos
 */
export function DriverProtectedRoute({
  children,
  requireDocuments = false,
}: DriverProtectedRouteProps) {
  const { user, isLoading } = useAuth();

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

  // Não autenticado
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Não é driver
  if (user.userType !== "driver") {
    return <Navigate to="/" replace />;
  }

  // Verificar se requer documentos submetidos
  if (requireDocuments) {
    // Se verificationStatus é "pending" ou "rejected" ou undefined, requer submissão
    // Apenas "approved" permite acesso às rotas protegidas
    const hasDocumentsApproved = user.verificationStatus === "approved";

    if (!hasDocumentsApproved) {
      console.log(
        `🚧 Redirecionando para documentos - Status: ${user.verificationStatus || "não enviado"}`
      );
      return <Navigate to="/driver/documents?required=true" replace />;
    }
  }

  return <>{children}</>;
}
