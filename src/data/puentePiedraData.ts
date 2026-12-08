import {
  ActaRecord,
  CorridorRoute,
  HubPoint,
  RoutineTask,
  SensorAlert,
  ShiftAssignment,
} from '../types';

export const STORAGE_PULSE_KEY = 'alcole_pp_weekly_pulse_v6';
export const STORAGE_GEN_REPORT_KEY = 'alcole_pp_daily_general_report_v6';

export const PUENTE_PIEDRA_HUBS: HubPoint[] = [
  {
    id: 'ovalo-pp',
    name: 'Óvalo Puente Piedra',
    lat: -11.8685,
    lng: -77.0715,
    nx: 0.46,
    ny: 0.68,
    intensity: 0.96,
    traffic: 'Congestión alta y tráfico intenso',
    crowds: 'Alta presencia de escolares y pasajeros',
    note: 'Punto crítico de convergencia vehicular y control ATU.',
  },
  {
    id: 'av-lecaros',
    name: 'Av. Lecaros',
    lat: -11.8648,
    lng: -77.0682,
    nx: 0.56,
    ny: 0.44,
    intensity: 0.88,
    traffic: 'Tráfico denso en horario de ingreso y salida',
    crowds: 'Presencia elevada de familias y escolares',
    note: 'Corredor con alta demanda de transporte escolar y urbano.',
  },
  {
    id: 'ie-san-juan',
    name: 'I.E. San Juan',
    lat: -11.8612,
    lng: -77.0748,
    nx: 0.34,
    ny: 0.32,
    intensity: 0.78,
    traffic: 'Flujo regulado con picos en entrada y salida',
    crowds: 'Concentración escolar en veredas y paraderos',
    note: 'Entorno educativo prioritario para fiscalización preventiva.',
  },
  {
    id: 'paradero-copacabana',
    name: 'Paradero Copacabana',
    lat: -11.8554,
    lng: -77.0762,
    nx: 0.68,
    ny: 0.56,
    intensity: 0.84,
    traffic: 'Congestión puntual por embarque y desembarque',
    crowds: 'Flujo constante de usuarios en paradero',
    note: 'Monitoreo activo de paraderos y cumplimiento de medio pasaje.',
  },
  {
    id: 'pan-norte-km25',
    name: 'Panamericana Norte Km 25',
    lat: -11.8722,
    lng: -77.0694,
    nx: 0.52,
    ny: 0.82,
    intensity: 0.90,
    traffic: 'Tráfico troncal elevado',
    crowds: 'Desplazamiento interdistrital y paraderos troncales',
    note: 'Eje troncal adyacente en Puente Piedra.',
  },
  {
    id: 'paradero-shangri-la',
    name: 'Paradero Shangri-La',
    lat: -11.8588,
    lng: -77.0655,
    nx: 0.76,
    ny: 0.28,
    intensity: 0.70,
    traffic: 'Congestión moderada',
    crowds: 'Afluencia vecinal y escolar',
    note: 'Punto complementario en sector este de Puente Piedra.',
  },
];

export const INITIAL_ROUTINE_TASKS: RoutineTask[] = [
  {
    id: 'RT-01',
    time: '06:45 AM',
    title: 'Verificación de habilitación y credenciales ATU',
    zone: 'Óvalo Puente Piedra · Av. Lecaros',
    checked: true,
    protocol:
      'Fiscalizar autorización vigente, tarjeta de circulación y condiciones de seguridad en unidades escolares y urbanas.',
    deliverable:
      'Registro de placas verificadas y actas preventivas emitidas en la franja matinal.',
  },
  {
    id: 'RT-02',
    time: '07:30 AM',
    title: 'Supervisión de medio pasaje y paraderos seguros',
    zone: 'I.E. San Juan · Entorno Escolar',
    checked: true,
    protocol:
      'Atender alertas de sensores de estudiantes y apoderados sobre cobro de medio pasaje y ascenso en zona autorizada.',
    deliverable:
      'Triaje de alertas de sensores y constancia de cumplimiento normativo escolar.',
  },
  {
    id: 'RT-03',
    time: '12:15 PM',
    title: 'Despeje de congestión y embarque en paradero',
    zone: 'Paradero Copacabana',
    checked: false,
    protocol:
      'Evitar bloqueo de paraderos modulares, ordenar embarque y desembarque, y coordinar relevo ante congestión vehicular.',
    deliverable:
      'Reporte de fluidez en paradero y derivación de turno si se requiere refuerzo.',
  },
  {
    id: 'RT-04',
    time: '18:00 PM',
    title: 'Cierre de jornada y remisión de informe a Central ATU',
    zone: 'Jurisdicción Puente Piedra',
    checked: false,
    protocol:
      'Consolidar actas emitidas, incidencias atendidas de sensores y derivaciones de turno para el cierre institucional.',
    deliverable: 'Informe de todo el día transmitido a la Central ATU.',
  },
];

export const INITIAL_ACTAS: ActaRecord[] = [
  {
    code: 'ACT-301',
    plate: 'A4X-710',
    hub: 'Óvalo Puente Piedra',
    cause: 'Servicio escolar sin autorización ATU',
    detail: 'Intervención en hora punta matutina.',
    status: 'Registrada',
    createdAt: '07:18 AM',
  },
  {
    code: 'ACT-300',
    plate: 'C8F-492',
    hub: 'Av. Lecaros',
    cause: 'Cobro indebido o negativa de medio pasaje escolar',
    detail: 'Respaldado por reporte de sensor estudiantil.',
    status: 'Derivada ATU',
    createdAt: '07:04 AM',
  },
];

export const INITIAL_ALERTS: SensorAlert[] = [
  {
    id: 'SEN-901',
    time: '07:12 AM',
    hub: 'Óvalo Puente Piedra',
    type: 'Incumplimiento o rechazo de medio pasaje',
    plate: 'C8F-492',
    detail: 'Reporte de sensor estudiantil sobre cobro superior al medio pasaje.',
    sensor: 'Estudiante · DNI 72948105',
    status: 'Pendiente',
  },
  {
    id: 'SEN-902',
    time: '07:24 AM',
    hub: 'Av. Lecaros',
    type: 'Unidad informal sin autorización ATU',
    plate: 'A4X-710',
    detail: 'Reporte de apoderado por unidad captando escolares sin habilitación.',
    sensor: 'Apoderado · DNI 45891234',
    status: 'Pendiente',
  },
];

export const INITIAL_SHIFTS: ShiftAssignment[] = [
  {
    id: 'SH-01',
    hub: 'Óvalo Puente Piedra',
    inspector: 'Insp. Carmen Pilar (ATU-2026-SEG)',
    slot: '06:45 - 10:30 AM (Ingreso Escolar)',
    reason: 'Turno base de fiscalización',
  },
  {
    id: 'SH-02',
    hub: 'Av. Lecaros',
    inspector: 'Insp. Marco Quispe (ATU-2026-410)',
    slot: '06:45 - 10:30 AM (Ingreso Escolar)',
    reason: 'Cobertura zona escolar',
  },
];

export const SCHOOL_CORRIDORS: CorridorRoute[] = [
  {
    code: 'PP-01',
    name: 'Corredor Óvalo Puente Piedra – Av. Lecaros',
    schedule: '06:45 – 08:15 AM',
    status: 'Operativo · Alta demanda',
    stops: ['Panamericana Km 25', 'Óvalo Puente Piedra', 'Av. Lecaros', 'I.E. San Juan'],
    description: 'Paraderos monitoreados con tótems SOS y fiscalización matinal activa.',
  },
  {
    code: 'PP-02',
    name: 'Corredor I.E. San Juan – Paradero Copacabana',
    schedule: '12:15 – 18:30 PM',
    status: 'Operativo · Fluido',
    stops: ['I.E. San Juan', 'Av. Lecaros', 'Paradero Copacabana', 'Paradero Shangri-La'],
    description: 'Cobertura de salida escolar y retorno vespertino con verificación de medio pasaje.',
  },
];

export function currentWeekIdentifier(): string {
  const d = new Date();
  const firstJan = new Date(d.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((d.getTime() - firstJan.getTime()) / 86400000);
  const week = Math.ceil((dayOfYear + firstJan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

export function currentDayIdentifier(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
