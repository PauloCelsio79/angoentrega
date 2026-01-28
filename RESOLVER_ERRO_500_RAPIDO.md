# 🚨 Resolver Erro 500 - Guia Rápido

## ❌ Problema

O endpoint `/api/admin/users` está retornando erro **500 (Internal Server Error)**.

## ✅ Alterações no Frontend

- ✅ Desabilitado retry automático para erros 500 (evita múltiplas tentativas)
- ✅ Mensagens de erro mais informativas
- ✅ Interface mostra instruções de diagnóstico quando ocorre erro 500

## 🔧 O Problema Está no Backend Laravel

O erro 500 significa que há um problema no código PHP do backend. Siga estes passos:

### Passo 1: Verificar os Logs do Laravel

No terminal do backend, execute:

```bash
tail -f storage/logs/laravel.log
```

Ou no Windows PowerShell:
```powershell
Get-Content storage/logs/laravel.log -Tail 50 -Wait
```

**Isso mostrará o erro exato que está causando o problema!**

### Passo 2: Verificações Rápidas

#### 2.1. Verificar se a rota existe:

```bash
php artisan route:list | grep "admin/users"
```

Se não aparecer nada, a rota não está registrada.

#### 2.2. Verificar se o Controller existe:

```bash
# Verificar se o arquivo existe
ls app/Http/Controllers/Api/AdminController.php
```

#### 2.3. Verificar se as migrations foram executadas:

```bash
php artisan migrate:status
```

Procure por uma migration que adiciona `is_admin` e `is_blocked` à tabela `users`.

### Passo 3: Solução Rápida

Se o `AdminController` não existir ou estiver incompleto, crie/atualize o arquivo:

**Arquivo:** `app/Http/Controllers/Api/AdminController.php`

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

**Arquivo:** `routes/api.php` (adicionar dentro do grupo de rotas admin):

```php
Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {
    Route::get('/users', [AdminController::class, 'listUsers']);
    // ... outras rotas
});
```

### Passo 4: Verificar UserResource

O `UserResource` deve incluir o campo `isBlocked`:

**Arquivo:** `app/Http/Resources/UserResource.php`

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
        'isBlocked' => $this->is_blocked ?? false, // IMPORTANTE!
        // ... outros campos
    ];
}
```

### Passo 5: Executar Migrations (se necessário)

Se os campos `is_admin` e `is_blocked` não existem:

```bash
php artisan migrate
```

Ou criar a migration manualmente:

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

## 📋 Checklist Rápido

- [ ] Verificar logs: `tail -f storage/logs/laravel.log`
- [ ] Verificar rota: `php artisan route:list | grep admin/users`
- [ ] Verificar Controller existe: `ls app/Http/Controllers/Api/AdminController.php`
- [ ] Verificar migrations: `php artisan migrate:status`
- [ ] Verificar UserResource tem campo `isBlocked`
- [ ] Verificar middleware `admin` está registrado

## 💡 Dica

**Sempre comece verificando os logs do Laravel!** Eles contêm a causa exata do erro 500.

```bash
tail -f storage/logs/laravel.log
```

Depois tente acessar a página novamente e veja o erro específico que aparece nos logs.
