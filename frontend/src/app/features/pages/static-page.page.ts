import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api/api-client';
import { href } from '../../core/content/href';
import { toPersianDigits } from '../../core/date/jalali';
import { Crumb, PageHead } from '../../shared/page-head';
import { Icon, IconName } from '../../shared/icon';

interface FallbackPage {
  title: string;
  lede: string;
  body: string;
  icon: IconName;
}

const FALLBACK: Record<string, FallbackPage> = {
  'live-shrine': {
    title: 'حریم مطهر رضوی (زنده)',
    lede: 'پخش زنده و تصاویر حریم مطهر رضوی.',
    body: 'پخش زنده حرم مطهر رضوی و تصاویر منتخب از فضای معنوی حرم، برای مخاطبان شرکت خمیرمایه رضوی در دسترس است.',
    icon: 'image',
  },
  tenders: {
    title: 'مزایدات و مناقصات',
    lede: 'فرصت‌های همکاری با شرکت خمیرمایه رضوی در قالب مزایدات و مناقصات.',
    body: 'شرکت خمیرمایه رضوی در چارچوب قانون برگزاری مناقصات، مزایدات و مناقصات خود را از همین صفحه اطلاع‌رسانی می‌کند. برای دریافت اسناد و ثبت پیشنهاد، با دفتر بازرگانی شرکت تماس بگیرید.',
    icon: 'file',
  },
  media: {
    title: 'مدیا',
    lede: 'گالری تصویر و ویدیوهای کارخانه، محصولات و رویدادهای شرکت.',
    body: 'در بخش مدیا، تصاویر کارخانه، خط تولید، بسته‌بندی محصولات و رویدادهای شرکت خمیرمایه رضوی در دسترس رسانه‌ها و مخاطبان قرار می‌گیرد.',
    icon: 'image',
  },
  blog: {
    title: 'مقالات',
    lede: 'دانستنی‌های خمیرمایه، نان و صنعت غذایی.',
    body: 'در این بخش مقاله‌های تخصصی کارشناسان شرکت خمیرمایه رضوی درباره خمیرمایه، بهبوددهنده‌های نان و کیفیت پخت منتشر می‌شود.',
    icon: 'pen',
  },
  privacy: {
    title: 'حریم خصوصی',
    lede: 'نحوه نگهداری و استفاده از اطلاعات کاربران این وب‌سایت.',
    body: 'شرکت خمیرمایه رضوی اطلاعاتی که از طریق فرم‌های این وب‌سایت ثبت می‌کنید را فقط برای پاسخ به همان درخواست استفاده می‌کند و در اختیار شخص ثالث قرار نمی‌دهد.',
    icon: 'shield',
  },
  terms: {
    title: 'شرایط استفاده',
    lede: 'قواعد استفاده از محتوای این وب‌سایت.',
    body: 'محتوای این وب‌سایت برای اطلاع‌رسانی عمومی منتشر شده است. بازنشر محتوا با ذکر منبع مجاز است.',
    icon: 'file',
  },
};

@Component({
  selector: 'app-static-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head [title]="title()" [lede]="lede()" [crumbs]="crumbs" />

    <article class="page shell">
      <div class="page__body">
        @for (paragraph of paragraphs(); track $index) {
          <p>{{ paragraph }}</p>
        }

        @if (!lede() && paragraphs().length === 0) {
          <p>محتوای این صفحه در حال آماده‌سازی است.</p>
        }

        <div class="page__note">
          <app-icon name="info" [size]="18" />
          <p>
            آخرین به‌روزرسانی این صفحه از طریق پنل مدیریت انجام می‌شود. برای اطلاعات بیشتر با
            ما در تماس باشید.
          </p>
        </div>

        <div class="page__actions">
          <a class="btn btn--solid" [routerLink]="href('/contact')">
            ارتباط با ما
            <app-icon name="arrow-left" [size]="16" />
          </a>
          <a class="btn btn--outline" [routerLink]="href('/products')">مشاهده محصولات</a>
        </div>
      </div>

      <aside class="page__aside">
        <h2 class="page__aside-title">بخش‌های مرتبط</h2>
        <ul class="links">
          @for (link of related; track link.path) {
            <li>
              <a [routerLink]="href(link.path)">
                <app-icon [name]="link.icon" [size]="17" />
                <span>{{ link.label }}</span>
                <app-icon name="chevron-left" [size]="14" />
              </a>
            </li>
          }
        </ul>
      </aside>
    </article>
  `,
  styles: `
    .page {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 300px;
      gap: clamp(1.5rem, 4vw, 3rem);
      padding-block: clamp(2rem, 4.5vw, 3.5rem);
    }

    .page__body {
      display: grid;
      gap: 1rem;
      align-content: start;
    }

    .page__body > p {
      color: var(--ry-ink-soft);
      line-height: 2.1;
      font-size: var(--ry-step-1);
      max-width: 68ch;
    }

    .page__note {
      display: flex;
      gap: 0.6rem;
      padding: 0.9rem 1rem;
      border-inline-start: 3px solid var(--ry-gold);
      background: var(--ry-cream);
      border-radius: var(--ry-radius-sm);
      color: var(--ry-ink-soft);
      font-size: var(--ry-step--1);
      max-width: 68ch;
    }

    .page__note app-icon {
      color: var(--ry-green);
      flex: none;
      margin-top: 0.15rem;
    }

    .page__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: 0.6rem;
    }

    .page__aside {
      align-self: start;
      padding: 1.1rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      background: #fffdf7;
    }

    .page__aside-title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 700;
      margin-bottom: 0.7rem;
    }

    .links a {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.55rem 0.4rem;
      border-bottom: 1px solid var(--ry-line);
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .links li:last-child a {
      border-bottom: 0;
    }

    .links a app-icon:first-child {
      color: var(--ry-green);
    }

    .links a app-icon:last-child {
      margin-inline-start: auto;
      color: var(--ry-muted);
    }

    .links a:hover {
      color: var(--ry-green);
    }

    @media (max-width: 860px) {
      .page {
        grid-template-columns: minmax(0, 1fr);
      }

      .page__aside {
        order: -1;
      }
    }
  `,
})
export class StaticPage {
  private readonly api = inject(ApiClient);
  private readonly route = inject(ActivatedRoute);

  readonly href = href;
  readonly slug = this.route.snapshot.paramMap.get('slug') ?? '';
  private readonly fallback = FALLBACK[this.slug];

  readonly title = signal(this.fallback?.title ?? 'صفحه');
  readonly lede = signal(this.fallback?.lede ?? '');
  readonly body = signal(this.fallback?.body ?? '');
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: this.fallback?.title ?? 'صفحه' },
  ];

  readonly related = [
    { label: 'محصولات', path: '/products', icon: 'package' as IconName },
    { label: 'اخبار', path: '/news', icon: 'news' as IconName },
    { label: 'مزایدات و مناقصات', path: '/p/tenders', icon: 'file' as IconName },
    { label: 'مدیا', path: '/p/media', icon: 'image' as IconName },
    { label: 'مقالات', path: '/p/blog', icon: 'pen' as IconName },
    { label: 'ارتباط با ما', path: '/contact', icon: 'mail' as IconName },
  ];

  readonly paragraphs = signal<string[]>(split(this.body()));

  constructor() {
    this.api.publicPages('fa').subscribe({
      next: (rows) => {
        const row = rows.find((item) => item.slug === this.slug);
        if (!row) {
          return;
        }
        this.title.set(row.title);
        this.lede.set(row.lede);
        this.body.set(row.body ?? '');
        this.paragraphs.set(split(row.body ?? ''));
      },
    });
  }
}

function split(body: string): string[] {
  return body
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

interface OtherLink {
  label: string;
  path: string;
  text: string;
  icon: IconName;
}

@Component({
  selector: 'app-other-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head
      title="سایر"
      lede="بخش‌های دیگر وب‌سایت خمیرمایه رضوی: مزایدات، مدیا، اخبار و مقالات."
      [crumbs]="crumbs"
    />

    <section class="other shell">
      <ul class="other__grid">
        @for (link of links; track link.path; let i = $index) {
          <li>
            <a class="other__card" [routerLink]="href(link.path)">
              <span class="other__num">{{ fa(i + 1) }}</span>
              <span class="other__icon"><app-icon [name]="link.icon" [size]="22" /></span>
              <h2 class="other__title">{{ link.label }}</h2>
              <p class="other__text">{{ link.text }}</p>
              <span class="other__go">
                مشاهده
                <app-icon name="arrow-left" [size]="15" />
              </span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .other {
      padding-block: clamp(2rem, 4vw, 3.5rem);
    }

    .other__grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }

    .other__card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1.4rem 1.5rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      background: #fffdf7;
      min-height: 190px;
      transition:
        border-color 0.25s var(--ry-ease),
        transform 0.25s var(--ry-ease),
        box-shadow 0.25s var(--ry-ease);
    }

    .other__card:hover {
      border-color: var(--ry-leaf);
      transform: translateY(-3px);
      box-shadow: var(--ry-shadow);
    }

    .other__num {
      position: absolute;
      inset-inline-end: 1.3rem;
      top: 1rem;
      font-family: var(--ry-font-display);
      font-size: 2rem;
      font-weight: 700;
      color: rgba(15, 53, 32, 0.08);
      line-height: 1;
    }

    .other__icon {
      width: 46px;
      height: 46px;
      display: grid;
      place-items: center;
      border-radius: 13px;
      background: var(--ry-mint);
      color: var(--ry-green);
    }

    .other__title {
      font-size: var(--ry-step-1);
      font-weight: 700;
      margin-top: 0.2rem;
    }

    .other__text {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.9;
    }

    .other__go {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      margin-top: auto;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
    }

    @media (max-width: 720px) {
      .other__grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class OtherPage {
  readonly href = href;
  readonly crumbs: Crumb[] = [{ label: 'خانه', path: '/fa' }, { label: 'سایر' }];
  readonly links: OtherLink[] = [
    {
      label: 'مزایدات و مناقصات',
      path: '/p/tenders',
      text: 'اطلاعیه‌های مناقصه و فرصت‌های همکاری با شرکت.',
      icon: 'file',
    },
    {
      label: 'مدیا',
      path: '/p/media',
      text: 'تصاویر کارخانه، خط تولید و رویدادهای شرکت.',
      icon: 'image',
    },
    {
      label: 'اخبار',
      path: '/news',
      text: 'تازه‌ترین خبرهای شرکت و گزارش‌های بورسی.',
      icon: 'news',
    },
    {
      label: 'مقالات',
      path: '/p/blog',
      text: 'مقاله‌های تخصصی درباره خمیرمایه و کیفیت نان.',
      icon: 'pen',
    },
  ];

  fa(value: number): string {
    return toPersianDigits(value);
  }
}
