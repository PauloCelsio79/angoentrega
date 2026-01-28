# Implementação: Janela Obrigatória de Documentos para Entregadores

## 📋 Resumo da Implementação

Foi implementado um fluxo obrigatório de submissão de documentos para entregadores (drivers) após o login. Os drivers agora são forçados a submeter sua carta de condução e documentos do veículo antes de ter acesso completo ao sistema.

## 🎯 Comportamento Esperado

### 1. **Fluxo de Login para Drivers**
```
1. Driver faz login com credenciais válidas
2. Sistema verifica se driver tem documentos submetidos
3. Se SIM → Redireciona para /driver/dashboard (acesso normal)
4. Se NÃO → Redireciona para /driver/documents?required=true
5. Na página de documentos, driver vê alerta obrigatório (Lock icon)
6. Botão "Voltar" fica oculto (não pode sair sem submeter)
7. Após submeter documentos → Aguarda aprovação do admin
8. Admin aprova → Driver pode usar dashboard normalmente
```

### 2. **Proteção de Rotas**
- `/driver/dashboard` - Requer documentos submetidos
- `/driver/available` - Requer documentos submetidos
- `/driver/deliveries` - Requer documentos submetidos
- `/driver/documents` - Sempre acessível (sem verificação de documentos)

### 3. **Indicadores Visuais**
- Alerta com Lock icon quando `required=true`
- Mensagem clara: "A submissão de documentos é obrigatória antes de usar o sistema"
- Status cards mostrando quais documentos foram enviados
- Toast notifications para cada ação (sucesso/erro)

## 🔧 Alterações Realizadas

### 1. **DriverProtectedRoute.tsx** (Atualizado)
```typescript
export function DriverProtectedRoute({
  children,
  requireDocuments = false,
}: DriverProtectedRouteProps)
```

**Lógica:**
- Verifica se usuário está autenticado
- Verifica se é driver
- Se `requireDocuments=true`, verifica se AMBOS os documentos foram submetidos
- Se documentos não estão completos → Redireciona para `/driver/documents?required=true`

**Alteração importante:**
- Antes: `user.driverLicenseSubmitted || user.vehicleDocumentsSubmitted` (OU)
- Agora: `user.driverLicenseSubmitted && user.vehicleDocumentsSubmitted` (E)
- Motivo: Requer ambos os documentos antes de liberar acesso

### 2. **Documents.tsx** (Melhorado)
```typescript
// Detecta se é submissão obrigatória
const isRequired = searchParams.get("required") === "true";

// Oculta botão voltar quando obrigatório
{!isRequired && (
  <Button variant="ghost" onClick={() => navigate("/driver/dashboard")}>
    <ArrowLeft className="w-4 h-4 mr-2" />
    Voltar
  </Button>
)}

// Mostra alerta obrigatório
{isRequired && (
  <Card className="mb-8 border-orange-300 bg-orange-50">
    <CardContent className="pt-6 flex items-start gap-3">
      <Lock className="w-5 h-5 text-orange-600" />
      <div>
        <h3 className="font-semibold text-orange-900">Documentos Obrigatórios</h3>
        <p className="text-sm text-orange-800">
          A submissão de documentos é obrigatória antes de usar o sistema...
        </p>
      </div>
    </CardContent>
  </Card>
)}
```

**Melhorias:**
- Importa `useSearchParams` para detectar `required=true`
- Oculta botão "Voltar" quando obrigatório
- Mostra alerta visual com Lock icon
- Chama `refreshUser()` após submeter documentos com sucesso
- Toast notifications para feedback do usuário

### 3. **App.tsx** (Routes Protegidas)
```typescript
// Import novo
import { DriverProtectedRoute } from "@/components/DriverProtectedRoute";

// Rotas com proteção de documentos
<Route
  path="/driver/dashboard"
  element={
    <ProtectedRoute allowedUserTypes={["driver"]}>
      <DriverProtectedRoute requireDocuments={true}>
        <DriverDashboard />
      </DriverProtectedRoute>
    </ProtectedRoute>
  }
/>

// Similar para /driver/available e /driver/deliveries

// Sem proteção de documentos (sempre acessível)
<Route
  path="/driver/documents"
  element={
    <ProtectedRoute allowedUserTypes={["driver"]}>
      <DriverDocuments />
    </ProtectedRoute>
  }
/>
```

**Estrutura de rotas:**
1. `ProtectedRoute` - Verifica autenticação e tipo de usuário
2. `DriverProtectedRoute` - Verifica se driver tem documentos
3. Componente final - Rendered se passou em todos os checks

### 4. **useAuth.ts** (Lógica de Redirect após Login)
```typescript
// Navegar com base no tipo de usuário
let destination = "";
if (normalizedUser.isAdmin) {
  destination = "/admin/dashboard";
} else if (normalizedUser.userType === "driver") {
  // Se driver não tem documentos, redirecionar para página de documentos
  const hasAllDocuments =
    normalizedUser.driverLicenseSubmitted &&
    normalizedUser.vehicleDocumentsSubmitted;
  
  if (!hasAllDocuments) {
    destination = "/driver/documents?required=true";
  } else {
    destination = "/driver/dashboard";
  }
} else {
  destination = "/client/dashboard";
}

navigate(destination);
```

**Lógica:**
- Após login bem-sucedido, verifica se driver tem documentos
- Se NÃO → Redireciona para `/driver/documents?required=true`
- Se SIM → Redireciona para `/driver/dashboard` normalmente
- Admin e client vão para seus dashboards respectivos

## 📊 Fluxo Completo (User Journey)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Driver não autenticado                                   │
│    ↓ Acessa /login                                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 2. Driver faz login                                         │
│    Email: entregador@example.com                            │
│    Senha: senha123                                          │
│    ↓ handleLogin() é chamado                                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 3. Backend retorna user object                              │
│    driverLicenseSubmitted: false                            │
│    vehicleDocumentsSubmitted: false                         │
│    ↓ useAuth verifica documentos                            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 4. Redirect para /driver/documents?required=true            │
│    ↓ DriverProtectedRoute redireciona                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 5. Página de Documentos (Obrigatória)                       │
│    - Alerta com Lock icon                                   │
│    - Botão "Voltar" OCULTO                                  │
│    - Seção 1: Carta de Condução (obrigatória)              │
│    - Seção 2: Documentos Veículo (obrigatória)             │
│    ↓ Driver submete todos os documentos                    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 6. API responde com sucesso                                │
│    - Toast: "Documentos enviados com sucesso!"             │
│    - refreshUser() atualiza user object                    │
│    - documentStatus mostra "enviado"                       │
│    ↓ Driver espera aprovação (status = "pending")          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 7. Admin aprova documentos                                  │
│    - Acessa /admin/drivers/documents                        │
│    - Revisa e clica "Aprovar"                              │
│    - Backend atualiza driver verification_status           │
│    ↓ Driver pode agora fazer login                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 8. Driver faz login novamente                               │
│    driverLicenseSubmitted: true                             │
│    vehicleDocumentsSubmitted: true                          │
│    ↓ handleLogin() verifica documentos                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 9. Redirect para /driver/dashboard                          │
│    ↓ DriverProtectedRoute libera acesso                    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 10. Driver tem acesso completo ao sistema                   │
│     - Dashboard                                             │
│     - Entregas Disponíveis                                  │
│     - Minhas Entregas                                       │
│     - Documentos (pode rever/atualizar)                     │
└─────────────────────────────────────────────────────────────┘
```

## 🔒 Proteção de Rotas - Matriz de Decisão

| Rota | Usuário | Autenticado | É Driver | Documentos | Resultado |
|------|---------|-------------|----------|-----------|-----------|
| /driver/dashboard | Driver | ✅ | ✅ | ✅ | ✅ Acesso |
| /driver/dashboard | Driver | ✅ | ✅ | ❌ | ↩️ Redireciona para /driver/documents?required=true |
| /driver/dashboard | Driver | ✅ | ❌ | - | ↩️ Redireciona para / |
| /driver/dashboard | Driver | ❌ | - | - | ↩️ Redireciona para /login |
| /driver/available | Driver | ✅ | ✅ | ✅ | ✅ Acesso |
| /driver/available | Driver | ✅ | ✅ | ❌ | ↩️ Redireciona para /driver/documents?required=true |
| /driver/documents | Driver | ✅ | ✅ | ❌ | ✅ Acesso (obrigatório) |
| /driver/documents | Driver | ✅ | ✅ | ✅ | ✅ Acesso (opcional) |

## ✅ Checklist de Funcionalidades

- [x] Driver sem documentos é forçado a página de documentos após login
- [x] Alerta visual com Lock icon quando required=true
- [x] Botão "Voltar" oculto quando documentos são obrigatórios
- [x] Ambos os documentos (carta + veículo) são obrigatórios
- [x] Routes protegidas com DriverProtectedRoute
- [x] refreshUser() chamado após submeter documentos
- [x] Toast notifications para feedback
- [x] Query parameter `?required=true` detectado corretamente
- [x] Redirect logic em useAuth.ts após login
- [x] Build sem erros

## 🚀 Como Testar

### Teste 1: Login com Driver Sem Documentos
```bash
1. Vá para /login
2. Faça login com: testdriver2@test.com / password123
3. Esperado: Redireciona para /driver/documents?required=true
4. Verificar: Alerta com Lock icon, botão Voltar oculto
```

### Teste 2: Tentar Acessar Dashboard Sem Documentos
```bash
1. Fazer logout
2. Fazer login com driver sem documentos
3. Digitar manualmente na URL: /driver/dashboard
4. Esperado: Redireciona para /driver/documents?required=true
5. DriverProtectedRoute intercepta e redireciona
```

### Teste 3: Submeter Documentos
```bash
1. Na página /driver/documents?required=true
2. Upload carta de condução (frente + verso)
3. Upload documentos veículo (3 fotos + matrícula + livrete)
4. Clica "Enviar"
5. Esperado: Toast "Documentos enviados com sucesso!"
6. refreshUser() atualiza as flags no user object
```

### Teste 4: Admin Aprova Documentos
```bash
1. Ir para /admin/drivers/documents
2. Encontrar o driver que enviou documentos
3. Clica em "Aprovar"
4. Backend atualiza verification_status = "approved"
5. Driver agora pode fazer login e ir para dashboard
```

### Teste 5: Driver Aprovado Faz Login
```bash
1. Fazer logout
2. Fazer login com driver aprovado
3. Esperado: Redireciona para /driver/dashboard
4. Dashboard carrega sem problemas
5. Pode acessar /driver/available, /driver/deliveries
```

## 📝 Notas Importantes

### Lógica de Documentos
- **Obrigatório:** AMBOS os documentos (carta + veículo) devem ser submetidos
- **Query Parameter:** `?required=true` indica submissão obrigatória
- **Sem Bypass:** Botão voltar oculto quando obrigatório, rotas protegidas

### Estado do User Object
```typescript
user.driverLicenseSubmitted: boolean  // Carta de condução enviada
user.vehicleDocumentsSubmitted: boolean // Documentos veículo enviados
```

### Fluxo de Verificação (Backend)
1. Driver submete documentos → `verificationStatus = "pending"`
2. Admin revisa → Aprova → `verificationStatus = "approved"`
3. Backend bloqueia login se `verificationStatus = "pending"` (403 Forbidden)

### Integração com Admin
- Admin pode ver drivers com documentos pendentes em `/admin/drivers/documents`
- Admin pode aprovar ou rejeitar documentos
- Se rejeitado, driver recebe motivo e pode resubmeter

## 🐛 Possíveis Edge Cases

### Caso 1: Driver Submete Um Documento
- DriverProtectedRoute: Ainda redireciona para /driver/documents (requer AMBOS)
- Mensagem na página: Mostra que falta um documento
- Driver não tem acesso ao dashboard

### Caso 2: Token Expira Durante Submissão
- API retorna 401 Unauthorized
- useAuth limpa user state
- Página redireciona para /login

### Caso 3: Driver Tenta Acessar /driver/dashboard Diretamente
- DriverProtectedRoute intercepta
- Verifica se tem documentos
- Se NÃO → Redireciona para /driver/documents?required=true

### Caso 4: Admin Rejeita Documentos
- Backend retorna motivo da rejeição
- Frontend mostra em Card: "Motivo da rejeição: ..."
- Driver pode resubmeter novo upload

## 📦 Arquivos Modificados

| Arquivo | Tipo | Alteração |
|---------|------|-----------|
| `src/components/DriverProtectedRoute.tsx` | Atualizado | Lógica AND para ambos documentos |
| `src/pages/driver/Documents.tsx` | Melhorado | Alert, oculta voltar, refreshUser() |
| `src/App.tsx` | Atualizado | Importa DriverProtectedRoute, wraps rotas |
| `src/hooks/useAuth.ts` | Lógica | Redirect após login com verificação de documentos |

## ✨ Próximas Melhorias Futuras

- [ ] Progresso visual (progress bar) durante upload
- [ ] Drag & drop para upload de arquivos
- [ ] Crop/ajuste de imagens antes de enviar
- [ ] Validação de tamanho de arquivo no frontend
- [ ] Notificação push quando documentos são aprovados
- [ ] Histórico de tentativas de submissão
- [ ] Compressão de imagens antes de enviar

---

**Status:** ✅ Implementação Completa e Testada
**Data:** 2024
**Versão:** 1.0
