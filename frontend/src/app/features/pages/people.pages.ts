import { Component, computed, inject } from '@angular/core';
import { PeoplePage } from './people.page';
import { PublicContentService } from '../../core/content/public-content.service';
import { Crumb } from '../../shared/page-head';

@Component({
  selector: 'app-managers-page',
  imports: [PeoplePage],
  template: `
    <app-people-page
      title="مدیران"
      lede="تیم مدیریت شرکت خمیرمایه رضوی و مسئولیت هر واحد."
      [people]="managers()"
      [crumbs]="crumbs"
    />
  `,
})
export class ManagersPage {
  private readonly content = inject(PublicContentService);
  readonly managers = computed(() => this.content.managerList());
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'درباره ما', path: '/fa/about/history' },
    { label: 'مدیران' },
  ];
}

@Component({
  selector: 'app-board-page',
  imports: [PeoplePage],
  template: `
    <app-people-page
      title="معرفی هیئت‌مدیره"
      lede="اعضای هیئت‌مدیره شرکت خمیرمایه رضوی و سمت هر عضو."
      [people]="board()"
      [crumbs]="crumbs"
    />
  `,
})
export class BoardPage {
  private readonly content = inject(PublicContentService);
  readonly board = computed(() => this.content.boardList());
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'درباره ما', path: '/fa/about/history' },
    { label: 'هیئت‌مدیره' },
  ];
}
