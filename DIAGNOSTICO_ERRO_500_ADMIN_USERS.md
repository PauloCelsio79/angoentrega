# 🔍 Diagnóstico: Erro 500 no Endpoint `/api/admin/users`

## ❌ Erro Encontrado

```
GET :8000/api/admin/users?page=1&perPage=15
Status: 500 (Internal Server Error)
```

Este erro indica que há um problema no **backend Laravel** ao processar a requisição de listagem de usuários administrativos.

---

## 🔧 Possíveis Causas e Soluções

### 1. **Endpoint não implementado ou rota incorreta**

**Verificar:** O arquivo `routes/api.php` deve conter a rota:

```php
Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {
    Route::get('/users', [AdminController::class, 'listUsers']);
    // ... outras rotas admin
});
```

**Solução:** Certifique-se de que:
- A rota está registrada corretamente
- O middleware `admin` está registrado no `app/Http/Kernel.php` ou `bootstrap/app.php`
- O controller `AdminController` existe e tem o método `listUsers()`

---

### 2. **Problema no método `listUsers()` do AdminController**

**Verificar:** O arquivo `app/Http/Controllers/Api/AdminController.php` deve ter:

```php
public function listUsers(Request $request)
{
    try {
        $perPage = min($request->get('perPage', 15), 50); // Máximo 50
        $page = max($request->get('page', 1), 1);
        
        $query = User::query();
        
        // Filtros
        if ($request->has('userType') && in_array($request->userType, ['client', 'driver'])) {
            $query->where('user_type', $request->userType);
        }
        
        if ($request->has('isBlocked')) {
            $query->where('is_blocked', filter_var($request->isBlocked, FILTER_VALIDATE_BOOLEAN));
        }
        
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }
        
        $total = $query->count();
        $users = $query->orderBy('created_at', 'desc')
                      ->skip(($page - 1) * $perPage)
                      ->take($perPage)
                      ->get();
        
        return response()->json([
            'success' => true,
            'data' => [
                'users' => UserResource::collection($users),
                'total' => $total,
                'page' => $page,
                'perPage' => $perPage,
                'totalPages' => ceil($total / $perPage),
            ],
        ]);
    } catch (\Exception $e) {
        \Log::error('Erro ao listar usuários admin: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erro ao carregar usuários',
        ], 500);
    }
}
```

**Problemas comuns:**
- Campo `is_blocked` não existe na tabela `users` (executar migration)
- Campo `user_type` com nome diferente (verificar migration)
- `UserResource` não existe ou não está importado
- Erro de sintaxe PHP

**Solução:**
1. Verificar logs do Laravel: `storage/logs/laravel.log`
2. Executar migrations: `php artisan migrate`
3. Verificar se o `UserResource` existe e está importado corretamente

---

### 3. **Problema com Migration - Campos faltando**

**Verificar:** A migration `add_admin_and_blocked_to_users_table` foi executada?

```bash
php artisan migrate:status
```

**Solução:** Se a migration não foi executada:

```bash
php artisan migrate
```

Ou criar manualmente a migration:

```bash
php artisan make:migration add_admin_and_blocked_to_users_table
```

```php
public function up()
{
    Schema::table('users', function (Blueprint $table) {
        $table->boolean('is_admin')->default(false)->after('user_type');
        $table->boolean('is_blocked')->default(false)->after('is_admin');
    });
}
```

---

### 4. **Problema com Middleware AdminMiddleware**

**Verificar:** O arquivo `app/Http/Middleware/AdminMiddleware.php` existe e está correto?

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        if (!auth()->check()) {
            return response()->json([
                'success' => false,
                'message' => 'Não autenticado',
            ], 401);
        }
        
        if (!auth()->user()->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Acesso negado. Apenas administradores.',
            ], 403);
        }
        
        return $next($request);
    }
}
```

**Verificar registro:** No `app/Http/Kernel.php` ou `bootstrap/app.php`:

```php
protected $middlewareAliases = [
    // ...
    'admin' => \App\Http\Middleware\AdminMiddleware::class,
];
```

---

### 5. **Problema com UserResource**

**Verificar:** O arquivo `app/Http/Resources/UserResource.php` existe e inclui `isBlocked`?

```php
public function toArray($request)
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'phone' => $this->phone,
        'province' => $this->province,
        'userType' => $this->user_type,
        'isBlocked' => $this->is_blocked ?? false, // Importante!
        // ... outros campos
    ];
}
```

---

### 6. **Problema com Model User**

**Verificar:** O arquivo `app/Models/User.php` tem os campos no `$fillable`?

```php
protected $fillable = [
    'name',
    'email',
    'phone',
    'password',
    'province',
    'user_type',
    'is_admin',      // Verificar se existe
    'is_blocked',    // Verificar se existe
];
```

E os casts:

```php
protected $casts = [
    'email_verified_at' => 'datetime',
    'password' => 'hashed',
    'is_admin' => 'boolean',     // Verificar se existe
    'is_blocked' => 'boolean',  // Verificar se existe
];
```

---

## 🔍 Como Diagnosticar

### 1. Verificar Logs do Laravel

```bash
tail -f storage/logs/laravel.log
```

Ou no Windows PowerShell:
```powershell
Get-Content storage/logs/laravel.log -Tail 50 -Wait
```

### 2. Testar o Endpoint Manualmente

Use o Postman ou curl:

```bash
curl -X GET "http://localhost:8000/api/admin/users?page=1&perPage=15" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Accept: application/json"
```

### 3. Verificar se o Usuário é Admin

No Laravel Tinker:

```bash
php artisan tinker
```

```php
$user = \App\Models\User::find(SEU_USER_ID);
$user->is_admin; // Deve retornar true
```

### 4. Verificar Estrutura da Tabela

```bash
php artisan tinker
```

```php
Schema::getColumnListing('users');
// Verificar se 'is_admin' e 'is_blocked' estão na lista
```

---

## ✅ Checklist de Verificação

- [ ] Backend Laravel está rodando (`php artisan serve`)
- [ ] Migration `add_admin_and_blocked_to_users_table` foi executada
- [ ] Rota `/api/admin/users` está registrada em `routes/api.php`
- [ ] Middleware `admin` está registrado e funcionando
- [ ] Controller `AdminController` existe e tem método `listUsers()`
- [ ] `UserResource` existe e inclui campo `isBlocked`
- [ ] Model `User` tem `is_admin` e `is_blocked` no `$fillable` e `$casts`
- [ ] Usuário logado tem `is_admin = true` no banco de dados
- [ ] Token JWT está sendo enviado no header `Authorization: Bearer {token}`
- [ ] Logs do Laravel não mostram erros específicos

---

## 🚀 Solução Rápida (Se nada funcionar)

1. **Verificar logs:**
   ```bash
   tail -n 100 storage/logs/laravel.log
   ```

2. **Limpar cache:**
   ```bash
   php artisan config:clear
   php artisan route:clear
   php artisan cache:clear
   ```

3. **Verificar se o endpoint existe:**
   ```bash
   php artisan route:list | grep admin/users
   ```

4. **Testar diretamente no controller:**
   Adicione `dd('teste')` no início do método `listUsers()` para verificar se está sendo chamado.

---

## 📝 Exemplo Completo do AdminController

Se o arquivo não existir ou estiver incompleto, aqui está um exemplo completo:

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function listUsers(Request $request)
    {
        try {
            $perPage = min((int) $request->get('perPage', 15), 50);
            $page = max((int) $request->get('page', 1), 1);
            
            $query = User::query();
            
            // Filtro por tipo de usuário
            if ($request->has('userType') && in_array($request->userType, ['client', 'driver'])) {
                $query->where('user_type', $request->userType);
            }
            
            // Filtro por status bloqueado
            if ($request->has('isBlocked')) {
                $isBlocked = filter_var($request->isBlocked, FILTER_VALIDATE_BOOLEAN);
                $query->where('is_blocked', $isBlocked);
            }
            
            // Busca por nome ou email
            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }
            
            $total = $query->count();
            $users = $query->orderBy('created_at', 'desc')
                          ->skip(($page - 1) * $perPage)
                          ->take($perPage)
                          ->get();
            
            return response()->json([
                'success' => true,
                'data' => [
                    'users' => UserResource::collection($users),
                    'total' => $total,
                    'page' => $page,
                    'perPage' => $perPage,
                    'totalPages' => (int) ceil($total / $perPage),
                ],
            ]);
        } catch (\Exception $e) {
            \Log::error('Erro ao listar usuários admin', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erro ao carregar usuários: ' . $e->getMessage(),
            ], 500);
        }
    }
}
```

---

## 💡 Dica Final

O erro 500 geralmente retorna uma mensagem mais específica nos logs do Laravel. **Sempre verifique os logs primeiro** antes de tentar outras soluções!
