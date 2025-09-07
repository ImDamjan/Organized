import React, { useState, useEffect } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import "./spisakKarata.css";
import { DeleteSadrzajSvg } from "../../assets/images";
import AddButton from "../components/AddButton";
import { KartaSvg } from "../../assets/images";
import EmptyMessage from "./EmptyMessage";
import { ObjectId } from "bson";
import { useLang } from "../../context/LanguageContext"; // DODATO

type Props = {
  isDateSet: boolean;
  onKartaClick: (k: Karta) => void;
  isEditMode: boolean;
};

const SpisakKarata = ({ isDateSet, onKartaClick, isEditMode }: Props) => {
  const { t } = useLang(); // DODATO
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<FinalPayload>();
  const datumPocetka = watch("form.datumPocetka");
  const datumZavrsetka = watch("form.datumZavrsetka");
  const listaKarata = watch("form.karte") as Karta[] | undefined;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "form.karte",
  });

  const [inputValue, setInputValue] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);

  useEffect(() => {
    if (!listaKarata || listaKarata.length === 0) return;
  }, [datumPocetka, datumZavrsetka, listaKarata, setValue]);

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      setIsDuplicate(false);
      const isDuplicate = fields.some(
        (field) => field.naziv === inputValue.trim(),
      );
      if (isDuplicate) {
        setIsDuplicate(true);
        return;
      }

      const novaKarta: Karta = {
        Id: new ObjectId().toHexString(),
        naziv: inputValue.trim(),
        cena: 0,
        vaziOd: datumPocetka,
        vaziDo: datumZavrsetka,
        opis: "",
        maxKolicina: watch("form.maxPosetilaca", 0),
      };

      append(novaKarta);
      setInputValue("");
      setIsAdding(false);
      onKartaClick(novaKarta);
    }
  };

  const handleDelete = (index: number) => {
    remove(index);
  };

  const hasError = errors?.form?.karte?.message ?? false;

  return (
    <div className="spisakMainWrapper">
      <div className="topWrapperSadrzaj">
        <h1>{t("ticketsListTitle")}</h1>
        <div className="error-message">
          {isDuplicate ? t("ticketDuplicateError") : <>&nbsp;</>}
        </div>
      </div>
      <div
        className={`spisakWrapper ${
          (!listaKarata || listaKarata.length === 0) && !isAdding ? "empty" : ""
        }`}
      >
        {isEditMode ? (
          <EmptyMessage svg="datum">
            {t("ticketsLockedEdit")}
          </EmptyMessage>
        ) : !isDateSet ? (
          <EmptyMessage svg="datum">
            {t("ticketsNeedDates")}
          </EmptyMessage>
        ) : hasError && !isAdding ? (
          <EmptyMessage svg="plus" hasError={true}>
            {t("ticketsNeedOne")}
          </EmptyMessage>
        ) : !isDateSet ? (
          <EmptyMessage svg="datum">
            {t("ticketsNeedDates")}
          </EmptyMessage>
        ) : !listaKarata || (listaKarata.length === 0 && !isAdding) ? (
          <EmptyMessage svg="plus">
            {t("ticketsEmpty")}
          </EmptyMessage>
        ) : (
          fields.map((karta, index) => (
            <div
              className="sadrzajElem"
              key={karta.Id}
              onClick={() => {
                onKartaClick(karta as Karta);
              }}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img src={KartaSvg} alt="kartaSvg" />
                </div>
                <h2>{karta.naziv}</h2>
              </div>
              <div className="kartaDetails">
                <img
                  src={DeleteSadrzajSvg}
                  alt="deleteKarta"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(index);
                  }}
                  className="deleteIcon"
                />
              </div>
            </div>
          ))
        )}

        {isAdding && (
          <div className="sadrzajElem">
            <div className="smallerWrapper">
              <div className="svgElem">
                <img src={KartaSvg} alt="kartaSvg" />
              </div>
              <input
                type="text"
                placeholder={t("ticketInputPlaceholder")}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleEnter}
                className="sadrzajInput"
                autoFocus
              />
            </div>
            <div className="kartaDetails">
              <img
                src={DeleteSadrzajSvg}
                alt="cancelKarta"
                onClick={() => {
                  setIsAdding(false);
                  setInputValue("");
                }}
                className="deleteIcon"
              />
            </div>
          </div>
        )}
      </div>

      {isDateSet && !isEditMode && (
        <AddButton
          onClick={() => {
            if (!isAdding) {
              setIsAdding(true);
              setInputValue("");
            }
          }}
        />
      )}
    </div>
  );
};

export default SpisakKarata;
