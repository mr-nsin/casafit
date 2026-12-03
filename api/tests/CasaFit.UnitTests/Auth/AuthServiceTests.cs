using CasaFit.Application.Auth;
using CasaFit.Domain.Accounts;
using CasaFit.Infrastructure.Redis;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using NSubstitute;

namespace CasaFit.UnitTests.Auth;

public class AuthServiceTests
{
    private readonly IOtpSender _sender = Substitute.For<IOtpSender>();
    private readonly IAccountStore _accounts = Substitute.For<IAccountStore>();
    private readonly ITokenService _tokens = Substitute.For<ITokenService>();
    private readonly IAttestationVerifier _attestation = Substitute.For<IAttestationVerifier>();
    private readonly AuthService _auth;
    private string? _lastCode;
    private Identifier? _lastTo;

    public AuthServiceTests()
    {
        _sender.SendAsync(Arg.Do<Identifier>(i => _lastTo = i), Arg.Do<string>(c => _lastCode = c), Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);
        _attestation.VerifyAsync(Arg.Any<string?>(), Arg.Any<CancellationToken>()).Returns(true);
        var otp = new OtpService(new InMemoryOtpStore(new FakeTimeProvider()), _sender, Options.Create(new AuthOptions()));
        _auth = new AuthService(otp, _accounts, _tokens, _attestation);
    }

    [Fact]
    public async Task Send_normalises_the_phone_before_sending()
    {
        var result = await _auth.SendCodeAsync(new SendCodeRequest("98765 43210", null), null, default);

        Assert.True(result.AttestationOk);
        Assert.Equal(new Identifier(IdentifierKind.Phone, "+919876543210"), _lastTo);
    }

    [Fact]
    public async Task Send_stops_when_the_device_check_fails()
    {
        _attestation.VerifyAsync("bad", Arg.Any<CancellationToken>()).Returns(false);

        var result = await _auth.SendCodeAsync(new SendCodeRequest("9876543210", null), "bad", default);

        Assert.False(result.AttestationOk);
        await _sender.DidNotReceiveWithAnyArgs().SendAsync(default, default!, default);
    }

    [Fact]
    public async Task Verify_creates_the_account_and_returns_tokens()
    {
        var id = new Identifier(IdentifierKind.Email, "priya@gmail.com");
        var account = Account.Create(id.Kind, id.Value, DateTimeOffset.UnixEpoch);
        _accounts.GetOrCreateAsync(id, Arg.Any<CancellationToken>()).Returns((account, true));
        _tokens.IssueAccessToken(account.Id).Returns("access");
        _tokens.IssueRefreshToken(account.Id).Returns("refresh");
        await _auth.SendCodeAsync(new SendCodeRequest(null, "P.R.I.Y.A+promo@gmail.com"), null, default);

        var result = await _auth.VerifyAsync(new VerifyCodeRequest(null, "priya@gmail.com", _lastCode!), default);

        var response = Assert.IsType<VerifyCodeResponse>(result.Response);
        Assert.Equal("access", response.AccessToken);
        Assert.Equal("refresh", response.RefreshToken);
        Assert.True(response.IsNewAccount);
        Assert.Equal(2, response.FreeChecksRemaining);
        Assert.False(response.Pro.Active);
        Assert.Null(response.Pro.ExpiresAt);
    }

    [Fact]
    public async Task Verify_with_a_wrong_code_returns_no_tokens_and_creates_no_account()
    {
        await _auth.SendCodeAsync(new SendCodeRequest("9876543210", null), null, default);
        var wrong = _lastCode == "000000" ? "000001" : "000000";

        var result = await _auth.VerifyAsync(new VerifyCodeRequest("9876543210", null, wrong), default);

        Assert.Null(result.Response);
        Assert.Equal(VerifyOutcome.Wrong, result.Outcome);
        await _accounts.DidNotReceiveWithAnyArgs().GetOrCreateAsync(default, default);
    }
}
