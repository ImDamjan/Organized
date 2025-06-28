import { useState } from "react";
import "./spisakSadrzaja.css";
import { DeleteSadrzajSvg } from "../../../public/index.ts";
import AddButton from "../components/AddButton.tsx";
import {
  TipNewSvg,
  TipPiceSvg,
  TipHranaSvg,
  TipSmestajSvg,
} from "../../../public/index.ts";

type spisakSadrzajaTypes = {
  listaSadrzaja: Sadrzaj[];
  setListaSadrzaja: React.Dispatch<React.SetStateAction<Sadrzaj[]>>;
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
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
  listaSadrzaja,
  setListaSadrzaja,
  setIsSadrzajOpened,
}: spisakSadrzajaTypes) => {
  const [inputValue, setInputValue] = useState("");

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      setListaSadrzaja((prev) =>
        prev.map((el) =>
          "isNew" in el ? { id: el.id, name: inputValue.trim() } : el,
        ),
      );
      setInputValue("");
    }
  };

  const handleDelete = (id: string) => {
    setListaSadrzaja((prev) => prev.filter((el) => el.id !== id));
  };

  return (
    <div className="spisakMainWrapper">
      <h1>Spisak sadržaja</h1>
      <div
        className={`spisakWrapper ${listaSadrzaja.length === 0 ? "empty" : ""}`}
      >
        {listaSadrzaja.length === 0 ? (
          <div className="emptyMessageWrapper">
            <div className="emptyIcon">➕</div>
            <p className="emptyMessage">
              Nemate sadržaja. <br />
              Dodajte novi sadržaj klikom na dugme{" "}
              <span className="plusSign">+</span>.
            </p>
          </div>
        ) : (
          listaSadrzaja.map((elem) => (
            <div
              className="sadrzajElem"
              onClick={() => {
                setIsSadrzajOpened((prev) => !prev);
              }}
              key={elem.id}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img
                    src={
                      "isNew" in elem
                        ? TipNewSvg
                        : determineSadrzajImage(elem.name)
                    }
                    alt="ikona"
                  />
                </div>
                {"isNew" in elem ? (
                  <input
                    type="text"
                    placeholder="Unesi naziv..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleEnter}
                    className="sadrzajInput"
                    autoFocus
                  />
                ) : (
                  <h2>{elem.name}</h2>
                )}
              </div>
              <img
                src={DeleteSadrzajSvg}
                alt="deleteElem"
                onClick={() => handleDelete(elem.id)}
                className="deleteIcon"
              />
            </div>
          ))
        )}
      </div>

      <AddButton
        onClick={() => {
          if (!listaSadrzaja.some((e) => "isNew" in e)) {
            setListaSadrzaja([
              ...listaSadrzaja,
              { id: crypto.randomUUID(), isNew: true },
            ]);
          }
        }}
      />
    </div>
  );
};

export default SpisakSadrzaja;
