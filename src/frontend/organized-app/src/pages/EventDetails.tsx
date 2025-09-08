import { useParams } from "react-router-dom";
import "./EventDetails.css";
import {
  KalendarSvg,
  TileSvg,
  TipNewSvg,
  TipHranaSvg,
  TipPiceSvg,
  TipSmestajSvg,
  TipTusSvg,
  UpitnikSvg,
} from "../assets/images";
import "leaflet/dist/leaflet.css";
import "./EventDetails.css";
import L from "leaflet";
import markerIconPng from "leaflet/dist/images/marker-icon.png";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ReactMarkdown from "react-markdown";
import { useState, useEffect } from "react";
import { useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import TicketPurchaseModal from "./editEventPage/popups/TicketPurchaseModal";
import { getEventById } from "../services/api";
import Footer from "./components/Footer";
import { useLang } from "../context/LanguageContext";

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

const EventDetails = () => {
  const { id } = useParams();
  const { t, lang } = useLang(); // DODATO
  const [event, setEvent] = useState<IncomingDogadjaj>();
  const [showLegenda, setShowLegenda] = useState(false);

  useEffect(() => {
    getEventById(id || "").then((data: IncomingDogadjaj) => {
      data.datumPocetka = new Date(data.datumPocetka);
      data.datumZavrsetka = new Date(data.datumZavrsetka);

      // 1. Napravi mapu: datum string => niz aktivnosti
      const groupedSchedule: { [key: string]: any[] } = {};
      for (const entry of data.raspored) {
        if (!groupedSchedule[entry.datum]) groupedSchedule[entry.datum] = [];
        groupedSchedule[entry.datum].push({
          vreme: entry.vreme,
          aktivnost: entry.aktivnost,
        });
      }

      // 2. Pravi niz svih dana od pocetka do kraja eventa
      const days: { label: string; date: Date }[] = [];
      let current = new Date(data.datumPocetka);
      let end = new Date(data.datumZavrsetka);

      while (current <= end) {
        days.push({
          label: `DAN ${
            Math.round(
              (current.getTime() - data.datumPocetka.getTime()) /
                (1000 * 60 * 60 * 24),
            ) + 1
          }`,
          date: new Date(current),
        });
        current.setDate(current.getDate() + 1);
      }

      // 3. Pravi novi raspored: [{ label, date, aktivnosti }]
      const noviRaspored = days
        .map((d) => ({
          label: d.label,
          date: d.date,
          aktivnosti: groupedSchedule[d.date.toISOString().slice(0, 10)] || [],
        }))
        .filter((d) => d.aktivnosti.length > 0); // Samo dani sa aktivnostima

      data.raspored = noviRaspored;
      setEvent(data);
    });
  }, []);

  const [showModal, setShowModal] = useState(false);
  const [izabraniDan, setIzabraniDan] = useState(0);
  const [satelitskiPrikaz, setSatelitskiPrikaz] = useState(false);
  const [flyToLocation, setFlyToLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [popupContent, setPopupContent] = useState<React.ReactNode>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  let hidePopupTimeout = useRef<NodeJS.Timeout | null>(null);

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
        return TipHranaSvg;
      case "piće":
        return TipPiceSvg;
      case "smeštaj":
        return TipSmestajSvg;
      case "tuš":
        return TipTusSvg;
      default:
        return TipNewSvg;
    }
  };
  if (!event) return <div>{t("loadingEvent")}</div>; // PREVOD

  function getUniqueTypes(sadrzaj: any[]) {
    const unique: any[] = [];
    const seen = new Set();
    for (const item of sadrzaj) {
      if (!seen.has(item.tip)) {
        unique.push(item);
        seen.add(item.tip);
      }
    }
    return unique;
  }

  const formatDateRange = (start: Date, end: Date) => {
    const locale = lang === "sr" ? "sr-Latn-RS" : "en-GB"; // DODATO
    const d = (x: Date) => x.getDate(); // samo broj dana, bez tačke
    const mY = (x: Date) =>
      x.toLocaleDateString(locale, { month: "long", year: "numeric" });
    const m = (x: Date) => x.toLocaleDateString(locale, { month: "long" });

    const sameDay = start.toDateString() === end.toDateString();
    const sameMonth =
      start.getMonth() === end.getMonth() &&
      start.getFullYear() === end.getFullYear();
    const sameYear = start.getFullYear() === end.getFullYear();

    if (sameDay) return `${d(start)}. ${mY(start)}`; // 29. avgust 2025
    if (sameMonth) return `${d(start)}–${d(end)}. ${mY(start)}`; // 29–30. avgust 2025
    if (sameYear) return `${d(start)}. ${m(start)} – ${d(end)}. ${mY(end)}`; // 29. avgust – 3. septembar 2025
    return `${d(start)}. ${mY(start)} – ${d(end)}. ${mY(end)}`; // 29. decembar 2025 – 3. januar 2026
  };

  const sliderImages = [
    event.eventImage,
    ...(event.galerija && Array.isArray(event.galerija)
      ? event.galerija.filter((slika) => slika && slika !== event.eventImage)
      : []),
  ];

  const hasSadrzaj = Array.isArray(event.sadrzaj) && event.sadrzaj.length > 0;

  return (
    <>
      <div className="event-container">
        <div className="header-section">
          <div className="leva-strana">
            <div className="info">
              <p className="date-time">
                <img
                  src={KalendarSvg}
                  alt={t("calendarAlt")}
                  className="calendar-icon"
                />
                {formatDateRange(
                  new Date(event.datumPocetka),
                  new Date(event.datumZavrsetka),
                )}
              </p>

              <h1 className="event-title">{event.name}</h1>
              <div className="stats">
                <div>
                  {t("registeredNumberLabel")}{" "}
                  <span className="highlight-brown">
                    {event.brojPrijavljenih.toLocaleString(
                      lang === "sr" ? "sr-Latn-RS" : "en-GB",
                    )}
                  </span>
                </div>
                <div>
                  {t("remainingSpotsLabel")}{" "}
                  {event.maxPosetilaca === 0 ? (
                    <span className="highlight-brown">{t("unlimited")}</span>
                  ) : event.maxPosetilaca - event.brojPrijavljenih === 0 ? (
                    <span className="highlight-red">0</span>
                  ) : (
                    <span className="highlight-brown">
                      {(
                        event.maxPosetilaca - event.brojPrijavljenih
                      ).toLocaleString(lang === "sr" ? "sr-Latn-RS" : "en-GB")}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div
              className={`description-wraper ${!hasSadrzaj ? "no-limit" : ""}`}
            >
              <div className="kategorije">
                {event.kategorije.map((kategorija, index) => (
                  <span key={index} className="kategorija-tag">
                    {kategorija
                      .replace(/_/g, " ")
                      .toLowerCase()
                      .replace(/^\w/u, (c) => c.toUpperCase())}
                  </span>
                ))}
              </div>
              <div className="description">
                <ReactMarkdown>{event.opis}</ReactMarkdown>
              </div>

              <div className="tags">
                <div className="organizer">
                  <img
                    src={`${url}/${event.owner.profilePicture}`}
                    alt="Organizator"
                    className="organizer-image"
                  />
                  <h3>{event.owner.name}</h3>
                </div>
              </div>
            </div>
            {hasSadrzaj && (
              <div className="sections">
                <div className="sadrzaj">
                  <div className="sadrzaj-header">
                    <span className="sadrzaj-title">{t("contentTitle")}</span>
                    <span
                      className="legend-question"
                      onMouseEnter={() => setShowLegenda(true)}
                      onMouseLeave={() => setShowLegenda(false)}
                    >
                      <img
                        src={UpitnikSvg}
                        alt={t("legendTitle")}
                        className="legend-info-svg"
                      />
                      {showLegenda && (
                        <div className="legend-popup">
                          <div className="legenda-title">
                            {t("legendTitle")}
                          </div>
                          <div className="legend-list">
                            {getUniqueTypes(event.sadrzaj).map((item, i) => (
                              <div key={i} className="legend-item">
                                <span
                                  className="icon-bg"
                                  style={{
                                    backgroundColor: item.color || "#fffaf5",
                                  }}
                                >
                                  <img
                                    src={getIconForTip(item.tip)}
                                    alt={item.tip}
                                    className="sadrzaj-icon"
                                  />
                                </span>
                                <span
                                  style={{ margin: "0 8px", color: "#b7671b" }}
                                >
                                  –
                                </span>
                                <span className="legend-tip">{item.tip}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </span>
                  </div>
                  <div className="grid">
                    {event.sadrzaj.map((item, i) =>
                      item.stand.length === 0 ? (
                        <div key={`no-stand-${i}`} className="item">
                          <span
                            className="icon-bg"
                            style={{ backgroundColor: item.color || "#fffaf5" }}
                          >
                            <img
                              src={getIconForTip(item.tip)}
                              alt={item.tip}
                              className="sadrzaj-icon"
                            />
                          </span>
                          <span>{item.tip}</span>
                        </div>
                      ) : (
                        item.stand.map((stand, j) => (
                          <div
                            key={`${i}-${j}`}
                            className="item"
                            onMouseEnter={(e) => {
                              if (hidePopupTimeout.current)
                                clearTimeout(hidePopupTimeout.current);
                              const rect = (
                                e.currentTarget as HTMLElement
                              ).getBoundingClientRect();
                              let left = rect.left + window.scrollX;
                              const width = 240;
                              if (left + width > window.innerWidth) {
                                left = window.innerWidth - width - 12;
                              }
                              setPopupPosition({
                                top: rect.bottom + window.scrollY + 2,
                                left: left,
                              });
                              setPopupContent(
                                <div
                                  style={{ maxHeight: 230, overflowY: "auto" }}
                                >
                                  <div className="dobavljac-ime">
                                    {t("supplierPrefix")}:{" "}
                                    <b>{stand.dobavljac}</b>
                                  </div>
                                  <div className="stavke-lista">
                                    {stand.stavke && stand.stavke.length > 0 ? (
                                      stand.stavke.map((stavka, k) => (
                                        <div key={k}>
                                          • {stavka.imeStavke} (
                                          {stavka.kolicinaStavke})
                                        </div>
                                      ))
                                    ) : (
                                      <div>{t("noItemsAtStand")}</div>
                                    )}
                                  </div>
                                </div>,
                              );
                              setPopupVisible(true);
                            }}
                            onMouseLeave={() => {
                              hidePopupTimeout.current = setTimeout(() => {
                                setPopupVisible(false);
                                setPopupPosition(null);
                                setPopupContent(null);
                              }, 120);
                            }}
                            onClick={() => {
                              setFlyToLocation({
                                lat: stand.lokacija.lat,
                                lng: stand.lokacija.lng,
                              });
                            }}
                            style={{ position: "relative", cursor: "pointer" }}
                          >
                            <span
                              className="icon-bg"
                              style={{
                                backgroundColor: item.color || "#fffaf5",
                              }}
                            >
                              <img
                                src={getIconForTip(item.tip)}
                                alt={item.tip}
                                className="sadrzaj-icon"
                              />
                            </span>
                            <span>{stand.nazivStanda}</span>
                          </div>
                        ))
                      ),
                    )}
                    {popupVisible && popupPosition && (
                      <div
                        className="popup"
                        style={{
                          position: "fixed",
                          top: popupPosition.top,
                          left: popupPosition.left,
                          zIndex: 9999,
                          maxWidth: 320,
                          pointerEvents: "auto",
                          marginTop: 0,
                        }}
                        onMouseEnter={() => {
                          if (hidePopupTimeout.current)
                            clearTimeout(hidePopupTimeout.current);
                          setPopupVisible(true);
                        }}
                        onMouseLeave={() => {
                          hidePopupTimeout.current = setTimeout(() => {
                            setPopupVisible(false);
                            setPopupPosition(null);
                            setPopupContent(null);
                          }, 120);
                        }}
                      >
                        {popupContent}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="desna-strana">
            <div className="media">
              <div className="slider-wrapper">
                <Slider
                  dots={true}
                  infinite={sliderImages.length > 1}
                  speed={500}
                  slidesToShow={1}
                  slidesToScroll={1}
                  arrows={false}
                >
                  {sliderImages.map((slika, index) => (
                    <div key={index}>
                      <img
                        src={`${url}/${slika}`}
                        alt={`Dogadjaj slika ${index === 0 ? "Naslovna" : index}`}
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
                    zIndex: 99,
                    backgroundColor: "#ffffff73",
                    border: "none",
                    padding: "8px 12px",
                    cursor: "pointer",
                  }}
                >
                  <img
                    className="layerSlika"
                    src={TileSvg}
                    alt={t("mapStandardViewAlt")}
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
                      const boja = sadrzajItem.color;
                      const ikonica = getIconForTip(sadrzajItem.tip);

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
            {event.raspored.length > 0 && (
              <div className="raspored">
                <h3>{t("scheduleHeading")}</h3>
                <select
                  value={izabraniDan}
                  onChange={(e) => setIzabraniDan(parseInt(e.target.value))}
                >
                  {event.raspored.map((dan, index) => (
                    <option key={index} value={index}>
                      {dan.label}
                    </option>
                  ))}
                </select>
                <div className="raspored-lista">
                  <ul>
                    {event.raspored[izabraniDan]?.aktivnosti.map((r, i) => (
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
            <p>{t("interestedQuestion")}</p>
            <button onClick={() => setShowModal(true)}>
              {t("participateButton")}
            </button>
            {showModal && (
              <TicketPurchaseModal
                onClose={() => setShowModal(false)}
                event={event}
              />
            )}
          </div>
        </div>
      </div>
      <div>
        <Footer />
      </div>
    </>
  );
};

export default EventDetails;
