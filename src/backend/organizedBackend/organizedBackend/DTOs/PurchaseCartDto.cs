namespace organizedBackend.DTOs
{
    public class PurchaseCartDto
    {
        public string UserId { get; set; } = string.Empty;
        public List<CartItemDto> Items { get; set; } = new();
    }
}
