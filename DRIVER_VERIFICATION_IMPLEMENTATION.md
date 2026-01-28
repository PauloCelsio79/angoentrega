# 🚗 Sistema de Verificação de Identidade para Entregadores

## 📋 Resumo das Mudanças

Foi implementado um sistema completo de verificação de identidade para entregadores. Agora, quando um entregador se cadastra, ele deve enviar:

1. **Foto da frente do bilhete de identidade** (`idFront`)
2. **Foto do verso do bilhete de identidade** (`idBack`)
3. **Foto do rosto** (`facePhoto`)

Após o envio, os documentos ficam pendentes de aprovação pelo administrador. O entregador só poderá usar a conta após a aprovação.

## 🔧 Mudanças Implementadas

### 1. Banco de Dados

**Migration:** `2026_01_27_184134_add_verification_fields_to_users_table.php`

Adiciona os seguintes campos na tabela `users`:
- `id_front` (string, nullable) - Caminho da foto da frente do bilhete
- `id_back` (string, nullable) - Caminho da foto do verso do bilhete
- `face_photo` (string, nullable) - Caminho da foto do rosto
- `verification_status` (enum: 'pending', 'approved', 'rejected') - Status da verificação
- `verification_rejected_reason` (text, nullable) - Motivo da rejeição (se aplicável)

### 2. Modelo User

**Arquivo:** `app/Models/User.php`

- Adicionados novos campos no `$fillable`
- Novos métodos helper:
  - `isDriver()` - Verifica se o usuário é entregador
  - `isVerified()` - Verifica se o entregador está aprovado (clientes sempre retornam true)
  - `isVerificationPending()` - Verifica se está aguardando aprovação

### 3. Validação de Registro

**Arquivo:** `app/Http/Requests/RegisterRequest.php`

- Validação de uploads obrigatórios quando `userType=driver`:
  - `idFront`: imagem (jpeg, png, jpg), máximo 5MB
  - `idBack`: imagem (jpeg, png, jpg), máximo 5MB
  - `facePhoto`: imagem (jpeg, png, jpg), máximo 5MB

### 4. Controller de Autenticação

**Arquivo:** `app/Http/Controllers/Api/AuthController.php`

#### `register()`
- Processa uploads de documentos para entregadores
- Salva arquivos em `storage/app/public/drivers/documents/{timestamp}/`
- Define `verification_status` como `pending` para entregadores
- **Não gera token** para entregadores (aguardam aprovação)
- Clientes recebem token normalmente

#### `login()`
- Verifica se o entregador está aprovado antes de permitir login
- Retorna mensagens específicas:
  - `pending`: "Sua conta está aguardando aprovação..."
  - `rejected`: "Sua conta foi rejeitada. Motivo: ..."

### 5. Middleware de Autenticação

**Arquivo:** `app/Http/Middleware/ApiAuth.php`

- Verifica se entregador está aprovado antes de permitir acesso às rotas protegidas
- Camada extra de segurança (mesmo que o login já verifique)

### 6. Controller Admin

**Arquivo:** `app/Http/Controllers/Api/AdminController.php`

Novos métodos:

#### `listPendingDrivers()`
Lista todos os entregadores com status `pending`:
- Suporta busca por nome/email
- Paginação (máximo 50 por página)

#### `approveDriver($id)`
Aprova um entregador:
- Altera `verification_status` para `approved`
- Limpa `verification_rejected_reason`

#### `rejectDriver($id)`
Rejeita um entregador:
- Requer campo `reason` (obrigatório, máximo 500 caracteres)
- Altera `verification_status` para `rejected`
- Salva motivo da rejeição

#### `getDriverDocuments($id)`
Retorna URLs dos documentos do entregador:
- URLs completas para acesso às imagens
- Útil para visualização no painel admin

### 7. Rotas

**Arquivo:** `routes/api.php`

Novas rotas protegidas por middleware `admin`:

```
GET    /api/admin/drivers/pending           - Listar entregadores pendentes
GET    /api/admin/drivers/{id}/documents    - Ver documentos do entregador
POST   /api/admin/drivers/{id}/approve      - Aprovar entregador
POST   /api/admin/drivers/{id}/reject       - Rejeitar entregador (requer 'reason')
```

### 8. Resource

**Arquivo:** `app/Http/Resources/UserResource.php`

- Inclui `verificationStatus` e `isVerified` para entregadores
- Inclui `verificationRejectedReason` se rejeitado
- Para admins visualizando entregadores: inclui URLs dos documentos (`documents`)

## 🚀 Como Usar

### 1. Executar Migration

```bash
php artisan migrate
```

### 2. Criar Link Simbólico do Storage

Para que as imagens sejam acessíveis via URL, é necessário criar o link simbólico:

```bash
php artisan storage:link
```

Isso criará um link de `public/storage` para `storage/app/public`, permitindo acesso às imagens via URL.

### 3. Cadastro de Entregador

**Endpoint:** `POST /api/auth/register`

**Body (multipart/form-data):**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "phone": "923456789",
  "password": "senha123",
  "province": "Luanda",
  "userType": "driver",
  "vehicleType": "moto",
  "idFront": [arquivo de imagem],
  "idBack": [arquivo de imagem],
  "facePhoto": [arquivo de imagem]
}
```

**Resposta (201):**
```json
{
  "success": true,
  "message": "Cadastro realizado com sucesso! Seus documentos foram enviados para análise...",
  "data": {
    "user": { ... },
    "verificationStatus": "pending",
    "requiresApproval": true
  }
}
```

**Nota:** Não será retornado token. O entregador precisará aguardar aprovação.

### 4. Login de Entregador Pendente

**Endpoint:** `POST /api/auth/login`

**Resposta (403) se pendente:**
```json
{
  "success": false,
  "message": "Sua conta está aguardando aprovação...",
  "code": "VERIFICATION_PENDING",
  "verificationStatus": "pending"
}
```

**Resposta (403) se rejeitado:**
```json
{
  "success": false,
  "message": "Sua conta foi rejeitada. Motivo: Documentos ilegíveis",
  "code": "VERIFICATION_REJECTED",
  "verificationStatus": "rejected",
  "rejectedReason": "Documentos ilegíveis"
}
```

### 5. Admin: Listar Pendentes

**Endpoint:** `GET /api/admin/drivers/pending?search=joao&perPage=15`

**Headers:**
```
Authorization: Bearer {admin_token}
```

**Resposta (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "João Silva",
      "email": "joao@example.com",
      "verificationStatus": "pending",
      "isVerified": false,
      "documents": {
        "idFront": "http://localhost/storage/drivers/documents/1234567890/front.jpg",
        "idBack": "http://localhost/storage/drivers/documents/1234567890/back.jpg",
        "facePhoto": "http://localhost/storage/drivers/documents/1234567890/face.jpg"
      }
    }
  ],
  "pagination": { ... }
}
```

### 6. Admin: Ver Documentos

**Endpoint:** `GET /api/admin/drivers/{id}/documents`

**Resposta (200):**
```json
{
  "success": true,
  "data": {
    "driver": {
      "id": 1,
      "name": "João Silva",
      "email": "joao@example.com",
      "verificationStatus": "pending",
      "rejectedReason": null
    },
    "documents": {
      "idFront": "http://localhost/storage/drivers/documents/1234567890/front.jpg",
      "idBack": "http://localhost/storage/drivers/documents/1234567890/back.jpg",
      "facePhoto": "http://localhost/storage/drivers/documents/1234567890/face.jpg"
    }
  }
}
```

### 7. Admin: Aprovar Entregador

**Endpoint:** `POST /api/admin/drivers/{id}/approve`

**Headers:**
```
Authorization: Bearer {admin_token}
```

**Resposta (200):**
```json
{
  "success": true,
  "message": "Entregador aprovado com sucesso",
  "data": {
    "id": "1",
    "verificationStatus": "approved",
    "isVerified": true
  }
}
```

Após aprovação, o entregador poderá fazer login normalmente.

### 8. Admin: Rejeitar Entregador

**Endpoint:** `POST /api/admin/drivers/{id}/reject`

**Body:**
```json
{
  "reason": "Documentos ilegíveis ou não correspondem ao perfil"
}
```

**Resposta (200):**
```json
{
  "success": true,
  "message": "Entregador rejeitado",
  "data": {
    "id": "1",
    "verificationStatus": "rejected",
    "verificationRejectedReason": "Documentos ilegíveis ou não correspondem ao perfil",
    "isVerified": false
  }
}
```

## 🔒 Segurança e Validações

1. **Upload de Arquivos:**
   - Apenas imagens (jpeg, png, jpg)
   - Tamanho máximo: 5MB por arquivo
   - Armazenamento em `storage/app/public`

2. **Acesso às Rotas:**
   - Entregadores não aprovados não conseguem fazer login
   - Entregadores não aprovados não conseguem acessar rotas protegidas
   - Apenas admins podem aprovar/rejeitar

3. **Validação de Aprovação:**
   - Não é possível aprovar/rejeitar entregador que já foi analisado
   - Rejeição requer motivo obrigatório

## 📝 Notas Importantes

- Clientes não precisam de verificação (sempre `isVerified()` retorna `true`)
- Entregadores criados antes desta implementação terão `verification_status = 'pending'` por padrão
- Documentos são armazenados em `storage/app/public/drivers/documents/{timestamp}/`
- URLs dos documentos são geradas automaticamente via `Storage::url()`
- O link simbólico (`php artisan storage:link`) é necessário para acesso via HTTP

## 🎯 Fluxo Completo

1. **Entregador se cadastra** → Uploads documentos → Status: `pending` → Sem token
2. **Entregador tenta fazer login** → Bloqueado → Mensagem: "Aguardando aprovação"
3. **Admin visualiza pendentes** → `/api/admin/drivers/pending`
4. **Admin vê documentos** → `/api/admin/drivers/{id}/documents`
5. **Admin aprova ou rejeita** → `/api/admin/drivers/{id}/approve` ou `/reject`
6. **Se aprovado** → Entregador pode fazer login normalmente
7. **Se rejeitado** → Entregador vê motivo ao tentar fazer login

## 🔄 Próximos Passos (Sugestões)

- [ ] Notificações por email quando entregador é aprovado/rejeitado
- [ ] Histórico de aprovações/rejeições
- [ ] Possibilidade de reenvio de documentos após rejeição
- [ ] Dashboard admin com estatísticas de verificações pendentes
- [ ] Upload de documentos adicionais (CNH, seguro, etc.)
