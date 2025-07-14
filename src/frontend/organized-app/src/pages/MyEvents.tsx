import React, { useState } from "react";
import "./MyEvents.css";
import { FaSearch } from "react-icons/fa";
import Navbar from "./editEventPage/Navbar";
import { Link } from "react-router-dom";

import { useUserContext } from "../UserContext";

// Mock data for user events - replace with actual data fetching
const mockUserEvents = [
  {
    id: 1,
    naziv: "Sabor Vrela Homolja",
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

  const { role } = useUserContext();

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredEvents(mockUserEvents);
      return;
    }
    const filtered = mockUserEvents.filter((event) =>
      event.naziv.toLowerCase().includes(searchTerm.toLowerCase()),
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
    <div className="moji-dogadjaji-wrapper-myevents">
      <Navbar />
      <div className="moji-dogadjaji-container-myevents">
        <div className="header-section-myevents">
          <h1 className="page-title-myevents">Moji događaji</h1>
          {role !== "posetilac" && (
            <Link to="/createEvent" className="kreiraj-dogadjaj-btn-myevents">
              Kreiraj događaj
            </Link>
          )}
        </div>
        <div className="search-section-myevents">
          <div className="search-bar-container-myevents">
            <input
              type="text"
              placeholder="Pretraži događaje..."
              className="search-input-myevents"
              value={searchTerm}
              onChange={handleSearchChange}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            />
            <div className="search-icon-myevents">
              <FaSearch />
            </div>
          </div>
        </div>
        <div className="events-table-container-myevents">
          <table className="events-table-myevents">
            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.id}>
                  <td className="event-name-myevents">{event.naziv}</td>
                  <td className="event-date-myevents">{event.datum}</td>
                  <td>
                    <span
                      className={`status-badge-myevents ${
                        event.status === "Aktivan" ? "active" : "expired"
                      }`}
                    >
                      {event.status}
                    </span>
                  </td>
                  <td className="attendees-count-myevents">
                    {event.brojPriglaljenih} prijavljenih
                  </td>
                  <td>
                    {role !== "posetilac" && (
                      <Link to={`/createEvent`} className="view-btn-myevents">
                        Uredi
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredEvents.length === 0 && (
            <div className="empty-state-myevents">
              <p>Nema pronađenih događaja.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyEvents;
