import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertTriangle, Package, Plus, ArrowLeft, TrendingDown,
  History, RefreshCw 
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Stock() {
  const [addStockDialogOpen, setAddStockDialogOpen] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState<string | null>(null);
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

  const utils = trpc.useUtils();
  const { data: ingredients, isLoading: ingredientsLoading } = trpc.ingredients.list.useQuery();
  const { data: lowStock } = trpc.stock.getLowStock.useQuery();
  const { data: consumptionReport } = trpc.stock.getConsumptionReport.useQuery({});
  const { data: movements } = trpc.stock.getConsumptionReport.useQuery({});

  const addStockMutation = trpc.stock.addStock.useMutation({
    onSuccess: () => {
      toast.success("Estoque adicionado com sucesso!");
      utils.ingredients.list.invalidate();
      utils.stock.getLowStock.invalidate();
      setAddStockDialogOpen(false);
      setQuantity("");
      setNotes("");
      setSelectedIngredient(null);
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar estoque: ${error.message}`);
    },
  });

  const handleAddStock = () => {
    if (!selectedIngredient || !quantity) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    addStockMutation.mutate({
      ingredientId: selectedIngredient,
      quantity,
      notes,
    });
  };

  if (ingredientsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Carregando estoque...</p>
        </div>
      </div>
    );
  }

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
                <h1 className="text-2xl font-bold text-gray-900">Gestão de Estoque</h1>
                <p className="text-sm text-gray-600">Controle de ingredientes e movimentações</p>
              </div>
            </div>
            <Dialog open={addStockDialogOpen} onOpenChange={setAddStockDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Estoque
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adicionar Estoque</DialogTitle>
                  <DialogDescription>
                    Registre a entrada de ingredientes no estoque
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="ingredient">Ingrediente</Label>
                    <select
                      id="ingredient"
                      className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                      value={selectedIngredient || ""}
                      onChange={(e) => setSelectedIngredient(e.target.value)}
                    >
                      <option value="">Selecione um ingrediente</option>
                      {ingredients?.map((ing) => (
                        <option key={ing.id} value={ing.id}>
                          {ing.name} ({ing.unit})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="quantity">Quantidade</Label>
                    <Input
                      id="quantity"
                      type="number"
                      step="0.01"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="Ex: 10.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="notes">Observações (opcional)</Label>
                    <Input
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Compra do fornecedor X"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddStockDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddStock} disabled={addStockMutation.isPending}>
                    {addStockMutation.isPending ? "Salvando..." : "Adicionar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Low Stock Alert */}
        {lowStock && lowStock.length > 0 && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <CardTitle className="text-orange-900">Alertas de Estoque Baixo</CardTitle>
              </div>
              <CardDescription className="text-orange-700">
                {lowStock.length} ingrediente(s) abaixo do estoque mínimo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lowStock.map((ing) => (
                  <div key={ing.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{ing.name}</p>
                      <p className="text-sm text-gray-600">
                        Estoque atual: {parseFloat(ing.stockQuantity || "0").toFixed(2)} {ing.unit}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-orange-600 font-semibold">
                        Mínimo: {parseFloat(ing.minStockAlert || "0").toFixed(2)} {ing.unit}
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => {
                          setSelectedIngredient(ing.id);
                          setAddStockDialogOpen(true);
                        }}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Repor
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="inventory" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="inventory">
              <Package className="w-4 h-4 mr-2" />
              Inventário
            </TabsTrigger>
            <TabsTrigger value="consumption">
              <TrendingDown className="w-4 h-4 mr-2" />
              Consumo
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inventory">
            <Card>
              <CardHeader>
                <CardTitle>Inventário de Ingredientes</CardTitle>
                <CardDescription>
                  Lista completa de ingredientes e quantidades em estoque
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {ingredients?.map((ing) => {
                    const stock = parseFloat(ing.stockQuantity || "0");
                    const minAlert = parseFloat(ing.minStockAlert || "0");
                    const isLow = stock <= minAlert && minAlert > 0;

                    return (
                      <div
                        key={ing.id}
                        className={`flex items-center justify-between p-4 rounded-lg border ${
                          isLow ? "border-orange-200 bg-orange-50" : "border-gray-200 bg-white"
                        }`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900">{ing.name}</h4>
                            {isLow && (
                              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full font-medium">
                                Estoque Baixo
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            Unidade: {ing.unit} | Mínimo: {minAlert.toFixed(2)} {ing.unit}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            {stock.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">{ing.unit}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="consumption">
            <Card>
              <CardHeader>
                <CardTitle>Relatório de Consumo</CardTitle>
                <CardDescription>
                  Ingredientes mais consumidos baseado em vendas
                </CardDescription>
              </CardHeader>
              <CardContent>
                {consumptionReport && consumptionReport.length > 0 ? (
                  <div className="space-y-3">
                    {consumptionReport.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{item.ingredientName}</h4>
                          <p className="text-sm text-gray-600">
                            {item.movementCount} movimentações
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-red-600">
                            -{item.totalConsumed.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">{item.unit}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <TrendingDown className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">Nenhum consumo registrado ainda</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
