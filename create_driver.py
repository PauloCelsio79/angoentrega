#!/usr/bin/env python3
import requests
from PIL import Image
import io
import os

BASE_URL = "http://localhost:8000/api"

print("=" * 60)
print("CRIANDO ENTREGADOR COM DOCUMENTOS")
print("=" * 60)

# Criar uma imagem de teste simples
def create_test_image():
    """Criar uma imagem teste 100x100"""
    img = Image.new('RGB', (100, 100), color='red')
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='PNG')
    img_bytes.seek(0)
    return img_bytes

# 1. Criar Entregador com documentos
print("\n📝 Registrando Entregador com documentos...")

files = {
    'name': (None, 'Test Driver With Docs'),
    'email': (None, 'testdriver2@test.com'),
    'phone': (None, '999999994'),
    'password': (None, 'password123'),
    'province': (None, 'Luanda'),
    'userType': (None, 'driver'),
    'vehicleType': (None, 'carro'),
    'idFront': ('idFront.png', create_test_image(), 'image/png'),
    'idBack': ('idBack.png', create_test_image(), 'image/png'),
    'facePhoto': ('facePhoto.png', create_test_image(), 'image/png'),
}

try:
    r = requests.post(f"{BASE_URL}/auth/register", files=files, timeout=10)
    print(f"📊 Status: {r.status_code}")
    
    if r.status_code in [200, 201]:
        data = r.json()
        user = data.get('data', {}).get('user', {})
        print(f"✅ Entregador criado com sucesso!")
        print(f"   Email: {user.get('email')}")
        print(f"   Nome: {user.get('name')}")
        print(f"   Tipo: {user.get('userType')}")
        print(f"   Verificação: {user.get('verificationStatus', 'N/A')}")
    else:
        print(f"❌ Erro: {r.status_code}")
        print(f"   Resposta: {r.text[:300]}")
except Exception as e:
    print(f"❌ Erro: {e}")

# 2. Testar login do novo entregador
print("\n🔐 Tentando fazer login do entregador...")
try:
    r = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "testdriver2@test.com",
        "password": "password123"
    }, timeout=5)
    
    print(f"📊 Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        user = data.get('data', {}).get('user', {})
        print(f"✅ Login bem-sucedido!")
        print(f"   Email: {user.get('email')}")
        print(f"   Tipo: {user.get('userType')}")
        print(f"   Status: {user.get('verificationStatus', 'N/A')}")
        print(f"   Bloqueado: {user.get('isBlocked', False)}")
    else:
        print(f"❌ Erro ao fazer login: {r.status_code}")
        data = r.json()
        print(f"   Mensagem: {data.get('message', 'N/A')}")
except Exception as e:
    print(f"❌ Erro: {e}")

print("\n" + "=" * 60)
print("✅ TESTE CONCLUÍDO")
print("=" * 60)
print("\n🚗 Credenciais do Entregador:")
print("   Email: testdriver2@test.com")
print("   Senha: password123")
