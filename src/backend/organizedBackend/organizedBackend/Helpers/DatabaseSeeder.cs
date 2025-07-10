using MongoDB.Driver;
using organizedBackend.Models;

public class DatabaseSeeder
{
    private readonly IMongoCollection<User> _users;
    private readonly IMongoCollection<Event> _events;

    public DatabaseSeeder(IMongoDatabase db)
    {
        _users = db.GetCollection<User>("Users");
        _events = db.GetCollection<Event>(Environment.GetEnvironmentVariable("MONGO_EVENTS_COLLECTION"));
    }

    public async Task SeedAsync()
    {
        
        PasswordHelper.CreatePasswordHash("user123", out var userHash, out var userSalt);
        PasswordHelper.CreatePasswordHash("organ123", out var orgHash, out var orgSalt);

        var user = new User
        {
            Ime = "Petar",
            Prezime = "Perić",
            Adresa = "Ulica 1",
            Telefon = "0601111111",
            Drzava = "Srbija",
            Grad = "Beograd",
            Email = "korisnik@example.com",
            LozinkaHash = userHash,
            LozinkaSalt = userSalt,
            IsPosetilac = true,
            Profilna = ""
        };

        var organizer = new User
        {
            Ime = "Milan",
            Prezime = "Milić",
            Adresa = "Ulica 2",
            Telefon = "0602222222",
            Drzava = "Srbija",
            Grad = "Novi Sad",
            Email = "organizator@example.com",
            LozinkaHash = orgHash,
            LozinkaSalt = orgSalt,
            IsPosetilac = false,
            Profilna = ""
        };

        await _users.ReplaceOneAsync(
            u => u.Email == user.Email,
            user,
            new ReplaceOptions { IsUpsert = true });

        await _users.ReplaceOneAsync(
            u => u.Email == organizer.Email,
            organizer,
            new ReplaceOptions { IsUpsert = true });

        
        for (int i = 1; i <= 6; i++)
        {
            var ev = new Event
            {
                Name = $"Događaj {i}",
                Image = "https://via.placeholder.com/300",
                Galerija = new List<string> { "https://via.placeholder.com/600" },
                MaxPosetilaca = 100 + i * 10,
                Adresa = new List<EventAddress>
            {
                new EventAddress
                {
                    Label = $"Mesto {i}",
                    KoordinateAdrese = new AddressCoordinates
                    {
                        Lat = 44.8 + i * 0.01,
                        Lng = 20.4 + i * 0.01
                    }
                }
            },
                Opis = $"Opis za događaj {i}",
                DatumPocetka = DateTime.UtcNow.AddDays(i),
                DatumZavrsetka = DateTime.UtcNow.AddDays(i + 1),
                Grad = "Beograd",
                Drzava = "Srbija",
                Kategorije = new List<string> { "Koncert", "Festival" },
                Raspored = new List<EventSchedule>
            {
                new EventSchedule
                {
                    Vreme = "18:00",
                    Aktivnost = "Otvaranje",
                    Datum = DateTime.UtcNow.AddDays(i).ToShortDateString()
                }
            },
                Sadrzaj = [],
                Karte = [],
                BrojPrijavljenih = 0
            };

            await _events.ReplaceOneAsync(
                e => e.Name == ev.Name,
                ev,
                new ReplaceOptions { IsUpsert = true });
        }

        Console.WriteLine("Seeder: Podaci su uspešno ubačeni (ili ažurirani).");
    }

}