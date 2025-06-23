using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;
using System.Collections.Generic;

public class Event
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty; 

    [BsonElement("maxPosetilaca")]
    public int MaxPosetilaca { get; set; }

    [BsonElement("adresa")]
    public List<string> Adresa { get; set; } = new List<string>(); 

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
    public List<string> Kategorije { get; set; } = new List<string>(); 

    [BsonElement("raspored")]
    public List<RasporedStavka> Raspored { get; set; } = new List<RasporedStavka>(); 

    [BsonElement("karte")]
    public List<ObjectId> Karte { get; set; } = new List<ObjectId>(); 

    [BsonElement("sadrzaj")]
    public List<Sadrzaj> Sadrzaj { get; set; } = new List<Sadrzaj>();

    [BsonElement("brojPrijavljenih")]
    public int BrojPrijavljenih { get; set; } = 0;
}

public class RasporedStavka
{
    [BsonElement("vreme")]
    public DateTime Vreme { get; set; }

    [BsonElement("aktivnost")]
    public string Aktivnost { get; set; } = string.Empty; 
}

public class Sadrzaj
{
    [BsonElement("tip")]
    public string Tip { get; set; } = string.Empty; 

    [BsonElement("svg")]
    public string Svg { get; set; } = string.Empty;

    [BsonElement("stand")]
    public List<Stand> Stand { get; set; } = new List<Stand>(); 
}

public class Stand
{
    [BsonElement("dobavljac")]
    public string Dobavljac { get; set; } = string.Empty; 

    [BsonElement("lokacija")]
    public string Lokacija { get; set; } = string.Empty; 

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
