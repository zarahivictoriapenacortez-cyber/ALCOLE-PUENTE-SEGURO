import React, { useState } from 'react';
import { ShieldCheck, Users, GraduationCap, ArrowRight, AlertCircle } from 'lucide-react';
import { AuthMode, UserRole } from '../types';
import { AlColeLogo } from './AlColeLogo';

interface AuthScreenProps {
  initialRole: UserRole;
  onAuthenticate: (payload: {
    role: UserRole;
    userId: string;
    userName: string;
    assignedHub: string;
  }) => void;
}

const HUB_OPTIONS = [
  'Óvalo Puente Piedra',
  'Av. Lecaros',
  'I.E. San Juan',
  'Paradero Copacabana',
];

export const AuthScreen: React.FC<AuthScreenProps> = ({ initialRole, onAuthenticate }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<UserRole>(initialRole);
  const [idValue, setIdValue] = useState<string>(
    initialRole === 'inspector' ? 'ATU-2026-SEG' : initialRole === 'parent' ? '45891234' : '72948105'
  );
  const [password, setPassword] = useState<string>('••••••••');
  const [fullName, setFullName] = useState<string>('');
  const [assignedHub, setAssignedHub] = useState<string>('Óvalo Puente Piedra');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleRoleSelect = (nextRole: UserRole) => {
    setRole(nextRole);
    setErrorMessage('');
    if (authMode === 'login') {
      if (nextRole === 'inspector') setIdValue('ATU-2026-SEG');
      else if (nextRole === 'parent') setIdValue('45891234');
      else setIdValue('72948105');
    } else {
      setIdValue('');
    }
  };

  const handleModeChange = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    setErrorMessage('');
    if (nextMode === 'login') {
      if (role === 'inspector') setIdValue('ATU-2026-SEG');
      else if (role === 'parent') setIdValue('45891234');
      else setIdValue('72948105');
    } else {
      setIdValue('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = idValue.trim();
    const trimmedName = fullName.trim();

    if (role !== 'inspector' && !/^\d{8}$/.test(trimmedId)) {
      setErrorMessage('El DNI para Apoderado o Estudiante debe tener exactamente 8 dígitos numéricos.');
      return;
    }

    if (role === 'inspector' && trimmedId.length < 3) {
      setErrorMessage('Ingresa una credencial válida de Inspector ATU.');
      return;
    }

    if (authMode === 'register' && trimmedName.length < 3) {
      setErrorMessage('Ingresa tu nombre completo para registrar la cuenta.');
      return;
    }

    setErrorMessage('');

    const resolvedName =
      authMode === 'register'
        ? trimmedName
        : role === 'inspector'
          ? 'Inspector ATU – Unidad 402'
          : role === 'parent'
            ? 'Apoderado Sensor'
            : 'Estudiante Sensor';

    onAuthenticate({
      role,
      userId: trimmedId.toUpperCase(),
      userName: resolvedName,
      assignedHub: role === 'inspector' ? (authMode === 'register' ? assignedHub : 'Óvalo Puente Piedra') : 'Puente Piedra',
    });
  };

  return (
    <div className="min-h-full flex flex-col justify-center p-4 py-6">
      <div className="w-full space-y-4">
        {/* Brand Identity Lockup */}
        <div className="flex flex-col items-center text-center space-y-3.5 pt-2">
          <AlColeLogo size="lg" />

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#0F172A] leading-none">
              AlCole
            </h1>
            <span className="bg-gradient-to-r from-[#FF1E56] via-[#E11D48] to-[#C8123C] text-white text-sm sm:text-base font-extrabold px-4 py-1.5 rounded-full shadow-[0_6px_16px_-4px_rgba(225,29,72,0.45)] leading-none">
              Puente Seguro
            </span>
          </div>

          <p className="text-xs sm:text-sm font-medium text-slate-600">
            Fiscalización y Trazabilidad Escolar • Puente Piedra, Lima
          </p>
        </div>

        {/* Auth Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#F2D5DD] rounded-3xl p-5 sm:p-7 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.16)] flex flex-col justify-between space-y-5"
        >
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#FFF3F6] p-1 rounded-2xl border border-[#F3D5DD]">
              <button
                type="button"
                onClick={() => handleModeChange('login')}
                className={`min-h-[44px] rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  authMode === 'login'
                    ? 'bg-white text-[#D81B46] shadow-xs'
                    : 'text-slate-600 hover:text-[#D81B46]'
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('register')}
                className={`min-h-[44px] rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  authMode === 'register'
                    ? 'bg-white text-[#D81B46] shadow-xs'
                    : 'text-slate-600 hover:text-[#D81B46]'
                }`}
              >
                Crear cuenta
              </button>
            </div>

            {/* Role Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600">
                Selecciona tu rol en el sistema
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('inspector')}
                  className={`min-h-[76px] rounded-2xl p-2.5 text-left border transition-all flex flex-col justify-between ${
                    role === 'inspector'
                      ? 'bg-[#FFF3F6] border-[#D81B46] shadow-[0_6px_16px_-8px_rgba(216,27,70,0.45)]'
                      : 'bg-slate-50/70 border-slate-200 hover:border-rose-200'
                  }`}
                >
                  <ShieldCheck
                    className={`w-4 h-4 ${role === 'inspector' ? 'text-[#D81B46]' : 'text-slate-500'}`}
                  />
                  <div>
                    <div
                      className={`text-xs font-extrabold leading-tight ${
                        role === 'inspector' ? 'text-[#D81B46]' : 'text-slate-900'
                      }`}
                    >
                      Inspector ATU
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                      Actas, Mapa
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('parent')}
                  className={`min-h-[76px] rounded-2xl p-2.5 text-left border transition-all flex flex-col justify-between ${
                    role === 'parent'
                      ? 'bg-[#EEF2FF] border-[#4F46E5] shadow-[0_6px_16px_-8px_rgba(79,70,229,0.4)]'
                      : 'bg-slate-50/70 border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  <Users
                    className={`w-4 h-4 ${role === 'parent' ? 'text-[#4F46E5]' : 'text-slate-500'}`}
                  />
                  <div>
                    <div
                      className={`text-xs font-extrabold leading-tight ${
                        role === 'parent' ? 'text-[#4F46E5]' : 'text-slate-900'
                      }`}
                    >
                      Apoderado
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                      Sensor, Rutas
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('student')}
                  className={`min-h-[76px] rounded-2xl p-2.5 text-left border transition-all flex flex-col justify-between ${
                    role === 'student'
                      ? 'bg-[#ECFDF5] border-[#059669] shadow-[0_6px_16px_-8px_rgba(5,150,105,0.4)]'
                      : 'bg-slate-50/70 border-slate-200 hover:border-emerald-200'
                  }`}
                >
                  <GraduationCap
                    className={`w-4 h-4 ${role === 'student' ? 'text-[#059669]' : 'text-slate-500'}`}
                  />
                  <div>
                    <div
                      className={`text-xs font-extrabold leading-tight ${
                        role === 'student' ? 'text-[#059669]' : 'text-slate-900'
                      }`}
                    >
                      Estudiante
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                      Sensor, Pulso
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {authMode === 'register' && (
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Nombre completo
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      role === 'inspector'
                        ? 'Ej: Inspector ATU – Unidad 402'
                        : role === 'parent'
                          ? 'Ej: Rosa Elena Huamán'
                          : 'Ej: Mateo Quispe León'
                    }
                    className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                  />
                </div>

                {role === 'inspector' && (
                  <div>
                    <label
                      htmlFor="reg-inspector-hub"
                      className="block text-[11px] font-bold text-slate-600 mb-1"
                    >
                      Punto base en Puente Piedra
                    </label>
                    <select
                      id="reg-inspector-hub"
                      value={assignedHub}
                      onChange={(e) => setAssignedHub(e.target.value)}
                      className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                    >
                      {HUB_OPTIONS.map((hub) => (
                        <option key={hub} value={hub}>
                          {hub}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label
                  htmlFor="auth-id-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  {role === 'inspector' ? 'Credencial de Inspector ATU' : 'Número de DNI (8 dígitos)'}
                </label>
                <input
                  id="auth-id-input"
                  type="text"
                  inputMode={role === 'inspector' ? 'text' : 'numeric'}
                  autoComplete="username"
                  autoCapitalize="characters"
                  value={idValue}
                  onChange={(e) => setIdValue(e.target.value)}
                  placeholder={
                    role === 'inspector'
                      ? 'Ej: ATU-2026-SEG'
                      : role === 'parent'
                        ? 'Ej: 45891234'
                        : 'Ej: 72948105'
                  }
                  required
                  className="w-full min-h-[44px] font-mono-kpi border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 uppercase bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Clave de acceso
                </label>
                <input
                  id="auth-password-input"
                  type="password"
                  autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs font-bold text-[#A81134] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              className="w-full min-h-[48px] btn-crimson text-white font-extrabold text-xs py-3 px-4 rounded-2xl flex items-center justify-center gap-2 tracking-wide"
            >
              <span>{authMode === 'register' ? 'Crear cuenta' : 'Iniciar sesión'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => handleModeChange(authMode === 'login' ? 'register' : 'login')}
                className="min-h-[40px] px-3 text-xs font-bold text-[#D81B46] hover:underline"
              >
                {authMode === 'register'
                  ? '¿Ya tienes cuenta? Iniciar sesión'
                  : '¿No tienes cuenta? Crear cuenta'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
