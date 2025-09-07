import React, { useState } from "react";
import "./TicketPurchaseModal.css";
import Wallet from "../../components/Wallet";
import "../../components/Wallet.css";
import { KalendarSvg, TicketIconSvg, KorpaSvg } from "../../../assets/images";
import { purchaseTickets, getWalletBalance, withdrawFunds, sendTicketToEmail } from "../../../services/api";
import { useLang } from "../../../context/LanguageContext";

const url = import.meta.env.VITE_API_URL;

type TicketPurchaseModalProps = {
  onClose: () => void;
  event: IncomingDogadjaj;
};

const TicketPurchaseModal: React.FC<TicketPurchaseModalProps> = ({ onClose, event }) => {
  const { t, lang } = useLang();

  const [selectedTickets, setSelectedTickets] = useState<{ [key: string]: number }>({});
  const { karte, name, eventImage, brojPrijavljenih, datumPocetka } = event;

  const handleChange = (ticketId: string, value: number) => {
    setSelectedTickets((prev) => ({
      ...prev,
      [ticketId]: value,
    }));
  };

  const formatirajDatum = (dateObj: Date | string) => {
    const date = new Date(dateObj);
    return date.toLocaleDateString("sr-Latn-RS", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const [confirmReset, setConfirmReset] = useState(false);
  const [shakeReset, setShakeReset] = useState(false);
  const [posaljiNaMail, setPosaljiNaMail] = useState(false);
  const [openedDescriptions, setOpenedDescriptions] = useState<{ [key: string]: boolean }>({});
  const [paying, setPaying] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletRefreshKey, setWalletRefreshKey] = useState(0);

  const [noFundsMsg, setNoFundsMsg] = useState(false); // Dodato za poruku
  const [successMsg, setSuccessMsg] = useState(false);

  const ukupanRacun = karte.reduce((sum, karta) => {
    if (!karta) return sum;
    return sum + (selectedTickets[karta.id] || 0) * karta.cena;
  }, 0);

  const handleResetCart = () => {
    const resetValues: { [key: string]: number } = {};
    karte.forEach((karta: any) => {
      resetValues[karta.id] = 0;
    });
    setSelectedTickets(resetValues);
  };

  const toggleDescription = (ticketId: string) => {
    setOpenedDescriptions((prev) => ({
      ...prev,
      [ticketId]: !prev[ticketId],
    }));
  };

  // Klik na “Plati”
  const handlePay = async () => {
    const items = karte
      .filter((k: any) => (selectedTickets[k.id] || 0) > 0)
      .map((k: any) => ({
        ticketTypeId: k.id,
        eventId: event.id,
        quantity: selectedTickets[k.id],
      }));

    if (items.length === 0) return;

    let enoughFunds = true;

    try {
      setPaying(true);

      const current = await getWalletBalance();
      setWalletBalance(current);
      if (current < ukupanRacun) {
        setNoFundsMsg(true);
        setTimeout(() => setNoFundsMsg(false), 2500);
        enoughFunds = false;
        return;
      }

      // 1. Kupi karte (dobijaš ticketIds)
      const ticketIds = await purchaseTickets(items);

      // 2. Skini sredstva samo ako je ukupanRacun > 0
      if (ukupanRacun > 0) {
        await withdrawFunds(ukupanRacun);
      }

      // 3. Ako je čekirano, pošalji karte na mejl
      if (posaljiNaMail && ticketIds.length > 0) {
        try {
          await sendTicketToEmail(ticketIds);
        } catch {}
      }

      // 4. Prikaži poruku o uspehu
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 2500);
    } finally {
      // Samo ako je bilo dovoljno sredstava, prazni korpu i osveži wallet
      if (enoughFunds) {
        const newBal = await getWalletBalance();
        setWalletBalance(newBal);
        setWalletRefreshKey((k) => k + 1);
        handleResetCart();
      }
      setPaying(false);
    }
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
                  <span className="label">{t("registeredNumberLabel")}</span>{" "}
                  <span className="highlight">{brojPrijavljenih}</span>
                </p>
                <p>
                  <span className="label">{t("remainingSpotsLabel")}</span>{" "}
                  <span className="highlight">
                    {event.maxPosetilaca === 0
                      ? t("unlimited")
                      : event.maxPosetilaca - brojPrijavljenih}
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
            <div className="wallet-placeholder">
              <Wallet
                onBalanceChange={setWalletBalance}
                refreshKey={walletRefreshKey}
              />
            </div>
          </div>

          <div className="modal-left">
            <div className="ticket-list-wrapper">
              <div className="izaberi-kartu-header">
                <h3>{t("chooseTicket")}</h3>
                <img
                  className="izberi-kartu-icn"
                  alt={t("chooseTicket")}
                  src="/karta.svg"
                />
              </div>
              <div className="ticket-list">
                {karte.map((ticket: any) => {
                  const isOpened = openedDescriptions[ticket.id] || false;
                  const hasOpis = ticket.opis && ticket.opis.trim() !== "";
                  const remaining =
                    ticket?.maxKolicina === 0 || ticket?.maxKolicina == null
                      ? Infinity                             // 0 ili null = neograničeno (po želji promeni)
                      : Math.max(0, (ticket.maxKolicina || 0) - (ticket.trenutnoRezervisano || 0));

                  const finiteMax = Number.isFinite(remaining) ? (remaining as number) : undefined;


                  return (
                    <div
                      key={ticket.id}
                      className={`ticket-row ${hasOpis ? "clickable-row" : ""} ${isOpened ? "expanded-row" : ""}`}
                      onClick={() => {
                        if (hasOpis) toggleDescription(ticket.id);
                      }}
                    >
                      <div className="ticket-row-content">
                        <div className="ticket-name-group">
                          <div className="ticket-name-container">
                            <img
                              src={TicketIconSvg}
                              alt="Ikonica"
                              className="ticket-icon"
                            />
                            <span>{ticket.naziv}</span>
                          </div>
                        </div>

                        <div className="ticket-price">{ticket.cena} {t("currencyRSD")}</div>

                        <div
                          className="kolicina-container"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="number"
                            min={0}
                            max={finiteMax}
                            value={
                              selectedTickets[ticket.id] === undefined
                                ? "0"
                                : selectedTickets[ticket.id]
                            }
                            onFocus={(e) => {
                              if (
                                selectedTickets[ticket.id] === undefined ||
                                selectedTickets[ticket.id] === 0
                              ) {
                                e.target.select();
                              }
                            }}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === "") {
                                handleChange(ticket.id, undefined);
                              } else {
                                let next = parseInt(raw, 10);
                                if (isNaN(next)) next = 0;
                                // clamp [0, remaining]
                                if (finiteMax !== undefined) next = Math.min(next, finiteMax);
                                next = Math.max(0, next);
                                handleChange(ticket.id, next);
                              }
                            }}
                            onBlur={() => {
                              let v = selectedTickets[ticket.id] ?? 0;
                              if (finiteMax !== undefined) v = Math.min(v, finiteMax);
                              v = Math.max(0, v);
                              handleChange(ticket.id, v);
                            }}
                            className="kolicina-input"
                          />

                          <div className="plus-minus">
                            <button
                              onClick={() => {
                                const curr = selectedTickets[ticket.id] || 0;
                                const next = finiteMax !== undefined ? Math.min(curr + 1, finiteMax) : curr + 1;
                                handleChange(ticket.id, next);
                              }}
                              disabled={finiteMax !== undefined && (selectedTickets[ticket.id] || 0) >= finiteMax}
                            >
                              +
                            </button>

                            <button
                              onClick={() =>
                                handleChange(
                                  ticket.id,
                                  Math.max(
                                    (selectedTickets[ticket.id] || 0) - 1,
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
                      {isOpened && (
                        <div className="ticket-description">
                          <span className="opis-karte">{ticket.opis}</span>
                          <span className="kolicina-karata">
                            {t("remainingLabel")}{" "}
                            {ticket.maxKolicina - ticket.trenutnoRezervisano}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="modal-summary">
          <div className="racun-wrapper">
            <div className="racun-container">
              <div className="cart-title">
                {t("cartTitle")}
                <img src="/basket.svg" alt={t("cartTitle")} className="basket-icon" />
              </div>
              <hr className="racun-linija" />

              <div className="racun-stavke">
                <div className="racun-red ukupno">
                  <span>{t("totalBill")}</span>
                  <span>{ukupanRacun} RSD</span>
                </div>

                {karte.map(
                  (karta, index) =>
                    (selectedTickets[karta.id] || 0) > 0 && (
                      <div key={index} className="racun-red">
                        <span>
                          {karta.naziv} x{selectedTickets[karta.id]}
                        </span>
                        <span>
                          {karta.cena * selectedTickets[karta.id]} RSD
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
                  {t("sendTicketsEmail")}
                </label>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {noFundsMsg && <div className="no-funds-msg" style={{ color:"#d9534f", marginBottom:8 }}>{t("noFunds")}</div>}
                {successMsg && <div className="success-msg" style={{ color:"green", marginBottom:8 }}>{t("transactionSuccess")}</div>}
                <div style={{ display: "flex", alignItems: "center" }}>
                  <button
                    className="pay-button"
                    onClick={handlePay}
                    disabled={paying || Object.values(selectedTickets).every(v => !v)}
                  >
                    {paying ? t("payingProgress") : `${t("pay")} ${ukupanRacun} ${t("currencyRSD")}`}
                  </button>
                  <button
                    onClick={() => {
                      if (!confirmReset) {
                        setConfirmReset(true);
                        setShakeReset(true);
                        setTimeout(() => setShakeReset(false), 500);
                        setTimeout(() => setConfirmReset(false), 1000);
                      } else {
                        handleResetCart();
                        setConfirmReset(false);
                      }
                    }}
                    className={`reset-cart-button ${confirmReset ? "confirm-reset" : ""} ${shakeReset ? "shake" : ""}`}
                  >
                    <img src={KorpaSvg} alt={t("resetCartAlt")} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketPurchaseModal;
