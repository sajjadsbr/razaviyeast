import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, TenderAdmin } from '../../core/api/api-client';
import { ConfirmService } from '../../core/ui/confirm.service';
import { JalaliDateField } from '../../shared/jalali-date-field';

interface Draft {
  id: number | null;
  code: string;
  title: string;
  description: string;
  type: string;
  status: string;
  publishedAt: string;
  deadline: string;
  attachmentPath: string;
  isPublished: boolean;
  sortOrder: number;
}

function emptyDraft(): Draft {
  return {
    id: null,
    code: '',
    title: '',
    description: '',
    type: 'tender',
    status: 'open',
    publishedAt: new Date().toISOString().slice(0, 10),
    deadline: '',
    attachmentPath: '',
    isPublished: true,
    sortOrder: 0,
  };
}

@Component({
  selector: 'app-admin-tenders',
  imports: [FormsModule, JalaliDateField],
  template: `
    <header class="admin-head">
      <div>
        <h1>مزایدات و مناقصات</h1>
        <p class="admin-muted">مدیریت کامل اطلاعیه‌های مناقصه، مزایده، وضعیت و مهلت آن‌ها.</p>
      </div>
      <button class="admin-btn admin-btn--solid" type="button" (click)="startCreate()">مورد جدید</button>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    @if (draft(); as form) {
      <section class="admin-card">
        <h2 class="admin-section-title">{{ form.id ? 'ویرایش مورد' : 'مورد جدید' }}</h2>
        <div class="admin-form">
          <label class="admin-field">
            <span>کد</span>
            <input dir="ltr" [ngModel]="form.code" (ngModelChange)="patch('code', $event)" placeholder="RY-1405-01" />
          </label>
          <label class="admin-field">
            <span>نوع</span>
            <select [ngModel]="form.type" (ngModelChange)="patch('type', $event)">
              <option value="tender">مناقصه</option>
              <option value="auction">مزایده</option>
            </select>
          </label>
          <label class="admin-field">
            <span>وضعیت</span>
            <select [ngModel]="form.status" (ngModelChange)="patch('status', $event)">
              <option value="open">باز (در حال دریافت پیشنهاد)</option>
              <option value="closed">بسته / در حال بررسی</option>
              <option value="awarded">برگزار شده</option>
            </select>
          </label>
          <label class="admin-field">
            <span>ترتیب</span>
            <input type="number" dir="ltr" [ngModel]="form.sortOrder" (ngModelChange)="patch('sortOrder', +$event)" />
          </label>
          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.isPublished" (ngModelChange)="patch('isPublished', $event)" />
            نمایش در سایت
          </label>
          <label class="admin-field admin-field--wide">
            <span>عنوان *</span>
            <input [ngModel]="form.title" (ngModelChange)="patch('title', $event)" />
          </label>
          <label class="admin-field admin-field--wide">
            <span>شرح</span>
            <textarea rows="4" [ngModel]="form.description" (ngModelChange)="patch('description', $event)"></textarea>
          </label>
          <label class="admin-field">
            <span>تاریخ انتشار</span>
            <app-jalali-date-field
              label="تاریخ انتشار"
              [ngModel]="form.publishedAt"
              (ngModelChange)="patch('publishedAt', $event)"
            />
          </label>
          <label class="admin-field">
            <span>مهلت (اختیاری)</span>
            <div style="display: flex; gap: 0.35rem; align-items: center">
              <app-jalali-date-field
                label="مهلت"
                [ngModel]="form.deadline"
                (ngModelChange)="patch('deadline', $event)"
              />
              @if (form.deadline) {
                <button class="admin-btn" type="button" (click)="patch('deadline', '')">حذف</button>
              }
            </div>
          </label>
          <label class="admin-field admin-field--wide">
            <span>مسیر فایل پیوست (اختیاری)</span>
            <input dir="ltr" [ngModel]="form.attachmentPath" (ngModelChange)="patch('attachmentPath', $event)" />
          </label>
        </div>
        <div class="admin-actions" style="margin-top: 1rem">
          <button class="admin-btn admin-btn--solid" type="button" (click)="save()" [disabled]="busy()">
            {{ busy() ? 'در حال ذخیره…' : 'ذخیره' }}
          </button>
          <button class="admin-btn" type="button" (click)="draft.set(null)">انصراف</button>
        </div>
      </section>
    }

    <section class="admin-card">
      <div class="admin-form" style="margin-bottom: 0.8rem">
        <label class="admin-field">
          <span>جست‌وجو</span>
          <input [ngModel]="term()" (ngModelChange)="term.set($event)" placeholder="عنوان، کد یا شرح" />
        </label>
        <label class="admin-field">
          <span>نوع</span>
          <select [ngModel]="kind()" (ngModelChange)="kind.set($event)">
            <option value="all">همه</option>
            <option value="tender">مناقصه</option>
            <option value="auction">مزایده</option>
          </select>
        </label>
        <label class="admin-field">
          <span>وضعیت</span>
          <select [ngModel]="status()" (ngModelChange)="status.set($event)">
            <option value="all">همه</option>
            <option value="open">باز</option>
            <option value="closed">بسته</option>
            <option value="awarded">برگزار شده</option>
          </select>
        </label>
      </div>

      <div style="overflow-x: auto">
        <table class="admin-table">
          <thead>
            <tr>
              <th>عنوان</th>
              <th>کد</th>
              <th>نوع</th>
              <th>مهلت</th>
              <th>وضعیت</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (row of filtered(); track row.id) {
              <tr>
                <td>{{ row.title }}</td>
                <td dir="ltr">{{ row.code || '—' }}</td>
                <td>{{ row.type === 'auction' ? 'مزایده' : 'مناقصه' }}</td>
                <td dir="ltr">{{ row.deadline ? row.deadline.slice(0, 10) : '—' }}</td>
                <td>
                  <span class="admin-badge">{{ statusLabel(row.status) }}</span>
                </td>
                <td>
                  <button class="admin-btn" type="button" (click)="startEdit(row)">ویرایش</button>
                  <button class="admin-btn admin-btn--danger" type="button" (click)="remove(row)">حذف</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="admin-note">موردی ثبت نشده است.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class AdminTendersPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);

  readonly rows = signal<TenderAdmin[]>([]);
  readonly draft = signal<Draft | null>(null);
  readonly term = signal('');
  readonly kind = signal('all');
  readonly status = signal('all');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  constructor() {
    afterNextRender(() => this.load());
  }

  filtered(): TenderAdmin[] {
    const term = this.term().trim();
    const kind = this.kind();
    const status = this.status();
    return this.rows().filter((row) => {
      if (kind !== 'all' && row.type !== kind) return false;
      if (status !== 'all' && row.status !== status) return false;
      return !term || `${row.title} ${row.code} ${row.description ?? ''}`.includes(term);
    });
  }

  statusLabel(value: string): string {
    return value === 'open' ? 'باز' : value === 'awarded' ? 'برگزار شده' : 'بسته';
  }

  load(): void {
    this.api.tenders().subscribe({
      next: (rows) => this.rows.set(rows),
      error: () => this.error.set('دریافت فهرست ممکن نشد.'),
    });
  }

  startCreate(): void {
    this.error.set('');
    this.message.set('');
    this.draft.set(emptyDraft());
  }

  startEdit(row: TenderAdmin): void {
    this.error.set('');
    this.message.set('');
    this.draft.set({
      id: row.id,
      code: row.code,
      title: row.title,
      description: row.description ?? '',
      type: row.type,
      status: row.status,
      publishedAt: row.publishedAt.slice(0, 10),
      deadline: row.deadline ? row.deadline.slice(0, 10) : '',
      attachmentPath: row.attachmentPath ?? '',
      isPublished: row.isPublished,
      sortOrder: row.sortOrder,
    });
  }

  patch<K extends keyof Draft>(key: K, value: Draft[K]): void {
    this.draft.update((current) => (current ? { ...current, [key]: value } : current));
  }

  save(): void {
    const form = this.draft();
    if (!form) {
      return;
    }
    if (!form.title.trim()) {
      this.error.set('عنوان الزامی است.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.api
      .saveTender(form.id, {
        code: form.code.trim(),
        title: form.title.trim(),
        description: form.description || null,
        type: form.type,
        status: form.status,
        publishedAt: new Date(`${form.publishedAt}T08:00:00+03:30`).toISOString(),
        deadline: form.deadline ? new Date(`${form.deadline}T12:00:00+03:30`).toISOString() : null,
        attachmentPath: form.attachmentPath || null,
        isPublished: form.isPublished,
        sortOrder: Number(form.sortOrder) || 0,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.message.set('مورد ذخیره شد.');
          this.draft.set(null);
          this.load();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ذخیره ممکن نشد.');
        },
      });
  }

  async remove(row: TenderAdmin): Promise<void> {
    const ok = await this.confirm.ask(`«${row.title}» حذف شود؟`, {
      title: 'حذف مورد',
      confirmLabel: 'حذف',
    });
    if (!ok) {
      return;
    }
    this.api.deleteTender(row.id).subscribe({
      next: () => {
        this.message.set('مورد حذف شد.');
        this.load();
      },
      error: () => this.error.set('حذف ممکن نشد.'),
    });
  }
}
