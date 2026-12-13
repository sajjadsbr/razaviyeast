import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiClient, CaptchaChallenge } from '../../core/api/api-client';
import { AuthStore } from '../../core/auth/auth.store';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule],
  template: `
    <section class="admin-login">
      <form class="admin-login__card" [formGroup]="form" (ngSubmit)="submit()">
        <div class="admin-login__brand">
          <img src="media/logo.png" alt="شرکت خمیرمایه رضوی" />
          <div>
            <strong>پنل مدیریت خمیرمایه رضوی</strong>
            <span class="admin-note">ورود مخصوص مدیران و کارشناسان</span>
          </div>
        </div>

        <label class="admin-field">
          <span>نام کاربری</span>
          <input formControlName="userName" autocomplete="username" required />
        </label>

        <label class="admin-field">
          <span>گذرواژه</span>
          <input formControlName="password" type="password" autocomplete="current-password" required />
        </label>

        <label class="admin-field">
          <span>کد دومرحله‌ای (اگر فعال است)</span>
          <input formControlName="totpCode" inputmode="numeric" autocomplete="one-time-code" />
        </label>

        <div class="admin-field">
          <span>تصویر امنیتی</span>
          <div class="admin-captcha">
            <span class="admin-captcha__box">{{ captcha()?.question ?? '…' }} = ?</span>
            <button type="button" class="admin-btn" (click)="loadCaptcha()">تصویر تازه</button>
          </div>
          <input formControlName="captchaAnswer" inputmode="numeric" required />
        </div>

        @if (error()) {
          <p class="admin-error" role="alert">{{ error() }}</p>
        }

        <button class="admin-btn admin-btn--solid" type="submit" [disabled]="busy()">
          {{ busy() ? 'در حال بررسی…' : 'ورود به پنل' }}
        </button>

        <p class="admin-note">
          این مسیر به سرور متصل است. هر ورود و هر تغییر محتوا در گزارش رویدادها ثبت می‌شود.
        </p>
      </form>
    </section>
  `,
})
export class AdminLoginPage {
  private readonly api = inject(ApiClient);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly captcha = signal<CaptchaChallenge | null>(null);
  readonly error = signal('');
  readonly busy = signal(false);

  readonly form = this.fb.nonNullable.group({
    userName: ['', Validators.required],
    password: ['', Validators.required],
    totpCode: [''],
    captchaAnswer: ['', Validators.required],
  });

  constructor() {
    afterNextRender(() => this.loadCaptcha());
  }

  loadCaptcha(): void {
    this.error.set('');
    this.api.captcha().subscribe({
      next: (challenge) => this.captcha.set(challenge),
      error: () => this.error.set('دریافت تصویر امنیتی ممکن نشد. اتصال سرور را بررسی کنید.'),
    });
  }

  submit(): void {
    if (this.form.invalid || !this.captcha()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');

    this.api
      .login({
        userName: value.userName,
        password: value.password,
        totpCode: value.totpCode || null,
        captchaId: this.captcha()!.id,
        captchaAnswer: value.captchaAnswer,
      })
      .subscribe({
        next: (result) => {
          this.busy.set(false);
          this.auth.save(result);
          void this.router.navigateByUrl('/admin/dashboard');
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.error.set(messageOf(error));
          this.form.controls.captchaAnswer.reset();
          this.loadCaptcha();
        },
      });
  }
}

function messageOf(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: string } | null;
    if (body?.message) {
      return body.message;
    }
    if (error.status === 429) {
      return 'تلاش‌های ورود بیش از حد مجاز است. یک دقیقه بعد دوباره تلاش کنید.';
    }
    if (error.status === 0) {
      return 'ارتباط با سرور برقرار نشد.';
    }
  }
  return 'ورود ناموفق بود.';
}
