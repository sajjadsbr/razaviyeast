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
          <a class="link-quiet" [routerLink]="href('/about/board')">هیئت‌مدیره</a>
        </header>

        <ul class="people">
          @for (person of items(); track person.name) {
            <li class="person">
              <span class="person__mark" aria-hidden="true">{{ initials(person.name) }}</span>
              <h3 class="person__name">{{ person.name }}</h3>
              <p class="person__role">{{ person.role }}</p>
              <a class="person__link" [routerLink]="href('/about/managers')"
                >مشاهده سوابق</a
              >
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
      gap: 0.3rem;
      padding: 1.6rem 1rem 1.3rem;
      min-height: 218px;
      justify-content: flex-start;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      transition: border-color 0.25s var(--ry-ease);
    }

    .person:hover {
      border-color: var(--ry-leaf);
    }

    .person__mark {
      display: grid;
      place-items: center;
      width: 62px;
      height: 62px;
      border-radius: 50%;
      background: var(--ry-mint);
      color: var(--ry-forest);
      font-family: var(--ry-font-display);
      font-size: 1.5rem;
      line-height: 1;
      margin-bottom: 0.65rem;
    }

    .person__name {
      font-family: var(--ry-font-body);
      font-size: var(--ry-step-0);
      font-weight: 600;
      color: var(--ry-forest);
    }

    .person__role {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      line-height: 1.7;
    }

    .person__link {
      margin-top: 0.6rem;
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

  initials(name: string): string {
    const parts = name.split(' ').filter((part) => part.length > 1);
    return parts
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join(' ');
  }
}
