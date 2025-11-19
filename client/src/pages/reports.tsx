import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, Package } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

interface TopSellingProduct {
  id: string;
  name: string;
  quantity: number;
  revenue: number;
}

interface SalesReport {
  totalSales: number;
  totalRevenue: number;
  averageTicket: number;
}

interface InventoryValueResponse {
  value: number;
}

export default function Reports() {
  const { data: topProducts, isLoading: topProductsLoading } = useQuery<TopSellingProduct[]>({
    queryKey: ["/api/reports/top-selling"],
  });

  const { data: salesReport, isLoading: salesReportLoading } = useQuery<SalesReport>({
    queryKey: ["/api/reports/sales-summary"],
  });

  const { data: inventoryValueData, isLoading: inventoryLoading } = useQuery<InventoryValueResponse>({
    queryKey: ["/api/reports/inventory-value"],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: products } = useQuery<any[]>({
    queryKey: ["/api/products"],
  });

  if (topProductsLoading || salesReportLoading || inventoryLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Reportes</h1>
        <p className="text-muted-foreground mt-1">Análisis de ventas e inventario</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Ingresos Totales</p>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-green-600" data-testid="text-report-revenue">
              S/ {salesReport?.totalRevenue.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              De {salesReport?.totalSales || 0} ventas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Valor de Inventario</p>
            <Package className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-blue-600" data-testid="text-inventory-value">
              S/ {inventoryValueData?.value.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              En {products?.length || 0} productos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Ticket Promedio</p>
            <BarChart3 className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-purple-600" data-testid="text-avg-ticket">
              S/ {salesReport?.averageTicket.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Por venta
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Productos Más Vendidos</CardTitle>
            <CardDescription>Top 10 productos por cantidad vendida</CardDescription>
          </CardHeader>
          <CardContent>
            {!topProducts || topProducts.length === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">No hay datos de ventas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid={`top-product-${index}`}>
                    <div className="flex items-center gap-3 flex-1">
                      <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.quantity} unidades vendidas
                        </p>
                      </div>
                    </div>
                    <p className="font-mono font-semibold text-green-600">
                      S/ {product.revenue.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Distribución por Categoría</CardTitle>
            <CardDescription>Cantidad de productos por categoría</CardDescription>
          </CardHeader>
          <CardContent>
            {!categories || categories.length === 0 ? (
              <div className="text-center py-8">
                <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">No hay categorías</p>
              </div>
            ) : (
              <div className="space-y-3">
                {categories.map((category, index) => {
                  const categoryProducts = products?.filter(p => p.categoryId === category.id) || [];
                  const totalStock = categoryProducts.reduce((sum, p) => sum + p.stock, 0);
                  
                  return (
                    <div key={category.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid={`category-report-${index}`}>
                      <div>
                        <p className="font-medium text-sm">{category.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {categoryProducts.length} productos
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold">{totalStock}</p>
                        <p className="text-xs text-muted-foreground">unidades</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
