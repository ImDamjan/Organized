import "./Footer.css";
import { useLang } from "../../context/LanguageContext"; // DODATO

const Footer = () => {
  const { t } = useLang(); // DODATO
  const year = new Date().getFullYear(); // (opciono izdvojeno)

  return (
    <footer className="footer">
      <p className="footer-text1">
        © {year} Organized App Team | {t("footerRights")}
      </p>
      <p className="footer-text2">
        {t("footerContact")} | organized@app.com
      </p>
    </footer>
  );
};

export default Footer;
