import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

/** Keeps canonical link, Open Graph tags and organization JSON-LD in sync with the route. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly doc = inject(DOCUMENT);

  apply(url: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    const origin = window.location.origin;
    const clean = url.split('?')[0].split('#')[0];
    const isAdmin = clean.startsWith('/admin');
    if (isAdmin) {
      this.remove('link[rel="canonical"]');
      this.remove('meta[property="og:url"]');
      return;
    }
    const canonical = `${origin}${clean === '/' ? '/fa' : clean}`;
    this.meta('link', 'canonical', canonical);
    this.attr('meta[property="og:url"]', 'meta', 'og:url', canonical);
    this.attr('meta[property="og:title"]', 'meta', 'og:title', this.title.getTitle(), 'property');
    const description = this.metaContent('name="description"');
    this.attr('meta[property="og:description"]', 'meta', 'og:description', description, 'property');
    this.attr('meta[property="og:type"]', 'meta', 'og:type', 'website', 'property');
    this.attr('meta[property="og:site_name"]', 'meta', 'og:site_name', 'خمیرمایه رضوی', 'property');
    this.attr('meta[property="og:locale"]', 'meta', 'og:locale', 'fa_IR', 'property');
    this.attr('meta[name="twitter:card"]', 'meta', 'twitter:card', 'summary_large_image', 'name');
    this.jsonLd(origin);
  }

  private jsonLd(origin: string): void {
    const id = 'ry-jsonld';
    const existing = this.doc.getElementById(id);
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'شرکت خمیرمایه رضوی',
      alternateName: 'Razavi Yeast',
      url: `${origin}/fa`,
      logo: `${origin}/media/logo.png`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'مشهد',
        addressCountry: 'IR',
      },
      sameAs: [`${origin}/fa/about/values`],
    };
    if (existing) {
      existing.textContent = JSON.stringify(data);
      return;
    }
    const script = this.doc.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.doc.head.appendChild(script);
  }

  private metaContent(selector: string): string {
    return this.doc.querySelector(selector)?.getAttribute('content') ?? '';
  }

  private meta(tag: string, rel: string, href: string): void {
    let element = this.doc.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!element) {
      element = this.doc.createElement(tag as 'link');
      element.rel = rel;
      this.doc.head.appendChild(element);
    }
    element.href = href;
  }

  private attr(selector: string, tag: string, key: string, value: string, attrName = 'name'): void {
    let element = this.doc.head.querySelector<HTMLMetaElement>(selector);
    if (!element) {
      element = this.doc.createElement(tag as 'meta');
      element.setAttribute(attrName, key);
      this.doc.head.appendChild(element);
    }
    element.setAttribute('content', value);
  }

  private remove(selector: string): void {
    this.doc.head.querySelector(selector)?.remove();
  }
}
