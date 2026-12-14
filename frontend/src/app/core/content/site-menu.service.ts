import { Injectable, afterNextRender, inject, signal } from '@angular/core';
import { ApiClient, PublicMenuItem } from '../api/api-client';
import { NAV, NavItem, NavLink } from './site-content';

export const FOOTER_QUICK_LINKS: NavLink[] = [
  { label: 'خانه', path: '/', icon: 'home' },
  { label: 'درباره ما', path: '/about/history', icon: 'info' },
  { label: 'محصولات', path: '/products', icon: 'package' },
  { label: 'نمایندگی‌ها', path: '/agencies', icon: 'map-pin' },
  { label: 'افتخارات', path: '/honors', icon: 'award' },
  { label: 'اخبار', path: '/news', icon: 'news' },
  { label: 'خمیرمایه رضوی در بورس', path: '/stock', icon: 'chart' },
  { label: 'ارتباط با ما', path: '/contact', icon: 'mail' },
];

/**
 * Header and footer menus. The panel owns them; until the API answers (or when
 * it is offline) the static menu is shown, so the site always renders.
 */
@Injectable({ providedIn: 'root' })
export class SiteMenuService {
  private readonly api = inject(ApiClient);

  readonly header = signal<NavItem[]>(NAV);
  readonly footerLinks = signal<NavLink[]>(FOOTER_QUICK_LINKS);
  readonly loaded = signal(false);

  private started = false;

  constructor() {
    afterNextRender(() => this.load());
  }

  private load(): void {
    if (this.started) {
      return;
    }
    this.started = true;

    this.api.publicMenu('header').subscribe({
      next: (rows) => {
        if (rows.length === 0) {
          return;
        }
        this.header.set(buildTree(rows));
        this.loaded.set(true);
      },
    });

    this.api.publicMenu('footer').subscribe({
      next: (rows) => {
        if (rows.length === 0) {
          return;
        }
        this.footerLinks.set(
          rows.map((row) => ({ label: row.label, path: row.path, icon: row.icon ?? undefined })),
        );
      },
    });
  }
}

function buildTree(rows: PublicMenuItem[]): NavItem[] {
  const roots = rows.filter((row) => row.parentId == null);

  return roots.map((root) => {
    const children = rows
      .filter((row) => row.parentId === root.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    return {
      label: root.label,
      path: root.path || '/',
      icon: root.icon ?? undefined,
      external: root.isExternal,
      highlight: root.highlight,
      children:
        children.length > 0
          ? children.map((child) => ({
              label: child.label,
              path: child.path || '/',
              icon: child.icon ?? undefined,
              external: child.isExternal,
            }))
          : undefined,
    };
  });
}
