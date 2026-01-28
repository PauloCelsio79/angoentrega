import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Package, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Clock,
  UserCheck,
  UserX,
  Truck,
  ShoppingCart
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard } from "@/lib/api";
import { DeliveryCard } from "@/components/DeliveryCard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { Delivery } from "@/types/api";
import { AdminLayout } from "@/components/admin/AdminLayout";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function AdminDashboard() {
  const { user } = useAuth();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const response = await getAdminDashboard();
      if (response.success && "data" in response) {
        return response.data;
      }
      throw new Error("Erro ao carregar dashboard");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const data = dashboardData;

  // Preparar dados para gráficos
  const deliveriesByStatus = data?.deliveries.byStatus ? [
    { name: "Pendentes", value: data.deliveries.byStatus.pending },
    { name: "Aceitas", value: data.deliveries.byStatus.accepted },
    { name: "Coletadas", value: data.deliveries.byStatus.pickup },
    { name: "Em Trânsito", value: data.deliveries.byStatus.transit },
    { name: "Entregues", value: data.deliveries.byStatus.delivered },
    { name: "Canceladas", value: data.deliveries.byStatus.cancelled },
  ].filter(item => item.value > 0) : [];

  const usersByType = data?.users.byType ? [
    { name: "Clientes", value: data.users.byType.client },
    { name: "Entregadores", value: data.users.byType.driver },
  ] : [];

  return (
    <AdminLayout>
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Painel Administrativo
            </h1>
            <p className="text-muted-foreground">
              Bem-vindo, {user?.name}! Gerencie o sistema completo
            </p>
          </div>

          {/* Stats Cards - Usuários */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.users.total || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {data?.users.clients || 0} clientes, {data?.users.drivers || 0} entregadores
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Usuários Bloqueados</CardTitle>
                <UserX className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.users.blocked || 0}</div>
                <p className="text-xs text-muted-foreground">Contas bloqueadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Novos Usuários (Mês)</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.thisMonth.newUsers || 0}</div>
                <p className="text-xs text-muted-foreground">Cadastros este mês</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.metrics?.averageDeliveryTimeHours != null
                    ? `${(data.metrics.averageDeliveryTimeHours || 0).toFixed(1)}h`
                    : "0h"}
                </div>
                <p className="text-xs text-muted-foreground">Tempo médio de entrega</p>
              </CardContent>
            </Card>
          </div>

          {/* Stats Cards - Entregas */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Entregas</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.deliveries.total || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {data?.deliveries.completed || 0} concluídas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
                <Truck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.deliveries.inProgress || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {data?.deliveries.pending || 0} pendentes
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Entregas (Mês)</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.thisMonth.deliveries || 0}</div>
                <p className="text-xs text-muted-foreground">Este mês</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Canceladas</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.deliveries.cancelled || 0}</div>
                <p className="text-xs text-muted-foreground">Entregas canceladas</p>
              </CardContent>
            </Card>
          </div>

          {/* Stats Cards - Financeiro */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.financial?.totalRevenue != null
                    ? `${(data.financial.totalRevenue || 0).toLocaleString("pt-AO")} Kz`
                    : "0 Kz"}
                </div>
                <p className="text-xs text-muted-foreground">Receita acumulada</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita do Mês</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.financial.thisMonthRevenue 
                    ? `${data.financial.thisMonthRevenue.toLocaleString("pt-AO")} Kz`
                    : "0 Kz"}
                </div>
                <p className="text-xs text-muted-foreground">Este mês</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Crescimento</CardTitle>
                {data?.financial.revenueGrowth && data.financial.revenueGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${
                  data?.financial.revenueGrowth && data.financial.revenueGrowth >= 0 
                    ? "text-green-500" 
                    : "text-red-500"
                }`}>
                  {data?.financial?.revenueGrowth != null
                    ? `${(data.financial.revenueGrowth || 0) > 0 ? "+" : ""}${(data.financial.revenueGrowth || 0).toFixed(1)}%`
                    : "0%"}
                </div>
                <p className="text-xs text-muted-foreground">Comparado ao mês anterior</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita Mês Anterior</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.financial?.lastMonthRevenue != null
                    ? `${(data.financial.lastMonthRevenue || 0).toLocaleString("pt-AO")} Kz`
                    : "0 Kz"}
                </div>
                <p className="text-xs text-muted-foreground">Mês anterior</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-2 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Entregas por Status</CardTitle>
                <CardDescription>Distribuição de entregas por status</CardDescription>
              </CardHeader>
              <CardContent>
                {deliveriesByStatus.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={deliveriesByStatus}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {deliveriesByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usuários por Tipo</CardTitle>
                <CardDescription>Distribuição de usuários</CardDescription>
              </CardHeader>
              <CardContent>
                {usersByType.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={usersByType}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {usersByType.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Top Drivers */}
          {data?.topDrivers && data.topDrivers.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Top 5 Entregadores</CardTitle>
                <CardDescription>Melhores entregadores do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.topDrivers.map((driver, index) => (
                    <div key={driver.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-semibold">{driver.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {driver.completedDeliveries || 0} entregas concluídas
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {(driver.totalEarnings || 0).toLocaleString("pt-AO")} Kz
                        </p>
                        <p className="text-sm text-muted-foreground">
                          ⭐ {(driver.averageRating || 0).toFixed(1)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Usuários</CardTitle>
                <CardDescription>
                  Visualize e gerencie todos os usuários do sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/admin/users">
                  <Button className="w-full">
                    <Users className="w-4 h-4 mr-2" />
                    Ver Usuários
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Recent Deliveries */}
          {data?.recentDeliveries && data.recentDeliveries.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Entregas Recentes</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.recentDeliveries.slice(0, 6).map((delivery: Delivery) => (
                  <DeliveryCard
                    key={delivery.id}
                    id={delivery.id}
                    pickupLocation={delivery.pickupAddress}
                    deliveryLocation={delivery.deliveryAddress}
                    packageSize={delivery.packageSize}
                    price={delivery.finalPrice || delivery.offeredPrice}
                    status={delivery.status}
                    createdAt={new Date(delivery.createdAt).toLocaleDateString("pt-AO")}
                    onClick={() => {}}
                  />
                ))}
              </div>
            </div>
          )}
    </AdminLayout>
  );
}
