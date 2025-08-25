import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import type { DateSelectArg, EventApi, EventClickArg } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { getFilteredEvents } from "../services/api";
import Navbar from "./editEventPage/Navbar";
import Footer from "./components/Footer";
import chevronSvg from "../assets/images/dropdown-icon.svg";
import { getMyEvents } from "../services/api";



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
  const goto = (year: number, monthIndex: number) => {
  const api = calRef.current?.getApi();
  if (!api) return;
  const d = new Date(year, monthIndex, 1);
  api.gotoDate(d);
  setViewDate(d);            // ako koristiš viewDate za naslov
};


  // Modal state: odabrani datum i lista događaja tog dana
  const [dayModalOpen, setDayModalOpen] = useState(false);
  const [dayModalDate, setDayModalDate] = useState<Date | null>(null);
  const [dayEvents, setDayEvents] = useState<EventApi[]>([]);
  const [isGuest, setIsGuest] = useState(true);
  const [showMineOnly, setShowMineOnly] = useState(false);
  const [organizedIds, setOrganizedIds] = useState<Set<string>>(new Set());
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());

  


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

      useEffect(() => {
        getMyEvents()
          .then((data: any) => {
            const org = new Set<string>((data?.organized || []).map((x: any) => String(x.eventId)));
            const reg = new Set<string>((data?.registered || []).map((x: any) => String(x.eventId)));
            setOrganizedIds(org);
            setRegisteredIds(reg);
            setIsGuest(false);
          })
          .catch(() => {
            setIsGuest(true); // gost ili greška
          });
      }, []);




  // Uzimamo samo "YYYY-MM-DD" deo iz ISO stringa
        function toDateOnly(iso: string) {
        return iso.slice(0, 10);
        }

        // Da li string izgleda kao celodnevni: nema 'T' ili je 'T00:00'
        function isAllDayLike(iso?: string) {
        if (!iso) return false;
        return !iso.includes("T") || /T00:00(:00)?/.test(iso);
        }

        // Dodaj N dana na "YYYY-MM-DD" i vrati opet "YYYY-MM-DD"
        function addDaysDateOnly(yyyy_mm_dd: string, n: number) {
        const d = new Date(yyyy_mm_dd + "T00:00:00");
        d.setDate(d.getDate() + n);
        return d.toISOString().slice(0, 10);
        }


  // Mapiranje sa bekenda → FullCalendar EventInput (ispravno za višednevne)
        const mapToFc = (e: EventDto) => {
            const startIso = e.datumPocetka;
            const endIso = e.datumZavrsetka;

            // Ako i početak i kraj izgledaju kao celodnevni (date-only ili T00:00)
            const isAllDay = isAllDayLike(startIso) && (!endIso || isAllDayLike(endIso));

            if (isAllDay) {
                const startDay = toDateOnly(startIso);
                // backend ti tipično šalje poslednji dan UKLJUČIVO (npr. 23–26)
                const inclusiveEnd = endIso ? toDateOnly(endIso) : startDay;
                const exclusiveEnd = addDaysDateOnly(inclusiveEnd, 1); // ⬅️ poslednji dan +1

                return {
                id: e.id,
                title: e.name,
                start: startDay,       // "YYYY-MM-DD"
                end: exclusiveEnd,     // "YYYY-MM-DD" (ekskluzivno, obuhvata sve dane)
                allDay: true,
                backgroundColor: e.colorHex || "#b7671b",
                borderColor: e.colorHex || "#b7671b",
                textColor: "#ffffff",
                };
            }

            // Timed: ako nema end, dodaj +1 minut da ne bude “tačka”
            let timedEnd = endIso;
            if (!timedEnd) {
                const s = new Date(startIso);
                timedEnd = new Date(s.getTime() + 60 * 1000).toISOString();
            }

            return {
                id: e.id,
                title: e.name,
                start: startIso,
                end: timedEnd,
                allDay: false,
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

        let filtered = list;

          // Ako je uključen “Moji događaji”, ostavi samo organizovane ili prijavljene
          if (showMineOnly && !isGuest) {
            filtered = list.filter((e: EventDto) =>
              organizedIds.has(String(e.id)) || registeredIds.has(String(e.id))
            );
          }

          const fcEvents = filtered.flatMap((e: EventDto) => {
            const startDay = e.datumPocetka.slice(0, 10);
            const endDay   = (e.datumZavrsetka ?? e.datumPocetka).slice(0, 10);

            const org = organizedIds.has(String(e.id));
            const reg = registeredIds.has(String(e.id));

            if (endDay > startDay) {
              return expandAllDayMulti(e, org, reg); // ⬅ prosledi status
            }

            const obj = mapToFc(e);
            (obj as any).extendedProps = { ...(obj as any).extendedProps, masterId: e.id, org, reg };
            return [obj];
          });

          success(fcEvents);



            success(fcEvents);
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

  const toggleMine = () => {
    if (isGuest) return;
    setShowMineOnly((v) => !v);
    calRef.current?.getApi().refetchEvents();
  };


  const [viewDate, setViewDate] = useState<Date>(new Date());
const fmtMonthYear = (d: Date) =>
  new Intl.DateTimeFormat("sr-Latn", { month: "long", year: "numeric" }).format(d);




  return (
    <div>
        <Navbar/>
        <div className="calendar-page">

        {/* Month / Year picker */}
        <div className="calendar-toolbar">

            <div className="picker">
              <select
                value={pickerMonth}
                onChange={(e) => {
                  const m = Number(e.target.value);
                  setPickerMonth(m);
                  goto(pickerYear, m);          // ⬅ odmah promeni mesec
                }}
                className="picker-select"
                aria-label="Mesec"
              >
                {months.map((mName, idx) => (
                  <option key={mName} value={idx}>{mName}</option>
                ))}
              </select>

              <select
                value={pickerYear}
                onChange={(e) => {
                  const y = Number(e.target.value);
                  setPickerYear(y);
                  goto(y, pickerMonth);         // ⬅ odmah promeni godinu
                }}
                className="picker-select"
                aria-label="Godina"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            
            <div className="nav-buttons">
              
              {!isGuest && (
                <button onClick={toggleMine}>
                  {showMineOnly ? "Svi događaji" : "Moji događaji"}
                </button>
                
              )}
              <button onClick={() => calRef.current?.getApi().today()}>Danas</button>
            </div>
              


        </div>
        
        <div className="month-strip">
          {showMineOnly && !isGuest && (
  <div className="legend-left">
    <div className="legend-row">
      <span className="legend-dot org" />
      <span>- Organizovani događaji</span>
    </div>
    <div className="legend-row">
      <span className="legend-dot reg" />
      <span>- Prijavljeni događaji</span>
    </div>
  </div>
)}
          <div className="month-center">
            <button
              className="chev chev-left"
              onClick={() => calRef.current?.getApi().prev()}
              aria-label="Prethodni mesec"
              title="Prethodni mesec"
            >
              <img src={chevronSvg} alt="" />
            </button>

            <h2 className="month-title">{fmtMonthYear(viewDate)}</h2>
            

            <button
              className="chev chev-right"
              onClick={() => calRef.current?.getApi().next()}
              aria-label="Sledeći mesec"
              title="Sledeći mesec"
            >
              <img src={chevronSvg} alt="" />
            </button>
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
            eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
            eventClassNames={(arg) => {
              const ep = (arg.event.extendedProps || {}) as any;
              // u “Moji događaji” oboji dot preko CSS klasa; u “Svi događaji” ne diraj
              if (showMineOnly && !isGuest) {
                if (ep.reg) return ["evt-reg"];
                if (ep.org) return ["evt-org"];
              }
              return [];
            }}



            eventClick={(info) => {
                info.jsEvent.preventDefault();

                // koji je dan kliknut? (za višednevne evente ne želimo uvek datum početka)
                let day = info.event.start!;
                const cell = (info.jsEvent.target as HTMLElement).closest(".fc-daygrid-day") as HTMLElement | null;
                if (cell?.dataset?.date) {
                    day = new Date(cell.dataset.date); // dataset.date = "YYYY-MM-DD"
                }

                const cal = calRef.current as any;
                if (!cal) return;

                const todays = getEventsForDate(cal, day);
                setDayEvents(todays);
                setDayModalDate(day);
                setDayModalOpen(true);
                }}
            // Naslov tipa "avgust 2025" — Intl sa 'sr-Latn'
            titleFormat={(arg) => {
            const d = arg.date.marker;
            const fmt = new Intl.DateTimeFormat("sr-Latn", { month: "long", year: "numeric" });
            return fmt.format(d);
            }}
            // Header držimo minimalnim jer imamo sopstveni toolbar iznad:
            headerToolbar={false}
            footerToolbar={false}
            datesSet={(arg) => {
              const d = arg.view.currentStart;
              setViewDate(d);
              setPickerMonth(d.getMonth());       // ⬅ sinhronizuj dropdown meseca
              setPickerYear(d.getFullYear());     // ⬅ sinhronizuj dropdown godine
            }}


            // Prikaz skraćenih naziva dana velikim slovima (latinica)
            dayHeaderContent={(arg) => {
            const s = new Intl.DateTimeFormat("sr-Latn", { weekday: "short" }).format(arg.date);
            return s.charAt(0).toUpperCase() + s.slice(1);
            }}
            /* vikendi: dodaj klasu na sub/ned */
            dayCellClassNames={(arg) => {
            const cls = ["fc-daycell"];
            const day = arg.date.getDay(); // 0=ned,6=sub
            if (day === 0 || day === 6) cls.push("is-weekend");
            return cls;
            }}

            /* broj dana + bedž u gornjem desnom uglu */
            dayCellContent={(arg) => {
            const dayNum = arg.date.getDate();
            return { html: `<div class="daynum">${dayNum}</div><div class="daybadge" data-date="${arg.date.toISOString().slice(0,10)}"></div>` };
            }}
            



            
        />

        {/* Modal sa događajima za kliknuti dan */}
        {dayModalOpen && (
            <div className="modal-backdrop" onClick={() => setDayModalOpen(false)}>
            <div
              className={`modal ${showMineOnly && !isGuest ? "mine-mode" : ""}`}
              onClick={(e) => e.stopPropagation()}
            >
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
                    {dayEvents.map((ev) => {
                      const isAllDay = ev.allDay;
                      const s = ev.start!;
                      const hh = String(s.getHours()).padStart(2, "0");
                      const mm = String(s.getMinutes()).padStart(2, "0");
                      const time = isAllDay ? "00:00" : `${hh}:${mm}`; // ako želiš "Ceo dan", promeni ovde
                      const ep = (ev.extendedProps || {}) as any;
                      const btnCls = `event-link ${ep?.reg ? "reg" : ep?.org ? "org" : ""}`;


                      return (
                        <li key={ev.id} className="event-item">
                          <button className={btnCls}

                            onClick={() =>
                              nav(`/event/${(ev.extendedProps as any)?.masterId ?? ev.id}`)
                            }
                            title="Otvori detalje događaja"
                          >
                            <span className="dot" />
                            <span className="evt-title">{ev.title}</span>
                            <span className="evt-time">{time}</span>
                          </button>
                        </li>
                      );
                    })}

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
function expandAllDayMulti(e: EventDto, org = false, reg = false): any[] {
  const startDay = e.datumPocetka.slice(0, 10);
  const endDay   = (e.datumZavrsetka ?? e.datumPocetka).slice(0, 10);

  const start = new Date(startDay + "T00:00:00");
  const end   = new Date(endDay   + "T00:00:00");

  const out: any[] = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dayStr = d.toISOString().slice(0, 10);
    out.push({
      id: `${e.id}:${dayStr}`,
      title: e.name,
      start: dayStr,
      allDay: true,
      backgroundColor: e.colorHex || "#b7671b",
      borderColor: e.colorHex || "#b7671b",
      textColor: "#ffffff",
      extendedProps: { masterId: e.id, org, reg },
    });
  }
  return out;
}



