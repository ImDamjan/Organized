using MongoDB.Driver;
using organizedBackend.DTOs;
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
        var builder = Builders<Event>.Filter;
        var filters = new List<FilterDefinition<Event>>();

        if (filter.Categories != null && filter.Categories.Count > 0)
            filters.Add(builder.All(e => e.Kategorije, filter.Categories));

        if (!string.IsNullOrWhiteSpace(filter.City))
            filters.Add(builder.Eq(e => e.Grad, filter.City));

        if (filter.Date != default)
        {
            var day = filter.Date.Date;
            filters.Add(builder.Lte(e => e.DatumPocetka, day));
            filters.Add(builder.Gte(e => e.DatumZavrsetka, day));
        }

        if (!string.IsNullOrWhiteSpace(filter.SearchValue))
        {
            var regex = new MongoDB.Bson.BsonRegularExpression(filter.SearchValue, "i");
            filters.Add(builder.Or(
                builder.Regex(e => e.Name, regex),
                builder.Regex(e => e.Opis, regex),
                builder.Regex(e => e.Grad, regex)
            ));
        }

        var combinedFilter = filters.Count > 0 ? builder.And(filters) : builder.Empty;


        int skip = (filter.PageNumber - 1) * filter.PageSize;
        var events = await _eventsCollection
            .Find(combinedFilter)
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
}
