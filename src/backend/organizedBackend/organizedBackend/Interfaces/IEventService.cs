using System.Collections.Generic;
using System.Threading.Tasks;

public interface IEventService
{
    Task<List<Event>> GetAllAsync();
    Task<Event?> GetByIdAsync(string id);
    Task CreateAsync(Event ev);
    Task<bool> UpdateAsync(string id, Event updated);
    Task<bool> DeleteAsync(string id);
}