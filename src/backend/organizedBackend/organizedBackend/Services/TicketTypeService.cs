using MongoDB.Driver;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Models;
using System.Net.Sockets;
using System.Threading.Tasks;

namespace organizedBackend.Services
{
    public class TicketTypeService : ITicketTypeService
    {
        private readonly IMongoCollection<TicketType> _ticketTypes;

        public TicketTypeService(IMongoDatabase database)
        {
            _ticketTypes = database.GetCollection<TicketType>(Environment.GetEnvironmentVariable("MONGO_TICKETTYPE_COLLECTION"));
        }

        public async Task CreateAsync(TicketType ticket)
        {
            await _ticketTypes.InsertOneAsync(ticket);
        }

        public async Task<TicketType> CreateTicketTypeAsync(CreateTicketTypeDto dto)
        {
            var ticketType = new TicketType
            {
                Naziv = dto.Naziv,
                Cena = dto.Cena,
                Opis = dto.Opis,
                EventId = dto.EventId,
                MaxKolicina = dto.MaxKolicina,
                TrenutnoRezervisano = 0
            };

            await _ticketTypes.InsertOneAsync(ticketType);
            return ticketType;
        }

        public async Task<TicketType?> GetByIdAsync(string id)
        {
            return await _ticketTypes.Find(tt => tt.Id == id).FirstOrDefaultAsync();
        }

        public async Task<List<TicketType>> GetAllTicketTypesAsync()
        {
            return await _ticketTypes.Find(_ => true).ToListAsync();
        }
    }
}
