import { describe, expect, it } from 'vitest';
import {
  ABOUT_PAGES,
  BOARD,
  BRANDS,
  COMPANY,
  MANAGERS,
  NAV,
  NEWS,
  PRODUCTS,
  STOCK_REPORTS,
  findNews,
  findProduct,
} from './site-content';
import { HONORS } from './honors.generated';

describe('site content', () => {
  it('keeps the official slogan and symbol', () => {
    expect(COMPANY.slogan).toBe('رضوی، انتخاب سلامتی');
    expect(COMPANY.symbol).toBe('غمایه');
  });

  it('has unique product slugs and an image for every product', () => {
    const slugs = PRODUCTS.map((product) => product.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const product of PRODUCTS) {
      expect(product.image.startsWith('media/')).toBe(true);
      expect(product.name.length).toBeGreaterThan(3);
    }
  });

  it('finds a product by slug', () => {
    expect(findProduct('khoshk-500-razavi')?.name).toContain('۵۰۰');
    expect(findProduct('does-not-exist')).toBeUndefined();
  });

  it('has unique news ids and a real image for each news item', () => {
    const ids = NEWS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of NEWS) {
      expect(item.image.startsWith('media/')).toBe(true);
    }
    expect(findNews(NEWS[0].id)).toBeDefined();
  });

  it('gives every manager and board member a photo', () => {
    for (const person of [...MANAGERS, ...BOARD]) {
      expect(person.image.startsWith('media/')).toBe(true);
      expect(person.role.length).toBeGreaterThan(2);
    }
  });

  it('keeps honors and brands linked to local media', () => {
    expect(HONORS.length).toBeGreaterThan(10);
    expect(HONORS.every((honor) => honor.image.startsWith('media/honors/'))).toBe(true);
    expect(BRANDS.map((brand) => brand.name)).toEqual(['رضوی', 'عالیمایه']);
  });

  it('covers the six stock report groups', () => {
    expect(STOCK_REPORTS).toHaveLength(6);
    expect(STOCK_REPORTS.map((group) => group.slug)).toContain('dividends');
  });

  it('exposes every about page and menu entry through a path', () => {
    expect(ABOUT_PAGES.length).toBeGreaterThanOrEqual(7);
    for (const item of NAV) {
      expect(item.path.startsWith('/')).toBe(true);
    }
  });
});
