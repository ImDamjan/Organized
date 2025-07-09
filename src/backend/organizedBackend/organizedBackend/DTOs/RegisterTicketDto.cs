namespace organizedBackend.DTOs
{
    public class RegisterTicketDto
    {
        public string UserId { get; set; } = string.Empty;
        public string EventId { get; set; } = string.Empty;
        public string TicketTypeId { get; set; } = string.Empty;
    }

}
