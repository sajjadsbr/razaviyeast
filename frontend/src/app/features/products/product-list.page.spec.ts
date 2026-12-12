import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { PRODUCTS } from '../../core/content/site-content';
import { ProductListPage } from './product-list.page';

describe('ProductListPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListPage],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({}) } },
        },
        { provide: Router, useValue: { navigate: () => Promise.resolve(true) } },
      ],
    }).compileComponents();
  });

  function create() {
    const fixture = TestBed.createComponent(ProductListPage);
    fixture.detectChanges();
    return fixture;
  }

  it('lists every product by default', () => {
    const fixture = create();

    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(PRODUCTS.length);
    expect(fixture.nativeElement.querySelector('.listing__count').textContent).toContain('۱۳');
  });

  it('filters the list while the visitor types', () => {
    const fixture = create();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#product-filter');

    input.value = 'بهبوددهنده';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThan(PRODUCTS.length);
  });

  it('shows a helpful empty state for an unknown term', () => {
    const fixture = create();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#product-filter');

    input.value = 'محصول-ناموجود';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(0);
    expect(fixture.nativeElement.querySelector('.empty')).not.toBeNull();
  });

  it('filters by category chip', () => {
    const fixture = create();
    const chips: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.rail__chip'),
    );

    chips[1].click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.card').length).toBeLessThan(PRODUCTS.length);
  });

  it('resets the filters', () => {
    const fixture = create();
    fixture.componentInstance.setCategory('all');

    fixture.componentInstance.reset();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(PRODUCTS.length);
  });
});
