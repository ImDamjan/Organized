import React, { useState, useEffect } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import "./spisakKarata.css";
import { DeleteSadrzajSvg } from "../../assets/images";
import AddButton from "../components/AddButton";
import { KartaSvg } from "../../assets/images";
import EmptyMessage from "./EmptyMessage";
import { ObjectId } from "bson";

type Karta = {
  Id: string;
  naziv: string;
  cena: number;
  vaziOd: string;
  vaziDo: string;
  opis: string;
};

type Props = {
  isDateSet: boolean;
  onKartaClick: (k: Karta) => void;
};

const SpisakKarata = ({ isDateSet, onKartaClick }: Props) => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();
  const datumPocetka = watch("startDate");
  const datumZavrsetka = watch("endDate");
  const listaKarata = watch("karte") as Karta[] | undefined;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "karte",
  });

  const [inputValue, setInputValue] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!listaKarata || listaKarata.length === 0) return;

    const updatedLista = listaKarata.map((karta) => {
      // Samo ako je potrebno, izbegni update ako su datumi već isti
      if (karta.vaziOd === datumPocetka && karta.vaziDo === datumZavrsetka)
        return karta;

      return {
        ...karta,
        vaziOd: datumPocetka,
        vaziDo: datumZavrsetka,
      };
    });

    // Proveri da li se zaista nešto promenilo da ne bi nepotrebno setovao vrednost
    const changed = updatedLista.some(
      (karta, i) =>
        karta.vaziOd !== listaKarata[i].vaziOd ||
        karta.vaziDo !== listaKarata[i].vaziDo,
    );
    if (changed) {
      setValue("listaKarata", updatedLista, {
        shouldValidate: false,
        shouldDirty: true,
      });
    }
  }, [datumPocetka, datumZavrsetka, listaKarata, setValue]);

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      const novaKarta: Karta = {
        Id: new ObjectId().toHexString(),
        naziv: inputValue.trim(),
        cena: 0,
        vaziOd: datumPocetka,
        vaziDo: datumZavrsetka,
        opis: "",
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

  const hasError = errors?.karte?.message ?? false;
  console.log(hasError);

  return (
    <div className="spisakMainWrapper">
      <h1>Spisak karata</h1>
      <div
        className={`spisakWrapper ${
          (!listaKarata || listaKarata.length === 0) && !isAdding ? "empty" : ""
        }`}
      >
        {!isDateSet ? (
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

      {isDateSet && (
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
