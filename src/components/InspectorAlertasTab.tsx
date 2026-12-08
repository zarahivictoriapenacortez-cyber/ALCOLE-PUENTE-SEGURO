import React, { useState } from 'react';
import { Bell, CheckCheck, RefreshCw, Send } from 'lucide-react';
import { AlertFilter, AlertStatus, SensorAlert } from '../types';

interface InspectorAlertasTabProps {
  alerts: SensorAlert[];
  onUpdateAlertStatus: (id: string, status: AlertStatus) => void;
  onSyncCentral: () => void;
}

export const InspectorAlertasTab: React.FC<InspectorAlertasTabProps> = ({
  alerts,
  onUpdateAlertStatus,
  onSyncCentral,
}) => {
  const [filter, setFilter] = useState<AlertFilter>('all');

  const visibleAlerts =
    filter === 'all' ? alerts : alerts.filter((item) => item.status === filter);

  const filters: { key: AlertFilter; label: string }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'Pendiente', label: 'Pendientes' },
    { key: 'Derivada', label: 'Derivadas' },
    { key: 'Atendida', label: 'Atendidas' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-[#D81B46] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                Feed de alertas y sensores ATU
              </h2>
              <p className="text-xs text-slate-500">
                Reportes ciudadanos de apoderados, estudiantes y tótems en Puente Piedra
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSyncCentral}
            className="min-h-[44px] btn-crimson text-white text-xs font-extrabold px-4 py-2 rounded-xl flex items-center gap-2 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sincronizar Central ATU</span>
          </button>
        </div>

        {/* Interactive Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl w-fit">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                filter === item.key
                  ? 'bg-[#D81B46] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {visibleAlerts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center text-xs text-slate-500">
          No hay alertas registradas en este estado.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {visibleAlerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-kpi font-extrabold text-[#D81B46]">
                    {alert.id} · {alert.time} · {alert.hub}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold ${
                      alert.status === 'Atendida'
                        ? 'text-emerald-700'
                        : alert.status === 'Derivada'
                          ? 'text-indigo-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900">{alert.type}</h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Placa: <strong className="font-mono-kpi text-slate-900">{alert.plate}</strong> —{' '}
                  {alert.detail}
                </p>

                <div className="text-[11px] text-slate-500">{alert.sensor}</div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onUpdateAlertStatus(alert.id, 'Derivada')}
                  className="min-h-[40px] flex-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-[#FFF3F6] hover:bg-rose-100 text-[#A81134] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Derivar a fiscalización</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateAlertStatus(alert.id, 'Atendida')}
                  className="min-h-[40px] flex-1 px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Marcar atendida</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
