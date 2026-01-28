import { CheckCircle2, Circle, MapPin, Package, Truck } from "lucide-react";

interface TrackingStep {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  active: boolean;
  icon: React.ReactNode;
}

interface DeliveryTrackingProps {
  currentStatus: "pending" | "accepted" | "pickup" | "transit" | "delivered";
  pickupAddress: string;
  deliveryAddress: string;
  driverName?: string;
  estimatedTime?: string;
}

export function DeliveryTracking({
  currentStatus,
  pickupAddress,
  deliveryAddress,
  driverName,
  estimatedTime,
}: DeliveryTrackingProps) {
  const statusOrder = ["pending", "accepted", "pickup", "transit", "delivered"];
  const currentIndex = statusOrder.indexOf(currentStatus);

  const steps: TrackingStep[] = [
    {
      id: "pending",
      label: "Pedido Criado",
      description: "Aguardando entregador aceitar",
      completed: currentIndex > 0,
      active: currentIndex === 0,
      icon: <Package className="w-5 h-5" />,
    },
    {
      id: "accepted",
      label: "Entregador Aceite",
      description: driverName ? `${driverName} aceitou seu pedido` : "Entregador a caminho",
      completed: currentIndex > 1,
      active: currentIndex === 1,
      icon: <CheckCircle2 className="w-5 h-5" />,
    },
    {
      id: "pickup",
      label: "Em Retirada",
      description: "Entregador no local de retirada",
      completed: currentIndex > 2,
      active: currentIndex === 2,
      icon: <MapPin className="w-5 h-5" />,
    },
    {
      id: "transit",
      label: "Em Trânsito",
      description: estimatedTime || "A caminho do destino",
      completed: currentIndex > 3,
      active: currentIndex === 3,
      icon: <Truck className="w-5 h-5" />,
    },
    {
      id: "delivered",
      label: "Entregue",
      description: "Pacote entregue com sucesso!",
      completed: currentIndex >= 4,
      active: currentIndex === 4,
      icon: <CheckCircle2 className="w-5 h-5" />,
    },
  ];

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-xl font-bold mb-6 text-foreground">Rastreamento da Entrega</h3>

      {/* Address Summary */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-secondary/50 rounded-xl">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">De</p>
          <p className="font-medium text-sm">{pickupAddress}</p>
        </div>
        <div className="hidden sm:flex items-center">
          <div className="w-8 h-[2px] bg-border" />
          <Truck className="w-5 h-5 text-primary mx-2" />
          <div className="w-8 h-[2px] bg-border" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Para</p>
          <p className="font-medium text-sm">{deliveryAddress}</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-0">
        {steps.map((step, index) => (
          <div key={step.id} className="flex gap-4">
            {/* Icon and Line */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  step.completed
                    ? "bg-success text-success-foreground"
                    : step.active
                    ? "bg-primary text-primary-foreground animate-pulse-soft"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {step.icon}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-0.5 h-16 transition-all ${
                    step.completed ? "bg-success" : "bg-border"
                  }`}
                />
              )}
            </div>

            {/* Content */}
            <div className="pb-8">
              <h4
                className={`font-semibold ${
                  step.completed || step.active ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {step.label}
              </h4>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
