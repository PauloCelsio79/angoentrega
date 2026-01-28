import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeliveryForm, DeliveryFormData } from "@/components/DeliveryForm";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createDelivery } from "@/lib/api";
import type { CreateDeliveryRequest } from "@/types/api";
import { toast } from "sonner";

const NewDelivery = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createDeliveryMutation = useMutation({
    mutationFn: async (data: DeliveryFormData) => {
      // Adaptar dados do formulário para o formato da API
      const payload: CreateDeliveryRequest = {
        pickupAddress: data.pickupAddress,
        pickupProvince: data.pickupProvince,
        deliveryAddress: data.deliveryAddress,
        deliveryProvince: data.deliveryProvince,
        packageSize: data.packageSize as CreateDeliveryRequest["packageSize"],
        packageDescription: data.packageDescription,
        estimatedValue: data.estimatedValue || 0,
        offeredPrice: data.offeredPrice,
      };

      const response = await createDelivery(payload);
      if (!response.success) {
        throw new Error(response.message || "Erro ao criar entrega");
      }
      return response.data;
    },
    onSuccess: (data) => {
      // Invalidar caches relacionados ao cliente
      queryClient.invalidateQueries({ queryKey: ["client-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["client-recent-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["client-stats"] });

      toast.success("Pedido de entrega criado com sucesso!");

      // Redirecionar para detalhes da entrega com o ID
      if (data?.id) {
        navigate(`/client/deliveries/${data.id}`);
      } else {
        navigate("/client/deliveries");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao criar entrega");
    },
  });

  const handleSubmit = (data: DeliveryFormData) => {
    createDeliveryMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 sm:py-20">
        <div className="container max-w-2xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Nova Solicitação de Entrega
            </h1>
            <p className="text-muted-foreground">
              Preencha os dados abaixo para solicitar uma entrega
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 sm:p-8">
            <DeliveryForm
              onSubmit={handleSubmit}
              isLoading={createDeliveryMutation.isPending}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NewDelivery;
