import React from "react";
import { useLang } from "../context/LanguageContext";
import "./LanguageToggle.css";

import SerbiaFlag from "../assets/flags/Serbia.svg";
import USFlag from "../assets/flags/us.svg";

// Toggle imitira dostavljeni HTML/CSS; beli "klizač" sadrži zastavu aktivnog jezika.
// Kad je čekirano -> EN (US), kad nije -> SR (Serbia).
const LanguageToggle: React.FC = () => {
  const { lang, toggleLang } = useLang();
  const isEnglish = lang === "en";

  return (
    <div className="switch">
      <input
        id="language-toggle"
        className="check-toggle check-toggle-round-flat"
        type="checkbox"
        checked={isEnglish}
        onChange={toggleLang}
        aria-label={
          isEnglish
            ? "Promeni jezik na srpski"
            : "Switch language to English"
        }
      />
      <label htmlFor="language-toggle" />
      {/* Skriven preload da nema flicker */}
      <img src={SerbiaFlag} alt="" style={{ display: "none" }} />
      <img src={USFlag} alt="" style={{ display: "none" }} />
    </div>
  );
};

export default LanguageToggle;