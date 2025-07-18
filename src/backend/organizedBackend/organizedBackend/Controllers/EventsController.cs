using Microsoft.AspNetCore.Mvc;
using organizedBackend.DTOs;
using organizedBackend.Models;
using organizedBackend.Interfaces;
using organizedBackend.Services;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;

[ApiController]
[Route("/[controller]")]
public class EventsController : ControllerBase
{
    private readonly IEventService _eventService;
    private readonly ITicketTypeService _ticketTypeService;
    private readonly IUserService _userService;
    private readonly CityCacheService _cityCacheService;

    public EventsController(IEventService eventService, ITicketTypeService ticketTypeService, IUserService userService, CityCacheService cityCacheService)
    {
        _eventService = eventService;
        _ticketTypeService = ticketTypeService;
        _userService = userService;
        _cityCacheService = cityCacheService;
    }

    [HttpGet]
    public async Task<ActionResult<List<Event>>> Get()
    {
        var events = await _eventService.GetAllAsync();
        return Ok(events);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<object>> GetById(string id)
    {
        var ev = await _eventService.GetByIdAsync(id);
        if (ev == null) return NotFound();

        // Get owner info
        var users = await _userService.GetAllUsersAsync();
        var owner = users.FirstOrDefault(u => u.Id == ev.OwnerId);

        var ownerObj = owner == null
            ? null
            : new
            {
                name = $"{owner.Ime} {owner.Prezime}",
                profilePicture = owner.Profilna
            };

        // Get ticket types (karte) for this event
        var allTicketTypes = await _ticketTypeService.GetAllTicketTypesAsync();
        var karte = allTicketTypes.Where(tt => tt.EventId == ev.Id).ToList();

        // Build response with eventImage, owner, and karte
        var response = new
        {
            id = ev.Id,
            owner = ownerObj,
            name = ev.Name,
            eventImage = ev.Image, // renamed from image
            galerija = ev.Galerija,
            maxPosetilaca = ev.MaxPosetilaca,
            adresa = ev.Adresa,
            opis = ev.Opis,
            datumPocetka = ev.DatumPocetka,
            datumZavrsetka = ev.DatumZavrsetka,
            grad = ev.Grad,
            drzava = ev.Drzava,
            kategorije = ev.Kategorije,
            raspored = ev.Raspored,
            sadrzaj = ev.Sadrzaj,
            brojPrijavljenih = ev.BrojPrijavljenih,
            karte = karte
        };

        return Ok(response);
    }

    [Authorize]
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

        // Parse the raw JSON to extract tickets before deserializing to Event
        using var doc = JsonDocument.Parse(form.EventData);
        var root = doc.RootElement;

        // Extract ticket types from the JSON (adjust property name as needed)
        List<TicketType>? ticketTypes = null;
        if (root.TryGetProperty("karte", out var karteElement) && karteElement.ValueKind == JsonValueKind.Array)
        {
            ticketTypes = JsonSerializer.Deserialize<List<TicketType>>(karteElement.GetRawText(), options);
        }

        // Remove the "karte" property from the JSON before deserializing to Event
        var eventJsonWithoutKarte = new Dictionary<string, JsonElement>();
        foreach (var prop in root.EnumerateObject())
        {
            if (prop.Name != "karte")
                eventJsonWithoutKarte[prop.Name] = prop.Value;
        }
        var cleanEventJson = JsonSerializer.Serialize(eventJsonWithoutKarte);

        var ev = JsonSerializer.Deserialize<Event>(cleanEventJson, options);
        if (ev == null)
            return BadRequest("Invalid event data.");

        var objectId = MongoDB.Bson.ObjectId.GenerateNewId().ToString();
        ev.Id = objectId;

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "eventImages");
        if (!Directory.Exists(uploadsFolder))
            Directory.CreateDirectory(uploadsFolder);

        // Save main image
        var fileExtension = Path.GetExtension(form.Image.FileName);
        var uniqueFileName = $"{objectId}{fileExtension}";
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await form.Image.CopyToAsync(stream);
        }

        ev.Image = Path.Combine("eventImages", uniqueFileName).Replace("\\", "/");

        // Extract email from JWT
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized("Email not found in token.");

        // Find user by email and set OwnerId
        var users = await _userService.GetAllUsersAsync();
        var owner = users.FirstOrDefault(u => u.Email == email);
        if (owner == null || string.IsNullOrEmpty(owner.Id))
            return Unauthorized("User not found or invalid user ID.");

        ev.OwnerId = owner.Id;

        // Save up to 4 gallery images
        var galleryImages = new List<IFormFile?> { form.Image1, form.Image2, form.Image3, form.Image4 };
        ev.Galerija = new List<string>();

        for (int i = 0; i < galleryImages.Count; i++)
        {
            var img = galleryImages[i];
            if (img != null)
            {
                var ext = Path.GetExtension(img.FileName);
                var galleryFileName = $"{objectId}_gallery_{i + 1}{ext}";
                var galleryFilePath = Path.Combine(uploadsFolder, galleryFileName);

                using (var stream = new FileStream(galleryFilePath, FileMode.Create))
                {
                    await img.CopyToAsync(stream);
                }

                ev.Galerija.Add(Path.Combine("eventImages", galleryFileName).Replace("\\", "/"));
            }
        }

        if (ticketTypes != null)
        {
            foreach (var ticket in ticketTypes)
            {
                ticket.Id = MongoDB.Bson.ObjectId.GenerateNewId().ToString();
                ticket.EventId = ev.Id;
                await _ticketTypeService.CreateAsync(ticket);
            }
        }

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
        [FromQuery(Name = "cities")] string? cities,
        [FromQuery(Name = "datumOd")] DateTime? datumOd,
        [FromQuery(Name = "datumDo")] DateTime? datumDo,
        [FromQuery] string? searchValue,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10)
    {
        var categoriesList = string.IsNullOrWhiteSpace(categories)
            ? new List<string>()
            : categories.Split(',', System.StringSplitOptions.RemoveEmptyEntries | System.StringSplitOptions.TrimEntries).ToList();

        var citiesList = string.IsNullOrWhiteSpace(cities)
            ? new List<string>()
            : cities.Split(',', System.StringSplitOptions.RemoveEmptyEntries | System.StringSplitOptions.TrimEntries).ToList();

        var filter = new EventFiltersDto
        {
            Categories = categoriesList,
            Cities = citiesList,
            DatumOd = datumOd,
            DatumDo = datumDo,
            SearchValue = searchValue ?? string.Empty,
            PageNumber = pageNumber,
            PageSize = pageSize
        };

        var filteredEvents = await _eventService.GetFilteredEventsAsync(filter);
        return Ok(filteredEvents);
    }

    [Authorize]
    [HttpGet("my-events")]
    public async Task<IActionResult> GetMyEvents()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized();

        // Use GetAllUsersAsync to find the user by email
        var users = await _userService.GetAllUsersAsync();
        var user = users.FirstOrDefault(u => u.Email == email);
        if (user == null)
            return Unauthorized();

        // Organizer: return events they created
        if (!user.IsPosetilac)
        {
            var organizerEvents = await _eventService.GetEventsByOwnerIdAsync(user.Id!);
            return Ok(organizerEvents);
        }

        // Visitor: return events they registered for
        var registeredEvents = await _eventService.GetEventsForUserByEmailAsync(email);
        return Ok(registeredEvents);
    }

    [HttpGet("cities")]
    public IActionResult GetAllCities()
    {
        var cities = _cityCacheService.Cities;
        return Ok(cities);
    }
}
