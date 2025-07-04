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
            _tickets = db.GetCollection<Ticket>("tickets");
            _ticketTypes = db.GetCollection<TicketType>("ticketTypes");
        }

        public async Task<string> RegisterUserForEventAsync(string userId, string eventId, string ticketTypeId)
        {
            var alreadyExists = await _tickets.Find(t =>
                t.UserId == userId && t.EventId == eventId).AnyAsync();

            if (alreadyExists)
                throw new Exception("Već ste prijavljeni za ovaj događaj.");

            var ticketType = await _ticketTypes.Find(t => t.Id == ticketTypeId && t.EventId == eventId).FirstOrDefaultAsync();

            if (ticketType == null)
                throw new Exception("Tip karte ne postoji.");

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
    }

}
