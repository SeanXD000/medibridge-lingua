import type { IllustrationKey } from '../types/clinical';

/**
 * 步驟級插圖庫：每個照護步驟可以對應一張專屬插圖。
 *
 * - Gemini 產生衛教包時，會依步驟敘述從這份清單挑一個 sceneId（同一份衛教包不重複）。
 * - 圖檔放在 src/assets/illustrations/steps/<id>.png（也接受 .webp / .jpg），檔名＝id。
 * - 還沒放圖的 scene，病人端會自動改用 category 對應的手繪 SVG 插畫。
 * - 生圖提示詞清單由 `npm run illustrations:list` 產生到 docs/插圖生圖清單.md。
 */
export interface StepScene {
  id: string;
  /** 沒有圖檔時改用的手繪插畫類別，也是這張圖所屬的照護類別 */
  category: IllustrationKey;
  /** 給 Gemini 與護理師看的中文說明：這張圖畫的是什麼 */
  labelZh: string;
  /** 英文生圖提示詞（只描述畫面內容，共通風格見 STEP_SCENE_STYLE_PROMPT） */
  promptEn: string;
  /** 主要對應的衛教模板；空陣列代表通用圖，任何衛教包都可以選 */
  templateIds: string[];
}

/** 所有圖共用的風格描述，生圖時接在每張圖的提示詞後面，讓整套圖風格一致 */
export const STEP_SCENE_STYLE_PROMPT =
  'Flat vector health-education illustration, friendly and calm, rounded simple shapes, ' +
  'soft teal (#0F766E) and mint palette with warm coral and yellow accents, very light mint background, ' +
  'Southeast Asian adult patient unless a child is described, clear single action in the center, ' +
  '4:3 landscape, no words, no letters, no captions; only the digits explicitly mentioned may appear.';

export const STEP_SCENES: StepScene[] = [
  // ── 通用 ─────────────────────────────────────────────
  {
    id: 'general-hand-wash',
    category: 'medication_guide',
    labelZh: '用肥皂與清水洗手並擦乾（換藥、點藥前）',
    promptEn: 'Two hands washing with soap foam under a running tap, a clean towel hanging beside the sink.',
    templateIds: [],
  },
  {
    id: 'general-call-nurse',
    category: 'surgery_prep',
    labelZh: '住院中有不舒服，按床邊呼叫鈴找護理師',
    promptEn: 'A patient lying in a hospital bed pressing a red call button on a cord; a friendly nurse with a cap walking toward the bed.',
    templateIds: [],
  },
  {
    id: 'general-emergency-return',
    category: 'medication_guide',
    labelZh: '出現危險警訊，立即回醫院急診',
    promptEn: 'A worried patient with a family member hurrying toward a hospital entrance with a large red cross sign and an ambulance parked nearby.',
    templateIds: [],
  },
  {
    id: 'general-follow-up-visit',
    category: 'medication_guide',
    labelZh: '依預約日期回診，讓醫師檢查',
    promptEn: 'A wall calendar with one day circled in teal, next to a smiling doctor in a white coat greeting a patient at a clinic desk.',
    templateIds: [],
  },
  {
    id: 'general-pill-schedule',
    category: 'medication_guide',
    labelZh: '每天固定時間吃藥，早晚各一次',
    promptEn: 'A seven-compartment weekly pill organizer, a glass of water, and two small clock icons showing a sunrise and a moon.',
    templateIds: [],
  },
  {
    id: 'general-no-heavy-lifting',
    category: 'wound_care',
    labelZh: '術後避免提重物、劇烈運動',
    promptEn: 'A patient lifting a heavy cardboard box, with a large red prohibition circle and slash over the box.',
    templateIds: [],
  },
  {
    id: 'general-fall-prevention',
    category: 'surgery_prep',
    labelZh: '住院中不要自己下床，需要時請家人或護理師陪同',
    promptEn: 'A hospital bed with raised side rails; a nurse supporting the patient by the arm as they slowly stand up, non-slip slippers on the floor.',
    templateIds: [],
  },

  // ── 眼科：白內障術後 ────────────────────────────────
  {
    id: 'eye-shield-sleep',
    category: 'eye_care',
    labelZh: '睡覺時戴上護眼罩，避免睡夢中揉到眼睛',
    promptEn: 'A person sleeping peacefully on a pillow wearing a clear plastic eye shield taped over one eye, small moon and stars above.',
    templateIds: ['oph-cataract-postop'],
  },
  {
    id: 'eye-wipe-face',
    category: 'eye_care',
    labelZh: '用濕毛巾擦臉，不讓生水潑進眼睛',
    promptEn: 'A person gently wiping their cheek with a damp face towel while keeping eyes closed; a water splash from a tap crossed out with a red slash.',
    templateIds: ['oph-cataract-postop'],
  },
  {
    id: 'eye-no-bending',
    category: 'eye_care',
    labelZh: '不要彎腰低頭、不要提重物，避免眼壓升高',
    promptEn: 'A person bending deeply forward to pick something up, crossed out with a red prohibition sign; beside it the same person standing upright, relaxed, with a green check mark.',
    templateIds: ['oph-cataract-postop'],
  },
  {
    id: 'eye-emergency-signs',
    category: 'eye_care',
    labelZh: '眼睛劇痛、視力突然變差或大量分泌物，立即回急診',
    promptEn: 'A close-up of a very red, painful eye with lightning-bolt pain lines and a blurry view, next to a hospital emergency sign with a red cross.',
    templateIds: ['oph-cataract-postop'],
  },

  // ── 眼科：眼藥水點法 ────────────────────────────────
  {
    id: 'eye-drop-technique',
    category: 'eye_care',
    labelZh: '頭往後仰、拉下眼瞼，滴一滴藥水，瓶口不碰眼睛',
    promptEn: 'Side view of a person tilting the head back, one finger gently pulling down the lower eyelid, an eye-drop bottle held above the eye with one drop falling; a small gap clearly visible between bottle tip and eye.',
    templateIds: ['oph-antibiotic-drops'],
  },
  {
    id: 'eye-drop-interval',
    category: 'eye_care',
    labelZh: '兩種眼藥水之間要間隔 5 分鐘；先點藥水再點藥膏',
    promptEn: 'Two different eye-drop bottles (one teal cap, one coral cap) with a round timer between them showing the digit 5, and an eye-ointment tube placed last in the row.',
    templateIds: ['oph-antibiotic-drops'],
  },
  {
    id: 'eye-close-after-drop',
    category: 'eye_care',
    labelZh: '點藥後輕輕閉眼一分鐘，不要用力眨眼或揉眼',
    promptEn: 'A calm person sitting with eyes gently closed, a small one-minute sand timer beside them; an inset of a hand rubbing an eye crossed out with a red slash.',
    templateIds: ['oph-antibiotic-drops'],
  },

  // ── 眼科：視網膜術後 ────────────────────────────────
  {
    id: 'eye-face-down-posture',
    category: 'eye_care',
    labelZh: '依醫囑維持趴睡（俯臥）或指定側躺姿勢',
    promptEn: 'A person lying face-down on a bed with the forehead resting on a donut-shaped face pillow, arms relaxed, a soft clock on the wall.',
    templateIds: ['oph-retina-posture'],
  },
  {
    id: 'eye-no-flying',
    category: 'eye_care',
    labelZh: '眼內氣體吸收前，不可搭飛機或上高山',
    promptEn: 'An airplane and a tall snowy mountain, both covered by red prohibition circles, with a small eye icon containing a bubble in the corner.',
    templateIds: ['oph-retina-posture'],
  },

  // ── 外科：傷口換藥 ──────────────────────────────────
  {
    id: 'wound-check-signs',
    category: 'wound_care',
    labelZh: '觀察傷口有沒有紅、腫、熱、痛或流膿',
    promptEn: 'A magnifying glass held over a stitched wound on a forearm; small icons around it showing redness, swelling, heat waves and a pain lightning bolt.',
    templateIds: ['sur-wound-dressing'],
  },
  {
    id: 'wound-clean-spiral',
    category: 'wound_care',
    labelZh: '棉棒沾生理食鹽水，由傷口中心往外畫圈擦拭',
    promptEn: 'A cotton swab dipped in a saline bottle, cleaning a stitched wound with a dotted spiral arrow moving outward from the center.',
    templateIds: ['sur-wound-dressing'],
  },
  {
    id: 'wound-new-gauze',
    category: 'wound_care',
    labelZh: '等皮膚風乾後，蓋上新的無菌紗布並貼上紙膠',
    promptEn: 'Hands placing a fresh square of white sterile gauze over a wound on a forearm and securing it with strips of breathable paper tape.',
    templateIds: ['sur-wound-dressing'],
  },
  {
    id: 'wound-no-soaking',
    category: 'wound_care',
    labelZh: '拆線前不可泡澡、泡溫泉，改用擦澡',
    promptEn: 'A bathtub and a hot-spring pool both crossed out with red prohibition signs; beside them a person taking a sponge bath with the bandaged area kept dry, green check mark.',
    templateIds: ['sur-wound-dressing'],
  },

  // ── 外科：引流管 ────────────────────────────────────
  {
    id: 'drain-secure-below',
    category: 'wound_care',
    labelZh: '引流球固定在衣服上、低於傷口，避免拉扯或壓折管子',
    promptEn: 'A patient standing with a soft drainage bulb safety-pinned to their shirt below the abdominal wound, the tube hanging in a smooth loop without kinks.',
    templateIds: ['sur-drain-care'],
  },
  {
    id: 'drain-empty-record',
    category: 'wound_care',
    labelZh: '引流球脹到一半就倒掉，並記錄引流量與顏色',
    promptEn: 'Hands emptying a drainage bulb into a measuring cup, next to a simple notebook chart with color dots and tick marks.',
    templateIds: ['sur-drain-care'],
  },
  {
    id: 'drain-color-warning',
    category: 'wound_care',
    labelZh: '引流液應由紅轉淡黃；突然大量鮮血或混濁膿液要立即回院',
    promptEn: 'A row of four small vials fading from dark red to light pink to clear pale yellow with a green check, and a separate vial of bright red with a red warning triangle.',
    templateIds: ['sur-drain-care'],
  },

  // ── 外科：盲腸炎術前 ────────────────────────────────
  {
    id: 'preop-fasting',
    category: 'surgery_prep',
    labelZh: '手術前禁食禁水（連開水、口香糖都不行）',
    promptEn: 'A plate of food, a glass of water and a pack of chewing gum, all crossed out with a big red prohibition sign, next to a clock face.',
    templateIds: ['sur-appendectomy-preop'],
  },
  {
    id: 'preop-no-heat-pack',
    category: 'surgery_prep',
    labelZh: '肚子痛時不要熱敷、按摩，也不要自己吃止痛藥或瀉藥',
    promptEn: 'A hot-water bottle on a belly, a massaging hand and a pill blister pack, each crossed out with a red slash; a patient lying in bed holding their lower right abdomen.',
    templateIds: ['sur-appendectomy-preop'],
  },
  {
    id: 'preop-remove-items',
    category: 'surgery_prep',
    labelZh: '取下假牙、眼鏡、隱形眼鏡、首飾與指甲油，換上手術衣',
    promptEn: 'A small tray holding dentures, eyeglasses, a contact-lens case, a ring and a necklace, next to a folded light-blue hospital surgical gown.',
    templateIds: ['sur-appendectomy-preop'],
  },
  {
    id: 'preop-consent',
    category: 'surgery_prep',
    labelZh: '聽醫師說明後，簽署手術與麻醉同意書',
    promptEn: 'A doctor in a white coat explaining with a clipboard while the patient signs a document with a pen, both seated, calm expressions.',
    templateIds: ['sur-appendectomy-preop'],
  },

  // ── 外科：闌尾切除術後 ──────────────────────────────
  {
    id: 'postop-diet-steps',
    category: 'wound_care',
    labelZh: '術後先少量喝水，再依序吃流質、軟質、一般飲食',
    promptEn: 'Four items in a row connected by arrows: a small cup of water, a bowl of clear soup, a bowl of rice porridge, and a normal plate of rice and vegetables.',
    templateIds: ['sur-appendectomy-postop'],
  },
  {
    id: 'postop-early-walking',
    category: 'wound_care',
    labelZh: '術後一兩天就在家人陪同下慢慢下床走動',
    promptEn: 'A patient in a hospital gown walking slowly down a bright corridor, holding the arm of a family member, a small green footprints trail behind them.',
    templateIds: ['sur-appendectomy-postop', 'sur-cholecystectomy-postop'],
  },
  {
    id: 'postop-pillow-cough',
    category: 'wound_care',
    labelZh: '咳嗽、打噴嚏或起身時，用枕頭或雙手輕壓傷口',
    promptEn: 'A seated patient hugging a soft pillow firmly against the abdomen while coughing, small cough puff lines near the mouth.',
    templateIds: ['sur-appendectomy-postop', 'sur-hernia-postop'],
  },
  {
    id: 'postop-fever-warning',
    category: 'wound_care',
    labelZh: '發燒、傷口紅腫流膿、肚子越來越痛或一直吐，要立即回院',
    promptEn: 'A thermometer showing the digits 38, a reddened swollen bandaged wound, and a person holding a painful belly, with a red warning triangle.',
    templateIds: ['sur-appendectomy-postop'],
  },

  // ── 外科：膽囊切除術後 ──────────────────────────────
  {
    id: 'chole-low-fat-meals',
    category: 'wound_care',
    labelZh: '少量多餐、低油飲食；避免油炸、肥肉、奶油與濃湯',
    promptEn: 'Left: small plates of steamed fish, vegetables and rice with a green check. Right: fried chicken, fatty pork and a creamy soup crossed out in red.',
    templateIds: ['sur-cholecystectomy-postop'],
  },
  {
    id: 'chole-shoulder-ache',
    category: 'wound_care',
    labelZh: '腹腔鏡術後肩膀痠痛是常見現象，多走動會慢慢改善',
    promptEn: 'A person touching an aching shoulder with soft wavy lines, then walking comfortably with a small smile, a curved arrow showing improvement.',
    templateIds: ['sur-cholecystectomy-postop'],
  },
  {
    id: 'chole-jaundice-warning',
    category: 'wound_care',
    labelZh: '皮膚或眼白變黃、尿像濃茶色，要立即回院',
    promptEn: 'A close-up of an eye with a yellow-tinted white part, a hand with yellowish skin, and a cup of dark tea-colored urine sample, with a red warning triangle.',
    templateIds: ['sur-cholecystectomy-postop'],
  },

  // ── 外科：疝氣修補術後 ──────────────────────────────
  {
    id: 'hernia-prevent-constipation',
    category: 'wound_care',
    labelZh: '多喝水、多吃蔬菜水果預防便秘，解便不要太用力',
    promptEn: 'A large glass of water, a bowl of green vegetables, a banana, an apple and a papaya arranged together with a green check mark.',
    templateIds: ['sur-hernia-postop'],
  },
  {
    id: 'hernia-ice-pack',
    category: 'wound_care',
    labelZh: '術後兩天內用毛巾包冰袋冰敷，每次約 15 分鐘',
    promptEn: 'An ice pack wrapped in a striped towel resting on the lower groin area of a person lying down, with a small timer showing the digits 15.',
    templateIds: ['sur-hernia-postop'],
  },
  {
    id: 'hernia-bulge-warning',
    category: 'wound_care',
    labelZh: '腫塊再突出推不回去、劇痛或無法排尿，要立即回院',
    promptEn: 'A simple body outline with a bulge in the lower groin highlighted by a red circle and pain lines, next to a red warning triangle and a hospital icon.',
    templateIds: ['sur-hernia-postop'],
  },

  // ── 內科：糖尿病 ────────────────────────────────────
  {
    id: 'dm-pill-with-meal',
    category: 'diabetes_care',
    labelZh: '依藥袋在餐前或隨餐吃降血糖藥；那一餐沒吃就不要吃藥',
    promptEn: 'A bowl of rice and a plate of vegetables with a pill and a glass of water beside them (green check); an empty plate with a pill crossed out in red.',
    templateIds: ['med-diabetes-hypo'],
  },
  {
    id: 'dm-hypo-symptoms',
    category: 'diabetes_care',
    labelZh: '冒冷汗、手抖、心跳快、頭暈、很餓，可能是低血糖',
    promptEn: 'A person with sweat drops on the forehead, trembling hands shown with motion lines, a racing heart icon, dizzy swirl above the head and a rumbling stomach.',
    templateIds: ['med-diabetes-hypo'],
  },
  {
    id: 'dm-15-rule',
    category: 'diabetes_care',
    labelZh: '低血糖 15 法則：吃 15 公克糖（3 顆方糖或半杯果汁），15 分鐘後再測',
    promptEn: 'Three sugar cubes, half a glass of orange juice and a spoon of honey, with a round timer showing the digits 15 and a glucose meter.',
    templateIds: ['med-diabetes-hypo'],
  },
  {
    id: 'dm-no-chocolate-milk',
    category: 'diabetes_care',
    labelZh: '低血糖急救不要用巧克力或牛奶（油脂吸收太慢）',
    promptEn: 'A chocolate bar and a carton of milk crossed out with red slashes, beside sugar cubes and juice with a green check mark.',
    templateIds: ['med-diabetes-hypo'],
  },
  {
    id: 'dm-check-glucose',
    category: 'diabetes_care',
    labelZh: '用血糖機扎手指量血糖並記錄',
    promptEn: 'A fingertip with a small drop of blood touching a test strip in a handheld glucose meter, a small logbook beside it.',
    templateIds: ['med-diabetes-hypo'],
  },

  // ── 內科：高血壓 ────────────────────────────────────
  {
    id: 'bp-daily-pill',
    category: 'blood_pressure',
    labelZh: '降血壓藥每天固定時間吃，血壓正常了也不能自己停藥',
    promptEn: 'A morning breakfast table with a pill and a glass of water, a sunrise clock, and an empty pill bottle being thrown away crossed out in red.',
    templateIds: ['med-hypertension-722'],
  },
  {
    id: 'bp-722-measure',
    category: 'blood_pressure',
    labelZh: '722 原則：連續 7 天、早晚 2 次、每次量 2 遍',
    promptEn: 'A seated person measuring blood pressure with an arm cuff at a table, a weekly calendar with seven columns each marked with a sun and a moon.',
    templateIds: ['med-hypertension-722'],
  },
  {
    id: 'bp-slow-standing',
    category: 'blood_pressure',
    labelZh: '起床先在床邊坐一分鐘再慢慢站起來，預防頭暈跌倒',
    promptEn: 'Three-panel sequence: a person lying in bed, then sitting on the edge of the bed with a small one-minute timer, then standing up slowly holding the bed frame.',
    templateIds: ['med-hypertension-722'],
  },

  // ── 兒科：發燒 ──────────────────────────────────────
  {
    id: 'fever-temperature',
    category: 'fever_peds',
    labelZh: '耳溫或肛溫超過 38 度就是發燒',
    promptEn: 'A parent gently measuring a young child’s temperature with an ear thermometer whose screen shows the digits 38.',
    templateIds: ['ped-fever-guide'],
  },
  {
    id: 'fever-light-clothes-fluids',
    category: 'fever_peds',
    labelZh: '穿輕便透氣衣物、保持通風，多次補充溫開水',
    promptEn: 'A young child in a light T-shirt sitting in a bright room with an open window and a gentle fan, holding a small cup of water.',
    templateIds: ['ped-fever-guide'],
  },
  {
    id: 'fever-no-alcohol-wrap',
    category: 'fever_peds',
    labelZh: '不要用酒精擦身體，也不要穿太多衣服捂汗',
    promptEn: 'A bottle of rubbing alcohol and a child bundled in thick blankets, both crossed out with red prohibition signs.',
    templateIds: ['ped-fever-guide'],
  },
  {
    id: 'fever-med-interval',
    category: 'fever_peds',
    labelZh: '退燒藥兩次之間至少間隔 4～6 小時，不可混用多種退燒藥',
    promptEn: 'A bottle of children’s fever syrup with a dosing cup, and a clock with an arc showing a 4 to 6 hour gap marked by the digits 4 and 6.',
    templateIds: ['ped-fever-guide'],
  },
  {
    id: 'fever-danger-signs',
    category: 'fever_peds',
    labelZh: '精神很差、呼吸急促、嘴唇發紫、抽搐，或 3 個月以下嬰兒發燒，立即急診',
    promptEn: 'A very sleepy limp child in a parent’s arms with bluish lips and fast-breathing lines, next to a red warning triangle and an ambulance.',
    templateIds: ['ped-fever-guide'],
  },

  // ── 兒科：腸胃炎 ────────────────────────────────────
  {
    id: 'gastro-ors-spoon',
    category: 'fever_peds',
    labelZh: '用小湯匙少量多次喝口服電解質液，不要一次大口灌',
    promptEn: 'A parent giving a child a small spoonful of oral rehydration solution from a cup; a large gulping glass crossed out in red in the corner.',
    templateIds: ['ped-gastro-hydration'],
  },
  {
    id: 'gastro-bland-food',
    category: 'fever_peds',
    labelZh: '不吐後先吃白稀飯、吐司、蘋果泥；暫時不喝牛奶、不吃油炸',
    promptEn: 'Left: a bowl of plain rice porridge, a slice of toast and a small bowl of apple puree with a green check. Right: milk, french fries and spicy food crossed out in red.',
    templateIds: ['ped-gastro-hydration'],
  },
  {
    id: 'gastro-dehydration-signs',
    category: 'fever_peds',
    labelZh: '6～8 小時沒有尿、哭沒有眼淚、嘴唇乾裂、很想睡，要立即回診',
    promptEn: 'A tired child with dry cracked lips crying without tears, an empty dry diaper, and a clock, with a red warning triangle.',
    templateIds: ['ped-gastro-hydration'],
  },
];

export const STEP_SCENE_MAP: ReadonlyMap<string, StepScene> = new Map(
  STEP_SCENES.map((scene) => [scene.id, scene]),
);

/** 依勾選的模板挑出適合的插圖（模板專屬圖＋通用圖），用來縮短給 Gemini 的清單 */
export function getScenesForTemplates(templateIds: string[]): StepScene[] {
  const selected = new Set(templateIds);
  return STEP_SCENES.filter(
    (scene) =>
      scene.templateIds.length === 0 ||
      scene.templateIds.some((id) => selected.has(id)),
  );
}
