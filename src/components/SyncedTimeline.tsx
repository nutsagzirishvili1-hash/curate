import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck,
  Check,
  ClipboardList,
  Copy,
  FileText,
  FileUp,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { CharacterPose } from './CharacterPose';
import { BIOMARKERS } from '../data/demoData';
import { AudioCue } from '../utils/sound';
import {
  AppointmentEntry,
  BiomarkerId,
  BiomarkerMeta,
  CharacterPoseName,
  LabReading,
  MedicationEntry,
  TrendDirection,
} from '../types/curanote';

interface SyncedTimelineProps {
  labs: LabReading[];
  medications: MedicationEntry[];
  appointments: AppointmentEntry[];
  onAddMedication: (entry: Omit<MedicationEntry, 'id'>) => void;
  onDeleteMedication: (id: string) => void;
  onAddAppointment: (entry: Omit<AppointmentEntry, 'id'>) => void;
  onDeleteAppointment: (id: string) => void;
  onSimulatePdfImport: (biomarkerId: BiomarkerId) => void;
  onResetDemoData: () => void;
  onPlayCue: (cue: AudioCue) => void;
}

const MONTHS_KA = [
  'იან',
  'თებ',
  'მარ',
  'აპრ',
  'მაი',
  'ივნ',
  'ივლ',
  'აგვ',
  'სექ',
  'ოქტ',
  'ნოე',
  'დეკ',
];

function formatDateKa(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const monthIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  return `${parseInt(parts[2], 10)} ${MONTHS_KA[monthIdx]} ${parts[0]}`;
}

function formatShortDateKa(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const monthIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  return `${parseInt(parts[2], 10)} ${MONTHS_KA[monthIdx]}`;
}

function evaluateTrend(
  prev: number,
  curr: number,
  meta: BiomarkerMeta,
): TrendDirection {
  const diff = curr - prev;
  if (Math.abs(diff) < 0.05) return 'stable';

  if (meta.idealDirection === 'down') {
    return diff < 0 ? 'progress' : 'regression';
  }
  if (meta.idealDirection === 'up') {
    return diff > 0 ? 'progress' : 'regression';
  }
  const mid = (meta.normalMin + meta.normalMax) / 2;
  return Math.abs(curr - mid) < Math.abs(prev - mid) ? 'progress' : 'regression';
}

export function SyncedTimeline({
  labs,
  medications,
  appointments,
  onAddMedication,
  onDeleteMedication,
  onAddAppointment,
  onDeleteAppointment,
  onSimulatePdfImport,
  onResetDemoData,
  onPlayCue,
}: SyncedTimelineProps) {
  const [activeBiomarker, setActiveBiomarker] = useState<BiomarkerId>('vitd');
  const [compareMode, setCompareMode] = useState<'after' | 'before'>('after');
  const [showBrief, setShowBrief] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState<string | null>(null);

  const victoryTimerRef = useRef<number | null>(null);

  const triggerSavedReaction = (message: string) => {
    setSavedFlash(message);
    if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
    victoryTimerRef.current = window.setTimeout(() => {
      setSavedFlash(null);
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
    };
  }, []);

  const [showAddMed, setShowAddMed] = useState(false);
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('');
  const [medDate, setMedDate] = useState('2026-06-15');
  const [medNote, setMedNote] = useState('');
  const [medError, setMedError] = useState('');

  const [showAddApt, setShowAddApt] = useState(false);
  const [aptClinic, setAptClinic] = useState('');
  const [aptDoctor, setAptDoctor] = useState('');
  const [aptDate, setAptDate] = useState('2026-10-05');
  const [aptStatus, setAptStatus] = useState<'upcoming' | 'completed'>('upcoming');
  const [aptError, setAptError] = useState('');

  const meta = BIOMARKERS.find((b) => b.id === activeBiomarker) ?? BIOMARKERS[0];

  const activeLabs = useMemo(
    () =>
      labs
        .filter((l) => l.biomarkerId === activeBiomarker)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [labs, activeBiomarker],
  );

  const activeMeds = useMemo(
    () =>
      medications
        .filter((m) => m.biomarkerId === activeBiomarker)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [medications, activeBiomarker],
  );

  const activeAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.biomarkerId === activeBiomarker)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [appointments, activeBiomarker],
  );

  const briefData = useMemo(() => {
    const latestLabs = BIOMARKERS.map((b) => {
      const rows = labs
        .filter((l) => l.biomarkerId === b.id)
        .sort((x, y) => x.date.localeCompare(y.date));
      const last = rows[rows.length - 1];
      const prev = rows.length >= 2 ? rows[rows.length - 2] : undefined;
      const trend: TrendDirection =
        last && prev ? evaluateTrend(prev.value, last.value, b) : 'stable';
      return { meta: b, last, trend };
    });

    const currentDoses = BIOMARKERS.map((b) => {
      const rows = medications
        .filter((m) => m.biomarkerId === b.id)
        .sort((x, y) => y.date.localeCompare(x.date));
      return rows[0] ?? null;
    }).filter((x): x is MedicationEntry => Boolean(x));

    const upcomingBookings = [...appointments]
      .filter((a) => a.status === 'upcoming')
      .sort((a, b) => a.date.localeCompare(b.date));

    return { latestLabs, currentDoses, upcomingBookings };
  }, [labs, medications, appointments]);

  const contextPose: CharacterPoseName = savedFlash
    ? 'victory'
    : showBrief
      ? 'presenting'
      : compareMode === 'before'
        ? 'thinking'
        : 'presenting';

  const contextLabel = savedFlash
    ? savedFlash
    : showBrief
      ? 'ვიზიტის შეჯამების ფურცელი მზადაა'
      : compareMode === 'before'
        ? 'მანამდე - გაფანტული არქივის ფაილები'
        : 'განათებული მაგიდა - ერთიანი ქრონოლოგია';

  const { minTime, maxTime, minVal, maxVal } = useMemo(() => {
    const timestamps = [
      ...activeLabs.map((l) => new Date(l.date).getTime()),
      ...activeMeds.map((m) => new Date(m.date).getTime()),
      ...activeAppointments.map((a) => new Date(a.date).getTime()),
    ].filter((t) => !Number.isNaN(t));

    const minT = timestamps.length ? Math.min(...timestamps) : Date.now();
    const maxT = timestamps.length ? Math.max(...timestamps) : Date.now() + 86400000;
    const spanT = Math.max(maxT - minT, 86400000 * 30);

    const vals = [
      ...activeLabs.map((l) => l.value),
      meta.normalMin,
      meta.normalMax,
    ];
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.18, 0.4);

    return {
      minTime: minT - spanT * 0.06,
      maxTime: maxT + spanT * 0.06,
      minVal: Math.max(0, lo - pad),
      maxVal: hi + pad,
    };
  }, [activeLabs, activeMeds, activeAppointments, meta]);

  const W = 920;
  const H = 260;
  const PAD_L = 48;
  const PAD_R = 28;
  const PAD_T = 22;
  const PAD_B = 48;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const xOf = (dateStr: string) => {
    const t = new Date(dateStr).getTime();
    const ratio = (t - minTime) / Math.max(1, maxTime - minTime);
    return PAD_L + Math.max(0, Math.min(1, ratio)) * plotW;
  };

  const yOf = (val: number) => {
    const ratio = (val - minVal) / Math.max(0.001, maxVal - minVal);
    return PAD_T + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  };

  const linePath = activeLabs
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xOf(pt.date).toFixed(1)} ${yOf(pt.value).toFixed(1)}`)
    .join(' ');

  const areaPath =
    activeLabs.length > 1
      ? `${linePath} L ${xOf(activeLabs[activeLabs.length - 1].date).toFixed(1)} ${(PAD_T + plotH).toFixed(1)} L ${xOf(activeLabs[0].date).toFixed(1)} ${(PAD_T + plotH).toFixed(1)} Z`
      : '';

  const normalTopY = yOf(meta.normalMax);
  const normalBottomY = yOf(meta.normalMin);

  const selectedLab = activeLabs.find((l) => l.id === selectedEventId) ?? null;
  const selectedMed = activeMeds.find((m) => m.id === selectedEventId) ?? null;
  const selectedApt = activeAppointments.find((a) => a.id === selectedEventId) ?? null;

  const latestTrend: TrendDirection =
    activeLabs.length >= 2
      ? evaluateTrend(
          activeLabs[activeLabs.length - 2].value,
          activeLabs[activeLabs.length - 1].value,
          meta,
        )
      : 'stable';

  const trendLabelMap: Record<TrendDirection, string> = {
    progress: 'პროგრესი',
    regression: 'რეგრესია',
    stable: 'სტაბილური',
  };

  const trendColorMap: Record<TrendDirection, string> = {
    progress: 'text-[#146B50]',
    regression: 'text-[#A33636]',
    stable: 'text-[#3F5D7D]',
  };

  const handleCopyBrief = () => {
    const lines = [
      'CuraNote - ვიზიტის შეჯამება (სადემონსტრაციო მონაცემები)',
      'შენიშვნა: არ წარმოადგენს სამედიცინო რჩევას.',
      '',
      'ბოლო ანალიზები:',
      ...briefData.latestLabs
        .filter((r) => r.last)
        .map(
          (r) =>
            `- ${r.meta.label}: ${r.last!.value} ${r.meta.unit} (${trendLabelMap[r.trend]}, ${formatDateKa(r.last!.date)})`,
        ),
      '',
      'მიმდინარე დოზები:',
      ...briefData.currentDoses.map(
        (m) => `- ${m.name}: ${m.dose} (${formatDateKa(m.date)})`,
      ),
      '',
      'მომავალი ჩაწერები:',
      ...briefData.upcomingBookings.map(
        (a) => `- ${a.doctor}, ${a.clinic} (${formatDateKa(a.date)})`,
      ),
    ];
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopiedBrief(true);
    onPlayCue('attach');
    triggerSavedReaction('შეჯამება დაკოპირდა');
    window.setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleAddMedSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!medName.trim() || !medDose.trim() || !medDate) {
      setMedError('შეავსეთ დასახელება, დოზა და თარიღი.');
      return;
    }
    setMedError('');
    onAddMedication({
      name: medName.trim(),
      dose: medDose.trim(),
      date: medDate,
      biomarkerId: activeBiomarker,
      note: medNote.trim() || undefined,
    });
    setMedName('');
    setMedDose('');
    setMedNote('');
    setShowAddMed(false);
    onPlayCue('attach');
    triggerSavedReaction('დოზა შეინახა');
  };

  const handleAddAptSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!aptClinic.trim() || !aptDoctor.trim() || !aptDate) {
      setAptError('შეავსეთ კლინიკა, ვიზიტის მიზანი და თარიღი.');
      return;
    }
    setAptError('');
    onAddAppointment({
      clinic: aptClinic.trim(),
      doctor: aptDoctor.trim(),
      date: aptDate,
      status: aptStatus,
      biomarkerId: activeBiomarker,
    });
    setAptClinic('');
    setAptDoctor('');
    setAptStatus('upcoming');
    setShowAddApt(false);
    onPlayCue('attach');
    triggerSavedReaction('ჩაწერა შეინახა');
  };

  const yTicks = [0, 0.33, 0.66, 1].map((t) => minVal + (maxVal - minVal) * t);

  const medForSelectedLab = selectedLab
    ? [...activeMeds]
        .filter((m) => m.date <= selectedLab.date)
        .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
    : null;

  return (
    <div className="min-w-0">
      {/* Clinic / Biomarker Archive Folder Tabs sitting flush on top */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2.5 sm:gap-3 px-0 sm:px-5 -mb-px relative z-10">
        <div
          className="flex flex-wrap items-end gap-1.5 px-2 sm:px-0"
          role="tablist"
          aria-label="მაჩვენებლის არჩევა"
        >
          {BIOMARKERS.map((b) => {
            const active = b.id === activeBiomarker;
            return (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveBiomarker(b.id);
                  setSelectedEventId(null);
                }}
                className={`px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-semibold rounded-t-lg border border-b-0 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center ${
                  active
                    ? 'bg-[#F6FAFE] text-[#1259A3] border-[#BCD2E8]'
                    : 'bg-[#DCE9F6] text-[#3F5D7D] border-[#BCD2E8]/80 hover:text-[#0D223A] hover:bg-[#E5F0FA]'
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>

        {/* Light-Table Layer Toggle stacked neatly above folder on mobile */}
        <div
          className="inline-flex items-center gap-1 p-1 mb-2 sm:mb-1.5 bg-[#DCE9F6] rounded-md border border-[#BCD2E8] self-start sm:self-auto"
          role="group"
          aria-label="განათებული მაგიდის შედარება"
        >
          <span className="inline-flex items-center gap-1 px-2 text-xs font-medium text-[#3F5D7D]">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            შრე:
          </span>
          <button
            type="button"
            onClick={() => {
              setCompareMode('before');
              setSelectedEventId(null);
              onPlayCue('sync');
            }}
            className={`px-3 py-1.5 min-h-[44px] sm:min-h-[32px] text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              compareMode === 'before'
                ? 'bg-[#0D223A] text-[#FFFFFF]'
                : 'text-[#3F5D7D] hover:text-[#0D223A]'
            }`}
          >
            მანამდე
          </button>
          <button
            type="button"
            onClick={() => {
              setCompareMode('after');
              onPlayCue('sync');
            }}
            className={`px-3 py-1.5 min-h-[44px] sm:min-h-[32px] text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              compareMode === 'after'
                ? 'bg-[#FFFFFF] text-[#1259A3]'
                : 'text-[#3F5D7D] hover:text-[#0D223A]'
            }`}
          >
            შემდეგ
          </button>
        </div>
      </div>

      {/* Main Archive Folder Sheet */}
      <div className="bg-[#F6FAFE] border border-[#BCD2E8] rounded-b-xl rounded-tr-xl overflow-hidden">
        {/* Sheet Header with Mounted Character Portrait Frame */}
        <div className="p-5 sm:p-6 border-b border-[#BCD2E8] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-end justify-center w-14 h-16 rounded-md bg-[#F5F9FC] border border-[#BCD2E8] overflow-hidden shrink-0">
              <CharacterPose pose={contextPose} className="h-[58px] w-auto" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#3F5D7D]">
                <span>სადემონსტრაციო მონაცემები</span>
                <span aria-hidden="true">-</span>
                <span>არ წარმოადგენს სამედიცინო რჩევას</span>
              </div>
              <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#0D223A]">
                ანალიზების, დოზებისა და ჩაწერების სინქრონული ხაზი
              </h3>
              <p className={`text-xs font-medium ${savedFlash ? 'text-[#146B50]' : 'text-[#1259A3]'}`}>
                {contextLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowBrief((v) => !v);
                onPlayCue('sync');
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[36px] text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showBrief
                  ? 'bg-[#1259A3] text-[#FFFFFF] border-[#1259A3]'
                  : 'bg-[#FFFFFF] text-[#1259A3] border-[#1259A3]/35 hover:bg-[#DCE9F6]/50'
              }`}
            >
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              ვიზიტის შეჯამება
            </button>

            <button
              type="button"
              onClick={() => {
                onSimulatePdfImport(activeBiomarker);
                onPlayCue('attach');
                triggerSavedReaction('ნიმუში PDF დაემატა');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[36px] text-xs font-medium text-[#0D223A] bg-[#FFFFFF] hover:bg-[#DCE9F6]/50 border border-[#BCD2E8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileUp className="w-4 h-4 text-[#1259A3]" aria-hidden="true" />
              ნიმუში PDF დამატება
            </button>

            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                onPlayCue('sync');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[36px] text-xs font-medium text-[#3F5D7D] hover:text-[#0D223A] hover:bg-[#DCE9F6]/50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="საწყისი ნიმუშების აღდგენა"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              აღდგენა
            </button>
          </div>
        </div>

        {/* 1-Click Visit Brief Summary Sheet */}
        {showBrief && (
          <div className="animate-view-enter mx-3.5 sm:mx-6 mt-5 p-4 sm:p-5 rounded-lg bg-[#FFFFFF] border border-dashed border-[#1259A3]/45 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#BCD2E8]">
              <div className="space-y-0.5">
                <h4 className="font-editorial text-lg font-semibold text-[#0D223A]">
                  ვიზიტის შეჯამება - ექიმთან საჩვენებელი ფურცელი
                </h4>
                <p className="text-xs text-[#3F5D7D]">
                  ყველა ჩანაწერი სადემონსტრაციოა და არ წარმოადგენს სამედიცინო რჩევას.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedBrief ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      დაკოპირდა
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      კოპირება
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBrief(false)}
                  aria-label="დახურვა"
                  className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-md text-[#3F5D7D] hover:text-[#0D223A] hover:bg-[#DCE9F6]/60 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#1259A3]">ბოლო ანალიზები</div>
                <ul className="space-y-1.5 text-sm">
                  {briefData.latestLabs.map((row) =>
                    row.last ? (
                      <li key={row.meta.id} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                        <span className="text-[#0D223A] font-medium">{row.meta.label}</span>
                        <span className={`text-xs font-semibold tabular-nums ${trendColorMap[row.trend]}`}>
                          {row.last.value} {row.meta.unit} - {trendLabelMap[row.trend]}
                        </span>
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#1259A3]">მიმდინარე დოზები</div>
                <ul className="space-y-1.5 text-sm">
                  {briefData.currentDoses.length === 0 ? (
                    <li className="text-xs text-[#3F5D7D]">ჩანაწერები არ არის.</li>
                  ) : (
                    briefData.currentDoses.map((med) => (
                      <li key={med.id} className="text-[#0D223A]">
                        <div className="font-medium leading-snug">{med.name}</div>
                        <div className="text-xs text-[#3F5D7D] tabular-nums">
                          {med.dose} - {formatShortDateKa(med.date)}
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#1259A3]">მომავალი ჩაწერები</div>
                <ul className="space-y-1.5 text-sm">
                  {briefData.upcomingBookings.length === 0 ? (
                    <li className="text-xs text-[#3F5D7D]">მომავალი ვიზიტი არ არის.</li>
                  ) : (
                    briefData.upcomingBookings.map((apt) => (
                      <li key={apt.id} className="text-[#0D223A]">
                        <div className="font-medium leading-snug">{apt.doctor}</div>
                        <div className="text-xs text-[#3F5D7D] tabular-nums">
                          {apt.clinic} - {formatDateKa(apt.date)}
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 space-y-6">
          {/* Trend Summary Line */}
          {activeLabs.length >= 2 && compareMode === 'after' && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="text-xs text-[#3F5D7D]">{meta.description}</div>
              <div className="flex items-center gap-2">
                <span className="text-[#3F5D7D]">ბოლო ტენდენცია:</span>
                <span className={`inline-flex items-center gap-1 font-semibold ${trendColorMap[latestTrend]}`}>
                  {latestTrend === 'progress' && <TrendingUp className="w-4 h-4" aria-hidden="true" />}
                  {latestTrend === 'regression' && <TrendingDown className="w-4 h-4" aria-hidden="true" />}
                  {latestTrend === 'stable' && <Minus className="w-4 h-4" aria-hidden="true" />}
                  {trendLabelMap[latestTrend]}
                </span>
                <span className="text-[#3F5D7D] tabular-nums">
                  - {activeLabs[activeLabs.length - 1].value} {meta.unit}
                </span>
              </div>
            </div>
          )}

          {/* LIGHT-TABLE LAYER: BEFORE vs AFTER */}
          {compareMode === 'before' ? (
            <div className="animate-view-enter rounded-lg bg-[#DCE9F6]/50 border border-dashed border-[#88ADD1] p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-editorial text-lg font-semibold text-[#0D223A]">
                    მანამდე: გაფანტული PDF ფაილები და დაუკავშირებელი ჩანაწერები
                  </h4>
                  <p className="text-xs text-[#3F5D7D] mt-0.5">
                    სხვადასხვა კლინიკიდან მოსული ფაილები ერთმანეთს არ უკავშირდება.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCompareMode('after');
                    onPlayCue('sync');
                  }}
                  className="w-full sm:w-auto px-4 py-2 min-h-[44px] sm:min-h-[36px] text-xs font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md cursor-pointer whitespace-normal sm:whitespace-nowrap text-center shrink-0"
                >
                  გადართეთ განათებულ მაგიდაზე
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeLabs.map((pt, idx) => (
                  <div
                    key={pt.id}
                    className="p-3.5 rounded-md bg-[#F6FAFE] border border-dashed border-[#88ADD1] space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#3F5D7D]">
                      <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">scan_{meta.id}_0{idx + 1}.pdf</span>
                    </div>
                    <div className="text-sm font-semibold text-[#0D223A] tabular-nums">
                      {pt.value} {meta.unit}
                    </div>
                    <div className="text-xs text-[#3F5D7D] tabular-nums">
                      {formatDateKa(pt.date)} - კავშირი დოზასთან არ ჩანს
                    </div>
                  </div>
                ))}
                {activeMeds.slice(0, 2).map((med) => (
                  <div
                    key={med.id}
                    className="p-3.5 rounded-md bg-[#F6FAFE] border border-dashed border-[#88ADD1] space-y-1.5"
                  >
                    <div className="text-xs text-[#3F5D7D]">ძველი შენიშვნა მესენჯერში</div>
                    <div className="text-sm font-medium text-[#0D223A]">{med.name}</div>
                    <div className="text-xs text-[#3F5D7D] tabular-nums">
                      {med.dose} - თარიღი დაუკავშირებელია
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="animate-view-enter space-y-3">
              <div className="rounded-lg light-table-surface border border-[#BCD2E8] p-3 sm:p-4">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label={`${meta.label} დროის ხაზის გრაფიკი`}
                >
                  <rect
                    x={PAD_L}
                    y={Math.max(PAD_T, normalTopY)}
                    width={plotW}
                    height={Math.max(2, Math.min(PAD_T + plotH, normalBottomY) - Math.max(PAD_T, normalTopY))}
                    fill="#146B50"
                    fillOpacity="0.09"
                  />
                  <text
                    x={PAD_L + 8}
                    y={Math.max(PAD_T + 12, normalTopY + 13)}
                    fill="#146B50"
                    fontSize="11"
                    fontWeight="600"
                  >
                    ნორმა: {meta.normalMin}-{meta.normalMax} {meta.unit}
                  </text>

                  {yTicks.map((tick, idx) => {
                    const y = yOf(tick);
                    return (
                      <g key={idx}>
                        <line
                          x1={PAD_L}
                          x2={PAD_L + plotW}
                          y1={y}
                          y2={y}
                          stroke="#BCD2E8"
                          strokeDasharray={idx === 0 ? undefined : '3 3'}
                        />
                        <text
                          x={PAD_L - 8}
                          y={y + 3.5}
                          textAnchor="end"
                          fill="#3F5D7D"
                          fontSize="10.5"
                        >
                          {tick.toFixed(tick >= 10 ? 0 : 1)}
                        </text>
                      </g>
                    );
                  })}

                  {activeMeds.map((med) => {
                    const mx = xOf(med.date);
                    const isSelected = selectedEventId === med.id;
                    return (
                      <g
                        key={med.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedEventId(med.id)}
                      >
                        <line
                          x1={mx}
                          x2={mx}
                          y1={PAD_T}
                          y2={PAD_T + plotH + 12}
                          stroke={isSelected ? '#1178A8' : '#8AA3B8'}
                          strokeWidth={isSelected ? 2 : 1.2}
                          strokeDasharray="4 3"
                        />
                        <rect
                          x={mx - 5}
                          y={PAD_T + plotH + 8}
                          width={10}
                          height={10}
                          rx={2}
                          fill={isSelected ? '#1178A8' : '#1259A3'}
                        />
                      </g>
                    );
                  })}

                  {activeAppointments.map((apt) => {
                    const ax = xOf(apt.date);
                    const ay = PAD_T + plotH + 13;
                    const isSelected = selectedEventId === apt.id;
                    const fill = apt.status === 'upcoming' ? '#1178A8' : '#3F5D7D';
                    return (
                      <g
                        key={apt.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedEventId(apt.id)}
                      >
                        <line
                          x1={ax}
                          x2={ax}
                          y1={PAD_T}
                          y2={ay}
                          stroke={isSelected ? '#1178A8' : '#88ADD1'}
                          strokeWidth={isSelected ? 2 : 1.2}
                          strokeDasharray="2 3"
                        />
                        <polygon
                          points={`${ax},${ay - 6.5} ${ax + 6.5},${ay} ${ax},${ay + 6.5} ${ax - 6.5},${ay}`}
                          fill={isSelected ? '#0D223A' : fill}
                        />
                        <text
                          x={ax}
                          y={PAD_T + plotH + 35}
                          textAnchor="middle"
                          fill="#3F5D7D"
                          fontSize="10"
                        >
                          {formatShortDateKa(apt.date)}
                        </text>
                      </g>
                    );
                  })}

                  {areaPath && <path d={areaPath} fill="#1259A3" fillOpacity="0.06" />}

                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#1259A3"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}

                  {activeLabs.map((pt, idx) => {
                    const cx = xOf(pt.date);
                    const cy = yOf(pt.value);
                    const trend =
                      idx > 0 ? evaluateTrend(activeLabs[idx - 1].value, pt.value, meta) : 'stable';
                    const pointColor =
                      idx === 0
                        ? '#1259A3'
                        : trend === 'progress'
                          ? '#146B50'
                          : trend === 'regression'
                            ? '#A33636'
                            : '#1259A3';
                    const isSelected = selectedEventId === pt.id;
                    return (
                      <g
                        key={pt.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedEventId(pt.id)}
                      >
                        {isSelected && (
                          <circle cx={cx} cy={cy} r={11} fill={pointColor} fillOpacity="0.16" />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 6 : 5}
                          fill="#FFFFFF"
                          stroke={pointColor}
                          strokeWidth="2.5"
                        />
                        <text
                          x={cx}
                          y={cy - 11}
                          textAnchor="middle"
                          fill="#0D223A"
                          fontSize="11.5"
                          fontWeight="600"
                        >
                          {pt.value}
                        </text>
                        <text
                          x={cx}
                          y={PAD_T + plotH + 35}
                          textAnchor="middle"
                          fill="#3F5D7D"
                          fontSize="10"
                        >
                          {formatShortDateKa(pt.date)}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 px-1 text-xs text-[#3F5D7D]">
                  <span>● ანალიზის შედეგი (ნიმუში)</span>
                  <span>■ მედიკამენტი / დოზა</span>
                  <span>◆ კლინიკის ჩაწერა</span>
                </div>
              </div>

              {/* Archival Inspector Line */}
              <div className="p-4 rounded-lg bg-[#DCE9F6]/45 border border-[#BCD2E8] min-h-[68px] flex flex-col justify-center">
                {selectedLab && (() => {
                  const idx = activeLabs.findIndex((l) => l.id === selectedLab.id);
                  const prev = idx > 0 ? activeLabs[idx - 1] : null;
                  const trend = prev ? evaluateTrend(prev.value, selectedLab.value, meta) : 'stable';
                  const delta = prev ? selectedLab.value - prev.value : null;
                  return (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[#0D223A] tabular-nums">
                          {meta.label}: {selectedLab.value} {meta.unit} - {formatDateKa(selectedLab.date)}
                        </div>
                        <div className="text-xs text-[#3F5D7D]">
                          {selectedLab.sourceLabel}
                          {medForSelectedLab
                            ? ` - აქტიური დოზა: ${medForSelectedLab.name}, ${medForSelectedLab.dose}`
                            : ''}
                        </div>
                      </div>
                      {prev && delta !== null && (
                        <span className={`font-semibold whitespace-nowrap tabular-nums ${trendColorMap[trend]}`}>
                          {trendLabelMap[trend]} ({delta > 0 ? '+' : ''}
                          {delta.toFixed(meta.unit === '%' || meta.id === 'tsh' ? 1 : 0)})
                        </span>
                      )}
                    </div>
                  );
                })()}

                {selectedMed && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#0D223A]">
                        {selectedMed.name} - {selectedMed.dose}
                      </div>
                      <div className="text-xs text-[#3F5D7D] tabular-nums">
                        თარიღი: {formatDateKa(selectedMed.date)}
                        {selectedMed.note ? ` - ${selectedMed.note}` : ''}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#1259A3] whitespace-nowrap">
                      დოზის ჩანაწერი
                    </span>
                  </div>
                )}

                {selectedApt && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#0D223A]">
                        {selectedApt.doctor} - {selectedApt.clinic}
                      </div>
                      <div className="text-xs text-[#3F5D7D] tabular-nums">
                        თარიღი: {formatDateKa(selectedApt.date)} - სანიმუშო ჩაწერა
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#1178A8] whitespace-nowrap">
                      {selectedApt.status === 'upcoming' ? 'დაჯავშნილი' : 'გავლილი'}
                    </span>
                  </div>
                )}

                {!selectedLab && !selectedMed && !selectedApt && (
                  <p className="text-sm text-[#3F5D7D]">
                    დააკლიკეთ გრაფიკის ნებისმიერ ნიშნულს (●, ■, ◆) ან ქვემოთ არსებულ ჩანაწერს დეტალების სანახავად.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Two Ledger Columns Underneath */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Medications Ledger */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h4 className="font-editorial text-lg font-semibold text-[#0D223A]">
                  მედიკამენტები და დოზირება
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddMed((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  დამატება
                </button>
              </div>

              {showAddMed && (
                <form
                  onSubmit={handleAddMedSubmit}
                  className="p-4 rounded-lg bg-[#FFFFFF] border border-[#BCD2E8] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="med-name" className="block text-xs font-medium text-[#0D223A] mb-1">
                        მედიკამენტი
                      </label>
                      <input
                        id="med-name"
                        type="text"
                        value={medName}
                        onChange={(e) => setMedName(e.target.value)}
                        placeholder="მაგ: ვიტამინი D"
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="med-dose" className="block text-xs font-medium text-[#0D223A] mb-1">
                        დოზა
                      </label>
                      <input
                        id="med-dose"
                        type="text"
                        value={medDose}
                        onChange={(e) => setMedDose(e.target.value)}
                        placeholder="მაგ: 2000 სე / დღე"
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="med-date" className="block text-xs font-medium text-[#0D223A] mb-1">
                        თარიღი
                      </label>
                      <input
                        id="med-date"
                        type="date"
                        value={medDate}
                        onChange={(e) => setMedDate(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] tabular-nums focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="med-note" className="block text-xs font-medium text-[#0D223A] mb-1">
                        შენიშვნა
                      </label>
                      <input
                        id="med-note"
                        type="text"
                        value={medNote}
                        onChange={(e) => setMedNote(e.target.value)}
                        placeholder="არასავალდებულო"
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                  </div>
                  {medError && (
                    <p className="text-xs font-medium text-[#A33636]" role="alert">
                      {medError}
                    </p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddMed(false)}
                      className="px-3.5 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-medium text-[#3F5D7D] hover:text-[#0D223A] cursor-pointer"
                    >
                      გაუქმება
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-semibold text-[#FFFFFF] bg-[#0D223A] hover:bg-[#163558] rounded-md cursor-pointer"
                    >
                      შენახვა
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-[#BCD2E8] border-y border-[#BCD2E8]">
                {activeMeds.length === 0 ? (
                  <p className="py-6 text-sm text-[#3F5D7D]">
                    ჩანაწერები ჯერ არ არის დამატებული.
                  </p>
                ) : (
                  activeMeds.map((med) => {
                    const isSelected = selectedEventId === med.id;
                    return (
                      <div
                        key={med.id}
                        className={`py-3.5 px-2 -mx-2 rounded-md flex items-start justify-between gap-3 transition-colors ${
                          isSelected ? 'bg-[#DCE9F6]/55' : 'hover:bg-[#FFFFFF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCompareMode('after');
                            setSelectedEventId(med.id);
                          }}
                          className="flex-1 text-left cursor-pointer min-w-0"
                        >
                          <div className="text-sm font-semibold text-[#0D223A]">{med.name}</div>
                          <div className="text-xs text-[#3F5D7D] mt-0.5 tabular-nums">
                            {med.dose} - {formatDateKa(med.date)}
                          </div>
                          {med.note && (
                            <div className="text-xs text-[#3F5D7D] mt-1">{med.note}</div>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedEventId === med.id) setSelectedEventId(null);
                            onDeleteMedication(med.id);
                          }}
                          aria-label={`${med.name} წაშლა`}
                          className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-md text-[#3F5D7D] hover:text-[#A33636] hover:bg-[#FFFFFF] cursor-pointer shrink-0 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Appointments Ledger */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h4 className="inline-flex items-center gap-2 font-editorial text-lg font-semibold text-[#0D223A]">
                  <CalendarCheck className="w-4 h-4 text-[#1178A8] shrink-0" aria-hidden="true" />
                  ჩაწერები (ვიზიტები)
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddApt((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-semibold text-[#0D223A] bg-[#FFFFFF] hover:bg-[#DCE9F6]/60 border border-[#BCD2E8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#1259A3]" aria-hidden="true" />
                  ჩაწერის დამატება
                </button>
              </div>

              {showAddApt && (
                <form
                  onSubmit={handleAddAptSubmit}
                  className="p-4 rounded-lg bg-[#FFFFFF] border border-[#BCD2E8] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="apt-clinic" className="block text-xs font-medium text-[#0D223A] mb-1">
                        კლინიკა
                      </label>
                      <input
                        id="apt-clinic"
                        type="text"
                        value={aptClinic}
                        onChange={(e) => setAptClinic(e.target.value)}
                        placeholder="მაგ: კლინიკა A"
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="apt-doctor" className="block text-xs font-medium text-[#0D223A] mb-1">
                        ექიმი / ვიზიტი
                      </label>
                      <input
                        id="apt-doctor"
                        type="text"
                        value={aptDoctor}
                        onChange={(e) => setAptDoctor(e.target.value)}
                        placeholder="მაგ: ენდოკრინოლოგი"
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="apt-date" className="block text-xs font-medium text-[#0D223A] mb-1">
                        თარიღი
                      </label>
                      <input
                        id="apt-date"
                        type="date"
                        value={aptDate}
                        onChange={(e) => setAptDate(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] tabular-nums focus:border-[#1259A3] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="apt-status" className="block text-xs font-medium text-[#0D223A] mb-1">
                        სტატუსი
                      </label>
                      <select
                        id="apt-status"
                        value={aptStatus}
                        onChange={(e) => setAptStatus(e.target.value as 'upcoming' | 'completed')}
                        className="w-full px-3 py-2 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#F6FAFE] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
                      >
                        <option value="upcoming">დაჯავშნილი</option>
                        <option value="completed">გავლილი</option>
                      </select>
                    </div>
                  </div>
                  {aptError && (
                    <p className="text-xs font-medium text-[#A33636]" role="alert">
                      {aptError}
                    </p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddApt(false)}
                      className="px-3.5 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-medium text-[#3F5D7D] hover:text-[#0D223A] cursor-pointer"
                    >
                      გაუქმება
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 min-h-[44px] sm:min-h-[34px] text-xs font-semibold text-[#FFFFFF] bg-[#0D223A] hover:bg-[#163558] rounded-md cursor-pointer"
                    >
                      შენახვა
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-[#BCD2E8] border-y border-[#BCD2E8]">
                {activeAppointments.length === 0 ? (
                  <p className="py-6 text-sm text-[#3F5D7D]">
                    ჩაწერები ჯერ არ არის დამატებული.
                  </p>
                ) : (
                  activeAppointments.map((apt) => {
                    const isSelected = selectedEventId === apt.id;
                    return (
                      <div
                        key={apt.id}
                        className={`py-3.5 px-2 -mx-2 rounded-md flex items-start justify-between gap-3 transition-colors ${
                          isSelected ? 'bg-[#DCE9F6]/55' : 'hover:bg-[#FFFFFF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCompareMode('after');
                            setSelectedEventId(apt.id);
                          }}
                          className="flex-1 text-left cursor-pointer min-w-0"
                        >
                          <div className="text-sm font-semibold text-[#0D223A]">{apt.doctor}</div>
                          <div className="text-xs text-[#3F5D7D] mt-0.5 tabular-nums">
                            {apt.clinic} - {formatDateKa(apt.date)}
                          </div>
                          <div
                            className={`text-xs font-medium mt-1 ${
                              apt.status === 'upcoming' ? 'text-[#1178A8]' : 'text-[#3F5D7D]'
                            }`}
                          >
                            {apt.status === 'upcoming' ? 'დაჯავშნილი - სანიმუშო' : 'გავლილი - სანიმუშო'}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedEventId === apt.id) setSelectedEventId(null);
                            onDeleteAppointment(apt.id);
                          }}
                          aria-label={`${apt.clinic} წაშლა`}
                          className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-md text-[#3F5D7D] hover:text-[#A33636] hover:bg-[#FFFFFF] cursor-pointer shrink-0 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
