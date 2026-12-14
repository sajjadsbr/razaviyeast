import { LocaleCode } from './locale.service';

const DIGIT_VALUE: Record<string, number> = {};

'0123456789'.split('').forEach((digit, index) => (DIGIT_VALUE[digit] = index));
'۰۱۲۳۴۵۶۷۸۹'.split('').forEach((digit, index) => (DIGIT_VALUE[digit] = index));
'٠١٢٣٤٥٦٧٨٩'.split('').forEach((digit, index) => (DIGIT_VALUE[digit] = index));

const TARGET: Record<LocaleCode, string> = {
  fa: '۰۱۲۳۴۵۶۷۸۹',
  ar: '٠١٢٣٤٥٦٧٨٩',
  en: '0123456789',
  ru: '0123456789',
};

const ANY_DIGIT = /[0-9۰-۹٠-٩]/g;

/**
 * Rewrites every digit in `value` with the digits of `locale`.
 * Persian text keeps Persian digits, English and Russian get Latin digits and
 * Arabic gets Arabic-Indic digits. Other characters do not change.
 */
export function localizeDigits(value: string, locale: LocaleCode): string {
  const target = TARGET[locale] ?? TARGET.fa;
  return value.replace(ANY_DIGIT, (digit) => target[DIGIT_VALUE[digit]] ?? digit);
}
