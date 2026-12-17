import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface CaptchaChallenge {
  id: string;
  /** SVG data URI with five characters. */
  image: string;
}

export interface LoginResult {
  token: string;
  expiresAt: string;
  displayName: string;
  roles: string[];
  permissions: string[];
  twoFactorRequired: boolean;
}

export interface ProductTranslation {
  languageCode: string;
  name: string;
  summary: string;
  description?: string | null;
}

export interface ProductAdmin {
  id: number;
  slug: string;
  brand?: string | null;
  category: number;
  package?: string | null;
  shelfLife?: string | null;
  storage?: string | null;
  dosage?: string | null;
  code?: string | null;
  imagePath?: string | null;
  isPublished: boolean;
  sortOrder: number;
  translations: ProductTranslation[];
}

export interface NewsTranslation {
  languageCode: string;
  title: string;
  summary: string;
  body?: string | null;
}

export interface NewsAdmin {
  id: number;
  slug: string;
  publishedAt: string;
  isHighlighted: boolean;
  isPublished: boolean;
  imagePath?: string | null;
  translations: NewsTranslation[];
}

export interface FormSubmission {
  id: number;
  kind: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  subject?: string | null;
  message: string;
  status: string;
  createdAt: string;
  handledAt?: string | null;
}

export interface UserRow {
  id: number;
  userName: string;
  displayName: string;
  isActive: boolean;
  isTwoFactorEnabled: boolean;
  roles: string[];
}

export interface RoleRow {
  id: number;
  name: string;
  permissions: string[];
  userCount: number;
}

export interface AuditEntry {
  id: number;
  actor: string;
  action: string;
  entityName: string;
  entityId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

export interface CountBy {
  key: string;
  count: number;
}

export interface AuditPage {
  items: AuditEntry[];
  total: number;
  stats: {
    total: number;
    todayLogins: number;
    byAction: CountBy[];
    byActor: CountBy[];
  };
}

export interface LogEntry {
  id: number;
  timestamp: string;
  level: string;
  category: string;
  message: string;
  exception?: string | null;
  path?: string | null;
  method?: string | null;
  statusCode?: number | null;
  userName?: string | null;
  ipAddress?: string | null;
  traceId?: string | null;
}

export interface LogPage {
  items: LogEntry[];
  total: number;
  byLevel: CountBy[];
  byCategory: CountBy[];
}

export interface PageFilter {
  from?: string;
  to?: string;
  skip?: number;
  take?: number;
}

export interface ContentTranslation {
  languageCode: string;
  title: string;
  subtitle?: string | null;
  body?: string | null;
}

export interface AwardAdmin {
  id: number;
  year: number;
  imagePath?: string | null;
  sortOrder: number;
  isPublished: boolean;
  translations: ContentTranslation[];
}

export interface PersonAdmin {
  id: number;
  group: string;
  imagePath?: string | null;
  sortOrder: number;
  isPublished: boolean;
  translations: ContentTranslation[];
}

export interface StockItemAdmin {
  id: number;
  title: string;
  filePath?: string | null;
  publishedAt?: string | null;
  sortOrder: number;
}

export interface StockGroupAdmin {
  id: number;
  slug: string;
  sortOrder: number;
  isPublished: boolean;
  translations: ContentTranslation[];
  items: StockItemAdmin[];
}

export interface PageAdmin {
  id: number;
  slug: string;
  sortOrder: number;
  isPublished: boolean;
  translations: ContentTranslation[];
}

export interface FooterAdmin {
  introFa: string;
  introEn?: string | null;
  introAr?: string | null;
  introRu?: string | null;
  factoryAddress: string;
  officeAddress: string;
  factoryPhone: string;
  officePhone: string;
  fax?: string | null;
  email: string;
  postalCode?: string | null;
  workingHours?: string | null;
  mapUrl?: string | null;
  copyright?: string | null;
  codalUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  linkedinUrl?: string | null;
  aparatUrl?: string | null;
  whatsappUrl?: string | null;
}

export interface AgencyAdmin {
  id: number;
  name: string;
  province: string;
  city: string;
  phone?: string | null;
  address?: string | null;
  website?: string | null;
  imagePath?: string | null;
  isForeign: boolean;
  sortOrder: number;
  isPublished: boolean;
}

export interface BlogTranslation {
  languageCode: string;
  title: string;
  summary: string;
  body?: string | null;
}

export interface BlogAdmin {
  id: number;
  slug: string;
  category?: string | null;
  imagePath?: string | null;
  publishedAt: string;
  isPublished: boolean;
  sortOrder: number;
  viewCount: number;
  translations: BlogTranslation[];
}

export interface PublicBlog {
  id: number;
  slug: string;
  category?: string | null;
  imagePath?: string | null;
  publishedAt: string;
  title: string;
  summary: string;
  body?: string | null;
  viewCount: number;
}

export interface TenderAdmin {
  id: number;
  code: string;
  title: string;
  description?: string | null;
  type: 'tender' | 'auction' | string;
  status: 'open' | 'closed' | 'awarded' | string;
  publishedAt: string;
  deadline?: string | null;
  attachmentPath?: string | null;
  isPublished: boolean;
  sortOrder: number;
}

export type PublicAgency = Omit<AgencyAdmin, 'sortOrder' | 'isPublished'>;

export interface MenuItemAdmin {
  id: number;
  location: 'Header' | 'Footer';
  parentId?: number | null;
  label: string;
  path: string;
  icon?: string | null;
  description?: string | null;
  sortOrder: number;
  isPublished: boolean;
  isExternal: boolean;
  highlight: boolean;
}

export type PublicMenuItem = Omit<
  MenuItemAdmin,
  'location' | 'isPublished' | 'isExternal' | 'highlight'
> & { isExternal: boolean; highlight: boolean };

export interface SiteSettings {
  /** When false, the public header hides the admin login lock. */
  showAdminLogin: boolean;
  registrationEnabled: boolean;
  passwordResetEnabled: boolean;
  sessionMinutes: number;
  defaultLocale: string;
  fontFamily: string;
  baseFontSize: number;
  theme: string;
  showUtilityBar: boolean;
  showProducts: boolean;
  showAwards: boolean;
  showManagers: boolean;
  showNews: boolean;
  showNewsletter: boolean;
  passwordMinLength: number;
  passwordRequireUpper: boolean;
  passwordRequireLower: boolean;
  passwordRequireDigit: boolean;
  passwordRequireSymbol: boolean;
}

export interface PublicFooter {
  intro: string;
  factoryAddress: string;
  officeAddress: string;
  factoryPhone: string;
  officePhone: string;
  fax?: string | null;
  email: string;
  postalCode?: string | null;
  workingHours?: string | null;
  mapUrl?: string | null;
  copyright?: string | null;
  codalUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  linkedinUrl?: string | null;
  aparatUrl?: string | null;
  whatsappUrl?: string | null;
}

export interface PublicStockRow {
  id: number;
  slug: string;
  title: string;
  items: { id: number; title: string; filePath?: string | null }[];
}

export interface PublicPageRow {
  slug: string;
  title: string;
  lede: string;
  body?: string | null;
}

export interface PublicAward { id: number; title: string; year: number; imagePath?: string | null; }
export interface PublicPerson { id: number; name: string; role: string; bio?: string | null; imagePath?: string | null; }

/** Thin typed wrapper over the .NET API. The panel is same-origin in production. */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  captcha() {
    return this.http.get<CaptchaChallenge>(`${this.base}/auth/captcha`);
  }

  login(body: {
    userName: string;
    password: string;
    totpCode?: string | null;
    captchaId: string;
    captchaAnswer: string;
  }) {
    return this.http.post<LoginResult>(`${this.base}/auth/login`, body);
  }

  me() {
    return this.http.get<{ id: string; name: string; displayName: string; roles: string[]; permissions: string[] }>(
      `${this.base}/admin/me`,
    );
  }

  twoFactorSetup(password: string, totpCode?: string | null) {
    return this.http.post<{ secret: string; otpAuthUri: string }>(`${this.base}/admin/me/2fa/setup`, {
      password,
      totpCode: totpCode || null,
    });
  }

  twoFactorEnable(code: string) {
    return this.http.post<void>(`${this.base}/admin/me/2fa/enable`, { code });
  }

  twoFactorDisable(password: string, totpCode?: string | null) {
    return this.http.post<void>(`${this.base}/admin/me/2fa/disable`, {
      password,
      totpCode: totpCode || null,
    });
  }

  products() {
    return this.http.get<ProductAdmin[]>(`${this.base}/admin/products`);
  }

  product(id: number) {
    return this.http.get<ProductAdmin>(`${this.base}/admin/products/${id}`);
  }

  createProduct(input: Omit<ProductAdmin, 'id'>) {
    return this.http.post<{ id: number }>(`${this.base}/admin/products`, input);
  }

  updateProduct(id: number, input: Omit<ProductAdmin, 'id'>) {
    return this.http.put<void>(`${this.base}/admin/products/${id}`, input);
  }

  deleteProduct(id: number) {
    return this.http.delete<void>(`${this.base}/admin/products/${id}`);
  }

  news() {
    return this.http.get<NewsAdmin[]>(`${this.base}/admin/news`);
  }

  createNews(input: Omit<NewsAdmin, 'id'>) {
    return this.http.post<{ id: number }>(`${this.base}/admin/news`, input);
  }

  updateNews(id: number, input: Omit<NewsAdmin, 'id'>) {
    return this.http.put<void>(`${this.base}/admin/news/${id}`, input);
  }

  deleteNews(id: number) {
    return this.http.delete<void>(`${this.base}/admin/news/${id}`);
  }

  forms(kind = '', status = '') {
    let params = new HttpParams();
    if (kind) {
      params = params.set('kind', kind);
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<FormSubmission[]>(`${this.base}/admin/forms`, { params });
  }

  setFormStatus(id: number, status: string) {
    return this.http.patch<void>(`${this.base}/admin/forms/${id}`, { status });
  }

  users() {
    return this.http.get<UserRow[]>(`${this.base}/admin/users`);
  }

  createUser(body: { userName: string; displayName: string; password: string; roles: string[] }) {
    return this.http.post<{ id: number }>(`${this.base}/admin/users`, body);
  }

  updateUser(
    id: number,
    body: { displayName: string; isActive: boolean; roles: string[]; newPassword?: string | null },
  ) {
    return this.http.put<void>(`${this.base}/admin/users/${id}`, body);
  }

  deleteUser(id: number) {
    return this.http.delete<void>(`${this.base}/admin/users/${id}`);
  }

  roles() {
    return this.http.get<RoleRow[]>(`${this.base}/admin/roles`);
  }

  saveRole(id: number | null, body: { name: string; permissions: string[] }): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/roles/${id}`, body)
      : this.http.post<{ id: number }>(`${this.base}/admin/roles`, body);
  }

  deleteRole(id: number) {
    return this.http.delete<void>(`${this.base}/admin/roles/${id}`);
  }

  clearLogs(level = '') {
    const params = level ? new HttpParams().set('level', level) : undefined;
    return this.http.delete<{ removed: number }>(`${this.base}/admin/logs`, { params });
  }

  uploadMedia(file: File) {
    const body = new FormData();
    body.append('file', file, file.name);
    return this.http.post<{ url: string; key: string; storage: string }>(`${this.base}/admin/media`, body);
  }

  blogPosts() {
    return this.http.get<BlogAdmin[]>(`${this.base}/admin/blog`);
  }

  saveBlogPost(id: number | null, input: Omit<BlogAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/blog/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/blog`, input);
  }

  deleteBlogPost(id: number) {
    return this.http.delete<void>(`${this.base}/admin/blog/${id}`);
  }

  publicBlog(locale: string, category = '', search = '') {
    return this.http.get<PublicBlog[]>(`${this.base}/blog`, { params: toParams({ locale, category, search }) });
  }

  tenders() {
    return this.http.get<TenderAdmin[]>(`${this.base}/admin/tenders`);
  }

  saveTender(id: number | null, input: Omit<TenderAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/tenders/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/tenders`, input);
  }

  deleteTender(id: number) {
    return this.http.delete<void>(`${this.base}/admin/tenders/${id}`);
  }

  publicTenders() {
    return this.http.get<TenderAdmin[]>(`${this.base}/tenders`);
  }

  register(body: {
    userName: string;
    displayName: string;
    phone?: string | null;
    password: string;
    captchaId: string;
    captchaAnswer: string;
  }) {
    return this.http.post<{ id: number }>(`${this.base}/account/register`, body);
  }

  forgotPassword(body: { userName: string; captchaId: string; captchaAnswer: string }) {
    return this.http.post<{ message: string }>(`${this.base}/account/forgot-password`, body);
  }

  resetPassword(body: { userName: string; token: string; newPassword: string }) {
    return this.http.post<{ message: string }>(`${this.base}/account/reset-password`, body);
  }

  audit(filter: PageFilter & { actor?: string; action?: string } = {}) {
    return this.http.get<AuditPage>(`${this.base}/admin/audit`, {
      params: toParams(filter),
    });
  }

  logs(filter: PageFilter & { level?: string; search?: string } = {}) {
    return this.http.get<LogPage>(`${this.base}/admin/logs`, {
      params: toParams(filter),
    });
  }

  awards() {
    return this.http.get<AwardAdmin[]>(`${this.base}/admin/awards`);
  }

saveAward(id: number | null, input: Omit<AwardAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/awards/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/awards`, input);
  }

  deleteAward(id: number) {
    return this.http.delete<void>(`${this.base}/admin/awards/${id}`);
  }

  people() {
    return this.http.get<PersonAdmin[]>(`${this.base}/admin/people`);
  }

savePerson(id: number | null, input: Omit<PersonAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/people/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/people`, input);
  }

  deletePerson(id: number) {
    return this.http.delete<void>(`${this.base}/admin/people/${id}`);
  }

  stockGroups() {
    return this.http.get<StockGroupAdmin[]>(`${this.base}/admin/stock-groups`);
  }

saveStockGroup(id: number | null, input: Omit<StockGroupAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/stock-groups/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/stock-groups`, input);
  }

  deleteStockGroup(id: number) {
    return this.http.delete<void>(`${this.base}/admin/stock-groups/${id}`);
  }

  pages() {
    return this.http.get<PageAdmin[]>(`${this.base}/admin/pages`);
  }

savePage(id: number | null, input: Omit<PageAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/pages/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/pages`, input);
  }

  deletePage(id: number) {
    return this.http.delete<void>(`${this.base}/admin/pages/${id}`);
  }

  footer() {
    return this.http.get<FooterAdmin>(`${this.base}/admin/footer`);
  }

  saveFooter(input: FooterAdmin) {
    return this.http.put<void>(`${this.base}/admin/footer`, input);
  }

  siteSettings() {
    return this.http.get<SiteSettings>(`${this.base}/admin/site-settings`);
  }

  saveSiteSettings(input: SiteSettings) {
    return this.http.put<SiteSettings>(`${this.base}/admin/site-settings`, input);
  }

  publicSiteSettings() {
    return this.http.get<SiteSettings>(`${this.base}/site/settings`);
  }

  /** Writes the stored snapshot content back into the editable tables. */
  applySiteSnapshot() {
    return this.http.post<{ applied: boolean }>(`${this.base}/admin/site-snapshot/apply`, {});
  }

  publicSiteSnapshot() {
    return this.http.get<unknown>(`${this.base}/site/snapshot`);
  }

  summaryPdf() {
    return this.http.get(`${this.base}/admin/reports/summary.pdf`, { responseType: 'blob' });
  }

  publicAwards(locale: string) {
    return this.http.get<PublicAward[]>(`${this.base}/awards`, { params: { locale } });
  }

  publicPeople(group: string, locale: string) {
    return this.http.get<PublicPerson[]>(`${this.base}/people`, { params: { group, locale } });
  }

  publicStock(locale: string) {
    return this.http.get<PublicStockRow[]>(`${this.base}/stock-reports`, { params: { locale } });
  }

  publicPages(locale: string) {
    return this.http.get<PublicPageRow[]>(`${this.base}/pages`, { params: { locale } });
  }

  publicFooter(locale: string) {
    return this.http.get<PublicFooter>(`${this.base}/site/footer`, { params: { locale } });
  }

  publicMenu(location: 'header' | 'footer') {
    return this.http.get<PublicMenuItem[]>(`${this.base}/site/menu`, { params: { location } });
  }

  publicAgencies(foreign?: boolean) {
    let params = new HttpParams();
    if (foreign !== undefined) {
      params = params.set('foreign', String(foreign));
    }
    return this.http.get<PublicAgency[]>(`${this.base}/agencies`, { params });
  }

  menuItems() {
    return this.http.get<MenuItemAdmin[]>(`${this.base}/admin/menu-items`);
  }

  saveMenuItem(id: number | null, input: Omit<MenuItemAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/menu-items/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/menu-items`, input);
  }

  deleteMenuItem(id: number) {
    return this.http.delete<void>(`${this.base}/admin/menu-items/${id}`);
  }

  agencies() {
    return this.http.get<AgencyAdmin[]>(`${this.base}/admin/agencies`);
  }

  saveAgency(id: number | null, input: Omit<AgencyAdmin, 'id'>): Observable<unknown> {
    return id
      ? this.http.put<void>(`${this.base}/admin/agencies/${id}`, input)
      : this.http.post<{ id: number }>(`${this.base}/admin/agencies`, input);
  }

  deleteAgency(id: number) {
    return this.http.delete<void>(`${this.base}/admin/agencies/${id}`);
  }

  submitForm(body: {
    kind: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    subject?: string | null;
    message: string;
    captchaId: string;
    captchaAnswer: string;
  }) {
    return this.http.post<{ id: number }>(`${this.base}/forms`, body);
  }
}

function toParams(values: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    params = params.set(key, String(value));
  }
  return params;
}
