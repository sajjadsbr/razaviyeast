import { Component, computed, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import {
  PRODUCT_CATEGORIES,
  findProduct,
} from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-product-detail-page',
  imports: [RouterLink],
  template: `
    <div class="page-head">
      <div class="shell">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <a [routerLink]="href('/')">خانه</a>
          <span aria-hidden="true">/</span>
          <a [routerLink]="href('/products')">محصولات</a>
          <span aria-hidden="true">/</span>
          <span>{{ product()?.name ?? 'محصول یافت نشد' }}</span>
        </nav>
      </div>
    </div>

    @if (product(); as item) {
      <section class="detail shell">
        <figure class="detail__media">
          <img [src]="item.image" [alt]="item.name" width="900" height="669" />
        </figure>

        <div class="detail__copy">
          <p class="detail__category">{{ categoryName() }}</p>
          <h1 class="detail__title">{{ item.name }}</h1>
          @if (item.brand) {
            <p class="detail__brand">برند {{ item.brand }}</p>
          }
          <p class="detail__summary">{{ item.summary }}</p>

          <div class="detail__actions">
            <a class="btn btn--solid" [routerLink]="href('/contact')">درخواست همکاری</a>
            <a class="btn btn--outline" [routerLink]="href('/products')">همه محصولات</a>
          </div>
        </div>
      </section>

      <section class="specs section shell">
        <div class="specs__main">
          @if (item.description) {
            <h2 class="section-title specs__title">درباره این محصول</h2>
            <p class="specs__text">{{ item.description }}</p>
          }

          @if (item.features?.length) {
            <h2 class="section-title specs__title">ویژگی‌ها</h2>
            <ul class="specs__list">
              @for (feature of item.features; track feature) {
                <li>{{ feature }}</li>
              }
            </ul>
          }

          @if (item.status === 'soon') {
            <p class="specs__soon">
              اطلاعات این محصول در سایت رسمی شرکت هنوز منتشر نشده است و پس از تایید محتوا
              تکمیل می‌شود.
            </p>
          }
        </div>

        <aside class="specs__card">
          <h2 class="specs__card-title">مشخصات</h2>
          <dl>
            @if (item.pack) {
              <div><dt>بسته‌بندی</dt><dd>{{ item.pack }}</dd></div>
            }
            @if (item.shelfLife) {
              <div><dt>ماندگاری</dt><dd>{{ item.shelfLife }}</dd></div>
            }
            @if (item.storage) {
              <div><dt>شرایط نگهداری</dt><dd>{{ item.storage }}</dd></div>
            }
            @if (item.dosage) {
              <div><dt>مقدار مصرف</dt><dd>{{ item.dosage }}</dd></div>
            }
            @if (item.code) {
              <div><dt>کد محصول</dt><dd>{{ item.code }}</dd></div>
            }
          </dl>
        </aside>
      </section>
    } @else {
      <section class="missing shell">
        <h1>این محصول پیدا نشد.</h1>
        <p>نشانی محصول تغییر کرده یا حذف شده است.</p>
        <a class="btn btn--solid" [routerLink]="href('/products')">بازگشت به محصولات</a>
      </section>
    }
  `,
  styles: `
    .page-head {
      background: var(--ry-cream);
      border-bottom: 1px solid var(--ry-cream-deep);
      padding-block: 1rem;
    }

    .crumbs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      flex-wrap: wrap;
    }

    .crumbs a:hover {
      color: var(--ry-green);
    }

    .detail {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: clamp(1.5rem, 4vw, 3rem);
      align-items: center;
      padding-block: clamp(1.75rem, 4vw, 3rem);
    }

    .detail__media {
      margin: 0;
      border-radius: var(--ry-radius);
      overflow: hidden;
      border: 1px solid var(--ry-line);
      background: #efe7d3;
    }

    .detail__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      aspect-ratio: 4 / 3;
    }

    .detail__category {
      font-size: var(--ry-step--1);
      color: var(--ry-green);
      font-weight: 600;
    }

    .detail__title {
      font-size: var(--ry-step-4);
      margin-top: 0.35rem;
    }

    .detail__brand {
      margin-top: 0.35rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .detail__summary {
      margin-top: 0.9rem;
      color: var(--ry-ink-soft);
      line-height: 2;
      max-width: 46ch;
    }

    .detail__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      margin-top: 1.6rem;
    }

    .specs {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: clamp(1.5rem, 4vw, 3rem);
      align-items: start;
      border-top: 1px solid var(--ry-line);
    }

    .specs__title {
      font-size: var(--ry-step-2);
      margin-bottom: 0.6rem;
    }

    .specs__text {
      color: var(--ry-ink-soft);
      line-height: 2;
      max-width: 62ch;
    }

    .specs__list {
      display: grid;
      gap: 0.5rem;
      margin-top: 0.35rem;
    }

    .specs__list li {
      position: relative;
      padding-inline-start: 1.1rem;
      color: var(--ry-ink-soft);
      line-height: 1.9;
    }

    .specs__list li::before {
      content: '';
      position: absolute;
      inset-inline-start: 0;
      top: 0.8em;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--ry-gold);
    }

    .specs__soon {
      margin-top: 1.25rem;
      padding: 0.9rem 1.1rem;
      background: var(--ry-cream);
      border-inline-start: 3px solid var(--ry-gold);
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .specs__card {
      background: var(--ry-cream);
      border: 1px solid var(--ry-cream-deep);
      border-radius: var(--ry-radius);
      padding: 1.4rem 1.5rem;
    }

    .specs__card-title {
      font-size: var(--ry-step-2);
      margin-bottom: 0.8rem;
    }

    .specs__card dl {
      display: grid;
      gap: 0.85rem;
      margin: 0;
    }

    .specs__card dt {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .specs__card dd {
      margin: 0.1rem 0 0;
      font-size: var(--ry-step-0);
      color: var(--ry-forest);
    }

    .missing {
      padding-block: 4rem;
    }

    .missing h1 {
      font-size: var(--ry-step-3);
      margin-bottom: 0.5rem;
    }

    .missing p {
      color: var(--ry-muted);
      margin-bottom: 1.25rem;
    }

    @media (max-width: 900px) {
      .detail,
      .specs {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class ProductDetailPage {
  private readonly route = inject(ActivatedRoute);
  readonly href = href;

  readonly product = computed(() => findProduct(this.route.snapshot.paramMap.get('slug') ?? ''));

  readonly categoryName = computed(() => {
    const item = this.product();
    return PRODUCT_CATEGORIES.find((category) => category.id === item?.category)?.name ?? '';
  });
}
