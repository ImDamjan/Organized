using Microsoft.AspNetCore.Mvc;
using System.IO;

[ApiController]
[Route("eventImages")]
public class ImagesController : ControllerBase
{
    [HttpGet("{fileName}")]
    public IActionResult GetEventImage(string fileName)
    {
        // Construct the file path for the eventImages folder
        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "eventImages");
        var filePath = Path.Combine(uploadsFolder, fileName);

        // Check if the file exists
        if (!System.IO.File.Exists(filePath))
        {
            return NotFound(new { message = "Image not found." });
        }

        // Serve the file
        var fileStream = new FileStream(filePath, FileMode.Open, FileAccess.Read);
        var contentType = GetContentType(fileName);
        return File(fileStream, contentType);
    }

    private string GetContentType(string fileName)
    {
        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        return extension switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".gif" => "image/gif",
            ".svg" => "image/svg+xml",
            _ => "application/octet-stream",
        };
    }
}