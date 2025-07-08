
using organizedBackend.DTOs;

public interface IUserService
{
    Task<string> RegisterAsync(RegisterDto dto);
    Task<string> LoginAsync(LoginDto dto);
    Task ResetPasswordAsync(ResetPasswordDto dto);
    Task SendResetPasswordTokenAsync(string email);
    Task<List<User>> GetAllUsersAsync();


}
