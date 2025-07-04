using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Collections.Generic;

public class User
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("ime")]
    public string Ime { get; set; } = string.Empty;

    [BsonElement("prezime")]
    public string Prezime { get; set; } = string.Empty;

    [BsonElement("adresa")]
    public string Adresa { get; set; } = string.Empty;

    [BsonElement("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [BsonElement("drzava")]
    public string Drzava { get; set; } = string.Empty;

    [BsonElement("grad")]
    public string Grad { get; set; } = string.Empty;

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("lozinkaHash")]
    public byte[] LozinkaHash { get; set; }

    [BsonElement("lozinkaSalt")]
    public byte[] LozinkaSalt { get; set; }

    [BsonElement("isPosetilac")]
    public bool IsPosetilac { get; set; } = false;

    [BsonElement("profilna")]
    public string Profilna { get; set; } = string.Empty;

    [BsonElement("karte")]
    public List<ObjectId> Karte { get; set; } = new();

    [BsonElement("events")]
    public List<ObjectId> Events { get; set; } = new();

    [BsonElement("passwordResetToken")]
    public string PasswordResetToken { get; set; } = string.Empty;

    [BsonElement("resettokenExpires")]
    [BsonIgnoreIfNull]
    public DateTime? ResetTokenExpires { get; set; }

}
