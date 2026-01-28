import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeliveryTracking } from "@/components/DeliveryTracking";
import { DeliveryMap } from "@/components/DeliveryMap";
import { DriverCard } from "@/components/DriverCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getDelivery } from "@/lib/api";
import type { Delivery } from "@/types/api";
import { ArrowLeft, MapPin, Package, Hash } from "lucide-react";

export default function ClientOrderDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["client-order-details", id],
    queryFn: async () => {
      if (!id) throw new Error("ID da entrega não informado");
      const response = await getDelivery(id);
      if (!response.success) {
        throw new Error(response.message || "Erro ao carregar entrega");
      }
      return response.data as Delivery;
    },
    enabled: !!id,
  });

  const delivery = data;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container max-w-5xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Detalhes do Pedido
                </h1>
                {delivery && (
                  <p className="text-sm text-muted-foreground">
                    Código de rastreio:{" "}
                    <span className="font-mono font-medium">
                      {delivery.trackingCode}
                    </span>
                  </p>
                )}
              </div>
            </div>
            {delivery && (
              <Link to={`/track?code=${delivery.trackingCode}`}>
                <Button variant="outline">Ver rastreio completo</Button>
              </Link>
            )}
          </div>

          {isLoading && (
            <div className="py-20 text-center text-muted-foreground">
              Carregando detalhes do pedido...
            </div>
          )}

          {isError && !isLoading && (
            <div className="py-20 text-center text-muted-foreground">
              Não foi possível carregar os detalhes deste pedido.
            </div>
          )}

          {delivery && (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Coluna principal: timeline */}
              <div className="lg:col-span-2 space-y-6">
                <DeliveryTracking
                  currentStatus={delivery.status}
                  pickupAddress={delivery.pickupAddress}
                  deliveryAddress={delivery.deliveryAddress}
                  driverName={delivery.driverName}
                  estimatedTime={delivery.estimatedTime}
                />

                <Card>
                  <CardHeader>
                    <CardTitle>Resumo do Pedido</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <Hash className="w-4 h-4 mt-1 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Código de rastreio
                        </p>
                        <p className="font-mono font-medium">
                          {delivery.trackingCode}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          De
                        </p>
                        <p className="font-medium">{delivery.pickupAddress}</p>
                        <p className="text-xs text-muted-foreground">
                          {delivery.pickupProvince}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Para
                        </p>
                        <p className="font-medium">
                          {delivery.deliveryAddress}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {delivery.deliveryProvince}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Package className="w-4 h-4 mt-1 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Pacote
                        </p>
                        <p className="font-medium capitalize">
                          {delivery.packageSize}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {delivery.packageDescription}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Coluna lateral: entregador + mapa */}
              <div className="space-y-6">
                {delivery.driverId && delivery.driverName && (
                  <DriverCard
                    name={delivery.driverName}
                    phone={delivery.driverPhone || ""}
                    email=""
                    province={delivery.deliveryProvince}
                    vehicleType={"moto"}
                    rating={4.8}
                    completedDeliveries={delivery.completedDeliveries || 0}
                    onContact={() => {
                      if (delivery.driverPhone) {
                        window.location.href = `tel:${delivery.driverPhone}`;
                      }
                    }}
                  />
                )}

                <DeliveryMap
                  pickupLatitude={delivery.pickupLatitude}
                  pickupLongitude={delivery.pickupLongitude}
                  deliveryLatitude={delivery.deliveryLatitude}
                  deliveryLongitude={delivery.deliveryLongitude}
                  currentLatitude={delivery.currentLatitude}
                  currentLongitude={delivery.currentLongitude}
                  height="320px"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

