import "./SadrzajPopup.css";
import { CloseIconSvg } from "../../../assets/images";
import AddButton from "../../components/AddButton";
import { useFormContext } from "react-hook-form";
import { useState, useRef, useEffect } from "react";
import CustomMap from "./CustomMap";
import {
  TipHranaSvg,
  TipNewSvg,
  TipSmestajSvg,
  TipPiceSvg,
} from "../../../assets/images";
import { HexColorPicker } from "react-colorful";

type Props = {
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
  selectedAddressPosition: { lat: number; lng: number } | null;
  selectedSadrzajTab?: string | null;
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

const SadrzajPopup = ({
  setIsSadrzajOpened,
  selectedAddressPosition,
  selectedSadrzajTab,
  setSelectedSadrzajTab,
}: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const colorPickerRefs = useRef<HTMLDivElement[]>([]);
  const [lastAddedStandId, setLastAddedStandId] = useState<string | null>(null);
  const [openColorPicker, setOpenColorPicker] = useState<string | null>(null);
  const { watch, setValue, getValues, clearErrors } = useFormContext();
  const sadrzaj = watch("sadrzaj");

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        openColorPicker &&
        !colorPickerRefs.current.some((ref) => ref?.contains(e.target as Node))
      ) {
        setOpenColorPicker(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openColorPicker]);

  useEffect(() => {
    if (lastAddedStandId && containerRef.current) {
      const el = containerRef.current.querySelector(
        `[data-stand-id="${lastAddedStandId}"]`,
      );
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else
        containerRef.current.scrollTo({
          top: containerRef.current.scrollHeight,
          behavior: "smooth",
        });
      setLastAddedStandId(null);
    }
  }, [lastAddedStandId]);

  const updateField = (
    category: string,
    idx: number,
    key: string,
    val: any,
  ) => {
    const current = getValues("sadrzaj");
    const updated = current.map((entry: any) =>
      entry.name === category
        ? {
            ...entry,
            lista: entry.lista.map((s: any, i: number) =>
              i === idx ? { ...s, [key]: val } : s,
            ),
          }
        : entry,
    );
    setValue("sadrzaj", updated);
  };

  const deleteStand = (category: string, idx: number) => {
    const current = getValues("sadrzaj");
    const updated = current.map((entry: any) =>
      entry.name === category
        ? {
            ...entry,
            lista: entry.lista.filter((_: any, i: number) => i !== idx),
          }
        : entry,
    );
    setValue("sadrzaj", updated);
  };

  const updateStavkaInput = (
    category: string,
    idx: number,
    key: "newStavkaNaziv" | "newStavkaKolicina",
    val: string,
  ) => {
    const current = getValues("sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.name === category);
    if (catIndex === -1) return;

    updated[catIndex].lista[idx][key] = val;
    setValue("sadrzaj", updated);
  };

  const addStavka = (category: string, idx: number) => {
    const current = getValues("sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.name === category);
    if (catIndex === -1) return;

    const stand = updated[catIndex].lista[idx];
    if (!stand.newStavkaNaziv?.trim() || !stand.newStavkaKolicina?.trim())
      return;

    const newStavka = {
      naziv: stand.newStavkaNaziv.trim(),
      kolicina: stand.newStavkaKolicina.trim(),
    };

    updated[catIndex].lista[idx].stavke.push(newStavka);
    updated[catIndex].lista[idx].newStavkaNaziv = "";
    updated[catIndex].lista[idx].newStavkaKolicina = "";

    setValue("sadrzaj", updated);
  };

  const toggleEdit = (category: string, idx: number, toEdit: boolean) => {
    const current = getValues("sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.name === category);
    if (catIndex === -1) return;

    updated[catIndex].lista[idx].isNew = toEdit;
    setValue("sadrzaj", updated);
  };

  const addNewStand = () => {
    if (!selectedSadrzajTab) return;

    const current = getValues("sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.name === selectedSadrzajTab);
    if (catIndex === -1) return;

    const newId = crypto.randomUUID();
    const newStand = {
      id: newId,
      nazivStand: "",
      dobavljac: "",
      stavke: [],
      isNew: true,
      marker: selectedAddressPosition ?? { lat: 51.505, lng: -0.09 },
    };

    updated[catIndex].lista.push(newStand);
    setValue("sadrzaj", updated);
    setLastAddedStandId(newId);

    clearErrors(`sadrzaj.${catIndex}.lista`);
  };

  const selectedSadrzaj = sadrzaj.find(
    (elem: any) => elem.name === selectedSadrzajTab,
  );

  colorPickerRefs.current = [];

  return (
    <div
      className="popup-overlay"
      onClick={(e) =>
        (e.target as HTMLElement).classList.contains("popup-overlay") &&
        setIsSadrzajOpened(false)
      }
    >
      <div className="popup-content">
        <img
          className="close-button"
          src={CloseIconSvg}
          alt="closeIcon"
          onClick={() => setIsSadrzajOpened(false)}
        />
        <div className="tabs">
          {sadrzaj.map(({ name, color }: any, index: number) => {
            const isSelected = selectedSadrzajTab === name;

            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  position: "relative",
                }}
              >
                <button
                  className={`tab ${isSelected ? "active" : ""}`}
                  onClick={() => setSelectedSadrzajTab(name)}
                  style={{ borderBottom: `3px solid ${color}` }}
                >
                  <img
                    src={determineSadrzajImage(name)}
                    alt=""
                    className="tab-icon"
                  />
                  {name}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenColorPicker((prev) =>
                        prev === name ? null : name,
                      );
                    }}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 4,
                      background: color,
                      border: "1px solid #ccc",
                      cursor: "pointer",
                      marginLeft: 8,
                    }}
                  />
                </button>

                {openColorPicker === name && (
                  <div
                    ref={(el) => {
                      if (el && !colorPickerRefs.current.includes(el))
                        colorPickerRefs.current.push(el);
                    }}
                    className="color-picker-wrapper"
                  >
                    <HexColorPicker
                      color={color}
                      onChange={(newColor) => {
                        const updated = [...sadrzaj];
                        updated[index].color = newColor;
                        setValue("sadrzaj", updated);
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="scrollableSadrzaj" ref={containerRef}>
          {selectedSadrzaj &&
            selectedSadrzaj.lista.map((stand: any, i: number) => (
              <div key={i} className="popup-body" data-stand-id={i}>
                <div className="form-left">
                  <label>Naziv štanda</label>
                  {stand.isNew ? (
                    <input
                      type="text"
                      value={stand.nazivStand}
                      onChange={(e) =>
                        updateField(
                          selectedSadrzajTab!,
                          i,
                          "nazivStand",
                          e.target.value,
                        )
                      }
                    />
                  ) : (
                    <h1 className="stand-title">{stand.nazivStand}</h1>
                  )}

                  <label>Dobavljač</label>
                  {stand.isNew ? (
                    <input
                      type="text"
                      value={stand.dobavljac}
                      onChange={(e) =>
                        updateField(
                          selectedSadrzajTab!,
                          i,
                          "dobavljac",
                          e.target.value,
                        )
                      }
                    />
                  ) : (
                    <h1 className="stand-title">{stand.dobavljac}</h1>
                  )}

                  {stand.isNew && (
                    <div className="row">
                      <div>
                        <label>Stavka</label>
                        <input
                          type="text"
                          value={stand.newStavkaNaziv || ""}
                          onChange={(e) =>
                            updateStavkaInput(
                              selectedSadrzajTab!,
                              i,
                              "newStavkaNaziv",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                      <div>
                        <label>Količina</label>
                        <input
                          type="text"
                          value={stand.newStavkaKolicina || ""}
                          onChange={(e) =>
                            updateStavkaInput(
                              selectedSadrzajTab!,
                              i,
                              "newStavkaKolicina",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                      <div>
                        <label style={{ color: "white" }}>.</label>
                        <AddButton
                          height="37px"
                          onClick={() => addStavka(selectedSadrzajTab!, i)}
                        />
                      </div>
                    </div>
                  )}

                  <ul className="item-list">
                    {stand.stavke.map((s: any, idx: number) => (
                      <li key={idx}>
                        {s.naziv} - {s.kolicina}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="form-right">
                  <CustomMap
                    selectedSadrzajTab={selectedSadrzajTab}
                    selectedAddressPosition={selectedAddressPosition}
                    markers={sadrzaj.flatMap((entry: any) =>
                      entry.lista.map((s: any) => ({
                        id: s.id,
                        nazivStand: s.nazivStand,
                        position: s.marker,
                        tipStanda: entry.name,
                        color: entry.color,
                      })),
                    )}
                    editableIds={selectedSadrzaj.lista
                      .filter((s: any) => s.isNew)
                      .map((s: any) => s.id)}
                    onMarkerChange={(id, pos) => {
                      const current = getValues("sadrzaj");
                      const updated = current.map((entry: any) =>
                        entry.name === selectedSadrzajTab
                          ? {
                              ...entry,
                              lista: entry.lista.map((s: any) =>
                                s.id === id ? { ...s, marker: pos } : s,
                              ),
                            }
                          : entry,
                      );
                      setValue("sadrzaj", updated);
                    }}
                  />
                  <div className="buttons">
                    {stand.isNew ? (
                      <button
                        className="save-button"
                        onClick={() => {
                          const current = getValues("sadrzaj");
                          const cleaned = current.map((entry: any) => ({
                            ...entry,
                            lista: entry.lista.map((s: any) => {
                              const {
                                newStavkaKolicina,
                                newStavkaNaziv,
                                ...rest
                              } = s;
                              return rest;
                            }),
                          }));
                          setValue("sadrzaj", cleaned);
                          toggleEdit(selectedSadrzajTab!, i, false);
                        }}
                        disabled={!stand.nazivStand.trim()}
                        title={
                          !stand.nazivStand.trim()
                            ? "Unesite naziv štanda pre čuvanja"
                            : undefined
                        }
                      >
                        Sačuvaj
                      </button>
                    ) : (
                      <button
                        className="edit-button"
                        onClick={() => toggleEdit(selectedSadrzajTab!, i, true)}
                      >
                        ✏️ Izmeni
                      </button>
                    )}
                    <button
                      className="delete-button"
                      onClick={() => deleteStand(selectedSadrzajTab!, i)}
                    >
                      🗑️ Obriši
                    </button>
                  </div>
                </div>
              </div>
            ))}
          <AddButton height="50px" onClick={addNewStand} />
        </div>
      </div>
    </div>
  );
};

export default SadrzajPopup;
