import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiClient, ProductAdmin, ProductTranslation } from '../../core/api/api-client';
import { ConfirmService } from '../../core/ui/confirm.service';
import { ImageField } from '../../shared/image-field';

const CATEGORIES = [
  { value: 1, label: 'خمیرمایه خشک' },
  { value: 2, label: 'خمیرمایه تازه' },
  { value: 3, label: 'بهبوددهنده نان' },
  { value: 4, label: 'مخمرهای غیرنانی' },
];

@Component({
  selector: 'app-admin-products',
  imports: [ReactiveFormsModule, ImageField],
  template: `
    <header class="admin-head">
      <h1>محصولات</h1>
      <button class="admin-btn admin-btn--solid" type="button" (click)="startCreate()">
        محصول جدید
      </button>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }

    @if (editing()) {
      <section class="admin-card">
        <h2 style="font-size: 1.05rem; margin-top: 0">
          {{ editingId() ? 'ویرایش محصول' : 'محصول جدید' }}
        </h2>

        <form class="admin-form" [formGroup]="form" (ngSubmit)="save()">
          <label class="admin-field">
            <span>نشانی (slug)</span>
            <input formControlName="slug" dir="ltr" />
          </label>
          <label class="admin-field">
            <span>برند</span>
            <input formControlName="brand" />
          </label>
          <label class="admin-field">
            <span>دسته</span>
            <select formControlName="category">
              @for (category of categories; track category.value) {
                <option [ngValue]="category.value">{{ category.label }}</option>
              }
            </select>
          </label>
          <label class="admin-field">
            <span>بسته‌بندی</span>
            <input formControlName="package" />
          </label>
          <label class="admin-field">
            <span>ماندگاری</span>
            <input formControlName="shelfLife" />
          </label>
          <label class="admin-field">
            <span>شرایط نگهداری</span>
            <input formControlName="storage" />
          </label>
          <label class="admin-field">
            <span>مقدار مصرف</span>
            <input formControlName="dosage" />
          </label>
          <label class="admin-field">
            <span>کد کالا</span>
            <input formControlName="code" dir="ltr" />
          </label>
          <div class="admin-field admin-field--wide">
            <span>تصویر محصول</span>
            <app-image-field formControlName="imagePath" />
          </div>
          <label class="admin-field">
            <span>ترتیب نمایش</span>
            <input formControlName="sortOrder" type="number" />
          </label>
          <label class="admin-check" style="align-self: end">
            <input formControlName="isPublished" type="checkbox" />
            نمایش در سایت
          </label>

          <label class="admin-field admin-field--wide">
            <span>نام فارسی *</span>
            <input formControlName="faName" />
          </label>
          <label class="admin-field admin-field--wide">
            <span>خلاصه فارسی</span>
            <textarea formControlName="faSummary" rows="2"></textarea>
          </label>
          <label class="admin-field admin-field--wide">
            <span>توضیح فارسی</span>
            <textarea formControlName="faDescription" rows="4"></textarea>
          </label>

          <div class="admin-field--wide" style="display: flex; gap: 0.6rem">
            <button class="admin-btn admin-btn--solid" type="submit" [disabled]="busy()">ذخیره</button>
            <button class="admin-btn" type="button" (click)="cancel()">انصراف</button>
          </div>
        </form>
      </section>
    }

    <section class="admin-card">
      <table class="admin-table">
        <thead>
          <tr>
            <th>نام</th>
            <th>نشانی</th>
            <th>دسته</th>
            <th>وضعیت</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (product of products(); track product.id) {
            <tr>
              <td>{{ faName(product) }}</td>
              <td dir="ltr">{{ product.slug }}</td>
              <td>{{ categoryLabel(product.category) }}</td>
              <td>
                <span class="admin-badge">{{ product.isPublished ? 'منتشرشده' : 'پیش‌نویس' }}</span>
              </td>
              <td style="white-space: nowrap">
                <button class="admin-btn" type="button" (click)="startEdit(product)">ویرایش</button>
                <button class="admin-btn admin-btn--danger" type="button" (click)="remove(product)">
                  حذف
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class AdminProductsPage {
  private readonly api = inject(ApiClient);
  private readonly fb = inject(FormBuilder);
  private readonly confirm = inject(ConfirmService);

  readonly categories = CATEGORIES;
  readonly products = signal<ProductAdmin[]>([]);
  readonly editing = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  private original: ProductTranslation[] = [];

  readonly form = this.fb.nonNullable.group({
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    brand: [''],
    category: [1],
    package: [''],
    shelfLife: [''],
    storage: [''],
    dosage: [''],
    code: [''],
    imagePath: [''],
    isPublished: [true],
    sortOrder: [0],
    faName: ['', Validators.required],
    faSummary: [''],
    faDescription: [''],
  });

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.products().subscribe({
      next: (products) => this.products.set(products),
      error: () => this.error.set('دریافت محصولات از سرور ممکن نشد.'),
    });
  }

  faName(product: ProductAdmin): string {
    return product.translations.find((translation) => translation.languageCode === 'fa')?.name ?? product.slug;
  }

  categoryLabel(value: number): string {
    return CATEGORIES.find((category) => category.value === value)?.label ?? '—';
  }

  startCreate(): void {
    this.editingId.set(null);
    this.original = [];
    this.form.reset({
      slug: '',
      brand: '',
      category: 1,
      package: '',
      shelfLife: '',
      storage: '',
      dosage: '',
      code: '',
      imagePath: '',
      isPublished: true,
      sortOrder: this.products().length + 1,
      faName: '',
      faSummary: '',
      faDescription: '',
    });
    this.editing.set(true);
  }

  startEdit(product: ProductAdmin): void {
    const fa = product.translations.find((translation) => translation.languageCode === 'fa');
    this.editingId.set(product.id);
    this.original = product.translations;
    this.form.reset({
      slug: product.slug,
      brand: product.brand ?? '',
      category: product.category,
      package: product.package ?? '',
      shelfLife: product.shelfLife ?? '',
      storage: product.storage ?? '',
      dosage: product.dosage ?? '',
      code: product.code ?? '',
      imagePath: product.imagePath ?? '',
      isPublished: product.isPublished,
      sortOrder: product.sortOrder,
      faName: fa?.name ?? '',
      faSummary: fa?.summary ?? '',
      faDescription: fa?.description ?? '',
    });
    this.editing.set(true);
  }

  cancel(): void {
    this.editing.set(false);
    this.error.set('');
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const translations: ProductTranslation[] = [
      {
        languageCode: 'fa',
        name: value.faName,
        summary: value.faSummary,
        description: value.faDescription || null,
      },
      ...this.original.filter((translation) => translation.languageCode !== 'fa'),
    ];

    const input = {
      slug: value.slug,
      brand: value.brand || null,
      category: value.category,
      package: value.package || null,
      shelfLife: value.shelfLife || null,
      storage: value.storage || null,
      dosage: value.dosage || null,
      code: value.code || null,
      imagePath: value.imagePath || null,
      isPublished: value.isPublished,
      sortOrder: value.sortOrder,
      translations,
    };

    this.busy.set(true);
    this.error.set('');
    const id = this.editingId();
    const onSaved = {
      next: () => {
        this.busy.set(false);
        this.editing.set(false);
        this.load();
      },
      error: (error: unknown) => {
        this.busy.set(false);
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'ذخیره محصول ممکن نشد.');
      },
    };

    if (id) {
      this.api.updateProduct(id, input).subscribe(onSaved);
    } else {
      this.api.createProduct(input).subscribe(onSaved);
    }
  }

  async remove(product: ProductAdmin): Promise<void> {
    const ok = await this.confirm.ask(`محصول «${this.faName(product)}» حذف شود؟`, {
      title: 'حذف محصول',
      confirmLabel: 'حذف محصول',
    });
    if (!ok) {
      return;
    }

    this.api.deleteProduct(product.id).subscribe({ next: () => this.load() });
  }
}
