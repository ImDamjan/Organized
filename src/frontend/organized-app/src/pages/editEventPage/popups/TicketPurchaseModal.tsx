import React, { useState } from 'react';
import './TicketPurchaseModal.css';

type TicketPurchaseModalProps = {
  onClose: () => void;
  event: any;
};

const TicketPurchaseModal: React.FC<TicketPurchaseModalProps> = ({
  onClose,
  event
}) => {
  const [selectedTickets, setSelectedTickets] = useState<{ [key: string]: number }>({});

  const { karte, name, image, brojPrijavljenih, datumPocetka, kolicine } = event;

  const handleChange = (ticketId: string, value: number) => {
    setSelectedTickets(prev => ({
      ...prev,
      [ticketId]: value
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
      minute: "2-digit"
    });
  };
  const [posaljiNaMail, setPosaljiNaMail] = useState(false);

  const ukupanRacun = karte.reduce((sum, karta) => {
    if (!karta) return sum;
    return sum + (selectedTickets[karta._id] || 0) * karta.cena;
  }, 0);

  const handleResetCart = () => {
    const resetValues: { [key: string]: number } = {};
    karte.forEach((karta: any) => {
      resetValues[karta._id] = 0;
    });
    setSelectedTickets(resetValues);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header-top">
            <img src={image} alt="Event" className="modal-image-left" />
            <div className="modal-text-right">
                <h2 className="modal-title-big">{name}</h2>
                <div className="modal-stats">
                    <div className="modal-stats-row">
                        <p><span className="label">BROJ PRIJAVLJENIH:</span> <span className="highlight">{brojPrijavljenih}</span></p>
                        <p><span className="label">PREOSTALO MESTA:</span> <span className="highlight">
                        {event.maxPosetilaca === 0 ? 'NEOGRANIČENO' : event.maxPosetilaca - brojPrijavljenih}
                        </span></p>
                    </div>
                    <p className="modal-date">
                        <img src="/Kalendar.svg" alt="calendar" className="calendar-icn" />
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
                        <div className='ticket-list'>
                            {karte.map((ticket: any) => (
                            <div key={ticket._id} className="ticket-row">
                                <div className="ticket-name-group">
                                    <img src="/kartaSvg.svg" alt="Ikonica karte" className="ticket-icon" />
                                    <span className="ticket-name">{ticket.naziv}</span>
                                </div>
                                <div className="ticket-price">{ticket.cena} RSD</div>
                                <div className="kolicina-container">
                                  <input
                                    type="number"
                                    min="0"
                                    value={selectedTickets[ticket._id] === undefined ? "0" : selectedTickets[ticket._id]}
                                    onFocus={(e) => {
                                      if (selectedTickets[ticket._id] === undefined || selectedTickets[ticket._id] === 0) {
                                        e.target.select(); // Označi nulu da odmah nestane kad korisnik krene da kuca
                                      }
                                    }}
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      if (value === "") {
                                        handleChange(ticket._id, undefined);
                                      } else {
                                        handleChange(ticket._id, parseInt(value));
                                      }
                                    }}
                                    onBlur={() => {
                                      if (selectedTickets[ticket._id] === undefined) {
                                        handleChange(ticket._id, 0);
                                      }
                                    }}
                                    className="kolicina-input"
                                  />
                                  <div className="plus-minus">
                                    <button onClick={() => handleChange(ticket._id, (selectedTickets[ticket._id] || 0) + 1)}>+</button>
                                    <button onClick={() => handleChange(ticket._id, Math.max((selectedTickets[ticket._id] || 0) - 1, 0))}>-</button>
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

                {karte.map((karta, index) => (
                  (selectedTickets[karta._id] || 0) > 0 && (
                    <div key={index} className="racun-red">
                      <span>{karta.naziv}  x{selectedTickets[karta._id]}</span>
                      <span>{karta.cena * selectedTickets[karta._id]}  RSD</span>
                    </div>
                  )
                ))}
              
              </div>
              <hr className="racun-linija" />
              <div className="checkbox-mail">
                <input
                  type="checkbox"
                  id="emailCheck"
                  checked={posaljiNaMail}
                  onChange={() => setPosaljiNaMail(!posaljiNaMail)}
                />
                <label htmlFor="emailCheck">Čekirajte ako želite da vam karta stigne na email</label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <button className="pay-button">Plati {ukupanRacun} RSD</button>
                <button onClick={handleResetCart} className="reset-cart-button">
                  <img src="/korpa.svg" alt="Isprazni korpu" />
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
