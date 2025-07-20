import { useState } from "react";
import { Link } from "react-router-dom";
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
import Wallet from "./pages/components/Wallet";
import ProfilePage from './pages/ProfilePage';
import TestState from "./pages/TestState";

// Test komponenta za Wallet
const WalletTest = () => {
  const handleAddFunds = () => {
    console.log("Dodaj sredstva clicked");
  };

  const handleWithdraw = () => {
    console.log("Podigni novac clicked");
  };

  return (
    <div
      style={{
        padding: "40px",
        background: "#f5f5f5",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Wallet
        balance={14235.34}
        onAddFunds={handleAddFunds}
        onWithdraw={handleWithdraw}
      />
    </div>
  );
};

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
        <Routes>
          <Route path="/" element={<Home events={events} />} />
          <Route path="/add" element={<AddEvent addEvent={addEvent} />} />
          <Route path="/event/:id" element={<EventDetails events={events} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/createEvent" element={<CreateEvent />} />
          <Route path="/myEvents" element={<MyEvents />} />
          <Route path="/wallet-test" element={<WalletTest />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/test" element={<TestState />} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
