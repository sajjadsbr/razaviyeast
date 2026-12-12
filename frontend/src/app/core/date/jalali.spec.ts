import { describe, expect, it } from 'vitest';
import {
  currentJalaliYear,
  formatJalali,
  toJalali,
  toPersianDigits,
} from './jalali';

describe('jalali calendar', () => {
  it('converts Nowruz to the first day of Farvardin', () => {
    expect(toJalali(new Date('2026-03-21T12:00:00+03:30'))).toEqual({
      year: 1405,
      month: 1,
      day: 1,
    });
  });

  it('converts a winter day to Azar', () => {
    expect(toJalali(new Date('2026-12-12T12:00:00+03:30'))).toEqual({
      year: 1405,
      month: 9,
      day: 21,
    });
  });

  it('uses the Tehran day, not the UTC day, near midnight', () => {
    // 21:00 UTC on 20 March is already 00:30 on 21 March in Tehran.
    const lateUtc = new Date('2026-03-20T21:00:00Z');

    expect(toJalali(lateUtc)).toEqual({ year: 1405, month: 1, day: 1 });
  });

  it('formats a full date with Persian digits and the month name', () => {
    expect(formatJalali(new Date('2026-12-12T12:00:00+03:30'))).toBe('۲۱ آذر ۱۴۰۵');
  });

  it('can add the weekday or use a numeric month', () => {
    const date = new Date('2026-12-12T12:00:00+03:30');

    expect(formatJalali(date, { weekday: true })).toBe('شنبه ۲۱ آذر ۱۴۰۵');
    expect(formatJalali(date, { numericMonth: true })).toBe('۲۱ ۹ ۱۴۰۵');
    expect(formatJalali(date, { shortYear: true })).toBe('۲۱ آذر ۰۵');
  });

  it('rejects an invalid date instead of printing NaN', () => {
    expect(() => formatJalali('not-a-date')).toThrow(RangeError);
  });

  it('returns a four digit Jalali year for the current date', () => {
    expect(currentJalaliYear(new Date('2026-12-12T12:00:00+03:30'))).toBe(1405);
  });

  it('converts Latin digits to Persian digits and keeps other characters', () => {
    expect(toPersianDigits('1405/09/21')).toBe('۱۴۰۵/۰۹/۲۱');
    expect(toPersianDigits('۱۲')).toBe('۱۲');
  });
});
