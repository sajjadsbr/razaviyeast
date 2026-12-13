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

        @if (items().length === 0) {
          <p class="empty-note" role="status">
            <strong>هنوز مدیر ثبت نشده است.</strong>
            <span>در پنل مدیریتembros Team اضافه کنید.</span>
          </p>
        } @else {
          <div class="people">
            @for (person of items(); track person.name) {
              <article class="person-card">
                <a class="person__photo" [routerLink]="'/managers'">
                  <img [src]="person.image" [alt]="person.name" loading="lazy" />
                </a>
                <h3 class="person__name">{{ person.name }}</h3>
                <p class="person__role">{{ person.role }}</p>
              </article>
            }
          </div>
        }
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
      gap: 1rem 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--ry-ink);
    }

    .managers__head > div {
      display: grid;
      gap: 0.4rem;
    }

    .section-lede {
      color: var(--ry-muted);
      font-size: var(--ry-step-0);
      margin-top: 0.25rem;
    }

    .people {
      display: grid;
      gap: 1.5rem;
      margin-top: 1.5rem;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    }

    .person-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: var(--ry-paper);
      border: 1px solid var(--ry-line);
      border-radius: var(--ry-radius);
      overflow: hidden;
      transition:
        transform var(--ry-slow) var(--ry-ease),
        box-shadow var(--ry-fast) var(--ry-ease);
      cursor: default;
    }

    .person-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(14, 47, 29, 0.15);
    }

    .person__photo {
      width: 150px;
      height: 150px;
      border-radius: calc(var(--ry-radius) + 0.5rem);
      overflow: hidden;
      background: var(--ry-mint);
      margin: 0.5rem 0;
    }

    .person__photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .person__name {
      font-family: var(--ry-font-body);
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--ry-forest);
      text-align: center;
      width: 100%;
      margin: 0.25rem 0 0.1rem;
    }

    .person__role {
      font-size: var(--ry-step--1);
      color: var(--ry-muted);
      text-align: center;
      line-height: 1.4;
      width: 100%;
      margin: 0;
    }

    @media (max-width: 720px) {
      .people {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
      }
    }

    @media (max-width: 480px) {
      .people {
        grid-template-columns: 1fr;
        gap: 0.75rem;
      }
    }
  `,
})
export class ManagersSection {
  readonly items = input<Person[]>([]);
  readonly href = href;
}