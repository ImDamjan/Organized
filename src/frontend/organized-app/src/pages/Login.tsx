import { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";

type Props = {
  setShowLogin: React.Dispatch<React.SetStateAction<boolean>>;
};

const Login = ({ setShowLogin }: Props) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/home");
    if (email === "admin@admin.com" && password === "123") {
      localStorage.setItem("token", "dummy-token");
      alert("Uspešna prijava!");
    } else {
      alert("Pogrešan email ili lozinka");
    }
  };

  const navigate = useNavigate();

  return (
    <div
      className="login-container"
      onClick={(e) => {
        if (e.target.classList.contains("login-container")) setShowLogin(false);
      }}
    >
      <div className="login-box">
        <img src="/OrganizedLogo.png" alt="Logo" className="login-logo" />
        <div className="login-title">ORGANIZED</div>
        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Lozinka</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="loginBtn" type="submit">
            Prijavi me
          </button>
        </form>
        <p className="register-link">
          Nemaš nalog? <a href="/register">Registruj se</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
