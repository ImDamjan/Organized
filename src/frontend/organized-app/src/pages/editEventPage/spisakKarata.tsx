import React, { useState, useEffect } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import "./spisakKarata.css";
import { DeleteSadrzajSvg } from "../../assets/images";
import AddButton from "../components/AddButton";
import { KartaSvg } from "../../assets/images";
import EmptyMessage from "./EmptyMessage";
import { ObjectId } from "bson";

type Props = {
  isDateSet: boolean;
  onKartaClick: (k: Karta) => void;
  isEditMode: boolean;
};

const SpisakKarata = ({ isDateSet, onKartaClick, isEditMode }: Props) => {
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
        <h1>Spisak karata</h1>

        <div className="error-message">
          {isDuplicate ? "Naziv karte mora da se razlikuje!" : <>&nbsp;</>}
        </div>
      </div>
      <div
        className={`spisakWrapper ${
          (!listaKarata || listaKarata.length === 0) && !isAdding ? "empty" : ""
        }`}
      >
        {isEditMode ? (
          <EmptyMessage svg="datum">
            Ne možete da menjate karte nakon inicijalne kreacije događaja!
          </EmptyMessage>
        ) : !isDateSet ? (
          <EmptyMessage svg="datum">
            Morate uneti početni i završni datum da biste napravili spisak
            karata!
          </EmptyMessage>
        ) : hasError && !isAdding ? (
          <EmptyMessage svg="plus" hasError={true}>
            Morate uneti makar jednu kartu!
          </EmptyMessage>
        ) : !isDateSet ? (
          <EmptyMessage svg="datum">
            Morate uneti početni i završni datum da biste napravili spisak
            karata!
          </EmptyMessage>
        ) : !listaKarata || (listaKarata.length === 0 && !isAdding) ? (
          <EmptyMessage svg="plus">
            Lista karata je trenutno prazna!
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
                placeholder="Unesi naziv karte..."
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
