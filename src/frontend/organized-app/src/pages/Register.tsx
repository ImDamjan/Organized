import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./Register.css";
import logo from '../assets/images/OrganizedLogo.png';
import { registerUser } from "../services/api";

const imePrezimeRegex = /^[A-Za-zćčžšđĆČŽŠĐ' -]+$/;
const telefonRegex = /^\+?\d+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register: React.FC = () => {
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
    telefon: "",
    email: "",
    lozinka: "",
    potvrdiLozinku: "",
    api: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    let imeError = "";
    let prezimeError = "";
    let telefonError = "";
    let emailError = "";
    let lozinkaError = "";
    let potvrdiLozinkuError = "";

    if (!imePrezimeRegex.test(formData.ime)) {
      imeError = "Ime može sadržati samo slova, apostrof i crticu";
    }
    if (!imePrezimeRegex.test(formData.prezime)) {
      prezimeError = "Prezime može sadržati samo slova, apostrof i crticu";
    }
    if (!telefonRegex.test(formData.telefon)) {
      telefonError = "Telefon može sadržati samo + i brojeve";
    }
    if (!emailRegex.test(formData.email)) {
      emailError = "Email adresa nije validna";
    }
    if (formData.lozinka.length < 6) {
      lozinkaError = "Lozinka mora imati najmanje 6 karaktera";
    }
    if (formData.potvrdiLozinku !== formData.lozinka) {
      potvrdiLozinkuError = "Lozinke se ne poklapaju";
    }

    setErrors({
      ime: imeError,
      prezime: prezimeError,
      telefon: telefonError,
      email: emailError,
      lozinka: lozinkaError,
      potvrdiLozinku: potvrdiLozinkuError,
      api: "",
    });

    return !(imeError || prezimeError || telefonError || emailError || lozinkaError || potvrdiLozinkuError);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const res = await registerUser({
        ...formData,
      });
      // Sačuvaj token (ako backend vraća token)
      localStorage.setItem("token", res.token);
      navigate("/");
    } catch (err: any) {
      setErrors((prev) => ({
        ...prev,
        api: err.message || "Registracija nije uspela",
      }));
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
              required
            />
            {errors.prezime && <span className="error">{errors.prezime}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Broj telefona</label>
          <input
            type="text"
            name="telefon"
            className="form-field"
            value={formData.telefon}
            onChange={handleChange}
            required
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
            />
          </div>
          {errors.potvrdiLozinku && <span className="error">{errors.potvrdiLozinku}</span>}
        </div>

        {errors.api && <span className="error">{errors.api}</span>}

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
