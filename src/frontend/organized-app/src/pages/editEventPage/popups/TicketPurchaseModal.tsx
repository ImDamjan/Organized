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

  const { karte, name, image, brojPrijavljenih, datumPocetka } = event;

  const handleChange = (ticketId: string, value: number) => {
    setSelectedTickets(prev => ({
      ...prev,
      [ticketId]: value
    }));
  };

  const ukupno = karte.reduce((acc: number, ticket: any) => {
    const kolicina = selectedTickets[ticket._id] || 0;
    return acc + ticket.cena * kolicina;
  }, 0);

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
                                <div className="ticket-price">{ticket.cena}din</div>
                                <input
                                type="number"
                                min="0"
                                value={selectedTickets[ticket._id] || 0}
                                onChange={e => handleChange(ticket._id, Number(e.target.value))}
                                />
                            </div>
                            ))}
                        </div>   
                    </div>
                </div>
        </div>
        <div className="modal-summary">
          <p>Ukupan račun: {ukupno}din</p>
          <button className="modal-pay">Plati {ukupno}din</button>
        </div>
      </div>
    </div>
  );
};

export default TicketPurchaseModal;
