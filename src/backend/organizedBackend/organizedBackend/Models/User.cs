using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Collections.Generic;

public class User
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonElement("ime")]
    public string Ime { get; set; } = string.Empty;

    [BsonElement("prezime")]
    public string Prezime { get; set; } = string.Empty;

    [BsonElement("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("lozinkaHash")]
    public byte[] LozinkaHash { get; set; }

    [BsonElement("lozinkaSalt")]
    public byte[] LozinkaSalt { get; set; }

    [BsonElement("profilna")]
    public string Profilna { get; set; } = string.Empty;

    [BsonElement("passwordResetToken")]
    public string PasswordResetToken { get; set; } = string.Empty;

    [BsonElement("resettokenExpires")]
    [BsonIgnoreIfNull]
    public DateTime? ResetTokenExpires { get; set; }

    [BsonElement("wallet")]
    public decimal Wallet { get; set; } = 0;

}
