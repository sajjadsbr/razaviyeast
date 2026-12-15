import { Component, inject } from '@angular/core';
import { SiteSettingsService } from '../../core/content/site-settings.service';
import { HeroSlider } from './hero-slider';
import { ProductsSection } from './products-section';
import { AboutSection } from './about-section';
import { AwardsSection } from './awards-section';
import { ManagersSection } from './managers-section';
import { NewsSection } from './news-section';
import { NewsletterSection } from './newsletter-section';
import { MANAGERS, NEWS, PRODUCTS } from '../../core/content/site-content';
import { HONORS } from '../../core/content/honors.generated';

@Component({
  selector: 'app-home-page',
  imports: [
    HeroSlider,
    ProductsSection,
    AboutSection,
    AwardsSection,
    ManagersSection,
    NewsSection,
    NewsletterSection,
  ],
  template: `
    <app-hero-slider />
    <app-about-section />
    @if (settings.settings().showProducts) {
      <app-products-section [products]="products" />
    }
    @if (settings.settings().showAwards) {
      <app-awards-section [items]="awards" />
    }
    @if (settings.settings().showManagers) {
      <app-managers-section [items]="managers" />
    }
    @if (settings.settings().showNews) {
      <app-news-section [items]="news" />
    }
    @if (settings.settings().showNewsletter) {
      <app-newsletter-section />
    }
  `,
})
export class HomePage {
  readonly settings = inject(SiteSettingsService);
  readonly products = PRODUCTS;
  readonly awards = HONORS.slice(0, 5);
  readonly managers = MANAGERS;
  readonly news = NEWS;
}
