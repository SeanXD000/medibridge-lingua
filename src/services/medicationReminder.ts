import type {
  FollowUpAppointment,
  MedicationFrequencySlot,
  PrescribedMedication,
  TargetLanguage,
} from '../types/clinical';
import { PATIENT_UI_LOCALE } from '../data/patientLocale';

export interface SlotScheduleMeta {
  slot: MedicationFrequencySlot;
  hour: number;
  minute: number;
  timeStr: string;
  zhLabel: string;
}

export const SLOT_SCHEDULE_CONFIG: Record<
  MedicationFrequencySlot,
  SlotScheduleMeta
> = {
  morning: {
    slot: 'morning',
    hour: 8,
    minute: 30,
    timeStr: '08:30',
    zhLabel: '早上',
  },
  noon: {
    slot: 'noon',
    hour: 12,
    minute: 30,
    timeStr: '12:30',
    zhLabel: '中午',
  },
  evening: {
    slot: 'evening',
    hour: 18,
    minute: 30,
    timeStr: '18:30',
    zhLabel: '晚上',
  },
  bedtime: {
    slot: 'bedtime',
    hour: 21,
    minute: 30,
    timeStr: '21:30',
    zhLabel: '睡前',
  },
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatFloatingIcsDate(date: Date): string {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
  );
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Computes the next upcoming date for a given hour/minute.
 * If the slot already passed today, starts tomorrow so the patient never misses a first alarm.
 */
function getNextSlotWindow(
  hour: number,
  minute: number,
  durationMinutes = 15,
): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0,
  );
  if (start.getTime() <= now.getTime() + 60_000) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return { start, end };
}

function parseFollowUpWindow(
  appt: FollowUpAppointment,
  durationMinutes = 30,
): { start: Date; end: Date } | null {
  const dateParts = appt.date.split('-').map(Number);
  if (dateParts.length !== 3 || dateParts.some(Number.isNaN)) return null;
  const [year, month, day] = dateParts;
  const timeParts = (appt.time || '09:00').split(':').map(Number);
  const hour = Number.isNaN(timeParts[0]) ? 9 : timeParts[0];
  const minute = Number.isNaN(timeParts[1]) ? 0 : timeParts[1];
  const start = new Date(year, month - 1, day, hour, minute, 0);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return { start, end };
}

function buildMedicationEventSummary(
  med: PrescribedMedication,
  slot: MedicationFrequencySlot,
  lang: TargetLanguage,
): string {
  const locale = PATIENT_UI_LOCALE[lang];
  const slotLabel = locale.medSlotLabels[slot];
  return `💊 [${slotLabel}] ${med.nameTranslated} (${med.mealTimingLabelTranslated})`;
}

function buildMedicationEventDetails(
  med: PrescribedMedication,
  slot: MedicationFrequencySlot,
  lang: TargetLanguage,
): string {
  const locale = PATIENT_UI_LOCALE[lang];
  const slotMeta = SLOT_SCHEDULE_CONFIG[slot];
  const slotLabel = locale.medSlotLabels[slot];
  const colorLine =
    med.colorTranslated || med.colorZh
      ? `🎨 ${locale.medColorPrefix}: ${med.colorTranslated || med.colorZh}${med.colorZh && med.colorTranslated && med.colorZh !== med.colorTranslated ? ` (${med.colorZh})` : ''}`
      : '';

  return [
    `${med.nameTranslated}`,
    `${med.nameZh}`,
    ...(colorLine ? [colorLine] : []),
    '',
    `⏰ ${slotLabel} (${slotMeta.timeStr}) · ${med.mealTimingLabelTranslated}`,
    `📋 ${med.instructionTranslated}`,
    `⚠️ ${med.precautionTranslated}`,
    '',
    `中文醫囑：${med.frequencyZh}｜${med.instructionZh}`,
    `注意事項：${med.precautionZh}`,
  ].join('\n');
}

function buildFollowUpSummary(
  appt: FollowUpAppointment,
  lang: TargetLanguage,
): string {
  const locale = PATIENT_UI_LOCALE[lang];
  const note =
    appt.noteTranslated?.trim() ||
    locale.followUpDefaultNote(appt.departmentNameZh);
  return `🏥 ${note} (${appt.departmentNameZh})`;
}

function buildFollowUpDetails(
  appt: FollowUpAppointment,
  lang: TargetLanguage,
): string {
  const locale = PATIENT_UI_LOCALE[lang];
  const note =
    appt.noteTranslated?.trim() ||
    locale.followUpDefaultNote(appt.departmentNameZh);
  return [
    `🏥 ${locale.followUpTitle}`,
    `📅 ${appt.date} ${appt.time || '09:00'}`,
    `📋 ${note}`,
    ...(appt.noteZh ? [`中文備註：${appt.noteZh}（${appt.departmentNameZh}）`] : []),
  ].join('\n');
}

function buildFollowUpVeventLines(
  appt: FollowUpAppointment,
  lang: TargetLanguage,
  nowStamp: string,
): string[] {
  const window = parseFollowUpWindow(appt, 30);
  if (!window) return [];
  const summary = buildFollowUpSummary(appt, lang);
  const description = buildFollowUpDetails(appt, lang);
  const uid = `followup-${appt.date}-${window.start.getTime()}@medibridge.lingua`;

  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${formatFloatingIcsDate(window.start)}`,
    `DTEND:${formatFloatingIcsDate(window.end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'END:VALARM',
    'END:VEVENT',
  ];
}

/**
 * Generates an RFC 5545 .ics calendar payload containing daily recurring VEVENTs
 * and VALARM notifications for every medication and optional follow-up appointment.
 */
export function buildMedicationIcsContent(
  medications: PrescribedMedication[],
  lang: TargetLanguage,
  followUpAppointment?: FollowUpAppointment,
): string {
  const nowStamp = formatUtcStamp(new Date());
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MediBridge Lingua//Medication Reminder//ZH-TW',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  medications.forEach((med) => {
    const slots =
      med.scheduleSlots.length > 0
        ? med.scheduleSlots
        : (['morning'] as MedicationFrequencySlot[]);
    const days = Math.max(1, med.durationDays || 5);

    slots.forEach((slot) => {
      const slotMeta = SLOT_SCHEDULE_CONFIG[slot];
      const { start, end } = getNextSlotWindow(slotMeta.hour, slotMeta.minute, 15);
      const summary = buildMedicationEventSummary(med, slot, lang);
      const description = buildMedicationEventDetails(med, slot, lang);
      const uid = `${med.id}-${slot}-${start.getTime()}@medibridge.lingua`;

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${formatFloatingIcsDate(start)}`,
        `DTEND:${formatFloatingIcsDate(end)}`,
        `RRULE:FREQ=DAILY;COUNT=${days}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        `DESCRIPTION:${escapeIcsText(description)}`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(summary)}`,
        'END:VALARM',
        'BEGIN:VALARM',
        'TRIGGER:-PT5M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(summary)}`,
        'END:VALARM',
        'END:VEVENT',
      );
    });
  });

  if (followUpAppointment?.date) {
    lines.push(...buildFollowUpVeventLines(followUpAppointment, lang, nowStamp));
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function triggerIcsBlobDownload(icsContent: string, filenameSlug: string): void {
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenameSlug}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Triggers browser download of a .ics file for Apple Calendar / Android Calendar.
 */
export function downloadMedicationIcs(
  medications: PrescribedMedication[],
  lang: TargetLanguage,
  filenameSlug = 'medibridge-medications',
  followUpAppointment?: FollowUpAppointment,
): void {
  if (medications.length === 0 && !followUpAppointment?.date) return;
  const icsContent = buildMedicationIcsContent(
    medications,
    lang,
    followUpAppointment,
  );
  triggerIcsBlobDownload(icsContent, filenameSlug);
}

/**
 * Downloads a standalone .ics reminder for the follow-up clinic appointment.
 */
export function downloadFollowUpIcs(
  appt: FollowUpAppointment,
  lang: TargetLanguage,
  filenameSlug = 'medibridge-followup',
): void {
  if (!appt.date) return;
  const icsContent = buildMedicationIcsContent([], lang, appt);
  triggerIcsBlobDownload(icsContent, filenameSlug);
}

/**
 * Builds a Google Calendar event creation URL with daily recurrence and native-language notes.
 */
export function buildGoogleCalendarUrl(
  med: PrescribedMedication,
  slot: MedicationFrequencySlot,
  lang: TargetLanguage,
): string {
  const slotMeta = SLOT_SCHEDULE_CONFIG[slot];
  const { start, end } = getNextSlotWindow(slotMeta.hour, slotMeta.minute, 15);
  const days = Math.max(1, med.durationDays || 5);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: buildMedicationEventSummary(med, slot, lang),
    dates: `${formatFloatingIcsDate(start)}/${formatFloatingIcsDate(end)}`,
    recur: `RRULE:FREQ=DAILY;COUNT=${days}`,
    details: buildMedicationEventDetails(med, slot, lang),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Builds a Google Calendar event URL for the follow-up clinic appointment.
 */
export function buildFollowUpGoogleCalendarUrl(
  appt: FollowUpAppointment,
  lang: TargetLanguage,
): string {
  const window = parseFollowUpWindow(appt, 30);
  if (!window) return 'https://calendar.google.com/calendar/render';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: buildFollowUpSummary(appt, lang),
    dates: `${formatFloatingIcsDate(window.start)}/${formatFloatingIcsDate(window.end)}`,
    details: buildFollowUpDetails(appt, lang),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
