import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  Radio,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { ActaRecord, ActaStatus } from '../types';

interface InspectorActasTabProps {
  actas: ActaRecord[];
  alertsCount: number;
  onIssueActa: (payload: {
    plate: string;
    hub: string;
    cause: string;
    detail: string;
  }) => void;
  onCycleActaStatus: (code: string) => void;
}

const HUB_SELECT_OPTIONS = [
  'Óvalo Puente Piedra',
  'Av. Lecaros',
  'I.E. San Juan',
  'Paradero Copacabana',
  'Panamericana Norte Km 25',
  'Paradero Shangri-La',
];

const CAUSE_OPTIONS = [
  'Servicio escolar sin autorización ATU',
  'Cobro indebido o negativa de medio pasaje escolar',
  'Embarque o desembarque escolar fuera de paradero',
  'Control preventivo conforme a normativa',
];

export const InspectorActasTab: React.FC<InspectorActasTabProps> = ({
  actas,
  alertsCount,
  onIssueActa,
  onCycleActaStatus,
}) => {
  const [plateQuery, setPlateQuery] = useState('');
  const [plateResult, setPlateResult] = useState<{
    tone: 'neutral' | 'danger' | 'warn' | 'ok';
    title: string;
    body: string;
  }>({
    tone: 'neutral',
    title: 'Consulta rápida de padrón',
    body: 'Prueba A4X-710 (no habilitado / reincidente) o C8F-492 (habilitado con observación de medio pasaje).',
  });

  const [newPlate, setNewPlate] = useState('');
  const [newHub, setNewHub] = useState('Óvalo Puente Piedra');
  const [newCause, setNewCause] = useState(CAUSE_OPTIONS[0]);
  const [newDetail, setNewDetail] = useState('');

  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ActaStatus>('all');

  const handleVerifyPlate = () => {
    const clean = plateQuery.trim().toUpperCase();
    if (!clean) {
      setPlateResult({
        tone: 'warn',
        title: 'Placa requerida',
        body: 'Ingresa una placa vehicular para verificar su habilitación ATU.',
      });
      return;
    }

    if (clean === 'A4X-710') {
      setPlateResult({
        tone: 'danger',
        title: 'A4X-710 — No habilitada / Reincidente',
        body: 'Registra incidencias previas en Puente Piedra. Procede fiscalización y emisión de acta.',
      });
    } else if (clean === 'C8F-492') {
      setPlateResult({
        tone: 'warn',
        title: 'C8F-492 — Habilitada con observación',
        body: 'Unidad registrada en padrón ATU; presenta alertas recientes por medio pasaje en horario escolar.',
      });
    } else {
      setPlateResult({
        tone: 'ok',
        title: `${clean} — Verificación completada`,
        body: 'Consulta lista en padrón local. Puedes registrar un acta preventiva o sancionadora si corresponde.',
      });
    }
  };

  const handleSubmitActa = (e: React.FormEvent) => {
    e.preventDefault();
    const plate = newPlate.trim().toUpperCase();
    if (!plate) return;

    onIssueActa({
      plate,
      hub: newHub,
      cause: newCause,
      detail: newDetail.trim(),
    });
    setNewPlate('');
    setNewDetail('');
  };

  const filteredActas = actas.filter((a) => {
    const matchZone = zoneFilter === 'all' || a.hub === zoneFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchZone && matchStatus;
  });

  const compliancePct = Math.min(96, 76 + actas.length);

  return (
    <div className="space-y-4">
      {/* Centro de Control Dark Navy + Crimson Accent */}
      <div className="control-center-navy border border-[#D81B46]/60 rounded-3xl p-4 sm:p-5 text-white relative overflow-hidden">
        <div
          className="absolute -right-8 -top-8 w-36 h-36 rounded-full opacity-25 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #F43F5E 0%, transparent 70%)' }}
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#D81B46]/25 border border-[#FB7185]/40 flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4 text-[#FB7185]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-white truncate">
                Centro de Control ATU – Puente Piedra
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Operación en vivo · Consola móvil de fiscalización escolar
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-emerald-300 shrink-0">
            Red activa · 4 tótems
          </span>
        </div>
      </div>

      {/* KPI Grid (2x2 mobile) */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-gradient-to-br from-white to-rose-50/70 border border-rose-200/80 rounded-2xl p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">Alertas activas</span>
            <span className="w-7 h-7 rounded-xl bg-rose-100 text-[#D81B46] flex items-center justify-center">
              <AlertTriangle className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="tabular-kpi font-mono-kpi text-2xl font-extrabold text-[#D81B46]">
            {alertsCount}
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Óvalo PP y Av. Lecaros · Sensores ATU
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">Actas hoy</span>
            <span className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <FileCheck2 className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="tabular-kpi font-mono-kpi text-2xl font-extrabold text-emerald-700">
            {actas.length + 10}
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            {actas.length} en jornada actual · Turno mañana
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-200/80 rounded-2xl p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">Cumplimiento</span>
            <span className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Activity className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="tabular-kpi font-mono-kpi text-2xl font-extrabold text-indigo-700">
            {compliancePct}%
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Meta 85% ATU · Medio pasaje y rutas
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-amber-50/70 border border-amber-200/80 rounded-2xl p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">Tótems SOS</span>
            <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <ShieldAlert className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="tabular-kpi font-mono-kpi text-2xl font-extrabold text-amber-700">
            4/4
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            100% en línea · Botón SOS y QR activos
          </p>
        </div>
      </div>

      {/* Main Mobile Stacked Layout */}
      <div className="space-y-3.5">
        <div className="space-y-3.5">
          {/* Plate Lookup Card */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                Consulta de placa y habilitación ATU
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">Padrón escolar</span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={plateQuery}
                  onChange={(e) => setPlateQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleVerifyPlate();
                    }
                  }}
                  placeholder="Ej: A4X-710 o C8F-492"
                  className="w-full min-h-[44px] font-mono-kpi border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-bold uppercase text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                />
              </div>
              <button
                type="button"
                onClick={handleVerifyPlate}
                className="min-h-[44px] btn-crimson text-white text-xs font-extrabold px-4 py-2 rounded-xl shrink-0"
              >
                Verificar
              </button>
            </div>

            <div
              className={`rounded-2xl p-3 border text-xs space-y-0.5 ${
                plateResult.tone === 'danger'
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : plateResult.tone === 'warn'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : plateResult.tone === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <div className="font-extrabold">{plateResult.title}</div>
              <p className="text-[11px] opacity-90 leading-relaxed">{plateResult.body}</p>
            </div>
          </div>

          {/* Issue Acta Form */}
          <form
            onSubmit={handleSubmitActa}
            className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                Emisión de acta de fiscalización
              </h3>
              <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Trazabilidad central
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label
                  htmlFor="acta-plate-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Placa vehicular
                </label>
                <input
                  id="acta-plate-input"
                  type="text"
                  required
                  value={newPlate}
                  onChange={(e) => setNewPlate(e.target.value)}
                  placeholder="Ej: A4X-710"
                  className="w-full min-h-[44px] font-mono-kpi border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold uppercase bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                />
              </div>

              <div>
                <label
                  htmlFor="acta-hub-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Paradero en Puente Piedra
                </label>
                <select
                  id="acta-hub-select"
                  value={newHub}
                  onChange={(e) => setNewHub(e.target.value)}
                  className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                >
                  {HUB_SELECT_OPTIONS.map((hub) => (
                    <option key={hub} value={hub}>
                      {hub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="acta-cause-select"
                className="block text-[11px] font-bold text-slate-600 mb-1"
              >
                Infracción o causal de fiscalización
              </label>
              <select
                id="acta-cause-select"
                value={newCause}
                onChange={(e) => setNewCause(e.target.value)}
                className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
              >
                {CAUSE_OPTIONS.map((cause) => (
                  <option key={cause} value={cause}>
                    {cause}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="acta-detail-input"
                className="block text-[11px] font-bold text-slate-600 mb-1"
              >
                Detalle o evidencia de campo
              </label>
              <input
                id="acta-detail-input"
                type="text"
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                placeholder="Ej: Corroborado con reportes de sensores en hora punta..."
                className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] btn-crimson text-white text-xs font-extrabold py-2.5 px-4 rounded-xl"
            >
              Emitir y registrar acta ATU
            </button>
          </form>
        </div>

        {/* Filterable Issued Actas */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs space-y-3 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#D81B46]" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Actas emitidas en jornada
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                aria-label="Filtrar actas por zona"
                className="min-h-[38px] border border-slate-200 bg-slate-50 text-slate-900 text-[11px] font-bold rounded-xl px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
              >
                <option value="all">Todas las zonas</option>
                {HUB_SELECT_OPTIONS.slice(0, 4).map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ActaStatus)}
                aria-label="Filtrar actas por estado"
                className="min-h-[38px] border border-slate-200 bg-slate-50 text-slate-900 text-[11px] font-bold rounded-xl px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
              >
                <option value="all">Todos los estados</option>
                <option value="Registrada">Registrada</option>
                <option value="Derivada ATU">Derivada ATU</option>
                <option value="Notificada">Notificada</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 flex-1">
            {filteredActas.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-500 text-center">
                No hay actas que coincidan con el filtro seleccionado.
              </div>
            ) : (
              filteredActas.slice(0, 8).map((acta) => (
                <div
                  key={acta.code}
                  className="rounded-2xl bg-slate-50/80 border border-slate-200/90 p-3.5 flex items-center justify-between gap-3 hover:border-rose-200 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono-kpi font-extrabold text-slate-900">
                        {acta.code}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono-kpi font-extrabold text-[#D81B46]">
                        {acta.plate}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="text-[11px] text-slate-500">{acta.createdAt}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {acta.cause}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {acta.hub} · {acta.detail}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCycleActaStatus(acta.code)}
                    title="Tocar para cambiar estado"
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold border shrink-0 transition-colors ${
                      acta.status === 'Notificada'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : acta.status === 'Derivada ATU'
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                          : 'bg-rose-50 border-rose-200 text-[#A81134]'
                    }`}
                  >
                    {acta.status}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
