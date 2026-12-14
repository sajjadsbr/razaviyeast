/**
 * Real content for razaviyeast.com (checked December 2026).
 * Text, names, products, dates and photo paths come from the live site.
 * Do not add numbers or claims that are not in the source.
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
    image: 'media/products/khoshk-500-razavi.webp',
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
    image: 'media/products/khoshk-450-razavi.webp',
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
    image: 'media/products/khoshk-500-alimaye.webp',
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
    image: 'media/products/khoshk-450-alimaye.webp',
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
    image: 'media/products/khoshk-85.webp',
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
    image: 'media/products/khoshk-100.webp',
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
    image: 'media/products/taze-500.webp',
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
    image: 'media/products/khoshk-20kg.webp',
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
    image: 'media/products/khoshk-10-20kg.webp',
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
    image: 'media/products/behbood-dehande-burger.webp',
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
    image: 'media/products/behbood-dehande-toast.webp',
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
    dosage: '۰٫۱۲۵ تا ۰٫۲ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۵۰ تا ۸۰ گرم',
    image: 'media/products/behbood-dehande-baguette.webp',
    featured: false,
    status: 'available',
  },
  {
    slug: 'mokhamer-ghayre-nani',
    name: 'انواع مخمرهای غیرنانی',
    category: 'non-bread',
    summary: 'گروه مخمرهای غیرنانی رضوی. اطلاعات تکمیلی این محصول در حال آماده‌سازی است.',
    image: 'media/products/mokhamer-ghayre-nani.webp',
    featured: false,
    status: 'soon',
  },
];

export interface NewsItem {
  id: string;
  title: string;
  date?: string;
  summary?: string;
  image: string;
}

export const NEWS: NewsItem[] = [
  {
    id: '1644',
    title: 'برگزاری مجمع عمومی سالیانه شرکت خمیرمایه رضوی',
    date: '۱۴۰۵ | سه‌شنبه ۳۰ تیر',
    summary:
      'هیئت مدیره شرکت خمیرمایه رضوی از سهامداران «غمایه» برای حضور در مجمع عمومی سالانه دعوت کرد.',
    image: 'media/hero/banner-04.webp',
  },
  {
    id: '1643',
    title: 'رشد ۹۴ درصدی درآمد «غمایه» در سه ماه نخست سال جاری',
    date: '۱۴۰۵ | سه‌شنبه ۹ تیر',
    summary:
      'شرکت خمیرمایه رضوی با نماد «غمایه» در تازه‌ترین گزارش عملکرد ماهانه خود، از ثبت ۶ هزار و ۳۸۵ میلیارد ریال درآمد عملیاتی در سه‌ماهه نخست سال مالی ۱۴۰۵ خبر داد؛ رقمی که نسبت به دوره مشابه سال گذشته رشد ۹۴ درصدی را نشان می‌دهد.',
    image: 'media/news/news-01.webp',
  },
  {
    id: '1642',
    title: 'انتخاب شرکت خمیرمایه رضوی به عنوان صادرکننده ممتاز استانی سال ۱۴۰۴',
    date: '۱۴۰۵ | سه‌شنبه ۹ تیر',
    summary:
      'شرکت خمیرمایه رضوی، با کسب شاخص‌های برتر، برای سیزدهمین بار به عنوان صادرکننده ممتاز استانی در سال ۱۴۰۴ معرفی و در همایش تجلیل از صادرکنندگان خراسان رضوی مورد تقدیر قرار گرفت.',
    image: 'media/news/news-02.webp',
  },
  {
    id: '1641',
    title: 'تجلیل از ۱۳ کارگر نمونه در شرکت خمیرمایه رضوی',
    summary:
      'مدیرعامل شرکت خمیرمایه رضوی از برگزاری مراسم تجلیل از کارگران نمونه این شرکت خبر داد و گفت: در این مراسم از ۱۳ نفر از کارگران برگزیده واحدهای مختلف شرکت به‌عنوان کارگر نمونه تقدیر شد.',
    image: 'media/news/news-03.webp',
  },
  {
    id: '1640',
    title: '«غمایه» سال ۱۴۰۵ را با رشد دوبرابری درآمد آغاز کرد',
    date: '۱۴۰۵ | سه‌شنبه ۹ تیر',
    summary:
      'مدیرعامل شرکت خمیرمایه رضوی از رشد دوبرابری درآمد عملیاتی این شرکت در نخستین ماه سال ۱۴۰۵ خبر داد و گفت: گزارش عملکرد فروردین‌ماه شرکت در سامانه کدال، بیانگر آغاز فعالیت قدرتمند «غمایه» در سال جاری است.',
    image: 'media/news/news-04.webp',
  },
  {
    id: '1632',
    title: '«غمایه» و «نان» از توسعه تولید تا گسترش بازارهای داخلی و صادراتی',
    date: '۱۴۰۴ | یکشنبه ۱ دی',
    summary:
      'مدیران عامل شرکت‌های خمیرمایه رضوی و نان رضوی، با ارائه گزارشی از آخرین وضعیت تولید، فروش و طرح‌های توسعه‌ای، برنامه‌های آتی این دو مجموعه را در جمع فعالان بازار سرمایه تشریح کردند.',
    image: 'media/news/news-05.webp',
  },
  {
    id: '1631',
    title: 'شرکت خمیرمایه رضوی، واحد نمونه استاندارد خراسان رضوی شد',
    date: '۱۴۰۴ | یکشنبه ۱ دی',
    summary:
      'شرکت خمیرمایه رضوی، موفق به کسب عنوان «واحد نمونه استاندارد استان خراسان رضوی» شد و در مراسم روز ملی استاندارد، لوح و تندیس این عنوان را دریافت کرد.',
    image: 'media/news/news-06.webp',
  },
  {
    id: '1630',
    title:
      'انتشار کتاب «زیست‌فناوری مخمر؛ متابولیسم و فیزیولوژی مولکولی ساکارومایسس سرویزیه»',
    date: '۱۴۰۴ | یکشنبه ۱ دی',
    summary:
      'کتاب «زیست‌فناوری مخمر» به‌عنوان نخستین ترجمه کامل فارسی در این زمینه، توسط واحد کنترل کیفیت شرکت خمیرمایه رضوی منتشر شده است.',
    image: 'media/news/news-07.webp',
  },
  {
    id: '1629',
    title: 'رشد ۳۶ درصدی درآمد خمیرمایه رضوی در چهار ماهه نخست ۱۴۰۴',
    summary:
      'مدیرعامل شرکت خمیرمایه رضوی از ثبت رشد درآمد چهار ماهه شرکت خبر داد و گفت: سهم بالای صادرات در سبد فروش و استقبال بازار از خمیرمایه تازه، نقشی کلیدی در افزایش درآمدها داشته است.',
    image: 'media/news/news-08.webp',
  },
  {
    id: '1628',
    title: 'رشد ۲۹ درصدی درآمد عملیاتی «غمایه» در سه‌ماهه نخست',
    image: 'media/news/news-09.webp',
  },
  {
    id: '1600',
    title: 'توسعه بازارهای صادراتی خمیرمایه رضوی در سال ۱۴۰۲ و صادرات به ۱۴ کشور',
    image: 'media/news/news-10.webp',
  },
  {
    id: '1599',
    title: 'نهمین نشست هم‌اندیشی مدیران بنیاد بهره‌وری موقوفات آستان قدس رضوی',
    image: 'media/news/news-11.webp',
  },
  {
    id: '1598',
    title: 'کشف قیمت سهام شرکت خمیرمایه رضوی',
    image: 'media/news/news-12.webp',
  },
  {
    id: '1597',
    title: 'عرضه اولیه شرکت خمیرمایه رضوی به روش ترکیبی در نماد معاملاتی غمایه',
    image: 'media/news/news-13.webp',
  },
  {
    id: '1596',
    title:
      'تولید و تجاری‌سازی محصولی دانش‌بنیان برای بهبود کیفیت نان در شرکت خمیرمایه رضوی',
    image: 'media/news/news-14.webp',
  },
  {
    id: '1595',
    title: 'درخشش شرکت‌های آستان قدس در گردهمایی تولیدکنندگان صنایع غذایی خراسان رضوی',
    image: 'media/news/news-15.webp',
  },
];

export interface Person {
  name: string;
  role: string;
  image: string;
}

export const MANAGERS: Person[] = [
  { name: 'جعفرقلی جعفری', role: 'مدیر تولید', image: 'media/managers/jafari.webp' },
  { name: 'مهدی امیری محمدیه', role: 'مدیر مالی', image: 'media/managers/amiri.webp' },
  { name: 'عباس زنگنه اسدآبادی', role: 'مدیر بازرگانی', image: 'media/managers/zanganeh.webp' },
  { name: 'سید محمد رضوی', role: 'مدیر فنی', image: 'media/managers/razavi.webp' },
  {
    name: 'ایمان حیدری',
    role: 'مدیر امور اداری و منابع انسانی',
    image: 'media/managers/heydari.webp',
  },
  {
    name: 'شیوا یزدانجو',
    role: 'مدیر آزمایشگاه و تعالی سازمانی',
    image: 'media/managers/yazdanjoo.webp',
  },
  {
    name: 'سید روح‌اله فاطمی‌نسب',
    role: 'مدیر حسابرسی داخلی',
    image: 'media/managers/fatemi.webp',
  },
  { name: 'سید امیر طیرانی بطحانی', role: 'عضو تیم مدیریت', image: 'media/managers/tayrani.webp' },
];

export const BOARD: Person[] = [
  {
    name: 'محمد صادق مروارید',
    role: 'رئیس هیئت‌مدیره',
    image: 'media/board/morvarid.webp',
  },
  {
    name: 'علیرضا رحمانیان',
    role: 'نایب‌رئیس هیئت‌مدیره',
    image: 'media/board/rahmanian.webp',
  },
  {
    name: 'علی اصغر سیدپور',
    role: 'مدیرعامل و عضو هیئت‌مدیره',
    image: 'media/board/seydpour.webp',
  },
  {
    name: 'حمیدرضا عبداله‌پور',
    role: 'عضو هیئت‌مدیره',
    image: 'media/board/abdolahpour.webp',
  },
  {
    name: 'علی موحدی محصل طوس',
    role: 'عضو هیئت‌مدیره',
    image: 'media/board/movahedi.webp',
  },
];

export interface Brand {
  name: string;
  image: string;
  text: string;
}

export const BRANDS: Brand[] = [
  {
    name: 'رضوی',
    image: 'media/brands/razavi.webp',
    text: 'برند اصلی شرکت خمیرمایه رضوی برای خمیرمایه خشک و تازه و بهبوددهنده‌های نان.',
  },
  {
    name: 'عالیمایه',
    image: 'media/brands/alimaye.webp',
    text: 'برند دوم شرکت برای خمیرمایه خشک، در بسته‌های ۴۵۰ و ۵۰۰ گرمی.',
  },
];

export interface StockReportGroup {
  title: string;
  slug: string;
  items: string[];
}

export const STOCK_REPORTS: StockReportGroup[] = [
  {
    title: 'گزارش پایداری',
    slug: 'sustainability',
    items: ['گزارش پایداری ۱۴۰۲'],
  },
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

export interface AboutTable {
  title: string;
  columns: string[];
  rows: string[][];
}

export interface AboutPage {
  slug: string;
  title: string;
  lede: string;
  paragraphs?: string[];
  blocks?: { title: string; text: string }[];
  list?: string[];
  tables?: AboutTable[];
}

export const ABOUT_PAGES: AboutPage[] = [
  {
    slug: 'history',
    title: 'تاریخچه',
    lede: 'از ثبت شرکت در سال ۱۳۷۶ تا بهره‌برداری از کارخانه و طرح‌های توسعه.',
    paragraphs: [
      'شركت خمير مايه رضوي (سهامي عام) در تاریخ ۱۳۷۶/۰۷/۲۷ تاسیس و طی شماره ۱۲۴۴۷ در اداره ثبت شركت‌ها و مالكيت صنعتي مشهد به ثبت رسيده است. مركز اصلي شركت (محل کارخانه) در كيلومتر ۶۷ جاده مشهد – قوچان قرار دارد.',
      'پروانه بهداشتی تاسیس و بهره‌برداری شركت به شماره ۳۹۲۲ مورخ ۱۳۷۹/۱۲/۲ از وزارت صنايع و پروانه ساخت خميرمايه تازه به شماره ۵۰/۱۱۵۹۳ و پروانه ساخت خميرمايه خشك به شماره ۵۰/۱۱۶۱۲ از وزارت بهداشت و درمان اخذ شده است.',
      'بهره‌برداری از كارخانه خميرمايه رضوي در تيرماه سال ۱۳۸۰ رسماً توسط توليت محترم آستان قدس رضوی با توليد خميرمايه تازه آغاز شده است. همچنین دو علامت تجاری این شرکت در تاریخ ۱۳۸۳/۰۶/۱۰ تحت شماره‌های ۱۱۷۰۰۶ و ۱۱۷۰۰۷ در اداره ثبت شركت‌ها و مالكيت صنعتي به ثبت رسيده است.',
    ],
  },
  {
    slug: 'philosophy',
    title: 'فلسفه وجودی، چشم‌انداز و مأموریت',
    lede: 'چرا شرکت وجود دارد و به کجا می‌رود.',
    blocks: [
      {
        title: 'فلسفه وجودی',
        text: 'تولید محصولات سلامت محور و قابل اعتماد برای جامعه جهانی و تلاش برای تحقق آینده‌ای سبز.',
      },
      {
        title: 'چشم‌انداز',
        text: 'ارتقاء جایگاه شرکت در صنعت خمیرمایه کشور از طریق توسعه ظرفیت تولید، پیشگامی در کیفیت و تبدیل شدن به انتخاب نخست مشتریان و برند قابل اعتماد در بازارهای بین‌المللی.',
      },
      {
        title: 'مأموریت',
        text: 'ما با تکیه بر دانش و تخصص کارکنان، بهره‌گیری از فناوری‌های نوین و پایبندی به ارزش‌های سازمانی، خمیرمایه و محصولات نوآورانه با بالاترین استانداردهای کیفیت را برای صنایع غذایی و مصرف‌کنندگان در سراسر جهان تولید و عرضه می‌کنیم. متعهدیم با ارائه محصولات سلامت‌محور و قابل اعتماد، در مسیر تحقق آینده‌ای سبز گام برداریم و با ایجاد ارزش پایدار برای مشتریان، کارکنان و ذی‌نفعان، تأثیری مثبت و ماندگار بر زندگی امروز و نسل‌های آینده بر جای بگذاریم.',
      },
    ],
  },
  {
    slug: 'values',
    title: 'ارزش‌های سازمانی',
    lede: 'دوازده ارزشی که پایه تصمیم‌های روزانه شرکت است.',
    list: [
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
  },
  {
    slug: 'goals',
    title: 'اهداف کلان',
    lede: 'اهداف پنج سال آینده شرکت.',
    list: [
      'نوسازی تکنولوژی و جهش عملکرد تولید',
      'تنوع بازارهای صادراتی و کاهش ریسک جغرافیایی',
      'توسعه تحقیق و توسعه و ورود به محصولات با ارزش افزوده',
      'تثبیت رهبری بازار داخلی و جهش کیفیت',
      'مدیریت ریسک تأمین ملاس',
      'استقرار سیستم‌های دیجیتال (ERP و MES)',
    ],
  },
  {
    slug: 'strategy',
    title: 'استراتژی‌های شرکت',
    lede: 'مسیرهای اجرایی برای رسیدن به اهداف کلان.',
    list: [
      'نوسازی تکنولوژی، افزایش راندمان و کاهش ضایعات',
      'توسعه تحقیق و توسعه و ورود به محصولات تخصصی',
      'دیجیتال‌سازی کامل شامل ERP، MES و داشبورد مدیریت',
      'تقویت نسبت‌های مالی و کنترل هزینه',
      'تاب‌آوری محیطی و کاهش مصرف انرژی و آب',
      'جهش کیفیت و تطابق با استانداردهای منطقه‌ای و اروپا',
      'امنیت زنجیره تأمین ملاس با چند منبع و ذخیره‌سازی',
      'توسعه صادرات پایدار به عراق، آسیای میانه و خلیج فارس',
      'برندسازی محصولات با برچسب پاک',
      'دفاع رقابتی با تمرکز بر کیفیت و ارزش افزوده',
    ],
  },
  {
    slug: 'social-responsibility',
    title: 'مسئولیت‌های اجتماعی',
    lede: 'تعهد شرکت به جامعه و محیط زیست.',
    paragraphs: [
      'ما در خمیرمایه رضوی متعهدیم كه نگاهی سبز به جامعه پیرامون خود و محیط‌های انسانی و طبیعی داشته و با به كار گيري روش‌های مناسب تولید و توزیع و توجه به اصل بهبود مستمر، مشاركتی موثر در توسعه پايدار ایران اسلامی داشته و در راستای حفظ محیط زیست و تقویت فرهنگ آن در جامعه تلاش می‌نماییم.',
    ],
  },
  {
    slug: 'board-committees',
    title: 'کمیته‌های تخصصی هیئت‌مدیره',
    lede: 'ساختار و اعضای چهار کمیته تخصصی هیئت‌مدیره.',
    tables: [
      {
        title: 'کمیته حسابرسی',
        columns: ['نام و نام خانوادگی', 'سمت', 'سابقه کاری (سال)', 'مدرک و رشته تحصیلی'],
        rows: [
          ['سید مجید رباط سرپوشی', 'رئیس کمیته', '۲۲', 'کارشناسی ارشد حسابداری'],
          ['جواد رضایی', 'عضو کمیته', '۲۰', 'دکترای حسابداری'],
          ['ابراهیم ثنایی‌فرد', 'عضو کمیته', '۲۷', 'کارشناسی ارشد حسابداری'],
          ['حسین حلیمی', 'مدیر حسابرسی داخلی و دبیر کمیته', '۳۰', 'کارشناسی حسابداری'],
        ],
      },
      {
        title: 'کمیته ریسک',
        columns: ['نام و نام خانوادگی', 'سمت', 'سابقه کاری (سال)', 'مدرک و رشته تحصیلی'],
        rows: [
          ['علی موحدی محصل طوس', 'رئیس کمیته', '۱۲', 'کارشناسی ارشد مدیریت صنعتی'],
          ['سید محمد رضوی', 'عضو کمیته', '۲۲', 'کارشناسی مهندسی مکانیک'],
          ['عباس زنگنه', 'عضو کمیته', '۱۳', 'کارشناسی ارشد مهندسی شیمی'],
          ['مهدی امیری محمدیه', 'عضو کمیته', '۱۴', 'کارشناسی ارشد حسابداری'],
          ['شیوا یزدانجو', 'عضو کمیته', '۱۲', 'کارشناسی ارشد مهندسی صنایع غذایی'],
        ],
      },
      {
        title: 'کمیته جبران خدمات',
        columns: ['نام و نام خانوادگی', 'سمت', 'سابقه کاری (سال)', 'مدرک و رشته تحصیلی'],
        rows: [
          ['سید مجید رباط سرپوشی', 'رئیس کمیته', '۲۲', 'کارشناسی ارشد حسابداری'],
          ['علی اصغر سیدپور', 'عضو کمیته', '۱۸', 'کارشناسی حسابداری'],
          ['محمدرضا باقری', 'عضو کمیته', '۲۴', 'دیپلم'],
        ],
      },
      {
        title: 'کمیته انتصابات',
        columns: ['نام و نام خانوادگی', 'سمت', 'سابقه کاری (سال)', 'مدرک و رشته تحصیلی'],
        rows: [
          ['سید مجید رباط سرپوشی', 'رئیس کمیته', '۲۲', 'کارشناسی ارشد حسابداری'],
          ['عباس زنگنه', 'عضو کمیته', '۱۳', 'کارشناسی ارشد مهندسی شیمی'],
          ['علی حسین‌آبادی', 'عضو کمیته', '۱۱', 'کارشناسی ارشد'],
        ],
      },
    ],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    question: 'خمیرمایه چیست؟',
    answer:
      'خمیرمایه نانوایی یکی از صدها گونه مخمر شناسایی‌شده است که با عنوان علمی Saccharomyces cerevisiae شناخته می‌شود.',
  },
];

export interface UsefulLink {
  label: string;
  url: string;
}

export const USEFUL_LINKS: UsefulLink[] = [
  { label: 'بنیاد رضوی', url: 'https://bonyadrazavi.ir/' },
  { label: 'درگاه اصلی آستان قدس رضوی', url: 'https://www.razavi.ir/' },
  { label: 'سامانه جامع تجارت ایران', url: 'https://www.ntsw.ir/' },
  { label: 'سامانه جامع اطلاع‌رسانی ناشران (کدال)', url: 'https://codal.ir' },
  { label: 'سازمان غذا و دارو', url: 'https://www.fda.gov.ir/' },
  { label: 'وزارت صنعت، معدن و تجارت', url: 'https://www.mimt.gov.ir/' },
  { label: 'آستان‌نیوز', url: 'https://news.razavi.ir/' },
  { label: 'اتحادیه نان‌های صنعتی کشور', url: 'http://iranbread.ir/index.html' },
  { label: 'دفتر مقام معظم رهبری', url: 'https://farsi.khamenei.ir/' },
  { label: 'شركت مديريت فناوري بورس تهران', url: 'http://www.tsetmc.com/' },
  { label: 'سندیکای تولیدکنندگان خمیرمایه ایران', url: 'https://www.iranyeast.com/' },
];

export interface NavLink {
  label: string;
  path?: string;
  icon?: string;
  external?: boolean;
}

export interface NavItem {
  label: string;
  path: string;
  icon?: string;
  external?: boolean;
  highlight?: boolean;
  children?: NavLink[];
}

export const NAV: NavItem[] = [
  { label: 'خانه', path: '/', icon: 'home' },
  {
    label: 'درباره ما',
    path: '/about/history',
    icon: 'info',
    children: [
      { label: 'تاریخچه', path: '/about/history' },
      { label: 'فلسفه وجودی، چشم‌انداز و مأموریت', path: '/about/philosophy' },
      { label: 'ارزش‌های سازمانی', path: '/about/values' },
      { label: 'اهداف کلان', path: '/about/goals' },
      { label: 'استراتژی‌های شرکت', path: '/about/strategy' },
      { label: 'مسئولیت‌های اجتماعی', path: '/about/social-responsibility' },
      { label: 'کمیته‌های تخصصی هیئت‌مدیره', path: '/about/board-committees' },
      { label: 'معرفی هیئت‌مدیره', path: '/board' },
      { label: 'مدیران', path: '/managers' },
    ],
  },
  { label: 'محصولات', path: '/products', icon: 'package' },
  { label: 'نمانام‌ها', path: '/brands', icon: 'tag' },
  {
    label: 'نمایندگی‌ها',
    path: '/agencies',
    icon: 'map-pin',
    children: [
      { label: 'نمایندگی‌های داخلی', path: '/agencies', icon: 'map-pin' },
      { label: 'نمایندگی‌های خارجی', path: '/agencies/foreign', icon: 'globe' },
    ],
  },
  { label: 'افتخارات', path: '/honors', icon: 'award' },
  { label: 'اخبار', path: '/news', icon: 'news' },
  {
    label: 'خمیرمایه رضوی در بورس',
    path: '/stock',
    icon: 'chart',
    children: STOCK_REPORTS.map((group) => ({
      label: group.title,
      path: `/stock/${group.slug}`,
    })),
  },
  {
    label: 'ارتباط با ما',
    path: '/contact',
    icon: 'mail',
    children: [
      { label: 'ارتباط با ما', path: '/contact', icon: 'mail' },
      { label: 'پرسش‌های متداول', path: '/contact/faq', icon: 'help' },
      { label: 'انتقادات و پیشنهادات', path: '/contact/feedback', icon: 'message' },
      { label: 'درخواست همکاری', path: '/contact/cooperation', icon: 'users' },
      { label: 'نظرسنجی مشتریان', path: '/contact/customer-survey', icon: 'star' },
    ],
  },
  {
    label: 'سایر',
    path: '/other',
    icon: 'grid',
    children: [
      { label: 'مزایدات و مناقصات', path: '/p/tenders', icon: 'file' },
      { label: 'مدیا', path: '/p/media', icon: 'image' },
      { label: 'اخبار', path: '/news', icon: 'news' },
      { label: 'مقالات', path: '/p/blog', icon: 'pen' },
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
  contact: {
    factory: 'کیلومتر ۶۷ جاده مشهد – قوچان، شرکت خمیرمایه رضوی',
    factoryPhone: '۰۵۱۴۶۱۲۶۶۲۲',
    factoryFax: '۰۵۱۴۶۱۲۴۲۸۴',
    office: 'مشهد مقدس، بلوار جانباز، برج اداری پاژ ۲، طبقه یازدهم، واحد ۱۱۱۲',
    officePhone: '۰۵۱۳۷۰۵۷۴۹۰',
    email: 'Info@razaviyeast.com',
    postalCode: '۹۳۶۴۱۶۶۸۹۴',
    workingHours: 'شنبه تا چهارشنبه ۸ تا ۱۷، پنجشنبه ۸ تا ۱۳',
  },
};

export function findProduct(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function findNews(id: string): NewsItem | undefined {
  return NEWS.find((item) => item.id === id);
}

export function findStockGroup(slug: string): StockReportGroup | undefined {
  return STOCK_REPORTS.find((group) => group.slug === slug);
}

export function findAboutPage(slug: string): AboutPage | undefined {
  return ABOUT_PAGES.find((page) => page.slug === slug);
}
