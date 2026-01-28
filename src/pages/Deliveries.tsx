import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeliveryCard } from "@/components/DeliveryCard";
import { Button } from "@/components/ui/button";
import { Plus, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Mock data - in real app, this would come from your PHP/MySQL backend
const mockDeliveries = [
  {
    id: "1",
    pickupLocation: "Rua da Missão, 123 - Maianga, Luanda",
    deliveryLocation: "Av. 4 de Fevereiro, 456 - Ingombota, Luanda",
    packageSize: "Pequeno",
    price: 2500,
    status: "pending" as const,
    createdAt: "Há 15 min",
  },
  {
    id: "2",
    pickupLocation: "Aeroporto 4 de Fevereiro - Luanda",
    deliveryLocation: "Talatona, Edifício Belas, Bloco A",
    packageSize: "Grande",
    price: 5000,
    status: "transit" as const,
    createdAt: "Há 2 horas",
  },
  {
    id: "3",
    pickupLocation: "Mercado de São Paulo - Luanda",
    deliveryLocation: "Viana, Zango 3",
    packageSize: "Médio",
    price: 3500,
    status: "pickup" as const,
    createdAt: "Há 1 hora",
  },
  {
    id: "4",
    pickupLocation: "Shoprite Belas - Luanda",
    deliveryLocation: "Morro Bento, Rua 21",
    packageSize: "Pequeno",
    price: 2000,
    status: "delivered" as const,
    createdAt: "Ontem",
  },
  {
    id: "5",
    pickupLocation: "Posto de Correios Central - Luanda",
    deliveryLocation: "Cacuaco, Bairro Paraíso",
    packageSize: "Extra Grande",
    price: 8000,
    status: "accepted" as const,
    createdAt: "Há 30 min",
  },
];

const Deliveries = () => {
  const [filter, setFilter] = useState("all");

  const filteredDeliveries = mockDeliveries.filter((delivery) => {
    if (filter === "all") return true;
    return delivery.status === filter;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-1">Entregas</h1>
              <p className="text-muted-foreground">
                Gerencie suas solicitações de entrega
              </p>
            </div>

            <Link to="/new-delivery">
              <Button variant="hero">
                <Plus className="w-4 h-4" />
                Nova Entrega
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mb-6">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="pending">Aguardando</SelectItem>
                <SelectItem value="accepted">Aceites</SelectItem>
                <SelectItem value="pickup">Em Retirada</SelectItem>
                <SelectItem value="transit">Em Trânsito</SelectItem>
                <SelectItem value="delivered">Entregues</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Deliveries Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredDeliveries.map((delivery) => (
              <DeliveryCard
                key={delivery.id}
                {...delivery}
                onClick={() => console.log("View delivery:", delivery.id)}
              />
            ))}
          </div>

          {filteredDeliveries.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground mb-4">
                Nenhuma entrega encontrada com este filtro.
              </p>
              <Link to="/new-delivery">
                <Button variant="outline">Criar Nova Entrega</Button>
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Deliveries;
