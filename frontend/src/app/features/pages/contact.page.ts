import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageHead, Crumb } from '../../shared/page-head';
import { COMPANY, FAQ } from '../../core/content/site-content';
import { ApiClient, CaptchaChallenge } from '../../core/api/api-client';
import { CaptchaField } from '../../shared/captcha-field';

interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea';
  required?: boolean;
}

@Component({
  selector: 'app-contact-page',
  imports: [PageHead, RouterLink, CaptchaField],
  template: `
    <app-page-head [title]="title()" [lede]="lede()" [crumbs]="crumbs" />

    <section class="contact shell">
      <div class="contact__main">
        @if (section() === 'faq') {
          <ul class="faq">
            @for (item of faq; track item.question) {
              <li class="faq__item">
                <h2 class="faq__question">{{ item.question }}</h2>
                <p class="faq__answer">{{ item.answer }}</p>
              </li>
            }
          </ul>
        } @else {
          <form class="form" (submit)="submit($event)">
            @for (field of fields(); track field.name) {
              <label class="form__field">
                <span class="form__label">{{ field.label }}</span>
                @if (field.type === 'textarea') {
                  <textarea
                    [name]="field.name"
                    rows="6"
                    [required]="field.required ?? false"
                  ></textarea>
                } @else {
                  <input
                    [name]="field.name"
                    [type]="field.type"
                    [required]="field.required ?? false"
                  />
                }
              </label>
            }
            <div class="form__field">
              <span class="form__label">تصویر امنیتی</span>
              <app-captcha-field [challenge]="captcha()" (reload)="loadCaptcha()" />
              <div class="form__captcha">
                <input
                  name="captchaAnswer"
                  inputmode="text"
                  required
                  autocomplete="off"
                  autocapitalize="characters"
                  spellcheck="false"
                  maxlength="10"
                  placeholder="پنج کاراکتر تصویر"
                />
              </div>
            </div>
            <button class="btn btn--solid" type="submit" [disabled]="busy()">
              {{ busy() ? 'در حال ارسال…' : 'ارسال' }}
            </button>
            @if (note()) {
              <p class="form__note" [class.form__note--error]="failed()" role="status">{{ note() }}</p>
            }
          </form>
        }
      </div>

      <aside class="info">
        <h2 class="info__title">اطلاعات تماس</h2>
        <dl>
          <div>
            <dt>کارخانه</dt>
            <dd>{{ company.contact.factory }}</dd>
          </div>
          <div>
            <dt>تلفن کارخانه</dt>
            <dd><a [href]="'tel:' + company.contact.factoryPhone">{{ company.contact.factoryPhone }}</a></dd>
          </div>
          <div>
            <dt>فکس</dt>
            <dd>{{ company.contact.factoryFax }}</dd>
          </div>
          <div>
            <dt>دفتر مشهد</dt>
            <dd>{{ company.contact.office }}</dd>
          </div>
          <div>
            <dt>تلفن دفتر</dt>
            <dd><a [href]="'tel:' + company.contact.officePhone">{{ company.contact.officePhone }}</a></dd>
          </div>
          <div>
            <dt>ایمیل</dt>
            <dd><a [href]="'mailto:' + company.contact.email">{{ company.contact.email }}</a></dd>
          </div>
          <div>
            <dt>کد پستی</dt>
            <dd>{{ company.contact.postalCode }}</dd>
          </div>
        </dl>

        <nav class="info__links" aria-label="صفحه‌های ارتباط با ما">
          @for (link of links; track link.path) {
            <a [routerLink]="link.path" [class.info__link--active]="link.path === activePath()">{{
              link.label
            }}</a>
          }
        </nav>
      </aside>
    </section>
  `,
  styles: `
    .contact {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: clamp(1.5rem, 4vw, 3rem);
      padding-block: clamp(1.75rem, 4vw, 3rem) 4rem;
      align-items: start;
    }

    .form {
      display: grid;
      gap: 1rem;
      max-width: 620px;
    }

    .form__field {
      display: grid;
      gap: 0.35rem;
    }

    .form__label {
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .form input,
    .form textarea {
      width: 100%;
      padding: 0.65rem 0.9rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: var(--ry-radius-sm);
      background: var(--ry-paper);
      font-family: inherit;
      font-size: var(--ry-step-0);
      resize: vertical;
    }

    .form input:focus,
    .form textarea:focus {
      outline: 2px solid var(--ry-gold);
      outline-offset: 1px;
      border-color: var(--ry-gold);
    }

    .form__note {
      font-size: var(--ry-step--1);
      color: var(--ry-green);
    }

    .form__note--error {
      color: #a3261f;
    }

    .form__captcha {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .form__captcha input {
      flex: 1;
    }

    .faq__item {
      padding: 1.1rem 0;
      border-bottom: 1px solid var(--ry-line);
    }

    .faq__question {
      font-size: var(--ry-step-2);
    }

    .faq__answer {
      margin-top: 0.5rem;
      color: var(--ry-ink-soft);
      line-height: 2;
      max-width: 62ch;
    }

    .info {
      background: var(--ry-cream);
      border: 1px solid var(--ry-cream-deep);
      border-radius: var(--ry-radius);
      padding: 1.4rem 1.5rem;
    }

    .info__title {
      font-size: var(--ry-step-2);
      margin-bottom: 0.9rem;
    }

    .info dl {
      display: grid;
      gap: 0.85rem;
      margin: 0 0 1.25rem;
    }

    .info dt {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .info dd {
      margin: 0.1rem 0 0;
      font-size: var(--ry-step-0);
      line-height: 1.85;
      color: var(--ry-forest);
    }

    .info__links {
      display: grid;
      gap: 0.2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--ry-cream-deep);
    }

    .info__links a {
      padding: 0.45rem 0.5rem;
      border-radius: var(--ry-radius-sm);
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
    }

    .info__links a:hover {
      background: var(--ry-paper);
      color: var(--ry-forest);
    }

    .info__link--active {
      background: var(--ry-paper);
      color: var(--ry-green) !important;
      font-weight: 600;
    }

    @media (max-width: 900px) {
      .contact {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class ContactPage {
  private readonly route = inject(ActivatedRoute);
  readonly company = COMPANY;
  readonly faq = FAQ;

  readonly links = [
    { label: 'ارتباط با ما', path: '/fa/contact' },
    { label: 'پرسش‌های متداول', path: '/fa/contact/faq' },
    { label: 'انتقادات و پیشنهادات', path: '/fa/contact/feedback' },
    { label: 'درخواست همکاری', path: '/fa/contact/cooperation' },
    { label: 'نظرسنجی مشتریان', path: '/fa/contact/customer-survey' },
    { label: 'نظرسنجی کارکنان', path: '/fa/contact/employees-survey' },
    { label: 'نظرسنجی نمایندگان فروش', path: '/fa/contact/agencies-survey' },
    { label: 'نظرسنجی تأمین‌کنندگان', path: '/fa/contact/suppliers-survey' },
  ];

  readonly section = computed(() => this.route.snapshot.paramMap.get('section') ?? '');
  readonly activePath = computed(() =>
    this.section() ? `/fa/contact/${this.section()}` : '/fa/contact',
  );

  readonly title = computed(() => {
    switch (this.section()) {
      case 'faq':
        return 'پرسش‌های متداول';
      case 'feedback':
        return 'انتقادات و پیشنهادات';
      case 'cooperation':
        return 'درخواست همکاری';
      case 'customer-survey':
        return 'نظرسنجی مشتریان';
      case 'employees-survey':
        return 'نظرسنجی کارکنان';
      case 'agencies-survey':
        return 'نظرسنجی نمایندگان فروش';
      case 'suppliers-survey':
        return 'نظرسنجی تأمین‌کنندگان و پیمانکاران';
      default:
        return 'ارتباط با ما';
    }
  });

  readonly lede = computed(() =>
    this.section() === 'faq'
      ? 'پاسخ پرتکرارترین پرسش درباره خمیرمایه.'
      : 'فرم را پر کنید. پس از اتصال سامانه فرم‌ها، پیام شما در پنل مدیریت ثبت می‌شود.',
  );

  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'ارتباط با ما', path: '/fa/contact' },
    { label: 'صفحه' },
  ];

  readonly fields = computed<FormField[]>(() => {
    if (this.section() === 'cooperation') {
      return [
        { name: 'name', label: 'نام و نام خانوادگی', type: 'text', required: true },
        { name: 'company', label: 'نام شرکت یا نانوایی', type: 'text' },
        { name: 'phone', label: 'شماره تماس', type: 'tel', required: true },
        { name: 'email', label: 'ایمیل', type: 'email' },
        { name: 'message', label: 'زمینه همکاری', type: 'textarea', required: true },
      ];
    }
    if (this.section().includes('survey')) {
      return [
        { name: 'name', label: 'نام (اختیاری)', type: 'text' },
        { name: 'phone', label: 'شماره تماس', type: 'tel' },
        { name: 'score', label: 'امتیاز از ۱ تا ۵', type: 'text', required: true },
        { name: 'message', label: 'نظر شما', type: 'textarea', required: true },
      ];
    }
    if (this.section() === 'feedback') {
      return [
        { name: 'name', label: 'نام و نام خانوادگی', type: 'text' },
        { name: 'phone', label: 'شماره تماس', type: 'tel' },
        { name: 'email', label: 'ایمیل', type: 'email' },
        { name: 'message', label: 'متن انتقاد یا پیشنهاد', type: 'textarea', required: true },
      ];
    }
    return [
      { name: 'name', label: 'نام و نام خانوادگی', type: 'text', required: true },
      { name: 'phone', label: 'شماره تماس', type: 'tel', required: true },
      { name: 'email', label: 'ایمیل', type: 'email' },
      { name: 'message', label: 'متن پیام', type: 'textarea', required: true },
    ];
  });

  readonly note = signal('');
  readonly failed = signal(false);
  readonly busy = signal(false);
  readonly captcha = signal<CaptchaChallenge | null>(null);

  private readonly api = inject(ApiClient);

  constructor() {
    afterNextRender(() => this.loadCaptcha());
  }

  loadCaptcha(): void {
    this.api.captcha().subscribe({
      next: (challenge) => this.captcha.set(challenge),
      error: () => this.note.set('دریافت تصویر امنیتی ممکن نشد. اتصال سرور را بررسی کنید.'),
    });
  }

  submit(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    if (!form.reportValidity()) {
      return;
    }

    if (!this.captcha()) {
      this.failed.set(true);
      this.note.set('تصویر امنیتی آماده نیست. «تصویر تازه» را بزنید و دوباره تلاش کنید.');
      this.loadCaptcha();
      return;
    }

    const data = new FormData(form);
    const text = (name: string): string => String(data.get(name) ?? '').trim();

    this.busy.set(true);
    this.failed.set(false);
    this.note.set('');

    this.api
      .submitForm({
        kind: this.section() || 'contact',
        name: text('name') || 'بدون نام',
        phone: text('phone') || null,
        email: text('email') || null,
        message: text('message') || text('score'),
        captchaId: this.captcha()?.id ?? '',
        captchaAnswer: text('captchaAnswer'),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          form.reset();
          this.loadCaptcha();
          this.note.set('پیام شما ثبت شد. کارشناسان ما در اولین فرصت پاسخ می‌دهند.');
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.failed.set(true);
          const body = (error as { error?: { message?: string } }).error;
          this.note.set(body?.message ?? 'ارسال پیام ممکن نشد. دوباره تلاش کنید.');
          this.loadCaptcha();
        },
      });
  }
}
