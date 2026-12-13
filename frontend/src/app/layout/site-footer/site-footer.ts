import { Component, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  currentJalaliYear,
  toPersianDigits,
  todayJalali,
} from '../../core/date/jalali';
import {
  COMPANY,
  PRODUCT_CATEGORIES,
  STOCK_REPORTS,
  USEFUL_LINKS,
} from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { PublicContentService } from '../../core/content/public-content.service';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  readonly company = COMPANY;
  readonly categories = PRODUCT_CATEGORIES;
  readonly reports = STOCK_REPORTS;
  readonly href = href;
  private readonly content = inject(PublicContentService);
  readonly contact = this.content.contact;

  readonly usefulLinks = USEFUL_LINKS;

  // Filled on the client only, so the prerendered page never shows a stale date.
  readonly today = signal<string | null>(null);
  readonly jalaliYear = signal<string | null>(null);

  constructor() {
    afterNextRender(() => {
      this.today.set(todayJalali());
      this.jalaliYear.set(toPersianDigits(currentJalaliYear()));
    });
  }

  readonly quickLinks = [
    { label: 'خانه', path: '/' },
    { label: 'درباره ما', path: '/about/history' },
    { label: 'محصولات', path: '/products' },
    { label: 'نمانام‌ها', path: '/brands' },
    { label: 'افتخارات', path: '/honors' },
    { label: 'اخبار', path: '/news' },
    { label: 'مدیران', path: '/managers' },
    { label: 'ارتباط با ما', path: '/contact' },
  ];
}
