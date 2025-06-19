# 📘 Dokumentacija za pokretanje projekta (.NET Core REST API + MongoDB)

## ✅ Neophodni alati i paketi za pokretanje aplikacije

### 1. Instalacija .NET SDK 9

- Neophodan za razvoj i pokretanje backenda
- Preuzeti .NET SDK 9 sa [zvaničnog sajta](https://dotnet.microsoft.com/en-us/download/dotnet/9.0)
- Instalaciju pratiti prema uputstvu za vaš operativni sistem

---

### 2. Instalacija Visual Studio 2022/2023

- Preuzeti sa [zvanične stranice](https://visualstudio.microsoft.com/)
- Prilikom instalacije izabrati sledeće komponente:
  - ✅ ASP.NET and web development
  - ✅ .NET 9 SDK (ako nije već instaliran)
- Preporučene ekstenzije:
  - ✅ NuGet Package Manager (dolazi preinstaliran)

---

### 3. Instalacija MongoDB i MongoDB Compass

- Preuzeti MongoDB sa [zvaničnog sajta](https://www.mongodb.com/try/download/community)
- Instalirati takođe i MongoDB Compass za grafički prikaz baze podataka (nije obavezno)

---

### 4. Instalacija NuGet paketa za rad sa MongoDB

U Visual Studio-u:

- Otvoriti **Solution Explorer**

- Desni klik na projekat → **Manage NuGet Packages**

- Instalirati sledeći paket:

- `MongoDB.Driver`

---

## ▶️ Pokretanje projekta

### 1. Konfiguracija MongoDB konekcije

U `appsettings.json` dodati konekcione podatke:

```json
"MongoDB": {
  "ConnectionString": "mongodb://localhost:27017",
  "DatabaseName": "MyApiDb"
}
```

---

### 2. Injektovanje Mongo servisa

U `Program.cs` ili `Startup.cs` registruj servis za pristup kolekcijama:

```csharp
builder.Services.Configure<DatabaseSettings>(
    builder.Configuration.GetSection("MongoDB"));

builder.Services.AddSingleton<IMongoClient>(
    s => new MongoClient(builder.Configuration["MongoDB:ConnectionString"]));

builder.Services.AddScoped<IMyEntityService, MyEntityService>();
```

Napraviti klasu `DatabaseSettings.cs` i servise za rad sa kolekcijama.

---

### 3. Pokretanje aplikacije

- Otvoriti rešenje u Visual Studio-u
- Pokrenuti aplikaciju pritiskom na **Start** ili **Ctrl+F5**
- Dokumentacija REST API-ja biće dostupna preko **Scalar UI** ili **Swagger** ako je podešen

---

## 🌐 Osnove REST API-ja u .NET Core (Uvod za početnike)

### Šta je REST API?

REST (Representational State Transfer) je stil arhitekture za komunikaciju između klijenta i servera preko HTTP protokola.

U .NET Core aplikaciji koristi se ASP.NET Core Web API koji omogućava kreiranje RESTful servisa.

---

### 📦 Struktura REST API-ja u .NET Core-u:

#### 1. 📁 `Models/` – definisanje modela (klasa koja predstavlja entitet)

```csharp
public class Product
{
    public string Id { get; set; }
    public string Name { get; set; }
    public decimal Price { get; set; }
}
```

#### 2. 📁 `Services/` – logika za rad sa bazom

```csharp
public class ProductService
{
    private readonly IMongoCollection<Product> _products;

    public ProductService(IOptions<DatabaseSettings> settings)
    {
        var client = new MongoClient(settings.Value.ConnectionString);
        var database = client.GetDatabase(settings.Value.DatabaseName);
        _products = database.GetCollection<Product>("Products");
    }

    public List<Product> Get() => _products.Find(p => true).ToList();
    public Product Get(string id) => _products.Find(p => p.Id == id).FirstOrDefault();
    public void Create(Product product) => _products.InsertOne(product);
    public void Update(string id, Product productIn) => _products.ReplaceOne(p => p.Id == id, productIn);
    public void Remove(string id) => _products.DeleteOne(p => p.Id == id);
}
```

#### 3. 📁 `Controllers/` – API krajevi (endpoints)

```csharp
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ProductService _service;

    public ProductsController(ProductService service)
    {
        _service = service;
    }

    [HttpGet]
    public ActionResult<List<Product>> Get() => _service.Get();

    [HttpGet("{id}")]
    public ActionResult<Product> Get(string id) => _service.Get(id);

    [HttpPost]
    public ActionResult<Product> Create(Product product)
    {
        _service.Create(product);
        return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
    }

    [HttpPut("{id}")]
    public IActionResult Update(string id, Product productIn)
    {
        var product = _service.Get(id);
        if (product == null) return NotFound();
        _service.Update(id, productIn);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(string id)
    {
        var product = _service.Get(id);
        if (product == null) return NotFound();
        _service.Remove(id);
        return NoContent();
    }
}
```

---

### 🔧 Testiranje API-ja

Možeš koristiti:

- **Scalar UI** (ako je podešen u projektu)
- **Swagger** (ako koristiš `Swashbuckle.AspNetCore` paket)
- **Postman** ili **curl** za manuelno testiranje zahteva

---

## ℹ️ Napomene

- MongoDB ne zahteva unapred definisanu šemu baze
- Za početak nije potrebna migracija (kao kod SQL baza)
- Entiteti se čuvaju kao BSON dokumenti u kolekcijama

