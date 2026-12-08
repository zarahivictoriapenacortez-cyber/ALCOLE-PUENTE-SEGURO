import React, { useState } from 'react';
import { BarChart3, Target } from 'lucide-react';
import { MetricsPeriod } from '../types';

interface InspectorMetricasTabProps {
  actasCount: number;
}

interface HubMetricItem {
  name: string;
  shortName: string;
  pct: number;
  actas: number;
  sensors: number;
  peak: string;
}

export const InspectorMetricasTab: React.FC<InspectorMetricasTabProps> = ({ actasCount }) => {
  const [period, setPeriod] = useState<MetricsPeriod>('today');
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [inspectedBar, setInspectedBar] = useState<{
    title: string;
    pct: number;
    detail: string;
  } | null>(null);

  const isWeek = period === 'week';

  const allHubs: HubMetricItem[] = isWeek
    ? [
        {
          name: 'Óvalo Puente Piedra',
          shortName: 'Óvalo PP',
          pct: Math.min(98, 86 + Math.max(0, actasCount - 2)),
          actas: actasCount + 27,
          sensors: 142,
          peak: '07:15 AM',
        },
        {
          name: 'Av. Lecaros',
          shortName: 'Lecaros',
          pct: 82,
          actas: 24,
          sensors: 118,
          peak: '07:30 AM',
        },
        {
          name: 'I.E. San Juan',
          shortName: 'San Juan',
          pct: 91,
          actas: 18,
          sensors: 96,
          peak: '12:20 PM',
        },
        {
          name: 'Paradero Copacabana',
          shortName: 'Copacabana',
          pct: 85,
          actas: 21,
          sensors: 109,
          peak: '17:40 PM',
        },
      ]
    : [
        {
          name: 'Óvalo Puente Piedra',
          shortName: 'Óvalo PP',
          pct: Math.min(97, 78 + Math.min(12, actasCount)),
          actas: actasCount + 6,
          sensors: 38,
          peak: '07:15 AM',
        },
        {
          name: 'Av. Lecaros',
          shortName: 'Lecaros',
          pct: 74,
          actas: 5,
          sensors: 31,
          peak: '07:30 AM',
        },
        {
          name: 'I.E. San Juan',
          shortName: 'San Juan',
          pct: 88,
          actas: 4,
          sensors: 27,
          peak: '12:20 PM',
        },
        {
          name: 'Paradero Copacabana',
          shortName: 'Copacabana',
          pct: 81,
          actas: 4,
          sensors: 29,
          peak: '17:40 PM',
        },
      ];

  const visibleHubs =
    zoneFilter === 'all' ? allHubs : allHubs.filter((h) => h.name === zoneFilter);

  const avg = Math.round(
    visibleHubs.reduce((acc, item) => acc + item.pct, 0) / Math.max(1, visibleHubs.length)
  );

  const timeSlots = [
    {
      label: '06:45 - 08:30 · Ingreso escolar',
      pct: isWeek ? 87 : 80,
      detail: 'Mayor flujo en Óvalo PP y Av. Lecaros',
    },
    {
      label: '12:00 - 14:30 · Salida intermedia',
      pct: isWeek ? 89 : 86,
      detail: 'Alta presencia escolar en I.E. San Juan',
    },
    {
      label: '16:30 - 19:00 · Retorno vespertino',
      pct: isWeek ? 84 : 77,
      detail: 'Congestión en Paradero Copacabana',
    },
  ];

  const operationalKpis = [
    {
      label: 'Respeto de medio pasaje escolar',
      pct: isWeek ? 88 : 83,
      detail: 'Verificación con sensores estudiantiles y apoderados',
    },
    {
      label: 'Unidades con habilitación ATU al día',
      pct: isWeek ? 86 : 85,
      detail: 'Control de credenciales y autorización de servicio',
    },
    {
      label: 'Paraderos libres de obstrucción',
      pct: isWeek ? 82 : 79,
      detail: 'Ordenamiento de embarque, desembarque y tráfico',
    },
  ];

  const getColorClass = (pct: number) =>
    pct >= 85 ? 'bar-ok' : pct >= 80 ? 'bar-near' : 'bar-gap';

  const getTextColorClass = (pct: number) =>
    pct >= 85 ? 'text-emerald-700' : pct >= 80 ? 'text-amber-600' : 'text-[#D81B46]';

  const getStatusLabel = (pct: number) =>
    pct >= 85 ? 'Cumple' : pct >= 80 ? 'Cerca' : 'Brecha';

  const activeInspection = inspectedBar || {
    title: visibleHubs[0]?.name || 'Óvalo Puente Piedra',
    pct: visibleHubs[0]?.pct || 80,
    detail: `${visibleHubs[0]?.actas || 0} actas · ${visibleHubs[0]?.sensors || 0} sensores · Pico ${
      visibleHubs[0]?.peak || '07:15 AM'
    }`,
  };

  const diffFromTarget = activeInspection.pct - 85;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
        {/* Header & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-[#D81B46] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                Métricas de cumplimiento · Puente Piedra
              </h2>
              <p className="text-xs text-slate-500">
                Telemetría operativa ATU · Umbral objetivo 85%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              aria-label="Filtrar métricas por zona"
              className="min-h-[40px] border border-slate-200 bg-slate-50 text-slate-900 text-xs font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
            >
              <option value="all">Todas las zonas (4)</option>
              {allHubs.map((h) => (
                <option key={h.name} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setPeriod('today')}
                className={`min-h-[36px] px-3.5 py-1 rounded-lg text-xs font-extrabold transition-all ${
                  period === 'today'
                    ? 'bg-[#D81B46] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setPeriod('week')}
                className={`min-h-[36px] px-3.5 py-1 rounded-lg text-xs font-extrabold transition-all ${
                  period === 'week'
                    ? 'bg-[#D81B46] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Semana
              </button>
            </div>
          </div>
        </div>

        {/* Legend + Summary */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span>≥ 85% Cumple</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>80%–84% Cerca</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D81B46]" />
              <span>&lt; 80% Brecha</span>
            </span>
          </div>

          <div className="font-mono-kpi font-extrabold text-[#D81B46]">
            {isWeek ? 'Corte Semana' : 'Corte Hoy'} · Promedio {avg}% (Meta 85%)
          </div>
        </div>

        {/* Interactive Inspector Banner */}
        <div className="control-center-navy rounded-2xl px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#FB7185] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold">
              {activeInspection.title} · {activeInspection.pct}% cumplimiento
            </span>
          </div>
          <div className="text-xs text-rose-200 font-semibold">
            {diffFromTarget >= 0
              ? `+${diffFromTarget} pts sobre meta 85%`
              : `${diffFromTarget} pts bajo meta 85%`}{' '}
            · {activeInspection.detail}
          </div>
        </div>

        {/* Chart 1 & Chart 2 Stacked for Mobile */}
        <div className="space-y-4">
          {/* Vertical Column Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-900">
                1. Cumplimiento por paradero
              </span>
              <span className="text-slate-500">Línea punteada = 85%</span>
            </div>

            <div className="relative bg-slate-50/70 border border-slate-200 rounded-2xl px-3 pt-7 pb-3">
              {/* 85% Threshold Line */}
              <div
                className="absolute left-3 right-3 border-t-2 border-dashed border-[#0B1324] pointer-events-none z-10"
                style={{ bottom: 'calc(12px + 144px * 0.85 + 22px)' }}
              >
                <span className="absolute right-0 -top-4 bg-[#0B1324] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md font-mono-kpi">
                  Meta 85%
                </span>
              </div>

              <div className="flex items-end justify-around gap-3 pt-2">
                {visibleHubs.map((hub) => {
                  const detailStr = `${hub.actas} actas · ${hub.sensors} sensores · Pico ${hub.peak}`;
                  return (
                    <button
                      key={hub.name}
                      type="button"
                      onMouseEnter={() =>
                        setInspectedBar({ title: hub.name, pct: hub.pct, detail: detailStr })
                      }
                      onClick={() =>
                        setInspectedBar({ title: hub.name, pct: hub.pct, detail: detailStr })
                      }
                      className="flex flex-col items-center gap-1.5 flex-1 min-w-0 group focus:outline-none"
                    >
                      <span
                        className={`font-mono-kpi text-xs font-extrabold ${getTextColorClass(
                          hub.pct
                        )}`}
                      >
                        {hub.pct}%
                      </span>
                      <div className="h-[144px] w-full flex items-end justify-center">
                        <div
                          className={`w-full max-w-[46px] rounded-t-xl rounded-b-sm transition-all duration-300 group-hover:-translate-y-1 shadow-sm ${getColorClass(
                            hub.pct
                          )}`}
                          style={{ height: `${Math.max(10, hub.pct)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-900 truncate w-full text-center">
                        {hub.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Horizontal Gap Bars */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-900">
                2. Brecha frente al umbral 85%
              </span>
              <span className="text-[#D81B46] font-bold">Sensores + Actas ATU</span>
            </div>

            <div className="space-y-2.5">
              {visibleHubs.map((hub) => {
                const diff = hub.pct - 85;
                const detailStr = `${hub.actas} actas · ${hub.sensors} sensores · Pico ${hub.peak}`;
                return (
                  <button
                    key={hub.name}
                    type="button"
                    onMouseEnter={() =>
                      setInspectedBar({ title: hub.name, pct: hub.pct, detail: detailStr })
                    }
                    onClick={() =>
                      setInspectedBar({ title: hub.name, pct: hub.pct, detail: detailStr })
                    }
                    className="w-full text-left rounded-2xl bg-slate-50 border border-slate-200 hover:border-rose-300 p-3 space-y-2 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900">{hub.name}</span>
                        <span
                          className={`text-[11px] font-bold ${
                            diff >= 0 ? 'text-emerald-700' : 'text-[#A81134]'
                          }`}
                        >
                          {diff >= 0 ? `+${diff}%` : `${diff}%`} ({getStatusLabel(hub.pct)})
                        </span>
                      </div>
                      <span
                        className={`font-mono-kpi font-extrabold ${getTextColorClass(hub.pct)}`}
                      >
                        {hub.pct}%
                      </span>
                    </div>

                    <div className="relative h-4 w-full rounded-full bg-slate-200/80 overflow-visible">
                      <div
                        className="absolute -top-1 -bottom-1 left-[85%] w-0.5 bg-[#0B1324] z-10"
                        aria-hidden="true"
                      />
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${getColorClass(
                          hub.pct
                        )}`}
                        style={{ width: `${hub.pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart 3 & Chart 4 Stacked for Mobile */}
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold text-slate-900">
              3. Cumplimiento por franja horaria escolar
            </h3>
            {timeSlots.map((slot) => (
              <button
                key={slot.label}
                type="button"
                onMouseEnter={() =>
                  setInspectedBar({ title: slot.label, pct: slot.pct, detail: slot.detail })
                }
                onClick={() =>
                  setInspectedBar({ title: slot.label, pct: slot.pct, detail: slot.detail })
                }
                className="w-full text-left space-y-1.5 p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                  <span>{slot.label}</span>
                  <span className={`font-mono-kpi font-extrabold ${getTextColorClass(slot.pct)}`}>
                    {slot.pct}% · {getStatusLabel(slot.pct)}
                  </span>
                </div>
                <div className="relative h-3.5 w-full rounded-full bg-slate-200/80">
                  <div className="absolute -top-1 -bottom-1 left-[85%] w-0.5 bg-[#0B1324] z-10" />
                  <div
                    className={`h-full rounded-full ${getColorClass(slot.pct)}`}
                    style={{ width: `${slot.pct}%` }}
                  />
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold text-slate-900">
              4. Indicadores operativos clave ATU
            </h3>
            {operationalKpis.map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onMouseEnter={() =>
                  setInspectedBar({ title: kpi.label, pct: kpi.pct, detail: kpi.detail })
                }
                onClick={() =>
                  setInspectedBar({ title: kpi.label, pct: kpi.pct, detail: kpi.detail })
                }
                className="w-full text-left space-y-1.5 p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                  <span>{kpi.label}</span>
                  <span className={`font-mono-kpi font-extrabold ${getTextColorClass(kpi.pct)}`}>
                    {kpi.pct}% · {getStatusLabel(kpi.pct)}
                  </span>
                </div>
                <div className="relative h-3.5 w-full rounded-full bg-slate-200/80">
                  <div className="absolute -top-1 -bottom-1 left-[85%] w-0.5 bg-[#0B1324] z-10" />
                  <div
                    className={`h-full rounded-full ${getColorClass(kpi.pct)}`}
                    style={{ width: `${kpi.pct}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
