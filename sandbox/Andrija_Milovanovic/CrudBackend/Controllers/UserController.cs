using Microsoft.AspNetCore.Mvc;
using CrudBackend.Models;
using CrudBackend.Services;

namespace CrudBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    
    private readonly UserService _service;

    public UsersController(UserService service)
    {
        _service = service;
    }

    [HttpGet]
    public ActionResult<List<User>> Get() => _service.Get();

    [HttpPost]
    public IActionResult Create(User user)
    {
        _service.Create(user);
        return CreatedAtAction(nameof(Get), new { id = user.Id }, user);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(string id)
    {
        _service.Delete(id);
        return NoContent();
    }
    [HttpPut("{id}")]
    public IActionResult Update(string id, [FromBody] User user)
    {
        var existingUser = _service.Get(id);
        if (existingUser == null)
        {
            return NotFound(); // Ako korisnik ne postoji
        }

        user.Id = id; // Obavezno postavi ID iz URL-a na objekat koji stiže

        _service.Update(id, user);

        return NoContent(); // 204 No Content kao signal da je update uspešan
    }

}