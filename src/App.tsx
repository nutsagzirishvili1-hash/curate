import { useCallback, useEffect, useState } from 'react';
import { PresentationView } from './components/PresentationView';
import { LandingSiteView } from './components/LandingSiteView';
import { GameView } from './components/GameView';
import { SAMPLE_APPOINTMENTS, SAMPLE_LAB_READINGS, SAMPLE_MEDICATIONS } from './data/demoData';
import {
  AppView,
  AppointmentEntry,
  AuthSession,
  BiomarkerId,
  GameProgress,
  InterviewNote,
  LabReading,
  MedicationEntry,
} from './types/curanote';
import { AudioCue, playCue, unlockAudio } from './utils/sound';
import {
  INITIAL_GAME_PROGRESS,
  loadAppointments,
  loadAudioMuted,
  loadAuthSession,
  loadGameProgress,
  loadInterviews,
  loadLabReadings,
  loadMedications,
  saveAppointments,
  saveAudioMuted,
  saveAuthSession,
  saveGameProgress,
  saveInterviews,
  saveLabReadings,
  saveMedications,
} from './utils/storage';

export default function App() {
  // Always start on the 4-slide presentation
  const [view, setView] = useState<AppView>('presentation');

  const [audioMuted, setAudioMuted] = useState<boolean>(() => loadAudioMuted());
  const [auth, setAuth] = useState<AuthSession | null>(() => loadAuthSession());
  const [interviews, setInterviews] = useState<InterviewNote[]>(() => loadInterviews());
  const [labs, setLabs] = useState<LabReading[]>(() => loadLabReadings());
  const [medications, setMedications] = useState<MedicationEntry[]>(() => loadMedications());
  const [appointments, setAppointments] = useState<AppointmentEntry[]>(() => loadAppointments());
  const [gameProgress, setGameProgress] = useState<GameProgress>(() => loadGameProgress());

  // Unlock Web Audio API cleanly after the first user pointer/click interaction
  useEffect(() => {
    const onFirstGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    return () => window.removeEventListener('pointerdown', onFirstGesture);
  }, []);

  const handleToggleAudio = useCallback(() => {
    unlockAudio();
    setAudioMuted((prev) => {
      const next = !prev;
      saveAudioMuted(next);
      if (!next) playCue('sync', false);
      return next;
    });
  }, []);

  const handlePlayCue = useCallback(
    (cue: AudioCue) => {
      unlockAudio();
      playCue(cue, audioMuted);
    },
    [audioMuted],
  );

  const handleSaveInterviews = (next: InterviewNote[]) => {
    setInterviews(next);
    saveInterviews(next);
  };

  const handleAuthenticate = (session: AuthSession) => {
    setAuth(session);
    saveAuthSession(session);
    handlePlayCue('sync');
  };

  const handleLogout = () => {
    setAuth(null);
    saveAuthSession(null);
  };

  const handleAddMedication = (entry: Omit<MedicationEntry, 'id'>) => {
    const newEntry: MedicationEntry = {
      ...entry,
      id: `med-user-${Date.now()}`,
    };
    const next = [...medications, newEntry].sort((a, b) => a.date.localeCompare(b.date));
    setMedications(next);
    saveMedications(next);
  };

  const handleDeleteMedication = (id: string) => {
    const next = medications.filter((m) => m.id !== id);
    setMedications(next);
    saveMedications(next);
  };

  const handleAddAppointment = (entry: Omit<AppointmentEntry, 'id'>) => {
    const newEntry: AppointmentEntry = {
      ...entry,
      id: `apt-user-${Date.now()}`,
    };
    const next = [...appointments, newEntry].sort((a, b) => a.date.localeCompare(b.date));
    setAppointments(next);
    saveAppointments(next);
  };

  const handleDeleteAppointment = (id: string) => {
    const next = appointments.filter((a) => a.id !== id);
    setAppointments(next);
    saveAppointments(next);
  };

  const handleSimulatePdfImport = (biomarkerId: BiomarkerId) => {
    const existing = labs
      .filter((l) => l.biomarkerId === biomarkerId)
      .sort((a, b) => a.date.localeCompare(b.date));
    const latest = existing[existing.length - 1];
    const baseDate = latest ? new Date(latest.date) : new Date('2026-08-01');
    baseDate.setDate(baseDate.getDate() + 45);
    const nextDate = baseDate.toISOString().slice(0, 10);

    let nextValue = 35;
    if (biomarkerId === 'vitd') {
      nextValue = latest ? Math.min(58, Math.round(latest.value + 4)) : 32;
    } else if (biomarkerId === 'hba1c') {
      nextValue = latest ? Math.max(5.1, Number((latest.value - 0.3).toFixed(1))) : 6.0;
    } else {
      nextValue = latest ? Math.max(1.2, Number((latest.value - 0.4).toFixed(1))) : 2.9;
    }

    const added: LabReading = {
      id: `lab-pdf-${Date.now()}`,
      biomarkerId,
      date: nextDate,
      value: nextValue,
      sourceLabel: 'ნიმუში PDF · სიმულაცია',
    };
    const next = [...labs, added];
    setLabs(next);
    saveLabReadings(next);
  };

  const handleResetDemoData = () => {
    setLabs(SAMPLE_LAB_READINGS);
    setMedications(SAMPLE_MEDICATIONS);
    setAppointments(SAMPLE_APPOINTMENTS);
    saveLabReadings(SAMPLE_LAB_READINGS);
    saveMedications(SAMPLE_MEDICATIONS);
    saveAppointments(SAMPLE_APPOINTMENTS);
  };

  const handleUpdateGameProgress = (next: GameProgress) => {
    setGameProgress(next);
    saveGameProgress(next);
  };

  const handleResetGame = () => {
    setGameProgress(INITIAL_GAME_PROGRESS);
    saveGameProgress(INITIAL_GAME_PROGRESS);
  };

  if (view === 'presentation') {
    return (
      <PresentationView
        interviews={interviews}
        audioMuted={audioMuted}
        onToggleAudio={handleToggleAudio}
        onPlayCue={handlePlayCue}
        onSaveInterviews={handleSaveInterviews}
        onOpenSite={() => {
          window.scrollTo({ top: 0 });
          setView('site');
        }}
      />
    );
  }

  if (view === 'game') {
    return (
      <GameView
        progress={gameProgress}
        audioMuted={audioMuted}
        onToggleAudio={handleToggleAudio}
        onPlayCue={handlePlayCue}
        onUpdateProgress={handleUpdateGameProgress}
        onResetGame={handleResetGame}
        onOpenSite={() => {
          window.scrollTo({ top: 0 });
          setView('site');
        }}
        onOpenPresentation={() => {
          window.scrollTo({ top: 0 });
          setView('presentation');
        }}
      />
    );
  }

  return (
    <LandingSiteView
      auth={auth}
      labs={labs}
      medications={medications}
      appointments={appointments}
      gameProgress={gameProgress}
      audioMuted={audioMuted}
      onToggleAudio={handleToggleAudio}
      onPlayCue={handlePlayCue}
      onAuthenticate={handleAuthenticate}
      onLogout={handleLogout}
      onAddMedication={handleAddMedication}
      onDeleteMedication={handleDeleteMedication}
      onAddAppointment={handleAddAppointment}
      onDeleteAppointment={handleDeleteAppointment}
      onSimulatePdfImport={handleSimulatePdfImport}
      onResetDemoData={handleResetDemoData}
      onOpenPresentation={() => {
        window.scrollTo({ top: 0 });
        setView('presentation');
      }}
      onStartGame={() => {
        window.scrollTo({ top: 0 });
        setView('game');
      }}
    />
  );
}
