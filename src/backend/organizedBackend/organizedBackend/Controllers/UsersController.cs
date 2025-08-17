using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

[ApiController]
[Route("[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        try
        {
            var token = await _userService.RegisterAsync(dto);
            return Ok(new { token });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        try
            {
                var result = await _userService.LoginAsync(dto);
                if (result.token == null) return Unauthorized("Invalid credentials");

                // Set the JWT token as a cookie
                Response.Cookies.Append("jwt", result.token, new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true, // Set to true if using HTTPS
                    SameSite = SameSiteMode.Strict,
                    Expires = DateTimeOffset.UtcNow.AddDays(1)
                });

                return Ok(new { message = "Login successful", isPosetilac = result.isPosetilac });
            }
            catch (Exception ex)
            {
                return Unauthorized(ex.Message);
            }
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        Response.Cookies.Append("jwt", "", new CookieOptions
        {
            HttpOnly = true,
            Secure = true, // Set to true if using HTTPS
            SameSite = SameSiteMode.Strict,
            Expires = DateTimeOffset.UtcNow.AddDays(-1)
        });

        return Ok(new { message = "Logout successful" });
    }

    [Authorize(Policy ="Organizatori")]
    [HttpGet("test-autorizacija")]
    public IActionResult TestRuta()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        return Ok($"Pozdrav, organizatore! Pristup odobren za: {email}");
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { poruka = "Nevalidan unos." });

        try
        {
            await _userService.ResetPasswordAsync(dto);

            return Ok(new
            {
                poruka = "Lozinka je uspešno promenjena."
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new
            {
                greska = ex.Message
            });
        }
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
    {
        if (string.IsNullOrEmpty(dto.Email))
            return BadRequest(new { poruka = "Email je obavezan." });

        try
        {
            await _userService.SendResetPasswordTokenAsync(dto.Email);

            return Ok(new
            {
                poruka = "Poslat je email sa instrukcijama za reset lozinke."
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { greska = ex.Message });
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetAllUsers()
    {
        try
        {
            var users = await _userService.GetAllUsersAsync();
            return Ok(users);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { greska = ex.Message });
        }
    }

    [Authorize]
    [HttpGet("verify-login")]
    public IActionResult VerifyLogin()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        var isPosetilacClaim = User.FindFirst("IsPosetilac")?.Value;
        bool isPosetilac = false;
        if (!string.IsNullOrEmpty(isPosetilacClaim))
        {
            bool.TryParse(isPosetilacClaim, out isPosetilac);
        }
        return Ok(new { isLoggedIn = true, email, isPosetilac });
    }

    // Changed: no userId in route, use JWT claim instead
    [Authorize]
    [HttpPost("wallet/add")]
    public async Task<IActionResult> AddFunds([FromBody] WalletAmountDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
            return Unauthorized(new { message = "User ID not found in token." });

        var success = await _userService.AddToWallet(userId, dto.Amount);
        if (!success) return BadRequest("Dodavanje nije uspelo.");
        return Ok("Dodato na novčanik.");
    }

    // Changed: no userId in route, use JWT claim instead
    [Authorize]
    [HttpPost("wallet/subtract")]
    public async Task<IActionResult> SubtractFunds([FromBody] WalletAmountDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
            return Unauthorized(new { message = "User ID not found in token." });

        var success = await _userService.SubtractFromWallet(userId, dto.Amount);
        if (!success) return BadRequest("Nema dovoljno sredstava.");
        return Ok("Novac skinut sa novčanika.");
    }

    [Authorize]
    [HttpGet("wallet")]
    public async Task<IActionResult> GetWalletBalance()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
            return Unauthorized(new { message = "User ID not found in token." });

        var balance = await _userService.GetWalletBalanceAsync(userId);
        return Ok(new { balance });
    }
}
