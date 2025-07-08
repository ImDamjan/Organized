using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace organizedBackend.Models
{
    public class Ticket
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonElement("userId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; }= string.Empty;

        [BsonElement("eventId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string EventId { get; set; } =string.Empty;

        [BsonElement("ticketTypeId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string TicketTypeId { get; set; } =string.Empty ;

        [BsonElement("vaziOd")]
        public DateTime VaziOd { get; set; }

        [BsonElement("vaziDo")]
        public DateTime VaziDo { get; set; }

        // -- Videti da li je potrebno --
        //[BsonElement("status")]
        //public string Status { get; set; } = "Rezervisana";

        [BsonElement("createdAt")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        [BsonElement("isUsed")]
        public bool IsUsed { get; set; } = false;
    }

}