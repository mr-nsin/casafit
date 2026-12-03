using CasaFit.Application.Auth;
using Microsoft.Extensions.Logging;

namespace CasaFit.Infrastructure.Auth;

/// <summary>
/// The "log" SMS provider from the NestJS scaffold: writes the code to the log. Dev only.
/// Replace with an MSG91 or Gupshup client (DLT template) behind <see cref="IOtpSender"/>.
/// </summary>
public sealed partial class LogOtpSender(ILogger<LogOtpSender> logger) : IOtpSender
{
    public Task SendAsync(Identifier to, string code, CancellationToken ct)
    {
        LogCode(to.Value, code);
        return Task.CompletedTask;
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "[dev] OTP for {Identifier}: {Code}")]
    private partial void LogCode(string identifier, string code);
}
