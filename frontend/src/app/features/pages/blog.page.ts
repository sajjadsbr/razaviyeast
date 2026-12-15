import { Component, afterNextRender, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiClient, PublicBlog } from '../../core/api/api-client';
import { href } from '../../core/content/href';
import { LocaleService } from '../../core/i18n/locale.service';
import { formatJalali, toPersianDigits } from '../../core/date/jalali';
import { Crumb, PageHead } from '../../shared/page-head';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-blog-list-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head
      title="مقالات و بلاگ"
      lede="دانستنی‌های خمیرمایه، نان و صنعت غذایی از کارشناسان شرکت خمیرمایه رضوی."
      [crumbs]="crumbs"
    />

    <section class="blog shell">
      <div class="blog__bar">
        <div class="blog__search">
          <app-icon name="search" [size]="17" />
          <input
            #field
            type="search"
            [value]="term()"
            (input)="term.set(valueOf($event))"
            (keyup.enter)="load()"
            placeholder="جست‌وجو در مقالات…"
          />
          @if (term()) {
            <button type="button" (click)="clearSearch()" aria-label="پاک کردن">
              <app-icon name="close" [size]="15" />
            </button>
          }
        </div>
        <div class="blog__cats">
          <button type="button" [class.is-active]="category() === ''" (click)="pickCategory('')">همه</button>
          @for (item of categories(); track item) {
            <button type="button" [class.is-active]="category() === item" (click)="pickCategory(item)">
              {{ item }}
            </button>
          }
        </div>
      </div>

      @if (loading()) {
        <p class="blog__empty">در حال دریافت مقاله‌ها…</p>
      } @else if (posts().length === 0) {
        <div class="blog__empty">
          <app-icon name="pen" [size]="28" />
          <p>مقاله‌ای با این فیلتر پیدا نشد.</p>
        </div>
      } @else {
        <ul class="blog__grid">
          @for (post of posts(); track post.id) {
            <li>
              <article class="post">
                <a class="post__media" [routerLink]="href('/blog/' + post.slug)">
                  @if (post.imagePath) {
                    <img [src]="post.imagePath" [alt]="post.title" loading="lazy" width="600" height="400" />
                  } @else {
                    <span class="post__noimg"><app-icon name="pen" [size]="30" /></span>
                  }
                  @if (post.category) {
                    <span class="post__cat">{{ post.category }}</span>
                  }
                </a>
                <div class="post__body">
                  <p class="post__date">
                    <app-icon name="clock" [size]="14" />
                    {{ date(post.publishedAt) }}
                  </p>
                  <h2 class="post__title">
                    <a [routerLink]="href('/blog/' + post.slug)">{{ post.title }}</a>
                  </h2>
                  <p class="post__summary">{{ post.summary }}</p>
                  <a class="post__more" [routerLink]="href('/blog/' + post.slug)">
                    ادامه مطلب
                    <app-icon name="arrow-left" [size]="15" />
                  </a>
                </div>
              </article>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .blog {
      padding-block: clamp(1.8rem, 3.5vw, 3rem) 4rem;
    }

    .blog__bar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.9rem;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.6rem;
    }

    .blog__search {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: min(100%, 320px);
      padding: 0.55rem 0.85rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: 999px;
      background: #fffdf7;
      color: var(--ry-muted);
    }

    .blog__search input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      font: inherit;
      font-size: var(--ry-step--1);
      color: var(--ry-ink);
    }

    .blog__search input:focus-visible {
      outline: none;
    }

    .blog__search button {
      border: 0;
      background: none;
      color: var(--ry-muted);
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    .blog__cats {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .blog__cats button {
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      border-radius: 999px;
      padding: 0.35rem 0.9rem;
      font: inherit;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
      cursor: pointer;
      transition: all 0.2s var(--ry-ease);
    }

    .blog__cats button:hover,
    .blog__cats button.is-active {
      background: var(--ry-forest);
      border-color: var(--ry-forest);
      color: var(--ry-on-green);
    }

    .blog__grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: clamp(1rem, 2vw, 1.5rem);
    }

    .post {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      transition:
        transform 0.25s var(--ry-ease),
        box-shadow 0.25s var(--ry-ease),
        border-color 0.25s var(--ry-ease);
    }

    .post:hover {
      transform: translateY(-4px);
      border-color: rgba(28, 107, 58, 0.35);
      box-shadow: var(--ry-shadow);
    }

    .post__media {
      position: relative;
      display: block;
      aspect-ratio: 16 / 10;
      background: var(--ry-cream);
      overflow: hidden;
    }

    .post__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s var(--ry-ease);
    }

    .post:hover .post__media img {
      transform: scale(1.04);
    }

    .post__noimg {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      color: var(--ry-green);
    }

    .post__cat {
      position: absolute;
      inset-inline-start: 0.75rem;
      top: 0.75rem;
      padding: 0.16rem 0.6rem;
      border-radius: 999px;
      background: rgba(251, 248, 239, 0.94);
      color: var(--ry-forest);
      font-size: 0.7rem;
      font-weight: 600;
    }

    .post__body {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      padding: 1rem 1.1rem 1.15rem;
      flex: 1;
    }

    .post__date {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
    }

    .post__title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-1);
      font-weight: 700;
      line-height: 1.8;
      color: var(--ry-forest);
    }

    .post__title a:hover {
      color: var(--ry-green);
    }

    .post__summary {
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
      line-height: 1.9;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .post__more {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      margin-top: auto;
      padding-top: 0.6rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
    }

    .blog__empty {
      display: grid;
      justify-items: center;
      gap: 0.4rem;
      text-align: center;
      padding: 3rem 1rem;
      color: var(--ry-muted);
    }

    @media (max-width: 1000px) {
      .blog__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 620px) {
      .blog__grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class BlogListPage {
  private readonly api = inject(ApiClient);
  private readonly i18n = inject(LocaleService);

  readonly href = href;
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'مقالات' },
  ];
  readonly posts = signal<PublicBlog[]>([]);
  readonly categories = signal<string[]>([]);
  readonly category = signal('');
  readonly term = signal('');
  readonly loading = signal(true);

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.loading.set(true);
    this.api.publicBlog(this.i18n.locale(), this.category(), this.term().trim()).subscribe({
      next: (posts) => {
        this.posts.set(posts);
        this.loading.set(false);
        const current = this.category();
        const all = posts.map((post) => post.category).filter((value): value is string => !!value);
        this.categories.update((list) => Array.from(new Set([...list, current, ...all].filter(Boolean))));
      },
      error: () => {
        this.posts.set([]);
        this.loading.set(false);
      },
    });
  }

  pickCategory(category: string): void {
    this.category.set(category);
    this.load();
  }

  clearSearch(): void {
    this.term.set('');
    this.load();
  }

  valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  date(value: string): string {
    return formatJalali(value);
  }
}

@Component({
  selector: 'app-blog-detail-page',
  imports: [PageHead, RouterLink, Icon],
  template: `
    <app-page-head [title]="post()?.title ?? 'مقاله'" [lede]="post()?.summary ?? ''" [crumbs]="crumbs" />

    <article class="article shell">
      @if (post(); as item) {
        <div class="article__meta">
          @if (item.category) {
            <span class="article__cat">{{ item.category }}</span>
          }
          <span>{{ date(item.publishedAt) }}</span>
          <span>· {{ toFa(item.viewCount) }} بازدید</span>
        </div>

        @if (item.imagePath) {
          <img class="article__cover" [src]="item.imagePath" [alt]="item.title" />
        }

        <div class="article__body">
          @for (paragraph of paragraphs(); track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>

        <div class="article__foot">
          <a class="btn btn--outline" [routerLink]="href('/blog')">
            <app-icon name="arrow-right" [size]="16" />
            بازگشت به مقالات
          </a>
          <a class="btn btn--solid" [routerLink]="href('/contact')">ارتباط با کارشناسان</a>
        </div>
      } @else if (!loading()) {
        <div class="article__missing">
          <h2>مقاله پیدا نشد</h2>
          <p>این مقاله وجود ندارد یا حذف شده است.</p>
          <a class="btn btn--solid" [routerLink]="href('/blog')">مشاهده همه مقالات</a>
        </div>
      }
    </article>
  `,
  styles: `
    .article {
      padding-block: clamp(1.8rem, 3.5vw, 3rem) 4rem;
      max-width: 860px;
    }

    .article__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      align-items: center;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      margin-bottom: 1rem;
    }

    .article__cat {
      padding: 0.14rem 0.6rem;
      border-radius: 999px;
      background: var(--ry-mint);
      color: var(--ry-green);
      font-weight: 600;
    }

    .article__cover {
      width: 100%;
      max-height: 460px;
      object-fit: cover;
      border-radius: var(--ry-radius-lg);
      margin-bottom: 1.4rem;
    }

    .article__body {
      display: grid;
      gap: 1rem;
    }

    .article__body p {
      color: var(--ry-ink-soft);
      line-height: 2.15;
      font-size: var(--ry-step-1);
    }

    .article__foot {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: 2rem;
      padding-top: 1.4rem;
      border-top: 1px solid var(--ry-line);
    }

    .article__missing {
      display: grid;
      justify-items: start;
      gap: 0.6rem;
    }
  `,
})
export class BlogDetailPage {
  private readonly api = inject(ApiClient);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(LocaleService);

  readonly href = href;
  readonly post = signal<PublicBlog | null>(null);
  readonly loading = signal(true);
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'مقالات', path: '/fa/blog' },
    { label: 'مقاله' },
  ];

  constructor() {
    afterNextRender(() => {
      const slug = this.route.snapshot.paramMap.get('slug') ?? '';
      this.api.publicBlog(this.i18n.locale()).subscribe({
        next: (posts) => {
          this.post.set(posts.find((item) => item.slug === slug) ?? null);
          this.loading.set(false);
        },
        error: () => {
          this.post.set(null);
          this.loading.set(false);
        },
      });
    });
  }

  paragraphs(): string[] {
    const body = this.post()?.body ?? this.post()?.summary ?? '';
    return body
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  date(value: string): string {
    return formatJalali(value);
  }

  toFa(value: number): string {
    return toPersianDigits(value);
  }
}
