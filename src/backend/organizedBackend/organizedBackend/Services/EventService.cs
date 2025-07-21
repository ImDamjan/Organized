using MongoDB.Driver;
using organizedBackend.DTOs;
using organizedBackend.Models;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Linq;

public class EventService : IEventService
{
    private readonly IMongoCollection<Event> _eventsCollection;

    public EventService(IMongoClient mongoClient)
    {
        var database = mongoClient.GetDatabase(Environment.GetEnvironmentVariable("MONGO_DATABASE_NAME"));
        _eventsCollection = database.GetCollection<Event>(Environment.GetEnvironmentVariable("MONGO_EVENTS_COLLECTION"));
    }

    public async Task<List<Event>> GetAllAsync()
    {
        return await _eventsCollection.Find(_ => true).ToListAsync();
    }

    public async Task<Event?> GetByIdAsync(string id)
    {
        return await _eventsCollection.Find(e => e.Id == id).FirstOrDefaultAsync();
    }

    public async Task CreateAsync(Event ev)
    {
        await _eventsCollection.InsertOneAsync(ev);
    }

    public async Task<bool> UpdateAsync(string id, Event updated)
    {
        var result = await _eventsCollection.ReplaceOneAsync(e => e.Id == id, updated);
        return result.MatchedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var result = await _eventsCollection.DeleteOneAsync(e => e.Id == id);
        return result.DeletedCount > 0;
    }

    public async Task<List<FilteredEventDto>> GetFilteredEventsAsync(EventFiltersDto filter)
    {
        var filterBuilder = Builders<Event>.Filter;
        var filterDefinition = filterBuilder.Empty;

        if (filter.Categories != null && filter.Categories.Count > 0)
        {
            filterDefinition &= filterBuilder.All(e => e.Kategorije, filter.Categories);
        }

        if (filter.Cities != null && filter.Cities.Count > 0)
        {
            filterDefinition &= filterBuilder.In(e => e.Grad, filter.Cities);
        }

        if (filter.DatumOd.HasValue && filter.DatumDo.HasValue)
        {
            filterDefinition &= filterBuilder.And(
                filterBuilder.Lte(e => e.DatumPocetka, filter.DatumDo.Value),
                filterBuilder.Gte(e => e.DatumZavrsetka, filter.DatumOd.Value)
            );
        }
        else if (filter.DatumOd.HasValue)
        {
            filterDefinition &= filterBuilder.Gte(e => e.DatumZavrsetka, filter.DatumOd.Value);
        }
        else if (filter.DatumDo.HasValue)
        {
            filterDefinition &= filterBuilder.Lte(e => e.DatumPocetka, filter.DatumDo.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.SearchValue))
        {
            var regex = new MongoDB.Bson.BsonRegularExpression(filter.SearchValue, "i");
            filterDefinition &= filterBuilder.Or(
                filterBuilder.Regex(e => e.Name, regex),
                filterBuilder.Regex(e => e.Opis, regex),
                filterBuilder.Regex(e => e.Grad, regex)
            );
        }

        int skip = (filter.PageNumber - 1) * filter.PageSize;
        var events = await _eventsCollection
            .Find(filterDefinition)
            .Skip(skip)
            .Limit(filter.PageSize)
            .ToListAsync();

        return events.Select(e => new FilteredEventDto
        {
            Id = e.Id,
            Name = e.Name,
            Image = e.Image,
            BrojPrijavljenih = e.BrojPrijavljenih,
            Grad = e.Grad,
            Opis = e.Opis,
            DatumPocetka = e.DatumPocetka,
            Kategorije = e.Kategorije ?? new List<string>()
        }).ToList();
    }

    public async Task<List<MyEventDto>> GetEventsForUserByEmailAsync(string email)
    {
        // Get userId from email
        var db = _eventsCollection.Database;
        var usersCollection = db.GetCollection<User>(Environment.GetEnvironmentVariable("MONGO_USERS_COLLECTION"));
        var user = await usersCollection.Find(u => u.Email == email).FirstOrDefaultAsync();
        if (user == null)
            return new List<MyEventDto>();

        var userId = user.Id;

        // Get tickets for userId
        var ticketsCollection = db.GetCollection<Ticket>(Environment.GetEnvironmentVariable("MONGO_TICKETS_COLLECTION"));
        var tickets = await ticketsCollection.Find(t => t.UserId == userId).ToListAsync();

        var eventIds = tickets.Select(t => t.EventId).Distinct().ToList();
        var events = await _eventsCollection.Find(e => eventIds.Contains(e.Id)).ToListAsync();
        var today = DateTime.UtcNow;

        return events.Select(e => new MyEventDto
        {
            EventId = e.Id,
            EventName = e.Name,
            EndDate = e.DatumZavrsetka,
            IsActive = e.DatumZavrsetka > today,
            RegisteredCount = e.BrojPrijavljenih
        }).ToList();
    }

    public async Task<List<MyEventDto>> GetEventsByOwnerIdAsync(string ownerId)
    {
        var events = await _eventsCollection.Find(e => e.OwnerId == ownerId).ToListAsync();
        return events.Select(e => new MyEventDto
        {
            EventId = e.Id,
            EventName = e.Name,
            EndDate = e.DatumZavrsetka,
            IsActive = e.DatumZavrsetka > DateTime.UtcNow,
            RegisteredCount = e.BrojPrijavljenih
        }).ToList();
    }

    public async Task<IEnumerable<string>> GetAllCitiesAsync()
    {
        var cities = await _eventsCollection.DistinctAsync<string>("Grad", FilterDefinition<Event>.Empty);
        return await cities.ToListAsync();
    }
}
