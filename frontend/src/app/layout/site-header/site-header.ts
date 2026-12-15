import { Component, ElementRef, HostListener, inject, signal, OnDestroy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { COMPANY, NavItem, NavLink } from '../../core/content/site-content';
import { LocaleCode, LocaleService, SITE_LOCALES } from '../../core/i18n/locale.service';
import { SiteSettingsService } from '../../core/content/site-settings.service';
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
export class SiteHeader implements OnDestroy {
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly menus = inject(SiteMenuService);
  private readonly settings = inject(SiteSettingsService);

  readonly i18n = inject(LocaleService);
  readonly nav = this.menus.header;
  readonly company = COMPANY;
  readonly locales = SITE_LOCALES;
  readonly showAdminLogin = this.settings.showAdminLogin;
  readonly href = href;

  readonly langOpen = signal(false);
  readonly openMenu = signal<string | null>(null);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  readonly mobileOpen = signal(false);
  readonly mobileGroup = signal<string | null>(null);
  readonly searchOpen = signal(false);
  readonly scrolled = signal(false);

  constructor() {
    this.router.events.subscribe(() => {
      this.openMenu.set(null);
      this.langOpen.set(false);
      this.mobileOpen.set(false);
      this.mobileGroup.set(null);
      this.searchOpen.set(false);
      this.unlock();
    });
  }

  setMenu(label: string): void {
    this.clearCloseTimer();
    this.openMenu.set(label);
  }

  toggleMenu(label: string): void {
    this.clearCloseTimer();
    this.openMenu.update((current) => (current === label ? null : label));
  }

  scheduleCloseMenu(): void {
    this.clearCloseTimer();
    this.closeTimer = setTimeout(() => this.openMenu.set(null), 500);
  }

  cancelCloseMenu(): void {
    this.clearCloseTimer();
  }

  private clearCloseTimer(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  closeMenu(): void {
    this.openMenu.set(null);
  }

  toggleLang(): void {
    this.openMenu.set(null);
    this.langOpen.update((open) => !open);
  }

  chooseLocale(code: LocaleCode): void {
    this.i18n.set(code);
    this.langOpen.set(false);
    this.closeMobile();
  }

  label(path: string | undefined, fallback: string): string {
    return this.i18n.navLabel(path, fallback);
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
    if (this.langOpen()) {
      this.langOpen.set(false);
      return;
    }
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
    if (!this.openMenu() && !this.langOpen()) {
      return;
    }
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.openMenu.set(null);
      this.langOpen.set(false);
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    // Hysteresis: a single threshold makes the bar collapse, which shifts the
    // page and flips the threshold again, so the header jumps up and down.
    if (!this.scrolled() && y > 48) {
      this.scrolled.set(true);
    } else if (this.scrolled() && y < 8) {
      this.scrolled.set(false);
    }
  }

  private syncScrollLock(lock: boolean): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  ngOnDestroy(): void {
    this.clearCloseTimer();
  }

  private unlock(): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.body.style.overflow = '';
  }
}
