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

      @if (note()) {
        <div class="shell">
          <p class="letter__note" role="status">{{ note() }}</p>
        </div>
      }

    </section>
  `,
  styles: `
    .letter {
      position: relative;
      background: var(--ry-green);
      color: var(--ry-on-green);
      border-radius: var(--ry-radius);
      width: min(100% - (var(--ry-gutter) * 2), var(--ry-shell));
      margin-inline: auto;
      padding: clamp(1.75rem, 4vw, 2.75rem) clamp(1.25rem, 4vw, 2.75rem);
      overflow: hidden;
    }

    .letter__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .letter__copy {
      max-width: 40ch;
    }

    .letter__title {
      color: var(--ry-on-green);
      font-size: var(--ry-step-3);
    }

    .letter__text {
      margin-top: 0.4rem;
      font-size: var(--ry-step-0);
      color: rgba(246, 243, 232, 0.85);
    }

    .letter__form {
      display: flex;
      gap: 0.6rem;
      flex: 1;
      min-width: 280px;
      max-width: 480px;
    }

    .letter__form input {
      flex: 1;
      min-width: 0;
      padding: 0.75rem 1.1rem;
      border-radius: 999px;
      border: 1px solid rgba(246, 243, 232, 0.45);
      background: rgba(251, 248, 239, 0.1);
      color: var(--ry-on-green);
      font-family: inherit;
      font-size: var(--ry-step-0);
    }

    .letter__form input::placeholder {
      color: rgba(246, 243, 232, 0.7);
    }

    .letter__note {
      margin-top: 0.9rem;
      font-size: var(--ry-step--1);
      color: var(--ry-gold-soft);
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
