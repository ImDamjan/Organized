import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";

import Home from "./pages/Home";
import AddEvent from "./pages/AddEvents";
import EventDetails from "./pages/EventDetails";
import type { EventType } from "./data/events";
import { dummyEvents } from "./data/events";
import Register from "./pages/Register";

function App() {
  const [events, setEvents] = useState<EventType[]>(dummyEvents);

  const addEvent = (newEvent: Omit<EventType, "id">) => {
    const newId =
      events.length > 0 ? Math.max(...events.map((e) => e.id)) + 1 : 1;
    setEvents([...events, { id: newId, ...newEvent }]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home events={events} />} />
        <Route path="/add" element={<AddEvent addEvent={addEvent} />} />
        <Route path="/event/:id" element={<EventDetails events={events} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
