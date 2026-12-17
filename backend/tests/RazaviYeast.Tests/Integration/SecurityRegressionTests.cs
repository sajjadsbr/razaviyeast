using System.Buffers.Binary;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Tests.Integration;

/// <summary>Regression checks for the six audit findings and the two owner-validation items.</summary>
public sealed class SecurityRegressionTests : IClassFixture<PublicApiFactory>
{
    private readonly PublicApiFactory factory;
    private readonly HttpClient client;

    public SecurityRegressionTests(PublicApiFactory factory)
    {
        this.factory = factory;
        client = factory.CreateSeededClient();
    }

    [Fact]
    public async Task Log_delete_requires_logs_delete_permission()
    {
        factory.CreateUser("logviewer", "ViewerPass123", Permissions.LogsRead);
        var token = await LoginAsync("logviewer", "ViewerPass123");

        var response = await SendAsync(HttpMethod.Delete, "/api/admin/logs", token);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Log_delete_by_admin_records_an_audit_row()
    {
        var token = await LoginAsync("admin", "TestPass123");

        var response = await SendAsync(HttpMethod.Delete, "/api/admin/logs", token);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var auditRequest = new HttpRequestMessage(HttpMethod.Get, "/api/admin/audit?action=logs-deleted");
        auditRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var auditResponse = await client.SendAsync(auditRequest);
        Assert.Equal(HttpStatusCode.OK, auditResponse.StatusCode);
        var page = await auditResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains(page.GetProperty("items").EnumerateArray(), item => item.GetProperty("action").GetString() == "logs-deleted");
    }

    [Fact]
    public async Task News_editor_cannot_change_site_settings()
    {
        factory.CreateUser("newswriter", "NewsPass123", Permissions.NewsWrite);
        var token = await LoginAsync("newswriter", "NewsPass123");

        var response = await SendJsonAsync(
            HttpMethod.Put,
            "/api/admin/site-settings",
            token,
            new
            {
                showAdminLogin = true,
                registrationEnabled = true,
                passwordResetEnabled = true,
                sessionMinutes = 120,
                defaultLocale = "fa",
                fontFamily = "vazirmatn",
                baseFontSize = 100,
                theme = "light",
                showUtilityBar = true,
                showProducts = true,
                showAwards = true,
                showManagers = true,
                showNews = true,
                showNewsletter = true,
                passwordMinLength = 6,
                passwordRequireUpper = false,
                passwordRequireLower = false,
                passwordRequireDigit = false,
                passwordRequireSymbol = false,
            });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Site_settings_reject_a_weaker_password_policy()
    {
        factory.CreateUser("settingsadmin", "SettingsPass123", Permissions.SettingsWrite);
        var token = await LoginAsync("settingsadmin", "SettingsPass123");

        var response = await SendJsonAsync(
            HttpMethod.Put,
            "/api/admin/site-settings",
            token,
            new
            {
                showAdminLogin = true,
                registrationEnabled = true,
                passwordResetEnabled = true,
                sessionMinutes = 120,
                defaultLocale = "fa",
                fontFamily = "vazirmatn",
                baseFontSize = 100,
                theme = "light",
                showUtilityBar = true,
                showProducts = true,
                showAwards = true,
                showManagers = true,
                showNews = true,
                showNewsletter = true,
                passwordMinLength = 6,
                passwordRequireUpper = true,
                passwordRequireLower = true,
                passwordRequireDigit = true,
                passwordRequireSymbol = false,
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("invalid-policy", body.GetProperty("code").GetString());
    }

    [Fact]
    public async Task Wrong_totp_codes_count_toward_lockout()
    {
        var userId = factory.CreateUser("totpuser", "TotpPass123", Permissions.NewsWrite);
        var secret = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
        // Use a valid base32 secret and make the account use 2FA.
        var validSecret = GenerateSecret();
        factory.Write(context =>
        {
            var user = context.Users.First(row => row.Id == userId);
            user.IsTwoFactorEnabled = true;
            user.TwoFactorSecret = validSecret;
        });

        var validCode = TotpCode(validSecret);
        var wrongCode = validCode == "000000" ? "000001" : "000000";

        for (var attempt = 0; attempt < 5; attempt++)
        {
            var response = await LoginRawAsync("totpuser", "TotpPass123", wrongCode);
            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("auth", body.GetProperty("code").GetString());
        }

        var locked = factory.Read(context => context.Users.AsNoTracking().First(row => row.Id == userId));
        Assert.NotNull(locked.LockedUntil);
        Assert.InRange(locked.LockedUntil!.Value, DateTimeOffset.UtcNow.AddMinutes(14), DateTimeOffset.UtcNow.AddMinutes(16));

        var sixth = await LoginRawAsync("totpuser", "TotpPass123", TotpCode(validSecret));
        Assert.Equal(HttpStatusCode.TooManyRequests, sixth.StatusCode);
        var lockedBody = await sixth.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("locked", lockedBody.GetProperty("code").GetString());
    }

    [Fact]
    public async Task Token_issued_before_role_removal_gets_403_on_that_route()
    {
        var adminToken = await LoginAsync("admin", "TestPass123");
        var userId = factory.CreateUser("editor1", "EditorPass123", Permissions.NewsWrite);
        var editorToken = await LoginAsync("editor1", "EditorPass123");

        var before = await SendAsync(HttpMethod.Get, "/api/admin/news", editorToken);
        Assert.Equal(HttpStatusCode.OK, before.StatusCode);

        var createRole = await SendJsonAsync(
            HttpMethod.Post,
            "/api/admin/roles",
            adminToken,
            new { name = "Support", permissions = new[] { Permissions.FormsRead, Permissions.FormsWrite } });
        Assert.Equal(HttpStatusCode.Created, createRole.StatusCode);

        var update = await SendJsonAsync(
            HttpMethod.Put,
            $"/api/admin/users/{userId}",
            adminToken,
            new { displayName = "editor1", isActive = true, roles = new[] { "Support" }, newPassword = (string?)null });
        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);

        var after = await SendAsync(HttpMethod.Get, "/api/admin/news", editorToken);
        Assert.Equal(HttpStatusCode.Forbidden, after.StatusCode);
    }

    [Fact]
    public async Task Disable_two_factor_without_password_is_rejected()
    {
        var userId = factory.CreateUser("twofa", "TwoFaPass123", Permissions.ProductsWrite);
        var token = await LoginAsync("twofa", "TwoFaPass123");

        var setupWithoutPassword = await SendJsonAsync(
            HttpMethod.Post,
            "/api/admin/me/2fa/setup",
            token,
            new { password = string.Empty, totpCode = (string?)null });
        Assert.Equal(HttpStatusCode.BadRequest, setupWithoutPassword.StatusCode);

        var setup = await SendJsonAsync(HttpMethod.Post, "/api/admin/me/2fa/setup", token, new { password = "TwoFaPass123" });
        Assert.Equal(HttpStatusCode.OK, setup.StatusCode);
        var secret = (await setup.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("secret").GetString()!;

        var enable = await SendJsonAsync(HttpMethod.Post, "/api/admin/me/2fa/enable", token, new { code = TotpCode(secret) });
        Assert.Equal(HttpStatusCode.NoContent, enable.StatusCode);

        var disableWithoutPassword = await SendJsonAsync(HttpMethod.Post, "/api/admin/me/2fa/disable", token, new { });
        Assert.Equal(HttpStatusCode.BadRequest, disableWithoutPassword.StatusCode);

        var stillEnabled = factory.Read(context => context.Users.AsNoTracking().First(row => row.Id == userId).IsTwoFactorEnabled);
        Assert.True(stillEnabled);

        var disable = await SendJsonAsync(HttpMethod.Post, "/api/admin/me/2fa/disable", token, new { password = "TwoFaPass123" });
        Assert.Equal(HttpStatusCode.NoContent, disable.StatusCode);

        var disabled = factory.Read(context => context.Users.AsNoTracking().First(row => row.Id == userId).IsTwoFactorEnabled);
        Assert.False(disabled);
    }

    [Fact]
    public async Task Forgot_password_rejects_foreign_host_and_uses_public_base_url()
    {
        factory.CreateSiteUser("owner@example.com");

        using (var foreignRequest = new HttpRequestMessage(HttpMethod.Post, "/api/account/forgot-password"))
        {
            foreignRequest.Headers.Host = "attacker.example";
            foreignRequest.Content = JsonContent.Create(new
            {
                userName = "owner@example.com",
                captchaId = TestCaptchaService.Id,
                captchaAnswer = TestCaptchaService.Answer,
            });
            var foreign = await client.SendAsync(foreignRequest);
            Assert.Equal(HttpStatusCode.BadRequest, foreign.StatusCode);
        }

        var response = await client.PostAsJsonAsync("/api/account/forgot-password", new
        {
            userName = "owner@example.com",
            captchaId = TestCaptchaService.Id,
            captchaAnswer = TestCaptchaService.Answer,
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(factory.Email.LastBody);
        Assert.Contains("https://razavi.example/fa/reset-password", factory.Email.LastBody!, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Deactivated_account_token_is_rejected()
    {
        var adminToken = await LoginAsync("admin", "TestPass123");
        var userId = factory.CreateUser("sooninactive", "InactivePass123", Permissions.NewsWrite);
        var token = await LoginAsync("sooninactive", "InactivePass123");
        Assert.Equal(HttpStatusCode.OK, (await SendAsync(HttpMethod.Get, "/api/admin/news", token)).StatusCode);

        var update = await SendJsonAsync(
            HttpMethod.Put,
            $"/api/admin/users/{userId}",
            adminToken,
            new { displayName = "sooninactive", isActive = false, roles = new[] { "role-sooninactive" }, newPassword = (string?)null });
        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);

        var after = await SendAsync(HttpMethod.Get, "/api/admin/news", token);
        Assert.Equal(HttpStatusCode.Unauthorized, after.StatusCode);
    }

    private async Task<string> LoginAsync(string userName, string password, string? totpCode = null)
    {
        var response = await LoginRawAsync(userName, password, totpCode);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        return body.GetProperty("token").GetString()!;
    }

    private Task<HttpResponseMessage> LoginRawAsync(string userName, string password, string? totpCode = null) =>
        client.PostAsJsonAsync("/api/auth/login", new
        {
            userName,
            password,
            totpCode,
            captchaId = TestCaptchaService.Id,
            captchaAnswer = TestCaptchaService.Answer,
        });

    private Task<HttpResponseMessage> SendAsync(HttpMethod method, string url, string token)
    {
        var request = new HttpRequestMessage(method, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client.SendAsync(request);
    }

    private Task<HttpResponseMessage> SendJsonAsync(HttpMethod method, string url, string token, object body)
    {
        var request = new HttpRequestMessage(method, url)
        {
            Content = JsonContent.Create(body),
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client.SendAsync(request);
    }

    private static string GenerateSecret()
    {
        const string alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        var builder = new StringBuilder(32);
        foreach (var value in RandomNumberGenerator.GetBytes(20))
        {
            builder.Append(alphabet[value % 32]);
        }
        return builder.ToString();
    }

    private static string TotpCode(string secret)
    {
        const string alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        var key = new List<byte>();
        var buffer = 0;
        var bits = 0;
        foreach (var character in secret.ToUpperInvariant())
        {
            var index = alphabet.IndexOf(character, StringComparison.Ordinal);
            if (index < 0)
            {
                continue;
            }
            buffer = (buffer << 5) | index;
            bits += 5;
            if (bits >= 8)
            {
                key.Add((byte)((buffer >> (bits - 8)) & 0xFF));
                bits -= 8;
            }
        }

        var counter = DateTimeOffset.UtcNow.ToUnixTimeSeconds() / 30;
        Span<byte> counterBytes = stackalloc byte[8];
        BinaryPrimitives.WriteInt64BigEndian(counterBytes, counter);
#pragma warning disable CA5350
        var hash = HMACSHA1.HashData(key.ToArray(), counterBytes);
#pragma warning restore CA5350
        var offset = hash[^1] & 0x0F;
        var binary = ((hash[offset] & 0x7F) << 24) |
                     (hash[offset + 1] << 16) |
                     (hash[offset + 2] << 8) |
                     hash[offset + 3];
        return (binary % 1_000_000).ToString("D6", System.Globalization.CultureInfo.InvariantCulture);
    }
}
