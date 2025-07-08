using organizedBackend.DTOs;
using organizedBackend.Models;
using System.Threading.Tasks;

    namespace organizedBackend.Interfaces
    {
        public interface ITicketTypeService
        {
            Task<TicketType> CreateTicketTypeAsync(CreateTicketTypeDto dto);
            Task<TicketType?> GetByIdAsync(string id);
        }
    }

