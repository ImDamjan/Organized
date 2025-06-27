import React, { useState } from "react";
import AddButton from "../components/AddButton";
import "./Schedule.css";

const Schedule = () => {
  const [items, setItems] = useState([
    { time: "08.00", text: "Okupljanje ispred Gimnazije" },
    { time: "10.00", text: "Izlazak iz Čačka (prva pauza)" },
    { time: "12.00", text: "Okupljanje ispred Gimnazije" },
    { time: "16.00", text: "Izlazak iz Čačka (prva pauza)" },
    { time: "18.00", text: "Okupljanje ispred Gimnazije" },
    { time: "22.00", text: "Izlazak iz Čačka (prva pauza)" },
    { time: "08.00", text: "Okupljanje ispred Gimnazije" },
    { time: "10.00", text: "Izlazak iz Čačka (prva pauza)" },
  ]);
  const [newTime, setNewTime] = useState("");
  const [newText, setNewText] = useState("");

  const addItem = () => {
    if (!newTime || !newText) return;
    setItems([...items, { time: newTime, text: newText }]);
    setNewTime("");
    setNewText("");
  };

  return (
    <div className="schedule-container">
      <h2 id="eventPageHeaing">Raspored</h2>
      <div className="input-group">
        <input
          type="text"
          placeholder="Dodaj vreme"
          value={newTime}
          onChange={(e) => setNewTime(e.target.value)}
        />
        <input
          type="text"
          placeholder="Dodaj aktivnost"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
        />
        <AddButton />
      </div>
      <ul className="schedule-list">
        {items.map((item, index) => (
          <li key={index}>
            <strong>{item.time}</strong> · {item.text}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Schedule;
