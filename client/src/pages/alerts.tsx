import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LowStockAlert, ExpirationAlert } from "@shared/schema";

export default function Alerts() {
  const { data: lowStockAlerts, isLoading: lowStockLoading } = useQuery<LowStockAlert[]>({
    queryKey: ["/api/alerts/low-stock"],
  });

  const { data: expirationAlerts, isLoading: expirationLoading } = useQuery<ExpirationAlert[]>({
    queryKey: ["/api/alerts/expiration"],
  });

  if (lowStockLoading || expirationLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Alertas</h1>
        <p className="text-muted-foreground mt-1">Notificaciones de stock bajo y productos próximos a vencer</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Stock Bajo</p>
            <AlertTriangle className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-orange-600" data-testid="text-low-stock-count">
              {lowStockAlerts?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Productos requieren reposición
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Próximos a Vencer</p>
            <Calendar className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-red-600" data-testid="text-expiration-count">
              {expirationAlerts?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Productos en los próximos 30 días
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="stock" className="w-full">
        <TabsList className="grid w-full md:w-auto grid-cols-2">
          <TabsTrigger value="stock" data-testid="tab-low-stock">
            Stock Bajo ({lowStockAlerts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="expiration" data-testid="tab-expiration">
            Próximos a Vencer ({expirationAlerts?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium">Productos con Stock Bajo</CardTitle>
              <CardDescription>
                Productos que han alcanzado o están por debajo del stock mínimo
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!lowStockAlerts || lowStockAlerts.length === 0 ? (
                <div className="text-center py-12">
                  <AlertTriangle className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <p className="text-muted-foreground">No hay productos con stock bajo</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {lowStockAlerts.map(alert => {
                    const percentage = (alert.currentStock / alert.minStock) * 100;
                    const isCritical = alert.currentStock === 0;
                    
                    return (
                      <div
                        key={alert.id}
                        className="p-4 rounded-md border bg-card"
                        data-testid={`alert-low-stock-${alert.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{alert.productName}</h3>
                              {isCritical && (
                                <Badge variant="destructive">Sin Stock</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{alert.category}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-mono font-bold text-orange-600">
                              {alert.currentStock}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Mínimo: {alert.minStock}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                isCritical ? 'bg-red-600' : percentage < 50 ? 'bg-orange-600' : 'bg-yellow-600'
                              }`}
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expiration" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium">Productos Próximos a Vencer</CardTitle>
              <CardDescription>
                Productos que vencen en los próximos 30 días
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!expirationAlerts || expirationAlerts.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <p className="text-muted-foreground">No hay productos próximos a vencer</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {expirationAlerts.map(alert => {
                    const isExpired = alert.daysUntilExpiration < 0;
                    const isCritical = alert.daysUntilExpiration <= 7 && alert.daysUntilExpiration >= 0;
                    
                    return (
                      <div
                        key={alert.id}
                        className="p-4 rounded-md border bg-card"
                        data-testid={`alert-expiration-${alert.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{alert.productName}</h3>
                              {isExpired && (
                                <Badge variant="destructive">Vencido</Badge>
                              )}
                              {isCritical && !isExpired && (
                                <Badge variant="destructive">Urgente</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{alert.category}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Vence en</p>
                            <p className={`text-2xl font-mono font-bold ${
                              isExpired ? 'text-red-600' : isCritical ? 'text-orange-600' : 'text-yellow-600'
                            }`}>
                              {isExpired ? 'Vencido' : `${alert.daysUntilExpiration}d`}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2">
                          <p className="text-xs text-muted-foreground">
                            Fecha de vencimiento: {new Date(alert.expirationDate).toLocaleDateString('es-PE')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
