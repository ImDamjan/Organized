import React, { useState } from "react";
import "./TicketPurchaseModal.css";
import { KartaSvg, KalendarSvg, KorpaSvg } from "../../../assets/images";

type TicketPurchaseModalProps = {
  onClose: () => void;
  event: IncomingDogadjaj | null;
};
const url = import.meta.env.VITE_API_URL;

const TicketPurchaseModal: React.FC<TicketPurchaseModalProps> = ({
  onClose,
  event,
}) => {
  const [selectedTickets, setSelectedTickets] = useState<{
    [key: string]: number;
  }>({});
  const [posaljiNaMail, setPosaljiNaMail] = useState(false);

  if (!event) return null;

  const {
    karte,
    name,
    eventImage,
    brojPrijavljenih,
    datumPocetka,
    maxPosetilaca,
  } = event;

  const handleChange = (ticketId: string, value: number | undefined) => {
    setSelectedTickets((prev) => ({
      ...prev,
      [ticketId]: value === undefined ? 0 : value,
    }));
  };

  const formatirajDatum = (dateObj: Date | string) => {
    const date = new Date(dateObj);
    return date.toLocaleDateString("sr-RS", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const ukupanRacun = karte.reduce((sum: number, karta: any) => {
    if (!karta) return sum;
    return sum + (selectedTickets[karta.naziv] || 0) * karta.cena;
  }, 0);

  const handleResetCart = () => {
    const resetValues: { [key: string]: number } = {};
    karte.forEach((karta: any) => {
      resetValues[karta.naziv] = 0;
    });
    setSelectedTickets(resetValues);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-top">
          <img
            src={`${url}/${eventImage}`}
            alt="Event"
            className="modal-image-left"
          />
          <div className="modal-text-right">
            <h2 className="modal-title-big">{name}</h2>
            <div className="modal-stats">
              <div className="modal-stats-row">
                <p>
                  <span className="label">BROJ PRIJAVLJENIH:</span>{" "}
                  <span className="highlight">{brojPrijavljenih}</span>
                </p>
                <p>
                  <span className="label">PREOSTALO MESTA:</span>{" "}
                  <span className="highlight">
                    {maxPosetilaca === 0
                      ? "NEOGRANIČENO"
                      : maxPosetilaca - brojPrijavljenih}
                  </span>
                </p>
              </div>
              <p className="modal-date">
                <img
                  src={KalendarSvg}
                  alt="calendar"
                  className="calendar-icn"
                />
                {formatirajDatum(datumPocetka)}
              </p>
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="modal-wallet">
            <h3>Novčanik</h3>
            <div className="wallet-placeholder">Ovde ide novčanik</div>
          </div>

          <div className="modal-left">
            <h3>Izaberi kartu</h3>
            <div className="ticket-list-wrapper">
              <div className="ticket-list">
                {karte.map((ticket: any) => (
                  <div key={ticket.naziv} className="ticket-row">
                    <div className="ticket-name-group">
                      <img
                        src={KartaSvg}
                        alt="Ikonica karte"
                        className="ticket-icon"
                      />
                      <span className="ticket-name">{ticket.naziv}</span>
                    </div>
                    <div className="ticket-price">{ticket.cena} RSD</div>
                    <div className="kolicina-container">
                      <input
                        type="number"
                        min="0"
                        value={
                          selectedTickets[ticket.naziv] === undefined
                            ? "0"
                            : selectedTickets[ticket.naziv]
                        }
                        onFocus={(e) => {
                          if (
                            selectedTickets[ticket.naziv] === undefined ||
                            selectedTickets[ticket.naziv] === 0
                          ) {
                            (e.target as HTMLInputElement).select();
                          }
                        }}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            handleChange(ticket.naziv, undefined);
                          } else {
                            handleChange(ticket.naziv, parseInt(value));
                          }
                        }}
                        onBlur={() => {
                          if (selectedTickets[ticket.naziv] === undefined) {
                            handleChange(ticket.naziv, 0);
                          }
                        }}
                        className="kolicina-input"
                      />
                      <div className="plus-minus">
                        <button
                          onClick={() =>
                            handleChange(
                              ticket.naziv,
                              (selectedTickets[ticket.naziv] || 0) + 1,
                            )
                          }
                        >
                          +
                        </button>
                        <button
                          onClick={() =>
                            handleChange(
                              ticket.naziv,
                              Math.max(
                                (selectedTickets[ticket.naziv] || 0) - 1,
                                0,
                              ),
                            )
                          }
                        >
                          -
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="modal-summary">
          <div className="racun-wrapper">
            <div className="racun-container">
              <h2 className="racun-naslov">Korpa</h2>
              <hr className="racun-linija" />

              <div className="racun-stavke">
                <div className="racun-red ukupno">
                  <span>Ukupan račun</span>
                  <span>{ukupanRacun} RSD</span>
                </div>

                {karte.map(
                  (karta, index) =>
                    (selectedTickets[karta.naziv] || 0) > 0 && (
                      <div key={index} className="racun-red">
                        <span>
                          {karta.naziv} x{selectedTickets[karta.naziv]}
                        </span>
                        <span>
                          {karta.cena * selectedTickets[karta.naziv]} RSD
                        </span>
                      </div>
                    ),
                )}
              </div>
              <hr className="racun-linija" />
              <div className="checkbox-mail">
                <input
                  type="checkbox"
                  id="emailCheck"
                  checked={posaljiNaMail}
                  onChange={() => setPosaljiNaMail(!posaljiNaMail)}
                />
                <label htmlFor="emailCheck">
                  Čekirajte ako želite da vam karta stigne na email
                </label>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <button className="pay-button">Plati {ukupanRacun} RSD</button>
                <button onClick={handleResetCart} className="reset-cart-button">
                  <img src={KorpaSvg} alt="Isprazni korpu" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketPurchaseModal;
