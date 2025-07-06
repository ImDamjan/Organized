import { useState } from "react";
import "./spisakKarata.css";
import { DeleteSadrzajSvg } from "../../../public";
import AddButton from "../components/AddButton";
import { KartaSvg } from "../../../public";

type Props = {
  listaKarata: Karta[];
  setListaKarata: React.Dispatch<React.SetStateAction<Karta[]>>;
  onKartaClick: (k: Karta) => void;
};

const SpisakKarata = ({ listaKarata, setListaKarata, onKartaClick }: Props) => {
  const [inputValue, setInputValue] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      const novaKarta: Karta = {
        id: crypto.randomUUID(),
        nazivKarte: inputValue.trim(),
        cena: "0",
        vremeVazenjaOd: "",
        vremeVazenjaDo: "",
      };

      setListaKarata((prev) => [...prev, novaKarta]);
      setInputValue("");
      setIsAdding(false);
    }
  };

  const handleDelete = (id: string) => {
    setListaKarata((prev) => prev.filter((karta) => karta.id !== id));
  };

  return (
    <div className="spisakMainWrapper">
      <h1>Spisak karata</h1>
      <div
        className={`spisakWrapper ${listaKarata.length === 0 && !isAdding ? "empty" : ""}`}
      >
        {listaKarata.length === 0 && !isAdding ? (
          <div className="emptyMessageWrapper">
            <div className="emptyIcon">➕</div>
            <p className="emptyMessage">
              Nemate karata. <br />
              Dodajte novu kartu klikom na dugme{" "}
              <span className="plusSign">+</span>.
            </p>
          </div>
        ) : (
          listaKarata.map((karta) => (
            <div
              className="sadrzajElem"
              key={karta.id}
              onClick={() => onKartaClick(karta)}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img src={KartaSvg} alt="kartaSvg" />
                </div>
                <h2>{karta.nazivKarte}</h2>
              </div>
              <div className="kartaDetails">
                <img
                  src={DeleteSadrzajSvg}
                  alt="deleteKarta"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(karta.id);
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

      <AddButton
        onClick={() => {
          if (!isAdding) {
            setIsAdding(true);
            setInputValue("");
          }
        }}
      />
    </div>
  );
};

export default SpisakKarata;
