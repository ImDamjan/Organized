import { useState, useCallback } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MarkdownEditor from "@uiw/react-markdown-editor";
import "./EventForm.css";
import Select from "react-select";
import AsyncSelect from "react-select/async";
import { useFormContext, Controller } from "react-hook-form";
import {
  debounce,
  getEndMinTime,
  getStartMaxTime,
} from "../../services/utilities";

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

const EventForm = ({
  onAddressSelect,
}: {
  onAddressSelect: (selectedOption: AdresaOption | null) => void;
}) => {
  const {
    register,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<EventFormData>();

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

  const selectedStartDate = watch("startDate");
  const selectedEndDate = watch("endDate");
  const selectedGrad = watch("grad");

  const handleAddressChange = (selectedOption: AdresaOption | null) => {
    setValue("adresa", selectedOption);
    setValue("grad", selectedOption?.city || "");
    onAddressSelect(selectedOption);
  };

  return (
    <div className="form-wrapper">
      <div className="form-group">
        <label>Naziv događaja</label>
        <input
          {...register("naziv", { required: "Naziv je obavezno polje" })}
          type="text"
          className={errors.naziv ? "input-error" : ""}
          style={{ border: errors.naziv ? "1px solid red" : "1px solid #ccc" }}
        />
        <div className="error-message">
          {errors.naziv ? errors.naziv.message : <>&nbsp;</>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Organizator</label>
          <input
            {...register("organizator", {
              required: "Organizator je obavezno polje",
            })}
            type="text"
            style={{
              border: errors.naziv ? "1px solid red" : "1px solid #ccc",
            }}
            className={errors.organizator ? "input-error" : ""}
          />
          <div className="error-message">
            {errors.organizator ? errors.organizator.message : <>&nbsp;</>}
          </div>
        </div>

        <div className="form-group">
          <label>Broj posetilaca</label>
          <input
            {...register("brojPosetilaca", {
              valueAsNumber: true,
              validate: (v) =>
                v === "" ||
                (typeof v === "number" && v >= 0) ||
                "Neispravan broj",
            })}
            type="number"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Datum početka</label>
          <Controller
            control={control}
            name="startDate"
            rules={{ required: "Datum početka je obavezan" }}
            render={({ field }) => (
              <DatePicker
                wrapperClassName={errors.startDate ? "datePickerError" : ""}
                selected={field.value}
                onChange={(date) => {
                  if (selectedEndDate && date && date > selectedEndDate) {
                    field.onChange(selectedEndDate);
                  } else {
                    field.onChange(date);
                  }
                }}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="dd.MM.yyyy HH:mm"
                placeholderText="Izaberite datum i vreme"
                className={
                  errors.startDate
                    ? "custom-datepicker-input error"
                    : "custom-datepicker-input"
                }
                minDate={new Date()}
                maxDate={selectedEndDate ?? new Date(2099, 11, 31)}
                maxTime={getStartMaxTime(field.value, selectedEndDate)}
                minTime={new Date(0, 0, 0, 0)}
              />
            )}
          />
          <div className="error-message">
            {errors.startDate ? errors.startDate.message : <>&nbsp;</>}
          </div>
        </div>

        <div className="form-group">
          <label>Datum završetka</label>
          <Controller
            control={control}
            name="endDate"
            rules={{ required: "Datum završetka je obavezan" }}
            render={({ field }) => (
              <DatePicker
                wrapperClassName={errors.endDate ? "datePickerError" : ""}
                selected={field.value}
                onChange={field.onChange}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="dd.MM.yyyy HH:mm"
                placeholderText="Izaberite datum i vreme"
                className={
                  errors.endDate
                    ? "custom-datepicker-input error"
                    : "custom-datepicker-input"
                }
                minDate={selectedStartDate || new Date()}
                minTime={getEndMinTime(field.value, selectedStartDate)}
                maxTime={new Date(new Date().setHours(23, 45, 0, 0))}
              />
            )}
          />
          <div className="error-message">
            {errors.endDate ? errors.endDate.message : <>&nbsp;</>}
          </div>
        </div>
      </div>

      <div className="form-group">
        <label>Adresa</label>
        <Controller
          control={control}
          name="adresa"
          rules={{ required: "Adresa je obavezna" }}
          render={({ field, fieldState }) => (
            <>
              <AsyncSelect
                cacheOptions
                defaultOptions
                loadOptions={debouncedLoadOptions}
                value={field.value}
                onChange={(val) => {
                  field.onChange(val);
                  handleAddressChange(val);
                }}
                isClearable
                placeholder="Unesite adresu"
                classNamePrefix="react-select"
                styles={{
                  control: (provided) => ({
                    ...provided,
                    borderColor: fieldState.error
                      ? "red"
                      : provided.borderColor,
                  }),
                }}
              />

              <div className="error-message">
                {fieldState.error ? fieldState.error.message : <>&nbsp;</>}
              </div>
            </>
          )}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Grad</label>
          <input type="text" value={selectedGrad || ""} readOnly />

          <div className="error-message">
            <>&nbsp;</>
          </div>
        </div>
        <div className="form-group">
          <label>Država</label>
          <input type="text" value="Srbija" disabled />
          <div className="error-message">
            <>&nbsp;</>
          </div>
        </div>
      </div>

      <div className="form-group">
        <label>Kategorije</label>
        <Controller
          control={control}
          name="kategorije"
          render={({ field }) => (
            <Select
              options={categoriesOptions}
              isMulti
              value={field.value}
              onChange={(val) => field.onChange(val || [])}
              placeholder="Izaberite kategorije"
              classNamePrefix="react-select"
            />
          )}
        />
        <div className="error-message">
          <>&nbsp;</>
        </div>
      </div>

      <div data-color-mode="light" className="form-group opis-wrapper">
        <label>Opis</label>
        <Controller
          control={control}
          name="opis"
          rules={{ required: "Opis je obavezan" }}
          render={({ field, fieldState }) => (
            <>
              <div
                style={{
                  border: fieldState.error ? "1px solid red" : "1px solid #ccc",
                  borderRadius: "6px",
                }}
              >
                <MarkdownEditor
                  style={{
                    height: "140px",
                    border: "none", // da ne pravi dvostruki border
                  }}
                  value={field.value}
                  onChange={field.onChange}
                />
              </div>
              <div className="error-message">
                {fieldState.error ? fieldState.error.message : <>&nbsp;</>}
              </div>
            </>
          )}
        />{" "}
      </div>
    </div>
  );
};

export default EventForm;
