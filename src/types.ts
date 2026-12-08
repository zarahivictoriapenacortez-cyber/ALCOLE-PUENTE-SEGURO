export type UserRole = 'inspector' | 'parent' | 'student';
export type AuthMode = 'login' | 'register';
export type InspectorTab = 'actas' | 'mapas' | 'alertas' | 'turnos' | 'metricas';
export type SensorTab = 'rutas' | 'reportar' | 'pulso';
export type MapLayerMode = 'streets' | 'satellite' | 'offline';
export type MetricsPeriod = 'today' | 'week';
export type ActaStatus = 'Registrada' | 'Derivada ATU' | 'Notificada';
export type AlertStatus = 'Pendiente' | 'Derivada' | 'Atendida';
export type AlertFilter = 'all' | AlertStatus;

export interface HubPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  nx: number;
  ny: number;
  intensity: number;
  traffic: string;
  crowds: string;
  note: string;
}

export interface ActaRecord {
  code: string;
  plate: string;
  hub: string;
  cause: string;
  detail: string;
  status: ActaStatus;
  createdAt: string;
}

export interface SensorAlert {
  id: string;
  time: string;
  hub: string;
  type: string;
  plate: string;
  detail: string;
  sensor: string;
  status: AlertStatus;
}

export interface ShiftAssignment {
  id: string;
  hub: string;
  inspector: string;
  slot: string;
  reason: string;
}

export interface RoutineTask {
  id: string;
  time: string;
  title: string;
  zone: string;
  checked: boolean;
  protocol: string;
  deliverable: string;
}

export interface CorridorRoute {
  code: string;
  name: string;
  schedule: string;
  status: string;
  stops: string[];
  description: string;
}
