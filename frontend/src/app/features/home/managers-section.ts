import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Person } from '../../core/content/site-content';
import { href } from '../../core/content/href';

@Component({
  selector: 'app-managers-section',
  imports: [RouterLink],
  template: `
    <section class="managers section">
      <div class="shell">
        <header class="managers__head">
          <div>
            <h2 class="section-title">معرفی مدیران</h2>
            <p class="section-lede">تیم مدیریت شرکت خمیرمایه رضوی</p>
          </div>
          <a class="link-quiet" [routerLink]="href('/board')">هیئت‌مدیره</a>
        </header>

        <ul class="people">
          @for (person of items(); track person.name) {
            <li class="person">
              <a class="person__photo" [routerLink]="href('/managers')">
                <img [src]="person.image" [alt]="person.name" loading="lazy" />
              </a>
              <h3 class="person__name">{{ person.name }}</h3>
              <p class="person__role">{{ person.role }}</p>
              <a class="person__link" [routerLink]="href('/managers')">مشاهده سوابق</a>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .managers {
      padding-top: 0;
    }

    .managers__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--ry-line);
    }

    .people {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1rem;
      margin-top: 1.75rem;
    }

    .person {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      padding-bottom: 1.1rem;
      transition: border-color 0.25s var(--ry-ease);
    }

    .person:hover {
      border-color: var(--ry-leaf);
    }

    .person__photo {
      display: block;
      width: 100%;
      aspect-ratio: 1 / 1;
      background: var(--ry-cream);
      overflow: hidden;
    }

    .person__photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      transition: transform 0.45s var(--ry-ease);
    }

    .person:hover .person__photo img {
      transform: scale(1.03);
    }

    .person__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      color: var(--ry-forest);
      margin: 0.85rem 0.9rem 0.15rem;
    }

    .person__role {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.7;
      margin: 0 0.9rem;
    }

    .person__link {
      margin-top: auto;
      padding-top: 0.6rem;
      font-size: var(--ry-step--1);
      font-weight: 600;
      color: var(--ry-green);
      border-bottom: 1px solid transparent;
    }

    .person__link:hover {
      border-bottom-color: currentColor;
    }

    @media (max-width: 1000px) {
      .people {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .people {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .managers__head {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.6rem;
      }
    }
  `,
})
export class ManagersSection {
  readonly items = input<Person[]>([]);
  readonly href = href;
}
