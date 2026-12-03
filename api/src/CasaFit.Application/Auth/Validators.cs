using FluentValidation;

namespace CasaFit.Application.Auth;

public sealed class SendCodeRequestValidator : AbstractValidator<SendCodeRequest>
{
    public SendCodeRequestValidator()
    {
        RuleFor(x => x).Custom((x, ctx) => IdentifierRules.Report(x.Phone, x.Email, ctx));
    }
}

public sealed class VerifyCodeRequestValidator : AbstractValidator<VerifyCodeRequest>
{
    public VerifyCodeRequestValidator()
    {
        RuleFor(x => x).Custom((x, ctx) => IdentifierRules.Report(x.Phone, x.Email, ctx));
        RuleFor(x => x.Code).Matches(@"^\d{6}$").WithMessage("Code must be 6 digits");
    }
}

internal static class IdentifierRules
{
    public static void Report<T>(string? phone, string? email, ValidationContext<T> ctx)
    {
        if (IdentifierNormaliser.TryResolve(phone, email, out _, out var error)) return;
        var hasPhone = !string.IsNullOrEmpty(phone);
        var hasEmail = !string.IsNullOrEmpty(email);
        var property = hasPhone && !hasEmail ? "phone" : hasEmail && !hasPhone ? "email" : "identifier";
        ctx.AddFailure(property, error!);
    }
}
