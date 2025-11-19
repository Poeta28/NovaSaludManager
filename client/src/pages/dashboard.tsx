import { useQuery } from "@tanstack/react-query";
import { Package, AlertTriangle, DollarSign, TrendingUp } from "lucide-react";
import { StatsCard } from "@/components/stats-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product, Sale, LowStockAlert } from "@shared/schema";

export default function Dashboard() {
  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: sales, isLoading: salesLoading } = useQuery<Sale[]>({
    queryKey: ["/api/sales"],
  });

  const { data: alerts, isLoading: alertsLoading } = useQuery<LowStockAlert[]>({
    queryKey: ["/api/alerts/low-stock"],
  });

  const todaysSales = sales?.filter(sale => {
    const saleDate = new Date(sale.createdAt);
    const today = new Date();
    return saleDate.toDateString() === today.toDateString();
  }) || [];

  const todaysRevenue = todaysSales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);

  const lowStockCount = alerts?.length || 0;

  if (productsLoading || salesLoading || alertsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-48 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Vista general del sistema de gestión</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Productos"
          value={products?.length || 0}
          icon={Package}
          iconColor="text-blue-600"
          testId="stat-total-products"
        />
        <StatsCard
          title="Productos Bajo Stock"
          value={lowStockCount}
          icon={AlertTriangle}
          iconColor="text-orange-600"
          testId="stat-low-stock"
        />
        <StatsCard
          title="Ventas Hoy"
          value={todaysSales.length}
          icon={TrendingUp}
          iconColor="text-green-600"
          testId="stat-sales-today"
        />
        <StatsCard
          title="Ingresos Hoy"
          value={`S/ ${todaysRevenue.toFixed(2)}`}
          icon={DollarSign}
          iconColor="text-emerald-600"
          testId="stat-revenue-today"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Productos con Stock Bajo</CardTitle>
            <CardDescription>Productos que requieren reposición urgente</CardDescription>
          </CardHeader>
          <CardContent>
            {lowStockCount === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">No hay productos con stock bajo</p>
              </div>
            ) : (
              <div className="space-y-3">
                {alerts?.slice(0, 5).map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">{alert.productName}</p>
                      <p className="text-xs text-muted-foreground">{alert.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono font-medium text-orange-600">{alert.currentStock} unidades</p>
                      <p className="text-xs text-muted-foreground">Mín: {alert.minStock}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Ventas Recientes</CardTitle>
            <CardDescription>Últimas transacciones realizadas</CardDescription>
          </CardHeader>
          <CardContent>
            {sales && sales.length === 0 ? (
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">No hay ventas registradas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sales?.slice(0, 5).reverse().map(sale => (
                  <div key={sale.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">Venta #{sale.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(sale.createdAt).toLocaleString('es-PE', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <p className="text-sm font-mono font-semibold text-green-600">
                      S/ {parseFloat(sale.total).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
