using MongoDB.Bson;
using MongoDB.Driver;
using organizedBackend.Interfaces;
using organizedBackend.Models;

namespace organizedBackend.Services
{
    public class TicketService:ITicketService
    {
        private readonly IMongoCollection<Ticket> _tickets;
        private readonly IMongoCollection<TicketType> _ticketTypes;

        public TicketService(IMongoDatabase db)
        {
            _tickets = db.GetCollection<Ticket>(Environment.GetEnvironmentVariable("MONGO_TICKETS_COLLECTION"));
            _ticketTypes = db.GetCollection<TicketType>(Environment.GetEnvironmentVariable("MONGO_TICKETTYPE_COLLECTION"));
        }

        public async Task<string> RegisterUserForEventAsync(string userId, string eventId, string ticketTypeId)
        {
            var alreadyExists = await _tickets.Find(t =>
                t.UserId == userId && t.EventId == eventId).AnyAsync();

            if (alreadyExists)
                throw new Exception("Već ste prijavljeni za ovaj događaj.");

            // First check if ticket type exists
            var ticketType = await _ticketTypes.Find(t => t.Id == ticketTypeId).FirstOrDefaultAsync();

            if (ticketType == null)
                throw new Exception("Tip karte ne postoji.");

            // Then verify it belongs to the correct event
            if (ticketType.EventId != eventId)
                throw new Exception("Tip karte ne pripada ovom događaju.");

            if (ticketType.TrenutnoRezervisano >= ticketType.MaxKolicina)
                throw new Exception("Nema više dostupnih karata ovog tipa.");

            var newTicket = new Ticket
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                EventId = eventId,
                TicketTypeId = ticketTypeId,
                CreatedAt = DateTime.UtcNow
            };

            await _tickets.InsertOneAsync(newTicket);

            var update = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, 1);
            await _ticketTypes.UpdateOneAsync(t => t.Id == ticketTypeId, update);

            return newTicket.Id;
        }

        public async Task CreateIndexAsync()
        {
            var indexUser = Builders<Ticket>.IndexKeys.Ascending(t => t.UserId);
            await _tickets.Indexes.CreateOneAsync(new CreateIndexModel<Ticket>(indexUser));

            var indexEvent = Builders<Ticket>.IndexKeys.Ascending(t => t.EventId);
            await _tickets.Indexes.CreateOneAsync(new CreateIndexModel<Ticket>(indexEvent));

            var compoundIndex = Builders<Ticket>.IndexKeys
                .Ascending(t => t.UserId)
                .Ascending(t => t.EventId);
            await _tickets.Indexes.CreateOneAsync(new CreateIndexModel<Ticket>(compoundIndex));
        }


        public async Task<List<Ticket>> GetTicketsForUserAsync(string userId)
        {
            return await _tickets.Find(t => t.UserId == userId).ToListAsync();
        }

        public async Task<List<Ticket>> GetTicketsForEventAsync(string eventId)
        {
            return await _tickets.Find(t => t.EventId == eventId).ToListAsync();
        }

    }

}
