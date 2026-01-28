import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, MapPin, TrendingUp, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { getStats, getDeliveries } from "@/lib/api";
import { DeliveryCard } from "@/components/DeliveryCard";
import type { Delivery } from "@/types/api";

export default function ClientDashboard() {
  const { user } = useAuth();

  const { data: statsData } = useQuery({
    queryKey: ["client-stats"],
    queryFn: async () => {
      const response = await getStats();
      if (response.success) {
        return response.data;
      }
      throw new Error("Erro ao carregar estatísticas");
    },
  });

  const { data: recentDeliveries } = useQuery({
    queryKey: ["client-recent-deliveries"],
    queryFn: async () => {
      const response = await getDeliveries({
        userId: user?.id,
        limit: 5,
      });
      if (response.success && response.data) {
        return response.data.deliveries;
      }
      return [];
    },
  });

  const stats = statsData as any; // ClientStats

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Olá, {user?.name}!
            </h1>
            <p className="text-muted-foreground">
              Gerencie suas solicitações de entrega e acompanhe seus pedidos
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.pendingDeliveries || 0}</div>
                <p className="text-xs text-muted-foreground">Entregas ativas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Este Mês</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.thisMonthDeliveries || 0}</div>
                <p className="text-xs text-muted-foreground">Entregas realizadas</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Nova Solicitação</CardTitle>
                <CardDescription>
                  Crie uma nova solicitação de entrega
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/new-delivery">
                  <Button className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Nova Entrega
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Meus Pedidos</CardTitle>
                <CardDescription>
                  Veja todos os seus pedidos e seus códigos de rastreio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/client/deliveries">
                  <Button variant="outline" className="w-full">
                    <Package className="w-4 h-4 mr-2" />
                    Ver Meus Pedidos
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Recent Deliveries */}
          {recentDeliveries && recentDeliveries.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Entregas Recentes</h2>
                <Link to="/client/deliveries">
                  <Button variant="ghost" size="sm">
                    Ver Todas
                  </Button>
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {recentDeliveries.slice(0, 3).map((delivery: Delivery) => (
                  <DeliveryCard
                    key={delivery.id}
                    id={delivery.id}
                    pickupLocation={delivery.pickupAddress}
                    deliveryLocation={delivery.deliveryAddress}
                    packageSize={delivery.packageSize}
                    price={delivery.finalPrice || delivery.offeredPrice}
                    status={delivery.status}
                    createdAt={new Date(delivery.createdAt).toLocaleDateString("pt-AO")}
                    onClick={() => (window.location.href = `/client/deliveries/${delivery.id}`)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
