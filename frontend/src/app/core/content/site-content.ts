/**
 * Real content for razaviyeast.com.
 * Every text block here is taken from the current public site or from the
 * client brief. Do not add numbers, dates or claims that are not in the source.
 */

export type LocaleCode = 'fa' | 'en' | 'ar' | 'ru';

export interface LocaleOption {
  code: LocaleCode;
  label: string;
  dir: 'rtl' | 'ltr';
  enabled: boolean;
}

export const LOCALES: LocaleOption[] = [
  { code: 'fa', label: 'فارسی', dir: 'rtl', enabled: true },
  { code: 'en', label: 'English', dir: 'ltr', enabled: false },
  { code: 'ar', label: 'العربية', dir: 'rtl', enabled: false },
  { code: 'ru', label: 'Русский', dir: 'ltr', enabled: false },
];

export type ProductCategoryId = 'dry' | 'fresh' | 'improver' | 'non-bread';

export interface ProductCategory {
  id: ProductCategoryId;
  name: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  { id: 'dry', name: 'خمیرمایه خشک' },
  { id: 'fresh', name: 'خمیرمایه تازه' },
  { id: 'improver', name: 'بهبوددهنده نان' },
  { id: 'non-bread', name: 'مخمرهای غیرنانی' },
];

export interface Product {
  slug: string;
  name: string;
  brand?: string;
  category: ProductCategoryId;
  pack?: string;
  shelfLife?: string;
  storage?: string;
  summary: string;
  description?: string;
  features?: string[];
  dosage?: string;
  code?: string;
  image: string;
  featured: boolean;
  status: 'available' | 'soon';
}

export const PRODUCTS: Product[] = [
  {
    slug: 'khoshk-500-razavi',
    name: 'خمیرمایه خشک ۵۰۰ گرمی رضوی',
    brand: 'رضوی',
    category: 'dry',
    pack: 'بسته ۵۰۰ گرمی',
    shelfLife: 'تا ۲ سال در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary:
      'خمیرمایه خشک برای مصارف خانگی و کارگاهی، در بسته ۵۰۰ گرمی با ماندگاری دو سال.',
    description:
      'خمیر مایه را در محیط خشک و خنک (زیر ۲۰ درجه سانتی‌گراد) نگهداری کنید. پس از هر بار مصرف، هوای داخل کیسه را خالی و درب آن را محکم ببندید و در محل دور از گرما و رطوبت نگهداری فرمایید. در صورت باز نشدن بسته و نگهداری مناسب، خمیر مایه خشک تا ۲ سال قابلیت مصرف دارد.',
    image: 'media/pouch-green.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'khoshk-450-razavi',
    name: 'خمیرمایه خشک ۴۵۰ گرمی رضوی',
    brand: 'رضوی',
    category: 'dry',
    pack: 'بسته ۴۵۰ گرمی',
    shelfLife: 'تا ۲ سال در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary: 'بسته ۴۵۰ گرمی خمیرمایه خشک رضوی برای نانوایی‌ها و کارگاه‌های پخت.',
    description:
      'خمیر مایه را در محیط خشک و خنک (زیر ۲۰ درجه سانتی‌گراد) نگهداری کنید. پس از هر بار مصرف، هوای داخل کیسه را خالی و درب آن را محکم ببندید. در صورت باز نشدن بسته و نگهداری مناسب، تا ۲ سال قابلیت مصرف دارد.',
    image: 'media/pouch-green.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'khoshk-500-alimaye',
    name: 'خمیرمایه خشک ۵۰۰ گرمی عالیمایه',
    brand: 'عالیمایه',
    category: 'dry',
    pack: 'بسته ۵۰۰ گرمی',
    shelfLife: 'تا ۲ سال در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary:
      'خمیرمایه خشک عالیمایه در بسته ۵۰۰ گرمی، با همان شرایط نگهداری محصولات خشک رضوی.',
    description:
      'خمیر مایه را در محیط خشک و خنک (زیر ۲۰ درجه سانتی‌گراد) نگهداری کنید. پس از هر بار مصرف، هوای داخل کیسه را خالی و درب آن را محکم ببندید. در صورت باز نشدن بسته و نگهداری مناسب، تا ۲ سال قابلیت مصرف دارد.',
    image: 'media/pouch-gold.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'khoshk-450-alimaye',
    name: 'خمیرمایه خشک ۴۵۰ گرمی عالیمایه',
    brand: 'عالیمایه',
    category: 'dry',
    pack: 'بسته ۴۵۰ گرمی',
    shelfLife: 'تا ۲ سال در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary: 'بسته ۴۵۰ گرمی خمیرمایه خشک عالیمایه.',
    image: 'media/pouch-gold.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'khoshk-85',
    name: 'خمیرمایه خشک ۸۵ گرمی',
    category: 'dry',
    pack: 'بسته ۸۵ گرمی',
    shelfLife: 'تا ۱ سال در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary: 'بسته کوچک خمیرمایه خشک برای مصرف خانگی.',
    description:
      'پس از هر بار مصرف، هوای داخل کیسه را تخلیه کنید، درب را محکم ببندید و در محل دور از گرما و رطوبت نگهداری کنید. در صورت باز نشدن بسته، تا ۱ سال قابلیت مصرف دارد.',
    image: 'media/pouch-green.webp',
    featured: false,
    status: 'available',
  },
  {
    slug: 'khoshk-100',
    name: 'خمیرمایه خشک ۱۰۰ گرمی',
    category: 'dry',
    pack: 'بسته ۱۰۰ گرمی',
    shelfLife: 'تا ۲ سال در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary: 'بسته ۱۰۰ گرمی خمیرمایه خشک.',
    description:
      'نگهداری در محیط خشک و خنک زیر ۲۰ درجه. پس از مصرف، هوای داخل کیسه تخلیه و درب بسته شود. تا ۲ سال قابلیت مصرف دارد.',
    image: 'media/pouch-green.webp',
    featured: false,
    status: 'available',
  },
  {
    slug: 'taze-500',
    name: 'خمیرمایه تازه ۵۰۰ گرمی',
    category: 'fresh',
    pack: 'بسته ۵۰۰ گرمی',
    shelfLife: 'تا ۳ هفته پس از تولید در یخچال',
    storage: 'یخچال با دمای ۴ تا ۶ درجه سانتی‌گراد',
    summary: 'خمیرمایه تازه در بسته ۵۰۰ گرمی، برای نانوایی‌های سنتی و صنعتی.',
    description:
      'مخمر یک موجود زنده است و در صورت قرار گرفتن در شرایط مساعد، شروع به فعالیت می‌کند. بنابراین قبل از مصرف، همیشه آن را در درون یخچال و دمای کمتر از ۴ درجه سانتی‌گراد نگهداری نمایید. بهترین تاریخ مصرف برای این محصول، در صورتی که بسته‌بندی آن باز نشده و در داخل یخچال با دمای مناسب (۴ تا ۶ درجه سانتی‌گراد) نگهداری شده باشد، تا ۳ هفته پس از تولید است.',
    image: 'media/packaging.webp',
    featured: false,
    status: 'available',
  },
  {
    slug: 'khoshk-20kg',
    name: 'خمیرمایه خشک ۲۰ کیلویی',
    category: 'dry',
    pack: 'کیسه ۲۰ کیلوگرمی',
    shelfLife: 'تا ۶ ماه در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary: 'بسته صنعتی خمیرمایه خشک برای کارخانه‌های نان و صنایع غذایی.',
    description:
      'نگهداری در محیط خشک و خنک زیر ۲۰ درجه. پس از مصرف، هوای داخل کیسه تخلیه شود و درب آن محکم بسته شود. تا ۶ ماه قابلیت مصرف دارد.',
    image: 'media/sack-20kg.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'khoshk-10-20kg',
    name: 'خمیرمایه خشک ۱۰ و ۲۰ کیلویی',
    category: 'dry',
    pack: 'کیسه ۱۰ یا ۲۰ کیلوگرمی',
    shelfLife: 'تا ۶ ماه در صورت باز نشدن بسته',
    storage: 'محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد',
    summary: 'گزینه‌های بسته‌بندی صنعتی خمیرمایه خشک در وزن ۱۰ و ۲۰ کیلوگرم.',
    image: 'media/sack-20kg.webp',
    featured: false,
    status: 'available',
  },
  {
    slug: 'behbood-dehande-burger',
    name: 'بهبوددهنده نان برگر رضوی',
    category: 'improver',
    pack: 'کیسه ۱۰ کیلوگرمی',
    shelfLife: 'یک سال',
    storage: 'جای خشک و خنک، درب کیسه بسته',
    summary:
      'مخصوص نان برگر و بروتچن؛ کمک به نرمی و بافت اسفنجی، بهبود عطر و طعم و افزایش ماندگاری نان.',
    description:
      'این محصول مخصوص تهیه انواع نان‌های برگر است. این محصول با سازگاری با انواع آردهای مخصوص برگر، ضمن کمک به نرمی و بافت اسفنجی، باعث بهبود قابل توجه عطر، طعم و افزایش ماندگاری نان می‌شود.',
    features: ['مناسب نان‌های همبرگری و بروتچن', 'سازگار با انواع آردهای مخصوص برگر'],
    dosage: '۷ تا ۱۰ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۲٫۸ تا ۴ کیلوگرم',
    image: 'media/packaging.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'behbood-dehande-toast',
    name: 'بهبوددهنده نان تست رضوی',
    category: 'improver',
    pack: 'کیسه ۱۰ کیلوگرمی',
    code: '61020401',
    shelfLife: 'یک سال',
    storage: 'جای خشک و خنک، درب کیسه بسته',
    summary:
      'برای نان تست؛ بهبود بافت داخلی، عطر و طعم و رنگ طلایی، همراه با افزایش ماندگاری نان.',
    description:
      'این محصول مخصوص تهیه انواع نان‌های تست است. این محصول با سازگاری با انواع آردهای مخصوص تست، ضمن کمک به نرمی و بافت اسفنجی، باعث بهبود قابل توجه عطر، طعم و افزایش ماندگاری نان می‌شود.',
    features: [
      'بهبود بافت داخلی، طعم و عطر و ایجاد رنگ طلایی',
      'حفظ کیفیت و ماندگاری نان',
      'قابلیت بلع خوشایند و ماشین‌پذیری مناسب',
    ],
    dosage: '۷ تا ۱۰ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۲٫۸ تا ۴ کیلوگرم',
    image: 'media/packaging.webp',
    featured: true,
    status: 'available',
  },
  {
    slug: 'behbood-dehande-baguette',
    name: 'بهبوددهنده نان باگت رضوی',
    category: 'improver',
    pack: 'کارتن ۶ کیلوگرمی',
    shelfLife: 'یک سال',
    storage: 'جای خشک و خنک، درب پاکت بسته',
    summary:
      'برای نان باگت؛ کمک به نرمی و بافت اسفنجی، بهبود طول عمر، طعم و ماندگاری نان.',
    description:
      'این محصول مخصوص تهیه انواع نان‌های باگت است. این محصول با سازگاری با انواع آردها، ضمن کمک به نرمی و بافت اسفنجی، باعث بهبود طول عمر، طعم و افزایش ماندگاری نان باگت می‌شود.',
    features: [
      'سهولت کار با خمیر',
      'حجم مناسب محصول نهایی',
      'پوسته مطلوب و خوش‌رنگ',
      'ماندگاری مطلوب نان و مناسب تمام فصول سال',
    ],
    dosage:
      '۰٫۱۲۵ تا ۰٫۲ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۵۰ تا ۸۰ گرم',
    image: 'media/packaging.webp',
    featured: false,
    status: 'available',
  },
  {
    slug: 'mokhamer-ghayre-nani',
    name: 'انواع مخمرهای غیرنانی',
    category: 'non-bread',
    summary: 'گروه مخمرهای غیرنانی رضوی. اطلاعات تکمیلی این محصول در حال آماده‌سازی است.',
    image: 'media/packaging.webp',
    featured: false,
    status: 'soon',
  },
];

export interface NewsItem {
  id: string;
  title: string;
  date?: string;
  summary: string;
  image: string;
}

export const NEWS: NewsItem[] = [
  {
    id: '1644',
    title: 'برگزاری مجمع عمومی سالیانه شرکت خمیرمایه رضوی',
    date: '۱۴۰۵ | سه‌شنبه ۳۰ تیر',
    summary:
      'هیئت مدیره شرکت خمیرمایه رضوی از سهامداران «غمایه» برای حضور در مجمع عمومی سالانه دعوت کرد.',
    image: 'media/production-line.webp',
  },
  {
    id: '1643',
    title: 'رشد ۹۴ درصدی درآمد «غمایه» در سه ماه نخست سال جاری',
    date: '۱۴۰۵ | سه‌شنبه ۹ تیر',
    summary:
      'شرکت خمیرمایه رضوی با نماد «غمایه» در تازه‌ترین گزارش عملکرد ماهانه خود، از ثبت ۶ هزار و ۳۸۵ میلیارد ریال درآمد عملیاتی در سه‌ماهه نخست سال مالی ۱۴۰۵ خبر داد؛ رقمی که نسبت به دوره مشابه سال گذشته رشد ۹۴ درصدی را نشان می‌دهد.',
    image: 'media/wheat-field.webp',
  },
  {
    id: '1642',
    title: 'انتخاب شرکت خمیرمایه رضوی به عنوان صادرکننده ممتاز استانی سال ۱۴۰۴',
    date: '۱۴۰۵ | سه‌شنبه ۹ تیر',
    summary:
      'شرکت خمیرمایه رضوی، با کسب شاخص‌های برتر، برای سیزدهمین بار به عنوان صادرکننده ممتاز استانی در سال ۱۴۰۴ معرفی و در همایش تجلیل از صادرکنندگان خراسان رضوی مورد تقدیر قرار گرفت.',
    image: 'media/factory.webp',
  },
  {
    id: '1641',
    title: 'تجلیل از ۱۳ کارگر نمونه در شرکت خمیرمایه رضوی',
    summary:
      'مدیرعامل شرکت خمیرمایه رضوی از برگزاری مراسم تجلیل از کارگران نمونه این شرکت خبر داد و گفت: در این مراسم از ۱۳ نفر از کارگران برگزیده واحدهای مختلف شرکت به‌عنوان کارگر نمونه تقدیر شد.',
    image: 'media/hero-bread.webp',
  },
  {
    id: '1640',
    title: '«غمایه» سال ۱۴۰۵ را با رشد دوبرابری درآمد آغاز کرد',
    date: '۱۴۰۵ | سه‌شنبه ۹ تیر',
    summary:
      'مدیرعامل شرکت خمیرمایه رضوی از رشد دوبرابری درآمد عملیاتی این شرکت در نخستین ماه سال ۱۴۰۵ خبر داد و گفت: گزارش عملکرد فروردین‌ماه شرکت در سامانه کدال، بیانگر آغاز فعالیت قدرتمند «غمایه» در سال جاری است.',
    image: 'media/wheat-field.webp',
  },
  {
    id: '1632',
    title: '«غمایه» و «نان» از توسعه تولید تا گسترش بازارهای داخلی و صادراتی',
    date: '۱۴۰۴ | یکشنبه ۱ دی',
    summary:
      'مدیران عامل شرکت‌های خمیرمایه رضوی و نان رضوی، با ارائه گزارشی از آخرین وضعیت تولید، فروش و طرح‌های توسعه‌ای، برنامه‌های آتی این دو مجموعه را در جمع فعالان بازار سرمایه تشریح کردند.',
    image: 'media/production-line.webp',
  },
  {
    id: '1631',
    title: 'شرکت خمیرمایه رضوی، واحد نمونه استاندارد خراسان رضوی شد',
    date: '۱۴۰۴ | یکشنبه ۱ دی',
    summary:
      'شرکت خمیرمایه رضوی، موفق به کسب عنوان «واحد نمونه استاندارد استان خراسان رضوی» شد و در مراسم روز ملی استاندارد، لوح و تندیس این عنوان را دریافت کرد.',
    image: 'media/certificates.webp',
  },
  {
    id: '1630',
    title:
      'انتشار کتاب «زیست‌فناوری مخمر؛ متابولیسم و فیزیولوژی مولکولی ساکارومایسس سرویزیه»',
    date: '۱۴۰۴ | یکشنبه ۱ دی',
    summary:
      'کتاب «زیست‌فناوری مخمر» به‌عنوان نخستین ترجمه کامل فارسی در این زمینه، توسط واحد کنترل کیفیت شرکت خمیرمایه رضوی منتشر شده است.',
    image: 'media/packaging.webp',
  },
];

export interface Award {
  title: string;
  year?: string;
}

export const AWARDS: Award[] = [
  { title: 'صادرکننده نمونه استانی', year: '۱۴۰۳' },
  { title: 'واحد نمونه استاندارد', year: '۱۴۰۲' },
  { title: 'واحد تولیدی برتر', year: '۱۴۰۲' },
  { title: 'تقدیرنامه هفتمین دوره جایزه ملی تعالی و پیشرفت' },
  { title: 'تقدیرنامه بنیاد بهره‌وری موقوفات رضوی', year: '۱۴۰۰' },
  { title: 'صادرکننده نمونه استانی', year: '۱۴۰۰' },
  { title: 'برند برتر', year: '۱۴۰۰' },
  { title: 'لوح تقدیر صادرکننده نمونه ملی', year: '۱۳۹۴' },
  { title: 'لوح تقدیر واحد نمونه استان', year: '۱۳۹۳' },
  { title: 'گواهی تعالی', year: '۱۳۹۷' },
  { title: 'لوح تقدیر خانه صنعت و معدن', year: '۱۳۹۶' },
  { title: 'لوح آی‌فود', year: '۲۰۱۶' },
];

export interface Person {
  name: string;
  role: string;
}

export const MANAGERS: Person[] = [
  { name: 'جعفرقلی جعفری', role: 'مدیر تولید' },
  { name: 'مهدی امیری محمدیه', role: 'مدیر مالی' },
  { name: 'عباس زنگنه اسدآبادی', role: 'مدیر بازرگانی' },
  { name: 'سید محمد رضوی', role: 'مدیر فنی' },
  { name: 'ایمان حیدری', role: 'مدیر امور اداری و منابع انسانی' },
  { name: 'شیوا یزدانجو', role: 'مدیر آزمایشگاه و تعالی سازمانی' },
  { name: 'سید روح‌اله فاطمی‌نسب', role: 'مدیر حسابرسی داخلی' },
];

export const BOARD: Person[] = [
  { name: 'سید مجید رباط سرپوشی', role: 'رئیس هیئت‌مدیره' },
  { name: 'محمد صادق مروارید', role: 'نایب‌رئیس هیئت‌مدیره' },
  { name: 'حمیدرضا عبداله‌پور', role: 'عضو هیئت‌مدیره' },
  { name: 'علی موحدی محصل طوس', role: 'عضو هیئت‌مدیره' },
  { name: 'علی اصغر سیدپور', role: 'مدیرعامل' },
];

export interface StockReportGroup {
  title: string;
  slug: string;
  items: string[];
}

export const STOCK_REPORTS: StockReportGroup[] = [
  { title: 'گزارش پایداری', slug: 'sustainability', items: ['گزارش پایداری ۱۴۰۲'] },
  {
    title: 'گزارش‌های حسابرسی و صورت‌های مالی',
    slug: 'financial',
    items: [
      'گزارش حسابرسی و صورت‌های مالی ۱۴۰۱',
      'صورت‌های مالی منتهی به ۳۱ شهریور ۱۴۰۲',
      'صورت‌های مالی سال ۱۴۰۲ - حسابرسی شده',
      'صورت‌های مالی شش ماهه منتهی به ۳۱ شهریورماه ۱۴۰۳',
      'صورت‌های مالی سال ۱۴۰۳ - حسابرسی شده',
    ],
  },
  {
    title: 'گزارش‌های تفسیری مدیریت',
    slug: 'management',
    items: [
      'گزارش تفسیری مدیریت ۱۴۰۱',
      'گزارش تفسیری مدیریت منتهی به ۳۱ شهریور ۱۴۰۲',
      'گزارش تفسیری ۱۴۰۲ بر مبنای صورت‌های مالی حسابرسی نشده',
      'گزارش تفسیری ۱۴۰۲ - حسابرسی شده',
      'گزارش تفسیری شش ماهه منتهی به ۳۱ شهریورماه ۱۴۰۳',
      'گزارش تفسیری ۱۴۰۳ - حسابرسی شده',
    ],
  },
  {
    title: 'گزارش‌های کنترل‌های داخلی',
    slug: 'internal-control',
    items: ['گزارش کنترل‌های داخلی ۱۴۰۱', 'گزارش کنترل‌های داخلی ۱۴۰۳'],
  },
  {
    title: 'گزارش‌های فعالیت',
    slug: 'activity',
    items: [
      'گزارش فعالیت سال ۱۴۰۱',
      'گزارش فعالیت ۱۴۰۲ بر مبنای صورت‌های مالی حسابرسی نشده',
      'گزارش فعالیت ۱۴۰۲ - حسابرسی شده',
      'گزارش فعالیت سال مالی منتهی به ۳۰ اسفند ۱۴۰۳',
    ],
  },
  {
    title: 'جدول زمان‌بندی پرداخت سود',
    slug: 'dividends',
    items: ['جدول زمان‌بندی پرداخت سود ۱۴۰۱', 'جدول زمان‌بندی پرداخت سود ۱۴۰۳'],
  },
];

export interface NavLink {
  label: string;
  path?: string;
  disabled?: boolean;
}

export interface NavItem {
  label: string;
  path: string;
  children?: NavLink[];
}

export const NAV: NavItem[] = [
  { label: 'خانه', path: '/' },
  {
    label: 'درباره ما',
    path: '/about',
    children: [
      { label: 'تاریخچه', path: '/about/history' },
      { label: 'فلسفه وجودی، چشم‌انداز و مأموریت', path: '/about/philosophy' },
      { label: 'ارزش‌های سازمانی', path: '/about/values' },
      { label: 'اهداف کلان', path: '/about/goals' },
      { label: 'استراتژی‌های شرکت', path: '/about/strategy' },
      { label: 'مسئولیت‌های اجتماعی', path: '/about/social-responsibility' },
      { label: 'کمیته‌های تخصصی هیئت‌مدیره', path: '/about/board-committees' },
      { label: 'معرفی هیئت‌مدیره', path: '/about/board' },
      { label: 'مدیران', path: '/about/managers' },
    ],
  },
  { label: 'محصولات', path: '/products' },
  { label: 'مدیران', path: '/about/managers' },
  { label: 'افتخارات', path: '/honors' },
  { label: 'اخبار و اطلاعیه‌ها', path: '/news' },
  {
    label: 'خمیرمایه رضوی در بورس',
    path: '/stock',
    children: STOCK_REPORTS.map((group) => ({
      label: group.title,
      path: `/stock/${group.slug}`,
    })),
  },
  {
    label: 'ارتباط با ما',
    path: '/contact',
    children: [
      { label: 'ارتباط با ما', path: '/contact' },
      { label: 'پرسش‌های متداول', path: '/contact/faq' },
      { label: 'انتقادات و پیشنهادات', path: '/contact/feedback' },
      { label: 'درخواست همکاری', path: '/contact/cooperation' },
      { label: 'نظرسنجی مشتریان', path: '/contact/customer-survey' },
    ],
  },
];

export const COMPANY = {
  nameFa: 'شرکت خمیرمایه رضوی',
  nameEn: 'Razavi Yeast Co',
  slogan: 'رضوی، انتخاب سلامتی',
  symbol: 'غمایه',
  founded: '۱۳۷۶/۰۷/۲۷',
  intro:
    'شرکت خمیرمایه رضوی (سهامی عام) با بیش از دو دهه تجربه، تولیدکننده انواع خمیرمایه خشک و تازه و بهبوددهنده‌های نان برای صنایع غذایی و نانوایی است.',
  history: [
    'شركت خمير مايه رضوي (سهامي عام) در تاریخ ۱۳۷۶/۰۷/۲۷ تاسیس و طی شماره ۱۲۴۴۷ در اداره ثبت شركت ها و مالكيت صنعتي مشهد به ثبت رسيده است که مركز اصلي شركت (محل کارخانه) واقع در كيلومتر ۶۷ جاده مشهد – قوچان مي باشد.',
    'پروانه بهداشتی تاسیس و بهره برداري شركت به شماره ۳۹۲۲ مورخ ۱۳۷۹/۱۲/۲ از وزارت صنايع و پروانه ساخت خميرمايه تازه به شماره ۵۰/۱۱۵۹۳ و پروانه ساخت خمير مايه خشك به شماره ۵۰/۱۱۶۱۲ از وزارت بهداشت و درمان اخذ گرديده است.',
    'بهره برداري از كارخانه خمير مايه رضوي در تيرماه سال ۱۳۸۰ رسماً توسط توليت محترم آستان قدس رضوي با توليد خمير مايه تازه آغاز گرديده است.',
  ],
  philosophy:
    'تولید محصولات سلامت محور و قابل اعتماد برای جامعه جهانی و تلاش برای تحقق آینده‌ای سبز.',
  vision:
    'ارتقاء جایگاه شرکت در صنعت خمیرمایه کشور از طریق توسعه ظرفیت تولید، پیشگامی در کیفیت و تبدیل شدن به انتخاب نخست مشتریان و برند قابل اعتماد در بازارهای بین‌المللی.',
  mission:
    'ما با تکیه بر دانش و تخصص کارکنان، بهره‌گیری از فناوری‌های نوین و پایبندی به ارزش‌های سازمانی، خمیرمایه و محصولات نوآورانه با بالاترین استانداردهای کیفیت را برای صنایع غذایی و مصرف‌کنندگان در سراسر جهان تولید و عرضه می‌کنیم.',
  values: [
    'صداقت و اخلاق حرفه‌ای',
    'رهبری در عمل',
    'مسئولیت‌پذیری و پاسخگویی',
    'مشتری‌مداری و رضایت ذی‌نفعان',
    'توسعه شایستگی کارکنان و یادگیری سازمانی',
    'پایداری و حفاظت از محیط زیست',
    'پیشگیری و جلوگیری از اتلاف و توقفات',
    'نوآوری و بهبود',
    'سلامت، ایمنی و رضایتمندی کارکنان',
    'حفظ کیفیت و سلامت محصولات',
    'سادگی',
    'همدلی',
  ],
  contact: {
    factory: 'کیلومتر ۶۷ جاده مشهد – قوچان، شرکت خمیرمایه رضوی',
    factoryPhone: '۰۵۱۴۶۱۲۶۶۲۲',
    factoryFax: '۰۵۱۴۶۱۲۴۲۸۴',
    office: 'مشهد مقدس، بلوار جانباز، برج اداری پاژ ۲، طبقه یازدهم، واحد ۱۱۱۲',
    officePhone: '۰۵۱۳۷۰۵۷۴۹۰',
    email: 'Info@razaviyeast.com',
    postalCode: '۹۳۶۴۱۶۶۸۹۴',
  },
};

export function findProduct(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function featuredProducts(): Product[] {
  return PRODUCTS.filter((product) => product.featured);
}
