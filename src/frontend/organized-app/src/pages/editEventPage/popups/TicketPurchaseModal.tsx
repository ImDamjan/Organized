import React, { useState } from 'react';
import './TicketPurchaseModal.css';
import Wallet from '../../components/Wallet';

type TicketPurchaseModalProps = {
  onClose: () => void;
  event: any;
};

const TicketPurchaseModal: React.FC<TicketPurchaseModalProps> = ({
  onClose,
  event
}) => {
  const [walletBalance, setWalletBalance] = useState(5000);
  const [selectedTickets, setSelectedTickets] = useState<{ [key: string]: number }>({});
  const [posaljiNaMail, setPosaljiNaMail] = useState(false);

  const { karte, name, image, brojPrijavljenih, datumPocetka } = event;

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
  const [openedDescriptions, setOpenedDescriptions] = useState<{ [key: string]: boolean }>({});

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

  const toggleDescription = (ticketId: string) => {
    setOpenedDescriptions(prev => ({
      ...prev,
      [ticketId]: !prev[ticketId]
    }));
  };


  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header-top">
            <img src={event.image} alt="Event" className="modal-image-left" />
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
        </div>

        <div className="modal-content">
          <div className="modal-wallet">
            <Wallet
              balance={walletBalance}
              onAddFunds={handleAddFunds}
              onWithdraw={handleWithdraw}
            />
          </div>

            <div className="modal-left">
                  
                    <div className="ticket-list-wrapper">
                      <div className="izaberi-kartu-header">
                        <h3>Izaberi kartu</h3>
                        <img className='izberi-kartu-icn' src='/karta.svg' alt='Izaberi kartu' />
                      </div>
                        <div className='ticket-list'>
                            {karte.map((ticket: any) => {
                              const isOpened = openedDescriptions[ticket._id] || false;
                              const hasOpis = ticket.opis && ticket.opis.trim() !== "";

                              return (
                                <div 
                                  key={ticket._id} 
                                  className={`ticket-row ${hasOpis ? "clickable-row" : ""} ${isOpened ? "expanded-row" : ""}`}
                                  onClick={() => {
                                    if (hasOpis) toggleDescription(ticket._id);
                                  }}
                                >
                                  <div className="ticket-row-content">
                                    <div className="ticket-name-group">
                                      <div className="ticket-name-container">
                                        <img src="/kartaSvg.svg" alt="Ikonica" className="ticket-icon" />
                                        <span>{ticket.naziv}</span>
                                      </div>
                                    </div>

                                    <div className="ticket-price">{ticket.cena} RSD</div>

                                    <div className="kolicina-container" onClick={e => e.stopPropagation()}>
                                      <input
                                        type="number"
                                        min="0"
                                        value={selectedTickets[ticket._id] === undefined ? "0" : selectedTickets[ticket._id]}
                                        onFocus={(e) => {
                                          if (selectedTickets[ticket._id] === undefined || selectedTickets[ticket._id] === 0) {
                                            e.target.select();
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
                                  {isOpened && (
                                    <div className="ticket-description">
                                      {ticket.opis}
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                        </div>   
                    </div>
                    <div className="ticket-price">{ticket.cena} RSD</div>
                    <div className="kolicina-container">
                      <input
                        type="number"
                        min="0"
                        value={selectedTickets[ticket._id] === undefined ? "0" : selectedTickets[ticket._id]}
                        onFocus={(e) => {
                          if (selectedTickets[ticket._id] === undefined || selectedTickets[ticket._id] === 0) {
                            e.target.select();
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
              <div className="cart-title">
                Korpa
                <img src="/basket.svg" alt="Korpa" className="basket-icon" />
              </div>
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
