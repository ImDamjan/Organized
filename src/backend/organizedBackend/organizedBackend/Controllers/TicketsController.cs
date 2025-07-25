using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using organizedBackend.Interfaces;
using organizedBackend.Services;
using organizedBackend.DTOs;

namespace organizedBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TicketController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketController(ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> RegisterTicket([FromBody] RegisterTicketDto dto)
        {
            try
            {
                var ticketId = await _ticketService.RegisterUserForEventAsync(dto.UserId, dto.EventId, dto.TicketTypeId);
                return Ok(new { ticketId });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetTicketsForUser(string userId)
        {
            var tickets = await _ticketService.GetTicketsForUserAsync(userId);
            return Ok(tickets);
        }

        [HttpGet("event/{eventId}")]
        public async Task<IActionResult> GetTicketsForEvent(string eventId)
        {
            var tickets = await _ticketService.GetTicketsForEventAsync(eventId);
            return Ok(tickets);
        }
    }

}

