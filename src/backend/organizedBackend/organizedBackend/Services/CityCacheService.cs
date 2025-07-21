using System.Collections.Concurrent;
using System.Collections.Generic;

public class CityCacheService
{
    private readonly ConcurrentDictionary<string, byte> _cities = new();

    public IReadOnlyCollection<string> Cities => _cities.Keys.ToList();

    public void LoadCities(IEnumerable<string> cities)
    {
        _cities.Clear();
        if (cities == null) return;
        foreach (var city in cities)
        {
            if (!string.IsNullOrWhiteSpace(city))
                _cities.TryAdd(city, 0);
        }
    }

    public bool TryAddCity(string city)
    {
        if (string.IsNullOrWhiteSpace(city))
            return false;
        return _cities.TryAdd(city, 0);
    }
}