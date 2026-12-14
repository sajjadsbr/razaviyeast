import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { COMPANY, LOCALES, NavItem, NavLink } from '../../core/content/site-content';
import { SiteMenuService } from '../../core/content/site-menu.service';
import { href } from '../../core/content/href';
import { Icon } from '../../shared/icon';
import { SearchOverlay } from '../../shared/search-overlay';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, Icon, SearchOverlay],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly menus = inject(SiteMenuService);

  readonly nav = this.menus.header;
  readonly company = COMPANY;
  readonly locales = LOCALES;
  readonly href = href;

  readonly openMenu = signal<string | null>(null);
  readonly mobileOpen = signal(false);
  readonly mobileGroup = signal<string | null>(null);
  readonly searchOpen = signal(false);
  readonly scrolled = signal(false);

  constructor() {
    this.router.events.subscribe(() => {
      this.openMenu.set(null);
      this.mobileOpen.set(false);
      this.mobileGroup.set(null);
      this.searchOpen.set(false);
      this.unlock();
    });
  }

  toggleMenu(label: string): void {
    this.openMenu.update((current) => (current === label ? null : label));
  }

  closeMenu(): void {
    this.openMenu.set(null);
  }

  toggleMobile(): void {
    const next = !this.mobileOpen();
    this.mobileOpen.set(next);
    this.mobileGroup.set(null);
    this.syncScrollLock(next || this.searchOpen());
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
    this.mobileGroup.set(null);
    this.syncScrollLock(this.searchOpen());
  }

  toggleMobileGroup(label: string): void {
    this.mobileGroup.update((current) => (current === label ? null : label));
  }

  openSearch(): void {
    this.mobileOpen.set(false);
    this.openMenu.set(null);
    this.searchOpen.set(true);
    this.syncScrollLock(true);
  }

  closeSearch(): void {
    this.searchOpen.set(false);
    this.syncScrollLock(this.mobileOpen());
  }

  isExternal(link: NavItem | NavLink): boolean {
    return !!link.external || /^https?:/i.test(link.path ?? '');
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.searchOpen()) {
      this.closeSearch();
      return;
    }
    if (this.mobileOpen()) {
      this.closeMobile();
      return;
    }
    this.openMenu.set(null);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.openMenu()) {
      return;
    }
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.openMenu.set(null);
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }

  private syncScrollLock(lock: boolean): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  private unlock(): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.body.style.overflow = '';
  }
}
