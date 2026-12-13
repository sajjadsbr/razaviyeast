import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, AuditPage } from '../../core/api/api-client';

const ACTIONS = [
  { value: '', label: 'همه رویدادها' },
  { value: 'login', label: 'ورود موفق' },
  { value: 'login-failed', label: 'ورود ناموفق' },
  { value: 'product-created', label: 'ساخت محصول' },
  { value: 'product-updated', label: 'ویرایش محصول' },
  { value: 'product-deleted', label: 'حذف محصول' },
  { value: 'news-created', label: 'ساخت خبر' },
  { value: 'news-updated', label: 'ویرایش خبر' },
  { value: 'news-deleted', label: 'حذف خبر' },
  { value: 'form-status', label: 'تغییر وضعیت فرم' },
  { value: 'user-created', label: 'ساخت کاربر' },
  { value: 'user-updated', label: 'ویرایش کاربر' },
  { value: 'media-uploaded', label: 'آپلود رسانه' },
  { value: '2fa-enabled', label: 'فعال‌سازی 2FA' },
  { value: '2fa-disabled', label: 'خاموش کردن 2FA' },
];

@Component({
  selector: 'app-admin-activity',
  imports: [FormsModule],
  template: `
    <header class="admin-head">
      <h1>فعالیت کاربران</h1>
      <button class="admin-btn" type="button" (click)="load()">به‌روزرسانی</button>
    </header>

    <div class="admin-grid">
      <div class="admin-stat">
        <span class="admin-note">کل رویدادهای این فیلتر</span>
        <strong>{{ page()?.stats?.total ?? 0 }}</strong>
      </div>
      <div class="admin-stat">
        <span class="admin-note">ورود موفق امروز</span>
        <strong>{{ page()?.stats?.todayLogins ?? 0 }}</strong>
      </div>
      <div class="admin-stat">
        <span class="admin-note">کاربران فعال در بازه</span>
        <strong>{{ page()?.stats?.byActor?.length ?? 0 }}</strong>
      </div>
    </div>

    <section class="admin-card" style="margin-top: 1rem">
      <div class="admin-form">
        <label class="admin-field">
          <span>کاربر</span>
          <input [(ngModel)]="actor" placeholder="بخشی از نام کاربری" (keyup.enter)="apply()" />
        </label>
        <label class="admin-field">
          <span>نوع رویداد</span>
          <select [(ngModel)]="action">
            @for (item of actions; track item.value) {
              <option [value]="item.value">{{ item.label }}</option>
            }
          </select>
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

    @if (page()?.stats?.byAction?.length) {
      <section class="admin-card">
        <h2 style="font-size: 1rem; margin-top: 0">پرتکرارترین رویدادها</h2>
        <div style="display: grid; gap: 0.45rem">
          @for (item of page()!.stats.byAction; track item.key) {
            <div style="display: grid; grid-template-columns: 170px 1fr 50px; gap: 0.6rem; align-items: center">
              <span style="font-size: 0.85rem">{{ actionLabel(item.key) }}</span>
              <span style="height: 8px; background: var(--ry-cream); border-radius: 999px; overflow: hidden">
                <span
                  style="display: block; height: 100%; background: var(--ry-green)"
                  [style.width.%]="barWidth(item.count)"
                ></span>
              </span>
              <span style="font-size: 0.8rem; text-align: end">{{ item.count }}</span>
            </div>
          }
        </div>
      </section>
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
          @for (entry of page()?.items ?? []; track entry.id) {
            <tr>
              <td dir="ltr">{{ entry.createdAt.slice(0, 16).replace('T', ' ') }}</td>
              <td dir="ltr">{{ entry.actor }}</td>
              <td>{{ actionLabel(entry.action) }}</td>
              <td dir="ltr">{{ entry.entityName }}{{ entry.entityId ? ' #' + entry.entityId : '' }}</td>
              <td>{{ entry.details ?? '—' }}</td>
              <td dir="ltr">{{ entry.ipAddress ?? '—' }}</td>
            </tr>
          }
        </tbody>
      </table>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.8rem">
        <span class="admin-note">
          نمایش {{ page()?.items?.length ?? 0 }} از {{ page()?.total ?? 0 }} رویداد
        </span>
        <div style="display: flex; gap: 0.5rem">
          <button class="admin-btn" type="button" [disabled]="skip() <= 0" (click)="prev()">قبلی</button>
          <button class="admin-btn" type="button" [disabled]="!hasNext()" (click)="next()">بعدی</button>
        </div>
      </div>
    </section>
  `,
})
export class AdminActivityPage {
  private readonly api = inject(ApiClient);

  readonly actions = ACTIONS;
  readonly page = signal<AuditPage | null>(null);
  readonly skip = signal(0);
  readonly error = signal('');
  readonly pageSize = 25;

  actor = '';
  action = '';
  from = '';
  to = '';

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api
      .audit({
        actor: this.actor.trim(),
        action: this.action,
        from: this.from ? `${this.from}T00:00:00Z` : undefined,
        to: this.to ? `${this.to}T23:59:59Z` : undefined,
        skip: this.skip(),
        take: this.pageSize,
      })
      .subscribe({
        next: (page) => {
          this.page.set(page);
          this.error.set('');
        },
        error: () => this.error.set('دریافت فعالیت‌ها ممکن نشد.'),
      });
  }

  apply(): void {
    this.skip.set(0);
    this.load();
  }

  reset(): void {
    this.actor = '';
    this.action = '';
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

  actionLabel(value: string): string {
    return ACTIONS.find((action) => action.value === value)?.label ?? value;
  }

  barWidth(count: number): number {
    const max = Math.max(...(this.page()?.stats.byAction ?? []).map((item) => item.count), 1);
    return Math.round((count / max) * 100);
  }
}
