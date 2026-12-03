using System.Text.RegularExpressions;
using CasaFit.Domain.Accounts;

namespace CasaFit.Application.Auth;

/// <summary>
/// A phone number in E.164 or a canonical email. Mirrors shared/src/identifiers.ts: both run
/// against shared/fixtures/identifiers.json, so change the two together.
/// </summary>
public readonly record struct Identifier(IdentifierKind Kind, string Value);

public static partial class IdentifierNormaliser
{
    public const string DefaultCountry = "+91";

    private static readonly HashSet<string> DisposableEmailDomains = new(StringComparer.Ordinal)
    {
        "mailinator.com",
        "guerrillamail.com",
        "10minutemail.com",
        "temp-mail.org",
        "yopmail.com",
    };

    [GeneratedRegex(@"[\s()\-]")]
    private static partial Regex PhoneNoise();

    /// <summary>Normalise a phone number to E.164. Accepts "9876543210" with a country hint.</summary>
    public static bool TryNormalisePhone(string? input, out string value, out string? error, string defaultCountry = DefaultCountry)
    {
        var trimmed = PhoneNoise().Replace(input ?? string.Empty, string.Empty);
        if (trimmed.StartsWith('+')) { value = trimmed; error = null; return true; }
        if (trimmed.Length == 10 && defaultCountry == "+91") { value = $"+91{trimmed}"; error = null; return true; }
        value = string.Empty;
        error = "Phone number must be in E.164 (for example +919876543210)";
        return false;
    }

    /// <summary>Normalise an email: lower-case, strip plus-tags, strip Gmail dots, reject disposable domains.</summary>
    public static bool TryNormaliseEmail(string? input, out string value, out string? error)
    {
        value = string.Empty;
        // Same destructuring as the TypeScript: the first two "@" parts, anything after is ignored.
        var parts = (input ?? string.Empty).Trim().ToLowerInvariant().Split('@');
        var rawLocal = parts[0];
        var rawDomain = parts.Length > 1 ? parts[1] : string.Empty;
        if (rawLocal.Length == 0 || rawDomain.Length == 0)
        {
            error = "Email must contain exactly one @";
            return false;
        }
        if (DisposableEmailDomains.Contains(rawDomain))
        {
            error = "Disposable email addresses are not accepted";
            return false;
        }
        var withoutPlus = rawLocal.Split('+')[0];
        var local = rawDomain == "gmail.com" ? withoutPlus.Replace(".", string.Empty, StringComparison.Ordinal) : withoutPlus;
        value = $"{local}@{rawDomain}";
        error = null;
        return true;
    }

    /// <summary>Pick exactly one of phone or email and normalise it.</summary>
    public static bool TryResolve(string? phone, string? email, out Identifier identifier, out string? error)
    {
        identifier = default;
        var hasPhone = !string.IsNullOrEmpty(phone);
        var hasEmail = !string.IsNullOrEmpty(email);
        if (hasPhone == hasEmail)
        {
            error = "Provide exactly one of phone or email";
            return false;
        }
        if (hasPhone)
        {
            if (!TryNormalisePhone(phone, out var p, out error)) return false;
            identifier = new Identifier(IdentifierKind.Phone, p);
            return true;
        }
        if (!TryNormaliseEmail(email, out var e, out error)) return false;
        identifier = new Identifier(IdentifierKind.Email, e);
        return true;
    }
}
