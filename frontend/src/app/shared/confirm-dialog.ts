import { Component, HostListener, inject } from '@angular/core';
import { ConfirmService } from '../core/ui/confirm.service';
import { Icon } from './icon';

/** Global host for the in-app confirmation dialog. Put it once in App. */
@Component({
  selector: 'app-confirm-dialog',
  imports: [Icon],
  template: `
    @if (confirm.state(); as state) {
      <div class="confirm" role="dialog" aria-modal="true" [attr.aria-label]="state.title" dir="rtl">
        <div class="confirm__backdrop" (click)="confirm.respond(false)" aria-hidden="true"></div>
        <div class="confirm__card">
          <span class="confirm__icon" [class.confirm__icon--danger]="state.danger">
            <app-icon [name]="state.danger ? 'info' : 'check'" [size]="22" />
          </span>
          <h3 class="confirm__title">{{ state.title }}</h3>
          <p class="confirm__text">{{ state.message }}</p>
          <div class="confirm__actions">
            <button
              type="button"
              class="confirm__btn confirm__btn--cancel"
              (click)="confirm.respond(false)"
            >
              {{ state.cancelLabel }}
            </button>
            <button
              type="button"
              class="confirm__btn"
              [class.confirm__btn--danger]="state.danger"
              (click)="confirm.respond(true)"
            >
              {{ state.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .confirm {
      position: fixed;
      inset: 0;
      z-index: 3000;
      display: grid;
      place-items: center;
      padding: 1rem;
      font-family: var(--ry-font-body);
    }

    .confirm__backdrop {
      position: absolute;
      inset: 0;
      background: rgba(6, 24, 14, 0.55);
      backdrop-filter: blur(4px);
      animation: confirm-fade 0.16s ease;
    }

    .confirm__card {
      position: relative;
      width: min(100%, 420px);
      background: #fffdf7;
      border: 1px solid var(--ry-line, #e6e0d0);
      border-radius: 20px;
      padding: 1.4rem 1.35rem 1.25rem;
      box-shadow: 0 30px 80px -30px rgba(4, 20, 11, 0.65);
      display: grid;
      gap: 0.55rem;
      text-align: center;
      justify-items: center;
      animation: confirm-rise 0.18s ease;
    }

    .confirm__icon {
      width: 52px;
      height: 52px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: #e8f4ec;
      color: #1c6b3a;
    }

    .confirm__icon--danger {
      background: #fdeeec;
      color: #a33222;
    }

    .confirm__title {
      margin: 0.2rem 0 0;
      font-family: var(--ry-font-display, inherit);
      font-size: 1.1rem;
      color: #0f3520;
    }

    .confirm__text {
      margin: 0;
      font-size: 0.9rem;
      line-height: 1.9;
      color: #58645c;
    }

    .confirm__actions {
      display: flex;
      gap: 0.6rem;
      margin-top: 0.75rem;
      width: 100%;
    }

    .confirm__btn {
      flex: 1;
      padding: 0.7rem 1rem;
      border: 0;
      border-radius: 999px;
      font: inherit;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      background: #1c6b3a;
      color: #fff;
      transition: filter 0.18s ease;
    }

    .confirm__btn:hover {
      filter: brightness(0.94);
    }

    .confirm__btn--cancel {
      background: #f3efe2;
      color: #3b4a40;
    }

    .confirm__btn--danger {
      background: #b3382a;
    }

    @keyframes confirm-fade {
      from {
        opacity: 0;
      }
    }

    @keyframes confirm-rise {
      from {
        opacity: 0;
        transform: translateY(10px) scale(0.98);
      }
    }
  `,
})
export class ConfirmDialog {
  readonly confirm = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.confirm.state()) {
      this.confirm.respond(false);
    }
  }
}
