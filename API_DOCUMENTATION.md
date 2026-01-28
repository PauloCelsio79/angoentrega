# 📚 Documentação da API - AngoEntrega Connect

## 🔗 Base URL

```
http://localhost:8000/api
```

Em produção, substitua pela URL do servidor.

---

## 🔐 Autenticação

A API usa **Bearer Token** para autenticação. O token deve ser enviado no header:

```
Authorization: Bearer {token}
```

O token é retornado no login/registro e deve ser armazenado no front-end.

---

## 📋 Endpoints

### 🔑 Autenticação

#### 1. Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "usuario@email.com",
  "password": "senha123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login realizado com sucesso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "1",
      "name": "João Silva",
      "email": "usuario@email.com",
      "phone": "+244 923 456 789",
      "province": "Luanda",
      "userType": "client",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    },
    "expiresIn": 3600
  }
}
```

**Erros:**
- `401 Unauthorized` - Email ou senha incorretos
- `422 Unprocessable Entity` - Dados inválidos

---

#### 2. Registro
```http
POST /auth/register
```

**Request Body (Cliente):**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "phone": "+244 923 456 789",
  "password": "senha123",
  "province": "Luanda",
  "userType": "client"
}
```

**Request Body (Entregador):**
```json
{
  "name": "Maria Santos",
  "email": "maria@email.com",
  "phone": "+244 923 456 789",
  "password": "senha123",
  "province": "Luanda",
  "userType": "driver",
  "vehicleType": "moto"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Usuário cadastrado com sucesso",
  "data": {
    "user": {
      "id": "2",
      "name": "Maria Santos",
      "email": "maria@email.com",
      "phone": "+244 923 456 789",
      "province": "Luanda",
      "userType": "driver",
      "vehicleType": "moto",
      "rating": null,
      "completedDeliveries": 0,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erros:**
- `422 Unprocessable Entity` - Dados inválidos
- `409 Conflict` - Email já cadastrado

---

#### 3. Logout
```http
POST /auth/logout
```

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logout realizado com sucesso"
}
```

---

#### 4. Obter Usuário Atual
```http
GET /auth/me
```

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "João Silva",
    "email": "joao@email.com",
    "phone": "+244 923 456 789",
    "province": "Luanda",
    "userType": "client",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 👤 Usuário

#### 5. Atualizar Perfil
```http
PUT /users/profile
```

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "João Silva Santos",
  "phone": "+244 923 456 790",
  "province": "Benguela",
  "vehicleType": "carro"  // Apenas para entregadores
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Perfil atualizado com sucesso",
  "data": {
    "id": "1",
    "name": "João Silva Santos",
    "email": "joao@email.com",
    "phone": "+244 923 456 790",
    "province": "Benguela",
    "userType": "client",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

---

#### 6. Obter Usuário por ID
```http
GET /users/:id
```

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "2",
    "name": "Maria Santos",
    "email": "maria@email.com",
    "phone": "+244 923 456 789",
    "province": "Luanda",
    "userType": "driver",
    "vehicleType": "moto",
    "rating": 4.8,
    "completedDeliveries": 156,
    "createdAt": "2024-01-10T08:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 📦 Entregas

#### 7. Criar Entrega
```http
POST /deliveries
```

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "pickupAddress": "Rua da Missão, 123 - Maianga, Luanda",
  "pickupProvince": "Luanda",
  "pickupLatitude": -8.8383,
  "pickupLongitude": 13.2344,
  "deliveryAddress": "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
  "deliveryProvince": "Luanda",
  "deliveryLatitude": -8.8139,
  "deliveryLongitude": 13.2307,
  "packageSize": "medio",
  "packageDescription": "Documentos importantes",
  "estimatedValue": 50000,
  "offeredPrice": 2500
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Entrega criada com sucesso",
  "data": {
    "id": "1",
    "trackingCode": "ANG-2024-001234",
    "clientId": "1",
    "clientName": "João Silva",
    "clientPhone": "+244 923 456 789",
    "pickupAddress": "Rua da Missão, 123 - Maianga, Luanda",
    "pickupProvince": "Luanda",
    "pickupLatitude": -8.8383,
    "pickupLongitude": 13.2344,
    "deliveryAddress": "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
    "deliveryProvince": "Luanda",
    "deliveryLatitude": -8.8139,
    "deliveryLongitude": 13.2307,
    "packageSize": "medio",
    "packageDescription": "Documentos importantes",
    "estimatedValue": 50000,
    "offeredPrice": 2500,
    "status": "pending",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

#### 8. Listar Entregas
```http
GET /deliveries?status=pending&page=1&limit=10
```

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `status` (opcional): `pending`, `accepted`, `pickup`, `transit`, `delivered`, `cancelled`
- `page` (opcional): Número da página (padrão: 1)
- `limit` (opcional): Itens por página (padrão: 10)
- `userId` (opcional): Filtrar por ID do usuário

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "deliveries": [
      {
        "id": "1",
        "trackingCode": "ANG-2024-001234",
        "clientId": "1",
        "clientName": "João Silva",
        "pickupAddress": "Rua da Missão, 123 - Maianga, Luanda",
        "deliveryAddress": "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
        "packageSize": "medio",
        "offeredPrice": 2500,
        "status": "pending",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
}
```

---

#### 9. Obter Entrega por ID
```http
GET /deliveries/:id
```

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "trackingCode": "ANG-2024-001234",
    "clientId": "1",
    "clientName": "João Silva",
    "clientPhone": "+244 923 456 789",
    "driverId": "2",
    "driverName": "Maria Santos",
    "driverPhone": "+244 923 456 780",
    "pickupAddress": "Rua da Missão, 123 - Maianga, Luanda",
    "pickupProvince": "Luanda",
    "pickupLatitude": -8.8383,
    "pickupLongitude": 13.2344,
    "deliveryAddress": "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
    "deliveryProvince": "Luanda",
    "deliveryLatitude": -8.8139,
    "deliveryLongitude": 13.2307,
    "packageSize": "medio",
    "packageDescription": "Documentos importantes",
    "estimatedValue": 50000,
    "offeredPrice": 2500,
    "finalPrice": 2500,
    "status": "transit",
    "currentLatitude": -8.8200,
    "currentLongitude": 13.2250,
    "estimatedTime": "Chegada em ~25 min",
    "createdAt": "2024-01-15T10:30:00Z",
    "acceptedAt": "2024-01-15T10:35:00Z",
    "pickedUpAt": "2024-01-15T11:00:00Z",
    "inTransitAt": "2024-01-15T11:05:00Z"
  }
}
```

---

#### 10. Cancelar Entrega
```http
POST /deliveries/:id/cancel
```

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "reason": "Mudança de planos"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Entrega cancelada com sucesso",
  "data": {
    "id": "1",
    "status": "cancelled",
    "cancellationReason": "Mudança de planos",
    "cancelledAt": "2024-01-15T11:30:00Z"
  }
}
```

---

### 🚚 Entregas Disponíveis (Para Entregadores)

#### 11. Listar Entregas Disponíveis
```http
GET /deliveries/available?province=Luanda&minPrice=2000&page=1&limit=10
```

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `province` (opcional): Filtrar por província
- `maxDistance` (opcional): Distância máxima em km
- `minPrice` (opcional): Preço mínimo
- `page` (opcional): Número da página
- `limit` (opcional): Itens por página

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "deliveries": [
      {
        "id": "1",
        "trackingCode": "ANG-2024-001234",
        "clientName": "João Silva",
        "pickupAddress": "Rua da Missão, 123 - Maianga, Luanda",
        "deliveryAddress": "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
        "packageSize": "medio",
        "offeredPrice": 2500,
        "status": "pending",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 15,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```

---

#### 12. Aceitar Entrega
```http
POST /deliveries/:id/accept
```

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Entrega aceita com sucesso",
  "data": {
    "id": "1",
    "status": "accepted",
    "driverId": "2",
    "driverName": "Maria Santos",
    "acceptedAt": "2024-01-15T10:35:00Z"
  }
}
```

**Erros:**
- `400 Bad Request` - Entrega já foi aceita ou não está disponível
- `404 Not Found` - Entrega não encontrada

---

### 📍 Rastreamento

#### 13. Rastrear Entrega por Código
```http
GET /tracking/:code
```

**Exemplo:**
```
GET /tracking/ANG-2024-001234
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "trackingCode": "ANG-2024-001234",
    "status": "transit",
    "pickupAddress": "Rua da Missão, 123 - Maianga, Luanda",
    "deliveryAddress": "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
    "driverName": "Maria Santos",
    "currentLatitude": -8.8200,
    "currentLongitude": 13.2250,
    "estimatedTime": "Chegada em ~25 min",
    "createdAt": "2024-01-15T10:30:00Z",
    "acceptedAt": "2024-01-15T10:35:00Z",
    "pickedUpAt": "2024-01-15T11:00:00Z",
    "inTransitAt": "2024-01-15T11:05:00Z"
  }
}
```

**Erros:**
- `404 Not Found` - Código de rastreamento não encontrado

---

#### 14. Atualizar Status da Entrega
```http
PUT /deliveries/:id/status
```

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "status": "pickup",
  "latitude": -8.8383,
  "longitude": 13.2344
}
```

**Status possíveis:**
- `accepted` - Entregador aceitou
- `pickup` - Em retirada
- `transit` - Em trânsito
- `delivered` - Entregue
- `cancelled` - Cancelada

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Status atualizado com sucesso",
  "data": {
    "id": "1",
    "status": "pickup",
    "pickedUpAt": "2024-01-15T11:00:00Z",
    "currentLatitude": -8.8383,
    "currentLongitude": 13.2344
  }
}
```

---

### ⭐ Avaliação

#### 15. Avaliar Entrega
```http
POST /deliveries/:id/rate
```

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "rating": 5,
  "review": "Excelente serviço, muito pontual!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Avaliação registrada com sucesso",
  "data": {
    "delivery": {
      "id": "1",
      "rating": 5,
      "review": "Excelente serviço, muito pontual!"
    },
    "driverRating": 4.9
  }
}
```

---

### 📊 Estatísticas

#### 16. Obter Estatísticas
```http
GET /stats
```

**Headers:**
```
Authorization: Bearer {token}
```

**Response para Entregador (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalDeliveries": 156,
    "completedDeliveries": 150,
    "pendingDeliveries": 2,
    "totalEarnings": 375000,
    "averageRating": 4.8,
    "thisMonthEarnings": 45000,
    "thisMonthDeliveries": 18
  }
}
```

**Response para Cliente (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalDeliveries": 45,
    "pendingDeliveries": 2,
    "completedDeliveries": 43,
    "totalSpent": 112500,
    "thisMonthDeliveries": 8,
    "thisMonthSpent": 20000
  }
}
```

---

## 🔢 Códigos de Status HTTP

- `200 OK` - Requisição bem-sucedida
- `201 Created` - Recurso criado com sucesso
- `400 Bad Request` - Dados inválidos
- `401 Unauthorized` - Não autenticado
- `403 Forbidden` - Sem permissão
- `404 Not Found` - Recurso não encontrado
- `409 Conflict` - Conflito (ex: email já cadastrado)
- `422 Unprocessable Entity` - Erro de validação
- `500 Internal Server Error` - Erro interno do servidor

---

## 📝 Formato de Erros

Todas as respostas de erro seguem este formato:

```json
{
  "success": false,
  "message": "Mensagem de erro geral",
  "errors": {
    "email": ["O email é obrigatório"],
    "password": ["A senha deve ter no mínimo 6 caracteres"]
  },
  "code": "VALIDATION_ERROR"
}
```

---

## 🔐 Segurança

1. **Tokens JWT**: Use JWT para autenticação
2. **HTTPS**: Sempre use HTTPS em produção
3. **Validação**: Valide todos os dados de entrada
4. **Sanitização**: Sanitize dados antes de salvar no banco
5. **Rate Limiting**: Implemente rate limiting para prevenir abuso
6. **CORS**: Configure CORS adequadamente

---

## 📦 Estrutura do Banco de Dados Sugerida

### Tabela: `users`
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `name` (VARCHAR(255))
- `email` (VARCHAR(255), UNIQUE)
- `phone` (VARCHAR(20))
- `password` (VARCHAR(255)) - Hash bcrypt
- `province` (VARCHAR(100))
- `user_type` (ENUM: 'client', 'driver')
- `vehicle_type` (ENUM: 'moto', 'carro', 'van', NULL)
- `rating` (DECIMAL(3,2), DEFAULT NULL)
- `completed_deliveries` (INT, DEFAULT 0)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Tabela: `deliveries`
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `tracking_code` (VARCHAR(20), UNIQUE) - Ex: ANG-2024-001234
- `client_id` (INT, FOREIGN KEY -> users.id)
- `driver_id` (INT, FOREIGN KEY -> users.id, NULL)
- `pickup_address` (TEXT)
- `pickup_province` (VARCHAR(100))
- `pickup_latitude` (DECIMAL(10,8), NULL)
- `pickup_longitude` (DECIMAL(11,8), NULL)
- `delivery_address` (TEXT)
- `delivery_province` (VARCHAR(100))
- `delivery_latitude` (DECIMAL(10,8), NULL)
- `delivery_longitude` (DECIMAL(11,8), NULL)
- `package_size` (ENUM: 'pequeno', 'medio', 'grande', 'extra')
- `package_description` (TEXT)
- `estimated_value` (DECIMAL(10,2))
- `offered_price` (DECIMAL(10,2))
- `final_price` (DECIMAL(10,2), NULL)
- `status` (ENUM: 'pending', 'accepted', 'pickup', 'transit', 'delivered', 'cancelled')
- `current_latitude` (DECIMAL(10,8), NULL)
- `current_longitude` (DECIMAL(11,8), NULL)
- `estimated_time` (VARCHAR(100), NULL)
- `rating` (INT, NULL) - 1 a 5
- `review` (TEXT, NULL)
- `cancellation_reason` (TEXT, NULL)
- `created_at` (TIMESTAMP)
- `accepted_at` (TIMESTAMP, NULL)
- `picked_up_at` (TIMESTAMP, NULL)
- `in_transit_at` (TIMESTAMP, NULL)
- `delivered_at` (TIMESTAMP, NULL)
- `cancelled_at` (TIMESTAMP, NULL)
- `updated_at` (TIMESTAMP)

### Índices Recomendados:
- `users.email` (UNIQUE)
- `deliveries.tracking_code` (UNIQUE)
- `deliveries.client_id`
- `deliveries.driver_id`
- `deliveries.status`
- `deliveries.created_at`

---

## 🚀 Próximos Passos

1. **Implementar a API** seguindo esta documentação
2. **Configurar variável de ambiente** `VITE_API_BASE_URL` no front-end
3. **Testar todos os endpoints** com Postman ou similar
4. **Implementar autenticação JWT** no backend
5. **Configurar CORS** para permitir requisições do front-end
6. **Implementar validação** de dados em todos os endpoints
7. **Adicionar logs** para debugging
8. **Configurar HTTPS** em produção

---

## 📞 Suporte

Para dúvidas sobre a implementação, consulte:
- Código do front-end em `src/lib/api.ts`
- Tipos TypeScript em `src/types/api.ts`

