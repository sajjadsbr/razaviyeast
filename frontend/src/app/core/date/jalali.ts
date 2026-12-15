/**
 * Persian (Jalali) calendar helpers.
 *
 * The site shows every date in the Solar Hijri calendar, Persian digits and the
 * Tehran time zone. Do not call `toLocaleDateString` with a Gregorian locale in
 * a component; use these helpers instead.
 */

export interface JalaliDate {
  year: number;
  month: number;
  day: number;
}

const TEHRAN = 'Asia/Tehran';

const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const;

const PERSIAN_DIGITS: Record<string, string> = {
  '0': '۰',
  '1': '۱',
  '2': '۲',
  '3': '۳',
  '4': '۴',
  '5': '۵',
  '6': '۶',
  '7': '۷',
  '8': '۸',
  '9': '۹',
};

function asDate(value: Date | string | number): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date value: ${String(value)}`);
  }
  return date;
}

function partsFor(date: Date, options: Intl.DateTimeFormatOptions): Record<string, string> {
  const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: TEHRAN,
    ...options,
  });

  return formatter
    .formatToParts(date)
    .filter((part) => part.type !== 'literal')
    .reduce<Record<string, string>>((parts, part) => {
      parts[part.type] = part.value;
      return parts;
    }, {});
}

/** Latin digit for a Persian formatted number (Intl returns Persian digits). */
function toLatinNumber(value: string): number {
  const latin = value.replace(/[۰-۹]/g, (digit) =>
    String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)),
  );
  return Number.parseInt(latin, 10);
}

/** Converts any date to its Jalali year, month and day in Tehran. */
export function toJalali(value: Date | string | number): JalaliDate {
  const parts = partsFor(asDate(value), { year: 'numeric', month: 'numeric', day: 'numeric' });
  return {
    year: toLatinNumber(parts['year']),
    month: toLatinNumber(parts['month']),
    day: toLatinNumber(parts['day']),
  };
}

/** Current Jalali year in Tehran. Use it for footers and copyright lines. */
export function currentJalaliYear(now: Date = new Date()): number {
  return toJalali(now).year;
}

/** Converts Latin digits to Persian digits. Leaves other characters alone. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[digit] ?? digit);
}

export interface FormatJalaliOptions {
  /** Add the weekday name, for example "پنجشنبه". */
  weekday?: boolean;
  /** Use the month number instead of its name. */
  numericMonth?: boolean;
  /** Use the full year (۱۴۰۵) instead of the short form (۰۵). */
  shortYear?: boolean;
}

/**
 * Formats a date as "۲۱ آذر ۱۴۰۵" or, with `weekday`, "پنجشنبه ۲۱ آذر ۱۴۰۵".
 * All numerals are Persian.
 */
export function formatJalali(
  value: Date | string | number,
  options: FormatJalaliOptions = {},
): string {
  const date = asDate(value);
  const { year, month, day } = toJalali(date);
  const monthLabel = options.numericMonth ? toPersianDigits(month) : JALALI_MONTHS[month - 1];
  const yearLabel = options.shortYear
    ? toPersianDigits(String(year % 100).padStart(2, '0'))
    : toPersianDigits(year);

  const text = `${toPersianDigits(day)} ${monthLabel} ${yearLabel}`;
  if (!options.weekday) {
    return text;
  }

  const weekday = partsFor(date, { weekday: 'long' })['weekday'] ?? '';
  return weekday ? `${weekday} ${text}` : text;
}

/** Today's date, ready to show in a header or footer. */
export function todayJalali(now: Date = new Date()): string {
  return formatJalali(now, { weekday: true });
}

export const JALALI_MONTH_NAMES = JALALI_MONTHS;

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) {
    leap = 4;
  }
  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

/** Length of a Jalali month (29..31). */
export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) {
    return 31;
  }
  if (jm <= 11) {
    return 30;
  }
  return jalCal(jy).leap === 0 ? 30 : 29;
}

/** Converts a Jalali date to an ISO date string (yyyy-mm-dd, Gregorian). */
export function fromJalaliIso(jy: number, jm: number, jd: number): string {
  const r = jalCal(jy);
  const jdn = g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  const g = d2g(jdn);
  return `${String(g.gy).padStart(4, '0')}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
}

/** Parses an ISO date (yyyy-mm-dd) to Jalali parts. */
export function isoToJalali(iso: string): JalaliDate | null {
  if (!iso) {
    return null;
  }
  const date = new Date(`${iso.slice(0, 10)}T12:00:00+03:30`);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return toJalali(date);
}
