using System.Security.Claims;
using System.Text;
using CasaFit.Application.Auth;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace CasaFit.Infrastructure.Auth;

public sealed class JwtTokenService(IOptions<JwtOptions> options, TimeProvider clock) : ITokenService
{
    public const string KindClaim = "kind";
    public const string RefreshKind = "refresh";

    private readonly JsonWebTokenHandler _handler = new();

    public string IssueAccessToken(Guid accountId) =>
        Issue(accountId, TimeSpan.FromSeconds(options.Value.AccessTtlSeconds), refresh: false);

    public string IssueRefreshToken(Guid accountId) =>
        Issue(accountId, TimeSpan.FromSeconds(options.Value.RefreshTtlSeconds), refresh: true);

    public static SymmetricSecurityKey SigningKey(JwtOptions o) => new(Encoding.UTF8.GetBytes(o.Secret));

    private string Issue(Guid accountId, TimeSpan lifetime, bool refresh)
    {
        var o = options.Value;
        var now = clock.GetUtcNow().UtcDateTime;
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, accountId.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N")),
        };
        if (refresh) claims.Add(new Claim(KindClaim, RefreshKind));

        return _handler.CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Issuer = o.Issuer,
            Audience = o.Audience,
            IssuedAt = now,
            NotBefore = now,
            Expires = now + lifetime,
            SigningCredentials = new SigningCredentials(SigningKey(o), SecurityAlgorithms.HmacSha256),
        });
    }
}
