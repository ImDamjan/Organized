import { useEffect, useState } from "react";
import "./App.css";
import Card from "./assets/components/Card";

const backendIp = import.meta.env.VITE_DOTNET_API_IP || "localhost";
const backendPort = import.meta.env.VITE_DOTNET_API_PORT || "5065";
const url = `http://${backendIp}:${backendPort}/api`;

type cardType = {
  id: string;
  title: string;
  content: string;
};

function App() {
  const [cards, setCards] = useState<cardType[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  useEffect(() => {
    fetch(`${url}/Cards`)
      .then((res) => res.json())
      .then((data) => setCards(data))
      .catch((err) => {
        console.error("Failed to fetch cards:", err);
        setCards([]);
      });
  }, []);

  const handleCreateClick = () => setIsCreating(true);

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
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${url}/cards/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setCards(cards.filter((card) => card.id !== id));
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const handleEditSave = async (id: string, newContent: string) => {
    const cardToUpdate = cards.find((c) => c.id === id);
    if (!cardToUpdate) return;

    cardToUpdate.content = newContent;

    try {
      const res = await fetch(`${url}/cards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cardToUpdate),
      });

      if (!res.ok) throw new Error("Update failed");

      setCards([...cards]);
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  return (
    <div className="app-container">
      <div className="create-button-container">
        <button onClick={handleCreateClick} className="create-button">
          Create New Card
        </button>
      </div>

      {isCreating && (
        <div className="new-card-form">
          <h2>New Card</h2>
          <input
            type="text"
            placeholder="Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="new-card-input"
          />
          <textarea
            placeholder="Content"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={4}
            className="new-card-textarea"
          />
          <div className="new-card-buttons">
            <button onClick={handleCreateSubmit} className="create-btn">
              Create
            </button>
            <button onClick={() => setIsCreating(false)} className="cancel-btn">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="card-list">
        {cards.map((card: cardType) => (
          <Card
            key={card.id}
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
