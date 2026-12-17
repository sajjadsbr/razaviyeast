import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmService } from '../../core/ui/confirm.service';
import { AuthStore } from '../../core/auth/auth.store';
import { ImageField } from '../../shared/image-field';
import {
  ApiClient,
  AwardAdmin,
  ContentTranslation,
  FooterAdmin,
  PageAdmin,
  PersonAdmin,
  SiteSettings,
  StockGroupAdmin,
  StockItemAdmin,
} from '../../core/api/api-client';

type Tab = 'awards' | 'people' | 'stock' | 'pages' | 'footer' | 'settings';
type EditorKind = 'award' | 'person' | 'stock' | 'page' | null;

const LOCALES = [
  { code: 'fa', label: 'فارسی' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'ru', label: 'Русский' },
];

function blankTranslations(): ContentTranslation[] {
  return LOCALES.map((locale) => ({
    languageCode: locale.code,
    title: '',
    subtitle: '',
    body: '',
  }));
}

@Component({
  selector: 'app-admin-content',
  imports: [FormsModule, ImageField],
  template: `
    <header class="admin-head">
      <h1>مدیریت محتوا</h1>
      <div style="display: flex; gap: 0.4rem; flex-wrap: wrap">
        @for (item of tabs; track item.value) {
          <button
            class="admin-btn"
            [class.admin-btn--solid]="tab() === item.value"
            type="button"
            (click)="openTab(item.value)"
          >
            {{ item.label }}
          </button>
        }
      </div>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    @if (kind()) {
      <section class="admin-card">
        <h2 style="font-size: 1.05rem; margin-top: 0">
          {{ editId() ? 'ویرایش' : 'افزودن' }} — {{ kindLabel(kind()) }}
        </h2>

        <div class="admin-form">
          @if (kind() === 'award') {
            <label class="admin-field">
              <span>سال</span>
              <input type="number" [ngModel]="year()" (ngModelChange)="year.set($event)" />
            </label>
            <div class="admin-field admin-field--wide">
              <span>تصویر افتخار</span>
              <app-image-field [ngModel]="imagePath()" (ngModelChange)="imagePath.set($event)" />
            </div>
          }

          @if (kind() === 'person') {
            <label class="admin-field">
              <span>گروه</span>
              <select [ngModel]="group()" (ngModelChange)="group.set($event)">
                <option value="Manager">مدیران</option>
                <option value="Board">هیئت‌مدیره</option>
              </select>
            </label>
            <div class="admin-field admin-field--wide">
              <span>تصویر شخص</span>
              <app-image-field [ngModel]="imagePath()" (ngModelChange)="imagePath.set($event)" />
            </div>
          }

          @if (kind() === 'stock' || kind() === 'page') {
            <label class="admin-field">
              <span>نشانی (slug)</span>
              <input dir="ltr" [ngModel]="slug()" (ngModelChange)="slug.set($event)" />
            </label>
          }

          <label class="admin-field">
            <span>ترتیب نمایش</span>
            <input type="number" [ngModel]="sortOrder()" (ngModelChange)="sortOrder.set($event)" />
          </label>

          @if (kind() !== 'award') {
            <label class="admin-check" style="align-self: end">
              <input type="checkbox" [ngModel]="isPublished()" (ngModelChange)="isPublished.set($event)" />
              نمایش در سایت
            </label>
          }
        </div>

        <div style="display: grid; gap: 0.9rem; margin-top: 1rem">
          @for (locale of locales; track locale.code) {
            <fieldset style="border: 1px solid var(--ry-line); border-radius: 10px; padding: 0.7rem 0.9rem">
              <legend style="font-size: 0.85rem; padding: 0 0.3rem">{{ locale.label }}</legend>
              <div class="admin-form">
                <label class="admin-field">
                  <span>{{ titleLabel(kind()) }} ({{ locale.code }})</span>
                  <input
                    [ngModel]="tr(locale.code, 'title')"
                    (ngModelChange)="setTr(locale.code, 'title', $event)"
                  />
                </label>
                @if (kind() === 'person') {
                  <label class="admin-field">
                    <span>سمت</span>
                    <input
                      [ngModel]="tr(locale.code, 'subtitle')"
                      (ngModelChange)="setTr(locale.code, 'subtitle', $event)"
                    />
                  </label>
                }
                @if (kind() === 'page') {
                  <label class="admin-field">
                    <span>خلاصه</span>
                    <input
                      [ngModel]="tr(locale.code, 'subtitle')"
                      (ngModelChange)="setTr(locale.code, 'subtitle', $event)"
                    />
                  </label>
                  <label class="admin-field admin-field--wide">
                    <span>متن کامل</span>
                    <textarea
                      rows="4"
                      [ngModel]="tr(locale.code, 'body')"
                      (ngModelChange)="setTr(locale.code, 'body', $event)"
                    ></textarea>
                  </label>
                }
                @if (kind() === 'person') {
                  <label class="admin-field admin-field--wide">
                    <span>سوابق (اختیاری)</span>
                    <textarea
                      rows="2"
                      [ngModel]="tr(locale.code, 'body')"
                      (ngModelChange)="setTr(locale.code, 'body', $event)"
                    ></textarea>
                  </label>
                }
              </div>
            </fieldset>
          }
        </div>

        @if (kind() === 'stock') {
          <h3 style="font-size: 0.95rem; margin: 1rem 0 0.5rem">گزارش‌ها</h3>
          <div style="display: grid; gap: 0.5rem">
            @for (item of items(); track $index) {
              <div style="display: flex; gap: 0.5rem; flex-wrap: wrap">
                <input
                  style="flex: 2; min-width: 220px"
                  placeholder="عنوان گزارش"
                  [ngModel]="item.title"
                  (ngModelChange)="setItem($index, 'title', $event)"
                />
                <input
                  style="flex: 1; min-width: 180px"
                  dir="ltr"
                  placeholder="مسیر فایل (اختیاری)"
                  [ngModel]="item.filePath"
                  (ngModelChange)="setItem($index, 'filePath', $event)"
                />
                <button class="admin-btn admin-btn--danger" type="button" (click)="removeItem($index)">
                  حذف
                </button>
              </div>
            }
          </div>
          <button class="admin-btn" type="button" style="margin-top: 0.5rem" (click)="addItem()">
            افزودن گزارش
          </button>
        }

        <div style="display: flex; gap: 0.6rem; margin-top: 1rem">
          <button class="admin-btn admin-btn--solid" type="button" [disabled]="saving()" (click)="save()">
            ذخیره
          </button>
          <button class="admin-btn" type="button" (click)="closeEditor()">انصراف</button>
        </div>
      </section>
    }

    @switch (tab()) {
      @case ('awards') {
        <section class="admin-card">
          <button class="admin-btn admin-btn--solid" type="button" (click)="startAward()">
            افتخار جدید
          </button>
          <table class="admin-table" style="margin-top: 0.8rem">
            <thead>
              <tr><th>عنوان</th><th>سال</th><th>تصویر</th><th></th></tr>
            </thead>
            <tbody>
              @for (award of awards(); track award.id) {
                <tr>
                  <td>{{ trOf(award.translations) }}</td>
                  <td>{{ award.year }}</td>
                  <td dir="ltr" style="font-size: 0.78rem">{{ award.imagePath ?? '—' }}</td>
                  <td style="white-space: nowrap">
                    <button class="admin-btn" type="button" (click)="startAward(award)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="removeAward(award)">
                      حذف
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      }

      @case ('people') {
        <section class="admin-card">
          <button class="admin-btn admin-btn--solid" type="button" (click)="startPerson()">
            شخص جدید
          </button>
          <table class="admin-table" style="margin-top: 0.8rem">
            <thead>
              <tr><th>نام</th><th>سمت</th><th>گروه</th><th>وضعیت</th><th></th></tr>
            </thead>
            <tbody>
              @for (person of people(); track person.id) {
                <tr>
                  <td>{{ trOf(person.translations) }}</td>
                  <td>{{ subtitleOf(person.translations) }}</td>
                  <td>{{ person.group === 'Board' ? 'هیئت‌مدیره' : 'مدیران' }}</td>
                  <td><span class="admin-badge">{{ person.isPublished ? 'منتشرشده' : 'پیش‌نویس' }}</span></td>
                  <td style="white-space: nowrap">
                    <button class="admin-btn" type="button" (click)="startPerson(person)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="removePerson(person)">
                      حذف
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      }

      @case ('stock') {
        <section class="admin-card">
          <button class="admin-btn admin-btn--solid" type="button" (click)="startStock()">
            گروه گزارش جدید
          </button>
          <table class="admin-table" style="margin-top: 0.8rem">
            <thead>
              <tr><th>عنوان</th><th>نشانی</th><th>گزارش‌ها</th><th>وضعیت</th><th></th></tr>
            </thead>
            <tbody>
              @for (group of stock(); track group.id) {
                <tr>
                  <td>{{ trOf(group.translations) }}</td>
                  <td dir="ltr">{{ group.slug }}</td>
                  <td>{{ group.items.length }}</td>
                  <td><span class="admin-badge">{{ group.isPublished ? 'منتشرشده' : 'پیش‌نویس' }}</span></td>
                  <td style="white-space: nowrap">
                    <button class="admin-btn" type="button" (click)="startStock(group)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="removeStock(group)">
                      حذف
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      }

      @case ('pages') {
        <section class="admin-card">
          <button class="admin-btn admin-btn--solid" type="button" (click)="startPage()">صفحه جدید</button>
          <table class="admin-table" style="margin-top: 0.8rem">
            <thead>
              <tr><th>عنوان</th><th>نشانی</th><th>وضعیت</th><th></th></tr>
            </thead>
            <tbody>
              @for (page of pages(); track page.id) {
                <tr>
                  <td>{{ trOf(page.translations) }}</td>
                  <td dir="ltr">{{ page.slug }}</td>
                  <td><span class="admin-badge">{{ page.isPublished ? 'منتشرشده' : 'پیش‌نویس' }}</span></td>
                  <td style="white-space: nowrap">
                    <button class="admin-btn" type="button" (click)="startPage(page)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="removePage(page)">
                      حذف
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      }

      @case ('footer') {
        @if (footer(); as settings) {
          <section class="admin-card">
            <div class="admin-form">
              <label class="admin-field admin-field--wide">
                <span>معرفی فوتر (فارسی)</span>
                <textarea rows="2" [ngModel]="settings.introFa" (ngModelChange)="setFooter('introFa', $event)"></textarea>
              </label>
              <label class="admin-field admin-field--wide">
                <span>معرفی (English)</span>
                <textarea rows="2" [ngModel]="settings.introEn" (ngModelChange)="setFooter('introEn', $event)"></textarea>
              </label>
              <label class="admin-field admin-field--wide">
                <span>معرفی (العربية)</span>
                <textarea rows="2" [ngModel]="settings.introAr" (ngModelChange)="setFooter('introAr', $event)"></textarea>
              </label>
              <label class="admin-field admin-field--wide">
                <span>معرفی (Русский)</span>
                <textarea rows="2" [ngModel]="settings.introRu" (ngModelChange)="setFooter('introRu', $event)"></textarea>
              </label>
              <label class="admin-field">
                <span>نشانی کارخانه</span>
                <input [ngModel]="settings.factoryAddress" (ngModelChange)="setFooter('factoryAddress', $event)" />
              </label>
              <label class="admin-field">
                <span>نشانی دفتر</span>
                <input [ngModel]="settings.officeAddress" (ngModelChange)="setFooter('officeAddress', $event)" />
              </label>
              <label class="admin-field">
                <span>تلفن کارخانه</span>
                <input dir="ltr" [ngModel]="settings.factoryPhone" (ngModelChange)="setFooter('factoryPhone', $event)" />
              </label>
              <label class="admin-field">
                <span>تلفن دفتر</span>
                <input dir="ltr" [ngModel]="settings.officePhone" (ngModelChange)="setFooter('officePhone', $event)" />
              </label>
              <label class="admin-field">
                <span>ایمیل</span>
                <input dir="ltr" [ngModel]="settings.email" (ngModelChange)="setFooter('email', $event)" />
              </label>
              <label class="admin-field">
                <span>فکس</span>
                <input dir="ltr" [ngModel]="settings.fax" (ngModelChange)="setFooter('fax', $event)" />
              </label>
              <label class="admin-field">
                <span>کد پستی</span>
                <input dir="ltr" [ngModel]="settings.postalCode" (ngModelChange)="setFooter('postalCode', $event)" />
              </label>
              <label class="admin-field">
                <span>ساعت کاری</span>
                <input [ngModel]="settings.workingHours" (ngModelChange)="setFooter('workingHours', $event)" />
              </label>
              <label class="admin-field">
                <span>نشانی نقشه</span>
                <input dir="ltr" [ngModel]="settings.mapUrl" (ngModelChange)="setFooter('mapUrl', $event)" />
              </label>
              <label class="admin-field">
                <span>کپی‌رایت</span>
                <input [ngModel]="settings.copyright" (ngModelChange)="setFooter('copyright', $event)" />
              </label>
              <label class="admin-field">
                <span>نشانی کدال</span>
                <input dir="ltr" [ngModel]="settings.codalUrl" (ngModelChange)="setFooter('codalUrl', $event)" />
              </label>
            </div>

            <h3 style="font-size: 0.95rem; margin: 1.2rem 0 0.6rem">شبکه‌های اجتماعی</h3>
            <div class="admin-form">
              <label class="admin-field">
                <span>اینستاگرام</span>
                <input dir="ltr" [ngModel]="settings.instagramUrl" (ngModelChange)="setFooter('instagramUrl', $event)" />
              </label>
              <label class="admin-field">
                <span>تلگرام</span>
                <input dir="ltr" [ngModel]="settings.telegramUrl" (ngModelChange)="setFooter('telegramUrl', $event)" />
              </label>
              <label class="admin-field">
                <span>لینکدین</span>
                <input dir="ltr" [ngModel]="settings.linkedinUrl" (ngModelChange)="setFooter('linkedinUrl', $event)" />
              </label>
              <label class="admin-field">
                <span>آپارات</span>
                <input dir="ltr" [ngModel]="settings.aparatUrl" (ngModelChange)="setFooter('aparatUrl', $event)" />
              </label>
              <label class="admin-field">
                <span>واتس‌اپ</span>
                <input dir="ltr" [ngModel]="settings.whatsappUrl" (ngModelChange)="setFooter('whatsappUrl', $event)" />
              </label>
            </div>
            <button class="admin-btn admin-btn--solid" type="button" style="margin-top: 1rem" (click)="saveFooter()">
              ذخیره فوتر
            </button>
          </section>
        }
      }

      @case ('settings') {
        <section class="admin-card">
          <h2 style="font-size: 1rem; margin-bottom: 0.4rem">نمایش بخش‌های سایت</h2>
          <p style="font-size: 0.85rem; color: var(--ry-muted); line-height: 1.9">
            این گزینه‌ها روی ظاهر سایت عمومی اثر می‌گذارند.
          </p>

          @if (siteSettings(); as settings) {
            <label class="admin-field" style="display: flex; align-items: center; gap: 0.6rem; margin-top: 1rem">
              <input
                type="checkbox"
                style="width: 18px; height: 18px; accent-color: var(--ry-green)"
                [ngModel]="settings.showAdminLogin"
                (ngModelChange)="setShowAdminLogin($event)"
              />
              <span>نمایش دکمه قفل ورود مدیران در هدر سایت</span>
            </label>

            <button class="admin-btn admin-btn--solid" type="button" style="margin-top: 1rem" (click)="saveSiteSettings()">
              ذخیره تنظیمات
            </button>
          }

          <hr style="margin: 1.4rem 0; border: 0; border-top: 1px solid var(--ry-line)" />

          @if (auth.can('snapshot.write')) {
            <h2 style="font-size: 1rem; margin-bottom: 0.4rem">محتوای استخراج‌شده از سایت اصلی</h2>
            <p style="font-size: 0.85rem; color: var(--ry-muted); line-height: 1.9">
              محصولات، افتخارات، مدیران، اخبار و اطلاعات تماس از razaviyeast.com در یک سند ذخیره شده‌اند.
              با این دکمه همان محتوا روی جدول‌های سایت نوشته می‌شود.
            </p>
            <button class="admin-btn" type="button" style="margin-top: 0.8rem" (click)="applySnapshot()" [disabled]="snapshotBusy()">
              {{ snapshotBusy() ? 'در حال اعمال…' : 'اعمال محتوای سایت اصلی' }}
            </button>
          }
        </section>
      }
    }
  `,
})
export class AdminContentPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthStore);

  private readonly allTabs: { value: Tab; label: string; permission: string }[] = [
    { value: 'awards', label: 'افتخارات', permission: 'content.write' },
    { value: 'people', label: 'مدیران و هیئت‌مدیره', permission: 'content.write' },
    { value: 'stock', label: 'گزارش‌های بورسی', permission: 'content.write' },
    { value: 'pages', label: 'صفحات درباره ما', permission: 'content.write' },
    { value: 'footer', label: 'فوتر', permission: 'settings.write' },
    { value: 'settings', label: 'نمایش سایت', permission: 'settings.write' },
  ];
  readonly tabs = this.allTabs.filter((item) => this.auth.can(item.permission));
  readonly locales = LOCALES;

  readonly tab = signal<Tab>('awards');
  readonly kind = signal<EditorKind>(null);
  readonly editId = signal<number | null>(null);
  readonly awards = signal<AwardAdmin[]>([]);
  readonly people = signal<PersonAdmin[]>([]);
  readonly stock = signal<StockGroupAdmin[]>([]);
  readonly pages = signal<PageAdmin[]>([]);
  readonly footer = signal<FooterAdmin | null>(null);
  readonly siteSettings = signal<SiteSettings | null>(null);
  readonly translations = signal<ContentTranslation[]>(blankTranslations());
  readonly items = signal<StockItemAdmin[]>([]);
  readonly slug = signal('');
  readonly imagePath = signal('');
  readonly year = signal(1403);
  readonly group = signal('Manager');
  readonly sortOrder = signal(1);
  readonly isPublished = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  constructor() {
    afterNextRender(() => {
      const first = this.tabs[0];
      if (first) {
        this.openTab(first.value);
      }
    });
  }

  openTab(tab: Tab): void {
    this.tab.set(tab);
    this.closeEditor();
    this.error.set('');
    this.message.set('');
    this.reload(tab);
  }

  private reload(tab: Tab): void {
    if (tab === 'awards') {
      this.api.awards().subscribe({ next: (rows) => this.awards.set(rows) });
    } else if (tab === 'people') {
      this.api.people().subscribe({ next: (rows) => this.people.set(rows) });
    } else if (tab === 'stock') {
      this.api.stockGroups().subscribe({ next: (rows) => this.stock.set(rows) });
    } else if (tab === 'pages') {
      this.api.pages().subscribe({ next: (rows) => this.pages.set(rows) });
    } else if (tab === 'settings') {
      this.api.siteSettings().subscribe({ next: (row) => this.siteSettings.set(row) });
    } else {
      this.api.footer().subscribe({ next: (row) => this.footer.set(row) });
    }
  }

  readonly snapshotBusy = signal(false);

  applySnapshot(): void {
    this.snapshotBusy.set(true);
    this.api.applySiteSnapshot().subscribe({
      next: () => {
        this.snapshotBusy.set(false);
        this.message.set('محتوای سایت اصلی اعمال شد. صفحه‌های عمومی را تازه کنید.');
      },
      error: () => {
        this.snapshotBusy.set(false);
        this.error.set('اعمال محتوای پایه ممکن نشد.');
      },
    });
  }

  setShowAdminLogin(value: boolean): void {
    this.siteSettings.update((row) => (row ? { ...row, showAdminLogin: value } : row));
  }

  saveSiteSettings(): void {
    const row = this.siteSettings();
    if (!row) {
      return;
    }

    this.saving.set(true);
    this.api.saveSiteSettings(row).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.siteSettings.set(saved);
        this.message.set('تنظیمات سایت ذخیره شد.');
      },
      error: () => {
        this.saving.set(false);
        this.error.set('ذخیره تنظیمات ممکن نشد.');
      },
    });
  }

  kindLabel(kind: EditorKind): string {
    switch (kind) {
      case 'award':
        return 'افتخار';
      case 'person':
        return 'شخص';
      case 'stock':
        return 'گروه گزارش';
      case 'page':
        return 'صفحه';
      default:
        return '';
    }
  }

  titleLabel(kind: EditorKind): string {
    return kind === 'person' ? 'نام' : 'عنوان';
  }

  tr(languageCode: string, field: 'title' | 'subtitle' | 'body'): string {
    const row = this.translations().find((item) => item.languageCode === languageCode);
    return (row?.[field] as string | null | undefined) ?? '';
  }

  setTr(languageCode: string, field: 'title' | 'subtitle' | 'body', value: string): void {
    this.translations.update((rows) =>
      rows.map((row) => (row.languageCode === languageCode ? { ...row, [field]: value } : row)),
    );
  }

  trOf(translations: ContentTranslation[]): string {
    return translations.find((item) => item.languageCode === 'fa')?.title || '—';
  }

  subtitleOf(translations: ContentTranslation[]): string {
    return translations.find((item) => item.languageCode === 'fa')?.subtitle || '—';
  }

  private resetDraft(): void {
    this.editId.set(null);
    this.translations.set(blankTranslations());
    this.items.set([]);
    this.slug.set('');
    this.imagePath.set('');
    this.year.set(1403);
    this.group.set('Manager');
    this.sortOrder.set(1);
    this.isPublished.set(true);
    this.error.set('');
    this.message.set('');
  }

  closeEditor(): void {
    this.kind.set(null);
  }

  startAward(award?: AwardAdmin): void {
    this.resetDraft();
    this.kind.set('award');
    if (award) {
      this.editId.set(award.id);
      this.year.set(award.year);
      this.imagePath.set(award.imagePath ?? '');
      this.sortOrder.set(award.sortOrder);
      this.translations.set(this.mergeTranslations(award.translations));
    }
  }

  startPerson(person?: PersonAdmin): void {
    this.resetDraft();
    this.kind.set('person');
    if (person) {
      this.editId.set(person.id);
      this.group.set(person.group);
      this.imagePath.set(person.imagePath ?? '');
      this.sortOrder.set(person.sortOrder);
      this.isPublished.set(person.isPublished);
      this.translations.set(this.mergeTranslations(person.translations));
    }
  }

  startStock(row?: StockGroupAdmin): void {
    this.resetDraft();
    this.kind.set('stock');
    if (row) {
      this.editId.set(row.id);
      this.slug.set(row.slug);
      this.sortOrder.set(row.sortOrder);
      this.isPublished.set(row.isPublished);
      this.translations.set(this.mergeTranslations(row.translations));
      this.items.set(row.items.map((item) => ({ ...item })));
    } else {
      this.items.set([{ id: 0, title: '', filePath: '', sortOrder: 1 }]);
    }
  }

  startPage(page?: PageAdmin): void {
    this.resetDraft();
    this.kind.set('page');
    if (page) {
      this.editId.set(page.id);
      this.slug.set(page.slug);
      this.sortOrder.set(page.sortOrder);
      this.isPublished.set(page.isPublished);
      this.translations.set(this.mergeTranslations(page.translations));
    }
  }

  private mergeTranslations(rows: ContentTranslation[]): ContentTranslation[] {
    return blankTranslations().map((blank) => rows.find((row) => row.languageCode === blank.languageCode) ?? blank);
  }

  addItem(): void {
    this.items.update((rows) => [...rows, { id: 0, title: '', filePath: '', sortOrder: rows.length + 1 }]);
  }

  setItem(index: number, field: 'title' | 'filePath', value: string): void {
    this.items.update((rows) =>
      rows.map((row, position) => (position === index ? { ...row, [field]: value } : row)),
    );
  }

  removeItem(index: number): void {
    this.items.update((rows) => rows.filter((_row, position) => position !== index));
  }

  save(): void {
    const kind = this.kind();
    if (!kind) {
      return;
    }

    this.saving.set(true);
    this.error.set('');
    const translations = this.translations().filter((row) => row.title.trim().length > 0);
    const id = this.editId();

    const done = {
      next: () => {
        this.saving.set(false);
        this.message.set('ذخیره شد.');
        this.kind.set(null);
        this.reload(this.tab());
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'ذخیره ممکن نشد.');
      },
    };

    if (kind === 'award') {
      const input = {
        year: Number(this.year()),
        imagePath: this.imagePath() || null,
        sortOrder: Number(this.sortOrder()),
        isPublished: true,
        translations: translations.map((row) => ({ ...row, subtitle: null, body: null })),
      };
      if (id) {
        this.api.saveAward(id, input).subscribe(done);
      } else {
        this.api.saveAward(null, input).subscribe(done);
      }
    } else if (kind === 'person') {
      const input = {
        group: this.group(),
        imagePath: this.imagePath() || null,
        sortOrder: Number(this.sortOrder()),
        isPublished: this.isPublished(),
        translations,
      };
      if (id) {
        this.api.savePerson(id, input).subscribe(done);
      } else {
        this.api.savePerson(null, input).subscribe(done);
      }
    } else if (kind === 'stock') {
      const input = {
        slug: this.slug(),
        sortOrder: Number(this.sortOrder()),
        isPublished: this.isPublished(),
        translations: translations.map((row) => ({ ...row, subtitle: null, body: null })),
        items: this.items()
          .filter((item) => item.title.trim().length > 0)
          .map((item, index) => ({
            id: item.id,
            title: item.title,
            filePath: item.filePath || null,
            publishedAt: item.publishedAt ?? null,
            sortOrder: index + 1,
          })),
      };
      if (id) {
        this.api.saveStockGroup(id, input).subscribe(done);
      } else {
        this.api.saveStockGroup(null, input).subscribe(done);
      }
    } else {
      const input = {
        slug: this.slug(),
        sortOrder: Number(this.sortOrder()),
        isPublished: this.isPublished(),
        translations,
      };
      if (id) {
        this.api.savePage(id, input).subscribe(done);
      } else {
        this.api.savePage(null, input).subscribe(done);
      }
    }
  }

  async removeAward(row: AwardAdmin): Promise<void> {
    const ok = await this.confirm.ask(`«${this.trOf(row.translations)}» حذف شود؟`, { title: 'حذف مورد', confirmLabel: 'حذف' });
    if (!ok) {
      return;
    }
    this.api.deleteAward(row.id).subscribe({ next: () => this.reload('awards') });
  }

  async removePerson(row: PersonAdmin): Promise<void> {
    const ok = await this.confirm.ask(`«${this.trOf(row.translations)}» حذف شود؟`, { title: 'حذف مورد', confirmLabel: 'حذف' });
    if (!ok) {
      return;
    }
    this.api.deletePerson(row.id).subscribe({ next: () => this.reload('people') });
  }

  async removeStock(row: StockGroupAdmin): Promise<void> {
    const ok = await this.confirm.ask(`«${this.trOf(row.translations)}» حذف شود؟`, { title: 'حذف مورد', confirmLabel: 'حذف' });
    if (!ok) {
      return;
    }
    this.api.deleteStockGroup(row.id).subscribe({ next: () => this.reload('stock') });
  }

  async removePage(row: PageAdmin): Promise<void> {
    const ok = await this.confirm.ask(`«${this.trOf(row.translations)}» حذف شود؟`, { title: 'حذف مورد', confirmLabel: 'حذف' });
    if (!ok) {
      return;
    }
    this.api.deletePage(row.id).subscribe({ next: () => this.reload('pages') });
  }

  setFooter(field: keyof FooterAdmin, value: string): void {
    this.footer.update((settings) => (settings ? { ...settings, [field]: value } : settings));
  }

  saveFooter(): void {
    const settings = this.footer();
    if (!settings) {
      return;
    }

    this.api.saveFooter(settings).subscribe({
      next: () => this.message.set('فوتر ذخیره شد.'),
      error: () => this.error.set('ذخیره فوتر ممکن نشد.'),
    });
  }
}
