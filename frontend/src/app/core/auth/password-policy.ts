import { SiteSettings } from '../api/api-client';

export interface PasswordPolicy {
  minLength: number;
  requireUpper: boolean;
  requireLower: boolean;
  requireDigit: boolean;
  requireSymbol: boolean;
}

export const DEFAULT_POLICY: PasswordPolicy = {
  minLength: 8,
  requireUpper: true,
  requireLower: true,
  requireDigit: true,
  requireSymbol: false,
};

export function policyFrom(settings: Partial<SiteSettings> | null | undefined): PasswordPolicy {
  if (!settings) {
    return DEFAULT_POLICY;
  }
  return {
    minLength: settings.passwordMinLength ?? 8,
    requireUpper: settings.passwordRequireUpper ?? true,
    requireLower: settings.passwordRequireLower ?? true,
    requireDigit: settings.passwordRequireDigit ?? true,
    requireSymbol: settings.passwordRequireSymbol ?? false,
  };
}

export function policyErrors(password: string, policy: PasswordPolicy): string[] {
  const errors: string[] = [];
  if (!password || password.length < policy.minLength) {
    errors.push(`حداقل ${policy.minLength} نویسه`);
  }
  if (policy.requireUpper && !/[A-Z]/.test(password)) {
    errors.push('حرف بزرگ لاتین');
  }
  if (policy.requireLower && !/[a-z]/.test(password)) {
    errors.push('حرف کوچک لاتین');
  }
  if (policy.requireDigit && !/[0-9]/.test(password)) {
    errors.push('رقم');
  }
  if (policy.requireSymbol && !/[^A-Za-z0-9]/.test(password)) {
    errors.push('نماد مانند ! یا @');
  }
  return errors;
}

/** 0..4, same heuristic as the server side strength score. */
export function passwordScore(password: string): number {
  if (!password) {
    return 0;
  }
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(4, score);
}

export const SCORE_LABELS = ['بسیار ضعیف', 'ضعیف', 'متوسط', 'قوی', 'بسیار قوی'];
