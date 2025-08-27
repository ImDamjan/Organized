using organizedBackend.DTOs;
using organizedBackend.Models;

namespace organizedBackend.Interfaces
{
    public interface IEmailService
    {
        Task SendEmailAsync(EmailDto email);
        Task SendTicketsEmailAsync(string toEmail, string subject, string body, List<Ticket> tickets);

    }
}
