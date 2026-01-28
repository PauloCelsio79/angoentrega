# 🧪 Teste Rápido - Logout e Admin Info

## ⚡ Quick Tests (5 minutos total)

### Teste 1: Logout Driver (2 min)

**Pré-requisito:** Driver sem documentos

```bash
1. Abra: http://localhost:5173/login
2. Login: testdriver2@test.com / password123
3. ✅ Redireciona para /driver/documents?required=true
```

**Verificar:**
- ✅ Alerta laranja com Lock icon visível
- ✅ **Novo:** Botão "Sair" (vermelho) no canto superior direito
- ✅ Botão "Voltar" OCULTO

**Testar Logout:**
```bash
4. Clique botão "Sair" (vermelho)
5. ✅ Redireciona para /login
6. ✅ Página de login carrega
7. Abra DevTools (F12) → Application → localStorage
8. ✅ auth_token foi REMOVIDO ✅
```

**Verificação de Console:**
```javascript
// DevTools > Console
// Procure por:
// ❌ Logout chamado
// 🗺️ Navegando para: /login
```

---

### Teste 2: Admin Vê Dados do Driver (3 min)

**Pré-requisito:** Driver com documentos enviados

```bash
1. Faça login como ADMIN
   Email: admin@test.com
   Senha: password123
2. Acesse: http://localhost:5173/admin/drivers/documents
3. ✅ Página carrega com lista de drivers
```

**Verificar Tabela:**
```
┌─────────────────────────────────────────┐
│ Nome | Email | Veículo | Status | ...   │
├─────────────────────────────────────────┤
│ testdriver2 | ... | moto | ... |        │
└─────────────────────────────────────────┘
```

**Testar Modal de Detalhes:**
```bash
4. Clique botão "Ver" do driver
5. Modal abre com titulo "Documentos de testdriver2"
```

**✨ NOVO - Card com Infos do Driver:**
```
┌──────────────────────────────────────────┐
│ Nome: testdriver2 (ou seu nome)         │
│ Email: testdriver2@test.com              │
│ Telefone: +244 923 456789 (ou vazio)    │
│ Tipo de Veículo: moto                    │
└──────────────────────────────────────────┘
```

**Verificar:**
- ✅ **NOVO:** Card cinza com dados do driver visível NO TOPO
- ✅ Nome aparece corretamente
- ✅ Email aparece corretamente
- ✅ Tipo de veículo aparece (moto/carro/etc)
- ✅ Telefone aparece (se preenchido)

**Continuar no Modal:**
```bash
6. Scroll para baixo
7. Veja seções de documentos:
   - ✅ Carta de Condução (frente + verso)
   - ✅ Documentos do Veículo (3 fotos)
   - ✅ Matrícula
   - ✅ Livrete
8. ✅ Admin tem acesso completo a tudo
```

**Testar Aprovação:**
```bash
9. Clique botão "Aprovar" (verde)
10. ✅ Toast: "Driver aprovado com sucesso!"
11. Modal fecha
12. ✅ Driver sai da lista ou muda para "Aprovado"
```

---

## 🔍 Verificações de Console

### Ao fazer Logout:
```javascript
// DevTools F12 > Console
// Esperado ver:
🗺️ Navegando para: /login
```

### Ao ver detalhes do driver:
```javascript
// Verá requisição:
GET /api/admin/drivers/{id}/all-documents
// Status: 200
// Response inclui: name, email, phone, vehicleType, documents, etc
```

---

## 📊 Checklist de Teste

- [ ] Botão "Sair" aparece em vermelho
- [ ] Botão "Sair" fica no canto superior direito
- [ ] Clique "Sair" redireciona para /login
- [ ] Token JWT foi removido do localStorage
- [ ] Admin vê card com dados do driver
- [ ] Card mostra: Nome, Email, Telefone, Veículo
- [ ] Admin vê todos os documentos
- [ ] Admin pode aprovar/rejeitar
- [ ] Após logout, pode fazer login novamente
- [ ] Nenhum erro no console

---

## 💡 Se Algo Não Funcionar

### Problema: Botão "Sair" não aparece
**Solução:**
- Verifique se está em `/driver/documents?required=true`
- Se tiver `?required=true`, botão deve aparecer
- Se não tiver o parâmetro, botão não aparece
- Abra DevTools > Elements, procure por `<Button` com "Sair"

### Problema: Logout não funciona
**Solução:**
- Abra DevTools > Console
- Procure por erros
- Verifique se `logout()` foi chamado
- Verifique localStorage antes e depois

### Problema: Admin não vê dados do driver
**Solução:**
- Abra DevTools > Network > XHR
- Clique "Ver" em um driver
- Procure por request: `GET /admin/drivers/{id}/all-documents`
- Verifique status 200 e response
- Se erro 500, verificar logs do backend

### Problema: Card do driver não aparece no modal
**Solução:**
- Faça full reload: Ctrl+F5
- Verifique se npm run build foi feito
- Procure no HTML pelo texto "Nome:"

---

## 🎬 Teste Completo (Passo-a-Passo)

```
1. LOGOUT TEST (2 min)
   └─ Driver login → Logout → Verificar token removido
   
2. ADMIN INFO TEST (3 min)
   └─ Admin login → Ver driver → Verificar dados → Aprovar
   
3. RE-LOGIN TEST (1 min)
   └─ Logout driver → Login novamente → Dashboard
```

**Tempo Total:** ~5 minutos ✅

---

**Pronto para Teste! 🚀**
