import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeliveryCard } from "@/components/DeliveryCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, MapPin, Package } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDeliveries, updateDeliveryStatus, getDelivery } from "@/lib/api";
import { toast } from "sonner";
import { DeliveryMap } from "@/components/DeliveryMap";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Delivery, DeliveryStatus } from "@/types/api";

export default function DriverDeliveries() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<string>("all");
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<DeliveryStatus>("pickup");
  const [cancellationReason, setCancellationReason] = useState("");

  const queryClient = useQueryClient();

  const { data: deliveriesData, isLoading } = useQuery({
    queryKey: ["driver-deliveries", filter],
    queryFn: async () => {
      // Buscar entregas onde o entregador logado é o driver
      // Não usar userId no filtro, pois isso filtra por clientId
      const response = await getDeliveries({
        status: filter !== "all" ? (filter as DeliveryStatus) : undefined,
      });
      if (response.success && response.data) {
        // Filtrar apenas entregas onde o entregador logado é o driver
        return response.data.deliveries.filter((d: Delivery) => d.driverId === user?.id);
      }
      return [];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ deliveryId, status, reason }: { deliveryId: string; status: DeliveryStatus; reason?: string }) => {
      const response = await updateDeliveryStatus(deliveryId, {
        status,
        cancellationReason: reason,
      });
      if (!response.success || !response.data) {
        throw new Error(response.message || "Erro ao atualizar status");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("Status atualizado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["driver-deliveries"] });
      setStatusDialogOpen(false);
      setSelectedDelivery(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao atualizar status");
    },
  });

  const handleStatusUpdate = () => {
    if (!selectedDelivery) return;
    updateStatusMutation.mutate({
      deliveryId: selectedDelivery.id,
      status: newStatus,
      reason: newStatus === "cancelled" ? cancellationReason : undefined,
    });
  };

  const handleViewDetails = async (deliveryId: string) => {
    const response = await getDelivery(deliveryId);
    if (response.success && response.data) {
      setSelectedDelivery(response.data);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Minhas Entregas
            </h1>
            <p className="text-muted-foreground">
              Gerencie suas entregas em andamento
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
                    <div key={delivery.id}>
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
                        {delivery.status !== "delivered" && delivery.status !== "cancelled" && (
                          <Dialog open={statusDialogOpen && selectedDelivery?.id === delivery.id} onOpenChange={setStatusDialogOpen}>
                            <DialogTrigger asChild>
                              <Button
                                onClick={() => {
                                  setSelectedDelivery(delivery);
                                  setNewStatus(delivery.status);
                                  setStatusDialogOpen(true);
                                }}
                                size="sm"
                              >
                                Atualizar Status
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Atualizar Status da Entrega</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label>Novo Status</Label>
                                  <Select value={newStatus} onValueChange={(value) => setNewStatus(value as DeliveryStatus)}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pickup">Em Retirada</SelectItem>
                                      <SelectItem value="transit">Em Trânsito</SelectItem>
                                      <SelectItem value="delivered">Entregue</SelectItem>
                                      <SelectItem value="cancelled">Cancelar</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                {newStatus === "cancelled" && (
                                  <div>
                                    <Label>Motivo do Cancelamento</Label>
                                    <Textarea
                                      value={cancellationReason}
                                      onChange={(e) => setCancellationReason(e.target.value)}
                                      placeholder="Descreva o motivo do cancelamento..."
                                    />
                                  </div>
                                )}
                                <Button
                                  onClick={handleStatusUpdate}
                                  disabled={updateStatusMutation.isPending}
                                  className="w-full"
                                >
                                  Atualizar
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">
                      Nenhuma entrega encontrada.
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
                      <Label className="text-sm text-muted-foreground">Valor</Label>
                      <p className="text-2xl font-bold text-primary">
                        {(selectedDelivery.finalPrice || selectedDelivery.offeredPrice).toLocaleString("pt-AO")} Kz
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium capitalize">{selectedDelivery.status}</p>
                    </div>
                  </CardContent>
                </Card>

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
