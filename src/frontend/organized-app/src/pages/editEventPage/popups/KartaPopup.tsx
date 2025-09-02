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
  const ref = useRef<HTMLDivElement>(null);
  const listaKarata = watch("form.karte", []);
  const eventStart = watch("form.datumPocetka");
  const eventEnd = watch("form.datumZavrsetka");

  const kartaIndex = listaKarata.findIndex((k) => k.Id === selectedKartaId);
  if (kartaIndex === -1) return null;

  const [editMode, setEditMode] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);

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
          alt="close"
        />
        <div className="karta-popup-body">
          <div className="karta-left-side">
            {listaKarata.map((k) => (
              <div
                key={k.Id}
                className={`karta-button ${
                  selectedKartaId === k.Id ? "selected" : ""
                }`}
                onClick={() => {
                  if (isDuplicate) {
                    return;
                  }
                  setSelectedKartaId(k.Id);
                  setEditMode(false);
                }}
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
                  <div className="topWrapper">
                    <label id="nazivLabel">
                      Naziv karte
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.naziv`}
                        defaultValue={listaKarata[kartaIndex].naziv || ""}
                        render={({ field }) => (
                          <>
                            <input
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                setIsDuplicate(false);
                              }}
                            />
                            <div className="error-message">
                              {isDuplicate ? (
                                "Naziv karte mora biti jedinstven!"
                              ) : (
                                <>&nbsp;</>
                              )}
                            </div>
                          </>
                        )}
                      />
                    </label>
                  </div>

                  <div className="karta-time-cena-row">
                    <label className="timeLabel">
                      Vreme važenja od
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.vaziOd`}
                        defaultValue={listaKarata[kartaIndex].vaziOd || null}
                        render={({ field }) => (
                          <DatePicker
                            {...field}
                            selected={
                              field.value ? new Date(field.value) : null
                            }
                            onChange={(date) => field.onChange(date)}
                            showTimeSelect
                            timeFormat="HH:mm"
                            timeIntervals={15}
                            dateFormat="dd.MM.yyyy HH:mm"
                            placeholderText="Izaberi vreme od"
                            minDate={eventStart}
                            maxDate={getStartMaxDate(
                              eventEnd,
                              watch(`form.karte.${kartaIndex}.vaziDo`),
                            )}
                            minTime={getStartMinTime(field.value, eventStart)}
                            maxTime={getStartMaxTime(
                              field.value,
                              watch(`form.karte.${kartaIndex}.vaziDo`),
                            )}
                          />
                        )}
                      />
                    </label>

                    <label className="timeLabel">
                      Vreme važenja do
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.vaziDo`}
                        defaultValue={listaKarata[kartaIndex].vaziDo || null}
                        render={({ field }) => (
                          <DatePicker
                            {...field}
                            selected={
                              field.value ? new Date(field.value) : null
                            }
                            onChange={(date) => field.onChange(date)}
                            showTimeSelect
                            timeFormat="HH:mm"
                            timeIntervals={15}
                            dateFormat="dd.MM.yyyy HH:mm"
                            placeholderText="Izaberi vreme do"
                            minDate={getEndMinDate(
                              eventStart,
                              watch(`form.karte.${kartaIndex}.vaziOd`),
                            )}
                            maxDate={eventEnd}
                            minTime={getEndMinTime(
                              field.value,
                              watch(`form.karte.${kartaIndex}.vaziOd`),
                            )}
                            maxTime={getEndMaxTime(field.value, eventEnd)}
                          />
                        )}
                      />
                    </label>

                    <label id="kolicinaLabel">
                      Max Količina
                      <Controller
                        control={control}
                        name={`form.karte.${kartaIndex}.maxKolicina`}
                        defaultValue={watch("form.maxPosetilaca") || 0}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            onFocus={(e) => e.target.select()}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                          />
                        )}
                      />
                    </label>
                    <label>
                      Cena
                      <div className="karta-price-field">
                        <Controller
                          control={control}
                          name={`form.karte.${kartaIndex}.cena`}
                          defaultValue={listaKarata[kartaIndex].cena || 0}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="number"
                              onFocus={(e) => e.target.select()}
                              onChange={(e) =>
                                field.onChange(Number(e.target.value))
                              }
                            />
                          )}
                        />
                        <span>RSD</span>
                      </div>
                    </label>
                  </div>

                  <label className="karta-opis-wrapper">
                    Opis
                    <Controller
                      control={control}
                      name={`form.karte.${kartaIndex}.opis`}
                      defaultValue={listaKarata[kartaIndex].opis || ""}
                      render={({ field }) => <textarea {...field} />}
                    />
                  </label>
                </div>

                <button
                  className="karta-save-button"
                  onClick={() => {
                    const isDuplicate = listaKarata.some(
                      (k) =>
                        k.naziv === listaKarata[kartaIndex].naziv &&
                        k.Id !== selectedKartaId,
                    );
                    if (isDuplicate) {
                      setIsDuplicate(true);
                      return;
                    }
                    setEditMode(false);
                  }}
                >
                  Sačuvaj
                </button>
              </>
            ) : (
              <>
                <div className="kartaFormWrapper">
                  <label>
                    Naziv karte
                    <h1 className="karta-stand-title">
                      {listaKarata[kartaIndex].naziv}
                    </h1>
                  </label>

                  <div className="karta-time-cena-row">
                    <label>
                      Vreme važenja od
                      <h1 className="karta-stand-title">
                        {listaKarata[kartaIndex].vaziOd
                          ? new Date(
                              listaKarata[kartaIndex].vaziOd,
                            ).toLocaleString("sr-RS", {
                              day: "2-digit",
                              month: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "-"}
                      </h1>
                    </label>
                    <label>
                      Vreme važenja do
                      <h1 className="karta-stand-title">
                        {listaKarata[kartaIndex].vaziDo
                          ? new Date(
                              listaKarata[kartaIndex].vaziDo,
                            ).toLocaleString("sr-RS", {
                              day: "2-digit",
                              month: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "-"}
                      </h1>
                    </label>
                    <label>
                      Max Količina
                      <h1 className="karta-stand-title">
                        {listaKarata[kartaIndex].maxKolicina}
                      </h1>
                    </label>
                    <label>
                      Cena
                      <h1 className="karta-stand-title">
                        {listaKarata[kartaIndex].cena} RSD
                      </h1>
                    </label>
                  </div>

                  <label className="karta-opis-wrapper">
                    Opis
                    <h1 className="karta-stand-title">
                      {listaKarata[kartaIndex].opis || "-"}
                    </h1>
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
