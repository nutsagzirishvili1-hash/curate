import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  FileText,
  FolderOpen,
  Link2,
  Mail,
  MessageSquare,
  Pill,
  Receipt,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { CharacterPose } from './CharacterPose';
import { AudioToggleButton } from './AudioToggleButton';
import { GRANT_BUDGET, JOURNEY_STATIONS } from '../data/demoData';
import { AudioCue } from '../utils/sound';
import { GameProgress, JourneyDetails } from '../types/curanote';

interface GameViewProps {
  progress: GameProgress;
  audioMuted: boolean;
  onToggleAudio: () => void;
  onPlayCue: (cue: AudioCue) => void;
  onUpdateProgress: (next: GameProgress) => void;
  onResetGame: () => void;
  onOpenSite: () => void;
  onOpenPresentation: () => void;
}

const ARCHIVE_FILES = [
  { id: 'email-receipt', label: 'ქვითარი_2025.pdf', source: 'ელფოსტა', isLabPdf: false },
  { id: 'chat-photo', label: 'ფოტო_IMG_4412.jpg', source: 'მესენჯერი', isLabPdf: false },
  { id: 'lab-vitd', label: 'lab_vitd_2026.pdf', source: 'ძველი არქივი', isLabPdf: true },
  { id: 'clinic-flyer', label: 'ბროშურა_კლინიკა.pdf', source: 'ჩამოტვირთვები', isLabPdf: false },
];

const DOSE_NOTES = [
  { id: 'dose-tea', label: 'მცენარეული ჩაი', detail: 'არ უკავშირდება ანალიზს', matches: false },
  { id: 'dose-vitd', label: 'ვიტამინი D, 2000 სე / დღე', detail: 'სანიმუშო დოზა, 10 მარტი 2026', matches: true },
  { id: 'dose-empty', label: 'უცნობი ჩანაწერი', detail: 'თარიღისა და დოზის გარეშე', matches: false },
];

const BOOKING_CHECKS = [
  { id: 'clinic', label: 'კლინიკა: ნიმუში კლინიკა B' },
  { id: 'date', label: 'თარიღი: 12 სექტემბერი 2026, 11:30' },
  { id: 'dossier', label: 'მიბმულია: ანალიზები და დოზის ისტორია' },
];

const TRANSFER_RECORDS = [
  { id: 'labs', label: 'ლაბორატორიული PDF-ები' },
  { id: 'doses', label: 'მედიკამენტების დოზირება' },
  { id: 'notes', label: 'წინა ვიზიტის ჩანაწერები' },
];

export function GameView({
  progress,
  audioMuted,
  onToggleAudio,
  onPlayCue,
  onUpdateProgress,
  onResetGame,
  onOpenSite,
  onOpenPresentation,
}: GameViewProps) {
  const [showSummary, setShowSummary] = useState(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const station =
    JOURNEY_STATIONS.find((s) => s.id === progress.currentLevelId) ?? JOURNEY_STATIONS[0];
  const isCompleted = Boolean(progress.completedLevels[station.id]);
  const completedCount = Object.keys(progress.completedLevels).length;
  const allCompleted = completedCount === JOURNEY_STATIONS.length;
  const details = progress.details;

  const updateDetailsAndMaybeComplete = (
    nextDetails: JourneyDetails,
    completeStationId?: number,
    cue: AudioCue = 'attach',
  ) => {
    const nextCompleted = { ...progress.completedLevels };
    let justCompleted = false;

    if (completeStationId && !nextCompleted[completeStationId]) {
      nextCompleted[completeStationId] = {
        earned: 100,
        completedAt: new Date().toISOString(),
      };
      justCompleted = true;
    }

    const nextScore = Object.values(nextCompleted).reduce((sum, entry) => sum + entry.earned, 0);

    onUpdateProgress({
      ...progress,
      score: nextScore,
      completedLevels: nextCompleted,
      details: nextDetails,
    });

    if (justCompleted) {
      const finishedAll = Object.keys(nextCompleted).length === JOURNEY_STATIONS.length;
      onPlayCue(finishedAll ? 'victory' : 'station');
    } else {
      onPlayCue(cue);
    }
  };

  const jumpToLevel = (levelId: number) => {
    setShowSummary(false);
    setHintMessage(null);
    onUpdateProgress({
      ...progress,
      currentLevelId: levelId,
    });
  };

  const activePose = showSummary
    ? 'victory'
    : isCompleted
      ? 'victory'
      : station.defaultPose;

  const toggleBookingCheck = (id: string) => {
    const set = new Set(details.checkedBookingItems);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    const nextItems = Array.from(set);
    const done = nextItems.length === BOOKING_CHECKS.length;
    updateDetailsAndMaybeComplete(
      { ...details, checkedBookingItems: nextItems },
      done ? 3 : undefined,
      'attach',
    );
  };

  const toggleTransferRecord = (id: string) => {
    const set = new Set(details.transferredRecords);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    onUpdateProgress({
      ...progress,
      details: { ...details, transferredRecords: Array.from(set) },
    });
    onPlayCue('attach');
  };

  const handleConfirmTransfer = () => {
    if (details.transferredRecords.length < TRANSFER_RECORDS.length) {
      setHintMessage('მონიშნეთ სამივე ჩანაწერი, რომ ისტორია არ დაიკარგოს.');
      return;
    }
    setHintMessage(null);
    updateDetailsAndMaybeComplete(details, 4, 'sync');
  };

  const handleSaveReminder = () => {
    if (!details.reminderInterval || !details.reminderChannel) {
      setHintMessage('აირჩიეთ ინტერვალი და შეტყობინების არხი.');
      return;
    }
    setHintMessage(null);
    updateDetailsAndMaybeComplete(details, 5, 'attach');
  };

  const toggleGrantItem = (id: string) => {
    const set = new Set(details.grantItems);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    const nextItems = Array.from(set);
    const done = nextItems.length === GRANT_BUDGET.length;
    updateDetailsAndMaybeComplete(
      { ...details, grantItems: nextItems },
      done ? 7 : undefined,
      'attach',
    );
  };

  return (
    <div className="min-h-screen bg-[#EAF3FA] text-[#0D223A] flex flex-col overflow-x-hidden">
      {/* Clean 3-zone Top Bar with persisted Mute/Unmute */}
      <header className="border-b border-[#BCD2E8] bg-[#F6FAFE]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <button
            type="button"
            onClick={onOpenSite}
            className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#0D223A] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] inline-flex items-center"
          >
            CuraNote
          </button>

          <nav className="hidden sm:flex items-center gap-7 text-sm font-medium text-[#3F5D7D]">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="hover:text-[#0D223A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              პრეზენტაცია
            </button>
            <button
              type="button"
              onClick={onOpenSite}
              className="hover:text-[#0D223A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              საიტი
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <AudioToggleButton muted={audioMuted} onToggle={onToggleAudio} />
            <button
              type="button"
              onClick={onOpenSite}
              className="px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-medium text-[#0D223A] bg-[#FFFFFF] hover:bg-[#DCE9F6]/60 border border-[#BCD2E8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center"
            >
              საიტი
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full min-w-0 mx-auto px-3.5 sm:px-8 py-6 sm:py-10">
        {/* Status Bar (calm, zero timers, zero lives) */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1 text-sm min-w-0">
            <span className="font-bold text-[#0D223A] tabular-nums">
              ქულა: {progress.score} / 700
            </span>
            <span className="text-[#3F5D7D] tabular-nums">
              სადგური: {completedCount} / {JOURNEY_STATIONS.length}
            </span>
            <span className="text-xs text-[#3F5D7D]">
              სადემონსტრაციო მოგზაურობა - არ წარმოადგენს სამედიცინო რჩევას
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowSummary(false);
              setHintMessage(null);
              onResetGame();
              onPlayCue('sync');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[32px] text-xs font-medium text-[#3F5D7D] hover:text-[#0D223A] bg-[#F6FAFE] border border-[#BCD2E8] rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            თავიდან დაწყება
          </button>
        </div>

        {/* Clinic Dossier Folder Tabs for ALL 7 Stations (2-col grid on mobile for zero overflow & 44px touch targets) */}
        <nav
          aria-label="თამაშის 7 სადგური"
          className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-end gap-1.5 sm:gap-1 pl-0 sm:pl-4 mb-2 sm:-mb-px relative z-10"
        >
          {JOURNEY_STATIONS.map((lvl) => {
            const isActive = !showSummary && station.id === lvl.id;
            const isDone = Boolean(progress.completedLevels[lvl.id]);
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => jumpToLevel(lvl.id)}
                className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-0 text-xs font-semibold rounded-md sm:rounded-b-none sm:rounded-t-lg border sm:border-b-0 transition-colors cursor-pointer truncate last:col-span-2 sm:last:col-span-1 ${
                  isActive
                    ? 'bg-[#1259A3] text-[#FFFFFF] border-[#1259A3] sm:bg-[#F6FAFE] sm:text-[#1259A3] sm:border-[#BCD2E8]'
                    : isDone
                      ? 'bg-[#E4F2EC] text-[#146B50] border-[#146B50]/25 hover:bg-[#D7ECE3]'
                      : 'bg-[#DCE9F6] text-[#3F5D7D] border-[#BCD2E8]/80 hover:text-[#0D223A] hover:bg-[#E5F0FA]'
                }`}
              >
                {isDone && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-[#FFFFFF] sm:text-[#146B50]' : 'text-[#146B50]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{lvl.title}</span>
              </button>
            );
          })}
        </nav>

        {/* Station Folder Sheet */}
        <div
          key={showSummary ? 'summary' : station.id}
          className="animate-view-enter bg-[#F6FAFE] border border-[#BCD2E8] rounded-xl sm:rounded-t-none sm:rounded-tr-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[440px]"
        >
          <div className="order-1 lg:order-2 lg:col-span-8 p-5 sm:p-10 flex flex-col justify-between gap-6 min-w-0">
            {showSummary ? (
              <div className="space-y-6 my-auto">
                <div className="text-xs font-semibold text-[#146B50]">
                  მოგზაურობის შეჯამება
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0D223A]">
                  {allCompleted
                    ? 'კლინიკური ისტორია სრულად შეიკრიბა'
                    : 'შეგროვებული ჩანაწერები'}
                </h1>
                <p className="text-lg text-[#1E3A5A] tabular-nums">
                  საბოლოო ქულა: <strong className="text-[#1259A3]">{progress.score} / 700</strong>
                </p>

                <div className="divide-y divide-[#BCD2E8] border-y border-[#BCD2E8]">
                  {JOURNEY_STATIONS.map((lvl) => {
                    const entry = progress.completedLevels[lvl.id];
                    return (
                      <div
                        key={lvl.id}
                        className="py-2.5 flex items-baseline justify-between gap-3 sm:gap-4 text-sm"
                      >
                        <button
                          type="button"
                          onClick={() => jumpToLevel(lvl.id)}
                          className="font-medium text-[#0D223A] hover:text-[#1259A3] cursor-pointer text-left min-w-0 break-words"
                        >
                          {lvl.title} - {lvl.shortGoal}
                        </button>
                        <span
                          className={`tabular-nums font-semibold whitespace-nowrap shrink-0 ${
                            entry ? 'text-[#146B50]' : 'text-[#3F5D7D]'
                          }`}
                        >
                          {entry ? `+${entry.earned}` : 'ღიაა'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSummary(false);
                      onResetGame();
                    }}
                    className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md cursor-pointer inline-flex items-center justify-center"
                  >
                    თავიდან დაწყება
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSite}
                    className="px-5 py-2.5 min-h-[44px] text-sm font-medium text-[#0D223A] bg-[#FFFFFF] hover:bg-[#DCE9F6]/60 border border-[#BCD2E8] rounded-md cursor-pointer inline-flex items-center justify-center"
                  >
                    საიტზე დაბრუნება
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1259A3]">
                    <span>{station.title}</span>
                    <span aria-hidden="true">-</span>
                    <span className="text-[#3F5D7D] font-medium">{station.shortGoal}</span>
                  </div>
                  <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0D223A] leading-snug max-w-2xl">
                    {station.thesis}
                  </h1>
                  {station.id === 5 && (
                    <p className="text-sm sm:text-base text-[#3F5D7D] leading-relaxed max-w-2xl">
                      ვიწყებთ რამდენიმე კლინიკის პილოტით - როცა პაციენტს ანალიზის/ვიზიტის დრო ახსენდება, სისტემას თავად ურჩევს სხვებსაც.
                    </p>
                  )}
                </div>

                {/* Station 1 */}
                {station.id === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ARCHIVE_FILES.map((file) => {
                      const picked = details.foundPdfId === file.id;
                      const Icon = file.isLabPdf
                        ? FileText
                        : file.source === 'ელფოსტა'
                          ? Receipt
                          : file.source === 'მესენჯერი'
                            ? MessageSquare
                            : FolderOpen;
                      return (
                        <button
                          key={file.id}
                          type="button"
                          onClick={() => {
                            if (file.isLabPdf) {
                              setHintMessage(null);
                              updateDetailsAndMaybeComplete(
                                { ...details, foundPdfId: file.id },
                                1,
                                'attach',
                              );
                            } else {
                              setHintMessage('ეს არ არის ლაბორატორიული PDF. სცადეთ ძველი არქივი.');
                            }
                          }}
                          className={`p-4 rounded-lg border text-left transition-colors flex items-center gap-3 cursor-pointer ${
                            picked
                              ? 'bg-[#E4F2EC] border-[#146B50] text-[#0D223A]'
                              : 'bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#1259A3]'
                          }`}
                        >
                          <span className="w-10 h-10 rounded-md bg-[#F6FAFE] border border-[#BCD2E8] inline-flex items-center justify-center shrink-0 text-[#1259A3]">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#0D223A] truncate">
                              {file.label}
                            </div>
                            <div className="text-xs text-[#3F5D7D]">{file.source}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Station 2 */}
                {station.id === 2 && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg light-table-surface border border-[#BCD2E8] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[#1259A3]" aria-hidden="true" />
                        <div className="text-sm">
                          <div className="font-semibold text-[#0D223A]">
                            ვიტამინი D - 24 ნგ/მლ (სანიმუშო)
                          </div>
                          <div className="text-xs text-[#3F5D7D]">8 მარტი 2026</div>
                        </div>
                      </div>
                      <Link2 className="w-4 h-4 text-[#1259A3]" aria-hidden="true" />
                    </div>

                    <div className="space-y-2.5">
                      {DOSE_NOTES.map((dose) => {
                        const selected = details.linkedDoseId === dose.id;
                        return (
                          <button
                            key={dose.id}
                            type="button"
                            onClick={() => {
                              if (dose.matches) {
                                setHintMessage(null);
                                updateDetailsAndMaybeComplete(
                                  { ...details, linkedDoseId: dose.id },
                                  2,
                                  'attach',
                                );
                              } else {
                                setHintMessage('აირჩიეთ ჩანაწერი ზუსტი დოზითა და თარიღით.');
                              }
                            }}
                            className={`w-full p-3.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                              selected
                                ? 'bg-[#E4F2EC] border-[#146B50]'
                                : 'bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#1259A3]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Pill className="w-4 h-4 text-[#1259A3] shrink-0" aria-hidden="true" />
                              <div>
                                <div className="text-sm font-semibold text-[#0D223A]">{dose.label}</div>
                                <div className="text-xs text-[#3F5D7D]">{dose.detail}</div>
                              </div>
                            </div>
                            {selected && <Check className="w-4 h-4 text-[#146B50]" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Station 3 */}
                {station.id === 3 && (
                  <div className="space-y-3">
                    <div className="text-xs text-[#3F5D7D]">
                      მონიშნეთ სამივე დეტალი ვიზიტის დასადასტურებლად (სანიმუშო):
                    </div>
                    {BOOKING_CHECKS.map((item) => {
                      const checked = details.checkedBookingItems.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleBookingCheck(item.id)}
                          className={`w-full p-4 rounded-lg border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            checked
                              ? 'bg-[#E4F2EC] border-[#146B50] text-[#0D223A]'
                              : 'bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#1259A3]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-3 text-sm font-medium">
                            <CalendarCheck className={`w-4 h-4 ${checked ? 'text-[#146B50]' : 'text-[#1259A3]'}`} aria-hidden="true" />
                            {item.label}
                          </span>
                          <span
                            className={`w-5 h-5 rounded border inline-flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#146B50] border-[#146B50] text-[#FFFFFF]'
                                : 'bg-[#F6FAFE] border-[#88ADD1]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Station 4 */}
                {station.id === 4 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2.5 p-3.5 rounded-lg bg-[#DCE9F6]/55 border border-[#BCD2E8] text-xs sm:text-sm font-semibold text-[#0D223A]">
                      <span className="inline-flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#3F5D7D]" aria-hidden="true" />
                        კლინიკა A
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#1259A3]" aria-hidden="true" />
                      <span className="font-editorial text-[#1259A3]">CuraNote</span>
                      <ArrowRight className="w-4 h-4 text-[#1259A3]" aria-hidden="true" />
                      <span className="inline-flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#146B50]" aria-hidden="true" />
                        კლინიკა B
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {TRANSFER_RECORDS.map((rec) => {
                        const selected = details.transferredRecords.includes(rec.id);
                        return (
                          <button
                            key={rec.id}
                            type="button"
                            onClick={() => toggleTransferRecord(rec.id)}
                            className={`p-3.5 rounded-lg border text-left text-sm font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              selected
                                ? 'bg-[#E4F2EC] border-[#146B50] text-[#0D223A]'
                                : 'bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#1259A3] text-[#0D223A]'
                            }`}
                          >
                            <span>{rec.label}</span>
                            {selected && <Check className="w-4 h-4 text-[#146B50] shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmTransfer}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md cursor-pointer"
                    >
                      გადატანა კლინიკა B-ში
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {/* Station 5 */}
                {station.id === 5 && (() => {
                  const channelLabel =
                    details.reminderChannel === 'email'
                      ? 'ელფოსტა'
                      : details.reminderChannel === 'sms'
                        ? 'SMS'
                        : null;
                  const showSavedStatus =
                    Boolean(progress.completedLevels[5]) &&
                    Boolean(details.reminderInterval) &&
                    Boolean(channelLabel);
                  return (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[#3F5D7D]">
                          შემდეგი გადამოწმება
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {['1 თვე', '3 თვე', '6 თვე'].map((iv) => (
                            <button
                              key={iv}
                              type="button"
                              onClick={() => {
                                onUpdateProgress({
                                  ...progress,
                                  details: { ...details, reminderInterval: iv },
                                });
                                onPlayCue('attach');
                              }}
                              className={`px-4 py-2 min-h-[44px] text-sm font-medium rounded-md border cursor-pointer transition-colors ${
                                details.reminderInterval === iv
                                  ? 'bg-[#1259A3] text-[#FFFFFF] border-[#1259A3]'
                                  : 'bg-[#FFFFFF] text-[#0D223A] border-[#BCD2E8] hover:border-[#1259A3]'
                              }`}
                            >
                              {iv}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[#3F5D7D]">
                          სად მიუვიდეს
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { id: 'email', label: 'ელფოსტა', icon: Mail },
                            { id: 'sms', label: 'SMS', icon: Bell },
                          ].map((ch) => {
                            const Icon = ch.icon;
                            const active = details.reminderChannel === ch.id;
                            return (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() => {
                                  onUpdateProgress({
                                    ...progress,
                                    details: { ...details, reminderChannel: ch.id },
                                  });
                                  onPlayCue('attach');
                                }}
                                className={`inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] text-sm font-medium rounded-md border cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#1259A3] text-[#FFFFFF] border-[#1259A3]'
                                    : 'bg-[#FFFFFF] text-[#0D223A] border-[#BCD2E8] hover:border-[#1259A3]'
                                }`}
                              >
                                <Icon className="w-4 h-4" aria-hidden="true" />
                                {ch.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleSaveReminder}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md cursor-pointer"
                        >
                          სცენარის დამახსოვრება
                        </button>

                        {showSavedStatus && (
                          <span
                            role="status"
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#146B50] bg-[#E4F2EC] border border-[#146B50]/20 px-3 py-1.5 rounded-md tabular-nums"
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            ჩაინიშნა: {details.reminderInterval} · {channelLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Station 6 (uses პრემიუმი as requested) */}
                {station.id === 6 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        setHintMessage(null);
                        updateDetailsAndMaybeComplete(
                          { ...details, chosenModelId: 'transparent' },
                          6,
                          'attach',
                        );
                      }}
                      className={`p-5 rounded-lg border text-left space-y-2 transition-colors cursor-pointer ${
                        details.chosenModelId === 'transparent'
                          ? 'bg-[#E4F2EC] border-[#146B50]'
                          : 'bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#1259A3]'
                      }`}
                    >
                      <ShieldCheck className="w-5 h-5 text-[#146B50]" aria-hidden="true" />
                      <div className="text-base font-bold text-[#0D223A]">
                        პრემიუმი + B2B გამოწერა
                      </div>
                      <p className="text-xs text-[#3F5D7D] leading-relaxed">
                        პაციენტებისთვის: ფასიანი პრემიუმ გეგმა დამატებითი ფუნქციებისთვის. კლინიკებისთვის: B2B გამოწერა სამუშაო ადგილის ან ფილიალის მიხედვით, ფარული გადასახადების გარეშე.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHintMessage('მონაცემთა გაყიდვა არღვევს ნდობას. აირჩიეთ გამოწერის მოდელი.');
                      }}
                      className="p-5 rounded-lg border bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#A33636] text-left space-y-2 transition-colors cursor-pointer"
                    >
                      <FileText className="w-5 h-5 text-[#3F5D7D]" aria-hidden="true" />
                      <div className="text-base font-bold text-[#0D223A]">
                        მონაცემთა გაყიდვა
                      </div>
                      <p className="text-xs text-[#3F5D7D] leading-relaxed">
                        ანალიზების გადაცემა მესამე მხარეებზე რეკლამისთვის.
                      </p>
                    </button>
                  </div>
                )}

                {/* Station 7 */}
                {station.id === 7 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-[#3F5D7D] tabular-nums">
                      <span>მონიშნეთ ბიუჯეტის 4 ნაწილი</span>
                      <span className="font-semibold text-[#0D223A] whitespace-nowrap">
                        {GRANT_BUDGET.filter((g) => details.grantItems.includes(g.id))
                          .reduce((sum, g) => sum + g.amount, 0)
                          .toLocaleString('en-US')}{' '}
                        / 30,000 ლარი
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {GRANT_BUDGET.map((item) => {
                        const checked = details.grantItems.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleGrantItem(item.id)}
                            className={`p-3.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              checked
                                ? 'bg-[#E4F2EC] border-[#146B50] text-[#0D223A]'
                                : 'bg-[#FFFFFF] border-[#BCD2E8] hover:border-[#1259A3]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#0D223A]">
                                {item.label}
                              </div>
                              <div className="text-xs text-[#3F5D7D] tabular-nums">
                                {item.amount.toLocaleString('en-US')} ლარი
                              </div>
                            </div>
                            {checked && <Check className="w-4 h-4 text-[#146B50] shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(isCompleted || hintMessage) && (
                  <div
                    role="status"
                    className={`p-3.5 rounded-lg text-sm font-medium ${
                      isCompleted
                        ? 'bg-[#E4F2EC] text-[#146B50]'
                        : 'bg-[#DCE9F6]/60 text-[#3F5D7D] border border-[#BCD2E8]'
                    }`}
                  >
                    {isCompleted
                      ? 'სადგური დასრულებულია და შენახულია (+100 ქულა).'
                      : hintMessage}
                  </div>
                )}

                <div className="pt-4 border-t border-[#BCD2E8] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => jumpToLevel(Math.max(1, station.id - 1))}
                    disabled={station.id === 1}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] sm:min-h-[38px] text-sm font-medium rounded-md border border-[#BCD2E8] bg-[#FFFFFF] text-[#0D223A] hover:bg-[#DCE9F6]/60 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    წინა
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (station.id < JOURNEY_STATIONS.length) {
                        jumpToLevel(station.id + 1);
                      } else {
                        setShowSummary(true);
                      }
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] sm:min-h-[38px] text-sm font-semibold rounded-md bg-[#0D223A] text-[#FFFFFF] hover:bg-[#163558] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {station.id < JOURNEY_STATIONS.length ? 'შემდეგი სადგური' : 'შეჯამება'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Mounted Portrait Frame (bottom on mobile, left on desktop so natural right-facing poses point into station content) */}
          <div className="order-2 lg:order-1 lg:col-span-4 bg-[#DCE9F6]/55 border-t lg:border-t-0 lg:border-r border-[#BCD2E8] p-6 sm:p-8 flex items-center justify-center">
            <div className="w-full h-full max-h-[420px] rounded-lg bg-[#F5F9FC] border border-[#BCD2E8] flex items-end justify-center px-5 pt-5 pb-0 overflow-hidden">
              <CharacterPose
                pose={activePose}
                className="h-[260px] sm:h-[320px] lg:h-[360px] w-auto"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
