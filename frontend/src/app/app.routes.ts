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
    path: 'fa/about/:slug',
    loadComponent: () => import('./features/pages/about.page').then((m) => m.AboutPage),
    title: 'درباره ما | خمیرمایه رضوی',
  },
  {
    path: 'fa/managers',
    loadComponent: () => import('./features/pages/people.pages').then((m) => m.ManagersPage),
    title: 'مدیران | خمیرمایه رضوی',
  },
  {
    path: 'fa/board',
    loadComponent: () => import('./features/pages/people.pages').then((m) => m.BoardPage),
    title: 'هیئت‌مدیره | خمیرمایه رضوی',
  },
  {
    path: 'fa/honors',
    loadComponent: () => import('./features/pages/honors.page').then((m) => m.HonorsPage),
    title: 'افتخارات | خمیرمایه رضوی',
  },
  {
    path: 'fa/news',
    loadComponent: () => import('./features/pages/news-list.page').then((m) => m.NewsListPage),
    title: 'اخبار | خمیرمایه رضوی',
  },
  {
    path: 'fa/news/:id',
    loadComponent: () =>
      import('./features/pages/news-detail.page').then((m) => m.NewsDetailPage),
  },
  {
    path: 'fa/stock',
    loadComponent: () => import('./features/pages/stock.page').then((m) => m.StockPage),
    title: 'خمیرمایه رضوی در بورس',
  },
  {
    path: 'fa/stock/:slug',
    loadComponent: () => import('./features/pages/stock.page').then((m) => m.StockPage),
  },
  {
    path: 'fa/brands',
    loadComponent: () => import('./features/pages/brands.page').then((m) => m.BrandsPage),
    title: 'نمانام‌ها | خمیرمایه رضوی',
  },
  {
    path: 'fa/contact',
    loadComponent: () => import('./features/pages/contact.page').then((m) => m.ContactPage),
    title: 'ارتباط با ما | خمیرمایه رضوی',
  },
  {
    path: 'fa/contact/:section',
    loadComponent: () => import('./features/pages/contact.page').then((m) => m.ContactPage),
  },
  {
    path: '**',
    loadComponent: () => import('./features/pages/pending.page').then((m) => m.PendingPage),
  },
];
