import { Package, MapPin, Clock, ChevronRight } from "lucide-react";

interface DeliveryStatus {
  status: "pending" | "accepted" | "pickup" | "transit" | "delivered" | "cancelled";
  title: string;
  description: string;
}

interface DeliveryCardProps {
  id: string;
  pickupLocation: string;
  deliveryLocation: string;
  packageSize: string;
  price: number;
  status: DeliveryStatus["status"];
  createdAt: string;
  onClick?: () => void;
}

const statusConfig: Record<DeliveryStatus["status"], { label: string; className: string }> = {
  pending: { label: "Aguardando", className: "status-badge bg-warning/15 text-warning" },
  accepted: { label: "Aceite", className: "status-badge bg-primary/15 text-primary" },
  pickup: { label: "Em Retirada", className: "status-badge bg-accent/20 text-accent-foreground" },
  transit: { label: "Em Trânsito", className: "status-badge bg-primary/15 text-primary" },
  delivered: { label: "Entregue", className: "status-badge bg-success/15 text-success" },
  cancelled: { label: "Cancelada", className: "status-badge bg-destructive/15 text-destructive" },
};

export function DeliveryCard({
  pickupLocation,
  deliveryLocation,
  packageSize,
  price,
  status,
  createdAt,
  onClick,
}: DeliveryCardProps) {
  const statusInfo = statusConfig[status];

  return (
    <div
      onClick={onClick}
      className="glass-card rounded-2xl p-5 cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={statusInfo.className}>
          <span className="w-2 h-2 rounded-full bg-current animate-pulse-soft" />
          {statusInfo.label}
        </div>
        <span className="text-sm text-muted-foreground">{createdAt}</span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Retirada</p>
            <p className="font-medium text-foreground">{pickupLocation}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-4 h-4 text-success" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Entrega</p>
            <p className="font-medium text-foreground">{deliveryLocation}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Package className="w-4 h-4" />
            {packageSize}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-foreground">
            {price.toLocaleString("pt-AO")} Kz
          </span>
          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </div>
    </div>
  );
}
