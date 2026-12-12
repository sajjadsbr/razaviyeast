import { Component } from '@angular/core';
import { PeoplePage } from './people.page';
import { BOARD, MANAGERS } from '../../core/content/site-content';
import { Crumb } from '../../shared/page-head';

@Component({
  selector: 'app-managers-page',
  imports: [PeoplePage],
  template: `
    <app-people-page
      title="مدیران"
      lede="تیم مدیریت شرکت خمیرمایه رضوی و مسئولیت هر واحد."
      [people]="managers"
      [crumbs]="crumbs"
    />
  `,
})
export class ManagersPage {
  readonly managers = MANAGERS;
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
      [people]="board"
      [crumbs]="crumbs"
    />
  `,
})
export class BoardPage {
  readonly board = BOARD;
  readonly crumbs: Crumb[] = [
    { label: 'خانه', path: '/fa' },
    { label: 'درباره ما', path: '/fa/about/history' },
    { label: 'هیئت‌مدیره' },
  ];
}
