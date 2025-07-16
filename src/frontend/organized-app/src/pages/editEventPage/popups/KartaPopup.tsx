import { useState, useEffect, useRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./KartaPopup.css";
import { CloseIconSvg, KartaSvg } from "../../../../public";

type Props = {
  listaKarata: Karta[];
  karta: Karta;
  onClose: () => void;
  onSave: (updated: Karta) => void;
  eventStart: Date;
  eventEnd: Date;
};

const getEndMinTime = (endDate: Date | null, startDate: Date | null) => {
  if (!endDate || !startDate) return new Date(new Date().setHours(0, 0, 0, 0));
  const isSameDay =
    endDate.getFullYear() === startDate.getFullYear() &&
    endDate.getMonth() === startDate.getMonth() &&
    endDate.getDate() === startDate.getDate();

  if (!isSameDay) {
    return new Date(new Date().setHours(0, 0, 0, 0));
  }

  return new Date(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate(),
    startDate.getHours(),
    startDate.getMinutes(),
    0,
    0,
  );
};

const getStartMaxTime = (startDate: Date | null, endDate: Date | null) => {
  if (!startDate || !endDate)
    return new Date(new Date().setHours(23, 45, 0, 0));

  const isSameDay =
    startDate.getFullYear() === endDate.getFullYear() &&
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getDate() === endDate.getDate();

  if (!isSameDay) {
    return new Date(new Date().setHours(23, 45, 0, 0));
  }

  return new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
    endDate.getHours(),
    endDate.getMinutes(),
    0,
    0,
  );
};

const getStartMaxDate = (
  eventStart: Date,
  eventEnd: Date,
  vremeDo: Date | null,
): Date => {
  if (vremeDo && vremeDo < eventEnd) {
    return vremeDo;
  }
  return eventEnd;
};

const getStartMinTime = (selectedDate: Date | null, eventStart: Date): Date => {
  if (!selectedDate) return new Date(0, 0, 0, 0, 0); // 00:00

  const isSameDay =
    selectedDate.getFullYear() === eventStart.getFullYear() &&
    selectedDate.getMonth() === eventStart.getMonth() &&
    selectedDate.getDate() === eventStart.getDate();

  return isSameDay ? eventStart : new Date(0, 0, 0, 0, 0);
};

const getEndMinDate = (eventStart: Date, vremeOd: Date | null): Date => {
  if (vremeOd && vremeOd > eventStart) {
    return vremeOd;
  }
  return eventStart;
};

const getEndMaxTime = (selectedDate: Date | null, eventEnd: Date): Date => {
  if (!selectedDate) return new Date(0, 0, 0, 23, 45); // default

  const isSameDay =
    selectedDate.getFullYear() === eventEnd.getFullYear() &&
    selectedDate.getMonth() === eventEnd.getMonth() &&
    selectedDate.getDate() === eventEnd.getDate();

  return isSameDay ? eventEnd : new Date(0, 0, 0, 23, 45);
};

const KartaPopup = ({
  listaKarata,
  karta,
  onClose,
  onSave,
  eventStart,
  eventEnd,
}: Props) => {
  const [selectedId, setSelectedId] = useState(karta.Id);
  const [editMode, setEditMode] = useState(false);
  const [naziv, setNazivKarte] = useState(karta.naziv);
  const [vremeOd, setVremeOd] = useState<Date | null>(() => {
    return karta.vaziOd ? new Date(karta.vaziOd) : null;
  });

  const [vremeDo, setVremeDo] = useState<Date | null>(
    karta.vaziDo ? new Date(karta.vaziDo) : null,
  );
  const [cena, setCena] = useState(karta.cena);
  const [opis, setOpis] = useState(karta.opis || "");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const selected = listaKarata.find((k) => k.Id === selectedId) || karta;
    setNazivKarte(selected.naziv);
    setVremeOd(selected.vaziOd ? new Date(selected.vaziOd) : null);
    setVremeDo(selected.vaziDo ? new Date(selected.vaziDo) : null);
    setCena(selected.cena);
    setOpis(selected.opis || "");
    setEditMode(false);
  }, [selectedId, karta]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSave = () => {
    if (vremeOd && vremeDo) {
      onSave({
        Id: selectedId,
        naziv,
        vaziOd: vremeOd,
        vaziDo: vremeDo,
        cena,
        opis,
      });
    }
    setEditMode(false);
  };

  return (
    <div className="karta-popup-wrapper">
      <div className="karta-popup-content" ref={ref}>
        <img
          className="karta-close-button"
          onClick={onClose}
          src={CloseIconSvg}
          alt="close"
        />
        <div className="karta-popup-body">
          <div className="karta-left-side">
            {listaKarata.map((k) => (
              <div
                key={k.Id}
                className={`karta-button ${
                  selectedId === k.Id ? "selected" : ""
                }`}
                onClick={() => setSelectedId(k.Id)}
              >
                <img src={KartaSvg} alt="karta" />
                <span>{k.naziv}</span>
              </div>
            ))}
          </div>

          <div className="karta-right-side">
            {editMode ? (
              <>
                <div className="kartaFormWrapper">
                  <label>
                    Naziv karte
                    <input
                      value={naziv}
                      onChange={(e) => setNazivKarte(e.target.value)}
                    />
                  </label>

                  <div className="karta-time-cena-row">
                    <label>
                      Vreme važenja od
                      <DatePicker
                        selected={vremeOd}
                        onChange={(d) => setVremeOd(d)}
                        showTimeSelect
                        timeFormat="HH:mm"
                        timeIntervals={15}
                        dateFormat="dd.MM.yyyy HH:mm"
                        placeholderText="Izaberi vreme od"
                        minDate={eventStart}
                        maxDate={getStartMaxDate(eventStart, eventEnd, vremeDo)}
                        minTime={getStartMinTime(vremeOd, eventStart)}
                        maxTime={getStartMaxTime(vremeOd, vremeDo)}
                      />
                    </label>

                    <label>
                      Vreme važenja do
                      <DatePicker
                        selected={vremeDo}
                        onChange={(d) => setVremeDo(d)}
                        showTimeSelect
                        timeFormat="HH:mm"
                        timeIntervals={15}
                        dateFormat="dd.MM.yyyy HH:mm"
                        placeholderText="Izaberi vreme do"
                        minDate={getEndMinDate(eventStart, vremeOd)}
                        maxDate={eventEnd}
                        minTime={getEndMinTime(vremeDo, vremeOd)}
                        maxTime={getEndMaxTime(vremeDo, eventEnd)}
                      />
                    </label>

                    <label>
                      Cena
                      <div className="karta-price-field">
                        <input
                          type="number"
                          value={cena}
                          onFocus={(e)=>e.target.select()}
                          onChange={(e) => setCena(Number(e.target.value))}
                        />
                        <span>RSD</span>
                      </div>
                    </label>
                  </div>
                  <label className="karta-opis-wrapper">
                    Opis
                    <textarea
                      value={opis}
                      onChange={(e) => setOpis(e.target.value)}
                    />
                  </label>
                </div>

                <button className="karta-save-button" onClick={handleSave}>
                  Sačuvaj
                </button>
              </>
            ) : (
              <>
                <div className="kartaFormWrapper">
                  <label>
                    Naziv karte
                    <h1 className="karta-stand-title">{naziv}</h1>
                  </label>

                  <div className="karta-time-cena-row">
                    <label>
                      Vreme važenja od
                      <h1 className="karta-stand-title">
                        {vremeOd?.toLocaleString("sr-RS", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        }) || "-"}
                      </h1>
                    </label>
                    <label>
                      Vreme važenja do
                      <h1 className="karta-stand-title">
                        {vremeDo?.toLocaleString("sr-RS", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        }) || "-"}
                      </h1>
                    </label>
                    <label>
                      Cena
                      <h1 className="karta-stand-title">{cena} RSD</h1>
                    </label>
                  </div>

                  <label className="karta-opis-wrapper">
                    Opis
                    <h1 className="karta-stand-title">{opis || "-"}</h1>
                  </label>
                </div>
                <button
                  className="karta-edit-button"
                  onClick={() => setEditMode(true)}
                >
                  Izmeni
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default KartaPopup;
