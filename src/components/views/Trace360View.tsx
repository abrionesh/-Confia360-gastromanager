import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  FileSpreadsheet,
  Boxes,
  ChefHat,
  ShoppingBag,
  Split,
  Store,
  Receipt,
  Tag,
  History,
  CheckCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export const Trace360View: React.FC = () => {
  const {
    invoices,
    items,
    recipes,
    recipeLines,
    products,
    variants,
    costSnapshots,
    tickets,
    promotions,
    auditLogs,
    traceEntity,
    setCurrentView,
  } = useApp();

  // Caso representativo por defecto: Pizza Barbacoa & Mozzarella
  const sampleInvoice = invoices[0]; // FAC-2026-088
  const sampleItem = items.find((i) => i.id === 'itm_mozzarella') || items[0];
  const sampleRecipe = recipes.find((r) => r.id === 'rcp_barbacoa_mediana_v3') || recipes[0];
  const sampleProduct = products.find((p) => p.id === 'prd_pizza_barbacoa') || products[0];
  const sampleVariant = variants.find((v) => v.id === 'var_barbacoa_mediana') || variants[0];
  const sampleSnapshot = costSnapshots[0];
  const sampleTicket = tickets[0];
  const samplePromo = promotions[0];

  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      stepNumber: 1,
      title: 'Factura Recibida',
      subtitle: sampleInvoice.invoice_number,
      icon: FileSpreadsheet,
      viewTarget: 'invoices_purchasing',
      badge: 'Albarán ALB-1049',
      details: {
        'Nº Factura': sampleInvoice.invoice_number,
        'Proveedor': 'Lácteos del Norte S.L.',
        'Fecha Recepción': sampleInvoice.date,
        'Importe Total': `${sampleInvoice.total_amount.toFixed(2)} €`,
        'Estado': 'Recepcionada y contabilizada en almacén',
      },
      explanation:
        'La mercancía ingresa con factura y albarán de compra. Garantiza el origen mercantil y fiscal del lote alimentario.',
    },
    {
      stepNumber: 2,
      title: 'Línea de Factura',
      subtitle: 'Entrada 40 kg Mozzarella',
      icon: FileSpreadsheet,
      viewTarget: 'invoices_purchasing',
      badge: '5,70 €/kg',
      details: {
        'Artículo facturado': sampleItem.name,
        'Cantidad neta': '40,0 kg (20 bolsas de 2 kg)',
        'Precio compra unitario': '5,70 € / kg',
        'Subtotal línea': '228,00 €',
        'Destino almacén': 'Local Centro - Cámara Fría 1',
      },
      explanation:
        'Cada línea de factura desglosa el producto específico, cantidad recibida y precio de compra negociado.',
    },
    {
      stepNumber: 3,
      title: 'Artículo Comprado',
      subtitle: sampleItem.name,
      icon: Boxes,
      viewTarget: 'items_inventory',
      badge: sampleItem.code,
      details: {
        'Código Artículo': sampleItem.code,
        'EAN / Barcode': sampleItem.barcode,
        'Familia compra': sampleItem.purchase_family,
        'Alérgenos': sampleItem.allergens.join(', '),
        'Unidad de medida': sampleItem.unit_of_measure,
      },
      explanation:
        'Entidad "items": normalizada para gestión de almacén, especificaciones técnicas y requerimientos higiénicos sanitarios.',
    },
    {
      stepNumber: 4,
      title: 'Stock, Lotes & Caducidad',
      subtitle: `Lote ${sampleItem.active_batch}`,
      icon: Boxes,
      viewTarget: 'items_inventory',
      badge: `Cad. ${sampleItem.expiration_date}`,
      details: {
        'Lote activo sanitario': sampleItem.active_batch,
        'Fecha de caducidad': sampleItem.expiration_date,
        'Stock actual Centro': `${sampleItem.stock_by_location['loc_centro']} kg`,
        'Coste PMP ponderado': `${sampleItem.average_cost.toFixed(2)} €/kg`,
        'Ubicación en cocina': sampleItem.warehouse_location,
      },
      explanation:
        'Garantiza trazabilidad sanitaria ascendente y descendente (HACCP) vinculada a cada movimiento de almacén.',
    },
    {
      stepNumber: 5,
      title: 'Recetas que lo Consumen',
      subtitle: '2 recetas vinculadas',
      icon: ChefHat,
      viewTarget: 'recipes',
      badge: '140g por pizza',
      details: {
        'Receta principal': sampleRecipe.name,
        'Dosificación receta': '140 g netos de mozzarella rallada',
        'Merma de horneado': '1.5% merma técnica',
        'Coste aportado': '0,81 € en receta',
        'Otras recetas': 'Pizza Cuatro Quesos DOC (120g)',
      },
      explanation:
        'El artículo no se vende suelto; se transforma a través de recetas donde se especifica cantidad, orden y merma.',
    },
    {
      stepNumber: 6,
      title: 'Receta Operativa',
      subtitle: sampleRecipe.name,
      icon: ChefHat,
      viewTarget: 'recipes',
      badge: `Versión ${sampleRecipe.version}`,
      details: {
        'Código técnico': sampleRecipe.code,
        'Versión vigente': sampleRecipe.version,
        'Nº ingredientes': '7 ingredientes (masa, tomate, mozzarella, pollo, bacon, cebolla, bbq)',
        'Tiempo elaboración': `${sampleRecipe.prep_time_minutes} minutos`,
        'Coste total receta': `${sampleSnapshot.total_cost.toFixed(2)} €`,
      },
      explanation:
        'Define el protocolo de cocina, orden de montaje, horneado en piedra a 340°C y cálculo vivo de coste de producción.',
    },
    {
      stepNumber: 7,
      title: 'Producto de Venta Asociado',
      subtitle: sampleProduct.commercial_name,
      icon: ShoppingBag,
      viewTarget: 'sellable_products',
      badge: sampleProduct.internal_code,
      details: {
        'Código comercial': sampleProduct.internal_code,
        'Nombre en carta': sampleProduct.commercial_name,
        'Categoría comercial': 'Pizzas (CAT-PIZ)',
        'Canales de venta': sampleProduct.sales_channels.join(', '),
        'Estado publicación': 'Publicado en carta activa',
      },
      explanation:
        'Entidad "sellable_products": representa el concepto gastronómico que el cliente reconoce en carta.',
    },
    {
      stepNumber: 8,
      title: 'Variante Comercial',
      subtitle: sampleVariant.variant_name,
      icon: Split,
      viewTarget: 'product_variants',
      badge: sampleVariant.size,
      details: {
        'Variante': sampleVariant.variant_name,
        'Diámetro / Tamaño': sampleVariant.size,
        'Porciones': `${sampleVariant.portions} porciones`,
        'Peso referencia': `${sampleVariant.reference_weight_g} g`,
        'Receta asociada': sampleRecipe.name,
      },
      explanation:
        'Entidad "product_variants": permite múltiples tamaños (Mediana vs Familiar) vinculando cada uno a su propia receta y precio.',
    },
    {
      stepNumber: 9,
      title: 'Precios por Local & Canal',
      subtitle: 'Centro: 12,90 € | Playa: 13,50 €',
      icon: Store,
      viewTarget: 'cost_snapshots',
      badge: 'Tarifa diferenciada',
      details: {
        'Precio Local Centro': '12,90 € (Gran Vía, Madrid)',
        'Precio Local Playa': '13,50 € (Puerto, Valencia)',
        'Coste de producción': `${sampleSnapshot.total_cost.toFixed(2)} €`,
        'Canales habilitados': 'Sala, Takeaway, Delivery propio, Glovo',
      },
      explanation:
        'Diferenciación geográfica y de canal para absorber costes operativos de alquiler o comisiones de reparto.',
    },
    {
      stepNumber: 10,
      title: 'Ventas & Margen Bruto',
      subtitle: 'Margen Centro: 8,52 € (66,0%)',
      icon: TrendingUp,
      viewTarget: 'pos_sales',
      badge: 'Food Cost 33,95%',
      details: {
        'PVP Centro': '12,90 €',
        'Coste total escandallo': `${sampleSnapshot.total_cost.toFixed(2)} €`,
        'Margen bruto en euros': `+${(12.90 - sampleSnapshot.total_cost).toFixed(2)} € por pizza`,
        '% Margen sobre venta': '66,05%',
        'Último ticket TPV': '#TK-10442 (1 unidad + extra mozzarella)',
      },
      explanation:
        'Al completarse la venta en el TPV, el sistema descuenta automáticamente la cantidad exacta de ingredientes de la receta.',
    },
    {
      stepNumber: 11,
      title: 'Campañas, Cupones & Marketing',
      subtitle: samplePromo.name,
      icon: Tag,
      viewTarget: 'promotions',
      badge: 'PIZZA20',
      details: {
        'Campaña activa': samplePromo.name,
        'Tipo oferta': '20% de descuento en categoría Pizzas',
        'Vinculación': 'Categoría Pizzas y producto Pizza Barbacoa',
        'Cupones únicos emitidos': 'Lote PIZZA20-OCT y GASTRO-VIP',
        'Impacto en volumen': `${samplePromo.total_uses_count} pizzas vendidas bajo campaña`,
      },
      explanation:
        'El marketing se vincula estrictamente a productos de venta o categorías comerciales, nunca a ingredientes directos.',
    },
    {
      stepNumber: 12,
      title: 'Documentos & Auditoría Oficial',
      subtitle: 'Escandallo y Trazabilidad Validada',
      icon: History,
      viewTarget: 'audit_logs',
      badge: 'Aprobado Dirección',
      details: {
        'Escandallo ID': sampleSnapshot.id,
        'Auditor responsable': sampleSnapshot.calculated_by,
        'Registro sanitario': 'Traza completa desde factura FAC-2026-088',
        'Certificación HACCP': 'Lote L-2026-44B auditado sin incidencias',
        'Estado final': 'Auditado y archivado de forma inmutable',
      },
      explanation:
        'Cierre de la cadena: registro de auditoría legal y financiera que conecta la factura de compra con el ticket de venta final.',
    },
  ];

  const currentStep = steps[activeStep];
  const StepIcon = currentStep.icon;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            <span>Trazabilidad y Flujo 360° Completo</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Navegación 360°: Factura de Compra a Ticket y Auditoría
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Recorre la cadena completa de trazabilidad técnica, operativa, económica y de marketing especificada en el modelo normalizado.
          </p>
        </div>
      </div>

      {/* Pipeline Interactivo de Pasos (Timeline horizontal scrollable) */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs overflow-x-auto">
        <div className="flex items-center min-w-[900px] justify-between relative py-2">
          {/* Línea conectora */}
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-slate-200 z-0" />

          {steps.map((st, idx) => {
            const isCurrent = activeStep === idx;
            const isPassed = activeStep > idx;

            return (
              <button
                key={st.stepNumber}
                onClick={() => setActiveStep(idx)}
                className="relative z-10 flex flex-col items-center group cursor-pointer"
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isCurrent
                      ? 'bg-slate-900 text-white ring-4 ring-slate-900/10 shadow-sm scale-110'
                      : isPassed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-600 border border-slate-300 group-hover:border-slate-400'
                  }`}
                >
                  {isPassed ? <CheckCircle className="w-4 h-4" /> : st.stepNumber}
                </div>
                <div className="text-center mt-2 max-w-[80px]">
                  <span
                    className={`block text-[11px] font-semibold truncate ${
                      isCurrent ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {st.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tarjeta de Detalle del Paso Activo de la Cadena */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <StepIcon className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Paso {currentStep.stepNumber} de 12 en la Cadena 360°
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                {currentStep.title} · <span className="text-slate-600 font-normal">{currentStep.subtitle}</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView(currentStep.viewTarget)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <span>Abrir Módulo ({currentStep.title})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Explicación Técnica del Paso */}
        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed">
          <span className="font-semibold text-slate-900 block mb-1">
            Función en la Arquitectura Normalizada:
          </span>
          {currentStep.explanation}
        </div>

        {/* Datos Reales Conectados */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Datos Reales Vinculados en este Eslabón
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {Object.entries(currentStep.details).map(([key, val]) => (
              <div
                key={key}
                className="p-3 bg-white rounded-lg border border-slate-200/80 shadow-2xs space-y-1"
              >
                <span className="text-slate-500 text-[11px] block">{key}</span>
                <span className="font-bold text-slate-900 font-mono text-xs block">
                  {val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Navegación Anterior / Siguiente Paso */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
          <button
            disabled={activeStep === 0}
            onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
            className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg font-medium cursor-pointer"
          >
            ← Paso Anterior
          </button>

          <span className="text-slate-500 font-mono text-[11px]">
            {activeStep + 1} de {steps.length} eslabones
          </span>

          <button
            disabled={activeStep === steps.length - 1}
            onClick={() => setActiveStep((prev) => Math.min(steps.length - 1, prev + 1))}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg font-semibold cursor-pointer shadow-xs"
          >
            Siguiente Paso →
          </button>
        </div>
      </div>
    </div>
  );
};
