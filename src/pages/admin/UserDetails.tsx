import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  UserCheck,
  UserX,
  Package,
  DollarSign,
  Star,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminUserDetails, toggleBlockUser, getAdminDriverDocuments } from "@/lib/api";
import { toast } from "sonner";
import { DeliveryCard } from "@/components/DeliveryCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";

export default function AdminUserDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showBlockDialog, setShowBlockDialog] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-user-details", id],
    queryFn: async () => {
      if (!id) throw new Error("ID do usuário não fornecido");
      const response = await getAdminUserDetails(id);
      if (response.success && "data" in response) {
        return response.data;
      }
      throw new Error("Erro ao carregar detalhes do usuário");
    },
    enabled: !!id,
  });

  // Query para documentos do entregador (se for driver)
  const { data: driverDocuments, refetch: refetchDocuments, isLoading: docsLoading } = useQuery({
    queryKey: ["admin-driver-documents", id],
    queryFn: async () => {
      console.log("📦 Buscando documentos do driver ID:", id);
      if (!id) throw new Error("ID do usuário não fornecido");
      try {
        const response = await getAdminDriverDocuments(id);
        console.log("📦 Resposta de documentos:", response);
        if (response.success && "data" in response) {
          console.log("✅ Documentos encontrados:", response.data.documents);
          return response.data.documents;
        }
        console.log("⚠️ Sem dados na resposta");
        return null;
      } catch (error) {
        console.error("❌ Erro ao buscar documentos:", error);
        return null; // Retornar null em vez de lançar erro
      }
    },
    enabled: !!id && data?.user?.userType === "driver",
    staleTime: 0,
    retry: 1,
  });

  const user = data?.user;
  const stats = data?.stats;
  const recentDeliveries = data?.recentDeliveries;

  // Refetch automático quando o usuário carrega
  useEffect(() => {
    if (user?.userType === "driver" && id) {
      console.log("🔄 Refetch automático de documentos");
      setTimeout(() => {
        refetchDocuments();
      }, 500); // Pequeno delay para garantir que tudo carregou
    }
  }, [id, user?.userType]);

  const blockMutation = useMutation({
    mutationFn: (userId: string) => toggleBlockUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-details", id] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      toast.success("Status do usuário atualizado com sucesso!");
      setShowBlockDialog(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao atualizar status do usuário");
    },
  });

  const handleBlockClick = () => {
    setShowBlockDialog(true);
  };

  const handleConfirmBlock = () => {
    if (id) {
      blockMutation.mutate(id);
    }
  };

  const getVerificationStatusBadge = (status?: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-green-500 gap-1">
            <CheckCircle className="w-4 h-4" />
            Aprovado
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="w-4 h-4" />
            Rejeitado
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="w-4 h-4" />
            Pendente
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="gap-1">
            <AlertCircle className="w-4 h-4" />
            Não enviado
          </Badge>
        );
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando detalhes do usuário...</p>
          </div>
        </div>
      );
    }

    if (!data) {
      return (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Usuário não encontrado</p>
            <Button onClick={() => navigate("/admin/users")}>
              Voltar para lista
            </Button>
          </div>
        </div>
      );
    }

    return (
      <>
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/admin/users")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Detalhes do Usuário
                </h1>
                <p className="text-muted-foreground">
                  Informações completas e estatísticas do usuário
                </p>
              </div>
              <Button
                variant={user.isBlocked ? "default" : "destructive"}
                onClick={handleBlockClick}
                disabled={blockMutation.isPending}
              >
                {user.isBlocked ? (
                  <>
                    <UserCheck className="w-4 h-4 mr-2" />
                    Desbloquear
                  </>
                ) : (
                  <>
                    <UserX className="w-4 h-4 mr-2" />
                    Bloquear
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* User Info */}
            <div className="md:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informações do Usuário</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Nome</p>
                      <p className="font-semibold">{user.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Email</p>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <p className="font-semibold">{user.email}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Telefone</p>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <p className="font-semibold">{user.phone}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Província</p>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <p className="font-semibold">{user.province}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Tipo</p>
                      <Badge variant={user.userType === "driver" ? "default" : "secondary"}>
                        {user.userType === "driver" ? "Entregador" : "Cliente"}
                      </Badge>
                    </div>
                    {user.userType === "driver" && user.vehicleType && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Veículo</p>
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-muted-foreground" />
                          <p className="font-semibold capitalize">{user.vehicleType}</p>
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Status</p>
                      {user.isBlocked ? (
                        <Badge variant="destructive" className="gap-1">
                          <UserX className="w-3 h-3" />
                          Bloqueado
                        </Badge>
                      ) : (
                        <Badge variant="default" className="gap-1 bg-green-500">
                          <UserCheck className="w-3 h-3" />
                          Ativo
                        </Badge>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Data de Cadastro</p>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <p className="font-semibold">
                          {new Date(user.createdAt).toLocaleDateString("pt-AO", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Deliveries */}
              {recentDeliveries && recentDeliveries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Últimas Entregas</CardTitle>
                    <CardDescription>
                      As últimas 5 entregas deste usuário
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {recentDeliveries.map((delivery) => (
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
                  </CardContent>
                </Card>
              )}

              {/* Documentos do Entregador */}
              {user?.userType === "driver" && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Documentos do Entregador</CardTitle>
                      <CardDescription>
                        Verificação e documentos enviados
                      </CardDescription>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => refetchDocuments()}
                      disabled={docsLoading}
                    >
                      {docsLoading ? "⏳ Carregando..." : "🔄 Recarregar"}
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {docsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : driverDocuments ? (
                      <>
                        {/* Status de Verificação */}
                        <div className="bg-muted p-4 rounded">
                          <p className="text-sm font-semibold mb-2">Status de Verificação:</p>
                          {getVerificationStatusBadge(driverDocuments.verificationStatus)}
                          {driverDocuments.verificationRejectedReason && (
                            <div className="mt-2 text-sm text-red-700 bg-red-50 p-2 rounded">
                              <strong>Motivo da rejeição:</strong> {driverDocuments.verificationRejectedReason}
                            </div>
                          )}
                        </div>

                        {/* Carta de Condução */}
                        {driverDocuments.driverLicenseSubmitted && driverDocuments.driverLicense && (
                          <div className="border rounded p-4">
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-green-500" />
                              Carta de Condução
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                              {driverDocuments.driverLicense.front && (
                                <div>
                                  <p className="text-sm text-muted-foreground mb-2">Frente</p>
                                  <img
                                    src={driverDocuments.driverLicense.front}
                                    alt="Frente carta"
                                    className="w-full rounded border max-h-64 object-cover"
                                  />
                                </div>
                              )}
                              {driverDocuments.driverLicense.back && (
                                <div>
                                  <p className="text-sm text-muted-foreground mb-2">Verso</p>
                                  <img
                                    src={driverDocuments.driverLicense.back}
                                    alt="Verso carta"
                                    className="w-full rounded border max-h-64 object-cover"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Documentos do Veículo */}
                        {driverDocuments.vehicleDocumentsSubmitted && driverDocuments.vehicleDocuments && (
                          <div className="border rounded p-4">
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-green-500" />
                              Documentos do Veículo
                            </h3>

                            {/* Fotos */}
                            <div className="mb-6">
                              <p className="text-sm font-semibold mb-3">Fotos do Veículo</p>
                              <div className="grid grid-cols-3 gap-4">
                                {driverDocuments.vehicleDocuments.photoFront && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-2">Frente</p>
                                    <img
                                      src={driverDocuments.vehicleDocuments.photoFront}
                                      alt="Frente veículo"
                                      className="w-full h-32 object-cover rounded border"
                                    />
                                  </div>
                                )}
                                {driverDocuments.vehicleDocuments.photoSide && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-2">Lateral</p>
                                    <img
                                      src={driverDocuments.vehicleDocuments.photoSide}
                                      alt="Lateral veículo"
                                      className="w-full h-32 object-cover rounded border"
                                    />
                                  </div>
                                )}
                                {driverDocuments.vehicleDocuments.photoBack && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-2">Traseira</p>
                                    <img
                                      src={driverDocuments.vehicleDocuments.photoBack}
                                      alt="Traseira veículo"
                                      className="w-full h-32 object-cover rounded border"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Informações */}
                            {driverDocuments.vehicleDocuments.registrationNumber && (
                              <div className="mb-4">
                                <p className="text-sm text-muted-foreground">Matrícula</p>
                                <p className="font-semibold">{driverDocuments.vehicleDocuments.registrationNumber}</p>
                              </div>
                            )}

                            {/* Livrete */}
                            {driverDocuments.vehicleDocuments.registrationDocument && (
                              <div>
                                <p className="text-sm text-muted-foreground mb-2">Livrete</p>
                                <a
                                  href={driverDocuments.vehicleDocuments.registrationDocument}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-3 py-2 border rounded hover:bg-muted"
                                >
                                  📄 Ver Documento
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground">Nenhum documento enviado ainda</p>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="mt-4"
                          onClick={() => refetchDocuments()}
                        >
                          Verificar novamente
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Stats */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Total de Entregas</p>
                      </div>
                      <p className="font-bold text-lg">{stats.totalDeliveries}</p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-green-500" />
                        <p className="text-sm text-muted-foreground">Concluídas</p>
                      </div>
                      <p className="font-bold text-lg text-green-500">
                        {stats.completedDeliveries}
                      </p>
                    </div>
                  </div>
                  {user.userType === "driver" && (
                    <>
                      {stats.totalEarnings !== undefined && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <DollarSign className="w-4 h-4 text-green-500" />
                              <p className="text-sm text-muted-foreground">Ganhos Totais</p>
                            </div>
                            <p className="font-bold text-lg text-green-500">
                              {stats.totalEarnings.toLocaleString("pt-AO")} Kz
                            </p>
                          </div>
                        </div>
                      )}
                      {stats.averageRating !== undefined && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Star className="w-4 h-4 text-yellow-500" />
                              <p className="text-sm text-muted-foreground">Avaliação Média</p>
                            </div>
                            <p className="font-bold text-lg text-yellow-500">
                              {stats.averageRating.toFixed(1)} ⭐
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {user.userType === "client" && stats.totalSpent !== undefined && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-blue-500" />
                          <p className="text-sm text-muted-foreground">Total Gasto</p>
                        </div>
                        <p className="font-bold text-lg text-blue-500">
                          {stats.totalSpent.toLocaleString("pt-AO")} Kz
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
      </>
    );
  };

  return (
    <AdminLayout>
      {renderContent()}
      {/* Block/Unblock Dialog */}
      {user && (
        <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar ação</AlertDialogTitle>
              <AlertDialogDescription>
                {user.isBlocked
                  ? "Deseja desbloquear este usuário?"
                  : "Deseja bloquear este usuário? O usuário não poderá fazer login até ser desbloqueado."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmBlock}>
                Confirmar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </AdminLayout>
  );
}
