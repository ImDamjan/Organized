using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using System.Text.Json;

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
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Create([FromForm] EventFormDataDto form)
    {
        if (form.Image == null || string.IsNullOrEmpty(form.EventData))
            return BadRequest("Image and event data are required.");

        var options = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };
        var ev = JsonSerializer.Deserialize<Event>(form.EventData, options);
        if (ev == null)
            return BadRequest("Invalid event data.");

        var objectId = MongoDB.Bson.ObjectId.GenerateNewId().ToString();
        ev.Id = objectId;

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "eventImages");
        if (!Directory.Exists(uploadsFolder))
            Directory.CreateDirectory(uploadsFolder);

        var fileExtension = Path.GetExtension(form.Image.FileName);
        var uniqueFileName = $"{objectId}{fileExtension}";
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await form.Image.CopyToAsync(stream);
        }

        ev.Image = Path.Combine("eventImages", uniqueFileName).Replace("\\", "/");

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
        [FromQuery] string? searchValue,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10)
    {
        var categoriesList = string.IsNullOrWhiteSpace(categories)
            ? new List<string>()
            : categories.Split(',', System.StringSplitOptions.RemoveEmptyEntries | System.StringSplitOptions.TrimEntries).ToList();

        var filter = new EventFiltersDto
        {
            Categories = categoriesList,
            City = city ?? string.Empty,
            Date = date ?? default,
            SearchValue = searchValue ?? string.Empty,
            PageNumber = pageNumber,
            PageSize = pageSize
        };

        var filteredEvents = await _eventService.GetFilteredEventsAsync(filter);
        return Ok(filteredEvents);
    }
}
