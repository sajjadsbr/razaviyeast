import { Component } from '@angular/core';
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
    <app-products-section [products]="products" />
    <app-awards-section [items]="awards" />
    <app-managers-section [items]="managers" />
    <app-news-section [items]="news" />
    <app-newsletter-section />
  `,
})
export class HomePage {
  readonly products = PRODUCTS;
  readonly awards = HONORS.slice(0, 6);
  readonly managers = MANAGERS;
  readonly news = NEWS;
}
