import { Component, computed, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageHead, Crumb } from '../../shared/page-head';
import { PublicContentService } from '../../core/content/public-content.service';

@Component({
  selector: 'app-about-page',
  imports: [PageHead, RouterLink],
  template: `
    @if (page(); as content) {
      <app-page-head [title]="content.title" [lede]="content.lede" [crumbs]="crumbs" />

      <article class="content shell">
        <div class="content__main">
          @for (paragraph of content.paragraphs ?? []; track paragraph) {
            <p class="content__text">{{ paragraph }}</p>
          }

          @for (block of content.blocks ?? []; track block.title) {
            <section class="block">
              <h2 class="block__title">{{ block.title }}</h2>
              <p class="content__text">{{ block.text }}</p>
            </section>
          }

          @if (content.list?.length) {
            <ul class="items">
              @for (item of content.list; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          }

          @for (table of content.tables ?? []; track table.title) {
            <section class="block">
              <h2 class="block__title">{{ table.title }}</h2>
              <div class="table-wrap">
                <table class="table">
                  <thead>
                    <tr>
                      @for (column of table.columns; track column) {
                        <th scope="col">{{ column }}</th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of table.rows; track row[0]) {
                      <tr>
                        @for (cell of row; track cell) {
                          <td>{{ cell }}</td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }
        </div>

        <aside class="sidenav">
          <h2 class="sidenav__title">درباره ما</h2>
          <ul>
            @for (item of pages(); track item.slug) {
              <li>
                <a
                  [routerLink]="'/fa/about/' + item.slug"
                  [class.sidenav__link--active]="item.slug === content.slug"
                  >{{ item.title }}</a
                >
              </li>
            }
          </ul>
          <a class="sidenav__cta" [routerLink]="'/fa/contact'">ارتباط با ما</a>
        </aside>
      </article>
    } @else {
      <app-page-head title="صفحه پیدا نشد" [crumbs]="crumbs" lede="این صفحه وجود ندارد." />
      <div class="shell missing">
        <a class="btn btn--solid" [routerLink]="'/fa/about/history'">تاریخچه شرکت</a>
      </div>
    }
  `,
  styles: `
    .content {
      display: grid;
      grid-template-columns: 1fr 260px;
      gap: clamp(1.5rem, 4vw, 3.5rem);
      padding-block: clamp(1.75rem, 4vw, 3rem) 4rem;
      align-items: start;
    }

    .content__main {
      max-width: 72ch;
    }

    .content__text {
      color: var(--ry-ink-soft);
      line-height: 2.1;
      margin-bottom: 1.1rem;
    }

    .block {
      padding-top: 1.1rem;
      border-top: 1px solid var(--ry-line);
      margin-top: 1.25rem;
    }

    .block__title {
      font-size: var(--ry-step-2);
      margin-bottom: 0.5rem;
    }

    .items {
      display: grid;
      gap: 0.7rem;
      margin-top: 0.5rem;
    }

    .items li {
      position: relative;
      padding-inline-start: 1.4rem;
      color: var(--ry-ink-soft);
      line-height: 1.95;
    }

    .items li::before {
      content: '';
      position: absolute;
      inset-inline-start: 0;
      top: 0.75em;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--ry-gold);
    }

    .table-wrap {
      overflow-x: auto;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-sm);
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--ry-step--1);
      min-width: 560px;
    }

    .table th {
      text-align: start;
      padding: 0.65rem 0.8rem;
      background: var(--ry-cream);
      color: var(--ry-forest);
      font-weight: 600;
      border-bottom: 1px solid var(--ry-cream-deep);
    }

    .table td {
      padding: 0.6rem 0.8rem;
      border-bottom: 1px solid var(--ry-line);
      color: var(--ry-ink-soft);
    }

    .table tr:last-child td {
      border-bottom: 0;
    }

    .sidenav {
      position: sticky;
      top: 130px;
      background: var(--ry-cream);
      border: 1px solid var(--ry-cream-deep);
      border-radius: var(--ry-radius);
      padding: 1.1rem 1.2rem 1.35rem;
    }

    .sidenav__title {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      color: var(--ry-forest);
      padding-bottom: 0.6rem;
      margin-bottom: 0.6rem;
      border-bottom: 1px solid var(--ry-cream-deep);
    }

    .sidenav ul {
      display: grid;
      gap: 0.15rem;
    }

    .sidenav a {
      display: block;
      padding: 0.4rem 0.5rem;
      border-radius: var(--ry-radius-sm);
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .sidenav a:hover {
      background: rgba(251, 248, 239, 0.8);
      color: var(--ry-forest);
    }

    .sidenav__link--active {
      background: var(--ry-paper);
      color: var(--ry-green) !important;
      font-weight: 600;
    }

    .sidenav__cta {
      display: inline-flex;
      margin-top: 0.9rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
    }

    .missing {
      padding-block: 2rem 4rem;
    }

    @media (max-width: 900px) {
      .content {
        grid-template-columns: minmax(0, 1fr);
      }


      .sidenav {
        position: static;
      }
    }
  `,
})
export class AboutPage {
  private readonly route = inject(ActivatedRoute);
  private readonly content = inject(PublicContentService);
  readonly pages = computed(() => this.content.aboutList());
  readonly page = computed(() =>
    this.pages().find((item) => item.slug === this.route.snapshot.paramMap.get('slug')),
  );
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'درباره ما', path: '/fa/about/history' },
    { label: 'صفحه' },
  ];
}
