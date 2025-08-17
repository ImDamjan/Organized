using MongoDB.Driver;
using organizedBackend.Models;

public class DatabaseSeeder
{
    private readonly IMongoCollection<User> _users;
    private readonly IMongoCollection<Event> _events;
    private readonly IMongoCollection<TicketType> _ticketTypes;

    public DatabaseSeeder(IMongoDatabase db)
    {
        _users = db.GetCollection<User>("Users");
        _events = db.GetCollection<Event>(Environment.GetEnvironmentVariable("MONGO_EVENTS_COLLECTION"));
        _ticketTypes = db.GetCollection<TicketType>(Environment.GetEnvironmentVariable("MONGO_TICKETTYPE_COLLECTION"));
    }

    public async Task SeedAsync()
    {

        PasswordHelper.CreatePasswordHash("user123", out var userHash, out var userSalt);
        PasswordHelper.CreatePasswordHash("organ123", out var orgHash, out var orgSalt);

        // Check if users already exist
        var existingUser = await _users.Find(u => u.Email == "korisnik@example.com").FirstOrDefaultAsync();
        var existingOrganizer = await _users.Find(u => u.Email == "organizator@example.com").FirstOrDefaultAsync();

        var user = existingUser ?? new User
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
            Profilna = "",
            Wallet=1
        };

        var organizer = existingOrganizer ?? new User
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
            Profilna = "",
            Wallet=1
        };

        if (existingUser == null)
        {
            await _users.InsertOneAsync(user);
        }

        if (existingOrganizer == null)
        {
            await _users.InsertOneAsync(organizer);
        }


        for (int i = 1; i <= 6; i++)
        {
            var eventName = $"Događaj {i}";
            var existingEvent = await _events.Find(e => e.Name == eventName).FirstOrDefaultAsync();

            if (existingEvent == null)
            {
                var ev = new Event
                {
                    OwnerId = organizer.Id,
                    Name = eventName,
                    Image = "https://via.placeholder.com/300",
                    Galerija = new List<string> { "https://via.placeholder.com/600", "https://via.placeholder.com/400" },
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
                    Opis = $"Ovo je detaljnjiji opis za događaj {i}. Ovaj događaj će pružiti nezaboravno iskustvo.",
                    DatumPocetka = DateTime.UtcNow.AddDays(i),
                    DatumZavrsetka = DateTime.UtcNow.AddDays(i + 1),
                    Grad = "Beograd",
                    Drzava = "Srbija",
                    Kategorije = new List<string> { "Koncert", "Festival", "Muzika" },
                    Raspored = new List<EventSchedule>
                    {
                        new EventSchedule
                        {
                            Vreme = "18:00",
                            Aktivnost = "Otvaranje",
                            Datum = DateTime.UtcNow.AddDays(i).ToShortDateString()
                        },
                        new EventSchedule
                        {
                            Vreme = "20:00",
                            Aktivnost = "Glavni program",
                            Datum = DateTime.UtcNow.AddDays(i).ToShortDateString()
                        },
                        new EventSchedule
                        {
                            Vreme = "23:00",
                            Aktivnost = "Zatvaranje",
                            Datum = DateTime.UtcNow.AddDays(i).ToShortDateString()
                        }
                    },
                    Sadrzaj = new List<Sadrzaj>
                    {
                        new Sadrzaj
                        {
                            Tip = "Hrana",
                            Color = "#FF5733",
                            Stand = new List<Stand>
                            {
                                new Stand
                                {
                                    Dobavljac = $"Restoran {i}",
                                    Lokacija = new AddressCoordinates
                                    {
                                        Lat = 44.8 + i * 0.005,
                                        Lng = 20.4 + i * 0.005
                                    },
                                    Stavke = new List<Stavka>
                                    {
                                        new Stavka { ImeStavke = "Burgeri", KolicinaStavke = "20" },
                                        new Stavka { ImeStavke = "Pica", KolicinaStavke = "15" }
                                    }
                                }
                            }
                        },
                        new Sadrzaj
                        {
                            Tip = "Piće",
                            Color = "#3366FF",
                            Stand = new List<Stand>
                            {
                                new Stand
                                {
                                    Dobavljac = $"Bar {i}",
                                    Lokacija = new AddressCoordinates
                                    {
                                        Lat = 44.8 + i * 0.003,
                                        Lng = 20.4 + i * 0.003
                                    },
                                    Stavke = new List<Stavka>
                                    {
                                        new Stavka { ImeStavke = "Pivo", KolicinaStavke = "100" },
                                        new Stavka { ImeStavke = "Kokteli", KolicinaStavke = "50" }
                                    }
                                }
                            }
                        }
                    },
                    BrojPrijavljenih = i * 5
                };

                await _events.InsertOneAsync(ev);
            }
        }

        // Seed ticket types for events
        await SeedTicketTypesAsync();

        Console.WriteLine("Seeder: Podaci su uspešno ubačeni (ili ažurirani).");
    }

    private async Task SeedTicketTypesAsync()
    {
        var events = await _events.Find(_ => true).ToListAsync();

        var ticketTypeData = new[]
        {
            new { Name = "Standardna", Price = 1500m, Description = "Standardni ulaz za događaj", MaxQuantity = 50 },
            new { Name = "VIP", Price = 3000m, Description = "VIP pristup sa dodatnim pogodnostima", MaxQuantity = 20 },
            new { Name = "Early Bird", Price = 1000m, Description = "Specijalna cena za rane kupce", MaxQuantity = 30 },
            new { Name = "Student", Price = 800m, Description = "Popust za studente sa validnim ID", MaxQuantity = 40 }
        };

        foreach (var eventItem in events)
        {
            foreach (var ticketData in ticketTypeData)
            {
                // Check if ticket type already exists
                var existingTicket = await _ticketTypes.Find(t => t.EventId == eventItem.Id && t.Naziv == ticketData.Name).FirstOrDefaultAsync();

                if (existingTicket == null)
                {
                    var ticketType = new TicketType
                    {
                        Naziv = ticketData.Name,
                        Cena = ticketData.Price,
                        Opis = ticketData.Description,
                        EventId = eventItem.Id,
                        MaxKolicina = ticketData.MaxQuantity,
                        VaziOd = eventItem.DatumPocetka.AddDays(-30),
                        VaziDo = eventItem.DatumZavrsetka,
                        TrenutnoRezervisano = Random.Shared.Next(0, ticketData.MaxQuantity / 4)
                    };

                    await _ticketTypes.InsertOneAsync(ticketType);
                }
            }
        }

        Console.WriteLine("Seeder: Tipovi karata su uspešno ubačeni.");
    }
}