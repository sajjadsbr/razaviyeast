import { Component, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../core/i18n/locale.service';
import {
  PRODUCT_CATEGORIES,
  Product,
  ProductCategoryId,
} from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { toPersianDigits } from '../../core/date/jalali';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-products-section',
  imports: [RouterLink, Icon],
  template: `
    <section class="products" id="products">
      <div class="shell">
        <header class="products__head">
          <div>
            <span class="products__eyebrow">
              <app-icon name="package" [size]="15" />
              {{ i18n.t('products.eyebrow') }}
            </span>
            <h2 class="section-title">{{ i18n.t('products.title') }}</h2>
            <p class="section-lede">{{ i18n.t('products.lede') }}</p>
          </div>

          <div class="products__head-actions">
            <a class="btn btn--outline" [routerLink]="href('/products')">
              {{ i18n.t('products.all') }}
              <app-icon name="arrow-left" [size]="16" />
            </a>
            <div class="nav-pair">
              <button type="button" (click)="scrollBy(-1)" [attr.aria-label]="i18n.t('hero.prev')">
                <app-icon name="chevron-right" [size]="18" />
              </button>
              <button type="button" (click)="scrollBy(1)" [attr.aria-label]="i18n.t('hero.next')">
                <app-icon name="chevron-left" [size]="18" />
              </button>
            </div>
          </div>
        </header>

        <div class="chips" role="group" [attr.aria-label]="i18n.t('products.group')">
          <button
            type="button"
            class="chip"
            [class.chip--active]="category() === 'all'"
            (click)="select('all')"
          >
            {{ i18n.t('products.all') }}
          </button>
          @for (item of categories; track item.id) {
            <button
              type="button"
              class="chip"
              [class.chip--active]="category() === item.id"
              (click)="select(item.id)"
            >
              {{ catLabel(item.id, item.name) }}
            </button>
          }
        </div>

        <div
          class="track"
          #track
          [class.track--drag]="dragging()"
          (scroll)="onScroll()"
          (pointerdown)="dragStart($event)"
          (pointermove)="dragMove($event)"
          (pointerup)="dragEnd()"
          (pointercancel)="dragEnd()"
          (pointerleave)="dragEnd()"
        >
          @for (product of visible(); track product.slug; let i = $index) {
            <article class="card" [class.card--active]="i === active()">
              <a class="card__media" [routerLink]="href('/products/' + product.slug)">
                <img
                  [src]="product.image"
                  [alt]="product.name"
                  loading="lazy"
                  width="540"
                  height="420"
                />
                <span class="card__index" aria-hidden="true"></span>
                @if (product.brand) {
                  <span class="card__brand">{{ product.brand }}</span>
                }
              </a>

              <div class="card__body">
                <h3 class="card__name">
                  <a [routerLink]="href('/products/' + product.slug)">{{ product.name }}</a>
                </h3>
                <p class="card__meta">
                  <app-icon name="package" [size]="14" />
                  {{ product.pack ?? i18n.t('products.industrial') }}
                </p>
                <div class="card__foot">
                  <span class="card__tag">{{ categoryName(product.category) }}</span>
                  <a
                    class="card__link"
                    [routerLink]="href('/products/' + product.slug)"
                    [attr.aria-label]="i18n.t('products.details') + ' ' + product.name"
                  >
                    <app-icon name="arrow-left" [size]="16" />
                  </a>
                </div>
              </div>
            </article>
          }

          <a class="card card--more" [routerLink]="href('/products')">
            <span class="card--more__icon"><app-icon name="grid" [size]="22" /></span>
            <strong>{{ fa(visible().length) }} {{ i18n.t('products.inCategory') }}</strong>
            <span>{{ i18n.t('products.fullList') }}</span>
            <span class="card--more__arrow"><app-icon name="arrow-left" [size]="18" /></span>
          </a>
        </div>

        @if (visible().length === 0) {
          <p class="empty">{{ i18n.t('products.empty') }}</p>
        }

        <div class="progress" aria-hidden="true">
          <span [style.width.%]="progress()"></span>
        </div>
      </div>
    </section>
  `,
  styles: `
    .products {
      position: relative;
      padding-block: clamp(2.75rem, 5.5vw, 4.75rem);
      background:
        radial-gradient(80% 70% at 100% 0%, rgba(123, 168, 63, 0.12), transparent 60%),
        var(--ry-cream);
      border-top: 1px solid var(--ry-cream-deep);
      border-bottom: 1px solid var(--ry-cream-deep);
      overflow: hidden;
    }

    .products__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .products__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
      background: rgba(255, 253, 247, 0.85);
      border: 1px solid var(--ry-cream-deep);
      border-radius: 999px;
      padding: 0.22rem 0.7rem;
    }

    .products__head .section-title {
      margin-top: 0.6rem;
    }

    .products__head-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .nav-pair {
      display: flex;
      gap: 0.35rem;
    }

    .nav-pair button {
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      border: 1px solid var(--ry-line-strong);
      background: #fffdf7;
      color: var(--ry-forest);
      cursor: pointer;
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease),
        transform 0.2s var(--ry-ease);
    }

    .nav-pair button:hover {
      background: var(--ry-forest);
      color: var(--ry-on-green);
      border-color: var(--ry-forest);
      transform: translateY(-1px);
    }

    .chips {
      display: flex;
      gap: 0.45rem;
      margin-top: 1.5rem;
      overflow-x: auto;
      padding-bottom: 0.35rem;
      scrollbar-width: none;
    }

    .chips::-webkit-scrollbar {
      display: none;
    }

    .chip {
      flex: none;
      padding: 0.45rem 1rem;
      border-radius: 999px;
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      font: inherit;
      font-size: var(--ry-step--1);
      font-weight: 500;
      color: var(--ry-ink-soft);
      cursor: pointer;
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease),
        border-color 0.2s var(--ry-ease);
    }

    .chip:hover {
      border-color: var(--ry-green);
      color: var(--ry-green);
    }

    .chip--active {
      background: var(--ry-forest);
      border-color: var(--ry-forest);
      color: var(--ry-on-green);
    }

    .track {
      --gap: clamp(0.85rem, 1.6vw, 1.2rem);
      display: grid;
      grid-auto-flow: column;
      /* Four whole cards fit on desktop, never a half cut fifth card. */
      grid-auto-columns: calc((100% - (var(--gap) * 3)) / 4);
      gap: var(--gap);
      margin-top: 1.35rem;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      padding: 0.35rem 0.15rem 1rem;
      scrollbar-width: none;
      overscroll-behavior-x: contain;
      cursor: grab;
      touch-action: pan-y;
    }

    .track--drag {
      cursor: grabbing;
      scroll-snap-type: none;
      scroll-behavior: auto;
      user-select: none;
    }

    .track--drag .card {
      pointer-events: none;
    }

    .track::-webkit-scrollbar {
      display: none;
    }

    .card {
      scroll-snap-align: start;
      display: flex;
      flex-direction: column;
      background: #fffdf7;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      transition:
        border-color 0.3s var(--ry-ease),
        transform 0.3s var(--ry-ease),
        box-shadow 0.3s var(--ry-ease);
    }

    .card:hover,
    .card--active {
      border-color: rgba(28, 107, 58, 0.35);
      box-shadow: var(--ry-shadow);
      transform: translateY(-4px);
    }

    .card__media {
      position: relative;
      display: block;
      aspect-ratio: 5 / 4;
      overflow: hidden;
      background:
        radial-gradient(70% 70% at 50% 20%, #fff, #f2ead7 80%),
        #efe7d3;
    }

    .card__media img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      padding: 0.7rem;
      transition: transform 0.6s var(--ry-ease);
    }

    .card:hover .card__media img {
      transform: scale(1.06) rotate(-.6deg);
    }

    .card__index {
      display: none;
    }

    .card__brand {
      position: absolute;
      inset-inline-start: 0.75rem;
      bottom: 0.7rem;
      font-size: 0.7rem;
      font-weight: 600;
      color: var(--ry-forest);
      background: rgba(251, 248, 239, 0.92);
      border: 1px solid var(--ry-cream-deep);
      border-radius: 999px;
      padding: 0.16rem 0.55rem;
    }

    .card__body {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      padding: 0.9rem 1rem 1rem;
      flex: 1;
    }

    .card__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 700;
      line-height: 1.7;
      color: var(--ry-forest);
    }

    .card__name a:hover {
      color: var(--ry-green);
    }

    .card__meta {
      display: flex;
      align-items: center;
      gap: 0.3rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .card__meta app-icon {
      color: var(--ry-green);
      opacity: 0.65;
    }

    .card__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.7rem;
      border-top: 1px dashed var(--ry-line);
    }

    .card__tag {
      font-size: 0.7rem;
      color: var(--ry-green);
      background: var(--ry-mint);
      border-radius: 999px;
      padding: 0.14rem 0.55rem;
    }

    .card__link {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-cream);
      color: var(--ry-forest);
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease);
    }

    .card__link:hover {
      background: var(--ry-green);
      color: var(--ry-on-green);
    }

    .card--more {
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 0.35rem;
      padding: 2rem 1rem;
      border-style: dashed;
      background: rgba(255, 253, 247, 0.5);
      color: var(--ry-forest);
      min-height: 300px;
    }

    .card--more__icon {
      width: 46px;
      height: 46px;
      display: grid;
      place-items: center;
      border-radius: 14px;
      background: var(--ry-mint);
      color: var(--ry-green);
      margin-bottom: 0.3rem;
    }

    .card--more strong {
      font-size: var(--ry-step-0);
    }

    .card--more span {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .card--more__arrow {
      margin-top: 0.6rem;
      color: var(--ry-green);
    }

    .progress {
      height: 3px;
      background: var(--ry-cream-deep);
      border-radius: 3px;
      overflow: hidden;
      margin-top: 0.4rem;
    }

    .progress span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, var(--ry-green), var(--ry-leaf));
      border-radius: 3px;
      transition: width 0.25s var(--ry-ease);
    }

    .empty {
      margin-top: 2rem;
      color: var(--ry-muted);
    }

    @media (max-width: 1080px) {
      .track {
        grid-auto-columns: calc((100% - (var(--gap) * 2)) / 3);
      }
    }

    @media (max-width: 760px) {
      .products__head-actions .btn {
        display: none;
      }

      .chips {
        flex-wrap: wrap;
        overflow: visible;
      }

      .track {
        --gap: 0.75rem;
        grid-auto-columns: 86%;
      }

      .nav-pair {
        display: none;
      }
    }

    @media (max-width: 440px) {
      .track {
        grid-auto-columns: 92%;
      }
    }
  `,
})
export class ProductsSection {
  readonly i18n = inject(LocaleService);
  readonly products = input<Product[]>([]);
  readonly categories = PRODUCT_CATEGORIES;
  readonly href = href;
  readonly category = signal<'all' | ProductCategoryId>('all');

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  readonly active = signal(0);
  readonly progress = signal(20);
  readonly dragging = signal(false);
  private dragStartX = 0;
  private dragStartScroll = 0;
  private dragMoved = false;

  readonly visible = computed(() => {
    const list = this.products().filter((product) => product.status === 'available');
    const selected = this.category();
    return selected === 'all'
      ? list.slice(0, 8)
      : list.filter((product) => product.category === selected);
  });

  constructor() {
    effect(() => {
      // Recompute the scroll hints when the filter changes.
      this.visible();
      this.active.set(0);
      this.progress.set(20);
    });
  }

  protected readonly fa = (value: number): string => toPersianDigits(value);

  select(category: 'all' | ProductCategoryId): void {
    this.category.set(category);
    const element = this.track()?.nativeElement;
    if (element) {
      element.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }

  scrollBy(direction: -1 | 1): void {
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }

    const card = element.querySelector<HTMLElement>('.card');
    const step = (card?.offsetWidth ?? element.clientWidth / 2) + 16;

    // The page is RTL, so scrollLeft runs from 0 to -max: next means a negative delta.
    element.scrollBy({ left: -direction * step, behavior: 'smooth' });
  }

  dragStart(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }
    this.dragging.set(true);
    this.dragMoved = false;
    this.dragStartX = event.clientX;
    this.dragStartScroll = element.scrollLeft;
  }

  dragMove(event: PointerEvent): void {
    if (!this.dragging()) {
      return;
    }
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }
    const delta = event.clientX - this.dragStartX;
    if (Math.abs(delta) > 4) {
      this.dragMoved = true;
    }
    element.scrollLeft = this.dragStartScroll - delta;
  }

  dragEnd(): void {
    if (!this.dragging()) {
      return;
    }
    const element = this.track()?.nativeElement;
    this.dragging.set(false);
    if (!element) {
      return;
    }
    if (this.dragMoved) {
      const card = element.querySelector<HTMLElement>('.card');
      const step = (card?.offsetWidth ?? 260) + 14;
      const target = Math.round(element.scrollLeft / step) * step;
      element.scrollTo({ left: target, behavior: 'smooth' });
    }
  }

  onScroll(): void {
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }

    const max = element.scrollWidth - element.clientWidth;
    const ratio = max > 0 ? Math.abs(element.scrollLeft) / max : 1;
    this.progress.set(Math.max(12, Math.min(100, ratio * 100)));

    const card = element.querySelector<HTMLElement>('.card');
    const step = (card?.offsetWidth ?? 260) + 16;
    this.active.set(Math.round(Math.abs(element.scrollLeft) / step));
  }

  categoryName(id: ProductCategoryId): string {
    return this.catLabel(id, this.categories.find((item) => item.id === id)?.name ?? '');
  }

  catLabel(id: ProductCategoryId | string, fallback: string): string {
    const text = this.i18n.t(`cat.${id}`);
    return text === `cat.${id}` ? fallback : text;
  }
}
