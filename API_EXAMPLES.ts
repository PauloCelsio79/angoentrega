/**
 * ============================================
 * EXEMPLOS PRÁTICOS DE USO DA API
 * ============================================
 * 
 * Este arquivo contém exemplos práticos de como usar a API
 * no front-end. Copie e adapte conforme necessário.
 */

// ============================================
// CONFIGURAÇÃO BASE
// ============================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// ============================================
// TIPOS (Copie para seu arquivo de tipos)
// ============================================

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  code?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  province: string | null;
  userType: 'client' | 'driver';
  vehicleType: 'moto' | 'carro' | 'van' | null;
  rating: number | null;
  completedDeliveries: number;
  createdAt: string;
  updatedAt: string;
}

interface Delivery {
  id: string;
  trackingCode: string;
  clientId: string;
  clientName: string | null;
  driverId: string | null;
  driverName: string | null;
  pickupAddress: string;
  deliveryAddress: string;
  packageSize: 'pequeno' | 'medio' | 'grande' | 'extra';
  offeredPrice: number;
  status: 'pending' | 'accepted' | 'pickup' | 'transit' | 'delivered' | 'cancelled';
  createdAt: string;
  // ... outros campos
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

function getAuthToken(): string | null {
  return localStorage.getItem('auth_token');
}

function setAuthToken(token: string): void {
  localStorage.setItem('auth_token', token);
}

function removeAuthToken(): void {
  localStorage.removeItem('auth_token');
}

// ============================================
// EXEMPLO 1: LOGIN SIMPLES
// ============================================

async function exemploLogin(email: string, password: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data: ApiResponse<{ token: string; user: User; expiresIn: number }> = 
      await response.json();

    if (data.success && data.data) {
      // Salvar token
      setAuthToken(data.data.token);
      
      // Salvar usuário (opcional)
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      return { success: true, user: data.data.user };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao fazer login' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão com o servidor' 
    };
  }
}

// ============================================
// EXEMPLO 2: REGISTRO
// ============================================

async function exemploRegistro(dados: {
  name: string;
  email: string;
  phone: string;
  password: string;
  province?: string;
  userType: 'client' | 'driver';
  vehicleType?: 'moto' | 'carro' | 'van';
}) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(dados),
    });

    const data: ApiResponse<{ user: User; token: string }> = 
      await response.json();

    if (data.success && data.data) {
      setAuthToken(data.data.token);
      return { success: true, user: data.data.user };
    } else {
      // Tratar erros de validação
      if (data.errors) {
        const errors = Object.values(data.errors).flat();
        return { 
          success: false, 
          message: errors.join(', ') 
        };
      }
      
      return { 
        success: false, 
        message: data.message || 'Erro ao cadastrar' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 3: CRIAR ENTREGA
// ============================================

async function exemploCriarEntrega(dados: {
  pickupAddress: string;
  pickupProvince: string;
  deliveryAddress: string;
  deliveryProvince: string;
  packageSize: 'pequeno' | 'medio' | 'grande' | 'extra';
  offeredPrice: number;
  packageDescription?: string;
  estimatedValue?: number;
  pickupLatitude?: number;
  pickupLongitude?: number;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
}) {
  const token = getAuthToken();
  
  if (!token) {
    return { 
      success: false, 
      message: 'Você precisa estar logado' 
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/deliveries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(dados),
    });

    const data: ApiResponse<Delivery> = await response.json();

    if (data.success && data.data) {
      return { 
        success: true, 
        delivery: data.data,
        trackingCode: data.data.trackingCode 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao criar entrega',
        errors: data.errors 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 4: LISTAR ENTREGAS
// ============================================

async function exemploListarEntregas(filtros?: {
  status?: string;
  page?: number;
  limit?: number;
}) {
  const token = getAuthToken();
  
  if (!token) {
    return { 
      success: false, 
      message: 'Você precisa estar logado' 
    };
  }

  // Construir query string
  const params = new URLSearchParams();
  if (filtros?.status) params.append('status', filtros.status);
  if (filtros?.page) params.append('page', filtros.page.toString());
  if (filtros?.limit) params.append('limit', filtros.limit.toString());

  const query = params.toString();

  try {
    const response = await fetch(
      `${API_BASE_URL}/deliveries${query ? `?${query}` : ''}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    const data: ApiResponse<{
      deliveries: Delivery[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }> = await response.json();

    if (data.success && data.data) {
      return { 
        success: true, 
        ...data.data 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao listar entregas' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 5: RASTREAR ENTREGA (PÚBLICO)
// ============================================

async function exemploRastrearEntrega(codigo: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/tracking/${codigo}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    const data: ApiResponse<Delivery> = await response.json();

    if (data.success && data.data) {
      return { 
        success: true, 
        delivery: data.data 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Código não encontrado' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 6: ACEITAR ENTREGA (ENTREGADOR)
// ============================================

async function exemploAceitarEntrega(deliveryId: string) {
  const token = getAuthToken();
  
  if (!token) {
    return { 
      success: false, 
      message: 'Você precisa estar logado' 
    };
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/deliveries/${deliveryId}/accept`,
      {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    const data: ApiResponse<Delivery> = await response.json();

    if (data.success) {
      return { 
        success: true, 
        message: data.message || 'Entrega aceita com sucesso' 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao aceitar entrega' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 7: ATUALIZAR STATUS DA ENTREGA
// ============================================

async function exemploAtualizarStatus(
  deliveryId: string,
  status: 'accepted' | 'pickup' | 'transit' | 'delivered',
  location?: { latitude: number; longitude: number }
) {
  const token = getAuthToken();
  
  if (!token) {
    return { 
      success: false, 
      message: 'Você precisa estar logado' 
    };
  }

  try {
    const body: any = { status };
    if (location) {
      body.latitude = location.latitude;
      body.longitude = location.longitude;
    }

    const response = await fetch(
      `${API_BASE_URL}/deliveries/${deliveryId}/status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      }
    );

    const data: ApiResponse<Delivery> = await response.json();

    if (data.success) {
      return { 
        success: true, 
        delivery: data.data,
        message: data.message 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao atualizar status' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 8: AVALIAR ENTREGA
// ============================================

async function exemploAvaliarEntrega(
  deliveryId: string,
  rating: number,
  review?: string
) {
  const token = getAuthToken();
  
  if (!token) {
    return { 
      success: false, 
      message: 'Você precisa estar logado' 
    };
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/deliveries/${deliveryId}/rate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, review }),
      }
    );

    const data: ApiResponse<{ delivery: Delivery; driverRating: number }> = 
      await response.json();

    if (data.success) {
      return { 
        success: true, 
        message: data.message || 'Avaliação registrada com sucesso' 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao avaliar entrega' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 9: OBTER ESTATÍSTICAS
// ============================================

async function exemploObterEstatisticas() {
  const token = getAuthToken();
  
  if (!token) {
    return { 
      success: false, 
      message: 'Você precisa estar logado' 
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/stats`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data: ApiResponse<any> = await response.json();

    if (data.success && data.data) {
      return { 
        success: true, 
        stats: data.data 
      };
    } else {
      return { 
        success: false, 
        message: data.message || 'Erro ao obter estatísticas' 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: 'Erro de conexão' 
    };
  }
}

// ============================================
// EXEMPLO 10: USO EM COMPONENTE REACT
// ============================================

/*
import { useState } from 'react';
import { exemploLogin } from './API_EXAMPLES';

function LoginComponent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await exemploLogin(email, password);

    if (result.success) {
      // Redirecionar ou atualizar estado
      window.location.href = '/dashboard';
    } else {
      setError(result.message || 'Erro ao fazer login');
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Senha"
        required
      />
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={loading}>
        {loading ? 'Carregando...' : 'Entrar'}
      </button>
    </form>
  );
}
*/

// ============================================
// EXEMPLO 11: FUNÇÃO GENÉRICA PARA REQUISIÇÕES
// ============================================

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    // Tratar token expirado
    if (response.status === 401) {
      removeAuthToken();
      window.location.href = '/login';
      return {
        success: false,
        message: 'Sessão expirada. Faça login novamente.',
        code: 'UNAUTHORIZED',
      };
    }

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Erro na requisição',
        errors: data.errors,
        code: data.code,
      };
    }

    return {
      success: true,
      ...data,
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro de conexão com o servidor',
      code: 'NETWORK_ERROR',
    };
  }
}

// ============================================
// EXEMPLO 12: USO COM REACT QUERY
// ============================================

/*
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './API_EXAMPLES';

// Hook para listar entregas
function useDeliveries(filters?: { status?: string; page?: number }) {
  return useQuery({
    queryKey: ['deliveries', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.page) params.append('page', filters.page.toString());
      
      const query = params.toString();
      const response = await apiRequest<{
        deliveries: Delivery[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }>(`/deliveries${query ? `?${query}` : ''}`);
      
      if (!response.success) throw new Error(response.message);
      return response.data!;
    },
  });
}

// Hook para criar entrega
function useCreateDelivery() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDeliveryRequest) => {
      const response = await apiRequest<Delivery>('/deliveries', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      
      if (!response.success) throw new Error(response.message);
      return response.data!;
    },
    onSuccess: () => {
      // Invalidar cache após criar entrega
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
    },
  });
}
*/

// ============================================
// EXPORTAR FUNÇÕES (se necessário)
// ============================================

export {
  exemploLogin,
  exemploRegistro,
  exemploCriarEntrega,
  exemploListarEntregas,
  exemploRastrearEntrega,
  exemploAceitarEntrega,
  exemploAtualizarStatus,
  exemploAvaliarEntrega,
  exemploObterEstatisticas,
  apiRequest,
  getAuthToken,
  setAuthToken,
  removeAuthToken,
};
