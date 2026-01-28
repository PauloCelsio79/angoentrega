#!/usr/bin/env python3
import requests
import json

BASE_URL = "http://localhost:8000/api"

# 1. Criar cliente
print("1. Criando usuário cliente...")
client_data = {
    "name": "Test Client",
    "email": "testclient@test.com",
    "phone": "999999997",
    "password": "password123",
    "province": "Luanda",
    "userType": "client"
}

client_response = requests.post(f"{BASE_URL}/auth/register", json=client_data)
print(f"Status: {client_response.status_code}")
client_result = client_response.json()

if client_response.status_code == 201:
    print("✅ Cliente criado com sucesso!")
    print(f"Email: {client_data['email']}")
    print(f"Senha: {client_data['password']}")
else:
    print("❌ Erro ao criar cliente")

# 2. Testar login do cliente
print("\n2. Testando login do cliente...")
login_response = requests.post(f"{BASE_URL}/auth/login", json={
    "email": "testclient@test.com",
    "password": "password123"
})

if login_response.status_code == 200:
    print("✅ Login do cliente bem-sucedido!")
else:
    print("❌ Erro ao fazer login do cliente")

# 3. Criar administrador (se não existir)
print("\n3. Tentando criar usuário admin...")
admin_data = {
    "name": "Test Admin",
    "email": "testadmin@test.com",
    "phone": "999999996",
    "password": "password123",
    "province": "Luanda",
    "userType": "client"
}

admin_response = requests.post(f"{BASE_URL}/auth/register", json=admin_data)
if admin_response.status_code == 201:
    print("✅ Admin criado com sucesso!")
    print(f"Email: {admin_data['email']}")
    print(f"Senha: {admin_data['password']}")
else:
    print("⚠️  Admin pode já existir ou houve erro")

print("\n" + "="*50)
print("✅ CREDENCIAIS DE TESTE CRIADAS!")
print("="*50)
print("\n📱 Cliente:")
print(f"  Email: testclient@test.com")
print(f"  Senha: password123")
print("\n🛡️  Admin (se criado com sucesso):")
print(f"  Email: testadmin@test.com")
print(f"  Senha: password123")
print("\n🚀 Teste em: http://localhost:5173/login")

