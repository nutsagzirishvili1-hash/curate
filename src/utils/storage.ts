import {
  AppointmentEntry,
  AuthSession,
  GameProgress,
  InterviewNote,
  LabReading,
  MedicationEntry,
} from '../types/curanote';
import {
  DEFAULT_INTERVIEWS,
  SAMPLE_APPOINTMENTS,
  SAMPLE_LAB_READINGS,
  SAMPLE_MEDICATIONS,
} from '../data/demoData';

const KEYS = {
  auth: 'curanote_auth_v1',
  meds: 'curanote_meds_v1',
  labs: 'curanote_labs_v1',
  appointments: 'curanote_appointments_v1',
  game: 'curanote_game_v1',
  interviews: 'curanote_interviews_v1',
  audioMuted: 'curanote_audio_muted_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function loadAuthSession(): AuthSession | null {
  return safeRead<AuthSession | null>(KEYS.auth, null);
}

export function saveAuthSession(session: AuthSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session) {
      window.localStorage.removeItem(KEYS.auth);
    } else {
      window.localStorage.setItem(KEYS.auth, JSON.stringify(session));
    }
  } catch {
    // Ignore
  }
}

export function loadAudioMuted(): boolean {
  return safeRead<boolean>(KEYS.audioMuted, false);
}

export function saveAudioMuted(muted: boolean): void {
  safeWrite(KEYS.audioMuted, muted);
}

export function loadMedications(): MedicationEntry[] {
  const stored = safeRead<MedicationEntry[] | null>(KEYS.meds, null);
  if (!stored || !Array.isArray(stored)) return SAMPLE_MEDICATIONS;
  return stored;
}

export function saveMedications(meds: MedicationEntry[]): void {
  safeWrite(KEYS.meds, meds);
}

export function loadLabReadings(): LabReading[] {
  const stored = safeRead<LabReading[] | null>(KEYS.labs, null);
  if (!stored || !Array.isArray(stored)) return SAMPLE_LAB_READINGS;
  return stored;
}

export function saveLabReadings(labs: LabReading[]): void {
  safeWrite(KEYS.labs, labs);
}

export function loadAppointments(): AppointmentEntry[] {
  const stored = safeRead<AppointmentEntry[] | null>(KEYS.appointments, null);
  if (!stored || !Array.isArray(stored)) return SAMPLE_APPOINTMENTS;
  return stored;
}

export function saveAppointments(appointments: AppointmentEntry[]): void {
  safeWrite(KEYS.appointments, appointments);
}

export function loadInterviews(): InterviewNote[] {
  const stored = safeRead<InterviewNote[] | null>(KEYS.interviews, null);
  if (!stored || !Array.isArray(stored) || stored.length < 3) return DEFAULT_INTERVIEWS;
  const legacyPhrases = new Set(['[დასკვნა]', 'დაკარგული დოზები.', 'არეული ისტორია.']);
  const isAllLegacyDefault = stored.every(
    (item) => legacyPhrases.has(item.note) || item.note === 'გაფანტული PDF-ები.',
  );
  if (isAllLegacyDefault) return DEFAULT_INTERVIEWS;
  return stored.map((item, idx) => ({
    ...item,
    roleLabel: item.roleLabel.startsWith('ინტერვიუ')
      ? item.roleLabel
      : `ინტერვიუ ${idx + 1}`,
    note: legacyPhrases.has(item.note) ? DEFAULT_INTERVIEWS[idx]?.note ?? '' : item.note,
  }));
}

export function saveInterviews(interviews: InterviewNote[]): void {
  safeWrite(KEYS.interviews, interviews);
}

export const INITIAL_GAME_PROGRESS: GameProgress = {
  score: 0,
  completedLevels: {},
  currentLevelId: 1,
  details: {
    checkedBookingItems: [],
    transferredRecords: [],
    grantItems: [],
  },
};

export function loadGameProgress(): GameProgress {
  const stored = safeRead<Partial<GameProgress> | null>(KEYS.game, null);
  if (!stored || typeof stored.score !== 'number') return INITIAL_GAME_PROGRESS;

  const rawCompleted = stored.completedLevels ?? {};
  const normalizedCompleted: Record<number, { earned: number; completedAt: string }> = {};
  Object.entries(rawCompleted).forEach(([k, v]) => {
    const numKey = Number(k);
    if (!Number.isNaN(numKey) && v && typeof v.earned === 'number') {
      normalizedCompleted[numKey] = {
        earned: v.earned,
        completedAt:
          typeof (v as { completedAt?: string }).completedAt === 'string'
            ? (v as { completedAt: string }).completedAt
            : new Date().toISOString(),
      };
    }
  });

  return {
    score: stored.score,
    completedLevels: normalizedCompleted,
    currentLevelId: stored.currentLevelId ?? 1,
    details: {
      foundPdfId: stored.details?.foundPdfId,
      linkedDoseId: stored.details?.linkedDoseId,
      checkedBookingItems: Array.isArray(stored.details?.checkedBookingItems)
        ? stored.details.checkedBookingItems
        : [],
      transferredRecords: Array.isArray(stored.details?.transferredRecords)
        ? stored.details.transferredRecords
        : [],
      reminderInterval: stored.details?.reminderInterval,
      reminderChannel: stored.details?.reminderChannel,
      chosenModelId: stored.details?.chosenModelId,
      grantItems: Array.isArray(stored.details?.grantItems)
        ? stored.details.grantItems
        : [],
    },
  };
}

export function saveGameProgress(progress: GameProgress): void {
  safeWrite(KEYS.game, progress);
}
