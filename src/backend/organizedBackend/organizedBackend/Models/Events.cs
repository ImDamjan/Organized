using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;
using System.Collections.Generic;
using organizedBackend.Models; // For TicketType

public class Event
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonElement("ownerId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string OwnerId { get; set; } = string.Empty;

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("organizator")]
    public string Organizator { get; set; } = string.Empty;

    [BsonElement("image")]
    public string Image { get; set; } = string.Empty;

    [BsonElement("galerija")]
    public List<string> Galerija { get; set; } = [];

    [BsonElement("maxPosetilaca")]
    public int MaxPosetilaca { get; set; }

    [BsonElement("adresa")]
    public List<EventAddress> Adresa { get; set; } = [];

    [BsonElement("opis")]
    public string Opis { get; set; } = string.Empty;

    [BsonElement("datumPocetka")]
    public DateTime DatumPocetka { get; set; }

    [BsonElement("datumZavrsetka")]
    public DateTime DatumZavrsetka { get; set; }

    [BsonElement("grad")]
    public string Grad { get; set; } = string.Empty;

    [BsonElement("drzava")]
    public string Drzava { get; set; } = string.Empty;

    [BsonElement("kategorije")]
    public List<string> Kategorije { get; set; } = [];

    [BsonElement("raspored")]
    public List<EventSchedule> Raspored { get; set; } = [];

    [BsonElement("sadrzaj")]
    public List<Sadrzaj> Sadrzaj { get; set; } = [];

    [BsonElement("brojPrijavljenih")]
    public int BrojPrijavljenih { get; set; } = 0;
}

public class EventAddress
{
    [BsonElement("label")]
    public string Label { get; set; } = string.Empty;

    [BsonElement("koordinateAdrese")]
    public AddressCoordinates KoordinateAdrese { get; set; } = new();
}

public class AddressCoordinates
{
    [BsonElement("lat")]
    public double Lat { get; set; }

    [BsonElement("lng")]
    public double Lng { get; set; }
}

public class EventSchedule
{
    [BsonElement("vreme")]
    public string Vreme { get; set; } = string.Empty;

    [BsonElement("aktivnost")]
    public string Aktivnost { get; set; } = string.Empty;

    [BsonElement("datum")]
    public string Datum { get; set; } = string.Empty;
}

public class Sadrzaj
{
    [BsonElement("tip")]
    public string Tip { get; set; } = string.Empty;

    [BsonElement("color")]
    public string Color { get; set; } = string.Empty;

    [BsonElement("stand")]
    public List<Stand> Stand { get; set; } = [];
}

public class Stand
{
    [BsonElement("nazivStanda")]
    public string NazivStanda { get; set; } = string.Empty;

    [BsonElement("dobavljac")]
    public string Dobavljac { get; set; } = string.Empty;

    [BsonElement("lokacija")]
    public AddressCoordinates Lokacija { get; set; } = new AddressCoordinates();

    [BsonElement("stavke")]
    public List<Stavka> Stavke { get; set; } = [];
}

public class Stavka
{
    [BsonElement("imeStavke")]
    public string ImeStavke { get; set; } = string.Empty;

    [BsonElement("kolicinaStavke")]
    public string KolicinaStavke { get; set; } = string.Empty;
}
