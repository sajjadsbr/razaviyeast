import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HonorEntry } from '../../core/content/honors.generated';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-awards-section',
  imports: [RouterLink],
  template: `
    <section class="awards section">
      <div class="shell">
        <header class="awards__head">
          <div>
            <h2 class="section-title">افتخارات و استانداردها</h2>
            <p class="section-lede">لوح‌ها و گواهی‌های تقدیر empresa در سال‌های گذشته</p>
          </div>
          <a class="link-quiet" [routerLink]="href('/honors')">همه افتخارات</a>
        </header>

        <div class="awards__carousel">
          @for (award of items(); track award.image) {
            <div class="award-item">
              <a class="award__media" [routerLink]="'/honors'">
                <img [src]="award.image" [alt]="award.title" loading="lazy" />
              </a>
              <div class="award__body">
                <h3 class="award__title">{{ award.title }}</h3>
                @if (award.year) {
                  <p class="award__year">سال {{ award.year }}</p>
                }
              </div>
            </div>
          }
          @if (items().length === 0) {
            <p class="empty-note" role="status">
              <strong>هنوز افتخاری ثبت نشده است.</strong>
              <span>در پنل مدیریت ثبت کنید.</span>
            </p>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .awards {
      padding-top: 0;
    }

    .awards__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--ry-ink);
    }

    .awards__head > div {
      display: grid;
      gap: 0.4rem;
    }

    .section-lede {
      color: var(--ry-muted);
      font-size: var(--ry-step-0);
      margin-top: 0.25rem;
    }

    .awards__carousel {
      display: flex;
      gap: 1rem;
      padding: 1rem 0;
      margin-top: 1.5rem;
      overflow: hidden;
      scroll-snap-type: x mandatory;
      touch-action: pan-y;
    }

    .award-item {
      flex: 0 0 calc(20% - 0.5rem);
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      transition:
        transform var(--ry-slow) var(--ry-ease),
        box-shadow var(--ry-fast) var(--ry-ease);
      scroll-snap-align: center;
      transform: scale(0.85);
      opacity: 0.6;
    }

    .award-item--active {
      flex: 0 0 calc(25% - 0.5rem);
      transform: scale(1);
      opacity: 1;
      border-color: var(--ry-green);
      box-shadow: 0 0 0 1px var(--ry-green);
    }

    .award-item:hover {
      transform: translateX(-0.5rem);
      box-shadow: 0 8px 24px rgba(14, 47, 29, 0.15);
    }

    .award__media {
      display: block;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: var(--ry-mint);
    }

    .award__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform var(--ry-slow) var(--ry-ease);
    }

    .award-item--active .award__media img {
      transform: scale(1.05);
    }

    .award-item:hover .award__media img {
      transform: scale(1.03);
    }

    .award__body {
      padding: 0.75rem 0.85rem;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .award__title {
      font-family: var(--ry-font-display);
      font-size: 0.82rem;
      font-weight: 600;
      line-height: 1.4;
      color: var(--ry-forest);
      margin: 0;
    }

    .award__year {
      margin-top: 0.15rem;
      font-size: 0.68rem;
      color: var(--ry-muted);
      line-height: 1.4;
    }

    @media (max-width: 1100px) {
      .award-item {
        flex: 0 0 calc(33.333% - 0.33rem);
      }

      .award-item--active {
        flex: 0 0 calc(40% - 0.33rem);
      }
    }

    @media (max-width: 780px) {
      .award-item {
        flex: 0 0 calc(50% - 0.15rem);
      }

      .award-item--active {
        flex: 0 0 calc(60% - 0.15rem);
      }
    }

    @media (max-width: 480px) {
      .award-item {
        flex: 0 0 100%;
      }

      .award-item--active {
        flex: 0 0 90%;
      }
    }
  `,
})
export class AwardsSection {
  readonly items = input<HonorEntry[]>([]);
  readonly href = href;
}