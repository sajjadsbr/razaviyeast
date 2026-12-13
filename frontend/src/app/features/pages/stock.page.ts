import { Component, computed, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageHead, Crumb } from '../../shared/page-head';
import { COMPANY } from '../../core/content/site-content';
import { PublicContentService } from '../../core/content/public-content.service';

@Component({
  selector: 'app-stock-page',
  imports: [PageHead, RouterLink],
  template: `
    <app-page-head
      title="خمیرمایه رضوی در بورس"
      lede="گزارش‌ها و اطلاعات شرکت برای سهام‌داران. نماد شرکت در بازار سرمایه «غمایه» است."
      [crumbs]="crumbs"
    />

    <section class="stock shell">
      <aside class="stock__symbol">
        <p class="stock__label">نماد بورسی</p>
        <p class="stock__code">{{ company.symbol }}</p>
        <a class="stock__link" href="https://codal.ir" target="_blank" rel="noopener noreferrer"
          >سامانه کدال</a
        >
      </aside>

      <div class="stock__body">
        @if (group(); as active) {
          <h2 class="stock__title">{{ active.title }}</h2>
          <ul class="reports">
            @for (item of active.items; track item) {
              <li class="report">
                <span class="report__name">{{ item }}</span>
                <span class="report__state">فایل رسمی در سایت فعلی شرکت منتشر شده است</span>
              </li>
            }
          </ul>
          <a class="link-quiet" [routerLink]="'/fa/stock'">همه گزارش‌ها</a>
        } @else {
          <h2 class="stock__title">گزارش‌ها</h2>
          <ul class="groups">
            @for (item of groups(); track item.slug) {
              <li class="group">
                <a class="group__head" [routerLink]="'/fa/stock/' + item.slug">
                  <span class="group__title">{{ item.title }}</span>
                  <span class="group__count">{{ count(item.items.length) }} گزارش</span>
                </a>
                <ul class="group__items">
                  @for (report of item.items.slice(0, 3); track report) {
                    <li>{{ report }}</li>
                  }
                </ul>
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `,
  styles: `
    .stock {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: clamp(1.5rem, 4vw, 3rem);
      padding-block: clamp(1.75rem, 4vw, 3rem) 4rem;
      align-items: start;
    }

    .stock__symbol {
      background: var(--ry-forest);
      color: var(--ry-on-green);
      border-radius: var(--ry-radius);
      padding: 1.5rem 1.4rem;
      position: sticky;
      top: 130px;
    }

    .stock__label {
      font-size: var(--ry-step--1);
      color: var(--ry-on-green-muted);
    }

    .stock__code {
      font-family: var(--ry-font-display);
      font-size: 2.6rem;
      color: var(--ry-gold);
      line-height: 1.2;
    }

    .stock__link {
      display: inline-block;
      margin-top: 0.75rem;
      font-size: var(--ry-step--1);
      border-bottom: 1px solid rgba(246, 243, 232, 0.4);
    }

    .stock__title {
      font-size: var(--ry-step-3);
      margin-bottom: 1rem;
    }

    .groups {
      display: grid;
      gap: 1rem;
    }

    .group {
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      padding: 0.95rem 1.15rem 1rem;
      background: var(--ry-paper);
      transition: border-color 0.2s var(--ry-ease);
    }

    .group:hover {
      border-color: var(--ry-leaf);
    }

    .group__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .group__title {
      font-weight: 600;
      color: var(--ry-forest);
    }

    .group__head:hover .group__title {
      color: var(--ry-green);
    }

    .group__count {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      white-space: nowrap;
    }

    .group__items {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 0.9rem;
      margin-top: 0.45rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .group__items li {
      position: relative;
      padding-inline-start: 0.75rem;
    }

    .group__items li::before {
      content: '·';
      position: absolute;
      inset-inline-start: 0;
    }

    .reports {
      display: grid;
      gap: 0.6rem;
    }

    .report {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.8rem 1.1rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-sm);
      background: var(--ry-paper);
      font-size: var(--ry-step-0);
    }

    .report__state {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      white-space: nowrap;
    }

    @media (max-width: 900px) {
      .stock {
        grid-template-columns: minmax(0, 1fr);
      }

      .stock__symbol {
        position: static;
      }
    }
  `,
})
export class StockPage {
  private readonly route = inject(ActivatedRoute);
  readonly company = COMPANY;
  private readonly content = inject(PublicContentService);
  readonly groups = computed(() => this.content.stockList());
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'خمیرمایه رضوی در بورس' },
  ];
  readonly group = computed(() =>
    this.groups().find((item) => item.slug === this.route.snapshot.paramMap.get('slug')),
  );

  count(value: number): string {
    return value.toLocaleString('fa-IR', { useGrouping: false });
  }
}
