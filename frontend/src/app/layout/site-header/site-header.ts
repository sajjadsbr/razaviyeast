import { Component, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NAV, COMPANY, LOCALES, NavItem } from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly router = inject(Router);

  readonly nav: NavItem[] = NAV;
  readonly company = COMPANY;
  readonly locales = LOCALES;
  readonly href = href;

  readonly openMenu = signal<string | null>(null);
  readonly mobileOpen = signal(false);
  readonly mobileGroup = signal<string | null>(null);
  readonly searchOpen = signal(false);

  toggleMenu(label: string): void {
    this.openMenu.update((current) => (current === label ? null : label));
  }

  toggleMobile(): void {
    this.mobileOpen.update((open) => !open);
    this.mobileGroup.set(null);
  }

  toggleMobileGroup(label: string): void {
    this.mobileGroup.update((current) => (current === label ? null : label));
  }

  toggleSearch(): void {
    this.searchOpen.update((open) => !open);
  }

  submitSearch(event: Event): void {
    event.preventDefault();
    const input = (event.target as HTMLFormElement).querySelector('input');
    const term = input?.value.trim() ?? '';
    this.searchOpen.set(false);
    this.router.navigate([href('/products')], {
      queryParams: term ? { q: term } : {},
    });
  }
}
