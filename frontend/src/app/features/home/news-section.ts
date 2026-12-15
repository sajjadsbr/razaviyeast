import { Component, computed, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { RouterLink } from '@angular/router';
import { NewsItem } from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-news-section',
  imports: [RouterLink, Icon],
  template: `
    <section class="news section">
      <div class="shell">
        <header class="news__head">
          <div>
            <h2 class="section-title">{{ i18n.t('news.title') }}</h2>
            <p class="section-lede">{{ i18n.t('news.lede') }}</p>
          </div>
          <a class="link-quiet" [routerLink]="href('/news')">
            {{ i18n.t('news.all') }}
            <app-icon name="arrow-left" [size]="15" />
          </a>
        </header>

        <div class="news__grid">
          @for (item of latest(); track item.id) {
            <article class="card">
              <a class="card__media" [routerLink]="href('/news')">
                <img
                  [src]="item.image"
                  [alt]="item.title"
                  loading="lazy"
                  width="600"
                  height="400"
                />
                @if (item.date) {
                  <span class="card__date">{{ item.date }}</span>
                }
              </a>
              <div class="card__body">
                <h3 class="card__title">
                  <a [routerLink]="href('/news')">{{ item.title }}</a>
                </h3>
                <p class="card__text">{{ item.summary }}</p>
                <a class="card__more" [routerLink]="href('/news')">
                  {{ i18n.t('news.more') }}
                  <app-icon name="arrow-left" [size]="14" />
                </a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .news {
      padding-top: 0;
    }

    .news__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .news__grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(0.85rem, 1.6vw, 1.35rem);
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
        transform 0.25s var(--ry-ease),
        box-shadow 0.25s var(--ry-ease);
    }

    .card:hover {
      border-color: rgba(28, 107, 58, 0.35);
      transform: translateY(-4px);
      box-shadow: var(--ry-shadow);
    }

    .card__media {
      position: relative;
      display: block;
      overflow: hidden;
    }

    .card__media img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      transition: transform 0.5s var(--ry-ease);
    }

    .card:hover .card__media img {
      transform: scale(1.04);
    }

    .card__date {
      position: absolute;
      inset-inline-start: 0.7rem;
      bottom: 0.7rem;
      font-size: 0.72rem;
      color: var(--ry-forest);
      background: rgba(251, 248, 239, 0.92);
      border: 1px solid var(--ry-cream-deep);
      border-radius: 999px;
      padding: 0.14rem 0.55rem;
      backdrop-filter: blur(4px);
    }

    .card__body {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      padding: 0.95rem 1rem 1.05rem;
      flex: 1;
    }

    .card__title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 700;
      line-height: 1.75;
      color: var(--ry-forest);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card__title a:hover {
      color: var(--ry-green);
    }

    .card__text {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.85;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card__more {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      margin-top: auto;
      padding-top: 0.55rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
    }

    @media (max-width: 1000px) {
      .news__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 560px) {
      .news__grid {
        grid-template-columns: minmax(0, 1fr);
      }

      .news__head {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.6rem;
      }
    }
  `,
})
export class NewsSection {
  readonly i18n = inject(LocaleService);
  readonly items = input<NewsItem[]>([]);
  readonly href = href;
  readonly latest = computed(() => this.items().slice(0, 4));
}
