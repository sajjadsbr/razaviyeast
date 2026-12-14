import { Component, input } from '@angular/core';

export type IconName =
  | 'home'
  | 'info'
  | 'package'
  | 'tag'
  | 'map-pin'
  | 'globe'
  | 'award'
  | 'news'
  | 'chart'
  | 'mail'
  | 'grid'
  | 'file'
  | 'image'
  | 'pen'
  | 'help'
  | 'message'
  | 'users'
  | 'star'
  | 'search'
  | 'close'
  | 'menu'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-up'
  | 'arrow-left'
  | 'arrow-right'
  | 'phone'
  | 'fax'
  | 'clock'
  | 'location'
  | 'instagram'
  | 'telegram'
  | 'linkedin'
  | 'aparat'
  | 'whatsapp'
  | 'shield'
  | 'check'
  | 'download'
  | 'sparkle'
  | 'external'
  | 'refresh'
  | 'lock'
  | 'user'
  | 'leaf'
  | 'factory'
  | 'truck';

/** One inline SVG sprite, drawn with the current text colour. */
@Component({
  selector: 'app-icon',
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @switch (name()) {
        @case ('home') {
          <path d="M3 10.6 12 3l9 7.6" /><path d="M5.5 9.4V21h13V9.4" /><path d="M10 21v-5.4h4V21" />
        }
        @case ('info') {
          <circle cx="12" cy="12" r="9" /><path d="M12 10.6V17" /><path d="M12 7.4h.01" />
        }
        @case ('package') {
          <path d="M21 8.4 12 3 3 8.4v7.2L12 21l9-5.4z" /><path d="M3.4 8.5 12 13.7l8.6-5.2" /><path d="M12 13.7V21" />
        }
        @case ('tag') {
          <path d="M3 12.4V4h8.4L21 13.6 13.6 21z" /><circle cx="7.4" cy="8.1" r="1.4" />
        }
        @case ('map-pin') {
          <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" /><circle cx="12" cy="10" r="2.7" />
        }
        @case ('globe') {
          <circle cx="12" cy="12" r="9" /><path d="M3.5 9.5h17M3.5 14.5h17" /><path d="M12 3c2.4 2.6 3.6 5.6 3.6 9s-1.2 6.4-3.6 9c-2.4-2.6-3.6-5.6-3.6-9S9.6 5.6 12 3Z" />
        }
        @case ('award') {
          <circle cx="12" cy="9" r="5.4" /><path d="m8.6 13.6-1.4 7L12 18l4.8 2.6-1.4-7" />
        }
        @case ('news') {
          <path d="M5 4h12.5A2.5 2.5 0 0 1 20 6.5V20H7a2 2 0 0 1-2-2z" /><path d="M9 8h7M9 12h7M9 16h4" /><path d="M3 8h2v10a2 2 0 0 1-2 2z" />
        }
        @case ('chart') {
          <path d="M4 20V4" /><path d="M4 20h16" /><path d="m7 15 4-4.5 3.5 3L20 7.5" />
        }
        @case ('mail') {
          <rect x="3" y="5.5" width="18" height="13" rx="2.2" /><path d="m3.6 7 8.4 6 8.4-6" />
        }
        @case ('grid') {
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
        }
        @case ('file') {
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h4" />
        }
        @case ('image') {
          <rect x="3" y="4.5" width="18" height="15" rx="2.4" /><circle cx="8.5" cy="10" r="1.7" /><path d="m4 17 5-4.4 3.6 3.1L16 12l4 4.6" />
        }
        @case ('pen') {
          <path d="M16.8 3.6a2.2 2.2 0 0 1 3.1 3.1L7.4 19.2 3 20.5l1.3-4.4z" /><path d="m14.6 5.8 3.6 3.6" />
        }
        @case ('help') {
          <circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.5-1.2 1-1.2 1.9" /><path d="M12 17h.01" />
        }
        @case ('message') {
          <path d="M20.5 12.2c0 4-3.8 7.2-8.5 7.2-1 0-2-.1-2.9-.4L4 20.5l1.6-3.8A6.9 6.9 0 0 1 3.5 12.2C3.5 8.2 7.3 5 12 5s8.5 3.2 8.5 7.2Z" />
        }
        @case ('users') {
          <circle cx="9.5" cy="8.5" r="3.4" /><path d="M3.5 20c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5" /><path d="M16 5.4a3.2 3.2 0 0 1 0 6.2" /><path d="M17.4 14.8c2 .6 3.4 2.3 3.4 4.4" />
        }
        @case ('star') {
          <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
        }
        @case ('search') {
          <circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.4 4.4" />
        }
        @case ('close') {
          <path d="M6 6l12 12M18 6 6 18" />
        }
        @case ('menu') {
          <path d="M4 7h16M4 12h16M4 17h16" />
        }
        @case ('chevron-down') {
          <path d="m6 9.5 6 5.5 6-5.5" />
        }
        @case ('chevron-left') {
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        }
        @case ('chevron-right') {
          <path d="M9.5 5.5 16 12l-6.5 6.5" />
        }
        @case ('arrow-up') {
          <path d="M12 20V4" /><path d="m5.5 10.5 6.5-6.5 6.5 6.5" />
        }
        @case ('arrow-left') {
          <path d="M20 12H4" /><path d="m10.5 5.5-6.5 6.5 6.5 6.5" />
        }
        @case ('arrow-right') {
          <path d="M4 12h16" /><path d="m13.5 5.5 6.5 6.5-6.5 6.5" />
        }
        @case ('phone') {
          <path d="M6.4 3.5h3l1.6 4-2 1.4a11.4 11.4 0 0 0 6.1 6.1l1.4-2 4 1.6v3a2 2 0 0 1-2.2 2A17.4 17.4 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2Z" />
        }
        @case ('fax') {
          <path d="M7 8V3.5h10V8" /><rect x="4" y="8" width="16" height="8.5" rx="2" /><path d="M7 16.5V21h10v-4.5" /><path d="M16.5 11h1.5" />
        }
        @case ('clock') {
          <circle cx="12" cy="12" r="9" /><path d="M12 7.5V12l3.2 2" />
        }
        @case ('location') {
          <path d="M4 21V7l8-3.5V21" /><path d="M12 9.5 20 12v9" /><path d="M7 12h1.5M15.5 15h1.5" />
        }
        @case ('instagram') {
          <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" />
        }
        @case ('telegram') {
          <path d="M21 4.5 2.8 11.3l5.4 1.8 2 5.9 2.9-3.7 4.4 3.2z" /><path d="m8.2 13.1 9-6.4-6.3 7.8" />
        }
        @case ('linkedin') {
          <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="3" /><path d="M8 10v7M8 7.2v.1" /><path d="M12 17v-4a2.2 2.2 0 0 1 4.4 0v4" /><path d="M12 10v7" />
        }
        @case ('aparat') {
          <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.4" /><path d="M12 3v5.6M12 15.4V21M3 12h5.6M15.4 12H21" />
        }
        @case ('whatsapp') {
          <path d="M20.5 11.7a8.4 8.4 0 0 1-12.6 7.4L3.5 20.5l1.5-4.6a8.4 8.4 0 1 1 15.5-4.2Z" /><path d="M8.7 8.2c.5-.1.9.2 1.1.6l.7 1.4c.1.3 0 .6-.2.8l-.5.5c.5 1 1.4 1.8 2.4 2.3l.5-.6c.2-.2.5-.3.8-.2l1.5.7c.4.2.6.6.5 1-.2.9-1 1.6-2 1.5-2.9-.3-5.2-2.6-5.5-5.5-.1-.9.5-1.7 1.4-1.9Z" />
        }
        @case ('shield') {
          <path d="M12 3 5 6v5.4c0 4.2 2.9 7.6 7 9.6 4.1-2 7-5.4 7-9.6V6z" /><path d="m9 12 2.2 2.2L15.5 10" />
        }
        @case ('check') {
          <path d="m4.5 12.5 5 5 10-11" />
        }
        @case ('download') {
          <path d="M12 4v10" /><path d="m7.5 10.5 4.5 4.5 4.5-4.5" /><path d="M4.5 19.5h15" />
        }
        @case ('sparkle') {
          <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M18.5 16.5 19 18l1.5.5L19 19l-.5 1.5L18 19l-1.5-.5L18 18z" />
        }
        @case ('external') {
          <path d="M14 4h6v6" /><path d="M20 4 10.5 13.5" /><path d="M18 14.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5" />
        }
        @case ('refresh') {
          <path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20 3.5V9h-5.5" />
        }
        @case ('lock') {
          <rect x="4.5" y="10" width="15" height="10.5" rx="2.4" /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" /><path d="M12 14.5v2" />
        }
        @case ('user') {
          <circle cx="12" cy="8" r="3.8" /><path d="M4.5 20.5c0-3.7 3.3-6.4 7.5-6.4s7.5 2.7 7.5 6.4" />
        }
        @case ('leaf') {
          <path d="M4 20c0-8 4.5-14 16-15-1 10-6 14-11.5 14A4.5 4.5 0 0 1 4 20Z" /><path d="M9 15c2-2.5 4.5-4.2 8-5.4" />
        }
        @case ('factory') {
          <path d="M3 20V9l6 3.5V9l6 3.5V6h6v14z" /><path d="M7 17h1.5M12 17h1.5M17 17h1.5" />
        }
        @case ('truck') {
          <path d="M3 6.5h10v10H3z" /><path d="M13 10h4l3 3v3.5h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
      flex: none;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
}
