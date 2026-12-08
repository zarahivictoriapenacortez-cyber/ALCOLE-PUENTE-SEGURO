import React, { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'card' }) => {
  const { isInstallable, isInstalled, isIOS, isIOSSafari, isAndroid, install } =
    usePWAInstall();
  const [guideMode, setGuideMode] = useState<'ios' | 'android' | null>(null);

  if (isInstalled) {
    return null;
  }

  // Native Chromium / Android install prompt ready
  if (isInstallable) {
    if (variant === 'header') {
      return (
        <button
          type="button"
          onClick={install}
          title="Instalar AlCole en tu celular"
          className="min-h-[38px] px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-[11px] flex items-center gap-1 transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Instalar</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[46px] rounded-2xl border border-[#D81B46]/30 bg-[#FFF3F6] hover:bg-rose-100 text-[#A81134] font-extrabold text-xs px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
      >
        <Download className="w-4 h-4 text-[#D81B46]" />
        <span>Instalar AlCole en Android / Celular</span>
      </button>
    );
  }

  // Guided installation fallback for iPhone (iOS Safari) or Android browsers without deferred prompt
  if (isIOS || isAndroid) {
    const targetPlatform = isIOS ? 'ios' : 'android';
    const cardLabel = isIOS
      ? 'Agregar a pantalla de inicio (iPhone)'
      : 'Instalar como app (Android)';

    return (
      <>
        {variant === 'header' ? (
          <button
            type="button"
            onClick={() => setGuideMode(targetPlatform)}
            title={isIOS ? 'Instalar en iPhone' : 'Instalar en Android'}
            className="min-h-[38px] px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-[11px] flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>App</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setGuideMode(targetPlatform)}
            className="w-full min-h-[46px] rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-extrabold text-xs px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
          >
            <Smartphone className="w-4 h-4 text-[#D81B46]" />
            <span>{cardLabel}</span>
          </button>
        )}

        {guideMode && (
          <div className="absolute inset-0 z-50 bg-[#0B1324]/75 backdrop-blur-xs flex items-end justify-center p-0">
            <div className="bg-white w-full rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] border-t-2 border-[#D81B46] shadow-2xl space-y-4">
              <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {guideMode === 'ios'
                    ? 'Instalar AlCole en iPhone / iPad'
                    : 'Instalar AlCole en Android'}
                </h3>
                <button
                  type="button"
                  onClick={() => setGuideMode(null)}
                  aria-label="Cerrar guía"
                  className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {guideMode === 'ios' ? (
                <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                  {!isIOSSafari && (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-amber-900 font-semibold">
                      Para instalar en pantalla completa en iPhone, abre esta app en{' '}
                      <strong>Safari</strong>.
                    </div>
                  )}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
                    <Share className="w-5 h-5 text-[#D81B46] shrink-0" />
                    <span>
                      1. Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-[#D81B46] shrink-0" />
                    <span>
                      2. Desliza y selecciona <strong>Agregar a inicio</strong> para abrirla como app.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
                    <MoreVertical className="w-5 h-5 text-[#D81B46] shrink-0" />
                    <span>
                      1. Toca el menú <strong>⋮</strong> en la esquina superior de Chrome o tu navegador.
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
                    <Download className="w-5 h-5 text-[#D81B46] shrink-0" />
                    <span>
                      2. Elige <strong>Instalar aplicación</strong> o{' '}
                      <strong>Agregar a la pantalla principal</strong>.
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setGuideMode(null)}
                className="w-full min-h-[46px] btn-crimson text-white text-xs font-extrabold rounded-xl"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
