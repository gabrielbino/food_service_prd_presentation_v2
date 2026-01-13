import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Minus, Trash2, ShoppingCart, Check, X } from "lucide-react";
import { toast } from "sonner";

interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  modifiers?: Array<{ type: string; description: string; priceAdjustment: number }>;
}

interface ModifierDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (modifiers: Array<{ type: string; description: string; priceAdjustment: number }>) => void;
}

function ModifierDialog({ isOpen, onClose, onSave }: ModifierDialogProps) {
  const [modifiers, setModifiers] = useState<Array<{ type: string; description: string; priceAdjustment: number }>>([]);
  const [currentType, setCurrentType] = useState("");
  const [currentDescription, setCurrentDescription] = useState("");
  const [currentPrice, setCurrentPrice] = useState("0");

  const addModifier = () => {
    if (!currentType || !currentDescription) {
      toast.error("Preencha o tipo e descrição do modificador");
      return;
    }
    
    setModifiers([...modifiers, {
      type: currentType,
      description: currentDescription,
      priceAdjustment: parseFloat(currentPrice) || 0,
    }]);
    
    setCurrentType("");
    setCurrentDescription("");
    setCurrentPrice("0");
  };

  const removeModifier = (index: number) => {
    setModifiers(modifiers.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave(modifiers);
    setModifiers([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Modificadores do Item</DialogTitle>
          <DialogDescription>Adicione personalizações ao pedido (ex: sem cebola, adicional de bacon)</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Tipo</Label>
              <Select value={currentType} onValueChange={setCurrentType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="remove">Remover</SelectItem>
                  <SelectItem value="add">Adicionar</SelectItem>
                  <SelectItem value="replace">Substituir</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Descrição</Label>
              <Input
                value={currentDescription}
                onChange={(e) => setCurrentDescription(e.target.value)}
                placeholder="Ex: sem cebola"
              />
            </div>
            
            <div>
              <Label>Ajuste Preço (R$)</Label>
              <Input
                type="number"
                step="0.01"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
          
          <Button onClick={addModifier} variant="outline" className="w-full">
            <Plus className="w-4 h-4 mr-2" /> Adicionar Modificador
          </Button>
          
          {modifiers.length > 0 && (
            <div className="space-y-2">
              <Label>Modificadores Adicionados:</Label>
              {modifiers.map((mod, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex-1">
                    <Badge variant="outline" className="mr-2">{mod.type}</Badge>
                    <span className="text-sm">{mod.description}</span>
                    {mod.priceAdjustment !== 0 && (
                      <span className="text-sm text-gray-600 ml-2">
                        ({mod.priceAdjustment > 0 ? '+' : ''}{mod.priceAdjustment.toFixed(2)})
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeModifier(idx)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar Modificadores</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function PDV() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<"dine_in" | "takeout" | "delivery">("dine_in");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [modifierDialogOpen, setModifierDialogOpen] = useState(false);
  const [currentModifierItem, setCurrentModifierItem] = useState<number | null>(null);

  const { data: products, isLoading } = trpc.products.list.useQuery();
  const createOrderMutation = trpc.orders.create.useMutation();

  const categories = ["Todos", ...Array.from(new Set(products?.map(p => p.category) || []))];
  
  const filteredProducts = selectedCategory === "Todos"
    ? products
    : products?.filter(p => p.category === selectedCategory);

  const addToCart = (product: any) => {
    const existingIndex = cart.findIndex(item => item.productId === product.id);
    
    if (existingIndex >= 0) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += 1;
      newCart[existingIndex].subtotal = (
        parseFloat(newCart[existingIndex].unitPrice) * newCart[existingIndex].quantity
      ).toFixed(2);
      setCart(newCart);
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        subtotal: product.price,
      }]);
    }
    
    toast.success(`${product.name} adicionado ao carrinho`);
  };

  const updateQuantity = (index: number, delta: number) => {
    const newCart = [...cart];
    newCart[index].quantity += delta;
    
    if (newCart[index].quantity <= 0) {
      newCart.splice(index, 1);
    } else {
      newCart[index].subtotal = (
        parseFloat(newCart[index].unitPrice) * newCart[index].quantity
      ).toFixed(2);
    }
    
    setCart(newCart);
  };

  const openModifierDialog = (index: number) => {
    setCurrentModifierItem(index);
    setModifierDialogOpen(true);
  };

  const saveModifiers = (modifiers: Array<{ type: string; description: string; priceAdjustment: number }>) => {
    if (currentModifierItem === null) return;
    
    const newCart = [...cart];
    newCart[currentModifierItem].modifiers = modifiers;
    
    // Recalculate subtotal with modifiers
    const basePrice = parseFloat(newCart[currentModifierItem].unitPrice);
    const modifierTotal = modifiers.reduce((sum, mod) => sum + mod.priceAdjustment, 0);
    const finalPrice = (basePrice + modifierTotal) * newCart[currentModifierItem].quantity;
    newCart[currentModifierItem].subtotal = finalPrice.toFixed(2);
    
    setCart(newCart);
    toast.success("Modificadores salvos");
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + parseFloat(item.subtotal), 0).toFixed(2);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Carrinho vazio");
      return;
    }

    try {
      await createOrderMutation.mutateAsync({
        customerName: customerName || undefined,
        customerPhone: customerPhone || undefined,
        type: orderType,
        totalPrice: calculateTotal(),
        paymentMethod,
        paymentStatus: "pending",
        notes: notes || undefined,
        items: cart.map(item => ({
          ...item,
          modifiers: item.modifiers ? JSON.stringify(item.modifiers) : undefined,
        })),
      });

      toast.success("Pedido criado com sucesso!");
      
      // Clear cart and form
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setNotes("");
      setOrderType("dine_in");
      setPaymentMethod("cash");
    } catch (error) {
      toast.error("Erro ao criar pedido");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">PDV - Ponto de Venda</h1>
          <p className="text-gray-600">Lançamento de pedidos</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Products Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  onClick={() => setSelectedCategory(cat)}
                  className="whitespace-nowrap"
                >
                  {cat}
                </Button>
              ))}
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="text-center py-12">Carregando produtos...</div>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts?.map(product => (
                  <Card
                    key={product.id}
                    className="cursor-pointer hover:shadow-md transition"
                    onClick={() => addToCart(product)}
                  >
                    <CardContent className="p-4">
                      <div className="aspect-square bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg mb-3 flex items-center justify-center">
                        <ShoppingCart className="w-12 h-12 text-blue-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">{product.name}</h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{product.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xl font-bold text-blue-600">
                          R$ {parseFloat(product.price).toFixed(2)}
                        </span>
                        <Badge variant={product.available === 1 ? "default" : "secondary"}>
                          {product.available === 1 ? "Disponível" : "Indisponível"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Cart Section */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Carrinho ({cart.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cart.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Carrinho vazio</p>
                ) : (
                  <>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {cart.map((item, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="font-medium text-sm">{item.productName}</p>
                              {item.modifiers && item.modifiers.length > 0 && (
                                <div className="mt-1 space-y-1">
                                  {item.modifiers.map((mod, idx) => (
                                    <p key={idx} className="text-xs text-gray-600">
                                      • {mod.description}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFromCart(index)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(index, -1)}
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-8 text-center font-medium">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(index, 1)}
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-sm font-bold">R$ {parseFloat(item.subtotal).toFixed(2)}</p>
                              <Button
                                variant="link"
                                size="sm"
                                className="h-auto p-0 text-xs"
                                onClick={() => openModifierDialog(index)}
                              >
                                Modificadores
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <div>
                        <Label>Nome do Cliente</Label>
                        <Input
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Opcional"
                        />
                      </div>

                      <div>
                        <Label>Telefone</Label>
                        <Input
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="Opcional"
                        />
                      </div>

                      <div>
                        <Label>Tipo de Pedido</Label>
                        <Select value={orderType} onValueChange={(v: any) => setOrderType(v)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="dine_in">Comer no Local</SelectItem>
                            <SelectItem value="takeout">Para Viagem</SelectItem>
                            <SelectItem value="delivery">Delivery</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Forma de Pagamento</Label>
                        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Dinheiro</SelectItem>
                            <SelectItem value="credit">Cartão de Crédito</SelectItem>
                            <SelectItem value="debit">Cartão de Débito</SelectItem>
                            <SelectItem value="pix">PIX</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Observações</Label>
                        <Textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Observações adicionais..."
                          rows={2}
                        />
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-blue-600">R$ {calculateTotal()}</span>
                    </div>

                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleCheckout}
                      disabled={createOrderMutation.isPending}
                    >
                      {createOrderMutation.isPending ? (
                        "Processando..."
                      ) : (
                        <>
                          <Check className="w-5 h-5 mr-2" />
                          Finalizar Pedido
                        </>
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ModifierDialog
        isOpen={modifierDialogOpen}
        onClose={() => {
          setModifierDialogOpen(false);
          setCurrentModifierItem(null);
        }}
        onSave={saveModifiers}
      />
    </div>
  );
}
