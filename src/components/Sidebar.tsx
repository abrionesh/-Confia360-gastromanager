import React from 'react';
import { useApp } from '../context/AppContext';
import { SalesChannel } from '../types/schema';
import {
  LayoutDashboard,
  Layers,
  ShoppingBag,
  Split,
  Boxes,
  ChefHat,
  Calculator,
  Receipt,
  Tag,
  FileSpreadsheet,
  Compass,
  History,
  LucideIcon,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  entity?: string;
  highlight?: boolean;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    currentView,
    setCurrentView,
    locations,
    currentLocationId,
    setCurrentLocationId,
    currentChannel,
    setCurrentChannel,
  } = useApp();

  const navigationItems: NavGroup[] = [
    {
      group: 'Catálogo & Producto',
      items: [
        { id: 'dashboard', label: 'Dashboard Resumen', icon: LayoutDashboard },
        { id: 'categories', label: '1. Categorías', icon: Layers, entity: 'product_categories' },
        { id: 'sellable_products', label: '2. Productos de Venta', icon: ShoppingBag, entity: 'sellable_products' },
        { id: 'product_variants', label: '3. Variantes', icon: Split, entity: 'product_variants' },
      ],
    },
    {
      group: 'Cocina & Escandallo',
      items: [
        { id: 'items_inventory', label: '4. Artículos & Stock', icon: Boxes, entity: 'items' },
        { id: 'recipes', label: '5. Recetas & Líneas', icon: ChefHat, entity: 'recipes' },
        { id: 'cost_snapshots', label: '6. Escandallos (Costes)', icon: Calculator, entity: 'recipe_cost_snapshots' },
      ],
    },
    {
      group: 'Operaciones & Comercial',
      items: [
        { id: 'pos_sales', label: '7. TPV & Ventas', icon: Receipt, entity: 'pos_sale_lines' },
        { id: 'promotions', label: '8. Promociones & Cupones', icon: Tag, entity: 'promotions' },
        { id: 'invoices_purchasing', label: '9. Facturas, Gastos & Docs', icon: FileSpreadsheet, entity: 'invoices' },
      ],
    },
    {
      group: 'Inteligencia & Trazabilidad',
      items: [
        { id: 'trace_360', label: 'Navegación 360°', icon: Compass, highlight: true },
        { id: 'audit_logs', label: 'Registro de Auditoría', icon: History },
      ],
    },
  ];

  const handleSelectView = (id: string) => {
    setCurrentView(id);
    onCloseMobile();
  };

  const renderNavContent = (isCompact: boolean) => (
    <>
      {/* Cabecera móvil del drawer */}
      <div className="flex md:hidden items-center justify-between px-4 py-3 border-b border-slate-800">
        <span className="text-sm font-bold text-white">Menú Principal</span>
        <button
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Selector contextual en móvil */}
      <div className="md:hidden px-3 py-2.5 border-b border-slate-800/80 space-y-2 text-xs bg-slate-950/30">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">Local:</span>
          <select
            value={currentLocationId}
            onChange={(e) => setCurrentLocationId(e.target.value)}
            className="bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1 text-xs font-medium max-w-[175px]"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">Canal:</span>
          <select
            value={currentChannel}
            onChange={(e) => setCurrentChannel(e.target.value as SalesChannel)}
            className="bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1 text-xs font-medium"
          >
            <option value="sala">Sala</option>
            <option value="takeaway">Takeaway</option>
            <option value="delivery_propio">Delivery Propio</option>
            <option value="glovo">Glovo</option>
            <option value="ubereats">Uber Eats</option>
          </select>
        </div>
      </div>

      {/* Botón de recoger/expandir en escritorio */}
      <div
        className={`hidden md:flex items-center border-b border-slate-800/80 px-3 py-2 ${
          isCompact ? 'justify-center' : 'justify-between'
        }`}
      >
        {!isCompact && (
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Navegación
          </span>
        )}
        <button
          onClick={onToggleCollapse}
          title={isCompact ? 'Expandir menú lateral' : 'Recoger menú lateral'}
          aria-label={isCompact ? 'Expandir menú lateral' : 'Recoger menú lateral'}
          aria-expanded={!isCompact}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          {isCompact ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>

      <div className="flex-1 py-3 px-2.5 space-y-5 overflow-y-auto">
        {navigationItems.map((group, groupIdx) => (
          <div key={group.group}>
            {!isCompact ? (
              <div className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider truncate">
                {group.group}
              </div>
            ) : (
              groupIdx > 0 && <div className="h-px bg-slate-800 mx-2 mb-3" />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectView(item.id)}
                    title={isCompact ? item.label : undefined}
                    aria-label={item.label}
                    className={`w-full flex items-center ${
                      isCompact ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2'
                    } text-xs font-medium rounded-lg transition-colors text-left cursor-pointer ${
                      isActive
                        ? 'bg-slate-800 text-white font-semibold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    } ${item.highlight ? 'border border-amber-500/30 text-amber-300 hover:text-amber-200' : ''}`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-amber-400' : item.highlight ? 'text-amber-400' : 'text-slate-400'
                      }`}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info del modelo normalizado */}
      {!isCompact && (
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400">
          <div className="text-slate-300 font-medium truncate">Norma F&B Arquitectura</div>
          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
            Sin tablas genéricas de producto. Recetas y modificadores desacoplados.
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Sidebar Desktop colapsable */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-slate-900 text-slate-300 border-r border-slate-800 select-none transition-[width] duration-200 ease-out ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Drawer Móvil */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shadow-2xl select-none h-full">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
