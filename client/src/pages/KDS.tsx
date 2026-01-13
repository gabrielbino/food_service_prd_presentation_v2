import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Clock, ChefHat, Check, X, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface OrderWithItems {
  id: string;
  orderNumber: number;
  customerName: string | null;
  type: string;
  status: string;
  totalPrice: string;
  notes: string | null;
  createdAt: Date;
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    modifiers: string | null;
    status: string;
  }>;
}

function OrderCard({ order, onUpdateStatus }: { order: OrderWithItems; onUpdateStatus: (id: string, status: string) => void }) {
  const [elapsedTime, setElapsedTime] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const created = new Date(order.createdAt).getTime();
      const elapsed = Math.floor((now - created) / 1000); // seconds
      setElapsedTime(elapsed);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [order.createdAt]);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const getTimeColor = () => {
    if (elapsedTime < 300) return "text-green-600"; // < 5 min
    if (elapsedTime < 600) return "text-yellow-600"; // < 10 min
    return "text-red-600"; // > 10 min
  };
  
  const getStatusBadge = () => {
    switch (order.status) {
      case "pending":
        return <Badge variant="secondary">Pendente</Badge>;
      case "preparing":
        return <Badge className="bg-yellow-500">Em Preparo</Badge>;
      case "ready":
        return <Badge className="bg-green-500">Pronto</Badge>;
      default:
        return <Badge>{order.status}</Badge>;
    }
  };
  
  const getTypeLabel = () => {
    switch (order.type) {
      case "dine_in":
        return "Comer no Local";
      case "takeout":
        return "Para Viagem";
      case "delivery":
        return "Delivery";
      default:
        return order.type;
    }
  };
  
  const parseModifiers = (modifiersJson: string | null) => {
    if (!modifiersJson) return [];
    try {
      return JSON.parse(modifiersJson);
    } catch {
      return [];
    }
  };

  return (
    <Card className={`${order.status === 'ready' ? 'border-green-500 border-2' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Pedido #{order.orderNumber}
            </CardTitle>
            {order.customerName && (
              <p className="text-sm text-gray-600 mt-1">{order.customerName}</p>
            )}
          </div>
          <div className="text-right">
            {getStatusBadge()}
            <p className="text-xs text-gray-500 mt-1">{getTypeLabel()}</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Timer */}
        <div className={`flex items-center gap-2 text-3xl font-bold ${getTimeColor()}`}>
          <Clock className="w-8 h-8" />
          <span>{formatTime(elapsedTime)}</span>
        </div>
        
        <Separator />
        
        {/* Items */}
        <div className="space-y-3">
          {order.items.map((item) => {
            const modifiers = parseModifiers(item.modifiers);
            return (
              <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-blue-600">{item.quantity}x</span>
                      <span className="text-lg font-semibold">{item.productName}</span>
                    </div>
                    
                    {modifiers.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {modifiers.map((mod: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            <AlertCircle className="w-4 h-4 text-orange-500" />
                            <span className="font-medium text-orange-700">
                              {mod.type === 'remove' && 'Sem '}
                              {mod.type === 'add' && 'Adicionar '}
                              {mod.type === 'replace' && 'Substituir por '}
                              {mod.description}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <Badge variant={item.status === 'ready' ? 'default' : 'secondary'}>
                    {item.status === 'pending' && 'Pendente'}
                    {item.status === 'preparing' && 'Preparando'}
                    {item.status === 'ready' && 'Pronto'}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
        
        {order.notes && (
          <>
            <Separator />
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm font-medium text-yellow-800">
                <AlertCircle className="w-4 h-4 inline mr-1" />
                Observações: {order.notes}
              </p>
            </div>
          </>
        )}
        
        <Separator />
        
        {/* Actions */}
        <div className="flex gap-2">
          {order.status === 'pending' && (
            <Button
              className="flex-1 bg-yellow-500 hover:bg-yellow-600"
              onClick={() => onUpdateStatus(order.id, 'preparing')}
            >
              <ChefHat className="w-4 h-4 mr-2" />
              Iniciar Preparo
            </Button>
          )}
          
          {order.status === 'preparing' && (
            <Button
              className="flex-1 bg-green-500 hover:bg-green-600"
              onClick={() => onUpdateStatus(order.id, 'ready')}
            >
              <Check className="w-4 h-4 mr-2" />
              Marcar como Pronto
            </Button>
          )}
          
          {order.status === 'ready' && (
            <Button
              className="flex-1"
              onClick={() => onUpdateStatus(order.id, 'completed')}
            >
              <Check className="w-4 h-4 mr-2" />
              Finalizar Pedido
            </Button>
          )}
          
          <Button
            variant="destructive"
            onClick={() => onUpdateStatus(order.id, 'cancelled')}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function KDS() {
  const utils = trpc.useUtils();
  const { data: pendingOrders } = trpc.orders.getByStatus.useQuery({ status: 'pending' });
  const { data: preparingOrders } = trpc.orders.getByStatus.useQuery({ status: 'preparing' });
  const { data: readyOrders } = trpc.orders.getByStatus.useQuery({ status: 'ready' });
  
  const updateStatusMutation = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.orders.getByStatus.invalidate();
      toast.success("Status atualizado");
    },
    onError: () => {
      toast.error("Erro ao atualizar status");
    },
  });

  const handleUpdateStatus = (id: string, status: string) => {
    updateStatusMutation.mutate({ id, status: status as any });
  };

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      utils.orders.getByStatus.invalidate();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [utils]);

  const allOrders = [
    ...(pendingOrders || []),
    ...(preparingOrders || []),
    ...(readyOrders || []),
  ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
              <ChefHat className="w-10 h-10" />
              Kitchen Display System
            </h1>
            <p className="text-gray-300 mt-1">Pedidos em tempo real</p>
          </div>
          
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-400">{pendingOrders?.length || 0}</p>
              <p className="text-sm text-gray-300">Pendentes</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-400">{preparingOrders?.length || 0}</p>
              <p className="text-sm text-gray-300">Em Preparo</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-400">{readyOrders?.length || 0}</p>
              <p className="text-sm text-gray-300">Prontos</p>
            </div>
          </div>
        </div>

        {allOrders.length === 0 ? (
          <div className="text-center py-20">
            <ChefHat className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <p className="text-2xl text-gray-400">Nenhum pedido no momento</p>
            <p className="text-gray-500 mt-2">Os pedidos aparecerão aqui automaticamente</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order as any}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
