using CasaFit.Application.Auth;
using CasaFit.Domain.Accounts;
using CasaFit.Infrastructure.Redis;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using NSubstitute;

namespace CasaFit.UnitTests.Auth;

public class OtpServiceTests
{
    private static readonly Identifier Phone = new(IdentifierKind.Phone, "+919876543210");

    private readonly FakeTimeProvider _clock = new();
    private readonly IOtpSender _sender = Substitute.For<IOtpSender>();
    private readonly OtpService _otp;
    private string? _lastCode;

    public OtpServiceTests()
    {
        _sender.SendAsync(Arg.Any<Identifier>(), Arg.Do<string>(c => _lastCode = c), Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);
        _otp = new OtpService(new InMemoryOtpStore(_clock), _sender, Options.Create(new AuthOptions()));
    }

    private static string Wrong(string code) => code == "000000" ? "000001" : "000000";

    [Fact]
    public async Task Send_delivers_a_six_digit_code_and_verify_accepts_it()
    {
        var sent = await _otp.SendAsync(Phone, default);

        Assert.Equal(30, sent.ResendInSeconds);
        Assert.Equal(4, sent.AttemptsLeftThisHour);
        Assert.Matches(@"^\d{6}$", _lastCode);
        Assert.Equal(VerifyOutcome.Ok, await _otp.VerifyAsync(Phone, _lastCode!, default));
    }

    [Fact]
    public async Task A_code_works_once()
    {
        await _otp.SendAsync(Phone, default);
        Assert.Equal(VerifyOutcome.Ok, await _otp.VerifyAsync(Phone, _lastCode!, default));
        Assert.Equal(VerifyOutcome.Expired, await _otp.VerifyAsync(Phone, _lastCode!, default));
    }

    [Fact]
    public async Task Verify_without_a_pending_code_is_expired()
    {
        Assert.Equal(VerifyOutcome.Expired, await _otp.VerifyAsync(Phone, "123456", default));
    }

    [Fact]
    public async Task Three_wrong_codes_then_no_tries_left_even_for_the_right_code()
    {
        await _otp.SendAsync(Phone, default);
        var wrong = Wrong(_lastCode!);

        Assert.Equal(VerifyOutcome.Wrong, await _otp.VerifyAsync(Phone, wrong, default));
        Assert.Equal(VerifyOutcome.Wrong, await _otp.VerifyAsync(Phone, wrong, default));
        Assert.Equal(VerifyOutcome.Wrong, await _otp.VerifyAsync(Phone, wrong, default));
        Assert.Equal(VerifyOutcome.NoTriesLeft, await _otp.VerifyAsync(Phone, _lastCode!, default));
        Assert.Equal(VerifyOutcome.Expired, await _otp.VerifyAsync(Phone, _lastCode!, default));
    }

    [Fact]
    public async Task The_right_code_on_the_third_try_still_works()
    {
        await _otp.SendAsync(Phone, default);
        var wrong = Wrong(_lastCode!);
        await _otp.VerifyAsync(Phone, wrong, default);
        await _otp.VerifyAsync(Phone, wrong, default);
        Assert.Equal(VerifyOutcome.Ok, await _otp.VerifyAsync(Phone, _lastCode!, default));
    }

    [Fact]
    public async Task A_code_expires_after_five_minutes()
    {
        await _otp.SendAsync(Phone, default);

        _clock.Advance(TimeSpan.FromMinutes(4) + TimeSpan.FromSeconds(59));
        var stillValid = await _otp.VerifyAsync(Phone, Wrong(_lastCode!), default);
        Assert.Equal(VerifyOutcome.Wrong, stillValid);

        _clock.Advance(TimeSpan.FromSeconds(2));
        Assert.Equal(VerifyOutcome.Expired, await _otp.VerifyAsync(Phone, _lastCode!, default));
    }

    [Fact]
    public async Task A_new_send_resets_the_tries()
    {
        await _otp.SendAsync(Phone, default);
        await _otp.VerifyAsync(Phone, Wrong(_lastCode!), default);
        await _otp.VerifyAsync(Phone, Wrong(_lastCode!), default);

        await _otp.SendAsync(Phone, default);
        var wrong = Wrong(_lastCode!);

        Assert.Equal(VerifyOutcome.Wrong, await _otp.VerifyAsync(Phone, wrong, default));
        Assert.Equal(VerifyOutcome.Wrong, await _otp.VerifyAsync(Phone, wrong, default));
        Assert.Equal(VerifyOutcome.Wrong, await _otp.VerifyAsync(Phone, wrong, default));
        Assert.Equal(VerifyOutcome.NoTriesLeft, await _otp.VerifyAsync(Phone, wrong, default));
    }

    [Fact]
    public async Task Sends_are_capped_at_five_per_hour_and_the_cap_reports_the_wait()
    {
        for (var i = 0; i < 5; i++)
        {
            var r = await _otp.SendAsync(Phone, default);
            Assert.Equal(4 - i, r.AttemptsLeftThisHour);
        }
        _sender.ClearReceivedCalls();

        _clock.Advance(TimeSpan.FromMinutes(10));
        var sixth = await _otp.SendAsync(Phone, default);

        Assert.Equal(0, sixth.AttemptsLeftThisHour);
        Assert.Equal(50 * 60, sixth.ResendInSeconds);
        await _sender.DidNotReceiveWithAnyArgs().SendAsync(default, default!, default);
    }

    [Fact]
    public async Task The_hourly_window_resets_after_an_hour()
    {
        for (var i = 0; i < 5; i++) await _otp.SendAsync(Phone, default);

        _clock.Advance(TimeSpan.FromHours(1));
        var again = await _otp.SendAsync(Phone, default);

        Assert.Equal(4, again.AttemptsLeftThisHour);
    }

    [Fact]
    public async Task The_cap_is_per_identifier()
    {
        for (var i = 0; i < 5; i++) await _otp.SendAsync(Phone, default);

        var other = await _otp.SendAsync(new Identifier(IdentifierKind.Email, "a@example.com"), default);

        Assert.Equal(4, other.AttemptsLeftThisHour);
    }
}
