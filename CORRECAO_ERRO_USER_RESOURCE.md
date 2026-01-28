# 🔧 Correção: Erro no UserResource.php

## ❌ Erro Identificado

```
Call to a member function toISOString() on null
Arquivo: app/Http/Resources/UserResource.php
Linha: 29
```

## 🔍 Causa

O erro ocorre porque o código está tentando chamar `toISOString()` em um campo de data que é `null`. Isso geralmente acontece quando:

1. Um usuário foi criado sem um campo `created_at` ou `updated_at` definido
2. O campo de data está sendo acessado antes de ser inicializado
3. Há um campo de data opcional que não foi verificado

## ✅ Solução

### Opção 1: Usar Null-Safe Operator (Recomendado - PHP 8.0+)

No arquivo `app/Http/Resources/UserResource.php`, linha 29 (ou onde está o erro), altere:

**Antes:**
```php
'created_at' => $this->created_at->toISOString(),
```

**Depois:**
```php
'created_at' => $this->created_at?->toISOString() ?? null,
```

Ou se quiser formatar apenas se existir:

```php
'created_at' => $this->created_at ? $this->created_at->toISOString() : null,
```

### Opção 2: Verificação Condicional (PHP 7.x)

Se estiver usando PHP 7.x, use:

```php
'created_at' => $this->created_at ? $this->created_at->toISOString() : null,
```

### Opção 3: Verificar Todos os Campos de Data

Se houver múltiplos campos de data, verifique todos:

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
        'isBlocked' => $this->is_blocked ?? false,
        // Campos de data com verificação
        'created_at' => $this->created_at ? $this->created_at->toISOString() : null,
        'updated_at' => $this->updated_at ? $this->updated_at->toISOString() : null,
        'email_verified_at' => $this->email_verified_at ? $this->email_verified_at->toISOString() : null,
        // ... outros campos
    ];
}
```

## 📋 Exemplo Completo do UserResource.php

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'province' => $this->province,
            'userType' => $this->user_type,
            'isBlocked' => $this->is_blocked ?? false,
            
            // Campos de data com verificação null-safe
            'created_at' => $this->created_at?->toISOString() ?? null,
            'updated_at' => $this->updated_at?->toISOString() ?? null,
            'email_verified_at' => $this->email_verified_at?->toISOString() ?? null,
        ];
    }
}
```

## 🔍 Como Identificar Qual Campo Está Causando o Erro

1. Abra o arquivo `app/Http/Resources/UserResource.php`
2. Vá para a linha 29 (ou a linha indicada no erro)
3. Veja qual campo de data está sendo formatado sem verificação
4. Adicione a verificação conforme mostrado acima

## ✅ Após a Correção

1. Salve o arquivo
2. Teste novamente a página `/admin/users`
3. O erro deve desaparecer

## 💡 Dica

Se o erro persistir, verifique se há outros campos de data no `UserResource` que também precisam de verificação. Use o comando:

```bash
grep -n "toISOString\|toDateString\|format" app/Http/Resources/UserResource.php
```

Isso mostrará todas as linhas onde datas estão sendo formatadas.
