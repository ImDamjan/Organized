import { Link } from "react-router-dom";
import type { EventType } from "../data/events";
import './Home.css';

type HomeProps = {
  events: EventType[];
};

const Home: React.FC<HomeProps> = ({ events }) => {
  return (
    <div className="home-container">
      <h1>Lista događaja</h1>

      {/* Navigacija */}
    <nav className="home-nav">
      <button className="nav-btn" onClick={() => window.location.href = "/add"}>
        Dodaj događaj
      </button>
      <button className="nav-btn" onClick={() => window.location.href = "/register"}>
        Registracija
      </button>
    </nav>



      <ul style={{ listStyle: "none", padding: 0 }}>
        {events.map((event) => (
          <li key={event.id} style={{ marginBottom: "10px" }}>
            <Link to={`/event/${event.id}`}>
              <strong>{event.title}</strong> – {event.date}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Home;
