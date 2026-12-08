import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Bell,
  Bus,
  CalendarClock,
  FileCheck2,
  LogOut,
  Map as MapIcon,
  PenSquare,
  Route,
  ShieldCheck,
  Siren,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { InspectorActasTab } from './components/InspectorActasTab';
import { InspectorAlertasTab } from './components/InspectorAlertasTab';
import { InspectorMapasTab } from './components/InspectorMapasTab';
import { InspectorMetricasTab } from './components/InspectorMetricasTab';
import { InspectorTurnosTab } from './components/InspectorTurnosTab';
import { LogoutConfirmModal, SosCountdownModal } from './components/Modals';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SensorModule } from './components/SensorModule';
import {
  currentDayIdentifier,
  currentWeekIdentifier,
  INITIAL_ACTAS,
  INITIAL_ALERTS,
  INITIAL_ROUTINE_TASKS,
  INITIAL_SHIFTS,
  STORAGE_GEN_REPORT_KEY,
  STORAGE_PULSE_KEY,
} from './data/puentePiedraData';
import {
  ActaRecord,
  ActaStatus,
  AlertStatus,
  InspectorTab,
  RoutineTask,
  SensorAlert,
  SensorTab,
  ShiftAssignment,
  UserRole,
} from './types';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [role, setRole] = useState<UserRole>('inspector');
  const [userId, setUserId] = useState<string>('ATU-2026-SEG');
  const [userName, setUserName] = useState<string>('Inspector ATU – Unidad 402');
  const [assignedHub, setAssignedHub] = useState<string>('Óvalo Puente Piedra');

  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('actas');
  const [sensorTab, setSensorTab] = useState<SensorTab>('rutas');

  const [actas, setActas] = useState<ActaRecord[]>(INITIAL_ACTAS);
  const [alerts, setAlerts] = useState<SensorAlert[]>(INITIAL_ALERTS);
  const [shifts, setShifts] = useState<ShiftAssignment[]>(INITIAL_SHIFTS);
  const [routineTasks, setRoutineTasks] = useState<RoutineTask[]>(INITIAL_ROUTINE_TASKS);

  const [generalReportSubmittedToday, setGeneralReportSubmittedToday] = useState<boolean>(false);
  const [weeklyPulseDoneSummary, setWeeklyPulseDoneSummary] = useState<string | null>(null);

  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState<boolean>(false);

  // SOS Countdown state
  const [sosModalOpen, setSosModalOpen] = useState<boolean>(false);
  const [sosSecondsLeft, setSosSecondsLeft] = useState<number>(3);
  const [sosDispatched, setSosDispatched] = useState<boolean>(false);
  const sosTimerRef = useRef<number | null>(null);

  // Restore persisted daily general report & weekly pulse
  useEffect(() => {
    try {
      const rawPulse = localStorage.getItem(STORAGE_PULSE_KEY);
      if (rawPulse) {
        const parsed = JSON.parse(rawPulse);
        if (parsed.weekKey === currentWeekIdentifier()) {
          setWeeklyPulseDoneSummary(parsed.summary || 'Registrado esta semana.');
        }
      }
    } catch {
      // Ignore storage failures
    }

    try {
      const rawGen = localStorage.getItem(STORAGE_GEN_REPORT_KEY);
      if (rawGen) {
        const parsedGen = JSON.parse(rawGen);
        if (parsedGen.dayKey === currentDayIdentifier()) {
          setGeneralReportSubmittedToday(true);
        }
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const clearSosTimer = () => {
    if (sosTimerRef.current !== null) {
      window.clearInterval(sosTimerRef.current);
      sosTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearSosTimer();
  }, []);

  const dispatchSosNow = () => {
    clearSosTimer();
    setSosSecondsLeft(0);
    setSosDispatched(true);

    const nextId = `SOS-${800 + alerts.length + 1}`;
    const newSosAlert: SensorAlert = {
      id: nextId,
      time: 'Ahora',
      hub: 'Óvalo Puente Piedra',
      type: 'Alerta SOS inmediata (ATU + Serenazgo)',
      plate: 'S/P',
      detail: `Activación SOS por ${userName} (${userId}).`,
      sensor: 'Botón SOS',
      status: 'Pendiente',
    };

    setAlerts((prev) => [newSosAlert, ...prev]);
  };

  const openSosModal = () => {
    clearSosTimer();
    setSosDispatched(false);
    setSosSecondsLeft(3);
    setSosModalOpen(true);

    sosTimerRef.current = window.setInterval(() => {
      setSosSecondsLeft((prev) => {
        if (prev <= 1) {
          dispatchSosNow();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelSosModal = () => {
    clearSosTimer();
    setSosModalOpen(false);
  };

  const handleAuthenticate = (payload: {
    role: UserRole;
    userId: string;
    userName: string;
    assignedHub: string;
  }) => {
    setRole(payload.role);
    setUserId(payload.userId);
    setUserName(payload.userName);
    setAssignedHub(payload.assignedHub);
    setIsAuthenticated(true);
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'inspector') {
      setUserId('ATU-2026-SEG');
      setUserName('Inspector ATU – Unidad 402');
      setAssignedHub('Óvalo Puente Piedra');
    } else if (nextRole === 'parent') {
      setUserId('45891234');
      setUserName('Apoderado Sensor');
      setAssignedHub('Puente Piedra');
    } else {
      setUserId('72948105');
      setUserName('Estudiante Sensor');
      setAssignedHub('Puente Piedra');
    }
    setStatusBanner(
      `Vista cambiada a ${
        nextRole === 'inspector'
          ? 'Inspector ATU'
          : nextRole === 'parent'
            ? 'Apoderado'
            : 'Estudiante'
      }.`
    );
  };

  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false);
    cancelSosModal();
    setStatusBanner(null);
    setIsAuthenticated(false);
  };

  const handleIssueActa = (payload: {
    plate: string;
    hub: string;
    cause: string;
    detail: string;
  }) => {
    const code = `ACT-${300 + actas.length + 1}`;
    const newActa: ActaRecord = {
      code,
      plate: payload.plate,
      hub: payload.hub,
      cause: payload.cause,
      detail: payload.detail || 'Registrada en campo por inspector ATU.',
      status: 'Registrada',
      createdAt: 'Ahora',
    };
    setActas((prev) => [newActa, ...prev]);
    setStatusBanner(`Acta ${code} emitida para placa ${payload.plate} en ${payload.hub}.`);
  };

  const handleCycleActaStatus = (code: string) => {
    const order: ActaStatus[] = ['Registrada', 'Derivada ATU', 'Notificada'];
    let updatedStatus: ActaStatus = 'Registrada';
    setActas((prev) =>
      prev.map((a) => {
        if (a.code !== code) return a;
        const nextStatus = order[(order.indexOf(a.status) + 1) % order.length];
        updatedStatus = nextStatus;
        return { ...a, status: nextStatus };
      })
    );
    setStatusBanner(`Estado de ${code} actualizado a: ${updatedStatus}.`);
  };

  const handleUpdateAlertStatus = (id: string, status: AlertStatus) => {
    setAlerts((prev) => prev.map((al) => (al.id === id ? { ...al, status } : al)));
    setStatusBanner(`Alerta ${id} marcada como ${status}.`);
  };

  const handleAddShift = (payload: Omit<ShiftAssignment, 'id'>) => {
    const nextShift: ShiftAssignment = {
      id: `SH-${Date.now()}`,
      ...payload,
    };
    setShifts((prev) => [nextShift, ...prev]);
    setStatusBanner(`Turno en ${payload.hub} asignado/derivado a ${payload.inspector}.`);
  };

  const handleToggleRoutine = (taskId: string) => {
    setRoutineTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, checked: !t.checked } : t))
    );
  };

  const handleSubmitGeneralReport = (payload: {
    hub: string;
    congestion: string;
    summary: string;
  }) => {
    const fullSummary = `${payload.hub} · ${payload.congestion}: ${payload.summary}`;
    setGeneralReportSubmittedToday(true);
    try {
      localStorage.setItem(
        STORAGE_GEN_REPORT_KEY,
        JSON.stringify({ dayKey: currentDayIdentifier(), summary: fullSummary })
      );
    } catch {
      // Ignore storage errors
    }

    const genAlert: SensorAlert = {
      id: `GEN-${500 + alerts.length + 1}`,
      time: 'Hoy',
      hub: payload.hub,
      type: 'Reporte General del Día',
      plate: 'N/A',
      detail: fullSummary,
      sensor: `${role === 'parent' ? 'Apoderado' : 'Estudiante'} · DNI ${userId}`,
      status: 'Pendiente',
    };
    setAlerts((prev) => [genAlert, ...prev]);
    setStatusBanner('Reporte general del día enviado. Paso 2 (Incidencia puntual) habilitado.');
  };

  const handleSubmitIncident = (payload: {
    hub: string;
    type: string;
    plate: string;
    notes: string;
  }) => {
    const incAlert: SensorAlert = {
      id: `INC-${500 + alerts.length + 1}`,
      time: 'Ahora',
      hub: payload.hub,
      type: payload.type,
      plate: payload.plate,
      detail: payload.notes,
      sensor: `${role === 'parent' ? 'Apoderado' : 'Estudiante'} · DNI ${userId}`,
      status: 'Pendiente',
    };
    setAlerts((prev) => [incAlert, ...prev]);
    setStatusBanner('Incidencia puntual enviada a la Central Web ATU.');
  };

  const handleSubmitWeeklyPulse = (payload: { hub: string; answerLabel: string }) => {
    const weekKey = currentWeekIdentifier();
    const summary = `${weekKey} · ${payload.hub}: ${payload.answerLabel}`;
    setWeeklyPulseDoneSummary(summary);
    try {
      localStorage.setItem(STORAGE_PULSE_KEY, JSON.stringify({ weekKey, summary }));
    } catch {
      // Ignore storage errors
    }
    setStatusBanner('Pulso semanal registrado para la ATU.');
  };

  const inspectorNavItems: { key: InspectorTab; label: string; icon: typeof FileCheck2 }[] = [
    { key: 'actas', label: 'Actas', icon: FileCheck2 },
    { key: 'mapas', label: 'Mapas', icon: MapIcon },
    { key: 'alertas', label: 'Alertas', icon: Bell },
    { key: 'turnos', label: 'Turnos', icon: CalendarClock },
    { key: 'metricas', label: 'Métricas', icon: BarChart3 },
  ];

  const sensorNavItems: { key: SensorTab; label: string; icon: typeof Route }[] = [
    { key: 'rutas', label: 'Rutas', icon: Route },
    { key: 'reportar', label: 'Reportar', icon: PenSquare },
    { key: 'pulso', label: 'Pulso', icon: Activity },
  ];

  return (
    <div className="h-[100dvh] sm:min-h-screen w-full sm:py-5 sm:px-4 flex items-center justify-center overflow-hidden">
      {/* Native Mobile App Viewport (full-bleed 100dvh on phones, 430px mobile frame on desktop) */}
      <div className="w-full sm:max-w-[430px] h-[100dvh] sm:h-[min(860px,calc(100dvh-2.5rem))] sm:rounded-[38px] sm:border-[8px] sm:border-[#0B1324] sm:shadow-[0_28px_70px_-15px_rgba(11,19,36,0.45)] bg-[#FFF7F9] flex flex-col relative overflow-hidden pl-safe pr-safe">
        {!isAuthenticated ? (
          <>
            <div className="bg-gradient-to-r from-[#E11D48] via-[#D81B46] to-[#9E0E32] pt-safe shrink-0" />
            <div className="flex-1 overflow-y-auto mobile-scroll-area pb-safe">
              <AuthScreen initialRole={role} onAuthenticate={handleAuthenticate} />
            </div>
          </>
        ) : (
          <>
            {/* Compact Native Top App Header with safe-area support */}
            <header className="alcole-header-gradient text-white z-30 pt-safe shrink-0">
              <div className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
                    <Bus className="w-5 h-5 text-white" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg font-extrabold tracking-tight text-white leading-none whitespace-nowrap">
                        AlCole
                      </span>
                      <span className="bg-white/95 text-[#B91138] text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs whitespace-nowrap">
                        Puente Seguro
                      </span>
                    </div>
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-rose-100 mt-0.5 truncate">
                      RUTAS &amp; PARADEROS GPS
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={openSosModal}
                    className="min-h-[38px] px-3 py-1 rounded-full bg-white text-[#D81B46] hover:bg-rose-50 border border-rose-200 font-extrabold text-xs flex items-center gap-1 shadow-sm transition-colors whitespace-nowrap"
                  >
                    <Siren className="w-3.5 h-3.5 text-[#D81B46]" />
                    <span>SOS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLogoutModalOpen(true)}
                    aria-label="Salir"
                    title="Salir"
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </header>

            {/* Scrollable Mobile Content Area */}
            <main className="flex-1 overflow-y-auto mobile-scroll-area px-3.5 pt-3.5 pb-5 space-y-3.5">
              <OfflineIndicator />
              {/* Identity & Role Switcher Card */}
              <div className="bg-gradient-to-r from-[#8A0C2D] via-[#B91138] to-[#D81B46] text-white rounded-3xl p-3.5 shadow-md flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white text-emerald-600 flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">
                      {userName}
                    </div>
                    <div className="text-[10px] text-rose-100 truncate">
                      {role === 'inspector'
                        ? `Inspector ATU · ${userId}`
                        : `${role === 'parent' ? 'Apoderado' : 'Estudiante'} · DNI ${userId}`}
                    </div>
                  </div>
                </div>

                <select
                  value={role}
                  onChange={(e) => handleSwitchRole(e.target.value as UserRole)}
                  aria-label="Cambiar rol activo"
                  className="min-h-[36px] bg-[#6D0822] hover:bg-[#5A061B] text-white border border-rose-200/40 rounded-xl px-2.5 py-1 text-[11px] font-extrabold focus:outline-none cursor-pointer shrink-0"
                >
                  <option value="inspector">Inspector ATU</option>
                  <option value="parent">Apoderado</option>
                  <option value="student">Estudiante</option>
                </select>
              </div>

              {/* Dismissible Status Banner */}
              {statusBanner && (
                <div className="rounded-2xl bg-[#0B1324] text-white px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 shadow-sm">
                  <span className="leading-snug">{statusBanner}</span>
                  <button
                    type="button"
                    onClick={() => setStatusBanner(null)}
                    className="text-rose-300 hover:text-white font-extrabold flex items-center gap-1 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Active Role Module */}
              <AnimatePresence mode="wait">
                {role === 'inspector' ? (
                  <motion.div
                    key={`ins-${inspectorTab}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {inspectorTab === 'actas' && (
                      <InspectorActasTab
                        actas={actas}
                        alertsCount={alerts.length}
                        onIssueActa={handleIssueActa}
                        onCycleActaStatus={handleCycleActaStatus}
                      />
                    )}
                    {inspectorTab === 'mapas' && <InspectorMapasTab />}
                    {inspectorTab === 'alertas' && (
                      <InspectorAlertasTab
                        alerts={alerts}
                        onUpdateAlertStatus={handleUpdateAlertStatus}
                        onSyncCentral={() =>
                          setStatusBanner(
                            `Sincronizados ${alerts.length} reportes de sensores con la Central ATU.`
                          )
                        }
                      />
                    )}
                    {inspectorTab === 'turnos' && (
                      <InspectorTurnosTab
                        shifts={shifts}
                        routineTasks={routineTasks}
                        actasCount={actas.length}
                        alertsCount={alerts.length}
                        onAddShift={handleAddShift}
                        onToggleRoutine={handleToggleRoutine}
                        onSendReport={() =>
                          setStatusBanner('Informe del día enviado a la Central ATU.')
                        }
                      />
                    )}
                    {inspectorTab === 'metricas' && <InspectorMetricasTab actasCount={actas.length} />}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`sen-${sensorTab}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SensorModule
                      role={role}
                      userName={userName}
                      userId={userId}
                      activeTab={sensorTab}
                      generalReportSubmittedToday={generalReportSubmittedToday}
                      weeklyPulseDoneSummary={weeklyPulseDoneSummary}
                      onSubmitGeneralReport={handleSubmitGeneralReport}
                      onSubmitIncident={handleSubmitIncident}
                      onSubmitWeeklyPulse={handleSubmitWeeklyPulse}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Fixed Bottom Crimson Navigation Bar inside Mobile Frame */}
            <nav className="bottom-nav-crimson shrink-0 z-30 pb-safe">
              <div className="px-2 py-1.5">
                {role === 'inspector' ? (
                  <div className="grid grid-cols-5 gap-1">
                    {inspectorNavItems.map((item) => {
                      const Icon = item.icon;
                      const active = inspectorTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setInspectorTab(item.key)}
                          className={`min-h-[46px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-all whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#A81134] shadow-sm'
                              : 'text-white/90 hover:bg-white/10'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    {sensorNavItems.map((item) => {
                      const Icon = item.icon;
                      const active = sensorTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setSensorTab(item.key)}
                          className={`min-h-[46px] rounded-2xl py-1 px-2 flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold transition-all whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#A81134] shadow-sm'
                              : 'text-white/90 hover:bg-white/10'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            {/* Modals inside Mobile App Frame */}
            <SosCountdownModal
              open={sosModalOpen}
              secondsLeft={sosSecondsLeft}
              dispatched={sosDispatched}
              onCancel={cancelSosModal}
              onDispatchNow={dispatchSosNow}
            />

            <LogoutConfirmModal
              open={logoutModalOpen}
              onCancel={() => setLogoutModalOpen(false)}
              onConfirm={handleLogoutConfirm}
            />
          </>
        )}
      </div>
    </div>
  );
}
