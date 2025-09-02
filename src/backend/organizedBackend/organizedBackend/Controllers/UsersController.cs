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
            Response.Cookies.Append("jwt", token, new CookieOptions
            {
                HttpOnly = true,
                Secure = false, // stavi true na produkciji sa HTTPS
                SameSite = SameSiteMode.Lax,
                Expires = DateTimeOffset.UtcNow.AddDays(1)
            });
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
                Response.Cookies.Append("jwt", result.token, new CookieOptions
                {
                    HttpOnly = true,
                    Secure = false,
                    SameSite = SameSiteMode.Lax,
                    Expires = DateTimeOffset.UtcNow.AddDays(1)
                });
                
                
                bool wantsToken = Request.Headers.TryGetValue("X-Return-Token", out var h) && h == "1";
                if (wantsToken)
                    return Ok(new { token = result.token, isPosetilac = result.isPosetilac });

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
        Response.Cookies.Append("jwt", "", new CookieOptions
        {
            HttpOnly = true,
            Secure = false,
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
    public async Task<IActionResult> VerifyLogin()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        var isPosetilacClaim = User.FindFirst("IsPosetilac")?.Value;

        if (string.IsNullOrEmpty(email))
            return Unauthorized(new { message = "User not authenticated." });

        try
        {
            var users = await _userService.GetAllUsersAsync();
            var user = users.FirstOrDefault(u => u.Email == email);

            if (user == null)
                return NotFound(new { message = "User not found." });

            // Check if the profile image exists
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            var profileImagePath = Path.Combine(uploadsFolder, user.Profilna ?? string.Empty);
            var defaultImagePath = Path.Combine("profileImages", "defaultUserIcon.svg").Replace("\\", "/");

            var profileImage = System.IO.File.Exists(profileImagePath)
                ? user.Profilna
                : defaultImagePath;

            return Ok(new
            {
                isLoggedIn = true,
                email,
                profileImage
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [Authorize]
    [HttpPut("update")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateUser([FromForm] string ime, [FromForm] string prezime, [FromForm] string telefon, IFormFile? profileImage)
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized("User not authenticated.");

        try
        {
            string? profileImagePath = null;

            // Handle profile image upload
            if (profileImage != null)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "profileImages");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var fileExtension = Path.GetExtension(profileImage.FileName);
                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await profileImage.CopyToAsync(stream);
                }

                profileImagePath = Path.Combine("profileImages", uniqueFileName).Replace("\\", "/");
            }

            // Update user information
            var dto = new UpdateUserDto
            {
                Ime = ime,
                Prezime = prezime,
                Telefon = telefon
            };

            // Pass the new profile image path to the service
            await _userService.UpdateUserAsync(email, dto, profileImagePath);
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

            // Check if the profile image exists
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            var profileImagePath = Path.Combine(uploadsFolder, user.Profilna ?? string.Empty);
            var defaultImagePath = Path.Combine("profileImages", "defaultUserIcon.svg").Replace("\\", "/");

            var profileImage = System.IO.File.Exists(profileImagePath)
                ? user.Profilna
                : defaultImagePath;

            var userInfo = new
            {
                ime = user.Ime,
                prezime = user.Prezime,
                brojTelefona = user.Telefon,
                email = user.Email,
                profilna = profileImage
            };

            return Ok(userInfo);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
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
