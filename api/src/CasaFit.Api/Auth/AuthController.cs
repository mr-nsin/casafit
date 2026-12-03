using CasaFit.Api.Common;
using CasaFit.Application.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace CasaFit.Api.Auth;

[ApiController]
[Route("v1/auth")]
[AllowAnonymous]
[EnableRateLimiting(RateLimitPolicies.Auth)]
public sealed class AuthController(AuthService auth) : ControllerBase
{
    public const string AttestationHeader = "X-Device-Attestation";

    /// <summary>Send a 6-digit code to the given phone or email.</summary>
    /// <remarks>Once the hourly cap is reached the call still returns 200 with attemptsLeftThisHour 0 and the wait in resendInSeconds.</remarks>
    [HttpPost("code")]
    [ProducesResponseType<SendCodeResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> SendCode(
        SendCodeRequest request,
        [FromHeader(Name = AttestationHeader)] string? attestation,
        CancellationToken ct)
    {
        var result = await auth.SendCodeAsync(request, attestation, ct);
        return result.AttestationOk
            ? Ok(result.Response)
            : Problem(statusCode: StatusCodes.Status403Forbidden, title: "Device check failed.");
    }

    /// <summary>Verify a 6-digit code and return session tokens.</summary>
    /// <remarks>On 401 the problem details carry <c>code</c>: <c>wrong</c>, <c>expired</c> or <c>no_tries_left</c>.</remarks>
    [HttpPost("verify")]
    [ProducesResponseType<VerifyCodeResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Verify(VerifyCodeRequest request, CancellationToken ct)
    {
        var result = await auth.VerifyAsync(request, ct);
        if (result.Response is not null) return Ok(result.Response);

        var problem = new ProblemDetails
        {
            Status = StatusCodes.Status401Unauthorized,
            Title = result.Outcome switch
            {
                VerifyOutcome.Wrong => "That code is not right.",
                VerifyOutcome.NoTriesLeft => "No tries left. Ask for a new code.",
                _ => "That code has expired. Ask for a new code.",
            },
        };
        problem.Extensions["code"] = result.Outcome switch
        {
            VerifyOutcome.Wrong => "wrong",
            VerifyOutcome.NoTriesLeft => "no_tries_left",
            _ => "expired",
        };
        return new ObjectResult(problem) { StatusCode = StatusCodes.Status401Unauthorized };
    }
}
