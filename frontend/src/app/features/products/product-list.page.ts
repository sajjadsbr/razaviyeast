import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import {
  PRODUCTS,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
} from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-product-list-page',
  imports: [RouterLink],
  template: `
    <div class="page-head">
      <div class="shell">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <a [routerLink]="href('/')">خانه</a>
          <span aria-hidden="true">/</span>
          <span>محصولات</span>
        </nav>
        <h1 class="page-head__title">محصولات خمیرمایه رضوی</h1>
        <p class="section-lede">
          خمیرمایه خشک و تازه، بهبوددهنده‌های نان و مخمرهای غیرنانی. برای دیدن جزئیات هر
          محصول روی آن کلیک کنید.
        </p>
      </div>
    </div>

    <section class="listing shell">
      <div class="listing__bar">
        <div class="rail" role="group" aria-label="دسته‌بندی محصولات">
          <button
            type="button"
            class="rail__chip"
            [class.rail__chip--active]="category() === 'all'"
            (click)="setCategory('all')"
          >
            همه محصولات
          </button>
          @for (item of categories; track item.id) {
            <button
              type="button"
              class="rail__chip"
              [class.rail__chip--active]="category() === item.id"
              (click)="setCategory(item.id)"
            >
              {{ item.name }}
            </button>
          }
        </div>

        <div class="listing__search">
          <label class="sr-only" for="product-filter">جست‌وجو در محصولات</label>
          <input
            id="product-filter"
            type="search"
            placeholder="جست‌وجوی نام محصول"
            [value]="query()"
            (input)="onSearch($event)"
          />
        </div>
      </div>

      <p class="listing__count">{{ count() }} محصول</p>

      @if (result().length) {
        <ul class="grid">
          @for (product of result(); track product.slug) {
            <li class="card">
              <a class="card__media" [routerLink]="href('/products/' + product.slug)">
                <img
                  [src]="product.image"
                  [alt]="product.name"
                  loading="lazy"
                  width="540"
                  height="400"
                />
              </a>
              <div class="card__body">
                <h2 class="card__name">
                  <a [routerLink]="href('/products/' + product.slug)">{{ product.name }}</a>
                </h2>
                <p class="card__meta">{{ product.pack ?? 'در حال تکمیل اطلاعات' }}</p>
                @if (product.status === 'soon') {
                  <span class="card__soon">به‌زودی</span>
                }
              </div>
            </li>
          }
        </ul>
      } @else {
        <div class="empty">
          <h2>محصولی با این مشخصات پیدا نشد.</h2>
          <p>عبارت جست‌وجو را کوتاه‌تر کنید یا دسته «همه محصولات» را انتخاب کنید.</p>
          <button type="button" class="btn btn--outline" (click)="reset()">
            نمایش همه محصولات
          </button>
        </div>
      }
    </section>
  `,
  styles: `
    .page-head {
      background: var(--ry-cream);
      border-bottom: 1px solid var(--ry-cream-deep);
      padding-block: clamp(1.75rem, 4vw, 3rem);
    }

    .crumbs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      margin-bottom: 0.9rem;
    }

    .crumbs a:hover {
      color: var(--ry-green);
    }

    .page-head__title {
      font-size: var(--ry-step-4);
      margin-bottom: 0.6rem;
    }

    .listing {
      padding-block: clamp(1.5rem, 3vw, 2.5rem) 4rem;
    }

    .listing__bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.25rem;
      flex-wrap: wrap;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .rail {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .rail__chip {
      padding: 0.5rem 1.1rem;
      border-radius: 999px;
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      font-size: var(--ry-step--1);
      font-weight: 500;
      color: var(--ry-ink-soft);
      cursor: pointer;
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease),
        border-color 0.2s var(--ry-ease);
    }

    .rail__chip:hover {
      border-color: var(--ry-green);
      color: var(--ry-green);
    }

    .rail__chip--active {
      background: var(--ry-green);
      border-color: var(--ry-green);
      color: var(--ry-on-green);
    }

    .listing__search input {
      padding: 0.55rem 1rem;
      border-radius: 999px;
      border: 1px solid var(--ry-line-strong);
      background: var(--ry-paper);
      font-family: inherit;
      font-size: var(--ry-step--1);
      min-width: 240px;
    }

    .listing__count {
      margin-top: 1rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(0.9rem, 1.6vw, 1.35rem);
      margin-top: 1.25rem;
    }

    .card {
      display: flex;
      flex-direction: column;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      transition:
        border-color 0.25s var(--ry-ease),
        transform 0.25s var(--ry-ease);
    }

    .card:hover {
      border-color: var(--ry-gold);
      transform: translateY(-3px);
    }

    .card__media {
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: #efe7d3;
    }

    .card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s var(--ry-ease);
    }

    .card:hover .card__media img {
      transform: scale(1.04);
    }

    .card__body {
      padding: 1rem 1.1rem 1.2rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .card__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      line-height: 1.65;
    }

    .card__name a:hover {
      color: var(--ry-green);
    }

    .card__meta {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .card__soon {
      align-self: flex-start;
      margin-top: 0.4rem;
      font-size: 0.75rem;
      color: var(--ry-forest);
      background: var(--ry-gold-soft);
      border-radius: 999px;
      padding: 0.1rem 0.6rem;
    }

    .empty {
      padding: 3rem 0;
      max-width: 40ch;
    }

    .empty h2 {
      font-size: var(--ry-step-2);
      margin-bottom: 0.4rem;
    }

    .empty p {
      color: var(--ry-muted);
      margin-bottom: 1.25rem;
    }

    @media (max-width: 1080px) {
      .grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 780px) {
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .listing__search input {
        min-width: 0;
        width: 100%;
      }

      .listing__search {
        width: 100%;
      }
    }

    @media (max-width: 460px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class ProductListPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = PRODUCT_CATEGORIES;
  readonly href = href;
  readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly category = signal<'all' | ProductCategoryId>(
    (this.route.snapshot.queryParamMap.get('category') as ProductCategoryId) ?? 'all',
  );

  readonly count = computed(() =>
    this.result().length.toLocaleString('fa-IR', { useGrouping: false }),
  );

  readonly result = computed(() => {
    const term = this.query().trim();
    const selected = this.category();
    return PRODUCTS.filter((product) => {
      const matchesCategory = selected === 'all' || product.category === selected;
      const matchesTerm =
        term.length === 0 ||
        product.name.includes(term) ||
        (product.brand ?? '').includes(term);
      return matchesCategory && matchesTerm;
    });
  });

  setCategory(id: 'all' | ProductCategoryId): void {
    this.category.set(id);
    this.syncUrl();
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.syncUrl();
  }

  reset(): void {
    this.query.set('');
    this.category.set('all');
    this.syncUrl();
  }

  private syncUrl(): void {
    const params: Record<string, string> = {};
    if (this.query().trim()) {
      params['q'] = this.query().trim();
    }
    if (this.category() !== 'all') {
      params['category'] = this.category();
    }
    void this.router.navigate([href('/products')], { queryParams: params, replaceUrl: true });
  }
}
