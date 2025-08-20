namespace organizedBackend.DTOs
{
    public class CartItemDto
    {
        public string TicketTypeId { get; set; } = string.Empty;
        public string EventId { get; set; } = string.Empty;
        public int Quantity { get; set; }
    }
}
