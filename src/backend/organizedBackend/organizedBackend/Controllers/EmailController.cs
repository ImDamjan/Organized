using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Models;

namespace organizedBackend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmailController : ControllerBase
    {
        private readonly IEmailService _emailService;
        private readonly ITicketService _ticketService; // ✅ Dodaj ticket servis

        public EmailController(IEmailService emailService, ITicketService ticketService)
        {
            _emailService = emailService;
            _ticketService = ticketService; // ✅ Injektuj
        }

        [HttpPost("send-ticket")]
        public async Task<IActionResult> SendTicket([FromBody] SendTicketEmailDto dto)
        {
            if (string.IsNullOrEmpty(dto.ToEmail) || dto.TicketIds == null || dto.TicketIds.Count == 0)
                return BadRequest("ToEmail i TicketIds su obavezni.");

            try
            {
                // Dohvati Ticket objekte iz baze
                var tickets = new List<Ticket>();
                foreach (var id in dto.TicketIds)
                {
                    var ticket = await _ticketService.GetTicketByIdAsync(id);
                    if (ticket != null) tickets.Add(ticket);
                }

                if (tickets.Count == 0)
                    return BadRequest("Nijedna karta nije pronađena.");

                await _emailService.SendTicketsEmailAsync(dto.ToEmail, dto.Subject, dto.Body, tickets);
                return Ok(new { message = "Mejl sa kartom uspešno poslat!" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
