using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Threading.Tasks;

[ApiController]
[Route("api/[controller]")]
public class SeedController : ControllerBase
{
    private readonly IMongoDatabase _db;

    public SeedController(IMongoDatabase db)
    {
        _db = db;
    }

    [HttpPost]
    public async Task<IActionResult> Seed()
    {
        var seeder = new DatabaseSeeder(_db);
        await seeder.SeedAsync();
        return Ok("Seed complete");
    }
}