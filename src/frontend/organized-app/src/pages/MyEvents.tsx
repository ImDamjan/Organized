import React, { useState, useEffect } from "react";
import "./MyEvents.css";
import { FaSearch } from "react-icons/fa";
import Navbar from "./editEventPage/Navbar";
import { Link } from "react-router-dom";
import { getMyEvents, getUserTicketsForEvent } from "../services/api";
import Footer from "./components/Footer";
import QRPopup from "./editEventPage/popups/QRPopup";
import { useLang } from "../context/LanguageContext";

const MyEvents = () => {
  const { t } = useLang();
  const [organizedEvents, setOrganizedEvents] = useState<MyEvent[]>([]);
  const [registeredEvents, setRegisteredEvents] = useState<MyEvent[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedView, setSelectedView] = useState<"organized" | "registered">(
    "organized",
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [qrPopupEventId, setQrPopupEventId] = useState<string | null>(null);
  const [qrTickets, setQrTickets] = useState<any[]>([]);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState("");

  useEffect(() => {
    getMyEvents()
      .then((data) => {
        setOrganizedEvents(data.organized || []);
        setRegisteredEvents(data.registered || []);
        setLoading(false);
      })
      .catch(() => {
        setError(t("loadEventsError"));
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const getDisplayedEvents = () => {
    const list =
      selectedView === "organized" ? organizedEvents : registeredEvents;
    return list.filter((event) =>
      event.eventName.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  };

  const displayedEvents = getDisplayedEvents();

  const handleShowQr = async (eventId: string) => {
    setQrPopupEventId(eventId);
    setQrLoading(true);
    setQrError("");
    try {
      const tickets = await getUserTicketsForEvent(eventId);
      setQrTickets(tickets);
    } catch {
      setQrError("Greška pri dohvatanju karata.");
    } finally {
      setQrLoading(false);
    }
  };

  return (
    <div className="moji-dogadjaji-wrapper-myevents">
      <Navbar />
      <div className="moji-dogadjaji-container-myevents">
        <div className="header-section-myevents">
          <h1 className="page-title-myevents">{t("myEvents")}</h1>
          <Link to="/createEvent" className="kreiraj-dogadjaj-btn-myevents">
            {t("createEvent")}
          </Link>
        </div>

        <div className="toggle-section-myevents">
          <div
            className={`toggle-container-myevents ${selectedView === "registered" ? "registered" : ""}`}
          >
            <span
              className={`toggle-label ${selectedView === "organized" ? "active" : ""}`}
              onClick={() => setSelectedView("organized")}
            >
              {t("organizedEvents")}
            </span>
            <span
              className={`toggle-label ${selectedView === "registered" ? "active" : ""}`}
              onClick={() => setSelectedView("registered")}
            >
              {t("registeredEvents")}
            </span>
          </div>
        </div>

        <div className="search-section-myevents">
          <div className="search-bar-container-myevents">
            <input
              type="text"
              placeholder={t("searchMyEventsPlaceholder")}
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
              <p>{t("loading")}</p>
            </div>
          ) : error ? (
            <div className="empty-state-myevents">
              <p>{error}</p>
            </div>
          ) : displayedEvents.length === 0 ? (
            <div className="empty-state-myevents">
              <p>{t("noEvents")}</p>
            </div>
          ) : (
            <table className="events-table-myevents">
              <tbody>
                {displayedEvents.map((event: any) => (
                  <tr key={event.eventId}>
                    <td className="event-name-myevents">
                      <Link
                        to={`/event/${event.eventId}`}
                        className="event-name-link"
                        title={t("openEventDetails")}
                      >
                        {event.eventName}
                      </Link>
                    </td>

                    <td className="event-date-myevents">
                      {new Date(event.endDate).toLocaleDateString("en-GB")},{" "}
                      {new Date(event.endDate).toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </td>

                    <td>
                      <span
                        className={`status-badge-myevents ${
                          event.isActive ? "active" : "expired"
                        }`}
                      >
                        {event.isActive ? t("active") : t("expired")}
                      </span>
                    </td>

                    {selectedView === "organized" ? (
                      <td className="attendees-count-myevents">
                        {event.registeredCount} {t("registeredCount")}
                      </td>
                    ) : (
                      <td className="attendees-count-myevents">
                        {"\u00A0"}
                      </td>
                    )}

                    <td className="actions-myevents">
                      {selectedView === "organized" ? (
                        <Link
                          to={`/editEvent/${event.eventId}`}
                          className="view-btn-myevents"
                        >
                          {t("edit")}
                        </Link>
                      ) : (
                        <button
                          className="view-btn-myevents"
                          onClick={() => setQrPopupEventId(event.eventId)}
                        >
                          {t("showTickets")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {qrPopupEventId && (
          <QRPopup
            eventId={qrPopupEventId}
            onClose={() => setQrPopupEventId(null)}
          />
        )}
      </div>
      <Footer />
    </div>
  );
};

export default MyEvents;
