# 🔍 Diagnóstico de Conexão - ERR_CONNECTION_REFUSED

## ❌ Erro Encontrado

```
POST http://localhost:8000/api/auth/register net::ERR_CONNECTION_REFUSED
```

Este erro indica que o **backend não está rodando** ou não está acessível na porta 8000.

---

## ✅ Solução Passo a Passo

### 1. Verificar se o Backend está Rodando

Abra um terminal e execute:

```bash
# No diretório do backend Laravel
php artisan serve
```

Você deve ver uma mensagem como:
```
Starting Laravel development server: http://127.0.0.1:8000
```

### 2. Verificar se a Porta 8000 está Livre

Se a porta 8000 já estiver em uso, você pode:

**Opção A:** Parar o processo que está usando a porta
```bash
# Windows PowerShell
netstat -ano | findstr :8000
# Depois, use o PID para matar o processo
taskkill /PID <PID> /F
```

**Opção B:** Usar outra porta
```bash
php artisan serve --port=8001
```

E atualizar o `.env` do frontend:
```env
VITE_API_BASE_URL=http://localhost:8001/api
```

### 3. Verificar Configuração do Frontend

Certifique-se de que existe um arquivo `.env` na raiz do projeto frontend com:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

**Importante:** Após criar ou modificar o `.env`, você precisa **reiniciar o servidor de desenvolvimento**:

```bash
# Parar o servidor (Ctrl+C)
# Depois iniciar novamente
npm run dev
```

### 4. Verificar CORS no Backend

O backend Laravel precisa permitir requisições do frontend. Verifique o arquivo `config/cors.php`:

```php
'allowed_origins' => [
    'http://localhost:5173', // Porta padrão do Vite
    'http://localhost:3000',  // Se usar outra porta
],
```

### 5. Testar a Conexão Manualmente

Abra o navegador e acesse:
```
http://localhost:8000/api/auth/me
```

Se aparecer um erro de autenticação (401), o backend está funcionando! ✅

Se aparecer "ERR_CONNECTION_REFUSED", o backend não está rodando. ❌

---

## 🔧 Checklist Rápido

- [ ] Backend Laravel está rodando (`php artisan serve`)
- [ ] Porta 8000 está livre
- [ ] Arquivo `.env` existe na raiz do frontend
- [ ] `VITE_API_BASE_URL` está configurado corretamente
- [ ] Servidor de desenvolvimento do frontend foi reiniciado após criar/modificar `.env`
- [ ] CORS está configurado no backend

---

## 🚀 Comandos Úteis

### Iniciar Backend
```bash
cd caminho/do/backend
php artisan serve
```

### Iniciar Frontend
```bash
cd caminho/do/frontend
npm run dev
```

### Verificar se Backend está Rodando
```bash
# Windows PowerShell
curl http://localhost:8000/api/auth/me

# Ou abra no navegador:
# http://localhost:8000/api/auth/me
```

---

## 📝 Notas Importantes

1. **O backend e frontend devem estar rodando simultaneamente**
2. **O arquivo `.env` do frontend só é lido quando o servidor de desenvolvimento inicia**
3. **Se mudar o `.env`, sempre reinicie o servidor (`npm run dev`)**
4. **Verifique se não há firewall bloqueando a porta 8000**

---

## 🆘 Se o Problema Persistir

1. Verifique os logs do backend Laravel em `storage/logs/laravel.log`
2. Verifique o console do navegador para mais detalhes do erro
3. Teste a API diretamente com Postman ou curl
4. Verifique se há algum proxy ou VPN interferindo
