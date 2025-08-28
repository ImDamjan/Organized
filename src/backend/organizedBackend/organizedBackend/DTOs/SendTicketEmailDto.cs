namespace organizedBackend.DTOs
{
    public class SendTicketEmailDto
    {
        public string ToEmail { get; set; } = string.Empty;
        public string Subject { get; set; } = "Vaša karta";
        public string Body { get; set; } = "U prilogu se nalazi vaša karta.";
        public List<string> TicketIds { get; set; } = new List<string>();
    }

}
