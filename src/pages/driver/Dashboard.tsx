import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, MapPin, DollarSign, Star, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { getStats, getAvailableDeliveries } from "@/lib/api";
import { DeliveryCard } from "@/components/DeliveryCard";

export default function DriverDashboard() {
  const { user } = useAuth();
  const [showAvailable, setShowAvailable] = useState(false);

  const { data: statsData } = useQuery({
    queryKey: ["driver-stats"],
    queryFn: async () => {
      const response = await getStats();
      if (response.success) {
        return response.data;
      }
      throw new Error("Erro ao carregar estatísticas");
    },
  });

  const { data: availableDeliveries } = useQuery({
    queryKey: ["available-deliveries"],
    queryFn: async () => {
      const response = await getAvailableDeliveries();
      if (response.success && response.data) {
        return response.data.deliveries;
      }
      return [];
    },
    enabled: showAvailable,
  });

  const stats = statsData as any; // DriverStats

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
              Gerencie suas entregas e visualize suas estatísticas
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Entregas</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalDeliveries || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {stats?.completedDeliveries || 0} concluídas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ganhos Totais</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.totalEarnings ? `${stats.totalEarnings.toLocaleString("pt-AO")} Kz` : "0 Kz"}
                </div>
                <p className="text-xs text-muted-foreground">
                  Este mês: {stats?.thisMonthEarnings ? `${stats.thisMonthEarnings.toLocaleString("pt-AO")} Kz` : "0 Kz"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avaliação Média</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.averageRating ? stats.averageRating.toFixed(1) : "0.0"}
                </div>
                <p className="text-xs text-muted-foreground">Baseado em {stats?.completedDeliveries || 0} entregas</p>
              </CardContent>
            </Card>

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
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Solicitações Disponíveis</CardTitle>
                <CardDescription>
                  Veja entregas disponíveis na sua região
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <Button onClick={() => setShowAvailable(!showAvailable)} variant="outline">
                    <MapPin className="w-4 h-4 mr-2" />
                    {showAvailable ? "Ocultar" : "Ver Solicitações"}
                  </Button>
                  <Link to="/driver/available">
                    <Button className="w-full">
                      Ver Todas as Solicitações
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Minhas Entregas</CardTitle>
                <CardDescription>
                  Gerencie suas entregas em andamento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/driver/deliveries">
                  <Button className="w-full">
                    <Package className="w-4 h-4 mr-2" />
                    Ver Minhas Entregas
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Available Deliveries Preview */}
          {showAvailable && availableDeliveries && availableDeliveries.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Solicitações Disponíveis</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {availableDeliveries.slice(0, 3).map((delivery: any) => (
                  <DeliveryCard
                    key={delivery.id}
                    id={delivery.id}
                    pickupLocation={delivery.pickupAddress}
                    deliveryLocation={delivery.deliveryAddress}
                    packageSize={delivery.packageSize}
                    price={delivery.offeredPrice}
                    status={delivery.status}
                    createdAt={new Date(delivery.createdAt).toLocaleDateString("pt-AO")}
                    onClick={() => window.location.href = `/driver/deliveries/${delivery.id}`}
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
