/**
 * MODELO NORMALIZADO DE PRODUCTO, RECETA, ESCANDALLO E INVENTARIO
 * GastroNorm F&B ERP
 */

// 1. Categoría comercial
export interface ProductCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  display_order: number;
  active: boolean;
}

// Canales y Locales
export type SalesChannel = 'sala' | 'takeaway' | 'delivery_propio' | 'glovo' | 'ubereats';

export interface RestaurantLocation {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  active: boolean;
}

// 2. Producto de venta
export interface SellableProduct {
  id: string;
  internal_code: string; // ej. PRD-PIZ-001
  commercial_name: string; // ej. Pizza Barbacoa
  category_id: string; // Ref a product_categories
  description: string;
  image_url?: string;
  availability_status: 'available' | 'paused' | 'seasonal' | 'out_of_stock';
  allergens: string[]; // ['Gluten', 'Lácteos', ...]
  nutritional_tags: string[]; // ['Bestseller', 'Proteico', 'Picante suave']
  sales_channels: SalesChannel[];
  available_location_ids: string[]; // Ref a RestaurantLocation
  complementary_product_ids: string[]; // Productos sugeridos/cross-sell
  publication_status: 'published' | 'draft' | 'archived';
}

// 3. Variante de producto
export interface ProductVariant {
  id: string;
  product_id: string; // Ref a sellable_products
  variant_name: string; // ej. Mediana Ø30cm, Familiar Ø40cm
  size: string; // "30 cm", "40 cm"
  portions: number; // ej. 6, 8
  reference_weight_g: number; // ej. 540 g
  status: 'active' | 'inactive';
  recipe_id: string; // Receta asociada
  prices_by_location: Record<string, number>; // { 'loc_centro': 12.90, 'loc_playa': 13.50 }
}

// 4. Artículo o ingrediente
export interface Item {
  id: string;
  code: string; // ej. ITM-MOZ-001
  barcode: string; // ej. 8412345098761
  name: string; // ej. Mozzarella rallada 2 kg
  unit_of_measure: 'kg' | 'g' | 'l' | 'ml' | 'ud';
  purchase_family: string; // 'Lácteos y Quesos', 'Carnes', etc.
  primary_supplier_id: string;
  alternative_supplier_ids: string[];
  last_cost: number; // Coste última compra por unidad de medida (€)
  average_cost: number; // PMP (€)
  stock_by_location: Record<string, number>; // { 'loc_centro': 42.5, 'loc_playa': 28.0 }
  min_stock: number;
  max_stock: number;
  active_batch: string; // Lote actual
  expiration_date: string; // YYYY-MM-DD
  allergens: string[];
  warehouse_location: string; // Cámara Fría 1, etc.
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  cif: string;
  contact_name: string;
  phone: string;
  email: string;
  lead_time_days: number;
}

// 5. Receta
export interface Recipe {
  id: string;
  code: string; // ej. RCP-PIZ-001-MED-V3
  name: string; // ej. Receta Pizza Barbacoa Mediana v3
  target_type: 'sellable_product' | 'product_variant';
  target_id: string; // Ref a sellable_products o product_variants
  yield_quantity: number; // ej. 1
  yield_unit: string; // 'ud'
  expected_waste_percentage: number; // Merma prevista % (ej. 2.5)
  instructions: string[];
  prep_time_minutes: number;
  status: 'activa_vigente' | 'historica' | 'en_desarrollo';
  valid_from: string;
  valid_until?: string;
  version: string; // 'v3'
  location_id?: string; // Vacío para todos o específico
}

// 6. Línea de receta
export interface RecipeLine {
  id: string;
  recipe_id: string;
  item_id: string; // Ref a items (o subreceta)
  is_subrecipe?: boolean;
  quantity: number; // ej. 140
  unit: string; // 'g', 'kg', 'ml', 'ud'
  yield_factor: number; // 1.0 por defecto
  waste_percentage: number; // Merma ingrediente % (ej. 1.5%)
  unit_cost: number; // Coste unitario aplicado (€/unidad de medida del item)
  total_cost: number; // Calculado: cantidad * coste_unitario * (1 + waste/100)
  allowed_substitute_id?: string; // Ref a item alternativo
  preparation_order: number;
}

// 7. Escandallo (Snapshot histórico de costes)
export interface RecipeCostSnapshot {
  id: string;
  recipe_id: string;
  version: string;
  calculation_date: string;
  ingredients_cost: number; // Suma de recipe_lines
  labor_cost: number; // Mano de obra estimada
  packaging_cost: number; // Cajas, envoltorios
  waste_cost: number; // Coste económico de la merma
  total_cost: number; // Coste total de producción (€ 4,38)
  pricing_by_location: {
    location_id: string;
    sale_price: number; // ej. 12.90 €
    gross_margin_amount: number; // 12.90 - 4.38 = 8.52 €
    margin_percentage: number; // 8.52 / 12.90 = 66.05%
    food_cost_percentage: number; // 4.38 / 12.90 = 33.95%
  }[];
  calculated_by: string; // 'Carlos Mendoza - Chef I+D'
  approved_status: 'approved' | 'pending_review' | 'archived';
  notes?: string;
}

// 8. Ventas, TPV y Modificadores
export interface RecipeModifier {
  id: string;
  type: 'add' | 'remove' | 'replace';
  label: string; // "+ Extra Mozzarella", "- Sin Cebolla"
  target_item_id: string; // Item afectado
  replacement_item_id?: string; // En caso de 'replace'
  delta_quantity: number; // Cantidad a sumar o restar
  delta_unit: string;
  price_impact: number; // ej. +0.50 €
  cost_impact: number; // Impacto en coste teórico
}

export interface POSSaleLine {
  id: string;
  ticket_id: string;
  sellable_product_id: string;
  variant_id: string;
  recipe_id: string; // Receta usada para deducción de stock
  quantity: number;
  unit_price: number;
  subtotal: number;
  applied_modifiers: RecipeModifier[];
  theoretical_recipe_cost: number; // Coste recalculado con modificadores
  theoretical_gross_margin: number;
}

export interface POSTicket {
  id: string;
  ticket_number: string;
  timestamp: string;
  location_id: string;
  channel: SalesChannel;
  items: POSSaleLine[];
  subtotal: number;
  discount_amount: number;
  promotion_id?: string;
  coupon_code?: string;
  tax_amount: number;
  total: number;
  payment_method: 'card' | 'cash' | 'delivery_online';
  status: 'completed' | 'cancelled';
}

// 9. Promociones y Descuentos
export type PromotionType = 'percentage' | 'fixed_price' | 'two_for_one' | 'fixed_discount';
export type PromotionScope = 'category' | 'product' | 'variant' | 'all';

export interface Promotion {
  id: string;
  code: string;
  name: string;
  description: string;
  type: PromotionType;
  value: number; // 20 para 20%, 9.90 para fixed_price, 3.00 para fixed_discount
  scope: PromotionScope;
  target_category_ids?: string[];
  target_product_ids?: string[];
  target_variant_ids?: string[];
  applicable_channels: SalesChannel[]; // vacio = todos
  applicable_location_ids: string[]; // vacio = todos
  valid_from: string; // YYYY-MM-DD
  valid_until: string; // YYYY-MM-DD
  active_days_of_week: number[]; // [1,2,3,4,5,6,0] (1=Lunes, 7=Domingo)
  time_start?: string; // "19:00"
  time_end?: string; // "22:00"
  is_active: boolean;
  coupon_required: boolean;
  coupon_prefix?: string;
  total_uses_count: number;
  max_uses?: number;
  // Contenidos estructurados para Meta y Google
  meta_campaign?: {
    campaign_objective: 'traffic' | 'conversions' | 'reach' | 'engagement';
    instagram_copy: {
      headline: string;
      caption: string;
      hashtags: string[];
      call_to_action: 'Order Now' | 'Book Table' | 'Learn More' | 'Get Offer';
      suggested_creative_format: 'Reel 9:16' | 'Carousel 1:1' | 'Single Image 4:5';
      suggested_visual_hook: string;
    };
    facebook_copy: {
      primary_text: string;
      headline: string;
      description: string;
      call_to_action: string;
    };
    audience_targeting: {
      locations: string[];
      radius_km: number;
      age_range: string;
      interests: string[];
    };
  };
  google_campaign?: {
    campaign_type: 'Search' | 'Performance Max' | 'Local';
    headlines: string[]; // Max 30 chars
    descriptions: string[]; // Max 90 chars
    keywords: string[];
    promotion_extension?: {
      item_title: string;
      discount_label: string;
      validity: string;
    };
    sitelinks: { title: string; desc: string }[];
  };
  // Seguimiento de rendimiento de campaña
  performance_tracking?: {
    impressions: number;
    clicks: number;
    spend_euros: number;
    attributed_sales_count: number;
    attributed_revenue_euros: number;
    roas: number; // Return On Ad Spend (Revenue / Spend)
  };
}

export interface CouponCode {
  id: string;
  promotion_id: string;
  code: string; // ej. PIZZA20-XYZ99
  max_redemptions: number;
  times_redeemed: number;
  assigned_to_customer?: string;
  created_at: string;
  status: 'active' | 'used' | 'expired';
}

// Reseñas de Redes Sociales y Google Maps
export interface SocialReview {
  id: string;
  platform: 'google_maps' | 'instagram' | 'tripadvisor' | 'facebook';
  customer_name: string;
  avatar_initials: string;
  rating: number; // 1 to 5
  date: string;
  review_text: string;
  mentioned_product_id?: string;
  location_id: string;
  response_text?: string;
  status: 'pending' | 'responded';
  responded_at?: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

// Compras, Facturas y Movimientos de Stock
export interface InvoiceLine {
  id: string;
  invoice_id: string;
  item_id: string;
  quantity: number;
  unit_of_measure: string;
  unit_price: number;
  total_amount: number;
  batch_number: string;
  expiration_date: string;
  location_id: string;
}

export type PurchaseDocumentType =
  | 'factura'
  | 'albaran'
  | 'nota_gastos'
  | 'ticket_caja'
  | 'factura_rectificativa'
  | 'otro';

export interface DocumentAttachment {
  id: string;
  name: string;
  mime_type: string;
  size_bytes: number;
  data_url: string;
  source: 'camera_scanner' | 'gallery' | 'document_file';
  added_at: string;
}

export interface Invoice {
  id: string;
  document_type?: PurchaseDocumentType;
  invoice_number: string; // ej. FAC-2026-088, ALB-1052, NG-2026-014
  supplier_id: string;
  custom_vendor_name?: string; // Para notas de gastos o tickets sin proveedor dado de alta
  date: string;
  delivery_note_ref: string; // ej. ALB-1049
  concept?: string;
  expense_category?: string;
  notes?: string;
  affects_stock?: boolean;
  attachments?: DocumentAttachment[];
  lines: InvoiceLine[];
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  status: 'received_and_stocked' | 'pending_reception' | 'draft' | 'archived_expense';
}

export interface StockMovement {
  id: string;
  timestamp: string;
  item_id: string;
  location_id: string;
  type: 'purchase_receipt' | 'pos_sale_depletion' | 'waste_spoilage' | 'manual_adjustment';
  quantity_change: number; // positivo o negativo
  unit: string;
  reference_doc: string; // Ticket POS-9981 o Factura FAC-2026-088
  batch_number?: string;
  performed_by: string;
}

// Auditoría
export interface AuditLog {
  id: string;
  timestamp: string;
  action_type: 'RECIPE_UPDATE' | 'PRICE_CHANGE' | 'COST_SNAPSHOT' | 'INVOICE_PROCESSED' | 'PROMO_CREATED' | 'POS_SALE';
  entity_type: string;
  entity_id: string;
  title: string;
  details: string;
  user: string;
}
