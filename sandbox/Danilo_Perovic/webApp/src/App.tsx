import { useEffect, useState } from "react";
import "./App.css";
import Card from "./assets/components/Card";
const url = "http://localhost:5065/api";

function App() {
  const [cards, setCards] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  // Load cards from backend API on mount
  useEffect(() => {
    fetch(`${url}/Cards`)
      .then((res) => res.json())
      .then((data) => setCards(data))
      .catch((err) => {
        console.error("Failed to fetch cards:", err);
        setCards([]);
      });
  }, []);

  const handleCreateClick = () => {
    setIsCreating(true);
  };

  // Create new card via backend
  const handleCreateSubmit = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    try {
      const res = await fetch(`${url}/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });

      if (!res.ok) throw new Error("Create failed");

      const createdCard = await res.json();
      setCards([...cards, createdCard]);
      setNewTitle("");
      setNewContent("");
      setIsCreating(false);
    } catch (error) {
      console.error("Create error:", error);
      // Optionally show UI error feedback
    }
  };

  // Delete card via backend
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${url}/cards/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setCards(cards.filter((card) => card.id !== id));
    } catch (error) {
      console.error("Delete error:", error);
      // Optionally show UI error feedback
    }
  };

  // Update card content via backend
  const handleEditSave = async (id, newContent) => {
    const cardToUpdate = cards.find((c) => c.id === id);
    if (!cardToUpdate) return;

    const updatedCard = { ...cardToUpdate, content: newContent };

    try {
      const res = await fetch(`${url}/cards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCard),
      });

      if (!res.ok) throw new Error("Update failed");

      setCards(cards.map((card) => (card.id === id ? updatedCard : card)));
    } catch (error) {
      console.error("Update error:", error);
      // Optionally show UI error feedback
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#e5e7eb",
        padding: "2rem",
        boxSizing: "border-box",
        color: "#000000",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "2rem",
        }}
      >
        <button
          onClick={handleCreateClick}
          style={{
            backgroundColor: "#10b981",
            border: "none",
            color: "white",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          Create New Card
        </button>
      </div>

      {isCreating && (
        <div
          style={{
            backgroundColor: "#ffffff",
            padding: "20px",
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            maxWidth: "400px",
            margin: "0 auto 2rem auto",
          }}
        >
          <h2 style={{ marginBottom: "10px" }}>New Card</h2>
          <input
            type="text"
            placeholder="Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              marginBottom: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "14px",
            }}
          />
          <textarea
            placeholder="Content"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={4}
            style={{
              width: "100%",
              padding: "8px",
              marginBottom: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "14px",
              resize: "none",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button
              onClick={handleCreateSubmit}
              style={{
                backgroundColor: "#3b82f6",
                color: "white",
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
              }}
            >
              Create
            </button>
            <button
              onClick={() => setIsCreating(false)}
              style={{
                backgroundColor: "#6b7280",
                color: "white",
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "20px",
        }}
      >
        {cards.map((card) => (
          <Card
            key={card.id}
            id={card.id}
            title={card.title}
            content={card.content}
            onDelete={() => handleDelete(card.id)}
            onSave={(newContent) => handleEditSave(card.id, newContent)}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
