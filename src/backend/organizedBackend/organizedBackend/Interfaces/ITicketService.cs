namespace organizedBackend.Interfaces
{
    public interface ITicketService
    {
        Task<string> RegisterUserForEventAsync(string userId, string eventId, string ticketTypeId);
    }

}
