using System.Threading.Tasks;
using organizedBackend.Models;

namespace organizedBackend.Interfaces
{
    public interface ITicketTypeService
    {
        Task CreateAsync(TicketType ticketType);
    }
}