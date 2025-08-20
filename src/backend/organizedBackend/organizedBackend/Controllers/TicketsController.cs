using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Services;
using System.Security.Claims;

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

        [Authorize]
        [HttpPost("purchase")]
        public async Task<IActionResult> Purchase([FromBody] PurchaseCartDto dto)
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                    return Unauthorized(new { message = "User ID not found in token." });

                dto.UserId = userId;

                var ticketIds = await _ticketService.PurchaseCartAsync(dto);
                return Ok(new { ticketIds });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

    }

}

