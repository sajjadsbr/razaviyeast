import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiClient, PublicAgency } from '../../core/api/api-client';
import { href } from '../../core/content/href';
import { toPersianDigits } from '../../core/date/jalali';
import { Crumb, PageHead } from '../../shared/page-head';
import { Icon } from '../../shared/icon';

/** Shown when the API is offline, so the page never looks broken. */
const FALLBACK: PublicAgency[] = [
  { id: 1, name: 'مهر یاران جام (تعاونی تهیه و توزیع نانوایان)', province: 'خراسان رضوی', city: 'تربت جام', phone: '05152539504', address: null, website: null, isForeign: false },
  { id: 2, name: 'نامی نیک نهاد (سه نان)', province: 'البرز', city: 'کرج', phone: null, address: null, website: null, isForeign: false },
  { id: 3, name: 'اردستانی محمد ابوالحسنی', province: 'خراسان شمالی', city: 'آشخانه', phone: '09155848843', address: null, website: null, isForeign: false },
  { id: 4, name: 'آریاوند کاظم', province: 'خراسان شمالی', city: 'اسفراین', phone: '09153721969', address: null, website: null, isForeign: false },
  { id: 5, name: 'ابراهیمی مسعود', province: 'آذربایجان شرقی', city: 'اردبیل', phone: '09141154458', address: null, website: null, isForeign: false },
  { id: 6, name: 'اتحادیه صنف نانوایان جغتای', province: 'خراسان رضوی', city: 'جغتای', phone: '05145622824', address: null, website: null, isForeign: false },
  { id: 7, name: 'اتحادیه صنف نانوایان فاروج', province: 'خراسان شمالی', city: 'فاروج', phone: '05836424585', address: null, website: null, isForeign: false },
  { id: 8, name: 'اتحادیه صنف نانوایان و آسیابداران گناباد', province: 'خراسان رضوی', city: 'گناباد', phone: '05157251524', address: null, website: null, isForeign: false },
  { id: 9, name: 'تقی زاده محمد', province: 'خراسان شمالی', city: 'شیروان', phone: '09151889613', address: null, website: null, isForeign: false },
  { id: 10, name: 'حسین زاده آهنگری جانعلی', province: 'مازندران', city: 'بابل', phone: '09111116014', address: null, website: null, isForeign: false },
  { id: 11, name: 'خسروی زیولائی هرمز', province: 'مازندران', city: 'قائم شهر', phone: '09112243578', address: null, website: null, isForeign: false },
  { id: 12, name: 'داوودی علی', province: 'خراسان رضوی', city: 'مشهد', phone: '09125180148', address: null, website: null, isForeign: false },
  { id: 13, name: 'دهدار سعید', province: 'سیستان و بلوچستان', city: 'زابل', phone: '09153422520', address: null, website: null, isForeign: false },
  { id: 14, name: 'روحانی سراجی سیده سحر', province: 'خراسان رضوی', city: 'چناران', phone: '09151259389', address: null, website: null, isForeign: false },
];

/** Domestic and foreign sales agencies. `foreign` comes from the route. */
@Component({
  selector: 'app-agencies-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head
      [title]="foreign ? 'نمایندگی‌های خارجی' : 'نمایندگی‌های داخلی'"
      [lede]="
        foreign
          ? 'نمایندگی‌ها و همکاران فروش خمیرمایه رضوی در کشورهای دیگر.'
          : 'شبکه فروش خمیرمایه رضوی در استان‌ها و شهرهای ایران.'
      "
      [crumbs]="crumbs"
    />

    <section class="agencies shell">
      <div class="agencies__bar">
        <div class="tabs" role="tablist" aria-label="نوع نمایندگی">
          <a
            role="tab"
            [attr.aria-selected]="!foreign"
            [routerLink]="href('/agencies')"
            [class.tabs__item--active]="!foreign"
            class="tabs__item"
          >
            <app-icon name="map-pin" [size]="16" />
            داخلی
          </a>
          <a
            role="tab"
            [attr.aria-selected]="foreign"
            [routerLink]="href('/agencies/foreign')"
            [class.tabs__item--active]="foreign"
            class="tabs__item"
          >
            <app-icon name="globe" [size]="16" />
            خارجی
          </a>
        </div>

        <label class="search">
          <span class="sr-only">جست‌وجوی نمایندگی</span>
          <app-icon name="search" [size]="17" />
          <input
            type="search"
            [value]="term()"
            (input)="term.set(value($event))"
            placeholder="نام نمایندگی، استان یا شهر"
            autocomplete="off"
          />
        </label>
      </div>

      <div class="summary">
        <span>
          <strong>{{ fa(filtered().length) }}</strong>
          نمایندگی
        </span>
        @if (provinces().length > 1) {
          <div class="chips">
            <button
              type="button"
              class="chip"
              [class.chip--active]="province() === ''"
              (click)="province.set('')"
            >
              همه استان‌ها
            </button>
            @for (item of provinces(); track item) {
              <button
                type="button"
                class="chip"
                [class.chip--active]="province() === item"
                (click)="province.set(item)"
              >
                {{ item }}
              </button>
            }
          </div>
        }
      </div>

      @if (loading()) {
        <div class="grid" aria-busy="true">
          @for (placeholder of [1, 2, 3, 4, 5, 6]; track placeholder) {
            <div class="card card--skeleton"></div>
          }
        </div>
      } @else if (filtered().length === 0) {
        <div class="empty">
          <app-icon name="map-pin" [size]="28" />
          <p>
            @if (term() || province()) {
              نمایندگی‌ای با این مشخصات پیدا نشد.
            } @else {
              فهرست نمایندگی‌های {{ foreign ? 'خارجی' : 'داخلی' }} در حال تکمیل است.
            }
          </p>
          <span>برای دریافت اطلاعات با دفتر بازرگانی تماس بگیرید.</span>
        </div>
      } @else {
        <ul class="grid">
          @for (agency of filtered(); track agency.id) {
            <li class="card">
              @if (agency.imagePath) {
                <img class="card__image" [src]="agency.imagePath" [alt]="agency.name" loading="lazy" />
              }
              <div class="card__top">
                <span class="card__icon">
                  <app-icon [name]="foreign ? 'globe' : 'map-pin'" [size]="18" />
                </span>
                @if (agency.city) {
                  <span class="card__city">{{ agency.city }}</span>
                }
              </div>

              <h2 class="card__name">{{ agency.name }}</h2>

              @if (agency.province) {
                <p class="card__province">
                  <app-icon name="location" [size]="14" />
                  {{ agency.province }}
                </p>
              }

              @if (agency.address) {
                <p class="card__address">{{ agency.address }}</p>
              }

              <div class="card__foot">
                @if (agency.phone) {
                  <a class="card__phone" [href]="'tel:' + agency.phone">
                    <app-icon name="phone" [size]="15" />
                    <span dir="ltr">{{ agency.phone }}</span>
                  </a>
                } @else {
                  <span class="card__phone card__phone--muted">تلفن ثبت نشده</span>
                }
                @if (agency.website) {
                  <a
                    class="card__link"
                    [href]="agency.website"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="وب‌سایت نمایندگی"
                  >
                    <app-icon name="external" [size]="15" />
                  </a>
                }
              </div>
            </li>
          }
        </ul>
      }

      <div class="cta">
        <div>
          <h2 class="cta__title">می‌خواهید نماینده خمیرمایه رضوی شوید؟</h2>
          <p class="cta__text">فرم درخواست همکاری را پر کنید؛ کارشناسان ما با شما تماس می‌گیرند.</p>
        </div>
        <a class="btn btn--solid" [routerLink]="href('/contact/cooperation')">
          درخواست نمایندگی
          <app-icon name="arrow-left" [size]="16" />
        </a>
      </div>
    </section>
  `,
  styles: `
    .agencies {
      padding-block: clamp(1.75rem, 3.5vw, 2.75rem) clamp(2.5rem, 5vw, 4rem);
    }

    .agencies__bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .tabs {
      display: inline-flex;
      background: var(--ry-cream);
      border: 1px solid var(--ry-cream-deep);
      border-radius: 999px;
      padding: 0.25rem;
      gap: 0.2rem;
    }

    .tabs__item {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.42rem 1rem;
      border-radius: 999px;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-muted);
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease);
    }

    .tabs__item--active {
      background: var(--ry-forest);
      color: var(--ry-on-green);
    }

    .search {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      min-width: min(100%, 340px);
      flex: 1;
      max-width: 460px;
      padding: 0.6rem 1rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: 999px;
      background: #fffdf7;
      color: var(--ry-muted);
    }

    .search input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      font: inherit;
      font-size: var(--ry-step-0);
      color: var(--ry-ink);
    }

    .search input:focus-visible {
      outline: none;
    }

    .summary {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 1.35rem;
      padding-bottom: 0.5rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .summary strong {
      font-family: var(--ry-font-display);
      font-size: 1.1rem;
      color: var(--ry-forest);
      margin-inline-end: 0.2rem;
    }

    .chips {
      display: flex;
      gap: 0.4rem;
      overflow-x: auto;
      padding-bottom: 0.2rem;
      scrollbar-width: none;
    }

    .chips::-webkit-scrollbar {
      display: none;
    }

    .chip {
      flex: none;
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      border-radius: 999px;
      padding: 0.25rem 0.7rem;
      font: inherit;
      font-size: var(--ry-step--2);
      color: var(--ry-ink-soft);
      cursor: pointer;
    }

    .chip--active {
      background: var(--ry-mint);
      border-color: var(--ry-green);
      color: var(--ry-green);
      font-weight: 600;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.9rem;
      margin-top: 1rem;
    }

    .card {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      padding: 1rem 1.05rem 1.1rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      background: #fffdf7;
      transition:
        border-color 0.2s var(--ry-ease),
        box-shadow 0.2s var(--ry-ease);
    }

    .card:hover {
      border-color: var(--ry-leaf);
      box-shadow: var(--ry-shadow);
    }

    .card--skeleton {
      min-height: 150px;
      background: linear-gradient(110deg, var(--ry-cream) 30%, #fffdf7 50%, var(--ry-cream) 70%);
      background-size: 220% 100%;
      animation: shimmer 1.3s linear infinite;
      border-color: transparent;
    }

    .card__image {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      border-radius: var(--ry-radius-sm);
      margin-bottom: 0.2rem;
      background: var(--ry-cream);
    }

    .card__top {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .card__icon {
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border-radius: 10px;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    .card__city {
      font-size: var(--ry-step--2);
      color: var(--ry-green);
      background: rgba(28, 107, 58, 0.08);
      border-radius: 999px;
      padding: 0.1rem 0.55rem;
    }

    .card__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 700;
      line-height: 1.75;
      color: var(--ry-forest);
    }

    .card__province,
    .card__address {
      display: flex;
      align-items: center;
      gap: 0.3rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.8;
    }

    .card__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.65rem;
      border-top: 1px dashed var(--ry-line);
    }

    .card__phone {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
    }

    .card__phone--muted {
      color: var(--ry-muted);
      font-weight: 400;
    }

    .card__link {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-cream);
      color: var(--ry-forest);
    }

    .empty {
      display: grid;
      justify-items: center;
      gap: 0.4rem;
      text-align: center;
      padding: 3rem 1rem;
      margin-top: 1rem;
      border: 1px dashed var(--ry-line-strong);
      border-radius: var(--ry-radius);
      color: var(--ry-muted);
    }

    .empty p {
      font-weight: 600;
      color: var(--ry-ink-soft);
    }

    .empty span {
      font-size: var(--ry-step--1);
    }

    .cta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.25rem;
      flex-wrap: wrap;
      margin-top: 2.5rem;
      padding: 1.4rem 1.6rem;
      border-radius: var(--ry-radius-lg);
      background:
        radial-gradient(60% 120% at 100% 0%, rgba(216, 162, 39, 0.16), transparent 70%),
        var(--ry-forest);
      color: var(--ry-on-green);
    }

    .cta__title {
      font-size: var(--ry-step-2);
      color: var(--ry-on-green);
    }

    .cta__text {
      margin-top: 0.35rem;
      font-size: var(--ry-step--1);
      color: rgba(246, 243, 232, 0.7);
    }

    @keyframes shimmer {
      to {
        background-position: -220% 0;
      }
    }

    @media (max-width: 1020px) {
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .grid {
        grid-template-columns: 1fr;
      }

      .agencies__bar {
        align-items: stretch;
      }

      .search {
        max-width: none;
      }

      .cta {
        padding: 1.15rem;
      }

      .cta .btn {
        width: 100%;
        justify-content: center;
      }
    }
  `,
})
export class AgenciesPage {
  private readonly api = inject(ApiClient);
  private readonly route = inject(ActivatedRoute);

  readonly href = href;
  readonly foreign = this.route.snapshot.data['foreign'] === true;
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'نمایندگی‌ها' },
  ];

  readonly rows = signal<PublicAgency[]>([]);
  readonly loading = signal(true);
  readonly term = signal('');
  readonly province = signal('');

  readonly filtered = computed(() => {
    const query = normalize(this.term());
    const province = this.province();

    return this.rows().filter((row) => {
      if (province && row.province !== province) {
        return false;
      }
      if (!query) {
        return true;
      }
      return normalize(`${row.name} ${row.province} ${row.city} ${row.address ?? ''}`).includes(query);
    });
  });

  readonly provinces = computed(() =>
    [...new Set(this.rows().map((row) => row.province).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'fa'),
    ),
  );

  constructor() {
    this.api.publicAgencies(this.foreign).subscribe({
      next: (rows) => {
        this.rows.set(rows.length > 0 ? rows : this.foreign ? [] : FALLBACK);
        this.loading.set(false);
      },
      error: () => {
        this.rows.set(this.foreign ? [] : FALLBACK);
        this.loading.set(false);
      },
    });
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  fa(value: number): string {
    return toPersianDigits(value);
  }
}

function normalize(value: string): string {
  return value.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
}
