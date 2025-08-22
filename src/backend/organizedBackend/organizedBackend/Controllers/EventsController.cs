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

        // Get ticket types (karte) for this event with all properties
        var allTicketTypes = await _ticketTypeService.GetAllTicketTypesAsync();
        var karte = allTicketTypes
            .Where(tt => tt.EventId == ev.Id)
            .Select(ticket => new 
            {
                id = ticket.Id, // Using lowercase id as requested
                naziv = ticket.Naziv,
                cena = ticket.Cena,
                opis = ticket.Opis,
                maxKolicina = ticket.MaxKolicina,
                vaziOd = ticket.VaziOd,
                vaziDo = ticket.VaziDo,
                trenutnoRezervisano = ticket.TrenutnoRezervisano
            })
            .ToList();

        // Build response with eventImage, owner, and karte
        var response = new
        {
            id = ev.Id,
            owner = ownerObj,
            name = ev.Name,
            eventImage = ev.Image,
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

        using var doc = JsonDocument.Parse(form.EventData);
        var root = doc.RootElement;

        // Validate required fields
        if (!root.TryGetProperty("name", out var nameProp) || string.IsNullOrWhiteSpace(nameProp.GetString()))
            return BadRequest("Name is required.");

        if (!root.TryGetProperty("datumPocetka", out var datumPocetkaProp) || string.IsNullOrWhiteSpace(datumPocetkaProp.GetString()))
            return BadRequest("datumPocetka is required.");
        if (!DateTime.TryParse(datumPocetkaProp.GetString(), out _))
            return BadRequest("datumPocetka must be a valid date.");

        if (!root.TryGetProperty("datumZavrsetka", out var datumZavrsetkaProp) || string.IsNullOrWhiteSpace(datumZavrsetkaProp.GetString()))
            return BadRequest("datumZavrsetka is required.");

        if (!DateTime.TryParse(datumZavrsetkaProp.GetString(), out _))
            return BadRequest("datumZavrsetka must be a valid date.");

        if (!root.TryGetProperty("organizator", out var organizatorProp) || string.IsNullOrWhiteSpace(organizatorProp.GetString()))
            return BadRequest("organizator is required.");

        if (!root.TryGetProperty("adresa", out var adresaProp) || adresaProp.ValueKind != JsonValueKind.Array || adresaProp.GetArrayLength() == 0)
            return BadRequest("adresa is required.");

        if (!root.TryGetProperty("opis", out var opisProp) || string.IsNullOrWhiteSpace(opisProp.GetString()))
            return BadRequest("opis is required.");

        // Validate sadrzaj -> stand
        if (root.TryGetProperty("sadrzaj", out var sadrzajProp) && sadrzajProp.ValueKind == JsonValueKind.Array)
        {
            foreach (var sadrzajItem in sadrzajProp.EnumerateArray())
            {
                if (!sadrzajItem.TryGetProperty("stand", out var standProp) || standProp.ValueKind != JsonValueKind.Array || standProp.GetArrayLength() == 0)
                {
                    return BadRequest("Each object in sadrzaj must have a non-empty stand array if sadrzaj is provided.");
                }
            }
        }

        // Existing logic for extracting ticket types and deserializing event
        List<TicketType>? ticketTypes = null;
        if (root.TryGetProperty("karte", out var karteElement) && karteElement.ValueKind == JsonValueKind.Array)
        {
            ticketTypes = JsonSerializer.Deserialize<List<TicketType>>(karteElement.GetRawText(), options);
        }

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

    [Authorize]
    [HttpPut("{id}")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Update(string id, [FromForm] EventFormDataDto form)
    {
        if (form.Image == null && string.IsNullOrEmpty(form.EventData))
            return BadRequest("Image or event data is required.");

        var options = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };

        using var doc = JsonDocument.Parse(form.EventData);
        var root = doc.RootElement;

        // Validate required fields
        if (!root.TryGetProperty("name", out var nameProp) || string.IsNullOrWhiteSpace(nameProp.GetString()))
            return BadRequest("Name is required.");

        if (!root.TryGetProperty("datumPocetka", out var datumPocetkaProp) || string.IsNullOrWhiteSpace(datumPocetkaProp.GetString()))
            return BadRequest("datumPocetka is required.");
        if (!DateTime.TryParse(datumPocetkaProp.GetString(), out _))
            return BadRequest("datumPocetka must be a valid date.");

        if (!root.TryGetProperty("datumZavrsetka", out var datumZavrsetkaProp) || string.IsNullOrWhiteSpace(datumZavrsetkaProp.GetString()))
            return BadRequest("datumZavrsetka is required.");
        if (!DateTime.TryParse(datumZavrsetkaProp.GetString(), out _))
            return BadRequest("datumZavrsetka must be a valid date.");

        if (!root.TryGetProperty("organizator", out var organizatorProp) || string.IsNullOrWhiteSpace(organizatorProp.GetString()))
            return BadRequest("organizator is required.");

        if (!root.TryGetProperty("adresa", out var adresaProp) || adresaProp.ValueKind != JsonValueKind.Array || adresaProp.GetArrayLength() == 0)
            return BadRequest("adresa is required.");

        if (!root.TryGetProperty("opis", out var opisProp) || string.IsNullOrWhiteSpace(opisProp.GetString()))
            return BadRequest("opis is required.");

        // Deserialize event data
        var eventJsonWithoutKarte = new Dictionary<string, JsonElement>();
        foreach (var prop in root.EnumerateObject())
        {
            if (prop.Name != "karte")
                eventJsonWithoutKarte[prop.Name] = prop.Value;
        }
        var cleanEventJson = JsonSerializer.Serialize(eventJsonWithoutKarte);

        var updatedEvent = JsonSerializer.Deserialize<Event>(cleanEventJson, options);
        if (updatedEvent == null)
            return BadRequest("Invalid event data.");

        // Fetch the existing event
        var existingEvent = await _eventService.GetByIdAsync(id);
        if (existingEvent == null)
            return NotFound("Event not found.");

        // Update fields
        existingEvent.Name = updatedEvent.Name;
        existingEvent.Organizator = updatedEvent.Organizator;
        existingEvent.DatumPocetka = updatedEvent.DatumPocetka;
        existingEvent.DatumZavrsetka = updatedEvent.DatumZavrsetka;
        existingEvent.Adresa = updatedEvent.Adresa;
        existingEvent.Opis = updatedEvent.Opis;
        existingEvent.Grad = updatedEvent.Grad;
        existingEvent.Drzava = updatedEvent.Drzava;
        existingEvent.Kategorije = updatedEvent.Kategorije;
        existingEvent.Raspored = updatedEvent.Raspored;
        existingEvent.Sadrzaj = updatedEvent.Sadrzaj;
        existingEvent.MaxPosetilaca = updatedEvent.MaxPosetilaca;

        // Handle image update
        if (form.Image != null)
        {
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "eventImages");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var fileExtension = Path.GetExtension(form.Image.FileName);
            var uniqueFileName = $"{id}{fileExtension}";
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await form.Image.CopyToAsync(stream);
            }

            existingEvent.Image = Path.Combine("eventImages", uniqueFileName).Replace("\\", "/");
        }

        // Handle gallery images
        var galleryUploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "eventImages");

        // Delete existing gallery images
        if (existingEvent.Galerija != null)
        {
            foreach (var galleryImage in existingEvent.Galerija)
            {
                var galleryImagePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", galleryImage);
                if (System.IO.File.Exists(galleryImagePath))
                {
                    System.IO.File.Delete(galleryImagePath);
                }
            }
        }

        // Save new gallery images
        existingEvent.Galerija = new List<string>();
        var galleryImages = new List<IFormFile?> { form.Image1, form.Image2, form.Image3, form.Image4 };

        for (int i = 0; i < galleryImages.Count; i++)
        {
            var img = galleryImages[i];
            if (img != null)
            {
                var ext = Path.GetExtension(img.FileName);
                var galleryFileName = $"{id}_gallery_{i + 1}{ext}";
                var galleryFilePath = Path.Combine(galleryUploadsFolder, galleryFileName);

                using (var stream = new FileStream(galleryFilePath, FileMode.Create))
                {
                    await img.CopyToAsync(stream);
                }

                existingEvent.Galerija.Add(Path.Combine("eventImages", galleryFileName).Replace("\\", "/"));
            }
        }

        // Update the event in the database
        var updatedSuccessfully = await _eventService.UpdateAsync(id, existingEvent);
        if (!updatedSuccessfully)
            return StatusCode(500, "Failed to update the event.");

        return Ok(new { message = "Event updated successfully." });
    }
    
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        // Extract the email of the authenticated user from the JWT
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized(new { message = "User not authenticated." });

        try
        {
            // Fetch the event to check ownership
            var ev = await _eventService.GetByIdAsync(id);
            if (ev == null)
                return NotFound(new { message = "Event not found." });

            // Fetch the user to verify ownership
            var users = await _userService.GetAllUsersAsync();
            var user = users.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return Unauthorized(new { message = "User not found." });

            // Check if the authenticated user is the owner of the event
            if (ev.OwnerId != user.Id)
                return Forbid("You are not authorized to delete this event.");

            // Proceed with deletion
            var deletedSuccessfully = await _eventService.DeleteAsync(id);
            if (!deletedSuccessfully)
                return StatusCode(500, new { message = "Failed to delete the event." });

            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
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

        var users = await _userService.GetAllUsersAsync();
        var user = users.FirstOrDefault(u => u.Email == email);
        if (user == null)
            return Unauthorized();

        var organized = await _eventService.GetEventsByOwnerIdAsync(user.Id!);
        var registered = await _eventService.GetEventsForUserByEmailAsync(email);

        return Ok(new
        {
            organized,
            registered
        });
    }


    [HttpGet("cities")]
    public IActionResult GetAllCities()
    {
        var cities = _cityCacheService.Cities;
        return Ok(cities);
    }
}
