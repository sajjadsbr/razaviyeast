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
          <div>
            <h2 class="section-title">محصولات ما</h2>
            <p class="section-lede">
              تنوع محصولات با کیفیت بالا برای صنایع غذایی و نانوایی
            </p>
          </div>
          <a class="btn btn--outline band__all" [routerLink]="href('/products')"
            >همه محصولات</a
          >
        </header>

        <div class="rail" role="group" aria-label="دسته‌بندی محصولات">
          <button
            type="button"
            class="rail__chip"
            [class.rail__chip--active]="category() === 'all'"
            (click)="category.set('all')"
          >
            همه محصولات
          </button>
          @for (item of categories; track item.id) {
            <button
              type="button"
              class="rail__chip"
              [class.rail__chip--active]="category() === item.id"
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
          <p class="empty">محصولی در این دسته ثبت نشده است.</p>
        }

        <div class="band__foot">
          <a class="btn btn--solid" [routerLink]="href('/products')">مشاهده همه محصولات</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .band {
      background: var(--ry-cream);
      padding-block: clamp(2.75rem, 5.5vw, 4.5rem);
      border-top: 1px solid var(--ry-cream-deep);
      border-bottom: 1px solid var(--ry-cream-deep);
    }

    .band__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
    }

    .rail {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 1.6rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--ry-cream-deep);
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

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(0.9rem, 1.6vw, 1.35rem);
      margin-top: 1.75rem;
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
      display: block;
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
      transform: scale(1.045);
    }

    .card__body {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      padding: 1rem 1.1rem 1.15rem;
      flex: 1;
    }

    .card__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      line-height: 1.65;
      color: var(--ry-forest);
    }

    .card__meta {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .card__link {
      margin-top: auto;
      padding-top: 0.55rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
      border-bottom: 1px solid transparent;
      align-self: flex-start;
      transition: border-color 0.2s var(--ry-ease);
    }

    .card__link:hover {
      border-bottom-color: currentColor;
    }

    .band__foot {
      display: flex;
      justify-content: center;
      margin-top: 2rem;
    }

    .empty {
      margin-top: 2rem;
      color: var(--ry-muted);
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
        gap: 0.75rem;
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
