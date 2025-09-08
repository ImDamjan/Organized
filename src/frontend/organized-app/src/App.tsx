import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { UserProvider } from "./UserContext";
import Login from "./pages/Login";
import Home from "./pages/Home";
import AddEvent from "./pages/AddEvents";
import EventDetails from "./pages/EventDetails";
import type { EventType } from "./data/events";
import { dummyEvents } from "./data/events";
import Register from "./pages/Register";
import CreateEvent from "./pages/CreateEvent";
import MyEvents from "./pages/MyEvents";
import ProfilePage from "./pages/ProfilePage";
import TestState from "./pages/TestState";
import AboutPage from "./pages/ONama";
import CalendarPage from "./pages/CalendarPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import Navbar from "./pages/editEventPage/Navbar";

function App() {
  const [events, setEvents] = useState<EventType[]>(dummyEvents);

  const addEvent = (newEvent: Omit<EventType, "id">) => {
    const newId =
      events.length > 0 ? Math.max(...events.map((e) => e.id)) + 1 : 1;
    setEvents([...events, { id: newId, ...newEvent }]);
  };

  return (
    <UserProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home events={events} />} />
          <Route path="/add" element={<AddEvent addEvent={addEvent} />} />
          <Route path="/event/:id" element={<EventDetails events={events} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/createEvent"
            element={<CreateEvent isEditMode={false} />}
          />
          <Route
            path="/editEvent/:id"
            element={<CreateEvent isEditMode={true} />}
          />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/myEvents" element={<MyEvents />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/test" element={<TestState />} />
          <Route path="/o-nama" element={<AboutPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
