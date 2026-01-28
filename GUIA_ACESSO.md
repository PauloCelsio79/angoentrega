# 🚀 Guia de Acesso ao Website

## 📋 Pré-requisitos

Certifique-se de ter instalado:
- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn** ou **bun**

## 🔧 Passo 1: Instalar Dependências

Se ainda não instalou as dependências, execute:

```bash
npm install
```

ou

```bash
yarn install
```

ou

```bash
bun install
```

## 🚀 Passo 2: Iniciar o Servidor de Desenvolvimento

Execute o comando:

```bash
npm run dev
```

ou

```bash
yarn dev
```

ou

```bash
bun dev
```

## 🌐 Passo 3: Acessar o Website

Após iniciar o servidor, você verá uma mensagem no terminal indicando a URL. Normalmente será:

**http://localhost:5173**

Abra seu navegador e acesse essa URL.

## 👤 Passo 4: Testar os Perfis

### 🔵 Perfil de Cliente

1. **Cadastrar como Cliente:**
   - Acesse: `http://localhost:5173/register`
   - Preencha o formulário
   - Selecione **"Cliente"** como tipo de usuário
   - Após o cadastro, você será redirecionado para `/client/dashboard`

2. **Funcionalidades do Cliente:**
   - **Dashboard:** `http://localhost:5173/client/dashboard`
     - Ver estatísticas
     - Entregas recentes
   - **Criar Nova Entrega:** `http://localhost:5173/new-delivery`
   - **Minhas Entregas:** `http://localhost:5173/client/deliveries`
     - Ver todas as entregas
     - Rastrear entregas
     - Ver dados do entregador
   - **Rastrear:** `http://localhost:5173/track`
     - Rastrear por código de rastreamento

### 🟢 Perfil de Entregador

1. **Cadastrar como Entregador:**
   - Acesse: `http://localhost:5173/register`
   - Preencha o formulário
   - Selecione **"Entregador"** como tipo de usuário
   - Selecione o tipo de veículo (moto, carro ou van)
   - Após o cadastro, você será redirecionado para `/driver/dashboard`

2. **Funcionalidades do Entregador:**
   - **Dashboard:** `http://localhost:5173/driver/dashboard`
     - Ver estatísticas
     - Ver solicitações disponíveis
   - **Solicitações Disponíveis:** `http://localhost:5173/driver/available`
     - Ver todas as solicitações de entrega
     - Filtrar por província e preço
     - Ver mapa com pontos de retirada e entrega
     - Ver dados do cliente
     - Aceitar entregas
   - **Minhas Entregas:** `http://localhost:5173/driver/deliveries`
     - Ver entregas aceitas
     - Atualizar status (Em Retirada, Em Trânsito, Entregue)
     - Ver mapa com localização atual
     - Ver dados do cliente

## 🔐 Login

Se já tiver uma conta, acesse:

**http://localhost:5173/login**

Após o login, você será redirecionado automaticamente para o dashboard do seu perfil:
- Clientes → `/client/dashboard`
- Entregadores → `/driver/dashboard`

## ⚙️ Configuração da API Backend

O frontend está configurado para se conectar ao backend na URL:

```
http://localhost:8000/api
```

Para alterar isso, crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

**Nota:** Certifique-se de que o backend está rodando na porta 8000 antes de testar as funcionalidades que requerem API.

## 🗺️ Configuração do Google Maps (Opcional)

Para usar mapas interativos com API do Google Maps, adicione no arquivo `.env`:

```env
VITE_GOOGLE_MAPS_API_KEY=sua_chave_aqui
```

Sem a chave, o sistema usará um mapa estático de Luanda.

## 📱 Rotas Principais

### Rotas Públicas
- `/` - Página inicial
- `/login` - Login
- `/register` - Cadastro
- `/track` - Rastreamento público

### Rotas do Cliente (Protegidas)
- `/client/dashboard` - Dashboard do cliente
- `/client/deliveries` - Minhas entregas
- `/new-delivery` - Criar nova entrega

### Rotas do Entregador (Protegidas)
- `/driver/dashboard` - Dashboard do entregador
- `/driver/available` - Solicitações disponíveis
- `/driver/deliveries` - Minhas entregas

## 🐛 Solução de Problemas

### Porta já em uso
Se a porta 5173 estiver ocupada, o Vite tentará usar outra porta automaticamente. Verifique o terminal para ver qual porta está sendo usada.

### Erro de conexão com API
- Verifique se o backend está rodando
- Confirme a URL da API no arquivo `.env`
- Verifique se o CORS está configurado no backend

### Página não encontrada
- Certifique-se de estar autenticado para acessar rotas protegidas
- Verifique se o tipo de usuário corresponde à rota (cliente não pode acessar rotas de entregador e vice-versa)

## 🎯 Testando o Sistema

### Fluxo Completo de Teste

1. **Criar conta de Cliente:**
   - Registre-se como cliente
   - Crie uma nova entrega
   - Veja a entrega na lista

2. **Criar conta de Entregador:**
   - Registre-se como entregador (em outra aba ou navegador anônimo)
   - Veja a solicitação disponível
   - Aceite a entrega
   - Atualize o status da entrega

3. **Como Cliente:**
   - Rastreie a entrega
   - Veja os dados do entregador
   - Veja o mapa com a localização

## 📝 Notas Importantes

- As rotas são protegidas automaticamente
- Usuários são redirecionados para o dashboard apropriado após login
- Clientes não podem acessar rotas de entregador e vice-versa
- O sistema detecta automaticamente o tipo de usuário e mostra o menu apropriado
