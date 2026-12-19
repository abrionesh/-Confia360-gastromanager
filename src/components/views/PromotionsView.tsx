import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Promotion, PromotionType, PromotionScope, CouponCode, SocialReview } from '../../types/schema';
import {
  Tag,
  Plus,
  Percent,
  Calendar,
  Clock,
  Store,
  Utensils,
  Copy,
  Check,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Ticket,
  TrendingUp,
  Share2,
  MessageSquare,
  Star,
  ExternalLink,
  Send,
  Eye,
  BarChart3,
  Flame,
} from 'lucide-react';

export const PromotionsView: React.FC = () => {
  const {
    promotions,
    coupons,
    reviews,
    categories,
    products,
    variants,
    locations,
    addPromotion,
    togglePromotionActive,
    deletePromotion,
    generateCoupons,
    generateCampaignCreatives,
    respondToReview,
    generateReviewSuggestion,
    getProductById,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'promotions' | 'tracking' | 'coupons' | 'reviews'>('promotions');
  const [modalOpen, setModalOpen] = useState(false);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [creativesModalOpen, setCreativesModalOpen] = useState(false);
  const [selectedPromoForCreatives, setSelectedPromoForCreatives] = useState<Promotion | null>(null);
  const [selectedPromoForCoupons, setSelectedPromoForCoupons] = useState<Promotion | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Estado para gestión de reseñas
  const [selectedReview, setSelectedReview] = useState<SocialReview | null>(null);
  const [responseText, setResponseText] = useState<string>('');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'responded'>('all');

  // Formulario de Nueva Promoción
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formType, setFormType] = useState<PromotionType>('percentage');
  const [formValue, setFormValue] = useState<number>(20);
  const [formScope, setFormScope] = useState<PromotionScope>('category');
  const [formTargetCategory, setFormTargetCategory] = useState<string>(categories[0]?.id || '');
  const [formTargetProduct, setFormTargetProduct] = useState<string>(products[0]?.id || '');
  const [formTargetVariant, setFormTargetVariant] = useState<string>(variants[0]?.id || '');
  const [formLocations, setFormLocations] = useState<string[]>([]);
  const [formChannels, setFormChannels] = useState<string[]>([]);
  const [formValidFrom, setFormValidFrom] = useState('2026-10-01');
  const [formValidUntil, setFormValidUntil] = useState('2026-12-31');
  const [formTimeStart, setFormTimeStart] = useState('');
  const [formTimeEnd, setFormTimeEnd] = useState('');
  const [formCouponRequired, setFormCouponRequired] = useState(false);
  const [formCouponPrefix, setFormCouponPrefix] = useState('PROMO');

  // Formulario Generación de Cupones en Lote
  const [couponCount, setCouponCount] = useState<number>(5);
  const [couponPrefix, setCouponPrefix] = useState<string>('OFERTA');
  const [couponMaxUses, setCouponMaxUses] = useState<number>(1);

  const handleOpenCreate = () => {
    setFormName('');
    setFormDesc('');
    setFormType('percentage');
    setFormValue(20);
    setFormScope('category');
    setFormTargetCategory(categories[0]?.id || '');
    setFormTargetProduct(products[0]?.id || '');
    setFormTargetVariant(variants[0]?.id || '');
    setFormLocations([]);
    setFormChannels([]);
    setFormValidFrom('2026-10-01');
    setFormValidUntil('2026-12-31');
    setFormTimeStart('');
    setFormTimeEnd('');
    setFormCouponRequired(false);
    setFormCouponPrefix('PROMO');
    setModalOpen(true);
  };

  const handleSavePromotion = () => {
    if (!formName.trim()) return;

    addPromotion({
      code: `PRM-${Math.floor(1000 + Math.random() * 9000)}`,
      name: formName,
      description: formDesc,
      type: formType,
      value: formValue,
      scope: formScope,
      target_category_ids: formScope === 'category' ? [formTargetCategory] : undefined,
      target_product_ids: formScope === 'product' ? [formTargetProduct] : undefined,
      target_variant_ids: formScope === 'variant' ? [formTargetVariant] : undefined,
      applicable_location_ids: formLocations,
      applicable_channels: formChannels as any,
      valid_from: formValidFrom,
      valid_until: formValidUntil,
      active_days_of_week: [1, 2, 3, 4, 5, 6, 7],
      time_start: formTimeStart || undefined,
      time_end: formTimeEnd || undefined,
      is_active: true,
      coupon_required: formCouponRequired,
      coupon_prefix: formCouponPrefix,
      max_uses: 500,
    });

    setModalOpen(false);
  };

  const handleOpenCreatives = (promo: Promotion) => {
    // Si no tiene creatividades generadas, generarlas
    if (!promo.meta_campaign || !promo.google_campaign) {
      generateCampaignCreatives(promo.id);
    }
    const freshPromo = promotions.find((p) => p.id === promo.id) || promo;
    setSelectedPromoForCreatives(freshPromo);
    setCreativesModalOpen(true);
  };

  const handleOpenCouponGenerator = (promo: Promotion) => {
    setSelectedPromoForCoupons(promo);
    setCouponPrefix(promo.coupon_prefix || 'CUPON');
    setCouponCount(5);
    setCouponMaxUses(1);
    setCouponModalOpen(true);
  };

  const handleGenerateCoupons = () => {
    if (!selectedPromoForCoupons) return;
    generateCoupons(
      selectedPromoForCoupons.id,
      couponCount,
      couponPrefix,
      couponMaxUses
    );
    setCouponModalOpen(false);
    setActiveTab('coupons');
  };

  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Manejador de respuesta a reseña
  const handleSelectReviewForReply = (rev: SocialReview) => {
    setSelectedReview(rev);
    if (rev.response_text) {
      setResponseText(rev.response_text);
    } else {
      const suggestion = generateReviewSuggestion(rev);
      setResponseText(suggestion);
    }
  };

  const handlePublishReply = () => {
    if (!selectedReview || !responseText.trim()) return;
    respondToReview(selectedReview.id, responseText.trim());
    setSelectedReview(null);
    setResponseText('');
  };

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter === 'all') return true;
    return r.status === reviewFilter;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            9. Marketing & Fidelización · promotions, meta, google & social reviews
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Campañas Multicanal, Métricas y Gestión de Reseñas
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Generación de copys estructurados para Meta Ads (Instagram/Facebook) y Google Ads, seguimiento de ROAS y respuestas profesionales a reseñas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Segmented Tab */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs">
            <button
              onClick={() => setActiveTab('promotions')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'promotions'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ofertas ({promotions.length})
            </button>
            <button
              onClick={() => setActiveTab('tracking')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'tracking'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Seguimiento Ads & ROAS
            </button>
            <button
              onClick={() => setActiveTab('coupons')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'coupons'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cupones ({coupons.length})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'reviews'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reseñas Sociales ({reviews.length})
            </button>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Crear Oferta</span>
          </button>
        </div>
      </div>

      {/* PESTAÑA 1: OFERTAS & CONTENIDO ADS */}
      {activeTab === 'promotions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promotions.map((promo) => {
            return (
              <div
                key={promo.id}
                className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                      <span>{promo.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700 capitalize">
                        {promo.type === 'percentage' && `${promo.value}% Descuento`}
                        {promo.type === 'fixed_price' && `Precio Fijo ${promo.value.toFixed(2)} €`}
                        {promo.type === 'two_for_one' && 'Oferta 2x1'}
                        {promo.type === 'fixed_discount' && `-${promo.value.toFixed(2)} € Directo`}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {promo.name}
                    </h3>
                  </div>

                  {/* Interruptor de activación */}
                  <button
                    onClick={() => togglePromotionActive(promo.id)}
                    className="cursor-pointer"
                    title={promo.is_active ? 'Desactivar promoción' : 'Activar promoción'}
                  >
                    {promo.is_active ? (
                      <ToggleRight className="w-7 h-7 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-7 h-7 text-slate-300" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {promo.description}
                </p>

                {/* Parámetros de Ámbito y Restricciones */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/60 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="font-medium text-slate-500">Ámbito de aplicación:</span>
                    <span className="font-semibold text-slate-800 capitalize">
                      {promo.scope === 'category' && 'Toda la categoría seleccionada'}
                      {promo.scope === 'product' && 'Producto específico'}
                      {promo.scope === 'variant' && 'Variante específica'}
                      {promo.scope === 'all' && 'Toda la carta / pedido'}
                    </span>
                  </div>

                  {promo.time_start && promo.time_end && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-medium text-slate-500">Horario Happy Hour:</span>
                      <span className="font-mono font-bold text-amber-800">
                        {promo.time_start} - {promo.time_end}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="font-medium text-slate-500">Vigencia:</span>
                    <span className="font-mono text-slate-700">
                      {promo.valid_from} al {promo.valid_until}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="font-medium text-slate-500">Locales:</span>
                    <span>
                      {promo.applicable_location_ids.length > 0
                        ? promo.applicable_location_ids
                            .map((lid) => locations.find((l) => l.id === lid)?.city)
                            .join(', ')
                        : 'Todos los locales'}
                    </span>
                  </div>
                </div>

                {/* Botón de Creatividades Meta & Google */}
                <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200/70 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-amber-950 block">
                      Contenidos Meta & Google Ads
                    </span>
                    <span className="text-[11px] text-amber-800">
                      Copys para Instagram Reels, Feed, Facebook y Google Search
                    </span>
                  </div>

                  <button
                    onClick={() => handleOpenCreatives(promo)}
                    className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-md font-semibold transition-colors cursor-pointer text-xs flex items-center gap-1.5 shadow-2xs"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Ver Creatividades</span>
                  </button>
                </div>

                {/* Acciones y métricas */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="text-slate-500">
                    Usos acumulados:{' '}
                    <span className="font-bold text-slate-900 font-mono tabular-nums">
                      {promo.total_uses_count}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenCouponGenerator(promo)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-md transition-colors cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Generar Cupones</span>
                    </button>
                    <button
                      onClick={() => deletePromotion(promo.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                      title="Eliminar promoción"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PESTAÑA 2: SEGUIMIENTO DE CAMPAÑAS & ROAS */}
      {activeTab === 'tracking' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 uppercase font-semibold">Inversión Publicitaria Total</span>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-1">
                {promotions.reduce((acc, p) => acc + (p.performance_tracking?.spend_euros || 0), 0).toFixed(2)} €
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Meta Ads + Google Ads</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 uppercase font-semibold">Ingresos Atribuidos</span>
              <div className="text-2xl font-bold font-mono text-emerald-700 tabular-nums mt-1">
                {promotions.reduce((acc, p) => acc + (p.performance_tracking?.attributed_revenue_euros || 0), 0).toFixed(2)} €
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Ventas TPV con cupón o promo</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 uppercase font-semibold">ROAS Medio de Campaña</span>
              <div className="text-2xl font-bold font-mono text-amber-800 tabular-nums mt-1">
                5.14x
              </div>
              <span className="text-[11px] text-emerald-700 font-medium mt-1 block">+514% retorno sobre gasto ad</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 uppercase font-semibold">Pizzas Vendidas en Campaña</span>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-1">
                {promotions.reduce((acc, p) => acc + (p.performance_tracking?.attributed_sales_count || 0), 0)} uds
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Pedidos finalizados en TPV</span>
            </div>
          </div>

          {/* Tabla de Rendimiento por Campaña */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Rendimiento y Retorno de Inversión por Campaña (Meta & Google)
                </h3>
                <p className="text-xs text-slate-500">
                  Métricas de conversión directa vinculadas al escandallo de coste y margen del producto.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Campaña Comercial</th>
                    <th className="py-3 px-3 text-right">Impresiones</th>
                    <th className="py-3 px-3 text-right">Clics (CTR)</th>
                    <th className="py-3 px-3 text-right">Inversión</th>
                    <th className="py-3 px-3 text-right">Ventas TPV</th>
                    <th className="py-3 px-3 text-right">Ingresos</th>
                    <th className="py-3 px-4 text-right">ROAS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {promotions.map((p) => {
                    const metrics = p.performance_tracking || {
                      impressions: 12000,
                      clicks: 650,
                      spend_euros: 95.0,
                      attributed_sales_count: 32,
                      attributed_revenue_euros: 412.8,
                      roas: 4.35,
                    };
                    const ctr = ((metrics.clicks / metrics.impressions) * 100).toFixed(2);

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-[11px] font-mono text-slate-400">{p.code}</div>
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                          {metrics.impressions.toLocaleString()}
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                          {metrics.clicks.toLocaleString()}{' '}
                          <span className="text-[11px] text-slate-400">({ctr}%)</span>
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                          {metrics.spend_euros.toFixed(2)} €
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                          {metrics.attributed_sales_count} pizzas
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums text-emerald-700">
                          {metrics.attributed_revenue_euros.toFixed(2)} €
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-amber-800 text-sm">
                          {metrics.roas.toFixed(2)}x
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 3: CUPONES ÚNICOS */}
      {activeTab === 'coupons' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Códigos de Cupón Únicos para Campañas de Marketing
              </h3>
              <p className="text-xs text-slate-500">
                Códigos nominativos para influencers, newsletters o promociones directas con límite de canje.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Código de Cupón</th>
                  <th className="py-3 px-4">Promoción Vinculada</th>
                  <th className="py-3 px-4">Asignado a</th>
                  <th className="py-3 px-4 text-center">Canjes / Límite</th>
                  <th className="py-3 px-4">Fecha Creación</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  <th className="py-3 px-4 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((c) => {
                  const promo = promotions.find((p) => p.id === c.promotion_id);

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                        {c.code}
                      </td>

                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {promo?.name || 'Promoción general'}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {c.assigned_to_customer || 'Campaña general'}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono tabular-nums">
                        {c.times_redeemed} / {c.max_redemptions}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {c.created_at}
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold">
                        <span
                          className={
                            c.status === 'active'
                              ? 'text-emerald-700'
                              : c.status === 'used'
                              ? 'text-slate-400'
                              : 'text-red-600'
                          }
                        >
                          {c.status === 'active' ? 'Activo' : c.status === 'used' ? 'Agotado' : 'Expirado'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleCopyCode(c.code, c.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer text-xs font-medium"
                        >
                          {copiedCode === c.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-700">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PESTAÑA 4: RESEÑAS DE REDES SOCIALES Y RESPUESTAS */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Bandeja de Reseñas de Redes Sociales (Google Maps, Instagram, TripAdvisor)
              </h2>
              <p className="text-xs text-slate-500">
                Monitorea el feedback de los clientes vinculado a los productos de venta y publica respuestas profesionales de fidelización.
              </p>
            </div>

            {/* Filtro de estado */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start sm:self-auto">
              <button
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  reviewFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Todas ({reviews.length})
              </button>
              <button
                onClick={() => setReviewFilter('pending')}
                className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  reviewFilter === 'pending' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Pendientes ({reviews.filter((r) => r.status === 'pending').length})
              </button>
              <button
                onClick={() => setReviewFilter('responded')}
                className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  reviewFilter === 'responded' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Respondidas ({reviews.filter((r) => r.status === 'responded').length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReviews.map((rev) => {
              const product = rev.mentioned_product_id ? getProductById(rev.mentioned_product_id) : undefined;
              const loc = locations.find((l) => l.id === rev.location_id);

              return (
                <div
                  key={rev.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                          {rev.avatar_initials}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-xs">
                            {rev.customer_name}
                          </div>
                          <div className="text-[11px] text-slate-500 capitalize">
                            {rev.platform.replace('_', ' ')} · {loc?.name}
                          </div>
                        </div>
                      </div>

                      {/* Estrellas */}
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200/60">
                      "{rev.review_text}"
                    </p>

                    {product && (
                      <div className="text-[11px] text-slate-500">
                        Producto mencionado:{' '}
                        <span className="font-semibold text-slate-800">
                          {product.commercial_name}
                        </span>
                      </div>
                    )}

                    {/* Respuesta previa si existe */}
                    {rev.response_text && (
                      <div className="p-3 bg-emerald-50/70 rounded-lg border border-emerald-200/80 text-xs space-y-1">
                        <div className="flex items-center justify-between text-emerald-800 font-semibold text-[11px]">
                          <span>Respuesta Oficial Publicada:</span>
                          <span className="font-mono text-[10px] text-emerald-700">{rev.responded_at}</span>
                        </div>
                        <p className="text-emerald-950 leading-relaxed text-[11px]">
                          {rev.response_text}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Botón para Responder o Editar */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 font-mono">
                      {rev.date}
                    </span>

                    <button
                      onClick={() => handleSelectReviewForReply(rev)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold transition-colors cursor-pointer text-xs flex items-center gap-1.5 shadow-2xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{rev.status === 'responded' ? 'Modificar Respuesta' : 'Responder Reseña'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL DE CREATIVIDADES ADS (META & GOOGLE) */}
      {creativesModalOpen && selectedPromoForCreatives && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-200">
              <div>
                <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider block">
                  Campaña Digital Estructurada
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Creatividades para Meta (Instagram / Facebook) y Google Ads
                </h3>
                <p className="text-xs text-slate-500">
                  Oferta:{' '}
                  <span className="font-semibold text-slate-800">
                    {selectedPromoForCreatives.name}
                  </span>
                </p>
              </div>

              <button
                onClick={() => setCreativesModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* SECCIÓN 1: META ADS (INSTAGRAM & FACEBOOK) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-purple-600" />
                  <span>Meta Ads: Instagram (Feed, Reels & Stories) & Facebook</span>
                </h4>
                <button
                  onClick={() =>
                    handleCopyCode(
                      `${selectedPromoForCreatives.meta_campaign?.instagram_copy.headline}\n\n${selectedPromoForCreatives.meta_campaign?.instagram_copy.caption}\n\n${selectedPromoForCreatives.meta_campaign?.instagram_copy.hashtags.join(' ')}`,
                      'meta_all'
                    )
                  }
                  className="px-2.5 py-1 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded text-xs font-medium cursor-pointer flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedCode === 'meta_all' ? 'Copiado' : 'Copiar Copy Instagram'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Instagram Creative Box */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider block">
                    Instagram Reel / Feed (Formato: {selectedPromoForCreatives.meta_campaign?.instagram_copy.suggested_creative_format})
                  </span>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block">Titular Gancho:</span>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {selectedPromoForCreatives.meta_campaign?.instagram_copy.headline}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block">Caption / Copy Persuasivo:</span>
                    <p className="text-slate-700 leading-relaxed mt-0.5">
                      {selectedPromoForCreatives.meta_campaign?.instagram_copy.caption}
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block">Hook Visual Recomendado para Video:</span>
                    <div className="text-slate-600 italic bg-white p-2 rounded border border-slate-200/60 mt-0.5">
                      "{selectedPromoForCreatives.meta_campaign?.instagram_copy.suggested_visual_hook}"
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block">Hashtags:</span>
                    <div className="text-purple-600 font-mono text-[11px] mt-0.5">
                      {selectedPromoForCreatives.meta_campaign?.instagram_copy.hashtags.join(' ')}
                    </div>
                  </div>
                </div>

                {/* Facebook Ads Box & Targeting */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">
                    Facebook Ads Copy & Segmentación de Audiencia
                  </span>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block">Texto Principal:</span>
                    <p className="text-slate-700 leading-relaxed mt-0.5">
                      {selectedPromoForCreatives.meta_campaign?.facebook_copy.primary_text}
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block">Titular del Enlace:</span>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {selectedPromoForCreatives.meta_campaign?.facebook_copy.headline}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80">
                    <span className="text-slate-500 font-semibold text-[11px] block">Parámetros de Segmentación (Meta Ads Manager):</span>
                    <div className="mt-1 space-y-1 text-slate-600 text-[11px]">
                      <div>• Ubicaciones: {selectedPromoForCreatives.meta_campaign?.audience_targeting.locations.join(', ')}</div>
                      <div>• Edad: {selectedPromoForCreatives.meta_campaign?.audience_targeting.age_range}</div>
                      <div>• Intereses: {selectedPromoForCreatives.meta_campaign?.audience_targeting.interests.join(', ')}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECCIÓN 2: GOOGLE ADS (SEARCH & PERFORMANCE MAX) */}
            <div className="space-y-4 pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <ExternalLink className="w-4 h-4 text-emerald-600" />
                  <span>Google Ads (Search & Performance Max)</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Titulares y Descripciones Google */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Títulos (Headlines - Max 30 caracteres)
                  </span>
                  <div className="space-y-1 font-mono text-[11px]">
                    {selectedPromoForCreatives.google_campaign?.headlines.map((h, i) => (
                      <div key={i} className="flex items-center justify-between p-1.5 bg-white rounded border border-slate-200">
                        <span className="text-slate-900">{h}</span>
                        <span className="text-slate-400 text-[10px]">{h.length}/30</span>
                      </div>
                    ))}
                  </div>

                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block pt-2">
                    Descripciones (Max 90 caracteres)
                  </span>
                  <div className="space-y-1 font-mono text-[11px]">
                    {selectedPromoForCreatives.google_campaign?.descriptions.map((d, i) => (
                      <div key={i} className="p-1.5 bg-white rounded border border-slate-200">
                        <div className="text-slate-900">{d}</div>
                        <div className="text-right text-slate-400 text-[10px]">{d.length}/90</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords & Extensiones */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Palabras Clave de Alta Conversión (Keywords)
                  </span>
                  <div className="space-y-1 font-mono text-[11px]">
                    {selectedPromoForCreatives.google_campaign?.keywords.map((kw, i) => (
                      <div key={i} className="p-1.5 bg-white rounded border border-slate-200 text-slate-800">
                        "{kw}"
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 space-y-1">
                    <span className="text-slate-500 font-semibold text-[11px] block">Extensión de Promoción:</span>
                    <div className="p-2 bg-white rounded border border-slate-200 text-[11px] space-y-0.5">
                      <div className="font-bold text-slate-900">
                        {selectedPromoForCreatives.google_campaign?.promotion_extension?.item_title}
                      </div>
                      <div className="text-emerald-700 font-semibold">
                        {selectedPromoForCreatives.google_campaign?.promotion_extension?.discount_label}
                      </div>
                      <div className="text-slate-400 text-[10px]">
                        {selectedPromoForCreatives.google_campaign?.promotion_extension?.validity}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setCreativesModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Cerrar Visor de Creatividades
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE RESPUESTA A RESEÑA SOCIAL */}
      {selectedReview && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Responder Reseña de {selectedReview.customer_name}
                </h3>
                <div className="text-xs text-slate-500 capitalize">
                  {selectedReview.platform.replace('_', ' ')} · {selectedReview.rating} estrellas
                </div>
              </div>

              <button
                onClick={() => setSelectedReview(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
              "{selectedReview.review_text}"
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  Tu Respuesta Oficial:
                </label>
                <button
                  onClick={() => {
                    const suggestion = generateReviewSuggestion(selectedReview);
                    setResponseText(suggestion);
                  }}
                  className="text-amber-800 hover:text-amber-900 font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-amber-700" />
                  <span>Regenerar Sugerencia</span>
                </button>
              </div>

              <textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                rows={5}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed"
                placeholder="Escribe la respuesta que se publicará..."
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedReview(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handlePublishReply}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publicar Respuesta Oficial</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Crear Promoción */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900">
              Crear Nueva Oferta o Promoción
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nombre de la Oferta
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="ej. Happy Hour Pizza Barbacoa 9,90 €"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-semibold"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  rows={2}
                  placeholder="Explica los términos de la promoción..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Tipo de Oferta
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as PromotionType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed_price">Precio Fijo (€)</option>
                    <option value="two_for_one">2x1 (Paga 1)</option>
                    <option value="fixed_discount">Descuento Directo (€)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Valor (%, €)
                  </label>
                  <input
                    type="number"
                    step="0.10"
                    value={formValue}
                    onChange={(e) => setFormValue(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>
              </div>

              {/* Ámbito */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Ámbito de Aplicación
                </label>
                <select
                  value={formScope}
                  onChange={(e) => setFormScope(e.target.value as PromotionScope)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="category">Categoría Comercial Entera</option>
                  <option value="product">Producto de Venta Específico</option>
                  <option value="variant">Variante de Producto Específica</option>
                  <option value="all">Toda la Carta</option>
                </select>
              </div>

              {formScope === 'category' && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Seleccionar Categoría
                  </label>
                  <select
                    value={formTargetCategory}
                    onChange={(e) => setFormTargetCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formScope === 'product' && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Seleccionar Producto de Venta
                  </label>
                  <select
                    value={formTargetProduct}
                    onChange={(e) => setFormTargetProduct(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.commercial_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formScope === 'variant' && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Seleccionar Variante
                  </label>
                  <select
                    value={formTargetVariant}
                    onChange={(e) => setFormTargetVariant(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    {variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.variant_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Horario Happy Hour Opcional */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Hora Inicio (Opcional)
                  </label>
                  <input
                    type="time"
                    value={formTimeStart}
                    onChange={(e) => setFormTimeStart(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Hora Fin (Opcional)
                  </label>
                  <input
                    type="time"
                    value={formTimeEnd}
                    onChange={(e) => setFormTimeEnd(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Requiere cupón */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-800 block">
                    ¿Requiere Código de Cupón?
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Si se activa, el cliente debe ingresar el código en el TPV
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formCouponRequired}
                  onChange={(e) => setFormCouponRequired(e.target.checked)}
                  className="w-4 h-4 text-slate-900 rounded"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSavePromotion}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Crear Promoción
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Generador de Cupones */}
      {couponModalOpen && selectedPromoForCoupons && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Generar Lote de Cupones Únicos
            </h3>
            <p className="text-xs text-slate-500">
              Para:{' '}
              <span className="font-semibold text-slate-800">
                {selectedPromoForCoupons.name}
              </span>
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Prefijo del Cupón
                </label>
                <input
                  type="text"
                  value={couponPrefix}
                  onChange={(e) => setCouponPrefix(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase"
                  placeholder="ej. VIP-OCTUBRE"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Cantidad de Códigos
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={couponCount}
                    onChange={(e) => setCouponCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Máx. Canjes por Cupón
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={couponMaxUses}
                    onChange={(e) => setCouponMaxUses(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setCouponModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleGenerateCoupons}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Emitir {couponCount} Cupones
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
