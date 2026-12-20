import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { ClinicianWorkbench } from './components/ClinicianWorkbench';
import { PatientView } from './components/PatientView';
import {
  type AppRoleMode,
  type ClinicianSection,
  TopNav,
} from './components/TopNav';
import { EDUCATION_TEMPLATES } from './data/clinicalData';
import { clinicalRepository } from './services/repositoryAdapter';
import type {
  CareSetting,
  CustomMedicationInput,
  DepartmentId,
  EducationTemplate,
  FollowUpAppointment,
  MedicationTemplate,
  PatientPackage,
  TargetLanguage,
  TeachBackResult,
} from './types/clinical';

// Gemini free-tier per-minute quota: wait and resubmit automatically, at most this many times.
const MAX_QUOTA_AUTO_RETRIES = 2;
const MAX_QUOTA_WAIT_SECONDS = 90;

export default function App() {
  const [roleMode, setRoleMode] = useState<AppRoleMode>('clinician');
  const [clinicianSection, setClinicianSection] =
    useState<ClinicianSection>('builder');
  const [templates, setTemplates] =
    useState<EducationTemplate[]>(EDUCATION_TEMPLATES);
  const [packages, setPackages] = useState<PatientPackage[]>([]);
  const [activePackage, setActivePackage] = useState<PatientPackage | null>(
    null,
  );
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  // Countdown shown while waiting for Gemini's per-minute quota to free up.
  const [quotaRetry, setQuotaRetry] = useState<{
    secondsLeft: number;
    attempt: number;
  } | null>(null);
  const cancelQuotaRetryRef = useRef(false);
  const [deepLinkLoading, setDeepLinkLoading] = useState<boolean>(false);
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const [loadedTemplates, loadedPackages] = await Promise.all([
        clinicalRepository.listTemplates(),
        clinicalRepository.listPackages(),
      ]);

      if (cancelled) return;
      setTemplates(loadedTemplates);
      setPackages(loadedPackages);

      // Check URL query parameter `?package=<id>` for direct QR code scanning
      const params = new URLSearchParams(window.location.search);
      const qrPackageId = params.get('package')?.trim();

      if (qrPackageId) {
        setDeepLinkLoading(true);
        const foundPkg = await clinicalRepository.getPackageById(qrPackageId);
        if (cancelled) return;
        setDeepLinkLoading(false);

        if (foundPkg) {
          setActivePackage(foundPkg);
          setRoleMode('patient');
          // Ensure package is synced in history state
          setPackages((prev) =>
            prev.some((p) => p.id === foundPkg.id) ? prev : [foundPkg, ...prev],
          );
        } else {
          setDeepLinkError(
            `找不到編號「${qrPackageId}」的衛教包，可能已過期或連結不完整。`,
          );
          setRoleMode('patient');
        }
      } else if (loadedPackages.length > 0) {
        setActivePackage(loadedPackages[0]);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGeneratePackage = async (params: {
    careSetting: CareSetting;
    departmentId: DepartmentId;
    departmentNameZh: string;
    selectedTemplates: EducationTemplate[];
    selectedMedications: MedicationTemplate[];
    customMedications: CustomMedicationInput[];
    followUpAppointment?: FollowUpAppointment;
    customNotesZh: string;
    targetLanguage: TargetLanguage;
  }) => {
    setIsGenerating(true);
    setGenerationError(null);
    cancelQuotaRetryRef.current = false;

    try {
      let data: unknown;
      for (let attempt = 0; ; attempt++) {
        const response = await fetch('/api/packages/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...params,
            originUrl: window.location.origin,
          }),
        });

        data = await response.json();
        if (response.ok) break;

        const errorBody = data as {
          error?: string;
          quotaScope?: 'minute' | 'day';
          retryAfterSeconds?: number;
        };
        const waitSeconds = Math.min(
          MAX_QUOTA_WAIT_SECONDS,
          (errorBody.retryAfterSeconds ?? 30) + 2,
        );
        const canAutoRetry =
          response.status === 429 &&
          errorBody.quotaScope === 'minute' &&
          attempt < MAX_QUOTA_AUTO_RETRIES;
        if (!canAutoRetry) {
          throw new Error(errorBody.error || '伺服器生成失敗，請稍後再試。');
        }

        const completed = await waitForQuota(waitSeconds, attempt + 1);
        if (!completed) {
          throw new Error('已取消自動重試，可稍後再按「立即重試」。');
        }
      }

      const createdPkg = data as PatientPackage;
      await clinicalRepository.savePackage(createdPkg);

      setActivePackage(createdPkg);
      setPackages((prev) => [
        createdPkg,
        ...prev.filter((p) => p.id !== createdPkg.id),
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '生成過程中發生未知錯誤。';
      setGenerationError(message);
    } finally {
      setQuotaRetry(null);
      setIsGenerating(false);
    }
  };

  /** Counts down second by second; resolves false if the nurse cancels. */
  const waitForQuota = (seconds: number, attempt: number) =>
    new Promise<boolean>((resolve) => {
      let left = seconds;
      setQuotaRetry({ secondsLeft: left, attempt });
      const timer = window.setInterval(() => {
        if (cancelQuotaRetryRef.current) {
          window.clearInterval(timer);
          resolve(false);
          return;
        }
        left -= 1;
        if (left <= 0) {
          window.clearInterval(timer);
          setQuotaRetry(null);
          resolve(true);
          return;
        }
        setQuotaRetry({ secondsLeft: left, attempt });
      }, 1000);
    });

  const handleOpenPatientView = (pkg: PatientPackage) => {
    setActivePackage(pkg);
    setDeepLinkError(null);
    setRoleMode('patient');
    const nextUrl = `${window.location.pathname}?package=${encodeURIComponent(pkg.id)}`;
    window.history.replaceState(null, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleRole = (nextMode: AppRoleMode) => {
    if (nextMode === 'patient' && activePackage) {
      handleOpenPatientView(activePackage);
      return;
    }
    setDeepLinkError(null);
    setRoleMode('clinician');
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateTeachBack = async (
    packageId: string,
    result: TeachBackResult,
  ) => {
    const updated = await clinicalRepository.updateTeachBackResult(
      packageId,
      result,
    );
    if (updated) {
      setActivePackage(updated);
      setPackages((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p)),
      );
    } else {
      setActivePackage((prev) =>
        prev && prev.id === packageId
          ? { ...prev, teachBackResult: result }
          : prev,
      );
    }
  };

  const handleDeletePackage = async (id: string) => {
    await clinicalRepository.deletePackage(id);
    setPackages((prev) => prev.filter((p) => p.id !== id));
    if (activePackage?.id === id) {
      setActivePackage(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <TopNav
        roleMode={roleMode}
        clinicianSection={clinicianSection}
        hasActivePackage={Boolean(activePackage)}
        onSelectClinicianSection={(sec) => setClinicianSection(sec)}
        onToggleRole={handleToggleRole}
      />

      {roleMode === 'clinician' ? (
        <ClinicianWorkbench
          section={clinicianSection}
          templates={templates}
          packages={packages}
          activePackage={activePackage}
          isGenerating={isGenerating}
          generationError={generationError}
          quotaRetry={quotaRetry}
          maxQuotaRetries={MAX_QUOTA_AUTO_RETRIES}
          onCancelQuotaRetry={() => {
            cancelQuotaRetryRef.current = true;
          }}
          onGeneratePackage={handleGeneratePackage}
          onSelectActivePackage={(pkg) => setActivePackage(pkg)}
          onOpenPatientView={handleOpenPatientView}
          onDeletePackage={handleDeletePackage}
          onSwitchSection={(sec) => setClinicianSection(sec)}
        />
      ) : deepLinkLoading ? (
        <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]" />
          <p className="mt-4 text-base font-medium text-[#0F172A]">
            正在載入您的專屬衛教包…
          </p>
        </main>
      ) : deepLinkError || !activePackage ? (
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <div className="rounded-2xl border border-[#FCA5A5] bg-white p-8">
            <AlertCircle className="mx-auto h-10 w-10 text-[#DC2626]" />
            <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
              無法開啟衛教包
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              {deepLinkError || '目前尚未選擇或建立任何衛教包。'}
            </p>
            <button
              type="button"
              onClick={() => handleToggleRole('clinician')}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
            >
              <ArrowLeft className="h-4 w-4" />
              返回護理工作台建立
            </button>
          </div>
        </main>
      ) : (
        <PatientView
          pkg={activePackage}
          onUpdateTeachBack={handleUpdateTeachBack}
        />
      )}
    </div>
  );
}
