import { useState } from "react";
import "./spisakSadrzaja.css";
import { DeleteSadrzajSvg } from "../../assets/images";
import AddButton from "../components/AddButton";
import {
  TipNewSvg,
  TipPiceSvg,
  TipHranaSvg,
  TipSmestajSvg,
} from "../../assets/images";
import EmptyMessage from "./EmptyMessage";

const determineSadrzajImage = (name: string) =>
  name === "Smeštaj"
    ? TipSmestajSvg
    : name === "Hrana"
      ? TipHranaSvg
      : name === "Piće"
        ? TipPiceSvg
        : TipNewSvg;

type Props = {
  sadrzaj: Record<string, any>;
  setSadrzaj: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedSadrzajTab: React.Dispatch<React.SetStateAction<string | null>>;
  isAdresaSet: boolean;
};

const SpisakSadrzaja = ({
  sadrzaj,
  setSadrzaj,
  setIsSadrzajOpened,
  setSelectedSadrzajTab,
  isAdresaSet,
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
        [newName]: { color: "#00aaff", lista: [] },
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
        className={`spisakWrapper ${listaKategorija.length === 0 && !isAdding ? "empty" : ""}`}
      >
        {!isAdresaSet ? (
          <EmptyMessage svg="lokacija">
            Morate uneti adresu da biste dodali sadržaj!
          </EmptyMessage>
        ) : listaKategorija.length === 0 && !isAdding ? (
          <EmptyMessage svg="plus">Sadrzaj je trenutno prazan!</EmptyMessage>
        ) : (
          listaKategorija.map(({ id, name }) => (
            <div
              key={id}
              className="sadrzajElem"
              onClick={() => {
                setSelectedSadrzajTab(name);
                setIsSadrzajOpened(true);
              }}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img src={determineSadrzajImage(name)} alt="ikona" />
                </div>
                <h2>{name}</h2>
              </div>
              <img
                src={DeleteSadrzajSvg}
                alt="deleteElem"
                className="deleteIcon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(name);
                }}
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
      {isAdresaSet && !isAdding && (
        <AddButton
          onClick={() => {
            setIsAdding(true);
            setInputValue("");
          }}
        />
      )}
    </div>
  );
};

export default SpisakSadrzaja;
