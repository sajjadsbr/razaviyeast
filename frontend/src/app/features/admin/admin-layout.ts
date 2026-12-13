import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../../core/auth/auth.store';

interface AdminLink {
  label: string;
  path: string;
  permission?: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-shell" dir="rtl">
      <aside class="admin-side">
        <a class="admin-side__brand" routerLink="/admin/dashboard">
          <img src="media/logo.png" alt="" />
          <span>پنل مدیریت</span>
        </a>

        <nav class="admin-nav" aria-label="منوی پنل مدیریت">
          @for (link of links(); track link.path) {
            <a [routerLink]="link.path" routerLinkActive="active">{{ link.label }}</a>
          }
        </nav>

        <div class="admin-side__foot">
          <span>{{ auth.displayName() || 'کاربر پنل' }}</span>
          <a routerLink="/fa">بازگشت به سایت</a>
          <button type="button" (click)="logout()">خروج</button>
        </div>
      </aside>

      <main class="admin-main">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AdminLayout {
  readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  private readonly allLinks: AdminLink[] = [
    { label: 'داشبورد', path: '/admin/dashboard' },
    { label: 'محصولات', path: '/admin/products', permission: 'products.write' },
    { label: 'اخبار', path: '/admin/news', permission: 'news.write' },
    { label: 'مدیریت محتوا', path: '/admin/content', permission: 'news.write' },
    { label: 'فرم‌های دریافتی', path: '/admin/forms', permission: 'forms.read' },
    { label: 'کاربران و نقش‌ها', path: '/admin/users', permission: 'users.write' },
    { label: 'فعالیت کاربران', path: '/admin/activity', permission: 'audit.read' },
    { label: 'خطاها و لاگ‌ها', path: '/admin/logs', permission: 'logs.read' },
  ];

  readonly links = computed(() =>
    this.allLinks.filter((link) => !link.permission || this.auth.can(link.permission)),
  );

  logout(): void {
    this.auth.clear();
    void this.router.navigateByUrl('/admin/login');
  }
}
