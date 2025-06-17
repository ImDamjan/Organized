using CardApi.Models;
using CardApi.Services;
using Microsoft.AspNetCore.Cors.Infrastructure;
using Microsoft.AspNetCore.Mvc;

namespace CardApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CardsController : ControllerBase
{
    private readonly CardService _cardService;

    public CardsController(CardService cardService)
    {
        _cardService = cardService;
    }

    [HttpGet]
    public async Task<ActionResult<List<Card>>> Get() =>
        await _cardService.GetAsync();

    [HttpGet("{id}")]
    public async Task<ActionResult<Card>> Get(string id)
    {
        var card = await _cardService.GetAsync(id);
        return card is null ? NotFound() : card;
    }

    [HttpPost]
    public async Task<IActionResult> Post(Card card)
    {
        await _cardService.CreateAsync(card);
        return CreatedAtAction(nameof(Get), new { id = card.Id }, card);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(string id, Card card)
    {
        var existing = await _cardService.GetAsync(id);
        if (existing is null) return NotFound();

        card.Id = id;
        await _cardService.UpdateAsync(id, card);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var card = await _cardService.GetAsync(id);
        if (card is null) return NotFound();

        await _cardService.DeleteAsync(id);
        return NoContent();
    }
}
