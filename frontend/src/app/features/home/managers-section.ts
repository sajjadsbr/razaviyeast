import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Person } from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { LocaleService } from '../../core/i18n/locale.service';
import { Icon } from '../../shared/icon';

interface Slide {
  person: Person;
  index: number;
  pos: number;
}

/**
 * Managers coverflow: exactly five portraits are visible at once. The middle
 * card is the active manager and is larger than the two cards on each side.
 * Arrows, dots and clicking a side card move the focus.
 */
@Component({
  selector: 'app-managers-section',
  imports: [RouterLink, Icon],
  template: `
    <section class="managers" id="managers">
      <div class="shell">
        <header class="managers__head">
          <div>
            <span class="managers__eyebrow">
              <app-icon name="users" [size]="15" />
              {{ i18n.t('managers.eyebrow') }}
            </span>
            <h2 class="section-title">{{ i18n.t('managers.title') }}</h2>
            <p class="section-lede">{{ i18n.t('managers.lede') }}</p>
          </div>

          <div class="managers__nav">
            <button type="button" class="navbtn" (click)="move(-1)" [attr.aria-label]="i18n.t('hero.prev')">
              <app-icon name="chevron-right" [size]="18" />
            </button>
            <button type="button" class="navbtn" (click)="move(1)" [attr.aria-label]="i18n.t('hero.next')">
              <app-icon name="chevron-left" [size]="18" />
            </button>
          </div>
        </header>

        <div class="stage" [attr.aria-label]="i18n.t('managers.title')">
          @for (slide of slides(); track slide.index) {
            <article
              class="card"
              [class.card--center]="slide.pos === 0"
              [class.card--side]="slide.pos !== 0"
              [class.card--outer]="slide.pos === -2 || slide.pos === 2"
            >
              <a class="card__media" [routerLink]="href('/managers')">
                <img [src]="slide.person.image" [alt]="slide.person.name" loading="lazy" width="420" height="520" />
                <span class="card__shade" aria-hidden="true"></span>
                <span class="card__info">
                  <span class="card__role">{{ slide.person.role }}</span>
                  <span class="card__name">{{ slide.person.name }}</span>
                </span>
              </a>
              @if (slide.pos !== 0) {
                <button
                  type="button"
                  class="card__pick"
                  (click)="goTo(slide.index)"
                  [attr.aria-label]="slide.person.name"
                ></button>
              }
            </article>
          }
        </div>

        <div class="dots" role="tablist" [attr.aria-label]="i18n.t('managers.title')">
          @for (person of items(); track person.name; let i = $index) {
            <button
              type="button"
              role="tab"
              class="dots__dot"
              [class.dots__dot--active]="i === active()"
              [attr.aria-selected]="i === active()"
              [attr.aria-label]="person.name"
              (click)="goTo(i)"
            ></button>
          }
        </div>

        <div class="managers__foot">
          <a class="link-quiet" [routerLink]="href('/managers')">
            {{ i18n.t('managers.all') }}
            <app-icon name="arrow-left" [size]="15" />
          </a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .managers {
      padding-block: clamp(2.75rem, 5.5vw, 4.75rem);
      background: var(--ry-paper);
      overflow: hidden;
    }

    .managers__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
      margin-bottom: 1.9rem;
    }

    .managers__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
      background: var(--ry-mint);
      border-radius: 999px;
      padding: 0.22rem 0.7rem;
    }

    .managers__head .section-title {
      margin-top: 0.6rem;
    }

    .managers__nav {
      display: flex;
      gap: 0.5rem;
    }

    .navbtn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid var(--ry-line-strong);
      background: #fffdf7;
      color: var(--ry-forest);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: 0 10px 22px -18px rgba(15, 53, 32, 0.6);
      transition:
        background 0.2s var(--ry-ease),
        color 0.2s var(--ry-ease),
        transform 0.2s var(--ry-ease);
    }

    .navbtn:hover {
      background: var(--ry-green);
      border-color: var(--ry-green);
      color: var(--ry-on-green);
      transform: translateY(-2px);
    }

    .stage {
      display: grid;
      grid-template-columns: 1fr 1fr 1.45fr 1fr 1fr;
      gap: clamp(0.55rem, 1.1vw, 1rem);
      align-items: center;
      min-height: 300px;
    }

    .card {
      position: relative;
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      box-shadow: 0 20px 40px -34px rgba(15, 53, 32, 0.6);
      transition:
        transform 0.35s var(--ry-ease),
        box-shadow 0.35s var(--ry-ease),
        opacity 0.35s var(--ry-ease);
    }

    .card--side {
      opacity: 0.9;
    }

    .card--outer {
      opacity: 0.78;
    }

    .card:hover {
      opacity: 1;
      transform: translateY(-5px);
      box-shadow: var(--ry-shadow-lift);
    }

    .card--center {
      box-shadow: var(--ry-shadow-lift);
      z-index: 2;
    }

    .card__media {
      display: block;
      position: relative;
      aspect-ratio: 1 / 1.12;
      background: var(--ry-cream);
      overflow: hidden;
    }

    .card--center .card__media {
      aspect-ratio: 1 / 1.32;
    }

    .card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 22%;
      filter: saturate(0.82) contrast(1.02);
      transform: scale(1.01);
      transition:
        filter 0.45s var(--ry-ease),
        transform 0.6s var(--ry-ease);
    }

    .card:hover .card__media img {
      filter: saturate(1.02) contrast(1.03);
      transform: scale(1.05);
    }

    .card__shade {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(to top, rgba(8, 32, 18, 0.92) 0%, rgba(8, 32, 18, 0.4) 34%, transparent 62%),
        linear-gradient(to top, rgba(8, 32, 18, 0.15), transparent 40%);
    }

    .card__pick {
      position: absolute;
      inset: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      z-index: 3;
    }

    .card__info {
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 0.9rem 0.9rem 1rem;
      color: var(--ry-on-green);
      z-index: 2;
      pointer-events: none;
    }

    .card--center .card__info {
      padding: 1.1rem 1.15rem 1.3rem;
    }

    .card__role {
      align-self: flex-start;
      font-size: 0.68rem;
      font-weight: 600;
      color: var(--ry-gold-soft);
      background: rgba(9, 38, 22, 0.55);
      border: 1px solid rgba(246, 243, 232, 0.22);
      border-radius: 999px;
      padding: 0.12rem 0.55rem;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .card__name {
      font-family: var(--ry-font-display);
      font-size: 0.92rem;
      font-weight: 700;
      line-height: 1.5;
      text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);
    }

    .card--center .card__name {
      font-size: 1.18rem;
    }

    .dots {
      display: flex;
      justify-content: center;
      gap: 0.4rem;
      margin-top: 1.25rem;
    }

    .dots__dot {
      width: 26px;
      height: 4px;
      border: 0;
      padding: 0;
      border-radius: 999px;
      background: var(--ry-line-strong);
      cursor: pointer;
      transition:
        background 0.2s var(--ry-ease),
        width 0.2s var(--ry-ease);
    }

    .dots__dot--active {
      width: 38px;
      background: var(--ry-green);
    }

    .managers__foot {
      display: flex;
      justify-content: center;
      margin-top: 1.2rem;
    }

    @media (max-width: 900px) {
      .stage {
        grid-template-columns: 1fr 1.4fr 1fr;
        min-height: 240px;
      }

      .card--outer {
        display: none;
      }
    }

    @media (max-width: 620px) {
      .stage {
        grid-template-columns: 1fr;
      }

      .card--side {
        display: none;
      }

      .card--center .card__media {
        aspect-ratio: 1 / 1.12;
      }

      .managers__nav {
        display: none;
      }
    }
  `,
})
export class ManagersSection {
  readonly items = input<Person[]>([]);
  readonly href = href;
  readonly i18n = inject(LocaleService);

  readonly active = signal(2);

  readonly slides = computed<Slide[]>(() => {
    const list = this.items();
    const total = list.length;
    if (total === 0) {
      return [];
    }
    if (total <= 5) {
      const center = Math.floor((total - 1) / 2);
      return list.map((person, index) => ({ person, index, pos: index - center }));
    }
    const current = Math.min(this.active(), total - 1);
    const out: Slide[] = [];
    for (let pos = -2; pos <= 2; pos++) {
      const index = ((current + pos) % total + total) % total;
      out.push({ person: list[index], index, pos });
    }
    return out;
  });

  move(direction: number): void {
    const total = this.items().length;
    if (total === 0) {
      return;
    }
    this.active.update((current) => ((current + direction) % total + total) % total);
  }

  goTo(index: number): void {
    const total = this.items().length;
    if (total === 0) {
      return;
    }
    this.active.set(((index % total) + total) % total);
  }
}
