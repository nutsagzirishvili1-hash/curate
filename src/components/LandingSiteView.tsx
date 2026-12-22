import { useState } from 'react';
import { ArrowRight, LogOut, Play, User } from 'lucide-react';
import { CharacterPose } from './CharacterPose';
import { SyncedTimeline } from './SyncedTimeline';
import { AuthModal } from './AuthModal';
import { AudioToggleButton } from './AudioToggleButton';
import { GRANT_BUDGET } from '../data/demoData';
import { AudioCue } from '../utils/sound';
import {
  AppointmentEntry,
  AuthSession,
  BiomarkerId,
  GameProgress,
  LabReading,
  MedicationEntry,
} from '../types/curanote';

interface LandingSiteViewProps {
  auth: AuthSession | null;
  labs: LabReading[];
  medications: MedicationEntry[];
  appointments: AppointmentEntry[];
  gameProgress: GameProgress;
  audioMuted: boolean;
  onToggleAudio: () => void;
  onPlayCue: (cue: AudioCue) => void;
  onAuthenticate: (session: AuthSession) => void;
  onLogout: () => void;
  onAddMedication: (entry: Omit<MedicationEntry, 'id'>) => void;
  onDeleteMedication: (id: string) => void;
  onAddAppointment: (entry: Omit<AppointmentEntry, 'id'>) => void;
  onDeleteAppointment: (id: string) => void;
  onSimulatePdfImport: (biomarkerId: BiomarkerId) => void;
  onResetDemoData: () => void;
  onOpenPresentation: () => void;
  onStartGame: () => void;
}

export function LandingSiteView({
  auth,
  labs,
  medications,
  appointments,
  gameProgress,
  audioMuted,
  onToggleAudio,
  onPlayCue,
  onAuthenticate,
  onLogout,
  onAddMedication,
  onDeleteMedication,
  onAddAppointment,
  onDeleteAppointment,
  onSimulatePdfImport,
  onResetDemoData,
  onOpenPresentation,
  onStartGame,
}: LandingSiteViewProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleGuestQuickLogin = () => {
    onAuthenticate({
      mode: 'guest',
      name: 'სტუმარი',
      signedInAt: new Date().toISOString(),
    });
  };

  const completedCount = Object.keys(gameProgress.completedLevels).length;

  return (
    <div className="min-h-screen bg-[#EAF3FA] text-[#0D223A] overflow-x-hidden">
      {/* Strict 3-zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#BCD2E8] bg-[#F6FAFE]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#hero"
            className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#0D223A] whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center"
          >
            CuraNote
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3F5D7D]">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="hover:text-[#0D223A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              პრეზენტაცია
            </button>
            <a
              href="#problem-product"
              className="hover:text-[#0D223A] transition-colors whitespace-nowrap shrink-0"
            >
              პროდუქტი
            </a>
            <a
              href="#timeline"
              className="hover:text-[#0D223A] transition-colors whitespace-nowrap shrink-0"
            >
              ქრონოლოგია
            </a>
            <a
              href="#grant"
              className="hover:text-[#0D223A] transition-colors whitespace-nowrap shrink-0"
            >
              გრანტი
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <AudioToggleButton muted={audioMuted} onToggle={onToggleAudio} />
            <button
              type="button"
              onClick={onStartGame}
              className="px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center"
            >
              თამაშის დაწყება
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Editorial Hero Folder Spread */}
        <section
          id="hero"
          className="py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="text-xs font-medium text-[#3F5D7D]">
              სამედიცინო არქივის პროტოტიპი - გრანტის დემო
            </div>

            <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight text-[#0D223A] leading-[1.06]">
              CuraNote
            </h1>

            <p className="font-editorial text-xl sm:text-2xl font-medium text-[#1259A3] leading-snug max-w-xl">
              ყველა ანალიზი, დოზა და ვიზიტი - ერთ მოწესრიგებულ არქივში.
            </p>

            <p className="text-base text-[#3F5D7D] leading-relaxed max-w-xl">
              პლატფორმა აერთიანებს ლაბორატორიულ PDF ფაილებს, მედიკამენტების მიღების
              ისტორიასა და კლინიკის ჩაწერებს ერთ ქრონოლოგიურ ხაზზე, რათა პროგრესი
              ან რეგრესი ერთი შეხედვით ჩანდეს.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm sm:text-base font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                თამაშის დაწყება
              </button>

              {!auth && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="flex-1 sm:flex-none px-5 py-3 min-h-[44px] text-sm sm:text-base font-medium text-[#0D223A] bg-[#F6FAFE] hover:bg-[#DCE9F6]/60 border border-[#BCD2E8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    შესვლა
                  </button>
                  <button
                    type="button"
                    onClick={handleGuestQuickLogin}
                    className="px-3 py-3 min-h-[44px] text-sm font-medium text-[#3F5D7D] hover:text-[#0D223A] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    სტუმრის რეჟიმი
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#BCD2E8] flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#3F5D7D]">
              {auth ? (
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[#0D223A] font-medium">
                    <User className="w-4 h-4 text-[#1259A3]" aria-hidden="true" />
                    {auth.mode === 'guest' ? 'სტუმრის რეჟიმი' : auth.name}
                  </span>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#3F5D7D] hover:text-[#A33636] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    გასვლა
                  </button>
                </div>
              ) : (
                <span>სესია: არ არის არჩეული</span>
              )}

              <span className="tabular-nums">
                თამაშის ქულა: <strong className="text-[#0D223A]">{gameProgress.score}</strong> / 700
              </span>

              {completedCount > 0 && (
                <span className="tabular-nums">
                  სადგური: <strong className="text-[#0D223A]">{completedCount} / 7</strong>
                </span>
              )}
            </div>
          </div>

          {/* Mounted Portrait Mat (bottom on mobile, left on desktop so natural presenting gesture points right toward headline & CTA) */}
          <div className="order-2 lg:order-1 lg:col-span-5 bg-[#DCE9F6]/65 border border-[#BCD2E8] rounded-xl p-6 sm:p-8 flex items-center justify-center">
            <div className="w-full h-full min-h-[280px] rounded-lg bg-[#F5F9FC] border border-[#BCD2E8] flex items-end justify-center px-5 pt-5 pb-0 overflow-hidden">
              <CharacterPose
                pose="presenting"
                className="h-[260px] sm:h-[320px] lg:h-[380px] w-auto"
              />
            </div>
          </div>
        </section>

        {/* Problem & Product Dossier Split */}
        <section id="problem-product" className="py-12 sm:py-16 border-t border-[#BCD2E8]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <article className="bg-[#F6FAFE] border border-[#BCD2E8] rounded-xl overflow-hidden">
              <div className="px-6 py-2.5 bg-[#DCE9F6]/70 border-b border-[#BCD2E8] text-xs font-semibold text-[#3F5D7D]">
                01. პრობლემა
              </div>
              <div className="p-6 sm:p-7 space-y-3">
                <h2 className="font-editorial text-2xl font-semibold text-[#0D223A]">
                  გაფანტული PDF ფაილები კარგავენ კონტექსტს
                </h2>
                <p className="text-base text-[#3F5D7D] leading-relaxed">
                  ლაბორატორიული პასუხები ინახება ელფოსტაში, მესენჯერში და ქაღალდზე.
                  კლინიკებს შორის გადასვლისას იკარგება დოზებისა და ვიზიტების ისტორია.
                </p>
              </div>
            </article>

            <article className="bg-[#F6FAFE] border border-[#BCD2E8] rounded-xl overflow-hidden">
              <div className="px-6 py-2.5 bg-[#DCE9F6]/70 border-b border-[#BCD2E8] text-xs font-semibold text-[#1259A3]">
                02. პროდუქტი
              </div>
              <div className="p-6 sm:p-7 space-y-3">
                <h2 className="font-editorial text-2xl font-semibold text-[#0D223A]">
                  ერთიანი ქრონოლოგია პაციენტისა და ექიმისთვის
                </h2>
                <p className="text-base text-[#3F5D7D] leading-relaxed">
                  CuraNote აგროვებს PDF ანალიზებს, აკავშირებს მედიკამენტების დოზირების
                  ისტორიას და ინახავს კლინიკის ჩაწერებს ერთ სინქრონულ ფაილში.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Light-Table Timeline Section */}
        <section id="timeline" className="py-12 sm:py-16 border-t border-[#BCD2E8] space-y-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-semibold text-[#1259A3]">
              03. განათებული მაგიდა - ინტერაქტიული დემო
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#0D223A]">
              როგორ ჩანს პროგრესი და რეგრესი
            </h2>
            <p className="text-base text-[#3F5D7D]">
              გადართეთ შრეები („მანამდე / შემდეგ“), გახსენით „ვიზიტის შეჯამება“ და
              დაამატეთ დოზები ან ჩაწერები - ყველაფერი ინახება ბრაუზერში.
            </p>
          </div>

          <SyncedTimeline
            labs={labs}
            medications={medications}
            appointments={appointments}
            onAddMedication={onAddMedication}
            onDeleteMedication={onDeleteMedication}
            onAddAppointment={onAddAppointment}
            onDeleteAppointment={onDeleteAppointment}
            onSimulatePdfImport={onSimulatePdfImport}
            onResetDemoData={onResetDemoData}
            onPlayCue={onPlayCue}
          />
        </section>

        {/* Grant Sheet (30,000 GEL) */}
        <section id="grant" className="py-12 sm:py-16 border-t border-[#BCD2E8]">
          <div className="bg-[#F6FAFE] border border-[#BCD2E8] rounded-xl overflow-hidden">
            <div className="px-6 sm:px-8 py-3 bg-[#DCE9F6]/70 border-b border-[#BCD2E8] text-xs font-semibold text-[#1259A3]">
              04. გრანტის განაცხადი - ბიუჯეტის განაწილება
            </div>
            <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0D223A] tabular-nums tracking-tight">
                  30,000 ლარი
                </div>
                <p className="text-base text-[#3F5D7D] leading-relaxed">
                  ბიუჯეტი მიემართება ლაბორატორიული PDF პარსერის, პროტოტიპის, პილოტური
                  ტესტირებისა და მონაცემთა უსაფრთხოების დანერგვისთვის.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onStartGame}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm sm:text-base font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors cursor-pointer"
                  >
                    თამაშის დაწყება
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#BCD2E8] border-y border-[#BCD2E8]">
                {GRANT_BUDGET.map((item) => (
                  <div key={item.id} className="py-3.5 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                      <span className="font-medium text-[#0D223A] min-w-0 break-words">
                        {item.label}
                      </span>
                      <span className="font-semibold text-[#0D223A] tabular-nums whitespace-nowrap shrink-0">
                        {item.amount.toLocaleString('en-US')} ლარი
                      </span>
                    </div>
                    <div className="h-2 w-full rounded bg-[#DCE9F6] overflow-hidden">
                      <div
                        className="h-full bg-[#1259A3] rounded"
                        style={{ width: `${item.share}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Archival Footer */}
      <footer className="border-t border-[#BCD2E8] bg-[#F6FAFE] mt-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#3F5D7D]">
          <div className="space-y-1">
            <div className="font-editorial text-lg font-semibold text-[#0D223A]">CuraNote</div>
            <p className="text-xs">
              სადემონსტრაციო ვერსია - არ წარმოადგენს სამედიცინო რჩევას
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="hover:text-[#0D223A] cursor-pointer"
            >
              პრეზენტაცია
            </button>
            <button
              type="button"
              onClick={onStartGame}
              className="hover:text-[#0D223A] cursor-pointer"
            >
              თამაშის დაწყება
            </button>
          </div>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthenticate={onAuthenticate}
        />
      )}
    </div>
  );
}
