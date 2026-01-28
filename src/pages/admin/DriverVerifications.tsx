import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import {
  approveDriver,
  getDriverDocuments,
  listPendingDrivers,
  rejectDriver,
} from "@/lib/api";
import type { PendingDriver } from "@/types/api";
import { toast } from "sonner";
import { Check, Eye, Search, X } from "lucide-react";

// Função helper para construir URL completa da imagem
const getDocumentUrl = (path: string): string => {
  if (!path) return "";
  
  // Se já é uma URL completa, retornar como está
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  
  // Construir URL completa apontando para o backend
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
  const backendBaseUrl = API_BASE_URL.replace("/api", ""); // Remover /api para acessar storage
  
  // Normalizar o caminho - garantir que comece com /
  let normalizedPath = path.startsWith("/") ? path : `/${path}`;
  
  // Se o caminho não começa com /storage, adicionar
  // O Laravel Storage::url() geralmente retorna caminhos como /storage/...
  if (!normalizedPath.startsWith("/storage")) {
    normalizedPath = `/storage${normalizedPath}`;
  }
  
  return `${backendBaseUrl}${normalizedPath}`;
};

export default function DriverVerifications() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  const [documentsOpen, setDocumentsOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<PendingDriver | null>(null);
  const [documents, setDocuments] = useState<{ idFront: string; idBack: string; facePhoto: string } | null>(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-pending-drivers", page, perPage, search],
    queryFn: async () => {
      const resp = await listPendingDrivers({
        page,
        perPage,
        search: search || undefined,
      });
      if (resp.success && "data" in resp) return resp;
      throw new Error((resp as any).message || "Erro ao carregar pendências");
    },
  });

  const drivers = useMemo(() => (data?.data ? data.data : []), [data]);
  const pagination = (data as any)?.pagination;

  const approveMutation = useMutation({
    mutationFn: async (driverId: string) => {
      const resp = await approveDriver(driverId);
      if (resp.success) return resp;
      throw new Error((resp as any).message || "Erro ao aprovar entregador");
    },
    onSuccess: () => {
      toast.success("Entregador aprovado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["admin-pending-drivers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (e: any) => toast.error(e?.message || "Erro ao aprovar"),
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ driverId, reason }: { driverId: string; reason: string }) => {
      const resp = await rejectDriver(driverId, reason);
      if (resp.success) return resp;
      throw new Error((resp as any).message || "Erro ao rejeitar entregador");
    },
    onSuccess: () => {
      toast.success("Entregador rejeitado");
      setRejectOpen(false);
      setRejectReason("");
      queryClient.invalidateQueries({ queryKey: ["admin-pending-drivers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (e: any) => toast.error(e?.message || "Erro ao rejeitar"),
  });

  const openDocuments = async (driver: PendingDriver) => {
    setSelectedDriver(driver);
    setDocumentsOpen(true);
    setDocuments(null);
    try {
      const resp = await getDriverDocuments(driver.id);
      if (resp.success && "data" in resp) {
        setDocuments(resp.data.documents);
      } else {
        toast.error((resp as any).message || "Erro ao carregar documentos");
      }
    } catch (e: any) {
      toast.error(e?.message || "Erro ao carregar documentos");
    }
  };

  const openReject = (driver: PendingDriver) => {
    setSelectedDriver(driver);
    setRejectReason("");
    setRejectOpen(true);
  };

  const confirmReject = () => {
    if (!selectedDriver) return;
    if (!rejectReason.trim()) {
      toast.error("Informe o motivo da rejeição");
      return;
    }
    if (rejectReason.trim().length > 500) {
      toast.error("O motivo deve ter no máximo 500 caracteres");
      return;
    }
    rejectMutation.mutate({ driverId: selectedDriver.id, reason: rejectReason.trim() });
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Verificação de Entregadores</h1>
        <p className="text-muted-foreground">
          Liste pendências e aprove/rejeite documentos de identidade
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Buscar por nome ou email..."
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Input
                type="number"
                min={5}
                max={50}
                value={perPage}
                onChange={(e) => {
                  const v = Math.max(5, Math.min(50, Number(e.target.value || 15)));
                  setPerPage(v);
                  setPage(1);
                }}
              />
              <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-pending-drivers"] })}>
                Atualizar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Pendentes ({drivers.length})</CardTitle>
            {pagination?.total ? (
              <Badge variant="secondary">{pagination.total} no total</Badge>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-10 text-center text-muted-foreground">Carregando...</div>
          ) : drivers.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">Nenhum entregador pendente</div>
          ) : (
            <div className="space-y-3">
              {drivers.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate">{d.name}</p>
                      <Badge variant="outline" className="capitalize">
                        {d.verificationStatus || "pending"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{d.email}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      Província: {d.province} • Telefone: {d.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 md:justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDocuments(d)}
                      className="gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      Ver documentos
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => approveMutation.mutate(d.id)}
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      className="gap-2"
                    >
                      <Check className="h-4 w-4" />
                      Aprovar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => openReject(d)}
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Rejeitar
                    </Button>
                  </div>
                </div>
              ))}

              {pagination?.totalPages && pagination.totalPages > 1 ? (
                <div className="flex items-center justify-between pt-2">
                  <p className="text-sm text-muted-foreground">
                    Página {pagination.page} de {pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={page === pagination.totalPages}
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documentos */}
      <AlertDialog open={documentsOpen} onOpenChange={setDocumentsOpen}>
        <AlertDialogContent className="max-w-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Documentos do Entregador</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedDriver ? `${selectedDriver.name} • ${selectedDriver.email}` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4 md:grid-cols-3">
            {documents ? (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Bilhete - Frente</p>
                  <a href={getDocumentUrl(documents.idFront)} target="_blank" rel="noreferrer" className="block">
                    <img 
                      src={getDocumentUrl(documents.idFront)} 
                      alt="Bilhete frente" 
                      className="w-full rounded-md border"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `<div class="w-full h-48 flex items-center justify-center border rounded-md bg-muted text-muted-foreground">Erro ao carregar imagem</div>`;
                        }
                      }}
                    />
                  </a>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Bilhete - Verso</p>
                  <a href={getDocumentUrl(documents.idBack)} target="_blank" rel="noreferrer" className="block">
                    <img 
                      src={getDocumentUrl(documents.idBack)} 
                      alt="Bilhete verso" 
                      className="w-full rounded-md border"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `<div class="w-full h-48 flex items-center justify-center border rounded-md bg-muted text-muted-foreground">Erro ao carregar imagem</div>`;
                        }
                      }}
                    />
                  </a>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Foto do rosto</p>
                  <a href={getDocumentUrl(documents.facePhoto)} target="_blank" rel="noreferrer" className="block">
                    <img 
                      src={getDocumentUrl(documents.facePhoto)} 
                      alt="Rosto" 
                      className="w-full rounded-md border"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `<div class="w-full h-48 flex items-center justify-center border rounded-md bg-muted text-muted-foreground">Erro ao carregar imagem</div>`;
                        }
                      }}
                    />
                  </a>
                </div>
              </>
            ) : (
              <div className="md:col-span-3 py-6 text-center text-muted-foreground">Carregando imagens...</div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Fechar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rejeição */}
      <AlertDialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rejeitar entregador</AlertDialogTitle>
            <AlertDialogDescription>
              Informe o motivo (obrigatório, até 500 caracteres).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Ex: Documentos ilegíveis..."
            />
            <p className="text-xs text-muted-foreground">
              {rejectReason.trim().length}/500
            </p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReject}>
              Confirmar rejeição
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

