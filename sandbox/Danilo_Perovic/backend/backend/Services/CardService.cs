using CardApi.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace CardApi.Services;

public class CardService
{
    private readonly IMongoCollection<Card> _cards;

    public CardService(IOptions<MongoSettings> settings)
    {
        var client = new MongoClient(settings.Value.ConnectionString);
        var database = client.GetDatabase(settings.Value.DatabaseName);
        _cards = database.GetCollection<Card>(settings.Value.CollectionName);
    }

    public async Task<List<Card>> GetAsync() =>
        await _cards.Find(_ => true).ToListAsync();

    public async Task<Card?> GetAsync(string id) =>
        await _cards.Find(x => x.Id == id).FirstOrDefaultAsync();

    public async Task CreateAsync(Card card) =>
        await _cards.InsertOneAsync(card);

    public async Task UpdateAsync(string id, Card card) =>
        await _cards.ReplaceOneAsync(x => x.Id == id, card);

    public async Task DeleteAsync(string id) =>
        await _cards.DeleteOneAsync(x => x.Id == id);
}
