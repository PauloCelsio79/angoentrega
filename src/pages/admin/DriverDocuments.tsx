import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Eye,
  Check,
  X,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  listPendingDriverDocuments,
  getAdminDriverDocuments,
  approveDriverDocuments,
  rejectDriverDocuments,
} from "@/lib/api";
import { toast } from "sonner";
import type { PendingDriverDocuments, DriverDocumentStatus } from "@/types/api";

export default function AdminDriverDocuments() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<PendingDriverDocuments[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [submissionFilter, setSubmissionFilter] = useState("all");

  // Modal detalhes
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [driverDocuments, setDriverDocuments] = useState<DriverDocumentStatus | null>(null);
  const [driverName, setDriverName] = useState("");
  const [driverEmail, setDriverEmail] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [driverVehicleType, setDriverVehicleType] = useState("");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Modal rejeição
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Carregar drivers com documentos pendentes
  useEffect(() => {
    const fetchPendingDrivers = async () => {
      try {
        const response = await listPendingDriverDocuments(searchTerm || undefined, submissionFilter !== "all" ? submissionFilter : undefined);
        if (response.success && "data" in response) {
          setDrivers(response.data);
        }
      } catch (error) {
        console.error("Erro ao carregar drivers:", error);
        toast.error("Erro ao carregar drivers");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPendingDrivers();
  }, [searchTerm, submissionFilter]);

  // Abrir modal de detalhes
  const handleViewDetails = async (
    driverId: string,
    driverName: string,
    driverEmail?: string,
    driverPhone?: string,
    vehicleType?: string
  ) => {
    setSelectedDriverId(driverId);
    setDriverName(driverName);
    setDriverEmail(driverEmail || "");
    setDriverPhone(driverPhone || "");
    setDriverVehicleType(vehicleType || "");
    setShowDetailsModal(true);
    setIsLoadingDetails(true);

    try {
      const response = await getAdminDriverDocuments(driverId);
      if (response.success && "data" in response) {
        setDriverDocuments(response.data.documents);
      } else {
        toast.error("Erro ao carregar documentos");
      }
    } catch (error) {
      console.error("Erro ao carregar documentos:", error);
      toast.error("Erro ao carregar documentos");
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Aprovar documentos
  const handleApprove = async () => {
    if (!selectedDriverId) return;

    setIsSubmitting(true);
    try {
      const response = await approveDriverDocuments(selectedDriverId);
      if (response.success) {
        toast.success("Documentos aprovados com sucesso!");
        setShowDetailsModal(false);
        setSelectedDriverId(null);
        setDriverDocuments(null);
        // Recarregar lista
        const updated = await listPendingDriverDocuments();
        if (updated.success && "data" in updated) {
          setDrivers(updated.data);
        }
      } else {
        toast.error(response.message || "Erro ao aprovar documentos");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erro ao aprovar documentos");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Rejeitar documentos
  const handleRejectSubmit = async () => {
    if (!selectedDriverId || !rejectReason.trim()) {
      toast.error("Por favor, forneça um motivo para a rejeição");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await rejectDriverDocuments(selectedDriverId, rejectReason);
      if (response.success) {
        toast.success("Documentos rejeitados com sucesso!");
        setShowDetailsModal(false);
        setShowRejectModal(false);
        setSelectedDriverId(null);
        setDriverDocuments(null);
        setRejectReason("");
        // Recarregar lista
        const updated = await listPendingDriverDocuments();
        if (updated.success && "data" in updated) {
          setDrivers(updated.data);
        }
      } else {
        toast.error(response.message || "Erro ao rejeitar documentos");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erro ao rejeitar documentos");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSubmissionStatusBadge = (hasLicense: boolean, hasVehicle: boolean) => {
    if (hasLicense && hasVehicle) {
      return (
        <Badge className="bg-green-500 gap-1">
          <CheckCircle className="w-3 h-3" />
          Completo
        </Badge>
      );
    }
    if (hasLicense || hasVehicle) {
      return (
        <Badge variant="outline" className="gap-1">
          <Clock className="w-3 h-3" />
          Incompleto
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1">
        <XCircle className="w-3 h-3" />
        Não enviado
      </Badge>
    );
  };

  const getVerificationStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-green-500 gap-1">
            <CheckCircle className="w-3 h-3" />
            Aprovado
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="w-3 h-3" />
            Rejeitado
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="w-3 h-3" />
            Pendente
          </Badge>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando documentos...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/admin/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold text-foreground mb-2">Documentos de Entregadores</h1>
          <p className="text-muted-foreground">
            Gerencie e verifique os documentos enviados pelos entregadores
          </p>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="search" className="mb-2 block">
                  Pesquisar
                </Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Nome ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="filter" className="mb-2 block">
                  Status de Submissão
                </Label>
                <select
                  id="filter"
                  value={submissionFilter}
                  onChange={(e) => setSubmissionFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="all">Todos</option>
                  <option value="both_submitted">Ambos Enviados</option>
                  <option value="license_only">Apenas Carta</option>
                  <option value="vehicle_only">Apenas Veículo</option>
                  <option value="none">Nenhum Enviado</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Drivers */}
        <Card>
          <CardHeader>
            <CardTitle>
              Documentos Pendentes ({drivers.length})
            </CardTitle>
            <CardDescription>
              Lista de entregadores aguardando verificação de documentos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {drivers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhum entregador encontrado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Nome</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Veículo</th>
                      <th className="text-left py-3 px-4 font-semibold">Status</th>
                      <th className="text-left py-3 px-4 font-semibold">Verificação</th>
                      <th className="text-center py-3 px-4 font-semibold">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drivers.map((driver) => (
                      <tr key={driver.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">{driver.name}</td>
                        <td className="py-3 px-4">{driver.email}</td>
                        <td className="py-3 px-4">
                          {driver.vehicleType ? (
                            <Badge variant="outline" className="capitalize">
                              {driver.vehicleType}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {getSubmissionStatusBadge(
                            driver.driverLicenseSubmitted,
                            driver.vehicleDocumentsSubmitted
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {getVerificationStatusBadge(driver.verificationStatus)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleViewDetails(
                                driver.id,
                                driver.name,
                                driver.email,
                                driver.phone,
                                driver.vehicleType
                              )
                            }
                            className="gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            Ver
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal Detalhes */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Documentos de {driverName}</DialogTitle>
            <DialogDescription>
              Visualize e gerencie os documentos deste entregador
            </DialogDescription>
          </DialogHeader>

          {isLoadingDetails ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : driverDocuments ? (
            <div className="space-y-6">
              {/* Informações do Driver */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Nome</p>
                  <p className="font-medium text-foreground">{driverName}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{driverEmail || "-"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Telefone</p>
                  <p className="font-medium text-foreground">{driverPhone || "-"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Tipo de Veículo</p>
                  <p className="font-medium capitalize text-foreground">
                    {driverVehicleType || "-"}
                  </p>
                </div>
              </div>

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

              {/* Abas de Documentos */}
              <div className="space-y-6">
                {/* Carta de Condução */}
                {driverDocuments.driverLicenseSubmitted && (
                  <div className="border rounded p-4">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Carta de Condução
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {driverDocuments.driverLicenseFront && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Frente</p>
                          <img
                            src={driverDocuments.driverLicenseFront}
                            alt="Frente carta"
                            className="w-full rounded border"
                          />
                        </div>
                      )}
                      {driverDocuments.driverLicenseBack && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Verso</p>
                          <img
                            src={driverDocuments.driverLicenseBack}
                            alt="Verso carta"
                            className="w-full rounded border"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Documentos do Veículo */}
                {driverDocuments.vehicleDocumentsSubmitted && (
                  <div className="border rounded p-4">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Documentos do Veículo
                    </h3>

                    {/* Fotos */}
                    <div className="mb-6">
                      <p className="text-sm font-semibold mb-3">Fotos do Veículo</p>
                      <div className="grid grid-cols-3 gap-4">
                        {driverDocuments.vehiclePhotoFront && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Frente</p>
                            <img
                              src={driverDocuments.vehiclePhotoFront}
                              alt="Frente veículo"
                              className="w-full h-32 object-cover rounded border"
                            />
                          </div>
                        )}
                        {driverDocuments.vehiclePhotoSide && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Lateral</p>
                            <img
                              src={driverDocuments.vehiclePhotoSide}
                              alt="Lateral veículo"
                              className="w-full h-32 object-cover rounded border"
                            />
                          </div>
                        )}
                        {driverDocuments.vehiclePhotoBack && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Traseira</p>
                            <img
                              src={driverDocuments.vehiclePhotoBack}
                              alt="Traseira veículo"
                              className="w-full h-32 object-cover rounded border"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Informações */}
                    {driverDocuments.vehicleRegistrationNumber && (
                      <div className="mb-4">
                        <p className="text-sm text-muted-foreground">Matrícula</p>
                        <p className="font-semibold">{driverDocuments.vehicleRegistrationNumber}</p>
                      </div>
                    )}

                    {/* Livrete */}
                    {driverDocuments.vehicleRegistrationDocument && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Livrete</p>
                        <a
                          href={driverDocuments.vehicleRegistrationDocument}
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
              </div>
            </div>
          ) : null}

          {/* Botões de Ação */}
          {driverDocuments && driverDocuments.verificationStatus === "pending" && (
            <DialogFooter className="gap-2">
              <Button
                variant="destructive"
                onClick={() => setShowRejectModal(true)}
                disabled={isSubmitting}
              >
                <X className="w-4 h-4 mr-2" />
                Rejeitar
              </Button>
              <Button
                onClick={handleApprove}
                disabled={isSubmitting}
              >
                <Check className="w-4 h-4 mr-2" />
                {isSubmitting ? "Aprovando..." : "Aprovar"}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Rejeição */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Documentos</DialogTitle>
            <DialogDescription>
              Forneça um motivo para a rejeição dos documentos
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Label htmlFor="reject-reason">Motivo da Rejeição</Label>
            <Textarea
              id="reject-reason"
              placeholder="Ex: Foto da carta ilegível, documentação do veículo incompleta..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason("");
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectSubmit}
              disabled={!rejectReason.trim() || isSubmitting}
            >
              {isSubmitting ? "Rejeitando..." : "Rejeitar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
