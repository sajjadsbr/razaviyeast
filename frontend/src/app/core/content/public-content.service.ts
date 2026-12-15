import {
  Injectable,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { LocaleService } from '../i18n/locale.service';
import {
  ApiClient,
  PublicAward,
  PublicFooter,
  PublicPerson,
} from '../api/api-client';
import {
  ABOUT_PAGES,
  AboutPage,
  BOARD,
  COMPANY,
  MANAGERS,
  Person,
  STOCK_REPORTS,
  StockReportGroup,
} from '../content/site-content';
import { HONORS, HonorEntry } from '../content/honors.generated';
import { toPersianDigits } from '../date/jalali';

export interface PublicStockGroup extends StockReportGroup {
  items: string[];
}

/**
 * Reads editable site content from the API. Each signal stays null until the
 * request finishes (or fails), so pages keep showing the static fallback and
 * the prerendered HTML never depends on the API being up.
 */
@Injectable({ providedIn: 'root' })
export class PublicContentService {
  private readonly api = inject(ApiClient);
  private readonly i18n = inject(LocaleService);
  private readonly injector = inject(Injector);

  readonly awards = signal<PublicAward[] | null>(null);
  readonly managers = signal<PublicPerson[] | null>(null);
  readonly board = signal<PublicPerson[] | null>(null);
  readonly stock = signal<PublicStockGroup[] | null>(null);
  readonly pages = signal<AboutPage[] | null>(null);
  readonly footer = signal<PublicFooter | null>(null);

  readonly managerList = computed<Person[]>(() =>
    this.managers()?.map(toPerson) ?? MANAGERS,
  );
  readonly boardList = computed<Person[]>(() => this.board()?.map(toPerson) ?? BOARD);
  readonly honorList = computed<HonorEntry[]>(() => {
    const rows = this.awards();
    if (!rows) {
      return HONORS;
    }
    const mapped = rows
      .filter((row) => !!row.imagePath)
      .map((row) => ({
        title: row.title,
        image: row.imagePath as string,
        year: row.year > 0 ? toPersianDigits(row.year) : undefined,
      }));
    // The panel may still hold only a few awards without images: keep the full
    // source gallery visible instead of showing an empty page.
    return mapped.length > 0 ? mapped : HONORS;
  });
  readonly stockList = computed<StockReportGroup[]>(() => this.stock() ?? STOCK_REPORTS);
  readonly aboutList = computed<AboutPage[]>(() => {
    const rows = this.pages();
    if (!rows || rows.length === 0) {
      return ABOUT_PAGES;
    }
    const merged = ABOUT_PAGES.map((page) => ({ ...page }));
    for (const row of rows) {
      const index = merged.findIndex((page) => page.slug === row.slug);
      if (index >= 0) {
        merged[index] = {
          ...merged[index],
          title: row.title || merged[index].title,
          lede: row.lede || merged[index].lede,
          paragraphs: row.paragraphs && row.paragraphs.length > 0 ? row.paragraphs : merged[index].paragraphs,
        };
      } else {
        // Non-about pages (tenders, media, ...) are rendered by StaticPage, not here.
      }
    }
    return merged;
  });
  readonly intro = computed<string>(() => this.footer()?.intro || COMPANY.intro);
  readonly contact = computed(() => {
    const row = this.footer();
    return {
      factory: row?.factoryAddress || COMPANY.contact.factory,
      factoryPhone: row?.factoryPhone || COMPANY.contact.factoryPhone,
      factoryFax: row?.fax || COMPANY.contact.factoryFax,
      office: row?.officeAddress || COMPANY.contact.office,
      officePhone: row?.officePhone || COMPANY.contact.officePhone,
      email: row?.email || COMPANY.contact.email,
      postalCode: row?.postalCode || COMPANY.contact.postalCode,
      workingHours: row?.workingHours || COMPANY.contact.workingHours,
      mapUrl: row?.mapUrl ?? '',
      copyright: row?.copyright ?? '',
      codalUrl: row?.codalUrl || 'https://codal.ir',
    };
  });

  readonly socials = computed<{ label: string; url: string; icon: string }[]>(() => {
    const row = this.footer();
    const links = [
      { label: 'اینستاگرام', url: row?.instagramUrl, icon: 'instagram' },
      { label: 'تلگرام', url: row?.telegramUrl, icon: 'telegram' },
      { label: 'لینکدین', url: row?.linkedinUrl, icon: 'linkedin' },
      { label: 'آپارات', url: row?.aparatUrl, icon: 'aparat' },
      { label: 'واتس‌اپ', url: row?.whatsappUrl, icon: 'whatsapp' },
    ];
    return links.filter((link): link is { label: string; url: string; icon: string } => !!link.url);
  });

  constructor() {
    // Reload the editable content when the visitor picks another language.
    afterNextRender(() => {
      effect(
        () => {
          const locale = this.i18n.locale();
          untracked(() => this.load(locale));
        },
        { injector: this.injector },
      );
    });
  }

  private load(locale: string): void {
    this.awards.set(null);
    this.managers.set(null);
    this.board.set(null);
    this.stock.set(null);
    this.pages.set(null);
    this.footer.set(null);

    this.api.publicAwards(locale).subscribe({
      next: (rows) => rows.length > 0 && this.awards.set(rows),
    });
    this.api.publicPeople('Manager', locale).subscribe({
      next: (rows) => rows.length > 0 && this.managers.set(rows),
    });
    this.api.publicPeople('Board', locale).subscribe({
      next: (rows) => rows.length > 0 && this.board.set(rows),
    });
    this.api.publicStock(locale).subscribe({
      next: (rows) =>
        rows.length > 0 &&
        this.stock.set(
          rows.map((row) => ({
            slug: row.slug,
            title: row.title,
            items: row.items.map((item) => item.title),
          })),
        ),
    });
    this.api.publicPages(locale).subscribe({
      next: (rows) =>
        rows.length > 0 &&
        this.pages.set(
          rows.map((row) => ({
            slug: row.slug,
            title: row.title,
            lede: row.lede,
            paragraphs: (row.body ?? '')
              .split(/\n+/)
              .map((line) => line.trim())
              .filter((line) => line.length > 0),
          })),
        ),
    });
    this.api.publicFooter(locale).subscribe({
      next: (row) => this.footer.set(row),
    });
  }
}

function toPerson(row: PublicPerson): Person {
  return {
    name: row.name,
    role: row.role,
    image: row.imagePath ?? '',
  };
}


