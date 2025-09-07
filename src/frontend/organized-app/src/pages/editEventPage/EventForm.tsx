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
import { useLang } from "../../context/LanguageContext";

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

type props = {
  isEditMode: boolean;
};

const EventForm = ({ isEditMode }: props) => {
  const { t } = useLang();
  const {
    register,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<FinalPayload>();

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
        city:
          item.address.city ||
          item.address.town ||
          item.address.village ||
          item.address.municipality ||
          item.address.county ||
          "",
        koordinateAdrese: {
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

  const selectedStartDate = watch("form.datumPocetka");
  const selectedEndDate = watch("form.datumZavrsetka");
  const selectedGrad = watch("form.grad");

  const handleAddressChange = (selectedOption: AdresaOption | null) => {
    setValue("form.adresa", [selectedOption || []]);
    setValue("form.grad", selectedOption?.city || "");
  };

  const tr = (msg?: unknown) => {
    if (!msg) return "";
    const key = msg.toString();
    return t(key);
  };

  return (
    <div className="form-wrapper">
      <div className="form-group">
        <label>
          {t("eventNameLabel")}<span className="required">*</span>
        </label>
        <input
          {...register("form.name", { required: "Naziv je obavezno polje" })}
          type="text"
          className={errors.form?.name ? "input-error" : ""}
          style={{
            border: errors.form?.name ? "1px solid red" : "1px solid #ccc",
          }}
        />
        <div className="error-message">
          {errors.form?.name ? tr(errors.form.name.message) : <>&nbsp;</>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>
            {t("eventOrganizerLabel")}<span className="required">*</span>
          </label>
          <input
            {...register("form.organizator", {
              required: "Organizator je obavezno polje",
            })}
            type="text"
            style={{
              border: errors.form?.organizator
                ? "1px solid red"
                : "1px solid #ccc",
              backgroundColor: isEditMode ? "#e0e0e0" : "white",
            }}
            className={errors.form?.organizator ? "input-error" : ""}
            disabled={isEditMode}
          />
          <div className="error-message">
            {errors.form?.organizator ? tr(errors.form.organizator.message) : <>&nbsp;</>}
          </div>
        </div>

        <div className="form-group">
          <label>{t("eventMaxVisitorsLabel")}</label>
          <input
            type="number"
            {...register("form.maxPosetilaca", { valueAsNumber: true })}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>
            {t("eventStartDateLabel")}<span className="required">*</span>
          </label>
          <Controller
            control={control}
            name="form.datumPocetka"
            rules={{ required: "Datum početka je obavezan" }}
            render={({ field }) => (
              <DatePicker
                wrapperClassName={
                  errors.form?.datumPocetka ? "datePickerError" : ""
                }
                selected={field.value}
                onChange={(date) => {
                  const selectedEndDate = watch("form.datumZavrsetka");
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
                className={`custom-datepicker-input ${
                  errors.form?.datumPocetka ? "error" : ""
                } ${isEditMode ? "gray-input" : ""}`}
                minDate={new Date()}
                maxDate={watch("form.datumZavrsetka") ?? new Date(2099, 11, 31)}
                maxTime={getStartMaxTime(field.value, watch("form.datumZavrsetka"))}
                minTime={new Date(0, 0, 0, 0)}
                disabled={isEditMode}
              />
            )}
          />
          <div className="error-message">
            {errors.form?.datumPocetka ? tr(errors.form.datumPocetka.message) : <>&nbsp;</>}
          </div>
        </div>

        <div className="form-group">
          <label>
            {t("eventEndDateLabel")}<span className="required">*</span>
          </label>
          <Controller
            control={control}
            name="form.datumZavrsetka"
            rules={{ required: "Datum završetka je obavezan" }}
            render={({ field }) => (
              <DatePicker
                wrapperClassName={
                  errors.form?.datumZavrsetka ? "datePickerError" : ""
                }
                selected={field.value}
                onChange={field.onChange}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="dd.MM.yyyy HH:mm"
                placeholderText="Izaberite datum i vreme"
                className={`custom-datepicker-input ${
                  errors.form?.datumZavrsetka ? "error" : ""
                } ${isEditMode ? "gray-input" : ""}`}
                minDate={watch("form.datumPocetka") || new Date()}
                minTime={getEndMinTime(field.value, watch("form.datumPocetka"))}
                maxTime={new Date(new Date().setHours(23, 45, 0, 0))}
                disabled={isEditMode}
              />
            )}
          />
          <div className="error-message">
            {errors.form?.datumZavrsetka ? tr(errors.form.datumZavrsetka.message) : <>&nbsp;</>}
          </div>
        </div>
      </div>

      <div className="form-group">
        <label>
          {t("eventAddressLabel")}<span className="required">*</span>
        </label>
        <Controller
          control={control}
          name="form.adresa"
          rules={{ required: "Adresa je obavezna" }}
          render={({ field, fieldState }) => {
            const selectedAddress =
              field.value && field.value.length > 0 ? field.value[0] : null;
            return (
              <>
                <AsyncSelect
                  cacheOptions
                  defaultOptions
                  loadOptions={debouncedLoadOptions}
                  value={selectedAddress}
                  onChange={(val) => {
                    if (!val) {
                      setValue("form.adresa", []);
                      setValue("form.grad", "");
                      field.onChange([]);
                    } else {
                      setValue("form.adresa", [val]);
                      setValue("form.grad", val.city || "");
                      field.onChange([val]);
                    }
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
                  {fieldState.error ? tr(fieldState.error.message) : <>&nbsp;</>}
                </div>
              </>
            );
          }}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>{t("eventCityLabel")}</label>
          <input type="text" value={watch("form.grad") || ""} readOnly />
          <div className="error-message">
            <>&nbsp;</>
          </div>
        </div>
        <div className="form-group">
          <label>{t("eventCountryLabel")}</label>
          <input type="text" value="Srbija" disabled />
          <div className="error-message">
            <>&nbsp;</>
          </div>
        </div>
      </div>

      <div className="form-group">
        <label>{t("eventCategoriesLabel")}</label>
        <Controller
          control={control}
          name="form.kategorije"
          render={({ field }) => (
            <Select
              options={categoriesOptions}
              isMulti
              value={categoriesOptions.filter((opt) =>
                field.value?.includes(opt.value)
              )}
              onChange={(val) => field.onChange(val.map((v) => v.value))}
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
        <label>
          {t("eventDescriptionLabel")}<span className="required">*</span>
        </label>
        <Controller
          control={control}
            name="form.opis"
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
                    style={{ height: "140px", border: "none" }}
                    value={field.value}
                    onChange={field.onChange}
                  />
                </div>
                <div className="error-message">
                  {fieldState.error ? tr(fieldState.error.message) : <>&nbsp;</>}
                </div>
              </>
            )}
        />
      </div>
    </div>
  );
};

export default EventForm;
