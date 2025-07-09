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
        var token = await _userService.LoginAsync(dto);
        if (token == null) return Unauthorized("Invalid credentials");

        return Ok(new { token });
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




}
