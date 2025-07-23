import { useState } from "react";
import { useFieldArray, useFormContext, Controller } from "react-hook-form";
import "./spisakSadrzaja.css";
import AddButton from "../components/AddButton";
import EmptyMessage from "./EmptyMessage";
import {
  TipNewSvg,
  TipPiceSvg,
  TipHranaSvg,
  TipSmestajSvg,
  DeleteSadrzajSvg,
} from "../../assets/images";

const determineSadrzajImage = (name: string) =>
  name === "Smeštaj"
    ? TipSmestajSvg
    : name === "Hrana"
      ? TipHranaSvg
      : name === "Piće"
        ? TipPiceSvg
        : TipNewSvg;

type Props = {
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedSadrzajTab: React.Dispatch<React.SetStateAction<string | null>>;
  isAdresaSet: boolean;
};

const SpisakSadrzaja = ({
  setIsSadrzajOpened,
  setSelectedSadrzajTab,
  isAdresaSet,
}: Props) => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "sadrzaj",
  });

  const sadrzaj = watch("sadrzaj");

  // Funkcija proverava da li postoji greška na sadrzaj[index].lista
  const hasError = (index: number) => {
    return Boolean(errors.sadrzaj?.[index]?.lista?.message);
  };

  const [isAdding, setIsAdding] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleAdd = () => {
    if (inputValue.trim()) {
      append({ name: inputValue.trim(), color: "#00aaff", lista: [] });
      setInputValue("");
      setIsAdding(false);
    }
  };

  const handleKeyDownAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleAdd();
    } else if (e.key === "Escape") {
      setIsAdding(false);
      setInputValue("");
    }
  };

  return (
    <div className="spisakMainWrapper">
      <h1>Dodatni sadržaj</h1>
      <div
        className={`spisakWrapper ${fields.length === 0 && !isAdding ? "empty" : ""}`}
      >
        {!isAdresaSet ? (
          <EmptyMessage svg="lokacija">
            Morate uneti adresu da biste dodali sadržaj!
          </EmptyMessage>
        ) : fields.length === 0 && !isAdding ? (
          <EmptyMessage svg="plus">Sadržaj je trenutno prazan!</EmptyMessage>
        ) : (
          fields.map((field, index) => (
            <div
              key={field.id}
              className={`sadrzajElem ${hasError(index) ? "error-border" : ""}`}
              onClick={() => {
                setSelectedSadrzajTab(field.name);
                setIsSadrzajOpened(true);
              }}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img src={determineSadrzajImage(field.name)} alt="ikona" />
                </div>
                <Controller
                  control={control}
                  name={`sadrzaj.${index}.name`}
                  render={({ field: controllerField }) =>
                    editingIndex === index ? (
                      <input
                        {...controllerField}
                        className="sadrzajInput"
                        autoFocus
                        onBlur={() => setEditingIndex(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            e.preventDefault();
                            setEditingIndex(null);
                          }
                        }}
                      />
                    ) : (
                      <h2
                        className="sadrzajText"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingIndex(index);
                        }}
                      >
                        {controllerField.value || "Bez naziva"}
                      </h2>
                    )
                  }
                />
              </div>
              <img
                src={DeleteSadrzajSvg}
                alt="deleteElem"
                className="deleteIcon"
                onClick={(e) => {
                  e.stopPropagation();
                  remove(index);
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
                onKeyDown={handleKeyDownAdd}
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
