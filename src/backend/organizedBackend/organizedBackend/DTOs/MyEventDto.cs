namespace organizedBackend.DTOs;

public class MyEventDto
{
    public string EventId { get; set; } = string.Empty;
    public string EventName { get; set; } = string.Empty;
    public DateTime EndDate { get; set; }
    public bool IsActive { get; set; }
    public int RegisteredCount { get; set; }
}