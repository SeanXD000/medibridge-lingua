import { CASE_PRESETS } from '../data/casePresets';
import type {
  CasePreset,
  CareSetting,
  DepartmentId,
  TargetLanguage,
} from '../types/clinical';

/**
 * Parses a patient record exported from a hospital system (or typed by hand)
 * entirely in the browser. Nothing here touches the network.
 *
 * Identifiers (name, chart number, ID number, birth date, phone, address, bed)
 * are recognised only so they can be reported as excluded; they never leave
 * this module except as a masked name the nurse can use to confirm the patient.
 */

type FieldKey =
  | 'name'
  | 'mrn'
  | 'nationalId'
  | 'birth'
  | 'phone'
  | 'address'
  | 'bed'
  | 'nationality'
  | 'language'
  | 'department'
  | 'diagnosis'
  | 'procedure'
  | 'setting'
  | 'medications'
  | 'allergies'
  | 'followUp'
  | 'notes';

const FIELD_ALIASES: Record<FieldKey, string[]> = {
  name: ['姓名', '病人姓名', '病患姓名', 'name', 'patientname'],
  mrn: ['病歷號', '病歷號碼', '病例號', 'mrn', 'chartno', 'chartnumber'],
  nationalId: ['身分證', '身分證字號', '居留證', '居留證號', '護照號碼', 'nationalid', 'idno'],
  birth: ['出生日期', '生日', 'dob', 'birthdate', 'dateofbirth'],
  phone: ['電話', '聯絡電話', '手機', 'phone', 'tel'],
  address: ['地址', '住址', 'address'],
  bed: ['床號', '病床', 'bed', 'bedno'],
  nationality: ['國籍', 'nationality'],
  language: ['慣用語言', '語言', '母語', 'language', 'preferredlanguage'],
  department: ['科別', '就診科別', '住院科別', 'department', 'dept'],
  diagnosis: ['診斷', '入院診斷', '出院診斷', '主診斷', 'diagnosis', 'dx'],
  procedure: ['手術', '手術名稱', '處置', '術式', 'procedure', 'surgery', 'operation'],
  setting: ['照護情境', '出院狀態', '住院狀態', '狀態', 'setting', 'status'],
  medications: ['用藥', '出院用藥', '醫囑用藥', '藥物', '處方', 'medications', 'medication', 'meds'],
  allergies: ['過敏', '過敏史', '藥物過敏', 'allergies', 'allergy'],
  followUp: ['回診', '回診日期', '回診時間', '門診追蹤', 'followup', 'followupdate'],
  notes: ['醫囑備註', '備註', '護理指導', '注意事項', '醫囑', 'notes', 'note', 'remarks'],
};

const IDENTIFIER_LABELS: Partial<Record<FieldKey, string>> = {
  name: '姓名',
  mrn: '病歷號',
  nationalId: '身分證／居留證號',
  birth: '出生日期',
  phone: '電話',
  address: '地址',
  bed: '床號',
};

/** Keyword table mapping drug names in a record to the app's medication templates. */
const MEDICATION_KEYWORDS: Record<string, string[]> = {
  'med-oph-antibiotic-drops': ['抗生素眼藥水', 'tobramycin', 'tobrex', 'cravit', 'moxifloxacin', 'vigamox', 'levofloxacin eye'],
  'med-oph-steroid-drops': ['消炎眼藥水', '類固醇眼藥水', 'prednisolone', 'pred forte', 'fluorometholone', 'flarex'],
  'med-peds-antipyretic-syrup': ['退燒藥水', '兒童退燒', 'ibuprofen syrup', 'acetaminophen syrup', 'syrup', '糖漿'],
  'med-painkiller-acetaminophen': ['止痛藥', 'acetaminophen', 'paracetamol', 'panadol', '普拿疼', 'scanol'],
  'med-oral-antibiotic-amox': ['口服抗生素', 'amoxicillin', 'amox', 'augmentin', 'cephalexin', 'keflex'],
  'med-wound-ointment': ['藥膏', 'ointment', 'gentamicin', 'fucidin', 'bactroban', 'mupirocin'],
  'med-gastric-ppi': ['胃藥', 'omeprazole', 'esomeprazole', 'nexium', 'pantoprazole', 'lansoprazole'],
  'med-chronic-diabetes-metformin': ['降血糖', 'metformin', 'glucophage'],
  'med-chronic-hypertension': ['降血壓', 'amlodipine', 'norvasc', 'losartan', 'cozaar', 'valsartan'],
};

/** Allergies that rule out a medication template the preset would otherwise pick. */
const ALLERGY_CONFLICTS: { keywords: string[]; medicationId: string; drugZh: string }[] = [
  {
    keywords: ['penicillin', '盤尼西林', '青黴素', 'amoxicillin', 'amox'],
    medicationId: 'med-oral-antibiotic-amox',
    drugZh: '口服抗生素（Amoxicillin，屬盤尼西林類）',
  },
  {
    keywords: ['acetaminophen', 'paracetamol', '普拿疼', 'panadol'],
    medicationId: 'med-painkiller-acetaminophen',
    drugZh: '口服止痛藥（Acetaminophen）',
  },
];

const LANGUAGE_KEYWORDS: Record<TargetLanguage, string[]> = {
  vi: ['越南', 'vietnam', 'tiếng việt', 'viet'],
  id: ['印尼', '印度尼西亞', 'indonesia', 'bahasa'],
  th: ['泰國', '泰語', '泰文', 'thai', 'thailand'],
  en: ['英語', '英文', 'english', '菲律賓', 'philippines', 'filipino', 'tagalog'],
};

const DEPARTMENT_KEYWORDS: Record<DepartmentId, string[]> = {
  ophthalmology: ['眼科', 'ophthalm', 'eye'],
  surgery: ['外科', 'surgery', 'surgical'],
  internal_med: ['內科', '新陳代謝', '心臟', 'internal', 'medicine'],
  emergency_peds: ['兒科', '小兒', '急診', 'pediatric', 'emergency', 'er'],
};

export interface ParsedPatientRecord {
  /** e.g. 阮○梅, shown only to the nurse to confirm the right patient. */
  maskedName?: string;
  /** Identifier fields found in the record and deliberately left out. */
  excludedFieldsZh: string[];
  diagnosisZh?: string;
  procedureZh?: string;
  departmentId?: DepartmentId;
  preset?: CasePreset;
  targetLanguage?: TargetLanguage;
  careSetting?: CareSetting;
  /** True when the record lists medications; then they replace the preset's. */
  hasMedicationList: boolean;
  medicationIds: string[];
  /** Medication lines that matched no template; the nurse adds them by hand. */
  unmatchedMedicationsZh: string[];
  allergiesZh?: string;
  /** Medication templates removed because of a recorded allergy. */
  allergyBlocked: { medicationId: string; drugZh: string }[];
  followUpDate?: string;
  followUpTime?: string;
  followUpNoteZh?: string;
  notesZh?: string;
  /** How many clinical fields were recognised (used to tell junk input apart). */
  recognisedFieldCount: number;
}

function normaliseKey(key: string): string {
  return key.toLowerCase().replace(/[\s_\-./()（）]/g, '');
}

const ALIAS_LOOKUP = new Map<string, FieldKey>();
for (const [field, aliases] of Object.entries(FIELD_ALIASES) as [FieldKey, string[]][]) {
  for (const alias of aliases) ALIAS_LOOKUP.set(normaliseKey(alias), field);
}

/** ASCII keywords must match whole words so "dm" does not match "admission". */
function containsKeyword(text: string, keyword: string): boolean {
  const lower = text.toLowerCase();
  const kw = keyword.toLowerCase();
  if (/^[\x00-\x7F]+$/.test(kw)) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i').test(lower);
  }
  return lower.includes(kw);
}

function stringifyValue(value: unknown): string {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map(stringifyValue).filter(Boolean).join('；');
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => `${k} ${stringifyValue(v)}`)
      .join('；');
  }
  return String(value).trim();
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (ch === ',' && !quoted) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/** Turns JSON, a two-row CSV, or "欄位：內容" lines into field/value pairs. */
function extractFields(raw: string): { fields: Partial<Record<FieldKey, string>>; freeText: string[] } {
  const fields: Partial<Record<FieldKey, string>> = {};
  const freeText: string[] = [];
  const text = raw.replace(/^﻿/, '').trim();

  const assign = (key: string, value: string) => {
    const field = ALIAS_LOOKUP.get(normaliseKey(key));
    if (!value) return;
    if (field) {
      fields[field] = fields[field] ? `${fields[field]}；${value}` : value;
    } else {
      freeText.push(`${key} ${value}`);
    }
  };

  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text) as unknown;
      const record = Array.isArray(parsed) ? parsed[0] : parsed;
      if (record && typeof record === 'object') {
        for (const [k, v] of Object.entries(record as Record<string, unknown>)) {
          assign(k, stringifyValue(v));
        }
        return { fields, freeText };
      }
    } catch {
      // Not valid JSON: fall through to line parsing.
    }
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  if (lines.length >= 2 && lines[0].includes(',')) {
    const header = splitCsvLine(lines[0]);
    const knownHeaders = header.filter((h) => ALIAS_LOOKUP.has(normaliseKey(h)));
    if (knownHeaders.length >= 2) {
      const row = splitCsvLine(lines[1]);
      header.forEach((h, i) => assign(h, row[i] ?? ''));
      return { fields, freeText };
    }
  }

  for (const line of lines) {
    const match = line.match(/^([^:：]{1,20})[:：]\s*(.*)$/);
    if (match) {
      assign(match[1].trim(), match[2].trim());
    } else {
      freeText.push(line);
    }
  }
  return { fields, freeText };
}

function maskName(name: string): string {
  const trimmed = name.trim();
  if (/[A-Za-z]/.test(trimmed)) {
    // Latin-script names: keep initials only, e.g. "Siti Rahayu" -> "S. R."
    return trimmed
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => `${part[0].toUpperCase()}.`)
      .join(' ');
  }
  const chars = Array.from(trimmed);
  if (chars.length <= 1) return '○';
  if (chars.length === 2) return `${chars[0]}○`;
  return `${chars[0]}${'○'.repeat(chars.length - 2)}${chars[chars.length - 1]}`;
}

function matchPreset(text: string): CasePreset | undefined {
  let best: CasePreset | undefined;
  let bestScore = 0;
  for (const preset of CASE_PRESETS) {
    const diseaseHits = preset.matchKeywords.filter((k) => containsKeyword(text, k)).length;
    if (diseaseHits === 0) continue;
    const stageHits = (preset.stageKeywords || []).filter((k) => containsKeyword(text, k)).length;
    const score = diseaseHits * 10 + stageHits;
    if (score > bestScore) {
      best = preset;
      bestScore = score;
    }
  }
  return best;
}

function matchFromTable<K extends string>(
  text: string | undefined,
  table: Record<K, string[]>,
): K | undefined {
  if (!text) return undefined;
  for (const [key, keywords] of Object.entries(table) as [K, string[]][]) {
    if (keywords.some((k) => containsKeyword(text, k))) return key;
  }
  return undefined;
}

/** Picks the most specific (longest keyword) medication template for one line. */
function matchMedicationLine(line: string): string | undefined {
  let bestId: string | undefined;
  let bestLength = 0;
  for (const [id, keywords] of Object.entries(MEDICATION_KEYWORDS)) {
    for (const k of keywords) {
      if (k.length > bestLength && containsKeyword(line, k)) {
        bestId = id;
        bestLength = k.length;
      }
    }
  }
  return bestId;
}

function parseFollowUp(value: string | undefined) {
  if (!value) return {};
  const dateMatch = value.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (!dateMatch) return { followUpNoteZh: value };
  const date = `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[3].padStart(2, '0')}`;
  const rest = value.replace(dateMatch[0], '').replace(/^日/, '');
  const timeMatch = rest.match(/(\d{1,2})[:：](\d{2})/);
  const time = timeMatch ? `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}` : undefined;
  const note = (timeMatch ? rest.replace(timeMatch[0], '') : rest).replace(/^[\s,，;；]+|[\s,，;；]+$/g, '');
  return {
    followUpDate: date,
    ...(time ? { followUpTime: time } : {}),
    ...(note ? { followUpNoteZh: note } : {}),
  };
}

export function parsePatientRecord(raw: string): ParsedPatientRecord {
  const { fields, freeText } = extractFields(raw);

  const excludedFieldsZh = (Object.keys(IDENTIFIER_LABELS) as FieldKey[])
    .filter((k) => fields[k])
    .map((k) => IDENTIFIER_LABELS[k] as string);

  const clinicalText = [
    fields.diagnosis,
    fields.procedure,
    fields.department,
    fields.setting,
    fields.notes,
    ...freeText,
  ]
    .filter(Boolean)
    .join('\n');

  const preset = matchPreset(clinicalText);
  const departmentId =
    preset?.departmentId ?? matchFromTable(fields.department ?? clinicalText, DEPARTMENT_KEYWORDS);

  // Language mentioned inside a sentence, e.g. "…，慣用語言：英文".
  const inlineLanguage = Array.from(
    raw.matchAll(/(慣用語言|母語|語言|國籍)\s*[:：]?\s*([^\s,，;；。]+)/g),
    (m) => m[2],
  ).join(' ');
  const targetLanguage =
    matchFromTable(fields.language, LANGUAGE_KEYWORDS) ??
    matchFromTable(fields.nationality, LANGUAGE_KEYWORDS) ??
    matchFromTable(inlineLanguage, LANGUAGE_KEYWORDS);

  const settingText = fields.setting ?? clinicalText;
  const careSetting: CareSetting | undefined = /住院中|住院觀察|仍住院|inpatient/i.test(settingText)
    ? 'inpatient'
    : /出院|返家|門診|discharge|outpatient/i.test(settingText)
      ? 'home'
      : undefined;

  const medicationLines = (fields.medications || '')
    .split(/[；;\n]|、(?![^（(]*[)）])/)
    .map((l) => l.trim())
    .filter(Boolean);
  const medicationIds: string[] = [];
  const unmatchedMedicationsZh: string[] = [];
  for (const line of medicationLines) {
    const id = matchMedicationLine(line);
    if (id) {
      if (!medicationIds.includes(id)) medicationIds.push(id);
    } else {
      unmatchedMedicationsZh.push(line);
    }
  }

  const allergyText = fields.allergies?.trim();
  const hasAllergy = !!allergyText && !/^(無|沒有|否|none|no|nkda|nka|n\/a)$/i.test(allergyText);
  const allergyBlocked = hasAllergy
    ? ALLERGY_CONFLICTS.filter((c) => c.keywords.some((k) => containsKeyword(allergyText, k))).map(
        ({ medicationId, drugZh }) => ({ medicationId, drugZh }),
      )
    : [];

  const recognisedFieldCount = (
    ['diagnosis', 'procedure', 'department', 'language', 'nationality', 'medications', 'allergies', 'followUp', 'notes', 'setting'] as FieldKey[]
  ).filter((k) => fields[k]).length;

  return {
    ...(fields.name ? { maskedName: maskName(fields.name) } : {}),
    excludedFieldsZh,
    ...(fields.diagnosis ? { diagnosisZh: fields.diagnosis } : {}),
    ...(fields.procedure ? { procedureZh: fields.procedure } : {}),
    ...(departmentId ? { departmentId } : {}),
    ...(preset ? { preset } : {}),
    ...(targetLanguage ? { targetLanguage } : {}),
    ...(careSetting ? { careSetting } : {}),
    hasMedicationList: medicationLines.length > 0,
    medicationIds: medicationIds.filter((id) => !allergyBlocked.some((b) => b.medicationId === id)),
    unmatchedMedicationsZh,
    ...(hasAllergy ? { allergiesZh: allergyText } : {}),
    allergyBlocked,
    ...parseFollowUp(fields.followUp),
    ...(fields.notes ? { notesZh: fields.notes } : {}),
    recognisedFieldCount: recognisedFieldCount + (preset ? 1 : 0),
  };
}
