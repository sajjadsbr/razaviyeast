import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-pending-page',
  imports: [RouterLink],
  template: `
    <section class="pending shell">
      <p class="pending__path">{{ path }}</p>
      <h1 class="pending__title">این صفحه هنوز آماده نشده است.</h1>
      <p class="pending__text">
        نسخه جدید سایت در حال ساخت است. این بخش هنوز محتوای نهایی ندارد و پس از تایید
        محتوا منتشر می‌شود.
      </p>
      <div class="pending__actions">
        <a class="btn btn--solid" [routerLink]="href('/')">بازگشت به صفحه اصلی</a>
        <a class="btn btn--outline" [routerLink]="href('/products')">مشاهده محصولات</a>
      </div>
    </section>
  `,
  styles: `
    .pending {
      padding-block: clamp(3rem, 8vw, 6rem);
      max-width: 52ch;
    }

    .pending__path {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      direction: ltr;
      text-align: right;
      unicode-bidi: plaintext;
    }

    .pending__title {
      font-size: var(--ry-step-3);
      margin-top: 0.5rem;
    }

    .pending__text {
      margin-top: 0.8rem;
      color: var(--ry-ink-soft);
      line-height: 2;
    }

    .pending__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      margin-top: 1.75rem;
    }
  `,
})
export class PendingPage {
  private readonly router = inject(Router);
  readonly href = href;
  readonly path = '/' + this.router.url.replace(/^\//, '');
}
