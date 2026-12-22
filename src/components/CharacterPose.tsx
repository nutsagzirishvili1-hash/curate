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

// Measured bounding boxes from the 1344 x 756 character sheet.
// All 3 poses share the exact same top (y=44) and height (h=682) so
// head scale and foot baseline (sheet y=714) stay locked when switching poses.
// Natural sheet facing: thinking -> right, presenting -> gestures right, victory -> forward.
const SHEET_W = 1344;
const SHEET_H = 756;

const POSE_CROPS: Record<CharacterPoseName, CropSpec> = {
  thinking: {
    x: 168,
    y: 44,
    w: 262,
    h: 682,
    alt: 'CuraNote პერსონაჟი - ფიქრის პოზა',
  },
  presenting: {
    x: 536,
    y: 44,
    w: 344,
    h: 682,
    alt: 'CuraNote პერსონაჟი - პრეზენტაციის პოზა',
  },
  victory: {
    x: 896,
    y: 44,
    w: 311,
    h: 682,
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
        className={`flex items-center justify-center rounded-xl bg-[#F4F7FA] text-[#1259A3] font-editorial font-semibold text-sm shrink-0 ${className}`}
        style={{ aspectRatio: `${crop.w} / ${crop.h}` }}
      >
        CuraNote
      </div>
    );
  }

  return (
    <div
      data-pose={pose}
      className={`relative overflow-hidden select-none shrink-0 ${className}`}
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
