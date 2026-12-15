import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, BlogAdmin, BlogTranslation } from '../../core/api/api-client';
import { ConfirmService } from '../../core/ui/confirm.service';
import { ImageField } from '../../shared/image-field';
import { JalaliDateField } from '../../shared/jalali-date-field';

interface Draft {
  id: number | null;
  slug: string;
  category: string;
  imagePath: string;
  publishedAt: string;
  isPublished: boolean;
  sortOrder: number;
  title: string;
  summary: string;
  body: string;
}

function emptyDraft(): Draft {
  return {
    id: null,
    slug: '',
    category: '',
    imagePath: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    isPublished: true,
    sortOrder: 0,
    title: '',
    summary: '',
    body: '',
  };
}

@Component({
  selector: 'app-admin-blog',
  imports: [FormsModule, ImageField, JalaliDateField],
  template: `
    <header class="admin-head">
      <div>
        <h1>مقالات و بلاگ</h1>
        <p class="admin-muted">مقاله‌های تخصصی خمیرمایه، نان و صنعت غذایی.</p>
      </div>
      <button class="admin-btn admin-btn--solid" type="button" (click)="startCreate()">مقاله جدید</button>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    @if (draft(); as form) {
      <section class="admin-card">
        <h2 class="admin-section-title">{{ form.id ? 'ویرایش مقاله' : 'مقاله جدید' }}</h2>
        <div class="admin-form">
          <label class="admin-field">
            <span>نشانی (slug)</span>
            <input dir="ltr" [ngModel]="form.slug" (ngModelChange)="patch('slug', $event)" />
          </label>
          <label class="admin-field">
            <span>دسته‌بندی</span>
            <input [ngModel]="form.category" (ngModelChange)="patch('category', $event)" placeholder="خمیرمایه، نگهداری، …" />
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
            <span>ترتیب</span>
            <input type="number" dir="ltr" [ngModel]="form.sortOrder" (ngModelChange)="patch('sortOrder', +$event)" />
          </label>
          <label class="admin-check">
            <input type="checkbox" [ngModel]="form.isPublished" (ngModelChange)="patch('isPublished', $event)" />
            منتشر شود
          </label>
          <div class="admin-field admin-field--wide">
            <span>تصویر مقاله</span>
            <app-image-field [ngModel]="form.imagePath" (ngModelChange)="patch('imagePath', $event)" />
          </div>
          <label class="admin-field admin-field--wide">
            <span>عنوان فارسی *</span>
            <input [ngModel]="form.title" (ngModelChange)="patch('title', $event)" />
          </label>
          <label class="admin-field admin-field--wide">
            <span>خلاصه</span>
            <textarea rows="2" [ngModel]="form.summary" (ngModelChange)="patch('summary', $event)"></textarea>
          </label>
          <label class="admin-field admin-field--wide">
            <span>متن کامل</span>
            <textarea rows="8" [ngModel]="form.body" (ngModelChange)="patch('body', $event)"></textarea>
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
          <input [ngModel]="term()" (ngModelChange)="term.set($event)" placeholder="عنوان، دسته یا نشانی" />
        </label>
      </div>
      <div style="overflow-x: auto">
        <table class="admin-table">
          <thead>
            <tr>
              <th>عنوان</th>
              <th>دسته</th>
              <th>تاریخ</th>
              <th>وضعیت</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (post of filtered(); track post.id) {
              <tr>
                <td>{{ titleOf(post) }}</td>
                <td>{{ post.category ?? '—' }}</td>
                <td dir="ltr">{{ post.publishedAt.slice(0, 10) }}</td>
                <td>
                  <span class="admin-badge">{{ post.isPublished ? 'منتشرشده' : 'پیش‌نویس' }}</span>
                </td>
                <td>
                  <button class="admin-btn" type="button" (click)="startEdit(post)">ویرایش</button>
                  <button class="admin-btn admin-btn--danger" type="button" (click)="remove(post)">حذف</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="admin-note">مقاله‌ای ثبت نشده است.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class AdminBlogPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);

  readonly posts = signal<BlogAdmin[]>([]);
  readonly draft = signal<Draft | null>(null);
  readonly term = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  constructor() {
    afterNextRender(() => this.load());
  }

  filtered(): BlogAdmin[] {
    const term = this.term().trim();
    if (!term) {
      return this.posts();
    }
    return this.posts().filter((post) =>
      `${this.titleOf(post)} ${post.category ?? ''} ${post.slug}`.includes(term),
    );
  }

  titleOf(post: BlogAdmin): string {
    return post.translations.find((t) => t.languageCode === 'fa')?.title ?? post.slug;
  }

  load(): void {
    this.api.blogPosts().subscribe({
      next: (rows) => this.posts.set(rows),
      error: () => this.error.set('دریافت مقاله‌ها ممکن نشد.'),
    });
  }

  startCreate(): void {
    this.error.set('');
    this.message.set('');
    this.draft.set(emptyDraft());
  }

  startEdit(post: BlogAdmin): void {
    const fa = post.translations.find((t) => t.languageCode === 'fa');
    this.error.set('');
    this.message.set('');
    this.draft.set({
      id: post.id,
      slug: post.slug,
      category: post.category ?? '',
      imagePath: post.imagePath ?? '',
      publishedAt: post.publishedAt.slice(0, 10),
      isPublished: post.isPublished,
      sortOrder: post.sortOrder,
      title: fa?.title ?? '',
      summary: fa?.summary ?? '',
      body: fa?.body ?? '',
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
    if (!/^[a-z0-9-]+$/.test(form.slug) || !form.title.trim()) {
      this.error.set('نشانی لاتین با خط تیره و عنوان فارسی الزامی است.');
      return;
    }
    const existing = this.posts().find((p) => p.id === form.id);
    const otherTranslations: BlogTranslation[] = (existing?.translations ?? []).filter(
      (t) => t.languageCode !== 'fa',
    );
    const translations: BlogTranslation[] = [
      {
        languageCode: 'fa',
        title: form.title.trim(),
        summary: form.summary.trim(),
        body: form.body || null,
      },
      ...otherTranslations,
    ];
    this.busy.set(true);
    this.error.set('');
    this.api
      .saveBlogPost(form.id, {
        slug: form.slug.trim(),
        category: form.category || null,
        imagePath: form.imagePath || null,
        publishedAt: new Date(`${form.publishedAt}T08:00:00+03:30`).toISOString(),
        isPublished: form.isPublished,
        sortOrder: Number(form.sortOrder) || 0,
        viewCount: existing?.viewCount ?? 0,
        translations,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.message.set('مقاله ذخیره شد.');
          this.draft.set(null);
          this.load();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ذخیره مقاله ممکن نشد.');
        },
      });
  }

  async remove(post: BlogAdmin): Promise<void> {
    const ok = await this.confirm.ask(`مقاله «${this.titleOf(post)}» حذف شود؟`, {
      title: 'حذف مقاله',
      confirmLabel: 'حذف',
    });
    if (!ok) {
      return;
    }
    this.api.deleteBlogPost(post.id).subscribe({
      next: () => {
        this.message.set('مقاله حذف شد.');
        this.load();
      },
      error: () => this.error.set('حذف مقاله ممکن نشد.'),
    });
  }
}
