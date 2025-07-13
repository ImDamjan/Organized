import React, { useState } from "react";
import "./MyEvents.css";
import { FaSearch } from "react-icons/fa";
import Navbar from "./editEventPage/Navbar";
import { Link } from "react-router-dom";

// Mock data for user events - replace with actual data fetching
const mockUserEvents = [
  {
    id: 1,
    naziv: "Sabor Vrela Homoljis",
    datum: "6. 7. 2025. u 12:00",
    status: "Aktivan",
    brojPriglaljenih: 1495,
  },
  {
    id: 2,
    naziv: "Protestna šetnja od Čačka do Kragujevca",
    datum: "2. 3. 2025. u 8:00",
    status: "Istekao",
    brojPriglaljenih: 102,
  },
  {
    id: 3,
    naziv: "Akira Fest",
    datum: "22. 7. 2026. u 20:00",
    status: "Aktivan",
    brojPriglaljenih: 0,
  },
];

const MyEvents = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredEvents, setFilteredEvents] = useState(mockUserEvents);

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredEvents(mockUserEvents);
      return;
    }
    
    const filtered = mockUserEvents.filter(event =>
      event.naziv.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredEvents(filtered);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value === "") {
      setFilteredEvents(mockUserEvents);
    }
  };

  return (
    <div className="moji-dogadjaji-wrapper">
      <Navbar />
      
      <div className="moji-dogadjaji-container">
        <div className="header-section">
          <h1 className="page-title">Moji događaji</h1>
          <Link to="/create-event" className="kreiraj-dogadjaj-btn">
            Kreiraj događaj
          </Link>
        </div>

        {/* Search bar */}
        <div className="search-section">
          <div className="search-bar-container">
            <input
              type="text"
              placeholder="Pretraži događaje..."
              className="search-input"
              value={searchTerm}
              onChange={handleSearchChange}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="search-btn" onClick={handleSearch}>
              <FaSearch />
            </button>
          </div>
        </div>

        {/* Events table */}
        <div className="events-table-container">
          <table className="events-table">
            <thead>
              <tr>
                <th>Naziv događaja</th>
                <th>Datum i vreme</th>
                <th>Status</th>
                <th>Broj prijavljenih</th>
                <th>Akcije</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.id}>
                  <td className="event-name">{event.naziv}</td>
                  <td className="event-date">{event.datum}</td>
                  <td>
                    <span 
                      className={`status-badge ${
                        event.status === "Aktivan" ? "active" : "expired"
                      }`}
                    >
                      {event.status}
                    </span>
                  </td>
                  <td className="attendees-count">
                    {event.brojPriglaljenih} prijavljenih
                  </td>
                  <td>
                    <Link 
                      to={`/event/${event.id}`} 
                      className="view-btn"
                    >
                      Uredi
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredEvents.length === 0 && (
            <div className="empty-state">
              <p>Nema pronađenih događaja.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyEvents;