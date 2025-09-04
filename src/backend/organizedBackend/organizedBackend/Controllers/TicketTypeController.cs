using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Models;
using System.Threading.Tasks;

namespace organizedBackend.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class TicketTypesController : ControllerBase
    {
        private readonly ITicketTypeService _ticketTypeService;

        public TicketTypesController(ITicketTypeService ticketTypeService)
        {
            _ticketTypeService = ticketTypeService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateTicketType(CreateTicketTypeDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var created = await _ticketTypeService.CreateTicketTypeAsync(dto);
                return CreatedAtAction(nameof(GetTicketTypeById), new { id = created.Id }, created);
            }
            catch (System.Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTicketTypeById(string id)
        {
            var ticketType = await _ticketTypeService.GetByIdAsync(id);
            if (ticketType == null)
                return NotFound();

            return Ok(ticketType);
        }

        [HttpGet]
        public async Task<ActionResult<List<TicketType>>> GetAllTicketTypes()
        {
            var ticketTypes = await _ticketTypeService.GetAllTicketTypesAsync();
            return Ok(ticketTypes);
        }

        [HttpPost("names-by-ids")]
        public async Task<IActionResult> GetTicketTypeNamesByIds([FromBody] TicketTypeIdsDto dto)
        {
            if (dto?.TicketTypeIds == null || dto.TicketTypeIds.Count == 0)
                return BadRequest("Lista ID-jeva je prazna.");

            var ticketTypes = await _ticketTypeService.GetTicketTypesByIdsAsync(dto.TicketTypeIds);

            // Vrati mapu id -> naziv
            var result = ticketTypes.ToDictionary(t => t.Id, t => t.Naziv);

            return Ok(result);
        }
    }
}
