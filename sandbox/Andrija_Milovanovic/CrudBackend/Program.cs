using CrudBackend.Services; // prilagodi namespace prema tvom projektu
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

// Učitaj konfiguracioni deo "MongoDBSettings" iz appsettings.json
builder.Services.Configure<MongoDBSettings>(
    builder.Configuration.GetSection("MongoDBSettings"));



// Registruj UserService kao singleton servis
builder.Services.AddSingleton<UserService>();

// Dodaj kontrolere ako ih koristiš
builder.Services.AddControllers();

// Dodaj Swagger za lakše testiranje API-ja (opciono)
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        builder =>
        {
            builder.WithOrigins("http://localhost:3000")
                   .AllowAnyHeader()
                   .AllowAnyMethod();
        });
});

var app = builder.Build();

app.UseCors("AllowReactApp");

// Omogući Swagger UI samo u razvojnom okruženju
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();


// Klasa za konfiguraciju MongoDB parametara - može biti u posebnom fajlu
public class MongoDBSettings
{
    public string ConnectionString { get; set; } = null!; // inicijalizacija da ne baca warning
    public string DatabaseName { get; set; } = null!;
    public string CollectionName { get; set; } = null!;
}
