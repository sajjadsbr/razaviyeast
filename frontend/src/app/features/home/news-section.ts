import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NewsItem } from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-news-section',
  imports: [RouterLink],
  template: `
    <section class="news section">
      <div class="shell">
        <header class="news__head">
          <div>
            <h2 class="section-title">آخرین اخبار</h2>
            <p class="section-lede">خبرهای شرکت، بازار سرمایه و صنعت</p>
          </div>
          <a class="link-quiet" [routerLink]="href('/news')">مشاهده همه اخبار</a>
        </header>

        @if (lead(); as main) {
          <div class="news__grid">
            <article class="lead">
              <a class="lead__media" [routerLink]="href('/news')">
                <img
                  [src]="main.image"
                  [alt]="main.title"
                  loading="lazy"
                  width="1200"
                  height="800"
                />
              </a>
              <div class="lead__body">
                @if (main.date) {
                  <p class="news__date">{{ main.date }}</p>
                }
                <h3 class="lead__title">
                  <a [routerLink]="href('/news')">{{ main.title }}</a>
                </h3>
                <p class="lead__text">{{ main.summary }}</p>
                <a class="link-quiet" [routerLink]="href('/news')">ادامه خبر</a>
              </div>
            </article>

            <ul class="news__list">
              @for (item of rest(); track item.id) {
                <li class="mini">
                  <a class="mini__media" [routerLink]="href('/news')">
                    <img
                      [src]="item.image"
                      [alt]="item.title"
                      loading="lazy"
                      width="360"
                      height="260"
                    />
                  </a>
                  <div class="mini__body">
                    @if (item.date) {
                      <p class="news__date">{{ item.date }}</p>
                    }
                    <h3 class="mini__title">
                      <a [routerLink]="href('/news')">{{ item.title }}</a>
                    </h3>
                    <p class="mini__text">{{ item.summary }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
        } @else {
          <p class="empty-note" role="status">
            <strong>هنوز خبری منتشر نشده است.</strong>
            <span>پس از ثبت نخستین خبر در پنل مدیریت، اینجا نمایش داده می‌شود.</span>
          </p>
        }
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
      gap: 1rem 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--ry-ink);
    }

    .news__head > div {
      display: grid;
      gap: 0.4rem;
    }

    .news__grid {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: clamp(1.5rem, 3vw, 2.75rem);
      margin-top: 1.75rem;
      align-items: start;
    }

    .news__date {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .lead {
      display: flex;
      flex-direction: column;
    }

    .lead__media {
      display: block;
      border: 1px solid var(--ry-ink);
      overflow: hidden;
      background: var(--ry-mint);
    }

    .lead__media img {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      transition: transform var(--ry-slow) var(--ry-ease);
    }

    .lead:hover .lead__media img {
      transform: scale(1.02);
    }

    .lead__body {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      padding: 1rem 0 0;
      align-items: flex-start;
      border-bottom: 1px solid var(--ry-line);
      padding-bottom: 1.1rem;
    }

    .lead__title {
      font-size: var(--ry-step-3);
      line-height: 1.45;
    }

    .lead__title a:hover,
    .mini__title a:hover {
      text-decoration: underline;
      text-decoration-color: var(--ry-gold);
      text-underline-offset: 3px;
    }

    .lead__text {
      color: var(--ry-ink-soft);
      font-size: var(--ry-step-0);
      line-height: 1.9;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .news__list {
      display: grid;
      gap: 0;
      align-content: start;
    }

    .mini {
      display: grid;
      grid-template-columns: 128px 1fr;
      gap: 0.9rem;
      padding-block: 1rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .mini:first-child {
      padding-top: 0;
    }

    .mini:last-child {
      border-bottom: 0;
    }

    .mini__media {
      border-radius: var(--ry-radius-sm);
      overflow: hidden;
      background: var(--ry-mint);
    }

    .mini__media img {
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
    }

    .mini__title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      line-height: 1.7;
      color: var(--ry-forest);
      margin-top: 0.15rem;
    }

    .mini__text {
      margin-top: 0.2rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.8;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    @media (max-width: 960px) {
      .news__grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 560px) {
      .mini {
        grid-template-columns: 96px 1fr;
      }

      .news__head {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `,
})
export class NewsSection {
  readonly items = input<NewsItem[]>([]);
  readonly href = href;
  readonly lead = computed(() => this.items()[0]);
  readonly rest = computed(() => this.items().slice(1, 4));
}
