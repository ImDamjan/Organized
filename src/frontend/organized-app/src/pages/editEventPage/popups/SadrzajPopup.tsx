import "./SadrzajPopup.css";
import { CloseIconSvg } from "../../../assets/images";
import AddButton from "../../components/AddButton";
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
  sadrzaj: Record<string, any>;
  setSadrzaj: React.Dispatch<React.SetStateAction<Record<string, any>>>;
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
  sadrzaj,
  setSadrzaj,
  selectedAddressPosition,
  selectedSadrzajTab,
  setSelectedSadrzajTab,
}: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const colorPickerRefs = useRef<HTMLDivElement[]>([]);
  const [lastAddedStandId, setLastAddedStandId] = useState<string | null>(null);
  const [openColorPicker, setOpenColorPicker] = useState<string | null>(null);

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
    setSadrzaj((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        lista: prev[category].lista.map((stand: any, i: number) =>
          i === idx ? { ...stand, [key]: val } : stand,
        ),
      },
    }));
  };

  const deleteStand = (category: string, idx: number) => {
    setSadrzaj((prev) => {
      const updated = [...prev[category].lista];
      updated.splice(idx, 1);
      return { ...prev, [category]: { ...prev[category], lista: updated } };
    });
  };

  const updateStavkaInput = (
    category: string,
    idx: number,
    key: "newStavkaNaziv" | "newStavkaKolicina",
    val: string,
  ) => updateField(category, idx, key, val);

  const addStavka = (category: string, idx: number) => {
    setSadrzaj((prev) => {
      const stand = prev[category].lista[idx];
      if (!stand.newStavkaNaziv?.trim() || !stand.newStavkaKolicina?.trim())
        return prev;
      const stavke = [
        ...stand.stavke,
        {
          naziv: stand.newStavkaNaziv.trim(),
          kolicina: stand.newStavkaKolicina.trim(),
        },
      ];
      const updatedStand = {
        ...stand,
        stavke,
        newStavkaNaziv: "",
        newStavkaKolicina: "",
      };
      return {
        ...prev,
        [category]: {
          ...prev[category],
          lista: prev[category].lista.map((s: any, i: number) =>
            i === idx ? updatedStand : s,
          ),
        },
      };
    });
  };

  const toggleEdit = (category: string, idx: number, toEdit: boolean) =>
    updateField(category, idx, "isNew", toEdit);

  const addNewStand = () => {
    if (!selectedSadrzajTab) return;
    const newId = crypto.randomUUID();
    const newStand = {
      id: newId,
      nazivStand: "",
      dobavljac: "",
      stavke: [],
      isNew: true,
      marker: selectedAddressPosition ?? { lat: 51.505, lng: -0.09 },
    };
    setSadrzaj((prev) => {
      const existing = prev[selectedSadrzajTab];
      return {
        ...prev,
        [selectedSadrzajTab]: {
          color: existing?.color ?? "#00aaff",
          lista: [...(existing?.lista ?? []), newStand],
        },
      };
    });
    setLastAddedStandId(newId);
  };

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
          {Object.keys(sadrzaj).map((category) => (
            <div
              key={category}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                position: "relative",
              }}
            >
              <button
                className={`tab ${category === selectedSadrzajTab ? "active" : ""}`}
                onClick={() => setSelectedSadrzajTab(category)}
                style={{ borderBottom: `3px solid ${sadrzaj[category].color}` }}
              >
                <img
                  src={determineSadrzajImage(
                    category.charAt(0).toUpperCase() + category.slice(1),
                  )}
                  alt=""
                  className="tab-icon"
                />
                {category.charAt(0).toUpperCase() + category.slice(1)}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenColorPicker((prev) =>
                      prev === category ? null : category,
                    );
                  }}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 4,
                    background: sadrzaj[category].color,
                    border: "1px solid #ccc",
                    cursor: "pointer",
                    marginLeft: 8,
                  }}
                />
              </button>

              {openColorPicker === category && (
                <div
                  ref={(el) => {
                    if (el && !colorPickerRefs.current.includes(el))
                      colorPickerRefs.current.push(el);
                  }}
                  className="color-picker-wrapper"
                >
                  <HexColorPicker
                    color={sadrzaj[category].color}
                    onChange={(newColor) =>
                      setSadrzaj((prev) => ({
                        ...prev,
                        [category]: { ...prev[category], color: newColor },
                      }))
                    }
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="scrollableSadrzaj" ref={containerRef}>
          {selectedSadrzajTab &&
            sadrzaj[selectedSadrzajTab].lista.map((stand: any, i: number) => (
              <div
                key={stand.id}
                className="popup-body"
                data-stand-id={stand.id}
              >
                <div className="form-left">
                  <label>Naziv štanda</label>
                  {stand.isNew ? (
                    <input
                      type="text"
                      value={stand.nazivStand}
                      onChange={(e) =>
                        updateField(
                          selectedSadrzajTab,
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
                          selectedSadrzajTab,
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
                              selectedSadrzajTab,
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
                              selectedSadrzajTab,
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
                          onClick={() => addStavka(selectedSadrzajTab, i)}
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
                    markers={Object.entries(sadrzaj).flatMap(
                      ([tipStanda, entry]) =>
                        entry.lista.map((s: any) => ({
                          id: s.id,
                          nazivStand: s.nazivStand,
                          position: s.marker,
                          tipStanda,
                          color: entry.color,
                        })),
                    )}
                    editableIds={sadrzaj[selectedSadrzajTab].lista
                      .filter((s: any) => s.isNew)
                      .map((s: any) => s.id)}
                    onMarkerChange={(id, pos) => {
                      setSadrzaj((prev) => {
                        let changed = false;
                        const newData = Object.fromEntries(
                          Object.entries(prev).map(([cat, entry]) => [
                            cat,
                            {
                              ...entry,
                              lista: entry.lista.map((stand: any) =>
                                stand.id === id
                                  ? ((changed = true),
                                    { ...stand, marker: pos })
                                  : stand,
                              ),
                            },
                          ]),
                        );
                        return changed ? newData : prev;
                      });
                    }}
                  />
                  <div className="buttons">
                    {stand.isNew ? (
                      <button
                        className="save-button"
                        onClick={() => toggleEdit(selectedSadrzajTab, i, false)}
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
                        onClick={() => toggleEdit(selectedSadrzajTab, i, true)}
                      >
                        ✏️ Izmeni
                      </button>
                    )}
                    <button
                      className="delete-button"
                      onClick={() => deleteStand(selectedSadrzajTab, i)}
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
