using Microsoft.AspNetCore.Http;

public class EventFormDataDto
{
    public IFormFile Image { get; set; }
    public IFormFile? Image1 { get; set; }
    public IFormFile? Image2 { get; set; }
    public IFormFile? Image3 { get; set; }
    public IFormFile? Image4 { get; set; }
    public string EventData { get; set; }
}
