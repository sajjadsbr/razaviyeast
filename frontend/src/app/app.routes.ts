import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'fa' },
  {
    path: 'fa',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
    title: 'خمیرمایه رضوی | رضوی، انتخاب سلامتی',
  },
  {
    path: 'fa/products',
    loadComponent: () =>
      import('./features/products/product-list.page').then((m) => m.ProductListPage),
    title: 'محصولات | خمیرمایه رضوی',
  },
  {
    path: 'fa/products/:slug',
    loadComponent: () =>
      import('./features/products/product-detail.page').then((m) => m.ProductDetailPage),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/pages/pending.page').then((m) => m.PendingPage),
  },
];
