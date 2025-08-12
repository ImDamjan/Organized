using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using Microsoft.AspNetCore.Authorization;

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

            return Ok(new { message = "Login successful" });
        }
        catch (Exception ex)
        {
            return Unauthorized(ex.Message);
        }
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        // Remove the JWT cookie by setting it to expire immediately
        Response.Cookies.Append("jwt", "", new CookieOptions
        {
            HttpOnly = true,
            Secure = true, // Set to true if using HTTPS
            SameSite = SameSiteMode.Strict,
            Expires = DateTimeOffset.UtcNow.AddDays(-1) // Expire the cookie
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

        return Ok(new { isLoggedIn = true, email });
    }

    [Authorize]
    [HttpPut("update")]
    public async Task<IActionResult> UpdateUser([FromBody] UpdateUserDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized("User not authenticated.");

        try
        {
            await _userService.UpdateUserAsync(email, dto);
            return Ok(new { message = "User information updated successfully." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [Authorize]
    [HttpPut("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized("User not authenticated.");

        try
        {
            await _userService.ChangePasswordAsync(email, dto);
            return Ok(new { message = "Password changed successfully." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetUserInfo()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized("User not authenticated.");

        try
        {
            var users = await _userService.GetAllUsersAsync();
            var user = users.FirstOrDefault(u => u.Email == email);

            if (user == null)
                return NotFound("User not found.");

            var userInfo = new
            {
                ime = user.Ime,
                prezime = user.Prezime,
                brojTelefona = user.Telefon,
                email = user.Email,
                profilna = user.Profilna 
            };

            return Ok(userInfo);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
