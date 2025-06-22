using MongoDB.Driver;

public interface IEventService
{
    Task<List<Event>> GetAllAsync();
    Task<Event?> GetByIdAsync(string id);
    Task CreateAsync(Event ev);
    Task<bool> UpdateAsync(string id, Event updated);
    Task<bool> DeleteAsync(string id);
}

public class EventService : IEventService
{
    private readonly IMongoCollection<Event> _eventsCollection;

    public EventService(IMongoClient mongoClient)
    {
        var database = mongoClient.GetDatabase("testBaza");
        _eventsCollection = database.GetCollection<Event>("events");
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
}
