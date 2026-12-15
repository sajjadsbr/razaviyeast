import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin.guard';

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
    path: 'fa/agencies',
    loadComponent: () =>
      import('./features/pages/agencies.page').then((m) => m.AgenciesPage),
    title: 'نمایندگی‌های داخلی | خمیرمایه رضوی',
    data: { foreign: false },
  },
  {
    path: 'fa/agencies/foreign',
    loadComponent: () =>
      import('./features/pages/agencies.page').then((m) => m.AgenciesPage),
    title: 'نمایندگی‌های خارجی | خمیرمایه رضوی',
    data: { foreign: true },
  },
  {
    path: 'fa/other',
    loadComponent: () => import('./features/pages/static-page.page').then((m) => m.OtherPage),
    title: 'سایر | خمیرمایه رضوی',
  },
  {
    path: 'fa/p/tenders',
    loadComponent: () => import('./features/pages/tenders.page').then((m) => m.TendersPage),
    title: 'مزایدات و مناقصات | خمیرمایه رضوی',
  },
  {
    path: 'fa/p/media',
    loadComponent: () => import('./features/pages/media.page').then((m) => m.MediaPage),
    title: 'مرکز رسانه‌ای | خمیرمایه رضوی',
  },
  {
    path: 'fa/p/blog',
    loadComponent: () => import('./features/pages/blog.page').then((m) => m.BlogListPage),
    title: 'مقالات و بلاگ | خمیرمایه رضوی',
  },
  {
    path: 'fa/p/:slug',
    loadComponent: () => import('./features/pages/static-page.page').then((m) => m.StaticPage),
  },
  {
    path: 'fa/blog',
    loadComponent: () => import('./features/pages/blog.page').then((m) => m.BlogListPage),
    title: 'مقالات و بلاگ | خمیرمایه رضوی',
  },
  {
    path: 'fa/blog/:slug',
    loadComponent: () => import('./features/pages/blog.page').then((m) => m.BlogDetailPage),
  },
  {
    path: 'fa/tenders',
    loadComponent: () => import('./features/pages/tenders.page').then((m) => m.TendersPage),
    title: 'مزایدات و مناقصات | خمیرمایه رضوی',
  },
  {
    path: 'fa/media',
    loadComponent: () => import('./features/pages/media.page').then((m) => m.MediaPage),
    title: 'مرکز رسانه‌ای | خمیرمایه رضوی',
  },
  {
    path: 'fa/register',
    loadComponent: () => import('./features/pages/account.page').then((m) => m.RegisterPage),
    title: 'ثبت‌نام | خمیرمایه رضوی',
  },
  {
    path: 'fa/login',
    loadComponent: () => import('./features/admin/login.page').then((m) => m.AdminLoginPage),
    title: 'ورود | خمیرمایه رضوی',
  },
  {
    path: 'fa/forgot-password',
    loadComponent: () => import('./features/pages/account.page').then((m) => m.ForgotPasswordPage),
    title: 'بازیابی گذرواژه | خمیرمایه رضوی',
  },
  {
    path: 'fa/reset-password',
    loadComponent: () => import('./features/pages/account.page').then((m) => m.ResetPasswordPage),
    title: 'تعیین گذرواژه تازه | خمیرمایه رضوی',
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
    path: 'admin/login',
    loadComponent: () => import('./features/admin/login.page').then((m) => m.AdminLoginPage),
    title: 'ورود به پنل مدیریت | خمیرمایه رضوی',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard.page').then((m) => m.AdminDashboard),
        title: 'داشبورد | پنل مدیریت',
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/admin/products.page').then((m) => m.AdminProductsPage),
        title: 'محصولات | پنل مدیریت',
      },
      {
        path: 'news',
        loadComponent: () => import('./features/admin/news.page').then((m) => m.AdminNewsPage),
        title: 'اخبار | پنل مدیریت',
      },
      {
        path: 'content',
        loadComponent: () =>
          import('./features/admin/content.page').then((m) => m.AdminContentPage),
        title: 'مدیریت محتوا | پنل مدیریت',
      },
      {
        path: 'menus',
        loadComponent: () =>
          import('./features/admin/menus.page').then((m) => m.AdminMenusPage),
        title: 'منوهای سایت | پنل مدیریت',
      },
      {
        path: 'agencies',
        loadComponent: () =>
          import('./features/admin/agencies.page').then((m) => m.AdminAgenciesPage),
        title: 'نمایندگی‌ها | پنل مدیریت',
      },
      {
        path: 'forms',
        loadComponent: () => import('./features/admin/forms.page').then((m) => m.AdminFormsPage),
        title: 'فرم‌ها | پنل مدیریت',
      },
      {
        path: 'general',
        loadComponent: () => import('./features/admin/general.page').then((m) => m.AdminGeneralPage),
        title: 'عمومی | پنل مدیریت',
      },
      {
        path: 'blog',
        loadComponent: () => import('./features/admin/blog.page').then((m) => m.AdminBlogPage),
        title: 'مقالات و بلاگ | پنل مدیریت',
      },
      {
        path: 'tenders',
        loadComponent: () => import('./features/admin/tenders.page').then((m) => m.AdminTendersPage),
        title: 'مزایدات و مناقصات | پنل مدیریت',
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users.page').then((m) => m.AdminUsersPage),
        title: 'کاربران | پنل مدیریت',
      },
      {
        path: 'activity',
        loadComponent: () =>
          import('./features/admin/activity.page').then((m) => m.AdminActivityPage),
        title: 'فعالیت کاربران | پنل مدیریت',
      },
      {
        path: 'logs',
        loadComponent: () => import('./features/admin/logs.page').then((m) => m.AdminLogsPage),
        title: 'خطاها و لاگ‌ها | پنل مدیریت',
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./features/pages/pending.page').then((m) => m.PendingPage),
  },
];
