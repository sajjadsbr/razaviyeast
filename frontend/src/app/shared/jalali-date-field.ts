import { Component, computed, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LocaleService } from '../core/i18n/locale.service';
import {
  JALALI_MONTH_NAMES,
  fromJalaliIso,
  isoToJalali,
  jalaliMonthLength,
  toJalali,
  toPersianDigits,
} from '../core/date/jalali';

/**
 * Date field that follows the site language: a Jalali picker card in Persian
 * and the browser's Gregorian date input for every other language. The bound
 * value is always an ISO date string (yyyy-mm-dd).
 */
@Component({
  selector: 'app-jalali-date-field',
  imports: [FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JalaliDateField),
      multi: true,
    },
  ],
  template: `
    <div class="jdate" [class.jdate--ltr]="!isPersian()">
      @if (isPersian()) {
        <div class="jdate__card">
          <div class="jdate__head">
            <span class="jdate__label">{{ label() || 'تاریخ' }}</span>
            <span class="jdate__value">{{ pretty() }}</span>
          </div>
          <div class="jdate__row">
            <select
              class="jdate__select"
              [ngModel]="day()"
              (ngModelChange)="setJalali({ day: +$event })"
              [disabled]="disabled()"
              aria-label="روز"
            >
              @for (d of days(); track d) {
                <option [ngValue]="d">{{ fa(d) }}</option>
              }
            </select>
            <select
              class="jdate__select jdate__select--month"
              [ngModel]="month()"
              (ngModelChange)="setJalali({ month: +$event })"
              [disabled]="disabled()"
              aria-label="ماه"
            >
              @for (m of months; track m.value) {
                <option [ngValue]="m.value">{{ m.label }}</option>
              }
            </select>
            <select
              class="jdate__select"
              [ngModel]="year()"
              (ngModelChange)="setJalali({ year: +$event })"
              [disabled]="disabled()"
              aria-label="سال"
            >
              @for (y of years(); track y) {
                <option [ngValue]="y">{{ fa(y) }}</option>
              }
            </select>
            <button type="button" class="jdate__today" (click)="setToday()" [disabled]="disabled()">
              امروز
            </button>
          </div>
        </div>
      } @else {
        <input
          class="jdate__input"
          type="date"
          dir="ltr"
          [ngModel]="value()"
          (ngModelChange)="setIso($event)"
          [disabled]="disabled()"
          [attr.aria-label]="label() || 'Date'"
        />
      }
    </div>
  `,
  styles: `
    .jdate {
      width: 100%;
    }

    .jdate__card {
      display: grid;
      gap: 0.45rem;
      padding: 0.65rem 0.75rem;
      border: 1px solid var(--ry-line-strong, #d9d2bf);
      border-radius: 14px;
      background: linear-gradient(180deg, #fffdf7, #faf5e7);
    }

    .jdate__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.78rem;
      color: var(--ry-muted, #7c857f);
    }

    .jdate__value {
      font-weight: 700;
      color: var(--ry-green, #1c6b3a);
    }

    .jdate__row {
      display: flex;
      gap: 0.35rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .jdate__select,
    .jdate__input {
      flex: 1;
      min-width: 74px;
      padding: 0.45rem 0.5rem;
      border: 1px solid var(--ry-line-strong, #d9d2bf);
      border-radius: 9px;
      background: #fff;
      font: inherit;
      font-size: 0.85rem;
      color: var(--ry-ink, #1b2a20);
    }

    .jdate__select--month {
      flex: 1.4;
    }

    .jdate__today {
      border: 0;
      border-radius: 9px;
      padding: 0.45rem 0.65rem;
      background: var(--ry-mint, #e5f1e8);
      color: var(--ry-green, #1c6b3a);
      font: inherit;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
    }

    .jdate__input {
      width: 100%;
    }
  `,
})
export class JalaliDateField implements ControlValueAccessor {
  private readonly i18n = inject(LocaleService);

  readonly label = input('');

  readonly value = signal('');
  readonly disabled = signal(false);
  readonly isPersian = computed(() => this.i18n.locale() === 'fa');

  readonly jalali = computed(() => isoToJalali(this.value()) ?? toJalali(new Date()));
  readonly year = computed(() => this.jalali().year);
  readonly month = computed(() => this.jalali().month);
  readonly day = computed(() => this.jalali().day);
  readonly days = computed(() => {
    const length = jalaliMonthLength(this.year(), this.month());
    return Array.from({ length }, (_, index) => index + 1);
  });
  readonly years = computed(() => {
    const current = toJalali(new Date()).year;
    const base = this.year();
    const min = Math.min(current - 15, base - 2);
    const max = Math.max(current + 5, base + 2);
    const list: number[] = [];
    for (let y = max; y >= min; y -= 1) {
      list.push(y);
    }
    return list;
  });
  readonly months = JALALI_MONTH_NAMES.map((label, index) => ({ value: index + 1, label }));

  readonly pretty = computed(() => {
    const j = this.jalali();
    return `${toPersianDigits(j.day)} ${JALALI_MONTH_NAMES[j.month - 1]} ${toPersianDigits(j.year)}`;
  });

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: string | null | undefined): void {
    this.value.set((value ?? '').slice(0, 10));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  setIso(iso: string): void {
    this.value.set(iso);
    this.onChange(iso);
    this.onTouched();
  }

  setJalali(patch: { year?: number; month?: number; day?: number }): void {
    const current = this.jalali();
    const year = patch.year ?? current.year;
    const month = patch.month ?? current.month;
    const maxDay = jalaliMonthLength(year, month);
    const day = Math.min(patch.day ?? current.day, maxDay);
    this.setIso(fromJalaliIso(year, month, day));
  }

  setToday(): void {
    const today = toJalali(new Date());
    this.setIso(fromJalaliIso(today.year, today.month, today.day));
  }

  fa(value: number): string {
    return toPersianDigits(value);
  }
}
