import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiClient, CaptchaChallenge } from '../../core/api/api-client';
import { SiteSettingsService } from '../../core/content/site-settings.service';
import { href } from '../../core/content/href';
import { SCORE_LABELS, passwordScore, policyErrors, policyFrom } from '../../core/auth/password-policy';
import { CaptchaField } from '../../shared/captcha-field';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-register-page',
  imports: [FormsModule, RouterLink, CaptchaField, Icon],
  template: `
    <section class="acct shell">
      <div class="acct__card">
        <span class="acct__icon"><app-icon name="user" [size]="26" /></span>
        <h1 class="acct__title">ثبت‌نام در سایت</h1>
        <p class="acct__lede">با عضویت در سایت خمیرمایه رضوی از تازه‌ترین خبرها و مقالات باخبر شوید.</p>

        @if (!enabled()) {
          <div class="acct__disabled">
            <app-icon name="lock" [size]="22" />
            <p>ثبت‌نام کاربران در حال حاضر غیرفعال است. برای عضویت با ما تماس بگیرید.</p>
            <a class="btn btn--outline" [routerLink]="href('/contact')">ارتباط با ما</a>
          </div>
        } @else if (done()) {
          <div class="acct__success" role="status">
            <app-icon name="check" [size]="24" />
            <p>ثبت‌نام شما با موفقیت انجام شد. اکنون می‌توانید از طریق دکمه «ورود» وارد شوید.</p>
            <a class="btn btn--solid" [routerLink]="href('/login')">رفتن به صفحه ورود</a>
          </div>
        } @else {
          <form class="acct__form" (ngSubmit)="submit()" novalidate>
            <label class="acct__field">
              <span>نام کاربری (لاتین) *</span>
              <input
                name="userName"
                dir="ltr"
                autocomplete="username"
                [ngModel]="userName()"
                (ngModelChange)="userName.set($event)"
                required
              />
            </label>
            <label class="acct__field">
              <span>نام نمایشی *</span>
              <input name="displayName" [ngModel]="displayName()" (ngModelChange)="displayName.set($event)" required />
            </label>
            <label class="acct__field">
              <span>شماره تماس</span>
              <input name="phone" dir="ltr" [ngModel]="phone()" (ngModelChange)="phone.set($event)" />
            </label>
            <label class="acct__field">
              <span>گذرواژه *</span>
              <input
                name="password"
                type="password"
                dir="ltr"
                autocomplete="new-password"
                [ngModel]="password()"
                (ngModelChange)="password.set($event)"
                required
              />
            </label>
            @if (password()) {
              <div class="acct__meter" [attr.data-score]="score(password())">
                <span [style.width.%]="(score(password()) + 1) * 20"></span>
              </div>
              <p class="acct__hint">
                قدرت گذرواژه: <strong>{{ scoreLabel(password()) }}</strong>
                @if (problems(password()).length > 0) {
                  — {{ problems(password()).join('، ') }}
                }
              </p>
            }
            <label class="acct__field">
              <span>تکرار گذرواژه *</span>
              <input
                name="confirm"
                type="password"
                dir="ltr"
                autocomplete="new-password"
                [ngModel]="confirm()"
                (ngModelChange)="confirm.set($event)"
                required
              />
            </label>

            <div class="acct__captcha">
              <app-captcha-field [challenge]="captcha()" (reload)="loadCaptcha()" />
              <input
                name="captchaAnswer"
                dir="ltr"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                maxlength="10"
                placeholder="پنج کاراکتر تصویر"
                [ngModel]="captchaAnswer()"
                (ngModelChange)="captchaAnswer.set($event)"
                required
              />
            </div>

            @if (error()) {
              <p class="admin-error" role="alert">{{ error() }}</p>
            }

            <button class="btn btn--solid acct__submit" type="submit" [disabled]="busy()">
              {{ busy() ? 'در حال ثبت‌نام…' : 'ثبت‌نام' }}
            </button>
          </form>
          <p class="acct__alt">
            قبلاً ثبت‌نام کرده‌اید؟ <a [routerLink]="href('/login')">ورود به حساب</a>
            <span>·</span>
            <a [routerLink]="href('/forgot-password')">گذرواژه را فراموش کرده‌اید؟</a>
          </p>
        }
      </div>
    </section>
  `,
  styles: `
    .acct {
      display: grid;
      place-items: center;
      padding-block: clamp(2rem, 5vw, 4rem);
    }

    .acct__card {
      width: min(100%, 480px);
      padding: clamp(1.4rem, 3vw, 2.2rem);
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      box-shadow: var(--ry-shadow);
      display: grid;
      gap: 0.8rem;
    }

    .acct__icon {
      width: 52px;
      height: 52px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-mint);
      color: var(--ry-green);
    }

    .acct__title {
      font-size: var(--ry-step-3);
      color: var(--ry-forest);
    }

    .acct__lede {
      color: var(--ry-muted);
      font-size: var(--ry-step--1);
      line-height: 1.9;
    }

    .acct__form {
      display: grid;
      gap: 0.8rem;
      margin-top: 0.4rem;
    }

    .acct__field {
      display: grid;
      gap: 0.3rem;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .acct__field input,
    .acct__captcha input {
      padding: 0.65rem 0.8rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: var(--ry-radius-sm);
      background: #fffdf7;
      font: inherit;
      font-size: var(--ry-step-1);
      color: var(--ry-ink);
    }

    .acct__field input:focus-visible,
    .acct__captcha input:focus-visible {
      outline: 2px solid var(--ry-green);
      outline-offset: 1px;
    }

    .acct__captcha {
      display: grid;
      gap: 0.5rem;
    }

    .acct__meter {
      height: 8px;
      border-radius: 999px;
      background: var(--ry-cream-deep);
      overflow: hidden;
    }

    .acct__meter span {
      display: block;
      height: 100%;
      border-radius: 999px;
      background: #b3382a;
      transition: width 0.2s ease;
    }

    .acct__meter[data-score='1'] span {
      background: #d9822b;
    }

    .acct__meter[data-score='2'] span {
      background: #d8a227;
    }

    .acct__meter[data-score='3'] span {
      background: #6a9f3a;
    }

    .acct__meter[data-score='4'] span {
      background: #1c6b3a;
    }

    .acct__hint {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      line-height: 1.8;
    }

    .acct__submit {
      justify-self: start;
    }

    .acct__alt {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      align-items: center;
    }

    .acct__alt a {
      color: var(--ry-green);
      font-weight: 600;
    }

    .acct__success,
    .acct__disabled {
      display: grid;
      justify-items: start;
      gap: 0.7rem;
      padding: 1rem;
      border-radius: var(--ry-radius);
      background: var(--ry-cream);
      color: var(--ry-ink-soft);
      line-height: 1.9;
    }

    .acct__success app-icon {
      color: var(--ry-green);
    }
  `,
})
export class RegisterPage {
  private readonly api = inject(ApiClient);
  private readonly site = inject(SiteSettingsService);

  readonly href = href;
  readonly userName = signal('');
  readonly displayName = signal('');
  readonly phone = signal('');
  readonly password = signal('');
  readonly confirm = signal('');
  readonly captchaAnswer = signal('');
  readonly captcha = signal<CaptchaChallenge | null>(null);
  readonly busy = signal(false);
  readonly done = signal(false);
  readonly error = signal('');

  constructor() {
    afterNextRender(() => {
      if (this.enabled()) {
        this.loadCaptcha();
      }
    });
  }

  enabled(): boolean {
    return this.site.settings().registrationEnabled;
  }

  loadCaptcha(): void {
    this.captcha.set(null);
    this.api.captcha().subscribe({
      next: (challenge) => this.captcha.set(challenge),
      error: () => this.captcha.set(null),
    });
  }

  score(password: string): number {
    return passwordScore(password);
  }

  scoreLabel(password: string): string {
    return SCORE_LABELS[this.score(password)];
  }

  problems(password: string): string[] {
    return policyErrors(password, policyFrom(this.site.settings()));
  }

  submit(): void {
    this.error.set('');
    const userName = this.userName().trim();
    if (!/^[A-Za-z0-9._-]{3,}$/.test(userName)) {
      this.error.set('نام کاربری باید حداقل ۳ نویسه لاتین باشد.');
      return;
    }
    if (!this.displayName().trim()) {
      this.error.set('نام نمایشی را وارد کنید.');
      return;
    }
    const problems = this.problems(this.password());
    if (problems.length > 0) {
      this.error.set(`گذرواژه با سیاست فعلی سازگار نیست: ${problems.join('، ')}`);
      return;
    }
    if (this.password() !== this.confirm()) {
      this.error.set('تکرار گذرواژه مطابقت ندارد.');
      return;
    }
    if (!this.captcha() || !this.captchaAnswer().trim()) {
      this.error.set('کد امنیتی را وارد کنید.');
      return;
    }
    this.busy.set(true);
    this.api
      .register({
        userName,
        displayName: this.displayName().trim(),
        phone: this.phone().trim() || null,
        password: this.password(),
        captchaId: this.captcha()!.id,
        captchaAnswer: this.captchaAnswer().trim(),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.done.set(true);
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ثبت‌نام ممکن نشد.');
          this.captchaAnswer.set('');
          this.loadCaptcha();
        },
      });
  }
}

@Component({
  selector: 'app-forgot-page',
  imports: [FormsModule, RouterLink, CaptchaField, Icon],
  template: `
    <section class="acct shell">
      <div class="acct__card">
        <span class="acct__icon"><app-icon name="lock" [size]="26" /></span>
        <h1 class="acct__title">بازیابی گذرواژه</h1>
        <p class="acct__lede">
          نام کاربری خود را وارد کنید تا پیوند تعیین گذرواژه تازه برای شما ارسال شود.
        </p>

        @if (!enabled()) {
          <div class="acct__note">
            <p>بازیابی گذرواژه در حال حاضر غیرفعال است. لطفاً با پشتیبانی تماس بگیرید.</p>
            <a class="btn btn--outline" [routerLink]="href('/contact')">ارتباط با ما</a>
          </div>
        } @else if (done()) {
          <div class="acct__note acct__note--ok" role="status">
            <p>{{ done() }}</p>
            <a class="btn btn--solid" [routerLink]="href('/login')">بازگشت به ورود</a>
          </div>
        } @else {
          <form class="acct__form" (ngSubmit)="submit()" novalidate>
            <label class="acct__field">
              <span>نام کاربری *</span>
              <input
                name="userName"
                dir="ltr"
                autocomplete="username"
                [ngModel]="userName()"
                (ngModelChange)="userName.set($event)"
                required
              />
            </label>
            <div class="acct__captcha">
              <app-captcha-field [challenge]="captcha()" (reload)="loadCaptcha()" />
              <input
                name="captchaAnswer"
                dir="ltr"
                autocomplete="off"
                maxlength="10"
                placeholder="پنج کاراکتر تصویر"
                [ngModel]="captchaAnswer()"
                (ngModelChange)="captchaAnswer.set($event)"
                required
              />
            </div>
            @if (error()) {
              <p class="admin-error" role="alert">{{ error() }}</p>
            }
            <button class="btn btn--solid acct__submit" type="submit" [disabled]="busy()">
              {{ busy() ? 'در حال ارسال…' : 'ارسال پیوند بازیابی' }}
            </button>
          </form>
          <p class="acct__alt">
            <a [routerLink]="href('/login')">بازگشت به ورود</a>
            <span>·</span>
            <a [routerLink]="href('/register')">ثبت‌نام</a>
          </p>
        }
      </div>
    </section>
  `,
  styles: `
    .acct {
      display: grid;
      place-items: center;
      padding-block: clamp(2rem, 5vw, 4rem);
    }

    .acct__card {
      width: min(100%, 480px);
      padding: clamp(1.4rem, 3vw, 2.2rem);
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      box-shadow: var(--ry-shadow);
      display: grid;
      gap: 0.8rem;
    }

    .acct__icon {
      width: 52px;
      height: 52px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-mint);
      color: var(--ry-green);
    }

    .acct__title {
      font-size: var(--ry-step-3);
      color: var(--ry-forest);
    }

    .acct__lede {
      color: var(--ry-muted);
      font-size: var(--ry-step--1);
      line-height: 1.9;
    }

    .acct__form {
      display: grid;
      gap: 0.8rem;
      margin-top: 0.4rem;
    }

    .acct__field {
      display: grid;
      gap: 0.3rem;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .acct__field input,
    .acct__captcha input {
      padding: 0.65rem 0.8rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: var(--ry-radius-sm);
      background: #fffdf7;
      font: inherit;
      font-size: var(--ry-step-1);
      color: var(--ry-ink);
    }

    .acct__captcha {
      display: grid;
      gap: 0.5rem;
    }

    .acct__submit {
      justify-self: start;
    }

    .acct__alt {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      align-items: center;
    }

    .acct__alt a {
      color: var(--ry-green);
      font-weight: 600;
    }

    .acct__note {
      display: grid;
      justify-items: start;
      gap: 0.7rem;
      padding: 1rem;
      border-radius: var(--ry-radius);
      background: var(--ry-cream);
      color: var(--ry-ink-soft);
      line-height: 1.9;
    }

    .acct__note--ok {
      background: var(--ry-mint);
    }
  `,
})
export class ForgotPasswordPage {
  private readonly api = inject(ApiClient);
  private readonly site = inject(SiteSettingsService);

  readonly href = href;
  readonly userName = signal('');
  readonly captchaAnswer = signal('');
  readonly captcha = signal<CaptchaChallenge | null>(null);
  readonly busy = signal(false);
  readonly done = signal('');
  readonly error = signal('');

  constructor() {
    afterNextRender(() => {
      if (this.enabled()) {
        this.loadCaptcha();
      }
    });
  }

  enabled(): boolean {
    return this.site.settings().passwordResetEnabled;
  }

  loadCaptcha(): void {
    this.captcha.set(null);
    this.api.captcha().subscribe({
      next: (challenge) => this.captcha.set(challenge),
      error: () => this.captcha.set(null),
    });
  }

  submit(): void {
    this.error.set('');
    if (!this.userName().trim()) {
      this.error.set('نام کاربری را وارد کنید.');
      return;
    }
    if (!this.captcha() || !this.captchaAnswer().trim()) {
      this.error.set('کد امنیتی را وارد کنید.');
      return;
    }
    this.busy.set(true);
    this.api
      .forgotPassword({
        userName: this.userName().trim(),
        captchaId: this.captcha()!.id,
        captchaAnswer: this.captchaAnswer().trim(),
      })
      .subscribe({
        next: (result) => {
          this.busy.set(false);
          this.done.set(result.message || 'اگر این نام کاربری در سامانه ثبت شده باشد، پیوند بازیابی ارسال شد.');
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ارسال درخواست ممکن نشد.');
          this.captchaAnswer.set('');
          this.loadCaptcha();
        },
      });
  }
}

@Component({
  selector: 'app-reset-page',
  imports: [FormsModule, RouterLink, Icon],
  template: `
    <section class="acct shell">
      <div class="acct__card">
        <span class="acct__icon"><app-icon name="shield" [size]="26" /></span>
        <h1 class="acct__title">تعیین گذرواژه تازه</h1>

        @if (!enabled()) {
          <p class="acct__lede">بازیابی گذرواژه در حال حاضر غیرفعال است.</p>
        } @else if (done()) {
          <div class="acct__note acct__note--ok" role="status">
            <p>{{ done() }}</p>
            <a class="btn btn--solid" [routerLink]="href('/login')">رفتن به صفحه ورود</a>
          </div>
        } @else if (!token()) {
          <div class="acct__note">
            <p>پیوند بازیابی نامعتبر است. دوباره درخواست بازیابی دهید.</p>
            <a class="btn btn--outline" [routerLink]="href('/forgot-password')">درخواست بازیابی</a>
          </div>
        } @else {
          <form class="acct__form" (ngSubmit)="submit()" novalidate>
            <label class="acct__field">
              <span>نام کاربری *</span>
              <input
                name="userName"
                dir="ltr"
                autocomplete="username"
                [ngModel]="userName()"
                (ngModelChange)="userName.set($event)"
                required
              />
            </label>
            <label class="acct__field">
              <span>گذرواژه تازه *</span>
              <input
                name="password"
                type="password"
                dir="ltr"
                autocomplete="new-password"
                [ngModel]="password()"
                (ngModelChange)="password.set($event)"
                required
              />
            </label>
            @if (password()) {
              <div class="acct__meter" [attr.data-score]="score(password())">
                <span [style.width.%]="(score(password()) + 1) * 20"></span>
              </div>
              <p class="acct__hint">
                قدرت گذرواژه: <strong>{{ scoreLabel(password()) }}</strong>
                @if (problems(password()).length > 0) {
                  — {{ problems(password()).join('، ') }}
                }
              </p>
            }
            <label class="acct__field">
              <span>تکرار گذرواژه تازه *</span>
              <input
                name="confirm"
                type="password"
                dir="ltr"
                autocomplete="new-password"
                [ngModel]="confirm()"
                (ngModelChange)="confirm.set($event)"
                required
              />
            </label>
            @if (error()) {
              <p class="admin-error" role="alert">{{ error() }}</p>
            }
            <button class="btn btn--solid acct__submit" type="submit" [disabled]="busy()">
              {{ busy() ? 'در حال ذخیره…' : 'تعیین گذرواژه' }}
            </button>
          </form>
        }
      </div>
    </section>
  `,
  styles: `
    .acct {
      display: grid;
      place-items: center;
      padding-block: clamp(2rem, 5vw, 4rem);
    }

    .acct__card {
      width: min(100%, 480px);
      padding: clamp(1.4rem, 3vw, 2.2rem);
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius-lg);
      box-shadow: var(--ry-shadow);
      display: grid;
      gap: 0.8rem;
    }

    .acct__icon {
      width: 52px;
      height: 52px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-mint);
      color: var(--ry-green);
    }

    .acct__title {
      font-size: var(--ry-step-3);
      color: var(--ry-forest);
    }

    .acct__lede {
      color: var(--ry-muted);
      font-size: var(--ry-step--1);
      line-height: 1.9;
    }

    .acct__form {
      display: grid;
      gap: 0.8rem;
      margin-top: 0.4rem;
    }

    .acct__field {
      display: grid;
      gap: 0.3rem;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .acct__field input {
      padding: 0.65rem 0.8rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: var(--ry-radius-sm);
      background: #fffdf7;
      font: inherit;
      font-size: var(--ry-step-1);
      color: var(--ry-ink);
    }

    .acct__meter {
      height: 8px;
      border-radius: 999px;
      background: var(--ry-cream-deep);
      overflow: hidden;
    }

    .acct__meter span {
      display: block;
      height: 100%;
      border-radius: 999px;
      background: #b3382a;
      transition: width 0.2s ease;
    }

    .acct__meter[data-score='1'] span {
      background: #d9822b;
    }

    .acct__meter[data-score='2'] span {
      background: #d8a227;
    }

    .acct__meter[data-score='3'] span {
      background: #6a9f3a;
    }

    .acct__meter[data-score='4'] span {
      background: #1c6b3a;
    }

    .acct__hint {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
      line-height: 1.8;
    }

    .acct__submit {
      justify-self: start;
    }

    .acct__note {
      display: grid;
      justify-items: start;
      gap: 0.7rem;
      padding: 1rem;
      border-radius: var(--ry-radius);
      background: var(--ry-cream);
      color: var(--ry-ink-soft);
      line-height: 1.9;
    }

    .acct__note--ok {
      background: var(--ry-mint);
    }
  `,
})
export class ResetPasswordPage {
  private readonly api = inject(ApiClient);
  private readonly site = inject(SiteSettingsService);
  private readonly route = inject(ActivatedRoute);

  readonly href = href;
  readonly userName = signal('');
  readonly token = signal('');
  readonly password = signal('');
  readonly confirm = signal('');
  readonly busy = signal(false);
  readonly done = signal('');
  readonly error = signal('');

  constructor() {
    const params = this.route.snapshot.queryParamMap;
    this.userName.set(params.get('user') ?? params.get('userName') ?? params.get('email') ?? '');
    this.token.set(params.get('token') ?? params.get('t') ?? '');
  }

  enabled(): boolean {
    return this.site.settings().passwordResetEnabled;
  }

  score(password: string): number {
    return passwordScore(password);
  }

  scoreLabel(password: string): string {
    return SCORE_LABELS[this.score(password)];
  }

  problems(password: string): string[] {
    return policyErrors(password, policyFrom(this.site.settings()));
  }

  submit(): void {
    this.error.set('');
    if (!this.userName().trim()) {
      this.error.set('نام کاربری را وارد کنید.');
      return;
    }
    const problems = this.problems(this.password());
    if (problems.length > 0) {
      this.error.set(`گذرواژه با سیاست فعلی سازگار نیست: ${problems.join('، ')}`);
      return;
    }
    if (this.password() !== this.confirm()) {
      this.error.set('تکرار گذرواژه مطابقت ندارد.');
      return;
    }
    this.busy.set(true);
    this.api
      .resetPassword({ userName: this.userName().trim(), token: this.token(), newPassword: this.password() })
      .subscribe({
        next: (result) => {
          this.busy.set(false);
          this.done.set(result.message || 'گذرواژه شما با موفقیت تغییر کرد.');
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'تغییر گذرواژه ممکن نشد.');
        },
      });
  }
}
