import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AuditLog } from '../../types/schema';
import { History, Search, ShieldCheck, Filter, FileText } from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { auditLogs } = useApp();
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesType = filterType === 'all' || log.action_type === filterType;
    const matchesSearch =
      log.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entity_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            10. Registro & Documentos · audit_logs
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Auditoría Legal, Técnica y Trazabilidad Operativa
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registro cronológico inmutable de cambios de escandallo, aprobaciones de recetas, recepciones de compras, promociones y ventas.
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Trazabilidad Conforme a Norma F&B</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por usuario, acción o ID..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">Tipo de Evento:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 focus:outline-none font-medium"
          >
            <option value="all">Todos los eventos</option>
            <option value="COST_SNAPSHOT">Escandallos Oficiales</option>
            <option value="RECIPE_UPDATE">Recetas y Productos</option>
            <option value="INVOICE_PROCESSED">Recepción Facturas</option>
            <option value="POS_SALE">Ventas y Deducción Stock</option>
            <option value="PROMO_CREATED">Promociones y Marketing</option>
            <option value="PRICE_CHANGE">Cambios de Precio</option>
          </select>
        </div>
      </div>

      {/* Tabla de Auditoría */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-3">Tipo de Acción</th>
                <th className="py-3 px-4">Descripción del Evento</th>
                <th className="py-3 px-3">Entidad Afectada</th>
                <th className="py-3 px-4">Usuario Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                return (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                      {log.timestamp}
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-mono text-[11px] font-semibold text-slate-700">
                        {log.action_type}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{log.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {log.details}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                      <div>{log.entity_type}</div>
                      <div className="text-slate-400 text-[10px] truncate max-w-[140px]">
                        {log.entity_id}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {log.user}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
