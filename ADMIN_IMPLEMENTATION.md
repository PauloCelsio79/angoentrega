# 🛡️ Implementação do Sistema de Administrador

## 📋 Resumo das Mudanças

O backend foi adaptado para suportar um novo tipo de usuário: **Administrador**. O administrador tem controle total do site, incluindo:

- ✅ Dashboard com métricas completas
- ✅ Visualização de todos os usuários (Clientes e Entregadores)
- ✅ Visualização de informações detalhadas dos usuários
- ✅ Bloquear/desbloquear contas de usuários

## 🔧 Mudanças Implementadas

### 1. Banco de Dados

**Migration:** `2026_01_22_152941_add_admin_and_blocked_to_users_table.php`

Adiciona dois novos campos na tabela `users`:
- `is_admin` (boolean, default: false) - Indica se o usuário é administrador
- `is_blocked` (boolean, default: false) - Indica se a conta está bloqueada

### 2. Modelo User

**Arquivo:** `app/Models/User.php`

- Adicionados campos `is_admin` e `is_blocked` no `$fillable`
- Adicionados casts para boolean
- Métodos helper:
  - `isAdmin()` - Verifica se o usuário é admin
  - `isBlocked()` - Verifica se o usuário está bloqueado
- JWT custom claims incluem `isAdmin`

### 3. Middleware

**Arquivo:** `app/Http/Middleware/AdminMiddleware.php` (NOVO)

Middleware que protege rotas administrativas, verificando se o usuário autenticado é administrador.

**Arquivo:** `app/Http/Middleware/ApiAuth.php` (ATUALIZADO)

Agora verifica se o usuário está bloqueado antes de permitir acesso. Usuários bloqueados recebem erro 403.

### 4. Controller Admin

**Arquivo:** `app/Http/Controllers/Api/AdminController.php` (NOVO)

Controller com os seguintes métodos:

#### `dashboard()`
Retorna métricas completas do sistema:
- Estatísticas de usuários (total, clientes, entregadores, bloqueados)
- Estatísticas de entregas (total, pendentes, em progresso, concluídas, canceladas)
- Métricas financeiras (receita total, receita do mês, crescimento)
- Métricas do mês atual
- Tempo médio de entrega
- Top 5 entregadores
- Últimas 10 entregas
- Dados para gráficos (entregas por status, usuários por tipo)

#### `listUsers()`
Lista todos os usuários (clientes e entregadores) com:
- Filtros: `userType` (client/driver), `isBlocked` (true/false), `search` (nome/email)
- Paginação (máximo 50 por página)

#### `getUserDetails($id)`
Retorna detalhes completos de um usuário:
- Dados do usuário
- Estatísticas (entregas, ganhos/gastos, avaliações)
- Últimas 5 entregas

#### `toggleBlockUser($id)`
Bloqueia ou desbloqueia uma conta de usuário.
- Não permite bloquear/desbloquear a própria conta

### 5. Rotas

**Arquivo:** `routes/api.php`

Novas rotas protegidas por middleware `admin`:

```
GET    /api/admin/dashboard              - Dashboard com métricas
GET    /api/admin/users                  - Listar todos os usuários
GET    /api/admin/users/{id}             - Detalhes de um usuário
POST   /api/admin/users/{id}/toggle-block - Bloquear/desbloquear usuário
```

### 6. Resources

**Arquivo:** `app/Http/Resources/UserResource.php` (ATUALIZADO)

Agora inclui o campo `isBlocked` quando um administrador está visualizando (para uso no painel admin).

### 7. Segurança

- Registro público não permite criar usuários admin (apenas `client` ou `driver`)
- Middleware `AdminMiddleware` protege todas as rotas administrativas
- Usuários bloqueados não podem fazer login ou acessar a API

## 🚀 Como Usar

### 1. Executar Migrations

```bash
php artisan migrate
```

### 2. Criar Usuário Administrador

**Opção A: Usando Seeder**

```bash
php artisan db:seed --class=AdminSeeder
```

Isso criará um usuário admin com:
- Email: `admin@angoentrega.com`
- Senha: `admin123`

**⚠️ IMPORTANTE:** Altere a senha após o primeiro login!

**Opção B: Manualmente (via Tinker ou SQL)**

```bash
php artisan tinker
```

```php
$admin = \App\Models\User::create([
    'name' => 'Administrador',
    'email' => 'admin@angoentrega.com',
    'phone' => '900000000',
    'password' => \Illuminate\Support\Facades\Hash::make('sua_senha_segura'),
    'province' => 'Luanda',
    'user_type' => 'client',
    'is_admin' => true,
    'is_blocked' => false,
]);
```

### 3. Fazer Login como Admin

```bash
POST /api/auth/login
{
  "email": "admin@angoentrega.com",
  "password": "admin123"
}
```

### 4. Acessar Dashboard

```bash
GET /api/admin/dashboard
Headers: Authorization: Bearer {token}
```

### 5. Listar Usuários

```bash
GET /api/admin/users?userType=client&isBlocked=false&search=joao&perPage=15
Headers: Authorization: Bearer {token}
```

### 6. Ver Detalhes de Usuário

```bash
GET /api/admin/users/1
Headers: Authorization: Bearer {token}
```

### 7. Bloquear/Desbloquear Usuário

```bash
POST /api/admin/users/1/toggle-block
Headers: Authorization: Bearer {token}
```

## 📊 Estrutura de Resposta do Dashboard

```json
{
  "success": true,
  "data": {
    "users": {
      "total": 150,
      "clients": 100,
      "drivers": 50,
      "blocked": 5,
      "byType": {
        "client": 100,
        "driver": 50
      }
    },
    "deliveries": {
      "total": 500,
      "pending": 20,
      "inProgress": 15,
      "completed": 450,
      "cancelled": 15,
      "byStatus": {
        "pending": 20,
        "accepted": 10,
        "pickup": 3,
        "transit": 2,
        "delivered": 450,
        "cancelled": 15
      }
    },
    "financial": {
      "totalRevenue": 125000.50,
      "thisMonthRevenue": 15000.00,
      "lastMonthRevenue": 12000.00,
      "revenueGrowth": 25.00
    },
    "thisMonth": {
      "deliveries": 45,
      "newUsers": 10
    },
    "metrics": {
      "averageDeliveryTimeHours": 2.5
    },
    "topDrivers": [...],
    "recentDeliveries": [...]
  }
}
```

## 🔒 Segurança e Boas Práticas

1. **Nunca exponha a criação de admin via API pública**
   - ✅ Já implementado: `RegisterRequest` não permite `userType=admin`

2. **Sempre use senhas fortes para contas admin**
   - Mínimo 12 caracteres
   - Combine letras, números e símbolos

3. **Implemente auditoria (futuro)**
   - Registre todas as ações administrativas (bloqueios, etc.)

4. **Rate limiting**
   - As rotas admin já estão protegidas pelo mesmo rate limiting das rotas autenticadas (120 req/min)

5. **Validação de permissões**
   - O middleware `AdminMiddleware` garante que apenas admins acessem as rotas

## 📝 Notas Importantes

- Um usuário admin pode ter `user_type` como `client` ou `driver`, mas o campo `is_admin=true` é o que determina os privilégios
- Usuários bloqueados não podem fazer login (verificado no `ApiAuth` middleware)
- O admin não pode bloquear/desbloquear a própria conta (proteção implementada)

## 🎯 Próximos Passos (Sugestões)

- [ ] Implementar auditoria de ações administrativas
- [ ] Adicionar filtros avançados no dashboard (por data, região, etc.)
- [ ] Exportar relatórios (CSV/PDF)
- [ ] Notificações para usuários quando contas são bloqueadas
- [ ] Histórico de bloqueios/desbloqueios
- [ ] Sistema de permissões mais granular (roles)
