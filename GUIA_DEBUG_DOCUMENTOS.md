# 🔍 Guia de Debug - Redirecionamento após Documentos

## Problema Identificado
Após enviar documentos, o driver continua sendo redirecionado para `/driver/documents?required=true` mesmo após envio bem-sucedido.

## Solução Implementada

### 1. **Mudança no DriverProtectedRoute.tsx**
- **Antes:** Verificava `driverLicenseSubmitted` e `vehicleDocumentsSubmitted` (flags que podem não estar retornando do backend)
- **Depois:** Verifica `verificationStatus === "approved"` (status que é garantidamente retornado pelo backend)

### 2. **Melhorados os Logs no useAuth.ts**
```typescript
const refreshUser = async () => {
  console.log("🔄 Chamando getCurrentUser()...");
  const response: any = await getCurrentUser();
  console.log("📦 Resposta do servidor:", response);
  
  if (response && response.success) {
    const userData = response.data;
    console.log("✅ Dados do usuário atualizados:", {
      verificationStatus: userData?.verificationStatus,
      driverLicenseSubmitted: userData?.driverLicenseSubmitted,
      vehicleDocumentsSubmitted: userData?.vehicleDocumentsSubmitted,
    });
    setUser(response.data as User);
  }
};
```

### 3. **Melhorados os Logs no Documents.tsx**
Agora registra quando o usuário é atualizado após o envio dos documentos.

## Passos de Teste

### 1. Limpar o Histórico (Opcional)
```bash
# Limpar localStorage para limpar tokens antigos
- Abrir DevTools (F12)
- Application > LocalStorage > http://localhost:5173
- Limpar todos os dados
```

### 2. Iniciar o Dev Server
```bash
npm run dev
```

### 3. Fazer Login com um Driver
- Email: `testdriver@test.com` (ou criar novo)
- Senha: `password`

### 4. Abrir DevTools (F12)
- Ir para a aba **Console**
- Manter DevTools aberto durante todo o teste

### 5. Seguir o Fluxo

**Esperado:**
```
1. Login realizado
2. Se sem documentos → redirecionado para /driver/documents?required=true
3. Console mostra:
   - 📤 Enviando Carta de Condução...
   - ✅ Carta de Condução enviada
   - 📤 Enviando Documentos do Veículo...
   - ✅ Documentos do Veículo enviados
   - ✅ Todos os documentos enviados com sucesso!
   - 🔄 Atualizando perfil do usuário...
   - 📦 Resposta do servidor: {...}
   - ✅ Dados do usuário atualizados: { verificationStatus: "..." }
   - 🗺️ Redirecionando para dashboard em 2 segundos...
   - 🗺️ Navegando para /driver/dashboard

4. Após 2 segundos:
   - URL muda para /driver/dashboard
   - Não é redirecionado de volta para /driver/documents?required=true
```

## O Que Verificar nos Logs

### Campo Crítico: `verificationStatus`
Após o envio dos documentos, este campo DEVE ter um dos valores:
- `"pending"` - Documentos em análise (ainda não é "approved")
- `"approved"` - Documentos aprovados (permite acesso ao dashboard)
- `"rejected"` - Documentos rejeitados (requer nova submissão)
- `null/undefined` - Não enviado ainda

### Se o Problema Persistir
Se depois de atualizar o user, `verificationStatus` ainda for `null/undefined` ou `"pending"`, significa que:

1. **O backend não retorna o status correto** após a submissão
2. **Solução necessária:** Backend deve retornar `verificationStatus: "approved"` imediatamente após receber os documentos (ou "pending" se requer análise manual)

### Hipóteses de Falha

| Cenário | Sintoma | Causa Provável |
|---------|---------|---|
| Redireciona logo após envio | Fica na página 2-3 segundos depois redireciona novamente para /driver/documents | Backend não retorna `verificationStatus` na resposta de `/auth/me` |
| Não redireciona no primeiro envio | Fica preso em /driver/documents após envio | `refreshUser()` não está atualizando o estado corretamente |
| Redireciona mas volta após reload | Funciona 1x mas volta após F5 | Backend não persistiu o status de verificação |

## Próximas Ações

Se o teste falhar, execute:

```bash
# 1. Verificar resposta do backend
# DevTools > Network > fazer login > procurar por requisição /auth/me
# Clicar e verificar a resposta JSON

# 2. Verificar logs do backend
# Verificar console do Laravel para ver se está salvando verificationStatus

# 3. Se necessário, atualizar backend para:
# - Retornar verificationStatus na resposta de /auth/me
# - Atualizar verificationStatus para "approved" após receber ambos documentos
```

## Resumo da Mudança

| Aspecto | Antes | Depois |
|--------|-------|--------|
| Verificação | `user.driverLicenseSubmitted && user.vehicleDocumentsSubmitted` | `user.verificationStatus === "approved"` |
| Logs | Mínimos | Detalhados com contexto |
| Confiabilidade | Depende de flags que podem não vir | Depende de status que sempre vem do backend |

---
**Versão:** 1.0  
**Data:** 28/01/2026  
**Status:** Esperando teste do usuário
