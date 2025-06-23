import { useState } from "react";
import { useNavigate } from "react-router-dom";
import './Register.css';

const Register: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  if (!name || !email || !password) {
    alert("Molimo popunite sva polja.");
    return;
  }

  // Validacija email adrese
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert("Molimo unesite validnu email adresu.");
    return;
  }

  // Validacija lozinke (min 8 karaktera, jedno slovo i jedan broj)
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  if (!passwordRegex.test(password)) {
    alert("Lozinka mora imati najmanje 8 karaktera, jedno slovo i jedan broj.");
    return;
  }

  // Simulacija uspešne registracije
  alert(`Uspešno ste registrovani, dobrodošli, ${name}!`);

  navigate("/");
};


  return (
      <div className="register-container">
      <h1>Registracija</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Ime:{" "}
            <input
              type="text"
              placeholder="Ime i prezime"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </label>
        </div>

        <div>
          <label>
            Email:{" "}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
        </div>

        <div>
          <label>
            Lozinka:{" "}
            <input
              type="password"
              placeholder="Lozinka"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
        </div>

        <button type="submit" style={{ marginTop: "10px" }}>
          Registruj se
        </button>
      </form>
    </div>
  );
};

export default Register;
