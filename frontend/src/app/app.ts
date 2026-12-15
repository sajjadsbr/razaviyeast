import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { SiteHeader } from './layout/site-header/site-header';
import { SiteFooter } from './layout/site-footer/site-footer';
import { ConfirmDialog } from './shared/confirm-dialog';
import { SeoService } from './core/seo/seo.service';

@Component({
  imports: [RouterOutlet, SiteHeader, SiteFooter, ConfirmDialog],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);
  readonly isAdmin = signal(this.router.url.startsWith('/admin'));

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.isAdmin.set(this.router.url.startsWith('/admin'));
        this.seo.apply(this.router.url);

        // Every new page starts at the top, even when the browser tries to keep
        // the old offset after a lazy chunk renders.
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      });
  }
}
