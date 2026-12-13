import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-newsletter-section',
  template: `
    <section class="letter">
      <div class="shell letter__row">
        <div class="letter__copy">
          <h2 class="letter__title">عضویت در خبرنامه</h2>
          <p class="letter__text">
            برای دریافت خبرهای شرکت، اطلاعیه‌ها و اطلاعات محصولات در خبرنامه عضو شوید.
          </p>
        </div>

        <form class="letter__form" (submit)="submit($event)">
          <label class="sr-only" for="newsletter-email">ایمیل</label>
          <input
            id="newsletter-email"
            type="email"
            name="email"
            required
            placeholder="آدرس ایمیل خود را وارد کنید"
            autocomplete="email"
          />
          <button class="btn btn--gold" type="submit">عضویت</button>
        </form>
      </div>

      <div class="shell">
        <p class="letter__note" role="status" aria-live="polite">{{ note() }}</p>
      </div>
    </section>
  `,
  styles: `
    .letter {
      background: var(--ry-forest);
      color: var(--ry-on-green);
      border-top: 3px solid var(--ry-gold);
      padding-block: clamp(1.75rem, 3.5vw, 2.5rem);
    }

    .letter__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem 2.5rem;
      flex-wrap: wrap;
    }

    .letter__copy {
      max-width: 46ch;
    }

    .letter__title {
      color: var(--ry-on-green);
      font-size: var(--ry-step-3);
    }

    .letter__text {
      margin-top: 0.4rem;
      font-size: var(--ry-step-0);
      color: var(--ry-on-green-muted);
      line-height: 1.9;
    }

    .letter__form {
      display: flex;
      gap: 0.5rem;
      flex: 1 1 320px;
      max-width: 480px;
    }

    .letter__form input {
      flex: 1;
      min-width: 0;
      padding: 0.6rem 0.75rem;
      border-radius: var(--ry-radius-sm);
      border: 1px solid var(--ry-line-on-green);
      background: rgba(244, 242, 232, 0.07);
      color: var(--ry-on-green);
      font-family: inherit;
      font-size: var(--ry-step-0);
    }

    .letter__form input::placeholder {
      color: rgba(244, 242, 232, 0.62);
    }

    .letter__form input:focus {
      outline: 2px solid var(--ry-gold);
      outline-offset: 1px;
    }

    .letter__note {
      margin-top: 0.8rem;
      font-size: var(--ry-step--1);
      color: var(--ry-gold-soft);
      min-height: 1.6em;
    }

    @media (max-width: 560px) {
      .letter__form {
        flex-direction: column;
      }
    }
  `,
})
export class NewsletterSection {
  readonly note = signal('');

  submit(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    if (!form.reportValidity()) {
      return;
    }
    this.note.set('این فرم هنوز به سرور وصل نشده است؛ ثبت عضویت پس از راه‌اندازی سرویس انجام می‌شود.');
    form.reset();
  }
}
