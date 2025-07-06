using MongoDB.Driver;
using organizedBackend.Models;
using organizedBackend.Interfaces;
using System.Threading.Tasks;

namespace organizedBackend.Services
{
    public class TicketTypeService : ITicketTypeService
    {
        private readonly IMongoCollection<TicketType> _ticketTypesCollection;

        public TicketTypeService(IMongoClient mongoClient)
        {
            var database = mongoClient.GetDatabase("testBaza");
            _ticketTypesCollection = database.GetCollection<TicketType>("ticketType");
        }

        public async Task CreateAsync(TicketType ticketType)
        {
            await _ticketTypesCollection.InsertOneAsync(ticketType);
        }
    }
}
