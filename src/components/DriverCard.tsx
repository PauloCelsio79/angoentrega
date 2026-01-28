import { MapPin, User, Phone, Mail, Bike, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DriverCardProps {
  name: string;
  phone: string;
  email: string;
  province: string;
  vehicleType: "moto" | "van" | "carro";
  rating: number;
  completedDeliveries: number;
  onContact?: () => void;
}

const vehicleConfig = {
  moto: { icon: Bike, label: "Moto" },
  van: { icon: Truck, label: "Van" },
  carro: { icon: Truck, label: "Carro" },
};

export function DriverCard({
  name,
  phone,
  province,
  vehicleType,
  rating,
  completedDeliveries,
  onContact,
}: DriverCardProps) {
  const VehicleIcon = vehicleConfig[vehicleType].icon;

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-full gradient-hero flex items-center justify-center text-primary-foreground text-xl font-bold">
          {name.charAt(0)}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-foreground">{name}</h3>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            {province}
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1">
            <span className="text-accent text-lg">★</span>
            <span className="font-semibold">{rating.toFixed(1)}</span>
          </div>
          <p className="text-xs text-muted-foreground">{completedDeliveries} entregas</p>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl mb-4">
        <VehicleIcon className="w-5 h-5 text-primary" />
        <span className="text-sm font-medium">{vehicleConfig[vehicleType].label}</span>
      </div>

      <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
        <Phone className="w-4 h-4" />
        <span>{phone}</span>
      </div>

      <Button onClick={onContact} className="w-full" variant="outline">
        Contactar Entregador
      </Button>
    </div>
  );
}
