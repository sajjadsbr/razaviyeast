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
    image: 'media/hero/banner-01.webp',
    alt: 'بسته خمیرمایه فوری رضوی در کنار خوشه‌های گندم',
    title: 'رضوی، انتخاب سلامتی',
    subtitle: 'همراه همیشگی سلامت و کیفیت زندگی',
    body: 'خمیرمایه خشک و تازه و بهبوددهنده‌های نان رضوی، برای نانوایی‌ها و صنایع غذایی در سراسر کشور.',
  },
  {
    image: 'media/hero/banner-05.webp',
    alt: 'کاتالوگ معرفی شرکت و محصولات خمیرمایه رضوی',
    title: 'محصولات رضوی و عالیمایه',
    subtitle: 'دو برند، یک استاندارد کیفیت',
    body: 'خمیرمایه خشک در بسته‌های ۸۵ گرمی تا ۲۰ کیلوگرمی و بهبوددهنده‌های نان برگر، تست و باگت.',
  },
];

@Component({
  selector: 'app-hero-slider',
  imports: [RouterLink],
  template: `
    <section class="hero" aria-roledescription="اسلایدر" aria-label="معرفی شرکت">
      @for (slide of slides; track slide.image; let i = $index) {
        @if (i === index()) {
          <div class="hero__grid shell">
            <div class="hero__copy">
              <span class="hero__mark" aria-hidden="true"></span>
              <h1 class="hero__title">{{ slide.title }}</h1>
              <p class="hero__subtitle">{{ slide.subtitle }}</p>
              <p class="hero__body">{{ slide.body }}</p>
              <div class="hero__actions">
                <a class="btn btn--solid" [routerLink]="href('/products')">مشاهده محصولات</a>
                <a class="btn btn--outline" [routerLink]="href('/about')">آشنایی با شرکت</a>
              </div>
            </div>

            <figure class="hero__plate">
              <img
                [src]="slide.image"
                [alt]="slide.alt"
                [attr.fetchpriority]="i === 0 ? 'high' : 'auto'"
                width="1400"
                height="1050"
              />
            </figure>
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
      overflow: hidden;
      background: var(--ry-paper);
      padding-top: clamp(1.25rem, 3vw, 2.25rem);
      isolation: isolate;
    }

    /* The printed insert behind the plate: depth from layering, not shadow. */
    .hero::after {
      content: '';
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      height: 32%;
      background: var(--ry-mint);
      z-index: -1;
    }

    .hero__grid {
      display: grid;
      grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr);
      gap: clamp(1.5rem, 4vw, 3.5rem);
      align-items: center;
      padding-bottom: clamp(1.5rem, 3vw, 2.5rem);
    }

    .hero__copy {
      padding-block: clamp(0.5rem, 2vw, 1.5rem);
      animation: hero-in 0.5s var(--ry-ease) both;
    }

    .hero__mark {
      display: block;
      width: 56px;
      height: 3px;
      background: var(--ry-gold);
      margin-bottom: 1.35rem;
    }

    .hero__title {
      font-size: var(--ry-step-5);
      color: var(--ry-forest);
      line-height: 1.22;
    }

    .hero__subtitle {
      margin-top: 0.9rem;
      font-size: var(--ry-step-2);
      font-weight: 600;
      color: var(--ry-green);
      line-height: 1.5;
    }

    .hero__body {
      margin-top: 0.9rem;
      max-width: 44ch;
      font-size: var(--ry-step-1);
      line-height: 1.95;
      color: var(--ry-ink-soft);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: 1.9rem;
    }

    .hero__plate {
      margin: 0;
      border: 1px solid var(--ry-ink);
      background: var(--ry-mint);
      aspect-ratio: 4 / 3.1;
      overflow: hidden;
      animation: plate-in 0.6s var(--ry-ease) both;
    }

    .hero__plate img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .hero__controls {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-block: 0.8rem;
      border-top: 1px solid var(--ry-line-strong);
    }

    .hero__dots {
      display: flex;
      gap: 0.4rem;
    }

    .hero__dot {
      width: 34px;
      height: 3px;
      border: 0;
      padding: 0;
      background: var(--ry-line-strong);
      cursor: pointer;
      transition: background-color var(--ry-fast) var(--ry-ease);
    }

    .hero__dot:hover {
      background: var(--ry-ink-soft);
    }

    .hero__dot--active {
      background: var(--ry-gold);
    }

    .hero__arrows {
      display: flex;
      gap: 0.4rem;
    }

    .hero__arrows button {
      width: 34px;
      height: 34px;
      border: 1px solid var(--ry-ink);
      border-radius: var(--ry-radius-sm);
      background: transparent;
      color: var(--ry-forest);
      font-size: 1.15rem;
      line-height: 1;
      cursor: pointer;
      transition:
        background-color var(--ry-fast) var(--ry-ease),
        color var(--ry-fast) var(--ry-ease);
    }

    .hero__arrows button:hover {
      background: var(--ry-forest);
      color: var(--ry-on-green);
    }

    @keyframes hero-in {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
    }

    @keyframes plate-in {
      from {
        opacity: 0;
        transform: translateY(6px) scale(0.995);
      }
    }

    @media (max-width: 920px) {
      .hero__grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 1.5rem;
      }

      .hero__plate {
        aspect-ratio: 16 / 10;
        order: 2;
      }

      .hero::after {
        height: 22%;
      }
    }

    @media (max-width: 560px) {
      .hero__plate {
        aspect-ratio: 4 / 3;
      }

      .hero__actions .btn {
        flex: 1 1 auto;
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
