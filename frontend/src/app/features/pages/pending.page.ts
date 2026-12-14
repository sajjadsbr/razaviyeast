import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { href } from '../../core/content/href';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-pending-page',
  imports: [RouterLink, Icon],
  template: `
    <section class="pending">
      <div class="pending__glow" aria-hidden="true"></div>

      <div class="shell pending__grid">
        <div class="pending__copy">
          <p class="pending__path" dir="ltr">{{ path }}</p>
          <span class="pending__badge">
            <app-icon name="clock" [size]="15" />
            در حال آماده‌سازی
          </span>
          <h1 class="pending__title">این صفحه هنوز آماده نشده است.</h1>
          <p class="pending__text">
            نسخه جدید سایت در حال ساخت است. این بخش هنوز محتوای نهایی ندارد و پس از تایید
            محتوا منتشر می‌شود. تا آن زمان می‌توانید از بخش‌های آماده استفاده کنید.
          </p>

          <div class="pending__actions">
            <a class="btn btn--solid" [routerLink]="href('/')">
              <app-icon name="home" [size]="16" />
              بازگشت به صفحه اصلی
            </a>
            <a class="btn btn--outline" [routerLink]="href('/products')">
              <app-icon name="package" [size]="16" />
              مشاهده محصولات
            </a>
          </div>
        </div>

        <div class="pending__art" aria-hidden="true">
          <span class="pending__ring pending__ring--1"></span>
          <span class="pending__ring pending__ring--2"></span>
          <span class="pending__medallion">
            <app-icon name="sparkle" [size]="40" />
          </span>
          <span class="pending__leaf pending__leaf--1"><app-icon name="leaf" [size]="22" /></span>
          <span class="pending__leaf pending__leaf--2"><app-icon name="package" [size]="22" /></span>
        </div>
      </div>

      <div class="shell pending__more">
        <a class="more-card" [routerLink]="href('/news')">
          <span class="more-card__icon"><app-icon name="news" [size]="20" /></span>
          <strong>اخبار شرکت</strong>
          <small>آخرین اطلاعیه‌ها و رویدادها</small>
          <app-icon name="arrow-left" [size]="16" />
        </a>
        <a class="more-card" [routerLink]="href('/honors')">
          <span class="more-card__icon"><app-icon name="award" [size]="20" /></span>
          <strong>افتخارات</strong>
          <small>لوح‌ها و گواهی‌های شرکت</small>
          <app-icon name="arrow-left" [size]="16" />
        </a>
        <a class="more-card" [routerLink]="href('/contact')">
          <span class="more-card__icon"><app-icon name="mail" [size]="20" /></span>
          <strong>ارتباط با ما</strong>
          <small>تلفن، نشانی و فرم پیام</small>
          <app-icon name="arrow-left" [size]="16" />
        </a>
      </div>
    </section>
  `,
  styles: `
    .pending {
      position: relative;
      padding-block: clamp(2.5rem, 6vw, 5rem) 4rem;
      overflow: hidden;
      background: linear-gradient(180deg, var(--ry-cream), var(--ry-paper));
    }

    .pending__glow {
      position: absolute;
      inset-inline-end: -120px;
      top: -160px;
      width: 460px;
      height: 460px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(123, 168, 63, 0.18), transparent 65%);
      pointer-events: none;
    }

    .pending__grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: clamp(1.5rem, 4vw, 3rem);
      align-items: center;
      position: relative;
    }

    .pending__path {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      unicode-bidi: plaintext;
      font-family: monospace;
    }

    .pending__badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin-top: 0.7rem;
      padding: 0.25rem 0.7rem;
      border-radius: 999px;
      background: var(--ry-mint);
      color: var(--ry-green);
      font-size: var(--ry-step--1);
      font-weight: 600;
    }

    .pending__title {
      margin-top: 0.7rem;
      font-size: var(--ry-step-4);
      max-width: 22ch;
    }

    .pending__text {
      margin-top: 0.9rem;
      max-width: 52ch;
      color: var(--ry-ink-soft);
      line-height: 2;
    }

    .pending__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      margin-top: 1.75rem;
    }

    .pending__art {
      position: relative;
      min-height: 240px;
      max-height: 300px;
      display: grid;
      place-items: center;
    }

    .pending__ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid var(--ry-line-strong);
    }

    .pending__ring--1 {
      width: 170px;
      height: 170px;
      background: rgba(255, 253, 247, 0.6);
      box-shadow: var(--ry-shadow-lift);
    }

    .pending__ring--2 {
      width: 230px;
      height: 230px;
      border-style: dashed;
      opacity: 0.55;
    }

    .pending__medallion {
      width: 88px;
      height: 88px;
      border-radius: 26px;
      border-radius: 34px;
      display: grid;
      place-items: center;
      color: var(--ry-gold);
      background:
        radial-gradient(circle at 30% 20%, rgba(123, 168, 63, 0.35), transparent 60%),
        var(--ry-forest);
      box-shadow: 0 30px 50px -24px rgba(15, 53, 32, 0.55);
      transform: rotate(-6deg);
    }

    .pending__leaf {
      position: absolute;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: grid;
      place-items: center;
      background: #fffdf7;
      color: var(--ry-green);
      box-shadow: var(--ry-shadow);
    }

    .pending__leaf--1 {
      top: 18%;
      inset-inline-start: 12%;
      transform: rotate(8deg);
    }

    .pending__leaf--2 {
      bottom: 16%;
      inset-inline-end: 10%;
      transform: rotate(-10deg);
      color: var(--ry-gold);
    }

    .pending__more {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.9rem;
      margin-top: clamp(1.75rem, 4vw, 3rem);
    }

    .more-card {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 0.7rem;
      padding: 0.95rem 1.1rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      background: #fffdf7;
      box-shadow: 0 14px 30px -28px rgba(15, 53, 32, 0.5);
      transition:
        transform 0.2s var(--ry-ease),
        border-color 0.2s var(--ry-ease);
    }

    .more-card:hover {
      transform: translateY(-3px);
      border-color: var(--ry-gold);
    }

    .more-card__icon {
      width: 38px;
      height: 38px;
      display: grid;
      place-items: center;
      border-radius: 11px;
      background: var(--ry-mint);
      color: var(--ry-green);
      grid-row: span 2;
    }

    .more-card strong {
      font-size: var(--ry-step--1);
      color: var(--ry-forest);
    }

    .more-card small {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      grid-column: 2;
    }

    .more-card > app-icon:last-child {
      grid-column: 3;
      grid-row: 1 / span 2;
      color: var(--ry-green);
    }

    @media (max-width: 900px) {
      .pending__grid {
        grid-template-columns: 1fr;
      }

      .pending__art {
        min-height: 200px;
        max-height: 240px;
        order: -1;
      }

      .pending__more {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class PendingPage {
  private readonly router = inject(Router);
  readonly href = href;
  readonly path = '/' + this.router.url.replace(/^\//, '');
}
