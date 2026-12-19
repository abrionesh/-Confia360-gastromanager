import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductVariant } from '../../types/schema';
import { Split, ChefHat, Plus, Edit2, ArrowRight, Store } from 'lucide-react';

export const ProductVariantsView: React.FC = () => {
  const {
    variants,
    products,
    recipes,
    locations,
    setCurrentView,
    setTraceEntity,
    updateVariant,
  } = useApp();

  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [priceCentro, setPriceCentro] = useState<number>(12.90);
  const [pricePlaya, setPricePlaya] = useState<number>(13.50);

  const handleEdit = (v: ProductVariant) => {
    setEditingVariant(v);
    setPriceCentro(v.prices_by_location['loc_centro'] || 12.90);
    setPricePlaya(v.prices_by_location['loc_playa'] || 13.50);
  };

  const handleSavePrice = () => {
    if (!editingVariant) return;
    updateVariant(editingVariant.id, {
      prices_by_location: {
        ...editingVariant.prices_by_location,
        loc_centro: priceCentro,
        loc_playa: pricePlaya,
      },
    });
    setEditingVariant(null);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            3. Variante de Producto · product_variants
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Variantes de Producto y Precios Diferenciados
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Permite tamaños, porciones, combinaciones, precios por local y recetas específicas vinculadas.
          </p>
        </div>
      </div>

      {/* Tabla Normalizada de Variantes */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Variante Comercial</th>
                <th className="py-3 px-4">Producto Padre</th>
                <th className="py-3 px-4">Tamaño / Porciones</th>
                <th className="py-3 px-4">Peso Ref.</th>
                <th className="py-3 px-4">Receta Vinculada</th>
                <th className="py-3 px-4 text-right">Precio Centro</th>
                <th className="py-3 px-4 text-right">Precio Playa</th>
                <th className="py-3 px-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {variants.map((v) => {
                const parent = products.find((p) => p.id === v.product_id);
                const recipe = recipes.find((r) => r.id === v.recipe_id);
                const pcCentro = v.prices_by_location['loc_centro'];
                const pcPlaya = v.prices_by_location['loc_playa'];

                return (
                  <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {v.variant_name}
                      <span className="block text-[11px] font-mono font-normal text-slate-400">
                        {v.id}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700">
                      <span className="font-semibold">{parent?.commercial_name}</span>
                      <span className="block text-[11px] font-mono text-slate-400">
                        {parent?.internal_code}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {v.size} · {v.portions} porciones
                    </td>

                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700">
                      {v.reference_weight_g} g
                    </td>

                    <td className="py-3.5 px-4">
                      {recipe ? (
                        <button
                          onClick={() => {
                            setTraceEntity({ type: 'recipe', id: recipe.id });
                            setCurrentView('recipes');
                          }}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-800 hover:text-slate-900 cursor-pointer"
                        >
                          <ChefHat className="w-3.5 h-3.5 text-slate-500" />
                          <span className="hover:underline">{recipe.name}</span>
                        </button>
                      ) : (
                        <span className="text-slate-400">Sin receta asignada</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {pcCentro ? `${pcCentro.toFixed(2)} €` : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {pcPlaya ? `${pcPlaya.toFixed(2)} €` : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(v)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                          title="Editar precios por local"
                        >
                          Editar Precios
                        </button>
                        <button
                          onClick={() => {
                            setTraceEntity({ type: 'variant', id: v.id });
                            setCurrentView('cost_snapshots');
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                          title="Ver escandallo"
                        >
                          Escandallo
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de edición de precios por local */}
      {editingVariant && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Ajustar Precios de Venta por Local
            </h3>
            <p className="text-xs text-slate-500">
              Variante: <span className="font-semibold text-slate-800">{editingVariant.variant_name}</span>
            </p>

            <div className="space-y-4 pt-2">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Precio Local Centro (Madrid)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.10"
                    value={priceCentro}
                    onChange={(e) => setPriceCentro(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-md font-mono text-sm font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                  <span className="font-mono text-sm text-slate-500">€</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Precio Local Playa (Valencia)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.10"
                    value={pricePlaya}
                    onChange={(e) => setPricePlaya(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-md font-mono text-sm font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                  <span className="font-mono text-sm text-slate-500">€</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setEditingVariant(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSavePrice}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Guardar Precios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
