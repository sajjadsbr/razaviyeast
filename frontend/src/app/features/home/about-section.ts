import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY } from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-about-section',
  imports: [RouterLink],
  template: `
    <section class="about section">
      <div class="shell about__grid">
        <figure class="about__media">
          <img
            src="media/hero/banner-05.webp"
            alt="کاتالوگ معرفی شرکت خمیرمایه رضوی با تصویر ساختمان کارخانه"
            loading="lazy"
            width="1400"
            height="900"
          />
        </figure>

        <div class="about__copy">
          <h2 class="section-title">معرفی شرکت خمیرمایه رضوی</h2>
          <p class="about__text">
            شرکت خمیرمایه رضوی (سهامی عام) در ۲۷ مهر ۱۳۷۶ تاسیس شد و کارخانه آن در کیلومتر
            ۶۷ جاده مشهد – قوچان قرار دارد. بهره‌برداری از کارخانه در تیرماه ۱۳۸۰ با تولید
            خمیرمایه تازه آغاز شد و امروز انواع خمیرمایه خشک و بهبوددهنده‌های نان در آن تولید
            می‌شود.
          </p>

          <dl class="facts">
            <div class="facts__item">
              <dt>تأسیس شرکت</dt>
              <dd>{{ company.founded }}</dd>
            </div>
            <div class="facts__item">
              <dt>آغاز تولید کارخانه</dt>
              <dd>تیر ۱۳۸۰</dd>
            </div>
            <div class="facts__item">
              <dt>نماد بورسی</dt>
              <dd>{{ company.symbol }}</dd>
            </div>
          </dl>

          <a class="btn btn--outline" [routerLink]="href('/about/history')"
            >بیشتر بدانید</a
          >
        </div>
      </div>
    </section>
  `,
  styles: `
    .about__grid {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      gap: clamp(1.5rem, 4vw, 3.5rem);
      align-items: center;
    }

    .about__media {
      margin: 0;
      border: 1px solid var(--ry-ink);
      overflow: hidden;
      aspect-ratio: 3 / 2;
      background: var(--ry-mint);
    }

    .about__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .about__copy {
      display: grid;
      justify-items: start;
    }

    .about__text {
      margin-top: 1rem;
      color: var(--ry-ink-soft);
      max-width: 52ch;
      line-height: 2;
    }

    .facts {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0;
      width: 100%;
      margin: 1.9rem 0;
      border-top: 1px solid var(--ry-line);
      border-bottom: 1px solid var(--ry-line);
    }

    .facts__item {
      padding: 0.75rem 0 0.8rem 0.9rem;
      border-inline-start: 1px solid var(--ry-line);
    }

    .facts__item:first-child {
      border-inline-start: 0;
      padding-inline: 0 0.9rem;
    }

    .facts__item dt {
      font-size: 0.72rem;
      color: var(--ry-muted);
    }

    .facts__item dd {
      margin: 0.15rem 0 0;
      font-family: var(--ry-font-display);
      font-weight: 600;
      font-size: 1.05rem;
      color: var(--ry-forest);
      line-height: 1.5;
    }

    @media (max-width: 860px) {
      .about__grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 460px) {
      .facts {
        grid-template-columns: minmax(0, 1fr);
      }

      .facts__item {
        border-inline-start: 0;
        padding-inline: 0;
        border-top: 1px solid var(--ry-line);
      }

      .facts__item:first-child {
        border-top: 0;
      }
    }
  `,
})
export class AboutSection {
  readonly company = COMPANY;
  readonly href = href;
}
