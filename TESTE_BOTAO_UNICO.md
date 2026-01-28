# 🧪 Teste Rápido - Botão Único de Envio

## ⚡ Quick Test (5 minutos)

### Teste 1: Validação - Faltam Campos (1m)

```bash
1. Acesse: http://localhost:5173/login
2. Login: testdriver2@test.com / password123
3. Redireciona para: /driver/documents?required=true
4. IMPORTANTE: Não preencha nenhum campo
5. Procure pelo botão verde: "📤 Enviar Todos os Documentos"
6. Veja que está DESABILITADO (cinza)
7. Clique nele mesmo assim (não vai fazer nada)
```

**✅ Esperado:**
- Botão verde, grande, destacado
- Está DESABILITADO (cinza/opaco)
- Tooltip não aparece

---

### Teste 2: Preencha Parcialmente (1m)

```bash
1. Preencha APENAS Carta de Condução:
   - Selecione frente
   - Selecione verso
2. NÃO preencha Documentos do Veículo
3. Clique "Enviar Todos os Documentos"
```

**✅ Esperado:**
- ❌ Botão CONTINUA DESABILITADO (cinza)
- ❌ Não permite clicar
- ❌ Razão: Faltam campos do veículo

---

### Teste 3: Preencha Tudo (2m)

```bash
1. Preencha TUDO:
   ✓ Carta frente + verso
   ✓ Foto veículo (frente, lateral, traseira)
   ✓ Matrícula (ex: AA-00-AA)
   ✓ Livrete (arquivo qualquer)

2. Agora o botão fica HABILITADO (verde brilhante)
3. Clique "Enviar Todos os Documentos"
```

**✅ Esperado:**
- ✅ Botão vira VERDE (habilitado)
- ✅ Clique funciona
- ✅ Mostra spinner: "Processando Documentos..."
- ✅ Após 2-3 segundos:
  - Toast VERDE: "Todos os documentos foram enviados com sucesso!"
  - Formulários limpam (campos ficam vazios)

---

## 🎯 Verificações de Console

### Abrir DevTools
```bash
Pressione: F12
Vá para: Console
```

### Ao clicar "Enviar":
```javascript
// Verá:
📤 Enviando Carta de Condução...
✅ Carta de Condução enviada
📤 Enviando Documentos do Veículo...
✅ Documentos do Veículo enviados
✅ Todos os documentos enviados com sucesso!
```

---

## 🔍 Checklist de Teste

- [ ] Botão está DESABILITADO quando faltam campos
- [ ] Botão fica VERDE quando tudo preenchido
- [ ] Clique dispara envio
- [ ] Spinner aparece durante envio
- [ ] Toast de sucesso após envio
- [ ] Formulários limpam automaticamente
- [ ] Console mostra logs corretos
- [ ] Nenhum erro no console
- [ ] Não há duplicação de envios
- [ ] Re-login funciona normalmente

---

## ❌ Se Algo der Errado

### Problema: Botão não muda de cor
```
✓ Salve o arquivo (Ctrl+S)
✓ Faça reload (F5)
✓ Tente novamente
```

### Problema: Spinner não aparece
```
✓ Abra DevTools (F12)
✓ Procure por erros no Console
✓ Verifique Network > XHR
```

### Problema: Toast não mostra
```
✓ Verifique se Sonner está instalado: npm list sonner
✓ Procure por erro no console
✓ Tente fazer logout e login novamente
```

---

## 📊 Resultado Esperado

**Antes:** 2 botões → confuso → fácil esquecer um
**Depois:** 1 botão → claro → tudo de uma vez

```
┌─────────────────────────────────┐
│ 📤 ENVIAR TODOS OS DOCUMENTOS   │
│ (botão verde, grande)           │
│                                 │
│ ✓ Valida TUDO antes de enviar  │
│ ✓ Envia ambos os docs juntos   │
│ ✓ Confirmação clara de sucesso │
└─────────────────────────────────┘
```

---

**Status:** ✅ PRONTO PARA TESTE
**Tempo:** ~5 minutos
**Resultado:** Consistente & Previsível
