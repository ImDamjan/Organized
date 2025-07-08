import "./SadrzajPopup.css";
import { CloseIconSvg } from "../../../../public";
import AddButton from "../../components/AddButton";
import { useState, useRef, useEffect } from "react";
import CustomMap from "./CustomMap";
import {
  TipHranaSvg,
  TipNewSvg,
  TipSmestajSvg,
  TipPiceSvg,
} from "../../../../public";

type Sadrzaj = Record<string, Sadrzaj[]>;

type Props = {
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
  sadrzaj: Sadrzaj;
  setSadrzaj: React.Dispatch<React.SetStateAction<Sadrzaj>>;
  selectedAddressPosition: { lat: number; lng: number };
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
  const [lastAddedStandId, setLastAddedStandId] = useState<string | null>(null);

  const updateField = (
    category: string,
    idx: number,
    key: keyof Sadrzaj,
    val: any,
  ) => {
    setSadrzaj((prev) => ({
      ...prev,
      [category]: prev[category].map((stand, i) =>
        i === idx ? { ...stand, [key]: val } : stand,
      ),
    }));
  };

  const deleteStand = (category: string, idx: number) => {
    setSadrzaj((prev) => {
      const updatedStands = [...prev[category]];
      updatedStands.splice(idx, 1);
      return {
        ...prev,
        [category]: updatedStands,
      };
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
      const stand = prev[category][idx];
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
        [category]: prev[category].map((s, i) =>
          i === idx ? updatedStand : s,
        ),
      };
    });
  };

  const toggleEdit = (category: string, idx: number, toEdit: boolean) =>
    updateField(category, idx, "isNew", toEdit);

  const addNewStand = () => {
    if (!selectedSadrzajTab) return;
    const newId = crypto.randomUUID();
    const newStand: Stand = {
      id: newId,
      nazivStand: "",
      dobavljac: "",
      stavke: [],
      isNew: true,
      marker: selectedAddressPosition ?? { lat: 51.505, lng: -0.09 },
    };
    setSadrzaj((prev) => ({
      ...prev,
      [selectedSadrzajTab]: [...prev[selectedSadrzajTab], newStand],
    }));
    setLastAddedStandId(newId);
  };

  useEffect(() => {
    if (lastAddedStandId && containerRef.current) {
      const el = containerRef.current.querySelector(
        `[data-stand-id="${lastAddedStandId}"]`,
      );
      if (el) {
        (el as HTMLElement).scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        containerRef.current.scrollTo({
          top: containerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
      setLastAddedStandId(null);
    }
  }, [lastAddedStandId]);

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
            <button
              key={category}
              className={`tab ${category === selectedSadrzajTab ? "active" : ""}`}
              onClick={() => setSelectedSadrzajTab(category)}
            >
              <img
                src={determineSadrzajImage(
                  category.charAt(0).toUpperCase() + category.slice(1),
                )}
                alt=""
                className="tab-icon"
              />
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        <div className="scrollableSadrzaj" ref={containerRef}>
          {selectedSadrzajTab &&
            sadrzaj[selectedSadrzajTab].map((stand, i) => (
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
                    {stand.stavke.map((s, idx) => (
                      <li key={idx}>
                        {s.naziv} - {s.kolicina}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="form-right">
                  <CustomMap
                    selectedAddressPosition={selectedAddressPosition}
                    markers={Object.entries(sadrzaj).flatMap(([, stands]) =>
                      stands.map((s) => ({
                        id: s.id,
                        nazivStand: s.nazivStand,
                        position: s.marker,
                      })),
                    )}
                    editableIds={sadrzaj[selectedSadrzajTab]
                      .filter((s) => s.isNew)
                      .map((s) => s.id)}
                    onMarkerChange={(id, pos) => {
                      setSadrzaj((prev) => {
                        let changed = false;
                        const newData: Sadrzaj = Object.fromEntries(
                          Object.entries(prev).map(([cat, stands]) => [
                            cat,
                            stands.map((stand) =>
                              stand.id === id
                                ? ((changed = true), { ...stand, marker: pos })
                                : stand,
                            ),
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
