import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HonorEntry } from '../../core/content/honors.generated';
import { href } from '../../core/content/href';
import { LocaleService } from '../../core/i18n/locale.service';
import { Icon } from '../../shared/icon';

/**
 * One large feature plaque next to a grid of the remaining awards. The feature
 * card carries the newest honour, the grid keeps the rest scannable.
 */
@Component({
  selector: 'app-awards-section',
  imports: [RouterLink, Icon],
  template: `
    <section class="awards section">
      <div class="shell">
        <header class="awards__head">
          <div>
            <span class="awards__eyebrow">
              <app-icon name="award" [size]="15" />
              {{ i18n.t('awards.eyebrow') }}
            </span>
            <h2 class="section-title">{{ i18n.t('awards.title') }}</h2>
            <p class="section-lede">{{ i18n.t('awards.lede') }}</p>
          </div>
          <a class="link-quiet" [routerLink]="href('/honors')">
            {{ i18n.t('awards.all') }}
            <app-icon name="arrow-left" [size]="15" />
          </a>
        </header>

        @if (feature(); as main) {
          <div class="awards__layout">
            <a class="feature" [routerLink]="href('/honors')">
              <img [src]="main.image" [alt]="main.title" loading="lazy" />

              <span class="feature__veil" aria-hidden="true"></span>

              <span class="feature__badge">
                <app-icon name="star" [size]="14" />
                @if (main.year) {
                  {{ i18n.t('awards.year') }} {{ main.year }}
                } @else {
                  {{ i18n.t('awards.title') }}
                }
              </span>

              <span class="feature__body">
                <span class="feature__title">{{ main.title }}</span>
                <span class="feature__link">
                  {{ i18n.t('awards.all') }}
                  <app-icon name="arrow-left" [size]="15" />
                </span>
              </span>

              <span class="feature__ring" aria-hidden="true"></span>
            </a>

            <ul class="awards__grid">
              @for (award of rest(); track award.image) {
                <li>
                  <a class="tile" [routerLink]="href('/honors')">
                    <span class="tile__media">
                      <img [src]="award.image" [alt]="award.title" loading="lazy" />
                    </span>
                    <span class="tile__body">
                      <span class="tile__title">{{ award.title }}</span>
                      @if (award.year) {
                        <span class="tile__year">{{ i18n.t('awards.year') }} {{ award.year }}</span>
                      }
                    </span>
                  </a>
                </li>
              }
            </ul>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .awards {
      /* Keep a clear gap between the product slider and the award wall. */
      padding-top: clamp(2.25rem, 4.5vw, 3.5rem);
      position: relative;
    }

    .awards__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .awards__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
      background: var(--ry-mint);
      border-radius: 999px;
      padding: 0.22rem 0.7rem;
      margin-bottom: 0.6rem;
    }

    .awards__layout {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: clamp(1rem, 2.2vw, 1.75rem);
      margin-top: 1.85rem;
      align-items: stretch;
    }

    .feature {
      position: relative;
      display: block;
      min-height: 420px;
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      background: var(--ry-forest);
      box-shadow: var(--ry-shadow-lift);
      isolation: isolate;
    }

    .feature img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.7s var(--ry-ease);
    }

    .feature:hover img {
      transform: scale(1.05);
    }

    .feature__veil {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(to top, rgba(8, 30, 18, 0.94) 4%, rgba(8, 30, 18, 0.35) 45%, transparent 72%),
        linear-gradient(120deg, rgba(216, 162, 39, 0.16), transparent 55%);
    }

    .feature__badge {
      position: absolute;
      inset-inline-start: 1.15rem;
      top: 1.15rem;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.35rem 0.7rem;
      border-radius: 999px;
      background: rgba(9, 38, 22, 0.55);
      border: 1px solid rgba(246, 243, 232, 0.3);
      color: var(--ry-gold-soft);
      font-size: var(--ry-step--1);
      font-weight: 600;
      backdrop-filter: blur(6px);
    }

    .feature__body {
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      display: grid;
      gap: 0.6rem;
      padding: 1.4rem 1.5rem 1.6rem;
      color: var(--ry-on-green);
    }

    .feature__title {
      font-family: var(--ry-font-display);
      font-size: clamp(1.25rem, 2.2vw, 1.8rem);
      font-weight: 700;
      line-height: 1.5;
      max-width: 24ch;
    }

    .feature__link {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: var(--ry-step--1);
      color: var(--ry-gold-soft);
    }

    .feature__ring {
      position: absolute;
      inset-inline-end: -70px;
      bottom: -80px;
      width: 220px;
      height: 220px;
      border-radius: 50%;
      border: 1px solid rgba(246, 243, 232, 0.18);
      box-shadow:
        0 0 0 26px rgba(246, 243, 232, 0.04),
        0 0 0 60px rgba(246, 243, 232, 0.025);
      pointer-events: none;
    }

    .awards__grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-auto-rows: 1fr;
      gap: clamp(0.75rem, 1.4vw, 1rem);
    }

    .awards__grid li {
      display: flex;
    }

    .tile {
      display: flex;
      flex-direction: column;
      width: 100%;
      background: #fffdf7;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      box-shadow: 0 16px 30px -30px rgba(15, 53, 32, 0.55);
      transition:
        border-color 0.25s var(--ry-ease),
        transform 0.25s var(--ry-ease),
        box-shadow 0.25s var(--ry-ease);
    }

    .tile:hover {
      border-color: var(--ry-gold);
      transform: translateY(-4px);
      box-shadow: var(--ry-shadow);
    }

    .tile__media {
      display: block;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: var(--ry-cream);
    }

    .tile__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.45s var(--ry-ease);
    }

    .tile:hover .tile__media img {
      transform: scale(1.05);
    }

    .tile__body {
      display: grid;
      gap: 0.2rem;
      padding: 0.7rem 0.8rem 0.85rem;
    }

    .tile__title {
      font-size: 0.78rem;
      font-weight: 600;
      line-height: 1.65;
      color: var(--ry-forest);
    }

    .tile__year {
      font-size: 0.7rem;
      color: var(--ry-muted);
    }

    @media (max-width: 1000px) {
      .awards__layout {
        grid-template-columns: 1fr;
      }

      .feature {
        min-height: 340px;
      }
    }

    @media (max-width: 780px) {
      .awards__head {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.6rem;
      }

      .awards__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .feature {
        min-height: 300px;
      }
    }
  `,
})
export class AwardsSection {
  readonly items = input<HonorEntry[]>([]);
  readonly href = href;
  readonly i18n = inject(LocaleService);

  readonly feature = computed(() => this.items()[0]);
  readonly rest = computed(() => this.items().slice(1, 5));
}
