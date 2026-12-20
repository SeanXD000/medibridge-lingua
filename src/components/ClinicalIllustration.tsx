import { useState, type JSX } from 'react';
import { Activity, ClipboardCheck, Droplet, Eye, HeartPulse, Pill, Thermometer } from 'lucide-react';
import { ILLUSTRATION_ASSETS } from '../data/clinicalData';
import type { IllustrationKey } from '../types/clinical';
import {
  BloodPressureScene,
  DiabetesCareScene,
  EyeCareScene,
  FeverPedsScene,
  MedicationGuideScene,
  SurgeryPrepScene,
  WoundCareScene,
} from './CareIllustrations';

/**
 * Step-specific images dropped into src/assets/illustrations/steps/<sceneId>.(png|webp|jpg).
 * Built at compile time, so only scenes that actually have a file are listed (no 404 requests).
 */
const STEP_IMAGE_FILES = import.meta.glob<string>(
  '../assets/illustrations/steps/*.{png,webp,jpg,jpeg}',
  { eager: true, import: 'default', query: '?url' },
);
const STEP_IMAGES: ReadonlyMap<string, string> = new Map(
  Object.entries(STEP_IMAGE_FILES).map(([path, url]) => [
    path.replace(/^.*\//, '').replace(/\.[a-z]+$/i, ''),
    url,
  ]),
);

const SVG_SCENES: Partial<
  Record<IllustrationKey, (props: { title: string }) => JSX.Element>
> = {
  eye_care: EyeCareScene,
  wound_care: WoundCareScene,
  medication_guide: MedicationGuideScene,
  diabetes_care: DiabetesCareScene,
  blood_pressure: BloodPressureScene,
  surgery_prep: SurgeryPrepScene,
  fever_peds: FeverPedsScene,
};

interface ClinicalIllustrationProps {
  illustrationKey: IllustrationKey;
  /** Step-specific scene; used when its image file exists, otherwise falls back to illustrationKey */
  sceneId?: string;
  alt: string;
  className?: string;
}

const FALLBACK_LABELS: Record<
  IllustrationKey,
  { label: string; Icon: typeof Eye }
> = {
  eye_care: { label: '眼科術後與點藥照護圖示', Icon: Eye },
  wound_care: { label: '傷口清潔與敷料照護圖示', Icon: HeartPulse },
  medication_guide: { label: '慢性病安全用藥指導圖示', Icon: Pill },
  diabetes_care: { label: '血糖監測與低血糖急救圖示', Icon: Droplet },
  blood_pressure: { label: '居家血壓量測圖示', Icon: Activity },
  surgery_prep: { label: '手術前禁食與準備圖示', Icon: ClipboardCheck },
  fever_peds: { label: '體溫監測與補水照護圖示', Icon: Thermometer },
};

export function ClinicalIllustration({
  illustrationKey,
  sceneId,
  alt,
  className = '',
}: ClinicalIllustrationProps) {
  const [hasError, setHasError] = useState(false);
  const [sceneImageFailed, setSceneImageFailed] = useState(false);
  const sceneImage = sceneId ? STEP_IMAGES.get(sceneId) : undefined;
  const src = ILLUSTRATION_ASSETS[illustrationKey];
  const fallback = FALLBACK_LABELS[illustrationKey] || FALLBACK_LABELS.eye_care;
  const FallbackIcon = fallback.Icon;
  const Scene = SVG_SCENES[illustrationKey];

  if (sceneImage && !sceneImageFailed) {
    return (
      <div
        className={`overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F0FDFA] ${className}`}
      >
        <img
          src={sceneImage}
          alt={alt}
          loading="lazy"
          onError={() => setSceneImageFailed(true)}
          className="aspect-[4/3] w-full object-cover"
        />
      </div>
    );
  }

  if (Scene) {
    return (
      <div
        className={`aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E2E8F0] ${className}`}
      >
        <Scene title={alt} />
      </div>
    );
  }

  if (hasError || !src) {
    return (
      <div
        className={`flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F0FDFA] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
          <FallbackIcon className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-[#0F766E]">{fallback.label}</p>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="aspect-[4/3] w-full object-cover"
      />
    </div>
  );
}
