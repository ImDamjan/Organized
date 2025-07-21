namespace organizedBackend.DTOs;

public class EventFiltersDto
{
    public List<string> Categories { get; set; }
    public List<string> Cities { get; set; }
    public DateTime? DatumOd { get; set; }
    public DateTime? DatumDo { get; set; }
    public string SearchValue { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
}