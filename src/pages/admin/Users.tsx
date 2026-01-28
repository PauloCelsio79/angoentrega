import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Search, 
  UserCheck, 
  UserX, 
  Eye,
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminUsers, toggleBlockUser } from "@/lib/api";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import type { User } from "@/types/api";
import { AdminLayout } from "@/components/admin/AdminLayout";

export default function AdminUsers() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [userType, setUserType] = useState<"client" | "driver" | "all">("all");
  const [isBlocked, setIsBlocked] = useState<boolean | "all">("all");
  const [search, setSearch] = useState("");
  const [blockingUserId, setBlockingUserId] = useState<string | null>(null);
  const [showBlockDialog, setShowBlockDialog] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users", page, perPage, userType, isBlocked, search],
    queryFn: async () => {
      const response = await getAdminUsers({
        page,
        perPage,
        userType: userType !== "all" ? userType : undefined,
        isBlocked: isBlocked !== "all" ? isBlocked : undefined,
        search: search || undefined,
      });
      if (response.success && "data" in response) {
        return response.data;
      }
      const errorMessage = "message" in response ? response.message : "Erro ao carregar usuários";
      throw new Error(errorMessage);
    },
    retry: (failureCount, error: any) => {
      // Não tentar novamente se for erro 500 (problema do servidor)
      if (error?.message?.includes("500") || error?.message?.includes("servidor")) {
        return false;
      }
      // Tentar no máximo 1 vez para outros erros
      return failureCount < 1;
    },
    retryDelay: 1000,
  });

  const blockMutation = useMutation({
    mutationFn: (userId: string) => toggleBlockUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      toast.success("Status do usuário atualizado com sucesso!");
      setShowBlockDialog(false);
      setBlockingUserId(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao atualizar status do usuário");
    },
  });

  const handleBlockClick = (userId: string) => {
    setBlockingUserId(userId);
    setShowBlockDialog(true);
  };

  const handleConfirmBlock = () => {
    if (blockingUserId) {
      blockMutation.mutate(blockingUserId);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  return (
    <AdminLayout>
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/admin/dashboard")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Gerenciar Usuários
            </h1>
            <p className="text-muted-foreground">
              Visualize e gerencie todos os usuários do sistema
            </p>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="grid gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Buscar por nome ou email..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select
                  value={userType}
                  onValueChange={(value) => {
                    setUserType(value as "client" | "driver" | "all");
                    setPage(1);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tipo de usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="client">Clientes</SelectItem>
                    <SelectItem value="driver">Entregadores</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={isBlocked === "all" ? "all" : isBlocked.toString()}
                  onValueChange={(value) => {
                    setIsBlocked(value === "all" ? "all" : value === "true");
                    setPage(1);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="false">Ativos</SelectItem>
                    <SelectItem value="true">Bloqueados</SelectItem>
                  </SelectContent>
                </Select>
              </form>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  Usuários ({data?.total || 0})
                </CardTitle>
                <Select
                  value={perPage.toString()}
                  onValueChange={(value) => {
                    setPerPage(Number(value));
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 por página</SelectItem>
                    <SelectItem value="15">15 por página</SelectItem>
                    <SelectItem value="25">25 por página</SelectItem>
                    <SelectItem value="50">50 por página</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando usuários...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <UserX className="w-12 h-12 text-destructive mx-auto mb-4" />
                  <p className="text-destructive font-medium mb-2 text-lg">Erro ao carregar usuários</p>
                  <div className="max-w-md mx-auto mb-4">
                    <p className="text-muted-foreground text-sm mb-2">
                      {error instanceof Error ? error.message : "Erro desconhecido"}
                    </p>
                    {error instanceof Error && (error.message.includes("500") || error.message.includes("toISOString")) && (
                      <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3 mt-3 text-left">
                        <p className="text-xs text-destructive font-medium mb-2">
                          ⚠️ Erro do Backend (500)
                        </p>
                        {error.message.includes("toISOString") ? (
                          <>
                            <p className="text-xs text-destructive mb-2 font-mono bg-background/50 p-2 rounded">
                              {error.message.split('\n')[0]}
                            </p>
                            <p className="text-xs text-muted-foreground mb-2">
                              <strong>Problema identificado:</strong> O arquivo <code className="bg-background px-1 rounded">UserResource.php</code> está tentando formatar uma data que é <code className="bg-background px-1 rounded">null</code>.
                            </p>
                            <p className="text-xs text-muted-foreground mb-2">
                              <strong>Solução:</strong> No arquivo <code className="bg-background px-1 rounded">app/Http/Resources/UserResource.php</code>, linha 29, adicione uma verificação antes de chamar <code className="bg-background px-1 rounded">toISOString()</code>:
                            </p>
                            <pre className="text-xs bg-background/50 p-2 rounded overflow-x-auto">
{`// Antes:
'created_at' => $this->created_at->toISOString(),

// Depois:
'created_at' => $this->created_at?->toISOString() ?? null,`}
                            </pre>
                          </>
                        ) : (
                          <>
                            <p className="text-xs text-muted-foreground mb-2">
                              O problema está no servidor Laravel. Verifique:
                            </p>
                            <ul className="text-xs text-muted-foreground mt-2 list-disc list-inside space-y-1">
                              <li>Logs do Laravel: <code className="bg-background px-1 rounded">storage/logs/laravel.log</code></li>
                              <li>Se a rota <code className="bg-background px-1 rounded">/api/admin/users</code> está registrada</li>
                              <li>Se o Controller AdminController existe e tem o método listUsers()</li>
                              <li>Se as migrations foram executadas (campos is_admin e is_blocked)</li>
                            </ul>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-users"] })}
                  >
                    Tentar novamente
                  </Button>
                </div>
              ) : !data?.users || data.users.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Nenhum usuário encontrado</p>
                </div>
              ) : (
                <>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Telefone</TableHead>
                          <TableHead>Província</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.users.map((user: User) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.phone}</TableCell>
                            <TableCell>{user.province}</TableCell>
                            <TableCell>
                              <Badge variant={user.userType === "driver" ? "default" : "secondary"}>
                                {user.userType === "driver" ? "Entregador" : "Cliente"}
                              </Badge>
                            </TableCell>
                            <TableCell>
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
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => navigate(`/admin/users/${user.id}`)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleBlockClick(user.id)}
                                  disabled={blockMutation.isPending}
                                >
                                  {user.isBlocked ? (
                                    <UserCheck className="w-4 h-4 text-green-500" />
                                  ) : (
                                    <UserX className="w-4 h-4 text-red-500" />
                                  )}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {data.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4">
                      <p className="text-sm text-muted-foreground">
                        Página {data.page} de {data.totalPages}
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page === 1}
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Anterior
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                          disabled={page === data.totalPages}
                        >
                          Próxima
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
      
      {/* Block/Unblock Dialog */}
      <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar ação</AlertDialogTitle>
            <AlertDialogDescription>
              {data?.users.find((u: User) => u.id === blockingUserId)?.isBlocked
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
    </AdminLayout>
  );
}
