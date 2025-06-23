using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;

[ApiController]
[Route("/[controller]")]
public class EventsController : ControllerBase
{
    private readonly IEventService _eventService;

    public EventsController(IEventService eventService)
    {
        _eventService = eventService;
    }

    [HttpGet]
    public async Task<ActionResult<List<Event>>> Get()
    {
        var events = await _eventService.GetAllAsync();
        return Ok(events);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Event>> GetById(string id)
    {
        var ev = await _eventService.GetByIdAsync(id);
        if (ev == null) return NotFound();
        return Ok(ev);
    }

    [HttpPost]
    public async Task<IActionResult> Create(Event ev)
    {
        await _eventService.CreateAsync(ev);
        return CreatedAtAction(nameof(GetById), new { id = ev.Id }, ev);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, Event updated)
    {
        updated.Id = id;
        var updatedSuccessfully = await _eventService.UpdateAsync(id, updated);
        if (!updatedSuccessfully) return NotFound();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var deletedSuccessfully = await _eventService.DeleteAsync(id);
        if (!deletedSuccessfully) return NotFound();
        return NoContent();
    }

    [HttpGet("filter")]
    public async Task<ActionResult<List<FilteredEventDto>>> GetFiltered(
        [FromQuery(Name = "categories")] string? categories,
        [FromQuery] string? city,
        [FromQuery] DateTime? date,
        [FromQuery] string? searchValue)
    {
        var categoriesList = string.IsNullOrWhiteSpace(categories)
            ? new List<string>()
            : categories.Split(',', System.StringSplitOptions.RemoveEmptyEntries | System.StringSplitOptions.TrimEntries).ToList();

        var filter = new EventFiltersDto
        {
            Categories = categoriesList,
            City = city ?? string.Empty,
            Date = date ?? default,
            SearchValue = searchValue ?? string.Empty
        };

        var filteredEvents = await _eventService.GetFilteredEventsAsync(filter);
        return Ok(filteredEvents);
    }
}
