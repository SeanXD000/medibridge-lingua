/**
 * Fictional sample records for demos and testing. Every name, number and date
 * here is made up; none of it belongs to a real patient.
 */
export interface SamplePatientRecord {
  id: string;
  labelZh: string;
  content: string;
}

export const SAMPLE_PATIENT_RECORDS: SamplePatientRecord[] = [
  {
    id: 'sample-appendectomy',
    labelZh: '範例：闌尾切除術後（越南籍）',
    content: `病歷號：DEMO-000123
姓名：阮氏梅
出生日期：1990-05-12
床號：7A-12
國籍：越南
慣用語言：越南語
科別：一般外科
入院診斷：急性闌尾炎
手術名稱：腹腔鏡闌尾切除術
照護情境：出院返家
出院用藥：Acetaminophen 500mg 1# QID PRN；Amoxicillin 500mg 1# TID x5d
過敏史：無
回診日期：2026-12-26 09:30 外科門診拆線
醫囑備註：傷口保持乾燥，洗澡時使用防水敷料`,
  },
  {
    id: 'sample-appendicitis-preop',
    labelZh: '範例：盲腸炎術前（印尼籍，盤尼西林過敏）',
    content: `{
  "病歷號": "DEMO-000456",
  "姓名": "Siti Rahayu",
  "國籍": "印尼",
  "慣用語言": "印尼語",
  "科別": "一般外科",
  "診斷": "急性闌尾炎，預計今晚手術（術前）",
  "照護情境": "住院中",
  "過敏史": "Penicillin（起紅疹）",
  "醫囑備註": "晚上十點後禁食禁水"
}`,
  },
  {
    id: 'sample-diabetes',
    labelZh: '範例：糖尿病合併高血壓（泰籍）',
    content: `姓名,國籍,科別,診斷,用藥,過敏,回診日期
Somchai,泰國,內科,"第二型糖尿病、高血壓","Metformin 500mg BID；Amlodipine 5mg QD；Aspirin 100mg QD",無,2027-01-15 10:00`,
  },
];
