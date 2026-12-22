import { useState } from 'react';
import { CHARACTER_SHEET_SRC } from '../data/demoData';
import { CharacterPoseName } from '../types/curanote';

interface CropSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  alt: string;
}

// Measured bounding boxes from the 1344 x 756 character sheet
const SHEET_W = 1344;
const SHEET_H = 756;

const POSE_CROPS: Record<CharacterPoseName, CropSpec> = {
  thinking: {
    x: 165,
    y: 48,
    w: 270,
    h: 688,
    alt: 'CuraNote პერსონაჟი - ფიქრის პოზა',
  },
  presenting: {
    x: 526,
    y: 48,
    w: 358,
    h: 688,
    alt: 'CuraNote პერსონაჟი - პრეზენტაციის პოზა',
  },
  victory: {
    x: 892,
    y: 42,
    w: 320,
    h: 694,
    alt: 'CuraNote პერსონაჟი - გამარჯვების პოზა',
  },
};

interface CharacterPoseProps {
  pose: CharacterPoseName;
  className?: string;
}

export function CharacterPose({ pose, className = '' }: CharacterPoseProps) {
  const [imgError, setImgError] = useState(false);
  const crop = POSE_CROPS[pose];

  const imgWidthPct = (SHEET_W / crop.w) * 100;
  const imgHeightPct = (SHEET_H / crop.h) * 100;
  const leftPct = -(crop.x / crop.w) * 100;
  const topPct = -(crop.y / crop.h) * 100;

  if (imgError) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-[#F4F7FA] text-[#1259A3] font-editorial font-semibold text-sm ${className}`}
        style={{ aspectRatio: `${crop.w} / ${crop.h}` }}
      >
        CuraNote
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none transition-opacity duration-200 ${className}`}
      style={{ aspectRatio: `${crop.w} / ${crop.h}` }}
    >
      <img
        src={CHARACTER_SHEET_SRC}
        alt={crop.alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        draggable={false}
        className="absolute pointer-events-none max-w-none mix-blend-multiply"
        style={{
          width: `${imgWidthPct}%`,
          height: `${imgHeightPct}%`,
          left: `${leftPct}%`,
          top: `${topPct}%`,
          filter: 'brightness(1.035) contrast(1.02)',
        }}
      />
    </div>
  );
}
