import { Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiClient, CaptchaChallenge } from '../../core/api/api-client';
import { AuthStore } from '../../core/auth/auth.store';
import { CaptchaField } from '../../shared/captcha-field';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, RouterLink, CaptchaField, Icon],
  template: `
    <section class="login" dir="rtl">
      <div class="login__side">
        <a class="login__brand" routerLink="/fa">
          <img src="media/logo.png" alt="شرکت خمیرمایه رضوی" />
          <span>خمیرمایه رضوی</span>
        </a>
        <div class="login__pitch">
          <h1>پنل مدیریت سایت</h1>
          <p>محصولات، اخبار، منوها، نمایندگی‌ها و محتوای صفحه‌ها را از یک‌جا مدیریت کنید.</p>
          <ul>
            <li><app-icon name="shield" [size]="16" /> ورود امن با تصویر امنیتی و کد دومرحله‌ای</li>
            <li><app-icon name="chart" [size]="16" /> گزارش رویدادها و خطاها</li>
            <li><app-icon name="grid" [size]="16" /> مدیریت کامل منوی سایت</li>
          </ul>
        </div>
        <a class="login__back" routerLink="/fa">
          <app-icon name="arrow-right" [size]="15" />
          بازگشت به سایت
        </a>
      </div>

      <div class="login__main">
        <form class="card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <header class="card__head">
            <span class="card__icon"><app-icon name="lock" [size]="20" /></span>
            <div>
              <h2>ورود به پنل</h2>
              <p>نام کاربری و گذرواژه خود را وارد کنید.</p>
            </div>
          </header>

          <label class="field">
            <span class="field__label">نام کاربری</span>
            <span class="field__control">
              <app-icon name="user" [size]="17" />
              <input
                #userName
                formControlName="userName"
                autocomplete="username"
                autocapitalize="none"
                spellcheck="false"
                placeholder="admin"
                required
              />
            </span>
          </label>

          <label class="field">
            <span class="field__label">گذرواژه</span>
            <span class="field__control">
              <app-icon name="lock" [size]="17" />
              <input
                formControlName="password"
                [type]="showPassword() ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                class="field__eye"
                (click)="showPassword.set(!showPassword())"
                [attr.aria-label]="showPassword() ? 'پنهان کردن گذرواژه' : 'نمایش گذرواژه'"
              >
                {{ showPassword() ? 'پنهان' : 'نمایش' }}
              </button>
            </span>
          </label>

          <label class="field">
            <span class="field__label">
              کد دومرحله‌ای
              <small>(اگر فعال است)</small>
            </span>
            <span class="field__control">
              <app-icon name="shield" [size]="17" />
              <input
                formControlName="totpCode"
                inputmode="numeric"
                autocomplete="one-time-code"
                placeholder="123456"
              />
            </span>
          </label>

          <div class="field">
            <span class="field__label">تصویر امنیتی</span>
            <app-captcha-field
              [challenge]="captcha()"
              [hint]="captchaHint()"
              (reload)="loadCaptcha()"
            />
            <span class="field__control">
              <app-icon name="check" [size]="17" />
              <input
                formControlName="captchaAnswer"
                inputmode="text"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                placeholder="پنج کاراکتر تصویر"
                maxlength="10"
                required
              />
            </span>
          </div>

          @if (error()) {
            <p class="alert" role="alert">
              <app-icon name="info" [size]="17" />
              {{ error() }}
            </p>
          }

          <button class="submit" type="submit" [disabled]="busy()">
            @if (busy()) {
              <span class="submit__spinner" aria-hidden="true"></span>
              در حال بررسی…
            } @else {
              ورود به پنل
              <app-icon name="arrow-left" [size]="17" />
            }
          </button>

          <p class="login__alt">
            حساب کاربری ندارید؟ <a routerLink="/fa/register">ثبت‌نام</a>
            <span>·</span>
            <a routerLink="/fa/forgot-password">گذرواژه را فراموش کرده‌اید؟</a>
          </p>
        </form>
      </div>
    </section>
  `,
  styles: `
    .login {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      background: var(--ry-paper);
    }

    .login__side {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      padding: clamp(1.5rem, 4vw, 3rem);
      color: var(--ry-on-green);
      background:
        radial-gradient(90% 70% at 100% 0%, rgba(123, 168, 63, 0.25), transparent 60%),
        radial-gradient(80% 60% at 0% 100%, rgba(216, 162, 39, 0.16), transparent 60%),
        var(--ry-forest);
      position: relative;
      overflow: hidden;
    }

    .login__side::after {
      content: '';
      position: absolute;
      inset-inline-end: -120px;
      bottom: -140px;
      width: 380px;
      height: 380px;
      border-radius: 50%;
      border: 1px solid rgba(246, 243, 232, 0.12);
      box-shadow:
        0 0 0 40px rgba(246, 243, 232, 0.03),
        0 0 0 90px rgba(246, 243, 232, 0.02);
    }

    .login__brand {
      display: inline-flex;
      align-items: center;
      gap: 0.7rem;
      font-family: var(--ry-font-display);
      font-size: 1.1rem;
      font-weight: 700;
    }

    .login__brand img {
      height: 48px;
      width: auto;
      border-radius: 9px;
      background: rgba(246, 243, 232, 0.95);
      padding: 0.25rem 0.4rem;
    }

    .login__pitch {
      margin-top: auto;
      margin-bottom: auto;
      max-width: 38ch;
    }

    .login__pitch h1 {
      color: var(--ry-on-green);
      font-size: clamp(1.8rem, 3.4vw, 2.6rem);
    }

    .login__pitch p {
      margin-top: 0.7rem;
      color: rgba(246, 243, 232, 0.75);
      line-height: 1.95;
      font-size: var(--ry-step--1);
    }

    .login__pitch ul {
      display: grid;
      gap: 0.7rem;
      margin-top: 1.5rem;
    }

    .login__pitch li {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: var(--ry-step--1);
      color: rgba(246, 243, 232, 0.85);
    }

    .login__pitch app-icon {
      color: var(--ry-gold-soft);
    }

    .login__back {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: var(--ry-step--1);
      color: rgba(246, 243, 232, 0.65);
      margin-top: auto;
      width: fit-content;
    }

    .login__back:hover {
      color: var(--ry-on-green);
    }

    .login__main {
      display: grid;
      place-items: center;
      padding: clamp(1.25rem, 4vw, 3rem);
    }

    .card {
      width: min(100%, 440px);
      background: #fffdf7;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      padding: clamp(1.3rem, 3vw, 2rem);
      box-shadow: var(--ry-shadow-lift);
      display: grid;
      gap: 0.95rem;
    }

    .card__head {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-bottom: 0.9rem;
      border-bottom: 1px solid var(--ry-line);
      margin-bottom: 0.2rem;
    }

    .card__icon {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    .card__head h2 {
      font-size: var(--ry-step-2);
    }

    .card__head p {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      margin-top: 0.1rem;
    }

    .field {
      display: grid;
      gap: 0.35rem;
    }

    .field__label {
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-ink-soft);
    }

    .field__label small {
      font-weight: 400;
      color: var(--ry-muted);
    }

    .field__control {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 0.8rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: var(--ry-radius-sm);
      background: var(--ry-paper);
      color: var(--ry-muted);
      transition: border-color 0.2s var(--ry-ease);
    }

    .field__control:focus-within {
      border-color: var(--ry-green);
      box-shadow: 0 0 0 3px rgba(28, 107, 58, 0.1);
    }

    .field__control input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      font: inherit;
      font-size: var(--ry-step-0);
      color: var(--ry-ink);
      padding: 0.15rem 0;
    }

    .field__control input:focus-visible {
      outline: none;
    }

    .field__eye {
      border: 0;
      background: none;
      color: var(--ry-green);
      font: inherit;
      font-size: var(--ry-step--2);
      cursor: pointer;
      padding: 0.1rem;
      flex: none;
    }

    .alert {
      display: flex;
      align-items: flex-start;
      gap: 0.45rem;
      padding: 0.65rem 0.8rem;
      border-radius: var(--ry-radius-sm);
      background: #fdeeec;
      border: 1px solid #f3c9c3;
      color: #8a2b1e;
      font-size: var(--ry-step--1);
      line-height: 1.8;
    }

    .alert app-icon {
      flex: none;
      margin-top: 0.15rem;
    }

    .login__alt {
      margin-top: 0.8rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
      align-items: center;
    }

    .login__alt a {
      color: var(--ry-green);
      font-weight: 600;
    }

    .submit {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.78rem 1.2rem;
      border: 0;
      border-radius: 999px;
      background: var(--ry-green);
      color: var(--ry-on-green);
      font: inherit;
      font-size: var(--ry-step-0);
      font-weight: 600;
      cursor: pointer;
      transition:
        background 0.2s var(--ry-ease),
        opacity 0.2s var(--ry-ease);
    }

    .submit:hover:not(:disabled) {
      background: var(--ry-forest);
    }

    .submit:disabled {
      opacity: 0.75;
      cursor: progress;
    }

    .submit__spinner {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid rgba(246, 243, 232, 0.4);
      border-top-color: #fff;
      animation: spin 0.7s linear infinite;
    }

    .note {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      line-height: 1.9;
      text-align: center;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (max-width: 900px) {
      .login {
        grid-template-columns: 1fr;
      }

      .login__side {
        padding: 1.25rem;
        gap: 1rem;
      }

      .login__pitch h1 {
        font-size: 1.5rem;
      }

      .login__pitch p,
      .login__pitch ul {
        display: none;
      }

      .login__brand img {
        height: 40px;
      }

      .login__main {
        padding: 1.1rem;
        align-content: start;
      }

      .card {
        border-radius: var(--ry-radius);
        box-shadow: var(--ry-shadow);
      }
    }
  `,
})
export class AdminLoginPage {
  private readonly api = inject(ApiClient);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly userName = viewChild<ElementRef<HTMLInputElement>>('userName');

  readonly captcha = signal<CaptchaChallenge | null>(null);
  readonly captchaHint = signal('پنج کاراکتر تصویر را وارد کنید. حروف بزرگ و کوچک یکسان است.');
  readonly error = signal('');
  readonly busy = signal(false);
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    userName: ['', Validators.required],
    password: ['', Validators.required],
    totpCode: [''],
    captchaAnswer: ['', Validators.required],
  });

  constructor() {
    afterNextRender(() => {
      this.userName()?.nativeElement.focus();
      this.loadCaptcha();
    });
  }

  loadCaptcha(): void {
    this.captcha.set(null);
    this.captchaHint.set('در حال دریافت تصویر امنیتی…');

    this.api.captcha().subscribe({
      next: (challenge) => {
        this.captcha.set(challenge);
        this.captchaHint.set('پنج کاراکتر تصویر را وارد کنید. حروف بزرگ و کوچک یکسان است.');
      },
      error: (error: unknown) => {
        this.captchaHint.set('');
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 0
            ? 'ارتباط با سرور برقرار نشد. مطمئن شوید سرویس API در حال اجراست و دوباره تلاش کنید.'
            : 'دریافت تصویر امنیتی ممکن نشد. دوباره تلاش کنید.',
        );
      },
    });
  }

  submit(): void {
    this.error.set('');

    if (!this.captcha()) {
      this.error.set('تصویر امنیتی هنوز آماده نیست. چند لحظه صبر کنید یا «تصویر تازه» را بزنید.');
      this.loadCaptcha();
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('نام کاربری، گذرواژه و پاسخ تصویر امنیتی را کامل کنید.');
      return;
    }

    const value = this.form.getRawValue();
    this.busy.set(true);

    this.api
      .login({
        userName: value.userName.trim(),
        password: value.password,
        totpCode: value.totpCode.trim() || null,
        captchaId: this.captcha()!.id,
        captchaAnswer: value.captchaAnswer.trim(),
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
    const body = error.error as { message?: string; code?: string } | null;

    if (body?.code === 'captcha') {
      return 'پاسخ تصویر امنیتی درست نیست. تصویر تازه را وارد کنید.';
    }
    if (body?.code === 'locked' || error.status === 429) {
      return 'تلاش‌های ورود بیش از حد مجاز است. یک دقیقه بعد دوباره تلاش کنید.';
    }
    if (body?.message) {
      return body.message;
    }
    if (error.status === 0) {
      return 'ارتباط با سرور برقرار نشد. اجرای سرویس API را بررسی کنید.';
    }
    if (error.status === 401) {
      return 'نام کاربری یا گذرواژه درست نیست.';
    }
    if (error.status >= 500) {
      return 'خطای سرور. چند لحظه بعد دوباره تلاش کنید.';
    }
  }

  return 'ورود ناموفق بود. اطلاعات را بررسی کنید.';
}
