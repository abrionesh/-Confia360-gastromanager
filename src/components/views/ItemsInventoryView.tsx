import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Item } from '../../types/schema';
import {
  Boxes,
  Plus,
  AlertTriangle,
  Search,
  Filter,
  ChefHat,
  Truck,
  ArrowRight,
  Compass,
} from 'lucide-react';

export const ItemsInventoryView: React.FC = () => {
  const {
    items,
    suppliers,
    recipes,
    recipeLines,
    currentLocationId,
    locations,
    setCurrentView,
    setTraceEntity,
    updateItem,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [familyFilter, setFamilyFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<Item | null>(items[0] || null);

  const families = Array.from(new Set(items.map((i) => i.purchase_family)));

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.barcode.includes(searchQuery);
    const matchesFamily = familyFilter === 'all' || item.purchase_family === familyFilter;
    return matchesSearch && matchesFamily;
  });

  // Recetas que consumen el artículo seleccionado
  const consumingRecipeLines = selectedItem
    ? recipeLines.filter((rl) => rl.item_id === selectedItem.id)
    : [];
  const consumingRecipes = consumingRecipeLines
    .map((rl) => recipes.find((r) => r.id === rl.recipe_id))
    .filter(Boolean);

  const primarySupplier = selectedItem
    ? suppliers.find((s) => s.id === selectedItem.primary_supplier_id)
    : undefined;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            4. Artículo o Ingrediente · items
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Artículos, Materias Primas e Inventario
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Recepción, stock multialmacén, control de lotes, caducidades, proveedor y costes PMP / último.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentView('invoices_purchasing')}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Recepción Factura Albarán</span>
          </button>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, código o código de barras..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">Familia:</span>
          <select
            value={familyFilter}
            onChange={(e) => setFamilyFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 focus:outline-none"
          >
            <option value="all">Todas las familias</option>
            {families.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tabla de Artículos (8 columnas) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Artículo</th>
                  <th className="py-3 px-3">Familia</th>
                  <th className="py-3 px-3">Lote Activo</th>
                  <th className="py-3 px-3">Caducidad</th>
                  <th className="py-3 px-3 text-right">Coste PMP</th>
                  <th className="py-3 px-4 text-right">
                    Stock ({locations.find((l) => l.id === currentLocationId)?.city})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const currentStock = item.stock_by_location[currentLocationId] || 0;
                  const isLow = currentStock <= item.min_stock;
                  const isSelected = selectedItem?.id === item.id;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{item.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {item.code} · EAN: {item.barcode}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-slate-600 font-medium">
                        {item.purchase_family}
                      </td>

                      <td className="py-3 px-3 font-mono text-slate-700">
                        {item.active_batch}
                      </td>

                      <td className="py-3 px-3 font-mono text-slate-600">
                        {item.expiration_date}
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                        {item.average_cost.toFixed(2)} €/{item.unit_of_measure}
                      </td>

                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <div className={`font-bold ${isLow ? 'text-amber-700' : 'text-slate-900'}`}>
                          {currentStock.toFixed(1)} {item.unit_of_measure}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Mín: {item.min_stock} / Máx: {item.max_stock}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel Lateral: Ficha 360 del Ingrediente Seleccionado (4 columnas) */}
        {selectedItem && (
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 space-y-5 shadow-xs sticky top-24 text-xs">
            <div className="space-y-1 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between text-slate-500">
                <span className="font-mono">{selectedItem.code}</span>
                <button
                  onClick={() => {
                    setTraceEntity({ type: 'item', id: selectedItem.id });
                    setCurrentView('trace_360');
                  }}
                  className="flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-900 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-700" />
                  <span>Trazabilidad 360°</span>
                </button>
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {selectedItem.name}
              </h2>
              <div className="text-slate-500">
                Familia: <span className="font-semibold text-slate-800">{selectedItem.purchase_family}</span>
              </div>
            </div>

            {/* Proveedor y Costes */}
            <div className="space-y-2 p-3 bg-slate-50 rounded-lg border border-slate-200/80">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Proveedor Principal
              </div>
              <div className="font-bold text-slate-900 text-sm">
                {primarySupplier?.name || 'Distribución general'}
              </div>
              <div className="text-slate-600 text-[11px]">
                CIF: {primarySupplier?.cif} · Tel: {primarySupplier?.phone} · Plazo: {primarySupplier?.lead_time_days} día(s)
              </div>
              <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Último coste:</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {selectedItem.last_cost.toFixed(2)} €/{selectedItem.unit_of_measure}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Coste medio (PMP):</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {selectedItem.average_cost.toFixed(2)} €/{selectedItem.unit_of_measure}
                  </span>
                </div>
              </div>
            </div>

            {/* Stock por Local */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                Stock por Almacén / Local
              </div>
              <div className="space-y-1.5">
                {locations.map((loc) => {
                  const stk = selectedItem.stock_by_location[loc.id] || 0;
                  return (
                    <div
                      key={loc.id}
                      className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200/60"
                    >
                      <span className="text-slate-600 font-medium">{loc.name}</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {stk.toFixed(1)} {selectedItem.unit_of_measure}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                Ubicación física: <span className="font-medium text-slate-700">{selectedItem.warehouse_location}</span>
              </div>
            </div>

            {/* Recetas que consumen este artículo (Paso clave en Navegación 360!) */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                  Recetas que lo Consumen
                </span>
                <span className="text-slate-400 font-mono">
                  {consumingRecipes.length} receta(s)
                </span>
              </div>

              {consumingRecipes.length > 0 ? (
                <div className="space-y-1.5">
                  {consumingRecipes.map((r) => (
                    <button
                      key={r?.id}
                      onClick={() => {
                        if (r) {
                          setTraceEntity({ type: 'recipe', id: r.id });
                          setCurrentView('recipes');
                        }
                      }}
                      className="w-full text-left p-2 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 flex items-center justify-between transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <ChefHat className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-semibold text-slate-800 group-hover:text-slate-900 truncate">
                          {r?.name}
                        </span>
                      </div>
                      <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-slate-700" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-slate-400 italic">No asignado a recetas vigentes</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
