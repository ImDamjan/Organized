namespace organizedBackend.DTOs;

public class EventFiltersDto
{
    public List<string> Categories { get; set; } = new List<string>();
    public string City { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string SearchValue { get; set; } = string.Empty;
}