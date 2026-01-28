import { useState, useEffect, useRef } from "react";
import { User, Mail, Phone, MapPin, Bike, Truck, Car, Lock, Eye, EyeOff, Camera, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";

const provinces = [
  "Luanda",
  "Benguela",
  "Huambo",
  "Cabinda",
  "Lunda Norte",
  "Lunda Sul",
  "Malanje",
  "Namibe",
  "Huíla",
  "Bié",
  "Uíge",
  "Zaire",
  "Cuanza Norte",
  "Cuanza Sul",
  "Cunene",
  "Cuando Cubango",
  "Moxico",
  "Bengo",
];

interface RegisterFormProps {
  userType: "client" | "driver";
  onSubmit?: (data: RegisterFormData) => void;
  onSwitchType?: () => void;
  isLoading?: boolean;
}

export interface RegisterFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  province: string;
  vehicleType?: "moto" | "van" | "carro";
  userType: "client" | "driver";
  idFront?: File;
  idBack?: File;
  facePhoto?: File;
}

export function RegisterForm({ userType, onSubmit, onSwitchType, isLoading = false }: RegisterFormProps) {
  const [formData, setFormData] = useState<RegisterFormData>({
    name: "",
    email: "",
    phone: "",
    password: "",
    province: "",
    vehicleType: userType === "driver" ? "moto" : undefined,
    userType,
    idFront: undefined,
    idBack: undefined,
    facePhoto: undefined,
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [facePhotoPreview, setFacePhotoPreview] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Resetar campos quando o tipo de usuário mudar
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      userType,
      vehicleType: userType === "driver" ? "moto" : undefined,
      idFront: userType === "driver" ? prev.idFront : undefined,
      idBack: userType === "driver" ? prev.idBack : undefined,
      facePhoto: userType === "driver" ? prev.facePhoto : undefined,
    }));
    setConfirmPassword("");
  }, [userType]);

  // Criar preview da foto do rosto
  useEffect(() => {
    if (formData.facePhoto) {
      const url = URL.createObjectURL(formData.facePhoto);
      setFacePhotoPreview(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setFacePhotoPreview(null);
    }
  }, [formData.facePhoto]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validações
    if (!formData.name || !formData.email || !formData.phone || !formData.password || !confirmPassword) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("A senha deve ter no mínimo 6 caracteres");
      return;
    }

    if (formData.password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    if (userType === "driver" && !formData.vehicleType) {
      toast.error("Por favor, selecione o tipo de veículo");
      return;
    }

    if (userType === "driver") {
      if (!formData.idFront || !formData.idBack || !formData.facePhoto) {
        toast.error("Envie as fotos do bilhete (frente/verso) e uma foto do rosto");
        return;
      }
      const maxBytes = 5 * 1024 * 1024;
      const files = [
        { file: formData.idFront },
        { file: formData.idBack },
        { file: formData.facePhoto },
      ];
      for (const f of files) {
        if (f.file.size > maxBytes) {
          toast.error("Cada imagem deve ter no máximo 5MB");
          return;
        }
      }
    }

    if (!formData.province) {
      toast.error("Por favor, selecione uma província");
      return;
    }

    onSubmit?.(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          {userType === "client" ? "Cadastro de Cliente" : "Cadastro de Entregador"}
        </h2>
        <p className="text-muted-foreground">
          {userType === "client"
            ? "Crie sua conta para solicitar entregas"
            : "Cadastre-se para começar a fazer entregas"}
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome Completo *</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="name"
              placeholder="Seu nome completo"
              className="pl-10"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              className="pl-10"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Telefone *</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="phone"
              type="tel"
              placeholder="+244 9XX XXX XXX"
              className="pl-10"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Senha *</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Mínimo 6 caracteres"
              className="pl-10 pr-10"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirmar Senha *</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Digite a senha novamente"
              className="pl-10 pr-10"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="province">Província *</Label>
          <Select
            value={formData.province}
            onValueChange={(value) => setFormData({ ...formData, province: value })}
          >
            <SelectTrigger>
              <MapPin className="w-4 h-4 text-muted-foreground mr-2" />
              <SelectValue placeholder="Selecione sua província" />
            </SelectTrigger>
            <SelectContent>
              {provinces.map((province) => (
                <SelectItem key={province} value={province}>
                  {province}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {userType === "driver" && (
          <>
            <div className="space-y-3">
              <Label>Tipo de Veículo *</Label>
              <RadioGroup
                value={formData.vehicleType || "moto"}
                onValueChange={(value: "moto" | "van" | "carro") =>
                  setFormData({ ...formData, vehicleType: value })
                }
                className="grid grid-cols-3 gap-3"
              >
                <Label
                  htmlFor="moto"
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    formData.vehicleType === "moto"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <RadioGroupItem value="moto" id="moto" className="sr-only" />
                  <Bike className={`w-8 h-8 ${formData.vehicleType === "moto" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium">Moto</span>
                </Label>

                <Label
                  htmlFor="carro"
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    formData.vehicleType === "carro"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <RadioGroupItem value="carro" id="carro" className="sr-only" />
                  <Car className={`w-8 h-8 ${formData.vehicleType === "carro" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium">Carro</span>
                </Label>

                <Label
                  htmlFor="van"
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    formData.vehicleType === "van"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <RadioGroupItem value="van" id="van" className="sr-only" />
                  <Truck className={`w-8 h-8 ${formData.vehicleType === "van" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium">Van</span>
                </Label>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <div>
                <Label className="block mb-1">Verificação de Identidade *</Label>
                <p className="text-xs text-muted-foreground">
                  Envie as fotos do seu bilhete (frente e verso) e uma foto do rosto. Máx. 5MB cada.
                </p>
              </div>

              <div className="grid gap-3">
                <div className="space-y-2">
                  <Label htmlFor="idFront">Bilhete - Frente *</Label>
                  <Input
                    id="idFront"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        idFront: e.target.files?.[0],
                      })
                    }
                  />
                  {formData.idFront && (
                    <p className="text-xs text-muted-foreground truncate">{formData.idFront.name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="idBack">Bilhete - Verso *</Label>
                  <Input
                    id="idBack"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        idBack: e.target.files?.[0],
                      })
                    }
                  />
                  {formData.idBack && (
                    <p className="text-xs text-muted-foreground truncate">{formData.idBack.name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facePhoto">Foto do Rosto *</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => cameraInputRef.current?.click()}
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Tirar Foto
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => galleryInputRef.current?.click()}
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Escolher da Galeria
                    </Button>
                  </div>
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFormData({
                          ...formData,
                          facePhoto: file,
                        });
                      }
                    }}
                  />
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFormData({
                          ...formData,
                          facePhoto: file,
                        });
                      }
                    }}
                  />
                  {formData.facePhoto && facePhotoPreview && (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground truncate mb-2">{formData.facePhoto.name}</p>
                      <div className="relative w-full max-w-xs h-48 rounded-lg overflow-hidden border border-border">
                        <img
                          src={facePhotoPreview}
                          alt="Preview da foto do rosto"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <Button type="submit" size="xl" className="w-full" variant="hero" disabled={isLoading}>
        {isLoading
          ? "Cadastrando..."
          : userType === "client"
          ? "Criar Conta de Cliente"
          : "Cadastrar como Entregador"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {userType === "client" ? "Quer fazer entregas?" : "Quer solicitar entregas?"}{" "}
        <button
          type="button"
          onClick={onSwitchType}
          className="text-primary font-medium hover:underline"
        >
          {userType === "client" ? "Cadastre-se como entregador" : "Cadastre-se como cliente"}
        </button>
      </p>
    </form>
  );
}
