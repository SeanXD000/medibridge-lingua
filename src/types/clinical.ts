export type DepartmentId =
  | 'ophthalmology'
  | 'surgery'
  | 'internal_med'
  | 'emergency_peds';

export type TargetLanguage = 'vi' | 'id' | 'th' | 'en';

export type IllustrationKey =
  | 'eye_care'
  | 'wound_care'
  | 'medication_guide'
  | 'diabetes_care'
  | 'blood_pressure'
  | 'surgery_prep'
  | 'fever_peds';

export interface LanguageOption {
  code: TargetLanguage;
  nameZh: string;
  nativeName: string;
  bcp47: string;
  shortLabel: string;
}

export interface DepartmentMeta {
  id: DepartmentId;
  nameZh: string;
  englishName: string;
  summaryZh: string;
  defaultIllustration: IllustrationKey;
}

/**
 * Firestore Collection: `templates`
 * Document schema prepared for seamless Firebase Firestore integration.
 */
export interface EducationTemplate {
  id: string;
  departmentId: DepartmentId;
  departmentNameZh: string;
  titleZh: string;
  subtitleZh: string;
  clinicalSourceText: string;
  illustrationKey: IllustrationKey;
  estimatedSteps: number;
  updatedAt: string;
}

export interface CareStep {
  stepNumber: number;
  illustrationKey: IllustrationKey;
  /** 步驟專屬插圖（見 src/data/stepIllustrations.ts）；沒有圖檔時改用 illustrationKey 的手繪插畫 */
  sceneId?: string;
  titleTranslated: string;
  titleZh: string;
  bodyTranslated: string;
  bodyZh: string;
  warningHighlightTranslated?: string;
  warningHighlightZh?: string;
}

export interface TeachBackQuestion {
  id: string;
  questionTranslated: string;
  questionZh: string;
  optionsTranslated: string[];
  optionsZh: string[];
  correctIndex: number;
  explanationTranslated: string;
  explanationZh: string;
}

export interface TeachBackResult {
  attempts: number;
  passed: boolean;
  selectedAnswers: Record<string, number>;
  updatedAt?: string;
  completedAt?: string;
}

export type CareSetting = 'inpatient' | 'home';

export type MedicationFormType = 'tablet' | 'drops' | 'syrup' | 'ointment';

export type MealTiming = 'after_meal' | 'before_meal' | 'fixed_schedule';

export type MedicationFrequencySlot = 'morning' | 'noon' | 'evening' | 'bedtime';

export interface MedicationTranslation {
  name: string;
  color?: string;
  frequencyLabel: string;
  mealTimingLabel: string;
  instruction: string;
  precaution: string;
}

export interface MedicationTemplate {
  id: string;
  departmentIds: DepartmentId[];
  nameZh: string;
  colorZh: string;
  colorHex: string;
  formType: MedicationFormType;
  mealTiming: MealTiming;
  frequencyZh: string;
  scheduleSlots: MedicationFrequencySlot[];
  defaultDays: number;
  instructionZh: string;
  precautionZh: string;
  translations: Record<TargetLanguage, MedicationTranslation>;
}

export interface CustomMedicationInput {
  id: string;
  nameZh: string;
  colorZh?: string;
  colorHex?: string;
  formType: MedicationFormType;
  mealTiming: MealTiming;
  frequencyZh: string;
  scheduleSlots: MedicationFrequencySlot[];
  durationDays: number;
  instructionZh: string;
  precautionZh: string;
}

export interface PrescribedMedication {
  id: string;
  nameZh: string;
  nameTranslated: string;
  colorZh?: string;
  colorTranslated?: string;
  colorHex?: string;
  formType: MedicationFormType;
  mealTiming: MealTiming;
  frequencyZh: string;
  frequencyTranslated: string;
  mealTimingLabelTranslated: string;
  scheduleSlots: MedicationFrequencySlot[];
  durationDays: number;
  instructionZh: string;
  instructionTranslated: string;
  precautionZh: string;
  precautionTranslated: string;
}

export interface FollowUpAppointment {
  date: string;
  time: string;
  departmentNameZh: string;
  noteZh?: string;
  noteTranslated?: string;
}

/**
 * Firestore Collection: `patient_packages`
 * Document schema prepared for seamless Firebase Firestore integration.
 */
export interface PatientPackage {
  id: string;
  createdAt: string;
  careSetting?: CareSetting;
  departmentId: DepartmentId;
  departmentNameZh: string;
  selectedTemplateIds: string[];
  customNotesZh: string;
  customNotesTranslated?: string;
  targetLanguage: TargetLanguage;
  packageTitleTranslated: string;
  packageTitleZh: string;
  summaryTranslated: string;
  summaryZh: string;
  careSteps: CareStep[];
  medications?: PrescribedMedication[];
  followUpAppointment?: FollowUpAppointment;
  teachBackQuiz: TeachBackQuestion[];
  teachBackResult: TeachBackResult;
  qrShareUrl: string;
}

export type TalkCardIconKey =
  | 'iv_drip'
  | 'wound_pain'
  | 'restroom'
  | 'dizzy'
  | 'meal_time'
  | 'family'
  | 'surgery_info'
  | 'fever_alert'
  | 'ambulance';

export interface CommunicationCard {
  id: string;
  careSetting: CareSetting;
  urgency: 'urgent' | 'routine';
  iconKey: TalkCardIconKey;
  categoryZh: string;
  zh: string;
  zhSpeech: string;
  translations: Record<TargetLanguage, string>;
}

/**
 * A common surgery or case under a department. Picking one pre-fills the
 * clinician workbench (education items, medications, care setting, follow-up).
 */
export interface CasePreset {
  id: string;
  departmentId: DepartmentId;
  nameZh: string;
  /** e.g. 術前、術後、門診、急診返家 */
  stageZh: string;
  descriptionZh: string;
  careSetting: CareSetting;
  templateIds: string[];
  medicationIds: string[];
  followUpDays?: number;
  followUpNoteZh?: string;
  defaultNotesZh?: string;
  /** Disease / procedure keywords used to match an imported patient record. */
  matchKeywords: string[];
  /** Keywords that tell this stage apart from a sibling preset (e.g. 術前 vs 術後). */
  stageKeywords?: string[];
}
