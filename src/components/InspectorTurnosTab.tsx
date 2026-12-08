import React, { useState } from 'react';
import { CalendarClock, ChevronRight, FileText, Send, UserCheck, X } from 'lucide-react';
import { currentDayIdentifier } from '../data/puentePiedraData';
import { RoutineTask, ShiftAssignment } from '../types';

interface InspectorTurnosTabProps {
  shifts: ShiftAssignment[];
  routineTasks: RoutineTask[];
  actasCount: number;
  alertsCount: number;
  onAddShift: (payload: Omit<ShiftAssignment, 'id'>) => void;
  onToggleRoutine: (taskId: string) => void;
  onSendReport: (reportText: string) => void;
}

const ZONE_OPTIONS = [
  'Óvalo Puente Piedra',
  'Av. Lecaros',
  'I.E. San Juan',
  'Paradero Copacabana',
];

const INSPECTOR_OPTIONS = [
  'Insp. Marco Quispe (ATU-2026-410)',
  'Insp. Lucía Paredes (ATU-2026-415)',
  'Insp. David Mendoza (ATU-2026-421)',
  'Insp. Carmen Pilar (ATU-2026-SEG)',
];

const SLOT_OPTIONS = [
  '06:45 - 10:30 AM (Ingreso Escolar)',
  '12:00 - 15:00 PM (Salida Intermedia)',
  '16:30 - 19:30 PM (Retorno Vespertino)',
];

export const InspectorTurnosTab: React.FC<InspectorTurnosTabProps> = ({
  shifts,
  routineTasks,
  actasCount,
  alertsCount,
  onAddShift,
  onToggleRoutine,
  onSendReport,
}) => {
  const [zone, setZone] = useState(ZONE_OPTIONS[0]);
  const [inspector, setInspector] = useState(INSPECTOR_OPTIONS[0]);
  const [slot, setSlot] = useState(SLOT_OPTIONS[0]);
  const [reason, setReason] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [reportOutput, setReportOutput] = useState(
    'Presiona "Generar informe de todo el día" para consolidar actas, turnos, alertas y cumplimiento de la jornada.'
  );

  const completedCount = routineTasks.filter((t) => t.checked).length;
  const selectedTask = routineTasks.find((t) => t.id === selectedTaskId) || null;

  const handleAssignShift = () => {
    onAddShift({
      hub: zone,
      inspector,
      slot,
      reason: reason.trim() || 'Asignación o derivación operativa en zona',
    });
    setReason('');
  };

  const buildDayReport = (): string => {
    const shiftsSummary = shifts
      .map((s) => `- ${s.hub}: ${s.inspector} (${s.slot}) — ${s.reason}`)
      .join('\n');

    return `INFORME DE TODO EL DÍA — ALCOLE PUENTE SEGURO (ATU)
Fecha de corte: ${currentDayIdentifier()}
Entidad beneficiaria: ATU · Jurisdicción: Puente Piedra
Tareas de rutina completadas: ${completedCount}/${routineTasks.length}
Actas emitidas: ${actasCount} | Alertas de sensores: ${alertsCount}
Turnos y derivaciones activas:
${shiftsSummary}`;
  };

  const handleGenerateReport = () => {
    const text = buildDayReport();
    setReportOutput(text);
  };

  const handleSendToCentral = () => {
    const text = buildDayReport();
    setReportOutput(text);
    onSendReport(text);
  };

  return (
    <div className="space-y-3.5">
      {/* Assign / Derive Shifts */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Asignar o derivar turno en zona
              </h2>
              <p className="text-xs text-slate-500">
                Relevo operativo entre puntos de Puente Piedra
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            aria-label="Zona del turno"
            className="min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
          >
            {ZONE_OPTIONS.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>

          <select
            value={inspector}
            onChange={(e) => setInspector(e.target.value)}
            aria-label="Inspector asignado"
            className="min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
          >
            {INSPECTOR_OPTIONS.map((ins) => (
              <option key={ins} value={ins}>
                {ins}
              </option>
            ))}
          </select>

          <select
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            aria-label="Franja horaria"
            className="min-h-[44px] border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
          >
            {SLOT_OPTIONS.map((sl) => (
              <option key={sl} value={sl}>
                {sl}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Motivo de asignación o derivación (ej: relevo en zona escolar)"
            className="flex-1 min-h-[44px] border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
          />
          <button
            type="button"
            onClick={handleAssignShift}
            className="min-h-[44px] btn-crimson text-white text-xs font-extrabold px-4 py-2 rounded-xl shrink-0"
          >
            Asignar / Derivar
          </button>
        </div>

        <div className="space-y-2 pt-1">
          {shifts.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-0.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <strong className="text-slate-900">{s.hub}</strong>
                <span className="font-bold text-[#D81B46]">{s.inspector}</span>
              </div>
              <div className="text-[11px] text-slate-600">
                {s.slot} · Motivo: {s.reason}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Routine + Full Day Report */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Rutina del fiscalizador ATU
              </h3>
              <p className="text-xs text-slate-500">
                Marca tareas o abre Ver detalle para consultar protocolo
              </p>
            </div>
          </div>

          <span className="font-mono-kpi text-xs font-extrabold text-[#D81B46] shrink-0">
            {completedCount}/{routineTasks.length} listas
          </span>
        </div>

        <div className="space-y-2">
          {routineTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-2.5"
            >
              <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={task.checked}
                  onChange={() => onToggleRoutine(task.id)}
                  className="mt-1 w-4 h-4 accent-[#D81B46] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 leading-snug">
                    <span className="font-mono-kpi text-[#D81B46]">{task.time}</span> · {task.title}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">{task.zone}</div>
                </div>
              </label>

              <button
                type="button"
                onClick={() =>
                  setSelectedTaskId(selectedTaskId === task.id ? null : task.id)
                }
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-[#FFF3F6] text-[#D81B46] text-[11px] font-extrabold flex items-center gap-1 shrink-0 transition-colors"
              >
                <span>Ver detalle</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {selectedTask && (
          <div className="control-center-navy rounded-2xl p-4 text-white text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-kpi text-[11px] font-extrabold text-[#FB7185]">
                {selectedTask.id} · {selectedTask.time}
              </span>
              <button
                type="button"
                onClick={() => setSelectedTaskId(null)}
                className="text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cerrar</span>
              </button>
            </div>
            <div className="font-extrabold text-sm text-white">{selectedTask.title}</div>
            <div className="text-[11px] text-rose-200 font-semibold">
              Zona: {selectedTask.zone} · Estado:{' '}
              {selectedTask.checked ? 'Completada' : 'Pendiente'}
            </div>
            <p className="text-slate-200 leading-relaxed">
              <strong>Protocolo ATU:</strong> {selectedTask.protocol}
            </p>
            <div className="text-emerald-300 font-bold">
              Entregable: {selectedTask.deliverable}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleGenerateReport}
            className="min-h-[44px] btn-crimson text-white text-xs font-extrabold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generar informe del día</span>
          </button>
          <button
            type="button"
            onClick={handleSendToCentral}
            className="min-h-[44px] py-2.5 px-3 rounded-xl border border-[#D81B46] bg-[#FFF3F6] hover:bg-rose-100 text-[#A81134] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar a la Central</span>
          </button>
        </div>

        <pre className="rounded-2xl bg-[#0B1324] text-slate-100 p-3.5 text-[11px] whitespace-pre-wrap leading-relaxed font-mono-kpi">
          {reportOutput}
        </pre>
      </div>
    </div>
  );
};
