import { useState } from "react";
import { MapPin, Package, DollarSign, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

const packageSizes = [
  { value: "pequeno", label: "Pequeno (até 5kg)" },
  { value: "medio", label: "Médio (5-15kg)" },
  { value: "grande", label: "Grande (15-30kg)" },
  { value: "extra", label: "Extra Grande (30kg+)" },
];

interface DeliveryFormProps {
  onSubmit?: (data: DeliveryFormData) => void;
  isLoading?: boolean;
}

export interface DeliveryFormData {
  pickupAddress: string;
  pickupProvince: string;
  deliveryAddress: string;
  deliveryProvince: string;
  packageSize: string;
  packageDescription: string;
  estimatedValue: number;
  offeredPrice: number;
}

export function DeliveryForm({ onSubmit, isLoading = false }: DeliveryFormProps) {
  const [formData, setFormData] = useState<DeliveryFormData>({
    pickupAddress: "",
    pickupProvince: "",
    deliveryAddress: "",
    deliveryProvince: "",
    packageSize: "",
    packageDescription: "",
    estimatedValue: 0,
    offeredPrice: 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.pickupAddress || !formData.deliveryAddress || !formData.packageSize) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    onSubmit?.(formData);
    toast.success("Pedido de entrega criado com sucesso!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Pickup Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-lg">Local de Retirada</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pickupProvince">Província</Label>
            <Select
              value={formData.pickupProvince}
              onValueChange={(value) =>
                setFormData({ ...formData, pickupProvince: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a província" />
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

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="pickupAddress">Endereço Completo *</Label>
            <Input
              id="pickupAddress"
              placeholder="Ex: Rua da Missão, 123 - Maianga"
              value={formData.pickupAddress}
              onChange={(e) =>
                setFormData({ ...formData, pickupAddress: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Delivery Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-success">
          <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-lg">Local de Entrega</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="deliveryProvince">Província</Label>
            <Select
              value={formData.deliveryProvince}
              onValueChange={(value) =>
                setFormData({ ...formData, deliveryProvince: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a província" />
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

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="deliveryAddress">Endereço Completo *</Label>
            <Input
              id="deliveryAddress"
              placeholder="Ex: Av. 4 de Fevereiro, 456 - Ingombota"
              value={formData.deliveryAddress}
              onChange={(e) =>
                setFormData({ ...formData, deliveryAddress: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Package Details */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-accent-foreground">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
            <Package className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-lg">Detalhes do Pacote</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="packageSize">Tamanho *</Label>
            <Select
              value={formData.packageSize}
              onValueChange={(value) =>
                setFormData({ ...formData, packageSize: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tamanho" />
              </SelectTrigger>
              <SelectContent>
                {packageSizes.map((size) => (
                  <SelectItem key={size.value} value={size.value}>
                    {size.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedValue">Valor Estimado (Kz)</Label>
            <Input
              id="estimatedValue"
              type="number"
              placeholder="0"
              value={formData.estimatedValue || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estimatedValue: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="packageDescription">Descrição do Pacote</Label>
            <Textarea
              id="packageDescription"
              placeholder="Descreva o conteúdo do pacote..."
              value={formData.packageDescription}
              onChange={(e) =>
                setFormData({ ...formData, packageDescription: e.target.value })
              }
              rows={3}
            />
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-lg">Taxa de Entrega</h3>
        </div>

        <div className="space-y-2">
          <Label htmlFor="offeredPrice">Valor Oferecido (Kz) *</Label>
          <Input
            id="offeredPrice"
            type="number"
            placeholder="Ex: 2500"
            value={formData.offeredPrice || ""}
            onChange={(e) =>
              setFormData({ ...formData, offeredPrice: Number(e.target.value) })
            }
          />
          <p className="text-sm text-muted-foreground">
            Sugestão: 1.500 - 5.000 Kz para entregas em Luanda
          </p>
        </div>
      </div>

      <Button
        type="submit"
        size="xl"
        className="w-full"
        variant="hero"
        disabled={isLoading}
      >
        {isLoading ? "Enviando pedido..." : "Solicitar Entrega"}
      </Button>
    </form>
  );
}
