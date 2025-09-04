using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Models;
using organizedBackend.Services;
using System.Security.Claims;

namespace organizedBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TicketController : ControllerBase
    {
        private readonly ITicketService _ticketService;
        private readonly ITicketTypeService _ticketTypeService;

        public TicketController(ITicketService ticketService, ITicketTypeService ticketTypeService)
        {
            _ticketService = ticketService;
            _ticketTypeService = ticketTypeService;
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

        [Authorize]
        [HttpGet("user-event-tickets")]
        public async Task<IActionResult> GetUserTicketsForEvent(string eventId)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId) || string.IsNullOrEmpty(eventId))
                return BadRequest("Nedostaje userId ili eventId.");

            var tickets = await _ticketService.GetTicketsForUserAndEventAsync(userId, eventId);

            // Dohvati sve tipove karata za ovaj event
            var ticketTypeIds = tickets.Select(t => t.TicketTypeId).Distinct().ToList();
            var ticketTypes = await _ticketTypeService.GetTicketTypesByIdsAsync(ticketTypeIds);

            var result = tickets.Select(t => new {
                ticketId = t.Id,
                ticketTypeId = t.TicketTypeId, // <-- OVO VRATI!
                qrCode = t.QrCode
            }).ToList();

            return Ok(result);
        }

    }

}

