namespace ToDoApi.Models
{
    public class ToDoItem
    {
        public int Id { get; set; }
        public required string TaskName { get; set; }
        public bool IsCompleted { get; set; }
    }
}