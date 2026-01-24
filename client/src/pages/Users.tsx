import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Users as UsersIcon, Shield, User } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Users() {
  const utils = trpc.useUtils();
  const { data: users, isLoading } = trpc.users.list.useQuery();
  const { data: currentUser } = trpc.auth.me.useQuery();

  const updateRoleMutation = trpc.users.updateRole.useMutation({
    onSuccess: () => {
      toast.success("Papel do usuário atualizado com sucesso!");
      utils.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar papel: ${error.message}`);
    },
  });

  const handleRoleChange = (userId: number, role: "admin" | "user") => {
    if (userId === currentUser?.id) {
      toast.error("Você não pode alterar seu próprio papel!");
      return;
    }

    updateRoleMutation.mutate({ userId, role });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Carregando usuários...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestão de Usuários</h1>
              <p className="text-sm text-gray-600">Controle de papéis e permissões</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-blue-600" />
              <CardTitle>Usuários do Sistema</CardTitle>
            </div>
            <CardDescription>
              {users?.length || 0} usuário(s) cadastrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users?.map((user) => {
                const isCurrentUser = user.id === currentUser?.id;
                const isAdmin = user.role === "admin";

                return (
                  <div
                    key={user.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      isCurrentUser ? "border-blue-200 bg-blue-50" : "border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          isAdmin ? "bg-purple-100" : "bg-gray-100"
                        }`}
                      >
                        {isAdmin ? (
                          <Shield className="w-6 h-6 text-purple-600" />
                        ) : (
                          <User className="w-6 h-6 text-gray-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-900">
                            {user.name || "Usuário sem nome"}
                          </h4>
                          {isCurrentUser && (
                            <Badge variant="outline" className="text-xs">
                              Você
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{user.email || "Email não informado"}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Login: {user.loginMethod || "N/A"} | Último acesso:{" "}
                          {new Date(user.lastSignedIn).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <Select
                        value={user.role}
                        onValueChange={(value) => handleRoleChange(user.id, value as "admin" | "user")}
                        disabled={isCurrentUser || updateRoleMutation.isPending}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Selecione o papel" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">
                            <div className="flex items-center gap-2">
                              <Shield className="w-4 h-4 text-purple-600" />
                              <span>Admin</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="user">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-600" />
                              <span>Operador</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>

                      {isAdmin ? (
                        <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">
                          Administrador
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Operador</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {(!users || users.length === 0) && (
              <div className="text-center py-12">
                <UsersIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum usuário cadastrado</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Role Descriptions */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                <CardTitle>Administrador</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✅ Acesso total ao sistema</li>
                <li>✅ Visualizar Dashboard e Relatórios</li>
                <li>✅ Gerenciar estoque e ingredientes</li>
                <li>✅ Alterar preços e produtos</li>
                <li>✅ Excluir pedidos e histórico</li>
                <li>✅ Gerenciar usuários e permissões</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-600" />
                <CardTitle>Operador</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✅ Lançar pedidos no PDV</li>
                <li>✅ Visualizar KDS (Cozinha)</li>
                <li>✅ Atualizar status de pedidos</li>
                <li>✅ Visualizar lista de produtos</li>
                <li>❌ Sem acesso a relatórios</li>
                <li>❌ Sem permissão para alterações</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
