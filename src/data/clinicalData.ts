import type {
  CommunicationCard,
  DepartmentMeta,
  EducationTemplate,
  IllustrationKey,
  LanguageOption,
  MedicationTemplate,
} from '../types/clinical';

// Legacy photo assets from the AI Studio export. Every key is now drawn as an
// SVG scene in components/CareIllustrations.tsx; these photos are only used if
// a key has no scene.
export const ILLUSTRATION_ASSETS: Partial<Record<IllustrationKey, string>> = {
  eye_care: '/src/assets/images/clinical_eye_care_1795511438480.jpg',
  wound_care: '/src/assets/images/clinical_wound_care_1795511438643.jpg',
  medication_guide: '/src/assets/images/clinical_medication_guide_1795511439024.jpg',
  fever_peds: '/src/assets/images/clinical_fever_peds_1795511439924.jpg',
};

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'vi',
    nameZh: '越南語',
    nativeName: 'Tiếng Việt',
    bcp47: 'vi-VN',
    shortLabel: 'VN · 越南語',
  },
  {
    code: 'id',
    nameZh: '印尼語',
    nativeName: 'Bahasa Indonesia',
    bcp47: 'id-ID',
    shortLabel: 'ID · 印尼語',
  },
  {
    code: 'th',
    nameZh: '泰語',
    nativeName: 'ภาษาไทย',
    bcp47: 'th-TH',
    shortLabel: 'TH · 泰語',
  },
  {
    code: 'en',
    nameZh: '英語',
    nativeName: 'English',
    bcp47: 'en-US',
    shortLabel: 'EN · 英語',
  },
];

export const DEPARTMENTS: DepartmentMeta[] = [
  {
    id: 'ophthalmology',
    nameZh: '眼科',
    englishName: 'Ophthalmology',
    summaryZh: '白內障術後護眼、眼藥水點滴規範與網膜術後姿勢照護',
    defaultIllustration: 'eye_care',
  },
  {
    id: 'surgery',
    nameZh: '一般外科',
    englishName: 'General Surgery',
    summaryZh: '無菌傷口換藥清潔、防水敷料與引流管居家觀察',
    defaultIllustration: 'wound_care',
  },
  {
    id: 'internal_med',
    nameZh: '內科慢性病',
    englishName: 'Internal Medicine',
    summaryZh: '口服降血糖藥與低血糖急救、高血壓規律用藥與居家量測',
    defaultIllustration: 'medication_guide',
  },
  {
    id: 'emergency_peds',
    nameZh: '急診兒科',
    englishName: 'Emergency & Pediatrics',
    summaryZh: '兒童發燒退燒藥間隔、急性腸胃炎補水與脫水警訊識別',
    defaultIllustration: 'fever_peds',
  },
];

export const EDUCATION_TEMPLATES: EducationTemplate[] = [
  {
    id: 'oph-cataract-postop',
    departmentId: 'ophthalmology',
    departmentNameZh: '眼科',
    titleZh: '白內障術後照護須知',
    subtitleZh: '護眼罩佩戴 · 避免進水與揉眼 · 一週禁提重物',
    clinicalSourceText:
      '白內障微創手術後兩週內請維持鋁製或透明護眼罩保護患眼，睡眠時務必貼妥防止誤揉。術後一週內洗臉請使用濕毛巾擦拭，嚴禁生水直接潑濺眼睛或低頭洗髮。避免彎腰低頭超過九十度、劇烈咳嗽、用力解便或提舉超過三公斤重物，以免眼壓升高影響人工水晶體穩定。若出現突發性劇烈眼痛、視力驟降、眼白大片泛紅或大量黃綠色分泌物，須立即返院急診檢查。',
    illustrationKey: 'eye_care',
    estimatedSteps: 4,
    updatedAt: '2026-11-20',
  },
  {
    id: 'oph-antibiotic-drops',
    departmentId: 'ophthalmology',
    departmentNameZh: '眼科',
    titleZh: '抗生素與消炎眼藥水點法',
    subtitleZh: '手部清潔 · 瓶口不碰睫毛 · 雙藥間隔五分鐘',
    clinicalSourceText:
      '點眼藥水前請先以肥皂與清水徹底洗手並擦乾。頭微後仰，用乾淨手指輕輕將下眼瞼往下拉開形成小袋，將藥水懸空滴入下結膜囊內一滴即可，瓶口切勿觸碰眼球或睫毛以防細菌污染。若同時開立多種眼藥水，每種藥水之間須間隔至少五分鐘；若同時有藥水與眼藥膏，應先點眼藥水，等待五分鐘後再點眼藥膏。點藥後可輕閉雙眼一分鐘，切勿用力眨眼或揉眼。',
    illustrationKey: 'eye_care',
    estimatedSteps: 4,
    updatedAt: '2026-11-20',
  },
  {
    id: 'oph-retina-posture',
    departmentId: 'ophthalmology',
    departmentNameZh: '眼科',
    titleZh: '視網膜術後姿勢與氣體禁忌',
    subtitleZh: '依醫囑維持俯臥姿勢 · 氣體吸收前禁搭飛機',
    clinicalSourceText:
      '玻璃體切除術合併眼內灌注醫療氣體者，出院後須嚴格配合醫師指定之俯臥（趴睡）或側躺姿勢，讓氣泡上浮壓迫視網膜裂孔促進貼合。在眼內氣體尚未完全吸收消散前（通常約四至八週），絕對禁止搭乘飛機或前往高海拔山區，因氣壓下降會導致眼內氣體膨脹並引發危險性高眼壓。請依預約日期定期回診讓眼科醫師確認氣泡剩餘比例。',
    illustrationKey: 'eye_care',
    estimatedSteps: 3,
    updatedAt: '2026-11-18',
  },
  {
    id: 'sur-wound-dressing',
    departmentId: 'surgery',
    departmentNameZh: '一般外科',
    titleZh: '手術傷口無菌清潔換藥',
    subtitleZh: '生理食鹽水由內往外擦拭 · 保持乾燥勿泡水',
    clinicalSourceText:
      '換藥前請先洗淨雙手。輕柔移除舊敷料，觀察傷口周圍是否出現紅、腫、熱、痛或滲出膿液。使用無菌棉棒沾取生理食鹽水，以傷口縫線為中心由內往外螺旋狀輕拭清潔，不可來回反覆塗抹。清潔後待皮膚自然風乾，覆蓋上新的無菌紗布並以透氣紙膠固定。拆線前洗澡請採擦澡或使用醫師許可之防水敷料，切勿將傷口浸泡於浴缸或溪水溫泉中。',
    illustrationKey: 'wound_care',
    estimatedSteps: 4,
    updatedAt: '2026-11-19',
  },
  {
    id: 'sur-drain-care',
    departmentId: 'surgery',
    departmentNameZh: '一般外科',
    titleZh: '居家引流管照護與紀錄',
    subtitleZh: '防止管路拉扯折疊 · 每日記錄引流量與顏色',
    clinicalSourceText:
      '請將引流球固定於低於傷口位置之衣物上，避免管路受壓折疊或起身走動時拉扯脫落。每當引流球膨脹超過一半時應傾倒排空，並按壓球體恢復負壓抽吸狀態，同時每日固定時間記錄引流液顏色與毫升數。正常引流液應逐漸由鮮紅轉為淡紅或清澈淡黃；若突然出現大量鮮血、混濁惡臭膿液、管路滑脫或發燒超過攝氏三十八度，請立即返院處置。',
    illustrationKey: 'wound_care',
    estimatedSteps: 3,
    updatedAt: '2026-11-15',
  },
  {
    id: 'sur-appendectomy-preop',
    departmentId: 'surgery',
    departmentNameZh: '一般外科',
    titleZh: '急性闌尾炎（盲腸炎）手術前準備',
    subtitleZh: '依醫囑禁食禁水 · 不可熱敷腹部 · 疼痛加劇立即告知',
    clinicalSourceText:
      '手術前請依醫囑開始禁食禁水，通常為術前六至八小時，連開水、口香糖與糖果都不可以吃，以免麻醉時嘔吐嗆到肺部。腹痛期間請勿自行熱敷肚子、按摩腹部或服用止痛藥與瀉藥，以免掩蓋病情或使發炎的闌尾破裂。手術前請取下假牙、眼鏡、隱形眼鏡、戒指項鍊等首飾並卸除指甲油，換上手術衣，並由醫師說明後簽署手術與麻醉同意書。若腹痛突然變得劇烈、擴散到整個肚子、肚子變硬，或出現發燒畏寒，請立即按呼叫鈴通知護理師。',
    illustrationKey: 'surgery_prep',
    estimatedSteps: 4,
    updatedAt: '2026-12-19',
  },
  {
    id: 'sur-appendectomy-postop',
    departmentId: 'surgery',
    departmentNameZh: '一般外科',
    titleZh: '闌尾切除術後照護',
    subtitleZh: '漸進式進食 · 早期下床活動 · 一個月內避免提重物',
    clinicalSourceText:
      '術後依醫師指示從少量喝水開始，沒有噁心嘔吐再漸進改為流質、軟質，最後恢復一般飲食。術後當天或隔天即可在家人陪同下慢慢下床走動，促進腸胃蠕動，減少腸沾黏與肺部感染。咳嗽、打噴嚏或起身時，可用枕頭或雙手輕壓傷口，減輕疼痛。出院後一個月內避免提超過五公斤的重物及劇烈運動。若發燒超過攝氏三十八度、傷口紅腫流膿、肚子越來越痛、持續嘔吐，或無法排氣排便，請立即返院就醫。',
    illustrationKey: 'wound_care',
    estimatedSteps: 4,
    updatedAt: '2026-12-19',
  },
  {
    id: 'sur-cholecystectomy-postop',
    departmentId: 'surgery',
    departmentNameZh: '一般外科',
    titleZh: '膽囊切除術後飲食與照護',
    subtitleZh: '少量多餐低油飲食 · 肩膀痠痛多會自行緩解 · 黃疸立即返診',
    clinicalSourceText:
      '膽囊切除後一至兩個月內，請採少量多餐、低油飲食，避免油炸食物、肥肉、動物皮、奶油與濃湯，再依身體狀況慢慢恢復一般飲食。初期若有腹脹或排便較稀屬於常見現象，通常會逐漸改善。腹腔鏡手術後若感到肩膀痠痛，多為手術時打入腹腔的氣體刺激所致，數天內會自行緩解，可多下床走動幫助改善。若出現皮膚或眼白變黃、尿液顏色變深像茶、發燒畏寒，或右上腹劇烈疼痛，請立即返院就醫。',
    illustrationKey: 'wound_care',
    estimatedSteps: 4,
    updatedAt: '2026-12-19',
  },
  {
    id: 'sur-hernia-postop',
    departmentId: 'surgery',
    departmentNameZh: '一般外科',
    titleZh: '腹股溝疝氣修補術後照護',
    subtitleZh: '六週內避免提重物與用力 · 預防便秘 · 腫塊再突出立即返診',
    clinicalSourceText:
      '術後六週內請避免提超過五公斤的重物、劇烈運動，以及解便時過度用力，以免疝氣復發。請多喝水、多吃蔬菜水果預防便秘。咳嗽或打噴嚏時，可用手輕壓傷口位置保護。鼠蹊部或陰囊出現輕微腫脹、瘀青屬常見現象，術後兩天內可用毛巾包冰袋冰敷，每次約十五分鐘。若腫塊再次突出且推不回去、傷口劇烈疼痛、發燒，或無法排尿，請立即返院就醫。',
    illustrationKey: 'wound_care',
    estimatedSteps: 4,
    updatedAt: '2026-12-19',
  },
  {
    id: 'med-diabetes-hypo',
    departmentId: 'internal_med',
    departmentNameZh: '內科慢性病',
    titleZh: '口服降血糖藥與低血糖急救',
    subtitleZh: '依處方餐前或隨餐服藥 · 15 法則急救低血糖',
    clinicalSourceText:
      '請嚴格依照藥袋指示於餐前或隨餐服用降血糖藥物，若該餐未進食請勿自行服藥，以免血糖過低。若出現冒冷汗、心跳加速、手抖、頭暈或極度飢餓感，代表可能發生低血糖，若意識清醒請立即執行「15 法則」：攝取十五公克速效糖分（如三顆方糖、半杯含糖果汁或一湯匙蜂蜜），靜坐十五分鐘後再測血糖。切勿用巧克力或牛奶急救，因油脂吸收太慢。若症狀未改善或昏迷請立刻送急診。',
    illustrationKey: 'diabetes_care',
    estimatedSteps: 4,
    updatedAt: '2026-11-21',
  },
  {
    id: 'med-hypertension-722',
    departmentId: 'internal_med',
    departmentNameZh: '內科慢性病',
    titleZh: '高血壓規律服藥與 722 量測',
    subtitleZh: '切勿自行停藥 · 居家血壓記錄與防跌倒',
    clinicalSourceText:
      '降血壓藥物須每日固定時間規律服用，即使居家測量血壓恢復正常也不可擅自減藥或停藥，否則容易引發反彈性血壓飆高增加中風風險。建議採用「722 原則」量測血壓：連續七天、早晚兩時段（起床後與睡前）、每次間隔一分鐘量兩回取平均。服藥後起身變換姿勢請放慢速度，先在床邊坐一分鐘再站立，預防姿勢性低血壓頭暈跌倒。',
    illustrationKey: 'blood_pressure',
    estimatedSteps: 3,
    updatedAt: '2026-11-17',
  },
  {
    id: 'ped-fever-guide',
    departmentId: 'emergency_peds',
    departmentNameZh: '急診兒科',
    titleZh: '兒童發燒居家觀察與退燒用藥',
    subtitleZh: '兩次退燒藥至少間隔四至六小時 · 警訊立即就醫',
    clinicalSourceText:
      '耳溫或肛溫超過攝氏三十八度屬於發燒。發燒時請保持室內通風與穿著輕便透氣衣物，鼓勵多次補充溫開水或電解質水，切勿使用酒精擦拭身體或穿過多厚衣捂汗。口服退燒藥或退燒塞劑兩次使用須間隔至少四至六小時，不可同時混用多種退燒藥導致過量。若退燒後仍精神萎靡、呼吸急促、嘴唇發紫、抽搐或三個月以下嬰兒發燒，應立即前往急診就醫。',
    illustrationKey: 'fever_peds',
    estimatedSteps: 4,
    updatedAt: '2026-11-22',
  },
  {
    id: 'ped-gastro-hydration',
    departmentId: 'emergency_peds',
    departmentNameZh: '急診兒科',
    titleZh: '急性腸胃炎飲食與脫水警訊',
    subtitleZh: '少量多次補充電解質 · 暫避奶類與油炸食物',
    clinicalSourceText:
      '嘔吐或腹瀉期間最重要的照護是預防脫水。建議每次以小湯匙少量多次飲用藥局販售之口服電解質液，切勿一次大口猛灌白開水或高糖運動飲料，以免再度誘發嘔吐。待嘔吐緩解後可先從白稀飯、吐司、蘋果泥等清淡食物少量試吃，暫時避開牛奶、乳製品及油膩辛辣食物。若超過六至八小時無尿、哭泣沒有眼淚、嘴唇乾裂或精神極度嗜睡，請立刻返診打點滴。',
    illustrationKey: 'fever_peds',
    estimatedSteps: 3,
    updatedAt: '2026-11-16',
  },
];

export const QUICK_NURSE_NOTES: string[] = [
  '請於三天後上午回診檢查傷口',
  '眼藥水每日四次，睡前請點藥膏',
  '拆線前患部絕對不可碰水或浸泡',
  '若有劇烈疼痛或發燒請立即來電或掛急診',
];

export const COMMUNICATION_CARDS: CommunicationCard[] = [
  // 🏥 Inpatient Mode Cards
  {
    id: 'inp-iv-pain',
    careSetting: 'inpatient',
    urgency: 'urgent',
    iconKey: 'iv_drip',
    categoryZh: '點滴不適',
    zh: '點滴部位會痛',
    zhSpeech: '護理師您好，我的點滴部位現在會痛，請幫我檢查一下。',
    translations: {
      vi: 'Chỗ truyền dịch bị đau',
      id: 'Area infus terasa sakit',
      th: 'บริเวณสายน้ำเกลือเจ็บ',
      en: 'My IV drip site hurts',
    },
  },
  {
    id: 'inp-wound-pain',
    careSetting: 'inpatient',
    urgency: 'urgent',
    iconKey: 'wound_pain',
    categoryZh: '緊急感受',
    zh: '傷口很痛',
    zhSpeech: '護理師您好，我的傷口現在很痛，請幫幫我。',
    translations: {
      vi: 'Vết thương của tôi rất đau',
      id: 'Luka saya terasa sangat sakit',
      th: 'แผลของฉันปวดมาก',
      en: 'My wound hurts very much',
    },
  },
  {
    id: 'inp-restroom',
    careSetting: 'inpatient',
    urgency: 'routine',
    iconKey: 'restroom',
    categoryZh: '生活需求',
    zh: '我想上廁所',
    zhSpeech: '護理師您好，我現在想上廁所，請協助我。',
    translations: {
      vi: 'Tôi muốn đi vệ sinh',
      id: 'Saya ingin ke toilet',
      th: 'ฉันต้องการเข้าห้องน้ำ',
      en: 'I need to use the restroom',
    },
  },
  {
    id: 'inp-dizzy',
    careSetting: 'inpatient',
    urgency: 'urgent',
    iconKey: 'dizzy',
    categoryZh: '緊急感受',
    zh: '我頭暈想吐',
    zhSpeech: '護理師您好，我現在覺得頭暈而且想吐，很不舒服。',
    translations: {
      vi: 'Tôi bị chóng mặt và buồn nôn',
      id: 'Saya merasa pusing dan mual',
      th: 'ฉันรู้สึกเวียนหัวและคลื่นไส้',
      en: 'I feel dizzy and nauseous',
    },
  },
  {
    id: 'inp-meal-time',
    careSetting: 'inpatient',
    urgency: 'routine',
    iconKey: 'meal_time',
    categoryZh: '飲食確認',
    zh: '請問幾點可以吃東西 / 喝水？',
    zhSpeech: '護理師您好，請問我現在或幾點可以吃東西和喝水呢？',
    translations: {
      vi: 'Mấy giờ tôi có thể ăn hoặc uống nước?',
      id: 'Jam berapa saya boleh makan atau minum?',
      th: 'กี่โมงฉันถึงจะกินอาหารหรือดื่มน้ำได้?',
      en: 'What time may I eat or drink water?',
    },
  },
  {
    id: 'inp-family',
    careSetting: 'inpatient',
    urgency: 'routine',
    iconKey: 'family',
    categoryZh: '家屬聯繫',
    zh: '請幫我聯絡家人',
    zhSpeech: '護理師您好，請幫我聯絡我的家人。',
    translations: {
      vi: 'Xin hãy giúp tôi liên lạc với gia đình',
      id: 'Tolong hubungi keluarga saya',
      th: 'กรุณาช่วยติดต่อครอบครัวของฉัน',
      en: 'Please help me contact my family',
    },
  },

  // 🏠 Home / Outpatient Mode Cards
  {
    id: 'home-post-surgery',
    careSetting: 'home',
    urgency: 'routine',
    iconKey: 'surgery_info',
    categoryZh: '就醫／領藥提示',
    zh: '我剛動完手術（請給診所或藥局看）',
    zhSpeech: '您好，我最近剛動完手術，目前正在恢復中，請幫我確認用藥與照護。',
    translations: {
      vi: 'Tôi vừa mới phẫu thuật xong (Đưa cho phòng khám / nhà thuốc xem)',
      id: 'Saya baru saja menjalani operasi (Tunjukkan ke klinik / apotek)',
      th: 'ฉันเพิ่งผ่าตัดมา (แสดงให้คลินิกหรือร้านยาดู)',
      en: 'I recently had surgery (Show clinic or pharmacy)',
    },
  },
  {
    id: 'home-wound-fever',
    careSetting: 'home',
    urgency: 'urgent',
    iconKey: 'fever_alert',
    categoryZh: '異常警訊',
    zh: '我的傷口紅腫發燒',
    zhSpeech: '您好，我的傷口出現紅腫而且發燒，我需要盡快看醫師檢查。',
    translations: {
      vi: 'Vết thương của tôi bị sưng đỏ và sốt',
      id: 'Luka saya bengkak merah dan saya demam',
      th: 'แผลของฉันบวมแดงและมีไข้',
      en: 'My wound is red, swollen, and I have a fever',
    },
  },
  {
    id: 'home-family-employer',
    careSetting: 'home',
    urgency: 'routine',
    iconKey: 'family',
    categoryZh: '緊急聯繫',
    zh: '請幫我聯絡家人或雇主',
    zhSpeech: '您好，我需要協助，請幫我聯絡我的家人或雇主。',
    translations: {
      vi: 'Xin hãy giúp tôi liên lạc với gia đình hoặc chủ lao động',
      id: 'Tolong hubungi keluarga atau majikan saya',
      th: 'กรุณาช่วยติดต่อครอบครัวหรือนายจ้างของฉัน',
      en: 'Please help me contact my family or employer',
    },
  },
  {
    id: 'home-ambulance',
    careSetting: 'home',
    urgency: 'urgent',
    iconKey: 'ambulance',
    categoryZh: '緊急救援',
    zh: '我需要叫救護車 (119)',
    zhSpeech: '緊急狀況！我現在非常不舒服，請幫我撥打 119 叫救護車！',
    translations: {
      vi: 'Tôi cần gọi xe cấp cứu (119)',
      id: 'Saya perlu memanggil ambulans (119)',
      th: 'ฉันต้องการเรียกรถพยาบาล (119)',
      en: 'I need an ambulance right now (119)',
    },
  },
];

export interface MedicationColorPreset {
  labelZh: string;
  hex: string;
}

export const MEDICATION_COLOR_PRESETS: MedicationColorPreset[] = [
  { labelZh: '白色', hex: '#FFFFFF' },
  { labelZh: '黃色', hex: '#FACC15' },
  { labelZh: '粉紅色', hex: '#F472B6' },
  { labelZh: '藍色', hex: '#3B82F6' },
  { labelZh: '綠色', hex: '#22C55E' },
  { labelZh: '橘色', hex: '#FB923C' },
  { labelZh: '紅黃膠囊', hex: '#F59E0B' },
  { labelZh: '透明乳白', hex: '#E2E8F0' },
];

export const MEDICATION_TEMPLATES: MedicationTemplate[] = [
  {
    id: 'med-oph-antibiotic-drops',
    departmentIds: ['ophthalmology'],
    nameZh: '抗生素眼藥水（預防眼睛感染）',
    colorZh: '藍蓋透明瓶',
    colorHex: '#2563EB',
    formType: 'drops',
    mealTiming: 'fixed_schedule',
    frequencyZh: '早、中、晚、睡前（每日 4 次）',
    scheduleSlots: ['morning', 'noon', 'evening', 'bedtime'],
    defaultDays: 7,
    instructionZh: '每次在開刀或生病的眼睛點 1 滴，點藥前請先洗淨雙手，瓶口不要碰到睫毛或眼睛。',
    precautionZh: '如果有另一瓶眼藥水，兩瓶之間至少要等 5 分鐘再點。',
    translations: {
      vi: {
        name: 'Thuốc nhỏ mắt kháng sinh (Phòng nhiễm trùng)',
        color: 'Lọ trong nắp xanh dương',
        frequencyLabel: 'Sáng, trưa, tối và trước khi ngủ (4 lần/ngày)',
        mealTimingLabel: 'Nhỏ đúng giờ quy định',
        instruction:
          'Nhỏ 1 giọt vào mắt đang điều trị mỗi lần. Rửa tay sạch trước khi nhỏ và không để đầu lọ chạm vào mắt hoặc lông mi.',
        precaution:
          'Nếu dùng thêm thuốc nhỏ mắt khác, hãy đợi ít nhất 5 phút giữa hai loại.',
      },
      id: {
        name: 'Obat Tetes Mata Antibiotik (Cegah Infeksi)',
        color: 'Botol bening tutup biru',
        frequencyLabel: 'Pagi, siang, malam, dan sebelum tidur (4 kali/hari)',
        mealTimingLabel: 'Teteskan sesuai jadwal tetap',
        instruction:
          'Teteskan 1 tetes pada mata yang sakit. Cuci tangan sebelum meneteskan dan jangan biarkan ujung botol menyentuh mata.',
        precaution:
          'Jika memakai obat tetes lain, beri jeda minimal 5 menit antar tetesan.',
      },
      th: {
        name: 'ยาหยอดตาฆ่าเชื้อ (ป้องกันตาติดเชื้อ)',
        color: 'ขวดใสฝาสีน้ำเงิน',
        frequencyLabel: 'เช้า กลางวัน เย็น และก่อนนอน (วันละ 4 ครั้ง)',
        mealTimingLabel: 'หยอดตาตรงเวลา',
        instruction:
          'หยอดครั้งละ 1 หยด ล้างมือให้สะอาดก่อนหยอด และระวังอย่าให้ปลายขวดสัมผัสตาหรือขนตา',
        precaution:
          'หากมียาหยอดตาชนิดอื่นร่วมด้วย ให้เว้นระยะห่างกันอย่างน้อย 5 นาที',
      },
      en: {
        name: 'Antibiotic Eye Drops (Prevent Infection)',
        color: 'Clear bottle, blue cap',
        frequencyLabel: 'Morning, noon, evening & bedtime (4 times/day)',
        mealTimingLabel: 'Use on fixed schedule',
        instruction:
          'Place 1 drop in the treated eye. Wash your hands first and do not touch the tip to your eyelashes or eye.',
        precaution:
          'Wait at least 5 minutes before using any other eye drops.',
      },
    },
  },
  {
    id: 'med-oph-steroid-drops',
    departmentIds: ['ophthalmology'],
    nameZh: '消炎眼藥水（減輕眼睛紅腫）',
    colorZh: '紅蓋白瓶',
    colorHex: '#DC2626',
    formType: 'drops',
    mealTiming: 'fixed_schedule',
    frequencyZh: '早、晚各點 1 次（每日 2 次）',
    scheduleSlots: ['morning', 'evening'],
    defaultDays: 7,
    instructionZh: '使用前先輕輕搖晃藥瓶 5 秒，每次點 1 滴後輕輕閉眼 1 分鐘。',
    precautionZh: '請按照醫師說的天數使用，不要自己停藥，也不要和家人共用。',
    translations: {
      vi: {
        name: 'Thuốc nhỏ mắt giảm sưng viêm',
        color: 'Lọ trắng nắp đỏ',
        frequencyLabel: 'Sáng và tối (2 lần/ngày)',
        mealTimingLabel: 'Nhỏ đúng giờ quy định',
        instruction:
          'Lắc nhẹ lọ thuốc khoảng 5 giây trước khi dùng. Nhỏ 1 giọt rồi nhắm mắt nhẹ nhàng trong 1 phút.',
        precaution:
          'Dùng đủ số ngày theo hướng dẫn của bác sĩ, không tự ý ngưng thuốc hoặc dùng chung với người khác.',
      },
      id: {
        name: 'Obat Tetes Mata Pereda Bengkak',
        color: 'Botol putih tutup merah',
        frequencyLabel: 'Pagi dan malam (2 kali/hari)',
        mealTimingLabel: 'Teteskan sesuai jadwal tetap',
        instruction:
          'Kocok botol perlahan selama 5 detik sebelum dipakai. Teteskan 1 tetes lalu pejamkan mata 1 menit.',
        precaution:
          'Gunakan sesuai jumlah hari anjuran dokter; jangan berhenti sendiri atau berbagi obat.',
      },
      th: {
        name: 'ยาหยอดตาลดบวมแดง',
        color: 'ขวดขาวฝาสีแดง',
        frequencyLabel: 'เช้า และ เย็น (วันละ 2 ครั้ง)',
        mealTimingLabel: 'หยอดตาตรงเวลา',
        instruction:
          'เขย่าขวดเบาๆ 5 วินาทีก่อนใช้ หยอด 1 หยดแล้วหลับตาเบาๆ 1 นาที',
        precaution:
          'ใช้ให้ครบตามวันที่แพทย์สั่ง ห้ามหยุดยาเองหรือใช้ร่วมกับผู้อื่น',
      },
      en: {
        name: 'Anti-Swelling Eye Drops',
        color: 'White bottle, red cap',
        frequencyLabel: 'Morning and evening (2 times/day)',
        mealTimingLabel: 'Use on fixed schedule',
        instruction:
          'Shake the bottle gently for 5 seconds before use. Apply 1 drop and gently close your eyes for 1 minute.',
        precaution:
          'Finish the prescribed days; do not stop early or share eye drops with others.',
      },
    },
  },
  {
    id: 'med-painkiller-acetaminophen',
    departmentIds: ['ophthalmology', 'surgery', 'emergency_peds'],
    nameZh: '口服止痛藥',
    colorZh: '白色圓錠',
    colorHex: '#FFFFFF',
    formType: 'tablet',
    mealTiming: 'after_meal',
    frequencyZh: '早、中、晚飯後服用（每日 3 次）',
    scheduleSlots: ['morning', 'noon', 'evening'],
    defaultDays: 5,
    instructionZh: '每次吃 1 顆，飯後配溫開水吞服；如果已經不痛了，可以不用繼續吃。',
    precautionZh: '一天最多吃 4 顆，吃藥期間不要喝酒，也不要自己再吃其他感冒止痛藥。',
    translations: {
      vi: {
        name: 'Thuốc giảm đau uống',
        color: 'Viên tròn màu trắng',
        frequencyLabel: 'Sau bữa sáng, trưa, tối (3 lần/ngày)',
        mealTimingLabel: 'Uống sau ăn',
        instruction:
          'Uống 1 viên với nước ấm sau khi ăn. Nếu không còn đau nữa thì có thể ngưng theo hướng dẫn.',
        precaution:
          'Không uống quá 4 viên mỗi ngày; tránh rượu bia và không uống thêm thuốc cảm giảm đau khác.',
      },
      id: {
        name: 'Obat Pereda Nyeri Minum',
        color: 'Tablet bulat warna putih',
        frequencyLabel: 'Sesudah makan pagi, siang, malam (3 kali/hari)',
        mealTimingLabel: 'Minum sesudah makan',
        instruction:
          'Minum 1 tablet dengan air hangat setelah makan. Jika sudah tidak sakit, boleh dikurangi sesuai anjuran.',
        precaution:
          'Jangan minum lebih dari 4 tablet sehari; hindari alkohol dan jangan campur dengan obat flu pereda nyeri lain.',
      },
      th: {
        name: 'ยาแก้ปวดชนิดกิน',
        color: 'เม็ดกลมสีขาว',
        frequencyLabel: 'หลังอาหารเช้า กลางวัน เย็น (วันละ 3 ครั้ง)',
        mealTimingLabel: 'รับประทานหลังอาหาร',
        instruction:
          'กินครั้งละ 1 เม็ดพร้อมน้ำอุ่นหลังอาหาร หากหายปวดแล้วสามารถหยุดกินได้ตามคำแนะนำ',
        precaution:
          'ห้ามกินเกินวันละ 4 เม็ด งดเครื่องดื่มแอลกอฮอล์ และอย่ากินซ้ำกับยาแก้หวัดแก้ปวดชนิดอื่น',
      },
      en: {
        name: 'Oral Pain Reliever',
        color: 'White round tablet',
        frequencyLabel: 'After breakfast, lunch & dinner (3 times/day)',
        mealTimingLabel: 'Take after meals',
        instruction:
          'Take 1 tablet with warm water after eating. You may stop once the pain is gone.',
        precaution:
          'Do not take more than 4 tablets in a day. Avoid alcohol and do not double up with other pain or cold medicines.',
      },
    },
  },
  {
    id: 'med-oral-antibiotic-amox',
    departmentIds: ['surgery', 'ophthalmology', 'internal_med'],
    nameZh: '口服抗生素（消炎防感染）',
    colorZh: '黃紅雙色膠囊',
    colorHex: '#F59E0B',
    formType: 'tablet',
    mealTiming: 'after_meal',
    frequencyZh: '早、中、晚飯後服用（每日 3 次）',
    scheduleSlots: ['morning', 'noon', 'evening'],
    defaultDays: 7,
    instructionZh: '每次吃 1 顆，飯後搭配溫開水整顆吞下。',
    precautionZh: '就算傷口不痛了，也一定要把全部天數吃完不可自己停藥；如果皮膚起紅疹或發癢，請立刻停藥看醫生。',
    translations: {
      vi: {
        name: 'Thuốc kháng sinh uống (Ngừa nhiễm trùng)',
        color: 'Viên nang màu vàng đỏ',
        frequencyLabel: 'Sau bữa sáng, trưa, tối (3 lần/ngày)',
        mealTimingLabel: 'Uống sau ăn',
        instruction:
          'Uống nguyên 1 viên với nhiều nước ấm ngay sau bữa ăn.',
        precaution:
          'Phải uống hết toàn bộ số ngày bác sĩ kê dù vết thương đã đỡ đau. Nếu bị nổi mẩn đỏ hoặc ngứa, hãy ngưng thuốc và đi khám ngay.',
      },
      id: {
        name: 'Obat Antibiotik Minum (Cegah Infeksi)',
        color: 'Kapsul warna kuning merah',
        frequencyLabel: 'Sesudah makan pagi, siang, malam (3 kali/hari)',
        mealTimingLabel: 'Minum sesudah makan',
        instruction:
          'Telan utuh 1 kapsul dengan segelas air hangat sesudah makan.',
        precaution:
          'Habiskan seluruh obat meski luka sudah membaik. Jika muncul ruam merah atau gatal, segera hentikan dan periksa ke dokter.',
      },
      th: {
        name: 'ยาฆ่าเชื้อชนิดกิน (ป้องกันการติดเชื้อ)',
        color: 'แคปซูลสีเหลืองแดง',
        frequencyLabel: 'หลังอาหารเช้า กลางวัน เย็น (วันละ 3 ครั้ง)',
        mealTimingLabel: 'รับประทานหลังอาหาร',
        instruction:
          'กินครั้งละ 1 เม็ดทั้งเม็ดพร้อมน้ำอุ่นหลังอาหาร',
        precaution:
          'ต้องกินยาให้หมดตามวันที่หมอสั่งแม้แผลจะหายปวดแล้ว หากมีผื่นแดงหรือคันให้หยุดยาและรีบพบแพทย์ทันที',
      },
      en: {
        name: 'Oral Antibiotic (Prevent Infection)',
        color: 'Yellow & red capsule',
        frequencyLabel: 'After breakfast, lunch & dinner (3 times/day)',
        mealTimingLabel: 'Take after meals',
        instruction:
          'Swallow 1 pill whole with plenty of warm water after each meal.',
        precaution:
          'Finish all the pills even if you feel better. Stop and see a doctor right away if you get a skin rash or itching.',
      },
    },
  },
  {
    id: 'med-wound-ointment',
    departmentIds: ['surgery', 'ophthalmology'],
    nameZh: '外用消炎藥膏（擦傷口／眼皮外）',
    colorZh: '白管透明乳白藥膏',
    colorHex: '#E2E8F0',
    formType: 'ointment',
    mealTiming: 'fixed_schedule',
    frequencyZh: '早、晚清潔後塗抹（每日 2 次）',
    scheduleSlots: ['morning', 'evening'],
    defaultDays: 7,
    instructionZh: '先將雙手洗淨，用無菌棉棒沾取米粒大小藥膏，輕輕薄擦在傷口表面。',
    precautionZh: '藥膏只需薄薄一層即可，管口不要直接碰到傷口或皮膚。',
    translations: {
      vi: {
        name: 'Thuốc mỡ bôi ngoài chống viêm',
        color: 'Tuýp trắng, thuốc mỡ màu trắng trong',
        frequencyLabel: 'Bôi sáng và tối sau khi vệ sinh (2 lần/ngày)',
        mealTimingLabel: 'Bôi ngoài da đúng giờ',
        instruction:
          'Rửa sạch tay trước, dùng tăm bông vô trùng lấy một lượng nhỏ bằng hạt gạo và bôi một lớp mỏng lên bề mặt vết thương.',
        precaution:
          'Chỉ cần bôi lớp mỏng và không để đầu tuýp chạm trực tiếp vào vết thương.',
      },
      id: {
        name: 'Salep Oles Anti-Infeksi',
        color: 'Tube putih, salep putih bening',
        frequencyLabel: 'Oleskan pagi & malam setelah dibersihkan (2 kali/hari)',
        mealTimingLabel: 'Oleskan sesuai jadwal',
        instruction:
          'Cuci tangan bersih, ambil salep seukuran sebutir beras dengan kapas steril lalu oles tipis pada permukaan luka.',
        precaution:
          'Oleskan tipis saja dan jangan biarkan ujung tube menyentuh luka langsung.',
      },
      th: {
        name: 'ขี้ผึ้งทาลดอักเสบ',
        color: 'หลอดขาว เนื้อครีมใสอมขาว',
        frequencyLabel: 'ทาเช้าและเย็นหลังทำความสะอาด (วันละ 2 ครั้ง)',
        mealTimingLabel: 'ทาภายนอกตรงเวลา',
        instruction:
          'ล้างมือให้สะอาด ใช้ไม้พันสำลีป้ายยาขนาดเท่าเม็ดข้าว แล้วทาบางๆ บริเวณแผล',
        precaution:
          'ทาเพียงบางๆ และระวังอย่าให้ปลายหลอดสัมผัสแผลโดยตรง',
      },
      en: {
        name: 'Antibiotic Topical Ointment',
        color: 'White tube, clear-white ointment',
        frequencyLabel: 'Apply morning & evening after cleaning (2 times/day)',
        mealTimingLabel: 'Apply on schedule',
        instruction:
          'Wash hands first, use a clean cotton swab to apply a rice-sized thin layer over the area.',
        precaution:
          'Use only a thin layer and avoid touching the tube tip directly to the wound.',
      },
    },
  },
  {
    id: 'med-gastric-ppi',
    departmentIds: ['surgery', 'internal_med'],
    nameZh: '飯前胃藥（保護胃、減少刺激）',
    colorZh: '粉紅橢圓錠',
    colorHex: '#F472B6',
    formType: 'tablet',
    mealTiming: 'before_meal',
    frequencyZh: '早、晚餐前 30 分鐘服用（每日 2 次）',
    scheduleSlots: ['morning', 'evening'],
    defaultDays: 7,
    instructionZh: '請在早餐和晚餐前約 30 分鐘肚子空空時整顆吞服，不要咬碎或磨粉。',
    precautionZh: '如果大便變黑或胃一直很痛，請盡快回診告訴醫師。',
    translations: {
      vi: {
        name: 'Thuốc dạ dày (Uống trước ăn để bảo vệ dạ dày)',
        color: 'Viên bầu dục màu hồng',
        frequencyLabel: 'Trước bữa sáng và bữa tối 30 phút (2 lần/ngày)',
        mealTimingLabel: 'Uống trước ăn',
        instruction:
          'Uống nguyên viên trước bữa sáng và bữa tối khoảng 30 phút khi bụng đói; không nhai hoặc nghiền thuốc.',
        precaution:
          'Nếu đi ngoài phân đen hoặc đau dạ dày nhiều kéo dài, hãy báo cho bác sĩ ngay.',
      },
      id: {
        name: 'Obat Lambung (Minum Sebelum Makan)',
        color: 'Tablet lonjong warna merah muda',
        frequencyLabel: '30 menit sebelum makan pagi & malam (2 kali/hari)',
        mealTimingLabel: 'Minum sebelum makan',
        instruction:
          'Telan utuh 1 tablet sekitar 30 menit sebelum sarapan dan makan malam saat perut kosong; jangan dikunyah.',
        precaution:
          'Segera periksa ke dokter jika buang air besar berwarna hitam atau nyeri lambung hebat berlanjut.',
      },
      th: {
        name: 'ยาเคลือบกระเพาะ (กินก่อนอาหาร)',
        color: 'เม็ดรีสีชมพู',
        frequencyLabel: 'ก่อนอาหารเช้าและเย็น 30 นาที (วันละ 2 ครั้ง)',
        mealTimingLabel: 'รับประทานก่อนอาหาร',
        instruction:
          'กินทั้งเม็ดก่อนอาหารเช้าและเย็นประมาณ 30 นาทีขณะท้องว่าง ห้ามเคี้ยวหรือบดยา',
        precaution:
          'หากถ่ายอุจจาระสีดำหรือปวดท้องรุนแรงต่อเนื่อง ควรรีบกลับมาพบแพทย์',
      },
      en: {
        name: 'Stomach Medicine (Before Meals)',
        color: 'Pink oval tablet',
        frequencyLabel: '30 mins before breakfast & dinner (2 times/day)',
        mealTimingLabel: 'Take before meals',
        instruction:
          'Swallow 1 whole tablet 30 minutes before breakfast and dinner on an empty stomach. Do not crush or chew.',
        precaution:
          'Contact your doctor promptly if you notice black stools or ongoing severe stomach pain.',
      },
    },
  },
  {
    id: 'med-chronic-diabetes-metformin',
    departmentIds: ['internal_med'],
    nameZh: '降血糖藥（控制飯後血糖）',
    colorZh: '白色長橢圓錠',
    colorHex: '#FFFFFF',
    formType: 'tablet',
    mealTiming: 'after_meal',
    frequencyZh: '早、晚餐後服用（每日 2 次）',
    scheduleSlots: ['morning', 'evening'],
    defaultDays: 14,
    instructionZh: '請於早餐與晚餐飯後馬上吃，有吃飯才吃藥。',
    precautionZh: '如果那一餐沒吃飯請不要吃藥；出現冒冷汗、手抖時，立刻喝半杯含糖飲料或吃 3 顆方糖。',
    translations: {
      vi: {
        name: 'Thuốc hạ đường huyết (Uống sau ăn)',
        color: 'Viên dài màu trắng',
        frequencyLabel: 'Sau bữa sáng và bữa tối (2 lần/ngày)',
        mealTimingLabel: 'Uống sau ăn',
        instruction:
          'Uống ngay sau bữa ăn sáng và bữa tối. Chỉ uống thuốc vào những bữa có ăn cơm.',
        precaution:
          'Không uống thuốc nếu bỏ bữa. Nếu bị vã mồ hôi lạnh hoặc run tay, hãy uống ngay nửa ly nước ngọt hoặc ăn 3 viên đường.',
      },
      id: {
        name: 'Obat Gula Darah (Sesudah Makan)',
        color: 'Tablet lonjong warna putih',
        frequencyLabel: 'Sesudah sarapan dan makan malam (2 kali/hari)',
        mealTimingLabel: 'Minum sesudah makan',
        instruction:
          'Minum segera setelah sarapan dan makan malam. Hanya minum obat jika Anda makan.',
        precaution:
          'Jangan minum obat jika melewatkan makan. Jika keluar keringat dingin atau gemetar, segera minum setengah gelas minuman manis atau makan permen gula.',
      },
      th: {
        name: 'ยาลดน้ำตาลในเลือด (หลังอาหาร)',
        color: 'เม็ดยาวสีขาว',
        frequencyLabel: 'หลังอาหารเช้าและเย็น (วันละ 2 ครั้ง)',
        mealTimingLabel: 'รับประทานหลังอาหาร',
        instruction:
          'กินทันทีหลังอาหารเช้าและเย็น ให้กินยาเฉพาะมื้อที่กินข้าว',
        precaution:
          'หากมื้อใดไม่ได้กินข้าวให้งดยา หากมีอาการเหงื่อออกตัวเย็นหรือมือสั่น ให้รีบดื่มน้ำหวานครึ่งแก้วหรืออมลูกอมทันที',
      },
      en: {
        name: 'Blood Sugar Medicine (After Meals)',
        color: 'White oblong tablet',
        frequencyLabel: 'After breakfast & dinner (2 times/day)',
        mealTimingLabel: 'Take after meals',
        instruction:
          'Take right after breakfast and dinner. Only take your dose when you eat a meal.',
        precaution:
          'Skip the dose if you skip a meal. Treat cold sweats or shakiness right away with half a glass of sweet juice or 3 sugar cubes.',
      },
    },
  },
  {
    id: 'med-chronic-hypertension',
    departmentIds: ['internal_med'],
    nameZh: '降血壓藥（每天按時保護血管）',
    colorZh: '淺藍圓錠',
    colorHex: '#60A5FA',
    formType: 'tablet',
    mealTiming: 'after_meal',
    frequencyZh: '每天早上飯後服用（08:30）',
    scheduleSlots: ['morning'],
    defaultDays: 14,
    instructionZh: '每天早上吃完早餐後服用 1 顆，服藥後要慢慢起身站起來。',
    precautionZh: '即使在家量血壓正常，也不可自己停藥或減半，以免血壓突然飆高。',
    translations: {
      vi: {
        name: 'Thuốc hạ huyết áp (Uống mỗi sáng)',
        color: 'Viên tròn màu xanh nhạt',
        frequencyLabel: 'Sau bữa sáng mỗi ngày (08:30)',
        mealTimingLabel: 'Uống sau ăn sáng',
        instruction:
          'Uống 1 viên sau bữa sáng mỗi ngày. Sau khi uống thuốc, hãy đứng dậy từ từ để tránh chóng mặt.',
        precaution:
          'Dù đo huyết áp thấy bình thường cũng không được tự ý ngưng thuốc hoặc giảm liều để tránh huyết áp tăng vọt.',
      },
      id: {
        name: 'Obat Tekanan Darah Tinggi (Setiap Pagi)',
        color: 'Tablet bulat warna biru muda',
        frequencyLabel: 'Sesudah sarapan setiap hari (08:30)',
        mealTimingLabel: 'Minum sesudah sarapan',
        instruction:
          'Minum 1 tablet setiap pagi setelah sarapan. Bangun berdiri secara perlahan agar tidak pusing.',
        precaution:
          'Meskipun tekanan darah terlihat normal, jangan menghentikan atau mengurangi obat sendiri.',
      },
      th: {
        name: 'ยาลดความดันโลหิต (กินทุกเช้า)',
        color: 'เม็ดกลมสีฟ้าอ่อน',
        frequencyLabel: 'หลังอาหารเช้าทุกวัน (08:30)',
        mealTimingLabel: 'รับประทานหลังอาหารเช้า',
        instruction:
          'กินวันละ 1 เม็ดหลังอาหารเช้าทุกวัน และค่อยๆ ลุกขึ้นยืนช้าๆ เพื่อป้องกันหน้ามืด',
        precaution:
          'แม้ความดันจะปกติแล้วก็ห้ามหยุดยาหรือลดยาเอง เพื่อป้องกันความดันพุ่งสูงเฉียบพลัน',
      },
      en: {
        name: 'Blood Pressure Medicine (Every Morning)',
        color: 'Light blue round tablet',
        frequencyLabel: 'After breakfast daily (08:30)',
        mealTimingLabel: 'Take after breakfast',
        instruction:
          'Take 1 tablet every morning after breakfast. Stand up slowly to avoid feeling dizzy.',
        precaution:
          'Never stop or cut your dose on your own even when your blood pressure reads normal.',
      },
    },
  },
  {
    id: 'med-peds-antipyretic-syrup',
    departmentIds: ['emergency_peds'],
    nameZh: '兒童退燒藥水（發燒 38.5°C 以上使用）',
    colorZh: '粉紅果香藥水',
    colorHex: '#FB7185',
    formType: 'syrup',
    mealTiming: 'after_meal',
    frequencyZh: '早、中、晚、睡前量體溫（發燒時每 6 小時一次）',
    scheduleSlots: ['morning', 'noon', 'evening', 'bedtime'],
    defaultDays: 3,
    instructionZh: '喝前先搖勻藥水，照量杯刻度準確餵藥，喝完再喝一點溫開水。',
    precautionZh: '兩次退燒藥至少要隔 4～6 小時，不要同時和屁股退燒塞劑一起用。',
    translations: {
      vi: {
        name: 'Siro hạ sốt cho trẻ (Khi sốt từ 38,5°C trở lên)',
        color: 'Siro màu hồng',
        frequencyLabel: 'Đo nhiệt độ sáng, trưa, tối, trước ngủ (cách 6 giờ khi sốt)',
        mealTimingLabel: 'Uống sau ăn nhẹ / khi trẻ sốt',
        instruction:
          'Lắc đều chai thuốc trước khi dùng, đong đúng vạch cốc chia độ rồi cho bé uống thêm chút nước ấm.',
        precaution:
          'Hai lần uống thuốc hạ sốt phải cách nhau ít nhất 4–6 giờ; không dùng cùng lúc với thuốc đạn đặt hậu môn.',
      },
      id: {
        name: 'Sirup Penurun Panas Anak (Saat Demam ≥ 38,5°C)',
        color: 'Sirup warna merah muda',
        frequencyLabel: 'Cek suhu pagi, siang, malam, sebelum tidur (tiap 6 jam bila demam)',
        mealTimingLabel: 'Minum setelah makan ringan',
        instruction:
          'Kocok botol dahulu, ukur tepat sesuai garis gelas takar lalu beri anak minum air hangat.',
        precaution:
          'Beri jarak minimal 4–6 jam antar dosis obat demam; jangan gabungkan bersamaan dengan obat penurun panas lewat dubur.',
      },
      th: {
        name: 'ยาน้ำลดไข้สำหรับเด็ก (ใช้เมื่อไข้ 38.5°C ขึ้นไป)',
        color: 'ยาน้ำสีชมพู',
        frequencyLabel: 'วัดไข้เช้า กลางวัน เย็น ก่อนนอน (ให้ทุก 6 ชม. เมื่อมีไข้)',
        mealTimingLabel: 'รับประทานหลังอาหาร',
        instruction:
          'เขย่าขวดก่อนใช้ ตวงยาตามขีดถ้วยตวงให้พอดี แล้วให้เด็กดื่มน้ำอุ่นตาม',
        precaution:
          'ยาลดไข้แต่ละครั้งต้องห่างกันอย่างน้อย 4–6 ชั่วโมง และห้ามใช้พร้อมกับยาเหน็บก้นลดไข้',
      },
      en: {
        name: 'Kids Fever Syrup (For Fever 38.5°C+)',
        color: 'Pink liquid syrup',
        frequencyLabel: 'Check temp morning, noon, evening & bedtime (every 6 hrs if fever)',
        mealTimingLabel: 'Give after light food',
        instruction:
          'Shake bottle well, measure carefully with the dosing cup, and follow with warm water.',
        precaution:
          'Wait at least 4–6 hours between doses and never use together with a fever suppository at the same time.',
      },
    },
  },
];
