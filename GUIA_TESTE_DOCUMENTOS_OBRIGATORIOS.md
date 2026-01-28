# 🧪 Guia de Teste - Janela Obrigatória de Documentos

## 📌 Pré-Requisitos

- Backend Laravel em execução: `php artisan serve` (http://localhost:8000)
- Frontend React em execução: `npm run dev` (http://localhost:5173)
- Test user driver criado: `testdriver2@test.com / password123` (sem documentos aprovados)

## 🎬 Cenários de Teste

### Cenário 1: Driver Sem Documentos - Redirect Obrigatório

**Objetivo:** Verificar que driver sem documentos é automaticamente redirecionado após login

**Passos:**
1. Abra http://localhost:5173/login
2. Digite credenciais:
   - Email: `testdriver2@test.com`
   - Senha: `password123`
3. Clique "Entrar"

**Comportamento Esperado:**
- ✅ Toast verde: "Login realizado com sucesso!"
- ✅ Redireciona automaticamente para `/driver/documents?required=true`
- ✅ Página exibe:
  - Alerta com ícone Lock (laranja)
  - Texto: "Documentos Obrigatórios"
  - Mensagem: "A submissão de documentos é obrigatória..."
  - Botão "Voltar" **NÃO VISIBLE**
- ✅ Console mostra: `🗺️ Navegando para: /driver/documents?required=true`

**Como Verificar:**
```javascript
// Abra DevTools (F12) > Console
// Procure pela mensagem:
// 🗺️ Navegando para: /driver/documents?required=true
```

---

### Cenário 2: Tentar Contornar com URL Direta

**Objetivo:** Verificar que rota `/driver/dashboard` está protegida

**Passos:**
1. Estando já logado como driver (do Cenário 1)
2. Abra console DevTools (F12)
3. Execute: `window.location.href = '/driver/dashboard'`
4. Ou simplesmente digite na URL: `http://localhost:5173/driver/dashboard`

**Comportamento Esperado:**
- ✅ DriverProtectedRoute intercepta
- ✅ Redireciona de volta para `/driver/documents?required=true`
- ✅ Alerta laranja continua visível
- ✅ Não é possível acessar dashboard sem submeter documentos

**Como Verificar:**
```javascript
// DevTools > Network tab
// Veja o redirect:
// GET /driver/dashboard → 302 Redirect → /driver/documents?required=true
```

---

### Cenário 3: Submeter Carta de Condução

**Objetivo:** Upload e validação da carta de condução

**Passos:**
1. Na página `/driver/documents?required=true`
2. Scroll até seção "Carta de Condução"
3. Clique em "Frente da Carta" → Selecione uma imagem qualquer
4. Clique em "Verso da Carta" → Selecione outra imagem
5. Clique "Enviar Carta de Condução"

**Comportamento Esperado:**
- ✅ Imagens aparecem em preview
- ✅ Botão "Enviar" fica habilitado (verde)
- ✅ Clique → Botão muda para "Enviando..."
- ✅ Após 1-2 segundos:
  - Toast verde: "Carta de condução enviada com sucesso!"
  - Imagens são limpas
  - Seção mostra: "✅ Carta de condução já foi enviada"
- ✅ Alerta laranja continua visível (falta documento veículo)

**Como Verificar:**
```javascript
// DevTools > Network > XHR (XMLHttpRequest)
// Procure por POST request:
// POST /api/driver/documents/license
// Status: 200 OK
// Response: { success: true, data: {...} }
```

---

### Cenário 4: Submeter Documentos do Veículo

**Objetivo:** Upload de fotos do veículo + matrícula + livrete

**Passos:**
1. Scroll até seção "Documentos do Veículo"
2. Fotos do Veículo:
   - Clique "Frente" → Selecione imagem 1
   - Clique "Lateral" → Selecione imagem 2
   - Clique "Traseira" → Selecione imagem 3
3. Número de Matrícula:
   - Digite: `AA-00-AA`
4. Livrete:
   - Clique e selecione um PDF ou imagem
5. Clique "Enviar Documentos do Veículo"

**Comportamento Esperado:**
- ✅ Todas as 3 imagens aparecem em preview
- ✅ Matrícula aparece no campo
- ✅ Botão "Enviar" fica habilitado
- ✅ Após submeter:
  - Toast verde: "Documentos do veículo enviados com sucesso!"
  - Seção mostra: "✅ Documentos do veículo já foram enviados"
  - Alerta laranja AINDA VISÍVEL (aguardando aprovação)
- ✅ Status section atualiza:
  - "Carta de Condução: ✅ Enviado"
  - "Documentos do Veículo: ✅ Enviado"
  - "Todos os documentos foram enviados! Aguarde a verificação..."

**Como Verificar:**
```javascript
// DevTools > Network > XHR
// Procure por POST request:
// POST /api/driver/documents/vehicle
// Status: 200 OK
// Response: { success: true, data: {...} }
```

---

### Cenário 5: Admin Aprova Documentos

**Objetivo:** Admin revisa e aprova documentos do driver

**Passos:**
1. Faça logout (canto superior direito)
2. Login com admin:
   - Email: `admin@test.com` (ou admin padrão)
   - Senha: `password123`
3. Acesse `/admin/drivers/documents`
4. Procure pelo driver: "testdriver2@test.com"
5. Clique no driver ou botão de detalhes
6. Modal abre com documentos
7. Clique "Aprovar"
8. Confirma

**Comportamento Esperado:**
- ✅ Página carrega lista de drivers pendentes
- ✅ testdriver2@test.com aparece na lista
- ✅ Modal mostra as imagens enviadas
- ✅ Clique "Aprovar" → Toast: "Driver aprovado com sucesso!"
- ✅ Driver desaparece da lista (ou muda status para "Approved")
- ✅ Backend atualiza: `verification_status = "approved"`

**Como Verificar:**
```javascript
// DevTools > Network > XHR
// Procure por POST request:
// POST /api/admin/drivers/{id}/approve
// Status: 200 OK
```

---

### Cenário 6: Driver Aprovado Faz Login

**Objetivo:** Driver com documentos aprovados consegue acessar dashboard

**Passos:**
1. Faça logout
2. Login novamente:
   - Email: `testdriver2@test.com`
   - Senha: `password123`

**Comportamento Esperado:**
- ✅ Toast verde: "Login realizado com sucesso!"
- ✅ Redireciona para `/driver/dashboard` (NÃO para /driver/documents)
- ✅ Dashboard carrega:
  - Header com nome do driver
  - Seção de entregas disponíveis/minhas entregas
  - Menu de navegação funcionando
- ✅ Console mostra: `🗺️ Navegando para: /driver/dashboard`

**Verificação Adicional:**
- Pode clicar em "Entregas Disponíveis" → `/driver/available`
- Pode clicar em "Minhas Entregas" → `/driver/deliveries`
- Pode clicar em "Documentos" → `/driver/documents` (sem `?required=true`)
- Nenhuma rota redireciona de volta

---

### Cenário 7: Driver Rejeitado Tenta Login

**Objetivo:** Verificar que driver com documentos rejeitados não consegue fazer login

**Pré-Requisito:** Admin rejeitou documentos do driver

**Passos:**
1. Logout (se estiver logado)
2. Tente login:
   - Email: `testdriver2@test.com`
   - Senha: `password123`

**Comportamento Esperado:**
- ✅ Toast vermelho: "Sua conta foi rejeitada: [motivo]"
- ✅ Não redireciona para nenhuma página
- ✅ Fica na página de login
- ✅ Pode tentar novamente enviando novos documentos
- ✅ Console mostra: `⚠️ Documentos rejeitados`

---

### Cenário 8: Query Parameter Obrigatório vs Opcional

**Objetivo:** Verificar diferença de UI entre `?required=true` e sem parâmetro

**Teste 1 - COM required=true:**
1. URL: `http://localhost:5173/driver/documents?required=true`
2. Verificar:
   - ✅ Alerta laranja com Lock icon VISIBLE
   - ✅ Botão "Voltar" OCULTO
   - ✅ Texto: "A submissão de documentos é obrigatória..."

**Teste 2 - SEM required (após aprovação):**
1. Login como driver aprovado
2. Clique em "Documentos" no menu
3. URL: `http://localhost:5173/driver/documents` (sem parâmetro)
4. Verificar:
   - ✅ Alerta laranja NÃO aparece
   - ✅ Botão "Voltar" VISIBLE
   - ✅ Pode clicar voltar para dashboard

**Como Verificar Código:**
```typescript
// DevTools > Sources
// Abra: src/pages/driver/Documents.tsx
// Procure: const isRequired = searchParams.get("required") === "true";
// Veja como isRequired controla renderização
```

---

## 🔍 Verificações de Console

Durante os testes, procure por estas mensagens no console (DevTools > Console):

### Login Bem-Sucedido:
```
🔐 Iniciando login com: testdriver2@test.com
🔐 Resposta do login: {success: true, data: {...}}
✅ Login bem-sucedido, dados: {...}
🚗 Verificando status do driver...
  - verificationStatus: pending
  - isBlocked: false
🧑 Usuário normalizado: {...}
🗺️ Navegando para: /driver/documents?required=true
```

### Upload de Documento:
```
POST /api/driver/documents/license 200 OK
POST /api/driver/documents/vehicle 200 OK
```

### Redirect Automático:
```
🗺️ Navegando para: /driver/documents?required=true
```

---

## 🧩 Checklist de Teste Completo

- [ ] Driver sem documentos é redirecionado após login ✅
- [ ] Alerta laranja com Lock icon aparece ✅
- [ ] Botão "Voltar" está oculto quando required=true ✅
- [ ] Tentativa de acessar /driver/dashboard é bloqueada ✅
- [ ] Upload de carta de condução funciona ✅
- [ ] Upload de documentos veículo funciona ✅
- [ ] Toast notifications aparecem ✅
- [ ] Status é atualizado após upload ✅
- [ ] Admin pode aprovar documentos ✅
- [ ] Driver aprovado acessa dashboard normalmente ✅
- [ ] Driver rejeitado não consegue fazer login ✅
- [ ] Query parameter `?required=true` controla UI ✅
- [ ] Sem parâmetro mostra botão "Voltar" ✅
- [ ] Múltiplos redirecionamentos funcionam corretamente ✅
- [ ] Console mostra mensagens corretas ✅

---

## 🐛 Troubleshooting

### Problema: Login fica em loading infinito
**Solução:**
- Verifique se backend está rodando: `php artisan serve`
- Verifique se há erro 500 em Network > XHR
- Consulte logs do backend: `storage/logs/laravel.log`

### Problema: Documentos não enviam
**Solução:**
- Verifique se arquivo foi selecionado (preview apareça)
- Verifique Network > XHR para erro 400/500
- Tente com arquivo menor (< 5MB)

### Problema: DriverProtectedRoute não redireciona
**Solução:**
- Abra DevTools > Elements
- Procure por `window.location.href`
- Verifique se há erro no console

### Problema: Toast não aparece
**Solução:**
- Verifique se Sonner está importado
- Abra console > procure por `toast.` chamadas
- Verifique se toaster.tsx tem setup correto

---

## 📱 Teste em Mobile (Responsividade)

1. Abra DevTools (F12)
2. Clique no ícone de device (top-left)
3. Escolha "iPhone 12 Pro" ou similar
4. Teste a página `/driver/documents?required=true`

**Verificar:**
- ✅ Alerta ainda visível e legível
- ✅ Botões de upload funcionam com touch
- ✅ Imagens de preview aparecem
- ✅ Cards são responsivas
- ✅ Sem scroll horizontal desnecessário

---

## 🎥 Gravação de Teste

Para gravar um vídeo do fluxo completo:

1. Abra a aplicação
2. Use ferramenta de gravação (OBS Studio, ScreenFlow, etc.)
3. Siga o **Cenário 1 → 2 → 3 → 4 → 5 → 6**
4. Salve com nome: `test_driver_documents_flow.mp4`

---

**Última Atualização:** 2024
**Status:** ✅ Pronto para Teste em Produção
