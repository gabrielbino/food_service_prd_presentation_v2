import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChefHat, ShoppingCart, BarChart3, ArrowRight, Package, Users } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Home() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
              <ChefHat className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Sistema de Gestão de Pedidos
          </h1>
          <p className="text-xl text-gray-600">
            Food Trucks e Pequenos Restaurantes
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Link href="/pdv">
            <Card className="cursor-pointer hover:shadow-lg transition-all hover:scale-105">
              <CardHeader>
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <ShoppingCart className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle>PDV</CardTitle>
                <CardDescription>Ponto de Venda</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Interface ágil para lançamento de pedidos com modificadores de item
                </p>
                <Button className="w-full">
                  Acessar PDV <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/kds">
            <Card className="cursor-pointer hover:shadow-lg transition-all hover:scale-105">
              <CardHeader>
                <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <ChefHat className="w-8 h-8 text-orange-600" />
                </div>
                <CardTitle>KDS</CardTitle>
                <CardDescription>Kitchen Display System</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Visualização de pedidos em tempo real com cronômetro de preparo
                </p>
                <Button className="w-full bg-orange-600 hover:bg-orange-700">
                  Acessar KDS <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </Link>

          {isAdmin && (
            <Link href="/dashboard">
              <Card className="cursor-pointer hover:shadow-lg transition-all hover:scale-105">
                <CardHeader>
                  <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <BarChart3 className="w-8 h-8 text-green-600" />
                  </div>
                  <CardTitle>Dashboard</CardTitle>
                  <CardDescription>Relatórios e KPIs</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Análise de vendas, ticket médio e curva ABC
                  </p>
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    Acessar Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          )}

          {isAdmin && (
            <Link href="/stock">
            <Card className="cursor-pointer hover:shadow-lg transition-all hover:scale-105">
              <CardHeader>
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Package className="w-8 h-8 text-purple-600" />
                </div>
                <CardTitle>Estoque</CardTitle>
                <CardDescription>Gestão de Ingredientes</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Controle de estoque e alertas de nível mínimo
                </p>
                <Button className="w-full bg-purple-600 hover:bg-purple-700">
                  Gerenciar Estoque <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </Link>
          )}

          {isAdmin && (
            <Link href="/users">
              <Card className="cursor-pointer hover:shadow-lg transition-all hover:scale-105">
                <CardHeader>
                  <div className="w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                    <Users className="w-8 h-8 text-indigo-600" />
                  </div>
                  <CardTitle>Usuários</CardTitle>
                  <CardDescription>Gestão de Permissões</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Controle de papéis e permissões de usuários
                  </p>
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                    Gerenciar Usuários <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          )}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-gray-700">Sistema Online - Sincronização Ativa</span>
          </div>
        </div>
      </div>
    </div>
  );
}
