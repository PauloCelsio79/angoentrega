import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeliveryCard } from "@/components/DeliveryCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, MapPin, Search } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getClientDeliveries, getDelivery } from "@/lib/api";
import { DeliveryMap } from "@/components/DeliveryMap";
import { DeliveryTracking } from "@/components/DeliveryTracking";
import { DriverCard } from "@/components/DriverCard";
import { Link } from "react-router-dom";
import type { Delivery, DeliveryStatus } from "@/types/api";

export default function ClientDeliveries() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>("all");
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  const { data: deliveriesData, isLoading } = useQuery({
    queryKey: ["client-deliveries", filter],
    queryFn: async () => {
      const response = await getClientDeliveries({
        status: filter !== "all" ? (filter as DeliveryStatus) : undefined,
      });
      if (response.success && response.data) {
        return response.data.deliveries;
      }
      return [];
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
  });

  const handleViewDetails = async (deliveryId: string) => {
    const response = await getDelivery(deliveryId);
    if (response.success && response.data) {
      setSelectedDelivery(response.data);
    }
  };

  // Prefetch quando houver mouse over
  const handlePrefetch = (deliveryId: string) => {
    queryClient.prefetchQuery({
      queryKey: ["client-order-details", deliveryId],
      queryFn: () => getDelivery(deliveryId),
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Meus Pedidos
            </h1>
            <p className="text-muted-foreground">
              Veja todos os seus pedidos e acompanhe os códigos de rastreio em tempo real
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Deliveries List */}
            <div className="lg:col-span-2 space-y-6">
              {/* Filter */}
              <div className="flex items-center gap-3">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filtrar por status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="pending">Aguardando</SelectItem>
                    <SelectItem value="accepted">Aceitas</SelectItem>
                    <SelectItem value="pickup">Em Retirada</SelectItem>
                    <SelectItem value="transit">Em Trânsito</SelectItem>
                    <SelectItem value="delivered">Entregues</SelectItem>
                    <SelectItem value="cancelled">Canceladas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Deliveries */}
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Carregando entregas...</p>
                </div>
              ) : deliveriesData && deliveriesData.length > 0 ? (
                <div className="space-y-4">
                  {deliveriesData.map((delivery: Delivery) => (
                    <div key={delivery.id} onMouseEnter={() => handlePrefetch(delivery.id)}>
                      <DeliveryCard
                        id={delivery.id}
                        pickupLocation={delivery.pickupAddress}
                        deliveryLocation={delivery.deliveryAddress}
                        packageSize={delivery.packageSize}
                        price={delivery.finalPrice || delivery.offeredPrice}
                        status={delivery.status}
                        createdAt={new Date(delivery.createdAt).toLocaleDateString("pt-AO")}
                        onClick={() => handleViewDetails(delivery.id)}
                      />
                      <div className="mt-2 flex gap-2">
                        <Button
                          onClick={() => handleViewDetails(delivery.id)}
                          variant="outline"
                          size="sm"
                        >
                          <MapPin className="w-4 h-4 mr-2" />
                          Ver Detalhes
                        </Button>
                        <Link to={`/track?code=${delivery.trackingCode}`}>
                          <Button size="sm">
                            <Search className="w-4 h-4 mr-2" />
                            Rastrear
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground mb-4">
                      Nenhuma entrega encontrada.
                    </p>
                    <Link to="/new-delivery">
                      <Button>Criar Nova Entrega</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Selected Delivery Details */}
            {selectedDelivery && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Detalhes da Entrega</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Código de Rastreamento</p>
                      <p className="font-mono font-medium">{selectedDelivery.trackingCode}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Retirada</p>
                      <p className="font-medium">{selectedDelivery.pickupAddress}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.pickupProvince}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Entrega</p>
                      <p className="font-medium">{selectedDelivery.deliveryAddress}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.deliveryProvince}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Pacote</p>
                      <p className="font-medium capitalize">{selectedDelivery.packageSize}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.packageDescription}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Valor</p>
                      <p className="text-2xl font-bold text-primary">
                        {(selectedDelivery.finalPrice || selectedDelivery.offeredPrice).toLocaleString("pt-AO")} Kz
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <p className="font-medium capitalize">{selectedDelivery.status}</p>
                    </div>
                    <Link to={`/track?code=${selectedDelivery.trackingCode}`}>
                      <Button className="w-full">Rastrear Entrega</Button>
                    </Link>
                  </CardContent>
                </Card>

                {/* Tracking */}
                {selectedDelivery.status !== "pending" && (
                  <DeliveryTracking
                    currentStatus={selectedDelivery.status}
                    pickupAddress={selectedDelivery.pickupAddress}
                    deliveryAddress={selectedDelivery.deliveryAddress}
                    driverName={selectedDelivery.driverName}
                    estimatedTime={selectedDelivery.estimatedTime}
                  />
                )}

                {/* Driver Info */}
                {selectedDelivery.driverId && selectedDelivery.driverName && (
                  <DriverCard
                    name={selectedDelivery.driverName}
                    phone={selectedDelivery.driverPhone || ""}
                    email=""
                    province=""
                    vehicleType={undefined}
                    rating={undefined}
                    completedDeliveries={undefined}
                    onContact={() => {
                      if (selectedDelivery.driverPhone) {
                        window.location.href = `tel:${selectedDelivery.driverPhone}`;
                      }
                    }}
                  />
                )}

                {/* Map */}
                {selectedDelivery.pickupLatitude && selectedDelivery.pickupLongitude && (
                  <DeliveryMap
                    pickupLatitude={selectedDelivery.pickupLatitude}
                    pickupLongitude={selectedDelivery.pickupLongitude}
                    deliveryLatitude={selectedDelivery.deliveryLatitude}
                    deliveryLongitude={selectedDelivery.deliveryLongitude}
                    currentLatitude={selectedDelivery.currentLatitude}
                    currentLongitude={selectedDelivery.currentLongitude}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
