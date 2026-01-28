// ============================================
// SERVIÇO DE API - FRONT-END
// ============================================

import type {
  // Autenticação
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  // Usuário
  User,
  UpdateProfileRequest,
  UpdateProfileResponse,
  // Entregas
  Delivery,
  CreateDeliveryRequest,
  CreateDeliveryResponse,
  GetDeliveriesRequest,
  GetDeliveriesResponse,
  GetDeliveryResponse,
  // Rastreamento
  TrackingResponse,
  UpdateDeliveryStatusRequest,
  UpdateDeliveryStatusResponse,
  // Aceitar Entrega
  AcceptDeliveryRequest,
  AcceptDeliveryResponse,
  // Avaliação
  RateDeliveryRequest,
  RateDeliveryResponse,
  // Entregas Disponíveis
  GetAvailableDeliveriesRequest,
  GetAvailableDeliveriesResponse,
  // Estatísticas
  GetStatsResponse,
  // Admin
  AdminDashboardResponse,
  GetAdminUsersRequest,
  AdminUsersResponse,
  AdminUserDetailsResponse,
  ToggleBlockUserResponse,
  ListPendingDriversResponse,
  GetDriverDocumentsResponse,
  ApproveDriverResponse,
  RejectDriverResponse,
  // Documentos do Entregador
  DriverDocumentStatus,
  UploadDriverLicenseRequest,
  UploadVehicleDocumentsRequest,
  DriverDocumentUploadResponse,
  GetDriverDocumentStatusResponse,
  PendingDriverDocuments,
  ListPendingDriverDocumentsResponse,
  AdminGetAllDriverDocumentsResponse,
  ApproveDriverDocumentsRequest,
  RejectDriverDocumentsRequest,
  ApproveDriverDocumentsResponse,
  RejectDriverDocumentsResponse,
  // Erros
  ApiError,
  ApiResponse,
} from "@/types/api";

// ============================================
// CONFIGURAÇÃO
// ============================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Obtém o token de autenticação do localStorage
 */
function getAuthToken(): string | null {
  return localStorage.getItem("auth_token");
}

/**
 * Salva o token de autenticação no localStorage
 */
function setAuthToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

/**
 * Remove o token de autenticação do localStorage
 */
function removeAuthToken(): void {
  localStorage.removeItem("auth_token");
}

/**
 * Faz uma requisição HTTP
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: HeadersInit = {
    "Accept": "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    console.log(`📡 Requisição: ${options.method || 'GET'} ${endpoint}`);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
    
    console.log(`📊 Status: ${response.status} para ${endpoint}`);

    // Se não houver conteúdo, retornar sucesso vazio
    if (response.status === 204) {
      return { success: true } as ApiResponse<T>;
    }

    // Tentar parsear JSON, mas tratar erros de parse
    let data: any;
    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    
    try {
      if (isJson) {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } else {
        const text = await response.text();
        data = { message: text || `Erro ${response.status} do servidor` };
      }
    } catch (parseError) {
      data = {
        message: `Erro ${response.status}: Resposta inválida do servidor`,
      };
    }

    // Tratar token expirado ou não autorizado
    if (response.status === 401) {
      removeAuthToken();
      console.error("❌ Erro 401 em:", endpoint);
      console.error("Resposta do servidor:", data);
      // Não redirecionar automaticamente - deixar o componente tratar
      return {
        success: false,
        message: data.message || "Sessão expirada. Faça login novamente.",
        code: "UNAUTHORIZED",
      } as ApiError;
    }

    if (!response.ok) {
      // Mensagens mais específicas para erros comuns
      let errorMessage = data.message || "Erro ao processar requisição";
      
      if (response.status === 500) {
        // Se a mensagem contém detalhes do erro do Laravel, usar ela
        if (data.message) {
          errorMessage = data.message;
          
          // Adicionar informações adicionais se disponíveis
          if (data.file && data.line) {
            errorMessage += `\n\nArquivo: ${data.file}\nLinha: ${data.line}`;
          }
        } else {
          errorMessage = 
            "Erro interno do servidor (500). " +
            "O endpoint /api/admin/users não está funcionando corretamente no backend. " +
            "Verifique os logs do Laravel em storage/logs/laravel.log";
        }
        
        // Log detalhado para debug (apenas em desenvolvimento)
        if (import.meta.env.DEV) {
          console.error("Erro 500 no endpoint:", endpoint);
          console.error("Resposta do servidor:", data);
          if (data.file && data.line) {
            console.error(`Erro em: ${data.file}:${data.line}`);
          }
        }
      } else if (response.status === 403) {
        errorMessage = data.message || "Acesso negado. Você não tem permissão para esta ação.";
      } else if (response.status === 404) {
        errorMessage = data.message || "Recurso não encontrado.";
      }
      
      return {
        success: false,
        message: errorMessage,
        errors: data.errors,
        code: data.code || `HTTP_${response.status}`,
      } as ApiError;
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Erro de conexão",
      code: "NETWORK_ERROR",
    } as ApiError;
  }
}

// ============================================
// AUTENTICAÇÃO
// ============================================

/**
 * Faz login do usuário
 * POST /auth/login
 */
export async function login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
  const response = await request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  if (response.success) {
    setAuthToken(response.data.token);
  }

  return response;
}

/**
 * Registra um novo usuário
 * POST /auth/register
 */
export async function register(
  userData: RegisterRequest
): Promise<ApiResponse<RegisterResponse>> {
  // Se for entregador e tiver arquivos, usar FormData
  const hasFiles = userData.userType === "driver" && 
    (userData.idFront || userData.idBack || userData.facePhoto);

  let body: FormData | string;
  let headers: HeadersInit = {};

  if (hasFiles) {
    // Usar FormData para upload de arquivos
    const formData = new FormData();
    formData.append("name", userData.name);
    formData.append("email", userData.email);
    formData.append("phone", userData.phone);
    formData.append("password", userData.password);
    formData.append("province", userData.province);
    formData.append("userType", userData.userType);
    
    if (userData.vehicleType) {
      formData.append("vehicleType", userData.vehicleType);
    }
    
    if (userData.idFront) {
      formData.append("idFront", userData.idFront);
    }
    if (userData.idBack) {
      formData.append("idBack", userData.idBack);
    }
    if (userData.facePhoto) {
      formData.append("facePhoto", userData.facePhoto);
    }

    body = formData;
    // Não definir Content-Type para FormData - o browser define automaticamente
  } else {
    // Usar JSON para clientes
    body = JSON.stringify(userData);
    headers["Content-Type"] = "application/json";
  }

  const token = getAuthToken();
  const requestHeaders: HeadersInit = {
    "Accept": "application/json",
    ...headers,
  };

  if (token) {
    requestHeaders["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: requestHeaders,
      body,
    });

    if (response.status === 204) {
      return { success: true } as ApiResponse<RegisterResponse>;
    }

    const data = await response.json();

    if (response.status === 401) {
      removeAuthToken();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return {
        success: false,
        message: "Sessão expirada. Faça login novamente.",
        code: "UNAUTHORIZED",
      } as ApiError;
    }

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Erro ao processar requisição",
        errors: data.errors,
        code: data.code || `HTTP_${response.status}`,
      } as ApiError;
    }

    // Para entregadores, pode não ter token (aguardando aprovação)
    if (data.success && data.data?.token) {
      setAuthToken(data.data.token);
    }

    return data;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Erro de conexão";
    
    // Mensagem mais específica para erro de conexão
    if (errorMessage.includes("Failed to fetch") || errorMessage.includes("ERR_CONNECTION_REFUSED")) {
      return {
        success: false,
        message: "Não foi possível conectar ao servidor. Verifique se o backend está rodando em http://localhost:8000",
        code: "NETWORK_ERROR",
      } as ApiError;
    }
    
    return {
      success: false,
      message: errorMessage,
      code: "NETWORK_ERROR",
    } as ApiError;
  }
}

/**
 * Faz logout do usuário
 * POST /auth/logout
 */
export async function logout(): Promise<ApiResponse<{ success: boolean; message: string }>> {
  const response = await request<{ success: boolean; message: string }>("/auth/logout", {
    method: "POST",
  });

  if (response.success) {
    removeAuthToken();
  }

  return response;
}

/**
 * Verifica se o token é válido e obtém dados do usuário
 * GET /auth/me
 * 
 * A API retorna: { success: true, data: User }
 * Mas precisamos retornar: ApiResponse<User>
 */
export async function getCurrentUser(): Promise<ApiResponse<User>> {
  const response = await request<{ success: boolean; data: User }>("/auth/me");
  
  if (response.success && response.data) {
    // Se a resposta tem success e data, extrair o User de dentro
    // A API pode retornar { success: true, data: { success: true, data: User } }
    // ou { success: true, data: User }
    const userData = (response.data as any).data || response.data;
    return ({
      success: true,
      data: userData as User,
    } as unknown) as ApiResponse<User>;
  }
  
  return response as ApiError;
}

// ============================================
// USUÁRIO
// ============================================

/**
 * Atualiza o perfil do usuário
 * PUT /users/profile
 */
export async function updateProfile(
  data: UpdateProfileRequest
): Promise<ApiResponse<UpdateProfileResponse>> {
  return request<UpdateProfileResponse>("/users/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Obtém dados de um usuário específico
 * GET /users/:id
 */
export async function getUser(userId: string): Promise<ApiResponse<{ success: boolean; data: User }>> {
  return request<{ success: boolean; data: User }>(`/users/${userId}`);
}

// ============================================
// ENTREGAS
// ============================================

/**
 * Cria uma nova entrega
 * POST /deliveries
 */
export async function createDelivery(
  data: CreateDeliveryRequest
): Promise<ApiResponse<CreateDeliveryResponse>> {
  return request<CreateDeliveryResponse>("/deliveries", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Obtém lista de entregas
 * GET /deliveries
 */
export async function getDeliveries(
  params?: GetDeliveriesRequest
): Promise<ApiResponse<GetDeliveriesResponse>> {
  const queryParams = new URLSearchParams();
  
  if (params?.status) queryParams.append("status", params.status);
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());
  if (params?.userId) queryParams.append("userId", params.userId);

  const queryString = queryParams.toString();
  const endpoint = `/deliveries${queryString ? `?${queryString}` : ""}`;

  return request<GetDeliveriesResponse>(endpoint);
}

/**
 * Obtém as entregas do cliente autenticado
 * GET /client/deliveries (recomendado)
 */
export async function getClientDeliveries(
  params?: Omit<GetDeliveriesRequest, 'userId'>
): Promise<ApiResponse<GetDeliveriesResponse>> {
  const queryParams = new URLSearchParams();
  
  if (params?.status) queryParams.append("status", params.status);
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());

  const queryString = queryParams.toString();
  const endpoint = `/client/deliveries${queryString ? `?${queryString}` : ""}`;

  return request<GetDeliveriesResponse>(endpoint);
}

/**
 * Obtém uma entrega específica
 * GET /deliveries/:id
 */
export async function getDelivery(deliveryId: string): Promise<ApiResponse<GetDeliveryResponse>> {
  return request<GetDeliveryResponse>(`/deliveries/${deliveryId}`);
}

/**
 * Cancela uma entrega
 * POST /deliveries/:id/cancel
 */
export async function cancelDelivery(
  deliveryId: string,
  reason?: string
): Promise<ApiResponse<{ success: boolean; message: string; data: Delivery }>> {
  return request<{ success: boolean; message: string; data: Delivery }>(
    `/deliveries/${deliveryId}/cancel`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    }
  );
}

// ============================================
// RASTREAMENTO
// ============================================

/**
 * Rastreia uma entrega pelo código de rastreamento
 * GET /tracking/:code
 */
export async function trackDelivery(trackingCode: string): Promise<ApiResponse<TrackingResponse>> {
  return request<TrackingResponse>(`/tracking/${trackingCode}`);
}

/**
 * Atualiza o status de uma entrega
 * PUT /deliveries/:id/status
 */
export async function updateDeliveryStatus(
  deliveryId: string,
  data: UpdateDeliveryStatusRequest
): Promise<ApiResponse<UpdateDeliveryStatusResponse>> {
  return request<UpdateDeliveryStatusResponse>(`/deliveries/${deliveryId}/status`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// ============================================
// ACEITAR ENTREGA (ENTREGADORES)
// ============================================

/**
 * Aceita uma entrega disponível
 * POST /deliveries/:id/accept
 */
export async function acceptDelivery(
  deliveryId: string
): Promise<ApiResponse<AcceptDeliveryResponse>> {
  return request<AcceptDeliveryResponse>(`/deliveries/${deliveryId}/accept`, {
    method: "POST",
  });
}

// ============================================
// ENTREGAS DISPONÍVEIS (PARA ENTREGADORES)
// ============================================

/**
 * Obtém entregas disponíveis para aceitar
 * GET /deliveries/available
 */
export async function getAvailableDeliveries(
  params?: GetAvailableDeliveriesRequest
): Promise<ApiResponse<GetAvailableDeliveriesResponse>> {
  const queryParams = new URLSearchParams();
  
  if (params?.province) queryParams.append("province", params.province);
  if (params?.maxDistance) queryParams.append("maxDistance", params.maxDistance.toString());
  if (params?.minPrice) queryParams.append("minPrice", params.minPrice.toString());
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());

  const queryString = queryParams.toString();
  const endpoint = `/deliveries/available${queryString ? `?${queryString}` : ""}`;

  return request<GetAvailableDeliveriesResponse>(endpoint);
}

// ============================================
// AVALIAÇÃO
// ============================================

/**
 * Avalia uma entrega concluída
 * POST /deliveries/:id/rate
 */
export async function rateDelivery(
  data: RateDeliveryRequest
): Promise<ApiResponse<RateDeliveryResponse>> {
  return request<RateDeliveryResponse>(`/deliveries/${data.deliveryId}/rate`, {
    method: "POST",
    body: JSON.stringify({
      rating: data.rating,
      review: data.review,
    }),
  });
}

// ============================================
// ESTATÍSTICAS
// ============================================

/**
 * Obtém estatísticas do usuário
 * GET /stats
 */
export async function getStats(): Promise<ApiResponse<GetStatsResponse>> {
  return request<GetStatsResponse>("/stats");
}

// ============================================
// ADMIN
// ============================================

/**
 * Lista entregadores pendentes de verificação
 * GET /admin/drivers/pending
 */
export async function listPendingDrivers(params?: {
  search?: string;
  page?: number;
  perPage?: number;
}): Promise<ApiResponse<ListPendingDriversResponse>> {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append("search", params.search);
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.perPage) queryParams.append("perPage", params.perPage.toString());

  const queryString = queryParams.toString();
  const endpoint = `/admin/drivers/pending${queryString ? `?${queryString}` : ""}`;
  return request<ListPendingDriversResponse>(endpoint);
}

/**
 * Obtém URLs dos documentos do entregador
 * GET /admin/drivers/:id/documents
 */
export async function getDriverDocuments(driverId: string): Promise<ApiResponse<any>> {
  return request<GetDriverDocumentsResponse>(`/admin/drivers/${driverId}/documents`);
}

/**
 * Aprova um entregador
 * POST /admin/drivers/:id/approve
 */
export async function approveDriver(driverId: string): Promise<ApiResponse<any>> {
  return request<ApproveDriverResponse>(`/admin/drivers/${driverId}/approve`, {
    method: "POST",
  });
}

/**
 * Rejeita um entregador (requer reason)
 * POST /admin/drivers/:id/reject
 */
export async function rejectDriver(driverId: string, reason: string): Promise<ApiResponse<any>> {
  return request<RejectDriverResponse>(`/admin/drivers/${driverId}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

/**
 * Obtém dados do dashboard administrativo
 * GET /admin/dashboard
 */
export async function getAdminDashboard(): Promise<ApiResponse<AdminDashboardResponse>> {
  return request<AdminDashboardResponse>("/admin/dashboard");
}

/**
 * Lista todos os usuários (com filtros)
 * GET /admin/users
 */
export async function getAdminUsers(
  params?: GetAdminUsersRequest
): Promise<ApiResponse<AdminUsersResponse>> {
  const queryParams = new URLSearchParams();

  if (params?.userType) queryParams.append("userType", params.userType);
  if (params?.isBlocked !== undefined) queryParams.append("isBlocked", params.isBlocked.toString());
  if (params?.search) queryParams.append("search", params.search);
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.perPage) queryParams.append("perPage", params.perPage.toString());

  const queryString = queryParams.toString();
  const endpoint = `/admin/users${queryString ? `?${queryString}` : ""}`;

  return request<AdminUsersResponse>(endpoint);
}

/**
 * Obtém detalhes de um usuário específico
 * GET /admin/users/:id
 */
export async function getAdminUserDetails(
  userId: string
): Promise<ApiResponse<AdminUserDetailsResponse>> {
  return request<AdminUserDetailsResponse>(`/admin/users/${userId}`);
}

/**
 * Bloqueia ou desbloqueia um usuário
 * POST /admin/users/:id/toggle-block
 */
export async function toggleBlockUser(
  userId: string
): Promise<ApiResponse<ToggleBlockUserResponse>> {
  return request<ToggleBlockUserResponse>(`/admin/users/${userId}/toggle-block`, {
    method: "POST",
  });
}

// ============================================
// DOCUMENTOS DO ENTREGADOR
// ============================================

/**
 * Upload de Carta de Condução do Entregador
 * POST /drivers/documents/license
 */
export async function uploadDriverLicense(
  licenseFront: File,
  licenseBack: File
): Promise<ApiResponse<DriverDocumentUploadResponse>> {
  const formData = new FormData();
  formData.append("licenseFront", licenseFront);
  formData.append("licenseBack", licenseBack);

  return request<DriverDocumentUploadResponse>(`/drivers/documents/license`, {
    method: "POST",
    body: formData,
  });
}

/**
 * Upload de Documentos do Veículo
 * POST /drivers/documents/vehicle
 */
export async function uploadVehicleDocuments(
  vehiclePhotoFront: File,
  vehiclePhotoSide: File,
  vehiclePhotoBack: File,
  vehicleRegistrationNumber: string,
  vehicleRegistrationDocument: File
): Promise<ApiResponse<DriverDocumentUploadResponse>> {
  const formData = new FormData();
  formData.append("vehiclePhotoFront", vehiclePhotoFront);
  formData.append("vehiclePhotoSide", vehiclePhotoSide);
  formData.append("vehiclePhotoBack", vehiclePhotoBack);
  formData.append("vehicleRegistrationNumber", vehicleRegistrationNumber);
  formData.append("vehicleRegistrationDocument", vehicleRegistrationDocument);

  return request<DriverDocumentUploadResponse>(`/drivers/documents/vehicle`, {
    method: "POST",
    body: formData,
  });
}

/**
 * Consultar Status de Documentos do Entregador
 * GET /drivers/documents/status
 */
export async function getDriverDocumentStatus(): Promise<ApiResponse<GetDriverDocumentStatusResponse>> {
  return request<GetDriverDocumentStatusResponse>(`/drivers/documents/status`);
}

/**
 * Listar Documentos Pendentes de Verificação (Admin)
 * GET /admin/drivers/documents/pending
 */
export async function listPendingDriverDocuments(
  search?: string,
  submissionStatus?: string,
  page: number = 1,
  perPage: number = 10
): Promise<ApiResponse<ListPendingDriverDocumentsResponse>> {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (submissionStatus) params.append("submissionStatus", submissionStatus);
  params.append("page", page.toString());
  params.append("perPage", perPage.toString());

  return request<ListPendingDriverDocumentsResponse>(
    `/admin/drivers/documents/pending?${params.toString()}`
  );
}

/**
 * Obter Todos os Documentos de um Entregador (Admin)
 * GET /admin/drivers/:id/all-documents
 */
export async function getAdminDriverDocuments(
  driverId: string
): Promise<ApiResponse<AdminGetAllDriverDocumentsResponse>> {
  return request<AdminGetAllDriverDocumentsResponse>(
    `/admin/drivers/${driverId}/all-documents`
  );
}

/**
 * Aprovar Documentos de um Entregador (Admin)
 * POST /admin/drivers/:id/documents/approve
 */
export async function approveDriverDocuments(
  driverId: string,
  reason?: string
): Promise<ApiResponse<ApproveDriverDocumentsResponse>> {
  return request<ApproveDriverDocumentsResponse>(
    `/admin/drivers/${driverId}/documents/approve`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    }
  );
}

/**
 * Rejeitar Documentos de um Entregador (Admin)
 * POST /admin/drivers/:id/documents/reject
 */
export async function rejectDriverDocuments(
  driverId: string,
  reason: string
): Promise<ApiResponse<RejectDriverDocumentsResponse>> {
  return request<RejectDriverDocumentsResponse>(
    `/admin/drivers/${driverId}/documents/reject`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    }
  );
}

// ============================================
// EXPORTAR FUNÇÕES DE AUTENTICAÇÃO
// ============================================

export { getAuthToken, setAuthToken, removeAuthToken };
