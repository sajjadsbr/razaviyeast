import { Component, computed, signal } from '@angular/core';
import { Crumb, PageHead } from '../../shared/page-head';
import { Icon, IconName } from '../../shared/icon';

interface MediaItem {
  src: string;
  title: string;
  category: string;
  kind: 'image' | 'video';
  description: string;
}

const GALLERY: MediaItem[] = [
  { src: 'media/hero/factory.webp', title: 'کارخانه خمیرمایه رضوی', category: 'کارخانه', kind: 'image', description: 'نمای بیرونی مجموعه تولیدی در مشهد.' },
  { src: 'media/hero-bread.webp', title: 'نان تازه', category: 'محصولات', kind: 'image', description: 'نان پخته‌شده با خمیرمایه رضوی.' },
  { src: 'media/factory.webp', title: 'خط تولید', category: 'کارخانه', kind: 'image', description: 'خط تولید و بسته‌بندی خمیرمایه.' },
  { src: 'media/certificates.webp', title: 'گواهی‌نامه‌ها', category: 'افتخارات', kind: 'image', description: 'گواهی‌های بین‌المللی و ملی شرکت.' },
  { src: 'media/news/news-01.webp', title: 'اخبار و رویدادها', category: 'رویدادها', kind: 'image', description: 'حضور در نمایشگاه‌ها و رویدادهای صنعت غذا.' },
  { src: 'media/news/news-02.webp', title: 'نمایشگاه صنعت نان', category: 'رویدادها', kind: 'image', description: 'معرفی محصولات در نمایشگاه تخصصی.' },
  { src: 'media/honors/honor-01.webp', title: 'افتخار ملی', category: 'افتخارات', kind: 'image', description: 'تندیس و لوح تقدیر کشوری.' },
  { src: 'media/honors/honor-05.webp', title: 'لوح تقدیر', category: 'افتخارات', kind: 'image', description: 'تقدیر از کیفیت محصولات.' },
  { src: 'media/managers/manager-01.webp', title: 'مدیران شرکت', category: 'رویدادها', kind: 'image', description: 'تیم مدیریت خمیرمایه رضوی.' },
  { src: 'media/board/board-01.webp', title: 'هیئت‌مدیره', category: 'رویدادها', kind: 'image', description: 'اعضای هیئت‌مدیره.' },
  { src: 'media/brands/brand-01.webp', title: 'برندها', category: 'محصولات', kind: 'image', description: 'نشان‌های تجاری خانواده رضوی.' },
  { src: 'media/news/news-03.webp', title: 'همایش صنعت آرد و نان', category: 'رویدادها', kind: 'image', description: 'هم‌اندیشی فعالان صنعت نان.' },
];

const VIDEOS: MediaItem[] = [
  { src: 'media/hero/factory.webp', title: 'تیزر معرفی خمیرمایه رضوی', category: 'معرفی', kind: 'video', description: 'نگاهی به مسیر تولید خمیرمایه از مزرعه تا سفره.' },
  { src: 'media/factory.webp', title: 'مراحل تولید خمیرمایه', category: 'کارخانه', kind: 'video', description: 'از کشت سلول‌های مخمر تا خشک‌کن و بسته‌بندی.' },
  { src: 'media/hero-bread.webp', title: 'آموزش کار با خمیرمایه', category: 'آموزش', kind: 'video', description: 'نکات کاربردی برای نانوایان و تولیدکنندگان.' },
];

interface Lightbox {
  item: MediaItem;
  index: number;
}

/** Media gallery: a filterable photo wall with lightbox, plus a video showcase. */
@Component({
  selector: 'app-media-page',
  imports: [PageHead, Icon],
  template: `
    <app-page-head
      title="مرکز رسانه‌ای"
      lede="تصاویر و ویدیوهای شرکت خمیرمایه رضوی از کارخانه، محصولات، افتخارات و رویدادها."
      [crumbs]="crumbs"
    />

    <section class="media shell">
      <div class="media__tabs" role="tablist">
        <button type="button" [class.is-active]="tab() === 'images'" (click)="tab.set('images')">
          <app-icon name="image" [size]="17" />
          گالری تصاویر
        </button>
        <button type="button" [class.is-active]="tab() === 'videos'" (click)="tab.set('videos')">
          <app-icon name="aparat" [size]="17" />
          ویدیوها
        </button>
      </div>

      @if (tab() === 'images') {
        <div class="media__filters">
          @for (cat of categories(); track cat) {
            <button type="button" [class.is-active]="category() === cat" (click)="category.set(cat)">
              {{ cat === 'همه' ? 'همه تصاویر' : cat }}
            </button>
          }
        </div>

        <ul class="gallery">
          @for (item of images(); track item.src; let i = $index) {
            <li [class.gallery__item--wide]="i % 5 === 0">
              <button class="tile" type="button" (click)="open(item, i)">
                <img [src]="item.src" [alt]="item.title" loading="lazy" width="640" height="440" />
                <span class="tile__overlay">
                  <span class="tile__cat">{{ item.category }}</span>
                  <span class="tile__title">{{ item.title }}</span>
                  <span class="tile__zoom"><app-icon name="search" [size]="18" /></span>
                </span>
              </button>
            </li>
          }
        </ul>
      } @else {
        <ul class="videos">
          @for (item of videos; track item.title; let i = $index) {
            <li>
              <button class="film" type="button" (click)="open(item, i)">
                <span class="film__frame">
                  <img [src]="item.src" [alt]="item.title" loading="lazy" width="720" height="405" />
                  <span class="film__play"><app-icon name="chevron-right" [size]="26" /></span>
                  <span class="film__badge">{{ item.category }}</span>
                </span>
                <span class="film__body">
                  <span class="film__title">{{ item.title }}</span>
                  <span class="film__desc">{{ item.description }}</span>
                </span>
              </button>
            </li>
          }
        </ul>
        <p class="media__hint">
          <app-icon name="info" [size]="17" />
          ویدیوهای تازه در کانال آپارات و شبکه‌های اجتماعی شرکت منتشر می‌شود.
        </p>
      }
    </section>

    @if (lightbox(); as box) {
      <div class="lightbox" role="dialog" aria-modal="true" (click)="close()">
        <div class="lightbox__panel" (click)="$event.stopPropagation()">
          <button class="lightbox__close" type="button" (click)="close()" aria-label="بستن">
            <app-icon name="close" [size]="20" />
          </button>
          <div class="lightbox__media" [class.lightbox__media--video]="box.item.kind === 'video'">
            <img [src]="box.item.src" [alt]="box.item.title" />
            @if (box.item.kind === 'video') {
              <span class="lightbox__play"><app-icon name="chevron-right" [size]="34" /></span>
            }
          </div>
          <div class="lightbox__bar">
            <div>
              <strong>{{ box.item.title }}</strong>
              <p>{{ box.item.description }}</p>
            </div>
            <div class="lightbox__ctrl">
              <span>{{ box.index + 1 }} / {{ box.item.kind === 'video' ? videos.length : images().length }}</span>
              <button type="button" (click)="step(-1)" aria-label="قبلی">
                <app-icon name="chevron-right" [size]="18" />
              </button>
              <button type="button" (click)="step(1)" aria-label="بعدی">
                <app-icon name="chevron-left" [size]="18" />
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .media {
      padding-block: clamp(1.8rem, 3.5vw, 3rem) 4rem;
    }

    .media__tabs {
      display: inline-flex;
      gap: 0.3rem;
      padding: 0.3rem;
      border-radius: 999px;
      background: var(--ry-cream);
      margin-bottom: 1.2rem;
    }

    .media__tabs button {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      border: 0;
      border-radius: 999px;
      padding: 0.5rem 1.1rem;
      background: transparent;
      font: inherit;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
      cursor: pointer;
      transition: all 0.2s var(--ry-ease);
    }

    .media__tabs button.is-active {
      background: var(--ry-forest);
      color: var(--ry-on-green);
    }

    .media__filters {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-bottom: 1.2rem;
    }

    .media__filters button {
      border: 1px solid var(--ry-line-strong);
      background: transparent;
      border-radius: 999px;
      padding: 0.32rem 0.85rem;
      font: inherit;
      font-size: var(--ry-step--1);
      color: var(--ry-ink-soft);
      cursor: pointer;
    }

    .media__filters button.is-active {
      background: var(--ry-forest);
      border-color: var(--ry-forest);
      color: var(--ry-on-green);
    }

    .gallery {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.8rem;
    }

    .gallery li {
      min-width: 0;
    }

    .gallery__item--wide {
      grid-column: span 2;
      grid-row: span 2;
    }

    .tile {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      min-height: 170px;
      aspect-ratio: 4 / 3;
      border: 0;
      padding: 0;
      border-radius: var(--ry-radius);
      overflow: hidden;
      cursor: zoom-in;
      background: var(--ry-cream);
      box-shadow: 0 6px 18px rgba(16, 40, 24, 0.08);
    }

    .gallery__item--wide .tile {
      aspect-ratio: auto;
      height: 100%;
      min-height: 360px;
    }

    .tile img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s var(--ry-ease);
    }

    .tile:hover img {
      transform: scale(1.06);
    }

    .tile__overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: flex-start;
      gap: 0.25rem;
      padding: 0.8rem;
      background: linear-gradient(to top, rgba(12, 30, 18, 0.82), rgba(12, 30, 18, 0.05) 60%);
      color: #fff;
      opacity: 0;
      transition: opacity 0.25s var(--ry-ease);
      text-align: start;
    }

    .tile:hover .tile__overlay,
    .tile:focus-visible .tile__overlay {
      opacity: 1;
    }

    .tile__cat {
      font-size: 0.68rem;
      padding: 0.1rem 0.5rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(4px);
    }

    .tile__title {
      font-size: var(--ry-step--1);
      font-weight: 700;
    }

    .tile__zoom {
      position: absolute;
      top: 0.7rem;
      inset-inline-end: 0.7rem;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(4px);
    }

    .videos {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.1rem;
    }

    .film {
      display: flex;
      flex-direction: column;
      width: 100%;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      background: var(--ry-paper);
      padding: 0;
      overflow: hidden;
      text-align: start;
      cursor: pointer;
      font: inherit;
      transition:
        transform 0.25s var(--ry-ease),
        box-shadow 0.25s var(--ry-ease);
    }

    .film:hover {
      transform: translateY(-4px);
      box-shadow: var(--ry-shadow);
    }

    .film__frame {
      position: relative;
      display: block;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background: #102015;
    }

    .film__frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.82;
      transition: transform 0.5s var(--ry-ease);
    }

    .film:hover .film__frame img {
      transform: scale(1.05);
    }

    .film__play {
      position: absolute;
      inset: 0;
      margin: auto;
      width: 58px;
      height: 58px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: rgba(251, 248, 239, 0.92);
      color: var(--ry-forest);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
      padding-inline-start: 3px;
    }

    .film__badge {
      position: absolute;
      top: 0.7rem;
      inset-inline-start: 0.7rem;
      padding: 0.14rem 0.55rem;
      border-radius: 999px;
      background: rgba(12, 30, 18, 0.6);
      color: #fff;
      font-size: 0.68rem;
      backdrop-filter: blur(4px);
    }

    .film__body {
      display: grid;
      gap: 0.3rem;
      padding: 0.85rem 1rem 1rem;
    }

    .film__title {
      font-size: var(--ry-step-0);
      font-weight: 700;
      color: var(--ry-forest);
      line-height: 1.8;
    }

    .film__desc {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.8;
    }

    .media__hint {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin-top: 1.2rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 400;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: rgba(8, 18, 12, 0.86);
      backdrop-filter: blur(6px);
    }

    .lightbox__panel {
      position: relative;
      width: min(100%, 880px);
      background: var(--ry-paper);
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
    }

    .lightbox__close {
      position: absolute;
      top: 0.7rem;
      inset-inline-end: 0.7rem;
      z-index: 2;
      width: 38px;
      height: 38px;
      display: grid;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: rgba(12, 30, 18, 0.55);
      color: #fff;
      cursor: pointer;
    }

    .lightbox__media {
      position: relative;
      max-height: 68vh;
      background: #0c160f;
      display: grid;
      place-items: center;
    }

    .lightbox__media img {
      width: 100%;
      max-height: 68vh;
      object-fit: contain;
    }

    .lightbox__play {
      position: absolute;
      inset: 0;
      margin: auto;
      width: 74px;
      height: 74px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: rgba(251, 248, 239, 0.92);
      color: var(--ry-forest);
      padding-inline-start: 4px;
    }

    .lightbox__bar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      align-items: center;
      justify-content: space-between;
      padding: 0.9rem 1.1rem;
    }

    .lightbox__bar strong {
      color: var(--ry-forest);
    }

    .lightbox__bar p {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      margin-top: 0.15rem;
    }

    .lightbox__ctrl {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .lightbox__ctrl button {
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border: 1px solid var(--ry-line-strong);
      border-radius: 50%;
      background: transparent;
      color: var(--ry-forest);
      cursor: pointer;
    }

    .lightbox__ctrl button:hover {
      background: var(--ry-mint);
    }

    @media (max-width: 900px) {
      .gallery {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .videos {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 620px) {
      .gallery {
        grid-template-columns: 1fr;
      }

      .gallery__item--wide {
        grid-column: auto;
        grid-row: auto;
      }

      .gallery__item--wide .tile {
        aspect-ratio: 4 / 3;
        min-height: 170px;
      }

      .videos {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class MediaPage {
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'مرکز رسانه‌ای' },
  ];
  readonly tab = signal<'images' | 'videos'>('images');
  readonly category = signal('همه');
  readonly videos = VIDEOS;
  readonly lightbox = signal<Lightbox | null>(null);

  readonly categories = computed(() => ['همه', ...Array.from(new Set(GALLERY.map((item) => item.category)))]);
  readonly images = computed(() =>
    GALLERY.filter((item) => this.category() === 'همه' || item.category === this.category()),
  );

  open(item: MediaItem, index: number): void {
    this.lightbox.set({ item, index });
  }

  close(): void {
    this.lightbox.set(null);
  }

  step(delta: number): void {
    const box = this.lightbox();
    if (!box) {
      return;
    }
    const list = box.item.kind === 'video' ? VIDEOS : this.images();
    const index = (box.index + delta + list.length) % list.length;
    this.lightbox.set({ item: list[index], index });
  }
}

export type { IconName };
