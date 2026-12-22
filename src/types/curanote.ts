export type AppView = 'presentation' | 'site' | 'game';

export type CharacterPoseName = 'thinking' | 'presenting' | 'victory';

export type BiomarkerId = 'vitd' | 'hba1c' | 'tsh';

export type TrendDirection = 'progress' | 'regression' | 'stable';

export interface AuthSession {
  mode: 'guest' | 'user';
  name: string;
  email?: string;
  signedInAt: string;
}

export interface InterviewNote {
  id: string;
  roleLabel: string;
  note: string;
}

export interface LabReading {
  id: string;
  biomarkerId: BiomarkerId;
  date: string; // YYYY-MM-DD
  value: number;
  sourceLabel: string;
}

export interface MedicationEntry {
  id: string;
  name: string;
  dose: string;
  date: string; // YYYY-MM-DD
  biomarkerId: BiomarkerId;
  note?: string;
}

export interface AppointmentEntry {
  id: string;
  clinic: string;
  doctor: string;
  date: string; // YYYY-MM-DD
  status: 'upcoming' | 'completed';
  biomarkerId: BiomarkerId;
}

export interface BiomarkerMeta {
  id: BiomarkerId;
  label: string;
  unit: string;
  normalMin: number;
  normalMax: number;
  idealDirection: 'up' | 'down' | 'in_range';
  description: string;
}

export interface JourneyStationMeta {
  id: number;
  title: string;
  thesis: string;
  shortGoal: string;
  defaultPose: CharacterPoseName;
}

export interface JourneyDetails {
  foundPdfId?: string;
  linkedDoseId?: string;
  checkedBookingItems: string[];
  transferredRecords: string[];
  reminderInterval?: string;
  reminderChannel?: string;
  chosenModelId?: string;
  grantItems: string[];
}

export interface GameProgress {
  score: number;
  completedLevels: Record<number, { earned: number; completedAt: string }>;
  currentLevelId: number;
  details: JourneyDetails;
}
