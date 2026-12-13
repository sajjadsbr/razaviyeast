import { beforeEach, describe, expect, it } from 'vitest';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('saves the session and exposes permissions', () => {
    const store = new AuthStore();

    store.save({
      token: 'token-123',
      expiresAt: '2026-12-13T00:00:00Z',
      displayName: 'مدیر',
      roles: ['Admin'],
      permissions: ['products.write', 'forms.read'],
      twoFactorRequired: false,
    });

    expect(store.token()).toBe('token-123');
    expect(store.displayName()).toBe('مدیر');
    expect(store.can('products.write')).toBe(true);
    expect(store.can('users.write')).toBe(false);
  });

  it('clears the session and storage', () => {
    const store = new AuthStore();
    store.save({
      token: 'token-123',
      expiresAt: '2026-12-13T00:00:00Z',
      displayName: 'مدیر',
      roles: ['Admin'],
      permissions: ['products.write'],
      twoFactorRequired: false,
    });

    store.clear();

    expect(store.token()).toBeNull();
    expect(store.permissions()).toEqual([]);
    expect(sessionStorage.length).toBe(0);
  });
});
