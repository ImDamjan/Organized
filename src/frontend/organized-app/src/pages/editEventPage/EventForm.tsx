import { useState, useCallback } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MarkdownEditor from "@uiw/react-markdown-editor";
import "./EventForm.css";
import Select from "react-select";
import AsyncSelect from "react-select/async";

const categoriesOptions = [
  { label: "Obrazovanje", value: "obrazovanje" },
  { label: "Na otvorenom", value: "na_otvorenom" },
  { label: "Muzika", value: "muzika" },
  { label: "Sport", value: "sport" },
  { label: "Zabava", value: "zabava" },
  { label: "Hrana", value: "hrana" },
  { label: "Piće", value: "pice" },
  { label: "Smeštaj", value: "smestaj" },
  { label: "Ostalo", value: "ostalo" },
];

type EventFormProps = {
  formData: EventFormData;
  updateFormField: (field: keyof EventFormData, value: any) => void;
  onAddressSelect: (selectedOption: AdresaOption | null) => void;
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

function debounce<Func extends (...args: any[]) => void>(
  func: Func,
  wait: number,
): (...args: Parameters<Func>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<Func>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

const EventForm = ({
  formData,
  updateFormField,
  onAddressSelect,
}: EventFormProps) => {
  const [addressOptionsCache, setAddressOptionsCache] = useState<
    Record<string, AdresaOption[]>
  >({});

  const loadAddressOptions = async (
    inputValue: string,
  ): Promise<AdresaOption[]> => {
    if (!inputValue) return [];

    if (addressOptionsCache[inputValue]) {
      return addressOptionsCache[inputValue];
    }

    try {
      const res = await fetch(
        `https://us1.locationiq.com/v1/search.php?key=pk.9a71aadcfcad49e2f261aa8e9f2285a4&q=${encodeURIComponent(
          inputValue,
        )}&countrycodes=RS&format=json&limit=5&addressdetails=1&normalizecity=1`,
      );
      const data = await res.json();

      if (!Array.isArray(data)) {
        console.error("Neočekivan format odgovora:", data);
        return [];
      }

      const options = data.map((item: any) => ({
        label: item.display_name,
        value: item.display_name,
        city:
          item.address.city ||
          item.address.town ||
          item.address.village ||
          item.address.municipality ||
          item.address.county ||
          "",
        position: {
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        },
      }));

      setAddressOptionsCache((prev) => ({ ...prev, [inputValue]: options }));

      return options;
    } catch (error) {
      console.error("Greška prilikom dohvaćanja adresa:", error);
      return [];
    }
  };

  const debouncedLoadOptions = useCallback(
    debounce(
      (inputValue: string, callback: (options: AdresaOption[]) => void) => {
        loadAddressOptions(inputValue).then(callback);
      },
      300,
    ),
    [addressOptionsCache],
  );

  const handleAddressChange = (selectedOption: AdresaOption | null) => {
    updateFormField("adresa", selectedOption);
    updateFormField("grad", selectedOption?.city || "");
    onAddressSelect(selectedOption);
  };

  return (
    <form>
      <div className="form-group">
        <label>Naziv događaja</label>
        <input
          type="text"
          value={formData.naziv}
          onChange={(e) => updateFormField("naziv", e.target.value)}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Organizator</label>
          <input
            type="text"
            value={formData.organizator}
            onChange={(e) => updateFormField("organizator", e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Broj posetilaca</label>
          <input
            type="number"
            value={formData.brojPosetilaca}
            onChange={(e) =>
              updateFormField(
                "brojPosetilaca",
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Datum početka</label>
          <DatePicker
            selected={formData.startDate}
            onChange={(date) => {
              if (formData.endDate && date && date > formData.endDate) {
                updateFormField("startDate", formData.endDate);
              } else {
                updateFormField("startDate", date);
              }
            }}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={15}
            dateFormat="dd.MM.yyyy HH:mm"
            placeholderText="Izaberite datum i vreme"
            className="custom-datepicker-input"
            minDate={new Date()}
            maxDate={formData.endDate ?? new Date(2099, 11, 31)}
            maxTime={getStartMaxTime(formData.startDate, formData.endDate)}
            minTime={new Date(0, 0, 0, 0)}
          />
        </div>

        <div className="form-group">
          <label>Datum završetka</label>

          <DatePicker
            selected={formData.endDate}
            onChange={(date) => updateFormField("endDate", date)}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={15}
            dateFormat="dd.MM.yyyy HH:mm"
            placeholderText="Izaberite datum i vreme"
            className="custom-datepicker-input"
            minDate={formData.startDate || new Date()}
            minTime={getEndMinTime(formData.endDate, formData.startDate)}
            maxTime={new Date(new Date().setHours(23, 45, 0, 0))}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Adresa</label>
        <AsyncSelect
          cacheOptions
          defaultOptions
          loadOptions={debouncedLoadOptions}
          value={formData.adresa}
          onChange={handleAddressChange}
          placeholder="Unesite adresu"
          isClearable
          isSearchable
          classNamePrefix="react-select"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Grad</label>
          <input type="text" value={formData.grad} readOnly />
        </div>
        <div className="form-group">
          <label>Država</label>
          <input type="text" value="Srbija" disabled />
        </div>
      </div>

      <div className="form-group">
        <label>Kategorije</label>
        <Select
          options={categoriesOptions}
          isMulti
          value={formData.kategorije}
          onChange={(selected) => updateFormField("kategorije", selected || [])}
          placeholder="Izaberite kategorije"
          classNamePrefix="react-select"
        />
      </div>

      <div data-color-mode="light" className="form-group opis-wrapper">
        <label>Opis</label>
        <MarkdownEditor
          style={{
            height: "140px",
          }}
          value={formData.opis}
          onChange={(value) => {
            updateFormField("opis", value);
          }}
        />
      </div>
    </form>
  );
};

export default EventForm;
