import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHead, Crumb } from '../../shared/page-head';
import { NEWS } from '../../core/content/site-content';

@Component({
  selector: 'app-news-list-page',
  imports: [PageHead, RouterLink],
  template: `
    <app-page-head
      title="اخبار و اطلاعیه‌ها"
      lede="خبرهای شرکت، بازار سرمایه و صنعت نان و خمیرمایه."
      [crumbs]="crumbs"
    />

    <section class="news shell">
      <ul class="list">
        @for (item of visible(); track item.id) {
          <li class="row">
            <a class="row__media" [routerLink]="'/fa/news/' + item.id">
              <img [src]="item.image" [alt]="item.title" loading="lazy" />
            </a>
            <div class="row__body">
              @if (item.date) {
                <p class="row__date">{{ item.date }}</p>
              }
              <h2 class="row__title">
                <a [routerLink]="'/fa/news/' + item.id">{{ item.title }}</a>
              </h2>
              @if (item.summary) {
                <p class="row__summary">{{ item.summary }}</p>
              }
              <a class="link-quiet" [routerLink]="'/fa/news/' + item.id">ادامه خبر</a>
            </div>
          </li>
        }
      </ul>

      @if (hasMore()) {
        <div class="more">
          <button type="button" class="btn btn--outline" (click)="loadMore()">
            نمایش خبرهای بیشتر
          </button>
        </div>
      }
    </section>
  `,
  styles: `
    .news {
      padding-block: clamp(1.5rem, 3vw, 2.5rem) 4rem;
    }

    .list {
      display: grid;
      gap: 1.5rem;
    }

    .row {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: clamp(1rem, 2.5vw, 2rem);
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .row__media {
      border-radius: var(--ry-radius);
      overflow: hidden;
      border: 1px solid var(--ry-line);
    }

    .row__media img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      transition: transform 0.4s var(--ry-ease);
    }

    .row:hover .row__media img {
      transform: scale(1.03);
    }

    .row__date {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .row__title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-2);
      font-weight: 600;
      line-height: 1.6;
      margin: 0.3rem 0 0.5rem;
    }

    .row__title a:hover {
      color: var(--ry-green);
    }

    .row__summary {
      color: var(--ry-ink-soft);
      font-size: var(--ry-step-0);
      line-height: 1.95;
      max-width: 65ch;
      margin-bottom: 0.6rem;
    }

    .more {
      display: flex;
      justify-content: center;
      margin-top: 2rem;
    }

    @media (max-width: 780px) {
      .row {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class NewsListPage {
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'اخبار' },
  ];
  private readonly pageSize = 8;
  readonly count = signal(this.pageSize);
  readonly visible = computed(() => NEWS.slice(0, this.count()));
  readonly hasMore = computed(() => this.count() < NEWS.length);

  loadMore(): void {
    this.count.update((value) => value + this.pageSize);
  }
}
