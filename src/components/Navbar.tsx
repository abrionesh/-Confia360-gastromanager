import React from 'react';
import { useApp } from '../context/AppContext';
import { Store, Utensils, ShoppingCart, RefreshCw, Menu } from 'lucide-react';
import { SalesChannel } from '../types/schema';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  onOpenMobileMenu: () => void;
  onToggleDesktopSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileMenu,
  onToggleDesktopSidebar,
}) => {
  const {
    locations,
    currentLocationId,
    setCurrentLocationId,
    currentChannel,
    setCurrentChannel,
    setCurrentView,
    resetToDefault,
  } = useApp();

  const channels: { id: SalesChannel; label: string }[] = [
    { id: 'sala', label: 'Sala' },
    { id: 'takeaway', label: 'Takeaway' },
    { id: 'delivery_propio', label: 'Delivery Propio' },
    { id: 'glovo', label: 'Glovo' },
    { id: 'ubereats', label: 'Uber Eats' },
  ];

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8 shrink-0 sticky top-0 z-30">
      {/* Zone 1: Menu toggle + Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú de navegación"
          className="md:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={onToggleDesktopSidebar}
          aria-label="Recoger o expandir menú lateral"
          title="Recoger o expandir menú"
          className="hidden md:flex p-2 -ml-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-lg shadow-sm">
          G
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap block">
            GastroNorm ERP
          </span>
          <span className="text-xs text-slate-500 hidden sm:block leading-none">
            Modelo Normalizado F&B
          </span>
        </div>
      </div>

      {/* Zone 2: Contextual Controls (Location & Sales Channel selector) */}
      <div className="hidden lg:flex items-center gap-3 text-xs">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
          <Store className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="text-slate-500 font-medium">Local:</span>
          <select
            value={currentLocationId}
            onChange={(e) => setCurrentLocationId(e.target.value)}
            className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
          <Utensils className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="text-slate-500 font-medium">Canal:</span>
          <select
            value={currentChannel}
            onChange={(e) => setCurrentChannel(e.target.value as SalesChannel)}
            className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer capitalize"
          >
            {channels.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={resetToDefault}
          title="Restaurar datos iniciales del modelo de ejemplo"
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Restablecer Demo</span>
        </button>
      </div>

      {/* Zone 3: PWA Install + Primary Action */}
      <div className="flex items-center gap-2.5 shrink-0">
        <PWAInstallButton />
        <button
          onClick={() => setCurrentView('pos_sales')}
          className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm cursor-pointer"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Abrir TPV & Venta</span>
          <span className="sm:hidden">TPV</span>
        </button>
      </div>
    </header>
  );
};
