import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SellableProduct } from '../../types/schema';
import {
  Plus,
  ShoppingBag,
  Split,
  Eye,
  CheckCircle,
  Clock,
  Sparkles,
  Store,
  Compass,
} from 'lucide-react';

export const SellableProductsView: React.FC = () => {
  const {
    products,
    categories,
    variants,
    locations,
    setCurrentView,
    setTraceEntity,
    updateProduct,
    addProduct,
  } = useApp();

  const [selectedProduct, setSelectedProduct] = useState<SellableProduct | null>(products[0] || null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredProducts = products.filter((p) => {
    if (filterCategory === 'all') return true;
    return p.category_id === filterCategory;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            2. Producto de Venta · sellable_products
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Productos de Venta en Carta
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Representa lo que el cliente adquiere (ej. <span className="font-semibold text-slate-800">Pizza Barbacoa</span>, nunca una entidad genérica "Pizza"). Desacoplado de ingredientes directos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Segmented Filter por Categoría */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                filterCategory === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  filterCategory === cat.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lista de Productos de Venta (7 columnas) */}
        <div className="lg:col-span-7 space-y-3">
          {filteredProducts.map((p) => {
            const cat = categories.find((c) => c.id === p.category_id);
            const productVariants = variants.filter((v) => v.product_id === p.id);
            const isSelected = selectedProduct?.id === p.id;

            return (
              <div
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className={`p-4 rounded-xl border transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-slate-900 shadow-sm ring-1 ring-slate-900/10'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono text-slate-600">{p.internal_code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700">{cat?.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className={p.publication_status === 'published' ? 'text-emerald-700' : 'text-slate-500'}>
                        {p.publication_status === 'published' ? 'Publicado' : 'Borrador'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                      {p.commercial_name}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  {/* Número de variantes */}
                  <div className="shrink-0 text-right">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg">
                      <Split className="w-3.5 h-3.5 text-slate-500" />
                      <span>{productVariants.length} variantes</span>
                    </div>
                  </div>
                </div>

                {/* Separador sutil y metadatos limpios sin pills */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-600">Alérgenos:</span>
                    <span>{p.allergens.join(', ') || 'Ninguno'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-600">Canales:</span>
                    <span className="capitalize">{p.sales_channels.join(', ')}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Ficha Detallada del Producto Seleccionado (5 columnas) */}
        {selectedProduct && (
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs sticky top-24">
            <div className="space-y-1 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono">{selectedProduct.internal_code}</span>
                <button
                  onClick={() => {
                    setTraceEntity({ type: 'product', id: selectedProduct.id });
                    setCurrentView('trace_360');
                  }}
                  className="flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-900 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-700" />
                  <span>Navegación 360°</span>
                </button>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {selectedProduct.commercial_name}
              </h2>
              <div className="text-xs text-slate-500">
                Categoría:{' '}
                <span className="font-semibold text-slate-800">
                  {categories.find((c) => c.id === selectedProduct.category_id)?.name}
                </span>
              </div>
            </div>

            {/* Descripción comercial */}
            <div className="space-y-1.5 text-xs">
              <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                Descripción en Carta
              </span>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200/60">
                {selectedProduct.description}
              </p>
            </div>

            {/* Variantes asociadas */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                  Variantes de Tamaño y Formato
                </span>
                <button
                  onClick={() => setCurrentView('product_variants')}
                  className="text-xs text-slate-900 font-semibold hover:underline cursor-pointer"
                >
                  Ver en detalle →
                </button>
              </div>

              <div className="space-y-2">
                {variants
                  .filter((v) => v.product_id === selectedProduct.id)
                  .map((v) => (
                    <div
                      key={v.id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{v.variant_name}</div>
                        <div className="text-[11px] text-slate-500">
                          {v.size} · {v.portions} porciones · {v.reference_weight_g} g
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-900 tabular-nums">
                          Centro: {v.prices_by_location['loc_centro']?.toFixed(2)} €
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                          Playa: {v.prices_by_location['loc_playa']?.toFixed(2)} €
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Alérgenos y Etiquetas */}
            <div className="space-y-3 pt-4 border-t border-slate-100 text-xs">
              <div>
                <span className="font-semibold text-slate-700 block mb-1">
                  Alérgenos Declarados:
                </span>
                <div className="text-slate-600">
                  {selectedProduct.allergens.length > 0 ? selectedProduct.allergens.join(' · ') : 'Sin alérgenos declarados'}
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-700 block mb-1">
                  Locales Disponibles:
                </span>
                <div className="text-slate-600">
                  {selectedProduct.available_location_ids
                    .map((lid) => locations.find((l) => l.id === lid)?.name)
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-700 block mb-1">
                  Productos Complementarios (Cross-Sell):
                </span>
                <div className="text-slate-600">
                  {selectedProduct.complementary_product_ids.length > 0
                    ? selectedProduct.complementary_product_ids
                        .map((pid) => products.find((p) => p.id === pid)?.commercial_name)
                        .filter(Boolean)
                        .join(' · ')
                    : 'Sin complementarios configurados'}
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
              <button
                onClick={() => {
                  setCurrentView('pos_sales');
                }}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center"
              >
                Vender en TPV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
