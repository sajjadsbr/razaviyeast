import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  path?: string;
}

@Component({
  selector: 'app-page-head',
  imports: [RouterLink],
  template: `
    <div class="head">
      <div class="shell">
        <nav class="crumbs" aria-label="مسیر صفحه">
          @for (crumb of crumbs(); track crumb.label; let last = $last) {
            @if (crumb.path && !last) {
              <a [routerLink]="crumb.path">{{ crumb.label }}</a>
              <span aria-hidden="true">/</span>
            } @else {
              <span>{{ crumb.label }}</span>
            }
          }
        </nav>
        <h1 class="head__title">{{ title() }}</h1>
        @if (lede()) {
          <p class="head__lede">{{ lede() }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    .head {
      background: var(--ry-cream);
      border-bottom: 1px solid var(--ry-cream-deep);
      padding-block: clamp(1.6rem, 3.5vw, 2.75rem);
    }

    .crumbs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      margin-bottom: 0.85rem;
    }

    .crumbs a:hover {
      color: var(--ry-green);
    }

    .head__title {
      font-size: var(--ry-step-4);
      max-width: 30ch;
    }

    .head__lede {
      margin-top: 0.6rem;
      max-width: 56ch;
      color: var(--ry-ink-soft);
    }
  `,
})
export class PageHead {
  readonly title = input('');
  readonly lede = input('');
  readonly crumbs = input<Crumb[]>([]);
}
