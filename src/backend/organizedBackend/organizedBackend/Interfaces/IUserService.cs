using organizedBackend.DTOs;

public interface IUserService
{
    Task<string> RegisterAsync(RegisterDto dto);
    Task<(string token, bool isPosetilac)> LoginAsync(LoginDto dto); // Changed return type
    Task ResetPasswordAsync(ResetPasswordDto dto);
    Task SendResetPasswordTokenAsync(string email);
    Task<List<User>> GetAllUsersAsync();
    Task<bool> AddToWallet(string userId, decimal amount);
    Task<bool> SubtractFromWallet(string userId, decimal amount);

}
