import { Injectable, signal } from '@angular/core';
import { LoginResult } from '../api/api-client';

const TOKEN_KEY = 'ry.admin.token';
const PROFILE_KEY = 'ry.admin.profile';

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

  can(permission: string): boolean {
    return this.permissions().includes(permission);
  }

  save(result: LoginResult): void {
    const profile: StoredProfile = {
      displayName: result.displayName,
      roles: result.roles,
      permissions: result.permissions,
    };

    this.token.set(result.token);
    this.displayName.set(profile.displayName);
    this.roles.set(profile.roles);
    this.permissions.set(profile.permissions);

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(TOKEN_KEY, result.token);
      sessionStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    }
  }

  clear(): void {
    this.token.set(null);
    this.displayName.set('');
    this.roles.set([]);
    this.permissions.set([]);

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PROFILE_KEY);
    }
  }
}
