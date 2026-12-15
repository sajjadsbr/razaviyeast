import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmService } from '../../core/ui/confirm.service';
import { IconField } from '../../shared/icon-field';
import { ApiClient, MenuItemAdmin } from '../../core/api/api-client';

interface Draft {
  id: number | null;
  location: 'Header' | 'Footer';
  parentId: number | null;
  label: string;
  path: string;
  icon: string;
  description: string;
  sortOrder: number;
  isPublished: boolean;
  isExternal: boolean;
  highlight: boolean;
}

const ICONS = [
  'home', 'info', 'package', 'tag', 'map-pin', 'globe', 'award', 'news', 'chart',
  'mail', 'grid', 'file', 'image', 'pen', 'help', 'message', 'users', 'star',
  'shield', 'phone', 'location', 'leaf', 'factory', 'truck', 'external',
];

function emptyDraft(): Draft {
  return {
    id: null,
    location: 'Header',
    parentId: null,
    label: '',
    path: '/',
    icon: '',
    description: '',
    sortOrder: 0,
    isPublished: true,
    isExternal: false,
    highlight: false,
  };
}

/** Full control over the header and footer menu trees. */
@Component({
  selector: 'app-admin-menus',
  imports: [FormsModule, IconField],
  template: `
    <header class="admin-head">
      <div>
        <h1>منوهای سایت</h1>
        <p class="admin-note">ترتیب، عنوان، نشانی و زیرمنوها را از همین‌جا مدیریت کنید.</p>
      </div>
      <button class="admin-btn admin-btn--solid" type="button" (click)="startCreate()">
        + آیتم جدید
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
          {{ form.id ? 'ویرایش آیتم منو' : 'افزودن آیتم منو' }}
        </h2>

        <div class="admin-form">
          <label class="admin-field">
            <span>محل نمایش</span>
            <select [ngModel]="form.location" (ngModelChange)="patch('location', $event)">
              <option value="Header">منوی اصلی (هدر)</option>
              <option value="Footer">فوتر</option>
            </select>
          </label>

          <label class="admin-field">
            <span>زیرمجموعه</span>
            <select
              [ngModel]="form.parentId"
              (ngModelChange)="patch('parentId', $event === null || $event === '' ? null : +$event)"
            >
              <option [ngValue]="null">— بدون والد (آیتم اصلی) —</option>
              @for (parent of possibleParents(form); track parent.id) {
                <option [ngValue]="parent.id">{{ parent.label }}</option>
              }
            </select>
          </label>

          <label class="admin-field">
            <span>عنوان</span>
            <input [ngModel]="form.label" (ngModelChange)="patch('label', $event)" />
          </label>

          <label class="admin-field">
            <span>نشانی</span>
            <input dir="ltr" [ngModel]="form.path" (ngModelChange)="patch('path', $event)" placeholder="/products" />
          </label>

          <label class="admin-field">
            <span>آیکون</span>
            <app-icon-field [ngModel]="form.icon" (ngModelChange)="patch('icon', $event)" />
          </label>

          <label class="admin-field">
            <span>ترتیب</span>
            <input type="number" [ngModel]="form.sortOrder" (ngModelChange)="patch('sortOrder', +$event)" />
          </label>

          <label class="admin-field admin-field--wide">
            <span>توضیح کوتاه (اختیاری)</span>
            <input [ngModel]="form.description" (ngModelChange)="patch('description', $event)" />
          </label>

          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.isPublished" (ngModelChange)="patch('isPublished', $event)" />
            نمایش در سایت
          </label>

          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.isExternal" (ngModelChange)="patch('isExternal', $event)" />
            لینک خارجی
          </label>

          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.highlight" (ngModelChange)="patch('highlight', $event)" />
            برجسته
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

    @for (group of groups(); track group.key) {
      <section class="admin-card">
        <h2 style="font-size: 1.05rem; margin-top: 0">{{ group.label }}</h2>
        <table class="admin-table">
          <thead>
            <tr>
              <th>عنوان</th>
              <th>نشانی</th>
              <th>والد</th>
              <th>ترتیب</th>
              <th>وضعیت</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (item of group.items; track item.id) {
              <tr>
                <td>
                  @if (item.parentId) {
                    <span class="admin-note">↳ </span>
                  }
                  {{ item.label }}
                </td>
                <td dir="ltr" style="text-align: right">{{ item.path }}</td>
                <td>{{ parentLabel(item.parentId) }}</td>
                <td>{{ item.sortOrder }}</td>
                <td>
                  <span class="admin-pill" [class.admin-pill--off]="!item.isPublished">
                    {{ item.isPublished ? 'نمایش' : 'پنهان' }}
                  </span>
                </td>
                <td>
                  <div style="display: flex; gap: 0.3rem; justify-content: flex-end">
                    <button class="admin-btn" type="button" (click)="startEdit(item)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="remove(item)">
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="admin-note">آیتمی ثبت نشده است.</td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    }
  `,
})
export class AdminMenusPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);

  readonly icons = ICONS;
  readonly items = signal<MenuItemAdmin[]>([]);
  readonly draft = signal<Draft | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  readonly groups = computed(() => [
    {
      key: 'header',
      label: 'منوی اصلی سایت',
      items: this.items().filter((item) => item.location === 'Header'),
    },
    {
      key: 'footer',
      label: 'منوی فوتر',
      items: this.items().filter((item) => item.location === 'Footer'),
    },
  ]);

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.menuItems().subscribe({
      next: (rows) => this.items.set(rows),
      error: () => this.error.set('دریافت منوها ممکن نشد. دوباره تلاش کنید.'),
    });
  }

  startCreate(): void {
    this.message.set('');
    this.error.set('');
    this.draft.set(emptyDraft());
  }

  startEdit(item: MenuItemAdmin): void {
    this.message.set('');
    this.error.set('');
    this.draft.set({
      id: item.id,
      location: item.location,
      parentId: item.parentId ?? null,
      label: item.label,
      path: item.path,
      icon: item.icon ?? '',
      description: item.description ?? '',
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
      isExternal: item.isExternal,
      highlight: item.highlight,
    });
  }

  patch<K extends keyof Draft>(key: K, value: Draft[K]): void {
    this.draft.update((current) => (current ? { ...current, [key]: value } : current));
  }

  possibleParents(form: Draft): MenuItemAdmin[] {
    return this.items().filter(
      (item) => item.location === form.location && item.id !== form.id && !item.parentId,
    );
  }

  parentLabel(parentId?: number | null): string {
    if (!parentId) {
      return '—';
    }
    return this.items().find((item) => item.id === parentId)?.label ?? '—';
  }

  save(): void {
    const form = this.draft();
    if (!form) {
      return;
    }

    if (!form.label.trim()) {
      this.error.set('عنوان آیتم را وارد کنید.');
      return;
    }

    this.busy.set(true);
    this.error.set('');

    this.api
      .saveMenuItem(form.id, {
        location: form.location,
        parentId: form.parentId,
        label: form.label.trim(),
        path: form.path.trim() || '/',
        icon: form.icon || null,
        description: form.description || null,
        sortOrder: Number(form.sortOrder) || 0,
        isPublished: form.isPublished,
        isExternal: form.isExternal,
        highlight: form.highlight,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.message.set('منو ذخیره شد.');
          this.draft.set(null);
          this.load();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ذخیره منو ممکن نشد.');
        },
      });
  }

  async remove(item: MenuItemAdmin): Promise<void> {
    const ok = await this.confirm.ask(`آیتم «${item.label}» حذف شود؟ زیرمنوها به سطح اول منتقل می‌شوند.`, {
      title: 'حذف آیتم منو',
      confirmLabel: 'حذف',
    });
    if (!ok) {
      return;
    }

    this.api.deleteMenuItem(item.id).subscribe({
      next: () => {
        this.message.set('آیتم حذف شد.');
        this.load();
      },
      error: () => this.error.set('حذف آیتم ممکن نشد.'),
    });
  }
}
