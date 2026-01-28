// Tipos específicos para Admin (temporário até conseguir atualizar api.ts)
import type { User, Delivery } from "./api";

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
