import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import { FaSearch, FaRegCalendarAlt } from "react-icons/fa";
import Navbar from "./editEventPage/Navbar";
import { getFilteredEvents } from "../services/api";
import { categories, cities } from "../data/filterData";
import Select from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { debounce } from "../services/utilities";

const url = import.meta.env.VITE_API_URL;

const Home = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [selectedCities, setSelectedCities] = useState([]);
  const [category, setCategory] = useState<{ label: string; value: string }[]>(
    [],
  );
  const [date, setDate] = useState<string>("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(3);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const observer = useRef<IntersectionObserver | null>(null);

  const lastEventRef = useCallback(
    (node: HTMLElement | null) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPageNumber((prev) => prev + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore],
  );

  const categoryOptions = categories.map((cat) => ({
    label: cat,
    value: cat.toLowerCase().replace(/\s+/g, "_"),
  }));

  const cityOptions = cities.map((city) => ({
    label: city,
    value: city.replace(/\s+/g, "_"),
  }));

  const fetchEvents = (
    reset = false,
    page = pageNumber,
    filters = {
      searchValue,
      selectedCities,
      category,
      date,
    },
  ) => {
    setIsLoading(true);
    const params = {
      searchValue: filters.searchValue,
      cities:
        filters.selectedCities.length > 0
          ? filters.selectedCities.map((c: any) => c.value)
          : [],
      categories:
        filters.category.length > 0
          ? filters.category.map((c: any) => c.value)
          : [],
      date: filters.date ? new Date(filters.date) : undefined,
      pageNumber: page,
      pageSize,
    };

    getFilteredEvents(params)
      .then((res) => res.json())
      .then((data) => {
        const newEvents = Array.isArray(data) ? data : data.events || [];
        setEvents((prev) => (reset ? newEvents : [...prev, ...newEvents]));
        setHasMore(newEvents.length === pageSize);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch events:", err);
        setIsLoading(false);
      });
  };

  const debouncedFetch = useRef(
    debounce((filters) => fetchEvents(true, 1, filters), 300),
  ).current;

  useEffect(() => {
    const filters = { searchValue, selectedCities, category, date };
    setEvents([]);
    setPageNumber(1);
    setHasMore(true);
    debouncedFetch(filters);
  }, [searchValue, selectedCities, category, date]);

  useEffect(() => {
    if (pageNumber !== 1) {
      fetchEvents(false, pageNumber, {
        searchValue,
        selectedCities,
        category,
        date,
      });
    }
  }, [pageNumber]);

  return (
    <div className="home-wrapper">
      <div className="main-content">
        <Navbar />
        <div className="main-wrapper">
          <h1 className="title">Sva dešavanja</h1>
          <div className="home-container">
            <div className="search-bar-wrapper">
              <div className="search-bar-container">
                <input
                  type="text"
                  placeholder="Pretraži željeni događaj..."
                  className="search-input"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                />
                <FaSearch style={{ marginLeft: "8px" }} />
              </div>
            </div>

            <div className="filters-wrapper">
              <Select
                styles={{
                  control: (base) => ({ ...base, height: "100%" }),
                }}
                options={categoryOptions}
                value={category}
                isSearchable={false}
                onChange={(selected) => setCategory(selected || [])}
                placeholder="Izaberite kategorije"
                isClearable
                isMulti
                classNamePrefix="react-select"
              />

              <Select
                styles={{
                  control: (base) => ({ ...base, height: "100%" }),
                }}
                options={cityOptions}
                value={selectedCities}
                isSearchable={false}
                onChange={(selected) => setSelectedCities(selected || [])}
                placeholder="Izaberite gradove"
                isClearable
                isMulti
                classNamePrefix="react-select"
              />

              <DatePicker
                selected={date ? new Date(date) : null}
                onChange={(d: Date | null) =>
                  setDate(d ? d.toISOString().split("T")[0] : "")
                }
                dateFormat="yyyy-MM-dd"
                placeholderText="Izaberite datum"
                className="filter-date"
              />
            </div>

            <div className="event-grid">
              {events.map((event, index) => {
                const isLast = index === events.length - 1;
                return (
                  <div
                    className="event-card"
                    key={event.id || `${event.name}-${index}`}
                    ref={isLast ? lastEventRef : null}
                    onClick={() => navigate(`/event/${event.id}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <img src={`${url}/${event.image}`} alt="Event" />
                    <div className="event-info">
                      <p className="event-date">
                        <FaRegCalendarAlt className="icon" />
                        {new Date(event.datumPocetka).toLocaleDateString(
                          "sr-RS",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </p>
                      <h2>{event.name}</h2>
                      <p className="event-location">
                        {event.brojPrijavljenih} ljudi prijavljeno –{" "}
                        {event.grad}
                      </p>
                      <p className="event-description">
                        {event.opis.length > 100
                          ? event.opis.slice(0, 100) + "..."
                          : event.opis}
                      </p>
                      <div>
                        {event.kategorije?.map((k: string, i: number) => (
                          <span key={i} className="category-button">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
              {!isLoading && events.length === 0 && <p>Nema rezultata.</p>}
              {isLoading && <p>Učitavanje...</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
