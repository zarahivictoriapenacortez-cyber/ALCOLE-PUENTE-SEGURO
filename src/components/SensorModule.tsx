import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Lock,
  Map as MapIcon,
  PenSquare,
  Route,
} from 'lucide-react';
import { currentWeekIdentifier, SCHOOL_CORRIDORS } from '../data/puentePiedraData';
import { SensorTab, UserRole } from '../types';
import { AlColeLogo } from './AlColeLogo';

interface SensorModuleProps {
  role: UserRole;
  userName: string;
  userId: string;
  activeTab: SensorTab;
  generalReportSubmittedToday: boolean;
  weeklyPulseDoneSummary: string | null;
  onSubmitGeneralReport: (payload: {
    hub: string;
    congestion: string;
    summary: string;
  }) => void;
  onSubmitIncident: (payload: {
    hub: string;
    type: string;
    plate: string;
    notes: string;
  }) => void;
  onSubmitWeeklyPulse: (payload: { hub: string; answerLabel: string }) => void;
}

const HUBS = [
  'Óvalo Puente Piedra',
  'Av. Lecaros',
  'I.E. San Juan',
  'Paradero Copacabana',
];

export const SensorModule: React.FC<SensorModuleProps> = ({
  role,
  userName,
  userId,
  activeTab,
  generalReportSubmittedToday,
  weeklyPulseDoneSummary,
  onSubmitGeneralReport,
  onSubmitIncident,
  onSubmitWeeklyPulse,
}) => {
  const roleLabel = role === 'parent' ? 'Apoderado' : 'Estudiante';

  // Step 1 state
  const [genHub, setGenHub] = useState(HUBS[0]);
  const [genCongestion, setGenCongestion] = useState('Tráfico fluido y afluencia controlada');
  const [genSummary, setGenSummary] = useState('');

  // Step 2 state
  const [incHub, setIncHub] = useState(HUBS[0]);
  const [incType, setIncType] = useState('Incumplimiento o rechazo de medio pasaje');
  const [incPlate, setIncPlate] = useState('');
  const [incNotes, setIncNotes] = useState('');

  // Weekly pulse state
  const [pulseHub, setPulseHub] = useState(HUBS[0]);
  const [pulseChoice, setPulseChoice] = useState<'cumple' | 'medio_pasaje' | 'informalidad'>(
    'cumple'
  );

  const handleGenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!genSummary.trim()) return;
    onSubmitGeneralReport({
      hub: genHub,
      congestion: genCongestion,
      summary: genSummary.trim(),
    });
    setGenSummary('');
  };

  const handleIncidentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generalReportSubmittedToday || !incNotes.trim()) return;
    onSubmitIncident({
      hub: incHub,
      type: incType,
      plate: incPlate.trim().toUpperCase() || 'S/P',
      notes: incNotes.trim(),
    });
    setIncPlate('');
    setIncNotes('');
  };

  const handlePulseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (weeklyPulseDoneSummary) return;
    const labelMap = {
      cumple: 'Medio pasaje respetado y paraderos en orden',
      medio_pasaje: 'Problemas con cobro o respeto del medio pasaje',
      informalidad: 'Unidades informales o congestión excesiva',
    };
    onSubmitWeeklyPulse({
      hub: pulseHub,
      answerLabel: labelMap[pulseChoice],
    });
  };

  return (
    <div className="space-y-4">
      {/* Citizen Sensor Credential Card */}
      <div className="bg-white border border-rose-200/80 rounded-3xl p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <AlColeLogo size="md" />
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-[#D81B46]">
              Sensor Escolar · Red Ciudadana ATU
            </div>
            <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {userName} · {roleLabel}
            </div>
            <div className="text-xs text-slate-500 truncate">
              Puente Piedra – Lima · DNI <span className="font-mono-kpi font-bold text-slate-800">{userId}</span>
            </div>
          </div>
        </div>

        <span className="text-xs font-extrabold text-emerald-700">
          Sensor activo
        </span>
      </div>

      {/* 1. RUTAS */}
      {activeTab === 'rutas' && (
        <div className="grid grid-cols-1 gap-3.5">
          {SCHOOL_CORRIDORS.map((corridor, idx) => (
            <div
              key={corridor.code}
              className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-rose-100 text-[#D81B46]'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    <Route className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-mono-kpi text-[11px] font-extrabold text-[#D81B46]">
                      {corridor.code} · {corridor.schedule}
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900">{corridor.name}</h3>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{corridor.description}</p>

              {/* Visual Stop Timeline */}
              <div className="space-y-2 pt-1">
                {corridor.stops.map((stop, stopIdx) => (
                  <div key={stop} className="flex items-center gap-2.5 text-xs">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        stopIdx === 0 || stopIdx === corridor.stops.length - 1
                          ? 'bg-[#D81B46]'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span className="font-bold text-slate-800">{stop}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="font-bold text-emerald-700">{corridor.status}</span>
                <span className="text-slate-500 flex items-center gap-1">
                  <MapIcon className="w-3.5 h-3.5" />
                  Cobertura Puente Piedra
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. REPORTAR (TWO-STEP FLOW) */}
      {activeTab === 'reportar' && (
        <div className="space-y-3.5">
          <form
            onSubmit={handleGenSubmit}
            className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-[#D81B46] flex items-center justify-center shrink-0">
                  <PenSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#D81B46]">
                    Paso 1 obligatorio · Diario
                  </div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Reporte general del día a Central ATU
                  </h2>
                </div>
              </div>

              <span
                className={`text-xs font-extrabold ${
                  generalReportSubmittedToday ? 'text-emerald-700' : 'text-[#D81B46]'
                }`}
              >
                {generalReportSubmittedToday ? 'Completado hoy' : 'Pendiente hoy'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label
                  htmlFor="gen-hub-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Paradero principal hoy
                </label>
                <select
                  id="gen-hub-select"
                  value={genHub}
                  onChange={(e) => setGenHub(e.target.value)}
                  className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                >
                  {HUBS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="gen-congestion-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Condición de tráfico y afluencia
                </label>
                <select
                  id="gen-congestion-select"
                  value={genCongestion}
                  onChange={(e) => setGenCongestion(e.target.value)}
                  className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                >
                  <option value="Tráfico fluido y afluencia controlada">
                    Tráfico fluido y afluencia controlada
                  </option>
                  <option value="Congestión moderada en hora escolar">
                    Congestión moderada en hora escolar
                  </option>
                  <option value="Congestión alta y alta presencia de personas">
                    Congestión alta y alta presencia de personas
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="gen-summary-input"
                className="block text-[11px] font-bold text-slate-600 mb-1"
              >
                Observación general del día
              </label>
              <input
                id="gen-summary-input"
                type="text"
                required
                value={genSummary}
                onChange={(e) => setGenSummary(e.target.value)}
                placeholder="Ej: Recorrido completado; medio pasaje respetado en la mayoría de unidades."
                className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] btn-crimson text-white text-xs font-extrabold py-2.5 px-4 rounded-xl"
            >
              Enviar reporte general del día
            </button>
          </form>

          {/* Step 2 */}
          <div>
            {!generalReportSubmittedToday ? (
              <div className="h-full bg-slate-50 border border-dashed border-slate-300 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-slate-200/80 text-slate-600 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="text-xs font-extrabold text-slate-500">
                  Paso 2 bloqueado · Incidencia puntual
                </div>
                <p className="text-xs text-slate-700 max-w-xs leading-relaxed">
                  Completa primero el <strong>Reporte general del día</strong> para habilitar el envío de incidencias puntuales.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleIncidentSubmit}
                className="bg-white border border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-emerald-700">
                      Paso 2 habilitado · Incidencia puntual
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Reportar incidencia puntual a la ATU
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <div>
                    <label
                      htmlFor="inc-hub-select"
                      className="block text-[11px] font-bold text-slate-600 mb-1"
                    >
                      Paradero del incidente
                    </label>
                    <select
                      id="inc-hub-select"
                      value={incHub}
                      onChange={(e) => setIncHub(e.target.value)}
                      className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white"
                    >
                      {HUBS.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inc-type-select"
                      className="block text-[11px] font-bold text-slate-600 mb-1"
                    >
                      Tipo de incidencia
                    </label>
                    <select
                      id="inc-type-select"
                      value={incType}
                      onChange={(e) => setIncType(e.target.value)}
                      className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white"
                    >
                      <option value="Incumplimiento o rechazo de medio pasaje">
                        Incumplimiento o rechazo de medio pasaje
                      </option>
                      <option value="Unidad informal sin autorización ATU">
                        Unidad informal sin autorización ATU
                      </option>
                      <option value="Paradero congestionado o bloqueado">
                        Paradero congestionado o bloqueado
                      </option>
                      <option value="Riesgo vial o seguridad en paradero">
                        Riesgo vial o seguridad en paradero
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label
                      htmlFor="inc-plate-input"
                      className="block text-[11px] font-bold text-slate-600 mb-1"
                    >
                      Placa (opc.)
                    </label>
                    <input
                      id="inc-plate-input"
                      type="text"
                      value={incPlate}
                      onChange={(e) => setIncPlate(e.target.value)}
                      placeholder="C8F-492"
                      className="w-full min-h-[44px] font-mono-kpi border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold uppercase bg-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <label
                      htmlFor="inc-notes-input"
                      className="block text-[11px] font-bold text-slate-600 mb-1"
                    >
                      Descripción puntual
                    </label>
                    <input
                      id="inc-notes-input"
                      type="text"
                      required
                      value={incNotes}
                      onChange={(e) => setIncNotes(e.target.value)}
                      placeholder="Describe lo ocurrido en el paradero..."
                      className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] btn-crimson text-white text-xs font-extrabold py-2.5 px-4 rounded-xl"
                >
                  Enviar incidencia puntual a la ATU
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 3. PULSO SEMANAL */}
      {activeTab === 'pulso' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4 max-w-2xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Pulso semanal de cumplimiento
                </h2>
                <p className="text-xs text-slate-500">
                  Registro habilitado una vez por semana ({currentWeekIdentifier()})
                </p>
              </div>
            </div>

            <span className="text-xs font-extrabold text-[#D81B46] flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {weeklyPulseDoneSummary ? 'Enviado' : '1 vez / sem'}
            </span>
          </div>

          {weeklyPulseDoneSummary ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
              <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Pulso semanal enviado para esta semana</span>
              </div>
              <p className="text-xs text-emerald-800">{weeklyPulseDoneSummary}</p>
            </div>
          ) : (
            <form onSubmit={handlePulseSubmit} className="space-y-3.5 text-xs">
              <div>
                <label
                  htmlFor="pulse-hub-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Paradero evaluado esta semana
                </label>
                <select
                  id="pulse-hub-select"
                  value={pulseHub}
                  onChange={(e) => setPulseHub(e.target.value)}
                  className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold bg-white"
                >
                  {HUBS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-slate-900 mb-1">
                  ¿Cómo estuvo el cumplimiento normativo en tu ruta esta semana?
                </legend>
                {[
                  {
                    value: 'cumple',
                    label: 'Medio pasaje respetado y paraderos en orden',
                  },
                  {
                    value: 'medio_pasaje',
                    label: 'Problemas con cobro o respeto del medio pasaje',
                  },
                  {
                    value: 'informalidad',
                    label: 'Unidades informales o congestión excesiva',
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 min-h-[46px] p-3 rounded-2xl border cursor-pointer transition-colors ${
                      pulseChoice === opt.value
                        ? 'bg-[#FFF3F6] border-[#D81B46]'
                        : 'bg-white border-slate-200 hover:border-rose-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="weeklyPulseAnswer"
                      value={opt.value}
                      checked={pulseChoice === opt.value}
                      onChange={() =>
                        setPulseChoice(
                          opt.value as 'cumple' | 'medio_pasaje' | 'informalidad'
                        )
                      }
                      className="accent-[#D81B46] w-4 h-4"
                    />
                    <span className="font-semibold text-slate-900">{opt.label}</span>
                  </label>
                ))}
              </fieldset>

              <button
                type="submit"
                className="w-full min-h-[46px] btn-crimson text-white text-xs font-extrabold py-2.5 px-4 rounded-xl"
              >
                Enviar pulso semanal
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
