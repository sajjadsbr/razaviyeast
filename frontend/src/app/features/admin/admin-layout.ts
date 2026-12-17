import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../../core/auth/auth.store';
import { Icon, IconName } from '../../shared/icon';

interface AdminLink {
  label: string;
  path: string;
  icon: IconName;
  permission?: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  template: `
    <div class="admin-shell" dir="rtl">
      <header class="admin-topbar">
        <button
          type="button"
          class="admin-topbar__burger"
          (click)="menuOpen.set(!menuOpen())"
          [attr.aria-expanded]="menuOpen()"
          aria-label="منوی پنل"
        >
          <app-icon [name]="menuOpen() ? 'close' : 'menu'" [size]="22" />
        </button>
        <a class="admin-topbar__brand" routerLink="/admin/dashboard">
          <img src="media/logo.png" alt="" />
          <span>پنل مدیریت</span>
        </a>
        <button type="button" class="admin-topbar__out" (click)="logout()" aria-label="خروج">
          <app-icon name="lock" [size]="17" />
        </button>
      </header>

      @if (menuOpen()) {
        <div class="admin-backdrop" (click)="menuOpen.set(false)" aria-hidden="true"></div>
      }

      <aside class="admin-side" [class.admin-side--open]="menuOpen()">
        <a class="admin-side__brand" routerLink="/admin/dashboard" (click)="menuOpen.set(false)">
          <img src="media/logo.png" alt="" />
          <span>پنل مدیریت</span>
        </a>

        <nav class="admin-nav" aria-label="منوی پنل مدیریت">
          @for (link of links(); track link.path) {
            <a
              [routerLink]="link.path"
              routerLinkActive="active"
              (click)="menuOpen.set(false)"
            >
              <app-icon [name]="link.icon" [size]="18" />
              {{ link.label }}
            </a>
          }
        </nav>

        <div class="admin-side__foot">
          <span class="admin-side__user">
            <app-icon name="user" [size]="16" />
            {{ auth.displayName() || 'کاربر پنل' }}
          </span>
          <a routerLink="/fa" class="admin-side__link">
            <app-icon name="external" [size]="15" />
            بازگشت به سایت
          </a>
          <button type="button" (click)="logout()">
            <app-icon name="lock" [size]="15" />
            خروج
          </button>
        </div>
      </aside>

      <main class="admin-main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    .admin-topbar {
      display: none;
    }

    .admin-backdrop {
      display: none;
    }

    @media (max-width: 900px) {
      .admin-topbar {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        position: sticky;
        top: 0;
        z-index: 70;
        padding: 0.55rem 0.9rem;
        padding-top: calc(0.55rem + env(safe-area-inset-top));
        background: var(--ry-forest);
        color: var(--ry-on-green);
      }

      .admin-topbar__burger,
      .admin-topbar__out {
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 10px;
        border: 1px solid rgba(246, 243, 232, 0.25);
        background: transparent;
        color: var(--ry-on-green);
        cursor: pointer;
      }

      .admin-topbar__brand {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex: 1;
        font-size: 0.9rem;
        font-weight: 600;
      }

      .admin-topbar__brand img {
        height: 34px;
        width: auto;
        border-radius: 7px;
        background: rgba(246, 243, 232, 0.92);
        padding: 0.15rem 0.3rem;
      }

      .admin-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        z-index: 80;
        background: rgba(6, 24, 14, 0.5);
        backdrop-filter: blur(2px);
      }

      .admin-side {
        position: fixed !important;
        inset-block: 0;
        inset-inline-start: 0;
        z-index: 90;
        width: min(82vw, 300px);
        transform: translateX(100%);
        transition: transform 0.24s var(--ry-ease);
        box-shadow: -24px 0 60px -30px rgba(4, 20, 11, 0.6);
      }

      .admin-side--open {
        transform: none;
      }

      .admin-nav a {
        padding-block: 0.7rem !important;
      }
    }
  `,
})
export class AdminLayout implements OnDestroy {
  readonly auth = inject(AuthStore);
  readonly menuOpen = signal(false);
  private readonly router = inject(Router);
  private readonly timer = setInterval(() => this.checkSession(), 30_000);

  private readonly allLinks: AdminLink[] = [
    { label: 'داشبورد', path: '/admin/dashboard', icon: 'chart' },
    { label: 'محصولات', path: '/admin/products', icon: 'package', permission: 'products.write' },
    { label: 'اخبار', path: '/admin/news', icon: 'news', permission: 'news.write' },
    { label: 'مقالات و بلاگ', path: '/admin/blog', icon: 'pen', permission: 'news.write' },
    { label: 'مزایدات و مناقصات', path: '/admin/tenders', icon: 'file', permission: 'content.write' },
    { label: 'مدیریت محتوا', path: '/admin/content', icon: 'pen', permission: 'content.write' },
    { label: 'منوهای سایت', path: '/admin/menus', icon: 'grid', permission: 'settings.write' },
    { label: 'نمایندگی‌ها', path: '/admin/agencies', icon: 'map-pin', permission: 'settings.write' },
    { label: 'فرم‌های دریافتی', path: '/admin/forms', icon: 'message', permission: 'forms.read' },
    { label: 'کاربران و نقش‌ها', path: '/admin/users', icon: 'users', permission: 'users.write' },
    { label: 'فعالیت کاربران', path: '/admin/activity', icon: 'clock', permission: 'audit.read' },
    { label: 'خطاها و لاگ‌ها', path: '/admin/logs', icon: 'file', permission: 'logs.read' },
    { label: 'عمومی', path: '/admin/general', icon: 'shield', permission: 'settings.write' },
  ];

  readonly links = computed(() =>
    this.allLinks.filter((link) => !link.permission || this.auth.can(link.permission)),
  );

  logout(): void {
    this.auth.clear();
    void this.router.navigateByUrl('/admin/login');
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  private checkSession(): void {
    if (this.auth.token() && !this.auth.isValid()) {
      this.logout();
    }
  }
}
