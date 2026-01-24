import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { 
  DollarSign, ShoppingCart, TrendingUp, Clock, 
  Download, Calendar, ArrowLeft 
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function Dashboard() {
  const [period, setPeriod] = useState<"day" | "week" | "month">("week");
  
  const { data: kpis, isLoading: kpisLoading } = trpc.analytics.getKPIs.useQuery({});
  const { data: salesData, isLoading: salesLoading } = trpc.analytics.getSalesByPeriod.useQuery({ period });
  const { data: abcData, isLoading: abcLoading } = trpc.analytics.getProductABC.useQuery({});
  const { data: peakHours, isLoading: peakLoading } = trpc.analytics.getPeakHours.useQuery({});

  if (kpisLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Receita Total",
      value: `R$ ${kpis?.totalRevenue || "0,00"}`,
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Total de Pedidos",
      value: kpis?.totalOrders || 0,
      icon: ShoppingCart,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Ticket Médio",
      value: `R$ ${kpis?.averageTicket || "0,00"}`,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Pedidos Concluídos",
      value: kpis?.completedOrders || 0,
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard Gerencial</h1>
                <p className="text-sm text-gray-600">Análise de performance e KPIs</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Calendar className="w-4 h-4 mr-2" />
                Filtrar Período
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {kpiCards.map((kpi, idx) => (
            <Card key={idx}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {kpi.title}
                </CardTitle>
                <div className={`w-10 h-10 ${kpi.bgColor} rounded-lg flex items-center justify-center`}>
                  <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{kpi.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <Tabs defaultValue="sales" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sales">Vendas</TabsTrigger>
            <TabsTrigger value="abc">Curva ABC</TabsTrigger>
            <TabsTrigger value="peak">Horários de Pico</TabsTrigger>
          </TabsList>

          <TabsContent value="sales">
            <Card>
              <CardHeader>
                <CardTitle>Vendas por Período</CardTitle>
                <CardDescription>
                  Receita e número de pedidos ao longo do tempo
                </CardDescription>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant={period === "day" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriod("day")}
                  >
                    Dia
                  </Button>
                  <Button
                    variant={period === "week" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriod("week")}
                  >
                    Semana
                  </Button>
                  <Button
                    variant={period === "month" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriod("month")}
                  >
                    Mês
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {salesLoading ? (
                  <div className="h-[300px] flex items-center justify-center">
                    <p className="text-gray-500">Carregando dados...</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        name="Receita (R$)"
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="orders"
                        stroke="#10b981"
                        strokeWidth={2}
                        name="Pedidos"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="abc">
            <Card>
              <CardHeader>
                <CardTitle>Curva ABC de Produtos</CardTitle>
                <CardDescription>
                  Classificação de produtos por receita (A: 80%, B: 15%, C: 5%)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {abcLoading ? (
                  <div className="h-[300px] flex items-center justify-center">
                    <p className="text-gray-500">Carregando dados...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={abcData?.slice(0, 10) || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="productName" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="revenue" fill="#3b82f6" name="Receita (R$)" />
                      </BarChart>
                    </ResponsiveContainer>
                    
                    <div className="mt-6">
                      <h4 className="font-semibold mb-3">Top 10 Produtos</h4>
                      <div className="space-y-2">
                        {abcData?.slice(0, 10).map((product, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                product.category === "A" ? "bg-green-100 text-green-700" :
                                product.category === "B" ? "bg-blue-100 text-blue-700" :
                                "bg-gray-100 text-gray-700"
                              }`}>
                                {product.category}
                              </span>
                              <span className="font-medium">{product.productName}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">R$ {product.revenue.toFixed(2)}</div>
                              <div className="text-xs text-gray-500">{product.quantity} vendidos</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="peak">
            <Card>
              <CardHeader>
                <CardTitle>Horários de Pico</CardTitle>
                <CardDescription>
                  Distribuição de pedidos por hora do dia
                </CardDescription>
              </CardHeader>
              <CardContent>
                {peakLoading ? (
                  <div className="h-[300px] flex items-center justify-center">
                    <p className="text-gray-500">Carregando dados...</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={peakHours || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="orders" fill="#f59e0b" name="Pedidos" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
