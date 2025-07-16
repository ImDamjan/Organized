using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace organizedBackend.Models
{
    public class TicketType
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

        [BsonElement("naziv")]
        public string Naziv { get; set; } = "Standard";

        [BsonElement("cena")]
        public decimal Cena { get; set; }

        [BsonElement("opis")]
        public string Opis { get; set; } = string.Empty;

        [BsonElement("eventId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string EventId { get; set; } 

        [BsonElement("maxKolicina")]
        public int MaxKolicina { get; set; }

        [BsonElement("vaziOd")]
        public DateTime VaziOd { get; set; }

        [BsonElement("vaziDo")]
        public DateTime VaziDo { get; set; }

        [BsonElement("trenutnoRezervisano")]
        public int TrenutnoRezervisano { get; set; } = 0;
    }

}