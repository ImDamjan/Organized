import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./Register.css";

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
    email: "",
    lozinka: "",
    potvrdiLozinku: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    let emailError = "";
    let lozinkaError = "";
    let potvrdiLozinkuError ="";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      emailError = "Email adresa nije validna";
    }

    if (formData.lozinka.length < 6) {
      lozinkaError = "Lozinka mora imati najmanje 6 karaktera";
    }

    if (formData.potvrdiLozinku !== formData.lozinka) {
      potvrdiLozinkuError = "Lozinke se ne poklapaju";
    }


    setErrors({ email: emailError, lozinka: lozinkaError, potvrdiLozinku: potvrdiLozinkuError });

    return !(emailError || lozinkaError || potvrdiLozinkuError);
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

      setErrors({ email: "", lozinka: "", potvrdiLozinku: "", });
      setShowPassword(false);
    }
  };

  

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <img src="/OrganizedLogo.png" alt="Logo" className="logo" />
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
        </div>

        <div className="form-group">
          <label>Adresa</label>
          <input
            type="text"
            name="adresa"
            className="form-field"
            value={formData.adresa}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Grad</label>
            <input
              type="text"
              name="grad"
              className="form-field"
              value={formData.grad}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Država</label>
            <input
              type="text"
              name="drzava"
              className="form-field"
              value={formData.drzava}
              onChange={handleChange}
              required
            />
          </div>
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



        <div className="radio-group">
          <label className="radio-label">
            <input
              type="radio"
              name="uloga"
              value="posetilac"
              checked={formData.uloga === "posetilac"}
              onChange={handleChange}
            />
            Posetilac
          </label>
          <label className="radio-label">
            <input
              type="radio"
              name="uloga"
              value="organizator"
              checked={formData.uloga === "organizator"}
              onChange={handleChange}
            />
            Organizator
          </label>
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
