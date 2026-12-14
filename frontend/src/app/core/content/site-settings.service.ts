import { Injectable, afterNextRender, inject, signal } from '@angular/core';
import { ApiClient } from '../api/api-client';

/**
 * Public site switches. The header lock stays visible until the API says
 * otherwise, so a visitor can always reach the panel if the API is offline.
 */
@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly api = inject(ApiClient);

  readonly showAdminLogin = signal(true);

  constructor() {
    afterNextRender(() => this.reload());
  }

  reload(): void {
    this.api.publicSiteSettings().subscribe({
      next: (row) => this.showAdminLogin.set(row.showAdminLogin),
    });
  }
}
