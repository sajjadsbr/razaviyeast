import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Person } from '../../core/content/site-content';
import { href } from '../../core/content/href';
import { toPersianDigits } from '../../core/date/jalali';
import { Icon } from '../../shared/icon';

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
              تیم مدیریت
            </span>
            <h2 class="section-title">معرفی مدیران</h2>
            <p class="section-lede">
              تجربه‌ای که از تولید تا بازار، پشت هر بسته خمیرمایه رضوی است.
            </p>
          </div>
          <a class="btn btn--outline" [routerLink]="href('/board')">
            <app-icon name="users" [size]="16" />
            هیئت‌مدیره
          </a>
        </header>

        <ul class="people">
          @for (person of items(); track person.name; let i = $index) {
            <li class="person">
              <a class="person__card" [routerLink]="href('/managers')">
                <span class="person__media">
                  <img
                    [src]="person.image"
                    [alt]="person.name"
                    loading="lazy"
                    width="420"
                    height="520"
                  />
                  <span class="person__shade" aria-hidden="true"></span>
                  <span class="person__num">{{ fa(i + 1) }}</span>
                  <span class="person__go" aria-hidden="true">
                    <app-icon name="arrow-left" [size]="16" />
                  </span>

                  <span class="person__info">
                    <span class="person__role">{{ person.role }}</span>
                    <span class="person__name">{{ person.name }}</span>
                  </span>
                </span>
              </a>
            </li>
          }
        </ul>

        <div class="managers__foot">
          <a class="link-quiet" [routerLink]="href('/managers')">
            همه مدیران و مسئولیت‌ها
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

    .people {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(0.85rem, 1.6vw, 1.35rem);
    }

    .person__card {
      display: block;
      border-radius: var(--ry-radius-lg);
      overflow: hidden;
      position: relative;
      isolation: isolate;
      box-shadow: 0 20px 40px -34px rgba(15, 53, 32, 0.6);
      transition:
        transform 0.35s var(--ry-ease),
        box-shadow 0.35s var(--ry-ease);
    }

    .person__card:hover {
      transform: translateY(-6px);
      box-shadow: var(--ry-shadow-lift);
    }

    .person__media {
      display: block;
      position: relative;
      aspect-ratio: 1 / 1.12;
      background: var(--ry-cream);
      overflow: hidden;
    }

    .person__media img {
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

    .person__card:hover .person__media img {
      filter: saturate(1.02) contrast(1.03);
      transform: scale(1.05);
    }

    .person__shade {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(to top, rgba(8, 32, 18, 0.92) 0%, rgba(8, 32, 18, 0.4) 34%, transparent 62%),
        linear-gradient(to top, rgba(8, 32, 18, 0.15), transparent 40%);
    }

    .person__num {
      position: absolute;
      inset-inline-end: 1rem;
      top: 0.9rem;
      font-family: var(--ry-font-display);
      font-size: 1.05rem;
      font-weight: 700;
      color: rgba(246, 243, 232, 0.85);
      border: 1px solid rgba(246, 243, 232, 0.35);
      border-radius: 999px;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      backdrop-filter: blur(6px);
      background: rgba(9, 38, 22, 0.28);
    }

    .person__go {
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

    .person__card:hover .person__go {
      opacity: 1;
      transform: none;
    }

    .person__info {
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 1rem 1.05rem 1.15rem;
      color: var(--ry-on-green);
    }

    .person__role {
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

    .person__name {
      font-family: var(--ry-font-display);
      font-size: 1.05rem;
      font-weight: 700;
      line-height: 1.5;
      text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);
    }

    .managers__foot {
      display: flex;
      justify-content: center;
      margin-top: 1.9rem;
    }

    @media (max-width: 1040px) {
      .people {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 760px) {
      .people {
        grid-auto-flow: column;
        grid-auto-columns: minmax(230px, 62%);
        grid-template-columns: none;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        padding-bottom: 0.6rem;
        scrollbar-width: none;
      }

      .people::-webkit-scrollbar {
        display: none;
      }

      .person {
        scroll-snap-align: start;
      }

      .person__go {
        opacity: 1;
        transform: none;
      }
    }

    @media (max-width: 460px) {
      .people {
        grid-auto-columns: 76%;
      }
    }
  `,
})
export class ManagersSection {
  readonly items = input<Person[]>([]);
  readonly href = href;

  fa(value: number): string {
    return toPersianDigits(value);
  }
}
