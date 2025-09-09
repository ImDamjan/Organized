import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./Register.css";
import logo from '../assets/images/OrganizedLogo.png';
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { isValidPhoneNumber } from "react-phone-number-input";
import { registerUser } from "../services/api";
import { useLang } from "../context/LanguageContext";
import { useUserContext } from "../UserContext";

// Lozinka: najmanje 8 karaktera i bar jedna cifra
const PASS_REGEX = /^(?=.*\d).{8,}$/;

// Dozvoljena su samo slova (sve azbuke), razmak i apostrof
const NAME_REGEX = /^[\p{L}' ]+$/u;

const sanitizeName = (v: string) =>
  v
    .replace(/[^\p{L}' ]/gu, "")  // ukloni sve osim slova, razmaka i apostrofa
    .replace(/\s{2,}/g, " ");     // svedi višestruke razmake na jedan

const Register: React.FC = () => {
  const { t } = useLang();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    ime: "",
    prezime: "",
    telefon: "",
    adresa: "",
    grad: "",
    drzava: "",
    email: "",
    lozinka: "",
    potvrdiLozinku: "",
  });

  const [errors, setErrors] = useState({
    ime: "",
    prezime: "",
    email: "",
    lozinka: "",
    potvrdiLozinku: "",
    telefon: "",
  });
  const { setIsLoggedIn } = useUserContext();
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const next =
      name === "ime" || name === "prezime" ? sanitizeName(value) : value;

    setFormData((prev) => ({ ...prev, [name]: next }));
  };

  const validate = () => {
    let imeError = "";
    let prezimeError = "";
    let emailError = "";
    let lozinkaError = "";
    let potvrdiLozinkuError = "";
    let telefonError = "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const imeTrim = (formData.ime || "").trim();
    const prezimeTrim = (formData.prezime || "").trim();
    if (!imeTrim || !NAME_REGEX.test(imeTrim)) {
      imeError = t("invalidName");
    }
    if (!prezimeTrim || !NAME_REGEX.test(prezimeTrim)) {
      prezimeError = t("invalidName");
    }
    if (!emailRegex.test(formData.email)) {
      emailError = t("invalidEmail");
    }
    if (!PASS_REGEX.test(formData.lozinka)) {
      lozinkaError = t("invalidPassword");
    }
    if (formData.potvrdiLozinku !== formData.lozinka) {
      potvrdiLozinkuError = t("passwordsDontMatch");
    }
    if (!isValidPhoneNumber(formData.telefon || "")) {
      telefonError = t("invalidPhone");
    }

    setErrors({
      ime: imeError,
      prezime: prezimeError,
      email: emailError,
      lozinka: lozinkaError,
      potvrdiLozinku: potvrdiLozinkuError,
      telefon: telefonError,
    });

    return !(
      imeError || prezimeError || emailError || lozinkaError || potvrdiLozinkuError || telefonError
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const res = await registerUser({
        ...formData,
      });

      setErrors({
        ime: "",
        prezime: "",
        email: "",
        lozinka: "",
        potvrdiLozinku: "",
        telefon: "",
      });
      setShowPassword(false);
      setIsLoggedIn(true);
      navigate("/");
    } catch (err: any) {
      setErrors((prev) => ({
        ...prev,
        api: err.message || t("registerFail"),
      }));
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <img src={logo} alt="Logo" className="logo" />
        <h1>{t("registerTitle")}</h1>

        <div className="form-row">
          <div className="form-group">
            <label>{t("firstNameLabel")}</label>
            <input
              type="text"
              name="ime"
              className="form-field"
              value={formData.ime}
              onChange={handleChange}
              onBlur={(e) =>
                setFormData((p) => ({ ...p, ime: sanitizeName(e.target.value).trim() }))
              }
              inputMode="text"
              autoComplete="given-name"
              maxLength={50}
              required
            />
            {errors.ime && <span className="error">{errors.ime}</span>}
          </div>
          <div className="form-group">
            <label>{t("lastNameLabel")}</label>
            <input
              type="text"
              name="prezime"
              className="form-field"
              value={formData.prezime}
              onChange={handleChange}
              onBlur={(e) =>
                setFormData((p) => ({ ...p, prezime: sanitizeName(e.target.value).trim() }))
              }
              inputMode="text"
              autoComplete="family-name"
              maxLength={50}
              required
            />
            {errors.prezime && <span className="error">{errors.prezime}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>{t("phoneLabel")}</label>
          <PhoneInput
            international
            defaultCountry="RS"
            value={formData.telefon}
            onChange={(value) =>
              setFormData((prev) => ({ ...prev, telefon: value || "" }))
            }
            className="phone-input"
          />
          {errors.telefon && <span className="error">{errors.telefon}</span>}
        </div>

        <div className="form-group">
          <label>{t("emailLabel")}</label>
          <input
            type="email"
            name="email"
            className="form-field"
            value={formData.email}
            onChange={handleChange}
            required
          />
          {errors.email && <span className="error">{errors.email}</span>}
        </div>

        <div className="form-group password-group">
          <label>{t("passwordLabel")}</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="lozinka"
              className="form-field"
              value={formData.lozinka}
              onChange={handleChange}
              required
              pattern="(?=.*\d).{8,}"
              title={t("passwordRequirement")}
            />

            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={t("togglePassword")}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.lozinka && <span className="error">{errors.lozinka}</span>}
        </div>

        <div className="form-group password-group">
          <label>{t("confirmPasswordLabel")}</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="potvrdiLozinku"
              className="form-field"
              value={formData.potvrdiLozinku}
              onChange={handleChange}
              required
              title="Lozinke moraju biti identicne"
            />
          </div>
          {errors.potvrdiLozinku && <span className="error">{errors.potvrdiLozinku}</span>}
        </div>

        {errors.api && <span className="error">{errors.api}</span>}

        <button type="submit" className="submit-btn">
          {t("registerSubmit")}
        </button>

        <p className="login-link">
          {t("haveAccount")} <Link to="/login">{t("loginHere")}</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
