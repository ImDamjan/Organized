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
}
