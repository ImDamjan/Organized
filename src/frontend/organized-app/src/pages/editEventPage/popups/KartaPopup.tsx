import { useEffect, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./KartaPopup.css";
import { CloseIconSvg, KartaSvg } from "../../../assets/images";
import { useFormContext, Controller } from "react-hook-form";
import {
  getEndMinTime,
  getStartMaxTime,
  getStartMaxDate,
  getEndMaxTime,
  getEndMinDate,
  getStartMinTime,
} from "../../../services/utilities";
import { useLang } from "../../../context/LanguageContext";

type Props = {
  listaKarata: Karta[];
  selectedKartaId: string;
  onClose: () => void;
  setSelectedKartaId: React.Dispatch<React.SetStateAction<string>>;
};

const KartaPopup = ({
  selectedKartaId,
  onClose,
  setSelectedKartaId,
}: Props) => {
  const { control, watch } = useFormContext<FinalPayload>();
  const { t, lang } = useLang(); // DODATO: uzmi i lang (ranije je falilo -> crash)
  const ref = useRef<HTMLDivElement>(null);

  // PRE: pretpostavljam da već imaš listaKarata (karte) iz watch:
  const listaKarata = watch("form.karte") || [];

  // Bezbedan index
  let kartaIndex = listaKarata.findIndex((k) => k.Id === selectedKartaId);
  if (kartaIndex < 0) kartaIndex = 0;

  // Ako nema karata izbegni crash
  if (!listaKarata.length) {
    return (
      <div className="karta-popup-wrapper">
        <div className="karta-popup-content" ref={ref}>
          <img
            className="karta-close-button"
            onClick={onClose}
            src={CloseIconSvg}
            alt={t("close")}
          />
          <div style={{ padding: 16 }}>{t("tickets")}: 0</div>
        </div>
      </div>
    );
  }

  // Formatiranje datuma – centralizovano
  const formatDT = (v: any) =>
    v
      ? new Date(v).toLocaleString(
          lang === "sr" ? "sr-RS" : "en-GB",
          { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }
        )
      : "-";

  // Stanje duplikata (ako ga već imaš vani, zadrži – ovde placeholder)
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [editMode, setEditMode] = useState(!selectedKartaId); // ako nema selekcije -> edit
  const [internalSelectedId, setInternalSelectedId] = useState(selectedKartaId || listaKarata[0].Id);

  // Ako props.selectedKartaId nije pratio interni state:
  const effectiveSelectedId = selectedKartaId ?? internalSelectedId;
  kartaIndex = listaKarata.findIndex((k) => k.Id === effectiveSelectedId);
  if (kartaIndex < 0) kartaIndex = 0;

  const eventStart = watch("form.datumPocetka");
  const eventEnd = watch("form.datumZavrsetka");

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        if (isDuplicate) {
          return;
        }
        onClose();
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [onClose]);

  return (
    <div className="karta-popup-wrapper">
      <div className="karta-popup-content" ref={ref}>
        <img
          className="karta-close-button"
          onClick={onClose}
          src={CloseIconSvg}
          alt={t("close")}
        />
        <div className="karta-popup-body">
          <div className="karta-left-side">
            {listaKarata.map((k) => (
              <div
                key={k.Id}
                className={`karta-button ${effectiveSelectedId === k.Id ? "selected" : ""}`}
                onClick={() => {
                  if (isDuplicate) return;
                  setInternalSelectedId(k.Id);
                  setSelectedKartaId?.(k.Id);
                  setEditMode(false);
                }}
              >
                <img src={KartaSvg} alt={t("tickets")} />
                <span>{k.naziv}</span>
              </div>
            ))}
          </div>

          <div className="karta-right-side">
            {editMode ? (
              <>
                <div className="kartaFormWrapper">
                  <div className="topWrapper">
                    <label id="nazivLabel">
                      {t("ticketNameLabel")}
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.naziv`}
                        defaultValue={listaKarata[kartaIndex]?.naziv || ""}
                        render={({ field }) => (
                          <>
                            <input
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                setIsDuplicate(false);
                              }}
                              placeholder={t("ticketNameLabel")}
                            />
                            <div className="error-message">
                              {isDuplicate ? t("ticketDuplicateError") : <>&nbsp;</>}
                            </div>
                          </>
                        )}
                      />
                    </label>
                  </div>

                  <div className="karta-time-cena-row">
                    <label className="timeLabel">
                      {t("ticketValidFromLabel")}
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.vaziOd`}
                        defaultValue={listaKarata[kartaIndex]?.vaziOd || null}
                        render={({ field }) => (
                          <DatePicker
                            {...field}
                            selected={field.value ? new Date(field.value) : null}
                            onChange={(date) => field.onChange(date)}
                            showTimeSelect
                            timeFormat="HH:mm"
                            timeIntervals={15}
                            dateFormat="dd.MM.yyyy HH:mm"
                            placeholderText={t("selectTimeFromPlaceholder")}
                            minDate={eventStart}
                            maxDate={getStartMaxDate(
                              eventEnd,
                              watch(`form.karte.${kartaIndex}.vaziDo`)
                            )}
                            minTime={getStartMinTime(field.value, eventStart)}
                            maxTime={getStartMaxTime(
                              field.value,
                              watch(`form.karte.${kartaIndex}.vaziDo`)
                            )}
                          />
                        )}
                      />
                    </label>

                    <label className="timeLabel">
                      {t("ticketValidToLabel")}
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.vaziDo`}
                        defaultValue={listaKarata[kartaIndex]?.vaziDo || null}
                        render={({ field }) => (
                          <DatePicker
                            {...field}
                            selected={field.value ? new Date(field.value) : null}
                            onChange={(date) => field.onChange(date)}
                            showTimeSelect
                            timeFormat="HH:mm"
                            timeIntervals={15}
                            dateFormat="dd.MM.yyyy HH:mm"
                            placeholderText={t("selectTimeToPlaceholder")}
                            minDate={getEndMinDate(
                              eventStart,
                              watch(`form.karte.${kartaIndex}.vaziOd`)
                            )}
                            maxDate={eventEnd}
                            minTime={getEndMinTime(
                              field.value,
                              watch(`form.karte.${kartaIndex}.vaziOd`)
                            )}
                            maxTime={getEndMaxTime(field.value, eventEnd)}
                          />
                        )}
                      />
                    </label>

                    <label id="kolicinaLabel">
                      {t("ticketMaxQuantityLabel")}
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.maxKolicina`}
                        defaultValue={listaKarata[kartaIndex]?.maxKolicina ?? (watch("form.maxPosetilaca") || 0)}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        )}
                      />
                    </label>

                    <label>
                      {t("ticketPriceLabel")}
                      <div className="karta-price-field">
                        <Controller
                          control={control}
                          name={`form.karte.${kartaIndex}.cena`}
                          defaultValue={listaKarata[kartaIndex]?.cena || 0}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="number"
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          )}
                        />
                        <span>{t("currencyRSD")}</span>
                      </div>
                    </label>
                  </div>

                  <label className="karta-opis-wrapper">
                    {t("ticketDescriptionLabel")}
                    <Controller
                      control={control}
                      name={`form.karte.${kartaIndex}.opis`}
                      defaultValue={listaKarata[kartaIndex]?.opis || ""}
                      render={({ field }) => (
                        <textarea {...field} placeholder={t("ticketDescriptionLabel")} />
                      )}
                    />
                  </label>
                </div>

                <button
                  className="karta-save-button"
                  onClick={() => {
                    const currentName = listaKarata[kartaIndex]?.naziv;
                    const dup = listaKarata.some(
                      (k) => k.naziv === currentName && k.Id !== effectiveSelectedId
                    );
                    if (dup) {
                      setIsDuplicate(true);
                      return;
                    }
                    setEditMode(false);
                  }}
                >
                  {t("ticketSave")}
                </button>
              </>
            ) : (
              <>
                <div className="kartaFormWrapper">
                  <label>
                    {t("ticketNameLabel")}
                    <h1 className="karta-stand-title">
                      {listaKarata[kartaIndex]?.naziv || "-"}
                    </h1>
                  </label>

                  <div className="karta-time-cena-row">
                    <label>
                      {t("ticketValidFromLabel")}
                      <h1 className="karta-stand-title">
                        {formatDT(listaKarata[kartaIndex]?.vaziOd)}
                      </h1>
                    </label>
                    <label>
                      {t("ticketValidToLabel")}
                      <h1 className="karta-stand-title">
                        {formatDT(listaKarata[kartaIndex]?.vaziDo)}
                      </h1>
                    </label>
                    <label>
                      {t("ticketMaxQuantityLabel")}
                      <h1 className="karta-stand-title">
                        {listaKarata[kartaIndex]?.maxKolicina ?? "-"}
                      </h1>
                    </label>
                    <label>
                      {t("ticketPriceLabel")}
                      <h1 className="karta-stand-title">
                        {listaKarata[kartaIndex]?.cena} {t("currencyRSD")}
                      </h1>
                    </label>
                  </div>

                  <label className="karta-opis-wrapper">
                    {t("ticketDescriptionLabel")}
                    <h1 className="karta-stand-title">
                      {listaKarata[kartaIndex]?.opis || "-"}
                    </h1>
                  </label>
                </div>
                <button
                  className="karta-edit-button"
                  onClick={() => setEditMode(true)}
                >
                  {t("ticketEdit")}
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
