import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Droplets,
  ExternalLink,
  FlaskConical,
  Home,
  Pill,
  Plus,
  Printer,
  QrCode,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CASE_PRESETS } from '../data/casePresets';
import type { ParsedPatientRecord } from '../services/patientRecordImport';
import { PatientRecordImport } from './PatientRecordImport';
import {
  DEPARTMENTS,
  LANGUAGE_OPTIONS,
  MEDICATION_COLOR_PRESETS,
  MEDICATION_TEMPLATES,
  QUICK_NURSE_NOTES,
} from '../data/clinicalData';
import type {
  CareSetting,
  CasePreset,
  CustomMedicationInput,
  DepartmentId,
  EducationTemplate,
  FollowUpAppointment,
  MealTiming,
  MedicationFormType,
  MedicationFrequencySlot,
  MedicationTemplate,
  PatientPackage,
  TargetLanguage,
} from '../types/clinical';
import type { ClinicianSection } from './TopNav';

interface ClinicianWorkbenchProps {
  section: ClinicianSection;
  templates: EducationTemplate[];
  packages: PatientPackage[];
  activePackage: PatientPackage | null;
  isGenerating: boolean;
  generationError: string | null;
  quotaRetry: { secondsLeft: number; attempt: number } | null;
  maxQuotaRetries: number;
  onCancelQuotaRetry: () => void;
  onGeneratePackage: (params: {
    careSetting: CareSetting;
    departmentId: DepartmentId;
    departmentNameZh: string;
    selectedTemplates: EducationTemplate[];
    selectedMedications: MedicationTemplate[];
    customMedications: CustomMedicationInput[];
    followUpAppointment?: FollowUpAppointment;
    customNotesZh: string;
    targetLanguage: TargetLanguage;
  }) => Promise<void>;
  onSelectActivePackage: (pkg: PatientPackage) => void;
  onOpenPatientView: (pkg: PatientPackage) => void;
  onDeletePackage: (id: string) => void;
  onSwitchSection: (section: ClinicianSection) => void;
}

const CUSTOM_SLOT_LABELS: Record<MedicationFrequencySlot, string> = {
  morning: '早 08:30',
  noon: '中 12:30',
  evening: '晚 18:30',
  bedtime: '睡前 21:30',
};

function buildCustomFrequencyText(
  slots: MedicationFrequencySlot[],
  mealTiming: MealTiming,
): string {
  const shortNames: Record<MedicationFrequencySlot, string> = {
    morning: '早',
    noon: '中',
    evening: '晚',
    bedtime: '睡前',
  };
  const times: Record<MedicationFrequencySlot, string> = {
    morning: '08:30',
    noon: '12:30',
    evening: '18:30',
    bedtime: '21:30',
  };
  const mealText =
    mealTiming === 'before_meal'
      ? '飯前'
      : mealTiming === 'after_meal'
        ? '飯後'
        : '定時';
  const slotNames = slots.map((s) => shortNames[s]).join('、');
  const timeList = slots.map((s) => times[s]).join(' / ');
  return `${slotNames}${mealText}（${timeList}）`;
}

function OintmentTubeIcon({ className = 'h-4 w-4 shrink-0 text-[#0F766E]' }: { className?: string }) {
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

function renderMedFormIcon(formType: MedicationFormType) {
  switch (formType) {
    case 'drops':
      return <Droplets className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />;
    case 'syrup':
      return <FlaskConical className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />;
    case 'ointment':
      return <OintmentTubeIcon className="h-4 w-4 shrink-0 text-[#0F766E]" />;
    case 'tablet':
    default:
      return <Pill className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />;
  }
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ClinicianWorkbench({
  section,
  templates,
  packages,
  activePackage,
  isGenerating,
  generationError,
  quotaRetry,
  maxQuotaRetries,
  onCancelQuotaRetry,
  onGeneratePackage,
  onSelectActivePackage,
  onOpenPatientView,
  onDeletePackage,
  onSwitchSection,
}: ClinicianWorkbenchProps) {
  const [careSetting, setCareSetting] = useState<CareSetting>('home');
  const [selectedDepartment, setSelectedDepartment] =
    useState<DepartmentId>('ophthalmology');
  const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>([
    'oph-cataract-postop',
    'oph-antibiotic-drops',
  ]);
  const [selectedMedicationIds, setSelectedMedicationIds] = useState<string[]>([
    'med-oph-antibiotic-drops',
    'med-painkiller-acetaminophen',
  ]);
  const [customMedications, setCustomMedications] = useState<
    CustomMedicationInput[]
  >([]);
  const [showCustomMedForm, setShowCustomMedForm] = useState<boolean>(false);
  const [customMedName, setCustomMedName] = useState<string>('');
  const [customMedColor, setCustomMedColor] = useState<string>('');
  const [customMedColorHex, setCustomMedColorHex] = useState<string>('');
  const [customMedFormType, setCustomMedFormType] =
    useState<MedicationFormType>('tablet');
  const [customMedMealTiming, setCustomMedMealTiming] =
    useState<MealTiming>('after_meal');
  const [customMedSlots, setCustomMedSlots] = useState<
    MedicationFrequencySlot[]
  >(['morning', 'noon', 'evening']);
  const [customMedFrequency, setCustomMedFrequency] = useState<string>(
    '早、中、晚飯後（08:30 / 12:30 / 18:30）',
  );
  const [customMedPrecaution, setCustomMedPrecaution] = useState<string>('');
  const [followUpDate, setFollowUpDate] = useState<string>('');
  const [followUpTime, setFollowUpTime] = useState<string>('09:00');
  const [followUpNoteZh, setFollowUpNoteZh] = useState<string>('');
  const [targetLanguage, setTargetLanguage] = useState<TargetLanguage>('vi');
  const [customNotesZh, setCustomNotesZh] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const departmentPresets = useMemo(
    () => CASE_PRESETS.filter((p) => p.departmentId === selectedDepartment),
    [selectedDepartment],
  );
  const activePreset = CASE_PRESETS.find((p) => p.id === activePresetId) ?? null;

  const filteredTemplates = useMemo(
    () => templates.filter((t) => t.departmentId === selectedDepartment),
    [templates, selectedDepartment],
  );

  const departmentMedications = useMemo(
    () =>
      MEDICATION_TEMPLATES.filter((m) =>
        m.departmentIds.includes(selectedDepartment),
      ),
    [selectedDepartment],
  );

  const activeDepartmentMeta = useMemo(
    () => DEPARTMENTS.find((d) => d.id === selectedDepartment) || DEPARTMENTS[0],
    [selectedDepartment],
  );

  const selectedTemplates = useMemo(
    () => templates.filter((t) => selectedTemplateIds.includes(t.id)),
    [templates, selectedTemplateIds],
  );

  const selectedMedications = useMemo(
    () =>
      MEDICATION_TEMPLATES.filter((m) => selectedMedicationIds.includes(m.id)),
    [selectedMedicationIds],
  );

  const totalCheckedMedCount =
    selectedMedications.length + customMedications.length;

  const canGenerate =
    (selectedTemplates.length > 0 ||
      totalCheckedMedCount > 0 ||
      customNotesZh.trim().length > 0) &&
    !isGenerating;

  const toggleTemplate = (id: string) => {
    setSelectedTemplateIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleMedication = (id: string) => {
    setSelectedMedicationIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleCustomSlot = (slot: MedicationFrequencySlot) => {
    setCustomMedSlots((prev) => {
      const next = prev.includes(slot)
        ? prev.filter((s) => s !== slot)
        : [...prev, slot];
      const ordered = (
        ['morning', 'noon', 'evening', 'bedtime'] as MedicationFrequencySlot[]
      ).filter((s) => next.includes(s));
      const safeSlots =
        ordered.length > 0 ? ordered : (['morning'] as MedicationFrequencySlot[]);
      setCustomMedFrequency(
        buildCustomFrequencyText(safeSlots, customMedMealTiming),
      );
      return safeSlots;
    });
  };

  const handleCustomMealTimingChange = (nextTiming: MealTiming) => {
    setCustomMedMealTiming(nextTiming);
    setCustomMedFrequency(buildCustomFrequencyText(customMedSlots, nextTiming));
  };

  const handleAddCustomMedication = () => {
    const cleanName = customMedName.trim();
    if (!cleanName) return;
    const cleanFreq =
      customMedFrequency.trim() ||
      buildCustomFrequencyText(customMedSlots, customMedMealTiming);
    const mealHint =
      customMedMealTiming === 'before_meal'
        ? '請於餐前 30 分鐘使用'
        : customMedMealTiming === 'after_meal'
          ? '請於飯後搭配溫開水使用'
          : '請依每日固定時段使用';

    const newItem: CustomMedicationInput = {
      id: `custom-med-${Date.now()}`,
      nameZh: cleanName,
      ...(customMedColor.trim() ? { colorZh: customMedColor.trim() } : {}),
      ...(customMedColorHex ? { colorHex: customMedColorHex } : {}),
      formType: customMedFormType,
      mealTiming: customMedMealTiming,
      frequencyZh: cleanFreq,
      scheduleSlots: customMedSlots,
      durationDays: 5,
      instructionZh: `${cleanFreq}，${mealHint}。`,
      precautionZh:
        customMedPrecaution.trim() || '請依護理師說明按時使用，有不適請通知醫護。',
    };
    setCustomMedications((prev) => [...prev, newItem]);
    setCustomMedName('');
    setCustomMedColor('');
    setCustomMedColorHex('');
    setCustomMedPrecaution('');
    setShowCustomMedForm(false);
  };

  const handleRemoveCustomMedication = (id: string) => {
    setCustomMedications((prev) => prev.filter((m) => m.id !== id));
  };

  /** Replaces the whole form selection in one go (used by case presets and record import). */
  const applyCaseSettings = (opts: {
    departmentId: DepartmentId;
    careSetting: CareSetting;
    templateIds: string[];
    medicationIds: string[];
    followUp?: { date: string; time?: string; noteZh?: string };
    notesZh: string;
    presetId: string | null;
  }) => {
    setSelectedDepartment(opts.departmentId);
    setCareSetting(opts.careSetting);
    setSelectedTemplateIds(opts.templateIds);
    setSelectedMedicationIds(opts.medicationIds);
    setCustomMedications([]);
    setShowCustomMedForm(false);
    setFollowUpDate(opts.followUp?.date ?? '');
    setFollowUpTime(opts.followUp?.time ?? '09:00');
    setFollowUpNoteZh(opts.followUp?.noteZh ?? '');
    setCustomNotesZh(opts.notesZh);
    setActivePresetId(opts.presetId);
  };

  const handleApplyPreset = (preset: CasePreset) => {
    applyCaseSettings({
      departmentId: preset.departmentId,
      careSetting: preset.careSetting,
      templateIds: preset.templateIds,
      medicationIds: preset.medicationIds,
      ...(preset.followUpDays
        ? {
            followUp: {
              date: addDaysIso(preset.followUpDays),
              ...(preset.followUpNoteZh ? { noteZh: preset.followUpNoteZh } : {}),
            },
          }
        : {}),
      notesZh: preset.defaultNotesZh ?? '',
      presetId: preset.id,
    });
  };

  const handleApplyImportedRecord = (record: ParsedPatientRecord) => {
    const preset = record.preset;
    const departmentId = preset?.departmentId ?? record.departmentId ?? selectedDepartment;
    const templateIds =
      preset?.templateIds ??
      templates
        .filter((t) => t.departmentId === departmentId)
        .slice(0, 1)
        .map((t) => t.id);
    // Medications listed in the record replace the preset's; allergies always win.
    const blocked = new Set(record.allergyBlocked.map((b) => b.medicationId));
    const medicationIds = (
      record.hasMedicationList ? record.medicationIds : (preset?.medicationIds ?? [])
    ).filter((id) => !blocked.has(id));
    const followUpNoteZh = record.followUpNoteZh ?? preset?.followUpNoteZh;
    const followUp = record.followUpDate
      ? {
          date: record.followUpDate,
          ...(record.followUpTime ? { time: record.followUpTime } : {}),
          ...(followUpNoteZh ? { noteZh: followUpNoteZh } : {}),
        }
      : preset?.followUpDays
        ? {
            date: addDaysIso(preset.followUpDays),
            ...(preset.followUpNoteZh ? { noteZh: preset.followUpNoteZh } : {}),
          }
        : undefined;
    const notesZh = [
      preset?.defaultNotesZh,
      record.notesZh,
      record.allergiesZh ? `藥物過敏：${record.allergiesZh}` : '',
    ]
      .filter(Boolean)
      .join('；');

    applyCaseSettings({
      departmentId,
      careSetting: record.careSetting ?? preset?.careSetting ?? careSetting,
      templateIds,
      medicationIds,
      ...(followUp ? { followUp } : {}),
      notesZh,
      presetId: preset?.id ?? null,
    });
    if (record.targetLanguage) setTargetLanguage(record.targetLanguage);
  };

  const handleDepartmentChange = (deptId: DepartmentId) => {
    setActivePresetId(null);
    setSelectedDepartment(deptId);
    const deptTemplates = templates.filter((t) => t.departmentId === deptId);
    if (deptTemplates.length > 0) {
      setSelectedTemplateIds([deptTemplates[0].id]);
    }
    const deptMeds = MEDICATION_TEMPLATES.filter((m) =>
      m.departmentIds.includes(deptId),
    );
    setSelectedMedicationIds(deptMeds.slice(0, 2).map((m) => m.id));
  };

  const handleAppendQuickNote = (note: string) => {
    setCustomNotesZh((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return note;
      if (trimmed.includes(note)) return prev;
      return `${trimmed}；${note}`;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return;
    const followUpAppointment: FollowUpAppointment | undefined = followUpDate.trim()
      ? {
          date: followUpDate.trim(),
          time: followUpTime || '09:00',
          departmentNameZh: activeDepartmentMeta.nameZh,
          ...(followUpNoteZh.trim()
            ? { noteZh: followUpNoteZh.trim() }
            : { noteZh: `${activeDepartmentMeta.nameZh}回診檢查` }),
        }
      : undefined;

    await onGeneratePackage({
      careSetting,
      departmentId: selectedDepartment,
      departmentNameZh: activeDepartmentMeta.nameZh,
      selectedTemplates,
      selectedMedications,
      customMedications,
      ...(followUpAppointment ? { followUpAppointment } : {}),
      customNotesZh: customNotesZh.trim(),
      targetLanguage,
    });
  };

  const currentShareUrl = activePackage
    ? `${window.location.origin}${window.location.pathname}?package=${encodeURIComponent(activePackage.id)}`
    : '';

  const handleCopyShareUrl = async () => {
    if (!currentShareUrl) return;
    try {
      await navigator.clipboard.writeText(currentShareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const activeLanguageMeta = LANGUAGE_OPTIONS.find(
    (l) => l.code === (activePackage?.targetLanguage || targetLanguage),
  );

  if (section === 'history') {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-4 flex gap-2 md:hidden">
          <button
            type="button"
            onClick={() => onSwitchSection('builder')}
            className="flex-1 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#475569]"
          >
            護理工作台
          </button>
          <button
            type="button"
            onClick={() => onSwitchSection('history')}
            className="flex-1 cursor-pointer rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-medium text-white"
          >
            衛教紀錄
          </button>
        </div>
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-[#0F766E]">
              Firestore 就緒紀錄庫 · patient_packages
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              已派發衛教包紀錄
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              護理師可隨時檢視過往產出的衛教包、重印 QR Code 或確認病患 Teach-Back 防錯測驗通過狀態。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchSection('builder')}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59]"
          >
            建立新衛教包
          </button>
        </div>

        {packages.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center">
            <QrCode
              className="mx-auto h-10 w-10 text-[#94A3B8]"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
              尚無已生成的衛教包紀錄
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">
              請前往護理工作台勾選科別處置並選擇語言，系統將會自動建立衛教包並保存於此清單。
            </p>
            <button
              type="button"
              onClick={() => onSwitchSection('builder')}
              className="mt-6 cursor-pointer rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59]"
            >
              前往建立衛教包
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                    <th className="px-4 py-3">衛教包編號</th>
                    <th className="px-4 py-3">科別與標題</th>
                    <th className="px-4 py-3">目標語言</th>
                    <th className="px-4 py-3">Teach-Back 狀態</th>
                    <th className="px-4 py-3">建立時間</th>
                    <th className="px-4 py-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {packages.map((pkg) => {
                    const lang = LANGUAGE_OPTIONS.find(
                      (l) => l.code === pkg.targetLanguage,
                    );
                    const formattedDate = new Date(
                      pkg.createdAt,
                    ).toLocaleString('zh-TW', {
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <tr
                        key={pkg.id}
                        className="transition-colors hover:bg-[#F8FAFC]"
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                          {pkg.id}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-[#0F172A]">
                            {pkg.packageTitleZh}
                          </div>
                          <div className="mt-0.5 text-xs text-[#64748B]">
                            {pkg.careSetting === 'inpatient'
                              ? '🏥 住院觀察中'
                              : '🏠 門診／出院返家'}{' '}
                            · {pkg.departmentNameZh} · {pkg.careSteps.length} 步驟
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-[#334155]">
                          {lang?.nameZh} · {lang?.nativeName}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {pkg.teachBackResult.passed ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                              <CheckCircle2
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              已通過測驗
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
                              <Clock className="h-4 w-4" aria-hidden="true" />
                              待病患確認
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectActivePackage(pkg);
                                onSwitchSection('builder');
                              }}
                              className="cursor-pointer rounded-md border border-[#CBD5E1] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
                            >
                              檢視 QR
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenPatientView(pkg)}
                              className="cursor-pointer rounded-md bg-[#0F766E] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#115E59]"
                            >
                              開啟病人端
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeletePackage(pkg.id)}
                              aria-label={`刪除衛教包 ${pkg.id}`}
                              className="cursor-pointer rounded-md p-1.5 text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="no-print mb-4 flex gap-2 md:hidden">
        <button
          type="button"
          onClick={() => onSwitchSection('builder')}
          className="flex-1 cursor-pointer rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-medium text-white"
        >
          護理工作台
        </button>
        <button
          type="button"
          onClick={() => onSwitchSection('history')}
          className="flex-1 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#475569]"
        >
          衛教紀錄 ({packages.length})
        </button>
      </div>
      {/* Compact Workspace Header */}
      <div className="no-print mb-8 border-b border-[#E2E8F0] pb-6">
        <p className="text-sm font-medium text-[#0F766E]">
          醫護工作台 · Gemini 醫療白話降維與多語轉譯
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          建立外籍病患專屬多語衛教包
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
          匯入病歷或點選常見手術／病例即可自動帶入設定，也可手動勾選科別處置項目並選擇病患母語。系統將自動改寫為淺顯易懂的照護步驟、配對雙語語音朗讀與 Teach-Back 防錯測驗，並產出可立即掃描的 QR Code。
        </p>
      </div>

      {/* 2-Column Split Workbench */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Clinical Package Builder */}
        <form
          onSubmit={handleSubmit}
          className="no-print space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7"
        >
          {/* Step 0: Optional patient record import (parsed locally in the browser) */}
          <PatientRecordImport onApply={handleApplyImportedRecord} />

          {/* Step 1: Target Language (first so presets below apply directly) */}
          <div>
            <h2 className="mb-3 text-base font-semibold text-[#0F172A]">
              01. 選擇病患母語
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {LANGUAGE_OPTIONS.map((lang) => {
                const isSelected = targetLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setTargetLanguage(lang.code)}
                    className={`cursor-pointer rounded-xl border px-3 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                        : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="text-sm font-semibold">{lang.nameZh}</div>
                    <div className="mt-0.5 text-xs text-[#475569]">
                      {lang.nativeName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-[#E2E8F0]" />

          {/* Care Setting Mode Switcher + Step 2: Department Filter */}
          <div className="space-y-5">
            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-4">
                <h2 className="text-base font-semibold text-[#0F172A]">
                  照護情境雙模式
                </h2>
                <span className="text-xs text-[#64748B]">
                  自動切換病人端排版與用藥安全防護
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setCareSetting('inpatient')}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    careSetting === 'inpatient'
                      ? 'border-[#0F766E] bg-[#F0FDFA]'
                      : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Building2
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      careSetting === 'inpatient'
                        ? 'text-[#0F766E]'
                        : 'text-[#64748B]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        careSetting === 'inpatient'
                          ? 'text-[#0F766E]'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      🏥 住院觀察中
                    </div>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      字卡置頂求助，用藥由護理師給藥並隱藏鬧鐘防重複服藥
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCareSetting('home')}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    careSetting === 'home'
                      ? 'border-[#0F766E] bg-[#F0FDFA]'
                      : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Home
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      careSetting === 'home'
                        ? 'text-[#0F766E]'
                        : 'text-[#64748B]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        careSetting === 'home'
                          ? 'text-[#0F766E]'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      🏠 門診／出院返家
                    </div>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      今日服藥時鐘優先，支援 Google 日曆與手機 .ics 鬧鐘提醒
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <h2 className="text-base font-semibold text-[#0F172A]">
                  02. 選擇臨床科別
                </h2>
                <span className="text-xs text-[#64748B]">
                  {activeDepartmentMeta.englishName}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F1F5F9] p-1.5 sm:grid-cols-4">
                {DEPARTMENTS.map((dept) => {
                  const isActive = dept.id === selectedDepartment;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => handleDepartmentChange(dept.id)}
                      className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {dept.nameZh}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#64748B]">
                {activeDepartmentMeta.summaryZh}
              </p>

              {/* Common surgeries / cases under the selected department */}
              {departmentPresets.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      常見手術／病例
                    </h3>
                    <span className="text-xs text-[#64748B]">
                      點選後自動帶入下方衛教、用藥、照護情境與回診日
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {departmentPresets.map((preset) => {
                      const isActive = preset.id === activePresetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleApplyPreset(preset)}
                          className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                            isActive
                              ? 'border-[#0F766E] bg-[#F0FDFA]'
                              : 'border-[#E2E8F0] bg-white hover:border-[#5EEAD4] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                isActive ? 'text-[#0F766E]' : 'text-[#0F172A]'
                              }`}
                            >
                              {preset.nameZh}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                preset.careSetting === 'inpatient'
                                  ? 'bg-[#FEF3C7] text-[#92400E]'
                                  : 'bg-[#E0F2FE] text-[#075985]'
                              }`}
                            >
                              {preset.stageZh}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#475569]">
                            {preset.descriptionZh}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {activePreset && (
                    <div
                      role="status"
                      className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0F766E] bg-[#F0FDFA] p-3.5"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <p className="text-xs leading-relaxed text-[#0F172A]">
                          <strong>
                            已套用「{activePreset.nameZh}（{activePreset.stageZh}）」
                          </strong>
                          ：{selectedTemplates.length} 項衛教、{totalCheckedMedCount} 項用藥
                          {followUpDate ? `、回診 ${followUpDate}` : ''}。
                          沒有需要補充的話，可以直接產生衛教包；也可以繼續調整下方設定。
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={!canGenerate}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {isGenerating ? '產生中…' : '直接產生衛教包'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <hr className="border-[#E2E8F0]" />

          {/* Step 3: Procedure Checkboxes */}
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-[#0F172A]">
                03. 勾選處置與衛教項目
              </h2>
              <span className="font-mono text-xs text-[#0F766E] tabular-nums">
                已選 {selectedTemplates.length} 項
              </span>
            </div>
            <div className="space-y-3">
              {filteredTemplates.map((tpl) => {
                const checked = selectedTemplateIds.includes(tpl.id);
                return (
                  <label
                    key={tpl.id}
                    className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                      checked
                        ? 'border-[#0F766E] bg-[#F0FDFA]'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTemplate(tpl.id)}
                      className="mt-1 h-4.5 w-4.5 shrink-0 accent-[#0F766E]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {tpl.titleZh}
                        </span>
                        <span className="text-xs text-[#64748B] tabular-nums">
                          {tpl.departmentNameZh} · {tpl.estimatedSteps} 步驟
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#0F766E]">
                        {tpl.subtitleZh}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                        {tpl.clinicalSourceText}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <hr className="border-[#E2E8F0]" />

          {/* Step 4: Medication Order Verification (Checklist + Manual Custom Addition) */}
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  04. 本次開立用藥衛教核對
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  核對醫囑用藥（非開立處方籤）· 支援勾選科別常見藥物與手動補充自訂藥品
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-[#0F766E] tabular-nums">
                已核對 {totalCheckedMedCount} 項用藥
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {departmentMedications.map((med) => {
                const checked = selectedMedicationIds.includes(med.id);
                return (
                  <label
                    key={med.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                      checked
                        ? 'border-[#0F766E] bg-[#F0FDFA]'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMedication(med.id)}
                      className="mt-1 h-4.5 w-4.5 shrink-0 accent-[#0F766E]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {renderMedFormIcon(med.formType)}
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {med.nameZh}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#334155]">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-[#CBD5E1]"
                          style={{ backgroundColor: med.colorHex }}
                          aria-hidden="true"
                        />
                        <span>外觀顏色：{med.colorZh}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
                        {med.mealTiming === 'fixed_schedule' ? (
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{med.frequencyZh}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                        {med.instructionZh}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Added custom medications list */}
            {customMedications.length > 0 && (
              <div className="mt-3 space-y-2">
                {customMedications.map((cmed) => (
                  <div
                    key={cmed.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#0F766E] bg-[#F0FDFA] px-3.5 py-2.5"
                  >
                    <div className="flex items-start gap-2">
                      {renderMedFormIcon(cmed.formType)}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {cmed.nameZh}
                          </p>
                          {cmed.colorZh && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#334155]">
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-[#CBD5E1]"
                                style={{
                                  backgroundColor: cmed.colorHex || '#E2E8F0',
                                }}
                                aria-hidden="true"
                              />
                              {cmed.colorZh}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-[#0F766E]">
                          {cmed.frequencyZh}
                        </p>
                        {cmed.precautionZh && (
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {cmed.precautionZh}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomMedication(cmed.id)}
                      aria-label={`移除自訂藥品 ${cmed.nameZh}`}
                      className="cursor-pointer rounded-md p-1.5 text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Toggle / Inline Manual Custom Medication Input */}
            {!showCustomMedForm ? (
              <button
                type="button"
                onClick={() => setShowCustomMedForm(true)}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#0F766E]/50 bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#F0FDFA]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                手動補充其他核對藥品（自訂藥名、顏色、藥膏／劑型與頻率）
              </button>
            ) : (
              <div className="mt-3 space-y-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    補充自訂核對藥品（將由 Gemini 同步翻譯為病患母語）
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCustomMedForm(false)}
                    className="cursor-pointer text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
                  >
                    取消
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <input
                    type="text"
                    value={customMedName}
                    onChange={(e) => setCustomMedName(e.target.value)}
                    placeholder="藥品名稱（如：消炎止痛藥、傷口藥膏）"
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none sm:col-span-2"
                  />
                  <select
                    value={customMedFormType}
                    onChange={(e) =>
                      setCustomMedFormType(e.target.value as MedicationFormType)
                    }
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                  >
                    <option value="tablet">口服藥錠 / 膠囊</option>
                    <option value="drops">眼藥水</option>
                    <option value="syrup">口服藥水</option>
                    <option value="ointment">外用藥膏</option>
                  </select>
                </div>

                {/* Color & Appearance Input + Quick Swatches */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {customMedColorHex && (
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-[#CBD5E1]"
                        style={{ backgroundColor: customMedColorHex }}
                        aria-hidden="true"
                      />
                    )}
                    <input
                      type="text"
                      value={customMedColor}
                      onChange={(e) => {
                        setCustomMedColor(e.target.value);
                        const matched = MEDICATION_COLOR_PRESETS.find((p) =>
                          e.target.value.includes(p.labelZh),
                        );
                        setCustomMedColorHex(matched ? matched.hex : '');
                      }}
                      placeholder="輸入藥品顏色外觀（如：白色圓錠、粉紅色膠囊、透明藥膏）"
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#64748B]">快速選色：</span>
                    {MEDICATION_COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.labelZh}
                        type="button"
                        onClick={() => {
                          setCustomMedColor(preset.labelZh);
                          setCustomMedColorHex(preset.hex);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                          customMedColor === preset.labelZh
                            ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                            : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0F766E]'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-[#CBD5E1]"
                          style={{ backgroundColor: preset.hex }}
                          aria-hidden="true"
                        />
                        {preset.labelZh}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { key: 'after_meal', label: '飯後使用' },
                      { key: 'before_meal', label: '飯前 30 分鐘' },
                      { key: 'fixed_schedule', label: '定時使用' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleCustomMealTimingChange(item.key)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        customMedMealTiming === item.key
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[#CBD5E1] bg-white text-[#475569]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    |
                  </span>
                  {(
                    Object.keys(CUSTOM_SLOT_LABELS) as MedicationFrequencySlot[]
                  ).map((slot) => {
                    const active = customMedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleCustomSlot(slot)}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                            : 'border-[#CBD5E1] bg-white text-[#64748B]'
                        }`}
                      >
                        {CUSTOM_SLOT_LABELS[slot]}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customMedFrequency}
                    onChange={(e) => setCustomMedFrequency(e.target.value)}
                    placeholder="用藥頻率（如：早中晚飯後 08:30 / 12:30 / 18:30）"
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customMedPrecaution}
                    onChange={(e) => setCustomMedPrecaution(e.target.value)}
                    placeholder="注意事項（選填，如：不可喝酒）"
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddCustomMedication}
                  disabled={!customMedName.trim()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  加入本次核對用藥清單
                </button>
              </div>
            )}

            {/* Follow-up Clinic Visit Date Setting (Synced to Patient Calendar Reminders) */}
            <div className="mt-5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                  <CalendarDays
                    className="h-4 w-4 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>回診日設定（選填 · 同步至病人端日曆提醒）</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '+3 天後', days: 3 },
                    { label: '+7 天後', days: 7 },
                    { label: '+14 天後', days: 14 },
                  ].map((preset) => {
                    const targetDate = addDaysIso(preset.days);
                    return (
                      <button
                        key={preset.days}
                        type="button"
                        onClick={() => setFollowUpDate(targetDate)}
                        className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          followUpDate === targetDate
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0F766E]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                  {followUpDate && (
                    <button
                      type="button"
                      onClick={() => {
                        setFollowUpDate('');
                        setFollowUpNoteZh('');
                      }}
                      className="cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium text-[#DC2626] hover:bg-[#FEE2E2]"
                    >
                      清除
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="followup-date"
                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                  >
                    回診日期
                  </label>
                  <input
                    id="followup-date"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="followup-time"
                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                  >
                    預約時段
                  </label>
                  <input
                    id="followup-time"
                    type="time"
                    value={followUpTime}
                    onChange={(e) => setFollowUpTime(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="followup-note"
                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                  >
                    回診檢查項目（選填）
                  </label>
                  <input
                    id="followup-note"
                    type="text"
                    value={followUpNoteZh}
                    onChange={(e) => setFollowUpNoteZh(e.target.value)}
                    placeholder={`例：${activeDepartmentMeta.nameZh}拆線或複診`}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-[#E2E8F0]" />

          {/* Step 5: Custom Nurse Instructions */}
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <label
                htmlFor="custom-nurse-notes"
                className="text-base font-semibold text-[#0F172A]"
              >
                05. 護理師個別化補充醫囑（選填）
              </label>
              <span className="text-xs text-[#64748B]">
                Gemini 將一併白話翻譯
              </span>
            </div>
            <textarea
              id="custom-nurse-notes"
              rows={3}
              value={customNotesZh}
              onChange={(e) => setCustomNotesZh(e.target.value)}
              placeholder="例如：三天後星期五上午請回眼科門診拆線；左眼每日點四次抗生素藥水，不可用手揉眼睛。"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none"
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#64748B]">快速帶入：</span>
              {QUICK_NURSE_NOTES.map((note) => (
                <button
                  key={note}
                  type="button"
                  onClick={() => handleAppendQuickNote(note)}
                  className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#334155] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  + {note}
                </button>
              ))}
            </div>
          </div>

          {quotaRetry && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start justify-between gap-3 rounded-xl border border-[#F59E0B] bg-[#FFFBEB] p-3.5 text-sm text-[#92400E]"
            >
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    Gemini 每分鐘額度暫時用完，{quotaRetry.secondsLeft} 秒後自動重試
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    第 {quotaRetry.attempt}/{maxQuotaRetries} 次自動重試，請勿關閉頁面。免費方案每分鐘可產生的次數有限，等待後即可繼續。
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancelQuotaRetry}
                className="shrink-0 cursor-pointer rounded-lg border border-[#F59E0B] bg-white px-3 py-1.5 text-xs font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
              >
                取消
              </button>
            </div>
          )}

          {generationError && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                <div>
                  <p className="font-semibold">生成衛教包時發生錯誤</p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    {generationError}
                  </p>
                </div>
              </div>
              <button
                type="submit"
                disabled={!canGenerate}
                className="shrink-0 cursor-pointer rounded-lg border border-[#FCA5A5] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                立即重試
              </button>
            </div>
          )}

          {/* Primary Submit CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!canGenerate}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
            >
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              {isGenerating
                ? 'Gemini 正在進行白話降維與多語轉譯…'
                : '生成專屬衛教包'}
            </button>
            {selectedTemplates.length === 0 &&
              totalCheckedMedCount === 0 &&
              !customNotesZh.trim() && (
                <p className="mt-2 text-center text-xs text-[#B45309]">
                  請至少勾選一項科別處置、核對用藥或輸入補充醫囑
                </p>
              )}
          </div>
        </form>

        {/* Right Column: Live Preview & QR Code Dispatch */}
        <section className="lg:col-span-5">
          {isGenerating ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <div className="animate-pulse space-y-5">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-36 rounded bg-[#E2E8F0]" />
                  <div className="h-5 w-20 rounded bg-[#E2E8F0]" />
                </div>
                <div className="mx-auto h-44 w-44 rounded-xl bg-[#F1F5F9]" />
                <div className="space-y-2.5">
                  <div className="h-4 w-full rounded bg-[#E2E8F0]" />
                  <div className="h-4 w-5/6 rounded bg-[#E2E8F0]" />
                  <div className="h-4 w-4/6 rounded bg-[#E2E8F0]" />
                </div>
              </div>
              {quotaRetry ? (
                <div className="mt-6 text-center" role="status" aria-live="polite">
                  <p className="text-sm font-semibold text-[#92400E]">
                    Gemini 每分鐘額度暫時用完，{quotaRetry.secondsLeft} 秒後自動重試
                  </p>
                  <p className="mt-1 text-xs text-[#B45309]">
                    第 {quotaRetry.attempt}/{maxQuotaRetries} 次自動重試，請勿關閉頁面
                  </p>
                  <button
                    type="button"
                    onClick={onCancelQuotaRetry}
                    className="mt-3 cursor-pointer rounded-lg border border-[#F59E0B] bg-white px-3 py-1.5 text-xs font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
                  >
                    取消自動重試
                  </button>
                </div>
              ) : (
                <p className="mt-6 text-center text-xs font-medium text-[#0F766E]">
                  正在為病患將醫療詞彙轉換為淺白母語步驟與防錯測驗…
                </p>
              )}
            </div>
          ) : activePackage ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              {/* Header & Metadata */}
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                      {activePackage.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activePackage.careSetting === 'inpatient'
                        ? '🏥 住院觀察中'
                        : '🏠 門診／出院返家'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activePackage.departmentNameZh}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeLanguageMeta?.nameZh} (
                      {activeLanguageMeta?.nativeName})
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-[#0F172A]">
                    {activePackage.packageTitleZh}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-[#0F766E]">
                    {activePackage.packageTitleTranslated}
                  </p>
                </div>
              </div>

              {/* Scannable QR Code Card */}
              <div className="mt-5 flex flex-col items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                  <QRCodeSVG
                    value={currentShareUrl}
                    size={168}
                    level="H"
                    fgColor="#0F172A"
                    bgColor="#FFFFFF"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                  請病患或家屬掃描 QR Code 閱覽
                </p>
                <p className="mt-1 text-xs text-[#475569]">
                  掃碼後直接進入大字體語音頁面，無須下載 App
                </p>

                <div className="no-print mt-4 flex w-full flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onOpenPatientView(activePackage)}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    開啟病人掃碼畫面
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9]"
                  >
                    {copiedUrl ? (
                      <>
                        <Check
                          className="h-4 w-4 text-[#15803D]"
                          aria-hidden="true"
                        />
                        已複製
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        複製連結
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    aria-label="列印 QR 衛教單"
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    列印
                  </button>
                </div>
              </div>

              {/* Bilingual Care Steps & Medication Preview */}
              <div className="mt-6">
                <div className="mb-3 flex items-baseline justify-between">
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    衛教步驟與藥品即時預覽
                  </h3>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    共 {activePackage.careSteps.length} 步驟
                    {activePackage.medications?.length
                      ? ` · ${activePackage.medications.length} 項藥品`
                      : ''}
                    {' · '}
                    {activePackage.teachBackQuiz.length} 題測驗
                  </span>
                </div>
                {activePackage.followUpAppointment?.date && (
                  <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <CalendarDays
                        className="h-4 w-4 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        預約回診：{activePackage.followUpAppointment.date}{' '}
                        {activePackage.followUpAppointment.time}
                      </span>
                    </div>
                    <span className="text-[#475569]">
                      {activePackage.followUpAppointment.noteZh ||
                        activePackage.departmentNameZh}
                    </span>
                  </div>
                )}
                {activePackage.medications &&
                  activePackage.medications.length > 0 && (
                    <div className="mb-3 space-y-2 rounded-xl border border-[#0F766E]/25 bg-[#F0FDFA] p-3">
                      <p className="text-xs font-semibold text-[#0F766E]">
                        本次搭配開立藥品（含顏色外觀辨識與日曆提醒）
                      </p>
                      {activePackage.medications.map((med) => (
                        <div
                          key={med.id}
                          className="flex items-start justify-between gap-2 border-t border-[#0F766E]/15 pt-2 text-xs"
                        >
                          <div className="flex items-start gap-1.5">
                            {renderMedFormIcon(med.formType)}
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="font-semibold text-[#0F172A]">
                                  {med.nameZh}
                                </p>
                                {med.colorZh && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#334155]">
                                    <span
                                      className="h-2.5 w-2.5 rounded-full border border-[#CBD5E1]"
                                      style={{
                                        backgroundColor:
                                          med.colorHex || '#E2E8F0',
                                      }}
                                      aria-hidden="true"
                                    />
                                    {med.colorZh}
                                  </span>
                                )}
                              </div>
                              <p className="text-[#0F766E]">
                                {med.nameTranslated}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-medium text-[#475569]">
                            {med.frequencyZh}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                  {activePackage.careSteps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="rounded-xl border border-[#E2E8F0] p-3.5"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                          {String(step.stepNumber).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {step.titleTranslated}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#64748B]">
                        {step.titleZh}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                        {step.bodyTranslated}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {step.bodyZh}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0FDFA] text-[#0F766E]">
                <QrCode className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
                尚未生成衛教包預覽
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#475569]">
                左側已為您預選「眼科 · 白內障術後與眼藥水」，點擊下方「生成專屬衛教包」即可即時產出多語衛教內容與專屬 QR Code。
              </p>
              <div className="mt-6 space-y-2 border-t border-[#E2E8F0] pt-5 text-left text-xs text-[#64748B]">
                <p>01 · Gemini 自動進行醫療白話降維，去除艱澀術語</p>
                <p>02 · 每段附帶多語語音朗讀與圖文步驟對照</p>
                <p>03 · 內建 Teach-Back 防錯小測驗與雙語發音字卡</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
