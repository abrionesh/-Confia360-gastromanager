import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DashboardView } from './components/views/DashboardView';
import { CategoriesView } from './components/views/CategoriesView';
import { SellableProductsView } from './components/views/SellableProductsView';
import { ProductVariantsView } from './components/views/ProductVariantsView';
import { ItemsInventoryView } from './components/views/ItemsInventoryView';
import { RecipesView } from './components/views/RecipesView';
import { CostSnapshotsView } from './components/views/CostSnapshotsView';
import { POSTerminalView } from './components/views/POSTerminalView';
import { PromotionsView } from './components/views/PromotionsView';
import { InvoicesPurchasingView } from './components/views/InvoicesPurchasingView';
import { Trace360View } from './components/views/Trace360View';
import { AuditLogsView } from './components/views/AuditLogsView';

const SIDEBAR_STORAGE_KEY = 'gastronorm_sidebar_collapsed';

const MainLayout: React.FC = () => {
  const { currentView } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'categories':
        return <CategoriesView />;
      case 'sellable_products':
        return <SellableProductsView />;
      case 'product_variants':
        return <ProductVariantsView />;
      case 'items_inventory':
        return <ItemsInventoryView />;
      case 'recipes':
        return <RecipesView />;
      case 'cost_snapshots':
        return <CostSnapshotsView />;
      case 'pos_sales':
        return <POSTerminalView />;
      case 'promotions':
        return <PromotionsView />;
      case 'invoices_purchasing':
        return <InvoicesPurchasingView />;
      case 'trace_360':
        return <Trace360View />;
      case 'audit_logs':
        return <AuditLogsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      <Navbar
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onToggleDesktopSidebar={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {renderActiveView()}
        </main>
      </div>
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
