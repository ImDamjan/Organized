using CardApi.Models;
using CardApi.Services;
using Microsoft.Extensions.DependencyInjection;
using Scalar.AspNetCore;
using DotNetEnv;
using System.IO;

var builder = WebApplication.CreateBuilder(args);

var envPath = Path.Combine(Directory.GetCurrentDirectory(), "..", "..", ".env");
Env.Load(envPath);

var portString = Environment.GetEnvironmentVariable("VITE_DOTNET_API_PORT");
int port = 5065;

if (!string.IsNullOrEmpty(portString) && int.TryParse(portString, out var p))
{
    port = p;
}

builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

builder.Services.Configure<MongoSettings>(options =>
{
    options.ConnectionString = Environment.GetEnvironmentVariable("MONGO_CONNECTION_STRING") ?? "";
    options.DatabaseName = Environment.GetEnvironmentVariable("MONGO_DATABASE_NAME") ?? "";
    options.CollectionName = Environment.GetEnvironmentVariable("MONGO_COLLECTION_NAME") ?? "Cards";
});

builder.Services.AddSingleton<CardService>();
builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseCors("AllowAll");
app.UseAuthorization();

app.MapControllers();

app.Run();
