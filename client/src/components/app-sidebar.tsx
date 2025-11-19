import { LayoutDashboard, Package, FolderOpen, ShoppingCart, Receipt, BarChart3, AlertTriangle } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    section: "general",
  },
  {
    title: "Productos",
    url: "/productos",
    icon: Package,
    section: "inventario",
  },
  {
    title: "Categorías",
    url: "/categorias",
    icon: FolderOpen,
    section: "inventario",
  },
  {
    title: "Punto de Venta",
    url: "/pos",
    icon: ShoppingCart,
    section: "ventas",
  },
  {
    title: "Historial de Ventas",
    url: "/ventas",
    icon: Receipt,
    section: "ventas",
  },
  {
    title: "Reportes",
    url: "/reportes",
    icon: BarChart3,
    section: "reportes",
  },
  {
    title: "Alertas",
    url: "/alertas",
    icon: AlertTriangle,
    section: "general",
  },
];

const sections = {
  general: "General",
  inventario: "Inventario",
  ventas: "Ventas",
  reportes: "Reportes",
};

export function AppSidebar() {
  const [location] = useLocation();

  const getGroupedItems = () => {
    const grouped: Record<string, typeof menuItems> = {};
    menuItems.forEach(item => {
      if (!grouped[item.section]) {
        grouped[item.section] = [];
      }
      grouped[item.section].push(item);
    });
    return grouped;
  };

  const groupedItems = getGroupedItems();

  return (
    <Sidebar>
      <SidebarHeader className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary">
            <Package className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-sidebar-foreground">Nova Salud</h2>
            <p className="text-xs text-muted-foreground">Sistema de Gestión</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {Object.entries(sections).map(([key, label]) => {
          const items = groupedItems[key];
          if (!items) return null;

          return (
            <SidebarGroup key={key}>
              <SidebarGroupLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground px-4">
                {label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => {
                    const isActive = location === item.url;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          className={isActive ? "bg-sidebar-accent" : ""}
                          data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <Link href={item.url}>
                            <item.icon className="w-4 h-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
    </Sidebar>
  );
}
