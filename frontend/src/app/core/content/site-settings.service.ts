import { Injectable, afterNextRender, computed, inject, signal } from '@angular/core';
import { ApiClient, SiteSettings } from '../api/api-client';
import { LocaleService } from '../i18n/locale.service';
import { AuthStore } from '../auth/auth.store';

const DEFAULTS: SiteSettings = {
  showAdminLogin: true,
  registrationEnabled: true,
  passwordResetEnabled: true,
  sessionMinutes: 120,
  defaultLocale: 'fa',
  fontFamily: 'vazirmatn',
  baseFontSize: 100,
  theme: 'light',
  showUtilityBar: true,
  showProducts: true,
  showAwards: true,
  showManagers: true,
  showNews: true,
  showNewsletter: true,
  passwordMinLength: 8,
  passwordRequireUpper: true,
  passwordRequireLower: true,
  passwordRequireDigit: true,
  passwordRequireSymbol: false,
};

/**
 * Public site switches and the general look (theme, font, size). The header
 * lock stays visible until the API says otherwise, so a visitor can always
 * reach the panel if the API is offline.
 */
@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly api = inject(ApiClient);
  private readonly i18n = inject(LocaleService);
  private readonly auth = inject(AuthStore);

  readonly settings = signal<SiteSettings>(DEFAULTS);
  readonly showAdminLogin = computed(() => this.settings().showAdminLogin);

  constructor() {
    afterNextRender(() => this.reload());
  }

  reload(): void {
    this.api.publicSiteSettings().subscribe({
      next: (row) => {
        const merged = { ...DEFAULTS, ...row };
        this.settings.set(merged);
        this.applyLook(merged);
        this.i18n.applyDefault(merged.defaultLocale);
        this.auth.setSessionLimit(merged.sessionMinutes);
      },
    });
  }

  /** Applies theme, font family and root font size to the document. */
  applyLook(settings: SiteSettings): void {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme || 'light');
    root.setAttribute('data-font', settings.fontFamily || 'vazirmatn');
    root.style.fontSize = `${Math.min(140, Math.max(80, settings.baseFontSize || 100))}%`;
  }
}
