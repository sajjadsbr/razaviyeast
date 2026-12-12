import { Component, input } from '@angular/core';
import { PageHead, Crumb } from '../../shared/page-head';
import { Person } from '../../core/content/site-content';

@Component({
  selector: 'app-people-page',
  imports: [PageHead],
  template: `
    <app-page-head [title]="title()" [lede]="lede()" [crumbs]="crumbs()" />

    <section class="people shell">
      <ul class="grid">
        @for (person of people(); track person.name) {
          <li class="person">
            <div class="person__photo">
              <img [src]="person.image" [alt]="person.name" loading="lazy" />
            </div>
            <h2 class="person__name">{{ person.name }}</h2>
            <p class="person__role">{{ person.role }}</p>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .people {
      padding-block: clamp(1.5rem, 3vw, 2.5rem) 4rem;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(1rem, 2vw, 1.5rem);
    }

    .person {
      display: flex;
      flex-direction: column;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      transition: border-color 0.25s var(--ry-ease);
    }

    .person:hover {
      border-color: var(--ry-leaf);
    }

    .person__photo {
      background: var(--ry-cream);
      aspect-ratio: 1 / 1;
      overflow: hidden;
    }

    .person__photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      filter: saturate(0.95);
    }

    .person__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      color: var(--ry-forest);
      margin: 0.9rem 1rem 0.15rem;
    }

    .person__role {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.7;
      margin: 0 1rem 1.1rem;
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
export class PeoplePage {
  readonly title = input('');
  readonly lede = input('');
  readonly people = input<Person[]>([]);
  readonly crumbs = input<Crumb[]>([]);
}
