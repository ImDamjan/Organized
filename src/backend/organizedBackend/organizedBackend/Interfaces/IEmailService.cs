using organizedBackend.DTOs;

namespace organizedBackend.Interfaces
{
    public interface IEmailService
    {
        Task SendEmailAsync(EmailDto email);
    }
}
