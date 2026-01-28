/**
 * Script para verificar se o backend está acessível
 * Execute com: node verificar-backend.js
 */

const API_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

async function verificarBackend() {
  console.log('🔍 Verificando conexão com o backend...\n');
  console.log(`URL da API: ${API_URL}\n`);

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (response.status === 401) {
      console.log('✅ Backend está RODANDO!');
      console.log('   (Erro 401 é esperado sem autenticação)\n');
      return true;
    }

    if (response.ok) {
      console.log('✅ Backend está RODANDO e respondendo!\n');
      return true;
    }

    console.log(`⚠️  Backend respondeu com status: ${response.status}\n`);
    return false;
  } catch (error) {
    console.log('❌ Backend NÃO está acessível!\n');
    console.log('Erro:', error.message);
    console.log('\n📋 Verifique:');
    console.log('   1. O backend está rodando? (php artisan serve)');
    console.log('   2. A porta 8000 está livre?');
    console.log('   3. O arquivo .env está configurado corretamente?');
    console.log('\n📖 Consulte: DIAGNOSTICO_CONEXAO.md\n');
    return false;
  }
}

verificarBackend();
