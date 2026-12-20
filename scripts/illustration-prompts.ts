/**
 * 產生「插圖生圖清單」：npm run illustrations:list
 *
 * 讀取 src/data/stepIllustrations.ts 的插圖庫，逐張列出檔名、畫面說明與英文生圖提示詞，
 * 並檢查 src/assets/illustrations/steps/ 裡哪些圖已經放好，輸出到 docs/插圖生圖清單.md。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { EDUCATION_TEMPLATES } from '../src/data/clinicalData';
import {
  STEP_SCENES,
  STEP_SCENE_STYLE_PROMPT,
  type StepScene,
} from '../src/data/stepIllustrations';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imageDir = path.join(root, 'src/assets/illustrations/steps');
const outFile = path.join(root, 'docs/插圖生圖清單.md');

const existing = new Set(
  (fs.existsSync(imageDir) ? fs.readdirSync(imageDir) : [])
    .filter((f) => /\.(png|webp|jpe?g)$/i.test(f))
    .map((f) => f.replace(/\.[a-z]+$/i, '')),
);

const groups: Array<{ title: string; scenes: StepScene[] }> = [
  {
    title: '通用（任何衛教包都可能用到）',
    scenes: STEP_SCENES.filter((s) => s.templateIds.length === 0),
  },
  ...EDUCATION_TEMPLATES.map((tpl) => ({
    title: `${tpl.departmentNameZh}｜${tpl.titleZh}`,
    // 列在第一個對應的模板底下，避免共用圖重複出現
    scenes: STEP_SCENES.filter((s) => s.templateIds[0] === tpl.id),
  })),
].filter((g) => g.scenes.length > 0);

const done = STEP_SCENES.filter((s) => existing.has(s.id)).length;

const lines: string[] = [
  '# 插圖生圖清單',
  '',
  '> 這份檔案由 `npm run illustrations:list` 自動產生，請不要手動修改；要新增或調整插圖，請改 `src/data/stepIllustrations.ts` 後重新執行。',
  '',
  `目前進度：**${done} / ${STEP_SCENES.length}** 張已完成（✅ 已放圖、⬜ 尚未放圖）。`,
  '還沒放圖的步驟，病人端會自動使用原本的手繪插畫，所以可以分批慢慢補。',
  '',
  '## 怎麼做',
  '',
  '1. 用任一款生圖工具（ChatGPT、Gemini App、Bing Image Creator 等），把下面每張圖的「完整提示詞」整段貼上。',
  '2. 圖片比例選 **4:3 橫式**，建議 1200×900 左右。',
  '3. 存成 **PNG**（或 WebP / JPG），**檔名必須和每張圖標示的「檔名」相同**（副檔名可以是 .png、.webp 或 .jpg），放到 `src/assets/illustrations/steps/`。',
  '4. 重新執行 `npm run illustrations:list`，確認該張變成 ✅。',
  '',
  '## 放圖前請檢查',
  '',
  '- 圖中**沒有文字或亂碼字母**（數字只允許提示詞裡指定的，例如 15、38）。',
  '- 醫療細節正確：例如點眼藥時瓶口沒有碰到眼睛、禁止的動作有畫上紅色禁止符號。',
  '- 人物、物品不會讓病人誤會（例如藥丸顏色不要像特定藥品）。',
  '- 整套圖的顏色與風格接近；若某張差太多，可以重新生成。',
  '- 檔案不要太大（建議 500 KB 以下），手機掃 QR Code 開啟時才會快。',
  '',
  '## 共通風格（已包含在每張的完整提示詞裡）',
  '',
  '```',
  STEP_SCENE_STYLE_PROMPT,
  '```',
  '',
];

for (const group of groups) {
  lines.push(`## ${group.title}`, '');
  for (const scene of group.scenes) {
    const status = existing.has(scene.id) ? '✅' : '⬜';
    lines.push(
      `### ${status} ${scene.labelZh}`,
      '',
      `- 檔名：\`${scene.id}.png\``,
      '- 完整提示詞：',
      '',
      '```',
      `${scene.promptEn} ${STEP_SCENE_STYLE_PROMPT}`,
      '```',
      '',
    );
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, lines.join('\n'), 'utf8');
console.log(
  `已更新 ${path.relative(root, outFile)}：${done}/${STEP_SCENES.length} 張插圖已完成。`,
);
