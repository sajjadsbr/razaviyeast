import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  PRODUCT_CATEGORIES,
  Product,
  ProductCategoryId,
} from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-products-section',
  imports: [RouterLink],
  template: `
    <section class="band" id="products">
      <div class="shell">
        <header class="band__head">
          <div class="band__titles">
            <h2 class="section-title">محصولات ما</h2>
            <p class="section-lede">
              تنوع محصولات با کیفیت بالا برای صنایع غذایی و نانوایی
            </p>
          </div>
          <a class="link-quiet band__all" [routerLink]="href('/products')"
            >همه محصولات</a
          >
        </header>

        <div class="rail" role="group" aria-label="دسته‌بندی محصولات">
          <button
            type="button"
            class="rail__chip"
            [class.rail__chip--active]="category() === 'all'"
            [attr.aria-pressed]="category() === 'all'"
            (click)="category.set('all')"
          >
            همه محصولات
          </button>
          @for (item of categories; track item.id) {
            <button
              type="button"
              class="rail__chip"
              [class.rail__chip--active]="category() === item.id"
              [attr.aria-pressed]="category() === item.id"
              (click)="category.set(item.id)"
            >
              {{ item.name }}
            </button>
          }
        </div>

        <ul class="grid">
          @for (product of visible(); track product.slug; let i = $index) {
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
                <h3 class="card__name">
                  <a [routerLink]="href('/products/' + product.slug)">{{ product.name }}</a>
                </h3>
                <p class="card__meta">{{ product.pack ?? 'بسته‌بندی صنعتی' }}</p>
                <a class="card__link" [routerLink]="href('/products/' + product.slug)">
                  مشاهده جزئیات
                </a>
              </div>
            </li>
          }
        </ul>

        @if (visible().length === 0) {
          <p class="empty-note" role="status">
            <strong>محصولی در این دسته ثبت نشده است.</strong>
            <span>دسته دیگری را انتخاب کنید یا همه محصولات را ببینید.</span>
          </p>
        }

        <div class="band__foot">
          <a class="btn btn--outline" [routerLink]="href('/products')">مشاهده همه محصولات</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .band {
      background: var(--ry-cream);
      padding-block: clamp(2.5rem, 5vw, 4rem);
      border-top: 2px solid var(--ry-ink);
      border-bottom: 1px solid var(--ry-line-strong);
    }

    .band__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem 2rem;
      padding-bottom: 1.25rem;
    }

    .band__titles {
      display: grid;
      gap: 0.4rem;
    }

    .rail {
      display: flex;
      flex-wrap: wrap;
      gap: 0 1.5rem;
      border-bottom: 1px solid var(--ry-line-strong);
    }

    .rail__chip {
      padding: 0.55rem 0;
      margin-bottom: -1px;
      border: 0;
      border-bottom: 2px solid transparent;
      border-radius: 0;
      background: transparent;
      font-size: var(--ry-step-0);
      font-weight: 500;
      color: var(--ry-ink-soft);
      cursor: pointer;
      transition:
        color var(--ry-fast) var(--ry-ease),
        border-color var(--ry-fast) var(--ry-ease);
    }

    .rail__chip:hover {
      color: var(--ry-forest);
      border-bottom-color: var(--ry-leaf);
    }

    .rail__chip--active {
      color: var(--ry-forest);
      font-weight: 600;
      border-bottom-color: var(--ry-green);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1px;
      margin-top: 1.75rem;
      background: var(--ry-line-strong);
      border: 1px solid var(--ry-line-strong);
    }

    .card {
      display: flex;
      flex-direction: column;
      background: var(--ry-paper);
      transition: box-shadow var(--ry-fast) var(--ry-ease);
    }

    .card:hover,
    .card:focus-within {
      box-shadow: inset 0 2px 0 var(--ry-gold);
    }

    .card__media {
      display: block;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: var(--ry-mint);
    }

    .card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform var(--ry-slow) var(--ry-ease);
    }

    .card:hover .card__media img {
      transform: scale(1.03);
    }

    .card__body {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 0.85rem 0.9rem 1rem;
      flex: 1;
    }

    .card__name {
      font-family: var(--ry-font-body);
      font-size: 0.92rem;
      font-weight: 600;
      line-height: 1.7;
      color: var(--ry-forest);
    }

    .card__name a:hover {
      text-decoration: underline;
      text-decoration-color: var(--ry-gold);
      text-underline-offset: 3px;
    }

    .card__meta {
      font-size: 0.76rem;
      color: var(--ry-muted);
    }

    .card__link {
      margin-top: auto;
      padding-top: 0.6rem;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--ry-green);
      align-self: flex-start;
      border-bottom: 1px solid transparent;
      transition: border-color var(--ry-fast) var(--ry-ease);
    }

    .card__link:hover {
      border-bottom-color: var(--ry-green);
    }

    .band__foot {
      display: flex;
      justify-content: flex-start;
      margin-top: 1.75rem;
    }

    .empty-note {
      margin-top: 1.5rem;
      border-color: var(--ry-line-strong);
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

      .band__head {
        flex-direction: column;
        align-items: flex-start;
      }

      .band__all {
        display: none;
      }
    }

    @media (max-width: 460px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class ProductsSection {
  readonly products = input<Product[]>([]);
  readonly categories = PRODUCT_CATEGORIES;
  readonly href = href;
  readonly category = signal<'all' | ProductCategoryId>('all');

  readonly visible = computed(() => {
    const list = this.products().filter((product) => product.status === 'available');
    const selected = this.category();
    return selected === 'all'
      ? list.slice(0, 8)
      : list.filter((product) => product.category === selected);
  });
}
