import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Home.css";
import { FaSearch, FaRegCalendarAlt } from "react-icons/fa";
import { getFilteredEvents, getCitiesFilter } from "../services/api";
import { categories } from "../data/filterData";
import Select, { components as RSComponents } from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { debounce } from "../services/utilities";
import Footer from "./components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useLang } from "../context/LanguageContext";

const url = import.meta.env.VITE_API_URL;

const Home = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(
    () => searchParams.get("searchValue") || "",
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const updatedSearchValue = params.get("searchValue");
    const updatedDatumOd = params.get("datumOd");
    const updatedDatumDo = params.get("datumDo");

    if (updatedDatumOd) {
      setDatumOd(new Date(updatedDatumOd));
    }
    if (updatedDatumDo) {
      setDatumDo(new Date(updatedDatumDo));
    }
    if (updatedSearchValue) {
      setSearchValue(updatedSearchValue);
    }
  }, [searchParams]);
  const [availableCities, setAvailableCities] = useState([]);
  const [selectedCities, setSelectedCities] = useState(() => {
    const cities = searchParams.get("selectedCities");
    return cities
      ? cities.split(",").map((city) => ({ label: city, value: city }))
      : [];
  });
  const [category, setCategory] = useState(() => {
    const categories = searchParams.get("category");
    return categories
      ? categories.split(",").map((cat) => ({ label: cat, value: cat }))
      : [];
  });
  const [datumOd, setDatumOd] = useState(null);
  const [datumDo, setDatumDo] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(3);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const latestRequestId = useRef(0);
  const observer = useRef(null);

  const fetchEvents = useCallback(
    (page, filters, reset = false) => {
      setIsLoading(true);
      latestRequestId.current += 1;
      const currentRequestId = latestRequestId.current;

      const adjustedDatumDo = filters.datumDo
        ? new Date(
            filters.datumDo.getFullYear(),
            filters.datumDo.getMonth(),
            filters.datumDo.getDate() + 1,
          )
        : undefined;

      const params = {
        searchValue: filters.searchValue,
        cities:
          filters.selectedCities.length > 0
            ? filters.selectedCities.map((c) => c.value)
            : [],
        categories:
          filters.category.length > 0
            ? filters.category.map((c) => c.value)
            : [],
        datumOd: filters.datumOd ? new Date(filters.datumOd) : undefined,
        datumDo: adjustedDatumDo,
        pageNumber: page,
        pageSize,
      };

      getFilteredEvents(params)
        .then((res) => res.json())
        .then((data) => {
          if (currentRequestId !== latestRequestId.current) return;

          const newEvents = Array.isArray(data) ? data : data.events || [];
          if (reset) {
            setEvents(newEvents);
          } else {
            setEvents((prev) => {
              const existingIds = new Set(prev.map((e) => e.id));
              const uniqueNewEvents = newEvents.filter(
                (e) => !existingIds.has(e.id),
              );
              return [...prev, ...uniqueNewEvents];
            });
          }
          setHasMore(newEvents.length === pageSize);
          setIsLoading(false);
        })
        .catch((err) => {
          if (currentRequestId !== latestRequestId.current) return;
          console.error("Failed to fetch events:", err);
          setIsLoading(false);
        });
    },
    [pageSize],
  );

  const debouncedFetch = useRef(
    debounce((filters) => {
      setPageNumber(1);
      setHasMore(true);
      fetchEvents(1, filters, true);
    }, 300),
  ).current;

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchValue) params.set("searchValue", searchValue);
    if (datumOd) params.set("datumOd", datumOd.toISOString());
    if (datumDo) params.set("datumDo", datumDo.toISOString());
    if (selectedCities.length > 0)
      params.set(
        "selectedCities",
        selectedCities.map((c) => c.label).join(","),
      );
    if (category.length > 0)
      params.set("category", category.map((c) => c.label).join(","));
    setSearchParams(params);
    const filters = {
      searchValue,
      selectedCities,
      category,
      datumOd,
      datumDo,
    };
    debouncedFetch(filters);
  }, [searchValue, selectedCities, category, datumOd, datumDo, debouncedFetch]);

  const lastEventRef = useCallback(
    (node) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          const filters = {
            searchValue,
            selectedCities,
            category,
            datumOd,
            datumDo,
          };
          const nextPage = pageNumber + 1;
          setPageNumber(nextPage);
          fetchEvents(nextPage, filters, false);
        }
      });

      if (node) observer.current.observe(node);
    },
    [
      isLoading,
      hasMore,
      pageNumber,
      searchValue,
      selectedCities,
      category,
      datumOd,
      datumDo,
      fetchEvents,
    ],
  );

  useEffect(() => {
    getCitiesFilter()
      .then((data) => data.json())
      .then((cities) => setAvailableCities(cities));

    const root = document.getElementById("root");
    if (!root) return;

    const handleScroll = () => {
      setShowScrollTop(root.scrollTop > 300);
    };

    root.addEventListener("scroll", handleScroll);
    return () => root.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    const root = document.getElementById("root");
    if (root) {
      root.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const categoryOptions = categories.map((cat) => ({
    label: cat,
    value: cat.toLowerCase().replace(/\s+/g, "_"),
  }));

  const cityOptions = availableCities.map((city) => ({
    label: city,
    value: city.replace(/\s+/g, "_"),
  }));

  const formatirajKategoriju = (tekst: string) => {
    const s = tekst.replace(/_/g, " ").toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  const { t } = useLang();

  const MAX_TAGS_SHOWN = 1;

  const MultiValueTruncated = (props: any) => {
    const selected = props.selectProps.value || [];
    const idx = selected.findIndex((v: any) => v?.value === props.data?.value);

    if (idx < MAX_TAGS_SHOWN) {
      return <RSComponents.MultiValue {...props} />;
    }

    if (idx === MAX_TAGS_SHOWN) {
      const hidden = selected.length - MAX_TAGS_SHOWN;
      return (
        <span style={{ marginLeft: 4, fontSize: 12, opacity: 0.8 }}>
          +{hidden}
        </span>
      );
    }

    return null; // ostale ne prikazuj
  };


  return (
    <div className="full-page">
      <div className="home-wrapper">
        <div className="main-content">
          <div className="main-wrapper">
            <h1 className="title">{t("allEventsTitle")}</h1>
            <div className="home-container">
              <div className="search-bar-wrapper">
                <div className="search-bar-container">
                  <input
                    type="text"
                    placeholder={t("searchPlaceholder")}
                    className="search-input"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                  />
                  <FaSearch style={{ marginLeft: "8px" }} />
                </div>
              </div>

              <div className="filters-wrapper">
                <Select
                  components={{ MultiValue: MultiValueTruncated }}
                  styles={{
                    control: (base) => ({ ...base, height: 45, minHeight: 45, borderRadius: 12 }),
                    valueContainer: (base) => ({ ...base, flexWrap: "nowrap", overflow: "hidden" }),
                  }}
                  /* ...postojeći props ostaju... */
                  options={categoryOptions}
                  value={category}
                  isSearchable={false}
                  onChange={(selected) => setCategory(selected || [])}
                  placeholder={t("selectCategoriesPlaceholder")}
                  isClearable
                  isMulti
                  classNamePrefix="react-select-home"
                />

                <Select
                  components={{ MultiValue: MultiValueTruncated }}
                  styles={{
                    control: (base) => ({ ...base, height: 45, minHeight: 45, borderRadius: 12 }),
                    valueContainer: (base) => ({ ...base, flexWrap: "nowrap", overflow: "hidden" }),
                  }}
                  /* ...postojeći props ostaju... */
                  options={cityOptions}
                  value={selectedCities}
                  isSearchable={false}
                  onChange={(selected) => setSelectedCities(selected || [])}
                  placeholder={t("selectCitiesPlaceholder")}
                  isClearable
                  isMulti
                  classNamePrefix="react-select-home"
                />

                <DatePicker
                  selected={datumOd}
                  onChange={(date) => setDatumOd(date)}
                  dateFormat="yyyy-MM-dd"
                  placeholderText={t("dateFromPlaceholder")}
                  className="filter-date"
                  isClearable
                  portalId="root"
                  popperPlacement="bottom-start"
                />

                <DatePicker
                  selected={datumDo}
                  onChange={(date) => setDatumDo(date)}
                  dateFormat="yyyy-MM-dd"
                  placeholderText={t("dateToPlaceholder")}
                  className="filter-date"
                  isClearable
                  portalId="root"
                  popperPlacement="bottom-start"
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
                            "sr-Latn-RS",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </p>
                        <h2>
                          {event.name.length > 38
                            ? `${event.name.slice(0, 38)}...`
                            : event.name}
                        </h2>
                        <p className="event-location">
                          {event.brojPrijavljenih} {t("peopleRegistered")} –{" "}
                          {event.grad}
                        </p>
                        <div className="event-description md">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              a: ({ node, ...props }) => (
                                <a
                                  {...props}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                />
                              ),
                              p: ({ node, ...props }) => <p {...props} />,
                              ul: ({ node, ...props }) => <ul {...props} />,
                              ol: ({ node, ...props }) => <ol {...props} />,
                              li: ({ node, ...props }) => <li {...props} />,
                              strong: ({ node, ...props }) => (
                                <strong {...props} />
                              ),
                              em: ({ node, ...props }) => <em {...props} />,
                              code: ({ node, ...props }) => <code {...props} />,
                            }}
                          >
                            {event.opis || ""}
                          </ReactMarkdown>
                        </div>
                        <div>
                          {event.kategorije?.map((k, i) => (
                            <span key={i} className="category-button">
                              {formatirajKategoriju(k)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {!isLoading && events.length === 0 && <p>{t("noResults")}</p>}
                {isLoading && <p>{t("loading")}</p>}
              </div>
            </div>
          </div>
        </div>
        {showScrollTop && (
          <button className="scroll-to-top" onClick={scrollToTop}>
            ↑
          </button>
        )}
      </div>
      <div>
        <Footer />
      </div>
    </div>
  );
};

export default Home;
