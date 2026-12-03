using CasaFit.Infrastructure.Auth;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using Microsoft.IdentityModel.JsonWebTokens;

namespace CasaFit.UnitTests.Auth;

public class JwtTokenServiceTests
{
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 10, 26, 9, 0, 0, TimeSpan.Zero));
    private readonly JwtTokenService _tokens;
    private static readonly Guid AccountId = Guid.Parse("11111111-1111-1111-1111-111111111111");

    public JwtTokenServiceTests() =>
        _tokens = new JwtTokenService(Options.Create(new JwtOptions { Secret = new string('s', 40) }), _clock);

    [Fact]
    public void Access_token_lasts_15_minutes_and_has_no_refresh_kind()
    {
        var jwt = new JsonWebToken(_tokens.IssueAccessToken(AccountId));

        Assert.Equal(AccountId.ToString(), jwt.Subject);
        Assert.Equal(_clock.GetUtcNow().UtcDateTime.AddMinutes(15), jwt.ValidTo, TimeSpan.FromSeconds(1));
        Assert.False(jwt.TryGetClaim(JwtTokenService.KindClaim, out _));
    }

    [Fact]
    public void Refresh_token_lasts_30_days_and_is_marked_refresh()
    {
        var jwt = new JsonWebToken(_tokens.IssueRefreshToken(AccountId));

        Assert.Equal(_clock.GetUtcNow().UtcDateTime.AddDays(30), jwt.ValidTo, TimeSpan.FromSeconds(1));
        Assert.True(jwt.TryGetClaim(JwtTokenService.KindClaim, out var kind));
        Assert.Equal(JwtTokenService.RefreshKind, kind.Value);
    }
}
