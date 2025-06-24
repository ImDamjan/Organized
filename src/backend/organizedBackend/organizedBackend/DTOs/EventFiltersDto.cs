namespace organizedBackend.DTOs;

public class EventFiltersDto
{
    public List<string> Categories { get; set; } = [];
    public string City { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string SearchValue { get; set; } = string.Empty;
    public int PageNumber { get; set; } = 1; 
    public int PageSize { get; set; } = 10;  
}