import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Recipe, RecipeLine } from '../../types/schema';
import {
  ChefHat,
  Calculator,
  Plus,
  Clock,
  AlertCircle,
  FileCheck,
  Compass,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const RecipesView: React.FC = () => {
  const {
    recipes,
    recipeLines,
    items,
    variants,
    products,
    calculateRecipeCosts,
    saveCostSnapshot,
    setCurrentView,
    setTraceEntity,
  } = useApp();

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    recipes[0]?.id || 'rcp_barbacoa_mediana_v3'
  );

  const selectedRecipe = recipes.find((r) => r.id === selectedRecipeId) || recipes[0];
  const lines = selectedRecipe ? recipeLines.filter((l) => l.recipe_id === selectedRecipe.id) : [];
  const costs = selectedRecipe ? calculateRecipeCosts(selectedRecipe.id) : {
    ingredientsCost: 0,
    laborCost: 0,
    packagingCost: 0,
    wasteCost: 0,
    totalCost: 0,
  };

  // Obtener producto o variante padre asociada
  const targetVariant = variants.find((v) => v.id === selectedRecipe?.target_id);
  const targetProduct = targetVariant
    ? products.find((p) => p.id === targetVariant.product_id)
    : products.find((p) => p.id === selectedRecipe?.target_id);

  const handleCreateSnapshot = () => {
    if (!selectedRecipe) return;
    saveCostSnapshot(selectedRecipe.id, `Escandallo congelado el ${new Date().toLocaleDateString()}`);
    setCurrentView('cost_snapshots');
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            5. Receta & 6. Líneas de Receta · recipes & recipe_lines
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Fichas Técnicas y Composición de Recetas
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Define la elaboración paso a paso, mermas técnicas y escandallo vivo con precios PMP de almacén.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Selector de Receta */}
          <select
            value={selectedRecipeId}
            onChange={(e) => setSelectedRecipeId(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.version})
              </option>
            ))}
          </select>

          <button
            onClick={handleCreateSnapshot}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Generar Escandallo Oficial</span>
          </button>
        </div>
      </div>

      {selectedRecipe && (
        <div className="space-y-6">
          {/* Banner Resumen de la Receta */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono text-slate-600 font-semibold">{selectedRecipe.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-800">Versión {selectedRecipe.version}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-medium">Activa & Vigente</span>
                  <span aria-hidden="true">·</span>
                  <span>Desde: {selectedRecipe.valid_from}</span>
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  {selectedRecipe.name}
                </h2>

                <div className="text-xs text-slate-600 flex items-center gap-2 pt-1">
                  <span>Asociada a:</span>
                  <span className="font-semibold text-slate-800">
                    {targetProduct?.commercial_name}
                  </span>
                  {targetVariant && (
                    <>
                      <span>·</span>
                      <span className="font-medium text-slate-700">
                        {targetVariant.variant_name} ({targetVariant.size})
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Botón de navegación 360 */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setTraceEntity({ type: 'recipe', id: selectedRecipe.id });
                    setCurrentView('trace_360');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-700" />
                  <span>Navegación 360° Receta</span>
                </button>
              </div>
            </div>

            {/* Parámetros Operativos de Rendimiento */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="text-slate-500 font-medium block">Rendimiento</span>
                <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                  {selectedRecipe.yield_quantity} {selectedRecipe.yield_unit}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">por servicio</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="text-slate-500 font-medium block">Tiempo de Elaboración</span>
                <span className="text-base font-bold text-slate-900 font-mono tabular-nums flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400 inline" />
                  {selectedRecipe.prep_time_minutes} min
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">montaje y horno</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="text-slate-500 font-medium block">Merma Prevista</span>
                <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                  {selectedRecipe.expected_waste_percentage}%
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">merma técnica horno</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="text-slate-500 font-medium block">Coste Teórico Total</span>
                <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                  {costs.totalCost.toFixed(2)} €
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">calculado en vivo</span>
              </div>
            </div>
          </div>

          {/* Tabla de Líneas de Receta (recipe_lines) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Líneas de Receta e Ingredientes ({lines.length} componentes)
                </h3>
                <p className="text-xs text-slate-500">
                  Cada línea liga la receta a un artículo o ingrediente con cantidad, merma y coste calculado.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">Orden</th>
                    <th className="py-3 px-4">Artículo o Ingrediente</th>
                    <th className="py-3 px-3 text-right">Cantidad Neta</th>
                    <th className="py-3 px-3 text-right">Merma %</th>
                    <th className="py-3 px-3 text-right">Coste Unit. PMP</th>
                    <th className="py-3 px-4 text-right">Coste Total Línea</th>
                    <th className="py-3 px-4">Sustituto Permitido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines
                    .sort((a, b) => a.preparation_order - b.preparation_order)
                    .map((line) => {
                      const itm = items.find((i) => i.id === line.item_id);
                      const unitCost = itm ? itm.average_cost : line.unit_cost;
                      const wasteFactor = 1 + (line.waste_percentage || 0) / 100;
                      const calculatedLineCost = line.quantity * unitCost * wasteFactor;

                      return (
                        <tr key={line.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-400">
                            {line.preparation_order}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{itm?.name || line.item_id}</div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {itm?.code} · {itm?.purchase_family}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-800 tabular-nums">
                            {line.quantity} {line.unit}
                          </td>

                          <td className="py-3.5 px-3 text-right font-mono text-slate-600 tabular-nums">
                            {line.waste_percentage > 0 ? `${line.waste_percentage}%` : '0%'}
                          </td>

                          <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                            {unitCost.toFixed(2)} €/{line.unit}
                          </td>

                          <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {calculatedLineCost.toFixed(2)} €
                          </td>

                          <td className="py-3.5 px-4 text-slate-500">
                            {line.allowed_substitute_id ? (
                              <span className="text-slate-700">
                                {items.find((i) => i.id === line.allowed_substitute_id)?.name}
                              </span>
                            ) : (
                              <span className="text-slate-400">Sin sustituto</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
                <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                  <tr>
                    <td colSpan={5} className="py-3 px-4 text-right uppercase tracking-wider text-xs">
                      Subtotal Coste Ingredientes:
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-sm">
                      {costs.ingredientsCost.toFixed(2)} €
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Instrucciones de Elaboración */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 shadow-xs text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Instrucciones de Elaboración y Protocolo de Horno
            </h3>
            <div className="space-y-2 pt-1">
              {selectedRecipe.instructions.map((step, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/60 text-slate-700 leading-relaxed"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
