using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using System.Net;
using System.Net.Mail;

namespace organizedBackend.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }
        public async Task SendEmailAsync(EmailDto email)
        {
                var smtpClient = new SmtpClient(_config["EmailSettings:SmtpServer"])
            {
                Port = int.Parse(_config["EmailSettings:Port"]),
                Credentials = new NetworkCredential(
                    _config["EmailSettings:Username"],
                    _config["EmailSettings:Password"]
                ),
                EnableSsl = true,
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(_config["EmailSettings:SenderEmail"], _config["EmailSettings:SenderName"]),
                Subject = email.Subject,
                Body = email.Body,
                IsBodyHtml = true,
            };

            mailMessage.To.Add(email.To);

            await smtpClient.SendMailAsync(mailMessage);
        }
    }
}
