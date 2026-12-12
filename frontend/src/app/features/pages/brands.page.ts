import { Component, input, computed, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageHead, Crumb } from '../../shared/page-head';
import { BRANDS } from '../../core/content/site-content';

@Component({
  selector: 'app-brands-page',
  imports: [PageHead, RouterLink],
  template: `
    <app-page-head
      title="نمانام‌ها (برندها)"
      lede="شرکت خمیرمایه رضوی محصولات خود را با دو برند عرضه می‌کند."
      [crumbs]="crumbs"
    />

    <section class="brands shell">
      <ul class="grid">
        @for (brand of brands; track brand.name) {
          <li class="brand">
            <div class="brand__media">
              <img [src]="brand.image" [alt]="'برند ' + brand.name" loading="lazy" />
            </div>
            <div class="brand__body">
              <h2 class="brand__name">{{ brand.name }}</h2>
              <p class="brand__text">{{ brand.text }}</p>
              <a class="link-quiet" [routerLink]="'/fa/products'" [queryParams]="{ q: brand.name }"
                >محصولات این برند</a
              >
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .brands {
      padding-block: clamp(1.75rem, 4vw, 3rem) 4rem;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: clamp(1rem, 2.5vw, 1.75rem);
    }

    .brand {
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
    }

    .brand__media {
      background: var(--ry-cream);
      display: grid;
      place-items: center;
      padding: 1.5rem;
    }

    .brand__media img {
      max-height: 220px;
      width: auto;
      object-fit: contain;
    }

    .brand__body {
      padding: 1.2rem 1.35rem 1.5rem;
      display: grid;
      gap: 0.5rem;
      justify-items: start;
    }

    .brand__name {
      font-size: var(--ry-step-3);
    }

    .brand__text {
      color: var(--ry-ink-soft);
      line-height: 1.95;
      font-size: var(--ry-step-0);
    }

    @media (max-width: 780px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class BrandsPage {
  readonly brands = BRANDS;
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'نمانام‌ها' },
  ];
}
