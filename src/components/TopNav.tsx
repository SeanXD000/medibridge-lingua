export type AppRoleMode = 'clinician' | 'patient';
export type ClinicianSection = 'builder' | 'history';

interface TopNavProps {
  roleMode: AppRoleMode;
  clinicianSection: ClinicianSection;
  hasActivePackage: boolean;
  onSelectClinicianSection: (section: ClinicianSection) => void;
  onToggleRole: (mode: AppRoleMode) => void;
}

export function TopNav({
  roleMode,
  clinicianSection,
  hasActivePackage,
  onSelectClinicianSection,
  onToggleRole,
}: TopNavProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            onToggleRole('clinician');
            onSelectClinicianSection('builder');
          }}
          className="cursor-pointer whitespace-nowrap shrink-0 text-left text-lg font-bold tracking-tight text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          衛教多語通
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="主導覽"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => {
              onToggleRole('clinician');
              onSelectClinicianSection('builder');
            }}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              roleMode === 'clinician' && clinicianSection === 'builder'
                ? 'border-[#0F766E] text-[#0F766E]'
                : 'border-transparent text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            護理工作台
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleRole('clinician');
              onSelectClinicianSection('history');
            }}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              roleMode === 'clinician' && clinicianSection === 'history'
                ? 'border-[#0F766E] text-[#0F766E]'
                : 'border-transparent text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            衛教紀錄
          </button>
          <button
            type="button"
            onClick={() => onToggleRole('patient')}
            disabled={!hasActivePackage}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              roleMode === 'patient'
                ? 'border-[#0F766E] text-[#0F766E]'
                : 'border-transparent text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            病人端預覽
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {roleMode === 'clinician' ? (
            <button
              type="button"
              onClick={() => onToggleRole('patient')}
              disabled={!hasActivePackage}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
            >
              切換病人視角
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleRole('clinician')}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              返回醫護端
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
