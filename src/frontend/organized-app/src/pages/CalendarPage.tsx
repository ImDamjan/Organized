import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import type { DateSelectArg, EventApi, EventClickArg } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { getFilteredEvents } from "../services/api";
import Navbar from "./editEventPage/Navbar";
import Footer from "./components/Footer";


import "./CalendarPage.css";

// -------------------- Tipovi --------------------
type EventApiModel = {
  id: string;
  title: string;
  startDate: string;  // ISO: "2025-08-21" ili "2025-08-21T00:00:00Z"
  endDate?: string;   // ISO (za all-day VIŠEDNEVNE: ekskluzivno!)
  colorHex?: string;
};
type EventDto = {
  id: string;
  name: string;
  datumPocetka: string;     // ISO datetime (npr "2025-08-21T10:00:00Z")
  datumZavrsetka?: string;  // ISO datetime (ako postoji)
  colorHex?: string;        // opciono, ako imaš boje po kategoriji
};

// -------------------- Locale (latinica) --------------------
// FullCalendar-ov "sr" najčešće ide ćirilicom. Ovako pravimo jednostavan latin locale.
const srLatnLocale = {
  code: "sr-Latn",
  week: { dow: 1, doy: 4 },
  buttonText: {
    today: "Danas",
    month: "Mesec",
    week: "Nedelja",
    day: "Dan",
    list: "Lista",
  },
  allDayText: "Ceo dan",
  moreLinkText: (n: number) => `još ${n}`,
  noEventsText: "Nema događaja za prikaz",
};

// -------------------- Helpers --------------------
function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function isSameDay(d: Date, target: Date) {
  return (
    d.getFullYear() === target.getFullYear() &&
    d.getMonth() === target.getMonth() &&
    d.getDate() === target.getDate()
  );
}

// -------------------- Komponenta --------------------
export default function CalendarPage() {
  const nav = useNavigate();
  const calRef = useRef<FullCalendar | null>(null);

  // Modal state: odabrani datum i lista događaja tog dana
  const [dayModalOpen, setDayModalOpen] = useState(false);
  const [dayModalDate, setDayModalDate] = useState<Date | null>(null);
  const [dayEvents, setDayEvents] = useState<EventApi[]>([]);

  // Month/Year picker state (samo za UI; realno koristimo gotoDate)
  const [pickerYear, setPickerYear] = useState<number>(new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState<number>(new Date().getMonth()); // 0-11

  const years = useMemo(() => {
    const y = new Date().getFullYear();
    // raspon (-3, +3) slobodno prilagodi
    return Array.from({ length: 12 }, (_, i) => y - 3 + i);
  }, []);

  const months = useMemo(
    () => [
      "Januar", "Februar", "Mart", "April", "Maj", "Jun",
      "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar"
    ],
    []
  );

  const gotoPicked = () => {
    calRef.current?.getApi().gotoDate(new Date(pickerYear, pickerMonth, 1));
  };

  // Mapiranje sa bekenda → FullCalendar EventInput
  const mapToFc = (e: EventDto) => {
    const start = e.datumPocetka;
    const end = e.datumZavrsetka || undefined;

    // Ako backend vraća samo datum bez vremena i to je all-day:
    const allDay = !start.includes("T") && (!end || !end.includes("T"));

    return {
        id: e.id,
        title: e.name,
        start,
        end,
        allDay,
        backgroundColor: e.colorHex || "#b7671b",
        borderColor: e.colorHex || "#b7671b",
        textColor: "#ffffff",
    };
    };

  const fetchEvents = async (fetchInfo: any, success: any, failure: any) => {
    try {
        // FullCalendar daje [start, end) – kraj je ekskluzivan
        const from = new Date(fetchInfo.startStr); // početak prikaza
        const to = new Date(fetchInfo.endStr);     // prvi dan posle prikaza

        // Pošto Home API već podržava datumOd/datumDo, samo pozovemo isti servis.
        // Uzećemo veliku stranicu da pokrijemo ceo mesec (nema beskonačnog skrola ovde).
        const params = {
        searchValue: "",
        cities: [],
        categories: [],
        datumOd: from,               // Date objekat – Home.tsx šalje isti tip
        datumDo: to,                 // vidi Home.tsx: dodaje +1 dan – ovde FC već daje ekskluzivan kraj
        pageNumber: 1,
        pageSize: 1000               // dovoljno za sve događaje u mesecu
        };

        const res = await getFilteredEvents(params);
        const json = await res.json();
        const list: EventDto[] = Array.isArray(json) ? json : (json.events || []);

        success(list.map(mapToFc));
    } catch (err) {
        console.error("Calendar fetch failed:", err);
        failure(err);
    }
    };

    function startOfDay(d: Date) {
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
        }
        function addDaysDate(d: Date, n: number) {
        const x = new Date(d);
        x.setDate(x.getDate() + n);
        return x;
        }
        // Da li event "zahvata" dan [dayStart, dayEnd)
        function eventTouchesDay(ev: import("@fullcalendar/core").EventApi, day: Date) {
            const dayStart = startOfDay(day);
            const dayEnd = addDaysDate(dayStart, 1);

            const evStart = ev.start!;

            // Ako nema ev.end, sintetizuj ga:
            let evEnd = ev.end;
            if (!evEnd) {
                if (ev.allDay) {
                // all-day bez end -> tretiraj kao ceo taj dan
                evEnd = addDaysDate(startOfDay(evStart), 1);
                } else {
                // timed bez end -> barem +1 minut da ne bude “tačka”
                evEnd = new Date(evStart.getTime() + 60 * 1000);
                }
            }

            // Presek [evStart, evEnd) sa [dayStart, dayEnd)
            return (evStart < dayEnd) && (evEnd > dayStart);
            }
        // Skupi sve evente za taj dan (koristi API iz instance)
        function getEventsForDate(cal: FullCalendar, day: Date) {
        const api = cal.getApi();
        return api.getEvents()
            .filter(ev => eventTouchesDay(ev, day))
            .sort((a, b) => {
            const ad = a.allDay ? 0 : 1;
            const bd = b.allDay ? 0 : 1;
            if (ad !== bd) return ad - bd;
            const at = a.start?.getTime() ?? 0;
            const bt = b.start?.getTime() ?? 0;
            if (at !== bt) return at - bt;
            return (a.title || "").localeCompare(b.title || "");
            });
        }


  // Klik na dan: otvaramo modal sa listom događaja tog dana
  const handleDateClick = (arg: DateSelectArg | { date: Date }) => {
    const cal = calRef.current as any;
    if (!cal) return;
    const clickedDate = (arg as any).date as Date;
    const todays = getEventsForDate(cal, clickedDate);
    setDayEvents(todays);
    setDayModalDate(clickedDate);
    setDayModalOpen(true);
    };

  // Klik na događaj direktno iz kalendara (ako pogodiš baš na event)
  const handleEventClick = (info: EventClickArg) => {
    info.jsEvent.preventDefault();
    if (info.event.id) {
      nav(`/event/${info.event.id}`);
    }
  };

  return (
    <div>
        <Navbar/>
        <div className="calendar-page">

        {/* Month / Year picker */}
        <div className="calendar-toolbar">
            <div className="picker">
            <select
                value={pickerMonth}
                onChange={(e) => setPickerMonth(parseInt(e.target.value))}
                className="picker-select"
                aria-label="Mesec"
            >
                {months.map((m, idx) => (
                <option key={m} value={idx}>{m}</option>
                ))}
            </select>

            <select
                value={pickerYear}
                onChange={(e) => setPickerYear(parseInt(e.target.value))}
                className="picker-select"
                aria-label="Godina"
            >
                {years.map((y) => (
                <option key={y} value={y}>{y}</option>
                ))}
            </select>

            <button className="picker-apply" onClick={gotoPicked}>Prikaži</button>
            </div>

            <div className="nav-buttons">
            <button onClick={() => calRef.current?.getApi().today()}>Danas</button>
            <button onClick={() => calRef.current?.getApi().prev()}>Prethodni</button>
            <button onClick={() => calRef.current?.getApi().next()}>Sledeći</button>
            </div>
        </div>

        <FullCalendar
        
            ref={calRef as any}
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            height="auto"
            expandRows={true}
            firstDay={1}                 // ponedeljak
            locale={srLatnLocale as any} // latinica
            dayMaxEventRows={3}          // "+N" popover
            events={fetchEvents}
            selectable={true}
            selectMirror={true}
            select={(arg) => handleDateClick(arg)}
            dateClick={(arg) => handleDateClick(arg)}
            eventClick={handleEventClick}
            // Naslov tipa "avgust 2025" — Intl sa 'sr-Latn'
            titleFormat={(arg) => {
            const d = arg.date.marker;
            const fmt = new Intl.DateTimeFormat("sr-Latn", { month: "long", year: "numeric" });
            return fmt.format(d);
            }}
            // Header držimo minimalnim jer imamo sopstveni toolbar iznad:
            headerToolbar={{ left: "", center: "title", right: "" }}
            // Prikaz skraćenih naziva dana velikim slovima (latinica)
            dayHeaderContent={(arg) => {
            const s = new Intl.DateTimeFormat("sr-Latn", { weekday: "short" }).format(arg.date);
            return s.charAt(0).toUpperCase() + s.slice(1);
            }}
            
            
        />

        {/* Modal sa događajima za kliknuti dan */}
        {dayModalOpen && (
            <div className="modal-backdrop" onClick={() => setDayModalOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                <div className="modal-title">
                    {dayModalDate
                    ? new Intl.DateTimeFormat("sr-Latn", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        }).format(dayModalDate)
                    : ""}
                </div>
                <button className="modal-close" onClick={() => setDayModalOpen(false)} aria-label="Zatvori">×</button>
                </div>

                {dayEvents.length === 0 ? (
                <div className="empty">Nema događaja</div>
                ) : (
                <ul className="event-list">
                    {dayEvents.map((ev) => (
                    <li key={ev.id} className="event-item">
                        <button
                        className="event-link"
                        onClick={() => nav(`/event/${ev.id}`)}
                        title="Otvori detalje događaja"
                        >
                        <span className="dot" />
                        {ev.title}
                        </button>
                    </li>
                    ))}
                </ul>
                )}
            </div>
            </div>
        )}
        </div>
        <Footer/>
    </div>
    
  );
  
}
