#!/usr/bin/env python3
import requests
import json

BASE_URL = "http://localhost:8000/api"

print("=" * 50)
print("CRIANDO USUÁRIOS DE TESTE")
print("=" * 50)

# 1. Cliente
print("\n1️⃣  Criando Cliente...")
client_data = {
    "name": "Test Client",
    "email": "testclient@test.com",
    "phone": "999999997",
    "password": "password123",
    "province": "Luanda",
    "userType": "client"
}

try:
    r = requests.post(f"{BASE_URL}/auth/register", json=client_data, timeout=5)
    if r.status_code in [200, 201]:
        print("✅ Cliente criado")
    else:
        print(f"⚠️  Status: {r.status_code}")
except Exception as e:
    print(f"❌ Erro: {e}")

# 2. Entregador
print("\n2️⃣  Criando Entregador...")
driver_data = {
    "name": "Test Driver",
    "email": "testdriver@test.com",
    "phone": "999999995",
    "password": "password123",
    "province": "Luanda",
    "userType": "driver",
    "vehicleType": "carro"
}

try:
    r = requests.post(f"{BASE_URL}/auth/register", json=driver_data, timeout=5)
    print(f"📊 Status: {r.status_code}")
    if r.status_code in [200, 201]:
        print("✅ Entregador criado")
        data = r.json()
        user = data.get("data", {}).get("user", {})
        print(f"   Email: {user.get('email')}")
        print(f"   Senha: password123")
        print(f"   Tipo: driver")
        status = user.get("verificationStatus", "unknown")
        print(f"   Status: {status}")
    else:
        print(f"❌ Erro: {r.text[:200]}")
except Exception as e:
    print(f"❌ Erro: {e}")

# 3. Testar login cliente
print("\n3️⃣  Testando Login do Cliente...")
try:
    r = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "testclient@test.com",
        "password": "password123"
    }, timeout=5)
    if r.status_code == 200:
        data = r.json()
        token = data['data']['token'][:30]
        print(f"✅ Login bem-sucedido")
        print(f"   Token: {token}...")
    else:
        print(f"❌ Erro: {r.status_code}")
except Exception as e:
    print(f"❌ Erro: {e}")

# 4. Testar login driver
print("\n4️⃣  Testando Login do Entregador...")
try:
    r = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "testdriver@test.com",
        "password": "password123"
    }, timeout=5)
    print(f"📊 Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"✅ Login bem-sucedido")
        user = data.get('data', {}).get('user', {})
        print(f"   Email: {user.get('email')}")
        print(f"   Status: {user.get('verificationStatus', 'N/A')}")
    else:
        print(f"❌ Erro: {r.text[:200]}")
except Exception as e:
    print(f"❌ Erro: {e}")

print("\n" + "=" * 50)
print("✅ TESTE CONCLUÍDO")
print("=" * 50)
print("\nUse estas credenciais:")
print("\n👤 Cliente:")
print("   Email: testclient@test.com")
print("   Senha: password123")
print("\n🚗 Entregador:")
print("   Email: testdriver@test.com")
print("   Senha: password123")
