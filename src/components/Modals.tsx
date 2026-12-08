import React from 'react';
import { BellRing, CheckCircle2, LogOut, X } from 'lucide-react';

interface SosModalProps {
  open: boolean;
  secondsLeft: number;
  dispatched: boolean;
  onCancel: () => void;
  onDispatchNow: () => void;
}

export const SosCountdownModal: React.FC<SosModalProps> = ({
  open,
  secondsLeft,
  dispatched,
  onCancel,
  onDispatchNow,
}) => {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 bg-[#0B1324]/75 backdrop-blur-xs flex items-end justify-center p-0">
      <div className="bg-white w-full rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] border-t-2 border-[#D81B46] shadow-2xl space-y-4 text-center">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto" />

        <div className="w-14 h-14 mx-auto rounded-2xl alcole-header-gradient text-white flex items-center justify-center shadow-lg">
          <BellRing className="w-7 h-7" />
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-slate-900">
            Despacho de Emergencia ATU
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Enviando alerta inmediata a Central ATU y Serenazgo Puente Piedra en{' '}
            <strong className="text-[#D81B46] text-sm font-mono-kpi">{secondsLeft}</strong> segundos...
          </p>
        </div>

        {dispatched && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-900 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Alerta SOS despachada con ubicación en Puente Piedra.</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[46px] py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-extrabold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>{dispatched ? 'Cerrar' : 'Cancelar'}</span>
          </button>
          <button
            type="button"
            onClick={onDispatchNow}
            className="min-h-[46px] btn-crimson text-white py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center"
          >
            Enviar ahora
          </button>
        </div>
      </div>
    </div>
  );
};

interface LogoutModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 bg-[#0B1324]/70 backdrop-blur-xs flex items-end justify-center p-0">
      <div className="bg-white w-full rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] border-t border-slate-200 shadow-2xl space-y-4">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto" />

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#D81B46] flex items-center justify-center shrink-0">
            <LogOut className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-[#D81B46]">Cerrar sesión operativa</div>
            <h2 className="text-sm font-extrabold text-slate-900">
              ¿Deseas salir de AlCole - Puente Seguro?
            </h2>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Volverás a la pantalla de acceso manteniendo tus actas, turnos, alertas y reportes registrados en la sesión.
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[46px] py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-extrabold text-slate-800 transition-colors"
          >
            Continuar aquí
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[46px] btn-crimson text-white py-2.5 px-4 rounded-xl text-xs font-extrabold"
          >
            Sí, salir
          </button>
        </div>
      </div>
    </div>
  );
};
