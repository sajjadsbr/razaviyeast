import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Award } from '../../core/content/site-content';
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
            <p class="section-lede">
              گواهی‌ها و لوح‌های تقدیر شرکت در سال‌های گذشته
            </p>
          </div>
          <a class="link-quiet" [routerLink]="href('/honors')">همه افتخارات</a>
        </header>

        <ul class="awards__row">
          @for (award of items(); track award.title + award.year) {
            <li class="plaque">
              <h3 class="plaque__title">{{ award.title }}</h3>
              @if (award.year) {
                <p class="plaque__year">سال {{ award.year }}</p>
              }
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
      grid-template-columns: repeat(auto-fit, minmax(184px, 1fr));
      gap: 1rem;
      margin-top: 1.75rem;
    }

    .plaque {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 0.3rem;
      padding: 1.85rem 1.15rem;
      min-height: 176px;
      background: var(--ry-cream);
      border: 1px solid var(--ry-cream-deep);
      border-radius: var(--ry-radius);
      box-shadow: inset 0 0 0 4px var(--ry-cream), inset 0 0 0 5px var(--ry-gold-soft);
    }

    .plaque__title {
      font-size: 1.1rem;
      line-height: 1.55;
      color: var(--ry-forest);
      max-width: 22ch;
    }

    .plaque__year {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    @media (max-width: 700px) {
      .awards__head {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.6rem;
      }
    }
  `,
})
export class AwardsSection {
  readonly items = input<Award[]>([]);
  readonly href = href;
}
