using organizedBackend.DTOs;
using organizedBackend.Models;
using System.Threading.Tasks;

namespace organizedBackend.Interfaces
{
    public interface ITicketTypeService
    {
        Task CreateAsync(TicketType ticket);
        Task<TicketType> CreateTicketTypeAsync(CreateTicketTypeDto dto);
        Task<TicketType?> GetByIdAsync(string id);
        Task<List<TicketType>> GetAllTicketTypesAsync();
        Task<List<TicketType>> GetTicketTypesByIdsAsync(List<string> ids);
    }
}

