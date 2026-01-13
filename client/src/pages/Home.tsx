import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ChefHat, Smartphone, Cloud, Zap, Lock, TrendingUp, Users, FileText, ArrowRight, Download } from "lucide-react";

const kdsData = [
  { time: "09:00", orders: 12, prepared: 10 },
  { time: "10:00", orders: 18, prepared: 16 },
  { time: "11:00", orders: 28, prepared: 24 },
  { time: "12:00", orders: 35, prepared: 32 },
  { time: "13:00", orders: 32, prepared: 30 },
  { time: "14:00", orders: 22, prepared: 20 },
];

const productData = [
  { name: "X-Burger", sales: 145, category: "A" },
  { name: "Combo Frango", sales: 98, category: "A" },
  { name: "Refrigerante", sales: 156, category: "A" },
  { name: "Batata Frita", sales: 87, category: "B" },
  { name: "Salada", sales: 32, category: "C" },
];

const revenueData = [
  { day: "Seg", revenue: 2400 },
  { day: "Ter", revenue: 2210 },
  { day: "Qua", revenue: 2290 },
  { day: "Qui", revenue: 2000 },
  { day: "Sex", revenue: 2181 },
  { day: "Sab", revenue: 2500 },
  { day: "Dom", revenue: 2100 },
];

const abcData = [
  { name: "Categoria A (80%)", value: 80, fill: "#3b82f6" },
  { name: "Categoria B (15%)", value: 15, fill: "#60a5fa" },
  { name: "Categoria C (5%)", value: 5, fill: "#93c5fd" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Merriweather, serif" }}>
              Food Service POS
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-gray-900 transition">Funcionalidades</a>
            <a href="#architecture" className="text-gray-600 hover:text-gray-900 transition">Arquitetura</a>
            <a href="#dashboard" className="text-gray-600 hover:text-gray-900 transition">Dashboard</a>
            <a href="#integrations" className="text-gray-600 hover:text-gray-900 transition">Integrações</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 -z-10" />
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: "Merriweather, serif" }}>
                Gestão de Pedidos para Food Trucks e Restaurantes
              </h2>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Uma solução moderna e robusta que substitui sistemas legados, oferecendo uma plataforma integrada com arquitetura Offline-First, KDS em tempo real e conformidade fiscal brasileira.
              </p>
              <div className="flex gap-4">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg">
                  Ver Documentação <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button variant="outline" className="px-8 py-6 text-lg">
                  <Download className="mr-2 w-5 h-5" /> Download PRD
                </Button>
              </div>
            </div>
            <div className="relative">
              <img src="/images/hero_system.png" alt="Sistema POS" className="w-full rounded-xl shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4" style={{ fontFamily: "Merriweather, serif" }}>
              Funcionalidades Principais
            </h2>
            <p className="text-xl text-gray-600">Tudo que você precisa para gerenciar seu negócio de Food Service</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Smartphone,
                title: "PDV Inteligente",
                description: "Interface ágil e intuitiva para lançamento de pedidos com modificadores de item e múltiplos métodos de pagamento.",
              },
              {
                icon: ChefHat,
                title: "KDS em Tempo Real",
                description: "Kitchen Display System que substitui impressoras, com cronômetro de preparo e organização visual de pedidos.",
              },
              {
                icon: Cloud,
                title: "Offline-First",
                description: "Funciona perfeitamente sem internet. Sincroniza automaticamente quando a conexão volta.",
              },
              {
                icon: Lock,
                title: "Gestão de Papéis",
                description: "RBAC completo com permissões para Admin, Operador e Garçom. Segurança e controle total.",
              },
              {
                icon: TrendingUp,
                title: "Dashboards & KPIs",
                description: "Relatórios gerenciais com Ticket Médio, Curva ABC, Horários de Pico e Comparativo de Vendas.",
              },
              {
                icon: FileText,
                title: "Conformidade Fiscal",
                description: "Integração com NFC-e e SAT. Emissão automática de notas fiscais com suporte a contingência.",
              },
            ].map((feature, idx) => (
              <Card key={idx} className="border-0 shadow-sm hover:shadow-md transition">
                <CardHeader>
                  <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center" style={{ fontFamily: "Merriweather, serif" }}>
            Arquitetura do Sistema
          </h2>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Offline-First Architecture</h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                A arquitetura é baseada em um modelo de microsserviços com clientes Offline-First que garantem a continuidade dos negócios mesmo com conectividade intermitente.
              </p>
              <ul className="space-y-3">
                {[
                  "Banco de dados local com PouchDB/IndexedDB",
                  "Sincronização bidirecional automática",
                  "UUIDs para resolução de conflitos",
                  "Delta updates para operações",
                  "Retry exponencial para sincronização",
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <img src="/images/offline_first.png" alt="Offline-First Architecture" className="w-full rounded-xl shadow-lg" />
            </div>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Diagrama de Arquitetura</CardTitle>
              <CardDescription>Visão geral dos componentes e fluxos do sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <img src="/images/architecture.png" alt="System Architecture Diagram" className="w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Dashboard Section */}
      <section id="dashboard" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center" style={{ fontFamily: "Merriweather, serif" }}>
            Dashboards e KPIs
          </h2>

          <Tabs defaultValue="kds" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="kds">KDS Performance</TabsTrigger>
              <TabsTrigger value="revenue">Receita</TabsTrigger>
              <TabsTrigger value="products">Curva ABC</TabsTrigger>
            </TabsList>

            <TabsContent value="kds">
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Performance do Kitchen Display System</CardTitle>
                  <CardDescription>Pedidos recebidos vs. Pedidos preparados por hora</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={kdsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} name="Pedidos Recebidos" />
                      <Line type="monotone" dataKey="prepared" stroke="#10b981" strokeWidth={2} name="Pedidos Preparados" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="revenue">
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Comparativo de Receita</CardTitle>
                  <CardDescription>Faturamento por dia da semana</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="products">
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Curva ABC de Produtos</CardTitle>
                  <CardDescription>Classificação de produtos por volume de vendas</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={abcData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {abcData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Integrations Section */}
      <section id="integrations" className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center" style={{ fontFamily: "Merriweather, serif" }}>
            Integrações Externas
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  Integração Fiscal (NFC-e/SAT)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  Integração nativa com APIs de emissão de Nota Fiscal de Consumidor Eletrônica e SAT.
                </p>
                <img src="/images/fiscal_integration.png" alt="Fiscal Integration" className="w-full rounded-lg" />
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Recursos:</strong> Emissão automática, modo de contingência offline, armazenamento de XMLs, envio para email.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-6 h-6 text-green-600" />
                  Integração WhatsApp
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  Notificações automáticas de pedidos e status via WhatsApp Business API.
                </p>
                <img src="/images/whatsapp_integration.png" alt="WhatsApp Integration" className="w-full rounded-lg" />
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Recursos:</strong> Resumo do pedido, notificação de pronto, rastreamento em tempo real, opt-in do cliente.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center" style={{ fontFamily: "Merriweather, serif" }}>
            Stack Tecnológico
          </h2>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { category: "Frontend", tech: ["React 19", "PouchDB", "TailwindCSS", "TypeScript"] },
              { category: "Backend", tech: ["Node.js", "Express.js", "TypeScript", "Microsserviços"] },
              { category: "Banco de Dados", tech: ["PostgreSQL", "CouchDB", "IndexedDB"] },
              { category: "Infraestrutura", tech: ["Docker", "Kubernetes", "AWS/GCP/Azure"] },
            ].map((stack, idx) => (
              <Card key={idx} className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">{stack.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {stack.tech.map((item, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-800">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6" style={{ fontFamily: "Merriweather, serif" }}>
            Pronto para Transformar seu Negócio?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Acesse a documentação completa, diagramas técnicos e especificações de integração.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-6 text-lg font-semibold">
              <Download className="mr-2 w-5 h-5" /> Download PRD Completo
            </Button>
            <Button variant="outline" className="border-white text-white hover:bg-white/10 px-8 py-6 text-lg font-semibold">
              Ver Arquitetura Detalhada
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-semibold mb-4">Sobre</h3>
              <p className="text-sm">Especificação técnica completa para um sistema de gestão de pedidos moderno e robusto.</p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Documentação</h3>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition">PRD</a></li>
                <li><a href="#" className="hover:text-white transition">Arquitetura</a></li>
                <li><a href="#" className="hover:text-white transition">Integrações</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Recursos</h3>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition">Diagramas</a></li>
                <li><a href="#" className="hover:text-white transition">Especificações</a></li>
                <li><a href="#" className="hover:text-white transition">Guias</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Contato</h3>
              <p className="text-sm">Desenvolvido por Manus AI</p>
              <p className="text-sm">2026</p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2026 Food Service POS System. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
