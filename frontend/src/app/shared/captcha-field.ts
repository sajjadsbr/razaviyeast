import { Component, input, output } from '@angular/core';
import { CaptchaChallenge } from '../core/api/api-client';
import { Icon } from './icon';

/** The image part of a captcha: five characters, refresh, and a loading state. */
@Component({
  selector: 'app-captcha-field',
  imports: [Icon],
  template: `
    <div class="captcha" [class.captcha--empty]="!challenge()">
      @if (challenge(); as current) {
        <img [src]="current.image" alt="تصویر امنیتی، پنج کاراکتر" width="200" height="66" />
      } @else {
        <span class="captcha__loading">در حال دریافت تصویر…</span>
      }

      <button
        type="button"
        class="captcha__reload"
        (click)="reload.emit()"
        [attr.aria-label]="'تصویر امنیتی تازه'"
        title="تصویر تازه"
      >
        <app-icon name="refresh" [size]="18" />
      </button>
    </div>

    @if (hint()) {
      <p class="captcha__hint">{{ hint() }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .captcha {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.3rem;
      border: 1px solid var(--ry-line-strong);
      border-radius: var(--ry-radius-sm);
      background: #fffdf7;
      width: fit-content;
      max-width: 100%;
    }

    .captcha img {
      display: block;
      width: 200px;
      max-width: 100%;
      height: auto;
      border-radius: 5px;
      user-select: none;
    }

    .captcha--empty {
      min-height: 66px;
      min-width: 240px;
      justify-content: center;
    }

    .captcha__loading {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      padding-inline: 1rem;
    }

    .captcha__reload {
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border: 0;
      border-radius: 8px;
      background: var(--ry-cream);
      color: var(--ry-forest);
      cursor: pointer;
      flex: none;
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease),
        transform 0.3s var(--ry-ease);
    }

    .captcha__reload:hover {
      background: var(--ry-green);
      color: var(--ry-on-green);
      transform: rotate(-30deg);
    }

    .captcha__hint {
      margin-top: 0.35rem;
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
    }
  `,
})
export class CaptchaField {
  readonly challenge = input<CaptchaChallenge | null>(null);
  readonly hint = input('پنج کاراکتر تصویر را وارد کنید. حروف بزرگ و کوچک یکسان است.');
  readonly reload = output<void>();
}
