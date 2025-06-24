namespace organizedBackend.DTOs;

public class FilteredEventDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Image { get; set; } = string.Empty; // <-- Added image field
    public int BrojPrijavljenih { get; set; }
    public string Grad { get; set; } = string.Empty;
    public string Opis { get; set; } = string.Empty;
    public DateTime DatumPocetka { get; set; }
    public List<string> Kategorije { get; set; } = [];
}