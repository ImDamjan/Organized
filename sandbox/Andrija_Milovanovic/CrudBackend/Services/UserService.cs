using CrudBackend.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;
using System.Collections.Generic;

namespace CrudBackend.Services;

public class UserService
{
    private readonly IMongoCollection<User> _users;

    public UserService(IOptions<MongoDBSettings> settings)
    {
        var mongoSettings = settings.Value;
        var client = new MongoClient(settings.Value.ConnectionString);
        var database = client.GetDatabase(settings.Value.DatabaseName);
        _users = database.GetCollection<User>(settings.Value.CollectionName);
    }

    // Get all users
    public List<User> Get() =>
        _users.Find(user => true).ToList();

    // Get user by ID
    public User Get(string id) =>
        _users.Find(user => user.Id == id).FirstOrDefault();

    // Create new user
    public void Create(User user) =>
        _users.InsertOne(user);

    // Update existing user
    public void Update(string id, User updatedUser) =>
        _users.ReplaceOne(user => user.Id == id, updatedUser);

    // Delete user by ID
    public void Delete(string id) =>
        _users.DeleteOne(user => user.Id == id);
}