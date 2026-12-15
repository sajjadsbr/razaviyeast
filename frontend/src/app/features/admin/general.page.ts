import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, SiteSettings } from '../../core/api/api-client';
import { SiteSettingsService } from '../../core/content/site-settings.service';

/** General settings: look, language, session, public account switches and password policy. */
@Component({
  selector: 'app-admin-general',
  imports: [FormsModule],
  template: `
    <header class="admin-head">
      <div>
        <h1>عمومی</h1>
        <p class="admin-muted">تنظیمات کلی ظاهر، زبان، نشست کاربران، بخش‌های سایت و سیاست گذرواژه.</p>
      </div>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    @if (settings(); as s) {
      <section class="admin-card">
        <h2 class="admin-section-title">ظاهر سایت</h2>
        <div class="admin-form">
          <label class="admin-field">
            <span>تم سامانه</span>
            <select [(ngModel)]="s.theme" name="theme">
              <option value="light">روشن (کرم و سبز)</option>
              <option value="green">سبز ملایم</option>
              <option value="dark">تیره</option>
            </select>
          </label>
          <label class="admin-field">
            <span>نوع فونت</span>
            <select [(ngModel)]="s.fontFamily" name="fontFamily">
              <option value="vazirmatn">وزیرمتن (پیش‌فرض)</option>
              <option value="estedad">استعداد</option>
              <option value="system">فونت سیستم</option>
            </select>
          </label>
          <label class="admin-field">
            <span>اندازه فونت: {{ s.baseFontSize }}٪</span>
            <input type="range" min="85" max="130" step="5" [(ngModel)]="s.baseFontSize" name="baseFontSize" />
          </label>
          <label class="admin-field">
            <span>زبان پیش‌فرض سایت</span>
            <select [(ngModel)]="s.defaultLocale" name="defaultLocale">
              <option value="fa">فارسی</option>
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="ru">Русский</option>
            </select>
          </label>
        </div>
      </section>

      <section class="admin-card" style="margin-top: 1rem">
        <h2 class="admin-section-title">بخش‌های سایت</h2>
        <p class="admin-muted">با خاموش کردن هر گزینه، آن بخش از سایت عمومی پنهان می‌شود.</p>
        <div class="admin-form">
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showUtilityBar" name="showUtilityBar" />
            نمایش نوار بالای سایت (تلفن، ایمیل، بورس)
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showAdminLogin" name="showAdminLogin" />
            نمایش دکمه قفل ورود مدیران در هدر
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showProducts" name="showProducts" />
            نمایش بخش «محصولات ما» در صفحه اصلی
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showAwards" name="showAwards" />
            نمایش بخش افتخارات در صفحه اصلی
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showManagers" name="showManagers" />
            نمایش بخش معرفی مدیران در صفحه اصلی
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showNews" name="showNews" />
            نمایش بخش آخرین اخبار در صفحه اصلی
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.showNewsletter" name="showNewsletter" />
            نمایش بخش عضویت در خبرنامه
          </label>
        </div>
      </section>

      <section class="admin-card" style="margin-top: 1rem">
        <h2 class="admin-section-title">کاربران و نشست</h2>
        <div class="admin-form">
          <label class="admin-field">
            <span>مدت اعتبار نشست پنل (دقیقه)</span>
            <input type="number" min="15" max="1440" [(ngModel)]="s.sessionMinutes" name="sessionMinutes" dir="ltr" />
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.registrationEnabled" name="registrationEnabled" />
            ثبت‌نام کاربران در سایت فعال باشد
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.passwordResetEnabled" name="passwordResetEnabled" />
            بازیابی گذرواژه (فراموشی رمز) فعال باشد
          </label>
        </div>
      </section>

      <section class="admin-card" style="margin-top: 1rem">
        <h2 class="admin-section-title">سیاست گذرواژه کاربران</h2>
        <p class="admin-muted">
          این قوانین هم برای کاربران پنل و هم برای ثبت‌نام و بازیابی گذرواژه در سایت اعمال می‌شود.
        </p>
        <div class="admin-form">
          <label class="admin-field">
            <span>حداقل طول گذرواژه</span>
            <input type="number" min="6" max="128" [(ngModel)]="s.passwordMinLength" name="passwordMinLength" dir="ltr" />
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.passwordRequireUpper" name="passwordRequireUpper" />
            حداقل یک حرف بزرگ لاتین
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.passwordRequireLower" name="passwordRequireLower" />
            حداقل یک حرف کوچک لاتین
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.passwordRequireDigit" name="passwordRequireDigit" />
            حداقل یک رقم
          </label>
          <label class="admin-check">
            <input type="checkbox" [(ngModel)]="s.passwordRequireSymbol" name="passwordRequireSymbol" />
            حداقل یک نماد مانند ! یا @
          </label>
        </div>
      </section>

      <div style="margin-top: 1rem; display: flex; gap: 0.5rem">
        <button class="admin-btn admin-btn--solid" type="button" (click)="save()" [disabled]="saving()">
          {{ saving() ? 'در حال ذخیره…' : 'ذخیره تنظیمات عمومی' }}
        </button>
        <button class="admin-btn" type="button" (click)="load()">بازخوانی</button>
      </div>
    }
  `,
})
export class AdminGeneralPage {
  private readonly api = inject(ApiClient);
  private readonly live = inject(SiteSettingsService);

  readonly settings = signal<SiteSettings | null>(null);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.error.set('');
    this.api.siteSettings().subscribe({
      next: (row) => this.settings.set(row),
      error: () => this.error.set('دریافت تنظیمات عمومی ممکن نشد.'),
    });
  }

  save(): void {
    const row = this.settings();
    if (!row) {
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.api.saveSiteSettings(row).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.settings.set(saved);
        this.message.set('تنظیمات عمومی ذخیره شد.');
        this.live.reload();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'ذخیره تنظیمات ممکن نشد.');
      },
    });
  }
}
