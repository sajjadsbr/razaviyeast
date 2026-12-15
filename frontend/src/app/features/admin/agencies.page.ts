import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgencyAdmin, ApiClient } from '../../core/api/api-client';
import { ConfirmService } from '../../core/ui/confirm.service';
import { ImageField } from '../../shared/image-field';

interface Draft {
  id: number | null;
  name: string;
  province: string;
  city: string;
  phone: string;
  address: string;
  website: string;
  imagePath: string;
  isForeign: boolean;
  sortOrder: number;
  isPublished: boolean;
}

function emptyDraft(): Draft {
  return {
    id: null,
    name: '',
    province: '',
    city: '',
    phone: '',
    address: '',
    website: '',
    imagePath: '',
    isForeign: false,
    sortOrder: 0,
    isPublished: true,
  };
}

/** Domestic and foreign agencies shown on the public site. */
@Component({
  selector: 'app-admin-agencies',
  imports: [FormsModule, ImageField],
  template: `
    <header class="admin-head">
      <div>
        <h1>نمایندگی‌ها</h1>
        <p class="admin-note">فهرست نمایندگی‌های داخلی و خارجی که در سایت نمایش داده می‌شود.</p>
      </div>
      <button class="admin-btn admin-btn--solid" type="button" (click)="startCreate()">
        + نمایندگی جدید
      </button>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    @if (draft(); as form) {
      <section class="admin-card">
        <h2 style="font-size: 1.05rem; margin-top: 0">
          {{ form.id ? 'ویرایش نمایندگی' : 'افزودن نمایندگی' }}
        </h2>

        <div class="admin-form">
          <label class="admin-field admin-field--wide">
            <span>نام نمایندگی</span>
            <input [ngModel]="form.name" (ngModelChange)="patch('name', $event)" />
          </label>

          <label class="admin-field">
            <span>استان / کشور</span>
            <input [ngModel]="form.province" (ngModelChange)="patch('province', $event)" />
          </label>

          <label class="admin-field">
            <span>شهر</span>
            <input [ngModel]="form.city" (ngModelChange)="patch('city', $event)" />
          </label>

          <label class="admin-field">
            <span>تلفن</span>
            <input dir="ltr" [ngModel]="form.phone" (ngModelChange)="patch('phone', $event)" />
          </label>

          <label class="admin-field">
            <span>وب‌سایت</span>
            <input dir="ltr" [ngModel]="form.website" (ngModelChange)="patch('website', $event)" />
          </label>

          <label class="admin-field admin-field--wide">
            <span>نشانی</span>
            <input [ngModel]="form.address" (ngModelChange)="patch('address', $event)" />
          </label>

          <div class="admin-field admin-field--wide">
            <span>تصویر نمایندگی</span>
            <app-image-field [ngModel]="form.imagePath" (ngModelChange)="patch('imagePath', $event)" />
          </div>

          <label class="admin-field">
            <span>ترتیب</span>
            <input type="number" [ngModel]="form.sortOrder" (ngModelChange)="patch('sortOrder', +$event)" />
          </label>

          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.isPublished" (ngModelChange)="patch('isPublished', $event)" />
            نمایش در سایت
          </label>

          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.isForeign" (ngModelChange)="patch('isForeign', $event)" />
            نمایندگی خارجی
          </label>
        </div>

        <div style="display: flex; gap: 0.5rem; margin-top: 1rem">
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
          <input [ngModel]="term()" (ngModelChange)="term.set($event)" placeholder="نام، استان یا شهر" />
        </label>
        <label class="admin-field">
          <span>نوع</span>
          <select [ngModel]="kind()" (ngModelChange)="kind.set($event)">
            <option value="all">همه</option>
            <option value="domestic">داخلی</option>
            <option value="foreign">خارجی</option>
          </select>
        </label>
      </div>

      <div style="overflow-x: auto">
        <table class="admin-table">
          <thead>
            <tr>
              <th>نام</th>
              <th>استان / کشور</th>
              <th>شهر</th>
              <th>تلفن</th>
              <th>نوع</th>
              <th>وضعیت</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (row of filtered(); track row.id) {
              <tr>
                <td>{{ row.name }}</td>
                <td>{{ row.province }}</td>
                <td>{{ row.city }}</td>
                <td dir="ltr" style="text-align: right">{{ row.phone }}</td>
                <td>{{ row.isForeign ? 'خارجی' : 'داخلی' }}</td>
                <td>
                  <span class="admin-pill" [class.admin-pill--off]="!row.isPublished">
                    {{ row.isPublished ? 'نمایش' : 'پنهان' }}
                  </span>
                </td>
                <td>
                  <div style="display: flex; gap: 0.3rem; justify-content: flex-end">
                    <button class="admin-btn" type="button" (click)="startEdit(row)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="remove(row)">
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="7" class="admin-note">نمایندگی‌ای ثبت نشده است.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class AdminAgenciesPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);

  readonly rows = signal<AgencyAdmin[]>([]);
  readonly draft = signal<Draft | null>(null);
  readonly term = signal('');
  readonly kind = signal('all');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  readonly filtered = computed(() => {
    const term = this.term().trim();
    const kind = this.kind();
    return this.rows().filter((row) => {
      if (kind === 'domestic' && row.isForeign) {
        return false;
      }
      if (kind === 'foreign' && !row.isForeign) {
        return false;
      }
      return !term || `${row.name} ${row.province} ${row.city}`.includes(term);
    });
  });

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.agencies().subscribe({
      next: (rows) => this.rows.set(rows),
      error: () => this.error.set('دریافت نمایندگی‌ها ممکن نشد.'),
    });
  }

  startCreate(): void {
    this.error.set('');
    this.message.set('');
    this.draft.set(emptyDraft());
  }

  startEdit(row: AgencyAdmin): void {
    this.error.set('');
    this.message.set('');
    this.draft.set({
      id: row.id,
      name: row.name,
      province: row.province,
      city: row.city,
      phone: row.phone ?? '',
      address: row.address ?? '',
      website: row.website ?? '',
      imagePath: row.imagePath ?? '',
      isForeign: row.isForeign,
      sortOrder: row.sortOrder,
      isPublished: row.isPublished,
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
    if (!form.name.trim()) {
      this.error.set('نام نمایندگی را وارد کنید.');
      return;
    }

    this.busy.set(true);
    this.error.set('');

    this.api
      .saveAgency(form.id, {
        name: form.name.trim(),
        province: form.province.trim(),
        city: form.city.trim(),
        phone: form.phone || null,
        address: form.address || null,
        website: form.website || null,
        imagePath: form.imagePath || null,
        isForeign: form.isForeign,
        sortOrder: Number(form.sortOrder) || 0,
        isPublished: form.isPublished,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.message.set('نمایندگی ذخیره شد.');
          this.draft.set(null);
          this.load();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ذخیره نمایندگی ممکن نشد.');
        },
      });
  }

  async remove(row: AgencyAdmin): Promise<void> {
    const ok = await this.confirm.ask(`نمایندگی «${row.name}» حذف شود؟`, {
      title: 'حذف نمایندگی',
      confirmLabel: 'حذف نمایندگی',
    });
    if (!ok) {
      return;
    }

    this.api.deleteAgency(row.id).subscribe({
      next: () => {
        this.message.set('نمایندگی حذف شد.');
        this.load();
      },
      error: () => this.error.set('حذف نمایندگی ممکن نشد.'),
    });
  }
}
