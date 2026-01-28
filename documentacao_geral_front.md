# Visão Geral do Projeto

**AngoEntrega Connect** é um front‑end desenvolvido em **React + TypeScript + Vite** para um sistema de entregas com dois perfis principais:

* **Cliente**: cria pedidos, acompanha o progresso das entregas e visualiza códigos de rastreio.
* **Entregador**: visualiza pedidos disponíveis, aceita ou recusa solicitações, atualiza o estado das entregas e conclui pedidos.

Toda a comunicação com o backend é realizada através de uma **API REST** (ex.: PHP/MySQL), configurada pela variável de ambiente `VITE_API_BASE_URL`.

---

# Stack Tecnológica

* **Frontend**: React 18, TypeScript, Vite
* **Roteamento**: React Router v6
* **Gerenciamento de Estado / Dados**: React Query
* **UI**: Tailwind CSS, shadcn/ui (Radix UI)
* **Mapas**: Google Maps Embed API

---

# Autenticação

* Autenticação baseada em **JWT**
* Token armazenado em `localStorage` (`auth_token`)
* Hook central `useAuth` responsável por:

  * `user`
  * `isLoading`
  * `isAuthenticated`
  * `login`, `register`, `logout`, `refreshUser`

Funções de API relacionadas à autenticação encontram-se em `src/lib/api.ts`:

* `login`
* `register`
* `logout`
* `getCurrentUser`

---

# Proteção de Rotas

O componente **ProtectedRoute** verifica:

* Existência de token válido (`getCurrentUser`)
* Estado de autenticação
* Tipo de utilizador permitido na rota (`client` ou `driver`)

Redirecionamentos automáticos:

* `userType === "driver"` → `/driver/dashboard`
* `userType === "client"` → `/client/dashboard`

---

# Perfis e Fluxos

## Cliente

### Cadastro e Login

* `POST /auth/register`

  * Campos: `name`, `email`, `phone`, `password`, `province`, `userType = "client"`
* `POST /auth/login`

Após sucesso:

* Token é salvo
* Usuário armazenado no estado
* Redirecionamento para `/client/dashboard`

---

### Dashboard do Cliente (`/client/dashboard`)

**Estatísticas (GET /stats)**:

* `totalDeliveries`
* `pendingDeliveries`
* `completedDeliveries`
* `totalSpent`
* `thisMonthDeliveries`
* `thisMonthSpent`

**Ações rápidas**:

* Nova Solicitação → `/new-delivery`
* Meus Pedidos → `/client/deliveries`

**Entregas recentes**:

* `getDeliveries(userId, limit = 5)`

---

### Criar Pedido (`/new-delivery`)

**DeliveryForm**:

* Endereço de retirada e entrega
* Província
* Tamanho do pacote
* Descrição
* Valor estimado e valor oferecido

Valida campos obrigatórios e bloqueia múltiplos envios com `isLoading`.

**Fluxo**:

* `POST /deliveries`
* Invalida caches:

  * `client-deliveries`
  * `client-recent-deliveries`
  * `client-stats`

Redirecionamento:

* Com `trackingCode` → `/track?code=...`
* Sem código → `/client/deliveries`

---

### Meus Pedidos (`/client/deliveries`)

* Busca via `getDeliveries({ status?, userId })`
* Filtro local por `clientId`
* Filtros de estado:

  * aguardando, aceitas, em retirada, em trânsito, entregues, canceladas

**Ações**:

* Ver Detalhes
* Rastrear (`/track?code=trackingCode`)

Painel lateral com:

* Código de rastreio
* Endereços
* Dados do pacote
* Valor
* Status atual
* Timeline (`DeliveryTracking`)
* Dados do entregador (após aceite)
* Mapa (`DeliveryMap`)

---

### Detalhes do Pedido (`/client/deliveries/:id`)

* `GET /deliveries/:id`
* Timeline completa
* Resumo do pedido
* Dados do entregador
* Mapa com rota e localização atual

---

### Rastreamento Público (`/track`)

* Campo para inserção do código de rastreio
* Futuro endpoint: `GET /tracking/:code`

Exibe:

* Timeline
* Dados do entregador (após aceite)
* Mapa com localização

---

## Entregador

### Cadastro e Login

* `userType = "driver"`
* Campo obrigatório: `vehicleType` (`moto`, `carro`, `van`)

Redirecionamento após login:

* `/driver/dashboard`

---

### Dashboard do Entregador (`/driver/dashboard`)

**Estatísticas**:

* `totalDeliveries`
* `completedDeliveries`
* `pendingDeliveries`
* `totalEarnings`
* `thisMonthEarnings`
* `averageRating`

**Ações rápidas**:

* Solicitações Disponíveis
* Minhas Entregas

---

### Solicitações Disponíveis (`/driver/available`)

Filtros:

* Província
* Preço mínimo

Busca via:

* `getAvailableDeliveries({ province?, minPrice? })`

Apenas pedidos:

* `status === "pending"`
* Sem `driverId`

Aceitação:

* `POST /deliveries/:id/accept`
* Invalida `available-deliveries` e `driver-deliveries`

---

### Minhas Entregas (`/driver/deliveries`)

* Filtra por `driverId === user.id`
* Filtros de estado

Atualização de status:

* `PUT /deliveries/:id/status`

Estados:

* `pickup`
* `transit`
* `delivered`
* `cancelled` (com motivo)

---

# API e Tipos

* Tipos definidos em `src/types/api.ts`
* Wrapper genérico `request<T>` em `src/lib/api.ts`

Tratamento:

* `401`: logout automático
* `204`: sucesso vazio
* Erro de rede: `NETWORK_ERROR`

---

# Navegação e Rotas

### Públicas

* `/`
* `/login`
* `/register`
* `/track`

### Cliente (protegidas)

* `/client/dashboard`
* `/client/deliveries`
* `/client/deliveries/:id`
* `/new-delivery`

### Entregador (protegidas)

* `/driver/dashboard`
* `/driver/available`
* `/driver/deliveries`

---

# Componente de Mapa

**DeliveryMap**:

* Exibe retirada, entrega e localização atual
* Usa Google Maps Embed API se `VITE_GOOGLE_MAPS_API_KEY` estiver configurada
* Fallback para mapa estático

---

# Tratamento de Erros e UX

* `ErrorBoundary` global
* Toasts (sonner + shadcn/ui)
* Estados de loading e skeletons

---

# Próximos Passos

* Conectar `/track` ao endpoint real
* Implementar confirmação do cliente após entrega
* Persistir avaliações do entregador
* Adicionar WebSockets para rastreio em tempo real
