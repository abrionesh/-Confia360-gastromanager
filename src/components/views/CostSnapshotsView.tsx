import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RecipeCostSnapshot } from '../../types/schema';
import {
  Calculator,
  CheckCircle,
  Clock,
  TrendingUp,
  FileText,
  Store,
  Layers,
  Compass,
  ArrowRight,
} from 'lucide-react';

export const CostSnapshotsView: React.FC = () => {
  const {
    costSnapshots,
    recipes,
    locations,
    approveSnapshot,
    saveCostSnapshot,
    setCurrentView,
    setTraceEntity,
  } = useApp();

  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>(
    costSnapshots[0]?.id || ''
  );

  const selectedSnapshot =
    costSnapshots.find((s) => s.id === selectedSnapshotId) || costSnapshots[0];
  const recipe = selectedSnapshot ? recipes.find((r) => r.id === selectedSnapshot.recipe_id) : undefined;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            7. Escandallo Histórico · recipe_cost_snapshots
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Escandallos Oficiales y Márgenes por Local
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Fotografía histórica inmutable del coste teórico, precio y margen de una receta. No sustituye la receta operativa.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (recipe) {
                saveCostSnapshot(recipe.id, 'Nuevo snapshot recalculado');
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Congelar Nuevo Escandallo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Historial de Snapshots (4 columnas) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Histórico de Escandallos ({costSnapshots.length})
          </div>

          <div className="space-y-2">
            {costSnapshots.map((snp) => {
              const r = recipes.find((rec) => rec.id === snp.recipe_id);
              const isSelected = selectedSnapshot?.id === snp.id;

              return (
                <div
                  key={snp.id}
                  onClick={() => setSelectedSnapshotId(snp.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-white text-xs ${
                    isSelected
                      ? 'border-slate-900 ring-1 ring-slate-900/10 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span className="font-mono">{snp.version}</span>
                    <span>{snp.calculation_date}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">
                    {r?.name || 'Receta'}
                  </h3>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-2">
                    <span className="text-slate-500">Coste de Receta:</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {snp.total_cost.toFixed(2)} €
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Estado:</span>
                    <span className="font-semibold text-emerald-700 capitalize">
                      {snp.approved_status === 'approved' ? 'Aprobado Dirección' : 'Histórico'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ficha Detallada del Escandallo (8 columnas) */}
        {selectedSnapshot && (
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
            {/* Cabecera del Escandallo */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                  <span>{selectedSnapshot.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-slate-800">Versión {selectedSnapshot.version}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-semibold">Aprobado</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-1">
                  Escandallo {recipe?.name}
                </h2>
                <div className="text-xs text-slate-500 mt-0.5">
                  Calculado por:{' '}
                  <span className="font-medium text-slate-700">{selectedSnapshot.calculated_by}</span> · Fecha: {selectedSnapshot.calculation_date}
                </div>
              </div>

              <button
                onClick={() => {
                  setTraceEntity({ type: 'cost_snapshot', id: selectedSnapshot.id });
                  setCurrentView('trace_360');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Compass className="w-3.5 h-3.5 text-amber-700" />
                <span>Navegación 360°</span>
              </button>
            </div>

            {/* Desglose de Componentes del Coste */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Estructura de Coste Unitario (€ / Unidad Elaborada)
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Coste Ingredientes</span>
                  <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {selectedSnapshot.ingredients_cost.toFixed(2)} €
                  </span>
                  <span className="text-[10px] text-slate-400 block">7 materias primas</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Mano de Obra</span>
                  <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {selectedSnapshot.labor_cost.toFixed(2)} €
                  </span>
                  <span className="text-[10px] text-slate-400 block">manipulación cocina</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Packaging / Envase</span>
                  <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {selectedSnapshot.packaging_cost.toFixed(2)} €
                  </span>
                  <span className="text-[10px] text-slate-400 block">caja kraft térmica 33cm</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Merma Horno</span>
                  <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {selectedSnapshot.waste_cost.toFixed(2)} €
                  </span>
                  <span className="text-[10px] text-slate-400 block">evaporación y residuo</span>
                </div>
              </div>

              {/* Total Coste de Producción (Fiel reflejo del ejemplo del usuario: 4,38 €) */}
              <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">
                    Coste Total de Receta (Food & Prep Cost)
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5">
                    {selectedSnapshot.total_cost.toFixed(2)} €
                  </div>
                </div>
                <div className="text-right text-xs text-slate-300">
                  <span>Conforme a escandallo oficial aprobado</span>
                </div>
              </div>
            </div>

            {/* Comparador de Precios y Márgenes por Local (Ejemplo del usuario: Centro 12,90 € vs Playa 13,50 €) */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Cálculo de Margen Bruto por Local
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedSnapshot.pricing_by_location.map((pricing) => {
                  const loc = locations.find((l) => l.id === pricing.location_id);
                  const isCentro = pricing.location_id === 'loc_centro';

                  return (
                    <div
                      key={pricing.location_id}
                      className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-slate-600" />
                          <span className="font-bold text-slate-900 text-sm">
                            {loc?.name || pricing.location_id}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-600">
                          {loc?.city}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-200/80 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500 block">PVP de Carta:</span>
                          <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                            {pricing.sale_price.toFixed(2)} €
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Coste Receta:</span>
                          <span className="text-base font-medium text-slate-600 font-mono tabular-nums">
                            {selectedSnapshot.total_cost.toFixed(2)} €
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-slate-200/80 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">Margen Bruto (€):</span>
                          <span className="font-mono font-bold text-emerald-700 text-sm tabular-nums">
                            +{pricing.gross_margin_amount.toFixed(2)} €
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">% Margen s/Venta:</span>
                          <span className="font-mono font-bold text-emerald-700 tabular-nums">
                            {pricing.margin_percentage.toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Food Cost (%):</span>
                          <span className="font-mono tabular-nums">
                            {pricing.food_cost_percentage.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Notas del Escandallo */}
            {selectedSnapshot.notes && (
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800 block mb-1">Notas del Auditor / Chef:</span>
                {selectedSnapshot.notes}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
