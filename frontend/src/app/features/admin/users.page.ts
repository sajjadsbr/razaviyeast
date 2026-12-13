import { Component, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiClient, UserRow } from '../../core/api/api-client';

const ROLES = ['Admin', 'Editor', 'Support'];

@Component({
  selector: 'app-admin-users',
  imports: [FormsModule],
  template: `
    <header class="admin-head">
      <h1>کاربران و نقش‌ها</h1>
    </header>

    @if (error()) {
      <p class="admin-error" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="admin-ok">{{ message() }}</p>
    }

    <section class="admin-card">
      <h2 style="font-size: 1.05rem; margin-top: 0">کاربر جدید</h2>
      <form class="admin-form" (ngSubmit)="create()">
        <label class="admin-field">
          <span>نام کاربری (لاتین)</span>
          <input [(ngModel)]="userName" name="userName" dir="ltr" required />
        </label>
        <label class="admin-field">
          <span>نام نمایشی</span>
          <input [(ngModel)]="displayName" name="displayName" />
        </label>
        <label class="admin-field">
          <span>گذرواژه موقت</span>
          <input [(ngModel)]="password" name="password" type="password" required />
        </label>
        <div class="admin-field">
          <span>نقش‌ها</span>
          @for (role of roles; track role) {
            <label class="admin-check">
              <input type="checkbox" [checked]="selectedRoles().includes(role)" (change)="toggleRole(role)" />
              {{ role }}
            </label>
          }
        </div>
        <div class="admin-field--wide">
          <button class="admin-btn admin-btn--solid" type="submit">ساخت کاربر</button>
        </div>
        <p class="admin-note admin-field--wide">
          گذرواژه باید حداقل ۱۰ نویسه و شامل حرف بزرگ، حرف کوچک و رقم باشد.
        </p>
      </form>
    </section>

    <section class="admin-card">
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
          @for (user of users(); track user.id) {
            <tr>
              <td dir="ltr">{{ user.userName }}</td>
              <td>{{ user.displayName }}</td>
              <td>{{ user.roles.join('، ') }}</td>
              <td>{{ user.isTwoFactorEnabled ? 'فعال' : 'خاموش' }}</td>
              <td>
                <span class="admin-badge">{{ user.isActive ? 'فعال' : 'غیرفعال' }}</span>
              </td>
              <td>
                <button class="admin-btn" type="button" (click)="toggleActive(user)">
                  {{ user.isActive ? 'غیرفعال کردن' : 'فعال کردن' }}
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class AdminUsersPage {
  private readonly api = inject(ApiClient);

  readonly roles = ROLES;
  readonly users = signal<UserRow[]>([]);
  readonly selectedRoles = signal<string[]>(['Editor']);
  readonly error = signal('');
  readonly message = signal('');

  userName = '';
  displayName = '';
  password = '';

  constructor() {
    afterNextRender(() => this.load());
  }

  load(): void {
    this.api.users().subscribe({
      next: (users) => this.users.set(users),
      error: () => this.error.set('دریافت کاربران ممکن نشد.'),
    });
  }

  toggleRole(role: string): void {
    this.selectedRoles.update((roles) =>
      roles.includes(role) ? roles.filter((item) => item !== role) : [...roles, role],
    );
  }

  create(): void {
    this.error.set('');
    this.message.set('');
    this.api
      .createUser({
        userName: this.userName.trim(),
        displayName: this.displayName.trim(),
        password: this.password,
        roles: this.selectedRoles(),
      })
      .subscribe({
        next: () => {
          this.message.set('کاربر ساخته شد.');
          this.userName = '';
          this.displayName = '';
          this.password = '';
          this.load();
        },
        error: (error: unknown) => {
          const body = (error as { error?: { message?: string } }).error;
          this.error.set(body?.message ?? 'ساخت کاربر ممکن نشد.');
        },
      });
  }

  toggleActive(user: UserRow): void {
    this.api
      .updateUser(user.id, {
        displayName: user.displayName,
        isActive: !user.isActive,
        roles: user.roles,
      })
      .subscribe({
        next: () => this.load(),
        error: () => this.error.set('تغییر وضعیت کاربر ممکن نشد.'),
      });
  }
}
