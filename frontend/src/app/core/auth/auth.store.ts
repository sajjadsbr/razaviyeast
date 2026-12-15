import { Injectable, signal } from '@angular/core';
import { LoginResult } from '../api/api-client';

const TOKEN_KEY = 'ry.admin.token';
const PROFILE_KEY = 'ry.admin.profile';
const STARTED_KEY = 'ry.admin.started';

interface StoredProfile {
  displayName: string;
  roles: string[];
  permissions: string[];
}

function readProfile(): StoredProfile | null {
  if (typeof sessionStorage === 'undefined') {
    return null;
  }
  try {
    const raw = sessionStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as StoredProfile) : null;
  } catch {
    return null;
  }
}

/** Keeps the panel session in sessionStorage, never in a cookie. */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly stored = readProfile();

  readonly token = signal<string | null>(
    typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(TOKEN_KEY),
  );
  readonly displayName = signal<string>(this.stored?.displayName ?? '');
  readonly roles = signal<string[]>(this.stored?.roles ?? []);
  readonly permissions = signal<string[]>(this.stored?.permissions ?? []);
  readonly expiresAt = signal<string | null>(
    typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem('ry.admin.expires'),
  );
  readonly sessionLimitMinutes = signal(120);

  can(permission: string): boolean {
    return this.permissions().includes(permission);
  }

  setSessionLimit(minutes: number): void {
    if (Number.isFinite(minutes) && minutes > 0) {
      this.sessionLimitMinutes.set(minutes);
    }
  }

  /** True when the token is present and both its lifetime and session limit are valid. */
  isValid(): boolean {
    if (!this.token()) {
      return false;
    }
    const now = Date.now();
    const expires = this.expiresAt();
    if (expires && new Date(expires).getTime() <= now) {
      return false;
    }
    if (typeof sessionStorage !== 'undefined') {
      const started = Number(sessionStorage.getItem(STARTED_KEY) ?? '0');
      if (started > 0 && now - started > this.sessionLimitMinutes() * 60_000) {
        return false;
      }
    }
    return true;
  }

  save(result: LoginResult): void {
    const profile: StoredProfile = {
      displayName: result.displayName,
      roles: result.roles,
      permissions: result.permissions,
    };

    this.token.set(result.token);
    this.expiresAt.set(result.expiresAt);
    this.displayName.set(profile.displayName);
    this.roles.set(profile.roles);
    this.permissions.set(profile.permissions);

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(TOKEN_KEY, result.token);
      sessionStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      sessionStorage.setItem('ry.admin.expires', result.expiresAt);
      sessionStorage.setItem(STARTED_KEY, String(Date.now()));
    }
  }

  clear(): void {
    this.token.set(null);
    this.expiresAt.set(null);
    this.displayName.set('');
    this.roles.set([]);
    this.permissions.set([]);

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PROFILE_KEY);
      sessionStorage.removeItem('ry.admin.expires');
      sessionStorage.removeItem(STARTED_KEY);
    }
  }
}
