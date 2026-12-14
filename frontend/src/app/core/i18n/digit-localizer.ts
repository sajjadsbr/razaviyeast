import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject } from '@angular/core';
import { LocaleCode, LocaleService } from './locale.service';
import { localizeDigits } from './digits';

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'SVG']);

@Injectable({ providedIn: 'root' })
export class DigitLocalizer {
  private readonly i18n = inject(LocaleService);
  private readonly document = inject(DOCUMENT);
  private readonly observer: MutationObserver | null;

  constructor() {
    const view = this.document.defaultView;

    effect(() => {
      const locale = this.i18n.locale();
      this.convert(this.document.body, locale);
    });

    if (!view || typeof view.MutationObserver !== 'function') {
      this.observer = null;
      return;
    }

    this.observer = new view.MutationObserver((records) => {
      const locale = this.i18n.locale();
      for (const record of records) {
        if (record.type === 'characterData') {
          this.convertNode(record.target, locale);
        } else {
          record.addedNodes.forEach((node) => this.convertNode(node, locale));
        }
      }
    });
    this.observer.observe(this.document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  private convert(root: Node | null, locale: LocaleCode): void {
    if (!root) {
      return;
    }
    this.convertNode(root, locale);
  }

  private convertNode(node: Node, locale: LocaleCode): void {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue;
      if (!text) {
        return;
      }
      const next = localizeDigits(text, locale);
      if (next !== text) {
        node.nodeValue = next;
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }

    const element = node as HTMLElement;
    const tag = element.tagName.toUpperCase();
    if (SKIP_TAGS.has(tag) || element.hasAttribute('data-raw-digits')) {
      return;
    }

    for (const child of Array.from(element.childNodes)) {
      this.convertNode(child, locale);
    }
  }
}