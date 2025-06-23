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

    // Ovde možeš dodati validaciju emaila, lozinke itd.

    // Za sad samo simuliramo uspešnu registraciju:
    alert(`Uspešno ste registrovani, dobrodošli, ${name}!`);

    // Nakon registracije, vrati korisnika na početnu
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
