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
import { useLang } from "../../../context/LanguageContext";
import { v4 as uuidv4 } from "uuid";

type Props = {
  setIsSadrzajOpened: React.Dispatch<React.SetStateAction<boolean>>;
  selectedSadrzajTab?: string | null;
  setSelectedSadrzajTab: React.Dispatch<React.SetStateAction<string | null>>;
};

const determineSadrzajImage = (tip: string) =>
  tip === "Smeštaj"
    ? TipSmestajSvg
    : tip === "Hrana"
      ? TipHranaSvg
      : tip === "Piće"
        ? TipPiceSvg
        : TipNewSvg;

const SadrzajPopup = ({
  setIsSadrzajOpened,
  selectedSadrzajTab,
  setSelectedSadrzajTab,
}: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const colorPickerRefs = useRef<HTMLDivElement[]>([]);
  const [lastAddedStandId, setLastAddedStandId] = useState<string | null>(null);
  const [openColorPicker, setOpenColorPicker] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [newStavkaNaziv, setNewStavkaNaziv] = useState<string>("");
  const [newStavkaKolicina, setNewStavkaKolicina] = useState<string>("");
  const {
    watch,
    setValue,
    getValues,
    trigger,
    formState: { errors },
  } = useFormContext<FinalPayload>();
  const sadrzaj = watch("form.sadrzaj");
  const adresa = watch("form.adresa");
  const { t } = useLang();
  const tr = (m?: any) => (m ? t(m.toString()) : "");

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
    updateStand(category, idx, { [key]: val });
  };

  const updateStand = (
    category: string,
    idx: number,
    changes: Partial<any>,
  ) => {
    const current = getValues("form.sadrzaj");
    const updated = current.map((entry: any) =>
      entry.tip === category
        ? {
            ...entry,
            stand: entry.stand.map((s: any, i: number) =>
              i === idx ? { ...s, ...changes } : s,
            ),
          }
        : entry,
    );
    setValue("form.sadrzaj", updated);
  };

  const deleteStand = (category: string, idx: number) => {
    const current = getValues("form.sadrzaj");
    const updated = current.map((entry: any) =>
      entry.tip === category
        ? {
            ...entry,
            stand: entry.stand.filter((_: any, i: number) => i !== idx),
          }
        : entry,
    );
    setValue("form.sadrzaj", updated);
    trigger("form.sadrzaj");
  };

  const updateStavkaInput = (
    category: string,
    idx: number,
    key: "newStavkaNaziv" | "newStavkaKolicina",
    val: string,
  ) => {
    const current = getValues("form.sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.tip === category);
    if (catIndex === -1) return;

    updated[catIndex].stand[idx][key] = val;
    setValue("form.sadrzaj", updated);
  };

  const addStavka = (category: string, idx: number) => {
    const current = getValues("form.sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.tip === category);
    if (catIndex === -1) return;

    const stand = updated[catIndex].stand[idx];
    if (!stand.newStavkaNaziv?.trim() || !stand.newStavkaKolicina?.trim())
      return;

    const newStavka = {
      imeStavke: stand.newStavkaNaziv.trim(),
      kolicinaStavke: stand.newStavkaKolicina.trim(),
    };

    updated[catIndex].stand[idx].stavke.push(newStavka);
    updated[catIndex].stand[idx].newStavkaNaziv = "";
    updated[catIndex].stand[idx].newStavkaKolicina = "";

    setValue("form.sadrzaj", updated);
  };

  const toggleEdit = (category: string, idx: number, toEdit: boolean) => {
    const current = getValues("form.sadrzaj");
    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.tip === category);
    if (catIndex === -1) return;

    console.log(toEdit);
    if (toEdit) {
      const unsavedStandIndex = updated
        .flatMap((entry: any, catIdx: number) =>
          entry.stand.map((s: any, standIdx: number) =>
            s.isNew ? { catIdx, standIdx } : null,
          ),
        )
        .find((entry) => entry !== null);
      console.log(unsavedStandIndex);

      if (unsavedStandIndex) {
        trigger("form.sadrzaj");
        const unsavedElement = containerRef.current?.querySelector(
          `[data-stand-id="${unsavedStandIndex.standIdx}"]`,
        );
        if (unsavedElement) {
          unsavedElement.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }
    }

    updated[catIndex].stand[idx].isNew = toEdit;
    setValue("form.sadrzaj", updated);
  };

  const addNewStand = () => {
    if (!selectedSadrzajTab) return;

    const current = getValues("form.sadrzaj");
    const unsavedStandIndex = current
      .flatMap((entry: any, catIdx: number) =>
        entry.stand.map((s: any, standIdx: number) =>
          s.isNew ? { catIdx, standIdx } : null,
        ),
      )
      .find((entry) => entry !== null);

    if (unsavedStandIndex) {
      trigger("form.sadrzaj");
      const unsavedElement = containerRef.current?.querySelector(
        `[data-stand-id="${unsavedStandIndex.standIdx}"]`,
      );
      if (unsavedElement) {
        unsavedElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    const updated = [...current];
    const catIndex = updated.findIndex((c) => c.tip === selectedSadrzajTab);
    if (catIndex === -1) return;

    const newId = uuidv4();
    const newStand = {
      id: newId,
      nazivStanda: "",
      dobavljac: "",
      stavke: [],
      isNew: true,
      lokacija: adresa[0].koordinateAdrese ?? { lat: 51.505, lng: -0.09 },
    };

    updated[catIndex].stand.push(newStand);
    setValue("form.sadrzaj", updated);
    setLastAddedStandId(newId);
  };

  const selectedSadrzaj = sadrzaj.find(
    (elem: any) => elem.tip === selectedSadrzajTab,
  );

  colorPickerRefs.current = [];

  const catIndex = getValues("form.sadrzaj").findIndex(
    (c) => c.tip === selectedSadrzajTab,
  );

  return (
    <div
      className="popup-overlay"
      onMouseDown={(e) => {
        if (
          e.target instanceof HTMLElement &&
          e.target.classList.contains("popup-overlay")
        ) {
          const unsavedStand = sadrzaj
            .flatMap((entry: any) => entry.stand)
            .find((stand: any) => stand.isNew || stand.edited);

          if (unsavedStand) {
            trigger("form.sadrzaj");
            return;
          }

          document.addEventListener("mouseup", (ev) => {
            if (
              ev.target instanceof HTMLElement &&
              ev.target.classList.contains("popup-overlay")
            ) {
              setIsSadrzajOpened(false);
            }
          });
        }
      }}
    >
      <div className="popup-content">
        <img
          className="close-button"
          src={CloseIconSvg}
          alt="closeIcon"
          onClick={() => {
            const unsavedStand = sadrzaj
              .flatMap((entry: any) => entry.stand)
              .find((stand: any) => stand.isNew || stand.edited);

            if (unsavedStand) {
              trigger("form.sadrzaj");
              return;
            }

            setIsSadrzajOpened(false);
          }}
        />
        <div className="tabs">
          {sadrzaj.map(({ tip, color }: any, index: number) => {
            const isSelected = selectedSadrzajTab === tip;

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
                  onClick={() => {
                    const unsavedStand = sadrzaj
                      .flatMap((entry: any) => entry.stand)
                      .find((stand: any) => stand.isNew || stand.edited);

                    if (unsavedStand) {
                      trigger("form.sadrzaj");
                      return;
                    }

                    setSelectedSadrzajTab(tip);
                  }}
                  style={{ borderBottom: `3px solid ${color}` }}
                >
                  <img
                    src={determineSadrzajImage(tip)}
                    alt=""
                    className="tab-icon"
                  />
                  {tip}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenColorPicker((prev) => (prev === tip ? null : tip));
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

                {openColorPicker === tip && (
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
                        setValue("form.sadrzaj", updated);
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
            selectedSadrzaj.stand.map((stand: any, i: number) => (
              <div
                key={i}
                className={`popup-body ${
                  errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]?.isNew?.message
                    ? "popup-body-error"
                    : ""
                }`}
                data-stand-id={i}
              >
                <div className="form-left">
                  <label>{t("standNameLabel")}</label>
                  {stand.isNew ? (
                    <>
                      <input
                        type="text"
                        value={stand.nazivStanda}
                        onChange={(e) => {
                          updateField(
                            selectedSadrzajTab!,
                            i,
                            "nazivStanda",
                            e.target.value,
                          );
                          const currentErrors = errors;
                          delete currentErrors?.form?.sadrzaj?.[catIndex]
                            ?.stand?.[i]?.nazivStanda;
                          trigger(
                            `form.sadrzaj.${catIndex}.stand.${i}.nazivStanda`,
                            currentErrors,
                          );
                        }}
                      />
                      <div className="error-message">
                        {tr(
                          errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]
                            ?.nazivStanda?.message,
                        ) || <>&nbsp;</>}
                      </div>
                    </>
                  ) : (
                    <h1 className="stand-title">{stand.nazivStanda}</h1>
                  )}
                  {stand.isNew ? (
                    <>
                      <label>{t("supplierLabel")}</label>
                      <input
                        type="text"
                        value={stand.dobavljac}
                        onChange={(e) => {
                          updateField(
                            selectedSadrzajTab!,
                            i,
                            "dobavljac",
                            e.target.value,
                          );
                          trigger(
                            `form.sadrzaj.${catIndex}.stand.${i}.dobavljac`,
                          );
                        }}
                      />
                      <div className="error-message">
                        {tr(
                          errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]
                            ?.dobavljac?.message,
                        ) || <>&nbsp;</>}
                      </div>
                    </>
                  ) : (
                    stand.dobavljac.trim() && (
                      <>
                        <label>Dobavljač</label>
                        <h1 className="stand-title">{stand.dobavljac}</h1>
                      </>
                    )
                  )}
                  <div className="stavke">
                    {stand.isNew ? (
                      <div className="row">
                        <div>
                          <label>{t("itemLabel")}</label>
                          <input
                            type="text"
                            value={
                              editMode
                                ? newStavkaNaziv
                                : stand.newStavkaNaziv || ""
                            }
                            onChange={(e) =>
                              editMode
                                ? setNewStavkaNaziv(e.target.value)
                                : updateStavkaInput(
                                    selectedSadrzajTab!,
                                    i,
                                    "newStavkaNaziv",
                                    e.target.value,
                                  )
                            }
                          />
                        </div>
                        <div>
                          <label>{t("quantityLabel")}</label>
                          <input
                            type="text"
                            value={
                              editMode
                                ? newStavkaKolicina
                                : stand.newStavkaKolicina || ""
                            }
                            onChange={(e) =>
                              editMode
                                ? setNewStavkaKolicina(e.target.value)
                                : updateStavkaInput(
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
                            isEdit={editMode}
                            onClick={() => {
                              if (editMode) {
                                const updatedStavke = [...stand.stavke];
                                updatedStavke[editIndex!] = {
                                  imeStavke: newStavkaNaziv,
                                  kolicinaStavke: newStavkaKolicina,
                                };
                                updateField(
                                  selectedSadrzajTab!,
                                  i,
                                  "stavke",
                                  updatedStavke,
                                );
                                setEditMode(false);
                                setEditIndex(null);
                                setNewStavkaNaziv("");
                                setNewStavkaKolicina("");
                              } else {
                                addStavka(selectedSadrzajTab!, i);
                              }
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      stand.stavke.length != 0 && (
                        <label>{t("itemsLabel")}</label>
                      )
                    )}
                    <ul className="item-list">
                      {stand.stavke.map((s: any, idx: number) => (
                        <li key={idx}>
                          <>
                            <div>
                              {s.imeStavke} - {s.kolicinaStavke}
                            </div>
                            <div>
                              <button
                                onClick={() => {
                                  setEditMode(true);
                                  setEditIndex(idx);
                                  setNewStavkaNaziv(s.imeStavke);
                                  setNewStavkaKolicina(s.kolicinaStavke);
                                }}
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => {
                                  const updatedStavke = [...stand.stavke];
                                  updatedStavke.splice(idx, 1);
                                  updateField(
                                    selectedSadrzajTab!,
                                    i,
                                    "stavke",
                                    updatedStavke,
                                  );
                                }}
                              >
                                🗑️
                              </button>
                            </div>
                          </>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="error-message">
                    {tr(
                      errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]?.isNew
                        ?.message,
                    ) || <>&nbsp;</>}
                  </div>
                </div>

                <div className="form-right">
                  <CustomMap
                    selectedSadrzajTab={selectedSadrzajTab}
                    markers={sadrzaj.flatMap((entry: any) =>
                      entry.stand.map((s: any) => ({
                        id: s.id,
                        nazivStanda: s.nazivStanda,
                        position: s.lokacija,
                        tipStanda: entry.tip,
                        color: entry.color,
                      })),
                    )}
                    editableIds={selectedSadrzaj.stand
                      .filter((s: any) => s.isNew)
                      .map((s: any) => s.id)}
                    onMarkerChange={(id, pos) => {
                      const current = getValues("form.sadrzaj");
                      const updated = current.map((entry: any) =>
                        entry.tip === selectedSadrzajTab
                          ? {
                              ...entry,
                              stand: entry.stand.map((s: any) =>
                                s.id === id ? { ...s, lokacija: pos } : s,
                              ),
                            }
                          : entry,
                      );
                      setValue("form.sadrzaj", updated);
                    }}
                  />
                  <div className="buttons">
                    {stand.isNew ? (
                      <button
                        className="save-button"
                        onClick={() => {
                          const errorsExist =
                            errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]
                              ?.nazivStanda?.message ||
                            errors?.form?.organizator?.message;
                          if (errorsExist) {
                            // POKUŠAJ da ne mutiraš RHF errors ručno, ali ako već ostaje – zameni poruku ključem
                            const current = getValues("form.sadrzaj");
                            if (!stand.nazivStanda.trim()) {
                              // trigger da bi schema dala valStandNameMin ako fali
                              trigger(
                                `form.sadrzaj.${catIndex}.stand.${i}.nazivStanda`,
                              );
                              return;
                            }
                            return;
                          }
                          const current = getValues("form.sadrzaj");
                          const cleaned = current.map((entry: any) => ({
                            ...entry,
                            stand: entry.stand.map((s: any) => {
                              const {
                                newStavkaKolicina,
                                newStavkaNaziv,
                                ...rest
                              } = s;
                              return rest;
                            }),
                          }));
                          setValue("form.sadrzaj", cleaned);
                          toggleEdit(selectedSadrzajTab!, i, false);
                          trigger("form.sadrzaj");
                        }}
                        disabled={
                          !stand.nazivStanda.trim() ||
                          !!errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]
                            ?.nazivStanda?.message ||
                          !!errors?.form?.organizator?.message
                        }
                        title={
                          !stand.nazivStanda.trim()
                            ? t("standNameBeforeSave")
                            : tr(
                                errors?.form?.sadrzaj?.[catIndex]?.stand?.[i]
                                  ?.nazivStanda?.message ||
                                  errors?.form?.organizator?.message,
                              )
                        }
                      >
                        {t("ticketSave")}
                      </button>
                    ) : (
                      <button
                        className="edit-button"
                        onClick={() => toggleEdit(selectedSadrzajTab!, i, true)}
                      >
                        ✏️ {t("editAction")}
                      </button>
                    )}
                    <button
                      className="delete-button"
                      onClick={() => deleteStand(selectedSadrzajTab!, i)}
                    >
                      🗑️ {t("deleteAction")}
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
