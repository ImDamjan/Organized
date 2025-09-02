import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./Register.css";
import logo from '../assets/images/OrganizedLogo.png';
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { isValidPhoneNumber } from "react-phone-number-input";

// Lozinka: najmanje 8 karaktera i bar jedna cifra
const PASS_REGEX = /^(?=.*\d).{8,}$/;


// Dozvoljena su samo slova (sve azbuke), razmak i apostrof
const NAME_REGEX = /^[\p{L}' ]+$/u;

const sanitizeName = (v: string) =>
  v
    .replace(/[^\p{L}' ]/gu, "")  // ukloni sve osim slova, razmaka i apostrofa
    .replace(/\s{2,}/g, " ");     // svedi višestruke razmake na jedan



const Register: React.FC = () => {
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
    uloga: "posetilac",
  });

  const [errors, setErrors] = useState({
    ime: "",
    prezime: "",
    email: "",
    lozinka: "",
    potvrdiLozinku: "",
    telefon: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Ime / Prezime: samo slova, razmak i apostrof
    const imeTrim = (formData.ime || "").trim();
    const prezimeTrim = (formData.prezime || "").trim();
    if (!imeTrim || !NAME_REGEX.test(imeTrim)) {
      imeError = "Dozvoljena su samo slova, razmak i apostrof.";
    }
    if (!prezimeTrim || !NAME_REGEX.test(prezimeTrim)) {
      prezimeError = "Dozvoljena su samo slova, razmak i apostrof.";
    }

    if (!emailRegex.test(formData.email)) {
      emailError = "Email adresa nije validna";
    }
    if (!PASS_REGEX.test(formData.lozinka)) {
      lozinkaError = "Lozinka mora imati najmanje 8 karaktera i bar jednu cifru.";
    }

    if (formData.potvrdiLozinku !== formData.lozinka) {
      potvrdiLozinkuError = "Lozinke se ne poklapaju";
    }
    if (!isValidPhoneNumber(formData.telefon || "")) {
      telefonError = "Molimo unesite ispravan broj telefona.";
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
      imeError ||
      prezimeError ||
      emailError ||
      lozinkaError ||
      potvrdiLozinkuError ||
      telefonError
    );
  };



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      alert(`Dobrodošli u Organized, ${formData.ime} ${formData.prezime}`);
      console.log("Validirani podaci:", formData);

      // Resetovanje forme:
      setFormData({
        ime: "",
        prezime: "",
        telefon: "",
        adresa: "",
        grad: "",
        drzava: "",
        email: "",
        lozinka: "",
        potvrdiLozinku: "",
        uloga: "posetilac",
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
    }
  };

  

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <img src={logo} alt="Logo" className="logo" />
        <h1>ORGANIZED</h1>

        <div className="form-row">
          <div className="form-group">
            <label>Ime</label>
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
            <label>Prezime</label>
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
          <label>Broj telefona</label>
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
          <label>Email adresa</label>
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
                  {/* Lozinka */}
          {/* Lozinka + Potvrda lozinke sa jednim dugmetom */}
        <div className="form-group password-group">
          <label>Lozinka</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="lozinka"
              className="form-field"
              value={formData.lozinka}
              onChange={handleChange}
              required
              pattern="(?=.*\d).{8,}"
              title="Najmanje 8 karaktera i bar jedna cifra"
            />

            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.lozinka && <span className="error">{errors.lozinka}</span>}
        </div>

        <div className="form-group password-group">
          <label>Potvrdi lozinku</label>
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

        <button type="submit" className="submit-btn">
          Registruj me
        </button>

        <p className="login-link">
          Imaš nalog? <Link to="/login">Prijavi se</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
