import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { EventType } from "../data/events";
import './AddEvent.css';

type AddEventProps = {
  addEvent: (event: Omit<EventType, "id">) => void;
};

const AddEvent: React.FC<AddEventProps> = ({ addEvent }) => {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !description) {
      alert("Popunite sva polja!");
      return;
    }

    addEvent({ title, date, description });
    navigate("/");
  };

  return (
      <div className="add-event-container">
      <h1>Dodaj novi događaj</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Naslov:{" "}
            <input
              type="text"
              placeholder="Naziv događaja"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label>
            Datum:{" "}
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label>
            Opis:{" "}
            <textarea
              placeholder="Unesite opis događaja"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              cols={50}
            />
          </label>
        </div>
        <button type="submit" style={{ marginTop: "10px" }}>
          Dodaj događaj
        </button>
      </form>
    </div>
  );
};

export default AddEvent;
