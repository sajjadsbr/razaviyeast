# Findings detail

Machine-readable form: `findings.json` (validated with the skill's `validate-findings.cjs`). This file gives the attack path, the impact and the smallest fix for each confirmed record. No target code was executed; each `observed_result` states that plainly.

## 1. Log deletion with the read-only `logs.read` permission — medium

`razaviyeast/api/admin/logs/delete-uses-read-permission`

- Path: `AdminEndpoints.cs:302` `DELETE /api/admin/logs` → `AdminEndpoints.cs:307` `RequireAuthorization(Permissions.LogsRead)` → `LogService.cs:133` `ExecuteDeleteAsync`.
- Impact: a role created for viewing logs can erase the operator's diagnostic history, including the record of its own actions. No confirmation, no audit row.
- Fix: add a `logs.delete` permission, require it on the delete route, and write an audit entry for the action and the removed count.
- Regression test: a token with only `logs.read` must get 403 on `DELETE /api/admin/logs`.

## 2. One `news.write` policy for the whole content admin surface — medium

`razaviyeast/api/admin/content-group-single-news-write-policy`

- Path: `ContentEndpoints.cs:58` group policy → `:129` `PUT /site-settings` → `ContentService.cs:804` `SaveSiteSettingsAsync` (writes `PasswordMinLength` 6–128 and the require-flags) → `:102` `POST /site-snapshot/apply` rewrites seeded content.
- Impact: a news editor weakens the credential policy applied to panel users, registration and password reset, switches registration and reset on and off, and republishes seeded rows over edited content.
- Fix: separate groups. `news.write` for news and blog; a settings permission for site settings, footer, menus and agencies; an admin-level permission for snapshot apply. Enforce a minimum password policy server-side.
- Regression test: a token with only `news.write` must get 403 on `PUT /api/admin/site-settings`.

## 3. Wrong TOTP codes do not count toward lockout — medium

`razaviyeast/auth/totp-failure-not-counted`

- Path: `AuthEndpoints.cs:32` login → `AuthService.cs:55` counter only on password failure → `AuthService.cs:66` TOTP branch → `:71` throw without a counter update.
- Impact: with a known password, the second factor becomes a rate-limited guessing problem, and the distinct `two-factor` error confirms that the password is valid.
- Fix: call `CountFailureAsync` on a rejected TOTP code, return the same generic message for both failures, and check `LockedUntil` before verifying the password.
- Regression test: five wrong TOTP codes must lock the account for 15 minutes.

## 4. No revocation after role or permission change — medium

`razaviyeast/auth/jwt-no-revocation-after-role-change`

- Path: `AdminEndpoints.cs:195` `PUT /api/admin/users/{id}` → `UserService.cs:168` `UpdateAsync` → `JwtTokenIssuer.cs:36` claims frozen in the token → `Program.cs:69` lifetime and signature checks only → `Program.cs:78` policies read the frozen `perm` claim.
- Impact: a removed operator or deactivated account keeps its exact privileges until the token expires (120 minutes by default).
- Fix: add a security stamp to the user, put it in the token, compare it on `OnTokenValidated`, and bump it on role change, deactivation and password reset.
- Regression test: a token issued before a role removal must get 403 on a route of that role.

## 5. Second factor can be removed with the session token alone — low

`razaviyeast/auth/2fa-disable-without-reauth`

- Path: `AuthEndpoints.cs:96` `POST /api/admin/me/2fa/disable` → `UserService.cs:76` `DisableTwoFactorAsync` → `:82` save. Setup at `UserService.cs:46` also replaces an existing secret.
- Impact: a stolen session token turns off the protection that limits a password-only takeover, and no audit row records it.
- Fix: require the current password or a current TOTP code on setup, enable and disable, and audit each change.
- Regression test: disable without a password must return 400 and leave 2FA on.

## 6. Swagger is served by default in production — low

`razaviyeast/api/swagger-public-in-production`

- Path: `Program.cs:173` `GetValue("Swagger:Enabled", true)` → `appsettings.json:53` `"Enabled": true` → `Program.cs:176` `UseSwaggerUI`. `docker-compose.yml` sets no override.
- Impact: an anonymous visitor reads the complete admin route list and request shapes.
- Fix: default to false, gate on `IsDevelopment()`, or require authorization and a host restriction.
- Regression test: production environment must return 404 for `/swagger/v1/swagger.json`.
