import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, LogEntry, LogPage } from '../../core/api/api-client';
import { ConfirmService } from '../../core/ui/confirm.service';

const LEVELS = [
  { value: '', label: 'همه سطوح' },
  { value: 'Warning', label: 'هشدار' },
  { value: 'Error', label: 'خطا' },
  { value: 'Critical', label: 'بحرانی' },
];

@Component({
  selector: 'app-admin-logs',
  imports: [FormsModule],
  template: `
    <header class="admin-head">
      <h1>خطاها و لاگ‌های سرور</h1>
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap">
        <button class="admin-btn" type="button" (click)="load()">به‌روزرسانی</button>
        <button class="admin-btn" type="button" (click)="exportCsv()">خروجی CSV</button>
        <button class="admin-btn admin-btn--danger" type="button" (click)="clearLogs()" [disabled]="clearing()">
          {{ clearing() ? 'در حال حذف…' : 'حذف لاگ‌های ذخیره‌شده' }}
        </button>
      </div>
    </header>

    <div class="admin-grid">
      <div class="admin-stat">
        <span class="admin-note">کل لاگ این فیلتر</span>
        <strong>{{ page()?.total ?? 0 }}</strong>
      </div>
      @for (item of page()?.byLevel ?? []; track item.key) {
        <div class="admin-stat">
          <span class="admin-note">سطح {{ levelLabel(item.key) }}</span>
          <strong>{{ item.count }}</strong>
        </div>
      }
    </div>

    <section class="admin-card" style="margin-top: 1rem">
      <div class="admin-form">
        <label class="admin-field">
          <span>سطح</span>
          <select [(ngModel)]="level">
            @for (item of levels; track item.value) {
              <option [value]="item.value">{{ item.label }}</option>
            }
          </select>
        </label>
        <label class="admin-field">
          <span>جست‌وجو</span>
          <input [(ngModel)]="search" placeholder="متن، مسیر یا دسته" (keyup.enter)="apply()" />
        </label>
        <label class="admin-field">
          <span>از تاریخ</span>
          <input type="date" [(ngModel)]="from" dir="ltr" />
        </label>
        <label class="admin-field">
          <span>تا تاریخ</span>
          <input type="date" [(ngModel)]="to" dir="ltr" />
        </label>
        <div class="admin-field" style="align-self: end; display: flex; gap: 0.5rem">
          <button class="admin-btn admin-btn--solid" type="button" (click)="apply()">اعمال فیلتر</button>
          <button class="admin-btn" type="button" (click)="reset()">پاک کردن</button>
        </div>
      </div>
    </section>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    <section class="admin-card">
      <table class="admin-table">
        <thead>
          <tr>
            <th>زمان</th>
            <th>سطح</th>
            <th>دسته</th>
            <th>پیام</th>
            <th>مسیر</th>
            <th>کاربر</th>
          </tr>
        </thead>
        <tbody>
          @for (log of page()?.items ?? []; track log.id) {
            <tr [style.cursor]="log.exception ? 'pointer' : 'default'" (click)="toggle(log)">
              <td dir="ltr">{{ log.timestamp.slice(0, 19).replace('T', ' ') }}</td>
              <td>
                <span class="admin-badge" [class.admin-badge--new]="log.level !== 'Warning'">
                  {{ levelLabel(log.level) }}
                </span>
              </td>
              <td dir="ltr" style="font-size: 0.78rem">{{ log.category }}</td>
              <td style="min-width: 320px; white-space: pre-wrap; line-height: 1.9">{{ log.message }}</td>
              <td dir="ltr" style="font-size: 0.8rem">
                {{ log.method ?? '' }} {{ log.path ?? '—' }}
              </td>
              <td dir="ltr">{{ log.userName ?? '—' }}</td>
            </tr>
            @if (expanded() === log.id) {
              <tr>
                <td colspan="6" style="background: #faf9f4">
                  <pre style="white-space: pre-wrap; direction: ltr; font-size: 0.75rem; margin: 0">{{ log.exception ?? 'بدون جزئیات' }}</pre>
                  <p class="admin-note" dir="ltr">
                    Trace: {{ log.traceId ?? '—' }} · IP: {{ log.ipAddress ?? '—' }} · Status:
                    {{ log.statusCode ?? '—' }}
                  </p>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.8rem">
        <span class="admin-note">
          نمایش {{ page()?.items?.length ?? 0 }} از {{ page()?.total ?? 0 }} لاگ
        </span>
        <div style="display: flex; gap: 0.5rem">
          <button class="admin-btn" type="button" [disabled]="skip() <= 0" (click)="prev()">قبلی</button>
          <button class="admin-btn" type="button" [disabled]="!hasNext()" (click)="next()">بعدی</button>
        </div>
      </div>
    </section>
  `,
})
export class AdminLogsPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);

  readonly levels = LEVELS;
  readonly page = signal<LogPage | null>(null);
  readonly skip = signal(0);
  readonly error = signal('');
  readonly message = signal('');
  readonly clearing = signal(false);
  readonly expanded = signal<number | null>(null);
  readonly pageSize = 25;

  level = '';
  search = '';
  from = '';
  to = '';

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api
      .logs({
        level: this.level,
        search: this.search.trim(),
        from: this.from ? `${this.from}T00:00:00Z` : undefined,
        to: this.to ? `${this.to}T23:59:59Z` : undefined,
        skip: this.skip(),
        take: this.pageSize,
      })
      .subscribe({
        next: (page) => {
          this.page.set(page);
          this.expanded.set(null);
          this.error.set('');
        },
        error: () => this.error.set('دریافت لاگ‌ها ممکن نشد.'),
      });
  }

  apply(): void {
    this.skip.set(0);
    this.load();
  }

  reset(): void {
    this.level = '';
    this.search = '';
    this.from = '';
    this.to = '';
    this.apply();
  }

  prev(): void {
    this.skip.set(Math.max(0, this.skip() - this.pageSize));
    this.load();
  }

  next(): void {
    this.skip.set(this.skip() + this.pageSize);
    this.load();
  }

  hasNext(): boolean {
    return this.skip() + this.pageSize < (this.page()?.total ?? 0);
  }

  levelLabel(level: string): string {
    return LEVELS.find((item) => item.value === level)?.label ?? level;
  }

  toggle(log: LogEntry): void {
    if (!log.exception) {
      return;
    }
    this.expanded.update((current) => (current === log.id ? null : log.id));
  }

  async clearLogs(): Promise<void> {
    const ok = await this.confirm.ask('همه لاگ‌های ذخیره‌شده از دیتابیس حذف شوند؟ این کار قابل بازگشت نیست.', {
      title: 'حذف لاگ‌های ذخیره‌شده',
      confirmLabel: 'حذف همه',
    });
    if (!ok) {
      return;
    }
    this.clearing.set(true);
    this.api.clearLogs().subscribe({
      next: (result) => {
        this.clearing.set(false);
        this.skip.set(0);
        this.message.set(`${result.removed} لاگ ذخیره‌شده حذف شد.`);
        this.load();
      },
      error: () => {
        this.clearing.set(false);
        this.error.set('حذف لاگ‌ها ممکن نشد.');
      },
    });
  }

  exportCsv(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const rows = this.page()?.items ?? [];
    const header = ['time', 'level', 'category', 'message', 'path', 'user', 'ip'];
    const lines = rows.map((log) =>
      [
        log.timestamp,
        log.level,
        log.category,
        log.message,
        `${log.method ?? ''} ${log.path ?? ''}`.trim(),
        log.userName ?? '',
        log.ipAddress ?? '',
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(','),
    );

    const blob = new Blob(['\uFEFF' + [header.join(','), ...lines].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `logs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
