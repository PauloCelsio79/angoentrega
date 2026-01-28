// Hook para gerenciar autenticação
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, logout, getCurrentUser, getAuthToken, removeAuthToken } from "@/lib/api";
import type { User, LoginRequest, RegisterRequest } from "@/types/api";
import { toast } from "sonner";

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const isAuthenticated = !!user && !!getAuthToken();

  // Carregar usuário ao montar componente
  useEffect(() => {
    const loadUser = async () => {
      const token = getAuthToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response: any = await getCurrentUser();
        if (response && response.success) {
          setUser(response.data as User);
        } else {
          removeAuthToken();
        }
      } catch (error) {
        removeAuthToken();
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const handleLogin = async (credentials: LoginRequest) => {
    setIsLoading(true);
    try {
      console.log("🔐 Iniciando login com:", credentials.email);
      const response = await login(credentials);
      console.log("🔐 Resposta do login:", response);
      
      if (response.success && response.data) {
        console.log("✅ Login bem-sucedido, dados:", response.data);
        const rawUser = response.data.user || (response.data as any);
        if (!rawUser) {
          console.error("❌ Nenhum usuário retornado do backend");
          toast.error("Erro: Usuário não retornado do servidor");
          setIsLoading(false);
          throw new Error("No user returned");
        }
        
        // Verificar se o driver tem verificação pendente
        if (rawUser.userType === "driver") {
          console.log("🚗 Verificando status do driver...");
          console.log("  - verificationStatus:", rawUser.verificationStatus);
          console.log("  - isBlocked:", rawUser.isBlocked);
          
          if (rawUser.isBlocked) {
            console.warn("⚠️  Driver bloqueado");
            toast.error("Sua conta foi bloqueada. Entre em contato com o suporte.");
            setIsLoading(false);
            throw new Error("Driver account blocked");
          }
          
          if (rawUser.verificationStatus === "rejected") {
            console.warn("⚠️  Documentos rejeitados");
            toast.error(`Sua conta foi rejeitada: ${rawUser.verificationRejectedReason || "Motivo não fornecido"}`);
            setIsLoading(false);
            throw new Error("Driver verification rejected");
          }
          
          if (rawUser.verificationStatus === "pending") {
            console.warn("⏳ Verificação pendente");
            toast.info("Seus documentos estão sendo verificados. Você receberá uma notificação quando forem aprovados.");
            setIsLoading(false);
            throw new Error("Driver verification pending");
          }
        }
        
        // Normalizar flag de admin (contempla role ou userType = "admin")
        const isAdminUser =
          rawUser.isAdmin ||
          rawUser.role === "admin" ||
          rawUser.userType === "admin";
        const normalizedUser = {
          ...rawUser,
          isAdmin: !!isAdminUser,
        } as User;
        console.log("🧑 Usuário normalizado:", normalizedUser);
        setUser(normalizedUser);
        toast.success("Login realizado com sucesso!");
        
        // Navegar com base no tipo de usuário
        let destination = "";
        if (normalizedUser.isAdmin) {
          destination = "/admin/dashboard";
        } else if (normalizedUser.userType === "driver") {
          // Se driver não tem documentos, redirecionar para página de documentos
          const hasAllDocuments =
            normalizedUser.driverLicenseSubmitted &&
            normalizedUser.vehicleDocumentsSubmitted;
          
          if (!hasAllDocuments) {
            destination = "/driver/documents?required=true";
          } else {
            destination = "/driver/dashboard";
          }
        } else {
          destination = "/client/dashboard";
        }
        
        console.log("🗺️  Navegando para:", destination);
        navigate(destination);
      } else {
        console.log("❌ Login falhou:", response);
        const anyResp: any = response;
        const code = anyResp?.code;
        
        if (code === "FORBIDDEN") {
          // Mensagem do servidor sobre verificação pendente
          toast.error(anyResp?.message || "Sua conta está aguardando verificação");
        } else if (code === "VERIFICATION_PENDING") {
          toast.error(anyResp?.message || "Sua conta está aguardando aprovação do administrador.");
        } else if (code === "VERIFICATION_REJECTED") {
          toast.error(
            anyResp?.message ||
              `Sua conta foi rejeitada${anyResp?.rejectedReason ? `: ${anyResp.rejectedReason}` : "."}`
          );
        } else if (code === "UNAUTHORIZED") {
          toast.error("Erro de autenticação. Verifique suas credenciais.");
        } else {
          toast.error(response.message || "Erro ao fazer login");
        }
        setIsLoading(false);
        throw new Error(response.message || "Login failed");
      }
    } catch (error) {
      console.error("❌ Erro na função handleLogin:", error);
      setIsLoading(false);
      throw error;
    }
  };

  const handleRegister = async (data: RegisterRequest) => {
    setIsLoading(true);
    try {
      const response = await register(data);
      if (response.success && response.data) {
        const anyResp: any = response;
        const payload = anyResp?.data;
        const userData = payload?.user || payload;
        
        // Mensagem diferente para entregadores pendentes
        if (userData?.userType === "driver" && userData?.verificationStatus === "pending") {
          toast.success("Cadastro realizado! Seus documentos foram enviados para análise. Você receberá uma notificação quando sua conta for aprovada.");
          navigate("/login"); // Redirecionar para login ao invés de dashboard
          return;
        }

        const isAdminUser =
          userData?.isAdmin ||
          userData?.role === "admin" ||
          userData?.userType === "admin";
        const normalizedUser = {
          ...userData,
          isAdmin: !!isAdminUser,
        } as User;

        setUser(normalizedUser);
        toast.success("Cadastro realizado com sucesso!");
        if (normalizedUser.isAdmin) {
          navigate("/admin/dashboard");
        } else {
          const userType = normalizedUser.userType;
          const dashboardPath = userType === "driver"
            ? "/driver/dashboard"
            : "/client/dashboard";
          navigate(dashboardPath);
        }
      } else {
        toast.error(response.message || "Erro ao cadastrar");
        throw new Error(response.message);
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logout();
      setUser(null);
      removeAuthToken();
      toast.success("Logout realizado com sucesso!");
      navigate("/");
    } catch (error) {
      // Mesmo se der erro, limpar estado local
      setUser(null);
      removeAuthToken();
      navigate("/");
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      console.log("🔄 Chamando getCurrentUser()...");
      const response: any = await getCurrentUser();
      console.log("📦 Resposta do servidor:", response);
      
      if (response && response.success) {
        const userData = response.data;
        console.log("✅ Dados do usuário atualizados:", {
          id: userData?.id,
          name: userData?.name,
          userType: userData?.userType,
          verificationStatus: userData?.verificationStatus,
          driverLicenseSubmitted: userData?.driverLicenseSubmitted,
          vehicleDocumentsSubmitted: userData?.vehicleDocumentsSubmitted,
        });
        setUser(response.data as User);
      }
    } catch (error) {
      console.error("❌ Erro ao atualizar usuário:", error);
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    refreshUser,
  };
}

