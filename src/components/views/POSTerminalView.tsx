import React, { useState } from 'react';
import { useApp, CartItem } from '../../context/AppContext';
import { availableModifiers } from '../../data/initialData';
import { RecipeModifier } from '../../types/schema';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Tag,
  CheckCircle,
  Receipt,
  Store,
  Utensils,
  AlertCircle,
  Flame,
} from 'lucide-react';

export const POSTerminalView: React.FC = () => {
  const {
    products,
    variants,
    locations,
    currentLocationId,
    setCurrentLocationId,
    currentChannel,
    setCurrentChannel,
    applyPromotionsToCart,
    processSale,
    tickets,
    getItemById,
  } = useApp();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(variants[0]?.id || '');
  const [selectedModifiers, setSelectedModifiers] = useState<RecipeModifier[]>([]);
  const [couponInput, setCouponInput] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<string>('');
  const [lastTicket, setLastTicket] = useState<any>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');

  const currentVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];
  const currentProduct = currentVariant
    ? products.find((p) => p.id === currentVariant.product_id)
    : undefined;

  // Modificadores toggle
  const toggleModifier = (mod: RecipeModifier) => {
    if (selectedModifiers.some((m) => m.id === mod.id)) {
      setSelectedModifiers(selectedModifiers.filter((m) => m.id !== mod.id));
    } else {
      setSelectedModifiers([...selectedModifiers, mod]);
    }
  };

  // Añadir al carrito
  const handleAddToCart = () => {
    if (!currentVariant) return;

    // Buscar si ya existe la misma variante con los mismos modificadores
    const existingIndex = cart.findIndex(
      (ci) =>
        ci.variantId === currentVariant.id &&
        ci.modifiers.length === selectedModifiers.length &&
        ci.modifiers.every((m) => selectedModifiers.some((sm) => sm.id === m.id))
    );

    if (existingIndex >= 0) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          variantId: currentVariant.id,
          quantity: 1,
          modifiers: [...selectedModifiers],
        },
      ]);
    }

    // Resetear modificadores seleccionados para el siguiente item
    setSelectedModifiers([]);
  };

  const handleUpdateQuantity = (index: number, delta: number) => {
    const updated = [...cart];
    const newQty = updated[index].quantity + delta;
    if (newQty <= 0) {
      updated.splice(index, 1);
    } else {
      updated[index].quantity = newQty;
    }
    setCart(updated);
  };

  const handleRemoveItem = (index: number) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
  };

  // Cálculo de totales y promociones aplicadas
  const cartCalculation = applyPromotionsToCart(
    cart,
    currentLocationId,
    currentChannel,
    appliedCoupon
  );

  // Cobrar
  const handleCheckout = (paymentMethod: 'card' | 'cash' | 'delivery_online') => {
    const result = processSale(cart, paymentMethod, appliedCoupon);
    if (result.success && result.ticket) {
      setLastTicket(result.ticket);
      setSuccessMessage(
        `¡Venta ${result.ticket.ticket_number} completada! Ingredientes descontados de inventario con éxito.`
      );
      setCart([]);
      setAppliedCoupon('');
      setCouponInput('');
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            8. Ventas & TPV · pos_sale_lines / sales_line_items
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Terminal Punto de Venta (TPV) & Descuento de Stock
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            La venta se vincula al producto o variante (nunca al ingrediente). Al cobrar, descuenta automáticamente materias primas de la receta y modificadores.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Catálogo de Variantes & Modificadores (7 columnas) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Selector de Producto / Variante */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              1. Seleccionar Producto & Variante Comercial
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {variants.map((v) => {
                const prod = products.find((p) => p.id === v.product_id);
                const price = v.prices_by_location[currentLocationId] || 12.90;
                const isSelected = selectedVariantId === v.id;

                return (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`p-3.5 rounded-lg border transition-all cursor-pointer text-xs ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="text-[11px] text-slate-500">{prod?.commercial_name}</div>
                    <div className="font-bold text-slate-900 text-sm mt-0.5">
                      {v.variant_name}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {v.size} · {v.portions} porciones
                    </div>
                    <div className="pt-2 border-t border-slate-200/60 mt-2 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">PVP {locations.find(l=>l.id===currentLocationId)?.city}:</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums text-sm">
                        {price.toFixed(2)} €
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Configuración de Modificadores de Venta */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  2. Modificadores de Receta (Personalización en Ticket)
                </h2>
                <p className="text-xs text-slate-500">
                  Añaden, reemplazan o retiran ingredientes de la receta, recalculando coste y stock.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {availableModifiers.map((mod) => {
                const isChecked = selectedModifiers.some((m) => m.id === mod.id);
                return (
                  <button
                    key={mod.id}
                    onClick={() => toggleModifier(mod)}
                    className={`p-3 rounded-lg border text-left text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      isChecked
                        ? 'border-amber-600 bg-amber-50/60 text-amber-950 font-semibold'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{mod.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Impacto coste: {mod.cost_impact >= 0 ? `+${mod.cost_impact.toFixed(2)}` : mod.cost_impact.toFixed(2)} €
                      </div>
                    </div>
                    <div className="font-mono font-bold tabular-nums">
                      {mod.price_impact > 0 ? `+${mod.price_impact.toFixed(2)} €` : '0,00 €'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Botón para agregar al ticket */}
            <div className="pt-2">
              <button
                onClick={handleAddToCart}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  Agregar {currentVariant?.variant_name} al Ticket (
                  {(
                    (currentVariant?.prices_by_location[currentLocationId] || 12.90) +
                    selectedModifiers.reduce((acc, m) => acc + m.price_impact, 0)
                  ).toFixed(2)}{' '}
                  €)
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Ticket en Vivo & Carrito (5 columnas) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-5 shadow-xs sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Ticket de Venta Actual
              </h2>
              <div className="text-[11px] text-slate-500">
                {locations.find((l) => l.id === currentLocationId)?.name} · Canal {currentChannel}
              </div>
            </div>
            <Receipt className="w-4 h-4 text-slate-400" />
          </div>

          {/* Líneas de Ticket */}
          <div className="space-y-3 min-h-[160px] max-h-[300px] overflow-y-auto">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 italic">
                El ticket está vacío. Selecciona un producto para comenzar.
              </div>
            ) : (
              cart.map((item, idx) => {
                const variant = variants.find((v) => v.id === item.variantId);
                const basePrice = variant?.prices_by_location[currentLocationId] || 12.90;
                const modTotal = item.modifiers.reduce((acc, m) => acc + m.price_impact, 0);
                const unitPrice = basePrice + modTotal;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{variant?.variant_name}</span>
                      <span className="font-mono tabular-nums">{lineTotal.toFixed(2)} €</span>
                    </div>

                    {/* Modificadores aplicados */}
                    {item.modifiers.length > 0 && (
                      <div className="text-[11px] text-amber-800 space-y-0.5">
                        {item.modifiers.map((m) => (
                          <div key={m.id}>
                            • {m.label}{' '}
                            {m.price_impact > 0 && `(+${m.price_impact.toFixed(2)} €)`}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Control de cantidad */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/40 text-[11px]">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateQuantity(idx, -1)}
                          className="w-5 h-5 bg-white border border-slate-300 rounded flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3 text-slate-600" />
                        </button>
                        <span className="font-mono font-bold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(idx, 1)}
                          className="w-5 h-5 bg-white border border-slate-300 rounded flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-slate-600" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(idx)}
                        className="text-slate-400 hover:text-red-600 cursor-pointer p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Aplicación de Cupón / Campaña */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <label className="block text-[11px] font-semibold text-slate-600">
              ¿Tienes un Cupón de Promoción?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="ej. PIZZA20 o GASTRO-VIP-782"
                className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
              <button
                onClick={() => setAppliedCoupon(couponInput.trim())}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Aplicar
              </button>
            </div>
            {appliedCoupon && (
              <div className="text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Cupón "{appliedCoupon}" activo</span>
              </div>
            )}
          </div>

          {/* Desglose Económico & Descuentos */}
          <div className="space-y-1.5 pt-3 border-t border-slate-200 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Subtotal Bruto:</span>
              <span className="font-mono tabular-nums">{cartCalculation.subtotal.toFixed(2)} €</span>
            </div>

            {cartCalculation.discounts.map((disc, idx) => (
              <div key={idx} className="flex items-center justify-between text-emerald-700 font-medium">
                <span className="truncate pr-2">Descuento ({disc.promotionName}):</span>
                <span className="font-mono tabular-nums whitespace-nowrap">-{disc.amount.toFixed(2)} €</span>
              </div>
            ))}

            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>IVA Incluido (10%):</span>
              <span className="font-mono tabular-nums">
                {(cartCalculation.finalTotal * 0.1).toFixed(2)} €
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-900 font-bold text-base pt-2 border-t border-slate-200">
              <span>Total a Cobrar:</span>
              <span className="font-mono tabular-nums text-lg text-slate-950">
                {cartCalculation.finalTotal.toFixed(2)} €
              </span>
            </div>
          </div>

          {/* Botones de Cobro con Descuento Real de Stock */}
          <div className="space-y-2 pt-2">
            <button
              disabled={cart.length === 0}
              onClick={() => handleCheckout('card')}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              Cobrar con Tarjeta ({cartCalculation.finalTotal.toFixed(2)} €)
            </button>
            <button
              disabled={cart.length === 0}
              onClick={() => handleCheckout('cash')}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Cobrar en Efectivo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
