import { useState } from "react";
import "./spisakSadrzaja.css";
import { DeleteSadrzajSvg } from "../../../public";
import AddButton from "../components/AddButton";
import {
  TipNewSvg,
  TipPiceSvg,
  TipHranaSvg,
  TipSmestajSvg,
} from "../../../public";

type Sadrzaj = Record<string, Sadrzaj[]>;

type Props = {
  sadrzaj: Sadrzaj;
  setSadrzaj: React.Dispatch<React.SetStateAction<Sadrzaj>>;
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedSadrzajTab: React.Dispatch<React.SetStateAction<string | null>>;
};

const determineSadrzajImage = (name: string) =>
  name === "Smeštaj"
    ? TipSmestajSvg
    : name === "Hrana"
      ? TipHranaSvg
      : name === "Piće"
        ? TipPiceSvg
        : TipNewSvg;

const SpisakSadrzaja = ({
  sadrzaj,
  setSadrzaj,
  setIsSadrzajOpened,
  setSelectedSadrzajTab,
}: Props) => {
  const [inputValue, setInputValue] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const listaKategorija = Object.keys(sadrzaj).map((key) => ({
    id: key.toLowerCase(),
    name: key,
  }));

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      const newName = inputValue.trim();
      setSadrzaj((prev) => ({
        ...prev,
        [newName]: [],
      }));
      setInputValue("");
      setIsAdding(false);
    }
  };

  const handleDelete = (name: string) => {
    setSadrzaj((prev) => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });
  };

  return (
    <div className="spisakMainWrapper">
      <h1>Dodatni sadržaj</h1>
      <div
        className={`spisakWrapper ${
          listaKategorija.length === 0 && !isAdding ? "empty" : ""
        }`}
      >
        {listaKategorija.length === 0 && !isAdding ? (
          <div className="emptyMessageWrapper">
            <div className="emptyIcon">➕</div>
            <p className="emptyMessage">
              Nemate sadržaja. <br />
              Dodajte novi sadržaj klikom na dugme{" "}
              <span className="plusSign">+</span>.
            </p>
          </div>
        ) : (
          listaKategorija.map((elem) => (
            <div
              className="sadrzajElem"
              key={elem.id}
              onClick={() => {
                setSelectedSadrzajTab(elem.name);
                setIsSadrzajOpened(true);
              }}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img src={determineSadrzajImage(elem.name)} alt="ikona" />
                </div>
                <h2>{elem.name}</h2>
              </div>
              <img
                src={DeleteSadrzajSvg}
                alt="deleteElem"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(elem.name);
                }}
                className="deleteIcon"
              />
            </div>
          ))
        )}
        {isAdding && (
          <div className="sadrzajElem">
            <div className="smallerWrapper">
              <div className="svgElem">
                <img src={TipNewSvg} alt="ikona" />
              </div>
              <input
                type="text"
                placeholder="Unesi naziv..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleEnter}
                className="sadrzajInput"
                autoFocus
              />
            </div>
            <img
              src={DeleteSadrzajSvg}
              alt="cancelAdd"
              className="deleteIcon"
              onClick={() => {
                setIsAdding(false);
                setInputValue("");
              }}
            />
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

export default SpisakSadrzaja;
