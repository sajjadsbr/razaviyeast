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
