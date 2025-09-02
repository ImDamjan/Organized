using System.Collections.Concurrent;
using System.Collections.Generic;

public class CityCacheService
{
    private readonly ConcurrentDictionary<string, int> _cities = new();

    public IReadOnlyCollection<string> Cities => _cities.Keys.ToList();

    public void LoadCities(IEnumerable<string> cities)
    {
        _cities.Clear();
        if (cities == null) return;
        foreach (var city in cities)
        {
            if (!string.IsNullOrWhiteSpace(city))
                _cities.TryAdd(city, 1); // Initialize with a count of 1
        }
    }

    public bool TryAddCity(string city)
    {
        if (string.IsNullOrWhiteSpace(city))
            return false;

        _cities.AddOrUpdate(city, 1, (_, count) => count + 1); // Increment count if city exists
        return true;
    }

    public bool TryRemoveCity(string city)
    {
        if (string.IsNullOrWhiteSpace(city))
            return false;

        _cities.AddOrUpdate(city, 0, (_, count) => count > 0 ? count - 1 : 0); // Decrement count
        if (_cities.TryGetValue(city, out var count) && count == 0)
        {
            _cities.TryRemove(city, out _); // Remove city if count reaches zero
        }

        return true;
    }
}