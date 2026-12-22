import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck,
  Check,
  FileText,
  Pencil,
  Pill,
  TrendingUp,
} from 'lucide-react';
import { CharacterPose } from './CharacterPose';
import { AudioToggleButton } from './AudioToggleButton';
import { AudioCue } from '../utils/sound';
import { InterviewNote } from '../types/curanote';

interface PresentationViewProps {
  interviews: InterviewNote[];
  audioMuted: boolean;
  onToggleAudio: () => void;
  onPlayCue: (cue: AudioCue) => void;
  onSaveInterviews: (next: InterviewNote[]) => void;
  onOpenSite: () => void;
}

const SLIDE_TABS = ['01', '02', '03', '04'] as const;
const SLIDE_COUNT = 4;

export function PresentationView({
  interviews,
  audioMuted,
  onToggleAudio,
  onPlayCue,
  onSaveInterviews,
  onOpenSite,
}: PresentationViewProps) {
  const [slide, setSlide] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editingId) return;
      if (e.key === 'ArrowRight') {
        setSlide((s) => Math.min(SLIDE_COUNT - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlide((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingId]);

  const startEdit = (item: InterviewNote) => {
    setEditingId(item.id);
    setDraftNote(item.note);
  };

  const commitEdit = (id: string) => {
    const cleaned = draftNote.trim();
    if (!cleaned) {
      setEditingId(null);
      return;
    }
    onSaveInterviews(interviews.map((item) => (item.id === id ? { ...item, note: cleaned } : item)));
    onPlayCue('attach');
    setEditingId(null);
  };

  const activePose =
    slide === 0 ? 'presenting' : slide === 3 ? 'victory' : 'thinking';

  return (
    <div className="min-h-screen bg-[#EAF3FA] flex flex-col overflow-x-hidden">
      {/* Clean 3-zone Top Bar */}
      <header className="w-full border-b border-[#BCD2E8] bg-[#F6FAFE]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <button
            type="button"
            onClick={() => setSlide(0)}
            className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#0D223A] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] inline-flex items-center"
          >
            CuraNote
          </button>

          <nav
            aria-label="სლაიდების ნავიგაცია"
            className="hidden sm:flex items-center gap-6 text-sm font-medium"
          >
            {SLIDE_TABS.map((num, idx) => (
              <button
                key={num}
                type="button"
                onClick={() => setSlide(idx)}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 tabular-nums ${
                  slide === idx
                    ? 'text-[#1259A3] border-[#1259A3]'
                    : 'text-[#3F5D7D] border-transparent hover:text-[#0D223A]'
                }`}
              >
                {num}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <AudioToggleButton muted={audioMuted} onToggle={onToggleAudio} />
            <button
              type="button"
              onClick={onOpenSite}
              className="px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-medium text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center"
            >
              საიტის გახსნა
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Folder Stage */}
      <main className="flex-1 flex items-center justify-center px-3.5 sm:px-8 py-6 sm:py-12">
        <div className="w-full max-w-6xl min-w-0">
          {/* Physical Archive Folder Tab Dividers */}
          <div className="flex items-end gap-1.5 pl-2 sm:pl-6 -mb-px relative z-10">
            {SLIDE_TABS.map((num, idx) => {
              const active = slide === idx;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setSlide(idx)}
                  className={`px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-0 text-xs font-semibold tabular-nums rounded-t-lg border border-b-0 transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center ${
                    active
                      ? 'bg-[#F6FAFE] text-[#1259A3] border-[#BCD2E8]'
                      : 'bg-[#DCE9F6] text-[#3F5D7D] border-[#BCD2E8]/80 hover:text-[#0D223A] hover:bg-[#E5F0FA]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>

          {/* Main Folder Sheet */}
          <div
            key={slide}
            className="animate-view-enter bg-[#F6FAFE] border border-[#BCD2E8] rounded-b-xl rounded-tr-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[440px] lg:min-h-[530px]"
          >
            {/* Slide Content Column (top on mobile, right on desktop) */}
            <div className="order-1 lg:order-2 lg:col-span-7 p-5 sm:p-10 lg:p-14 flex flex-col justify-between gap-6 sm:gap-8 min-w-0">
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#BCD2E8]/70 text-xs font-medium text-[#3F5D7D] tabular-nums">
                <span>{slide + 1} / {SLIDE_COUNT}</span>
                {slide === 1 && <span>სანიმუშო ჩანაწერი</span>}
              </div>

              {/* Slide 1: Name + 1 sentence (6 words) */}
              {slide === 0 && (
                <div className="space-y-5 my-auto">
                  <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight text-[#0D223A] leading-[1.06]">
                    CuraNote
                  </h1>
                  <p className="text-lg sm:text-2xl font-medium text-[#1E3A5A] leading-relaxed max-w-xl">
                    CuraNote - ანალიზები, წამლები და ვიზიტები ერთად.
                  </p>
                </div>
              )}

              {/* Slide 2: Research - 3 compact interview folder tabs/cards */}
              {slide === 1 && (
                <div className="space-y-6 my-auto">
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D223A]">
                    კვლევა
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {interviews.map((item) => {
                      const isEditing = editingId === item.id;
                      return (
                        <article
                          key={item.id}
                          className="rounded-lg border border-[#BCD2E8] bg-[#FFFFFF] overflow-hidden flex flex-col justify-between min-h-[142px]"
                        >
                          <div className="px-3.5 py-2 bg-[#DCE9F6]/70 border-b border-[#BCD2E8] flex items-center justify-between gap-2">
                            <h3 className="text-xs font-semibold text-[#1259A3] whitespace-nowrap">
                              {item.roleLabel}
                            </h3>
                            {isEditing ? (
                              <button
                                type="button"
                                onClick={() => commitEdit(item.id)}
                                aria-label="შენახვა"
                                className="inline-flex items-center justify-center w-11 h-11 -my-2 -mr-2 sm:my-0 sm:mr-0 sm:w-7 sm:h-7 rounded bg-[#1259A3] text-[#FFFFFF] hover:bg-[#0C4178] cursor-pointer shrink-0"
                              >
                                <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                aria-label="რედაქტირება"
                                className="inline-flex items-center justify-center w-11 h-11 -my-2 -mr-2 sm:my-0 sm:mr-0 sm:w-7 sm:h-7 rounded text-[#3F5D7D] hover:text-[#1259A3] hover:bg-[#F6FAFE] cursor-pointer shrink-0 transition-colors"
                              >
                                <Pencil className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="p-3.5 flex-1 flex items-center">
                            {isEditing ? (
                              <input
                                type="text"
                                value={draftNote}
                                onChange={(e) => setDraftNote(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitEdit(item.id);
                                  if (e.key === 'Escape') setEditingId(null);
                                }}
                                autoFocus
                                aria-label={item.roleLabel}
                                className="w-full px-2.5 py-1.5 text-sm border border-[#1259A3] rounded bg-white text-[#0D223A] focus:outline-none"
                              />
                            ) : (
                              <p className="text-base font-medium text-[#0D223A] leading-snug">
                                „{item.note.replace(/^[„"']+|[”"']+$/g, '')}“
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Slide 3: Process / Workflow with standard hyphen sub-note */}
              {slide === 2 && (
                <div className="space-y-7 my-auto">
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D223A]">
                    პროცესი
                  </h2>

                  <div className="flex items-center gap-3 text-[#1259A3]" aria-hidden="true">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#FFFFFF] border border-[#BCD2E8]">
                      <Building2 className="w-5 h-5" />
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#6C93B8]" />
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#FFFFFF] border border-[#BCD2E8]">
                      <CalendarCheck className="w-5 h-5" />
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#6C93B8]" />
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#FFFFFF] border border-[#BCD2E8]">
                      <Pill className="w-5 h-5" />
                    </span>
                  </div>

                  <p className="text-xl sm:text-2xl font-medium text-[#0D223A] leading-relaxed max-w-xl">
                    კლინიკები, ჩაწერები, დოზები - ისტორია არ იკარგება.
                  </p>

                  <p className="pt-4 border-t border-[#BCD2E8] text-xs font-medium text-[#3F5D7D]">
                    React - AI Studio - PNG
                  </p>
                </div>
              )}

              {/* Slide 4: Before / After Archive Comparison + Open Site */}
              {slide === 3 && (
                <div className="space-y-7 my-auto">
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D223A]">
                    მანამდე და შემდეგ
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-lg bg-[#DCE9F6]/55 border border-dashed border-[#88ADD1] space-y-3">
                      <div className="flex items-center gap-2 text-[#3F5D7D]">
                        <FileText className="w-5 h-5" aria-hidden="true" />
                        <FileText className="w-5 h-5 opacity-55 -ml-2" aria-hidden="true" />
                      </div>
                      <p className="text-lg font-medium text-[#0D223A] leading-snug">
                        მანამდე: გაფანტული PDF ფაილები.
                      </p>
                    </div>

                    <div className="p-5 rounded-lg light-table-surface border border-[#1259A3]/35 space-y-3">
                      <div className="flex items-center gap-2 text-[#1259A3]">
                        <TrendingUp className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <p className="text-lg font-semibold text-[#0D223A] leading-snug">
                        შემდეგ: ერთიანი დროის ხაზი.
                      </p>
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={onOpenSite}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[44px] text-base font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors cursor-pointer"
                    >
                      საიტის გახსნა
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Controls */}
              <div className="flex items-center justify-between gap-3 sm:gap-4 pt-4 border-t border-[#BCD2E8]">
                <button
                  type="button"
                  onClick={() => setSlide((s) => Math.max(0, s - 1))}
                  disabled={slide === 0}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] sm:min-h-[38px] text-sm font-medium rounded-md border border-[#BCD2E8] bg-[#FFFFFF] text-[#0D223A] hover:bg-[#DCE9F6]/60 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  წინა
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (slide < SLIDE_COUNT - 1) {
                      setSlide((s) => s + 1);
                    } else {
                      onOpenSite();
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] sm:min-h-[38px] text-sm font-medium rounded-md bg-[#0D223A] text-[#FFFFFF] hover:bg-[#163558] cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  {slide < SLIDE_COUNT - 1 ? 'შემდეგი' : 'საიტის გახსნა'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Soft Mounted Portrait Frame (bottom on mobile, left on desktop so natural right-facing poses point into slide content) */}
            <div className="order-2 lg:order-1 lg:col-span-5 bg-[#DCE9F6]/55 border-t lg:border-t-0 lg:border-r border-[#BCD2E8] p-6 sm:p-8 flex items-center justify-center">
              <div className="w-full h-full max-h-[450px] rounded-lg bg-[#F5F9FC] border border-[#BCD2E8] flex items-end justify-center px-5 pt-5 pb-0 overflow-hidden">
                <CharacterPose
                  pose={activePose}
                  className="h-[260px] sm:h-[320px] lg:h-[380px] w-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
