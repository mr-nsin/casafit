using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;

namespace CasaFit.Application.Auth;

public sealed class OtpService(IOtpStore store, IOtpSender sender, IOptions<AuthOptions> options)
{
    private readonly AuthOptions _options = options.Value;

    public async Task<SendCodeResponse> SendAsync(Identifier to, CancellationToken ct)
    {
        var slot = await store.TryTakeSendSlotAsync(to.Value, _options.MaxSendsPerHour, _options.SendWindow, ct);
        if (!slot.Allowed)
        {
            return new SendCodeResponse(slot.RetryAfterSeconds, AttemptsLeftThisHour: 0);
        }

        var code = RandomNumberGenerator.GetInt32(0, (int)Math.Pow(10, _options.CodeLength))
            .ToString($"D{_options.CodeLength}", System.Globalization.CultureInfo.InvariantCulture);
        await store.StoreCodeAsync(to.Value, Hash(to.Value, code), _options.CodeTtl, ct);
        await sender.SendAsync(to, code, ct);
        return new SendCodeResponse(_options.ResendInSeconds, _options.MaxSendsPerHour - slot.SentThisHour);
    }

    public Task<VerifyOutcome> VerifyAsync(Identifier id, string code, CancellationToken ct) =>
        store.VerifyAsync(id.Value, Hash(id.Value, code), _options.MaxVerifyAttempts, ct);

    // Codes are stored hashed so a Redis dump does not leak live codes. The key is salted into the hash.
    private static string Hash(string key, string code) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes($"{key}:{code}")));
}
