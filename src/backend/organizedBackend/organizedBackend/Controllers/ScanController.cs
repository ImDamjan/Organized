using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using organizedBackend.Interfaces;
using organizedBackend.Models;
using organizedBackend.Services;

namespace organizedBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ScanController : ControllerBase
    {
        private readonly TicketService _ticketService;

        public ScanController(TicketService ticketService)
        {
            _ticketService = ticketService;
        }

        [HttpPost("scan/{id}")]
        public async Task<IActionResult> ScanTicket(string id)
        {
            var ticket = await _ticketService.GetTicketByIdAsync(id);
            if (ticket == null)
            {
                return NotFound(new { message = "Karta ne postoji." });
            }

            if (ticket.IsUsed)
            {
                return BadRequest(new { message = "Karta je već iskorišćena." });
            }

            ticket.IsUsed = true;
            await _ticketService.MarkTicketAsUsedAsync(id);

            return Ok(new { message = "Karta uspešno validirana.", ticketId = ticket.Id });
        }
    }


}
