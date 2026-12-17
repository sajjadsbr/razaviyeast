import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { ApiClient } from '../../core/api/api-client';
import { AuthStore } from '../../core/auth/auth.store';
import { Icon } from '../../shared/icon';
import QRCode from 'qrcode';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule, RouterLink, Icon],
  template: `
    <header class="admin-head">
      <div>
        <h1>داشبورد</h1>
        <span class="admin-note">خوش آمدید {{ auth.displayName() }}</span>
      </div>
      <span class="live" [class.live--busy]="counts() === null">
        <span class="live__dot" aria-hidden="true"></span>
        {{ counts() === null ? 'در حال دریافت وضعیت' : 'سرویس متصل است' }}
      </span>
    </header>

    <section class="overview" aria-label="وضعیت سامانه">
      <div class="overview__item">
        <span class="overview__icon"><app-icon name="shield" [size]="18" /></span>
        <span>
          <small>وضعیت سرویس</small>
          <strong>{{ counts() === null ? 'در حال بررسی' : 'سالم' }}</strong>
        </span>
      </div>
      <div class="overview__item">
        <span class="overview__icon"><app-icon name="grid" [size]="18" /></span>
        <span>
          <small>بخش‌های فعال</small>
          <strong>۹ بخش</strong>
        </span>
      </div>
      <div class="overview__item">
        <span class="overview__icon"><app-icon name="file" [size]="18" /></span>
        <span>
          <small>گزارش ماهانه</small>
          <strong>آماده دریافت</strong>
        </span>
      </div>
    </section>

    <div class="cards">
      <a class="card" routerLink="/admin/products">
        <span class="card__icon"><app-icon name="package" [size]="20" /></span>
        <span class="card__body">
          <small>محصولات</small>
          <strong>{{ counts()?.products ?? 0 }}</strong>
        </span>
        <span class="card__go"><app-icon name="arrow-left" [size]="16" /></span>
      </a>
      <a class="card" routerLink="/admin/news">
        <span class="card__icon card__icon--blue"><app-icon name="news" [size]="20" /></span>
        <span class="card__body">
          <small>اخبار</small>
          <strong>{{ counts()?.news ?? 0 }}</strong>
        </span>
        <span class="card__go"><app-icon name="arrow-left" [size]="16" /></span>
      </a>
      <a class="card" routerLink="/admin/forms">
        <span class="card__icon card__icon--gold"><app-icon name="mail" [size]="20" /></span>
        <span class="card__body">
          <small>فرم‌های دریافتی</small>
          <strong>{{ counts()?.forms ?? 0 }}</strong>
        </span>
        <span class="card__go"><app-icon name="arrow-left" [size]="16" /></span>
      </a>
      <a class="card" routerLink="/admin/users">
        <span class="card__icon card__icon--rose"><app-icon name="users" [size]="20" /></span>
        <span class="card__body">
          <small>کاربران پنل</small>
          <strong>{{ counts()?.users ?? 0 }}</strong>
        </span>
        <span class="card__go"><app-icon name="arrow-left" [size]="16" /></span>
      </a>
    </div>

    <div class="panels">
      <section class="panel panel--report">
        <span class="panel__halo" aria-hidden="true"></span>
        <header class="panel__head">
          <span class="panel__icon"><app-icon name="file" [size]="20" /></span>
          <div>
            <h2>گزارش PDF</h2>
            <p>خلاصه وضعیت سایت و محتوا در یک فایل.</p>
          </div>
        </header>

        <ul class="panel__list">
          <li><app-icon name="check" [size]="15" /> محصولات، اخبار و فرم‌ها</li>
          <li><app-icon name="check" [size]="15" /> کاربران، لاگ‌ها و فعالیت‌ها</li>
          <li><app-icon name="check" [size]="15" /> آماده برای ارسال به مدیران</li>
        </ul>

        @if (auth.can('content.write')) {
          <button class="panel__button" type="button" (click)="downloadPdf()" [disabled]="busy()">
            <app-icon name="download" [size]="17" />
            دانلود گزارش PDF
          </button>
        }
      </section>

      <section class="panel panel--security">
        <header class="panel__head">
          <span class="panel__icon panel__icon--gold"><app-icon name="lock" [size]="20" /></span>
          <div>
            <h2>ورود دومرحله‌ای</h2>
            <p>یک لایه امنیتی بیشتر برای حساب مدیر.</p>
          </div>
        </header>

        @if (!setup()) {
          <div class="steps">
            <span class="steps__item"><b>۱</b> کلید امنیتی بسازید</span>
            <span class="steps__item"><b>۲</b> آن را در برنامه ثبت کنید</span>
            <span class="steps__item"><b>۳</b> با کد ۶ رقمی فعال کنید</span>
          </div>

          <div class="row">
            <label class="code">
              <span>گذرواژه کنونی</span>
              <input
                type="password"
                [(ngModel)]="reauthPassword"
                autocomplete="current-password"
                placeholder="برای تأیید هویت"
              />
            </label>
            <button class="panel__button" type="button" (click)="startSetup()">
              <app-icon name="shield" [size]="17" />
              ساخت کلید دومرحله‌ای
            </button>
            <button class="panel__ghost" type="button" (click)="disable()">خاموش کردن</button>
          </div>
        } @else {
          <div class="secret">
            <span class="secret__label">کلید محرمانه</span>
            <code>{{ setup()!.secret }}</code>
            <button class="secret__copy" type="button" (click)="copySecret()">
              {{ copied() ? 'کپی شد' : 'کپی' }}
            </button>
          </div>
          @if (qr()) {
            <div class="qr">
              <img [src]="qr()" alt="کد QR ثبت ورود دومرحله‌ای" width="200" height="200" />
              <p>کد QR را با دوربین برنامه Authenticator اسکن کنید.</p>
            </div>
          }
          <p class="secret__hint">
            این کد را با دوربین برنامه Authenticator اسکن کنید یا کلید را دستی وارد کنید.
          </p>
          <code class="secret__uri">{{ setup()!.otpAuthUri }}</code>

          <div class="row row--end">
            <label class="code">
              <span>کد ۶ رقمی برنامه</span>
              <input [(ngModel)]="code" inputmode="numeric" maxlength="6" placeholder="۱۲۳۴۵۶" />
            </label>
            <button class="panel__button" type="button" (click)="enable()">فعال‌سازی</button>
          </div>
        }

        @if (twoFactorMessage()) {
          <p class="panel__note" role="status">{{ twoFactorMessage() }}</p>
        }
      </section>
    </div>
  `,
  styles: `
    .live {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.7rem;
      border-radius: 999px;
      background: #eef6ec;
      border: 1px solid #cfe4c9;
      color: #2c6b36;
      font-size: var(--ry-step--1);
      font-weight: 600;
    }

    .live__dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #3f9a4d;
      box-shadow: 0 0 0 3px rgba(63, 154, 77, 0.18);
    }

    .overview {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.7rem;
      margin-bottom: 1rem;
    }

    .overview__item {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.65rem 0.85rem;
      border: 1px solid var(--ry-line);
      border-radius: 13px;
      background: #fffdf7;
    }

    .overview__icon {
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border-radius: 10px;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    .overview__item small {
      display: block;
      color: var(--ry-muted);
      font-size: var(--ry-step--2);
    }

    .overview__item strong {
      font-size: var(--ry-step--1);
      color: var(--ry-forest);
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.8rem;
    }

    .card {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.9rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      background: #fffdf7;
      color: inherit;
      box-shadow: 0 16px 30px -30px rgba(15, 53, 32, 0.55);
      transition:
        transform 0.2s var(--ry-ease),
        border-color 0.2s var(--ry-ease),
        box-shadow 0.2s var(--ry-ease);
    }

    .card:hover {
      transform: translateY(-3px);
      border-color: var(--ry-gold);
      box-shadow: var(--ry-shadow);
    }

    .card__icon {
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    .card__icon--blue {
      background: #e8f0fb;
      color: #2b5da8;
    }

    .card__icon--gold {
      background: #fbf1d8;
      color: #9a6b12;
    }

    .card__icon--rose {
      background: #fbe9ea;
      color: #a33b45;
    }

    .card__body {
      display: grid;
      gap: 0.1rem;
      min-width: 0;
    }

    .card__body small {
      color: var(--ry-muted);
      font-size: var(--ry-step--2);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card__body strong {
      font-family: var(--ry-font-display);
      font-size: 1.5rem;
      line-height: 1.2;
      color: var(--ry-forest);
    }

    .card__go {
      margin-inline-start: auto;
      color: var(--ry-green);
      opacity: 0.55;
    }

    .panels {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-top: 1.2rem;
    }

    .panel {
      position: relative;
      padding: 1.2rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      background: #fffdf7;
      overflow: hidden;
      box-shadow: 0 24px 40px -40px rgba(15, 53, 32, 0.6);
    }

    .panel--report {
      background:
        radial-gradient(80% 90% at 100% 0%, rgba(216, 162, 39, 0.14), transparent 60%),
        #fffdf7;
    }

    .panel--security {
      background:
        radial-gradient(80% 90% at 0% 0%, rgba(123, 168, 63, 0.14), transparent 60%),
        #fffdf7;
    }

    .panel__halo {
      position: absolute;
      inset-inline-start: -70px;
      bottom: -90px;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      border: 1px solid rgba(216, 162, 39, 0.25);
      box-shadow:
        0 0 0 24px rgba(216, 162, 39, 0.06),
        0 0 0 52px rgba(216, 162, 39, 0.04);
      pointer-events: none;
    }

    .panel__head {
      display: flex;
      align-items: center;
      gap: 0.7rem;
    }

    .panel__icon {
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: var(--ry-forest);
      color: var(--ry-gold);
      flex: none;
    }

    .panel__icon--gold {
      background: #fbf1d8;
      color: #9a6b12;
    }

    .panel__head h2 {
      font-size: 1.02rem;
      margin: 0;
    }

    .panel__head p {
      margin: 0.15rem 0 0;
      color: var(--ry-muted);
      font-size: var(--ry-step--2);
    }

    .panel__list {
      display: grid;
      gap: 0.4rem;
      margin: 0.9rem 0;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .panel__list li {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .panel__list app-icon {
      color: var(--ry-green);
    }

    .panel__button {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.65rem 1rem;
      border: 0;
      border-radius: 999px;
      background: var(--ry-green);
      color: var(--ry-on-green);
      font: inherit;
      font-size: var(--ry-step--1);
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s var(--ry-ease);
    }

    .panel__button:hover {
      background: var(--ry-forest);
    }

    .panel__button:disabled {
      opacity: 0.7;
      cursor: progress;
    }

    .panel__ghost {
      padding: 0.6rem 0.9rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: 999px;
      background: transparent;
      color: var(--ry-muted);
      font: inherit;
      font-size: var(--ry-step--2);
      cursor: pointer;
    }

    .steps {
      display: grid;
      gap: 0.35rem;
      margin: 0.9rem 0;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .steps__item {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }

    .steps__item b {
      width: 20px;
      height: 20px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-mint);
      color: var(--ry-green);
      font-size: 0.68rem;
    }

    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 0.6rem;
    }

    .row--end {
      margin-top: 0.7rem;
    }

    .secret {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.9rem;
      padding: 0.6rem 0.75rem;
      border: 1px dashed var(--ry-line-strong);
      border-radius: 12px;
      background: var(--ry-paper);
    }

    .secret__label {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      white-space: nowrap;
    }

    .secret code {
      direction: ltr;
      font-size: 0.8rem;
      letter-spacing: 0.05em;
      word-break: break-all;
      color: var(--ry-forest);
    }

    .secret__copy {
      margin-inline-start: auto;
      border: 0;
      background: var(--ry-mint);
      color: var(--ry-green);
      border-radius: 8px;
      padding: 0.25rem 0.5rem;
      font: inherit;
      font-size: var(--ry-step--2);
      cursor: pointer;
    }

    .qr {
      display: grid;
      justify-items: center;
      gap: 0.4rem;
      margin-top: 0.8rem;
      padding: 0.75rem;
      border-radius: 14px;
      background: #fff;
      border: 1px solid var(--ry-line);
    }

    .qr img {
      width: 190px;
      height: 190px;
      image-rendering: pixelated;
    }

    .qr p {
      margin: 0;
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      text-align: center;
    }

    .secret__hint {
      margin-top: 0.5rem;
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      line-height: 1.8;
    }

    .secret__uri {
      display: block;
      margin-top: 0.25rem;
      direction: ltr;
      font-size: 0.68rem;
      color: var(--ry-muted);
      word-break: break-all;
    }

    .code {
      display: grid;
      gap: 0.25rem;
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
    }

    .code input {
      width: 130px;
      padding: 0.5rem 0.6rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: 9px;
      font: inherit;
      font-size: var(--ry-step-0);
      letter-spacing: 0.2em;
      text-align: center;
      direction: ltr;
    }

    .panel__note {
      margin-top: 0.7rem;
      font-size: var(--ry-step--1);
      color: var(--ry-green);
    }

    @media (max-width: 1000px) {
      .cards {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .panels {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 700px) {
      .overview {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class AdminDashboard {
  readonly auth = inject(AuthStore);
  private readonly api = inject(ApiClient);

  readonly counts = signal<{ products: number; news: number; forms: number; users: number } | null>(null);
  readonly setup = signal<{ secret: string; otpAuthUri: string } | null>(null);
  readonly twoFactorMessage = signal('');
  readonly copied = signal(false);
  readonly qr = signal('');
  readonly busy = signal(false);
  code = '';
  reauthPassword = '';

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    const empty = of([]);
    forkJoin({
      products: this.auth.can('products.write') ? this.api.products() : empty,
      news: this.auth.can('news.write') ? this.api.news() : empty,
      forms: this.auth.can('forms.read') ? this.api.forms() : empty,
      users: this.auth.can('users.write') ? this.api.users() : empty,
    }).subscribe({
      next: (result) =>
        this.counts.set({
          products: result.products.length,
          news: result.news.length,
          forms: result.forms.length,
          users: result.users.length,
        }),
      error: () => this.counts.set({ products: 0, news: 0, forms: 0, users: 0 }),
    });
  }

  downloadPdf(): void {
    this.busy.set(true);
    this.api.summaryPdf().subscribe({
      next: (blob) => {
        this.busy.set(false);
        if (typeof window === 'undefined') {
          return;
        }
        const url = window.URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = 'razavi-summary.pdf';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => this.busy.set(false),
    });
  }

  startSetup(): void {
    this.api.twoFactorSetup(this.reauthPassword).subscribe({
      next: (setup) => {
        this.setup.set(setup);
        this.twoFactorMessage.set('');
        this.qr.set('');
        this.reauthPassword = '';
        QRCode.toDataURL(setup.otpAuthUri, { width: 380, margin: 1, errorCorrectionLevel: 'M' })
          .then((url) => this.qr.set(url))
          .catch(() => this.qr.set(''));
      },
      error: (error: unknown) => {
        const body = (error as { error?: { message?: string } }).error;
        this.twoFactorMessage.set(body?.message ?? 'ساخت کلید دومرحله‌ای ممکن نشد.');
      },
    });
  }

  async copySecret(): Promise<void> {
    const secret = this.setup()?.secret;
    if (!secret) {
      return;
    }
    let done = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(secret);
        done = true;
      }
    } catch {
      done = false;
    }
    if (!done) {
      // The site may run on plain http + a port, where the Clipboard API is blocked.
      const area = document.createElement('textarea');
      area.value = secret;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, secret.length);
      try {
        done = document.execCommand('copy');
      } catch {
        done = false;
      }
      document.body.removeChild(area);
    }
    this.copied.set(done);
    this.twoFactorMessage.set(done ? 'کلید محرمانه در کلیپ‌بورد کپی شد.' : 'کپی خودکار ممکن نشد؛ کلید را دستی انتخاب و کپی کنید.');
    if (done) {
      setTimeout(() => this.copied.set(false), 2500);
    }
  }

  enable(): void {
    this.api.twoFactorEnable(this.code).subscribe({
      next: () => {
        this.twoFactorMessage.set('ورود دومرحله‌ای فعال شد. از این پس کد برنامه را هم وارد کنید.');
        this.setup.set(null);
        this.code = '';
      },
      error: () => this.twoFactorMessage.set('کد درست نیست. ساعت دستگاه را بررسی کنید و دوباره تلاش کنید.'),
    });
  }

  disable(): void {
    this.api.twoFactorDisable(this.reauthPassword).subscribe({
      next: () => {
        this.reauthPassword = '';
        this.setup.set(null);
        this.twoFactorMessage.set('ورود دومرحله‌ای خاموش شد.');
      },
      error: (error: unknown) => {
        const body = (error as { error?: { message?: string } }).error;
        this.twoFactorMessage.set(body?.message ?? 'خاموش کردن ورود دومرحله‌ای ممکن نشد.');
      },
    });
  }
}
