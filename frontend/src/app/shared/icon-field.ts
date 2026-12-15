import { Component, computed, model, signal } from '@angular/core';
import { Icon, IconName } from './icon';

export const ICON_NAMES: { name: IconName; label: string }[] = [
  { name: 'home', label: 'خانه' },
  { name: 'info', label: 'اطلاعات' },
  { name: 'package', label: 'بسته محصول' },
  { name: 'tag', label: 'برچسب' },
  { name: 'map-pin', label: 'موقعیت' },
  { name: 'globe', label: 'کره زمین' },
  { name: 'award', label: 'جایزه' },
  { name: 'news', label: 'خبر' },
  { name: 'chart', label: 'نمودار' },
  { name: 'mail', label: 'ایمیل' },
  { name: 'grid', label: 'شبکه' },
  { name: 'file', label: 'سند' },
  { name: 'image', label: 'تصویر' },
  { name: 'pen', label: 'قلم' },
  { name: 'help', label: 'راهنما' },
  { name: 'message', label: 'پیام' },
  { name: 'users', label: 'کاربران' },
  { name: 'star', label: 'ستاره' },
  { name: 'search', label: 'جست‌وجو' },
  { name: 'close', label: 'بستن' },
  { name: 'menu', label: 'منو' },
  { name: 'chevron-down', label: 'فلش پایین' },
  { name: 'chevron-left', label: 'فلش چپ' },
  { name: 'chevron-right', label: 'فلش راست' },
  { name: 'arrow-up', label: 'فلش بالا' },
  { name: 'arrow-left', label: 'فلش چپ' },
  { name: 'arrow-right', label: 'فلش راست' },
  { name: 'phone', label: 'تلفن' },
  { name: 'fax', label: 'فکس' },
  { name: 'clock', label: 'ساعت' },
  { name: 'location', label: 'مکان' },
  { name: 'instagram', label: 'اینستاگرام' },
  { name: 'telegram', label: 'تلگرام' },
  { name: 'linkedin', label: 'لینکدین' },
  { name: 'aparat', label: 'آپارات' },
  { name: 'whatsapp', label: 'واتس‌اپ' },
  { name: 'shield', label: 'سپر' },
  { name: 'check', label: 'تیک' },
  { name: 'download', label: 'دانلود' },
  { name: 'sparkle', label: 'درخشش' },
  { name: 'external', label: 'پیوند بیرونی' },
  { name: 'refresh', label: 'تازه‌سازی' },
  { name: 'lock', label: 'قفل' },
  { name: 'user', label: 'کاربر' },
  { name: 'leaf', label: 'برگ' },
  { name: 'factory', label: 'کارخانه' },
  { name: 'truck', label: 'کامیون' },
];

/** Icon picker: shows the real icon next to its name so the admin sees it. */
@Component({
  selector: 'app-icon-field',
  imports: [Icon],
  template: `
    <div class="ipick">
      <div class="ipick__current">
        <span class="ipick__preview">
          @if (value()) {
            <app-icon [name]="$any(value())" [size]="20" />
          } @else {
            <app-icon name="grid" [size]="20" />
          }
        </span>
        <input
          class="ipick__search"
          type="search"
          placeholder="جست‌وجوی آیکون…"
          [value]="term()"
          (input)="term.set(valueOf($event))"
        />
        @if (value()) {
          <button type="button" class="ipick__clear" (click)="pick('')">حذف آیکون</button>
        }
      </div>

      @if (open()) {
        <div class="ipick__grid" role="listbox" aria-label="انتخاب آیکون">
          @for (item of filtered(); track item.name) {
            <button
              type="button"
              class="ipick__item"
              [class.ipick__item--active]="item.name === value()"
              (click)="pick(item.name)"
              [title]="item.label"
            >
              <app-icon [name]="item.name" [size]="20" />
              <span>{{ item.label }}</span>
            </button>
          } @empty {
            <p class="ipick__empty">آیکونی با این نام پیدا نشد.</p>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ipick {
      display: grid;
      gap: 0.4rem;
    }

    .ipick__current {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .ipick__preview {
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border-radius: 10px;
      border: 1px solid var(--ry-line-strong, #d9d2bf);
      background: #fffdf7;
      color: var(--ry-green, #1c6b3a);
      cursor: pointer;
      flex: none;
    }

    .ipick__search {
      flex: 1;
      min-width: 0;
      padding: 0.5rem 0.6rem;
      border: 1px solid var(--ry-line-strong, #d9d2bf);
      border-radius: 9px;
      font: inherit;
      font-size: 0.85rem;
    }

    .ipick__clear {
      border: 0;
      background: #fdeeec;
      color: #a33222;
      border-radius: 8px;
      padding: 0.35rem 0.55rem;
      font: inherit;
      font-size: 0.75rem;
      cursor: pointer;
    }

    .ipick__grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
      gap: 0.35rem;
      max-height: 230px;
      overflow-y: auto;
      padding: 0.5rem;
      border: 1px solid var(--ry-line, #e6e0d0);
      border-radius: 12px;
      background: #fbf8ef;
    }

    .ipick__item {
      display: grid;
      justify-items: center;
      gap: 0.25rem;
      padding: 0.5rem 0.25rem;
      border: 1px solid transparent;
      border-radius: 10px;
      background: #fffdf7;
      color: var(--ry-ink-soft, #44554a);
      font: inherit;
      font-size: 0.68rem;
      cursor: pointer;
    }

    .ipick__item:hover {
      border-color: var(--ry-leaf, #7ba83f);
      color: var(--ry-green, #1c6b3a);
    }

    .ipick__item--active {
      border-color: var(--ry-green, #1c6b3a);
      background: var(--ry-mint, #e5f1e8);
      color: var(--ry-green, #1c6b3a);
      font-weight: 700;
    }

    .ipick__empty {
      grid-column: 1 / -1;
      margin: 0.5rem;
      font-size: 0.78rem;
      color: var(--ry-muted, #7c857f);
    }
  `,
})
export class IconField {
  readonly value = model<string>('');
  readonly term = signal('');
  readonly open = signal(true);

  readonly filtered = computed(() => {
    const term = this.term().trim().toLowerCase();
    if (!term) {
      return ICON_NAMES;
    }
    return ICON_NAMES.filter(
      (item) => item.name.includes(term) || item.label.includes(term) || item.label.includes(this.term().trim()),
    );
  });

  pick(name: string): void {
    this.value.set(name);
  }

  valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
