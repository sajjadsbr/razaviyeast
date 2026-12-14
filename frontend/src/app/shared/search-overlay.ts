import { Component, ElementRef, afterNextRender, computed, inject, output, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PRODUCTS, NEWS, ABOUT_PAGES, PRODUCT_CATEGORIES } from '../core/content/site-content';
import { href } from '../core/content/href';
import { LocaleService } from '../core/i18n/locale.service';
import { Icon, IconName } from './icon';

interface SearchEntry {
  title: string;
  summary: string;
  path: string;
  group: string;
  icon: IconName;
}

interface SearchGroup {
  label: string;
  icon: IconName;
  items: SearchEntry[];
}

const EXTRA_PAGES: SearchEntry[] = [
  { title: 'نمایندگی‌های داخلی', summary: 'فهرست نمایندگی‌های شرکت در استان‌ها', path: '/agencies', group: 'صفحه‌ها', icon: 'map-pin' },
  { title: 'نمایندگی‌های خارجی', summary: 'نمایندگی‌های شرکت در کشورهای دیگر', path: '/agencies/foreign', group: 'صفحه‌ها', icon: 'globe' },
  { title: 'معرفی هیئت‌مدیره', summary: 'اعضای هیئت‌مدیره و سمت هر عضو', path: '/board', group: 'صفحه‌ها', icon: 'users' },
  { title: 'مدیران شرکت', summary: 'تیم مدیریت و مسئولیت هر واحد', path: '/managers', group: 'صفحه‌ها', icon: 'users' },
  { title: 'نمانام‌ها', summary: 'برندهای رضوی و عالیمایه', path: '/brands', group: 'صفحه‌ها', icon: 'tag' },
  { title: 'خمیرمایه رضوی در بورس', summary: 'گزارش‌های مالی و بورسی غمایه', path: '/stock', group: 'صفحه‌ها', icon: 'chart' },
  { title: 'مزایدات و مناقصات', summary: 'فرصت‌های همکاری و مناقصه‌ها', path: '/p/tenders', group: 'صفحه‌ها', icon: 'file' },
  { title: 'مدیا', summary: 'تصاویر کارخانه و رویدادها', path: '/p/media', group: 'صفحه‌ها', icon: 'image' },
  { title: 'مقالات', summary: 'دانستنی‌های خمیرمایه و نان', path: '/p/blog', group: 'صفحه‌ها', icon: 'pen' },
  { title: 'ارتباط با ما', summary: 'تلفن، نشانی و فرم پیام', path: '/contact', group: 'صفحه‌ها', icon: 'mail' },
  { title: 'درخواست همکاری', summary: 'ارسال رزومه و درخواست استخدام', path: '/contact/cooperation', group: 'صفحه‌ها', icon: 'users' },
  { title: 'انتقادات و پیشنهادات', summary: 'پیام خود را با مدیران در میان بگذارید', path: '/contact/feedback', group: 'صفحه‌ها', icon: 'message' },
];

const INDEX: SearchEntry[] = [
  ...PRODUCTS.filter((product) => product.status === 'available').map<SearchEntry>((product) => ({
    title: product.name,
    summary: [product.brand, product.pack].filter(Boolean).join(' · ') || 'محصول خمیرمایه رضوی',
    path: `/products/${product.slug}`,
    group: 'محصولات',
    icon: 'package',
  })),
  ...NEWS.map<SearchEntry>((item) => ({
    title: item.title,
    summary: item.date ?? 'خبر شرکت خمیرمایه رضوی',
    path: `/news/${item.id}`,
    group: 'اخبار',
    icon: 'news',
  })),
  ...ABOUT_PAGES.map<SearchEntry>((page) => ({
    title: page.title,
    summary: page.lede,
    path: `/about/${page.slug}`,
    group: 'درباره ما',
    icon: 'info',
  })),
  ...EXTRA_PAGES,
];

const POPULAR: SearchEntry[] = [
  EXTRA_PAGES[0],
  INDEX[0],
  EXTRA_PAGES[5],
  EXTRA_PAGES[10],
];

function normalize(value: string): string {
  return value
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/[ًٌٍَُِّْ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

@Component({
  selector: 'app-search-overlay',
  imports: [Icon],
  template: `
    <div class="backdrop" (click)="close.emit()" aria-hidden="true"></div>

    <div class="panel" role="dialog" aria-modal="true" [attr.aria-label]="i18n.t('search.title')">
      <div class="panel__bar">
        <app-icon name="search" [size]="20" />
        <input
          #field
          type="search"
          [value]="term()"
          (input)="term.set(value($event))"
          (keydown.escape)="close.emit()"
          (keydown.enter)="openFirst()"
          [placeholder]="i18n.t('search.placeholder')"
          autocomplete="off"
          aria-label="عبارت جست‌وجو"
        />
        @if (term()) {
          <button type="button" class="panel__clear" (click)="term.set('')" aria-label="پاک کردن">
            <app-icon name="close" [size]="16" />
          </button>
        }
        <button type="button" class="panel__close" (click)="close.emit()" aria-label="بستن جست‌وجو">
          {{ i18n.t('search.close') }}
          <span class="panel__key">Esc</span>
        </button>
      </div>

      <div class="panel__body">
        @if (!term().trim()) {
          <p class="panel__hint">{{ i18n.t('search.hint') }}</p>
          <ul class="chips">
            @for (category of categories; track category.id) {
              <li>
                <button type="button" (click)="term.set(category.name)">{{ category.name }}</button>
              </li>
            }
          </ul>
          <h3 class="panel__title">{{ i18n.t('search.popular') }}</h3>
          <ul class="results">
            @for (item of popular; track item.path) {
              <li>
                <button type="button" class="result" (click)="open(item.path)">
                  <span class="result__icon"><app-icon [name]="item.icon" [size]="18" /></span>
                  <span class="result__text">
                    <strong>{{ item.title }}</strong>
                    <small>{{ item.summary }}</small>
                  </span>
                  <app-icon name="arrow-left" [size]="16" />
                </button>
              </li>
            }
          </ul>
        } @else if (groups().length === 0) {
          <div class="empty">
            <app-icon name="search" [size]="30" />
            <p>{{ i18n.t('search.empty') }}</p>
            <span>واژه کوتاه‌تری بنویسید یا یکی از دسته‌ها را انتخاب کنید.</span>
          </div>
        } @else {
          @for (group of groups(); track group.label) {
            <section class="group">
              <h3 class="panel__title">
                <app-icon [name]="group.icon" [size]="16" />
                {{ group.label }}
                <span class="panel__count">{{ group.items.length }}</span>
              </h3>
              <ul class="results">
                @for (item of group.items; track item.path) {
                  <li>
                    <button type="button" class="result" (click)="open(item.path)">
                      <span class="result__icon"><app-icon [name]="item.icon" [size]="18" /></span>
                      <span class="result__text">
                        <strong>{{ item.title }}</strong>
                        <small>{{ item.summary }}</small>
                      </span>
                      <app-icon name="arrow-left" [size]="16" />
                    </button>
                  </li>
                }
              </ul>
            </section>
          }
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 120;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: clamp(0.75rem, 4vh, 4rem) var(--ry-gutter);
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(6, 24, 14, 0.62);
      backdrop-filter: blur(4px);
      animation: fade 0.18s var(--ry-ease);
    }

    .panel {
      position: relative;
      width: min(100%, 780px);
      max-height: min(82vh, 760px);
      display: flex;
      flex-direction: column;
      background: var(--ry-paper);
      border-radius: var(--ry-radius-lg);
      box-shadow: 0 40px 90px -40px rgba(4, 20, 11, 0.7);
      overflow: hidden;
      animation: rise 0.22s var(--ry-ease);
    }

    .panel__bar {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.9rem 1.1rem;
      border-bottom: 1px solid var(--ry-line);
      background: #fffdf7;
    }

    .panel__bar input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      font: inherit;
      font-size: var(--ry-step-1);
      color: var(--ry-ink);
      padding: 0.4rem 0;
    }

    .panel__bar input:focus-visible {
      outline: none;
    }

    .panel__clear,
    .panel__close {
      border: 0;
      background: none;
      cursor: pointer;
      color: var(--ry-muted);
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: var(--ry-step--1);
      padding: 0.3rem;
    }

    .panel__close:hover {
      color: var(--ry-forest);
    }

    .panel__key {
      border: 1px solid var(--ry-line-strong);
      border-radius: 5px;
      padding: 0 0.3rem;
      font-size: 0.7rem;
      line-height: 1.5;
    }

    .panel__body {
      overflow-y: auto;
      padding: 1.1rem 1.1rem 1.4rem;
      overscroll-behavior: contain;
    }

    .panel__hint {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin: 0.8rem 0 1.2rem;
    }

    .chips button {
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      border-radius: 999px;
      padding: 0.3rem 0.8rem;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
      cursor: pointer;
    }

    .chips button:hover {
      border-color: var(--ry-green);
      color: var(--ry-green);
    }

    .panel__title {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-family: var(--ry-font-body);
      font-size: var(--ry-step--1);
      font-weight: 700;
      color: var(--ry-muted);
      margin: 1.1rem 0 0.5rem;
    }

    .panel__count {
      margin-inline-start: auto;
      font-weight: 500;
      color: var(--ry-muted);
      font-size: var(--ry-step--2);
      background: var(--ry-cream);
      border-radius: 999px;
      padding: 0 0.5rem;
    }

    .group:first-child .panel__title {
      margin-top: 0.2rem;
    }

    .results {
      display: grid;
      gap: 0.3rem;
    }

    .result {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-align: start;
      border: 0;
      background: transparent;
      border-radius: var(--ry-radius-sm);
      padding: 0.6rem 0.7rem;
      cursor: pointer;
      transition: background 0.16s var(--ry-ease);
    }

    .result:hover,
    .result:focus-visible {
      background: var(--ry-cream);
      outline: none;
    }

    .result__icon {
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border-radius: 10px;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    .result__text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 0.1rem;
    }

    .result__text strong {
      font-size: var(--ry-step-0);
      font-weight: 600;
      color: var(--ry-forest);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .result__text small {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .empty {
      display: grid;
      justify-items: center;
      gap: 0.4rem;
      text-align: center;
      padding: 2.5rem 1rem;
      color: var(--ry-muted);
    }

    .empty p {
      font-weight: 600;
      color: var(--ry-ink-soft);
    }

    .empty span {
      font-size: var(--ry-step--1);
    }

    @keyframes fade {
      from {
        opacity: 0;
      }
    }

    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(-14px) scale(0.99);
      }
    }

    @media (max-width: 640px) {
      :host {
        padding: 0;
      }

      .panel {
        width: 100%;
        height: 100%;
        max-height: none;
        border-radius: 0;
      }

      .panel__close {
        font-size: 0;
      }

      .panel__close app-icon,
      .panel__close .panel__key {
        font-size: var(--ry-step--1);
      }
    }
  `,
})
export class SearchOverlay {
  private readonly router = inject(Router);
  readonly i18n = inject(LocaleService);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');

  readonly close = output<void>();
  readonly term = signal('');
  readonly categories = PRODUCT_CATEGORIES;
  readonly popular = POPULAR;
  readonly total = INDEX.length;

  private readonly searchable = INDEX.map((entry) => ({
    entry,
    haystack: normalize(`${entry.title} ${entry.summary} ${entry.group}`),
  }));

  readonly groups = computed<SearchGroup[]>(() => {
    const query = normalize(this.term());
    if (query.length === 0) {
      return [];
    }

    const words = query.split(' ').filter(Boolean);
    const matches = this.searchable.filter((row) => words.every((word) => row.haystack.includes(word)));

    const byGroup = new Map<string, SearchEntry[]>();
    for (const match of matches.slice(0, 40)) {
      const list = byGroup.get(match.entry.group) ?? [];
      list.push(match.entry);
      byGroup.set(match.entry.group, list);
    }

    const order = ['محصولات', 'اخبار', 'صفحه‌ها', 'درباره ما'];
    const icons: Record<string, IconName> = {
      محصولات: 'package',
      اخبار: 'news',
      صفحه‌ها: 'grid',
      'درباره ما': 'info',
    };

    return order
      .filter((label) => byGroup.has(label))
      .map((label) => ({
        label,
        icon: icons[label] ?? 'grid',
        items: (byGroup.get(label) ?? []).slice(0, 6),
      }));
  });

  constructor() {
    afterNextRender(() => {
      document.body.style.overflow = 'hidden';
      this.field()?.nativeElement.focus();
    });
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  openFirst(): void {
    const first = this.groups()[0]?.items[0];
    if (first) {
      this.open(first.path);
    }
  }

  open(path: string): void {
    void this.router.navigateByUrl(href(path));
    this.close.emit();
  }
}
