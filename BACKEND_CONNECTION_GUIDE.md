# 🔌 Guia de Conexão Front-end ↔ Backend

## 📋 Pré-requisitos

1. **Backend configurado** seguindo a documentação em `API_DOCUMENTATION.md`
2. **CORS configurado** no backend para permitir requisições do front-end
3. **Variável de ambiente** configurada no front-end

---

## ⚙️ Configuração

### 1. Variável de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

**Importante:** Em produção, altere para a URL real da API:
```env
VITE_API_BASE_URL=https://api.angoentrega.ao/api
```

### 2. Instalar Dependências (se necessário)

O projeto já tem todas as dependências necessárias. Se precisar reinstalar:

```bash
npm install
# ou
bun install
```

---

## 🔧 Como Usar a API no Front-end

### Exemplo 1: Login

```typescript
import { login } from "@/lib/api";
import { toast } from "sonner";

const handleLogin = async (email: string, password: string) => {
  const response = await login({ email, password });
  
  if (response.success) {
    toast.success("Login realizado com sucesso!");
    // Redirecionar para página principal
    navigate("/deliveries");
  } else {
    toast.error(response.message);
  }
};
```

### Exemplo 2: Criar Entrega

```typescript
import { createDelivery } from "@/lib/api";
import { toast } from "sonner";

const handleCreateDelivery = async (formData: DeliveryFormData) => {
  const response = await createDelivery({
    pickupAddress: formData.pickupAddress,
    pickupProvince: formData.pickupProvince,
    deliveryAddress: formData.deliveryAddress,
    deliveryProvince: formData.deliveryProvince,
    packageSize: formData.packageSize,
    packageDescription: formData.packageDescription,
    estimatedValue: formData.estimatedValue,
    offeredPrice: formData.offeredPrice,
  });
  
  if (response.success) {
    toast.success("Entrega criada com sucesso!");
    navigate(`/track?code=${response.data.trackingCode}`);
  } else {
    toast.error(response.message);
  }
};
```

### Exemplo 3: Rastrear Entrega

```typescript
import { trackDelivery } from "@/lib/api";

const handleTrack = async (trackingCode: string) => {
  const response = await trackDelivery(trackingCode);
  
  if (response.success) {
    setDeliveryData(response.data);
  } else {
    toast.error("Código de rastreamento não encontrado");
  }
};
```

### Exemplo 4: Listar Entregas

```typescript
import { getDeliveries } from "@/lib/api";
import { useEffect, useState } from "react";

const DeliveriesPage = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  
  useEffect(() => {
    const fetchDeliveries = async () => {
      const response = await getDeliveries({
        status: "pending",
        page: 1,
        limit: 10,
      });
      
      if (response.success) {
        setDeliveries(response.data.deliveries);
      }
    };
    
    fetchDeliveries();
  }, []);
  
  // Renderizar entregas...
};
```

---

## 🔐 Autenticação

O token JWT é automaticamente:
- **Salvo** após login/registro
- **Enviado** em todas as requisições autenticadas
- **Removido** após logout

Você pode verificar se o usuário está autenticado:

```typescript
import { getAuthToken, getCurrentUser } from "@/lib/api";

// Verificar se tem token
const isAuthenticated = !!getAuthToken();

// Obter dados do usuário atual
const userResponse = await getCurrentUser();
if (userResponse.success) {
  const user = userResponse.data;
  console.log("Usuário:", user);
}
```

---

## 🛠️ Estrutura de Arquivos

```
src/
├── lib/
│   └── api.ts          # Serviço de API (todos os endpoints)
├── types/
│   └── api.ts          # Tipos TypeScript para a API
└── components/
    └── ...             # Componentes que usam a API
```

---

## 📝 Checklist de Implementação Backend

### ✅ Autenticação
- [ ] Endpoint POST `/auth/login`
- [ ] Endpoint POST `/auth/register`
- [ ] Endpoint POST `/auth/logout`
- [ ] Endpoint GET `/auth/me`
- [ ] Geração de token JWT
- [ ] Validação de token JWT
- [ ] Hash de senha (bcrypt)

### ✅ Usuários
- [ ] Endpoint PUT `/users/profile`
- [ ] Endpoint GET `/users/:id`
- [ ] Validação de dados de usuário

### ✅ Entregas
- [ ] Endpoint POST `/deliveries` (criar)
- [ ] Endpoint GET `/deliveries` (listar)
- [ ] Endpoint GET `/deliveries/:id` (obter)
- [ ] Endpoint POST `/deliveries/:id/cancel` (cancelar)
- [ ] Endpoint POST `/deliveries/:id/accept` (aceitar)
- [ ] Endpoint GET `/deliveries/available` (disponíveis)
- [ ] Geração de código de rastreamento único

### ✅ Rastreamento
- [ ] Endpoint GET `/tracking/:code`
- [ ] Endpoint PUT `/deliveries/:id/status`
- [ ] Atualização de localização em tempo real

### ✅ Avaliação
- [ ] Endpoint POST `/deliveries/:id/rate`
- [ ] Cálculo de média de avaliações

### ✅ Estatísticas
- [ ] Endpoint GET `/stats`
- [ ] Cálculo de estatísticas por tipo de usuário

### ✅ Segurança
- [ ] CORS configurado
- [ ] Validação de dados
- [ ] Sanitização de inputs
- [ ] Rate limiting
- [ ] HTTPS em produção

---

## 🧪 Testando a Conexão

### 1. Teste Básico

Abra o console do navegador (F12) e teste:

```javascript
// Verificar se a API está acessível
fetch('http://localhost:8000/api/auth/me', {
  headers: {
    'Authorization': 'Bearer seu_token_aqui'
  }
})
.then(res => res.json())
.then(data => console.log(data));
```

### 2. Teste de Login

```javascript
fetch('http://localhost:8000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'teste@email.com',
    password: 'senha123'
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

### 3. Verificar CORS

Se receber erro de CORS, configure no backend:

**PHP (Laravel):**
```php
// config/cors.php
'allowed_origins' => ['http://localhost:5173'],
```

**Node.js (Express):**
```javascript
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173'
}));
```

---

## 🐛 Troubleshooting

### Erro: "Network Error"
- Verifique se o backend está rodando
- Verifique a URL em `VITE_API_BASE_URL`
- Verifique CORS no backend

### Erro: "401 Unauthorized"
- Token expirado ou inválido
- Faça login novamente
- Verifique se o token está sendo enviado

### Erro: "404 Not Found"
- Verifique se o endpoint existe no backend
- Verifique a URL base da API
- Verifique se o método HTTP está correto

### Erro: "422 Unprocessable Entity"
- Dados inválidos
- Verifique a validação no backend
- Verifique o formato dos dados enviados

---

## 📚 Recursos Adicionais

- **Documentação da API:** Veja `API_DOCUMENTATION.md`
- **Tipos TypeScript:** Veja `src/types/api.ts`
- **Serviço de API:** Veja `src/lib/api.ts`

---

## 🚀 Próximos Passos

1. **Implementar backend** seguindo `API_DOCUMENTATION.md`
2. **Configurar variável de ambiente** `.env`
3. **Testar conexão** com os exemplos acima
4. **Atualizar componentes** para usar a API real
5. **Implementar tratamento de erros** adequado
6. **Adicionar loading states** nos componentes
7. **Implementar refresh token** (opcional)
8. **Adicionar notificações em tempo real** (WebSockets - opcional)

---

## 💡 Dicas

1. **Use React Query** para cache e gerenciamento de estado da API
2. **Implemente retry logic** para requisições que falham
3. **Adicione loading states** para melhor UX
4. **Use TypeScript** para type safety
5. **Valide dados** tanto no front quanto no back
6. **Trate erros** de forma amigável ao usuário
7. **Log erros** para debugging em produção

---

## 📞 Suporte

Se tiver problemas:
1. Verifique os logs do backend
2. Verifique o console do navegador (F12)
3. Verifique a documentação da API
4. Teste os endpoints com Postman/Insomnia

