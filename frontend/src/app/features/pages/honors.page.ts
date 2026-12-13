import { Component, computed, inject, signal } from '@angular/core';
import { PageHead, Crumb } from '../../shared/page-head';
import { PublicContentService } from '../../core/content/public-content.service';

@Component({
  selector: 'app-honors-page',
  imports: [PageHead],
  template: `
    <app-page-head
      title="افتخارات و گواهی‌ها"
      lede="لوح‌های تقدیر و گواهی‌های شرکت خمیرمایه رضوی در سال‌های گذشته. برای دیدن تصویر بزرگ‌تر روی هر لوح کلیک کنید."
      [crumbs]="crumbs"
    />

    <section class="gallery shell">
      <ul class="grid">
        @for (honor of honors(); track honor.image) {
          <li>
            <button type="button" class="tile" (click)="open(honor.image)">
              <img [src]="honor.image" [alt]="honor.title" loading="lazy" />
              <span class="tile__body">
                <span class="tile__title">{{ honor.title }}</span>
                @if (honor.year) {
                  <span class="tile__year">سال {{ honor.year }}</span>
                }
              </span>
            </button>
          </li>
        }
      </ul>
    </section>

    @if (selected()) {
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="تصویر لوح" (click)="close()">
        <img [src]="selected()" alt="" />
        <button type="button" class="lightbox__close" (click)="close()" aria-label="بستن">×</button>
      </div>
    }
  `,
  styles: `
    .gallery {
      padding-block: clamp(1.5rem, 3vw, 2.5rem) 4rem;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(0.9rem, 1.6vw, 1.35rem);
    }

    .tile {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      padding: 0;
      text-align: start;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      cursor: pointer;
      transition:
        border-color 0.25s var(--ry-ease),
        transform 0.25s var(--ry-ease);
    }

    .tile:hover {
      border-color: var(--ry-gold);
      transform: translateY(-3px);
    }

    .tile img {
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
      background: var(--ry-cream);
    }

    .tile__body {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      padding: 0.85rem 1rem 1rem;
    }

    .tile__title {
      font-size: var(--ry-step--1);
      font-weight: 600;
      line-height: 1.75;
      color: var(--ry-forest);
    }

    .tile__year {
      font-size: 0.75rem;
      color: var(--ry-muted);
    }

    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: grid;
      place-items: center;
      padding: 2rem;
      background: rgba(10, 26, 16, 0.92);
      cursor: zoom-out;
    }

    .lightbox img {
      max-width: min(92vw, 1100px);
      max-height: 86vh;
      object-fit: contain;
      border-radius: var(--ry-radius-sm);
    }

    .lightbox__close {
      position: absolute;
      top: 1.25rem;
      inset-inline-end: 1.5rem;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1px solid rgba(246, 243, 232, 0.5);
      background: transparent;
      color: var(--ry-on-green);
      font-size: 1.5rem;
      line-height: 1;
      cursor: pointer;
    }

    @media (max-width: 1000px) {
      .grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
})
export class HonorsPage {
  private readonly content = inject(PublicContentService);
  readonly honors = computed(() => this.content.honorList());
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'افتخارات' },
  ];
  readonly selected = signal<string | null>(null);

  open(image: string): void {
    this.selected.set(image);
  }

  close(): void {
    this.selected.set(null);
  }
}
