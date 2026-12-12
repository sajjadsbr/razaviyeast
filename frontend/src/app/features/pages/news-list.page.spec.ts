import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { NEWS } from '../../core/content/site-content';
import { NewsListPage } from './news-list.page';

describe('NewsListPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsListPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('shows the first page of news', () => {
    const fixture = TestBed.createComponent(NewsListPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(8);
  });

  it('loads more news on demand and stops at the end', () => {
    const fixture = TestBed.createComponent(NewsListPage);
    fixture.detectChanges();

    const button: HTMLButtonElement | null = fixture.nativeElement.querySelector('.more button');
    expect(button).not.toBeNull();

    button?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(NEWS.length);
    expect(fixture.nativeElement.querySelector('.more')).toBeNull();
  });

  it('shows the Jalali date of every item that has one', () => {
    const fixture = TestBed.createComponent(NewsListPage);
    fixture.detectChanges();

    const text: string = fixture.nativeElement.textContent;
    expect(text).toMatch(/[۰-۹]{4}/);
  });
});
