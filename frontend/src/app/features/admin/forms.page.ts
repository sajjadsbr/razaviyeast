import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, FormSubmission } from '../../core/api/api-client';

const KINDS = [
  { value: '', label: 'همه فرم‌ها' },
  { value: 'contact', label: 'ارتباط با ما' },
  { value: 'feedback', label: 'انتقادات و پیشنهادات' },
  { value: 'cooperation', label: 'درخواست همکاری' },
  { value: 'customer-survey', label: 'نظرسنجی مشتریان' },
  { value: 'employees-survey', label: 'نظرسنجی کارکنان' },
  { value: 'agencies-survey', label: 'نظرسنجی نمایندگان' },
  { value: 'suppliers-survey', label: 'نظرسنجی تأمین‌کنندگان' },
  { value: 'newsletter', label: 'خبرنامه' },
];

const STATUSES = [
  { value: 'new', label: 'جدید' },
  { value: 'in-progress', label: 'در حال رسیدگی' },
  { value: 'closed', label: 'بسته‌شده' },
];

@Component({
  selector: 'app-admin-forms',
  imports: [FormsModule],
  template: `
    <header class="admin-head">
      <h1>فرم‌های دریافتی</h1>
      <div style="display: flex; gap: 0.6rem; flex-wrap: wrap">
        <label class="admin-field">
          <span>نوع</span>
          <select [(ngModel)]="kind" (ngModelChange)="load()">
            @for (option of kinds; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
        <label class="admin-field">
          <span>وضعیت</span>
          <select [(ngModel)]="status" (ngModelChange)="load()">
            <option value="">همه</option>
            @for (option of statuses; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
      </div>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }

    <section class="admin-card">
      @if (forms().length === 0) {
        <p class="admin-note">فرمی با این فیلتر پیدا نشد.</p>
      } @else {
        <table class="admin-table">
          <thead>
            <tr>
              <th>تاریخ</th>
              <th>نوع</th>
              <th>فرستنده</th>
              <th>تماس</th>
              <th>پیام</th>
              <th>وضعیت</th>
            </tr>
          </thead>
          <tbody>
            @for (form of forms(); track form.id) {
              <tr>
                <td dir="ltr">{{ form.createdAt.slice(0, 10) }}</td>
                <td>{{ kindLabel(form.kind) }}</td>
                <td>{{ form.name }}</td>
                <td dir="ltr">{{ form.phone ?? form.email ?? '—' }}</td>
                <td style="max-width: 360px">{{ form.message }}</td>
                <td>
                  <select [ngModel]="form.status" (ngModelChange)="setStatus(form, $event)">
                    @for (option of statuses; track option.value) {
                      <option [value]="option.value">{{ option.label }}</option>
                    }
                  </select>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
})
export class AdminFormsPage {
  private readonly api = inject(ApiClient);

  readonly kinds = KINDS;
  readonly statuses = STATUSES;
  readonly forms = signal<FormSubmission[]>([]);
  readonly error = signal('');
  kind = '';
  status = '';

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.forms(this.kind, this.status).subscribe({
      next: (forms) => {
        this.forms.set(forms);
        this.error.set('');
      },
      error: () => this.error.set('دریافت فرم‌ها ممکن نشد.'),
    });
  }

  kindLabel(value: string): string {
    return KINDS.find((kind) => kind.value === value)?.label ?? value;
  }

  setStatus(form: FormSubmission, status: string): void {
    this.api.setFormStatus(form.id, status).subscribe({ next: () => this.load() });
  }
}
