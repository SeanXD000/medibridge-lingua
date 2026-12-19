import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  FileUp,
  ShieldCheck,
  Trash2,
  Wand2,
} from 'lucide-react';
import { DEPARTMENTS, LANGUAGE_OPTIONS, MEDICATION_TEMPLATES } from '../data/clinicalData';
import { SAMPLE_PATIENT_RECORDS } from '../data/sampleRecords';
import {
  parsePatientRecord,
  type ParsedPatientRecord,
} from '../services/patientRecordImport';

interface PatientRecordImportProps {
  onApply: (record: ParsedPatientRecord) => void;
}

const MAX_FILE_BYTES = 200 * 1024;

export function PatientRecordImport({ onApply }: PatientRecordImportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [parsed, setParsed] = useState<ParsedPatientRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetResult = () => {
    setParsed(null);
    setError(null);
    setApplied(false);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    resetResult();
    if (file.size > MAX_FILE_BYTES) {
      setError('檔案太大（上限 200 KB），請只匯出這位病人的單筆病歷。');
      return;
    }
    setFileName(file.name);
    setRawText(await file.text());
  };

  const handleParse = () => {
    resetResult();
    if (!rawText.trim()) {
      setError('請先貼上病歷內容或選擇檔案。');
      return;
    }
    const result = parsePatientRecord(rawText);
    if (result.recognisedFieldCount === 0) {
      setError(
        '沒有辨識到診斷、手術、用藥或語言等欄位。請確認內容格式為「欄位：內容」、JSON 或 CSV。',
      );
      return;
    }
    setParsed(result);
  };

  const handleApply = () => {
    if (!parsed) return;
    onApply(parsed);
    setApplied(true);
  };

  const handleClear = () => {
    setRawText('');
    setFileName('');
    resetResult();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const departmentName = parsed?.departmentId
    ? DEPARTMENTS.find((d) => d.id === parsed.departmentId)?.nameZh
    : undefined;
  const languageName = parsed?.targetLanguage
    ? LANGUAGE_OPTIONS.find((l) => l.code === parsed.targetLanguage)?.nameZh
    : undefined;
  const medicationNames = (parsed?.medicationIds || [])
    .map((id) => MEDICATION_TEMPLATES.find((m) => m.id === id)?.nameZh)
    .filter(Boolean) as string[];

  return (
    <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF]">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left"
      >
        <div className="flex items-start gap-3">
          <FileUp className="mt-0.5 h-5 w-5 shrink-0 text-[#0369A1]" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              00. 匯入病人病歷（選填）
            </h2>
            <p className="mt-0.5 text-xs text-[#475569]">
              貼上或上傳從醫院系統匯出的病歷，自動帶入科別、常見病例、用藥、語言與回診日
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[#0369A1] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="space-y-3 border-t border-[#BAE6FD] p-4">
          <div className="flex items-start gap-2 rounded-lg bg-white p-3 text-xs leading-relaxed text-[#0F172A]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
            <p>
              病歷只在<strong>這台電腦的瀏覽器</strong>中解析，不會上傳。姓名、病歷號、身分證號、生日、電話、地址、床號等個資
              <strong>不會帶入衛教包</strong>；只有診斷、手術、用藥、過敏、回診與醫囑備註會用來填寫下方表單。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#0369A1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              選擇檔案（.txt / .json / .csv）
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.json,.csv,text/plain,application/json,text/csv"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            {fileName && <span className="text-xs text-[#475569]">已載入：{fileName}</span>}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#64748B]">試用範例（虛構資料）：</span>
            {SAMPLE_PATIENT_RECORDS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  resetResult();
                  setFileName('');
                  setRawText(sample.content);
                }}
                className="cursor-pointer rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-medium text-[#334155] hover:border-[#0369A1] hover:text-[#0369A1]"
              >
                {sample.labelZh}
              </button>
            ))}
          </div>

          <textarea
            rows={7}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              resetResult();
            }}
            placeholder={'例如：\n診斷：急性闌尾炎\n手術名稱：腹腔鏡闌尾切除術\n慣用語言：越南語\n出院用藥：Acetaminophen 500mg QID PRN\n回診日期：2026-12-26 09:30'}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0369A1] focus:outline-none"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleParse}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0369A1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              解析病歷
            </button>
            {(rawText || parsed) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                清除病歷內容
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
              {error}
            </p>
          )}

          {parsed && (
            <div className="space-y-3 rounded-xl border border-[#CBD5E1] bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0F172A]">解析結果，請核對後套用</h3>
                {parsed.maskedName && (
                  <span className="text-xs text-[#475569]">病人：{parsed.maskedName}</span>
                )}
              </div>

              <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-[7rem_1fr]">
                <dt className="text-[#64748B]">對應病例</dt>
                <dd className="font-semibold text-[#0F766E]">
                  {parsed.preset
                    ? `${parsed.preset.nameZh}（${parsed.preset.stageZh}）`
                    : '未對應到常見病例，將只帶入科別與其他欄位'}
                </dd>
                {(parsed.diagnosisZh || parsed.procedureZh) && (
                  <>
                    <dt className="text-[#64748B]">診斷／手術</dt>
                    <dd className="text-[#0F172A]">
                      {[parsed.diagnosisZh, parsed.procedureZh].filter(Boolean).join(' · ')}
                    </dd>
                  </>
                )}
                <dt className="text-[#64748B]">科別</dt>
                <dd className="text-[#0F172A]">{departmentName || '未辨識'}</dd>
                <dt className="text-[#64748B]">病人語言</dt>
                <dd className="text-[#0F172A]">{languageName || '未辨識，請在 05 手動選擇'}</dd>
                <dt className="text-[#64748B]">照護情境</dt>
                <dd className="text-[#0F172A]">
                  {parsed.careSetting === 'inpatient'
                    ? '住院觀察中'
                    : parsed.careSetting === 'home'
                      ? '門診／出院返家'
                      : '依病例預設'}
                </dd>
                <dt className="text-[#64748B]">用藥</dt>
                <dd className="text-[#0F172A]">
                  {parsed.hasMedicationList
                    ? medicationNames.length > 0
                      ? medicationNames.join('、')
                      : '病歷中的藥品都沒有對應到藥物清單'
                    : '病歷未列用藥，將使用病例預設'}
                </dd>
                {parsed.followUpDate && (
                  <>
                    <dt className="text-[#64748B]">回診</dt>
                    <dd className="text-[#0F172A]">
                      {parsed.followUpDate} {parsed.followUpTime || ''} {parsed.followUpNoteZh || ''}
                    </dd>
                  </>
                )}
                {parsed.notesZh && (
                  <>
                    <dt className="text-[#64748B]">醫囑備註</dt>
                    <dd className="text-[#0F172A]">{parsed.notesZh}</dd>
                  </>
                )}
              </dl>

              {parsed.allergiesZh && (
                <div className="flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">過敏史：{parsed.allergiesZh}</p>
                    {parsed.allergyBlocked.length > 0 ? (
                      <p className="mt-0.5">
                        已自動排除：{parsed.allergyBlocked.map((b) => b.drugZh).join('、')}。若醫師另有指示，請再手動勾選。
                      </p>
                    ) : (
                      <p className="mt-0.5">請在 03 核對用藥是否與過敏史衝突。</p>
                    )}
                  </div>
                </div>
              )}

              {parsed.unmatchedMedicationsZh.length > 0 && (
                <div className="flex items-start gap-2 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>
                    以下藥品沒有對應到藥物清單，請在 03 用「手動新增藥品」補上：
                    {parsed.unmatchedMedicationsZh.join('、')}
                  </p>
                </div>
              )}

              {parsed.excludedFieldsZh.length > 0 && (
                <p className="flex items-start gap-1.5 text-xs text-[#16A34A]">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  已排除個資，不會帶入衛教包：{parsed.excludedFieldsZh.join('、')}
                </p>
              )}

              <button
                type="button"
                onClick={handleApply}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
              >
                {applied ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    已套用到下方表單（可再按一次重新套用）
                  </>
                ) : (
                  '套用到衛教表'
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
