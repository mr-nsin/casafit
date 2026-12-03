using CasaFit.Application.Auth;

namespace CasaFit.UnitTests.Auth;

public class ValidatorTests
{
    private readonly SendCodeRequestValidator _send = new();
    private readonly VerifyCodeRequestValidator _verify = new();

    [Fact]
    public void Both_phone_and_email_is_invalid() =>
        Assert.False(_send.Validate(new SendCodeRequest("9876543210", "x@y.com")).IsValid);

    [Fact]
    public void Neither_phone_nor_email_is_invalid() =>
        Assert.False(_send.Validate(new SendCodeRequest(null, null)).IsValid);

    [Fact]
    public void A_disposable_email_is_invalid()
    {
        var result = _send.Validate(new SendCodeRequest(null, "x@mailinator.com"));
        Assert.Equal("email", Assert.Single(result.Errors).PropertyName);
    }

    [Theory]
    [InlineData("123456", true)]
    [InlineData("12345", false)]
    [InlineData("1234567", false)]
    [InlineData("12345a", false)]
    [InlineData("", false)]
    public void Code_must_be_six_digits(string code, bool valid) =>
        Assert.Equal(valid, _verify.Validate(new VerifyCodeRequest("9876543210", null, code)).IsValid);
}
