import { useState, useEffect, useRef } from "react";
import "./KartaPopup.css";
import { CloseIconSvg, KartaSvg } from "../../../../public";

type Props = {
  listaKarata: Karta[];
  karta: Karta;
  onClose: () => void;
  onSave: (updated: Karta) => void;
};

const KartaPopup = ({ listaKarata, karta, onClose, onSave }: Props) => {
  const [selectedId, setSelectedId] = useState(karta.id);
  const [editMode, setEditMode] = useState(false);
  const [nazivKarte, setNazivKarte] = useState(karta.nazivKarte);
  const [vremeOd, setVremeOd] = useState(karta.vremeVazenjaOd);
  const [vremeDo, setVremeDo] = useState(karta.vremeVazenjaDo);
  const [cena, setCena] = useState(karta.cena);
  const [opis, setOpis] = useState(karta.opis || "");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const selected = listaKarata.find((k) => k.id === selectedId);
    if (selected) {
      setNazivKarte(selected.nazivKarte);
      setVremeOd(selected.vremeVazenjaOd);
      setVremeDo(selected.vremeVazenjaDo);
      setCena(selected.cena);
      setOpis(selected.opis || "");
    }
    setEditMode(false);
  }, [selectedId]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSave = () => {
    onSave({
      id: selectedId,
      nazivKarte,
      vremeVazenjaOd: vremeOd,
      vremeVazenjaDo: vremeDo,
      cena,
      opis,
    });
    setEditMode(false);
  };

  return (
    <div className="karta-popup-wrapper">
      <div className="karta-popup-content" ref={ref}>
        <img
          className="karta-close-button"
          onClick={onClose}
          src={CloseIconSvg}
          alt="close"
        />
        <div className="karta-popup-body">
          <div className="karta-left-side">
            {listaKarata.map((k) => (
              <div
                key={k.id}
                className={`karta-button ${selectedId === k.id ? "selected" : ""}`}
                onClick={() => setSelectedId(k.id)}
              >
                <img src={KartaSvg} alt="karta" />
                <span>{k.nazivKarte}</span>
              </div>
            ))}
          </div>

          <div className="karta-right-side">
            {editMode ? (
              <>
                <label>
                  Naziv karte{" "}
                  <input
                    value={nazivKarte}
                    onChange={(e) => setNazivKarte(e.target.value)}
                  />
                </label>
                <div className="karta-time-inputs">
                  <label>
                    Vreme od{" "}
                    <input
                      value={vremeOd}
                      onChange={(e) => setVremeOd(e.target.value)}
                    />
                  </label>
                  <label>
                    Vreme do{" "}
                    <input
                      value={vremeDo}
                      onChange={(e) => setVremeDo(e.target.value)}
                    />
                  </label>
                </div>
                <div className="karta-opis-cena-wrapper">
                  <label className="karta-opis-wrapper">
                    Opis{" "}
                    <textarea
                      value={opis}
                      onChange={(e) => setOpis(e.target.value)}
                    />
                  </label>
                  <label className="karta-cena-wrapper">
                    Cena{" "}
                    <div className="karta-price-field">
                      <input
                        value={cena}
                        onChange={(e) => setCena(e.target.value)}
                      />
                      <span>$</span>
                    </div>
                  </label>
                </div>
                <button className="karta-save-button" onClick={handleSave}>
                  Sačuvaj
                </button>
              </>
            ) : (
              <>
                <label>
                  Naziv karte{" "}
                  <h1 className="karta-stand-title">{nazivKarte}</h1>
                </label>
                <div className="karta-time-inputs">
                  <label>
                    Vreme od <h1 className="karta-stand-title">{vremeOd}</h1>
                  </label>
                  <label>
                    Vreme do <h1 className="karta-stand-title">{vremeDo}</h1>
                  </label>
                </div>
                <div className="karta-opis-cena-wrapper">
                  <label className="karta-opis-wrapper">
                    Opis <h1 className="karta-stand-title">{opis || "-"}</h1>
                  </label>
                  <label className="karta-cena-wrapper">
                    Cena <h1 className="karta-stand-title">{cena}</h1>
                  </label>
                </div>
                <button
                  className="karta-edit-button"
                  onClick={() => setEditMode(true)}
                >
                  Izmeni
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KartaPopup;
