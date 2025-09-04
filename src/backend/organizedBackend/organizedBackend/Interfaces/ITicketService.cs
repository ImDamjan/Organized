using organizedBackend.DTOs;
using organizedBackend.Models;

namespace organizedBackend.Interfaces
{
    public interface ITicketService
    {
        Task<string> RegisterUserForEventAsync(string userId, string eventId, string ticketTypeId);

        Task<List<Ticket>> GetTicketsForUserAsync(string userId);
        Task<List<Ticket>> GetTicketsForEventAsync(string eventId);
        Task<List<string>> PurchaseCartAsync(PurchaseCartDto dto);
        Task CreateIndexAsync();
        string GenerateQrCodeBase64(string content);
        Task<bool> ValidateAndUseTicketAsync(string ticketId);
        Task<bool> MarkTicketAsUsedAsync(string ticketId);
        Task<Ticket?> GetTicketByIdAsync(string ticketId);
        Task<List<Ticket>> GetTicketsForUserAndEventAsync(string userId, string eventId);
    

    }
}