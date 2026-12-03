using System.Text.Json;
using CasaFit.Application.Auth;

namespace CasaFit.UnitTests.Auth;

/// <summary>Runs shared/fixtures/identifiers.json, the same vectors app/src/state/auth.test.ts runs against the TypeScript.</summary>
public class IdentifierNormaliserTests
{
    public sealed record Vector(string Name, string Input, string? Expected, bool Rejected)
    {
        public override string ToString() => Name;
    }

    private static IEnumerable<Vector> Load(string section)
    {
        using var doc = JsonDocument.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "fixtures", "identifiers.json")));
        foreach (var c in doc.RootElement.GetProperty(section).EnumerateArray())
        {
            yield return new Vector(
                c.GetProperty("name").GetString()!,
                c.GetProperty("input").GetString()!,
                c.TryGetProperty("expected", out var e) ? e.GetString() : null,
                c.TryGetProperty("rejected", out var r) && r.GetBoolean());
        }
    }

    public static TheoryData<Vector> Phones => [.. Load("phone")];
    public static TheoryData<Vector> Emails => [.. Load("email")];

    [Fact]
    public void Fixture_has_cases() => Assert.NotEmpty(Load("phone").Concat(Load("email")));

    [Theory]
    [MemberData(nameof(Phones))]
    public void Phone_matches_fixture(Vector v)
    {
        var ok = IdentifierNormaliser.TryNormalisePhone(v.Input, out var value, out var error);
        Assert.Equal(!v.Rejected, ok);
        if (v.Rejected) Assert.NotNull(error); else Assert.Equal(v.Expected, value);
    }

    [Theory]
    [MemberData(nameof(Emails))]
    public void Email_matches_fixture(Vector v)
    {
        var ok = IdentifierNormaliser.TryNormaliseEmail(v.Input, out var value, out var error);
        Assert.Equal(!v.Rejected, ok);
        if (v.Rejected) Assert.NotNull(error); else Assert.Equal(v.Expected, value);
    }

    [Theory]
    [InlineData(null, null)]
    [InlineData("9876543210", "a@example.com")]
    [InlineData("", "")]
    public void Exactly_one_of_phone_or_email_is_required(string? phone, string? email)
    {
        Assert.False(IdentifierNormaliser.TryResolve(phone, email, out _, out var error));
        Assert.Equal("Provide exactly one of phone or email", error);
    }
}
