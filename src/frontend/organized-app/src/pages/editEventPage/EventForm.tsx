import { useState, useEffect, useCallback } from "react";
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

type EventFormProps = {
  startDate: Date | null;
  endDate: Date | null;
  setStartDate: (date: Date | null) => void;
  setEndDate: (date: Date | null) => void;
};

const EventForm = ({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
}: EventFormProps) => {
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [addressOptions, setAddressOptions] = useState([]);
  const [grad, setGrad] = useState("");

  const debounce = (func, delay) => {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  const fetchAddresses = async (inputValue) => {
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
      }));
      console.log(options);
      setAddressOptions(options);
    } catch (error) {
      console.error("Greška prilikom dohvaćanja adresa:", error);
    }
  };

  const debouncedFetchAddresses = useCallback(
    debounce(fetchAddresses, 250),
    [],
  );

  const handleAddressInputChange = (inputValue) => {
    debouncedFetchAddresses(inputValue);
  };

  const handleAddressChange = (selectedOption) => {
    setSelectedAddress(selectedOption);
    setGrad(selectedOption?.city || "");
  };

  return (
    <div className="event-form">
      <form>
        <div className="form-group">
          <label>Naziv događaja</label>
          <input type="text" name="naziv" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Organizator</label>
            <input type="text" name="organizator" />
          </div>
          <div className="form-group">
            <label>Broj posetilaca</label>
            <input type="number" name="broj_posetilaca" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Datum početka</label>
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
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
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              dateFormat="dd.MM.yyyy HH:mm"
              placeholderText="Izaberite datum i vreme"
              className="custom-datepicker-input"
              minDate={startDate || new Date()}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Adresa</label>
          <Select
            options={addressOptions}
            value={selectedAddress}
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
            <input type="text" name="grad" value={grad} readOnly />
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
            value={selectedCategories}
            onChange={(selected) => setSelectedCategories(selected)}
            placeholder="Izaberite kategorije"
            classNamePrefix="react-select"
          />
        </div>

        <div className="form-group">
          <label>Opis</label>
          <textarea name="opis" rows={4} />
        </div>
      </form>
    </div>
  );
};

export default EventForm;
