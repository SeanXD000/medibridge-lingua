import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  CareSetting,
  CareStep,
  CustomMedicationInput,
  DepartmentId,
  EducationTemplate,
  FollowUpAppointment,
  IllustrationKey,
  MedicationTemplate,
  PatientPackage,
  PrescribedMedication,
  TargetLanguage,
  TeachBackQuestion,
  TeachBackResult,
} from './src/types/clinical';
import {
  STEP_SCENE_MAP,
  getScenesForTemplates,
} from './src/data/stepIllustrations';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
// `npm start` passes --prod so production mode works the same on Windows and on Linux hosts (e.g. Render).
const isProduction =
  process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

// Text-generation models. Override in .env if your API key has access to other models.
const PRIMARY_TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || 'gemini-3.1-flash-lite';
const FALLBACK_TEXT_MODEL = process.env.GEMINI_FALLBACK_MODEL || 'gemini-4-hydrogen';

const LANGUAGE_NAMES: Record<TargetLanguage, string> = {
  vi: 'Vietnamese (Tiếng Việt)',
  id: 'Indonesian (Bahasa Indonesia)',
  th: 'Thai (ภาษาไทย)',
  en: 'English',
};

// In-memory store mirroring patient_packages so QR code links resolve across tabs/devices
const packageStore = new Map<string, PatientPackage>();

function getGeminiClient(apiVersion?: string): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function generateShortPackageId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MB-${suffix}`;
}

function getErrorStatusCode(error: unknown): number | undefined {
  if (error && typeof error === 'object' && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number') return status;
  }
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('"code":503') || msg.includes('UNAVAILABLE')) return 503;
  if (msg.includes('"code":429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  return undefined;
}

function isTransientGeminiError(error: unknown): boolean {
  const status = getErrorStatusCode(error);
  if (status === 503 || status === 429 || status === 502 || status === 504) {
    return true;
  }
  const msg = error instanceof Error ? error.message : String(error);
  return /high demand|UNAVAILABLE|temporarily|ECONNRESET|ETIMEDOUT/i.test(msg);
}

async function withGeminiRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 3,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      // Quota errors (429) will not clear within a second, so quick retries only burn quota.
      if (
        attempt === maxAttempts ||
        !isTransientGeminiError(error) ||
        getErrorStatusCode(error) === 429
      ) {
        throw error;
      }
      const delayMs = 750 * attempt + Math.floor(Math.random() * 350);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

type QuotaScope = 'minute' | 'day';

/**
 * Reads a 429 error body: whether the per-minute or the per-day quota ran out,
 * and how many seconds Gemini suggests waiting (RetryInfo.retryDelay).
 */
function getQuotaInfo(error: unknown): {
  scope: QuotaScope;
  retryAfterSeconds?: number;
} {
  const msg = error instanceof Error ? error.message : String(error);
  const scope: QuotaScope = /PerDay/i.test(msg) ? 'day' : 'minute';
  const delayMatch =
    msg.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/) ||
    msg.match(/retry in (\d+(?:\.\d+)?)\s*s/i);
  const retryAfterSeconds = delayMatch
    ? Math.ceil(Number(delayMatch[1]))
    : undefined;
  return { scope, retryAfterSeconds };
}

function formatFriendlyGeminiError(error: unknown): {
  status: number;
  message: string;
  quotaScope?: QuotaScope;
  retryAfterSeconds?: number;
} {
  const code = getErrorStatusCode(error);
  if (code === 503) {
    return {
      status: 503,
      message:
        'Gemini 伺服器目前暫時流量過高（503），系統已自動重試但仍忙碌中，請稍候幾秒後再點擊「立即重試」。',
    };
  }
  if (code === 429) {
    const { scope, retryAfterSeconds } = getQuotaInfo(error);
    if (scope === 'day') {
      return {
        status: 429,
        quotaScope: 'day',
        message:
          '今日 Gemini 免費額度已用完（每日上限），美國太平洋時間午夜後恢復，約為台灣時間下午 3～4 點。',
      };
    }
    return {
      status: 429,
      quotaScope: 'minute',
      retryAfterSeconds: retryAfterSeconds ?? 30,
      message: `Gemini 每分鐘額度暫時用完（429），約 ${retryAfterSeconds ?? 30} 秒後即可再試。`,
    };
  }
  const raw = error instanceof Error ? error.message : '無法生成衛教包，請稍後再試。';
  return { status: 500, message: raw };
}

interface GeneratePackagePayload {
  careSetting?: CareSetting;
  departmentId: DepartmentId;
  departmentNameZh: string;
  selectedTemplates: EducationTemplate[];
  selectedMedications?: MedicationTemplate[];
  customMedications?: CustomMedicationInput[];
  followUpAppointment?: FollowUpAppointment;
  customNotesZh: string;
  targetLanguage: TargetLanguage;
  originUrl?: string;
}

interface GeminiPackageOutput {
  packageTitleTranslated: string;
  packageTitleZh: string;
  summaryTranslated: string;
  summaryZh: string;
  customNotesTranslated?: string;
  followUpNoteTranslated?: string;
  customMedicationsTranslated?: Array<{
    id: string;
    nameTranslated: string;
    colorTranslated?: string;
    frequencyTranslated: string;
    mealTimingLabelTranslated: string;
    instructionTranslated: string;
    precautionTranslated: string;
  }>;
  careSteps: Array<{
    stepNumber: number;
    illustrationKey: IllustrationKey;
    sceneId?: string;
    titleTranslated: string;
    titleZh: string;
    bodyTranslated: string;
    bodyZh: string;
    warningHighlightTranslated?: string;
    warningHighlightZh?: string;
  }>;
  teachBackQuiz: Array<{
    questionTranslated: string;
    questionZh: string;
    optionsTranslated: string[];
    optionsZh: string[];
    correctIndex: number;
    explanationTranslated: string;
    explanationZh: string;
  }>;
}

function isOutputInExpectedLanguage(
  parsed: GeminiPackageOutput,
  targetLanguage: TargetLanguage,
): boolean {
  const sampleText = [
    parsed.packageTitleTranslated,
    parsed.summaryTranslated,
    parsed.customNotesTranslated,
    ...(parsed.careSteps || []).flatMap((s) => [s.titleTranslated, s.bodyTranslated]),
    ...(parsed.teachBackQuiz || []).map((q) => q.questionTranslated),
  ]
    .filter(Boolean)
    .join(' ');

  if (!sampleText.trim()) return false;

  switch (targetLanguage) {
    case 'vi':
      return /[ăâđêôơưàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i.test(
        sampleText,
      );
    case 'th':
      return /[\u0E00-\u0E7F]/.test(sampleText);
    case 'id':
      return /\b(yang|dan|atau|tidak|jangan|untuk|dengan|mata|obat|dokter|perawat|setelah|hari|air|cuci|tangan|luka|minum)\b/i.test(
        sampleText,
      );
    case 'en':
    default:
      return /[a-zA-Z]{3,}/.test(sampleText);
  }
}

const LANGUAGE_DIRECTIVES: Record<TargetLanguage, string> = {
  vi: '必須完全使用「道地越南語（Tiếng Việt）」，包含完整越南語聲調與字母符號（如 ă, â, đ, ê, ô, ơ, ư）。絕對不可輸出英文或中文！',
  id: '必須完全使用「道地印尼語（Bahasa Indonesia）」。絕對不可輸出英文或中文！',
  th: '必須完全使用「道地泰語（ภาษาไทย）」，使用泰文文字書寫。絕對不可輸出英文或中文！',
  en: '必須使用淺顯易懂的「日常英語（English）」。',
};

const TTS_LANGUAGE_MAP: Record<string, string> = {
  'vi-vn': 'Vietnamese (Tiếng Việt)',
  'id-id': 'Indonesian (Bahasa Indonesia)',
  'th-th': 'Thai (ภาษาไทย)',
  'en-us': 'English',
  'zh-tw': 'Traditional Chinese (Taiwan Mandarin)',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Retrieve package by ID (for QR scanning across tabs or smartphones)
  app.get('/api/packages/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const found = packageStore.get(id);
    if (!found) {
      res.status(404).json({ error: '找不到此衛教包編號，請確認 QR Code 是否有效。' });
      return;
    }
    res.json(found);
  });

  // Sync a locally stored package to server memory
  app.post('/api/packages', (req: Request, res: Response) => {
    const pkg = req.body as PatientPackage;
    if (!pkg || !pkg.id) {
      res.status(400).json({ error: 'Invalid patient package payload.' });
      return;
    }
    packageStore.set(pkg.id, pkg);
    res.json(pkg);
  });

  // Update Teach-Back comprehension quiz result
  app.patch('/api/packages/:id/teachback', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const existing = packageStore.get(id);
    if (!existing) {
      res.status(404).json({ error: 'Package not found in server store.' });
      return;
    }
    const result = req.body as TeachBackResult;
    const updated: PatientPackage = {
      ...existing,
      teachBackResult: result,
    };
    packageStore.set(id, updated);
    res.json(updated);
  });

  // Generate plain-language, translated patient education package via Gemini 4 Hydrogen
  app.post('/api/packages/generate', async (req: Request, res: Response) => {
    try {
      const body = req.body as GeneratePackagePayload;
      const careSetting: CareSetting =
        body.careSetting === 'inpatient' ? 'inpatient' : 'home';
      const selectedTemplates = Array.isArray(body.selectedTemplates)
        ? body.selectedTemplates
        : [];
      const selectedMedications = Array.isArray(body.selectedMedications)
        ? body.selectedMedications
        : [];
      const customMedications = Array.isArray(body.customMedications)
        ? body.customMedications.filter((m) => m && m.nameZh?.trim())
        : [];
      const rawFollowUp =
        body.followUpAppointment && body.followUpAppointment.date?.trim()
          ? body.followUpAppointment
          : undefined;
      const customNotesZh = String(body.customNotesZh || '').trim();
      const targetLanguage = body.targetLanguage || 'vi';
      const departmentId = body.departmentId || 'ophthalmology';
      const departmentNameZh = body.departmentNameZh || '臨床照護';

      if (
        selectedTemplates.length === 0 &&
        selectedMedications.length === 0 &&
        customMedications.length === 0 &&
        !customNotesZh
      ) {
        res.status(400).json({
          error: '請至少勾選一項科別處置、核對用藥或輸入護理師個別化醫囑。',
        });
        return;
      }

      const ai = getGeminiClient();
      const languageLabel = LANGUAGE_NAMES[targetLanguage];
      const languageDirective = LANGUAGE_DIRECTIVES[targetLanguage];

      const sourceSections = selectedTemplates
        .map(
          (tpl, idx) =>
            `[模板 ${idx + 1}] ${tpl.titleZh}（預設插畫鍵：${tpl.illustrationKey}）\n原文：${tpl.clinicalSourceText}`,
        )
        .join('\n\n');

      const medicationSections = selectedMedications
        .map(
          (med, idx) =>
            `[核對藥品 ${idx + 1}] ${med.nameZh}｜頻率：${med.frequencyZh}｜用法：${med.instructionZh}｜注意：${med.precautionZh}`,
        )
        .join('\n');

      const customMedicationSections = customMedications
        .map(
          (med, idx) =>
            `[護理師補充藥品 ${idx + 1}] id=${med.id}｜藥名：${med.nameZh}｜顏色外觀：${med.colorZh || '依藥袋實際顏色'}｜頻率：${med.frequencyZh}｜飯前後：${med.mealTiming}｜用法：${med.instructionZh}｜注意：${med.precautionZh || '請遵照護理師說明'}`,
        )
        .join('\n');

      const followUpSection = rawFollowUp
        ? `回診日期：${rawFollowUp.date} ${rawFollowUp.time || '09:00'}｜科別：${rawFollowUp.departmentNameZh || departmentNameZh}｜回診備註：${rawFollowUp.noteZh || `${departmentNameZh}回診檢查`}`
        : '無指定回診日';

      const candidateScenes = getScenesForTemplates(
        selectedTemplates.map((t) => t.id),
      );
      const sceneCatalog = candidateScenes
        .map((scene) => `- ${scene.id}：${scene.labelZh}`)
        .join('\n');

      const careSettingContext =
        careSetting === 'inpatient'
          ? '【照護情境】：住院觀察中（病患目前在病房住院，請強調住院安全守則、不自行下床防跌、不自行亂吃外面藥物、點滴或傷口異常立即通知護理師）。'
          : '【照護情境】：門診／出院返家（病患將返家自行照護，請強調居家步驟、按時用藥習慣，以及「何時必須立即回診或掛急診」的紅框警示）。';

      const prompt = `
你是一位極具同理心且專業的醫院雙語衛教護理師。請將以下台灣醫院的專業醫療衛教內容、核對醫囑用藥與護理師補充叮嚀，進行「健康識能白話降維」（讓國小五年級程度也能輕鬆看懂、沒有艱澀醫學術語），並精準翻譯成 ${languageLabel}，同時保留簡明對照的繁體中文（台灣用語）。

${careSettingContext}
【科別】：${departmentNameZh}
【目標語言】：${languageLabel}
【語言強制規範】：所有 *Translated 欄位（包含 packageTitleTranslated、summaryTranslated、customNotesTranslated、followUpNoteTranslated、customMedicationsTranslated 每一項、careSteps 內每一項的 titleTranslated / bodyTranslated / warningHighlightTranslated，以及 teachBackQuiz 內每一題的 questionTranslated / optionsTranslated / explanationTranslated）${languageDirective}

【醫護勾選之衛教內容】：
${sourceSections || '（本次未勾選預設模板，請依據核對用藥或護理師個別化醫囑撰寫）'}

【本次核對常見用藥】：
${medicationSections || '無'}

【本次護理師手動補充藥品】：
${customMedicationSections || '無'}

【回診預約資訊】：
${followUpSection}

【護理師個別化補充叮嚀】：
${customNotesZh || '無額外補充'}

請務必遵守以下規範：
1. 若有提供「護理師個別化補充叮嚀」，務必將該叮嚀白話翻譯成 ${languageLabel} 並填入 customNotesTranslated；若無額外補充則留空字串。
2. 若有提供「本次護理師手動補充藥品」，務必在 customMedicationsTranslated 陣列中針對每筆 id 輸出白話的 ${languageLabel} 翻譯（包含 nameTranslated、colorTranslated、frequencyTranslated、mealTimingLabelTranslated、instructionTranslated、precautionTranslated）；若無則輸出空陣列。
3. 若有提供「回診預約資訊」，務必將回診科別與備註白話翻譯成 ${languageLabel} 並填入 followUpNoteTranslated；若無則留空字串。
4. 產生 3 到 6 個具體、有順序的「照護步驟 (careSteps)」，每個步驟只講一件事，步驟說明要口語、親切、可直接照做。提到藥品時請一律使用白話俗稱（如「口服止痛藥」、「抗生素眼藥水」、「胃藥」、「退燒藥水」、「外用消炎藥膏」），不要出現艱澀化學藥品全名或英文學名。
4. illustrationKey 只能從以下字串擇一，請依該步驟內容挑最貼切的：'eye_care'（眼睛照護、點眼藥）、'wound_care'（傷口換藥、引流管）、'medication_guide'（一般用藥）、'diabetes_care'（血糖監測、降血糖藥、低血糖急救）、'blood_pressure'（血壓量測、降血壓藥）、'surgery_prep'（手術前禁食、術前準備）、'fever_peds'（發燒、補水、腸胃炎）。
4-1. sceneId 是該步驟的專屬插圖，請從下方【步驟插圖清單】挑「畫面最符合這一步在做什麼」的一個 id，每個步驟都要選不同的 sceneId，同一份衛教包不可重複；如果清單裡真的沒有合適的，就填空字串。
【步驟插圖清單】：
${sceneCatalog}
5. 若該步驟有絕對禁忌或緊急警訊（例如不可揉眼、不可泡水、低血糖急救、何時該立即回診/通知護理師），請填入 warningHighlightTranslated（使用 ${languageLabel}）與 warningHighlightZh（使用繁體中文）；若無則可留空字串。
6. 在底部設計 2 題「Teach-Back 理解防錯小測驗 (teachBackQuiz)」，題目必須緊扣剛剛的衛教重點或用藥安全，每題提供 3 個選項，並註明正確選項索引 (0, 1, 或 2) 與答錯時要顯示的溫暖正確解析。
7. 嚴格依照 JSON Schema 輸出，不要包含額外 markdown 標記。
`.trim();

      const translatedFieldNote = `MUST be written strictly in ${languageLabel}. Do NOT write in English unless target language is English, and do NOT write in Chinese.`;
      const zhFieldNote = 'Written in plain Traditional Chinese (繁體中文).';

      const generationConfig = {
        systemInstruction: `You are a clinical patient-education specialist converting dense medical instructions into warm, 5th-grade plain-language ${languageLabel} care steps and Teach-Back safety quizzes. CRITICAL RULE: Every single *Translated field in your JSON output MUST be written strictly in ${languageLabel}, never in English (unless the target language itself is English) and never in Chinese.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            packageTitleTranslated: {
              type: Type.STRING,
              description: translatedFieldNote,
            },
            packageTitleZh: { type: Type.STRING, description: zhFieldNote },
            summaryTranslated: {
              type: Type.STRING,
              description: translatedFieldNote,
            },
            summaryZh: { type: Type.STRING, description: zhFieldNote },
            customNotesTranslated: {
              type: Type.STRING,
              description: `Plain-language translation of the nurse custom note. ${translatedFieldNote}`,
            },
            followUpNoteTranslated: {
              type: Type.STRING,
              description: `Plain-language translation of the follow-up clinic appointment note. ${translatedFieldNote}`,
            },
            customMedicationsTranslated: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  nameTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  colorTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  frequencyTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  mealTimingLabelTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  instructionTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  precautionTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                },
                required: [
                  'id',
                  'nameTranslated',
                  'colorTranslated',
                  'frequencyTranslated',
                  'mealTimingLabelTranslated',
                  'instructionTranslated',
                  'precautionTranslated',
                ],
              },
            },
            careSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  illustrationKey: { type: Type.STRING },
                  sceneId: {
                    type: Type.STRING,
                    description:
                      'One id from the step illustration list that best matches this step. Must be different for every step; empty string if none fits.',
                  },
                  titleTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  titleZh: { type: Type.STRING, description: zhFieldNote },
                  bodyTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  bodyZh: { type: Type.STRING, description: zhFieldNote },
                  warningHighlightTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  warningHighlightZh: {
                    type: Type.STRING,
                    description: zhFieldNote,
                  },
                },
                required: [
                  'stepNumber',
                  'illustrationKey',
                  'titleTranslated',
                  'titleZh',
                  'bodyTranslated',
                  'bodyZh',
                ],
              },
            },
            teachBackQuiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  questionZh: { type: Type.STRING, description: zhFieldNote },
                  optionsTranslated: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.STRING,
                      description: translatedFieldNote,
                    },
                  },
                  optionsZh: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING, description: zhFieldNote },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanationTranslated: {
                    type: Type.STRING,
                    description: translatedFieldNote,
                  },
                  explanationZh: {
                    type: Type.STRING,
                    description: zhFieldNote,
                  },
                },
                required: [
                  'questionTranslated',
                  'questionZh',
                  'optionsTranslated',
                  'optionsZh',
                  'correctIndex',
                  'explanationTranslated',
                  'explanationZh',
                ],
              },
            },
          },
          required: [
            'packageTitleTranslated',
            'packageTitleZh',
            'summaryTranslated',
            'summaryZh',
            'careSteps',
            'teachBackQuiz',
          ],
        },
      };

      const generateWithModel = async (
        model: string,
        contentsPrompt: string,
        attempts: number,
      ): Promise<GeminiPackageOutput> => {
        const result = await withGeminiRetry(
          () =>
            ai.models.generateContent({
              model,
              contents: contentsPrompt,
              config: generationConfig,
            }),
          attempts,
        );
        const text = (result.text || '').trim();
        if (!text) {
          throw new Error('Gemini returned an empty response.');
        }
        return JSON.parse(text) as GeminiPackageOutput;
      };

      let parsed: GeminiPackageOutput;
      try {
        parsed = await generateWithModel(PRIMARY_TEXT_MODEL, prompt, 3);
      } catch (primaryError) {
        if (!isTransientGeminiError(primaryError)) {
          throw primaryError;
        }
        console.warn(
          `${PRIMARY_TEXT_MODEL} temporarily unavailable (status ${getErrorStatusCode(primaryError) ?? 'unknown'}), falling back to ${FALLBACK_TEXT_MODEL}`,
        );
        try {
          parsed = await generateWithModel(FALLBACK_TEXT_MODEL, prompt, 2);
        } catch (fallbackError) {
          // Report the primary model's error (e.g. its 429 retry delay), not the fallback's.
          console.warn(
            `${FALLBACK_TEXT_MODEL} also failed (status ${getErrorStatusCode(fallbackError) ?? 'unknown'})`,
          );
          throw primaryError;
        }
      }

      // Guard against model drifting into English when non-English targetLanguage is requested
      if (!isOutputInExpectedLanguage(parsed, targetLanguage)) {
        console.warn(
          `Generated output drifted from expected language (${targetLanguage}). Re-generating with strict language correction.`,
        );
        const correctivePrompt = `${prompt}\n\n【極重要修正要求】：上一次輸出誤用了英文，請務必將所有 *Translated 欄位完全改寫為「${languageLabel}」，不可出現英文句子！`;
        try {
          const retried = await generateWithModel(
            PRIMARY_TEXT_MODEL,
            correctivePrompt,
            2,
          );
          if (isOutputInExpectedLanguage(retried, targetLanguage)) {
            parsed = retried;
          } else {
            const fallbackRetried = await generateWithModel(
              FALLBACK_TEXT_MODEL,
              correctivePrompt,
              2,
            );
            parsed = fallbackRetried;
          }
        } catch {
          const fallbackRetried = await generateWithModel(
            FALLBACK_TEXT_MODEL,
            correctivePrompt,
            2,
          );
          parsed = fallbackRetried;
        }
      }

      const packageId = generateShortPackageId();
      const baseOrigin =
        body.originUrl ||
        process.env.APP_URL ||
        `${req.protocol}://${req.get('host')}`;
      const qrShareUrl = `${baseOrigin.replace(/\/$/, '')}/?package=${packageId}`;

      const allowedKeys: IllustrationKey[] = [
        'eye_care',
        'wound_care',
        'medication_guide',
        'diabetes_care',
        'blood_pressure',
        'surgery_prep',
        'fever_peds',
      ];
      const fallbackIllustration: IllustrationKey =
        selectedTemplates[0]?.illustrationKey || 'eye_care';

      const candidateSceneIds = new Set(candidateScenes.map((s) => s.id));
      const usedSceneIds = new Set<string>();

      const normalizedSteps: CareStep[] = (parsed.careSteps || []).map(
        (step, idx) => {
          const requestedScene = step.sceneId?.trim()
            ? STEP_SCENE_MAP.get(step.sceneId.trim())
            : undefined;
          // Only accept a scene that was offered for these templates and not used by an earlier step.
          const scene =
            requestedScene &&
            candidateSceneIds.has(requestedScene.id) &&
            !usedSceneIds.has(requestedScene.id)
              ? requestedScene
              : undefined;
          if (scene) usedSceneIds.add(scene.id);

          return {
            stepNumber: idx + 1,
            illustrationKey: scene
              ? scene.category
              : allowedKeys.includes(step.illustrationKey)
                ? step.illustrationKey
                : fallbackIllustration,
            ...(scene ? { sceneId: scene.id } : {}),
            titleTranslated: step.titleTranslated,
            titleZh: step.titleZh,
            bodyTranslated: step.bodyTranslated,
            bodyZh: step.bodyZh,
            warningHighlightTranslated:
              step.warningHighlightTranslated?.trim() || undefined,
            warningHighlightZh: step.warningHighlightZh?.trim() || undefined,
          };
        },
      );

      const normalizedQuiz: TeachBackQuestion[] = (parsed.teachBackQuiz || [])
        .slice(0, 2)
        .map((q, idx) => {
          const safeOptsCount = Math.max(2, q.optionsTranslated?.length || 3);
          const boundedIndex =
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex < safeOptsCount
              ? q.correctIndex
              : 0;
          return {
            id: `${packageId}-q${idx + 1}`,
            questionTranslated: q.questionTranslated,
            questionZh: q.questionZh,
            optionsTranslated: q.optionsTranslated,
            optionsZh: q.optionsZh,
            correctIndex: boundedIndex,
            explanationTranslated: q.explanationTranslated,
            explanationZh: q.explanationZh,
          };
        });

      const customMedMap = new Map(
        (parsed.customMedicationsTranslated || []).map((item) => [item.id, item]),
      );

      const prescribedMedications: PrescribedMedication[] = [
        ...selectedMedications.map((med) => {
          const localized =
            med.translations?.[targetLanguage] || med.translations?.en;
          return {
            id: med.id,
            nameZh: med.nameZh,
            nameTranslated: localized?.name || med.nameZh,
            colorZh: med.colorZh,
            colorTranslated: localized?.color || med.colorZh,
            colorHex: med.colorHex,
            formType: med.formType,
            mealTiming: med.mealTiming,
            frequencyZh: med.frequencyZh,
            frequencyTranslated: localized?.frequencyLabel || med.frequencyZh,
            mealTimingLabelTranslated:
              localized?.mealTimingLabel || med.frequencyZh,
            scheduleSlots: med.scheduleSlots,
            durationDays: med.defaultDays || 5,
            instructionZh: med.instructionZh,
            instructionTranslated: localized?.instruction || med.instructionZh,
            precautionZh: med.precautionZh,
            precautionTranslated: localized?.precaution || med.precautionZh,
          };
        }),
        ...customMedications.map((med) => {
          const tr = customMedMap.get(med.id);
          return {
            id: med.id,
            nameZh: med.nameZh,
            nameTranslated: tr?.nameTranslated || med.nameZh,
            ...(med.colorZh?.trim()
              ? {
                  colorZh: med.colorZh.trim(),
                  colorTranslated:
                    tr?.colorTranslated?.trim() || med.colorZh.trim(),
                  ...(med.colorHex ? { colorHex: med.colorHex } : {}),
                }
              : {}),
            formType: med.formType,
            mealTiming: med.mealTiming,
            frequencyZh: med.frequencyZh,
            frequencyTranslated: tr?.frequencyTranslated || med.frequencyZh,
            mealTimingLabelTranslated:
              tr?.mealTimingLabelTranslated || med.frequencyZh,
            scheduleSlots: med.scheduleSlots,
            durationDays: med.durationDays || 5,
            instructionZh: med.instructionZh,
            instructionTranslated: tr?.instructionTranslated || med.instructionZh,
            precautionZh: med.precautionZh || '請按護理師或藥袋說明使用。',
            precautionTranslated:
              tr?.precautionTranslated ||
              med.precautionZh ||
              tr?.instructionTranslated ||
              med.nameZh,
          };
        }),
      ];

      const followUpAppointment: FollowUpAppointment | undefined = rawFollowUp
        ? {
            date: rawFollowUp.date.trim(),
            time: (rawFollowUp.time || '09:00').trim(),
            departmentNameZh: rawFollowUp.departmentNameZh || departmentNameZh,
            ...(rawFollowUp.noteZh?.trim()
              ? { noteZh: rawFollowUp.noteZh.trim() }
              : { noteZh: `${departmentNameZh}回診檢查` }),
            ...(parsed.followUpNoteTranslated?.trim()
              ? { noteTranslated: parsed.followUpNoteTranslated.trim() }
              : {}),
          }
        : undefined;

      const createdPackage: PatientPackage = {
        id: packageId,
        createdAt: new Date().toISOString(),
        careSetting,
        departmentId,
        departmentNameZh,
        selectedTemplateIds: selectedTemplates.map((t) => t.id),
        customNotesZh,
        customNotesTranslated:
          customNotesZh && parsed.customNotesTranslated?.trim()
            ? parsed.customNotesTranslated.trim()
            : undefined,
        targetLanguage,
        packageTitleTranslated: parsed.packageTitleTranslated,
        packageTitleZh: parsed.packageTitleZh,
        summaryTranslated: parsed.summaryTranslated,
        summaryZh: parsed.summaryZh,
        careSteps: normalizedSteps,
        ...(prescribedMedications.length > 0
          ? { medications: prescribedMedications }
          : {}),
        ...(followUpAppointment ? { followUpAppointment } : {}),
        teachBackQuiz: normalizedQuiz,
        teachBackResult: {
          attempts: 0,
          passed: false,
          selectedAnswers: {},
        },
        qrShareUrl,
      };

      packageStore.set(packageId, createdPackage);
      res.json(createdPackage);
    } catch (error) {
      console.error('Error generating patient package:', error);
      const formatted = formatFriendlyGeminiError(error);
      res.status(formatted.status).json({
        error: formatted.message,
        ...(formatted.quotaScope ? { quotaScope: formatted.quotaScope } : {}),
        ...(formatted.retryAfterSeconds
          ? { retryAfterSeconds: formatted.retryAfterSeconds }
          : {}),
      });
    }
  });

  // Multilingual Text-to-Speech via Gemini 3.8 Flash Lite TTS
  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const text = String(req.body?.text || '').trim();
      const bcp47 = String(req.body?.bcp47 || '').toLowerCase().trim();
      const rawLangName = String(req.body?.languageName || 'Vietnamese');
      const languageName = TTS_LANGUAGE_MAP[bcp47] || rawLangName;

      if (!text) {
        res.status(400).json({ error: 'Text is required for TTS.' });
        return;
      }

      const ai = getGeminiClient('v1beta');
      const response = await withGeminiRetry(
        () =>
          ai.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style: `Speak strictly in ${languageName}. Warm, calm, patient-friendly hospital nurse speaking clearly at a gentle pace.`,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          }),
        3,
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'TTS model returned empty audio.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (error) {
      console.error('Gemini TTS error:', error);
      const formatted = formatFriendlyGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Vite dev middleware or production static assets
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediBridge Lingua server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
