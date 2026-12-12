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
            <p class="section-lede">لوح‌ها و گواهی‌های تقدیر شرکت در سال‌های گذشته</p>
          </div>
          <a class="link-quiet" [routerLink]="href('/honors')">همه افتخارات</a>
        </header>

        <ul class="awards__row">
          @for (award of items(); track award.image) {
            <li class="award">
              <a class="award__media" [routerLink]="href('/honors')">
                <img [src]="award.image" [alt]="award.title" loading="lazy" />
              </a>
              <div class="award__body">
                <h3 class="award__title">{{ award.title }}</h3>
                @if (award.year) {
                  <p class="award__year">سال {{ award.year }}</p>
                }
              </div>
            </li>
          }
        </ul>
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
      gap: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .awards__row {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 1rem;
      margin-top: 1.75rem;
    }

    .award {
      display: flex;
      flex-direction: column;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      transition: border-color 0.25s var(--ry-ease);
    }

    .award:hover {
      border-color: var(--ry-gold);
    }

    .award__media {
      display: block;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: var(--ry-cream);
    }

    .award__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.45s var(--ry-ease);
    }

    .award:hover .award__media img {
      transform: scale(1.04);
    }

    .award__body {
      padding: 0.75rem 0.85rem 0.9rem;
    }

    .award__title {
      font-family: var(--ry-font-body);
      font-size: 0.8rem;
      font-weight: 600;
      line-height: 1.7;
      color: var(--ry-forest);
    }

    .award__year {
      margin-top: 0.2rem;
      font-size: 0.72rem;
      color: var(--ry-muted);
    }

    @media (max-width: 1100px) {
      .awards__row {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    @media (max-width: 780px) {
      .awards__head {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.6rem;
      }

      .awards__row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
})
export class AwardsSection {
  readonly items = input<HonorEntry[]>([]);
  readonly href = href;
}
