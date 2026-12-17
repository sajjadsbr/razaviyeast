import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, RoleRow, UserRow } from '../../core/api/api-client';
import { SiteSettingsService } from '../../core/content/site-settings.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { SCORE_LABELS, passwordScore, policyErrors, policyFrom } from '../../core/auth/password-policy';

const PERMISSION_LABELS: Record<string, string> = {
  'products.write': 'مدیریت محصولات',
  'news.write': 'اخبار و مقالات (بلاگ)',
  'content.write': 'محتوای سایت (افتخارات، مدیران، بورس، صفحات، مزایدات، گزارش PDF)',
  'settings.write': 'تنظیمات سایت، فوتر، منوها، نمایندگی‌ها و تنظیمات عمومی',
  'snapshot.write': 'اعمال محتوای پایه سایت',
  'forms.read': 'مشاهده فرم‌های دریافتی',
  'forms.write': 'پاسخ و تغییر وضعیت فرم‌ها',
  'users.write': 'مدیریت کاربران و نقش‌ها',
  'audit.read': 'مشاهده گزارش فعالیت‌ها',
  'logs.read': 'مشاهده لاگ‌های سرور',
  'logs.delete': 'حذف لاگ‌های سرور',
};

interface UserDraft {
  id: number | null;
  userName: string;
  displayName: string;
  password: string;
  isActive: boolean;
  roles: string[];
}

interface RoleDraft {
  id: number | null;
  name: string;
  permissions: string[];
}

@Component({
  selector: 'app-admin-users',
  imports: [FormsModule],
  template: `
    <header class="admin-head">
      <div>
        <h1>کاربران و نقش‌ها</h1>
        <p class="admin-muted">ایجاد، ویرایش، حذف، جست‌وجو و مدیریت کامل کاربران پنل و نقش‌های دسترسی.</p>
      </div>
      <div class="admin-actions">
        @if (tab() === 'users') {
          <button class="admin-btn admin-btn--solid" type="button" (click)="startCreateUser()">
            + کاربر جدید
          </button>
        } @else {
          <button class="admin-btn admin-btn--solid" type="button" (click)="startCreateRole()">
            + نقش جدید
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

    <div class="admin-tabs" role="tablist">
      <button
        class="admin-btn"
        [class.admin-btn--solid]="tab() === 'users'"
        type="button"
        role="tab"
        (click)="tab.set('users')"
      >
        کاربران ({{ users().length }})
      </button>
      <button
        class="admin-btn"
        [class.admin-btn--solid]="tab() === 'roles'"
        type="button"
        role="tab"
        (click)="tab.set('roles')"
      >
        نقش‌ها ({{ roles().length }})
      </button>
    </div>

    @if (tab() === 'users') {
      @if (userDraft(); as form) {
        <section class="admin-card">
          <h2 class="admin-section-title">{{ form.id ? 'ویرایش کاربر' : 'کاربر جدید' }}</h2>
          <div class="admin-form">
            <label class="admin-field">
              <span>نام کاربری (لاتین)</span>
              <input
                dir="ltr"
                [ngModel]="form.userName"
                (ngModelChange)="patchUser('userName', $event)"
                [disabled]="form.id !== null"
              />
            </label>
            <label class="admin-field">
              <span>نام نمایشی</span>
              <input [ngModel]="form.displayName" (ngModelChange)="patchUser('displayName', $event)" />
            </label>
            <label class="admin-field">
              <span>{{ form.id ? 'گذرواژه جدید (اختیاری)' : 'گذرواژه' }}</span>
              <input
                type="password"
                dir="ltr"
                [ngModel]="form.password"
                (ngModelChange)="patchUser('password', $event)"
                autocomplete="new-password"
              />
            </label>
            @if (form.id !== null) {
              <label class="admin-check" style="align-self: end">
                <input
                  type="checkbox"
                  [ngModel]="form.isActive"
                  (ngModelChange)="patchUser('isActive', $event)"
                />
                حساب فعال است
              </label>
            }

            @if (form.password) {
              <div class="admin-field admin-field--wide">
                <span>
                  قدرت گذرواژه:
                  <strong>{{ scoreLabel(form.password) }}</strong>
                </span>
                <div class="pwbar" [attr.data-score]="score(form.password)">
                  <span [style.width.%]="(score(form.password) + 1) * 20"></span>
                </div>
                @if (passwordProblems(form.password).length > 0) {
                  <small class="admin-note">نقایص: {{ passwordProblems(form.password).join('، ') }}</small>
                } @else {
                  <small class="admin-note">گذرواژه با سیاست فعلی سازگار است.</small>
                }
              </div>
            }

            <div class="admin-field admin-field--wide">
              <span>نقش‌ها</span>
              <div class="rolechecks">
                @for (role of roles(); track role.id) {
                  <label class="admin-check">
                    <input
                      type="checkbox"
                      [checked]="form.roles.includes(role.name)"
                      (change)="toggleUserRole(role.name)"
                    />
                    {{ role.name }}
                  </label>
                }
              </div>
            </div>
          </div>
          <div class="admin-actions" style="margin-top: 1rem">
            <button class="admin-btn admin-btn--solid" type="button" (click)="saveUser()" [disabled]="busy()">
              {{ busy() ? 'در حال ذخیره…' : 'ذخیره کاربر' }}
            </button>
            <button class="admin-btn" type="button" (click)="userDraft.set(null)">انصراف</button>
          </div>
        </section>
      }

      <section class="admin-card">
        <div class="admin-form" style="margin-bottom: 0.8rem">
          <label class="admin-field">
            <span>جست‌وجو</span>
            <input
              [ngModel]="search()"
              (ngModelChange)="search.set($event)"
              placeholder="نام کاربری یا نام نمایشی"
            />
          </label>
          <label class="admin-field">
            <span>نقش</span>
            <select [ngModel]="roleFilter()" (ngModelChange)="roleFilter.set($event)">
              <option value="all">همه نقش‌ها</option>
              @for (role of roles(); track role.id) {
                <option [value]="role.name">{{ role.name }}</option>
              }
            </select>
          </label>
          <label class="admin-field">
            <span>وضعیت</span>
            <select [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)">
              <option value="all">همه</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
          </label>
          <label class="admin-field">
            <span>مرتب‌سازی</span>
            <select [ngModel]="sortBy()" (ngModelChange)="sortBy.set($event)">
              <option value="userName">نام کاربری (الفبا)</option>
              <option value="displayName">نام نمایشی</option>
              <option value="status">وضعیت</option>
              <option value="twoFactor">ورود دومرحله‌ای</option>
            </select>
          </label>
          <label class="admin-field">
            <span>ترتیب</span>
            <select [ngModel]="sortDir()" (ngModelChange)="sortDir.set($event)">
              <option value="asc">صعودی</option>
              <option value="desc">نزولی</option>
            </select>
          </label>
        </div>

        <div style="overflow-x: auto">
          <table class="admin-table">
            <thead>
              <tr>
                <th>نام کاربری</th>
                <th>نام</th>
                <th>نقش‌ها</th>
                <th>2FA</th>
                <th>وضعیت</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (user of filteredUsers(); track user.id) {
                <tr>
                  <td dir="ltr">{{ user.userName }}</td>
                  <td>{{ user.displayName }}</td>
                  <td>{{ user.roles.join('، ') }}</td>
                  <td>{{ user.isTwoFactorEnabled ? 'فعال' : 'خاموش' }}</td>
                  <td>
                    <span class="admin-pill" [class.admin-pill--off]="!user.isActive">
                      {{ user.isActive ? 'فعال' : 'غیرفعال' }}
                    </span>
                  </td>
                  <td>
                    <button class="admin-btn" type="button" (click)="startEditUser(user)">ویرایش</button>
                    <button class="admin-btn" type="button" (click)="toggleActive(user)">
                      {{ user.isActive ? 'غیرفعال' : 'فعال' }}
                    </button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="removeUser(user)">
                      حذف
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="admin-note">کاربری با این فیلتر پیدا نشد.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    } @else {
      @if (roleDraft(); as form) {
        <section class="admin-card">
          <h2 class="admin-section-title">{{ form.id ? 'ویرایش نقش' : 'نقش جدید' }}</h2>
          <div class="admin-form">
            <label class="admin-field">
              <span>نام نقش</span>
              <input dir="ltr" [ngModel]="form.name" (ngModelChange)="patchRole('name', $event)" />
            </label>
            <div class="admin-field admin-field--wide">
              <span>دسترسی‌ها</span>
              <div class="permchecks">
                @for (perm of permissionKeys; track perm) {
                  <label class="admin-check">
                    <input
                      type="checkbox"
                      [checked]="form.permissions.includes(perm)"
                      (change)="togglePermission(perm)"
                    />
                    <span>
                      {{ permissionLabel(perm) }}
                      <small class="admin-note" dir="ltr">({{ perm }})</small>
                    </span>
                  </label>
                }
              </div>
            </div>
          </div>
          <div class="admin-actions" style="margin-top: 1rem">
            <button class="admin-btn admin-btn--solid" type="button" (click)="saveRole()" [disabled]="busy()">
              {{ busy() ? 'در حال ذخیره…' : 'ذخیره نقش' }}
            </button>
            <button class="admin-btn" type="button" (click)="roleDraft.set(null)">انصراف</button>
          </div>
        </section>
      }

      <section class="admin-card">
        <div style="overflow-x: auto">
          <table class="admin-table">
            <thead>
              <tr>
                <th>نقش</th>
                <th>دسترسی‌ها</th>
                <th>تعداد کاربر</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (role of roles(); track role.id) {
                <tr>
                  <td>{{ role.name }}</td>
                  <td>
                    @for (perm of role.permissions; track perm) {
                      <span class="perm-chip">{{ permissionLabel(perm) }}</span>
                    }
                  </td>
                  <td>{{ role.userCount }}</td>
                  <td>
                    <button class="admin-btn" type="button" (click)="startEditRole(role)">ویرایش</button>
                    <button class="admin-btn admin-btn--danger" type="button" (click)="removeRole(role)">حذف</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    }
  `,
  styles: `
    .rolechecks,
    .permchecks {
      display: grid;
      gap: 0.35rem;
      grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
      padding: 0.6rem;
      border: 1px solid var(--ry-line);
      border-radius: 10px;
      background: #fffdf7;
    }

    .pwbar {
      height: 8px;
      border-radius: 999px;
      background: var(--ry-cream-deep);
      overflow: hidden;
    }

    .pwbar span {
      display: block;
      height: 100%;
      border-radius: 999px;
      background: #b3382a;
      transition: width 0.2s ease;
    }

    .pwbar[data-score='1'] span {
      background: #d9822b;
    }

    .pwbar[data-score='2'] span {
      background: #d8a227;
    }

    .pwbar[data-score='3'] span {
      background: #6a9f3a;
    }

    .pwbar[data-score='4'] span {
      background: #1c6b3a;
    }

    .perm-chip {
      display: inline-block;
      margin: 0.1rem;
      padding: 0.12rem 0.5rem;
      border-radius: 999px;
      background: var(--ry-mint);
      color: var(--ry-green);
      font-size: 0.72rem;
    }
  `,
})
export class AdminUsersPage {
  private readonly api = inject(ApiClient);
  private readonly confirm = inject(ConfirmService);
  private readonly siteSettings = inject(SiteSettingsService);

  readonly permissionKeys = Object.keys(PERMISSION_LABELS);
  readonly tab = signal<'users' | 'roles'>('users');
  readonly users = signal<UserRow[]>([]);
  readonly roles = signal<RoleRow[]>([]);
  readonly userDraft = signal<UserDraft | null>(null);
  readonly roleDraft = signal<RoleDraft | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  readonly search = signal('');
  readonly roleFilter = signal('all');
  readonly statusFilter = signal('all');
  readonly sortBy = signal('userName');
  readonly sortDir = signal<'asc' | 'desc'>('asc');

  readonly filteredUsers = computed(() => {
    const term = this.search().trim().toLowerCase();
    const role = this.roleFilter();
    const status = this.statusFilter();
    const key = this.sortBy();
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    const rows = this.users().filter((user) => {
      if (term && !`${user.userName} ${user.displayName}`.toLowerCase().includes(term)) {
        return false;
      }
      if (role !== 'all' && !user.roles.includes(role)) {
        return false;
      }
      if (status === 'active' && !user.isActive) {
        return false;
      }
      if (status === 'inactive' && user.isActive) {
        return false;
      }
      return true;
    });
    return [...rows].sort((a, b) => {
      const pa =
        key === 'status'
          ? String(a.isActive)
          : key === 'twoFactor'
            ? String(a.isTwoFactorEnabled)
            : key === 'displayName'
              ? a.displayName
              : a.userName;
      const pb =
        key === 'status'
          ? String(b.isActive)
          : key === 'twoFactor'
            ? String(b.isTwoFactorEnabled)
            : key === 'displayName'
              ? b.displayName
              : b.userName;
      return pa.localeCompare(pb, 'fa') * dir;
    });
  });

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.users().subscribe({
      next: (users) => this.users.set(users),
      error: () => this.error.set('دریافت کاربران ممکن نشد.'),
    });
    this.api.roles().subscribe({
      next: (roles) => this.roles.set(roles),
      error: () => this.error.set('دریافت نقش‌ها ممکن نشد.'),
    });
  }

  permissionLabel(key: string): string {
    return PERMISSION_LABELS[key] ?? key;
  }

  score(password: string): number {
    return passwordScore(password);
  }

  scoreLabel(password: string): string {
    return SCORE_LABELS[this.score(password)];
  }

  passwordProblems(password: string): string[] {
    return policyErrors(password, policyFrom(this.siteSettings.settings()));
  }

  startCreateUser(): void {
    this.error.set('');
    this.message.set('');
    const defaultRole = this.roles().find((role) => role.name === 'Editor')?.name ?? this.roles()[0]?.name;
    this.userDraft.set({
      id: null,
      userName: '',
      displayName: '',
      password: '',
      isActive: true,
      roles: defaultRole ? [defaultRole] : [],
    });
  }

  startEditUser(user: UserRow): void {
    this.error.set('');
    this.message.set('');
    this.userDraft.set({
      id: user.id,
      userName: user.userName,
      displayName: user.displayName,
      password: '',
      isActive: user.isActive,
      roles: [...user.roles],
    });
  }

  patchUser<K extends keyof UserDraft>(key: K, value: UserDraft[K]): void {
    this.userDraft.update((current) => (current ? { ...current, [key]: value } : current));
  }

  toggleUserRole(role: string): void {
    this.userDraft.update((current) => {
      if (!current) return current;
      return {
        ...current,
        roles: current.roles.includes(role)
          ? current.roles.filter((item) => item !== role)
          : [...current.roles, role],
      };
    });
  }

  saveUser(): void {
    const form = this.userDraft();
    if (!form) {
      return;
    }
    this.error.set('');
    this.message.set('');
    if (!form.userName.trim() || form.roles.length === 0) {
      this.error.set('نام کاربری و حداقل یک نقش الزامی است.');
      return;
    }
    if (form.id === null || form.password) {
      const problems = this.passwordProblems(form.password);
      if (problems.length > 0) {
        this.error.set(`گذرواژه با سیاست فعلی سازگار نیست: ${problems.join('، ')}`);
        return;
      }
    }

    this.busy.set(true);
    const done = {
      next: () => {
        this.busy.set(false);
        this.message.set(form.id ? 'کاربر ویرایش شد.' : 'کاربر ساخته شد.');
        this.userDraft.set(null);
        this.load();
      },
      error: (error: unknown) => {
        this.busy.set(false);
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'ذخیره کاربر ممکن نشد.');
      },
    };

    if (form.id !== null) {
      this.api
        .updateUser(form.id, {
          displayName: form.displayName.trim(),
          isActive: form.isActive,
          roles: form.roles,
          newPassword: form.password || null,
        })
        .subscribe(done);
    } else {
      this.api
        .createUser({
          userName: form.userName.trim(),
          displayName: form.displayName.trim(),
          password: form.password,
          roles: form.roles,
        })
        .subscribe(done);
    }
  }

  toggleActive(user: UserRow): void {
    this.api
      .updateUser(user.id, {
        displayName: user.displayName,
        isActive: !user.isActive,
        roles: user.roles,
      })
      .subscribe({
        next: () => {
          this.message.set('وضعیت کاربر تغییر کرد.');
          this.load();
        },
        error: () => this.error.set('تغییر وضعیت کاربر ممکن نشد.'),
      });
  }

  async removeUser(user: UserRow): Promise<void> {
    const ok = await this.confirm.ask(`کاربر «${user.userName}» حذف شود؟ این حساب دیگر به پنل دسترسی ندارد.`, {
      title: 'حذف کاربر',
      confirmLabel: 'حذف کاربر',
    });
    if (!ok) {
      return;
    }
    this.api.deleteUser(user.id).subscribe({
      next: () => {
        this.message.set('کاربر حذف شد.');
        this.load();
      },
      error: (error: unknown) => {
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'حذف کاربر ممکن نشد.');
      },
    });
  }

  startCreateRole(): void {
    this.error.set('');
    this.message.set('');
    this.roleDraft.set({ id: null, name: '', permissions: [] });
  }

  startEditRole(role: RoleRow): void {
    this.error.set('');
    this.message.set('');
    this.roleDraft.set({ id: role.id, name: role.name, permissions: [...role.permissions] });
  }

  patchRole<K extends keyof RoleDraft>(key: K, value: RoleDraft[K]): void {
    this.roleDraft.update((current) => (current ? { ...current, [key]: value } : current));
  }

  togglePermission(permission: string): void {
    this.roleDraft.update((current) => {
      if (!current) return current;
      return {
        ...current,
        permissions: current.permissions.includes(permission)
          ? current.permissions.filter((item) => item !== permission)
          : [...current.permissions, permission],
      };
    });
  }

  saveRole(): void {
    const form = this.roleDraft();
    if (!form) {
      return;
    }
    if (form.name.trim().length < 2) {
      this.error.set('نام نقش باید حداقل ۲ نویسه باشد.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.api.saveRole(form.id, { name: form.name.trim(), permissions: form.permissions }).subscribe({
      next: () => {
        this.busy.set(false);
        this.message.set('نقش ذخیره شد.');
        this.roleDraft.set(null);
        this.load();
      },
      error: (error: unknown) => {
        this.busy.set(false);
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'ذخیره نقش ممکن نشد.');
      },
    });
  }

  async removeRole(role: RoleRow): Promise<void> {
    const ok = await this.confirm.ask(`نقش «${role.name}» حذف شود؟`, {
      title: 'حذف نقش',
      confirmLabel: 'حذف نقش',
    });
    if (!ok) {
      return;
    }
    this.api.deleteRole(role.id).subscribe({
      next: () => {
        this.message.set('نقش حذف شد.');
        this.load();
      },
      error: (error: unknown) => {
        const body = (error as { error?: { message?: string } }).error;
        this.error.set(body?.message ?? 'حذف نقش ممکن نشد.');
      },
    });
  }
}
