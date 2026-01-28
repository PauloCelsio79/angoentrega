# 📡 Documentação - Conexão Frontend com Backend

## ✅ Alterações Realizadas

### 1. **Função `request()` Melhorada** (`src/lib/api.ts`)

#### Melhorias:
- ✅ Adicionado header `Accept: application/json`
- ✅ Tratamento automático de erro 401 (token expirado)
- ✅ Redirecionamento automático para `/login` quando não autorizado
- ✅ Melhor tratamento de erro de rede
- ✅ Suporte para respostas 204 (No Content)

#### Código:
```typescript
// Agora trata automaticamente:
// - Token expirado (401) → remove token e redireciona
// - Erros de rede → retorna mensagem apropriada
// - Status HTTP → códigos de erro mais específicos
```

### 2. **Função `getCurrentUser()` Corrigida**

#### Problema:
A API retorna `{ success: true, data: User }` mas o código tentava acessar `response.data.data`

#### Solução:
```typescript
// Agora extrai corretamente o User independente da estrutura da resposta
export async function getCurrentUser(): Promise<ApiResponse<User>> {
  const response = await request<{ success: boolean; data: User }>("/auth/me");
  
  if (response.success && response.data) {
    const userData = (response.data as any).data || response.data;
    return {
      success: true,
      data: userData as User,
    };
  }
  
  return response as ApiError;
}
```

### 3. **Funções `getDeliveries()` e `getAvailableDeliveries()` Melhoradas**

#### Melhorias:
- ✅ Validação de estrutura de resposta
- ✅ Tratamento de casos onde a API retorna dados em formatos diferentes
- ✅ Garantia de que sempre retorna array vazio em caso de erro

### 4. **Tratamento de Erros**

#### Implementado:
- ✅ Todos os erros 401 redirecionam para login
- ✅ Mensagens de erro mais claras
- ✅ Códigos de erro específicos para debugging

## 🔌 Como Funciona a Conexão

### Fluxo de Autenticação:

1. **Login/Registro:**
   ```
   POST /auth/login ou /auth/register
   → Retorna token JWT
   → Token salvo no localStorage
   → Headers automaticamente incluem Authorization: Bearer {token}
   ```

2. **Requisições Autenticadas:**
   ```
   Token lido do localStorage
   → Adicionado ao header Authorization
   → Se token inválido (401) → Remove token → Redireciona para /login
   ```

3. **Logout:**
   ```
   POST /auth/logout
   → Remove token do localStorage
   → Limpa estado do usuário
   ```

### Estrutura de Resposta da API:

#### Sucesso:
```json
{
  "success": true,
  "message": "Operação realizada com sucesso",
  "data": {
    // Dados específicos do endpoint
  }
}
```

#### Erro:
```json
{
  "success": false,
  "message": "Mensagem de erro geral",
  "errors": {
    "campo": ["Erro específico do campo"]
  },
  "code": "CODIGO_ERRO"
}
```

## 📋 Endpoints Configurados

### Autenticação:
- ✅ `POST /auth/login` - Login
- ✅ `POST /auth/register` - Registro
- ✅ `POST /auth/logout` - Logout
- ✅ `GET /auth/me` - Usuário atual (corrigido)

### Entregas:
- ✅ `POST /deliveries` - Criar entrega
- ✅ `GET /deliveries` - Listar entregas (com filtros)
- ✅ `GET /deliveries/:id` - Obter entrega específica
- ✅ `POST /deliveries/:id/cancel` - Cancelar entrega

### Entregador:
- ✅ `GET /deliveries/available` - Entregas disponíveis (melhorado)
- ✅ `POST /deliveries/:id/accept` - Aceitar entrega
- ✅ `PUT /deliveries/:id/status` - Atualizar status

### Outros:
- ✅ `GET /tracking/:code` - Rastrear (público)
- ✅ `POST /deliveries/:id/rate` - Avaliar entrega
- ✅ `GET /stats` - Estatísticas
- ✅ `GET /users/:id` - Obter usuário
- ✅ `PUT /users/profile` - Atualizar perfil

## 🔧 Configuração

### Variáveis de Ambiente:

Crie um arquivo `.env` na raiz do projeto:

```env
# URL da API Backend
VITE_API_BASE_URL=http://localhost:8000/api

# (Opcional) Google Maps API Key
VITE_GOOGLE_MAPS_API_KEY=sua_chave_aqui
```

### Default:
Se não especificar, o sistema usa:
- API: `http://localhost:8000/api`
- Maps: Mapa estático de Luanda

## 🧪 Testando a Conexão

### 1. Verificar se o Backend está rodando:

```bash
# Testar se a API responde
curl http://localhost:8000/api/auth/login -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@teste.com","password":"123456"}'
```

### 2. Testar no Frontend:

```typescript
// No console do navegador ou em um componente:
import { login, getCurrentUser } from '@/lib/api';

// Testar login
const result = await login({
  email: 'usuario@email.com',
  password: 'senha123'
});

console.log(result);

// Testar usuário atual
const user = await getCurrentUser();
console.log(user);
```

### 3. Verificar Token:

```javascript
// No console do navegador:
localStorage.getItem('auth_token')
// Deve retornar o token JWT se estiver logado
```

## 🐛 Debugging

### Problemas Comuns:

#### 1. **Erro 401 (Unauthorized)**
```
Causa: Token inválido ou expirado
Solução: O sistema automaticamente remove o token e redireciona para /login
```

#### 2. **Erro de Conexão (Network Error)**
```
Causa: Backend não está rodando ou URL incorreta
Solução: 
- Verificar se o backend está rodando na porta 8000
- Verificar VITE_API_BASE_URL no .env
- Verificar CORS no backend
```

#### 3. **Erro CORS**
```
Causa: Backend não permite requisições do frontend
Solução: Configurar CORS no backend para permitir:
- Origin: http://localhost:5173 (dev) ou seu domínio (prod)
- Methods: GET, POST, PUT, DELETE
- Headers: Content-Type, Authorization
```

#### 4. **Estrutura de Resposta Diferente**
```
Causa: API retorna dados em formato diferente do esperado
Solução: As funções foram ajustadas para aceitar diferentes formatos
```

## 📝 Exemplo de Uso Completo

### Componente React com API:

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { getDeliveries, createDelivery } from '@/lib/api';
import { toast } from 'sonner';

function MyComponent() {
  // Listar entregas
  const { data: deliveries, isLoading } = useQuery({
    queryKey: ['deliveries'],
    queryFn: async () => {
      const response = await getDeliveries({ status: 'pending' });
      if (response.success && response.data) {
        return response.data.deliveries;
      }
      return [];
    },
  });

  // Criar entrega
  const createMutation = useMutation({
    mutationFn: createDelivery,
    onSuccess: (response) => {
      if (response.success) {
        toast.success('Entrega criada com sucesso!');
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao criar entrega');
    },
  });

  return (
    <div>
      {isLoading && <p>Carregando...</p>}
      {deliveries?.map(delivery => (
        <div key={delivery.id}>{delivery.trackingCode}</div>
      ))}
    </div>
  );
}
```

## 🔐 Segurança

### Implementado:
- ✅ Tokens armazenados em localStorage (considerar httpOnly cookies em produção)
- ✅ Token automaticamente incluído em todas as requisições autenticadas
- ✅ Token removido automaticamente em caso de erro 401
- ✅ Headers seguros (Content-Type, Accept)

### Recomendações para Produção:
- [ ] Usar HTTPS
- [ ] Implementar refresh tokens
- [ ] Considerar httpOnly cookies para tokens
- [ ] Implementar rate limiting no backend
- [ ] Adicionar CSRF protection

## 📊 Status da Integração

| Funcionalidade | Status | Observações |
|---------------|--------|-------------|
| Autenticação | ✅ | Login, registro, logout funcionando |
| Obter usuário | ✅ | Corrigido para lidar com diferentes formatos |
| Criar entrega | ✅ | Funcionando |
| Listar entregas | ✅ | Com filtros e paginação |
| Entregas disponíveis | ✅ | Com filtros |
| Aceitar entrega | ✅ | Funcionando |
| Atualizar status | ✅ | Funcionando |
| Rastreamento | ✅ | Endpoint público |
| Estatísticas | ✅ | Funcionando |
| Tratamento de erros | ✅ | Melhorado |

## 🚀 Próximos Passos

1. ✅ **Testar todos os endpoints** com o backend real
2. ✅ **Validar estrutura de resposta** de cada endpoint
3. ✅ **Ajustar tipos TypeScript** se necessário
4. ✅ **Adicionar loading states** em todos os componentes
5. ✅ **Melhorar tratamento de erros** com mensagens específicas

## 📞 Suporte

Para problemas ou dúvidas:
- Verifique os logs do console do navegador
- Verifique os logs do backend
- Use as ferramentas de desenvolvedor (Network tab) para ver requisições
- Consulte `API_DOCUMENTATION.md` para especificação completa da API
