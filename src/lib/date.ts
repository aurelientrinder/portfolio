const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
] as const;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
] as const;

export interface FormattedDateParts {
  line1: string;
  line2: string;
  full: string;
}

function getOrdinalSuffix(day: number): string {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

/**
 * Formats an ISO YYYY-MM-DD date string into natural English:
 * e.g. "2026-12-30" -> { line1: "Wednesday 30th", line2: "of December 2026", full: "Wednesday 30th of December 2026" }
 */
export function formatPostDateParts(isoDate: string): FormattedDateParts {
  const trimmed = (isoDate || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { line1: trimmed, line2: '', full: trimmed };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return { line1: trimmed, line2: '', full: trimmed };
  }

  const weekday = WEEKDAYS[date.getUTCDay()];
  const monthName = MONTHS[date.getUTCMonth()];
  const line1 = `${weekday} ${day}${getOrdinalSuffix(day)}`;
  const line2 = `of ${monthName} ${year}`;

  return {
    line1,
    line2,
    full: `${line1} ${line2}`
  };
}

export function formatPostDate(isoDate: string): string {
  return formatPostDateParts(isoDate).full;
}
