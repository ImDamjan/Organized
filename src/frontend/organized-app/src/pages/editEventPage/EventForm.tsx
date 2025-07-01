import { useState, useCallback } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./EventForm.css";
import Select from "react-select";

const categoriesOptions = [
  { label: "Obrazovanje", value: "obrazovanje" },
  { label: "Na otvorenom", value: "na_otvorenom" },
  { label: "Muzika", value: "muzika" },
  { label: "Sport", value: "sport" },
  { label: "Zabava", value: "zabava" },
  { label: "Hrana", value: "hrana" },
  { label: "Piće", value: "pice" },
  { label: "Smeštaj", value: "smestaj" },
];

type KategorijaOption = {
  label: string;
  value: string;
};

type EventFormData = {
  naziv: string;
  organizator: string;
  brojPosetilaca: number | "";
  startDate: Date | null;
  endDate: Date | null;
  adresa: AdresaOption | null;
  grad: string;
  kategorije: KategorijaOption[];
  opis: string;
};

type EventFormProps = {
  formData: EventFormData;
  updateFormField: (field: keyof EventFormData, value: any) => void;
  onAddressSelect: (selectedOption: AdresaOption) => void;
};

const EventForm = ({
  formData,
  updateFormField,
  onAddressSelect,
}: EventFormProps) => {
  const [addressOptions, setAddressOptions] = useState<AdresaOption[]>([]);

  const debounce = (func: Function, delay: number) => {
    let timeout: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  const fetchAddresses = async (inputValue: string) => {
    if (!inputValue) return;

    try {
      const res = await fetch(
        `https://us1.locationiq.com/v1/search.php?key=pk.9a71aadcfcad49e2f261aa8e9f2285a4&q=${encodeURIComponent(
          inputValue,
        )}&countrycodes=RS&format=json&limit=5&addressdetails=1&normalizecity=1`,
      );
      const data = await res.json();
      const options = data.map((item) => ({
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
      setAddressOptions(options);
    } catch (error) {
      console.error("Greška prilikom dohvaćanja adresa:", error);
    }
  };

  const debouncedFetchAddresses = useCallback(
    debounce(fetchAddresses, 250),
    [],
  );

  const handleAddressInputChange = (inputValue: string) => {
    debouncedFetchAddresses(inputValue);
  };

  const handleAddressChange = (selectedOption: AdresaOption | null) => {
    updateFormField("adresa", selectedOption);
    updateFormField("grad", selectedOption?.city || "");
    onAddressSelect(selectedOption);
  };

  return (
    <div className="event-form">
      <form>
        <div className="form-group">
          <label>Naziv događaja</label>
          <input
            type="text"
            name="naziv"
            value={formData.naziv}
            onChange={(e) => updateFormField("naziv", e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Organizator</label>
            <input
              type="text"
              name="organizator"
              value={formData.organizator}
              onChange={(e) => updateFormField("organizator", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Broj posetilaca</label>
            <input
              type="number"
              name="broj_posetilaca"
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
              onChange={(date) => updateFormField("startDate", date)}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              dateFormat="dd.MM.yyyy HH:mm"
              placeholderText="Izaberite datum i vreme"
              className="custom-datepicker-input"
              minDate={new Date()}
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
            />
          </div>
        </div>

        <div className="form-group">
          <label>Adresa</label>
          <Select
            options={addressOptions}
            value={formData.adresa}
            onInputChange={handleAddressInputChange}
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
            <input type="text" name="grad" value={formData.grad} readOnly />
          </div>
          <div className="form-group">
            <label>Država</label>
            <input type="text" name="drzava" value="Srbija" disabled />
          </div>
        </div>

        <div className="form-group">
          <label>Kategorije</label>
          <Select
            options={categoriesOptions}
            isMulti
            value={formData.kategorije}
            onChange={(selected) => updateFormField("kategorije", selected)}
            placeholder="Izaberite kategorije"
            classNamePrefix="react-select"
          />
        </div>

        <div className="form-group">
          <label>Opis</label>
          <textarea
            name="opis"
            rows={4}
            value={formData.opis}
            onChange={(e) => updateFormField("opis", e.target.value)}
          />
        </div>
      </form>
    </div>
  );
};

export default EventForm;
