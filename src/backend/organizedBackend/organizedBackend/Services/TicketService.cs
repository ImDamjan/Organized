using MongoDB.Bson;
using MongoDB.Driver;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using organizedBackend.Models;
using ZXing;
using ZXing.Common;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Formats.Png;

namespace organizedBackend.Services
{
    public class TicketService : ITicketService
    {
        private readonly IMongoCollection<Ticket> _tickets;
        private readonly IMongoCollection<TicketType> _ticketTypes;
        private readonly IMongoCollection<Event> _events;

        public TicketService(IMongoDatabase db)
        {
            _tickets = db.GetCollection<Ticket>(Environment.GetEnvironmentVariable("MONGO_TICKETS_COLLECTION"));
            _ticketTypes = db.GetCollection<TicketType>(Environment.GetEnvironmentVariable("MONGO_TICKETTYPE_COLLECTION"));
            _events = db.GetCollection<Event>(Environment.GetEnvironmentVariable("MONGO_EVENTS_COLLECTION"));
        }

        public async Task<string> RegisterUserForEventAsync(string userId, string eventId, string ticketTypeId)
        {
            var alreadyExists = await _tickets.Find(t =>
                t.UserId == userId && t.EventId == eventId).AnyAsync();

            if (alreadyExists)
                throw new Exception("Već ste prijavljeni za ovaj događaj.");

            var ticketType = await _ticketTypes.Find(t => t.Id == ticketTypeId).FirstOrDefaultAsync();

            if (ticketType == null)
                throw new Exception("Tip karte ne postoji.");

            if (ticketType.EventId != eventId)
                throw new Exception("Tip karte ne pripada ovom događaju.");

            if (ticketType.TrenutnoRezervisano >= ticketType.MaxKolicina)
                throw new Exception("Nema više dostupnih karata ovog tipa.");

            var newTicket = new Ticket
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                EventId = eventId,
                TicketTypeId = ticketTypeId,
                CreatedAt = DateTime.UtcNow,
                IsUsed = false,
                QrCode = GenerateQrCodeBase64(ticketTypeId) // ili ticket.Id ako želiš unique
            };

            // Insert ticket and update counts. If event update fails, rollback ticketType and delete ticket.
            await _tickets.InsertOneAsync(newTicket);

            var updateTicketType = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, 1);
            var ttResult = await _ticketTypes.UpdateOneAsync(t => t.Id == ticketTypeId, updateTicketType);

            try
            {
                var updateEvent = Builders<Event>.Update.Inc(e => e.BrojPrijavljenih, 1);
                var evFilter = Builders<Event>.Filter.Eq("_id", new ObjectId(eventId));
                var evResult = await _events.UpdateOneAsync(evFilter, updateEvent);

                if (evResult.ModifiedCount == 0)
                {
                    // Could be event not found; rollback
                    var rollbackTt = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, -1);
                    await _ticketTypes.UpdateOneAsync(t => t.Id == ticketTypeId, rollbackTt);

                    var delFilter = Builders<Ticket>.Filter.Eq(t => t.Id, newTicket.Id);
                    await _tickets.DeleteOneAsync(delFilter);

                    throw new Exception("Dogadjaj nije pronađen ili nije moguće ažurirati broj prijavljenih.");
                }
            }
            catch
            {
                // ensure rollback if event update throws
                var rollbackTt = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, -1);
                await _ticketTypes.UpdateOneAsync(t => t.Id == ticketTypeId, rollbackTt);

                var delFilter = Builders<Ticket>.Filter.Eq(t => t.Id, newTicket.Id);
                await _tickets.DeleteOneAsync(delFilter);

                throw;
            }

            return newTicket.Id;
        }

        public async Task CreateIndexAsync()
        {
            var indexUser = Builders<Ticket>.IndexKeys.Ascending(t => t.UserId);
            await _tickets.Indexes.CreateOneAsync(new CreateIndexModel<Ticket>(indexUser));

            var indexEvent = Builders<Ticket>.IndexKeys.Ascending(t => t.EventId);
            await _tickets.Indexes.CreateOneAsync(new CreateIndexModel<Ticket>(indexEvent));

            var compoundIndex = Builders<Ticket>.IndexKeys
                .Ascending(t => t.UserId)
                .Ascending(t => t.EventId);
            await _tickets.Indexes.CreateOneAsync(new CreateIndexModel<Ticket>(compoundIndex));
        }

        public async Task<List<Ticket>> GetTicketsForUserAsync(string userId)
        {
            return await _tickets.Find(t => t.UserId == userId).ToListAsync();
        }

        public async Task<List<Ticket>> GetTicketsForEventAsync(string eventId)
        {
            return await _tickets.Find(t => t.EventId == eventId).ToListAsync();
        }

        public async Task<List<string>> PurchaseCartAsync(PurchaseCartDto dto)
        {
            if (dto == null) throw new ArgumentNullException(nameof(dto));
            if (string.IsNullOrWhiteSpace(dto.UserId)) throw new ArgumentException("UserId je obavezan.");
            if (dto.Items == null || dto.Items.Count == 0) throw new Exception("Korpa je prazna.");

            var grouped = dto.Items
                .Where(i => i.Quantity > 0)
                .GroupBy(i => i.TicketTypeId)
                .ToDictionary(g => g.Key, g => new { EventId = g.First().EventId, Quantity = g.Sum(x => x.Quantity) });

            var reserved = new List<(string TicketTypeId, int Quantity)>();
            var ticketsToInsert = new List<Ticket>();
            var eventIncrements = new List<(string EventId, int Quantity)>();

            try
            {
                foreach (var kv in grouped)
                {
                    var ticketTypeId = kv.Key;
                    var qty = kv.Value.Quantity;
                    var eventId = kv.Value.EventId;

                    if (qty <= 0)
                        throw new Exception("Količina mora biti veća od 0.");

                    var tt = await _ticketTypes.Find(t => t.Id == ticketTypeId).FirstOrDefaultAsync();
                    if (tt == null)
                        throw new Exception($"Tip karte {ticketTypeId} ne postoji.");
                    if (tt.EventId != eventId)
                        throw new Exception($"Tip karte {ticketTypeId} ne pripada događaju {eventId}.");

                    var filter = new BsonDocument
                    {
                        { "_id", new ObjectId(ticketTypeId) },
                        {
                            "$expr",
                            new BsonDocument("$lte", new BsonArray
                            {
                                new BsonDocument("$add", new BsonArray { "$trenutnoRezervisano", qty }),
                                "$maxKolicina"
                            })
                        }
                    };

                    var update = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, qty);

                    var updated = await _ticketTypes.FindOneAndUpdateAsync(
                        filter,
                        update,
                        new FindOneAndUpdateOptions<TicketType, TicketType> { ReturnDocument = ReturnDocument.Before }
                    );

                    if (updated == null)
                    {
                        foreach (var r in reserved)
                        {
                            try
                            {
                                var rollbackUpdate = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, -r.Quantity);
                                await _ticketTypes.UpdateOneAsync(t => t.Id == r.TicketTypeId, rollbackUpdate);
                            }
                            catch { }
                        }

                        throw new Exception($"Nema dovoljno dostupnih karata za tip {tt.Naziv}.");
                    }

                    reserved.Add((ticketTypeId, qty));

                    for (int i = 0; i < qty; i++)
                    {
                        var ticketId = ObjectId.GenerateNewId().ToString();
                        var qrCode = GenerateQrCodeBase64(ticketId);

                        var t = new Ticket
                        {
                            Id = ticketId,
                            UserId = dto.UserId,
                            EventId = tt.EventId,
                            TicketTypeId = ticketTypeId,
                            CreatedAt = DateTime.UtcNow,
                            IsUsed = false,
                            QrCode = qrCode
                        };
                        ticketsToInsert.Add(t);
                    }
                }

                if (ticketsToInsert.Count > 0)
                {
                    await _tickets.InsertManyAsync(ticketsToInsert);

                    // After successful insert, increment BrojPrijavljenih on events.
                    var eventGroups = ticketsToInsert.GroupBy(t => t.EventId)
                                                     .Select(g => new { EventId = g.Key, Quantity = g.Count() });

                    foreach (var eg in eventGroups)
                    {
                        var updateEvent = Builders<Event>.Update.Inc(e => e.BrojPrijavljenih, eg.Quantity);
                        var evFilter = Builders<Event>.Filter.Eq("_id", new ObjectId(eg.EventId));
                        var result = await _events.UpdateOneAsync(evFilter, updateEvent);

                        if (result.ModifiedCount == 0)
                        {
                            // If event update failed, throw to trigger rollback below.
                            throw new Exception($"Neuspešno ažuriranje broja prijavljenih za događaj {eg.EventId}.");
                        }

                        eventIncrements.Add((eg.EventId, eg.Quantity));
                    }
                }

                return ticketsToInsert.Select(t => t.Id).ToList();
            }
            catch
            {
                if (reserved.Count > 0)
                {
                    foreach (var r in reserved)
                    {
                        try
                        {
                            var decUpdate = Builders<TicketType>.Update.Inc(t => t.TrenutnoRezervisano, -r.Quantity);
                            await _ticketTypes.UpdateOneAsync(t => t.Id == r.TicketTypeId, decUpdate);
                        }
                        catch { }
                    }
                }

                try
                {
                    var insertedIds = ticketsToInsert.Select(t => t.Id).ToList();
                    if (insertedIds.Count > 0)
                    {
                        var delFilter = Builders<Ticket>.Filter.In(t => t.Id, insertedIds);
                        await _tickets.DeleteManyAsync(delFilter);
                    }
                }
                catch { }

                // rollback event increments if they were applied
                if (eventIncrements.Count > 0)
                {
                    foreach (var ei in eventIncrements)
                    {
                        try
                        {
                            var decEvent = Builders<Event>.Update.Inc(e => e.BrojPrijavljenih, -ei.Quantity);
                            var evFilter = Builders<Event>.Filter.Eq("_id", new ObjectId(ei.EventId));
                            await _events.UpdateOneAsync(evFilter, decEvent);
                        }
                        catch { }
                    }
                }

                throw;
            }
        }
        public async Task<List<Ticket>> GetTicketsForUserAndEventAsync(string userId, string eventId)
        {
            return await _tickets.Find(t => t.UserId == userId && t.EventId == eventId).ToListAsync();
        }

        public string GenerateQrCodeBase64(string content)
        {
            var writer = new BarcodeWriterPixelData
            {
                Format = BarcodeFormat.QR_CODE,
                Options = new EncodingOptions
                {
                    Height = 300,
                    Width = 300,
                    Margin = 1
                }
            };

            var pixelData = writer.Write(content);

            using var image = Image.LoadPixelData<Rgba32>(pixelData.Pixels, pixelData.Width, pixelData.Height);
            using var ms = new MemoryStream();
            image.Save(ms, new PngEncoder());
            return Convert.ToBase64String(ms.ToArray());
        }

        public async Task<bool> ValidateAndUseTicketAsync(string ticketId)
        {
            var ticket = await _tickets.Find(t => t.Id == ticketId).FirstOrDefaultAsync();
            if (ticket == null || ticket.IsUsed)
                return false;

            var update = Builders<Ticket>.Update.Set(t => t.IsUsed, true);
            var result = await _tickets.UpdateOneAsync(t => t.Id == ticketId, update);

            return result.ModifiedCount > 0;
        }

        // ✅ Nova metoda za dohvat karte po Id-u
        public async Task<Ticket?> GetTicketByIdAsync(string ticketId)
        {
            return await _tickets.Find(t => t.Id == ticketId).FirstOrDefaultAsync();
        }
        public async Task<bool> MarkTicketAsUsedAsync(string ticketId)
        {
            var update = Builders<Ticket>.Update.Set(t => t.IsUsed, true);
            var result = await _tickets.UpdateOneAsync(t => t.Id == ticketId, update);
            return result.ModifiedCount > 0;
        }

    }
}
