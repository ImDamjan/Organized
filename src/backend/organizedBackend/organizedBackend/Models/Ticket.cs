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
        public string UserId { get; set; } = string.Empty;

        [BsonElement("eventId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string EventId { get; set; } = string.Empty;

        [BsonElement("ticketTypeId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string TicketTypeId { get; set; } = string.Empty;

        [BsonElement("purchaseDate")]
        public DateTime PurchaseDate { get; set; } = DateTime.UtcNow;

        [BsonElement("isUsed")]
        public bool IsUsed { get; set; } = false;
    }
}