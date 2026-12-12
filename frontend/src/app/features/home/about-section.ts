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
      border-radius: var(--ry-radius);
      overflow: hidden;
      border: 1px solid var(--ry-line);
    }

    .about__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      aspect-ratio: 3 / 2;
    }

    .about__text {
      margin-top: 1rem;
      color: var(--ry-ink-soft);
      max-width: 52ch;
      line-height: 2;
    }

    .facts {
      display: flex;
      flex-wrap: wrap;
      gap: 1.75rem;
      margin: 1.75rem 0;
      padding-top: 1.4rem;
      border-top: 1px solid var(--ry-line);
    }

    .facts__item dt {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
    }

    .facts__item dd {
      margin: 0.15rem 0 0;
      font-family: var(--ry-font-display);
      font-size: 1.5rem;
      color: var(--ry-forest);
      line-height: 1.3;
    }

    @media (max-width: 860px) {
      .about__grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class AboutSection {
  readonly company = COMPANY;
  readonly href = href;
}
