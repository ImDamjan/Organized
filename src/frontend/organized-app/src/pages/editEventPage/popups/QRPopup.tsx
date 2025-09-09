import React, { useEffect, useRef, useState, useCallback } from "react";
import { getUserTicketsForEvent, getTicketTypeNamesByIds } from "../../../services/api";
import { useLang } from "../../../context/LanguageContext";
import "./QRPopup.css";

type QRPopupProps = {
  eventId: string;
  onClose: () => void;
};

const PAGE_SIZE = 10;

const QRPopup: React.FC<QRPopupProps> = ({ eventId, onClose }) => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketTypeNames, setTicketTypeNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);

  const loader = useRef<HTMLDivElement | null>(null);
  const { t } = useLang(); // DODATO

  // Fetch tickets for event with pagination
  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const allTickets = await getUserTicketsForEvent(eventId);
      const next = allTickets.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

      setHasMore((page + 1) * PAGE_SIZE < allTickets.length);

      setTickets((prev) => {
        // Ako je prva strana, resetuj listu
        if (page === 0) return next;
        // Inače, dodaj samo one koje još nisu u listi
        const existingIds = new Set(prev.map((t) => t.ticketId));
        const uniqueNext = next.filter((t) => !existingIds.has(t.ticketId));
        return [...prev, ...uniqueNext];
      });

      // Prikupi sve tipove karata koji nisu već učitani
      const missingTypeIds = Array.from(
        new Set(next.map((t) => t.ticketTypeId).filter((id) => id && !(id in ticketTypeNames)))
      );
      if (missingTypeIds.length > 0) {
        const names = await getTicketTypeNamesByIds(missingTypeIds);
        setTicketTypeNames((prev) => ({ ...prev, ...names }));
      }
    } catch {
      setError("Greška pri dohvatanju karata.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [eventId, page]);

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line
  }, [page]);

  // Endless scroll
  useEffect(() => {
    if (!hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setPage((p) => p + 1);
      },
      { threshold: 1 }
    );
    if (loader.current) observer.observe(loader.current);
    return () => {
      if (loader.current) observer.unobserve(loader.current);
    };
  }, [hasMore, loading]);

  // Reset state on open/close
  useEffect(() => {
    setTickets([]);
    setTicketTypeNames({});
    setPage(0);
    setHasMore(true);
    setError("");
  }, [eventId]);

  const handleDownload = (base64: string, ticketId: string) => {
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${base64}`;
    link.download = `qr_${ticketId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="qr-popup-overlay" onClick={onClose}>
      <div className="qr-popup-modal" onClick={(e) => e.stopPropagation()}>
        <button className="qr-popup-close" onClick={onClose}>&times;</button>
        <h3 className="Naslov">{t("qrYourTickets")}</h3>
        <div className="qr-popup-list">
          {tickets.map((t, idx) => (
            <div key={t.ticketId + idx} className="qr-popup-item">
              <div className="qr-popup-type">
                {ticketTypeNames[t.ticketTypeId] || "Tip karte"}
              </div>
              <div className="qr-popup-id">
                ID: {t.ticketId}
              </div>
              <img
                src={`data:image/png;base64,${t.qrCode}`}
                alt="QR kod"
                className="qr-popup-img"
              />
              <button
                className="qr-popup-download"
                onClick={() => handleDownload(t.qrCode, t.ticketId)}
              >
                Preuzmi
              </button>
            </div>
          ))}
          {loading && <div>Učitavanje...</div>}
          {error && <div style={{ color: "red" }}>{error}</div>}
          <div ref={loader} />
        </div>
      </div>
    </div>
  );
};

export default QRPopup;