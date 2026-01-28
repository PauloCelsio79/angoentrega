// ============================================
// TIPOS E INTERFACES DA API
// ============================================

// Tipos de Usuário
export type UserType = "client" | "driver";
export type VehicleType = "moto" | "carro" | "van";
export type DeliveryStatus = "pending" | "accepted" | "pickup" | "transit" | "delivered" | "cancelled";
export type VerificationStatus = "pending" | "approved" | "rejected";

// ============================================
// AUTENTICAÇÃO
// ============================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
    expiresIn: number; // segundos
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  province: string;
  userType: UserType;
  vehicleType?: VehicleType; // Apenas para entregadores
  // Uploads obrigatórios quando userType=driver (multipart/form-data)
  idFront?: File;
  idBack?: File;
  facePhoto?: File;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

// ============================================
// USUÁRIO
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  province: string;
  userType: UserType;
  vehicleType?: VehicleType;
  rating?: number; // Para entregadores
  completedDeliveries?: number; // Para entregadores
  isAdmin?: boolean;   // ADICIONAR
  isBlocked?: boolean; // ADICIONAR
  verificationStatus?: VerificationStatus;
  verificationRejectedReason?: string | null;
  // Campos de documentos do entregador
  driverLicenseSubmitted?: boolean;
  vehicleDocumentsSubmitted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DriverDocuments {
  idFront: string;
  idBack: string;
  facePhoto: string;
}

export interface PendingDriver extends User {
  verificationStatus: VerificationStatus;
  isVerified?: boolean;
  documents?: DriverDocuments;
}

export interface ListPendingDriversResponse {
  success: boolean;
  data: PendingDriver[];
  pagination?: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface GetDriverDocumentsResponse {
  success: boolean;
  data: {
    driver: {
      id: string | number;
      name: string;
      email: string;
      verificationStatus: VerificationStatus;
      rejectedReason?: string | null;
    };
    documents: DriverDocuments;
  };
}

export interface ApproveDriverResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    verificationStatus: VerificationStatus;
    isVerified: boolean;
  };
}

export interface RejectDriverResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    verificationStatus: VerificationStatus;
    verificationRejectedReason?: string;
    isVerified: boolean;
  };
}

// ============================================
// VERIFICAÇÃO DE DOCUMENTOS DO ENTREGADOR
// ============================================

export interface DriverDocumentStatus {
  driverLicenseFront?: string;
  driverLicenseBack?: string;
  driverLicenseSubmitted: boolean;
  vehiclePhotoFront?: string;
  vehiclePhotoSide?: string;
  vehiclePhotoBack?: string;
  vehicleRegistrationNumber?: string;
  vehicleRegistrationDocument?: string;
  vehicleDocumentsSubmitted: boolean;
  verificationStatus: VerificationStatus;
  verificationRejectedReason?: string | null;
  verificationCompletedAt?: string;
}

export interface UploadDriverLicenseRequest {
  licenseFront: File;
  licenseBack: File;
}

export interface UploadVehicleDocumentsRequest {
  vehiclePhotoFront: File;
  vehiclePhotoSide: File;
  vehiclePhotoBack: File;
  vehicleRegistrationNumber: string;
  vehicleRegistrationDocument: File;
}

export interface DriverDocumentUploadResponse {
  success: boolean;
  message: string;
  data: DriverDocumentStatus;
}

export interface GetDriverDocumentStatusResponse {
  success: boolean;
  data: DriverDocumentStatus;
}

export interface PendingDriverDocuments {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType?: string;
  driverLicenseSubmitted: boolean;
  vehicleDocumentsSubmitted: boolean;
  verificationStatus: VerificationStatus;
}

export interface ListPendingDriverDocumentsResponse {
  success: boolean;
  data: PendingDriverDocuments[];
  pagination?: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface AdminGetAllDriverDocumentsResponse {
  success: boolean;
  data: {
    driver: {
      id: string;
      name: string;
      email: string;
      phone: string;
      vehicleType?: string;
    };
    documents: DriverDocumentStatus;
  };
}

export interface ApproveDriverDocumentsRequest {
  reason?: string;
}

export interface RejectDriverDocumentsRequest {
  reason: string;
}

export interface ApproveDriverDocumentsResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    verificationStatus: VerificationStatus;
  };
}

export interface RejectDriverDocumentsResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    verificationStatus: VerificationStatus;
    verificationRejectedReason: string;
  };
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  province?: string;
  vehicleType?: VehicleType;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: User;
}

// ============================================
// ENTREGAS
// ============================================

export interface Delivery {
  id: string;
  trackingCode: string; // Ex: ANG-2024-001234
  clientId: string;
  clientName: string;
  clientPhone: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  pickupAddress: string;
  pickupProvince: string;
  pickupLatitude?: number;
  pickupLongitude?: number;
  deliveryAddress: string;
  deliveryProvince: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  packageSize: "pequeno" | "medio" | "grande" | "extra";
  packageDescription: string;
  estimatedValue: number;
  offeredPrice: number;
  finalPrice?: number;
  status: DeliveryStatus;
  currentLatitude?: number; // Localização atual do entregador
  currentLongitude?: number;
  estimatedTime?: string; // Tempo estimado de entrega
  createdAt: string;
  acceptedAt?: string;
  pickedUpAt?: string;
  inTransitAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  rating?: number; // Avaliação do cliente
  review?: string; // Comentário do cliente
}

export interface CreateDeliveryRequest {
  pickupAddress: string;
  pickupProvince: string;
  pickupLatitude?: number;
  pickupLongitude?: number;
  deliveryAddress: string;
  deliveryProvince: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  packageSize: "pequeno" | "medio" | "grande" | "extra";
  packageDescription: string;
  estimatedValue: number;
  offeredPrice: number;
}

export interface CreateDeliveryResponse {
  success: boolean;
  message: string;
  data: Delivery;
}

export interface GetDeliveriesRequest {
  status?: DeliveryStatus;
  page?: number;
  limit?: number;
  userId?: string; // Para filtrar entregas do usuário
}

export interface GetDeliveriesResponse {
  success: boolean;
  data: {
    deliveries: Delivery[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface GetDeliveryResponse {
  success: boolean;
  data: Delivery;
}

// ============================================
// RASTREAMENTO
// ============================================

export interface TrackingResponse {
  success: boolean;
  data: Delivery;
}

export interface UpdateDeliveryStatusRequest {
  status: DeliveryStatus;
  latitude?: number;
  longitude?: number;
  cancellationReason?: string;
}

export interface UpdateDeliveryStatusResponse {
  success: boolean;
  message: string;
  data: Delivery;
}

// ============================================
// ACEITAR ENTREGA (ENTREGADORES)
// ============================================

export interface AcceptDeliveryRequest {
  deliveryId: string;
}

export interface AcceptDeliveryResponse {
  success: boolean;
  message: string;
  data: Delivery;
}

// ============================================
// AVALIAÇÃO
// ============================================

export interface RateDeliveryRequest {
  deliveryId: string;
  rating: number; // 1-5
  review?: string;
}

export interface RateDeliveryResponse {
  success: boolean;
  message: string;
  data: {
    delivery: Delivery;
    driverRating?: number; // Nova média do entregador
  };
}

// ============================================
// ENTREGAS DISPONÍVEIS (PARA ENTREGADORES)
// ============================================

export interface GetAvailableDeliveriesRequest {
  province?: string;
  maxDistance?: number; // em km
  minPrice?: number;
  page?: number;
  limit?: number;
}

export interface GetAvailableDeliveriesResponse {
  success: boolean;
  data: {
    deliveries: Delivery[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ============================================
// ESTATÍSTICAS
// ============================================

export interface DriverStats {
  totalDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  totalEarnings: number;
  averageRating: number;
  thisMonthEarnings: number;
  thisMonthDeliveries: number;
}

export interface ClientStats {
  totalDeliveries: number;
  pendingDeliveries: number;
  completedDeliveries: number;
  totalSpent: number;
  thisMonthDeliveries: number;
  thisMonthSpent: number;
}

export interface GetStatsResponse {
  success: boolean;
  data: DriverStats | ClientStats;
}


// ============================================
// ADMIN
// ============================================

export interface AdminDashboardData {
  users: {
    total: number;
    clients: number;
    drivers: number;
    blocked: number;
    byType: {
      client: number;
      driver: number;
    };
  };
  deliveries: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    byStatus: {
      pending: number;
      accepted: number;
      pickup: number;
      transit: number;
      delivered: number;
      cancelled: number;
    };
  };
  financial: {
    totalRevenue: number;
    thisMonthRevenue: number;
    lastMonthRevenue: number;
    revenueGrowth: number;
  };
  thisMonth: {
    deliveries: number;
    newUsers: number;
  };
  metrics: {
    averageDeliveryTimeHours: number;
  };
  topDrivers: Array<{
    id: string;
    name: string;
    completedDeliveries: number;
    totalEarnings: number;
    averageRating: number;
  }>;
  recentDeliveries: Delivery[];
}

export interface AdminDashboardResponse {
  success: boolean;
  data: AdminDashboardData;
}

export interface GetAdminUsersRequest {
  userType?: "client" | "driver";
  isBlocked?: boolean;
  search?: string;
  page?: number;
  perPage?: number;
}

export interface AdminUserDetails {
  user: User;
  stats: {
    totalDeliveries: number;
    completedDeliveries: number;
    totalEarnings?: number;
    totalSpent?: number;
    averageRating?: number;
  };
  recentDeliveries: Delivery[];
}

export interface AdminUserDetailsResponse {
  success: boolean;
  data: AdminUserDetails;
}

export interface AdminUsersResponse {
  success: boolean;
  data: {
    users: User[];
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface ToggleBlockUserResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    isBlocked: boolean;
  };
}

// ============================================
// RESPOSTAS DE ERRO
// ============================================

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>; // Validação de campos
  code?: string; // Código de erro específico
}

// ============================================
// RESPOSTA GENÉRICA
// ============================================

export type ApiResponse<T> = T | ApiError;

