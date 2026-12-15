import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export interface ConfirmState {
  message: string;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  danger: boolean;
}

/** Shows an in-app confirmation dialog instead of the browser confirm(). */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<ConfirmState | null>(null);
  private resolver: ((value: boolean) => void) | null = null;

  ask(message: string, options: ConfirmOptions = {}): Promise<boolean> {
    // Cancel any dialog that is still open before showing a new one.
    this.resolver?.(false);
    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
      this.state.set({
        message,
        title: options.title ?? 'تأیید عملیات',
        confirmLabel: options.confirmLabel ?? 'تأیید',
        cancelLabel: options.cancelLabel ?? 'انصراف',
        danger: options.danger ?? true,
      });
    });
  }

  respond(value: boolean): void {
    const resolve = this.resolver;
    this.resolver = null;
    this.state.set(null);
    resolve?.(value);
  }
}
