import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiClient, TenderAdmin } from '../../core/api/api-client';
import { href } from '../../core/content/href';
import { formatJalali } from '../../core/date/jalali';
import { Crumb, PageHead } from '../../shared/page-head';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-tenders-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head
      title="مزایدات و مناقصات"
      lede="اطلاعیه‌های رسمی مزایده و مناقصه شرکت خمیرمایه رضوی، وضعیت و مهلت ارسال پیشنهاد."
      [crumbs]="crumbs"
    />

    <section class="tenders shell">
      <div class="tenders__tabs" role="tablist">
        <button type="button" [class.is-active]="filter() === 'all'" (click)="filter.set('all')">
          همه ({{ rows().length }})
        </button>
        <button type="button" [class.is-active]="filter() === 'open'" (click)="filter.set('open')">
          باز ({{ count('open') }})
        </button>
        <button type="button" [class.is-active]="filter() === 'closed'" (click)="filter.set('closed')">
          بسته ({{ count('closed') }})
        </button>
        <button type="button" [class.is-active]="filter() === 'awarded'" (click)="filter.set('awarded')">
          برگزار شده ({{ count('awarded') }})
        </button>
      </div>

      @if (visible().length === 0) {
        <div class="tenders__empty">
          <app-icon name="file" [size]="30" />
          <p>در این دسته اطلاعیه‌ای منتشر نشده است.</p>
        </div>
      } @else {
        <ul class="tenders__list">
          @for (row of visible(); track row.id) {
            <li>
              <article class="tender" [class.tender--closed]="row.status !== 'open'">
                <div class="tender__side">
                  <span class="tender__type" [class.tender__type--auction]="row.type === 'auction'">
                    <app-icon [name]="row.type === 'auction' ? 'tag' : 'file'" [size]="16" />
                    {{ row.type === 'auction' ? 'مزایده' : 'مناقصه' }}
                  </span>
                  <span class="tender__status" [attr.data-status]="row.status">{{ statusLabel(row.status) }}</span>
                  @if (row.code) {
                    <span class="tender__code" dir="ltr">{{ row.code }}</span>
                  }
                </div>

                <div class="tender__main">
                  <h2 class="tender__title">{{ row.title }}</h2>
                  @if (row.description) {
                    <p class="tender__desc">{{ row.description }}</p>
                  }
                  <div class="tender__meta">
                    <span>
                      <app-icon name="clock" [size]="14" />
                      انتشار: {{ date(row.publishedAt) }}
                    </span>
                    @if (row.deadline) {
                      <span class="tender__deadline">
                        <app-icon name="clock" [size]="14" />
                        مهلت: {{ date(row.deadline) }}
                      </span>
                    }
                    @if (row.attachmentPath) {
                      <a class="tender__file" [href]="row.attachmentPath" target="_blank" rel="noopener">
                        <app-icon name="download" [size]="14" />
                        دریافت اسناد
                      </a>
                    }
                  </div>
                </div>
              </article>
            </li>
          }
        </ul>
      }

      <div class="tenders__note">
        <app-icon name="info" [size]="18" />
        <p>
          برای دریافت اطلاعات بیشتر و ارسال پیشنهاد با دفتر بازرگانی شرکت تماس بگیرید یا از
          <a [routerLink]="href('/contact')">فرم ارتباط با ما</a> استفاده کنید.
        </p>
      </div>
    </section>
  `,
  styles: `
    .tenders {
      padding-block: clamp(1.8rem, 3.5vw, 3rem) 4rem;
    }

    .tenders__tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-bottom: 1.4rem;
    }

    .tenders__tabs button {
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      border-radius: 999px;
      padding: 0.4rem 1rem;
      font: inherit;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
      cursor: pointer;
    }

    .tenders__tabs button.is-active {
      background: var(--ry-forest);
      border-color: var(--ry-forest);
      color: var(--ry-on-green);
    }

    .tenders__list {
      display: grid;
      gap: 0.9rem;
    }

    .tender {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr);
      gap: 1.1rem;
      padding: 1.15rem 1.2rem;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      transition:
        border-color 0.2s var(--ry-ease),
        box-shadow 0.2s var(--ry-ease);
    }

    .tender:hover {
      border-color: rgba(28, 107, 58, 0.35);
      box-shadow: var(--ry-shadow);
    }

    .tender--closed {
      opacity: 0.92;
    }

    .tender__side {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      align-items: flex-start;
    }

    .tender__type {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      background: var(--ry-mint);
      color: var(--ry-green);
      font-size: 0.76rem;
      font-weight: 700;
    }

    .tender__type--auction {
      background: #fbf1d8;
      color: #9a6b12;
    }

    .tender__status {
      font-size: 0.76rem;
      font-weight: 600;
      padding: 0.18rem 0.6rem;
      border-radius: 999px;
      background: #e7f4ea;
      color: #1c6b3a;
    }

    .tender__status[data-status='closed'] {
      background: #f1efe8;
      color: #6b6f66;
    }

    .tender__status[data-status='awarded'] {
      background: #fdeee2;
      color: #9a5b12;
    }

    .tender__code {
      font-size: 0.72rem;
      color: var(--ry-muted);
      letter-spacing: 0.03em;
    }

    .tender__title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-1);
      font-weight: 700;
      line-height: 1.8;
      color: var(--ry-forest);
    }

    .tender__desc {
      margin-top: 0.45rem;
      color: var(--ry-ink-soft);
      font-size: var(--ry-step--1);
      line-height: 2;
    }

    .tender__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 0.8rem;
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
    }

    .tender__meta span,
    .tender__meta a {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
    }

    .tender__deadline {
      color: var(--ry-green);
      font-weight: 600;
    }

    .tender__file {
      color: var(--ry-green);
      font-weight: 700;
    }

    .tenders__empty {
      display: grid;
      justify-items: center;
      gap: 0.4rem;
      padding: 3rem 1rem;
      text-align: center;
      color: var(--ry-muted);
    }

    .tenders__note {
      display: flex;
      gap: 0.6rem;
      margin-top: 1.6rem;
      padding: 0.9rem 1rem;
      border-inline-start: 3px solid var(--ry-gold);
      border-radius: var(--ry-radius-sm);
      background: var(--ry-cream);
      color: var(--ry-ink-soft);
      font-size: var(--ry-step--1);
      line-height: 1.9;
    }

    .tenders__note app-icon {
      color: var(--ry-green);
      flex: none;
      margin-top: 0.2rem;
    }

    .tenders__note a {
      color: var(--ry-green);
      font-weight: 700;
    }

    @media (max-width: 680px) {
      .tender {
        grid-template-columns: 1fr;
        gap: 0.6rem;
      }

      .tender__side {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
      }
    }
  `,
})
export class TendersPage {
  private readonly api = inject(ApiClient);

  readonly href = href;
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'مزایدات و مناقصات' },
  ];
  readonly rows = signal<TenderAdmin[]>([]);
  readonly filter = signal('all');
  readonly visible = computed(() =>
    this.rows().filter((row) => this.filter() === 'all' || row.status === this.filter()),
  );

  constructor() {
    afterNextRender(() => {
      this.api.publicTenders().subscribe({
        next: (rows) => this.rows.set(rows),
        error: () => this.rows.set([]),
      });
    });
  }

  count(status: string): number {
    return this.rows().filter((row) => row.status === status).length;
  }

  statusLabel(status: string): string {
    return status === 'open' ? 'باز' : status === 'awarded' ? 'برگزار شده' : 'بسته';
  }

  date(value: string): string {
    return formatJalali(value);
  }
}
