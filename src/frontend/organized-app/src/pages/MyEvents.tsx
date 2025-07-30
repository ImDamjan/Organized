import React, { useState, useEffect } from "react";
import "./MyEvents.css";
import { FaSearch } from "react-icons/fa";
import Navbar from "./editEventPage/Navbar";
import { Link } from "react-router-dom";
import { getMyEvents } from "../services/api";
import { useUserContext } from "../UserContext";
import Footer from "./components/Footer";

const MyEvents = () => {
  const [events, setEvents] = useState<MyEvent[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredEvents, setFilteredEvents] = useState<MyEvent[]>([]);
  const { role } = useUserContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyEvents()
      .then((data) => {
        setEvents(data);
        setFilteredEvents(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Greška pri učitavanju događaja.");
        setLoading(false);
      });
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (!value.trim()) {
      setFilteredEvents(events);
      return;
    }
    const filtered = events.filter((event) =>
      event.eventName.toLowerCase().includes(value.toLowerCase()),
    );
    setFilteredEvents(filtered);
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
            />
            <div className="search-icon-myevents">
              <FaSearch />
            </div>
          </div>
        </div>
        <div className="events-table-container-myevents">
          {loading ? (
            <div className="empty-state-myevents">
              <p>Učitavanje...</p>
            </div>
          ) : error ? (
            <div className="empty-state-myevents">
              <p>{error}</p>
            </div>
          ) : (
            <>
              <table className="events-table-myevents">
                <tbody>
                  {filteredEvents.map((event: any) => (
                    <tr key={event.eventId}>
                      <td className="event-name-myevents">{event.eventName}</td>
                      <td className="event-date-myevents">
                        {new Date(event.endDate).toLocaleString("en-GB")}
                      </td>
                      <td>
                        <span
                          className={`status-badge-myevents ${event.isActive ? "active" : "expired"}`}
                        >
                          {event.isActive ? "Aktivan" : "Istekao"}
                        </span>
                      </td>
                      <td className="attendees-count-myevents">
                        {event.registeredCount} prijavljenih
                      </td>
                      <td>
                        {role !== "posetilac" && (
                          <Link
                            to={`/createEvent`}
                            className="view-btn-myevents"
                          >
                            Uredi
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
      <div>
        <Footer />
      </div>
    </div>
  );
};

export default MyEvents;
