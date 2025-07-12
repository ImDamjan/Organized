import { useParams } from "react-router-dom";
import "./EventDetails.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIconPng from "leaflet/dist/images/marker-icon.png";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ReactMarkdown from "react-markdown";
import { useState, useEffect } from "react";
import Navbar from "./editEventPage/Navbar";

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState<any>(null);

  useEffect(() => {
    fetch("/event.json")
      .then((res) => res.json())
      .then((data) => {
        // Transformiši datume jer iz MongoDB dolazi kao objekat sa $date
        data.datumPocetka = new Date(data.datumPocetka.$date);
        data.datumZavrsetka = new Date(data.datumZavrsetka.$date);

        // Grupisanje rasporeda po danima (raspored: niz dana, svaki dan niz aktivnosti)
        const groupedSchedule: { [key: string]: any[] } = {};
        for (const entry of data.raspored) {
          if (!groupedSchedule[entry.datum]) groupedSchedule[entry.datum] = [];
          groupedSchedule[entry.datum].push({
            vreme: entry.vreme,
            aktivnost: entry.aktivnost,
          });
        }
        data.raspored = Object.values(groupedSchedule);

        setEvent(data);
      });
  }, []);
  const [izabraniDan, setIzabraniDan] = useState(0);
  const [hoverovaniTip, setHoverovaniTip] = useState<string | null>(null);

  const customIcon = L.icon({
    iconUrl: markerIconPng,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  const formatirajKategoriju = (tekst: string) => {
    const s = tekst.replace(/_/g, " ").toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  const getIconForTip = (tip: string) => {
    switch (tip.toLowerCase()) {
      case "hrana":
        return "../TipHrana.svg";
      case "piće":
        return "../TipPiće.svg";
      case "smeštaj":
        return "../TipSmeštaj.svg";
      case "tuš":
        return "../TipTuš.svg";
      default:
        return "../TipNew.svg";
    }
  };
  if (!event) return <div>Učitavanje...</div>;
  return (
    <>
      <Navbar />
      <div className="event-container">
        <div className="header-section">
          <div className="leva-strana">
            <div className="info">
              <p className="date-time">
                <img
                  src="/Kalendar.svg"
                  alt="Kalendar"
                  className="calendar-icon"
                />
                {new Date(event.datumPocetka).getDate()}–
                {new Date(event.datumZavrsetka).getDate()}.{" "}
                {new Date(event.datumPocetka).toLocaleDateString("sr-RS", {
                  month: "long",
                  year: "numeric",
                })}{" "}
              </p>
              <h1 className="event-title">{event.name}</h1>
              <div className="stats">
                <div>
                  BROJ PRIJAVLJENIH:{" "}
                  <span className="highlight-brown">
                    {event.brojPrijavljenih.toLocaleString("sr-RS")}
                  </span>
                </div>
                <div>
                  PREOSTALO MESTA:{" "}
                  {event.maxPosetilaca === 0 ? (
                    <span className="highlight-brown">NEOGRANIČENO</span>
                  ) : event.maxPosetilaca - event.brojPrijavljenih === 0 ? (
                    <span className="highlight-red">0</span>
                  ) : (
                    <span className="highlight-brown">
                      {(
                        event.maxPosetilaca - event.brojPrijavljenih
                      ).toLocaleString("sr-RS")}
                    </span>
                  )}
                </div>
              </div>
              <div className="description">
                <ReactMarkdown>{event.opis}</ReactMarkdown>
              </div>
            </div>

            <div className="kategorije">
              {event.kategorije.map((kategorija, index) => (
                <span key={index} className="kategorija-tag">
                  {formatirajKategoriju(kategorija)}
                </span>
              ))}
            </div>

            <div className="tags">
              <div className="organizer">
                <img
                  src={event.profilnaSlika}
                  alt="Organizator"
                  className="organizer-image"
                />
                <h3>{event.organizator}</h3>
              </div>
            </div>
            <div className="sections">
              <div className="sadrzaj">
                <h3>Sadržaj</h3>
                <div className="grid">
                  {event.sadrzaj.map((item, i) => (
                    <div
                      key={i}
                      className="item"
                      onMouseEnter={() => setHoverovaniTip(item.tip)}
                      onMouseLeave={() => setHoverovaniTip(null)}
                      style={{ position: "relative" }}
                    >
                      <img
                        src={getIconForTip(item.tip)}
                        alt={item.tip}
                        className="sadrzaj-icon"
                      />
                      <span>{item.tip}</span>

                      {hoverovaniTip === item.tip && item.stand.length > 0 && (
                        <div className="popup">
                          {item.stand[0].dobavljac && (
                            <div className="dobavljac-ime">
                              Dobavljač: <b>{item.stand[0].dobavljac}</b>
                            </div>
                          )}
                          {item.stand[0].stavke.map((stavka, idx) => (
                            <div key={idx}>
                              • {stavka.imeStavke} ({stavka.kolicinaStavke})
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="desna-strana">
            <div className="media">
              <div className="slider-wrapper">
                <Slider
                  dots={true}
                  infinite={true}
                  speed={500}
                  slidesToShow={1}
                  slidesToScroll={1}
                  arrows={false}
                >
                  {event.galerija.map((slika, index) => (
                    <div key={index}>
                      <img
                        src={slika}
                        alt={`Dogadjaj slika ${index + 1}`}
                        className="main-image"
                      />
                    </div>
                  ))}
                </Slider>
              </div>

              <MapContainer
                center={
                  event.sadrzaj[0]?.stand[0]?.lokacija || {
                    lat: 45.25,
                    lng: 19.85,
                  }
                }
                zoom={13}
                scrollWheelZoom={false}
                className="map"
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker
                  position={
                    event.sadrzaj[0]?.stand[0]?.lokacija
                  }
                  icon={customIcon}
                >
                  <Popup>{event.adresa[0].label}</Popup>
                </Marker>
              </MapContainer>
            </div>

            <div className="raspored">
              <h3>Raspored dešavanja</h3>
              <select
                value={izabraniDan}
                onChange={(e) => setIzabraniDan(parseInt(e.target.value))}
              >
                {event.raspored.map((_, index) => (
                  <option key={index} value={index}>
                    DAN {index + 1}
                  </option>
                ))}
              </select>
              <ul>
                {event.raspored[izabraniDan].map((r, i) => (
                  <li key={i}>
                    <b>{r.vreme}</b> - {r.aktivnost}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="content">
          <div className="cta">
            <p>Zainteresovan si?</p>
            <button>Učestvuj</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default EventDetails;
