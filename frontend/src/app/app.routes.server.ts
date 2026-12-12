import { RenderMode, ServerRoute } from '@angular/ssr';
import { PRODUCTS } from './core/content/site-content';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'fa',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'fa/products',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'fa/products/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      PRODUCTS.filter((product) => product.status === 'available').map((product) => ({
        slug: product.slug,
      })),
  },
  {
    path: '**',
    renderMode: RenderMode.Server,
  },
];
