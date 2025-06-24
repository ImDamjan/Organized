using Microsoft.AspNetCore.Http;

public class EventFormDataDto
{
    public IFormFile Image { get; set; }
    public string EventData { get; set; }
}