import { Component, afterNextRender, inject, signal } from '@angular/core';
import { ApiClient, AuditEntry } from '../../core/api/api-client';

@Component({
  selector: 'app-admin-audit',
  imports: [],
  template: `
    <header class="admin-head">
      <h1>گزارش رویدادها</h1>
      <button class="admin-btn" type="button" (click)="load()">به‌روزرسانی</button>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }

    <section class="admin-card">
      <table class="admin-table">
        <thead>
          <tr>
            <th>زمان</th>
            <th>کاربر</th>
            <th>رویداد</th>
            <th>موجودیت</th>
            <th>توضیح</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody>
          @for (entry of entries(); track entry.id) {
            <tr>
              <td dir="ltr">{{ entry.createdAt.slice(0, 16).replace('T', ' ') }}</td>
              <td dir="ltr">{{ entry.actor }}</td>
              <td dir="ltr">{{ entry.action }}</td>
              <td dir="ltr">{{ entry.entityName }}{{ entry.entityId ? ' #' + entry.entityId : '' }}</td>
              <td>{{ entry.details ?? '—' }}</td>
              <td dir="ltr">{{ entry.ipAddress ?? '—' }}</td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class AdminAuditPage {
  private readonly api = inject(ApiClient);

  readonly entries = signal<AuditEntry[]>([]);
  readonly error = signal('');

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.audit().subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.error.set('');
      },
      error: () => this.error.set('دریافت گزارش ممکن نشد.'),
    });
  }
}
