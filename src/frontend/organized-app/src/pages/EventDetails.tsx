import { useParams } from "react-router-dom";
import "./EventDetails.css";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIconPng from "leaflet/dist/images/marker-icon.png";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ReactMarkdown from "react-markdown";
import { useState, useEffect } from "react";
import Navbar from "./editEventPage/Navbar";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import TicketPurchaseModal from "./editEventPage/popups/TicketPurchaseModal";
import {
  TipNewSvg,
  TipPiceSvg,
  TipHranaSvg,
  TipSmestajSvg,
  TileSvg,
  KalendarSvg,
} from "../assets/images/index";
const url = import.meta.env.VITE_API_URL;

interface MapFlyToProps {
  lat: number;
  lng: number;
}

const MapFlyTo = ({ lat, lng }: MapFlyToProps) => {
  const map = useMap();

  useEffect(() => {
    map.flyTo([lat, lng], 17, { duration: 1.5 });
  }, [lat, lng, map]);

  return null;
};

const getIconForTip = (name: string) =>
  name === "Smeštaj"
    ? TipSmestajSvg
    : name === "Hrana"
      ? TipHranaSvg
      : name === "Piće"
        ? TipPiceSvg
        : TipNewSvg;

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState<IncomingDogadjaj | null>(null);
  const [groupedSchedule, setGroupedSchedule] = useState<
    Array<Array<{ vreme: string; aktivnost: string }>>
  >([]);
  const [showModal, setShowModal] = useState(false);
  const [izabraniDan, setIzabraniDan] = useState(0);
  const [hoverovaniTip, setHoverovaniTip] = useState<string | null>(null);
  const [satelitskiPrikaz, setSatelitskiPrikaz] = useState(false);
  const [flyToLocation, setFlyToLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const customIcon = L.icon({
    iconUrl: markerIconPng,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  const formatirajKategoriju = (tekst: string) => {
    const s = tekst.replace(/_/g, " ").toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  useEffect(() => {
    if (!id) return;
    fetch(`${url}/events/${id}`)
      .then((res) => res.json())
      .then((data: IncomingDogadjaj) => {
        data.datumPocetka = new Date(data.datumPocetka);
        data.datumZavrsetka = new Date(data.datumZavrsetka);

        const grouped: {
          [key: string]: { vreme: string; aktivnost: string }[];
        } = {};
        for (const entry of data.raspored) {
          if (!grouped[entry.datum]) grouped[entry.datum] = [];
          grouped[entry.datum].push({
            vreme: entry.vreme,
            aktivnost: entry.aktivnost,
          });
        }

        setGroupedSchedule(Object.values(grouped));
        setEvent(data);
      });
  }, [id]);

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
                  src={KalendarSvg}
                  alt="Kalendar"
                  className="calendar-icon"
                />
                {event.datumPocetka.getDate()}–{event.datumZavrsetka.getDate()}.{" "}
                {event.datumPocetka.toLocaleDateString("sr-RS", {
                  month: "long",
                  year: "numeric",
                })}{" "}
              </p>
              <h1 className="event-title">{event.name}</h1>
              <div className="stats">
                <div>
                  BROJ PRIJAVLJENIH:
                  <span className="highlight-brown">
                    {event.brojPrijavljenih.toLocaleString("sr-RS")}
                  </span>
                </div>
                <div>
                  PREOSTALO MESTA:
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
                  src={`${url}/userImages/${event.owner.profilna}`}
                  alt="Organizator"
                  className="organizer-image"
                />
                <h3>{event.owner.name}</h3>
              </div>
            </div>

            <div className="sections">
              <div className="sadrzaj">
                <h3>Sadržaj</h3>
                <div className="grid">
                  {event.sadrzaj.map((item, i) => {
                    if (item.stand.length === 0) {
                      return (
                        <div key={`no-stand-${i}`} className="item">
                          <img
                            src={getIconForTip(item.tip)}
                            alt={item.tip}
                            className="sadrzaj-icon"
                          />
                          <span>{item.tip}</span>
                        </div>
                      );
                    } else {
                      return item.stand.map((dobavljac, j) => (
                        <div
                          key={`${i}-${j}`}
                          className="item"
                          onMouseEnter={() =>
                            setHoverovaniTip(`${item.tip}-${j}`)
                          }
                          onMouseLeave={() => setHoverovaniTip(null)}
                          onClick={() =>
                            setFlyToLocation({
                              lat: dobavljac.lokacija.lat,
                              lng: dobavljac.lokacija.lng,
                            })
                          }
                          style={{ position: "relative", cursor: "pointer" }}
                        >
                          <img
                            src={getIconForTip(item.tip)}
                            alt={item.tip}
                            className="sadrzaj-icon"
                          />
                          <span>{item.tip}</span>

                          {hoverovaniTip === `${item.tip}-${j}` && (
                            <div className="popup">
                              <div className="dobavljac-ime">
                                Dobavljač: <b>{dobavljac.dobavljac}</b>
                              </div>
                              <div className="stavke-lista">
                                {dobavljac.stavke.map((stavka, k) => (
                                  <div key={k}>
                                    • {stavka.imeStavke} (
                                    {stavka.kolicinaStavke})
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ));
                    }
                  })}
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
                        src={`${url}/${slika}`}
                        alt={`Dogadjaj slika ${index + 1}`}
                        className="main-image"
                      />
                    </div>
                  ))}
                </Slider>
              </div>

              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setSatelitskiPrikaz((prev) => !prev)}
                  style={{
                    position: "absolute",
                    top: "30px",
                    right: "10px",
                    zIndex: 999,
                    backgroundColor: "#ffffff73",
                    border: "none",
                    padding: "8px 12px",
                    cursor: "pointer",
                  }}
                >
                  <img
                    className="layerSlika"
                    src={TileSvg}
                    alt="Standardni prikaz"
                  />
                </button>

                <MapContainer
                  center={
                    event.adresa[0]?.koordinateAdrese || {
                      lat: 45.25,
                      lng: 19.85,
                    }
                  }
                  zoom={12}
                  scrollWheelZoom={false}
                  className="map"
                >
                  <TileLayer
                    url={
                      satelitskiPrikaz
                        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    }
                    attribution={
                      satelitskiPrikaz
                        ? "Tiles &copy; Esri"
                        : "&copy; <a href='https://carto.com/'>CARTO</a> contributors"
                    }
                  />
                  {flyToLocation && (
                    <MapFlyTo lat={flyToLocation.lat} lng={flyToLocation.lng} />
                  )}
                  <Marker
                    position={event.adresa[0].koordinateAdrese}
                    icon={customIcon}
                  >
                    <Popup>{event.adresa[0].label}</Popup>
                  </Marker>

                  {event.sadrzaj.map((sadrzajItem, index) =>
                    sadrzajItem.stand.map((standItem, standIndex) => {
                      const ikonica = getIconForTip(sadrzajItem.tip);
                      const boja = sadrzajItem.color;

                      const customDivIcon = L.divIcon({
                        html: `
                                 <div style="
                                 background: ${boja};
                                 width: 30px;
                                 height: 30px;
                                 border-radius: 50%;
                                 display: flex;
                                 align-items: center;
                                 justify-content: center;
                                 box-shadow: 0 0 5px rgba(0,0,0,0.3);
                                 ">
                                 <img src="${ikonica}" style="width: 16px; height: 16px;" />
                                 </div>`,
                        className: "",
                        iconSize: [32, 32],
                        iconAnchor: [16, 16],
                      });

                      return (
                        <Marker
                          key={`${index}-${standIndex}`}
                          position={standItem.lokacija}
                          icon={customDivIcon}
                        >
                          <Popup>
                            <b>{standItem.dobavljac}</b>
                          </Popup>
                        </Marker>
                      );
                    }),
                  )}
                </MapContainer>
              </div>
            </div>

            {groupedSchedule.length > 0 && (
              <div className="raspored">
                <h3>Raspored dešavanja</h3>
                <select
                  value={izabraniDan}
                  onChange={(e) => setIzabraniDan(parseInt(e.target.value))}
                >
                  {groupedSchedule.map((_, index) => (
                    <option key={index} value={index}>
                      DAN {index + 1}
                    </option>
                  ))}
                </select>
                <div className="raspored-lista">
                  <ul>
                    {groupedSchedule[izabraniDan].map((r, i) => (
                      <li key={i}>
                        <b>{r.vreme}</b> - {r.aktivnost}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="content">
          <div className="cta">
            <p>Zainteresovan si?</p>
            <button onClick={() => setShowModal(true)}>Učestvuj</button>
            {showModal && (
              <TicketPurchaseModal
                onClose={() => setShowModal(false)}
                event={event}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default EventDetails;
