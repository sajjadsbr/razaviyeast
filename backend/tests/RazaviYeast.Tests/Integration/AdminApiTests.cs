using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace RazaviYeast.Tests.Integration;

/// <summary>End-to-end checks for captcha, login, the admin guard and the form inbox.</summary>
public sealed class AdminApiTests : IClassFixture<PublicApiFactory>
{
    private readonly HttpClient client;

    public AdminApiTests(PublicApiFactory factory) => client = factory.CreateSeededClient();

    [Fact]
    public async Task Admin_endpoints_reject_anonymous_callers()
    {
        var response = await client.GetAsync("/api/admin/products");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Login_with_a_valid_captcha_returns_a_token_that_opens_the_panel()
    {
        var token = await LoginAsync();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/admin/products");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var products = await response.Content.ReadFromJsonAsync<List<JsonElement>>();
        Assert.NotNull(products);
        Assert.Single(products);
    }

    [Fact]
    public async Task Wrong_password_is_rejected_with_401()
    {
        var challenge = await client.GetFromJsonAsync<JsonElement>("/api/auth/captcha");
        var response = await client.PostAsJsonAsync("/api/auth/login", new
        {
            userName = "admin",
            password = "wrong-password",
            captchaId = challenge.GetProperty("id").GetString(),
            captchaAnswer = Solve(challenge.GetProperty("question").GetString()!),
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Missing_captcha_blocks_form_submission()
    {
        var response = await client.PostAsJsonAsync("/api/forms", new
        {
            kind = "contact",
            name = "کاربر آزمون",
            message = "پیام آزمون برای بررسی اعتبارسنجی",
            captchaId = "unknown",
            captchaAnswer = "1",
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("captcha", body.GetProperty("code").GetString());
    }

    [Fact]
    public async Task A_valid_form_submission_reaches_the_admin_inbox()
    {
        var challenge = await client.GetFromJsonAsync<JsonElement>("/api/auth/captcha");
        var submit = await client.PostAsJsonAsync("/api/forms", new
        {
            kind = "feedback",
            name = "کاربر آزمون",
            phone = "09120000000",
            message = "پیشنهاد آزمون برای بهبود سامانه",
            captchaId = challenge.GetProperty("id").GetString(),
            captchaAnswer = Solve(challenge.GetProperty("question").GetString()!),
        });

        Assert.Equal(HttpStatusCode.Created, submit.StatusCode);

        var token = await LoginAsync();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/admin/forms");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var response = await client.SendAsync(request);
        var forms = await response.Content.ReadFromJsonAsync<List<JsonElement>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(forms);
        Assert.Contains(forms, form => form.GetProperty("message").GetString() == "پیشنهاد آزمون برای بهبود سامانه");
    }

    private async Task<string> LoginAsync()
    {
        var challenge = await client.GetFromJsonAsync<JsonElement>("/api/auth/captcha");
        var response = await client.PostAsJsonAsync("/api/auth/login", new
        {
            userName = "admin",
            password = "TestPass123",
            captchaId = challenge.GetProperty("id").GetString(),
            captchaAnswer = Solve(challenge.GetProperty("question").GetString()!),
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        return body.GetProperty("token").GetString()!;
    }

    private static string Solve(string question) =>
        question.Split('+')
            .Sum(part => int.Parse(part.Trim(), System.Globalization.CultureInfo.InvariantCulture))
            .ToString(System.Globalization.CultureInfo.InvariantCulture);
}
