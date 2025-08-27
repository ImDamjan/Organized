using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Models;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Png;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;
using System.Net;
using System.Net.Mail;
using ZXing;
using ZXing.Common;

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

        public async Task SendTicketsEmailAsync(string to, string subject, string body, List<Ticket> tickets)
        {
            if (string.IsNullOrEmpty(to)) throw new ArgumentException("Recipient email is required.", nameof(to));
            if (tickets == null || tickets.Count == 0) throw new ArgumentException("At least one ticket is required.", nameof(tickets));

            var mailMessage = new MailMessage
            {
                From = new MailAddress(_config["EmailSettings:SenderEmail"], _config["EmailSettings:SenderName"]),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            mailMessage.To.Add(to);

            foreach (var ticket in tickets)
            {
                // ako si već generisao QR i čuvaš ga u bazi kao Base64 (ticket.QrCode)
                var qrBytes = Convert.FromBase64String(ticket.QrCode);
                var ms = new MemoryStream(qrBytes);

                var attachment = new Attachment(ms, $"ticket-{ticket.Id}.png", "image/png");
                mailMessage.Attachments.Add(attachment);
            }

            using var smtpClient = new SmtpClient(_config["EmailSettings:SmtpServer"], int.Parse(_config["EmailSettings:Port"]))
            {
                Credentials = new NetworkCredential(
                    _config["EmailSettings:Username"],
                    _config["EmailSettings:Password"]
                ),
                EnableSsl = true
            };

            await smtpClient.SendMailAsync(mailMessage);

            mailMessage.Dispose();
        }


    }
}
