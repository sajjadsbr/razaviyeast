import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Person } from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { LocaleService } from '../../core/i18n/locale.service';
import { Icon } from '../../shared/icon';

/**
 * Managers slider: a snap-scrolling track with arrows and dots. The active
 * card is derived from the scroll offset, so touch, drag and buttons agree.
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

        <div class="slider">
          <ul
            #track
            class="track"
            (scroll)="onScroll()"
            tabindex="0"
            [attr.aria-label]="i18n.t('managers.title')"
          >
            @for (person of items(); track person.name; let i = $index) {
              <li class="slide">
                <a class="card" [routerLink]="href('/managers')">
                  <span class="card__media">
                    <img [src]="person.image" [alt]="person.name" loading="lazy" width="420" height="520" />
                    <span class="card__shade" aria-hidden="true"></span>
                    <span class="card__go" aria-hidden="true">
                      <app-icon name="arrow-left" [size]="16" />
                    </span>
                    <span class="card__info">
                      <span class="card__role">{{ person.role }}</span>
                      <span class="card__name">{{ person.name }}</span>
                    </span>
                  </span>
                </a>
              </li>
            }
          </ul>

          <div class="progress" aria-hidden="true">
            <span class="progress__bar" [style.width.%]="progress()"></span>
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

    .slider {
      position: relative;
    }

    .track {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 25%);
      gap: clamp(0.85rem, 1.6vw, 1.35rem);
      list-style: none;
      padding: 0.35rem 0 0.9rem;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      scrollbar-width: none;
      overscroll-behavior-inline: contain;
    }

    .track::-webkit-scrollbar {
      display: none;
    }

    .slide {
      scroll-snap-align: start;
    }

    .card {
      display: block;
      position: relative;
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      box-shadow: 0 20px 40px -34px rgba(15, 53, 32, 0.6);
      transition:
        transform 0.35s var(--ry-ease),
        box-shadow 0.35s var(--ry-ease);
    }

    .card:hover {
      transform: translateY(-6px);
      box-shadow: var(--ry-shadow-lift);
    }

    .card__media {
      display: block;
      position: relative;
      aspect-ratio: 1 / 1.12;
      background: var(--ry-cream);
      overflow: hidden;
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

    .card__go {
      position: absolute;
      inset-inline-start: 1rem;
      top: 0.9rem;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ry-gold);
      color: #2a1e06;
      opacity: 0;
      transform: translateY(-6px);
      transition:
        opacity 0.25s var(--ry-ease),
        transform 0.25s var(--ry-ease);
    }

    .card:hover .card__go {
      opacity: 1;
      transform: none;
    }

    .card__info {
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 1rem 1.05rem 1.15rem;
      color: var(--ry-on-green);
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
      backdrop-filter: blur(4px);
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .card__name {
      font-family: var(--ry-font-display);
      font-size: 1.05rem;
      font-weight: 700;
      line-height: 1.5;
      text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);
    }

    .progress {
      height: 3px;
      border-radius: 999px;
      background: var(--ry-cream-deep);
      overflow: hidden;
      direction: ltr;
    }

    .progress__bar {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, var(--ry-green), var(--ry-leaf));
      transition: width 0.2s var(--ry-ease);
    }

    .dots {
      display: flex;
      justify-content: center;
      gap: 0.4rem;
      margin-top: 0.9rem;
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

    @media (max-width: 1040px) {
      .track {
        grid-auto-columns: minmax(0, 33.33%);
      }
    }

    @media (max-width: 760px) {
      .track {
        grid-auto-columns: minmax(220px, 66%);
      }

      .card__go {
        opacity: 1;
        transform: none;
      }

      .managers__nav {
        display: none;
      }
    }

    @media (max-width: 460px) {
      .track {
        grid-auto-columns: 78%;
      }
    }
  `,
})
export class ManagersSection {
  readonly items = input<Person[]>([]);
  readonly href = href;
  readonly i18n = inject(LocaleService);

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  readonly active = signal(0);
  readonly progress = signal(0);

  move(direction: number): void {
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }
    const card = element.querySelector<HTMLElement>('.slide');
    const step = (card?.offsetWidth ?? element.clientWidth / 2) + 16;
    // RTL: scrollLeft runs from 0 to -max, so next is a negative delta.
    element.scrollBy({ left: -direction * step, behavior: 'smooth' });
  }

  goTo(index: number): void {
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }
    const card = element.querySelectorAll<HTMLElement>('.slide')[index];
    card?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  }

  onScroll(): void {
    const element = this.track()?.nativeElement;
    if (!element) {
      return;
    }
    const max = element.scrollWidth - element.clientWidth;
    const position = Math.abs(element.scrollLeft);
    this.progress.set(max > 0 ? Math.min(100, Math.round((position / max) * 100)) : 0);

    const card = element.querySelector<HTMLElement>('.slide');
    const step = (card?.offsetWidth ?? 1) + 16;
    this.active.set(Math.min(this.items().length - 1, Math.round(position / step)));
  }
}
