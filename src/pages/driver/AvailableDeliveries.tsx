import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeliveryCard } from "@/components/DeliveryCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Filter, Search } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAvailableDeliveries, acceptDelivery } from "@/lib/api";
import { toast } from "sonner";
import { DeliveryMap } from "@/components/DeliveryMap";
import { useAuth } from "@/hooks/useAuth";
import type { Delivery } from "@/types/api";

export default function AvailableDeliveries() {
  const { user } = useAuth();
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [filters, setFilters] = useState({
    province: "",
    minPrice: "",
  });

  const queryClient = useQueryClient();

  const { data: deliveriesData, isLoading } = useQuery({
    queryKey: ["available-deliveries", filters],
    queryFn: async () => {
      const response = await getAvailableDeliveries({
        province: filters.province || undefined,
        minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
      });
      if (response.success && response.data) {
        // Filtrar apenas entregas pendentes (disponíveis para aceitar)
        // e que ainda não foram aceitas pelo entregador logado
        return response.data.deliveries.filter(
          (delivery: Delivery) => 
            delivery.status === "pending" && 
            (!delivery.driverId || delivery.driverId !== user?.id)
        );
      }
      return [];
    },
  });

  const acceptMutation = useMutation({
    mutationFn: async (deliveryId: string) => {
      const response = await acceptDelivery(deliveryId);
      if (!response.success || !response.data) {
        throw new Error(response.message || "Erro ao aceitar entrega");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("Entrega aceita com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["driver-deliveries"] });
      setSelectedDelivery(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao aceitar entrega");
    },
  });

  const handleAccept = (delivery: Delivery) => {
    if (confirm(`Deseja aceitar esta entrega por ${delivery.offeredPrice.toLocaleString("pt-AO")} Kz?`)) {
      acceptMutation.mutate(delivery.id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Solicitações Disponíveis
            </h1>
            <p className="text-muted-foreground">
              Aceite entregas na sua região e comece a ganhar
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Filters and List */}
            <div className="lg:col-span-2 space-y-6">
              {/* Filters */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filtros
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="province">Província</Label>
                      <Select
                        value={filters.province || "all"}
                        onValueChange={(value) => setFilters({ ...filters, province: value === "all" ? "" : value })}
                      >
                        <SelectTrigger id="province">
                          <SelectValue placeholder="Todas as províncias" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas</SelectItem>
                          <SelectItem value="Luanda">Luanda</SelectItem>
                          <SelectItem value="Benguela">Benguela</SelectItem>
                          <SelectItem value="Huíla">Huíla</SelectItem>
                          <SelectItem value="Cabinda">Cabinda</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="minPrice">Preço Mínimo (Kz)</Label>
                      <Input
                        id="minPrice"
                        type="number"
                        placeholder="Ex: 1000"
                        value={filters.minPrice}
                        onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Deliveries List */}
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Carregando solicitações...</p>
                </div>
              ) : deliveriesData && deliveriesData.length > 0 ? (
                <div className="space-y-4">
                  {deliveriesData.map((delivery: Delivery) => (
                    <div key={delivery.id}>
                      <DeliveryCard
                        id={delivery.id}
                        pickupLocation={delivery.pickupAddress}
                        deliveryLocation={delivery.deliveryAddress}
                        packageSize={delivery.packageSize}
                        price={delivery.offeredPrice}
                        status={delivery.status}
                        createdAt={new Date(delivery.createdAt).toLocaleDateString("pt-AO")}
                        onClick={() => setSelectedDelivery(delivery)}
                      />
                      <div className="mt-2 flex gap-2">
                        <Button
                          onClick={() => setSelectedDelivery(delivery)}
                          variant="outline"
                          size="sm"
                        >
                          <MapPin className="w-4 h-4 mr-2" />
                          Ver Detalhes
                        </Button>
                        {delivery.status === "pending" && (
                          <Button
                            onClick={() => handleAccept(delivery)}
                            disabled={acceptMutation.isPending || delivery.driverId === user?.id}
                            size="sm"
                          >
                            {delivery.driverId === user?.id ? "Já Aceita" : "Aceitar Entrega"}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground mb-4">
                      Nenhuma solicitação disponível no momento.
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Tente ajustar os filtros ou verifique novamente mais tarde.
                    </p>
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
                      <Label className="text-sm text-muted-foreground">Cliente</Label>
                      <p className="font-medium">{selectedDelivery.clientName}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.clientPhone}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Retirada</Label>
                      <p className="font-medium">{selectedDelivery.pickupAddress}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.pickupProvince}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Entrega</Label>
                      <p className="font-medium">{selectedDelivery.deliveryAddress}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.deliveryProvince}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Pacote</Label>
                      <p className="font-medium capitalize">{selectedDelivery.packageSize}</p>
                      <p className="text-sm text-muted-foreground">{selectedDelivery.packageDescription}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Valor Oferecido</Label>
                      <p className="text-2xl font-bold text-primary">
                        {selectedDelivery.offeredPrice.toLocaleString("pt-AO")} Kz
                      </p>
                    </div>
                    <Button
                      onClick={() => handleAccept(selectedDelivery)}
                      disabled={acceptMutation.isPending}
                      className="w-full"
                    >
                      Aceitar Esta Entrega
                    </Button>
                  </CardContent>
                </Card>

                {selectedDelivery.pickupLatitude && selectedDelivery.pickupLongitude && (
                  <DeliveryMap
                    pickupLatitude={selectedDelivery.pickupLatitude}
                    pickupLongitude={selectedDelivery.pickupLongitude}
                    deliveryLatitude={selectedDelivery.deliveryLatitude}
                    deliveryLongitude={selectedDelivery.deliveryLongitude}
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
