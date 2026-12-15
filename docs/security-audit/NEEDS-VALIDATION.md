# Needs validation

Two source-grounded hypotheses depend on a fact that the repository does not answer. Neither record has a severity until the fact is known.

## 1. Shared rate-limit bucket behind the reverse proxy

- Fingerprint: `razaviyeast/api/rate-limit-shared-proxy-partition`
- Claim: `POST /api/auth/login` allows 12 requests per minute, and `POST /api/forms` allows 5, per rate-limit partition. The partition key is `context.Connection.RemoteIpAddress`. `app.UseForwardedHeaders` is enabled with no `KnownProxies` or `KnownNetworks`, and `frontend/nginx.conf` sends `X-Forwarded-For` from a different container address.
- If the forwarded header is not accepted, every visitor shares one bucket. One unauthenticated client can then keep the login budget empty and deny panel login to administrators, and can block the public forms for everyone.
- Local check: run the compose stack, send requests through nginx from two different clients, and log the address the limiter partitions on.
- Owner check: confirm whether the production backend sees one proxy address for all visitors.

## 2. Password-reset link built from the request Host header

- Fingerprint: `razaviyeast/account/reset-link-host-header`
- Claim: `AccountEndpoints` builds `baseUrl` from `Request.Scheme` and `Request.Host`, and `AccountService` puts it in the emailed reset link with the token. `AllowedHosts` is configured (`localhost;127.0.0.1` and, in compose, the public IP), but the audit did not observe whether host filtering rejects a foreign Host on this route.
- Local check: run the API locally, request `/api/account/forgot-password` with `Host: attacker.example`, and read the URL that `LogEmailSender` records.
- Owner check: confirm the configured public base URL and whether foreign Host headers reach the API in production.

## Facts that would change the severity

- Whether any role in production holds only `logs.read` (finding 1 in the report).
- Whether a role other than Admin holds `news.write` (finding 2 in the report).
- Whether accounts with TOTP enabled exist and how strong their passwords are (finding 3 in the report).
- Whether the token lifetime was raised above the 120-minute default in `Jwt:LifetimeMinutes` (finding 4 in the report).
