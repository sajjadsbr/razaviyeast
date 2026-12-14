import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../core/i18n/locale.service';
import { COMPANY } from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-about-section',
  imports: [RouterLink, Icon],
  template: `
    <section class="about" id="about">
      <div class="shell about__grid">
        <figure class="about__media">
          <img
            src="media/hero/banner-05.webp"
            alt="کاتالوگ معرفی شرکت خمیرمایه رضوی با تصویر ساختمان کارخانه"
            loading="lazy"
            width="1400"
            height="900"
          />

          <figcaption class="about__badge">
            <span class="about__badge-icon"><app-icon name="factory" [size]="20" /></span>
            <span>
              <strong>{{ i18n.t('about.factory') }}</strong>
              <small>{{ i18n.t('about.since') }}</small>
            </span>
          </figcaption>

          <div class="about__stat">
            <strong>۲</strong>
            <span>{{ i18n.t('about.brandsCount') }}</span>
            <small>{{ i18n.t('about.brandsSub') }}</small>
          </div>
        </figure>

        <div class="about__copy">
          <span class="about__eyebrow">
            <app-icon name="leaf" [size]="15" />
            {{ i18n.t('about.eyebrow') }}
          </span>

          <h2 class="section-title">{{ i18n.t('about.title') }}</h2>

          <p class="about__text">{{ i18n.t('about.body') }}</p>

          <dl class="facts">
            <div class="facts__item">
              <span class="facts__icon"><app-icon name="award" [size]="18" /></span>
              <span>
                <dt>{{ i18n.t('about.founded') }}</dt>
                <dd>{{ company.founded }}</dd>
              </span>
            </div>
            <div class="facts__item">
              <span class="facts__icon"><app-icon name="chart" [size]="18" /></span>
              <span>
                <dt>{{ i18n.t('about.symbol') }}</dt>
                <dd>{{ company.symbol }}</dd>
              </span>
            </div>
            <div class="facts__item">
              <span class="facts__icon"><app-icon name="globe" [size]="18" /></span>
              <span>
                <dt>{{ i18n.t('about.market') }}</dt>
                <dd>{{ i18n.t('about.marketValue') }}</dd>
              </span>
            </div>
            <a class="facts__item facts__item--link" routerLink="/fa/agencies">
              <span class="facts__icon"><app-icon name="map-pin" [size]="18" /></span>
              <span>
                <dt>{{ i18n.t('about.agencies') }}</dt>
                <dd>{{ i18n.t('about.agenciesValue') }}</dd>
              </span>
            </a>
          </dl>

          <div class="about__actions">
            <a class="btn btn--solid" [routerLink]="href('/about/history')">
              {{ i18n.t('about.cta') }}
              <app-icon name="arrow-left" [size]="16" />
            </a>
            <a class="btn btn--outline" [routerLink]="href('/honors')">
              <app-icon name="award" [size]="16" />
              {{ i18n.t('about.honors') }}
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .about {
      padding-block: clamp(2.5rem, 5vw, 4.25rem);
      background: var(--ry-paper);
    }

    .about__grid {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      gap: clamp(1.5rem, 4vw, 3.5rem);
      align-items: center;
    }

    .about__media {
      position: relative;
      margin: 0;
      border-radius: var(--ry-radius-lg);
      overflow: visible;
    }

    .about__media > img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      aspect-ratio: 4 / 3;
      border-radius: var(--ry-radius-lg);
      box-shadow: var(--ry-shadow-lift);
    }

    .about__media::before {
      content: '';
      position: absolute;
      inset: 1.1rem -1.1rem -1.1rem 1.1rem;
      border-radius: var(--ry-radius-lg);
      border: 1px solid var(--ry-line-strong);
      background: repeating-linear-gradient(
        45deg,
        transparent 0 7px,
        rgba(28, 107, 58, 0.06) 7px 8px
      );
      z-index: -1;
    }

    .about__badge {
      position: absolute;
      inset-inline-start: 1rem;
      bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.65rem 0.9rem;
      border-radius: 14px;
      background: rgba(251, 248, 239, 0.94);
      backdrop-filter: blur(8px);
      box-shadow: var(--ry-shadow);
      max-width: calc(100% - 2rem);
    }

    .about__badge-icon {
      width: 38px;
      height: 38px;
      display: grid;
      place-items: center;
      border-radius: 10px;
      background: var(--ry-mint);
      color: var(--ry-green);
      flex: none;
    }

    .about__badge strong {
      display: block;
      font-size: var(--ry-step--1);
      color: var(--ry-forest);
    }

    .about__badge small {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
    }

    .about__stat {
      position: absolute;
      inset-inline-end: -0.6rem;
      top: -0.9rem;
      display: grid;
      justify-items: center;
      padding: 0.7rem 1rem;
      border-radius: 16px;
      background: var(--ry-forest);
      color: var(--ry-on-green);
      box-shadow: var(--ry-shadow-lift);
    }

    .about__stat strong {
      font-family: var(--ry-font-display);
      font-size: 1.8rem;
      line-height: 1;
      color: var(--ry-gold);
    }

    .about__stat span {
      font-size: var(--ry-step--2);
      margin-top: 0.15rem;
    }

    .about__stat small {
      font-size: 0.65rem;
      color: var(--ry-on-green-muted);
    }

    .about__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
      background: var(--ry-mint);
      border-radius: 999px;
      padding: 0.25rem 0.7rem;
    }

    .about__copy .section-title {
      margin-top: 0.8rem;
    }

    .about__text {
      margin-top: 1rem;
      color: var(--ry-ink-soft);
      max-width: 54ch;
      line-height: 2.05;
    }

    .facts {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.75rem;
      margin: 1.6rem 0;
    }

    .facts__item {
      display: flex;
      align-items: flex-start;
      gap: 0.55rem;
      padding: 0.75rem 0.8rem;
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      background: #fffdf7;
    }

    .facts__icon {
      color: var(--ry-green);
      margin-top: 0.2rem;
    }

    .facts__item--link {
      text-decoration: none;
      color: inherit;
      cursor: pointer;
      transition: transform 0.2s var(--ry-ease), border-color 0.2s var(--ry-ease);
    }

    .facts__item--link:hover {
      transform: translateY(-2px);
      border-color: var(--ry-green);
    }

    .facts__item dt {
      font-size: var(--ry-step--2);
      color: var(--ry-muted);
    }

    .facts__item dd {
      margin: 0.1rem 0 0;
      font-family: var(--ry-font-display);
      font-size: 1.02rem;
      font-weight: 700;
      color: var(--ry-forest);
      line-height: 1.5;
    }

    .about__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }

    @media (max-width: 940px) {
      .about__grid {
        grid-template-columns: minmax(0, 1fr);
      }

      .about__media::before {
        inset: 0.8rem -0.8rem -0.8rem 0.8rem;
      }

      .about__media {
        margin-bottom: 0.5rem;
      }
    }

    @media (max-width: 560px) {
      .facts {
        grid-template-columns: 1fr 1fr;
      }

      .about__stat {
        inset-inline-end: 0.4rem;
        top: -0.7rem;
        padding: 0.55rem 0.8rem;
      }

      .about__actions .btn {
        flex: 1;
        justify-content: center;
      }
    }
  `,
})
export class AboutSection {
  readonly company = COMPANY;
  readonly href = href;
  readonly i18n = inject(LocaleService);
}
