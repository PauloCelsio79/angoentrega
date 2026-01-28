import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  Lock,
  LogOut,
} from "lucide-react";
import {
  uploadDriverLicense,
  uploadVehicleDocuments,
  getDriverDocumentStatus,
} from "@/lib/api";
import { toast } from "sonner";
import type { DriverDocumentStatus } from "@/types/api";

export default function DriverDocuments() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, refreshUser, logout } = useAuth();
  const [documentStatus, setDocumentStatus] = useState<DriverDocumentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Verificar se é obrigatório (após login)
  const isRequired = searchParams.get("required") === "true";

  // Handler para logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Upload Carta de Condução
  const [licenseFront, setLicenseFront] = useState<File | null>(null);
  const [licenseBack, setLicenseBack] = useState<File | null>(null);
  const [licensePreview, setLicensePreview] = useState<{ front: string; back: string }>({
    front: "",
    back: "",
  });

  // Upload Documentos Veículo
  const [vehiclePhotoFront, setVehiclePhotoFront] = useState<File | null>(null);
  const [vehiclePhotoSide, setVehiclePhotoSide] = useState<File | null>(null);
  const [vehiclePhotoBack, setVehiclePhotoBack] = useState<File | null>(null);
  const [vehicleRegistrationNumber, setVehicleRegistrationNumber] = useState("");
  const [vehicleRegistrationDocument, setVehicleRegistrationDocument] = useState<File | null>(null);
  const [vehiclePreview, setVehiclePreview] = useState<{
    front: string;
    side: string;
    back: string;
  }>({
    front: "",
    side: "",
    back: "",
  });

  // Carregar status de documentos
  useEffect(() => {
    const fetchDocumentStatus = async () => {
      try {
        const response = await getDriverDocumentStatus();
        if (response.success && "data" in response) {
          setDocumentStatus(response.data);
        }
      } catch (error) {
        console.error("Erro ao carregar status de documentos:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocumentStatus();
  }, []);

  // Handlers para preview de imagens
  const handleLicenseFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "front" | "back"
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === "front") {
        setLicenseFront(file);
        const reader = new FileReader();
        reader.onload = (event) => {
          setLicensePreview((prev) => ({
            ...prev,
            front: event.target?.result as string,
          }));
        };
        reader.readAsDataURL(file);
      } else {
        setLicenseBack(file);
        const reader = new FileReader();
        reader.onload = (event) => {
          setLicensePreview((prev) => ({
            ...prev,
            back: event.target?.result as string,
          }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleVehicleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "front" | "side" | "back"
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setVehiclePreview((prev) => ({
          ...prev,
          [type]: event.target?.result as string,
        }));
      };
      reader.readAsDataURL(file);

      if (type === "front") setVehiclePhotoFront(file);
      else if (type === "side") setVehiclePhotoSide(file);
      else if (type === "back") setVehiclePhotoBack(file);
    }
  };

  const handleRegistrationDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVehicleRegistrationDocument(file);
    }
  };

  // Submeter todos os documentos de uma vez
  const handleSubmitAllDocuments = async () => {
    // Validar todos os campos obrigatórios
    const errors: string[] = [];

    if (!licenseFront || !licenseBack) {
      errors.push("Carta de Condução: Frente e verso obrigatórios");
    }

    if (
      !vehiclePhotoFront ||
      !vehiclePhotoSide ||
      !vehiclePhotoBack ||
      !vehicleRegistrationNumber ||
      !vehicleRegistrationDocument
    ) {
      errors.push("Documentos do Veículo: Todos os campos obrigatórios");
    }

    if (errors.length > 0) {
      toast.error(errors.join("\n"));
      return;
    }

    setIsSubmitting(true);
    try {
      // Enviar carta de condução primeiro
      console.log("📤 Enviando Carta de Condução...");
      const licenseResponse = await uploadDriverLicense(licenseFront, licenseBack);
      
      if (!licenseResponse.success) {
        toast.error("Erro ao enviar Carta de Condução");
        setIsSubmitting(false);
        return;
      }

      console.log("✅ Carta de Condução enviada");

      // Enviar documentos do veículo
      console.log("📤 Enviando Documentos do Veículo...");
      const vehicleResponse = await uploadVehicleDocuments(
        vehiclePhotoFront,
        vehiclePhotoSide,
        vehiclePhotoBack,
        vehicleRegistrationNumber,
        vehicleRegistrationDocument
      );

      if (!vehicleResponse.success) {
        toast.error("Erro ao enviar Documentos do Veículo");
        setIsSubmitting(false);
        return;
      }

      console.log("✅ Documentos do Veículo enviados");

      // Se chegou aqui, ambos foram enviados com sucesso
      if (vehicleResponse.success && "data" in vehicleResponse) {
        setDocumentStatus(vehicleResponse.data);
        
        // Limpar formulários
        setLicenseFront(null);
        setLicenseBack(null);
        setLicensePreview({ front: "", back: "" });
        setVehiclePhotoFront(null);
        setVehiclePhotoSide(null);
        setVehiclePhotoBack(null);
        setVehicleRegistrationNumber("");
        setVehicleRegistrationDocument(null);
        setVehiclePreview({ front: "", side: "", back: "" });

        console.log("✅ Todos os documentos enviados com sucesso!");
        toast.success("Todos os documentos foram enviados com sucesso! Aguarde a verificação.");
        
        // Atualizar dados do usuário
        console.log("🔄 Atualizando perfil do usuário...");
        await refreshUser();
        console.log("✅ Perfil atualizado. User state:", { userType: user?.userType, verificationStatus: user?.verificationStatus });
        
        // 🚀 Redirecionar para dashboard após 2 segundos
        console.log("🗺️ Redirecionando para dashboard em 2 segundos...");
        setTimeout(() => {
          console.log("🗺️ Navegando para /driver/dashboard");
          navigate("/driver/dashboard");
        }, 2000);
      }
    } catch (error) {
      console.error("❌ Erro ao enviar documentos:", error);
      toast.error("Erro ao processar seus documentos. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status?: string) => {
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando informações de documentos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              {!isRequired && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/driver/dashboard")}
                  className="mb-4"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              )}
            </div>
            {isRequired && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </Button>
            )}
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Documentos do Entregador</h1>
          <p className="text-muted-foreground">
            Envie seus documentos para completar o processo de verificação
          </p>
        </div>

        {/* Alert Obrigatório */}
        {isRequired && (
          <Card className="mb-8 border-orange-300 bg-orange-50">
            <CardContent className="pt-6 flex items-start gap-3">
              <Lock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-orange-900 mb-1">Documentos Obrigatórios</h3>
                <p className="text-sm text-orange-800">
                  A submissão de documentos é obrigatória antes de usar o sistema. 
                  Por favor, envie sua carta de condução e documentos do veículo para continuar.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Status Geral */}
        {documentStatus && (
          <Card className="mb-8 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                Status de Verificação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-foreground">Status geral:</span>
                {getStatusBadge(documentStatus.verificationStatus)}
              </div>
              {documentStatus.verificationRejectedReason && (
                <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
                  <strong>Motivo da rejeição:</strong> {documentStatus.verificationRejectedReason}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-8">
          {/* Seção 1: Carta de Condução */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Carta de Condução
              </CardTitle>
              <CardDescription>
                Envie a foto da frente e verso da sua carta de condução
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {documentStatus?.driverLicenseSubmitted && (
                <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Carta de condução já foi enviada
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                {/* Frente */}
                <div className="space-y-2">
                  <Label htmlFor="license-front" className="text-base font-semibold">
                    Frente da Carta
                  </Label>
                  {licensePreview.front && (
                    <div className="mb-2 rounded border border-gray-200 p-2">
                      <img src={licensePreview.front} alt="Preview frente" className="w-full h-40 object-cover rounded" />
                    </div>
                  )}
                  <Input
                    id="license-front"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLicenseFileChange(e, "front")}
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground">JPG, PNG ou GIF (Máx: 5MB)</p>
                </div>

                {/* Verso */}
                <div className="space-y-2">
                  <Label htmlFor="license-back" className="text-base font-semibold">
                    Verso da Carta
                  </Label>
                  {licensePreview.back && (
                    <div className="mb-2 rounded border border-gray-200 p-2">
                      <img src={licensePreview.back} alt="Preview verso" className="w-full h-40 object-cover rounded" />
                    </div>
                  )}
                  <Input
                    id="license-back"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLicenseFileChange(e, "back")}
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground">JPG, PNG ou GIF (Máx: 5MB)</p>
                </div>
              </div>

              {/* Removido: Botão individual será substituído por botão único no final */}
            </CardContent>
          </Card>

          {/* Seção 2: Documentos do Veículo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Documentos do Veículo
              </CardTitle>
              <CardDescription>
                Envie as fotos do seu veículo, número de matrícula e livrete
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {documentStatus?.vehicleDocumentsSubmitted && (
                <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Documentos do veículo já foram enviados
                </div>
              )}

              {/* Fotos do Veículo */}
              <div>
                <h3 className="font-semibold mb-4">Fotos do Veículo</h3>
                <div className="grid grid-cols-3 gap-4">
                  {/* Frente */}
                  <div className="space-y-2">
                    <Label htmlFor="vehicle-front" className="text-sm">
                      Frente
                    </Label>
                    {vehiclePreview.front && (
                      <div className="mb-2 rounded border border-gray-200 p-2">
                        <img src={vehiclePreview.front} alt="Preview frente" className="w-full h-32 object-cover rounded" />
                      </div>
                    )}
                    <Input
                      id="vehicle-front"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleVehicleFileChange(e, "front")}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Lateral */}
                  <div className="space-y-2">
                    <Label htmlFor="vehicle-side" className="text-sm">
                      Lateral
                    </Label>
                    {vehiclePreview.side && (
                      <div className="mb-2 rounded border border-gray-200 p-2">
                        <img src={vehiclePreview.side} alt="Preview lateral" className="w-full h-32 object-cover rounded" />
                      </div>
                    )}
                    <Input
                      id="vehicle-side"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleVehicleFileChange(e, "side")}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Traseira */}
                  <div className="space-y-2">
                    <Label htmlFor="vehicle-back" className="text-sm">
                      Traseira
                    </Label>
                    {vehiclePreview.back && (
                      <div className="mb-2 rounded border border-gray-200 p-2">
                        <img src={vehiclePreview.back} alt="Preview traseira" className="w-full h-32 object-cover rounded" />
                      </div>
                    )}
                    <Input
                      id="vehicle-back"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleVehicleFileChange(e, "back")}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              {/* Dados do Veículo */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="registration-number" className="text-base font-semibold">
                    Número de Matrícula
                  </Label>
                  <Input
                    id="registration-number"
                    type="text"
                    placeholder="Ex: AA-00-AA"
                    value={vehicleRegistrationNumber}
                    onChange={(e) => setVehicleRegistrationNumber(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <Label htmlFor="registration-doc" className="text-base font-semibold">
                    Livrete do Veículo
                  </Label>
                  <Input
                    id="registration-doc"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleRegistrationDocChange}
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG, GIF ou PDF (Máx: 5MB)
                  </p>
                </div>
              </div>

              {/* Removido: Botão individual será substituído por botão único */}
            </CardContent>
          </Card>

          {/* ✨ BOTÃO ÚNICO - ENVIAR TODOS OS DOCUMENTOS */}
          <Card className="border-blue-300 bg-blue-50">
            <CardContent className="pt-6">
              <Button
                onClick={handleSubmitAllDocuments}
                disabled={
                  !licenseFront ||
                  !licenseBack ||
                  !vehiclePhotoFront ||
                  !vehiclePhotoSide ||
                  !vehiclePhotoBack ||
                  !vehicleRegistrationNumber ||
                  !vehicleRegistrationDocument ||
                  isSubmitting
                }
                size="lg"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-6 text-lg"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Processando Documentos...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Enviar Todos os Documentos
                  </div>
                )}
              </Button>
              <p className="text-xs text-center text-gray-600 mt-3">
                Certifique-se de que todos os campos estão preenchidos antes de enviar
              </p>
            </CardContent>
          </Card>

          {/* Seção 3: Status */}
          {documentStatus && (
            <Card>
              <CardHeader>
                <CardTitle>Status das Submissões</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded">
                  <span className="font-medium">Carta de Condução:</span>
                  {documentStatus.driverLicenseSubmitted ? (
                    <Badge className="bg-green-500 gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Enviado
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="gap-1">
                      <AlertCircle className="w-4 h-4" />
                      Não enviado
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 border rounded">
                  <span className="font-medium">Documentos do Veículo:</span>
                  {documentStatus.vehicleDocumentsSubmitted ? (
                    <Badge className="bg-green-500 gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Enviado
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="gap-1">
                      <AlertCircle className="w-4 h-4" />
                      Não enviado
                    </Badge>
                  )}
                </div>

                {documentStatus.driverLicenseSubmitted &&
                  documentStatus.vehicleDocumentsSubmitted && (
                    <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm text-blue-700">
                      Todos os documentos foram enviados! Aguarde a verificação da nossa equipe.
                    </div>
                  )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
