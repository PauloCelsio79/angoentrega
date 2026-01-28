# 🛡️ Configuração do Frontend Admin

## Arquivos Criados

✅ **Páginas do Admin:**
- `src/pages/admin/Dashboard.tsx` - Dashboard com métricas completas
- `src/pages/admin/Users.tsx` - Lista de usuários com filtros
- `src/pages/admin/UserDetails.tsx` - Detalhes do usuário

✅ **Componentes:**
- `src/components/AdminProtectedRoute.tsx` - Rota protegida para admin

✅ **Tipos e API:**
- `src/types/admin.ts` - Tipos TypeScript para admin
- `src/lib/adminApi.ts` - Funções de API para admin

## Alterações Necessárias

### 1. Atualizar `src/types/api.ts`

Adicione os campos `isAdmin` e `isBlocked` na interface `User`:

```typescript
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  province: string;
  userType: UserType;
  vehicleType?: VehicleType;
  rating?: number;
  completedDeliveries?: number;
  isAdmin?: boolean; // ADICIONAR ESTA LINHA
  isBlocked?: boolean; // ADICIONAR ESTA LINHA
  createdAt: string;
  updatedAt: string;
}
```

E adicione no final do arquivo (antes de `ApiError`):

```typescript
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
```

### 2. Atualizar `src/lib/api.ts`

Adicione no final do arquivo (antes de `export { getAuthToken, setAuthToken, removeAuthToken }`):

```typescript
// ============================================
// ADMIN
// ============================================

import type {
  AdminDashboardResponse,
  GetAdminUsersRequest,
  AdminUsersResponse,
  AdminUserDetailsResponse,
  ToggleBlockUserResponse,
} from "@/types/api";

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
```

### 3. Atualizar `src/components/ProtectedRoute.tsx`

Adicione a verificação de admin antes da verificação de `allowedUserTypes`:

```typescript
  // Verificar se é admin - admins têm acesso a tudo
  if (user.isAdmin) {
    return <>{children}</>;
  }

  if (allowedUserTypes && !allowedUserTypes.includes(user.userType)) {
    // ... resto do código
  }
```

### 4. Atualizar `src/hooks/useAuth.ts`

No método `handleLogin`, atualize o redirecionamento:

```typescript
        const userData = response.data.user || response.data;
        setUser(userData);
        toast.success("Login realizado com sucesso!");
        // Redirect based on user type or admin
        if (userData.isAdmin) {
          navigate("/admin/dashboard");
        } else {
          const userType = userData.userType || (response.data as any).userType;
          const dashboardPath = userType === "driver" 
            ? "/driver/dashboard" 
            : "/client/dashboard";
          navigate(dashboardPath);
        }
```

E no método `handleRegister`, faça a mesma alteração.

### 5. Atualizar `src/App.tsx`

Adicione os imports:

```typescript
// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminUserDetails from "./pages/admin/UserDetails";
```

E adicione as rotas (antes das rotas legacy):

```typescript
          {/* Protected Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/:id"
            element={
              <ProtectedRoute>
                <AdminUserDetails />
              </ProtectedRoute>
            }
          />
```

## Alternativa: Usar AdminProtectedRoute

Se preferir usar o componente `AdminProtectedRoute` separado, use nas rotas admin:

```typescript
import { AdminProtectedRoute } from "@/components/AdminProtectedRoute";

// ...

<Route
  path="/admin/dashboard"
  element={
    <AdminProtectedRoute>
      <AdminDashboard />
    </AdminProtectedRoute>
  }
/>
```

## Funcionalidades Implementadas

✅ Dashboard administrativo com:
- Métricas de usuários (total, clientes, entregadores, bloqueados)
- Métricas de entregas (total, pendentes, em progresso, concluídas, canceladas)
- Métricas financeiras (receita total, receita do mês, crescimento)
- Gráficos (entregas por status, usuários por tipo)
- Top 5 entregadores
- Últimas entregas

✅ Lista de usuários com:
- Filtros (tipo, status bloqueado, busca)
- Paginação
- Ações (ver detalhes, bloquear/desbloquear)

✅ Detalhes do usuário com:
- Informações completas
- Estatísticas (entregas, ganhos/gastos, avaliações)
- Últimas entregas
- Ação de bloquear/desbloquear

## Próximos Passos

1. Execute as alterações nos arquivos mencionados acima
2. Teste o login como admin
3. Verifique se o redirecionamento funciona corretamente
4. Teste todas as funcionalidades do painel admin
