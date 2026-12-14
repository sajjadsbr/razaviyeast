import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHead, Crumb } from '../../shared/page-head';
import { BRANDS } from '../../core/content/site-content';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-brands-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head
      title="نمانام‌ها (برندها)"
      lede="شرکت خمیرمایه رضوی محصولات خود را با دو برند عرضه می‌کند."
      [crumbs]="crumbs"
    />

    <section class="brands shell">
      <ul class="grid">
        @for (brand of brands; track brand.name; let i = $index) {
          <li class="brand" [class.brand--alt]="i % 2 === 1">
            <div class="brand__media">
              <span class="brand__pattern" aria-hidden="true"></span>
              <span class="brand__tag">
                <app-icon name="star" [size]="13" />
                برند رسمی رضوی
              </span>
              <img [src]="brand.image" [alt]="'برند ' + brand.name" loading="lazy" />
            </div>
            <div class="brand__body">
              <h2 class="brand__name">{{ brand.name }}</h2>
              <p class="brand__text">{{ brand.text }}</p>
              <div class="brand__foot">
                <a class="btn btn--outline brand__cta" [routerLink]="'/fa/products'" [queryParams]="{ q: brand.name }">
                  <app-icon name="package" [size]="16" />
                  محصولات این برند
                </a>
                <span class="brand__mark">
                  <app-icon name="leaf" [size]="18" />
                </span>
              </div>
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
      position: relative;
      background: #fffdf7;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      box-shadow: 0 24px 44px -38px rgba(15, 53, 32, 0.6);
      transition:
        transform 0.3s var(--ry-ease),
        box-shadow 0.3s var(--ry-ease),
        border-color 0.3s var(--ry-ease);
    }

    .brand:hover {
      transform: translateY(-5px);
      border-color: var(--ry-gold);
      box-shadow: var(--ry-shadow-lift);
    }

    .brand__media {
      position: relative;
      background:
        radial-gradient(80% 90% at 100% 0%, rgba(123, 168, 63, 0.16), transparent 60%),
        var(--ry-cream);
      display: grid;
      place-items: center;
      padding: 2.1rem 1.5rem;
      isolation: isolate;
      overflow: hidden;
    }

    .brand__pattern {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(28, 107, 58, 0.14) 1px, transparent 1px);
      background-size: 18px 18px;
      mask-image: radial-gradient(circle at 50% 40%, black 20%, transparent 72%);
      opacity: 0.7;
      z-index: -1;
    }

    .brand__tag {
      position: absolute;
      inset-inline-start: 1rem;
      top: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      background: rgba(255, 253, 247, 0.92);
      border: 1px solid var(--ry-line);
      color: var(--ry-green);
      font-size: 0.7rem;
      font-weight: 600;
      box-shadow: var(--ry-shadow);
    }

    .brand__media img {
      max-height: 190px;
      width: auto;
      object-fit: contain;
      filter: drop-shadow(0 16px 22px rgba(15, 53, 32, 0.18));
      transition: transform 0.45s var(--ry-ease);
    }

    .brand:hover .brand__media img {
      transform: scale(1.04) rotate(-1deg);
    }

    .brand__body {
      padding: 1.2rem 1.35rem 1.4rem;
      display: grid;
      gap: 0.55rem;
    }

    .brand__name {
      font-size: var(--ry-step-3);
      color: var(--ry-forest);
    }

    .brand__text {
      color: var(--ry-ink-soft);
      line-height: 1.95;
      font-size: var(--ry-step-0);
    }

    .brand__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.8rem;
      margin-top: 0.45rem;
    }

    .brand__mark {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    @media (max-width: 780px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }

      .brand__media img {
        max-height: 160px;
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
