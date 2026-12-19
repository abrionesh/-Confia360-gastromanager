import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCategory } from '../../types/schema';
import { Plus, Edit2, ShoppingBag, Check, Layers } from 'lucide-react';

export const CategoriesView: React.FC = () => {
  const { categories, products, setCurrentView, setTraceEntity } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);

  // Formulario local
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formDesc, setFormDesc] = useState('');

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormName('');
    setFormCode(`CAT-${Math.floor(100 + Math.random() * 900)}`);
    setFormDesc('');
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: ProductCategory) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormCode(cat.code);
    setFormDesc(cat.description);
    setModalOpen(true);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            1. Categoría Comercial · product_categories
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Categorías Comerciales del Menú
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Organiza el catálogo de venta, carta TPV, filtros, segmentación e informes comerciales.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nueva Categoría</span>
        </button>
      </div>

      {/* Grid de Categorías */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const associatedProducts = products.filter((p) => p.category_id === cat.id);

          return (
            <div
              key={cat.id}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {cat.code}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {cat.name}
                  </h3>
                </div>
                <button
                  onClick={() => handleOpenEdit(cat)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                  title="Editar categoría"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {cat.description}
              </p>

              {/* Metadatos limpios sin pills */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5 font-medium">
                  <ShoppingBag className="w-3.5 h-3.5 text-slate-400" />
                  <span>{associatedProducts.length} productos de venta</span>
                </div>

                <button
                  onClick={() => {
                    setCurrentView('sellable_products');
                  }}
                  className="text-xs font-semibold text-slate-900 hover:text-slate-600 cursor-pointer"
                >
                  Ver productos →
                </button>
              </div>

              {/* Lista previa de productos incluidos */}
              {associatedProducts.length > 0 && (
                <div className="bg-slate-50 p-2.5 rounded-lg text-xs space-y-1">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                    Productos en carta:
                  </span>
                  <div className="text-slate-700 space-y-0.5">
                    {associatedProducts.map((p) => (
                      <div key={p.id} className="truncate">
                        • {p.commercial_name}{' '}
                        <span className="text-slate-400 font-mono text-[10px]">
                          ({p.internal_code})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal creación / edición rápida */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {editingCategory ? 'Editar Categoría Comercial' : 'Nueva Categoría Comercial'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Código Interno
                </label>
                <input
                  type="text"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-slate-900"
                  placeholder="ej. CAT-PIZ"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nombre Comercial
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-semibold"
                  placeholder="ej. Pizzas"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Descripción Comercial
                </label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
                  placeholder="Descripción para carta y categorización interna..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setModalOpen(false);
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
