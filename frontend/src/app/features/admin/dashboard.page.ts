import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiClient } from '../../core/api/api-client';
import { AuthStore } from '../../core/auth/auth.store';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule, RouterLink],
  template: `
    <header class="admin-head">
      <h1>داشبورد</h1>
      <span class="admin-note">خوش آمدید {{ auth.displayName() }}</span>
    </header>

    <div class="admin-grid">
      <div class="admin-stat">
        <span class="admin-note">محصولات</span>
        <strong>{{ counts().products }}</strong>
        <a routerLink="/admin/products">مدیریت محصولات</a>
      </div>
      <div class="admin-stat">
        <span class="admin-note">اخبار</span>
        <strong>{{ counts().news }}</strong>
        <a routerLink="/admin/news">مدیریت اخبار</a>
      </div>
      <div class="admin-stat">
        <span class="admin-note">فرم‌های دریافتی</span>
        <strong>{{ counts().forms }}</strong>
        <a routerLink="/admin/forms">مشاهده صندوق پیام</a>
      </div>
    </div>

    <section class="admin-card" style="margin-top: 1.2rem">
      <h2 style="font-size: 1.05rem; margin-top: 0">گزارش PDF</h2>
      <p class="admin-note">خلاصه وضعیت محصولات، اخبار، کاربران، فرم‌ها، محتوا و لاگ‌ها.</p>
      <button class="admin-btn admin-btn--solid" type="button" (click)="downloadPdf()">
        دانلود گزارش PDF
      </button>
    </section>

    <section class="admin-card" style="margin-top: 1.2rem">
      <h2 style="font-size: 1.05rem; margin-top: 0">ورود دومرحله‌ای (2FA)</h2>
      <p class="admin-note">
        کد را با برنامه‌ای مثل Google Authenticator یا Microsoft Authenticator بسازید.
      </p>

      @if (!setup()) {
        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap">
          <button class="admin-btn admin-btn--solid" type="button" (click)="startSetup()">
            ساخت کلید دومرحله‌ای
          </button>
          <button class="admin-btn" type="button" (click)="disable()">خاموش کردن 2FA</button>
        </div>
      } @else {
        <p class="admin-note">کلید را در برنامه ثبت کنید یا نشانی زیر را باز کنید:</p>
        <p style="direction: ltr; word-break: break-all; font-size: 0.85rem">{{ setup()!.secret }}</p>
        <p style="direction: ltr; word-break: break-all; font-size: 0.78rem">{{ setup()!.otpAuthUri }}</p>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: end">
          <label class="admin-field">
            <span>کد ۶ رقمی برنامه</span>
            <input [(ngModel)]="code" inputmode="numeric" maxlength="6" />
          </label>
          <button class="admin-btn admin-btn--solid" type="button" (click)="enable()">فعال‌سازی</button>
        </div>
      }

      @if (twoFactorMessage()) {
        <p class="admin-ok">{{ twoFactorMessage() }}</p>
      }
    </section>
  `,
})
export class AdminDashboard {
  readonly auth = inject(AuthStore);
  private readonly api = inject(ApiClient);

  readonly counts = signal({ products: 0, news: 0, forms: 0 });
  readonly setup = signal<{ secret: string; otpAuthUri: string } | null>(null);
  readonly twoFactorMessage = signal('');
  code = '';

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    forkJoin({
      products: this.api.products(),
      news: this.api.news(),
      forms: this.api.forms(),
    }).subscribe({
      next: (result) =>
        this.counts.set({
          products: result.products.length,
          news: result.news.length,
          forms: result.forms.length,
        }),
      error: () => this.counts.set({ products: 0, news: 0, forms: 0 }),
    });
  }

  downloadPdf(): void {
    this.api.summaryPdf().subscribe({
      next: (blob) => {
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
    });
  }

  startSetup(): void {
    this.api.twoFactorSetup().subscribe({
      next: (setup) => {
        this.setup.set(setup);
        this.twoFactorMessage.set('');
      },
    });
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
    this.api.twoFactorDisable().subscribe({
      next: () => this.twoFactorMessage.set('ورود دومرحله‌ای خاموش شد.'),
    });
  }
}
