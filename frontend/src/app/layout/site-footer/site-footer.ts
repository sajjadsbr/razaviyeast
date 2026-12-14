import { Component, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { currentJalaliYear, toPersianDigits, todayJalali } from '../../core/date/jalali';
import { COMPANY, PRODUCT_CATEGORIES, USEFUL_LINKS } from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { PublicContentService } from '../../core/content/public-content.service';
import { SiteMenuService } from '../../core/content/site-menu.service';
import { Icon } from '../../shared/icon';
import { LocaleService } from '../../core/i18n/locale.service';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Icon],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  readonly company = COMPANY;
  readonly categories = PRODUCT_CATEGORIES;
  readonly href = href;
  readonly usefulLinks = USEFUL_LINKS;

  private readonly content = inject(PublicContentService);
  private readonly menus = inject(SiteMenuService);

  readonly contact = this.content.contact;
  readonly socials = this.content.socials;
  readonly intro = this.content.intro;
  readonly quickLinks = this.menus.footerLinks;

  readonly i18n = inject(LocaleService);

  readonly year = signal<string | null>(null);
  readonly today = signal<string | null>(null);

  constructor() {
    afterNextRender(() => {
      this.year.set(toPersianDigits(currentJalaliYear()));
      this.today.set(todayJalali());
    });
  }

  label(path: string | undefined, fallback: string): string {
    return this.i18n.navLabel(path, fallback);
  }

  backToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
