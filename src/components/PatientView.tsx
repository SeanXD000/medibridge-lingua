import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BellRing,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  Droplets,
  ExternalLink,
  Flame,
  FlaskConical,
  HeartPulse,
  Loader2,
  MessageSquareHeart,
  PhoneCall,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Square,
  Stethoscope,
  Thermometer,
  Utensils,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { COMMUNICATION_CARDS, LANGUAGE_OPTIONS } from '../data/clinicalData';
import {
  getCardCategoryLocaleKey,
  PATIENT_UI_LOCALE,
} from '../data/patientLocale';
import { clinicalAudioService } from '../services/audioService';
import {
  buildFollowUpGoogleCalendarUrl,
  buildGoogleCalendarUrl,
  downloadFollowUpIcs,
  downloadMedicationIcs,
  SLOT_SCHEDULE_CONFIG,
} from '../services/medicationReminder';
import type {
  CareSetting,
  CommunicationCard,
  FollowUpAppointment,
  MealTiming,
  MedicationFormType,
  MedicationFrequencySlot,
  PatientPackage,
  PrescribedMedication,
  TalkCardIconKey,
  TargetLanguage,
  TeachBackResult,
} from '../types/clinical';
import { ClinicalIllustration } from './ClinicalIllustration';

function OintmentTubeIcon({ className = 'h-7 w-7 text-[#0F766E]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 3l3 3" />
      <path d="M14.5 6.5l3 3" />
      <path d="M5 13l7.5-7.5 6 6L11 19l-6-1 0-5z" />
      <path d="M3 21l2-2" />
    </svg>
  );
}

function renderPatientMedFormIcon(formType: MedicationFormType) {
  switch (formType) {
    case 'drops':
      return <Droplets className="h-7 w-7 text-[#0F766E]" aria-hidden="true" />;
    case 'syrup':
      return <FlaskConical className="h-7 w-7 text-[#0F766E]" aria-hidden="true" />;
    case 'ointment':
      return <OintmentTubeIcon className="h-7 w-7 text-[#0F766E]" />;
    case 'tablet':
    default:
      return <Pill className="h-7 w-7 text-[#0F766E]" aria-hidden="true" />;
  }
}

function renderMealTimingBadgeIcon(mealTiming: MealTiming) {
  if (mealTiming === 'after_meal') {
    return <Utensils className="h-4.5 w-4.5 shrink-0 text-[#0F766E]" aria-hidden="true" />;
  }
  return <Clock className="h-4.5 w-4.5 shrink-0 text-[#B45309]" aria-hidden="true" />;
}

function renderTalkCardIcon(iconKey: TalkCardIconKey, isUrgent: boolean) {
  const colorClass = isUrgent ? 'text-[#DC2626]' : 'text-[#0F766E]';
  switch (iconKey) {
    case 'iv_drip':
      return <Droplets className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'wound_pain':
      return <HeartPulse className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'restroom':
      return <Activity className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'dizzy':
      return <Thermometer className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'meal_time':
      return <Utensils className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'family':
      return <PhoneCall className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'surgery_info':
      return <Stethoscope className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'fever_alert':
      return <Flame className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    case 'ambulance':
      return <Siren className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
    default:
      return <MessageSquareHeart className={`h-7 w-7 shrink-0 ${colorClass}`} aria-hidden="true" />;
  }
}

function normalizeTargetLanguage(raw?: string): TargetLanguage {
  const val = String(raw || '').toLowerCase().trim();
  if (val === 'vi' || val.startsWith('vi-') || val.includes('viet')) return 'vi';
  if (val === 'id' || val.startsWith('id-') || val.includes('indo')) return 'id';
  if (val === 'th' || val.startsWith('th-') || val.includes('thai')) return 'th';
  if (val === 'en' || val.startsWith('en-') || val.includes('eng')) return 'en';
  return 'vi';
}

interface PatientViewProps {
  pkg: PatientPackage;
  onUpdateTeachBack: (packageId: string, result: TeachBackResult) => void;
}

type FontScale = 'base' | 'large' | 'xlarge';

const FONT_SCALE_CLASSES: Record<
  FontScale,
  {
    body: string;
    title: string;
    heroTitle: string;
    option: string;
    zhSub: string;
    cardPrimary: string;
    cardSecondary: string;
    cardButton: string;
    modalNative: string;
    modalZh: string;
  }
> = {
  base: {
    body: 'text-[17px] leading-[1.65]',
    title: 'text-xl sm:text-2xl',
    heroTitle: 'text-2xl sm:text-3xl',
    option: 'text-base',
    zhSub: 'text-sm',
    cardPrimary: 'text-lg sm:text-xl leading-snug',
    cardSecondary: 'text-sm sm:text-base',
    cardButton: 'text-xs',
    modalNative: 'text-lg sm:text-xl leading-snug',
    modalZh: 'text-3xl sm:text-4xl leading-snug',
  },
  large: {
    body: 'text-[20px] leading-[1.7]',
    title: 'text-2xl sm:text-[26px]',
    heroTitle: 'text-[26px] sm:text-[32px]',
    option: 'text-lg',
    zhSub: 'text-base',
    cardPrimary: 'text-xl sm:text-2xl leading-snug',
    cardSecondary: 'text-base sm:text-lg',
    cardButton: 'text-sm',
    modalNative: 'text-xl sm:text-2xl leading-snug',
    modalZh: 'text-4xl sm:text-5xl leading-tight',
  },
  xlarge: {
    body: 'text-[23px] leading-[1.7]',
    title: 'text-[26px] sm:text-[30px]',
    heroTitle: 'text-[30px] sm:text-[36px]',
    option: 'text-xl',
    zhSub: 'text-lg',
    cardPrimary: 'text-2xl sm:text-[28px] leading-snug',
    cardSecondary: 'text-lg sm:text-xl',
    cardButton: 'text-base',
    modalNative: 'text-2xl sm:text-3xl leading-snug',
    modalZh: 'text-5xl sm:text-6xl leading-tight',
  },
};

const DAILY_CLOCK_SLOTS: MedicationFrequencySlot[] = [
  'morning',
  'noon',
  'evening',
  'bedtime',
];

export function PatientView({ pkg, onUpdateTeachBack }: PatientViewProps) {
  const [fontScale, setFontScale] = useState<FontScale>('large');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >(pkg.teachBackResult?.selectedAnswers || {});
  const [attempts, setAttempts] = useState<number>(
    pkg.teachBackResult?.attempts || 0,
  );
  const [spotlightCard, setSpotlightCard] = useState<CommunicationCard | null>(
    null,
  );
  const [expandedGcalMedId, setExpandedGcalMedId] = useState<string | null>(
    null,
  );
  const [demoAlarmMed, setDemoAlarmMed] = useState<PrescribedMedication | null>(
    null,
  );
  const [customFollowUpDate, setCustomFollowUpDate] = useState<string>(
    pkg.followUpAppointment?.date || '',
  );
  const [customFollowUpTime, setCustomFollowUpTime] = useState<string>(
    pkg.followUpAppointment?.time || '09:00',
  );

  const careSetting: CareSetting =
    pkg.careSetting === 'inpatient' ? 'inpatient' : 'home';
  const normalizedLang = normalizeTargetLanguage(pkg.targetLanguage);
  const [cardLang, setCardLang] = useState<TargetLanguage>(normalizedLang);
  const medications: PrescribedMedication[] = pkg.medications || [];

  useEffect(() => {
    setSelectedAnswers(pkg.teachBackResult?.selectedAnswers || {});
    setAttempts(pkg.teachBackResult?.attempts || 0);
    setCustomFollowUpDate(pkg.followUpAppointment?.date || '');
    setCustomFollowUpTime(pkg.followUpAppointment?.time || '09:00');
  }, [pkg.id, pkg.teachBackResult, pkg.followUpAppointment]);

  useEffect(() => {
    setCardLang(normalizedLang);
  }, [pkg.id, normalizedLang]);

  useEffect(() => {
    const unsubscribe = clinicalAudioService.subscribe((playing, loading) => {
      setPlayingId(playing);
      setLoadingAudioId(loading);
    });
    return () => {
      unsubscribe();
      clinicalAudioService.stop();
    };
  }, []);

  const langMeta =
    LANGUAGE_OPTIONS.find((l) => l.code === normalizedLang) ||
    LANGUAGE_OPTIONS[0];
  const t = PATIENT_UI_LOCALE[normalizedLang];
  const cardLangMeta =
    LANGUAGE_OPTIONS.find((l) => l.code === cardLang) || LANGUAGE_OPTIONS[0];
  const cardT = PATIENT_UI_LOCALE[cardLang];
  const scaleStyles = FONT_SCALE_CLASSES[fontScale];

  const modeTalkCards = COMMUNICATION_CARDS.filter(
    (c) => c.careSetting === careSetting,
  );

  const warningSteps = pkg.careSteps.filter((s) =>
    Boolean(s.warningHighlightTranslated?.trim()),
  );

  const handlePlayStepAudio = async (
    stepNumber: number,
    titleTranslated: string,
    bodyTranslated: string,
    warningTranslated?: string,
  ) => {
    const id = `step-${stepNumber}`;
    const fullText = [
      t.stepSpokenPrefix(stepNumber),
      titleTranslated,
      bodyTranslated,
      warningTranslated,
    ]
      .filter(Boolean)
      .join('. ');
    await clinicalAudioService.togglePlay(
      id,
      fullText,
      langMeta.bcp47,
      langMeta.nativeName,
    );
  };

  const handleOpenTalkCard = (card: CommunicationCard) => {
    setSpotlightCard(card);
    clinicalAudioService.stop();
    void clinicalAudioService.togglePlay(
      `modal-zh-${card.id}`,
      card.zhSpeech || card.zh,
      'zh-TW',
      'Traditional Chinese (Taiwan Mandarin)',
    );
  };

  const handleTriggerDemoAlarm = (med: PrescribedMedication) => {
    setDemoAlarmMed(med);
    clinicalAudioService.stop();
    const spokenAlarm = t.demoAlarmSpokenSentence(
      med.nameTranslated,
      med.mealTimingLabelTranslated,
    );
    void clinicalAudioService.togglePlay(
      `demo-alarm-${med.id}`,
      spokenAlarm,
      langMeta.bcp47,
      langMeta.nativeName,
    );
  };

  const handleCloseSpotlight = () => {
    clinicalAudioService.stop();
    setSpotlightCard(null);
  };

  const handleCloseDemoAlarm = () => {
    clinicalAudioService.stop();
    setDemoAlarmMed(null);
  };

  const handleSelectQuizOption = (questionId: string, optionIndex: number) => {
    const nextAnswers = { ...selectedAnswers, [questionId]: optionIndex };
    const nextAttempts = attempts + 1;
    setSelectedAnswers(nextAnswers);
    setAttempts(nextAttempts);

    const allPassed =
      pkg.teachBackQuiz.length > 0 &&
      pkg.teachBackQuiz.every((q) => nextAnswers[q.id] === q.correctIndex);

    onUpdateTeachBack(pkg.id, {
      attempts: nextAttempts,
      passed: allPassed,
      selectedAnswers: nextAnswers,
      completedAt: allPassed ? new Date().toISOString() : undefined,
    });
  };

  const allQuizPassed =
    pkg.teachBackQuiz.length > 0 &&
    pkg.teachBackQuiz.every((q) => selectedAnswers[q.id] === q.correctIndex);

  const activeFollowUp: FollowUpAppointment | undefined = customFollowUpDate.trim()
    ? {
        date: customFollowUpDate.trim(),
        time: customFollowUpTime || '09:00',
        departmentNameZh:
          pkg.followUpAppointment?.departmentNameZh || pkg.departmentNameZh,
        noteZh: pkg.followUpAppointment?.noteZh,
        noteTranslated: pkg.followUpAppointment?.noteTranslated,
      }
    : undefined;

  const navLinks =
    careSetting === 'inpatient'
      ? [
          { href: '#patient-cards', label: t.navCards, show: true },
          { href: '#patient-meds', label: t.navMeds, show: true },
          { href: '#patient-steps', label: t.navSteps, show: true },
          { href: '#patient-quiz', label: t.navQuiz, show: true },
        ]
      : [
          {
            href: '#patient-meds',
            label: t.navMeds,
            show: true,
          },
          { href: '#patient-steps', label: t.navSteps, show: true },
          { href: '#patient-quiz', label: t.navQuiz, show: true },
          { href: '#patient-cards', label: t.navCards, show: true },
        ];

  const renderTalkCardsSection = () => (
    <section id="patient-cards" className="mt-8">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F766E]">
            <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
            <span>{cardT.cardsKicker}</span>
          </div>
          <h2 className="mt-1.5 text-xl font-bold text-[#0F172A]">
            {cardT.cardsTitle}
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            {careSetting === 'inpatient'
              ? cardT.cardsSubtitleInpatient
              : cardT.cardsSubtitleHome}
          </p>
        </div>

        {/* Direct Card Language Switcher */}
        <div
          role="group"
          aria-label="Communication card language"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F1F5F9] p-1"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setCardLang(opt.code)}
              className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                cardLang === opt.code
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {opt.nativeName}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {modeTalkCards.map((card) => {
          const nativeText =
            card.translations[cardLang] || card.translations.vi;
          const nativeAudioId = `${card.id}-${cardLang}-native`;
          const isPlayingNative = playingId === nativeAudioId;
          const isLoadingNative = loadingAudioId === nativeAudioId;
          const catKey = getCardCategoryLocaleKey(card.id);
          const localizedCategory = cardT.cardCategories[catKey];
          const isUrgent = card.urgency === 'urgent';

          return (
            <div
              key={card.id}
              role="button"
              tabIndex={0}
              onClick={() => handleOpenTalkCard(card)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenTalkCard(card);
                }
              }}
              className={`group flex min-h-[152px] cursor-pointer flex-col justify-between rounded-2xl border bg-white p-5 text-left transition-colors active:scale-[0.99] ${
                isUrgent
                  ? 'border-[#FCA5A5] hover:border-[#DC2626] hover:bg-[#FEF2F2]/40'
                  : 'border-[#E2E8F0] hover:border-[#0F766E] hover:bg-[#F0FDFA]/40'
              }`}
            >
              {/* Top Row: Category + Corner Native Audio Preview Button */}
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`text-xs font-semibold ${
                    isUrgent ? 'text-[#DC2626]' : 'text-[#64748B]'
                  }`}
                >
                  {localizedCategory} · {card.categoryZh}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void clinicalAudioService.togglePlay(
                      nativeAudioId,
                      nativeText,
                      cardLangMeta.bcp47,
                      cardLangMeta.nativeName,
                    );
                  }}
                  aria-label={`${cardT.cardListenNativeSmall} - ${nativeText}`}
                  className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isPlayingNative
                      ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#0F766E] hover:text-[#0F766E]'
                  }`}
                >
                  {isLoadingNative ? (
                    <Loader2
                      className="h-3.5 w-3.5 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                  ) : isPlayingNative ? (
                    <Square
                      className="h-3 w-3 shrink-0 fill-current"
                      aria-hidden="true"
                    />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isLoadingNative
                      ? cardT.loadingAudioBtn
                      : isPlayingNative
                        ? cardT.cardPlayingBtn
                        : cardT.cardListenNativeSmall}
                  </span>
                </button>
              </div>

              {/* Center Body: Large Intuitive Icon + Prominent Native Language + Small Chinese */}
              <div className="mt-3 flex items-start gap-3.5">
                <div
                  className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border ${
                    isUrgent
                      ? 'border-[#FECACA] bg-[#FEF2F2]'
                      : 'border-[#0F766E]/20 bg-[#F0FDFA]'
                  }`}
                >
                  {renderTalkCardIcon(card.iconKey, isUrgent)}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-bold text-[#0F172A] ${scaleStyles.cardPrimary}`}
                  >
                    {nativeText}
                  </p>
                  <p
                    className={`mt-1.5 font-medium text-[#475569] ${scaleStyles.cardSecondary}`}
                  >
                    {card.zh}
                  </p>
                </div>
              </div>

              {/* Footer Hint */}
              <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-xs font-semibold text-[#0F766E]">
                <span>{cardT.cardTapForNurseTag}</span>
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );

  const renderMedicationsSection = () => {
    const activeClockSlots = DAILY_CLOCK_SLOTS.filter((slot) =>
      medications.some((m) => m.scheduleSlots.includes(slot)),
    );

    return (
      <section
        id="patient-meds"
        className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F766E]">
              <Pill className="h-5 w-5" aria-hidden="true" />
              <span>{t.medsKicker}</span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-[#0F172A]">
              {careSetting === 'inpatient' ? t.inpatientMedsTitle : t.medsTitle}
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              {careSetting === 'inpatient'
                ? t.inpatientMedsSubtitle
                : t.medsSubtitle}
            </p>
          </div>

          {careSetting === 'home' &&
            (medications.length > 1 ||
              (medications.length > 0 && Boolean(activeFollowUp))) && (
              <button
                type="button"
                onClick={() =>
                  downloadMedicationIcs(
                    medications,
                    normalizedLang,
                    `${pkg.id}-all-reminders`,
                    activeFollowUp,
                  )
                }
                className="flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.medReminderAllBtn}</span>
              </button>
            )}
        </div>

        {/* Mode A: Inpatient Medication Safety Guard Banner (No self-administration or alarms) */}
        {careSetting === 'inpatient' && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3.5 rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 sm:p-5"
          >
            <ShieldAlert
              className="mt-0.5 h-6 w-6 shrink-0 text-[#DC2626]"
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-bold text-[#991B1B]">
                {t.inpatientMedSafetyTitle}
              </p>
              <p className={`mt-1 font-medium text-[#7F1D1D] ${scaleStyles.option}`}>
                {t.inpatientMedSafetyBody}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#B91C1C]">
                住院期間由護理師定時給藥，請勿自行服用藥物
              </p>
            </div>
          </div>
        )}

        {/* Mode B: Today's Medication Clock Summary Strip */}
        {careSetting === 'home' && activeClockSlots.length > 0 && (
          <div className="mt-6 rounded-2xl border border-[#0F766E]/25 bg-[#F0FDFA] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
              <Clock className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{t.homeClockTitle}</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {activeClockSlots.map((slot) => {
                const cfg = SLOT_SCHEDULE_CONFIG[slot];
                const slotMeds = medications.filter((m) =>
                  m.scheduleSlots.includes(slot),
                );
                return (
                  <div
                    key={slot}
                    className="rounded-xl border border-[#0F766E]/20 bg-white p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F766E]">
                        {t.medSlotLabels[slot]}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                        {cfg.timeStr}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1">
                      {slotMeds.map((sm) => (
                        <li
                          key={sm.id}
                          className="truncate text-xs font-medium text-[#334155]"
                        >
                          · {sm.nameTranslated}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Visual Medication Cards */}
        {medications.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-5">
            {medications.map((med) => {
              const medAudioId = `med-${med.id}`;
              const isPlayingMed = playingId === medAudioId;
              const isLoadingMed = loadingAudioId === medAudioId;
              const isGcalExpanded = expandedGcalMedId === med.id;
              const slots =
                med.scheduleSlots.length > 0
                  ? med.scheduleSlots
                  : (['morning'] as MedicationFrequencySlot[]);
              const primarySlot = slots[0];

              return (
                <article
                  key={med.id}
                  className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {/* Dosage Form Visual Icon */}
                    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-center sm:text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#0F766E]/25 bg-[#F0FDFA]">
                        {renderPatientMedFormIcon(med.formType)}
                      </div>
                      <span className="text-xs font-semibold text-[#0F766E]">
                        {t.medFormLabels[med.formType]}
                      </span>
                    </div>

                    {/* Medication Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3
                            className={`font-bold leading-snug text-[#0F172A] ${scaleStyles.title}`}
                          >
                            {med.nameTranslated}
                          </h3>
                          <p
                            className={`mt-1 font-medium text-[#475569] ${scaleStyles.zhSub}`}
                          >
                            {med.nameZh}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                          {t.medDurationLabel(med.durationDays)}
                        </span>
                      </div>

                      {/* Medication Color / Appearance Indicator */}
                      {(med.colorTranslated || med.colorZh) && (
                        <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A]">
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-[#94A3B8]"
                            style={{
                              backgroundColor: med.colorHex || '#E2E8F0',
                            }}
                            aria-hidden="true"
                          />
                          <span>
                            {t.medColorPrefix}:{' '}
                            {med.colorTranslated || med.colorZh}
                          </span>
                          {med.colorZh &&
                            med.colorTranslated &&
                            med.colorZh !== med.colorTranslated && (
                              <span className="font-normal text-[#64748B]">
                                · {med.colorZh}
                              </span>
                            )}
                        </div>
                      )}

                      {/* Meal Timing + Daily Schedule Slots */}
                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <div
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                            med.mealTiming === 'before_meal'
                              ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                              : 'border-[#0F766E]/30 bg-white text-[#0F766E]'
                          }`}
                        >
                          {renderMealTimingBadgeIcon(med.mealTiming)}
                          <span>{med.mealTimingLabelTranslated}</span>
                          <span className="text-xs opacity-80">
                            · {med.frequencyZh}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {slots.map((slot) => {
                            const cfg = SLOT_SCHEDULE_CONFIG[slot];
                            return (
                              <span
                                key={slot}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0F172A] tabular-nums"
                              >
                                <Clock
                                  className="h-3.5 w-3.5 text-[#0F766E]"
                                  aria-hidden="true"
                                />
                                {t.medSlotLabels[slot]} {cfg.timeStr}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {/* Plain-language usage instructions */}
                      <p
                        className={`mt-4 font-normal text-[#0F172A] ${scaleStyles.body}`}
                      >
                        {med.instructionTranslated}
                      </p>
                      <p className={`mt-1.5 text-[#475569] ${scaleStyles.zhSub}`}>
                        {med.instructionZh}
                      </p>

                      {/* Precaution Alert */}
                      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#F59E0B] bg-[#FFFBEB] p-3.5">
                        <AlertTriangle
                          className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                          aria-hidden="true"
                        />
                        <div>
                          <p
                            className={`font-semibold text-[#92400E] ${scaleStyles.body}`}
                          >
                            {med.precautionTranslated}
                          </p>
                          <p className={`mt-1.5 leading-relaxed text-[#B45309] ${scaleStyles.zhSub}`}>
                            {med.precautionZh}
                          </p>
                        </div>
                      </div>

                      {/* Voice Read-Aloud Button */}
                      <div className="mt-5">
                        <button
                          type="button"
                          onClick={() =>
                            clinicalAudioService.togglePlay(
                              medAudioId,
                              `${med.nameTranslated}. ${med.frequencyTranslated}. ${med.instructionTranslated}. ${med.precautionTranslated}`,
                              langMeta.bcp47,
                              langMeta.nativeName,
                            )
                          }
                          className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors sm:w-auto ${
                            isPlayingMed
                              ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                              : 'border-[#CBD5E1] bg-white text-[#0F766E] hover:bg-[#F0FDFA]'
                          }`}
                        >
                          {isLoadingMed ? (
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : isPlayingMed ? (
                            <Square
                              className="h-4 w-4 fill-current"
                              aria-hidden="true"
                            />
                          ) : (
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>
                            {isLoadingMed
                              ? t.loadingAudioBtn
                              : isPlayingMed
                                ? t.stopAudioBtn
                                : t.medPlayBtn}
                          </span>
                        </button>
                      </div>

                      {/* Home Mode Only: 3 Phone Alarm Action Buttons */}
                      {careSetting === 'home' && (
                        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            {/* 1. Google Calendar Reminder */}
                            {slots.length === 1 ? (
                              <a
                                href={buildGoogleCalendarUrl(
                                  med,
                                  primarySlot,
                                  normalizedLang,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-3.5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
                              >
                                <CalendarPlus
                                  className="h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{t.medGoogleCalBtn}</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                aria-expanded={isGcalExpanded}
                                onClick={() =>
                                  setExpandedGcalMedId(
                                    isGcalExpanded ? null : med.id,
                                  )
                                }
                                className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-3.5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
                              >
                                <CalendarPlus
                                  className="h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{t.medGoogleCalBtn}</span>
                              </button>
                            )}

                            {/* 2. Download Mobile Calendar (.ics) */}
                            <button
                              type="button"
                              onClick={() =>
                                downloadMedicationIcs(
                                  [med],
                                  normalizedLang,
                                  `${pkg.id}-${med.id}`,
                                )
                              }
                              className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0F766E] bg-[#F0FDFA] px-3.5 py-2.5 text-center text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1]"
                            >
                              <Download
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{t.medIcsShortBtn}</span>
                            </button>

                            {/* 3. Demo Medication Alarm Trigger */}
                            <button
                              type="button"
                              onClick={() => handleTriggerDemoAlarm(med)}
                              className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-3.5 py-2.5 text-center text-sm font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
                            >
                              <BellRing
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{t.medDemoAlarmBtn}</span>
                            </button>
                          </div>

                          {/* Multi-slot Google Calendar selector */}
                          {slots.length > 1 && isGcalExpanded && (
                            <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-3">
                              {slots.map((slot) => {
                                const cfg = SLOT_SCHEDULE_CONFIG[slot];
                                return (
                                  <a
                                    key={slot}
                                    href={buildGoogleCalendarUrl(
                                      med,
                                      slot,
                                      normalizedLang,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#F0FDFA]"
                                  >
                                    <ExternalLink
                                      className="h-3.5 w-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {t.medGoogleSlotPrefix} ·{' '}
                                      {t.medSlotLabels[slot]} ({cfg.timeStr})
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          )}

                          <p className="mt-2.5 text-xs text-[#64748B]">
                            {t.medIcsHint}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {/* Mode B: Follow-Up Clinic Visit Calendar Card (Allows viewing nurse-set date or setting one directly) */}
        {careSetting === 'home' && (
          <div className="mt-6 rounded-2xl border border-[#0F766E]/30 bg-[#F0FDFA] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0F766E]/25 bg-white text-[#0F766E]">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-[#0F172A]">
                  {t.followUpTitle}
                </h3>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {t.followUpSubtitle}
                </p>

                {pkg.followUpAppointment?.noteTranslated ||
                pkg.followUpAppointment?.noteZh ? (
                  <div className="mt-3 rounded-xl border border-[#0F766E]/20 bg-white px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-[#0F766E]">
                      {t.followUpNoteLabel}:{' '}
                    </span>
                    <span className="font-semibold text-[#0F172A]">
                      {pkg.followUpAppointment.noteTranslated ||
                        t.followUpDefaultNote(pkg.departmentNameZh)}
                    </span>
                    {pkg.followUpAppointment.noteZh && (
                      <span className="ml-1.5 text-[#64748B]">
                        · {pkg.followUpAppointment.noteZh}
                      </span>
                    )}
                  </div>
                ) : (
                  !customFollowUpDate && (
                    <p className="mt-2.5 text-xs font-medium text-[#0F766E]">
                      {t.followUpSetPlaceholder}
                    </p>
                  )
                )}

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="patient-followup-date"
                      className="mb-1 block text-xs font-semibold text-[#334155]"
                    >
                      {t.followUpDateLabel}
                    </label>
                    <input
                      id="patient-followup-date"
                      type="date"
                      value={customFollowUpDate}
                      onChange={(e) => setCustomFollowUpDate(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="patient-followup-time"
                      className="mb-1 block text-xs font-semibold text-[#334155]"
                    >
                      {t.followUpTimeLabel}
                    </label>
                    <input
                      id="patient-followup-time"
                      type="time"
                      value={customFollowUpTime}
                      onChange={(e) => setCustomFollowUpTime(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                </div>

                {activeFollowUp && (
                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <a
                      href={buildFollowUpGoogleCalendarUrl(
                        activeFollowUp,
                        normalizedLang,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
                    >
                      <CalendarPlus
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.followUpGoogleCalBtn}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        downloadFollowUpIcs(
                          activeFollowUp,
                          normalizedLang,
                          `${pkg.id}-followup-${activeFollowUp.date}`,
                        )
                      }
                      className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0F766E] bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1]"
                    >
                      <Download
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.followUpIcsBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mode A: Informational Follow-Up Display (No Calendar Alarms in Inpatient Mode) */}
        {careSetting === 'inpatient' && pkg.followUpAppointment?.date && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
            <CalendarDays
              className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-bold text-[#0F172A]">
                {t.followUpInpatientTitle}
              </p>
              <p className="mt-0.5 font-mono font-semibold text-[#0F766E] tabular-nums">
                {pkg.followUpAppointment.date} · {pkg.followUpAppointment.time}
              </p>
              {(pkg.followUpAppointment.noteTranslated ||
                pkg.followUpAppointment.noteZh) && (
                <p className="mt-1 text-xs text-[#475569]">
                  {pkg.followUpAppointment.noteTranslated ||
                    pkg.followUpAppointment.noteZh}
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    );
  };

  const renderStepsSection = () => (
    <section id="patient-steps" className="mt-10 space-y-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-bold text-[#0F172A]">
          {careSetting === 'inpatient'
            ? t.inpatientStepsSectionTitle
            : t.stepsSectionTitle}
        </h2>
        <span className="font-mono text-xs text-[#64748B] tabular-nums">
          {t.stepsCountLabel(pkg.careSteps.length)}
        </span>
      </div>

      {/* Mode B: Prominent Red-Framed Urgent Return Summary Banner */}
      {careSetting === 'home' && warningSteps.length > 0 && (
        <div
          role="region"
          aria-label={t.homeUrgentReturnBannerTitle}
          className="rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-6 w-6 shrink-0 text-[#DC2626]"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-base font-bold text-[#991B1B]">
                {t.homeUrgentReturnBannerTitle}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#B91C1C]">
                {t.homeUrgentReturnBannerSub}
              </p>
              <ul className="mt-3 space-y-2">
                {warningSteps.map((ws) => (
                  <li
                    key={ws.stepNumber}
                    className="rounded-xl border border-[#FECACA] bg-white px-3.5 py-2.5"
                  >
                    <p className={`font-semibold text-[#991B1B] ${scaleStyles.body}`}>
                      {ws.warningHighlightTranslated}
                    </p>
                    {ws.warningHighlightZh && (
                      <p className={`mt-1 leading-relaxed text-[#B91C1C] ${scaleStyles.zhSub}`}>
                        {ws.warningHighlightZh}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {pkg.careSteps.map((step) => {
        const audioId = `step-${step.stepNumber}`;
        const isPlaying = playingId === audioId;
        const isLoading = loadingAudioId === audioId;

        return (
          <article
            key={step.stepNumber}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-7"
          >
            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
              {/* 4:3 Clinical Illustration */}
              <div className="md:col-span-5">
                <ClinicalIllustration
                  illustrationKey={step.illustrationKey}
                  sceneId={step.sceneId}
                  alt={step.titleTranslated}
                />
              </div>

              {/* High-Contrast Bilingual Step Content */}
              <div className="flex flex-col justify-between md:col-span-7">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-bold text-[#0F766E] tabular-nums">
                      {t.stepPrefix} {String(step.stepNumber).padStart(2, '0')}
                    </span>
                  </div>

                  <h3
                    className={`mt-2 font-bold leading-snug text-[#0F172A] ${scaleStyles.title}`}
                  >
                    {step.titleTranslated}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#64748B]">
                    {step.titleZh}
                  </p>

                  <p
                    className={`mt-4 font-normal text-[#0F172A] ${scaleStyles.body}`}
                  >
                    {step.bodyTranslated}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                    {step.bodyZh}
                  </p>

                  {step.warningHighlightTranslated && (
                    <div
                      className={`mt-4 flex items-start gap-3 rounded-xl p-3.5 ${
                        careSetting === 'home'
                          ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                          : 'border border-[#F59E0B] bg-[#FFFBEB]'
                      }`}
                    >
                      <AlertTriangle
                        className={`mt-1 h-6 w-6 shrink-0 ${
                          careSetting === 'home'
                            ? 'text-[#DC2626]'
                            : 'text-[#B45309]'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <p
                          className={`font-semibold ${scaleStyles.body} ${
                            careSetting === 'home'
                              ? 'text-[#991B1B]'
                              : 'text-[#92400E]'
                          }`}
                        >
                          {step.warningHighlightTranslated}
                        </p>
                        {step.warningHighlightZh && (
                          <p
                            className={`mt-1.5 leading-relaxed ${scaleStyles.zhSub} ${
                              careSetting === 'home'
                                ? 'text-[#B91C1C]'
                                : 'text-[#B45309]'
                            }`}
                          >
                            {step.warningHighlightZh}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Per-Section Audio TTS Button (>= 48px touch target) */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayStepAudio(
                        step.stepNumber,
                        step.titleTranslated,
                        step.bodyTranslated,
                        step.warningHighlightTranslated,
                      )
                    }
                    className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-base font-semibold transition-colors active:scale-[0.99] ${
                      isPlaying
                        ? 'border-2 border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                        : 'bg-[#0F766E] text-white hover:bg-[#115E59]'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2
                          className="h-5 w-5 animate-spin"
                          aria-hidden="true"
                        />
                        {t.loadingAudioBtn}
                      </>
                    ) : isPlaying ? (
                      <>
                        <Square
                          className="h-4 w-4 fill-current"
                          aria-hidden="true"
                        />
                        {t.stopAudioBtn}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                        {t.playAudioBtn}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );

  const renderQuizSection = () => (
    <section
      id="patient-quiz"
      className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F766E]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span>{t.quizKicker}</span>
          </div>
          <h2 className="mt-1.5 text-xl font-bold text-[#0F172A]">
            {t.quizTitle}
          </h2>
          <p className="mt-1 text-sm text-[#475569]">{t.quizSubtitle}</p>
        </div>
        {allQuizPassed && (
          <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-3.5 py-2 text-sm font-semibold text-[#15803D]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            {t.quizAllPassedBadge}
          </div>
        )}
      </div>

      <div className="mt-6 space-y-8">
        {pkg.teachBackQuiz.map((q, qIdx) => {
          const chosenIdx = selectedAnswers[q.id];
          const hasAnswered = typeof chosenIdx === 'number';
          const isCorrect = hasAnswered && chosenIdx === q.correctIndex;
          const isWrong = hasAnswered && chosenIdx !== q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-sm font-bold text-[#0F766E] tabular-nums">
                  Q{qIdx + 1}
                </span>
                <h3 className={`font-bold text-[#0F172A] ${scaleStyles.body}`}>
                  {q.questionTranslated}
                </h3>
              </div>
              <p className="mt-1 pl-7 text-sm text-[#475569]">{q.questionZh}</p>

              <div className="mt-4 space-y-3">
                {q.optionsTranslated.map((optText, optIdx) => {
                  const isThisChosen = chosenIdx === optIdx;
                  const isThisWrong = isThisChosen && optIdx !== q.correctIndex;
                  const isThisRight = isThisChosen && optIdx === q.correctIndex;

                  let cardStyle =
                    'border border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F766E]';
                  if (isThisWrong) {
                    cardStyle =
                      'border-2 border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                  } else if (isThisRight) {
                    cardStyle =
                      'border-2 border-[#15803D] bg-[#F0FDF4] text-[#14532D]';
                  }

                  return (
                    <button
                      key={`${q.id}-opt-${optIdx}`}
                      type="button"
                      onClick={() => handleSelectQuizOption(q.id, optIdx)}
                      className={`flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors ${cardStyle}`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className={`font-semibold ${scaleStyles.option}`}>
                          {String.fromCharCode(65 + optIdx)}. {optText}
                        </div>
                        {q.optionsZh[optIdx] && (
                          <div className="mt-0.5 text-xs opacity-80">
                            {q.optionsZh[optIdx]}
                          </div>
                        )}
                      </div>
                      {isThisWrong && (
                        <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#DC2626]">
                          <XCircle className="h-5 w-5" aria-hidden="true" />
                          <span>{t.quizWrongTag}</span>
                        </div>
                      )}
                      {isThisRight && (
                        <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#15803D]">
                          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                          <span>{t.quizRightTag}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {isWrong && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border-2 border-[#DC2626] bg-white p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-[#DC2626]">
                    <XCircle className="h-5 w-5" aria-hidden="true" />
                    <span>{t.quizWrongHeader}</span>
                  </div>
                  <p
                    className={`mt-2 font-medium text-[#0F172A] ${scaleStyles.body}`}
                  >
                    {q.explanationTranslated}
                  </p>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    {q.explanationZh}
                  </p>
                </div>
              )}

              {isCorrect && (
                <div className="mt-4 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span>{t.quizRightHeader}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#14532D]">
                    {q.explanationTranslated}
                  </p>
                  <p className="mt-1 text-xs text-[#166534]">
                    {q.explanationZh}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6">
      {/* Compact Accessibility Strip (< 15% mobile viewport height) */}
      <div className="no-print sticky top-[57px] z-20 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-white/95 px-3.5 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-2.5 overflow-x-auto text-xs sm:text-sm">
          <span className="shrink-0 font-semibold text-[#0F766E]">
            {langMeta.nativeName}
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <nav aria-label="Patient sections" className="flex items-center gap-3">
            {navLinks
              .filter((item) => item.show)
              .map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap font-medium text-[#334155] hover:text-[#0F766E]"
                >
                  {item.label}
                </a>
              ))}
          </nav>
        </div>

        {/* Font Size Toggle */}
        <div
          role="group"
          aria-label="Font size"
          className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1"
        >
          {(
            [
              { key: 'base', label: 'A' },
              { key: 'large', label: 'A+' },
              { key: 'xlarge', label: 'A++' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFontScale(item.key)}
              className={`min-h-[34px] min-w-[38px] cursor-pointer rounded-md px-2 text-xs font-bold transition-colors ${
                fontScale === item.key
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Package Hero Header */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B]">
          <span className="font-mono text-[#0F766E] tabular-nums">
            {pkg.id}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#0F172A]">
            {careSetting === 'inpatient'
              ? t.careSettingInpatientLabel
              : t.careSettingHomeLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>{pkg.departmentNameZh}</span>
          <span aria-hidden="true">·</span>
          <span>
            {langMeta.nativeName} ({langMeta.nameZh})
          </span>
        </div>

        <h1
          className={`mt-3 font-bold leading-snug text-[#0F172A] ${scaleStyles.heroTitle}`}
        >
          {pkg.packageTitleTranslated}
        </h1>
        <p className={`mt-1.5 font-medium text-[#475569] ${scaleStyles.zhSub}`}>
          {pkg.packageTitleZh}
        </p>

        <div className="mt-5 rounded-xl border border-[#0F766E]/25 bg-[#F0FDFA] p-4 sm:p-5">
          <p className={`font-medium text-[#0F172A] ${scaleStyles.body}`}>
            {pkg.summaryTranslated}
          </p>
          <p className={`mt-2 text-[#475569] ${scaleStyles.zhSub}`}>
            {pkg.summaryZh}
          </p>
          {pkg.customNotesZh && (
            <div className="mt-3 border-t border-[#0F766E]/20 pt-3">
              <p className="text-xs font-semibold text-[#0F766E]">
                {t.nurseNoteLabel} · 護理師特別叮嚀
              </p>
              {pkg.customNotesTranslated && (
                <p
                  className={`mt-1 font-semibold text-[#0F172A] ${scaleStyles.body}`}
                >
                  {pkg.customNotesTranslated}
                </p>
              )}
              <p className={`mt-1 text-[#0F766E] ${scaleStyles.zhSub}`}>
                {pkg.customNotesZh}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Dual-Mode Section Ordering */}
      {careSetting === 'inpatient' ? (
        <>
          {renderTalkCardsSection()}
          {renderMedicationsSection()}
          {renderStepsSection()}
          {renderQuizSection()}
        </>
      ) : (
        <>
          {renderMedicationsSection()}
          {renderStepsSection()}
          {renderQuizSection()}
          {renderTalkCardsSection()}
        </>
      )}

      {/* Fullscreen High-Contrast Chinese Display Card Modal (for Medical Staff) */}
      {spotlightCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={cardT.modalTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/85 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-xl rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0F766E]">
                  {cardT.modalTitle} · {spotlightCard.categoryZh}
                </p>
                <p className="mt-1 text-sm font-medium text-[#475569]">
                  {cardT.modalGuideText}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseSpotlight}
                aria-label={cardT.modalCloseLabel}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Giant High-Contrast Black Chinese centered for Nurse + Native language confirmation below */}
            <div
              className={`my-6 rounded-2xl border-2 p-6 text-center sm:p-8 ${
                spotlightCard.urgency === 'urgent'
                  ? 'border-[#DC2626] bg-[#FEF2F2]/50'
                  : 'border-[#0F766E] bg-[#F8FAFC]'
              }`}
            >
              <p className={`font-bold text-[#0F172A] ${scaleStyles.modalZh}`}>
                {spotlightCard.zh}
              </p>

              <hr className="my-5 border-[#CBD5E1]" />

              <p className="text-xs font-semibold text-[#64748B]">
                {cardT.modalNativeCheckLabel}
              </p>
              <p
                className={`mt-1.5 font-semibold text-[#0F766E] ${scaleStyles.modalNative}`}
              >
                {spotlightCard.translations[cardLang] ||
                  spotlightCard.translations.vi}
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  clinicalAudioService.togglePlay(
                    `modal-zh-${spotlightCard.id}`,
                    spotlightCard.zhSpeech || spotlightCard.zh,
                    'zh-TW',
                    'Traditional Chinese (Taiwan Mandarin)',
                  )
                }
                className="flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#0F766E] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#115E59]"
              >
                {loadingAudioId === `modal-zh-${spotlightCard.id}` ? (
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                ) : playingId === `modal-zh-${spotlightCard.id}` ? (
                  <Square
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  />
                ) : (
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                )}
                <span>
                  {playingId === `modal-zh-${spotlightCard.id}`
                    ? cardT.stopAudioBtn
                    : cardT.modalPlayZhBtn}
                </span>
              </button>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    clinicalAudioService.togglePlay(
                      `modal-native-${spotlightCard.id}-${cardLang}`,
                      spotlightCard.translations[cardLang] ||
                        spotlightCard.translations.vi,
                      cardLangMeta.bcp47,
                      cardLangMeta.nativeName,
                    )
                  }
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  {loadingAudioId ===
                  `modal-native-${spotlightCard.id}-${cardLang}` ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {playingId ===
                    `modal-native-${spotlightCard.id}-${cardLang}`
                      ? cardT.stopAudioBtn
                      : cardT.modalPlayNativeBtn}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseSpotlight}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 text-sm font-semibold text-[#334155] hover:bg-[#E2E8F0]"
                >
                  {cardT.modalConfirmCloseBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Medication Alarm Demo Modal (Mode B Home Recovery) */}
      {demoAlarmMed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.demoAlarmHeader}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/85 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-[#0F766E] bg-white p-6 text-center sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#0F766E]/25 bg-[#F0FDFA] text-[#0F766E]">
              <BellRing className="h-8 w-8 animate-bounce" aria-hidden="true" />
            </div>

            <p className="mt-4 font-mono text-xs font-bold tracking-wider text-[#0F766E]">
              {t.demoAlarmTimeNow}
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#0F172A]">
              {t.demoAlarmHeader}
            </h2>

            <div className="mt-5 rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-5 text-left">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#0F766E]/25 bg-[#F0FDFA]">
                  {renderPatientMedFormIcon(demoAlarmMed.formType)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold text-[#0F172A]">
                    {demoAlarmMed.nameTranslated}
                  </p>
                  <p className="text-xs font-medium text-[#64748B]">
                    {demoAlarmMed.nameZh}
                  </p>
                  {(demoAlarmMed.colorTranslated || demoAlarmMed.colorZh) && (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-[#94A3B8]"
                        style={{
                          backgroundColor: demoAlarmMed.colorHex || '#E2E8F0',
                        }}
                        aria-hidden="true"
                      />
                      <span>
                        {demoAlarmMed.colorTranslated || demoAlarmMed.colorZh}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#0F766E]/20 bg-white px-3 py-2 text-sm font-semibold text-[#0F766E]">
                {renderMealTimingBadgeIcon(demoAlarmMed.mealTiming)}
                <span>{demoAlarmMed.mealTimingLabelTranslated}</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                {demoAlarmMed.instructionTranslated}
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() =>
                  clinicalAudioService.togglePlay(
                    `demo-alarm-${demoAlarmMed.id}`,
                    t.demoAlarmSpokenSentence(
                      demoAlarmMed.nameTranslated,
                      demoAlarmMed.mealTimingLabelTranslated,
                    ),
                    langMeta.bcp47,
                    langMeta.nativeName,
                  )
                }
                className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-5 py-3 text-base font-semibold text-white hover:bg-[#115E59]"
              >
                {loadingAudioId === `demo-alarm-${demoAlarmMed.id}` ? (
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                ) : playingId === `demo-alarm-${demoAlarmMed.id}` ? (
                  <Square
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  />
                ) : (
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                )}
                <span>
                  {playingId === `demo-alarm-${demoAlarmMed.id}`
                    ? t.stopAudioBtn
                    : t.demoAlarmReplayBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCloseDemoAlarm}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-2xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                {t.demoAlarmConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
