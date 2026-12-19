import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Invoice,
  InvoiceLine,
  PurchaseDocumentType,
  DocumentAttachment,
} from '../../types/schema';
import { DocumentAttachmentsControl } from '../DocumentAttachmentsControl';
import {
  FileSpreadsheet,
  Plus,
  CheckCircle,
  Compass,
  X,
  Paperclip,
  Search,
  Trash2,
  Receipt,
  Truck,
  FileText,
  ChevronRight,
} from 'lucide-react';

const DOC_TYPE_LABELS: Record<PurchaseDocumentType, string> = {
  factura: 'Factura de Proveedor',
  albaran: 'Albarán de Entrega',
  nota_gastos: 'Nota de Gastos',
  ticket_caja: 'Ticket de Caja',
  factura_rectificativa: 'Factura Rectificativa',
  otro: 'Otro Documento',
};

const DOC_TYPE_PREFIXES: Record<PurchaseDocumentType, string> = {
  factura: 'FAC',
  albaran: 'ALB',
  nota_gastos: 'NG',
  ticket_caja: 'TKT',
  factura_rectificativa: 'REC',
  otro: 'DOC',
};

const EXPENSE_CATEGORIES = [
  'Mantenimiento y Reparaciones',
  'Suministros (Luz, Agua, Gas)',
  'Limpieza y Menaje',
  'Transporte y Mensajería',
  'Dietas y Representación',
  'Material de Oficina / TPV',
  'Otros Gastos Operativos',
];

interface DraftLine {
  itemId: string;
  quantity: number;
  unitPrice: number;
  batchNumber: string;
  expirationDate: string;
  locationId: string;
}

export const InvoicesPurchasingView: React.FC = () => {
  const {
    invoices,
    suppliers,
    items,
    locations,
    currentLocationId,
    processInvoiceReception,
    addAttachmentToInvoice,
    removeAttachmentFromInvoice,
    setCurrentView,
    setTraceEntity,
  } = useApp();

  // Ventana desplegable (drawer) para detalle de documento seleccionado
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const selectedInvoice: Invoice | null =
    invoices.find((inv) => inv.id === selectedInvoiceId) || null;

  // Filtros de listado
  const [typeFilter, setTypeFilter] = useState<'all' | PurchaseDocumentType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal de registro de nuevo documento
  const [modalOpen, setModalOpen] = useState(false);
  const [docType, setDocType] = useState<PurchaseDocumentType>('factura');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [deliveryRef, setDeliveryRef] = useState('');
  const [docDate, setDocDate] = useState(new Date().toISOString().substring(0, 10));
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [useCustomVendor, setUseCustomVendor] = useState(false);
  const [customVendorName, setCustomVendorName] = useState('');
  const [concept, setConcept] = useState('');
  const [expenseCategory, setExpenseCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [affectsStock, setAffectsStock] = useState(true);
  const [draftAttachments, setDraftAttachments] = useState<DocumentAttachment[]>([]);

  // Líneas de artículos (cuando afecta stock)
  const [draftLines, setDraftLines] = useState<DraftLine[]>([
    {
      itemId: items[0]?.id || '',
      quantity: 20,
      unitPrice: items[0]?.last_cost || 5.7,
      batchNumber: 'L-2026-NEW-01',
      expirationDate: '2026-12-30',
      locationId: currentLocationId || 'loc_centro',
    },
  ]);

  // Importe directo (cuando es nota de gastos / ticket / sin líneas de stock)
  const [directSubtotal, setDirectSubtotal] = useState<number>(45.0);
  const [taxRate, setTaxRate] = useState<number>(21);

  const openCreateModal = (initialType: PurchaseDocumentType = 'factura') => {
    const prefix = DOC_TYPE_PREFIXES[initialType];
    const rand = Math.floor(100 + Math.random() * 900);
    setDocType(initialType);
    setInvoiceNumber(`${prefix}-2026-${rand}`);
    setDeliveryRef(initialType === 'factura' ? `ALB-${Math.floor(1000 + Math.random() * 9000)}` : '');
    setDocDate(new Date().toISOString().substring(0, 10));
    const isExpense = initialType === 'nota_gastos' || initialType === 'ticket_caja' || initialType === 'otro';
    setUseCustomVendor(isExpense);
    setAffectsStock(!isExpense);
    setSupplierId(suppliers[0]?.id || '');
    setCustomVendorName('');
    setConcept('');
    setNotes('');
    setDraftAttachments([]);
    setDraftLines([
      {
        itemId: items[0]?.id || '',
        quantity: 10,
        unitPrice: items[0]?.last_cost || 5.7,
        batchNumber: `L-2026-${rand}`,
        expirationDate: '2026-12-30',
        locationId: currentLocationId || 'loc_centro',
      },
    ]);
    setDirectSubtotal(35.0);
    setTaxRate(isExpense ? 21 : 10);
    setModalOpen(true);
  };

  const handleDocTypeChange = (nextType: PurchaseDocumentType) => {
    setDocType(nextType);
    const prefix = DOC_TYPE_PREFIXES[nextType];
    const rand = Math.floor(100 + Math.random() * 900);
    setInvoiceNumber(`${prefix}-2026-${rand}`);
    const isExpense = nextType === 'nota_gastos' || nextType === 'ticket_caja' || nextType === 'otro';
    setAffectsStock(!isExpense);
    setUseCustomVendor(isExpense);
    setTaxRate(isExpense ? 21 : 10);
  };

  const handleAddDraftLine = () => {
    const defaultItem = items[0];
    setDraftLines((prev) => [
      ...prev,
      {
        itemId: defaultItem?.id || '',
        quantity: 1,
        unitPrice: defaultItem?.last_cost || 1,
        batchNumber: `L-2026-${Math.floor(100 + Math.random() * 900)}`,
        expirationDate: '2026-12-30',
        locationId: currentLocationId || 'loc_centro',
      },
    ]);
  };

  const handleUpdateDraftLine = (idx: number, patch: Partial<DraftLine>) => {
    setDraftLines((prev) =>
      prev.map((l, i) => {
        if (i !== idx) return l;
        const updated = { ...l, ...patch };
        if (patch.itemId) {
          const itm = items.find((item) => item.id === patch.itemId);
          if (itm) {
            updated.unitPrice = itm.last_cost;
          }
        }
        return updated;
      })
    );
  };

  const handleRemoveDraftLine = (idx: number) => {
    setDraftLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const computedSubtotal = affectsStock
    ? draftLines.reduce((acc, l) => acc + l.quantity * l.unitPrice, 0)
    : directSubtotal;
  const computedTax = Number(((computedSubtotal * taxRate) / 100).toFixed(2));
  const computedTotal = Number((computedSubtotal + computedTax).toFixed(2));

  const handleCreateDocument = () => {
    const lines: InvoiceLine[] = affectsStock
      ? draftLines.map((dl, idx) => {
          const item = items.find((i) => i.id === dl.itemId);
          return {
            id: `invl_${Date.now()}_${idx}`,
            invoice_id: '',
            item_id: dl.itemId,
            quantity: dl.quantity,
            unit_of_measure: item?.unit_of_measure || 'kg',
            unit_price: dl.unitPrice,
            total_amount: Number((dl.quantity * dl.unitPrice).toFixed(2)),
            batch_number: dl.batchNumber,
            expiration_date: dl.expirationDate,
            location_id: dl.locationId,
          };
        })
      : [];

    const created = processInvoiceReception({
      document_type: docType,
      invoice_number: invoiceNumber.trim() || `${DOC_TYPE_PREFIXES[docType]}-${Date.now()}`,
      supplier_id: useCustomVendor ? '' : supplierId,
      custom_vendor_name: useCustomVendor ? customVendorName.trim() || 'Comercio / Gasto Varios' : undefined,
      date: docDate,
      delivery_note_ref: deliveryRef.trim(),
      concept: concept.trim() || undefined,
      expense_category: !affectsStock ? expenseCategory : undefined,
      notes: notes.trim() || undefined,
      affects_stock: affectsStock,
      attachments: draftAttachments,
      subtotal: Number(computedSubtotal.toFixed(2)),
      tax_amount: computedTax,
      total_amount: computedTotal,
      status: affectsStock ? 'received_and_stocked' : 'archived_expense',
      lines,
    });

    setModalOpen(false);
    setSelectedInvoiceId(created.id);
  };

  const filteredInvoices = invoices.filter((inv) => {
    const effectiveType: PurchaseDocumentType = inv.document_type || 'factura';
    const matchesType = typeFilter === 'all' || effectiveType === typeFilter;
    const supplierName =
      suppliers.find((s) => s.id === inv.supplier_id)?.name || inv.custom_vendor_name || '';
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      inv.invoice_number.toLowerCase().includes(q) ||
      supplierName.toLowerCase().includes(q) ||
      (inv.concept || '').toLowerCase().includes(q) ||
      (inv.delivery_note_ref || '').toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const getVendorDisplayName = (inv: Invoice) => {
    if (inv.custom_vendor_name) return inv.custom_vendor_name;
    return suppliers.find((s) => s.id === inv.supplier_id)?.name || 'Proveedor / Emisor';
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Compras, Gastos & Archivo Documental · invoices & documents
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Facturas, Albaranes, Notas de Gastos y Escáner
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registra compras con entrada de stock o notas de gastos, adjuntando fotos de galería, PDFs o escaneando directamente con la cámara.
          </p>
        </div>

        <button
          onClick={() => openCreateModal('factura')}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nuevo Documento / Compra</span>
        </button>
      </div>

      {/* Barra de Búsqueda y Filtros por Tipo de Documento */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nº, proveedor o concepto..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 text-xs"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg overflow-x-auto">
          {[
            { id: 'all', label: `Todos (${invoices.length})` },
            { id: 'factura', label: 'Facturas' },
            { id: 'albaran', label: 'Albaranes' },
            { id: 'nota_gastos', label: 'Notas de Gastos' },
            { id: 'ticket_caja', label: 'Tickets' },
            { id: 'otro', label: 'Otros' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id as 'all' | PurchaseDocumentType)}
              className={`px-3 py-1 font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                typeFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Listado de Documentos en Grid Limpio (el detalle se abre en ventana desplegable) */}
      {filteredInvoices.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <FileText className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-semibold text-slate-800">
            No hay documentos que coincidan con el filtro
          </div>
          <p className="text-xs text-slate-500">
            Registra una factura, albarán o nota de gastos adjuntando o escaneando su comprobante.
          </p>
          <button
            onClick={() => openCreateModal('nota_gastos')}
            className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            Registrar Documento
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInvoices.map((inv) => {
            const effectiveType: PurchaseDocumentType = inv.document_type || 'factura';
            const attachCount = inv.attachments?.length || 0;
            const isSelected = selectedInvoiceId === inv.id;

            return (
              <div
                key={inv.id}
                onClick={() => setSelectedInvoiceId(inv.id)}
                className={`p-5 rounded-xl border transition-all cursor-pointer bg-white text-xs flex flex-col justify-between space-y-4 ${
                  isSelected
                    ? 'border-slate-900 ring-1 ring-slate-900/10 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div className="space-y-2">
                  {/* Metadatos unboxed limpios */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-slate-700 truncate">
                        {DOC_TYPE_LABELS[effectiveType]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-bold text-slate-900">
                        {inv.invoice_number}
                      </span>
                    </div>
                    <span className="font-mono shrink-0">{inv.date}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm truncate">
                    {getVendorDisplayName(inv)}
                  </h3>

                  {inv.concept && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {inv.concept}
                    </p>
                  )}

                  <div className="text-slate-500 text-[11px] flex items-center gap-2 flex-wrap">
                    {inv.delivery_note_ref && (
                      <span>
                        Ref: <span className="font-mono">{inv.delivery_note_ref}</span>
                      </span>
                    )}
                    {inv.lines.length > 0 && (
                      <>
                        {inv.delivery_note_ref && <span aria-hidden="true">·</span>}
                        <span>{inv.lines.length} línea(s) de artículo</span>
                      </>
                    )}
                    {inv.expense_category && (
                      <span>{inv.expense_category}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2.5">
                    {inv.status === 'received_and_stocked' ? (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Stock OK
                      </span>
                    ) : (
                      <span className="text-slate-600 font-semibold flex items-center gap-1">
                        <Receipt className="w-3.5 h-3.5 text-slate-400" />
                        Archivado
                      </span>
                    )}

                    {attachCount > 0 && (
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <Paperclip className="w-3 h-3 text-slate-400" />
                        {attachCount}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 tabular-nums text-sm">
                      {inv.total_amount.toFixed(2)} €
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VENTANA DESPLEGABLE (SLIDE-OVER DRAWER) CON EL DETALLE DEL DOCUMENTO */}
      {selectedInvoice && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs"
          onClick={() => setSelectedInvoiceId(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera fija de la ventana desplegable */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white shrink-0">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-mono flex-wrap">
                  <span className="font-sans font-semibold text-amber-800">
                    {DOC_TYPE_LABELS[selectedInvoice.document_type || 'factura']}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-slate-900">
                    {selectedInvoice.invoice_number}
                  </span>
                  {selectedInvoice.delivery_note_ref && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Ref: {selectedInvoice.delivery_note_ref}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{selectedInvoice.date}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-1">
                  {getVendorDisplayName(selectedInvoice)}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setTraceEntity({ type: 'invoice', id: selectedInvoice.id });
                    setSelectedInvoiceId(null);
                    setCurrentView('trace_360');
                  }}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-700" />
                  <span>Navegación 360°</span>
                </button>

                <button
                  onClick={() => setSelectedInvoiceId(null)}
                  aria-label="Cerrar detalle"
                  className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Contenido scrollable del detalle */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Concepto, categoría y notas */}
              {(selectedInvoice.concept || selectedInvoice.expense_category || selectedInvoice.notes) && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  {selectedInvoice.expense_category && (
                    <div>
                      <span className="text-slate-500 font-medium">Categoría de Gasto: </span>
                      <span className="font-semibold text-slate-900">
                        {selectedInvoice.expense_category}
                      </span>
                    </div>
                  )}
                  {selectedInvoice.concept && (
                    <div>
                      <span className="text-slate-500 font-medium">Concepto: </span>
                      <span className="font-semibold text-slate-900">{selectedInvoice.concept}</span>
                    </div>
                  )}
                  {selectedInvoice.notes && (
                    <div className="text-slate-600 leading-relaxed pt-1 border-t border-slate-200/70">
                      {selectedInvoice.notes}
                    </div>
                  )}
                </div>
              )}

              {/* Tabla de Líneas de Artículo (si existen) */}
              {selectedInvoice.lines.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 block">
                    Líneas de Mercancía Recepcionadas ({selectedInvoice.lines.length})
                  </span>

                  <div className="border border-slate-200 rounded-lg overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[11px]">
                        <tr>
                          <th className="py-2.5 px-3">Artículo</th>
                          <th className="py-2.5 px-3">Lote & Caducidad</th>
                          <th className="py-2.5 px-2 text-right">Cant.</th>
                          <th className="py-2.5 px-2 text-right">Precio</th>
                          <th className="py-2.5 px-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedInvoice.lines.map((l) => {
                          const itm = items.find((i) => i.id === l.item_id);
                          return (
                            <tr key={l.id} className="hover:bg-slate-50/60">
                              <td className="py-2.5 px-3">
                                <div className="font-bold text-slate-900">{itm?.name || l.item_id}</div>
                                <div className="text-[10px] font-mono text-slate-400">
                                  {itm?.code} · {locations.find((loc) => loc.id === l.location_id)?.city}
                                </div>
                              </td>

                              <td className="py-2.5 px-3 font-mono text-slate-700 text-[11px]">
                                <div>Lote: {l.batch_number}</div>
                                <div className="text-[10px] text-slate-400">Cad: {l.expiration_date}</div>
                              </td>

                              <td className="py-2.5 px-2 text-right font-mono font-semibold tabular-nums text-slate-800 whitespace-nowrap">
                                {l.quantity} {l.unit_of_measure}
                              </td>

                              <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                                {l.unit_price.toFixed(2)} €
                              </td>

                              <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-slate-900 whitespace-nowrap">
                                {l.total_amount.toFixed(2)} €
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {/* Resumen Económico */}
              <div className="p-4 rounded-xl bg-slate-900 text-white text-xs space-y-1.5">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Base Imponible:</span>
                  <span className="font-mono tabular-nums">{selectedInvoice.subtotal.toFixed(2)} €</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Impuestos (IVA):</span>
                  <span className="font-mono tabular-nums">{selectedInvoice.tax_amount.toFixed(2)} €</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-700 font-bold text-sm">
                  <span>Total Documento:</span>
                  <span className="font-mono tabular-nums text-base">
                    {selectedInvoice.total_amount.toFixed(2)} €
                  </span>
                </div>
              </div>

              {/* Adjuntos y Escáner directamente en el detalle */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Documentos Adjuntos y Escaneos ({selectedInvoice.attachments?.length || 0})
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Adjunta imágenes desde la galería, archivos PDF/documentos o escanea en vivo con la cámara.
                  </p>
                </div>

                <DocumentAttachmentsControl
                  attachments={selectedInvoice.attachments || []}
                  onAddAttachment={(att) => addAttachmentToInvoice(selectedInvoice.id, att)}
                  onRemoveAttachment={(attId) =>
                    removeAttachmentFromInvoice(selectedInvoice.id, attId)
                  }
                />
              </div>
            </div>

            {/* Pie del drawer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <button
                onClick={() => {
                  setTraceEntity({ type: 'invoice', id: selectedInvoice.id });
                  setSelectedInvoiceId(null);
                  setCurrentView('trace_360');
                }}
                className="sm:hidden flex items-center gap-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Navegación 360°</span>
              </button>
              <div className="ml-auto">
                <button
                  onClick={() => setSelectedInvoiceId(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cerrar Detalle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL REGISTRAR NUEVO DOCUMENTO (FACTURA / ALBARÁN / NOTA DE GASTOS / ETC.) */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Registrar Documento de Compra o Gasto
                </h3>
                <p className="text-xs text-slate-500">
                  Selecciona el tipo de documento, añade líneas o importe y adjunta o escanea el comprobante.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs flex-1">
              {/* Tipo de Documento */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Tipo de Documento
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(DOC_TYPE_LABELS) as PurchaseDocumentType[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleDocTypeChange(key)}
                      className={`px-3 py-2 rounded-lg border text-left font-medium transition-colors cursor-pointer ${
                        docType === key
                          ? 'border-slate-900 bg-slate-900 text-white font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {DOC_TYPE_LABELS[key]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nº, Fecha y Ref */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Nº Documento
                  </label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={docDate}
                    onChange={(e) => setDocDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Albarán / Ticket Ref.
                  </label>
                  <input
                    type="text"
                    value={deliveryRef}
                    onChange={(e) => setDeliveryRef(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              {/* Proveedor / Emisor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-slate-700">
                    Proveedor o Comercio Emisor
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCustomVendor}
                      onChange={(e) => setUseCustomVendor(e.target.checked)}
                      className="rounded"
                    />
                    <span>Emisor puntual (no en catálogo)</span>
                  </label>
                </div>

                {useCustomVendor ? (
                  <input
                    type="text"
                    value={customVendorName}
                    onChange={(e) => setCustomVendorName(e.target.value)}
                    placeholder="ej. Estación de Servicio, Ferretería Central, Taxi..."
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                ) : (
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.cif})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Concepto */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Concepto / Descripción breve
                </label>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="ej. Reposición semanal lácteos o Reparación junta horno"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>

              {/* Toggle: ¿Entrada de mercancía en stock o Gasto operativo? */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-800 block">
                    ¿Entrada de artículos en inventario (actualiza stock y PMP)?
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Desactívalo para Notas de Gastos, Tickets de caja o documentos sin artículos de almacén.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={affectsStock}
                  onChange={(e) => setAffectsStock(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
              </div>

              {affectsStock ? (
                /* Líneas de artículos */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">
                      Líneas de Artículos ({draftLines.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddDraftLine}
                      className="text-xs font-semibold text-slate-900 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Añadir línea</span>
                    </button>
                  </div>

                  {draftLines.map((dl, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={dl.itemId}
                          onChange={(e) => handleUpdateDraftLine(idx, { itemId: e.target.value })}
                          className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-medium"
                        >
                          {items.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.name} ({i.code})
                            </option>
                          ))}
                        </select>
                        {draftLines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftLine(idx)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-500 block">Cantidad</label>
                          <input
                            type="number"
                            step="0.1"
                            value={dl.quantity}
                            onChange={(e) =>
                              handleUpdateDraftLine(idx, { quantity: Number(e.target.value) })
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-mono font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 block">Precio Unit. (€)</label>
                          <input
                            type="number"
                            step="0.05"
                            value={dl.unitPrice}
                            onChange={(e) =>
                              handleUpdateDraftLine(idx, { unitPrice: Number(e.target.value) })
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-mono font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 block">Lote</label>
                          <input
                            type="text"
                            value={dl.batchNumber}
                            onChange={(e) =>
                              handleUpdateDraftLine(idx, { batchNumber: e.target.value })
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 block">Caducidad</label>
                          <input
                            type="date"
                            value={dl.expirationDate}
                            onChange={(e) =>
                              handleUpdateDraftLine(idx, { expirationDate: e.target.value })
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Nota de Gasto / Ticket / Documento sin stock */
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="sm:col-span-3">
                    <label className="block font-medium text-slate-700 mb-1">
                      Categoría de Gasto
                    </label>
                    <select
                      value={expenseCategory}
                      onChange={(e) => setExpenseCategory(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Base Imponible (€)
                    </label>
                    <input
                      type="number"
                      step="0.10"
                      value={directSubtotal}
                      onChange={(e) => setDirectSubtotal(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      IVA (%)
                    </label>
                    <select
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-mono"
                    >
                      <option value={0}>0% (Exento)</option>
                      <option value={4}>4% (Superreducido)</option>
                      <option value={10}>10% (Alimentación)</option>
                      <option value={21}>21% (General)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Total Calculado
                    </label>
                    <div className="px-3 py-1.5 bg-slate-900 text-white rounded-lg font-mono font-bold">
                      {computedTotal.toFixed(2)} €
                    </div>
                  </div>
                </div>
              )}

              {/* Notas adicionales */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Observaciones / Notas internas
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Comentarios de recepción, incidencias o método de pago..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>

              {/* Adjuntar desde Galería, Documentos o Cámara/Escáner */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-800">
                  Adjuntar o Escanear Comprobante
                </label>
                <DocumentAttachmentsControl
                  attachments={draftAttachments}
                  onAddAttachment={(att) => setDraftAttachments((prev) => [...prev, att])}
                  onRemoveAttachment={(id) =>
                    setDraftAttachments((prev) => prev.filter((a) => a.id !== id))
                  }
                  compact
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="text-xs text-slate-600 font-mono">
                Total: <span className="font-bold text-slate-900 text-sm">{computedTotal.toFixed(2)} €</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateDocument}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {affectsStock ? 'Guardar & Actualizar Stock' : 'Guardar Documento'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
