// ─── Auth ──────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  email: string;
  caretaker_email: string | null;
  reminder_time: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials extends LoginCredentials {
  caretaker_email?: string;
  reminder_time?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ─── Medications ───────────────────────────────────────────────────────────
export type Frequency = 'daily' | 'twice_daily' | 'weekly';
export type LogStatus = 'taken' | 'missed' | 'skipped';

export interface Medication {
  id: number;
  user_id: number;
  name: string;
  dosage: string;
  frequency: Frequency;
  time_of_day: string;
  created_at: string;
}

export interface MedicationWithStatus extends Medication {
  is_taken: boolean;
  taken_time: string | null;
  log_status: LogStatus | null;
}

export interface AddMedicationPayload {
  name: string;
  dosage: string;
  frequency: Frequency;
  time_of_day: string;
}

export interface MedicationsState {
  todayList: MedicationWithStatus[];
  allList: Medication[];
  isLoading: boolean;
  isActionLoading: boolean;
  error: string | null;
}

// ─── Logs ──────────────────────────────────────────────────────────────────
export interface MedicationLog {
  id: number;
  medication_id: number;
  user_id: number;
  taken_date: string;
  taken_time: string | null;
  status: LogStatus;
  name: string;
  dosage: string;
}

export interface LogsState {
  history: MedicationLog[];
  isLoading: boolean;
  error: string | null;
}

// ─── API ───────────────────────────────────────────────────────────────────
export interface ApiError {
  error: string;
  details?: string;
}

export interface ApiSuccess<T = void> {
  message: string;
  data?: T;
}
