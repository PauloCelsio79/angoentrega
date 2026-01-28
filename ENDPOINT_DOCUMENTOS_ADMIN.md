# 📋 ENDPOINT - VER TODOS OS DOCUMENTOS DO ENTREGADOR

## ⭐ Endpoint Principal para Admin

### GET `/api/admin/drivers/{driverId}/all-documents`

Este endpoint retorna **TODOS** os documentos do entregador incluindo:
- ✅ Documentos pessoais (ID front/back + foto rosto)
- ✅ Carta de condução (frente + verso)
- ✅ Fotos do veículo (frente + lateral + traseira)
- ✅ Matrícula do veículo (texto)
- ✅ Livrete (documento de registro)
- ✅ Status de verificação completo

---

## 🔐 COMO USAR

### Headers Necessários

```
Authorization: Bearer {adminToken}
Content-Type: application/json
```

### URL Exemplo

```
GET http://localhost:8000/api/admin/drivers/123/all-documents
```

### Substituições

- `http://localhost:8000` → Seu domínio da API
- `/api` → Base da API
- `123` → ID do entregador a verificar

---

## 📤 RESPOSTA COMPLETA

```json
{
  "success": true,
  "data": {
    "driver": {
      "id": "123",
      "name": "João Silva",
      "email": "joao@example.com",
      "phone": "965123456",
      "vehicleType": "motorcycle",
      "personalVerificationStatus": "approved",
      "driverDocumentsVerificationStatus": "pending",
      "personalVerificationRejectedReason": null,
      "driverDocumentsVerificationRejectedReason": null
    },
    
    "documentsStatus": {
      "allPersonalDocumentsSubmitted": true,
      "driverLicenseSubmitted": true,
      "vehicleDocumentsSubmitted": true,
      "allDocumentsSubmitted": true
    },
    
    "documents": {
      "personalDocuments": {
        "idFront": "https://example.com/storage/drivers/123/personal/id_front.jpg",
        "idBack": "https://example.com/storage/drivers/123/personal/id_back.jpg",
        "facePhoto": "https://example.com/storage/drivers/123/personal/face.jpg",
        "submitted": true
      },
      
      "driverLicense": {
        "front": "https://example.com/storage/drivers/123/license/front.jpg",
        "back": "https://example.com/storage/drivers/123/license/back.jpg",
        "submitted": true
      },
      
      "vehicleDocuments": {
        "photoFront": "https://example.com/storage/drivers/123/vehicle/front.jpg",
        "photoSide": "https://example.com/storage/drivers/123/vehicle/side.jpg",
        "photoBack": "https://example.com/storage/drivers/123/vehicle/back.jpg",
        "registrationNumber": "AA-00-AA",
        "registrationDocument": "https://example.com/storage/drivers/123/vehicle/livrete.pdf",
        "submitted": true
      }
    }
  }
}
```

---

## 📸 O QUE RETORNA

### 1️⃣ DOCUMENTOS PESSOAIS (3 imagens)
- ✅ `idFront` - Frente do documento de identidade
- ✅ `idBack` - Verso do documento de identidade
- ✅ `facePhoto` - Foto do rosto (para verificação)

### 2️⃣ CARTA DE CONDUÇÃO (2 imagens)
- ✅ `front` - Frente da carta de condução
- ✅ `back` - Verso da carta de condução

### 3️⃣ VEÍCULO (3 imagens + dados)
- ✅ `photoFront` - Foto frontal do veículo
- ✅ `photoSide` - Foto lateral do veículo
- ✅ `photoBack` - Foto traseira do veículo
- ✅ `registrationNumber` - Matrícula (ex: "AA-00-AA")
- ✅ `registrationDocument` - Livrete (PDF ou imagem)

### 4️⃣ STATUS DE VERIFICAÇÃO
- ✅ `driverVerificationStatus` - Status ("pending", "approved", "rejected")
- ✅ `driverVerificationRejectedReason` - Motivo se rejeitado
- ✅ `allDocumentsSubmitted` - Todos os documentos enviados?

---

## 🧪 TESTE COM CURL

```bash
curl -X GET \
  "http://localhost:8000/api/admin/drivers/123/all-documents" \
  -H "Authorization: Bearer seu_token_admin_aqui" \
  -H "Content-Type: application/json"
```

---

## 🧪 TESTE COM POSTMAN

### 1. Criar Request
- Tipo: **GET**
- URL: `http://localhost:8000/api/admin/drivers/123/all-documents`

### 2. Headers
```
Authorization: Bearer {{admin_token}}
Content-Type: application/json
```

### 3. Enviar
- Click em "Send"
- Visualizar resposta

---

## 🎯 ESTRUTURA VISUAL DA RESPOSTA

```
╔═══════════════════════════════════════════════════════════╗
║         DADOS DO ENTREGADOR (driver object)               ║
║  - ID, Nome, Email, Telefone                              ║
║  - Tipo de veículo                                         ║
║  - Status de verificação                                   ║
╚═══════════════════════════════════════════════════════════╝
                              ↓
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌────▼────┐         ┌──────▼──────┐      ┌──────▼──────┐
   │          │        │             │      │             │
   │ PESSOAL  │        │   CARTA     │      │   VEÍCULO   │
   │          │        │             │      │             │
   │ 3 imags  │        │ 2 imagens   │      │ 3 imgs + 2  │
   │          │        │             │      │ dados       │
   └──────────┘        └─────────────┘      └─────────────┘
```

---

## ✅ CASOS DE USO

### Caso 1: Verificar Novo Entregador
```
1. Admin vai para "/admin/drivers"
2. Clica em entregador com status "pending"
3. Chama GET /api/admin/drivers/{id}/all-documents
4. Visualiza todas as 8 imagens + dados
5. Aprova ou rejeita
```

### Caso 2: Entregador Rejeitado Resubmete
```
1. Entregador reefaz upload dos documentos
2. Chama novamente GET /api/admin/drivers/{id}/all-documents
3. Admin vê versão nova dos documentos
4. Aprova
```

### Caso 3: Auditoria
```
1. Admin precisa verificar documentos de entregador antigo
2. Chama GET /api/admin/drivers/{id}/all-documents
3. Consegue acessar histórico completo
4. Verifica datas e status
```

---

## 🔗 ENDPOINTS RELACIONADOS

| Método | Endpoint | Função |
|--------|----------|--------|
| GET | `/api/admin/drivers/documents/pending` | Listar pendentes |
| **GET** | **`/api/admin/drivers/{id}/all-documents`** | **VER TUDO** ⭐ |
| POST | `/api/admin/drivers/{id}/documents/approve` | Aprovar |
| POST | `/api/admin/drivers/{id}/documents/reject` | Rejeitar |

---

## 📊 DADOS RETORNADOS

### Total de Informações

```
✅ 10 dados do driver (ID, nome, email, etc)
✅ 3 URLs de documentos pessoais
✅ 2 URLs de carta de condução
✅ 5 informações de veículo (3 URLs + matrícula + livrete)
✅ 4 flags de status
✅ 2 informações de verificação
─────────────────────────────────────
= 28+ DADOS COMPLETOS POR ENTREGADOR
```

---

## 🎯 INFORMAÇÕES PRINCIPAIS

| Info | Campo | Exemplo |
|------|-------|---------|
| **ID** | `driver.id` | "123" |
| **Nome** | `driver.name` | "João Silva" |
| **Email** | `driver.email` | "joao@example.com" |
| **Telefone** | `driver.phone` | "965123456" |
| **Veículo** | `driver.vehicleType` | "motorcycle" |
| **Matrícula** | `vehicleDocuments.registrationNumber` | "AA-00-AA" |
| **Status** | `driver.driverDocumentsVerificationStatus` | "pending" |

---

## 🎨 COMO EXIBIR NO FRONTEND

### 1. Obter o ID do entregador
```javascript
const driverId = "123"; // De lista anterior
```

### 2. Chamar o endpoint
```javascript
const response = await fetch(
  `/api/admin/drivers/${driverId}/all-documents`,
  {
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### 3. Processar resposta
```javascript
const data = await response.json();

// Acessar documentos
const driver = data.data.driver;
const docs = data.data.documents;
const status = data.data.documentsStatus;

// Exibir imagens
console.log("Foto frente veículo:", docs.vehicleDocuments.photoFront);
console.log("Carta frente:", docs.driverLicense.front);
console.log("Matrícula:", docs.vehicleDocuments.registrationNumber);
```

### 4. Criar galeria visual
```javascript
const images = [
  { title: "Veículo - Frente", url: docs.vehicleDocuments.photoFront },
  { title: "Veículo - Lateral", url: docs.vehicleDocuments.photoSide },
  { title: "Veículo - Traseira", url: docs.vehicleDocuments.photoBack },
  { title: "Carta - Frente", url: docs.driverLicense.front },
  { title: "Carta - Verso", url: docs.driverLicense.back },
  { title: "ID - Frente", url: docs.personalDocuments.idFront },
  { title: "ID - Verso", url: docs.personalDocuments.idBack },
  { title: "Foto Rosto", url: docs.personalDocuments.facePhoto }
];
```

---

## ✨ RESUMO

### Endpoint Chave para Admin Ver Tudo
```
GET /api/admin/drivers/{driverId}/all-documents
```

### Retorna
✅ Fotos do veículo (3 ângulos)
✅ Carta de condução (frente + verso)
✅ Documentos pessoais (3 imagens)
✅ Matrícula do veículo
✅ Livrete (PDF/Imagem)
✅ Status completo

### Autenticação
✅ JWT Bearer token obrigatório
✅ Apenas admins podem acessar

### Segurança
✅ Validação de token
✅ Verificação de permissão admin
✅ URLs seguras via asset() helper

---

**Status: ✅ PRONTO PARA USAR**

Este é o endpoint principal que o admin precisa para visualizar completamente todos os documentos de um entregador.

---

*Última atualização: 28 de Janeiro de 2026*
