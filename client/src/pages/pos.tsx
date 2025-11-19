import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Search, Plus, Minus, ShoppingCart, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import type { ProductWithCategory, InsertSale, InsertSaleItem } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface CartItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  stock: number;
}

export default function POS() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();

  const { data: products } = useQuery<ProductWithCategory[]>({
    queryKey: ["/api/products"],
  });

  const completeSaleMutation = useMutation({
    mutationFn: async (data: { sale: InsertSale; items: InsertSaleItem[] }) => {
      return apiRequest("POST", "/api/sales", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/alerts/low-stock"] });
      queryClient.invalidateQueries({ queryKey: ["/api/alerts/expiration"] });
      toast({ title: "Venta completada exitosamente" });
      setCart([]);
      setSearchTerm("");
    },
    onError: () => {
      toast({ title: "Error al completar la venta", variant: "destructive" });
    },
  });

  const filteredProducts = products?.filter(product => {
    if (!searchTerm) return false;
    return (
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const addToCart = (product: ProductWithCategory) => {
    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        toast({ title: "Stock insuficiente", variant: "destructive" });
        return;
      }
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      if (product.stock === 0) {
        toast({ title: "Producto sin stock", variant: "destructive" });
        return;
      }
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        unitPrice: parseFloat(product.price),
        quantity: 1,
        stock: product.stock,
      }]);
    }
    setSearchTerm("");
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const newQuantity = item.quantity + delta;
        if (newQuantity <= 0) return item;
        if (newQuantity > item.stock) {
          toast({ title: "Stock insuficiente", variant: "destructive" });
          return item;
        }
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const total = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

  const handleCompleteSale = () => {
    if (cart.length === 0) {
      toast({ title: "Agrega productos al carrito", variant: "destructive" });
      return;
    }

    const saleData: InsertSale = {
      total: total.toFixed(2),
    };

    const itemsData: InsertSaleItem[] = cart.map(item => ({
      saleId: "",
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toFixed(2),
      subtotal: (item.unitPrice * item.quantity).toFixed(2),
    }));

    completeSaleMutation.mutate({ sale: saleData, items: itemsData });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Punto de Venta</h1>
        <p className="text-muted-foreground mt-1">Registra ventas y gestiona el carrito de compras</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Buscar Productos</CardTitle>
              <CardDescription>Busca y agrega productos al carrito</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre o código..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-pos"
                />
              </div>

              {searchTerm && filteredProducts && filteredProducts.length > 0 && (
                <div className="mt-4 border rounded-md max-h-96 overflow-y-auto">
                  {filteredProducts.map(product => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      className="w-full p-4 text-left hover-elevate active-elevate-2 flex items-center justify-between border-b last:border-b-0"
                      data-testid={`button-add-to-cart-${product.id}`}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.category.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold">S/ {parseFloat(product.price).toFixed(2)}</p>
                        <Badge variant={product.stock > 0 ? "default" : "destructive"}>
                          Stock: {product.stock}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Carrito de Compras
              </CardTitle>
              <CardDescription>{cart.length} producto(s)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                  <p className="text-sm text-muted-foreground">El carrito está vacío</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {cart.map(item => (
                      <div key={item.productId} className="p-3 rounded-md bg-muted/50 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.productName}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              S/ {item.unitPrice.toFixed(2)} c/u
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(item.productId)}
                            className="h-6 w-6"
                            data-testid={`button-remove-${item.productId}`}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => updateQuantity(item.productId, -1)}
                              disabled={item.quantity <= 1}
                              className="h-7 w-7"
                              data-testid={`button-decrease-${item.productId}`}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="font-mono font-medium w-8 text-center" data-testid={`quantity-${item.productId}`}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => updateQuantity(item.productId, 1)}
                              disabled={item.quantity >= item.stock}
                              className="h-7 w-7"
                              data-testid={`button-increase-${item.productId}`}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          <p className="font-mono font-semibold">
                            S/ {(item.unitPrice * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between text-lg">
                      <span className="font-medium">Total:</span>
                      <span className="font-mono font-bold text-2xl" data-testid="text-total">
                        S/ {total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleCompleteSale}
                    disabled={completeSaleMutation.isPending}
                    data-testid="button-complete-sale"
                  >
                    Completar Venta
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
