import { useState, useRef } from "react";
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
  PenIcon,
} from "../../assets/images";

const determineSadrzajImage = (tip: string) =>
  tip === "Smeštaj"
    ? TipSmestajSvg
    : tip === "Hrana"
      ? TipHranaSvg
      : tip === "Piće"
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
    formState: { errors },
    register,
    trigger,
    getValues,
  } = useFormContext<FinalPayload>();

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "form.sadrzaj",
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);

  const hasError = (index: number) => {
    return Boolean(errors.form?.sadrzaj?.[index]?.stand?.message);
  };

  const [isAdding, setIsAdding] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleKeyDownAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const inputValue = inputRef.current?.value || "";
    if (e.key === "Enter") {
      if (inputValue.trim()) {
        setIsDuplicate(false);
        const isDuplicate = fields.some(
          (field) => field.tip === inputValue.trim(),
        );
        if (isDuplicate) {
          setIsDuplicate(true);
          return;
        }
        append({
          tip: inputValue.trim(),
          color: "#00aaff",
          stand: [],
        });
        trigger("form.sadrzaj");
        setIsAdding(false);
      }
    } else if (e.key === "Escape") {
      setIsAdding(false);
    }
  };

  return (
    <div className="spisakMainWrapper">
      <div className="topWrapperSadrzaj">
        <h1>Dodatni sadržaj</h1>
        <div className="error-message">
          {isDuplicate ? (
            "Naziv sadržaja mora da se razlikuje!"
          ) : errors.form?.sadrzaj?.[0]?.stand ? (
            "Sadržaj mora imati barem jedan štand!"
          ) : (
            <>&nbsp;</>
          )}
        </div>
      </div>
      <div
        className={`spisakWrapper ${
          fields.length === 0 && !isAdding ? "empty" : ""
        }`}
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
              onClick={(e) => {
                if (!(e.target instanceof HTMLInputElement)) {
                  setSelectedSadrzajTab(field.tip);
                  setIsSadrzajOpened(true);
                }
              }}
            >
              <div className="smallerWrapper">
                <div className="svgElem">
                  <img src={determineSadrzajImage(field.tip)} alt="ikona" />
                </div>
                <Controller
                  control={control}
                  name={`form.sadrzaj.${index}.tip`}
                  render={({ field: controllerField }) =>
                    editingIndex === index ? (
                      <input
                        {...register(`form.sadrzaj.${index}.tip`)}
                        className="sadrzajInput"
                        autoFocus
                        onBlur={() => setEditingIndex(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            e.preventDefault();
                            const updatedField = {
                              ...field,
                              tip: getValues(`form.sadrzaj.${index}.tip`),
                            };
                            replace(
                              fields.map((f, idx) =>
                                idx === index ? updatedField : f,
                              ),
                            );

                            setEditingIndex(null);
                          }
                        }}
                      />
                    ) : (
                      <h2 className="sadrzajText">
                        {controllerField.value || "Bez naziva"}
                      </h2>
                    )
                  }
                />
              </div>
              <div className="optionsWrapper">
                <img
                  src={PenIcon}
                  alt="editElem"
                  className="editIcon"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingIndex(index);
                  }}
                />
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
                ref={inputRef}
                type="text"
                placeholder="Unesi naziv..."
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
                setIsDuplicate(false);
              }}
            />
          </div>
        )}
      </div>
      {isAdresaSet && !isAdding && (
        <AddButton
          onClick={() => {
            setIsAdding(true);
          }}
        />
      )}
    </div>
  );
};

export default SpisakSadrzaja;
