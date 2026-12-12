import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { href } from '../../core/content/href';

interface Slide {
  image: string;
  alt: string;
  title: string;
  subtitle: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    image: 'media/hero-bread.webp',
    alt: 'نان‌های تازه پخته‌شده در کنار خوشه گندم',
    title: 'رضوی، انتخاب سلامتی',
    subtitle: 'همراه همیشگی سلامت و کیفیت زندگی',
    body: 'خمیرمایه خشک و تازه و بهبوددهنده‌های نان رضوی، برای نانوایی‌ها و صنایع غذایی در سراسر کشور.',
  },
  {
    image: 'media/production-line.webp',
    alt: 'خط تولید و بسته‌بندی محصولات در کارخانه خمیرمایه رضوی',
    title: 'تولید خمیرمایه خشک و تازه',
    subtitle: 'کارخانه در کیلومتر ۶۷ جاده مشهد – قوچان',
    body: 'بهره‌برداری از کارخانه در تیرماه ۱۳۸۰ با تولید خمیرمایه تازه آغاز شد و امروز انواع محصولات خشک و بهبوددهنده در آن تولید می‌شود.',
  },
];

@Component({
  selector: 'app-hero-slider',
  imports: [RouterLink],
  template: `
    <section class="hero" aria-roledescription="اسلایدر" aria-label="معرفی شرکت">
      @for (slide of slides; track slide.image; let i = $index) {
        @if (i === index()) {
          <div class="hero__media">
            <img [src]="slide.image" [alt]="slide.alt" [attr.fetchpriority]="i === 0 ? 'high' : 'auto'" />
          </div>
          <div class="hero__inner shell">
            <div class="hero__copy">
              <h1 class="hero__title">{{ slide.title }}</h1>
              <p class="hero__subtitle">{{ slide.subtitle }}</p>
              <p class="hero__body">{{ slide.body }}</p>
              <div class="hero__actions">
                <a class="btn btn--gold" [routerLink]="href('/products')">مشاهده محصولات</a>
                <a class="btn btn--on-dark" [routerLink]="href('/about')">آشنایی با شرکت</a>
              </div>
            </div>
          </div>
        }
      }

      <div class="hero__controls shell">
        <div class="hero__dots" role="tablist" aria-label="اسلایدها">
          @for (slide of slides; track slide.image; let i = $index) {
            <button
              type="button"
              role="tab"
              class="hero__dot"
              [class.hero__dot--active]="i === index()"
              [attr.aria-selected]="i === index()"
              [attr.aria-label]="'اسلاید ' + (i + 1)"
              (click)="index.set(i)"
            ></button>
          }
        </div>
        <div class="hero__arrows">
          <button type="button" (click)="prev()" aria-label="اسلاید قبلی">‹</button>
          <button type="button" (click)="next()" aria-label="اسلاید بعدی">›</button>
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero {
      position: relative;
      min-height: clamp(520px, 72vh, 680px);
      display: flex;
      align-items: center;
      overflow: hidden;
      background: var(--ry-forest);
      isolation: isolate;
    }

    .hero__media {
      position: absolute;
      inset: 0;
      z-index: -1;
    }

    .hero__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .hero__media::after {
      content: '';
      position: absolute;
      inset: 0;
      background:
        linear-gradient(to left, rgba(12, 42, 25, 0.95) 8%, rgba(12, 42, 25, 0.72) 42%, rgba(12, 42, 25, 0.12) 78%),
        linear-gradient(to top, rgba(12, 42, 25, 0.55), transparent 45%);
    }

    .hero__inner {
      width: min(100% - (var(--ry-gutter) * 2), var(--ry-shell));
      padding-block: clamp(3rem, 7vw, 5rem);
    }

    .hero__copy {
      max-width: 37rem;
      color: var(--ry-on-green);
    }

    .hero__title {
      font-size: var(--ry-step-5);
      color: var(--ry-gold);
      line-height: 1.1;
      letter-spacing: 0;
    }

    .hero__subtitle {
      margin-top: 0.85rem;
      font-size: var(--ry-step-2);
      font-weight: 600;
      color: var(--ry-on-green);
    }

    .hero__body {
      margin-top: 1.1rem;
      max-width: 42ch;
      font-size: var(--ry-step-1);
      line-height: 1.95;
      color: rgba(246, 243, 232, 0.88);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1.9rem;
    }

    .hero__controls {
      position: absolute;
      inset-inline: 0;
      bottom: 1.6rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .hero__dots {
      display: flex;
      gap: 0.45rem;
    }

    .hero__dot {
      width: 34px;
      height: 3px;
      border: 0;
      padding: 0;
      border-radius: 2px;
      background: rgba(246, 243, 232, 0.35);
      cursor: pointer;
      transition: background 0.25s var(--ry-ease);
    }

    .hero__dot--active {
      background: var(--ry-gold);
    }

    .hero__arrows {
      display: flex;
      gap: 0.5rem;
    }

    .hero__arrows button {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1px solid rgba(246, 243, 232, 0.45);
      background: rgba(12, 42, 25, 0.35);
      color: var(--ry-on-green);
      font-size: 1.35rem;
      line-height: 1;
      cursor: pointer;
      transition: background 0.2s var(--ry-ease);
    }

    .hero__arrows button:hover {
      background: var(--ry-green);
    }

    @media (max-width: 700px) {
      .hero__controls {
        bottom: 1rem;
      }
    }
  `,
})
export class HeroSlider {
  readonly slides = SLIDES;
  readonly href = href;
  readonly index = signal(0);
  readonly current = computed(() => SLIDES[this.index()]);

  next(): void {
    this.index.update((i) => (i + 1) % SLIDES.length);
  }

  prev(): void {
    this.index.update((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  }
}
