# 🔧 Correção do Erro de Registro de Entregadores

## Problema Identificado

O erro `ERR_CONNECTION_REFUSED` ocorre porque:
1. O código está tentando enviar JSON quando deveria enviar `FormData` (multipart/form-data) para uploads de arquivos
2. O formulário não tem campos para upload dos documentos obrigatórios (frente do BI, verso do BI, foto do rosto)

## Alterações Necessárias

### 1. Atualizar `src/types/api.ts`

Adicionar campos de arquivo na interface `RegisterRequest`:

```typescript
export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  province: string;
  userType: UserType;
  vehicleType?: VehicleType;
  idFront?: File; // ✅ ADICIONAR
  idBack?: File; // ✅ ADICIONAR
  facePhoto?: File; // ✅ ADICIONAR
}
```

### 2. Atualizar `src/lib/api.ts`

Substituir a função `register` para usar `FormData` quando houver arquivos:

```typescript
/**
 * Registra um novo usuário
 * POST /auth/register
 */
export async function register(
  userData: RegisterRequest
): Promise<ApiResponse<RegisterResponse>> {
  // Se for entregador e tiver arquivos, usar FormData
  const hasFiles = userData.userType === "driver" && 
    (userData.idFront || userData.idBack || userData.facePhoto);

  let body: FormData | string;
  let headers: HeadersInit = {};

  if (hasFiles) {
    // Usar FormData para upload de arquivos
    const formData = new FormData();
    formData.append("name", userData.name);
    formData.append("email", userData.email);
    formData.append("phone", userData.phone);
    formData.append("password", userData.password);
    formData.append("province", userData.province);
    formData.append("userType", userData.userType);
    
    if (userData.vehicleType) {
      formData.append("vehicleType", userData.vehicleType);
    }
    
    if (userData.idFront) {
      formData.append("idFront", userData.idFront);
    }
    if (userData.idBack) {
      formData.append("idBack", userData.idBack);
    }
    if (userData.facePhoto) {
      formData.append("facePhoto", userData.facePhoto);
    }

    body = formData;
    // Não definir Content-Type para FormData - o browser define automaticamente
  } else {
    // Usar JSON para clientes
    body = JSON.stringify(userData);
    headers["Content-Type"] = "application/json";
  }

  const token = getAuthToken();
  const requestHeaders: HeadersInit = {
    "Accept": "application/json",
    ...headers,
  };

  if (token) {
    requestHeaders["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: requestHeaders,
      body,
    });

    if (response.status === 204) {
      return { success: true } as ApiResponse<RegisterResponse>;
    }

    const data = await response.json();

    if (response.status === 401) {
      removeAuthToken();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return {
        success: false,
        message: "Sessão expirada. Faça login novamente.",
        code: "UNAUTHORIZED",
      } as ApiError;
    }

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Erro ao processar requisição",
        errors: data.errors,
        code: data.code || `HTTP_${response.status}`,
      } as ApiError;
    }

    // Para entregadores, pode não ter token (aguardando aprovação)
    if (data.success && data.data?.token) {
      setAuthToken(data.data.token);
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Erro de conexão",
      code: "NETWORK_ERROR",
    } as ApiError;
  }
}
```

### 3. Atualizar `src/components/RegisterForm.tsx`

#### 3.1. Atualizar a interface `RegisterFormData`:

```typescript
export interface RegisterFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  province: string;
  vehicleType?: "moto" | "van" | "carro";
  userType: "client" | "driver";
  idFront?: File; // ✅ ADICIONAR
  idBack?: File; // ✅ ADICIONAR
  facePhoto?: File; // ✅ ADICIONAR
}
```

#### 3.2. Adicionar estados para os arquivos:

```typescript
const [idFront, setIdFront] = useState<File | null>(null);
const [idBack, setIdBack] = useState<File | null>(null);
const [facePhoto, setFacePhoto] = useState<File | null>(null);
```

#### 3.3. Atualizar o `useEffect` para resetar os arquivos:

```typescript
useEffect(() => {
  setFormData((prev) => ({
    ...prev,
    userType,
    vehicleType: userType === "driver" ? "moto" : undefined,
  }));
  setConfirmPassword("");
  setIdFront(null); // ✅ ADICIONAR
  setIdBack(null); // ✅ ADICIONAR
  setFacePhoto(null); // ✅ ADICIONAR
}, [userType]);
```

#### 3.4. Atualizar `handleSubmit` para validar arquivos:

```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  // ... validações existentes ...

  // ✅ ADICIONAR: Validação de documentos para entregadores
  if (userType === "driver") {
    if (!idFront) {
      toast.error("Por favor, envie a foto da frente do bilhete de identidade");
      return;
    }
    if (!idBack) {
      toast.error("Por favor, envie a foto do verso do bilhete de identidade");
      return;
    }
    if (!facePhoto) {
      toast.error("Por favor, envie uma foto do seu rosto");
      return;
    }

    // Validar tamanho dos arquivos (5MB máximo)
    const maxSize = 5 * 1024 * 1024; // 5MB em bytes
    if (idFront.size > maxSize) {
      toast.error("A foto da frente do bilhete não pode exceder 5MB");
      return;
    }
    if (idBack.size > maxSize) {
      toast.error("A foto do verso do bilhete não pode exceder 5MB");
      return;
    }
    if (facePhoto.size > maxSize) {
      toast.error("A foto do rosto não pode exceder 5MB");
      return;
    }
  }

  onSubmit?.({
    ...formData,
    idFront: idFront || undefined,
    idBack: idBack || undefined,
    facePhoto: facePhoto || undefined,
  });
};
```

#### 3.5. Adicionar campos de upload após o campo de tipo de veículo:

```tsx
{userType === "driver" && (
  <>
    {/* ... código existente do tipo de veículo ... */}
    
    {/* ✅ ADICIONAR: Campos de upload de documentos */}
    <div className="space-y-4 pt-4 border-t">
      <p className="text-sm text-muted-foreground">
        Para completar seu cadastro como entregador, você precisa enviar os seguintes documentos:
      </p>

      <div className="space-y-2">
        <Label htmlFor="idFront">Foto da Frente do Bilhete de Identidade *</Label>
        <Input
          id="idFront"
          type="file"
          accept="image/jpeg,image/png,image/jpg"
          onChange={(e) => setIdFront(e.target.files?.[0] || null)}
          className="cursor-pointer"
        />
        {idFront && (
          <p className="text-xs text-muted-foreground">
            Arquivo selecionado: {idFront.name} ({(idFront.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="idBack">Foto do Verso do Bilhete de Identidade *</Label>
        <Input
          id="idBack"
          type="file"
          accept="image/jpeg,image/png,image/jpg"
          onChange={(e) => setIdBack(e.target.files?.[0] || null)}
          className="cursor-pointer"
        />
        {idBack && (
          <p className="text-xs text-muted-foreground">
            Arquivo selecionado: {idBack.name} ({(idBack.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="facePhoto">Foto do Rosto *</Label>
        <Input
          id="facePhoto"
          type="file"
          accept="image/jpeg,image/png,image/jpg"
          onChange={(e) => setFacePhoto(e.target.files?.[0] || null)}
          className="cursor-pointer"
        />
        {facePhoto && (
          <p className="text-xs text-muted-foreground">
            Arquivo selecionado: {facePhoto.name} ({(facePhoto.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        * Os documentos serão analisados pelo administrador. Você receberá uma notificação quando sua conta for aprovada.
      </p>
    </div>
  </>
)}
```

### 4. Atualizar `src/hooks/useAuth.ts`

Ajustar o tratamento da resposta quando não há token (entregadores pendentes):

```typescript
const handleRegister = async (data: RegisterRequest) => {
  setIsLoading(true);
  try {
    const response = await register(data);
    if (response.success && response.data) {
      const userData = response.data.user;
      setUser(userData);
      
      // ✅ ATUALIZAR: Mensagem diferente para entregadores pendentes
      if (userData.userType === "driver" && userData.verificationStatus === "pending") {
        toast.success("Cadastro realizado! Seus documentos foram enviados para análise. Você receberá uma notificação quando sua conta for aprovada.");
        navigate("/login"); // Redirecionar para login ao invés de dashboard
      } else {
        toast.success("Cadastro realizado com sucesso!");
        if (userData.isAdmin) {
          navigate("/admin/dashboard");
        } else {
          const userType = userData.userType;
          const dashboardPath = userType === "driver"
            ? "/driver/dashboard"
            : "/client/dashboard";
          navigate(dashboardPath);
        }
      }
    } else {
      toast.error(response.message || "Erro ao cadastrar");
      throw new Error(response.message);
    }
  } catch (error) {
    throw error;
  } finally {
    setIsLoading(false);
  }
};
```

## ✅ Verificações Adicionais

1. **Verificar se o backend está rodando:**
   ```bash
   # No terminal do backend
   php artisan serve
   # Deve estar rodando em http://localhost:8000
   ```

2. **Verificar a URL da API no frontend:**
   - Verificar arquivo `.env` ou `vite.config.ts`
   - Deve ter `VITE_API_BASE_URL=http://localhost:8000/api`

3. **Verificar CORS no backend:**
   - O Laravel deve permitir requisições do frontend
   - Verificar `config/cors.php`

## 🚀 Após as Alterações

1. Fechar todos os arquivos no editor
2. Fazer as alterações conforme o guia acima
3. Reiniciar o servidor de desenvolvimento do frontend:
   ```bash
   npm run dev
   ```
4. Testar o cadastro de entregador com os arquivos

## 📝 Notas

- O erro `ERR_CONNECTION_REFUSED` pode também indicar que o backend não está rodando
- Certifique-se de que o backend Laravel está acessível em `http://localhost:8000`
- Verifique o console do navegador para mais detalhes do erro
