import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type LocaleCode = 'fa' | 'en' | 'ar' | 'ru';

export interface SiteLocale {
  code: LocaleCode;
  label: string;
  short: string;
  dir: 'rtl' | 'ltr';
}

export const SITE_LOCALES: SiteLocale[] = [
  { code: 'fa', label: 'فارسی', short: 'FA', dir: 'rtl' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'ru', label: 'Русский', short: 'RU', dir: 'ltr' },
];

/** [fa, en, ar, ru] */
const TEXT: Record<string, [string, string, string, string]> = {
  'util.stock': ['خمیرمایه رضوی در بورس', 'Razavi Yeast on the stock market', 'خميرة رضوي في البورصة', 'Razavi Yeast на бирже'],
  'util.admin': ['ورود مدیران', 'Admin login', 'دخول الإدارة', 'Вход для админа'],
  'util.search': ['جست‌وجو', 'Search', 'بحث', 'Поиск'],
  'util.lang': ['انتخاب زبان', 'Choose language', 'اختيار اللغة', 'Выбор языка'],
  'drawer.title': ['منو', 'Menu', 'القائمة', 'Меню'],
  'drawer.open': ['باز کردن منو', 'Open menu', 'فتح القائمة', 'Открыть меню'],
  'drawer.close': ['بستن منو', 'Close menu', 'إغلاق القائمة', 'Закрыть меню'],
  'brand.tagline': ['رضوی، انتخاب سلامتی', 'Razavi, the healthy choice', 'رضوي، خيار الصحة', 'Razavi — здоровый выбор'],

  'nav.home': ['خانه', 'Home', 'الرئيسية', 'Главная'],
  'nav.about': ['درباره ما', 'About us', 'من نحن', 'О компании'],
  'nav.products': ['محصولات', 'Products', 'المنتجات', 'Продукция'],
  'nav.managers': ['مدیران', 'Managers', 'المديرون', 'Руководство'],
  'nav.board': ['هیئت‌مدیره', 'Board of directors', 'مجلس الإدارة', 'Совет директоров'],
  'nav.agencies': ['نمایندگی‌ها', 'Agencies', 'الوكلاء', 'Дистрибьюторы'],
  'nav.honors': ['افتخارات', 'Awards', 'الجوائز', 'Награды'],
  'nav.news': ['اخبار', 'News', 'الأخبار', 'Новости'],
  'nav.stock': ['خمیرمایه رضوی در بورس', 'Stock market', 'البورصة', 'Биржа'],
  'nav.contact': ['ارتباط با ما', 'Contact us', 'اتصل بنا', 'Контакты'],
  'nav.other': ['سایر', 'More', 'المزيد', 'Другое'],
  'nav.brands': ['نمانام‌ها', 'Brands', 'العلامات', 'Бренды'],
  'nav.foreignAgencies': ['نمایندگی‌های خارجی', 'Foreign agencies', 'الوكلاء الخارجيون', 'Зарубежные дистрибьюторы'],

  'hero.1.title': ['رضوی، انتخاب سلامتی', 'Razavi, the healthy choice', 'رضوي، خيار الصحة', 'Razavi — здоровый выбор'],
  'hero.1.subtitle': ['همراه همیشگی سلامت و کیفیت زندگی', 'A lasting partner for health and quality of life', 'رفيق دائم للصحة وجودة الحياة', 'Постоянный партнёр здоровья и качества жизни'],
  'hero.1.body': [
    'خمیرمایه خشک و تازه و بهبوددهنده‌های نان رضوی، برای نانوایی‌ها و صنایع غذایی در سراسر کشور.',
    'Razavi dry and fresh yeast and bread improvers for bakeries and food makers across the country.',
    'خميرة رضوي الجافة والطازجة ومحسنات الخبز للمخابز وصناعات الغذاء في أنحاء البلاد.',
    'Сухие и свежие дрожжи Razavi и улучшители хлеба для пекарен и пищевой промышленности по всей стране.',
  ],
  'hero.2.title': ['محصولات رضوی و عالیمایه', 'Razavi and Alimaye products', 'منتجات رضوي وعاليمایه', 'Продукты Razavi и Alimaye'],
  'hero.2.subtitle': ['دو برند، یک استاندارد کیفیت', 'Two brands, one quality standard', 'علامتان ومعيار جودة واحد', 'Два бренда, один стандарт качества'],
  'hero.2.body': [
    'خمیرمایه خشک در بسته‌های ۸۵ گرمی تا ۲۰ کیلوگرمی و بهبوددهنده‌های نان برگر، تست و باگت.',
    'Dry yeast in packs from 85 g to 20 kg and improvers for burger, toast and baguette breads.',
    'خميرة جافة بعبوات من ٨٥ غراماً إلى ٢٠ كيلوغراماً ومحسنات لخبز البرغر والتوست والباغيت.',
    'Сухие дрожжи в упаковках от 85 г до 20 кг и улучшители для бургерного, тостового и багетного хлеба.',
  ],
  'products.eyebrow': ['سبد محصولات', 'Product range', 'مجموعة المنتجات', 'Ассортимент'],
  'products.title': ['محصولات ما', 'Our products', 'منتجاتنا', 'Наша продукция'],
  'products.lede': [
    'از بسته‌های خانگی تا کیسه‌های صنعتی، برای هر پخت و هر خط تولید.',
    'From home packs to industrial bags, for every bake and every line.',
    'من العبوات المنزلية إلى الأكياس الصناعية، لكل خبز وكل خط إنتاج.',
    'От домашних упаковок до промышленных мешков — для любой выпечки и линии.',
  ],
  'products.all': ['همه محصولات', 'All products', 'كل المنتجات', 'Вся продукция'],
  'products.empty': ['محصولی در این دسته ثبت نشده است.', 'No products in this category yet.', 'لا منتجات في هذه الفئة بعد.', 'В этой категории пока нет продуктов.'],
  'products.group': ['دسته‌بندی محصولات', 'Product categories', 'فئات المنتجات', 'Категории продуктов'],
  'products.inCategory': ['محصول در این دسته', 'products in this category', 'منتجات في هذه الفئة', 'продуктов в категории'],
  'products.fullList': ['مشاهده فهرست کامل محصولات', 'See the full product list', 'عرض القائمة الكاملة', 'Полный список продукции'],
  'products.industrial': ['بسته‌بندی صنعتی', 'Industrial pack', 'عبوة صناعية', 'Промышленная упаковка'],
  'products.details': ['جزئیات', 'Details', 'التفاصيل', 'Подробнее'],
  'cat.dry': ['خمیرمایه خشک', 'Dry yeast', 'خميرة جافة', 'Сухие дрожжи'],
  'cat.fresh': ['خمیرمایه تازه', 'Fresh yeast', 'خميرة طازجة', 'Свежие дрожжи'],
  'cat.improver': ['بهبوددهنده نان', 'Bread improver', 'محسن الخبز', 'Улучшитель хлеба'],
  'cat.non-bread': ['محصولات غیر نانی', 'Non-bread products', 'منتجات غير الخبز', 'Нехлебная продукция'],

  'hero.products': ['مشاهده محصولات', 'View products', 'عرض المنتجات', 'Смотреть продукцию'],
  'hero.about': ['آشنایی با شرکت', 'About the company', 'تعرّف على الشركة', 'О компании'],
  'hero.prev': ['اسلاید قبلی', 'Previous slide', 'الشريحة السابقة', 'Предыдущий слайд'],
  'hero.next': ['اسلاید بعدی', 'Next slide', 'الشريحة التالية', 'Следующий слайд'],

  'about.eyebrow': ['معرفی شرکت', 'Company profile', 'نبذة عن الشركة', 'О компании'],
  'about.title': [
    'خمیرمایه‌ای که نان را بهتر می‌کند',
    'The yeast that makes bread better',
    'الخميرة التي تجعل الخبز أفضل',
    'Дрожжи, которые делают хлеб лучше',
  ],
  'about.body': [
    'شرکت خمیرمایه رضوی (سهامی عام) در ۲۷ مهر ۱۳۷۶ تاسیس شد و کارخانه آن در کیلومتر ۶۷ جاده مشهد – قوچان قرار دارد. بهره‌برداری از کارخانه در تیرماه ۱۳۸۰ با تولید خمیرمایه تازه آغاز شد و امروز انواع خمیرمایه خشک و بهبوددهنده‌های نان در آن تولید می‌شود.',
    'Razavi Yeast (a public company) was founded in October 1997. Its plant sits at km 67 of the Mashhad–Quchan road. Production began in July 2001 with fresh yeast; today the plant makes dry yeast and bread improvers.',
    'تأسست شركة خميرة رضوي (مساهمة عامة) في أكتوبر ١٩٩٧، ويقع مصنعها على الكيلومتر ٦٧ من طريق مشهد–قوتشان. بدأ الإنتاج في يوليو ٢٠٠١ بالخميرة الطازجة، وتنتج اليوم الخميرة الجافة ومحسنات الخبز.',
    'Компания Razavi Yeast (публичное акционерное общество) основана в октябре 1997 года. Завод расположен на 67-м км дороги Мешхед — Кучан. Производство началось в июле 2001 года со свежих дрожжей; сегодня завод выпускает сухие дрожжи и улучшители хлеба.',
  ],
  'about.founded': ['تأسیس شرکت', 'Founded', 'سنة التأسيس', 'Год основания'],
  'about.symbol': ['نماد بورسی', 'Stock symbol', 'رمز السهم', 'Тикер'],
  'about.market': ['بازار', 'Market', 'السوق', 'Рынок'],
  'about.marketValue': ['داخلی و صادراتی', 'Domestic and export', 'محلي وتصديري', 'Внутренний и экспорт'],
  'about.agencies': ['نمایندگی‌ها', 'Agencies', 'الوكلاء', 'Дистрибьюторы'],
  'about.agenciesValue': ['داخلی و خارجی', 'Domestic and foreign', 'محلية وخارجية', 'Внутренние и зарубежные'],
  'about.factory': ['کارخانه در جاده مشهد – قوچان', 'Plant on the Mashhad–Quchan road', 'المصنع على طريق مشهد–قوتشان', 'Завод на дороге Мешхед — Кучан'],
  'about.since': ['در حال تولید از تیر ۱۳۸۰', 'Producing since July 2001', 'ينتج منذ يوليو ٢٠٠١', 'Работает с июля 2001'],
  'about.brandsCount': ['برند فعال', 'active brands', 'علامة نشطة', 'активных бренда'],
  'about.brandsSub': ['رضوی و عالیمایه', 'Razavi and Alimaye', 'رضوي وعاليمایه', 'Razavi и Alimaye'],
  'about.cta': ['درباره ما', 'About us', 'من نحن', 'О компании'],
  'about.honors': ['افتخارات شرکت', 'Company awards', 'جوائز الشركة', 'Награды компании'],

  'awards.eyebrow': ['افتخارات شرکت', 'Company awards', 'جوائز الشركة', 'Награды компании'],
  'awards.title': ['افتخارات و استانداردها', 'Awards and standards', 'الجوائز والمعايير', 'Награды и стандарты'],
  'awards.lede': ['لوح‌ها و گواهی‌های تقدیر شرکت در سال‌های گذشته', 'Plaques and certificates the company received over the years', 'دروع وشهادات تقدير حصلت عليها الشركة في السنوات الماضية', 'Награды и сертификаты компании за прошлые годы'],
  'awards.all': ['همه افتخارات', 'All awards', 'كل الجوائز', 'Все награды'],
  'awards.year': ['سال', 'Year', 'سنة', 'Год'],

  'managers.eyebrow': ['تیم مدیریت', 'Management team', 'فريق الإدارة', 'Команда управления'],
  'managers.title': ['معرفی مدیران', 'Our managers', 'تعريف المديرين', 'Наше руководство'],
  'managers.lede': [
    'تجربه‌ای که از تولید تا بازار، پشت هر بسته خمیرمایه رضوی است.',
    'Experience from production to market behind every pack of Razavi yeast.',
    'خبرة من الإنتاج إلى السوق تقف وراء كل عبوة من خميرة رضوي.',
    'Опыт от производства до рынка стоит за каждой упаковкой дрожжей Razavi.',
  ],
  'managers.all': ['همه مدیران و مسئولیت‌ها', 'All managers and roles', 'كل المديرين والمسؤوليات', 'Все руководители'],

  'news.title': ['آخرین اخبار', 'Latest news', 'آخر الأخبار', 'Последние новости'],
  'news.lede': ['خبرهای شرکت، بازار سرمایه و صنعت', 'Company, capital market and industry news', 'أخبار الشركة وسوق المال والصناعة', 'Новости компании, рынка и отрасли'],
  'news.all': ['مشاهده همه اخبار', 'All news', 'كل الأخبار', 'Все новости'],
  'news.more': ['ادامه خبر', 'Read more', 'اقرأ المزيد', 'Подробнее'],

  'letter.title': ['عضویت در خبرنامه', 'Newsletter', 'الاشتراك في النشرة', 'Подписка на рассылку'],
  'letter.text': ['برای دریافت خبرهای شرکت، اطلاعیه‌ها و اطلاعات محصولات در خبرنامه عضو شوید.', 'Subscribe to get company news, notices and product updates.', 'اشترك للحصول على أخبار الشركة والإعلانات ومعلومات المنتجات.', 'Подпишитесь на новости компании, объявления и информацию о продуктах.'],
  'letter.placeholder': ['آدرس ایمیل خود را وارد کنید', 'Enter your email address', 'أدخل بريدك الإلكتروني', 'Введите адрес эл. почты'],
  'letter.cta': ['عضویت', 'Subscribe', 'اشتراك', 'Подписаться'],
  'letter.note': [
    'این فرم هنوز به سرور وصل نشده است؛ ثبت عضویت پس از راه‌اندازی سرویس انجام می‌شود.',
    'This form is not connected to the server yet; sign-ups start after the service is live.',
    'هذا النموذج غير متصل بالخادم بعد؛ يبدأ التسجيل بعد تشغيل الخدمة.',
    'Форма пока не подключена к серверу; регистрация начнётся после запуска сервиса.',
  ],

  'footer.quick': ['دسترسی سریع', 'Quick links', 'روابط سريعة', 'Быстрые ссылки'],
  'footer.contact': ['اطلاعات تماس', 'Contact', 'معلومات الاتصال', 'Контакты'],
  'footer.links': ['لینک‌های مفید', 'Useful links', 'روابط مفيدة', 'Полезные ссылки'],
  'footer.factory': ['کارخانه', 'Plant', 'المصنع', 'Завод'],
  'footer.office': ['دفتر مرکزی', 'Head office', 'المكتب الرئيسي', 'Офис'],
  'footer.hours': ['ساعت کاری', 'Working hours', 'ساعات العمل', 'Часы работы'],
  'footer.ctaButton': ['ارتباط با ما', 'Contact us', 'اتصل بنا', 'Связаться'],
  'footer.top': ['بازگشت به بالا', 'Back to top', 'إلى الأعلى', 'Наверх'],
  'footer.copyright': ['همه حقوق برای شرکت خمیرمایه رضوی محفوظ است.', 'All rights reserved by Razavi Yeast.', 'جميع الحقوق محفوظة لشركة خميرة رضوي.', 'Все права принадлежат Razavi Yeast.'],
  'footer.codal': ['کدال', 'CODAL', 'كودال', 'CODAL'],
  'footer.products': ['محصولات', 'Products', 'المنتجات', 'Продукция'],
  'footer.phone': ['تلفن', 'Phone', 'الهاتف', 'Телефон'],
  'footer.fax': ['فکس', 'Fax', 'الفاكس', 'Факс'],
  'footer.email': ['ایمیل', 'Email', 'البريد', 'Эл. почта'],
  'footer.officeShort': ['دفتر', 'Office', 'المكتب', 'Офис'],
  'footer.map': ['مشاهده روی نقشه', 'View on map', 'عرض على الخريطة', 'Посмотреть на карте'],
  'footer.legal': ['لینک‌های حقوقی', 'Legal links', 'روابط قانونية', 'Правовая информация'],
  'footer.privacy': ['حریم خصوصی', 'Privacy', 'الخصوصية', 'Конфиденциальность'],
  'footer.terms': ['شرایط استفاده', 'Terms', 'الشروط', 'Условия'],
  'footer.support': ['پشتیبانی', 'Support', 'الدعم', 'Поддержка'],
  'footer.ctaEyebrow': ['همراه شما در هر پخت', 'With you in every bake', 'معك في كل خبز', 'С вами в каждой выпечке'],
  'footer.ctaTitle': [
    'برای انتخاب محصول درست، مشاوره بگیرید.',
    'Ask for advice before you choose a product.',
    'استشرنا قبل اختيار المنتج.',
    'Получите консультацию перед выбором продукта.',
  ],
  'footer.ctaText': [
    'کارشناسان فنی خمیرمایه رضوی برای انتخاب خمیرمایه و بهبوددهنده مناسب خط تولید شما آماده پاسخ‌گویی هستند.',
    'Razavi Yeast specialists help you pick the right yeast and improver for your production line.',
    'خبراء خميرة رضوي جاهزون لمساعدتك في اختيار الخميرة والمحسن المناسبين لخط إنتاجك.',
    'Специалисты Razavi Yeast помогут выбрать дрожжи и улучшитель для вашей линии.',
  ],
  'footer.form': ['فرم ارتباط با ما', 'Contact form', 'نموذج الاتصال', 'Форма связи'],
  'footer.social': ['شبکه‌های اجتماعی', 'Social networks', 'شبكات التواصل', 'Соцсети'],


  'search.title': ['جست‌وجو در سایت', 'Search the site', 'البحث في الموقع', 'Поиск по сайту'],
  'search.placeholder': ['نام محصول، خبر یا صفحه…', 'Product, news or page name…', 'اسم منتج أو خبر أو صفحة…', 'Название продукта, новости или страницы…'],
  'search.products': ['محصولات', 'Products', 'المنتجات', 'Продукция'],
  'search.news': ['اخبار', 'News', 'الأخبار', 'Новости'],
  'search.pages': ['صفحه‌ها', 'Pages', 'الصفحات', 'Страницы'],
  'search.empty': ['نتیجه‌ای پیدا نشد.', 'No results found.', 'لا توجد نتائج.', 'Ничего не найдено.'],
  'search.hint': ['برای جست‌وجو تایپ کنید یا یک دسته را انتخاب کنید.', 'Type to search or pick a category.', 'اكتب للبحث أو اختر فئة.', 'Введите запрос или выберите категорию.'],
  'search.popular': ['پیشنهاد ما', 'Suggestions', 'مقترحاتنا', 'Рекомендуем'],
  'search.close': ['بستن', 'Close', 'إغلاق', 'Закрыть'],

  'page.home': ['خانه', 'Home', 'الرئيسية', 'Главная'],
  'page.products': ['محصولات', 'Products', 'المنتجات', 'Продукция'],
  'page.honors': ['افتخارات', 'Awards', 'الجوائز', 'Награды'],
  'page.managers': ['مدیران', 'Managers', 'المديرون', 'Руководство'],
  'page.board': ['هیئت‌مدیره', 'Board of directors', 'مجلس الإدارة', 'Совет директоров'],
  'page.agencies': ['نمایندگی‌ها', 'Agencies', 'الوكلاء', 'Дистрибьюторы'],
  'page.foreign': ['نمایندگی‌های خارجی', 'Foreign agencies', 'الوكلاء الخارجيون', 'Зарубежные дистрибьюторы'],
  'page.brands': ['نمانام‌ها', 'Brands', 'العلامات', 'Бренды'],
  'page.news': ['اخبار', 'News', 'الأخبار', 'Новости'],
  'page.stock': ['بورس', 'Stock market', 'البورصة', 'Биржа'],
  'page.contact': ['ارتباط با ما', 'Contact us', 'اتصل بنا', 'Контакты'],
  'page.other': ['سایر', 'More', 'المزيد', 'Другое'],
  'page.notFound': ['این صفحه هنوز آماده نشده است.', 'This page is not ready yet.', 'هذه الصفحة ليست جاهزة بعد.', 'Эта страница ещё не готова.'],
};

const INDEX: Record<LocaleCode, number> = { fa: 0, en: 1, ar: 2, ru: 3 };

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly document = inject(DOCUMENT, { optional: true });

  readonly locale = signal<LocaleCode>(this.initial());
  readonly current = computed(() => SITE_LOCALES.find((row) => row.code === this.locale()) ?? SITE_LOCALES[0]);
  readonly dir = computed(() => this.current().dir);

  constructor() {
    this.apply(this.locale());
  }

  set(code: LocaleCode): void {
    if (code === this.locale()) {
      return;
    }
    this.locale.set(code);
    this.apply(code);
  }

  /** Applies the panel's default language only when the visitor has not chosen one. */
  applyDefault(code: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    if (window.localStorage.getItem('ry-locale')) {
      return;
    }
    if (code === 'fa' || code === 'en' || code === 'ar' || code === 'ru') {
      this.locale.set(code);
      this.apply(code);
    }
  }

  /** Text for a known key in the current language, with Persian as fallback. */
  t(key: string): string {
    const row = TEXT[key];
    if (!row) {
      return key;
    }
    return row[INDEX[this.locale()]] || row[0];
  }

  /** Nav labels follow the path, so panel menus still translate by route. */
  navLabel(path: string | undefined, fallback: string): string {
    const key = NAV_KEYS[path ?? ''];
    return key ? this.t(key) : fallback;
  }

  private initial(): LocaleCode {
    if (typeof window === 'undefined') {
      return 'fa';
    }
    const stored = window.localStorage.getItem('ry-locale');
    return stored === 'en' || stored === 'ar' || stored === 'ru' ? stored : 'fa';
  }

  private apply(code: LocaleCode): void {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('ry-locale', code);
    }
    const root = this.document?.documentElement;
    if (!root) {
      return;
    }
    root.setAttribute('lang', code);
    root.setAttribute('dir', (code === 'ar' || code === 'fa') ? 'rtl' : 'ltr');
  }
}

const NAV_KEYS: Record<string, string> = {
  '/': 'nav.home',
  '/about': 'nav.about',
  '/about/history': 'nav.about',
  '/products': 'nav.products',
  '/managers': 'nav.managers',
  '/board': 'nav.board',
  '/agencies': 'nav.agencies',
  '/agencies/foreign': 'nav.foreignAgencies',
  '/honors': 'nav.honors',
  '/news': 'nav.news',
  '/stock': 'nav.stock',
  '/contact': 'nav.contact',
  '/other': 'nav.other',
  '/brands': 'nav.brands',
};
