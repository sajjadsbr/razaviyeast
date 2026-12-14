import { RenderMode, ServerRoute } from '@angular/ssr';
import { ABOUT_PAGES, NEWS, PRODUCTS, STOCK_REPORTS } from './core/content/site-content';

export const serverRoutes: ServerRoute[] = [
  { path: 'fa', renderMode: RenderMode.Prerender },
  { path: 'fa/products', renderMode: RenderMode.Prerender },
  { path: 'fa/managers', renderMode: RenderMode.Prerender },
  { path: 'fa/board', renderMode: RenderMode.Prerender },
  { path: 'fa/honors', renderMode: RenderMode.Prerender },
  { path: 'fa/brands', renderMode: RenderMode.Prerender },
  { path: 'fa/news', renderMode: RenderMode.Prerender },
  { path: 'fa/agencies', renderMode: RenderMode.Prerender },
  { path: 'fa/agencies/foreign', renderMode: RenderMode.Prerender },
  { path: 'fa/other', renderMode: RenderMode.Prerender },
  {
    path: 'fa/p/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      ['tenders', 'media', 'blog', 'privacy', 'terms'].map((slug) => ({ slug })),
  },
  { path: 'fa/stock', renderMode: RenderMode.Prerender },
  { path: 'fa/contact', renderMode: RenderMode.Prerender },
  {
    path: 'fa/products/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      PRODUCTS.filter((product) => product.status === 'available').map((product) => ({
        slug: product.slug,
      })),
  },
  {
    path: 'fa/about/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ABOUT_PAGES.map((page) => ({ slug: page.slug })),
  },
  {
    path: 'fa/news/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => NEWS.map((item) => ({ id: item.id })),
  },
  {
    path: 'fa/stock/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => STOCK_REPORTS.map((group) => ({ slug: group.slug })),
  },
  {
    path: 'fa/contact/:section',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      [
        'faq',
        'feedback',
        'cooperation',
        'customer-survey',
        'employees-survey',
        'agencies-survey',
        'suppliers-survey',
      ].map((section) => ({ section })),
  },
  { path: '**', renderMode: RenderMode.Server },
];
