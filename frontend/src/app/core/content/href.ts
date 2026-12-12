export const ACTIVE_LOCALE = 'fa';

export function href(path: string, locale: string = ACTIVE_LOCALE): string {
  if (path === '/' || path === '') {
    return `/${locale}`;
  }
  return `/${locale}${path.startsWith('/') ? path : '/' + path}`;
}
