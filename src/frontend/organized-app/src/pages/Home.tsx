import React from "react";
import "./Home.css";
import { FaSearch, FaRegCalendarAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import type { EventType } from "../data/events";
const events = [
  {
    id: 1,
    image: "/protest2.jpeg",
    title: "PROTESTNA ŠETNJA OD ČAČKA DO KRAGUJEVCA",
    date: "utorak, 25. januar 2025.",
    location: "Čačak, Srbija",
    participants: "2,560 prijavljenih",
    category: "Protest",
    placeType: "Na otvorenom", 
    description:
      "Lorem ipsum dolor sit amet consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
  {
    id: 2,
    image: "/slika.jpg",
    title: "PROTESTNA ŠETNJA OD ČAČKA DO KRAGUJEVCA",
    date: "utorak, 25. januar 2025.",
    location: "Čačak, Srbija",
    participants: "2,560 prijavljenih",
    category: "Protest",
    placeType: "Na otvorenom",
    description:
      "Lorem ipsum dolor sit amet consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",

  },
];
  

const Home = ({events}:any) => {
  return (
    <div className="home-wrapper">
      {/* Header */}
      <header className="header">
        <div className="header-left">
      <img src="/OrganizedLogo.png" alt="Logo" className="logo-img" />
      <span className="logo-text">ORGANIZED</span>
      </div>

        <nav className="nav-links">
          <a href="#">Početna</a>
          <a href="#">Dešavanja</a>
          <a href="#">O nama</a>
          <Link to="/login" className="login-button">Prijavi se</Link>
        </nav>
      </header>

      {/* Naslov */}
      <h1 className="title">Sva dešavanja</h1>

    <div className="home-container">
      {/* Search bar */}
      <div className="search-bar-wrapper">
        <div className="search-bar-container">
          <input
            type="text"
            placeholder="Pretraži željeni događaj..."
            className="search-input"
          />
          <button className="search-btn-inside">
            Pretraži <FaSearch style={{ marginLeft: "8px" }} />
          </button>
        </div>
      </div>

      {/* Filteri */}
<div className="filters-wrapper">
  <select>
    <option>Kategorija</option>
  </select>

  <div className="date-input-wrapper">
    <input type="date" />
  </div>

  <input type="text" placeholder="Mesto" />
</div>
</div>



    {/* Event grid */}
      <div className="event-grid">
        {events.map((event) => (
          <div className="event-card" key={event.id}>
            <img src={event.image} alt="Event" />
            <div className="event-info">
              <p className="event-date">
                <FaRegCalendarAlt className="icon" />
                {event.date}
              </p>
              <h2>{event.title}</h2>
              <p className="event-location">
                {event.participants} – {event.location}
              </p>
              <p className="event-description">{event.description}</p>
              <p className="event-category">
                Kategorija: <span>{event.category}</span>
              </p>
              <div>
                <span className="category-button">{event.category}</span>
                <span className="category-button">{event.placeType}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
