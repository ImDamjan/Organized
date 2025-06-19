import React, { useEffect, useState } from "react";
import axios from "axios";
import "./TodoTable.css";

const API_BASE = "http://localhost:5246/api/todos";

const TodoTable = () => {
  const [todos, setTodos] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [newTodo, setNewTodo] = useState({
    title: "",
    description: "",
    isCompleted: false,
  });

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await axios.get(API_BASE);
      setTodos(response.data);
    } catch (error) {
      console.error("Greška pri učitavanju zadataka:", error);
    }
  };

  const addTodo = async () => {
    if (!newTodo.title.trim()) return;
    try {
      const todoData = {
        id: "",
        title: newTodo.title.trim(),
        description: newTodo.description.trim(),
        isCompleted: newTodo.isCompleted,
        createdAt: new Date().toISOString(),
      };

      await axios.post(API_BASE, todoData, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      setNewTodo({ title: "", description: "", isCompleted: false });
      fetchTodos();
    } catch (error) {
      console.error("Greška pri dodavanju zadatka:", error.response?.data || error.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE}/${id}`);
      fetchTodos();
    } catch (error) {
      console.error("Greška pri brisanju zadatka:", error.response?.data || error.message);
    }
  };

  const updateTodo = async (id, updatedTodo) => {
    if (!updatedTodo.title.trim()) return;
    try {
      const updateData = {
        id: updatedTodo.id || "",
        title: updatedTodo.title.trim(),
        description: updatedTodo.description?.trim() || "",
        isCompleted: updatedTodo.isCompleted,
        createdAt: updatedTodo.createdAt || new Date().toISOString(),
      };

      await axios.put(`${API_BASE}/${id}`, updateData);
      setEditingId(null);
      fetchTodos();
    } catch (error) {
      console.error("Greška pri ažuriranju zadatka:", error.response?.data || error.message);
    }
  };

  const handleTodoChange = (id, field, value) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) => (todo.id === id ? { ...todo, [field]: value } : todo))
    );
  };

  return (
    <div className="todo-container">
      <h2>To-Do Lista</h2>

      <div className="todo-form">
        <input
          type="text"
          value={newTodo.title}
          onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
          placeholder="Naslov"
          className="todo-input"
        />
        <input
          type="text"
          value={newTodo.description}
          onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
          placeholder="Opis"
          className="todo-input"
        />
        <label className="todo-checkbox-label">
          Završen:
          <input
            type="checkbox"
            checked={newTodo.isCompleted}
            onChange={(e) => setNewTodo({ ...newTodo, isCompleted: e.target.checked })}
            className="todo-checkbox"
          />
        </label>
        <button onClick={addTodo} className="todo-button">
          Dodaj
        </button>
      </div>

      <table className="todo-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Description</th>
            <th>Završen</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr key={todo.id} className="todo-row">
              <td>{todo.id}</td>
              <td>
                {editingId === todo.id ? (
                  <input
                    type="text"
                    value={todo.title}
                    onChange={(e) => handleTodoChange(todo.id, "title", e.target.value)}
                    className="todo-input"
                  />
                ) : (
                  todo.title
                )}
              </td>
              <td>
                {editingId === todo.id ? (
                  <input
                    type="text"
                    value={todo.description || ""}
                    onChange={(e) => handleTodoChange(todo.id, "description", e.target.value)}
                    className="todo-input"
                  />
                ) : (
                  todo.description || ""
                )}
              </td>
              <td style={{ textAlign: "center" }}>
                <input
                  type="checkbox"
                  checked={todo.isCompleted}
                  onChange={(e) => {
                    handleTodoChange(todo.id, "isCompleted", e.target.checked);
                    updateTodo(todo.id, { ...todo, isCompleted: e.target.checked });
                  }}
                  className="todo-checkbox"
                />
              </td>
              <td>
                {editingId === todo.id ? (
                  <button onClick={() => updateTodo(todo.id, todo)} className="todo-button">
                    Sačuvaj
                  </button>
                ) : (
                  <>
                    <button onClick={() => setEditingId(todo.id)} className="todo-button">
                      Izmeni
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="todo-button todo-button-delete"
                    >
                      Obriši
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TodoTable;
