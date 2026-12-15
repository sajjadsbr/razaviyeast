import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiClient, NewsAdmin, NewsTranslation } from '../../core/api/api-client';
import { ConfirmService } from '../../core/ui/confirm.service';
import { ImageField } from '../../shared/image-field';
import { JalaliDateField } from '../../shared/jalali-date-field';

@Component({
  selector: 'app-admin-news',
  imports: [ReactiveFormsModule, ImageField, JalaliDateField],
  template: `
    <header class="admin-head">
      <h1>اخبار و اطلاعیه‌ها</h1>
      <button class="admin-btn admin-btn--solid" type="button" (click)="startCreate()">خبر جدید</button>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }

    @if (editing()) {
      <section class="admin-card">
        <h2 style="font-size: 1.05rem; margin-top: 0">
          {{ editingId() ? 'ویرایش خبر' : 'خبر جدید' }}
        </h2>

        <form class="admin-form" [formGroup]="form" (ngSubmit)="save()">
          <label class="admin-field">
            <span>نشانی (slug)</span>
            <input formControlName="slug" dir="ltr" />
          </label>
          <div class="admin-field">
            <span>تاریخ انتشار</span>
            <app-jalali-date-field formControlName="publishedAt" label="تاریخ انتشار" />
          </div>
          <div class="admin-field admin-field--wide">
            <span>تصویر خبر</span>
            <app-image-field formControlName="imagePath" />
          </div>
          <label class="admin-check">
            <input formControlName="isPublished" type="checkbox" />
            منتشر شود
          </label>
          <label class="admin-check">
            <input formControlName="isHighlighted" type="checkbox" />
            خبر شاخص
          </label>

          <label class="admin-field admin-field--wide">
            <span>عنوان فارسی *</span>
            <input formControlName="faTitle" />
          </label>
          <label class="admin-field admin-field--wide">
            <span>خلاصه فارسی</span>
            <textarea formControlName="faSummary" rows="3"></textarea>
          </label>
          <label class="admin-field admin-field--wide">
            <span>متن کامل فارسی</span>
            <textarea formControlName="faBody" rows="6"></textarea>
          </label>

          <div class="admin-field--wide" style="display: flex; gap: 0.6rem">
            <button class="admin-btn admin-btn--solid" type="submit" [disabled]="busy()">ذخیره</button>
            <button class="admin-btn" type="button" (click)="editing.set(false)">انصراف</button>
          </div>
        </form>
      </section>
    }

    <section class="admin-card">
      <table class="admin-table">
        <thead>
          <tr>
            <th>عنوان</th>
            <th>تاریخ</th>
            <th>وضعیت</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (item of news(); track item.id) {
            <tr>
              <td>{{ title(item) }}</td>
              <td dir="ltr">{{ item.publishedAt.slice(0, 10) }}</td>
              <td>
                <span class="admin-badge">{{ item.isPublished ? 'منتشرشده' : 'پیش‌نویس' }}</span>
              </td>
              <td style="white-space: nowrap">
                <button class="admin-btn" type="button" (click)="startEdit(item)">ویرایش</button>
                <button class="admin-btn admin-btn--danger" type="button" (click)="remove(item)">حذف</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class AdminNewsPage {
  private readonly api = inject(ApiClient);
  private readonly fb = inject(FormBuilder);
  private readonly confirm = inject(ConfirmService);

  readonly news = signal<NewsAdmin[]>([]);
  readonly editing = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  private original: NewsTranslation[] = [];

  readonly form = this.fb.nonNullable.group({
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    publishedAt: [new Date().toISOString().slice(0, 10), Validators.required],
    imagePath: [''],
    isPublished: [true],
    isHighlighted: [false],
    faTitle: ['', Validators.required],
    faSummary: [''],
    faBody: [''],
  });

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.news().subscribe({
      next: (news) => this.news.set(news),
      error: () => this.error.set('دریافت اخبار از سرور ممکن نشد.'),
    });
  }

  title(item: NewsAdmin): string {
    return item.translations.find((translation) => translation.languageCode === 'fa')?.title ?? item.slug;
  }

  startCreate(): void {
    this.editingId.set(null);
    this.original = [];
    this.form.reset({
      slug: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      imagePath: '',
      isPublished: true,
      isHighlighted: false,
      faTitle: '',
      faSummary: '',
      faBody: '',
    });
    this.editing.set(true);
  }

  startEdit(item: NewsAdmin): void {
    const fa = item.translations.find((translation) => translation.languageCode === 'fa');
    this.editingId.set(item.id);
    this.original = item.translations;
    this.form.reset({
      slug: item.slug,
      publishedAt: item.publishedAt.slice(0, 10),
      imagePath: item.imagePath ?? '',
      isPublished: item.isPublished,
      isHighlighted: item.isHighlighted,
      faTitle: fa?.title ?? '',
      faSummary: fa?.summary ?? '',
      faBody: fa?.body ?? '',
    });
    this.editing.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const translations: NewsTranslation[] = [
      {
        languageCode: 'fa',
        title: value.faTitle,
        summary: value.faSummary,
        body: value.faBody || null,
      },
      ...this.original.filter((translation) => translation.languageCode !== 'fa'),
    ];

    const input = {
      slug: value.slug,
      publishedAt: new Date(`${value.publishedAt}T00:00:00Z`).toISOString(),
      isHighlighted: value.isHighlighted,
      isPublished: value.isPublished,
      imagePath: value.imagePath || null,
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
        this.error.set(body?.message ?? 'ذخیره خبر ممکن نشد.');
      },
    };

    if (id) {
      this.api.updateNews(id, input).subscribe(onSaved);
    } else {
      this.api.createNews(input).subscribe(onSaved);
    }
  }

  async remove(item: NewsAdmin): Promise<void> {
    const ok = await this.confirm.ask(`خبر «${this.title(item)}» حذف شود؟`, {
      title: 'حذف خبر',
      confirmLabel: 'حذف خبر',
    });
    if (!ok) {
      return;
    }

    this.api.deleteNews(item.id).subscribe({ next: () => this.load() });
  }
}
