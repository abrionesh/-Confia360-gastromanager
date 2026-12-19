import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  Boxes,
  ChefHat,
  Calculator,
  ArrowRight,
  Receipt,
  Store,
  Tag,
  AlertTriangle,
  Compass,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    products,
    variants,
    items,
    costSnapshots,
    tickets,
    promotions,
    locations,
    currentLocationId,
    setCurrentView,
    setTraceEntity,
  } = useApp();

  const currentLoc = locations.find((l) => l.id === currentLocationId);

  // Escandallo de referencia de Pizza Barbacoa Mediana v3
  const refSnapshot = costSnapshots[0];
  const refPricingCurrentLoc = refSnapshot?.pricing_by_location.find(
    (p) => p.location_id === currentLocationId
  ) || refSnapshot?.pricing_by_location[0];

  // Cálculo de artículos en alerta de stock en el local actual
  const lowStockItems = items.filter(
    (it) => (it.stock_by_location[currentLocationId] || 0) <= it.min_stock
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header editorial */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Panel de Control GastroNorm F&B
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestión normalizada de producto, recetas versionadas, escandallos históricos y ventas para{' '}
            <span className="font-semibold text-slate-800">{currentLoc?.name}</span>.
          </p>
        </div>

        <button
          onClick={() => {
            setTraceEntity({ type: 'product', id: 'prd_pizza_barbacoa' });
            setCurrentView('trace_360');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          <Compass className="w-4 h-4 text-amber-700" />
          <span>Ver Trazabilidad 360° Pizza Barbacoa</span>
        </button>
      </div>

      {/* Grid de KPIs principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Coste Teórico de Receta Base */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Coste Receta Barbacoa v3</span>
            <ChefHat className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {refSnapshot?.total_cost.toFixed(2)} €
          </div>
          <div className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <span>Ingredientes: {refSnapshot?.ingredients_cost.toFixed(2)} €</span>
            <span aria-hidden="true">·</span>
            <span>Envase: {refSnapshot?.packaging_cost.toFixed(2)} €</span>
          </div>
        </div>

        {/* KPI 2: Margen Bruto Local Actual */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Margen Bruto ({currentLoc?.city})</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">
            {refPricingCurrentLoc?.gross_margin_amount.toFixed(2)} €{' '}
            <span className="text-sm font-semibold text-emerald-600">
              ({refPricingCurrentLoc?.margin_percentage.toFixed(1)}%)
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-2">
            PVP: <span className="font-semibold text-slate-700">{refPricingCurrentLoc?.sale_price.toFixed(2)} €</span> · Food Cost: {refPricingCurrentLoc?.food_cost_percentage.toFixed(1)}%
          </div>
        </div>

        {/* KPI 3: Artículos de Inventario */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Artículos en Inventario</span>
            <Boxes className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {items.length}{' '}
            <span className="text-xs font-normal text-slate-500">artículos con lote</span>
          </div>
          <div className="text-xs mt-2">
            {lowStockItems.length > 0 ? (
              <span className="text-amber-700 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                {lowStockItems.length} por debajo del stock mínimo
              </span>
            ) : (
              <span className="text-slate-500">Todos los niveles en rango óptimo</span>
            )}
          </div>
        </div>

        {/* KPI 4: Ventas y Promociones Activas */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Ventas TPV & Ofertas</span>
            <Tag className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {tickets.length} <span className="text-xs font-normal text-slate-500">tickets emitidos</span>
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {promotions.filter((p) => p.is_active).length} promociones activas vigentes
          </div>
        </div>
      </div>

      {/* Sección Caso de Estudio Normalizado: Pizza Barbacoa */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Ejemplo del Modelo Normalizado
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              Pizza Barbacoa (Categoría: Pizzas)
            </h2>
            <p className="text-xs text-slate-500">
              Desacoplamiento estricto: Categoría → Producto de Venta → Variantes → Receta versionada → Escandallo por local.
            </p>
          </div>
          <button
            onClick={() => setCurrentView('cost_snapshots')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Ver Escandallo Completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grid de variantes de Pizza Barbacoa con sus costes y márgenes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {variants
            .filter((v) => v.product_id === 'prd_pizza_barbacoa')
            .map((variant) => {
              const precioCentro = variant.prices_by_location['loc_centro'];
              const precioPlaya = variant.prices_by_location['loc_playa'];
              const isMediana = variant.id === 'var_barbacoa_mediana';
              const coste = isMediana ? 4.38 : 6.84;
              const margenCentro = precioCentro - coste;
              const margenPlaya = precioPlaya - coste;

              return (
                <div
                  key={variant.id}
                  className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {variant.variant_name}
                      </h3>
                      <div className="text-xs text-slate-500">
                        {variant.size} · {variant.portions} porciones · {variant.reference_weight_g} g
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Coste de Receta</div>
                      <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                        {coste.toFixed(2)} €
                      </div>
                    </div>
                  </div>

                  {/* Comparador de Precios por Local */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
                    <div className="bg-white p-2.5 rounded border border-slate-200/60">
                      <div className="text-slate-500 font-medium">Local Centro</div>
                      <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                        {precioCentro.toFixed(2)} €
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                        Margen: +{margenCentro.toFixed(2)} € ({((margenCentro / precioCentro) * 100).toFixed(1)}%)
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded border border-slate-200/60">
                      <div className="text-slate-500 font-medium">Local Playa</div>
                      <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                        {precioPlaya.toFixed(2)} €
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                        Margen: +{margenPlaya.toFixed(2)} € ({((margenPlaya / precioPlaya) * 100).toFixed(1)}%)
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Acceso Rápido a Flujos Clave */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => setCurrentView('pos_sales')}
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors mb-3">
            <Receipt className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">TPV con Modificadores</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Vende Pizza Barbacoa, añade "+ Extra Mozzarella" o quita "- Sin Cebolla". Deducción de ingredientes en tiempo real.
          </p>
        </div>

        <div
          onClick={() => setCurrentView('promotions')}
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors mb-3">
            <Tag className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Promociones & Cupones</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Ofertas 20%, precios fijos a 9,90 €, 2x1 en familiares y generación de cupones nominales para campañas.
          </p>
        </div>

        <div
          onClick={() => setCurrentView('invoices_purchasing')}
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-3">
            <Boxes className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Compras & Factura FAC-2026-088</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Recepciona bolsas de Mozzarella rallada 2kg de Lácteos del Norte, actualiza stock y recálculo de PMP.
          </p>
        </div>
      </div>
    </div>
  );
};
