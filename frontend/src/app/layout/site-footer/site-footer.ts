import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  COMPANY,
  PRODUCT_CATEGORIES,
  STOCK_REPORTS,
} from '../../core/content/site-content';
import { href } from '../../core/content/href';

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

  readonly quickLinks = [
    { label: 'خانه', path: '/' },
    { label: 'درباره ما', path: '/about' },
    { label: 'محصولات', path: '/products' },
    { label: 'افتخارات', path: '/honors' },
    { label: 'اخبار و اطلاعیه‌ها', path: '/news' },
    { label: 'ارتباط با ما', path: '/contact' },
  ];
}
