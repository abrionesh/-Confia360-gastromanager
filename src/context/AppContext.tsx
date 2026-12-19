import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ProductCategory,
  RestaurantLocation,
  SellableProduct,
  ProductVariant,
  Item,
  Supplier,
  Recipe,
  RecipeLine,
  RecipeCostSnapshot,
  Promotion,
  CouponCode,
  Invoice,
  POSTicket,
  StockMovement,
  AuditLog,
  RecipeModifier,
  SalesChannel,
  POSSaleLine,
  SocialReview,
  DocumentAttachment,
} from '../types/schema';
import {
  initialCategories,
  initialLocations,
  initialSuppliers,
  initialItems,
  initialProducts,
  initialRecipes,
  initialRecipeLines,
  initialVariants,
  initialCostSnapshots,
  initialInvoices,
  initialStockMovements,
  initialTickets,
  initialPromotions,
  initialCoupons,
  initialAuditLogs,
  initialSocialReviews,
} from '../data/initialData';

export interface CartItem {
  variantId: string;
  quantity: number;
  modifiers: RecipeModifier[];
}

export interface AppliedDiscount {
  promotionId: string;
  promotionName: string;
  amount: number;
  couponCode?: string;
  description: string;
}

interface AppContextType {
  // Entidades principales
  categories: ProductCategory[];
  locations: RestaurantLocation[];
  suppliers: Supplier[];
  items: Item[];
  products: SellableProduct[];
  variants: ProductVariant[];
  recipes: Recipe[];
  recipeLines: RecipeLine[];
  costSnapshots: RecipeCostSnapshot[];
  invoices: Invoice[];
  tickets: POSTicket[];
  promotions: Promotion[];
  coupons: CouponCode[];
  stockMovements: StockMovement[];
  auditLogs: AuditLog[];
  reviews: SocialReview[];

  // Estado contextual
  currentLocationId: string;
  setCurrentLocationId: (id: string) => void;
  currentChannel: SalesChannel;
  setCurrentChannel: (channel: SalesChannel) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
  traceEntity: { type: string; id: string } | null;
  setTraceEntity: (target: { type: string; id: string } | null) => void;

  // Helpers de cálculo
  getItemById: (id: string) => Item | undefined;
  getProductById: (id: string) => SellableProduct | undefined;
  getVariantById: (id: string) => ProductVariant | undefined;
  getRecipeById: (id: string) => Recipe | undefined;
  getRecipeLinesByRecipeId: (recipeId: string) => RecipeLine[];
  calculateRecipeCosts: (recipeId: string) => {
    ingredientsCost: number;
    laborCost: number;
    packagingCost: number;
    wasteCost: number;
    totalCost: number;
  };

  // Modificación de datos
  addProduct: (product: Omit<SellableProduct, 'id'>) => void;
  updateProduct: (id: string, product: Partial<SellableProduct>) => void;
  addVariant: (variant: Omit<ProductVariant, 'id'>) => void;
  updateVariant: (id: string, variant: Partial<ProductVariant>) => void;
  addItem: (item: Omit<Item, 'id'>) => void;
  updateItem: (id: string, item: Partial<Item>) => void;
  addRecipe: (recipe: Omit<Recipe, 'id'>, lines: Omit<RecipeLine, 'id' | 'recipe_id'>[]) => void;
  updateRecipe: (id: string, recipe: Partial<Recipe>) => void;
  saveCostSnapshot: (recipeId: string, notes?: string) => RecipeCostSnapshot;
  approveSnapshot: (snapshotId: string) => void;

  // Promociones, Marketing & Cupones
  addPromotion: (promo: Omit<Promotion, 'id' | 'total_uses_count'>) => void;
  updatePromotion: (id: string, promo: Partial<Promotion>) => void;
  deletePromotion: (id: string) => void;
  togglePromotionActive: (id: string) => void;
  generateCoupons: (promoId: string, count: number, prefix: string, maxRedemptions: number) => CouponCode[];
  applyPromotionsToCart: (
    items: CartItem[],
    locationId: string,
    channel: SalesChannel,
    couponCode?: string
  ) => { subtotal: number; discounts: AppliedDiscount[]; totalDiscount: number; finalTotal: number };
  generateCampaignCreatives: (promoId: string) => void;

  // Reseñas de Redes Sociales
  respondToReview: (reviewId: string, responseText: string) => void;
  generateReviewSuggestion: (review: SocialReview) => string;

  // TPV y Facturación
  processSale: (
    cartItems: CartItem[],
    paymentMethod: 'card' | 'cash' | 'delivery_online',
    couponCode?: string
  ) => { success: boolean; ticket?: POSTicket; error?: string };

  // Recepción de compras y documentos
  processInvoiceReception: (invoice: Omit<Invoice, 'id'>) => Invoice;
  addAttachmentToInvoice: (invoiceId: string, attachment: DocumentAttachment) => void;
  removeAttachmentFromInvoice: (invoiceId: string, attachmentId: string) => void;

  // Reset
  resetToDefault: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'gastronorm_erp_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Inicialización de estado
  const [categories, setCategories] = useState<ProductCategory[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_categories`);
    return saved ? JSON.parse(saved) : initialCategories;
  });

  const [locations] = useState<RestaurantLocation[]>(initialLocations);
  const [suppliers] = useState<Supplier[]>(initialSuppliers);

  const [items, setItems] = useState<Item[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_items`);
    return saved ? JSON.parse(saved) : initialItems;
  });

  const [products, setProducts] = useState<SellableProduct[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_products`);
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [variants, setVariants] = useState<ProductVariant[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_variants`);
    return saved ? JSON.parse(saved) : initialVariants;
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_recipes`);
    return saved ? JSON.parse(saved) : initialRecipes;
  });

  const [recipeLines, setRecipeLines] = useState<RecipeLine[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_recipeLines`);
    return saved ? JSON.parse(saved) : initialRecipeLines;
  });

  const [costSnapshots, setCostSnapshots] = useState<RecipeCostSnapshot[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_costSnapshots`);
    return saved ? JSON.parse(saved) : initialCostSnapshots;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_invoices`);
    return saved ? JSON.parse(saved) : initialInvoices;
  });

  const [tickets, setTickets] = useState<POSTicket[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_tickets`);
    return saved ? JSON.parse(saved) : initialTickets;
  });

  const [promotions, setPromotions] = useState<Promotion[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_promotions`);
    return saved ? JSON.parse(saved) : initialPromotions;
  });

  const [coupons, setCoupons] = useState<CouponCode[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_coupons`);
    return saved ? JSON.parse(saved) : initialCoupons;
  });

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_stockMovements`);
    return saved ? JSON.parse(saved) : initialStockMovements;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_auditLogs`);
    return saved ? JSON.parse(saved) : initialAuditLogs;
  });

  const [reviews, setReviews] = useState<SocialReview[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_reviews`);
    return saved ? JSON.parse(saved) : initialSocialReviews;
  });

  // Estado contextual de navegación y entorno
  const [currentLocationId, setCurrentLocationId] = useState<string>('loc_centro');
  const [currentChannel, setCurrentChannel] = useState<SalesChannel>('sala');
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [traceEntity, setTraceEntity] = useState<{ type: string; id: string } | null>(null);

  // Sincronización en LocalStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_categories`, JSON.stringify(categories));
    localStorage.setItem(`${STORAGE_KEY}_items`, JSON.stringify(items));
    localStorage.setItem(`${STORAGE_KEY}_products`, JSON.stringify(products));
    localStorage.setItem(`${STORAGE_KEY}_variants`, JSON.stringify(variants));
    localStorage.setItem(`${STORAGE_KEY}_recipes`, JSON.stringify(recipes));
    localStorage.setItem(`${STORAGE_KEY}_recipeLines`, JSON.stringify(recipeLines));
    localStorage.setItem(`${STORAGE_KEY}_costSnapshots`, JSON.stringify(costSnapshots));
    localStorage.setItem(`${STORAGE_KEY}_invoices`, JSON.stringify(invoices));
    localStorage.setItem(`${STORAGE_KEY}_tickets`, JSON.stringify(tickets));
    localStorage.setItem(`${STORAGE_KEY}_promotions`, JSON.stringify(promotions));
    localStorage.setItem(`${STORAGE_KEY}_coupons`, JSON.stringify(coupons));
    localStorage.setItem(`${STORAGE_KEY}_stockMovements`, JSON.stringify(stockMovements));
    localStorage.setItem(`${STORAGE_KEY}_auditLogs`, JSON.stringify(auditLogs));
    localStorage.setItem(`${STORAGE_KEY}_reviews`, JSON.stringify(reviews));
  }, [
    categories,
    items,
    products,
    variants,
    recipes,
    recipeLines,
    costSnapshots,
    invoices,
    tickets,
    promotions,
    coupons,
    stockMovements,
    auditLogs,
    reviews,
  ]);

  // Helpers
  const getItemById = (id: string) => items.find((i) => i.id === id);
  const getProductById = (id: string) => products.find((p) => p.id === id);
  const getVariantById = (id: string) => variants.find((v) => v.id === id);
  const getRecipeById = (id: string) => recipes.find((r) => r.id === id);
  const getRecipeLinesByRecipeId = (recipeId: string) =>
    recipeLines.filter((l) => l.recipe_id === recipeId);

  // Cálculo dinámico de costes de una receta
  const calculateRecipeCosts = (recipeId: string) => {
    const lines = getRecipeLinesByRecipeId(recipeId);
    let ingredientsCost = 0;

    for (const line of lines) {
      const itm = getItemById(line.item_id);
      const unitCost = itm ? itm.average_cost : line.unit_cost;
      const wasteFactor = 1 + (line.waste_percentage || 0) / 100;
      const lineCost = line.quantity * unitCost * wasteFactor;
      ingredientsCost += lineCost;
    }

    // Costes estándar operativos F&B
    const laborCost = 0.35; // Estimación estándar manipulación
    const packagingCost = 0.21; // Caja térmica y soporte
    const wasteCost = Number((ingredientsCost * 0.02).toFixed(2)); // Merma técnica 2%
    const totalCost = Number((ingredientsCost + laborCost + packagingCost + wasteCost).toFixed(2));

    return {
      ingredientsCost: Number(ingredientsCost.toFixed(2)),
      laborCost,
      packagingCost,
      wasteCost,
      totalCost,
    };
  };

  // Creación y edición de entidades
  const addProduct = (p: Omit<SellableProduct, 'id'>) => {
    const newProduct: SellableProduct = {
      ...p,
      id: `prd_${Date.now()}`,
    };
    setProducts((prev) => [...prev, newProduct]);
    logAudit('RECIPE_UPDATE', 'sellable_products', newProduct.id, `Nuevo producto creado: ${newProduct.commercial_name}`);
  };

  const updateProduct = (id: string, patch: Partial<SellableProduct>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    logAudit('RECIPE_UPDATE', 'sellable_products', id, `Producto actualizado: ${patch.commercial_name || id}`);
  };

  const addVariant = (v: Omit<ProductVariant, 'id'>) => {
    const newVariant: ProductVariant = {
      ...v,
      id: `var_${Date.now()}`,
    };
    setVariants((prev) => [...prev, newVariant]);
    logAudit('RECIPE_UPDATE', 'product_variants', newVariant.id, `Nueva variante creada: ${newVariant.variant_name}`);
  };

  const updateVariant = (id: string, patch: Partial<ProductVariant>) => {
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
    logAudit('PRICE_CHANGE', 'product_variants', id, `Variante actualizada: ${patch.variant_name || id}`);
  };

  const addItem = (it: Omit<Item, 'id'>) => {
    const newItem: Item = {
      ...it,
      id: `itm_${Date.now()}`,
    };
    setItems((prev) => [...prev, newItem]);
    logAudit('INVOICE_PROCESSED', 'items', newItem.id, `Nuevo ingrediente/artículo registrado: ${newItem.name}`);
  };

  const updateItem = (id: string, patch: Partial<Item>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    logAudit('INVOICE_PROCESSED', 'items', id, `Artículo actualizado: ${patch.name || id}`);
  };

  const addRecipe = (r: Omit<Recipe, 'id'>, lines: Omit<RecipeLine, 'id' | 'recipe_id'>[]) => {
    const recipeId = `rcp_${Date.now()}`;
    const newRecipe: Recipe = {
      ...r,
      id: recipeId,
    };
    const newLines: RecipeLine[] = lines.map((l, idx) => ({
      ...l,
      id: `rl_${Date.now()}_${idx}`,
      recipe_id: recipeId,
    }));

    setRecipes((prev) => [...prev, newRecipe]);
    setRecipeLines((prev) => [...prev, ...newLines]);
    logAudit('RECIPE_UPDATE', 'recipes', recipeId, `Nueva receta registrada: ${newRecipe.name} (${newRecipe.version})`);
  };

  const updateRecipe = (id: string, patch: Partial<Recipe>) => {
    setRecipes((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    logAudit('RECIPE_UPDATE', 'recipes', id, `Receta actualizada: ${patch.name || id}`);
  };

  // Guardar Escandallo Oficial (Snapshot histórico)
  const saveCostSnapshot = (recipeId: string, notes?: string): RecipeCostSnapshot => {
    const recipe = getRecipeById(recipeId);
    const costs = calculateRecipeCosts(recipeId);

    // Buscar la variante o producto para sacar precios por local
    const variant = variants.find((v) => v.recipe_id === recipeId);
    const pricing = locations.map((loc) => {
      const salePrice = variant?.prices_by_location[loc.id] || 12.90;
      const margin = Number((salePrice - costs.totalCost).toFixed(2));
      const marginPct = Number(((margin / salePrice) * 100).toFixed(2));
      const foodCostPct = Number(((costs.totalCost / salePrice) * 100).toFixed(2));

      return {
        location_id: loc.id,
        sale_price: salePrice,
        gross_margin_amount: margin,
        margin_percentage: marginPct,
        food_cost_percentage: foodCostPct,
      };
    });

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const snapshot: RecipeCostSnapshot = {
      id: `snp_${Date.now()}`,
      recipe_id: recipeId,
      version: recipe?.version || 'v1',
      calculation_date: dateStr,
      ingredients_cost: costs.ingredientsCost,
      labor_cost: costs.laborCost,
      packaging_cost: costs.packagingCost,
      waste_cost: costs.wasteCost,
      total_cost: costs.totalCost,
      pricing_by_location: pricing,
      calculated_by: 'Carlos Mendoza (Chef I+D & Cost Controller)',
      approved_status: 'approved',
      notes: notes || `Escandallo aprobado tras recálculo de costes de inventario. Coste total: ${costs.totalCost} €`,
    };

    setCostSnapshots((prev) => [snapshot, ...prev]);
    logAudit(
      'COST_SNAPSHOT',
      'recipe_cost_snapshots',
      snapshot.id,
      `Escandallo oficial guardado para ${recipe?.name || recipeId}. Coste: ${costs.totalCost} €`
    );

    return snapshot;
  };

  const approveSnapshot = (snapshotId: string) => {
    setCostSnapshots((prev) =>
      prev.map((s) => (s.id === snapshotId ? { ...s, approved_status: 'approved' } : s))
    );
    logAudit('COST_SNAPSHOT', 'recipe_cost_snapshots', snapshotId, `Escandallo ${snapshotId} aprobado formalmente por Dirección`);
  };

  // Motor de Promociones y Descuentos
  const addPromotion = (p: Omit<Promotion, 'id' | 'total_uses_count'>) => {
    const newPromo: Promotion = {
      ...p,
      id: `prm_${Date.now()}`,
      total_uses_count: 0,
    };
    setPromotions((prev) => [...prev, newPromo]);
    logAudit('PROMO_CREATED', 'promotions', newPromo.id, `Promoción creada: ${newPromo.name} (${newPromo.type})`);
  };

  const updatePromotion = (id: string, patch: Partial<Promotion>) => {
    setPromotions((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    logAudit('PROMO_CREATED', 'promotions', id, `Promoción actualizada: ${patch.name || id}`);
  };

  const deletePromotion = (id: string) => {
    setPromotions((prev) => prev.filter((p) => p.id !== id));
    logAudit('PROMO_CREATED', 'promotions', id, `Promoción eliminada: ${id}`);
  };

  const togglePromotionActive = (id: string) => {
    setPromotions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_active: !p.is_active } : p))
    );
  };

  const generateCoupons = (promoId: string, count: number, prefix: string, maxRedemptions: number): CouponCode[] => {
    const generated: CouponCode[] = [];
    const now = new Date().toISOString().substring(0, 10);

    for (let i = 0; i < count; i++) {
      const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const code = `${prefix || 'PROMO'}-${randomSuffix}`;
      generated.push({
        id: `cup_${Date.now()}_${i}`,
        promotion_id: promoId,
        code,
        max_redemptions: maxRedemptions,
        times_redeemed: 0,
        status: 'active',
        created_at: now,
      });
    }

    setCoupons((prev) => [...generated, ...prev]);
    logAudit('PROMO_CREATED', 'coupon_codes', promoId, `Generados ${count} cupones únicos para la promoción con prefijo ${prefix}`);
    return generated;
  };

  // Evaluación y aplicación de promociones en carrito
  const applyPromotionsToCart = (
    cartItems: CartItem[],
    locationId: string,
    channel: SalesChannel,
    couponCode?: string
  ) => {
    // 1. Calcular subtotal bruto del carrito
    let subtotal = 0;
    const itemDetails = cartItems.map((ci) => {
      const variant = getVariantById(ci.variantId);
      const product = variant ? getProductById(variant.product_id) : undefined;
      const basePrice = variant?.prices_by_location[locationId] ?? 12.90;
      const modPriceDelta = ci.modifiers.reduce((acc, m) => acc + m.price_impact, 0);
      const unitPrice = basePrice + modPriceDelta;
      const lineTotal = unitPrice * ci.quantity;
      subtotal += lineTotal;

      return {
        ...ci,
        variant,
        product,
        unitPrice,
        lineTotal,
      };
    });

    const discounts: AppliedDiscount[] = [];
    const now = new Date();
    const currentHourStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const currentDayOfWeek = now.getDay() === 0 ? 7 : now.getDay(); // 1=Lunes .. 7=Domingo

    // Buscar si hay cupón suministrado
    let activeCoupon: CouponCode | undefined;
    if (couponCode && couponCode.trim()) {
      activeCoupon = coupons.find(
        (c) => c.code.toLowerCase() === couponCode.trim().toLowerCase() && c.status === 'active' && c.times_redeemed < c.max_redemptions
      );
    }

    // Filtrar promociones elegibles
    for (const promo of promotions) {
      if (!promo.is_active) continue;

      // Restricción por cupón
      if (promo.coupon_required) {
        if (!activeCoupon || activeCoupon.promotion_id !== promo.id) {
          continue;
        }
      }

      // Restricción de local
      if (promo.applicable_location_ids.length > 0 && !promo.applicable_location_ids.includes(locationId)) {
        continue;
      }

      // Restricción de canal
      if (promo.applicable_channels.length > 0 && !promo.applicable_channels.includes(channel)) {
        continue;
      }

      // Restricción de horario (si está definido)
      if (promo.time_start && promo.time_end) {
        if (currentHourStr < promo.time_start || currentHourStr > promo.time_end) {
          // Si estamos fuera de hora, no aplica
          continue;
        }
      }

      // Restricción de días de semana
      if (promo.active_days_of_week && promo.active_days_of_week.length > 0) {
        if (!promo.active_days_of_week.includes(currentDayOfWeek)) {
          continue;
        }
      }

      // Evaluar según scope y tipo
      let promoDiscountAmount = 0;

      if (promo.type === 'percentage') {
        // Descuento porcentual
        let eligibleSubtotal = 0;
        for (const item of itemDetails) {
          if (promo.scope === 'all') {
            eligibleSubtotal += item.lineTotal;
          } else if (promo.scope === 'category' && promo.target_category_ids && item.product) {
            if (promo.target_category_ids.includes(item.product.category_id)) {
              eligibleSubtotal += item.lineTotal;
            }
          } else if (promo.scope === 'product' && promo.target_product_ids && item.product) {
            if (promo.target_product_ids.includes(item.product.id)) {
              eligibleSubtotal += item.lineTotal;
            }
          } else if (promo.scope === 'variant' && promo.target_variant_ids) {
            if (promo.target_variant_ids.includes(item.variantId)) {
              eligibleSubtotal += item.lineTotal;
            }
          }
        }
        if (eligibleSubtotal > 0) {
          promoDiscountAmount = Number(((eligibleSubtotal * promo.value) / 100).toFixed(2));
        }
      } else if (promo.type === 'fixed_price') {
        // Precio fijo especial
        for (const item of itemDetails) {
          let matches = false;
          if (promo.scope === 'variant' && promo.target_variant_ids?.includes(item.variantId)) matches = true;
          if (promo.scope === 'product' && promo.target_product_ids?.includes(item.product?.id || '')) matches = true;

          if (matches && item.unitPrice > promo.value) {
            const savingsPerUnit = item.unitPrice - promo.value;
            promoDiscountAmount += savingsPerUnit * item.quantity;
          }
        }
      } else if (promo.type === 'two_for_one') {
        // 2x1: cada 2 unidades de items elegibles, 1 sale gratis
        for (const item of itemDetails) {
          let matches = false;
          if (promo.scope === 'variant' && promo.target_variant_ids?.includes(item.variantId)) matches = true;
          if (promo.scope === 'product' && promo.target_product_ids?.includes(item.product?.id || '')) matches = true;
          if (promo.scope === 'category' && promo.target_category_ids?.includes(item.product?.category_id || '')) matches = true;

          if (matches && item.quantity >= 2) {
            const freeUnits = Math.floor(item.quantity / 2);
            promoDiscountAmount += freeUnits * item.unitPrice;
          }
        }
      } else if (promo.type === 'fixed_discount') {
        // Descuento directo en euros (ej. -3.00 €)
        promoDiscountAmount = Math.min(promo.value, subtotal);
      }

      if (promoDiscountAmount > 0) {
        discounts.push({
          promotionId: promo.id,
          promotionName: promo.name,
          amount: Number(promoDiscountAmount.toFixed(2)),
          couponCode: activeCoupon ? activeCoupon.code : undefined,
          description: promo.description,
        });
      }
    }

    const totalDiscount = Number(discounts.reduce((acc, d) => acc + d.amount, 0).toFixed(2));
    const finalTotal = Math.max(0, Number((subtotal - totalDiscount).toFixed(2)));

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discounts,
      totalDiscount,
      finalTotal,
    };
  };

  // Procesamiento de venta TPV:
  // DESCUENTO REAL DE STOCK EN INVENTARIO USANDO LA RECETA Y MODIFICADORES
  const processSale = (
    cartItems: CartItem[],
    paymentMethod: 'card' | 'cash' | 'delivery_online',
    couponCode?: string
  ): { success: boolean; ticket?: POSTicket; error?: string } => {
    if (cartItems.length === 0) {
      return { success: false, error: 'El carrito está vacío' };
    }

    const locId = currentLocationId;
    const calc = applyPromotionsToCart(cartItems, locId, currentChannel, couponCode);

    const now = new Date();
    const timestampStr = now.toISOString().replace('T', ' ').substring(0, 16);
    const ticketId = `tkt_${Date.now()}`;
    const ticketNumber = `TK-${Math.floor(10000 + Math.random() * 90000)}`;

    const posLines: POSSaleLine[] = [];
    const stockDeductions: { itemId: string; delta: number; name: string }[] = [];

    for (const item of cartItems) {
      const variant = getVariantById(item.variantId);
      if (!variant) continue;
      const product = getProductById(variant.product_id);
      if (!product) continue;

      const basePrice = variant.prices_by_location[locId] || 12.90;
      const recipeCosts = calculateRecipeCosts(variant.recipe_id);
      let theoreticalCost = recipeCosts.totalCost;

      // Calcular impacto de modificadores
      let modPriceDelta = 0;
      for (const mod of item.modifiers) {
        modPriceDelta += mod.price_impact;
        theoreticalCost += mod.cost_impact;
      }

      const unitPrice = basePrice + modPriceDelta;
      const lineSubtotal = unitPrice * item.quantity;
      const lineGrossMargin = lineSubtotal - theoreticalCost * item.quantity;

      posLines.push({
        id: `psl_${Date.now()}_${posLines.length}`,
        ticket_id: ticketId,
        sellable_product_id: product.id,
        variant_id: variant.id,
        recipe_id: variant.recipe_id,
        quantity: item.quantity,
        unit_price: unitPrice,
        subtotal: lineSubtotal,
        applied_modifiers: item.modifiers,
        theoretical_recipe_cost: Number(theoreticalCost.toFixed(2)),
        theoretical_gross_margin: Number(lineGrossMargin.toFixed(2)),
      });

      // DEDUCCIÓN DE STOCK SEGÚN RECETA
      const recipeLinesForRecipe = getRecipeLinesByRecipeId(variant.recipe_id);
      for (const rl of recipeLinesForRecipe) {
        const netDeduction = rl.quantity * item.quantity;
        stockDeductions.push({
          itemId: rl.item_id,
          delta: -netDeduction,
          name: getItemById(rl.item_id)?.name || rl.item_id,
        });
      }

      // AJUSTAR DEDUCCIÓN DE STOCK SEGÚN MODIFICADORES
      for (const mod of item.modifiers) {
        if (mod.type === 'add' && mod.target_item_id) {
          stockDeductions.push({
            itemId: mod.target_item_id,
            delta: -(mod.delta_quantity * item.quantity),
            name: `${getItemById(mod.target_item_id)?.name} (Modificador)`,
          });
        } else if (mod.type === 'remove' && mod.target_item_id) {
          // Revertir deducción de receta si se ha retirado el ingrediente
          stockDeductions.push({
            itemId: mod.target_item_id,
            delta: Math.abs(mod.delta_quantity) * item.quantity,
            name: `${getItemById(mod.target_item_id)?.name} (Retirado)`,
          });
        }
      }
    }

    // Aplicar deducciones de stock reales sobre los items
    setItems((prevItems) => {
      const updated = [...prevItems];
      for (const ded of stockDeductions) {
        const itemIndex = updated.findIndex((i) => i.id === ded.itemId);
        if (itemIndex >= 0) {
          const currentStock = updated[itemIndex].stock_by_location[locId] || 0;
          const newStock = Math.max(0, Number((currentStock + ded.delta).toFixed(3)));
          updated[itemIndex] = {
            ...updated[itemIndex],
            stock_by_location: {
              ...updated[itemIndex].stock_by_location,
              [locId]: newStock,
            },
          };
        }
      }
      return updated;
    });

    // Registrar movimientos de stock
    const newMovements: StockMovement[] = stockDeductions.map((ded, idx) => ({
      id: `mov_${Date.now()}_${idx}`,
      timestamp: timestampStr,
      item_id: ded.itemId,
      location_id: locId,
      type: 'pos_sale_depletion',
      quantity_change: ded.delta,
      unit: getItemById(ded.itemId)?.unit_of_measure || 'kg',
      reference_doc: `Ticket ${ticketNumber}`,
      performed_by: `TPV ${currentChannel.toUpperCase()} (${locId})`,
    }));
    setStockMovements((prev) => [...newMovements, ...prev]);

    // Incrementar uso de cupón si aplica
    if (couponCode) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.code.toLowerCase() === couponCode.trim().toLowerCase()
            ? { ...c, times_redeemed: c.times_redeemed + 1, status: c.times_redeemed + 1 >= c.max_redemptions ? 'used' : 'active' }
            : c
        )
      );
    }

    // Incrementar contador de promociones
    for (const d of calc.discounts) {
      setPromotions((prev) =>
        prev.map((p) => (p.id === d.promotionId ? { ...p, total_uses_count: p.total_uses_count + 1 } : p))
      );
    }

    // Crear ticket de venta oficial
    const newTicket: POSTicket = {
      id: ticketId,
      ticket_number: ticketNumber,
      timestamp: timestampStr,
      location_id: locId,
      channel: currentChannel,
      items: posLines,
      subtotal: calc.subtotal,
      discount_amount: calc.totalDiscount,
      tax_amount: Number((calc.finalTotal * 0.10).toFixed(2)), // 10% IVA restauración
      total: calc.finalTotal,
      payment_method: paymentMethod,
      coupon_code: couponCode,
      status: 'completed',
    };

    setTickets((prev) => [newTicket, ...prev]);
    logAudit(
      'POS_SALE',
      'pos_tickets',
      ticketId,
      `Venta finalizada #${ticketNumber}. Total: ${calc.finalTotal} € (${paymentMethod}) con descuento de ingredientes en inventario.`
    );

    return { success: true, ticket: newTicket };
  };

  // Recepción de facturas, albaranes, notas de gastos y documentos
  const processInvoiceReception = (inv: Omit<Invoice, 'id'>): Invoice => {
    const invoiceId = `inv_${Date.now()}`;
    const shouldAffectStock = inv.affects_stock !== false && inv.lines.length > 0;
    const newInvoice: Invoice = {
      ...inv,
      id: invoiceId,
      status: shouldAffectStock ? 'received_and_stocked' : 'archived_expense',
      attachments: inv.attachments || [],
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    if (shouldAffectStock) {
      // Actualizar stock y PMP de cada artículo comprado
      setItems((prevItems) => {
        const updated = [...prevItems];
        for (const line of newInvoice.lines) {
          const idx = updated.findIndex((i) => i.id === line.item_id);
          if (idx >= 0) {
            const item = updated[idx];
            const currentStock = item.stock_by_location[line.location_id] || 0;
            const newStock = currentStock + line.quantity;

            // Cálculo PMP (Precio Medio Ponderado)
            const totalValBefore = currentStock * item.average_cost;
            const totalValIncoming = line.quantity * line.unit_price;
            const newAvgCost = newStock > 0 ? Number(((totalValBefore + totalValIncoming) / newStock).toFixed(2)) : line.unit_price;

            updated[idx] = {
              ...item,
              last_cost: line.unit_price,
              average_cost: newAvgCost,
              active_batch: line.batch_number || item.active_batch,
              expiration_date: line.expiration_date || item.expiration_date,
              stock_by_location: {
                ...item.stock_by_location,
                [line.location_id]: newStock,
              },
            };
          }
        }
        return updated;
      });

      // Registrar movimientos de stock
      const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const movements: StockMovement[] = newInvoice.lines.map((l, i) => ({
        id: `mov_rec_${Date.now()}_${i}`,
        timestamp: now,
        item_id: l.item_id,
        location_id: l.location_id,
        type: 'purchase_receipt',
        quantity_change: l.quantity,
        unit: l.unit_of_measure,
        reference_doc: `${newInvoice.invoice_number}${newInvoice.delivery_note_ref ? ` (${newInvoice.delivery_note_ref})` : ''}`,
        batch_number: l.batch_number,
        performed_by: 'Recepción Central de Almacén',
      }));
      setStockMovements((prev) => [...movements, ...prev]);
    }

    const docLabel =
      newInvoice.document_type === 'albaran'
        ? 'Albarán'
        : newInvoice.document_type === 'nota_gastos'
        ? 'Nota de Gastos'
        : newInvoice.document_type === 'ticket_caja'
        ? 'Ticket de Caja'
        : newInvoice.document_type === 'factura_rectificativa'
        ? 'Factura Rectificativa'
        : newInvoice.document_type === 'otro'
        ? 'Documento'
        : 'Factura';

    logAudit(
      'INVOICE_PROCESSED',
      'invoices',
      invoiceId,
      `${docLabel} ${newInvoice.invoice_number} registrado${shouldAffectStock ? ' con actualización de stock y PMP' : ' en archivo documental'}.`
    );

    return newInvoice;
  };

  const addAttachmentToInvoice = (invoiceId: string, attachment: DocumentAttachment) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, attachments: [...(inv.attachments || []), attachment] }
          : inv
      )
    );
    logAudit(
      'INVOICE_PROCESSED',
      'invoices',
      invoiceId,
      `Adjunto añadido al documento (${attachment.name})`
    );
  };

  const removeAttachmentFromInvoice = (invoiceId: string, attachmentId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              attachments: (inv.attachments || []).filter((att) => att.id !== attachmentId),
            }
          : inv
      )
    );
  };

  const logAudit = (
    actionType: AuditLog['action_type'],
    entityType: string,
    entityId: string,
    title: string,
    details?: string
  ) => {
    const newLog: AuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      action_type: actionType,
      entity_type: entityType,
      entity_id: entityId,
      title,
      details: details || title,
      user: 'Carlos Mendoza (Gestión F&B)',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const respondToReview = (reviewId: string, responseText: string) => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              response_text: responseText,
              status: 'responded',
              responded_at: now,
            }
          : r
      )
    );
    logAudit('PROMO_CREATED', 'social_reviews', reviewId, `Respuesta oficial publicada a reseña de cliente`);
  };

  const generateReviewSuggestion = (review: SocialReview): string => {
    const loc = locations.find((l) => l.id === review.location_id)?.city || 'nuestro restaurante';
    const prod = review.mentioned_product_id
      ? getProductById(review.mentioned_product_id)?.commercial_name
      : 'nuestras pizzas artesanas';

    if (review.rating >= 4) {
      return `¡Muchísimas gracias ${review.customer_name} por tu reseña de ${review.rating} estrellas en ${review.platform.replace('_', ' ')}! Nos alegra de corazón que hayas disfrutado de nuestra ${prod} con masa de fermentación lenta de 48h. Todo el equipo de ${loc} te espera con los brazos abiertos en tu próxima visita. ¡Un abrazo gastronómico!`;
    } else if (review.rating === 3) {
      return `Hola ${review.customer_name}, muchas gracias por visitarnos en ${loc} y valorar nuestra ${prod}. Nos alegra que el sabor y la calidad de los ingredientes te hayan gustado. Tomamos muy en cuenta tu observación sobre los tiempos de servicio en momentos de alta afluencia para seguir mejorando y mimar cada detalle. ¡Esperamos volver a verte muy pronto!`;
    } else {
      return `Estimado/a ${review.customer_name}, lamentamos sinceramente que tu experiencia en ${loc} no haya estado a la altura de lo que esperabas de GastroNorm. La excelencia de nuestro servicio e ingredientes es nuestro compromiso absoluto. Nos gustaría invitarte personalmente en tu próxima visita para que puedas disfrutar de la experiencia al 100%. Por favor contáctanos en atencion@gastronorm.es para coordinarlo directamente contigo.`;
    }
  };

  const generateCampaignCreatives = (promoId: string) => {
    const promo = promotions.find((p) => p.id === promoId);
    if (!promo) return;

    // Detectar producto o categoría objetivo
    let targetName = 'Pizzas Artesanas';
    if (promo.target_product_ids && promo.target_product_ids[0]) {
      targetName = getProductById(promo.target_product_ids[0])?.commercial_name || targetName;
    } else if (promo.target_variant_ids && promo.target_variant_ids[0]) {
      targetName = getVariantById(promo.target_variant_ids[0])?.variant_name || targetName;
    } else if (promo.target_category_ids && promo.target_category_ids[0]) {
      targetName = categories.find((c) => c.id === promo.target_category_ids![0])?.name || targetName;
    }

    const offerTag =
      promo.type === 'percentage'
        ? `${promo.value}% de descuento`
        : promo.type === 'fixed_price'
        ? `por solo ${promo.value.toFixed(2)} €`
        : promo.type === 'two_for_one'
        ? '2x1 especial'
        : `${promo.value.toFixed(2)} € de descuento directo`;

    const couponNote = promo.coupon_prefix
      ? ` usando el código ${promo.coupon_prefix}`
      : '';

    const newMeta = {
      campaign_objective: 'conversions' as const,
      instagram_copy: {
        headline: `¡Disfruta de ${targetName} ${offerTag}!`,
        caption: `Masa fermentada 48h, ingredientes 100% naturales y horno de piedra a 340°C. Esta semana aprovecha nuestra promoción en ${targetName} ${offerTag}${couponNote}. Reserva tu mesa o pide directo a domicilio.`,
        hashtags: ['#PizzasArtesanas', '#FoodiesMadrid', '#FoodiesValencia', '#GastronomiaGourmet', '#PizzaLover'],
        call_to_action: 'Order Now' as const,
        suggested_creative_format: 'Reel 9:16' as const,
        suggested_visual_hook: `Primer plano dinámico de ${targetName} humeante cortándose con rodillo, mostrando el alveolado crujiente de la masa.`,
      },
      facebook_copy: {
        primary_text: `La auténtica cocina italiana a tu alcance: ${targetName} ahora ${offerTag}. Elaborada diariamente con materias primas de denominación de origen y cocida en horno de piedra.`,
        headline: `${targetName} ${offerTag} | GastroNorm`,
        description: `Disponible en Sala, Takeaway y Delivery en nuestros locales de Madrid y Valencia.`,
        call_to_action: 'Pedir Ahora',
      },
      audience_targeting: {
        locations: ['Madrid (Radio 8km)', 'Valencia (Radio 6km)'],
        radius_km: 8,
        age_range: '20 - 55 años',
        interests: ['Pizzas gourmet', 'Cocina italiana', 'Delivery', 'Restaurantes con terraza'],
      },
    };

    const newGoogle = {
      campaign_type: 'Search' as const,
      headlines: [
        `${targetName} ${offerTag}`.substring(0, 30),
        'Pizzas Masa Madre Fermentada'.substring(0, 30),
        'Pide Online Con Cupón Exclusivo'.substring(0, 30),
        'Auténtica Pizzería Artesana'.substring(0, 30),
      ],
      descriptions: [
        `Disfruta de ${targetName} ${offerTag}. Masa 48h e ingredientes frescos.`.substring(0, 90),
        `Pide online ahora para recoger o delivery rápido. Oferta disponible por tiempo limitado.`.substring(0, 90),
      ],
      keywords: [
        `mejor ${targetName.toLowerCase()}`,
        `oferta pizza artesana`,
        `pizzeria masa fermentada centro`,
        `restaurante italiano gourmet delivery`,
      ],
      promotion_extension: {
        item_title: targetName,
        discount_label: offerTag,
        validity: `Válido hasta ${promo.valid_until}`,
      },
      sitelinks: [
        { title: 'Carta Completa', desc: 'Descubre todas nuestras especialidades' },
        { title: 'Local Centro & Playa', desc: 'Direcciones y reservas inmediatas' },
      ],
    };

    const newMetrics = promo.performance_tracking || {
      impressions: 15400,
      clicks: 820,
      spend_euros: 110.00,
      attributed_sales_count: 48,
      attributed_revenue_euros: 619.20,
      roas: 5.63,
    };

    updatePromotion(promoId, {
      meta_campaign: newMeta,
      google_campaign: newGoogle,
      performance_tracking: newMetrics,
    });
  };

  const resetToDefault = () => {
    localStorage.clear();
    setCategories(initialCategories);
    setItems(initialItems);
    setProducts(initialProducts);
    setVariants(initialVariants);
    setRecipes(initialRecipes);
    setRecipeLines(initialRecipeLines);
    setCostSnapshots(initialCostSnapshots);
    setInvoices(initialInvoices);
    setTickets(initialTickets);
    setPromotions(initialPromotions);
    setCoupons(initialCoupons);
    setStockMovements(initialStockMovements);
    setAuditLogs(initialAuditLogs);
    setReviews(initialSocialReviews);
  };

  return (
    <AppContext.Provider
      value={{
        categories,
        locations,
        suppliers,
        items,
        products,
        variants,
        recipes,
        recipeLines,
        costSnapshots,
        invoices,
        tickets,
        promotions,
        coupons,
        stockMovements,
        auditLogs,
        reviews,
        currentLocationId,
        setCurrentLocationId,
        currentChannel,
        setCurrentChannel,
        currentView,
        setCurrentView,
        traceEntity,
        setTraceEntity,
        getItemById,
        getProductById,
        getVariantById,
        getRecipeById,
        getRecipeLinesByRecipeId,
        calculateRecipeCosts,
        addProduct,
        updateProduct,
        addVariant,
        updateVariant,
        addItem,
        updateItem,
        addRecipe,
        updateRecipe,
        saveCostSnapshot,
        approveSnapshot,
        addPromotion,
        updatePromotion,
        deletePromotion,
        togglePromotionActive,
        generateCoupons,
        applyPromotionsToCart,
        generateCampaignCreatives,
        respondToReview,
        generateReviewSuggestion,
        processSale,
        processInvoiceReception,
        addAttachmentToInvoice,
        removeAttachmentFromInvoice,
        resetToDefault,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
