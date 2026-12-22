import { Volume2, VolumeX } from 'lucide-react';

interface AudioToggleButtonProps {
  muted: boolean;
  onToggle: () => void;
}

export function AudioToggleButton({ muted, onToggle }: AudioToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'ხმის ჩართვა' : 'ხმის გამორთვა'}
      title={muted ? 'ხმის ჩართვა' : 'ხმის გამორთვა'}
      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-0 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#3F5D7D] hover:text-[#0D223A] bg-[#DCE9F6]/70 hover:bg-[#DCE9F6] border border-[#BCD2E8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      {muted ? (
        <VolumeX className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Volume2 className="w-4 h-4 text-[#1259A3]" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{muted ? 'უხმო' : 'ხმა'}</span>
    </button>
  );
}
