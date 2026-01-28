import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DeliveryMapProps {
  pickupLatitude?: number;
  pickupLongitude?: number;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  currentLatitude?: number;
  currentLongitude?: number;
  height?: string;
}

export function DeliveryMap({
  pickupLatitude,
  pickupLongitude,
  deliveryLatitude,
  deliveryLongitude,
  currentLatitude,
  currentLongitude,
  height = "400px",
}: DeliveryMapProps) {
  const mapUrl = useMemo(() => {
    // Se temos coordenadas, vamos usar o Google Maps Embed API
    // Caso contrário, mostraremos um mapa padrão de Luanda
    let centerLat = -8.8383; // Luanda padrão
    let centerLng = 13.2344;

    // Calcular centro baseado nas coordenadas disponíveis
    const coords: Array<{ lat: number; lng: number }> = [];
    if (pickupLatitude && pickupLongitude) {
      coords.push({ lat: pickupLatitude, lng: pickupLongitude });
    }
    if (deliveryLatitude && deliveryLongitude) {
      coords.push({ lat: deliveryLatitude, lng: deliveryLongitude });
    }
    if (currentLatitude && currentLongitude) {
      coords.push({ lat: currentLatitude, lng: currentLongitude });
    }

    if (coords.length > 0) {
      centerLat = coords.reduce((sum, c) => sum + c.lat, 0) / coords.length;
      centerLng = coords.reduce((sum, c) => sum + c.lng, 0) / coords.length;
    }

    // Construir URL do Google Maps Embed
    let markers = "";
    if (pickupLatitude && pickupLongitude) {
      markers += `&markers=color:green|label:P|${pickupLatitude},${pickupLongitude}`;
    }
    if (deliveryLatitude && deliveryLongitude) {
      markers += `&markers=color:red|label:D|${deliveryLatitude},${deliveryLongitude}`;
    }
    if (currentLatitude && currentLongitude) {
      markers += `&markers=color:blue|label:A|${currentLatitude},${currentLongitude}`;
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
    
    // Se não temos API key, usar um mapa estático
    if (!apiKey) {
      return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63145.371096820504!2d13.191379947265625!3d-8.838333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a521634b2d0d9a9%3A0x6e5c7e8e8e8e8e8e!2sLuanda%2C%20Angola!5e0!3m2!1spt-BR!2sbr!4v1620000000000!5m2!1spt-BR!2sbr`;
    }
    
    return `https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${centerLat},${centerLng}&zoom=13${markers}`;
  }, [pickupLatitude, pickupLongitude, deliveryLatitude, deliveryLongitude, currentLatitude, currentLongitude]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mapa da Entrega</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className="w-full rounded-lg overflow-hidden"
          style={{ height, minHeight: "300px" }}
        >
          <iframe
            src={mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: "300px" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Mapa da Entrega"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          {pickupLatitude && pickupLongitude && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-muted-foreground">Ponto de Retirada</span>
            </div>
          )}
          {deliveryLatitude && deliveryLongitude && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-muted-foreground">Ponto de Entrega</span>
            </div>
          )}
          {currentLatitude && currentLongitude && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-muted-foreground">Localização Atual</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
