# ✅ Solução: Erro 500 no Endpoint `/api/admin/users`

## 🔧 Alterações Realizadas no Frontend

### 1. Melhorado Tratamento de Erros na Página de Usuários

- ✅ Adicionada exibição de mensagens de erro mais detalhadas
- ✅ Adicionado botão "Tentar novamente" quando ocorre erro
- ✅ Melhorada a captura de mensagens de erro do backend

### 2. Melhorado Tratamento de Erros na Função `request()`

- ✅ Melhor tratamento de respostas não-JSON (comum em erros 500)
- ✅ Mensagens de erro mais específicas para diferentes códigos HTTP:
  - **500**: "Erro interno do servidor. Verifique os logs do backend."
  - **403**: "Acesso negado. Você não tem permissão para esta ação."
  - **404**: "Recurso não encontrado."

---

## 🎯 Próximos Passos para Resolver o Erro 500

O erro 500 é um **erro do backend**. Siga estes passos:

### Passo 1: Verificar Logs do Backend Laravel

No terminal do backend, execute:

```bash
# Linux/Mac
tail -f storage/logs/laravel.log

# Windows PowerShell
Get-Content storage/logs/laravel.log -Tail 50 -Wait
```

Isso mostrará o erro específico que está causando o problema.

### Passo 2: Verificar Checklist do Backend

Consulte o arquivo `DIAGNOSTICO_ERRO_500_ADMIN_USERS.md` que foi criado com um guia completo de diagnóstico.

**Principais pontos a verificar:**

1. ✅ **Migration executada?**
   ```bash
   php artisan migrate:status
   php artisan migrate
   ```

2. ✅ **Rota registrada?**
   ```bash
   php artisan route:list | grep admin/users
   ```

3. ✅ **Controller existe?**
   - Arquivo: `app/Http/Controllers/Api/AdminController.php`
   - Método: `listUsers()`

4. ✅ **Middleware registrado?**
   - Arquivo: `app/Http/Middleware/AdminMiddleware.php`
   - Registrado em `app/Http/Kernel.php` ou `bootstrap/app.php`

5. ✅ **Campos no banco?**
   - `is_admin` e `is_blocked` existem na tabela `users`?

6. ✅ **UserResource existe?**
   - Arquivo: `app/Http/Resources/UserResource.php`
   - Inclui campo `isBlocked`?

### Passo 3: Testar o Endpoint Manualmente

Use Postman, Insomnia ou curl:

```bash
curl -X GET "http://localhost:8000/api/admin/users?page=1&perPage=15" \
  -H "Authorization: Bearer SEU_TOKEN_JWT" \
  -H "Accept: application/json"
```

Substitua `SEU_TOKEN_JWT` pelo token de um usuário admin.

### Passo 4: Verificar se o Usuário é Admin

```bash
php artisan tinker
```

```php
$user = \App\Models\User::where('email', 'seu-email@exemplo.com')->first();
$user->is_admin; // Deve retornar true
```

Se retornar `false` ou `null`, você precisa tornar o usuário admin:

```php
$user->is_admin = true;
$user->save();
```

---

## 📋 Exemplo de Implementação do Backend

Se o `AdminController` não existir ou estiver incompleto, use este exemplo:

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

**Arquivo:** `routes/api.php`

```php
Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {
    Route::get('/users', [AdminController::class, 'listUsers']);
    Route::get('/users/{id}', [AdminController::class, 'getUserDetails']);
    Route::post('/users/{id}/toggle-block', [AdminController::class, 'toggleBlockUser']);
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
});
```

---

## 🎨 Melhorias no Frontend

Agora, quando ocorrer um erro 500:

1. ✅ A página exibirá uma mensagem de erro clara
2. ✅ Mostrará a mensagem específica retornada pelo backend (se disponível)
3. ✅ Terá um botão "Tentar novamente" para refazer a requisição
4. ✅ Tratamento melhor de respostas não-JSON

---

## 📞 Se o Problema Persistir

1. **Verifique os logs do Laravel** - Eles contêm a causa raiz do erro
2. **Teste o endpoint diretamente** - Use Postman/curl para isolar o problema
3. **Verifique a documentação** - Consulte `DIAGNOSTICO_ERRO_500_ADMIN_USERS.md`
4. **Verifique se o backend está rodando** - `php artisan serve`

---

## ✅ Resumo

- ✅ Frontend melhorado com tratamento de erros
- ✅ Mensagens de erro mais informativas
- ✅ Documentação de diagnóstico criada
- ⚠️ **Ação necessária:** Verificar e corrigir o backend Laravel

O problema está no backend. Use os logs do Laravel para identificar a causa exata!
