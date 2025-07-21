import { useState } from "react";
import "./spisakKarata.css";
import { DeleteSadrzajSvg } from "../../assets/images";
import AddButton from "../components/AddButton";
import { KartaSvg } from "../../assets/images";
import EmptyMessage from "./EmptyMessage";
import { ObjectId } from "bson";

type Props = {
  listaKarata: Karta[];
  setListaKarata: React.Dispatch<React.SetStateAction<Karta[]>>;
  onKartaClick: (k: Karta) => void;
  isDateSet: boolean;
  datumPocetka: string;
  datumZavrsetka: string;
};

const SpisakKarata = ({
  listaKarata,
  setListaKarata,
  onKartaClick,
  isDateSet,
  datumPocetka,
  datumZavrsetka,
}: Props) => {
  const [inputValue, setInputValue] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      const novaKarta: Karta = {
        Id: new ObjectId(),
        naziv: inputValue.trim(),
        cena: 0,
        vaziOd: datumPocetka,
        vaziDo: datumZavrsetka,
        opis: "",
      };

      setListaKarata((prev) => [...prev, novaKarta]);
      setInputValue("");
      setIsAdding(false);

      onKartaClick(novaKarta);
    }
  };

  const handleDelete = (id: string) => {
    setListaKarata((prev) => prev.filter((karta) => karta.Id !== id));
  };

  return (
    <div className="spisakMainWrapper">
      <h1>Spisak karata</h1>
      <div
        className={`spisakWrapper ${listaKarata.length === 0 && !isAdding ? "empty" : ""}`}
      >
        {isDateSet == false ? (
          <EmptyMessage svg="datum">
            Morate uneti početni i završni datum da biste napravili spisak
            karata!
          </EmptyMessage>
        ) : listaKarata.length === 0 && !isAdding ? (
          <EmptyMessage svg="plus">
            Lista karata je trenutno prazna!
          </EmptyMessage>
        ) : (
          listaKarata.map((karta) => (
            <div
              className="sadrzajElem"
              key={karta.Id}
              onClick={() => onKartaClick(karta)}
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
                    handleDelete(karta.Id);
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
