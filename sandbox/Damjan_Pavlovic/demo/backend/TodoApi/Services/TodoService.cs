using MongoDB.Driver;
using TodoApi.Models;

namespace TodoApi.Services;

public class TodoService
{
    private readonly IMongoCollection<Todo> _todos;

    public TodoService(TodoDatabaseSettings settings)
    {
        var client = new MongoClient(settings.ConnectionString);
        var database = client.GetDatabase(settings.DatabaseName);
        _todos = database.GetCollection<Todo>(settings.TodoCollectionName);
    }

    public async Task<List<Todo>> GetAsync() =>
        await _todos.Find(todo => true).ToListAsync();

    public async Task<Todo?> GetAsync(string id) =>
        await _todos.Find(todo => todo.Id == id).FirstOrDefaultAsync();

    public async Task CreateAsync(Todo newTodo) =>
        await _todos.InsertOneAsync(newTodo);

    public async Task UpdateAsync(string id, Todo updatedTodo) =>
        await _todos.ReplaceOneAsync(todo => todo.Id == id, updatedTodo);

    public async Task DeleteAsync(string id) =>
        await _todos.DeleteOneAsync(todo => todo.Id == id);
}
