import { Component, computed, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { findNews, NEWS } from '../../core/content/site-content';

@Component({
  selector: 'app-news-detail-page',
  imports: [RouterLink],
  template: `
    <div class="head">
      <div class="shell">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <a [routerLink]="'/fa'">خانه</a>
          <span aria-hidden="true">/</span>
          <a [routerLink]="'/fa/news'">اخبار</a>
          <span aria-hidden="true">/</span>
          <span>خبر</span>
        </nav>
      </div>
    </div>

    @if (item(); as news) {
      <article class="article shell">
        @if (news.date) {
          <p class="article__date">{{ news.date }}</p>
        }
        <h1 class="article__title">{{ news.title }}</h1>
        <figure class="article__media">
          <img [src]="news.image" [alt]="news.title" />
        </figure>
        @if (news.summary) {
          <p class="article__text">{{ news.summary }}</p>
        } @else {
          <p class="article__text">
            متن کامل این خبر در سایت فعلی شرکت منتشر نشده است. برای دریافت متن رسمی با
            روابط عمومی شرکت تماس بگیرید.
          </p>
        }
        <a class="link-quiet" [routerLink]="'/fa/news'">بازگشت به فهرست اخبار</a>
      </article>

      <section class="related shell">
        <h2 class="related__title">خبرهای دیگر</h2>
        <ul class="related__list">
          @for (other of others(); track other.id) {
            <li>
              <a [routerLink]="'/fa/news/' + other.id">{{ other.title }}</a>
            </li>
          }
        </ul>
      </section>
    } @else {
      <section class="shell missing">
        <h1>این خبر پیدا نشد.</h1>
        <p>نشانی خبر تغییر کرده یا حذف شده است.</p>
        <a class="btn btn--solid" [routerLink]="'/fa/news'">فهرست اخبار</a>
      </section>
    }
  `,
  styles: `
    .head {
      background: var(--ry-cream);
      border-bottom: 1px solid var(--ry-cream-deep);
      padding-block: 1rem;
    }

    .crumbs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .crumbs a:hover {
      color: var(--ry-green);
    }

    .article {
      max-width: 860px;
      padding-block: clamp(1.75rem, 4vw, 3rem) 2rem;
    }

    .article__date {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .article__title {
      font-size: var(--ry-step-3);
      line-height: 1.5;
      margin: 0.4rem 0 1.25rem;
    }

    .article__media {
      margin: 0 0 1.5rem;
      border-radius: var(--ry-radius);
      overflow: hidden;
      border: 1px solid var(--ry-line);
    }

    .article__media img {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
    }

    .article__text {
      color: var(--ry-ink-soft);
      line-height: 2.05;
      margin-bottom: 1.5rem;
    }

    .related {
      border-top: 1px solid var(--ry-line);
      padding-block: 1.75rem 4rem;
    }

    .related__title {
      font-size: var(--ry-step-2);
      margin-bottom: 0.9rem;
    }

    .related__list {
      display: grid;
      gap: 0.6rem;
      max-width: 70ch;
    }

    .related__list a {
      font-size: var(--ry-step-0);
      color: var(--ry-ink-soft);
    }

    .related__list a:hover {
      color: var(--ry-green);
    }

    .missing {
      padding-block: 4rem;
    }
  `,
})
export class NewsDetailPage {
  private readonly route = inject(ActivatedRoute);
  readonly item = computed(() => findNews(this.route.snapshot.paramMap.get('id') ?? ''));
  readonly others = computed(() => NEWS.filter((news) => news.id !== this.item()?.id).slice(0, 5));
}
